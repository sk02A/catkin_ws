const http = require("http");
const fs = require("fs");
const path = require("path");
const { DatabaseSync } = require("node:sqlite");

const host = process.env.HOST || "0.0.0.0";
const port = Number(process.env.PORT || 8000);
const root = __dirname;
const dataRoot = path.join(root, "data");
const photoRoot = path.join(dataRoot, "photos");
const databasePath = path.join(dataRoot, "safepro-hrs.sqlite");
const maxRequestBytes = 20 * 1024 * 1024;

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".bmp": "image/bmp",
  ".tif": "image/tiff",
  ".tiff": "image/tiff",
};

fs.mkdirSync(photoRoot, { recursive: true });

const database = new DatabaseSync(databasePath);
database.exec(`
  CREATE TABLE IF NOT EXISTS photos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    client_ref TEXT UNIQUE,
    file_name TEXT NOT NULL UNIQUE,
    original_name TEXT,
    relative_path TEXT NOT NULL,
    public_url TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    size_bytes INTEGER NOT NULL,
    title TEXT,
    location TEXT,
    level TEXT,
    event_type TEXT,
    source TEXT,
    note TEXT,
    alarm_id TEXT,
    captured_at TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
`);

const selectPhotoByIdStatement = database.prepare("SELECT * FROM photos WHERE id = ?");
const selectPhotoByClientRefStatement = database.prepare("SELECT * FROM photos WHERE client_ref = ?");
const selectPhotosStatement = database.prepare(`
  SELECT *
  FROM photos
  ORDER BY datetime(captured_at) DESC, id DESC
  LIMIT ?
`);
const insertPhotoStatement = database.prepare(`
  INSERT INTO photos (
    client_ref,
    file_name,
    original_name,
    relative_path,
    public_url,
    mime_type,
    size_bytes,
    title,
    location,
    level,
    event_type,
    source,
    note,
    alarm_id,
    captured_at,
    created_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

function send(response, status, body, contentType = "text/plain; charset=utf-8") {
  response.writeHead(status, { "Content-Type": contentType });
  response.end(body);
}

function sendJson(response, status, payload) {
  send(response, status, JSON.stringify(payload), "application/json; charset=utf-8");
}

function getContentType(filePath) {
  return mimeTypes[path.extname(filePath).toLowerCase()] || "application/octet-stream";
}

function safeJoin(basePath, requestedPath) {
  const resolvedPath = path.normalize(path.join(basePath, requestedPath));
  return resolvedPath.startsWith(basePath) ? resolvedPath : null;
}

function readFile(response, filePath) {
  fs.readFile(filePath, (error, data) => {
    if (error) {
      send(response, 404, "Not found");
      return;
    }
    send(response, 200, data, getContentType(filePath));
  });
}

function readRequestBody(request) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalLength = 0;

    request.on("data", (chunk) => {
      totalLength += chunk.length;
      if (totalLength > maxRequestBytes) {
        reject(new Error("请求体过大"));
        request.destroy();
        return;
      }
      chunks.push(chunk);
    });

    request.on("end", () => resolve(Buffer.concat(chunks)));
    request.on("error", reject);
  });
}

async function parseJsonBody(request) {
  const bodyBuffer = await readRequestBody(request);
  if (!bodyBuffer.length) {
    return {};
  }
  try {
    return JSON.parse(bodyBuffer.toString("utf8"));
  } catch {
    throw new Error("请求体不是合法的 JSON");
  }
}

function pad(value) {
  return String(value).padStart(2, "0");
}

function toDate(value) {
  if (!value) {
    return new Date();
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

function formatMinuteStamp(value) {
  const date = toDate(value);
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
    pad(date.getHours()),
    pad(date.getMinutes()),
  ].join("");
}

function extensionFromMimeType(mimeType) {
  const normalized = String(mimeType || "").toLowerCase();
  if (normalized.includes("jpeg")) {
    return ".jpg";
  }
  if (normalized.includes("png")) {
    return ".png";
  }
  if (normalized.includes("webp")) {
    return ".webp";
  }
  if (normalized.includes("gif")) {
    return ".gif";
  }
  if (normalized.includes("bmp")) {
    return ".bmp";
  }
  if (normalized.includes("tif")) {
    return ".tif";
  }
  return ".jpg";
}

function extensionFromName(fileName) {
  const extension = path.extname(String(fileName || "")).toLowerCase();
  return extension || "";
}

function getFileExtension({ mimeType, originalName, imageUrl }) {
  return (
    extensionFromName(originalName) ||
    extensionFromName(imageUrl) ||
    extensionFromMimeType(mimeType)
  );
}

function decodeDataUrl(dataUrl) {
  const match = /^data:([^;]+);base64,(.+)$/i.exec(String(dataUrl || "").trim());
  if (!match) {
    throw new Error("data URL 格式不正确");
  }
  return {
    mimeType: match[1],
    buffer: Buffer.from(match[2], "base64"),
  };
}

async function fetchRemoteImage(imageUrl) {
  const response = await fetch(imageUrl);
  if (!response.ok) {
    throw new Error(`下载图片失败：${response.status}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  return {
    mimeType: response.headers.get("content-type") || "image/jpeg",
    buffer: Buffer.from(arrayBuffer),
  };
}

async function resolvePhotoBinary(payload) {
  const imageUrl = String(payload.imageUrl || payload.photoUrl || payload.snapshotUrl || payload.url || "").trim();
  const dataUrl = String(payload.dataUrl || "").trim();
  const base64 = String(payload.base64 || payload.imageBase64 || "").trim();
  const requestedMimeType = String(payload.mimeType || payload.mime_type || "").trim();

  if (dataUrl) {
    return decodeDataUrl(dataUrl);
  }

  if (imageUrl.startsWith("data:")) {
    return decodeDataUrl(imageUrl);
  }

  if (base64) {
    return {
      mimeType: requestedMimeType || "image/jpeg",
      buffer: Buffer.from(base64, "base64"),
    };
  }

  if (imageUrl) {
    return fetchRemoteImage(imageUrl);
  }

  throw new Error("缺少可保存的图片数据，请提供 imageUrl、dataUrl 或 base64");
}

function allocatePhotoFileName(baseName, extension) {
  let index = 0;
  let fileName = `${baseName}${extension}`;

  while (fs.existsSync(path.join(photoRoot, fileName))) {
    index += 1;
    fileName = `${baseName}-${pad(index)}${extension}`;
  }

  return fileName;
}

function mapPhotoRow(row) {
  if (!row) {
    return null;
  }

  return {
    id: String(row.id),
    clientRef: row.client_ref || String(row.id),
    title: row.title || "现场采集照片",
    location: row.location || "未标注区域",
    type: row.event_type || "现场采集",
    source: row.source || "照片数据库",
    note: row.note || "已存入照片数据库",
    alarmId: row.alarm_id || null,
    level: row.level || "medium",
    imageUrl: row.public_url,
    timestamp: row.captured_at,
    capturedAt: row.captured_at,
    timestampText: row.captured_at,
    fileName: row.file_name,
    mimeType: row.mime_type,
    sizeBytes: row.size_bytes,
  };
}

async function createPhotoRecord(payload) {
  const clientRef = String(payload.clientRef || payload.client_ref || "").trim() || null;
  if (clientRef) {
    const existing = selectPhotoByClientRefStatement.get(clientRef);
    if (existing) {
      return mapPhotoRow(existing);
    }
  }

  const capturedAtDate = toDate(payload.capturedAt || payload.captureTime || payload.timestamp || payload.time);
  const capturedAt = capturedAtDate.toISOString();
  const createdAt = new Date().toISOString();
  const title = String(payload.title || payload.name || payload.label || "现场采集照片").trim();
  const location = String(payload.location || payload.zone || payload.area || "未标注区域").trim();
  const level = String(payload.level || payload.severity || "medium").trim().toLowerCase() || "medium";
  const eventType = String(payload.type || payload.category || payload.scene || "现场采集").trim();
  const source = String(payload.source || payload.device || payload.camera || "照片数据库").trim();
  const note = String(payload.note || payload.description || payload.message || "已存入照片数据库").trim();
  const alarmId = payload.alarmId || payload.alarm_id || payload.eventId || payload.event_id || null;
  const originalName = String(payload.originalName || payload.original_name || "").trim() || null;

  const binary = await resolvePhotoBinary(payload);
  if (!binary.buffer.length) {
    throw new Error("图片内容为空");
  }

  const extension = getFileExtension({
    mimeType: binary.mimeType,
    originalName,
    imageUrl: payload.imageUrl || payload.photoUrl || payload.snapshotUrl || payload.url,
  });
  const fileName = allocatePhotoFileName(formatMinuteStamp(capturedAtDate), extension);
  const relativePath = path.posix.join("data", "photos", fileName);
  const publicUrl = `/uploads/photos/${fileName}`;
  const absolutePath = path.join(photoRoot, fileName);

  fs.writeFileSync(absolutePath, binary.buffer);

  const result = insertPhotoStatement.run(
    clientRef,
    fileName,
    originalName,
    relativePath,
    publicUrl,
    binary.mimeType,
    binary.buffer.length,
    title,
    location,
    level,
    eventType,
    source,
    note,
    alarmId ? String(alarmId) : null,
    capturedAt,
    createdAt,
  );

  return mapPhotoRow(selectPhotoByIdStatement.get(Number(result.lastInsertRowid)));
}

async function handlePhotoList(requestUrl, response) {
  const requestedLimit = Number(requestUrl.searchParams.get("limit") || 50);
  const limit = Number.isFinite(requestedLimit) ? Math.max(1, Math.min(requestedLimit, 200)) : 50;
  const items = selectPhotosStatement.all(limit).map(mapPhotoRow);
  sendJson(response, 200, { items });
}

async function handlePhotoCreate(request, response) {
  const payload = await parseJsonBody(request);
  const photo = await createPhotoRecord(payload);
  sendJson(response, 201, { photo });
}

function handleUploadFile(pathname, response) {
  const relativePath = pathname.replace(/^\/uploads\/photos\//, "");
  const filePath = safeJoin(photoRoot, relativePath);
  if (!filePath) {
    send(response, 403, "Forbidden");
    return;
  }
  readFile(response, filePath);
}

const server = http.createServer(async (request, response) => {
  try {
    const requestUrl = new URL(request.url, `http://${request.headers.host}`);
    const pathname = decodeURIComponent(requestUrl.pathname);

    if (pathname === "/api/photos") {
      if (request.method === "GET") {
        await handlePhotoList(requestUrl, response);
        return;
      }

      if (request.method === "POST") {
        await handlePhotoCreate(request, response);
        return;
      }

      send(response, 405, "Method Not Allowed");
      return;
    }

    if (pathname.startsWith("/uploads/photos/")) {
      handleUploadFile(pathname, response);
      return;
    }

    const requestedPath = pathname === "/" ? "/index.html" : pathname;
    const filePath = safeJoin(root, requestedPath);

    if (!filePath) {
      send(response, 403, "Forbidden");
      return;
    }

    readFile(response, filePath);
  } catch (error) {
    sendJson(response, 500, {
      error: error instanceof Error ? error.message : String(error),
    });
  }
});

server.listen(port, host, () => {
  console.log(`safepro-hrs: http://${host}:${port}`);
  console.log(`photo database: ${databasePath}`);
});
