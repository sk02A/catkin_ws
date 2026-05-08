const DEFAULT_ALARM_TOPIC = "/safepro/alarm_events";
const DEFAULT_PHOTO_TOPIC = "/safepro/photo_events";
const DEFAULT_MAP_TOPIC = "/map";
const DEFAULT_AMCL_POSE_TOPIC = "/amcl_pose";
const DEFAULT_MOVE_BASE_STATUS_TOPIC = "/move_base/status";
const DEFAULT_MISSION_STATUS_TOPIC = "/safepro/mission/status";
const DEFAULT_PHOTO_CAPTURE_REQUEST_TOPIC = "/safepro/photo_capture_request";
const DEFAULT_SCAN_TOPIC = "/scan";
const DEFAULT_TF_TOPIC = "/tf";
const DEFAULT_TF_STATIC_TOPIC = "/tf_static";
const DEFAULT_MOVE_BASE_PLAN_TOPIC = "/move_base/NavfnROS/plan";
const DEFAULT_MAP_FRAME = "map";
const DEFAULT_BASE_FRAME = "base_footprint";
const LASER_SCAN_POINT_LIMIT = 540;
const MAX_ALARMS = 40;
const MAX_PHOTOS = 48;
const PHOTO_DATABASE_ENDPOINT = "/api/photos";
const PHOTO_DATABASE_ENABLED = window.location.protocol !== "file:";

const MAP_INTERACTION_MODES = {
  view: "view",
  initialPose: "initialPose",
  waypoint: "waypoint",
  navigation: "navigation",
};

const state = {
  ros: null,
  cmdVel: null,
  alarmFeed: null,
  photoFeed: null,
  mapFeed: null,
  amclPoseFeed: null,
  moveBaseStatusFeed: null,
  navPathFeed: null,
  missionStatusFeed: null,
  laserScanFeed: null,
  tfFeed: null,
  tfStaticFeed: null,
  photoCapturePublisher: null,
  linear: 0,
  angular: 0,
  holdTimer: null,
  rosConnected: false,
  activeView: "dashboard",
  alarms: [],
  photos: [],
  selectedAlarmId: null,
  selectedPhotoId: null,
  cameraStatus: "idle",
  cameraUrl: "",
  cameraError: "",
  navStatus: "idle",
  map: null,
  robotPose: null,
  laserScan: null,
  tfTree: {},
  availableMaps: [],
  availableRoutes: [],
  activeMapName: "",
  interactionMode: MAP_INTERACTION_MODES.view,
  interactionStart: null,
  interactionCurrent: null,
  routeDraft: {
    routeName: "",
    mapName: "",
    waypoints: [],
  },
  missionStatus: {
    mode: "idle",
    mapName: "",
    routeName: "",
    runId: "",
    state: "idle",
    currentWaypointIndex: -1,
    currentWaypointId: "",
    waitingPhoto: false,
    message: "等待任务",
    waypointCount: 0,
    navStatus: "idle",
  },
  standaloneCapture: {
    pending: false,
    runId: "",
    waypointId: "",
    capturedPhotoUrl: "",
  },
  taskLog: [],
  photographedWaypoints: new Set(),
  lastWaitingPhoto: false,
  navigationGoal: null,
  navigationPath: null,
};

const $ = (id) => document.getElementById(id);

const elements = {
  authScreen: $("authScreen"),
  appLayout: $("appLayout"),
  loginTab: $("loginTab"),
  registerTab: $("registerTab"),
  loginForm: $("loginForm"),
  registerForm: $("registerForm"),
  loginUsername: $("loginUsername"),
  loginPassword: $("loginPassword"),
  registerUsername: $("registerUsername"),
  registerPassword: $("registerPassword"),
  registerConfirm: $("registerConfirm"),
  registerCode: $("registerCode"),
  authMessage: $("authMessage"),
  currentUser: $("currentUser"),
  logoutBtn: $("logoutBtn"),
  navButtons: [...document.querySelectorAll(".nav-item[data-view]")],
  pageViews: [...document.querySelectorAll(".page-view")],
  robotIp: $("robotIp"),
  rosPort: $("rosPort"),
  cmdTopic: $("cmdTopic"),
  cameraTopic: $("cameraTopic"),
  videoPort: $("videoPort"),
  alarmTopic: $("alarmTopic"),
  photoTopic: $("photoTopic"),
  scanTopic: $("scanTopic"),
  connectBtn: $("connectBtn"),
  disconnectBtn: $("disconnectBtn"),
  loadCameraBtn: $("loadCameraBtn"),
  dashboardLoadCameraBtn: $("dashboardLoadCameraBtn"),
  dashboardOpenMonitoringBtn: $("dashboardOpenMonitoringBtn"),
  useRgbCamBtn: $("useRgbCamBtn"),
  useUsbCamBtn: $("useUsbCamBtn"),
  stopBtn: $("stopBtn"),
  connectionStatus: $("connectionStatus"),
  datetime: $("datetime"),
  footerStatus: $("footerStatus"),
  rosBridgeText: $("rosBridgeText"),
  alertTopicText: $("alertTopicText"),
  photoTopicText: $("photoTopicText"),
  footerCmdTopic: $("footerCmdTopic"),
  footerCameraTopic: $("footerCameraTopic"),
  footerAlarmTopic: $("footerAlarmTopic"),
  footerPhotoTopic: $("footerPhotoTopic"),
  cameraStream: $("cameraStream"),
  cameraEmpty: $("cameraEmpty"),
  cameraUrlText: $("cameraUrlText"),
  dashboardCameraStream: $("dashboardCameraStream"),
  dashboardCameraEmpty: $("dashboardCameraEmpty"),
  dashboardCameraUrlText: $("dashboardCameraUrlText"),
  dashboardCameraState: $("dashboardCameraState"),
  missionPhotoRouteText: $("missionPhotoRouteText"),
  missionPhotoWaypointText: $("missionPhotoWaypointText"),
  missionPhotoStateText: $("missionPhotoStateText"),
  missionPhotoHint: $("missionPhotoHint"),
  takeMissionPhotoBtn: $("takeMissionPhotoBtn"),
  startMappingBtn: $("startMappingBtn"),
  stopMappingBtn: $("stopMappingBtn"),
  saveMapBtn: $("saveMapBtn"),
  loadMapBtn: $("loadMapBtn"),
  setInitialPoseBtn: $("setInitialPoseBtn"),
  navigateToBtn: $("navigateToBtn"),
  cancelNavGoalBtn: $("cancelNavGoalBtn"),
  refreshWorkbenchBtn: $("refreshWorkbenchBtn"),
  newRouteBtn: $("newRouteBtn"),
  appendWaypointModeBtn: $("appendWaypointModeBtn"),
  saveRouteBtn: $("saveRouteBtn"),
  startMissionBtn: $("startMissionBtn"),
  missionPauseBtn: $("missionPauseBtn"),
  missionResumeBtn: $("missionResumeBtn"),
  missionCancelBtn: $("missionCancelBtn"),
  missionSkipPhotoBtn: $("missionSkipPhotoBtn"),
  monitorMapModeChip: $("monitorMapModeChip"),
  monitorMapNameInput: $("monitorMapNameInput"),
  monitorMapSelect: $("monitorMapSelect"),
  monitorRouteNameInput: $("monitorRouteNameInput"),
  monitorRouteSelect: $("monitorRouteSelect"),
  monitorInteractionModeText: $("monitorInteractionModeText"),
  monitorMapStatusText: $("monitorMapStatusText"),
  monitorRobotPoseText: $("monitorRobotPoseText"),
  monitorNavStatusText: $("monitorNavStatusText"),
  monitorNavDistanceText: $("monitorNavDistanceText"),
  monitorLidarStatusText: $("monitorLidarStatusText"),
  monitorMapStage: $("monitorMapStage"),
  monitorMapCanvas: $("monitorMapCanvas"),
  monitorMapEmpty: $("monitorMapEmpty"),
  monitorMapHint: $("monitorMapHint"),
  monitorMapInfoText: $("monitorMapInfoText"),
  monitorActiveMapText: $("monitorActiveMapText"),
  monitorScanTopicText: $("monitorScanTopicText"),
  monitorMissionStateChip: $("monitorMissionStateChip"),
  monitorMissionRouteText: $("monitorMissionRouteText"),
  monitorMissionModeText: $("monitorMissionModeText"),
  monitorMissionMapText: $("monitorMissionMapText"),
  monitorMissionRunIdText: $("monitorMissionRunIdText"),
  monitorMissionWaypointText: $("monitorMissionWaypointText"),
  monitorMissionProgressText: $("monitorMissionProgressText"),
  monitorMissionMessageText: $("monitorMissionMessageText"),
  monitorRoutePointCountChip: $("monitorRoutePointCountChip"),
  monitorRouteDraftText: $("monitorRouteDraftText"),
  monitorRouteMapText: $("monitorRouteMapText"),
  monitorWaypointList: $("monitorWaypointList"),
  monitorWaypointEmpty: $("monitorWaypointEmpty"),
  monitorStopBtn: $("monitorStopBtn"),
  monitorLinearReadout: $("monitorLinearReadout"),
  monitorAngularReadout: $("monitorAngularReadout"),
  monitorLinearSpeed: $("monitorLinearSpeed"),
  monitorAngularSpeed: $("monitorAngularSpeed"),
  monitorLinearSpeedValue: $("monitorLinearSpeedValue"),
  monitorAngularSpeedValue: $("monitorAngularSpeedValue"),
  linearReadout: $("linearReadout"),
  angularReadout: $("angularReadout"),
  linearSpeed: $("linearSpeed"),
  angularSpeed: $("angularSpeed"),
  linearSpeedValue: $("linearSpeedValue"),
  angularSpeedValue: $("angularSpeedValue"),
  clearLogBtn: $("clearLogBtn"),
  logOutput: $("logOutput"),
  summaryPlatformStatus: $("summaryPlatformStatus"),
  summaryViewName: $("summaryViewName"),
  summaryAlarmCount: $("summaryAlarmCount"),
  summaryPriorityCount: $("summaryPriorityCount"),
  summaryPhotoCount: $("summaryPhotoCount"),
  bannerEyebrow: $("bannerEyebrow"),
  bannerTitle: $("bannerTitle"),
  bannerDescription: $("bannerDescription"),
  overviewRosState: $("overviewRosState"),
  overviewCameraState: $("overviewCameraState"),
  overviewAlarmState: $("overviewAlarmState"),
  overviewCaptureState: $("overviewCaptureState"),
  dashboardAlarmCountChip: $("dashboardAlarmCountChip"),
  dashboardAlarmList: $("dashboardAlarmList"),
  dashboardAlarmEmpty: $("dashboardAlarmEmpty"),
  dashboardPhotoCountChip: $("dashboardPhotoCountChip"),
  dashboardPhotoGrid: $("dashboardPhotoGrid"),
  dashboardPhotoEmpty: $("dashboardPhotoEmpty"),
  monitorAlertCount: $("monitorAlertCount"),
  monitorCriticalCount: $("monitorCriticalCount"),
  monitorLastAlarmAt: $("monitorLastAlarmAt"),
  monitorLatestCapture: $("monitorLatestCapture"),
  monitorAlarmTopicText: $("monitorAlarmTopicText"),
  monitorPhotoTopicText: $("monitorPhotoTopicText"),
  monitorAlarmList: $("monitorAlarmList"),
  monitorAlarmEmpty: $("monitorAlarmEmpty"),
  monitorPhotoCountChip: $("monitorPhotoCountChip"),
  monitorPhotoGrid: $("monitorPhotoGrid"),
  monitorPhotoEmpty: $("monitorPhotoEmpty"),
  monitorPhotoDetailEmpty: $("monitorPhotoDetailEmpty"),
  monitorPhotoDetailPanel: $("monitorPhotoDetailPanel"),
  monitorPhotoDetailImage: $("monitorPhotoDetailImage"),
  monitorPhotoDetailTitle: $("monitorPhotoDetailTitle"),
  monitorPhotoDetailCapturedAt: $("monitorPhotoDetailCapturedAt"),
  monitorPhotoDetailLocation: $("monitorPhotoDetailLocation"),
  monitorPhotoDetailType: $("monitorPhotoDetailType"),
  monitorPhotoDetailSource: $("monitorPhotoDetailSource"),
  monitorPhotoDetailNote: $("monitorPhotoDetailNote"),
  alertCountCritical: $("alertCountCritical"),
  alertCountHigh: $("alertCountHigh"),
  alertCountMedium: $("alertCountMedium"),
  alertCountLow: $("alertCountLow"),
  alertCenterCountChip: $("alertCenterCountChip"),
  alertCenterList: $("alertCenterList"),
  alertCenterEmpty: $("alertCenterEmpty"),
  alarmDetailEmpty: $("alarmDetailEmpty"),
  alarmDetailPanel: $("alarmDetailPanel"),
  alarmDetailLevel: $("alarmDetailLevel"),
  alarmDetailTitle: $("alarmDetailTitle"),
  alarmDetailTime: $("alarmDetailTime"),
  alarmDetailLocation: $("alarmDetailLocation"),
  alarmDetailStatus: $("alarmDetailStatus"),
  alarmDetailSource: $("alarmDetailSource"),
  alarmDetailType: $("alarmDetailType"),
  alarmDetailMessage: $("alarmDetailMessage"),
  alertRelatedPhotoCount: $("alertRelatedPhotoCount"),
  alertPhotoGrid: $("alertPhotoGrid"),
  alertPhotoEmpty: $("alertPhotoEmpty"),
  alertPhotoDetailEmpty: $("alertPhotoDetailEmpty"),
  alertPhotoDetailPanel: $("alertPhotoDetailPanel"),
  alertPhotoDetailImage: $("alertPhotoDetailImage"),
  alertPhotoDetailTitle: $("alertPhotoDetailTitle"),
  alertPhotoDetailCapturedAt: $("alertPhotoDetailCapturedAt"),
  alertPhotoDetailLocation: $("alertPhotoDetailLocation"),
  alertPhotoDetailType: $("alertPhotoDetailType"),
  alertPhotoDetailSource: $("alertPhotoDetailSource"),
  alertPhotoDetailNote: $("alertPhotoDetailNote"),
  dashboardStandaloneCaptureBtn: $("dashboardStandaloneCaptureBtn"),
  monitorStandaloneCaptureBtn: $("monitorStandaloneCaptureBtn"),
  photoCaptureModal: $("photoCaptureModal"),
  photoCaptureOverlay: $("photoCaptureOverlay"),
  photoCaptureCloseBtn: $("photoCaptureCloseBtn"),
  photoCapturePreviewWrap: $("photoCapturePreviewWrap"),
  photoCapturePreview: $("photoCapturePreview"),
  photoCapturePreviewEmpty: $("photoCapturePreviewEmpty"),
  photoCaptureTitle: $("photoCaptureTitle"),
  photoCaptureLocation: $("photoCaptureLocation"),
  photoCaptureNote: $("photoCaptureNote"),
  photoCaptureCancelBtn: $("photoCaptureCancelBtn"),
  photoCaptureConfirmBtn: $("photoCaptureConfirmBtn"),
  photoLightbox: $("photoLightbox"),
  photoLightboxOverlay: $("photoLightboxOverlay"),
  photoLightboxClose: $("photoLightboxClose"),
  photoLightboxImage: $("photoLightboxImage"),
  taskJumpMappingBtn: $("taskJumpMappingBtn"),
  taskJumpDashboardBtn: $("taskJumpDashboardBtn"),
  taskJumpAlertsBtn: $("taskJumpAlertsBtn"),
  taskRefreshBtn: $("taskRefreshBtn"),
  taskMissionStateChip: $("taskMissionStateChip"),
  taskModeBadge: $("taskModeBadge"),
  taskRouteTitle: $("taskRouteTitle"),
  taskMissionMessage: $("taskMissionMessage"),
  taskProgressText: $("taskProgressText"),
  taskProgressFill: $("taskProgressFill"),
  taskModeText: $("taskModeText"),
  taskMapText: $("taskMapText"),
  taskRunIdText: $("taskRunIdText"),
  taskWaypointText: $("taskWaypointText"),
  taskNavStatusText: $("taskNavStatusText"),
  taskPhotoStateText: $("taskPhotoStateText"),
  taskWaypointCount: $("taskWaypointCount"),
  taskWaypointList: $("taskWaypointList"),
  taskWaypointEmpty: $("taskWaypointEmpty"),
  taskLogList: $("taskLogList"),
  taskLogEmpty: $("taskLogEmpty"),
  taskClearLogBtn: $("taskClearLogBtn"),
  skipPhotoConfirm: $("skipPhotoConfirm"),
  skipPhotoOverlay: $("skipPhotoOverlay"),
  skipPhotoCancelBtn: $("skipPhotoCancelBtn"),
  skipPhotoConfirmBtn: $("skipPhotoConfirmBtn"),
};

const STORAGE_PREFIX = "safepro-hrs";
const LEGACY_STORAGE_PREFIX = "hrs-fire-platform";
const AUTH_USERS_KEY = `${STORAGE_PREFIX}-users`;
const AUTH_SESSION_KEY = `${STORAGE_PREFIX}-session`;
const SETTINGS_KEY = `${STORAGE_PREFIX}-settings`;
const LAST_USERNAME_KEY = `${STORAGE_PREFIX}-last-username`;
const LEGACY_AUTH_USERS_KEY = `${LEGACY_STORAGE_PREFIX}-users`;
const LEGACY_AUTH_SESSION_KEY = `${LEGACY_STORAGE_PREFIX}-session`;
const LEGACY_SETTINGS_KEY = `${LEGACY_STORAGE_PREFIX}-settings`;

const viewMeta = {
  dashboard: {
    name: "综合控制",
    eyebrow: "综合控制台",
    title: "机器人联动、告警预览与设备态势总览",
    description: "集中查看 ROS 连接、控制状态、最新报警和采集证据，适合值守人员进行总览与快速处置。",
  },
  monitoring: {
    name: "视频监控",
    eyebrow: "视频监控页",
    title: "实时视频监控与现场证据采集",
    description: "结合 MJPEG 视频流、实时报警与采集照片墙，形成监控、发现、取证联动的可视化界面。",
  },
  tasks: {
    name: "巡检任务",
    eyebrow: "巡检任务指引",
    title: "巡检流程、路线执行与人工拍照协同",
    description: "集中整理巡检前检查、标准执行流程和 ROS 接入要点，实际任务操作以「视频监控」工作台为主，方便值守人员按步骤完成任务。",
  },
  alerts: {
    name: "告警中心",
    eyebrow: "告警中心页",
    title: "报警分级联动与证据回溯",
    description: "按严重级别汇总实时报警，联动查看现场说明和相关采集照片，支撑值守人员快速判读风险。",
  },
};

const severityMeta = {
  critical: { label: "严重", className: "severity-critical" },
  high: { label: "高", className: "severity-high" },
  medium: { label: "中", className: "severity-medium" },
  low: { label: "低", className: "severity-low" },
  normal: { label: "常规", className: "severity-normal" },
};

const statusLabelMap = {
  active: "待处置",
  acknowledged: "已关注",
  resolved: "已解除",
  cleared: "已清除",
};

function getStorageValue(primaryKey, legacyKeys = []) {
  const primaryValue = localStorage.getItem(primaryKey);
  if (primaryValue !== null) {
    return primaryValue;
  }

  for (const key of legacyKeys) {
    const legacyValue = localStorage.getItem(key);
    if (legacyValue !== null) {
      localStorage.setItem(primaryKey, legacyValue);
      return legacyValue;
    }
  }

  return null;
}

function setStorageValue(primaryKey, value, legacyKeys = []) {
  localStorage.setItem(primaryKey, value);
  legacyKeys.forEach((key) => localStorage.setItem(key, value));
}

function removeStorageValue(primaryKey, legacyKeys = []) {
  localStorage.removeItem(primaryKey);
  legacyKeys.forEach((key) => localStorage.removeItem(key));
}

function findStoredUsername(users, username) {
  const normalized = username.trim().toLocaleLowerCase();
  if (!normalized) {
    return null;
  }

  return Object.keys(users).find((key) => key.trim().toLocaleLowerCase() === normalized) || null;
}

function rememberUsername(username) {
  setStorageValue(LAST_USERNAME_KEY, username);
}

function getRememberedUsername() {
  return getStorageValue(LAST_USERNAME_KEY) || "";
}

function getUsers() {
  try {
    return JSON.parse(getStorageValue(AUTH_USERS_KEY, [LEGACY_AUTH_USERS_KEY]) || "{}");
  } catch {
    return {};
  }
}

function saveUsers(users) {
  setStorageValue(AUTH_USERS_KEY, JSON.stringify(users), [LEGACY_AUTH_USERS_KEY]);
}

function setAuthMessage(message, type = "error") {
  elements.authMessage.textContent = message;
  elements.authMessage.classList.toggle("success", type === "success");
}

function switchAuthMode(mode) {
  const isLogin = mode === "login";
  elements.loginTab.classList.toggle("active", isLogin);
  elements.registerTab.classList.toggle("active", !isLogin);
  elements.loginForm.classList.toggle("hidden", !isLogin);
  elements.registerForm.classList.toggle("hidden", isLogin);
  setAuthMessage("");
}

function showApp(username) {
  elements.currentUser.textContent = username;
  elements.authScreen.classList.add("hidden");
  elements.appLayout.classList.remove("hidden");
  elements.loginUsername.value = username;
  rememberUsername(username);
  setStorageValue(AUTH_SESSION_KEY, username, [LEGACY_AUTH_SESSION_KEY]);
}

function showLogin() {
  disconnectRos();
  elements.appLayout.classList.add("hidden");
  elements.authScreen.classList.remove("hidden");
  switchAuthMode("login");
  elements.loginUsername.value = elements.currentUser.textContent || getRememberedUsername();
  elements.loginPassword.value = "";
  elements.registerPassword.value = "";
  elements.registerConfirm.value = "";
  elements.registerCode.value = "";
  removeStorageValue(AUTH_SESSION_KEY, [LEGACY_AUTH_SESSION_KEY]);
}

function registerAccount(event) {
  event.preventDefault();
  const username = elements.registerUsername.value.trim();
  const password = elements.registerPassword.value;
  const confirm = elements.registerConfirm.value;
  const code = elements.registerCode.value.trim();

  if (!username || !password) {
    setAuthMessage("请输入账号和密码");
    return;
  }
  if (password.length < 6) {
    setAuthMessage("密码至少需要 6 位");
    return;
  }
  if (password !== confirm) {
    setAuthMessage("两次输入的密码不一致");
    return;
  }
  if (code !== "6902") {
    setAuthMessage("注册验证码错误");
    return;
  }

  const users = getUsers();
  const existingUser = findStoredUsername(users, username);
  if (existingUser) {
    setAuthMessage("账号已存在，请直接登录");
    return;
  }

  users[username] = { password, createdAt: new Date().toISOString() };
  saveUsers(users);
  elements.loginUsername.value = username;
  setAuthMessage("注册成功，已自动登录", "success");
  showApp(username);
}

function loginAccount(event) {
  event.preventDefault();
  const username = elements.loginUsername.value.trim();
  const password = elements.loginPassword.value;
  const users = getUsers();
  const matchedUsername = findStoredUsername(users, username);

  if (!username || !password) {
    setAuthMessage("请输入账号和密码");
    return;
  }

  if (!matchedUsername) {
    setAuthMessage("当前浏览器和当前访问地址下没有这个账号，请使用注册时相同的浏览器和访问地址登录");
    return;
  }

  if (users[matchedUsername].password !== password) {
    setAuthMessage("密码错误，请重新输入");
    return;
  }

  showApp(matchedUsername);
}

function log(message) {
  const time = new Date().toLocaleTimeString();
  elements.logOutput.textContent = `[${time}] ${message}\n${elements.logOutput.textContent}`;
}

function setStatus(text, className = "") {
  elements.connectionStatus.textContent = text;
  elements.connectionStatus.className = `status-pill ${className}`.trim();
  elements.footerStatus.textContent = text;
}

function getRobotIp() {
  return elements.robotIp.value.trim() || window.location.hostname || "127.0.0.1";
}

function getCameraTopic() {
  return elements.cameraTopic.value.trim() || "/camera/rgb/image_raw";
}

function buildCameraStreamUrl() {
  return `http://${getRobotIp()}:${elements.videoPort.value}/stream?topic=${getCameraTopic()}`;
}

function getAlarmTopic() {
  return elements.alarmTopic.value.trim() || DEFAULT_ALARM_TOPIC;
}

function getPhotoTopic() {
  return elements.photoTopic.value.trim() || DEFAULT_PHOTO_TOPIC;
}

function getMapTopic() {
  return DEFAULT_MAP_TOPIC;
}

function getAmclPoseTopic() {
  return DEFAULT_AMCL_POSE_TOPIC;
}

function getMoveBaseStatusTopic() {
  return DEFAULT_MOVE_BASE_STATUS_TOPIC;
}

function getMoveBasePlanTopic() {
  return DEFAULT_MOVE_BASE_PLAN_TOPIC;
}

function getMissionStatusTopic() {
  return DEFAULT_MISSION_STATUS_TOPIC;
}

function getPhotoCaptureRequestTopic() {
  return DEFAULT_PHOTO_CAPTURE_REQUEST_TOPIC;
}

function getScanTopic() {
  return elements.scanTopic.value.trim() || DEFAULT_SCAN_TOPIC;
}

function createEmptyRouteDraft(mapName = "") {
  return {
    routeName: "",
    mapName,
    waypoints: [],
  };
}

function createDefaultMissionStatus() {
  return {
    mode: "idle",
    mapName: "",
    routeName: "",
    runId: "",
    state: "idle",
    currentWaypointIndex: -1,
    currentWaypointId: "",
    waitingPhoto: false,
    message: "等待任务",
    waypointCount: 0,
    navStatus: "idle",
  };
}

function saveSettings() {
  const settings = {
    robotIp: elements.robotIp.value.trim(),
    rosPort: elements.rosPort.value,
    cmdTopic: elements.cmdTopic.value.trim(),
    cameraTopic: elements.cameraTopic.value.trim(),
    videoPort: elements.videoPort.value,
    alarmTopic: elements.alarmTopic.value.trim(),
    photoTopic: elements.photoTopic.value.trim(),
    scanTopic: elements.scanTopic.value.trim(),
    monitorMapNameInput: elements.monitorMapNameInput.value.trim(),
    monitorRouteNameInput: elements.monitorRouteNameInput.value.trim(),
    linearSpeed: elements.linearSpeed.value,
    angularSpeed: elements.angularSpeed.value,
  };
  setStorageValue(SETTINGS_KEY, JSON.stringify(settings), [LEGACY_SETTINGS_KEY]);
  updateBridgePreview();
}

function loadSettings() {
  try {
    const settings = JSON.parse(getStorageValue(SETTINGS_KEY, [LEGACY_SETTINGS_KEY]) || "{}");
    Object.entries(settings).forEach(([key, value]) => {
      if (elements[key] && value) {
        elements[key].value = value;
      }
    });
  } catch {
    log("读取本地设置失败，已使用默认配置");
  }

  if (!elements.robotIp.value && window.location.hostname) {
    elements.robotIp.value = window.location.hostname;
  }
  if (!elements.alarmTopic.value) {
    elements.alarmTopic.value = DEFAULT_ALARM_TOPIC;
  }
  if (!elements.photoTopic.value) {
    elements.photoTopic.value = DEFAULT_PHOTO_TOPIC;
  }
  if (!elements.scanTopic.value) {
    elements.scanTopic.value = DEFAULT_SCAN_TOPIC;
  }
  state.routeDraft.routeName = elements.monitorRouteNameInput.value.trim();
  updateSpeedLabels();
}

function updateSpeedLabels() {
  const linearText = `${Number(elements.linearSpeed.value).toFixed(2)} m/s`;
  const angularText = `${Number(elements.angularSpeed.value).toFixed(1)} rad/s`;
  elements.linearSpeedValue.textContent = linearText;
  elements.angularSpeedValue.textContent = angularText;
  elements.monitorLinearSpeed.value = elements.linearSpeed.value;
  elements.monitorAngularSpeed.value = elements.angularSpeed.value;
  elements.monitorLinearSpeedValue.textContent = linearText;
  elements.monitorAngularSpeedValue.textContent = angularText;
}

function updateBridgePreview() {
  elements.rosBridgeText.textContent = `ws://${getRobotIp()}:${elements.rosPort.value}`;
  elements.alertTopicText.textContent = getAlarmTopic();
  elements.photoTopicText.textContent = getPhotoTopic();
  elements.monitorAlarmTopicText.textContent = getAlarmTopic();
  elements.monitorPhotoTopicText.textContent = getPhotoTopic();
  if (elements.monitorScanTopicText) {
    elements.monitorScanTopicText.textContent = getScanTopic();
  }
  elements.footerCmdTopic.textContent = elements.cmdTopic.value.trim() || "/cmd_vel";
  elements.footerCameraTopic.textContent = getCameraTopic();
  elements.footerAlarmTopic.textContent = getAlarmTopic();
  elements.footerPhotoTopic.textContent = getPhotoTopic();
}

function updateDateTime() {
  const now = new Date();
  const date = now.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const time = now.toLocaleTimeString("zh-CN", { hour12: false });
  elements.datetime.textContent = `${date} ${time}`;
}

function getCameraStatusText() {
  const statusMap = {
    idle: "等待加载",
    loading: "视频加载中",
    live: "实时监控中",
    error: "视频加载失败",
  };
  return statusMap[state.cameraStatus] || statusMap.idle;
}

function getCameraSurfaces() {
  return [
    {
      image: elements.cameraStream,
      empty: elements.cameraEmpty,
      idleTitle: "等待视频流",
      idleText: "启动 web_video_server 后加载摄像头话题",
    },
    {
      image: elements.dashboardCameraStream,
      empty: elements.dashboardCameraEmpty,
      idleTitle: "等待实时监控",
      idleText: "加载视频后可在综合控制界面直接查看现场画面",
    },
  ];
}

function getActiveCameraSurface() {
  if (state.activeView === "monitoring") {
    return getCameraSurfaces()[0];
  }
  if (state.activeView === "dashboard") {
    return getCameraSurfaces()[1];
  }
  return null;
}

function syncCameraStreamSurface(forceReload = false) {
  const activeSurface = getActiveCameraSurface();
  const streamUrl = activeSurface && state.cameraUrl ? `${state.cameraUrl}&stamp=${Date.now()}` : "";

  getCameraSurfaces().forEach((surface) => {
    const { image } = surface;
    const shouldUseStream = Boolean(activeSurface) && surface.image === activeSurface.image;
    if (!shouldUseStream) {
      image.classList.remove("active");
      delete image.dataset.streamUrl;
      image.removeAttribute("src");
      return;
    }

    if (forceReload || image.dataset.streamUrl !== state.cameraUrl) {
      image.dataset.streamUrl = state.cameraUrl;
      image.src = streamUrl;
    }
  });
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function normalizeSeverity(value) {
  const source = String(value ?? "").trim().toLocaleLowerCase();
  if (!source) {
    return "medium";
  }
  if (["critical", "urgent", "fatal", "严重", "紧急", "critical_alarm"].includes(source)) {
    return "critical";
  }
  if (["high", "warning", "major", "高", "高危", "告警"].includes(source)) {
    return "high";
  }
  if (["medium", "moderate", "middle", "中", "一般"].includes(source)) {
    return "medium";
  }
  if (["low", "minor", "轻微", "低"].includes(source)) {
    return "low";
  }
  if (["normal", "info", "notice", "常规", "提示"].includes(source)) {
    return "normal";
  }
  return "medium";
}

function normalizeAlarmStatus(value) {
  const source = String(value ?? "").trim().toLocaleLowerCase();
  if (["resolved", "done", "closed", "cleared", "解除", "已解除"].includes(source)) {
    return "resolved";
  }
  if (["acknowledged", "acked", "reviewed", "已关注", "已确认"].includes(source)) {
    return "acknowledged";
  }
  if (["cleared", "removed", "已清除"].includes(source)) {
    return "cleared";
  }
  return "active";
}

function getStatusLabel(status) {
  return statusLabelMap[status] || statusLabelMap.active;
}

function getSeverityMeta(level) {
  return severityMeta[level] || severityMeta.medium;
}

function toTimestampMs(value) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? Date.now() : parsed;
}

function formatTime(value) {
  const timestamp = typeof value === "number" ? value : toTimestampMs(value);
  return new Intl.DateTimeFormat("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(timestamp);
}

function getRelativeTime(value) {
  const timestamp = typeof value === "number" ? value : toTimestampMs(value);
  const diffMinutes = Math.floor((Date.now() - timestamp) / 60000);
  if (diffMinutes < 1) {
    return "刚刚";
  }
  if (diffMinutes < 60) {
    return `${diffMinutes} 分钟前`;
  }
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours} 小时前`;
  }
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} 天前`;
}

function yawFromQuaternion(quaternion = {}) {
  const x = Number(quaternion.x) || 0;
  const y = Number(quaternion.y) || 0;
  const z = Number(quaternion.z) || 0;
  const w = Number(quaternion.w) || 1;
  const siny = 2 * (w * z + x * y);
  const cosy = 1 - 2 * (y * y + z * z);
  return Math.atan2(siny, cosy);
}

function quaternionFromYaw(yaw) {
  return {
    x: 0,
    y: 0,
    z: Math.sin(yaw / 2),
    w: Math.cos(yaw / 2),
  };
}

function normalizeAngle(value) {
  let angle = Number(value) || 0;
  while (angle > Math.PI) {
    angle -= Math.PI * 2;
  }
  while (angle < -Math.PI) {
    angle += Math.PI * 2;
  }
  return angle;
}

function composeTransform(left, right) {
  const sin = Math.sin(left.yaw);
  const cos = Math.cos(left.yaw);
  return {
    x: left.x + cos * right.x - sin * right.y,
    y: left.y + sin * right.x + cos * right.y,
    yaw: normalizeAngle(left.yaw + right.yaw),
  };
}

function invertTransform(transform) {
  const sin = Math.sin(transform.yaw);
  const cos = Math.cos(transform.yaw);
  return {
    x: -(cos * transform.x + sin * transform.y),
    y: sin * transform.x - cos * transform.y,
    yaw: normalizeAngle(-transform.yaw),
  };
}

function identityTransform() {
  return { x: 0, y: 0, yaw: 0 };
}

function formatCoordinate(value) {
  return Number.isFinite(value) ? value.toFixed(2) : "--";
}

function getMissionStateMeta(value) {
  const stateName = String(value || "").trim().toLowerCase();
  if (stateName === "waiting_photo") {
    return { label: "待拍照", className: "severity-high" };
  }
  if (stateName === "running" || stateName === "starting") {
    return { label: "执行中", className: "severity-medium" };
  }
  if (stateName === "paused") {
    return { label: "已暂停", className: "severity-high" };
  }
  if (stateName === "completed") {
    return { label: "已完成", className: "severity-normal" };
  }
  if (stateName === "canceled") {
    return { label: "已取消", className: "severity-low" };
  }
  if (stateName === "error") {
    return { label: "异常", className: "severity-critical" };
  }
  return { label: "待命", className: "severity-normal" };
}

function getModeLabel(value) {
  const mode = String(value || "").trim().toLowerCase();
  if (mode === "mapping") {
    return "建图中";
  }
  if (mode === "localization") {
    return "定位中";
  }
  return "待命";
}

function getInteractionModeLabel(value) {
  if (value === MAP_INTERACTION_MODES.initialPose) {
    return "设置初始位姿";
  }
  if (value === MAP_INTERACTION_MODES.waypoint) {
    return "点选路径点";
  }
  if (value === MAP_INTERACTION_MODES.navigation) {
    return "导航到此处";
  }
  return "普通查看";
}

function getNavStatusLabel(value) {
  const status = String(value || "").trim().toLowerCase();
  if (status === "active" || status === "running") {
    return "导航进行中";
  }
  if (status === "pending") {
    return "等待目标执行";
  }
  if (status === "succeeded") {
    return "导航完成";
  }
  if (status === "preempted") {
    return "导航暂停";
  }
  if (status === "aborted" || status === "error") {
    return "导航异常";
  }
  return "待命";
}

function getNavDistanceText() {
  if (!state.navigationGoal || !state.robotPose) {
    return "—";
  }
  if (state.navStatus !== "active" && state.navStatus !== "pending") {
    return "—";
  }
  const dx = state.navigationGoal.x - state.robotPose.x;
  const dy = state.navigationGoal.y - state.robotPose.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  return dist.toFixed(1) + "m";
}

function normalizeMapMessage(message) {
  if (!message?.info) {
    return null;
  }
  return {
    resolution: Number(message.info.resolution) || 0,
    width: Number(message.info.width) || 0,
    height: Number(message.info.height) || 0,
    origin: {
      x: Number(message.info.origin?.position?.x) || 0,
      y: Number(message.info.origin?.position?.y) || 0,
      yaw: yawFromQuaternion(message.info.origin?.orientation || {}),
    },
    data: Array.isArray(message.data) ? message.data.slice() : Array.from(message.data || []),
  };
}

function normalizeRobotPoseMessage(message) {
  const pose = message?.pose?.pose || message?.pose || {};
  return {
    x: Number(pose.position?.x) || 0,
    y: Number(pose.position?.y) || 0,
    yaw: yawFromQuaternion(pose.orientation || {}),
  };
}

function normalizeLaserScanMessage(message) {
  const ranges = Array.isArray(message?.ranges) ? message.ranges : Array.from(message?.ranges || []);
  if (!ranges.length) {
    return null;
  }

  const angleMin = Number(message.angle_min) || 0;
  const angleIncrement = Number(message.angle_increment) || 0;
  const rangeMin = Math.max(0, Number(message.range_min) || 0);
  const rangeMax = Number(message.range_max) || Number.POSITIVE_INFINITY;
  const step = Math.max(1, Math.ceil(ranges.length / LASER_SCAN_POINT_LIMIT));
  const points = [];

  for (let index = 0; index < ranges.length; index += step) {
    const range = Number(ranges[index]);
    if (!Number.isFinite(range) || range <= rangeMin || range > rangeMax) {
      continue;
    }
    const angle = angleMin + angleIncrement * index;
    points.push({
      x: Math.cos(angle) * range,
      y: Math.sin(angle) * range,
    });
  }

  return {
    frameId: String(message?.header?.frame_id || DEFAULT_BASE_FRAME).replace(/^\//, ""),
    pointCount: points.length,
    points,
  };
}

function normalizeTfTransform(transform) {
  return {
    parent: String(transform?.header?.frame_id || "").replace(/^\//, ""),
    child: String(transform?.child_frame_id || "").replace(/^\//, ""),
    pose: {
      x: Number(transform?.transform?.translation?.x) || 0,
      y: Number(transform?.transform?.translation?.y) || 0,
      yaw: yawFromQuaternion(transform?.transform?.rotation || {}),
    },
  };
}

function updateTfTree(message) {
  const transforms = Array.isArray(message?.transforms) ? message.transforms : [];
  let changed = false;
  transforms.forEach((item) => {
    const normalized = normalizeTfTransform(item);
    if (!normalized.parent || !normalized.child) {
      return;
    }
    state.tfTree[normalized.child] = {
      parent: normalized.parent,
      pose: normalized.pose,
    };
    changed = true;
  });
  return changed;
}

function resolveTfTransform(targetFrame, sourceFrame) {
  const target = String(targetFrame || "").replace(/^\//, "");
  const source = String(sourceFrame || "").replace(/^\//, "");
  if (!target || !source) {
    return null;
  }
  if (target === source) {
    return identityTransform();
  }

  const queue = [{ frame: source, transform: identityTransform() }];
  const visited = new Set([source]);

  while (queue.length) {
    const current = queue.shift();
    if (current.frame === target) {
      return current.transform;
    }

    const parentEdge = state.tfTree[current.frame];
    if (parentEdge?.parent && !visited.has(parentEdge.parent)) {
      visited.add(parentEdge.parent);
      queue.push({
        frame: parentEdge.parent,
        transform: composeTransform(parentEdge.pose, current.transform),
      });
    }

    Object.entries(state.tfTree).forEach(([child, edge]) => {
      if (edge.parent !== current.frame || visited.has(child)) {
        return;
      }
      visited.add(child);
      queue.push({
        frame: child,
        transform: composeTransform(invertTransform(edge.pose), current.transform),
      });
    });
  }

  return null;
}

function updateRobotPoseFromTf() {
  const candidateFrames = [DEFAULT_BASE_FRAME, "base_link", state.laserScan?.frameId || ""].filter(Boolean);
  for (const frame of candidateFrames) {
    const transform = resolveTfTransform(DEFAULT_MAP_FRAME, frame);
    if (transform) {
      state.robotPose = {
        x: transform.x,
        y: transform.y,
        yaw: transform.yaw,
      };
      return true;
    }
  }
  return false;
}

function normalizeMissionStatusMessage(message) {
  const payload = parseRosPayload(message);
  const base = createDefaultMissionStatus();
  return {
    ...base,
    ...(payload && typeof payload === "object" ? payload : {}),
    mode: String(payload?.mode || base.mode),
    mapName: String(payload?.mapName || payload?.map_name || base.mapName),
    routeName: String(payload?.routeName || payload?.route_name || base.routeName),
    runId: String(payload?.runId || payload?.run_id || base.runId),
    state: String(payload?.state || base.state),
    currentWaypointIndex: Number.isFinite(Number(payload?.currentWaypointIndex))
      ? Number(payload.currentWaypointIndex)
      : Number.isFinite(Number(payload?.current_waypoint_index))
        ? Number(payload.current_waypoint_index)
        : base.currentWaypointIndex,
    currentWaypointId: String(payload?.currentWaypointId || payload?.current_waypoint_id || base.currentWaypointId),
    waitingPhoto: Boolean(payload?.waitingPhoto ?? payload?.waiting_photo ?? base.waitingPhoto),
    message: String(payload?.message || base.message),
    waypointCount: Number.isFinite(Number(payload?.waypointCount))
      ? Number(payload.waypointCount)
      : Number.isFinite(Number(payload?.waypoint_count))
        ? Number(payload.waypoint_count)
        : base.waypointCount,
    navStatus: String(payload?.navStatus || payload?.nav_status || base.navStatus),
  };
}

function normalizeRouteWaypoint(waypoint, index) {
  return {
    id: String(waypoint?.id || `wp-${String(index + 1).padStart(3, "0")}`),
    name: String(waypoint?.name || `点位 ${index + 1}`),
    x: Number(waypoint?.x) || 0,
    y: Number(waypoint?.y) || 0,
    yaw: Number(waypoint?.yaw) || 0,
    photoRequired: Boolean(waypoint?.photoRequired),
  };
}

function normalizeRoutePayload(payload, fallbackMapName = "", fallbackRouteName = "") {
  const waypoints = Array.isArray(payload?.waypoints)
    ? payload.waypoints.map((waypoint, index) => normalizeRouteWaypoint(waypoint, index))
    : [];

  return {
    routeName: String(payload?.routeName || fallbackRouteName || ""),
    mapName: String(payload?.mapName || fallbackMapName || ""),
    waypoints,
  };
}

function getSelectedMapName() {
  return elements.monitorMapSelect.value || elements.monitorMapNameInput.value.trim() || state.activeMapName;
}

function getSelectedRouteName() {
  return elements.monitorRouteSelect.value || elements.monitorRouteNameInput.value.trim() || state.routeDraft.routeName;
}

function findWaypointById(route, waypointId) {
  return route?.waypoints?.find((waypoint) => waypoint.id === waypointId) || null;
}

function getCurrentMissionRoute() {
  const missionRouteName = state.missionStatus.routeName;
  const missionMapName = state.missionStatus.mapName;
  if (missionRouteName) {
    const matched = state.availableRoutes.find(
      (route) => route.routeName === missionRouteName && (!missionMapName || route.mapName === missionMapName),
    );
    if (matched) {
      return matched;
    }
  }
  if (state.routeDraft.routeName && state.routeDraft.routeName === missionRouteName) {
    return state.routeDraft;
  }
  return state.routeDraft.waypoints.length ? state.routeDraft : null;
}

function getCurrentMissionWaypoint() {
  const route = getCurrentMissionRoute();
  const waypointId = state.missionStatus.currentWaypointId;
  if (waypointId) {
    return findWaypointById(route, waypointId);
  }
  if (route && Number.isInteger(state.missionStatus.currentWaypointIndex) && state.missionStatus.currentWaypointIndex >= 0) {
    return route.waypoints[state.missionStatus.currentWaypointIndex] || null;
  }
  return null;
}

function syncMapCanvasSize() {
  const canvas = elements.monitorMapCanvas;
  const stage = elements.monitorMapStage;
  if (!canvas || !stage) {
    return null;
  }

  const rect = stage.getBoundingClientRect();
  if (!rect.width || !rect.height) {
    return null;
  }

  const dpr = window.devicePixelRatio || 1;
  const width = Math.max(1, Math.round(rect.width * dpr));
  const height = Math.max(1, Math.round(rect.height * dpr));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  return { width, height };
}

function getMapTransform(canvas, map) {
  if (!canvas || !map?.resolution || !map.width || !map.height) {
    return null;
  }
  const worldWidth = map.width * map.resolution;
  const worldHeight = map.height * map.resolution;
  const scale = Math.min(canvas.width / worldWidth, canvas.height / worldHeight);
  return {
    worldWidth,
    worldHeight,
    scale,
    offsetX: (canvas.width - worldWidth * scale) / 2,
    offsetY: (canvas.height - worldHeight * scale) / 2,
  };
}

function worldToCanvasPoint(map, transform, x, y) {
  const localX = x - map.origin.x;
  const localY = y - map.origin.y;
  return {
    x: transform.offsetX + localX * transform.scale,
    y: transform.offsetY + (transform.worldHeight - localY) * transform.scale,
  };
}

function canvasToWorldPoint(map, transform, x, y) {
  const localX = (x - transform.offsetX) / transform.scale;
  const localY = transform.worldHeight - (y - transform.offsetY) / transform.scale;
  if (localX < 0 || localY < 0 || localX > transform.worldWidth || localY > transform.worldHeight) {
    return null;
  }
  return {
    x: map.origin.x + localX,
    y: map.origin.y + localY,
  };
}

function getMapWorldPointFromEvent(event) {
  const canvas = elements.monitorMapCanvas;
  const map = state.map;
  if (!canvas || !map) {
    return null;
  }

  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) {
    return null;
  }

  const transform = getMapTransform(canvas, map);
  if (!transform) {
    return null;
  }

  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return canvasToWorldPoint(
    map,
    transform,
    (event.clientX - rect.left) * scaleX,
    (event.clientY - rect.top) * scaleY,
  );
}

const SERVICE_TYPE_MAP = {
  "std_srvs/Trigger": "std_srvs/srv/Trigger",
  "safepro_task_manager/SaveNamedMap": "safepro_task_manager_ros2/srv/SaveNamedMap",
  "safepro_task_manager/ListMaps": "safepro_task_manager_ros2/srv/ListMaps",
  "safepro_task_manager/LoadNamedMap": "safepro_task_manager_ros2/srv/LoadNamedMap",
  "safepro_task_manager/SaveRoute": "safepro_task_manager_ros2/srv/SaveRoute",
  "safepro_task_manager/ListRoutes": "safepro_task_manager_ros2/srv/ListRoutes",
  "safepro_task_manager/StartMission": "safepro_task_manager_ros2/srv/StartMission",
  "safepro_task_manager/MissionControl": "safepro_task_manager_ros2/srv/MissionControl",
};

async function callRosService(name, serviceType, request = {}) {
  if (!state.rosConnected || !state.ros) {
    throw new Error("ROS is not connected");
  }

  const rosServiceType = SERVICE_TYPE_MAP[serviceType] || serviceType;

  return await new Promise((resolve, reject) => {
    const service = new ROSLIB.Service({
      ros: state.ros,
      name,
      serviceType: rosServiceType,
    });
    const rosRequest = new ROSLIB.ServiceRequest(request);
    service.callService(
      rosRequest,
      (response) => resolve(response),
      (error) => reject(new Error(error?.message || error || `Service call failed: ${name}`)),
    );
  });
}

function ensurePhotoCapturePublisher() {
  if (!state.ros) {
    return null;
  }
  if (!state.photoCapturePublisher) {
    state.photoCapturePublisher = new ROSLIB.Topic({
      ros: state.ros,
      name: getPhotoCaptureRequestTopic(),
      messageType: "std_msgs/String",
    });
  }
  return state.photoCapturePublisher;
}

function publishPhotoCaptureRequest(payload) {
  const publisher = ensurePhotoCapturePublisher();
  if (!publisher) {
    throw new Error("ROS is not connected");
  }
  publisher.publish(
    new ROSLIB.Message({
      data: JSON.stringify(payload),
    }),
  );
}

function resolveMediaUrl(value) {
  if (!value) {
    return "";
  }
  const source = String(value).trim();
  if (!source) {
    return "";
  }
  if (source.startsWith("data:") || source.startsWith("blob:")) {
    return source;
  }
  try {
    return new URL(source, window.location.href).href;
  } catch {
    return source;
  }
}

function toDataUrl(base64, mimeType = "image/jpeg") {
  const source = String(base64 || "").trim();
  if (!source) {
    return "";
  }
  if (source.startsWith("data:")) {
    return source;
  }
  return `data:${mimeType};base64,${source}`;
}

function parseRosPayload(message) {
  if (message && typeof message === "object" && typeof message.data === "string") {
    const raw = message.data.trim();
    if (!raw) {
      return {};
    }
    try {
      return JSON.parse(raw);
    } catch {
      return { message: raw };
    }
  }

  if (message && typeof message === "object" && typeof message.data === "object" && message.data !== null) {
    return message.data;
  }

  if (message && typeof message === "object") {
    return message;
  }

  return { value: message };
}

function normalizeAlarm(payload) {
  const source = payload && typeof payload === "object" ? payload : {};
  const timestampMs = toTimestampMs(
    source.timestamp || source.time || source.createdAt || source.created_at || source.detectedAt || Date.now(),
  );
  const level = normalizeSeverity(source.level || source.severity || source.priority || source.alertLevel);
  const title = source.title || source.name || source.event || source.type || "火情报警";
  const message = source.message || source.description || source.detail || source.content || "收到实时报警事件";
  const location = source.location || source.zone || source.area || source.position || "未标注区域";
  const id =
    String(
      source.id ||
        source.eventId ||
        source.event_id ||
        source.uuid ||
        `${title}-${location}-${timestampMs}`,
    );

  return {
    id,
    level,
    title,
    message,
    location,
    status: normalizeAlarmStatus(source.status || source.state || source.result),
    source: source.source || source.device || source.sensor || "ROS 报警订阅",
    eventType: source.eventType || source.type || source.category || "告警事件",
    photoId: source.photoId || source.photo_id || source.captureId || source.capture_id || null,
    imageUrl: resolveMediaUrl(source.imageUrl || source.photoUrl || source.snapshotUrl || source.url || ""),
    timestampMs,
    timestampText: formatTime(timestampMs),
  };
}

function normalizePhoto(payload) {
  const source = payload && typeof payload === "object" ? payload : {};
  const timestampMs = toTimestampMs(
    source.capturedAt || source.captureTime || source.timestamp || source.time || Date.now(),
  );
  const level = normalizeSeverity(source.level || source.severity || source.priority || source.alertLevel || "medium");
  const imageUrl =
    resolveMediaUrl(source.imageUrl || source.photoUrl || source.snapshotUrl || source.url || source.src || source.path) ||
    toDataUrl(source.base64 || source.imageBase64, source.mimeType || source.mime_type || "image/jpeg");
  const title = source.title || source.name || source.label || source.type || "现场采集照片";
  const location = source.location || source.zone || source.area || source.position || "未标注区域";
  const id =
    String(
      source.id ||
        source.photoId ||
        source.photo_id ||
        source.captureId ||
        source.capture_id ||
        `${title}-${location}-${timestampMs}`,
    );
  const clientRef = String(source.clientRef || source.client_ref || id);

  return {
    id,
    clientRef,
    level,
    title,
    location,
    type: source.type || source.category || source.scene || "现场采集",
    source: source.source || source.device || source.camera || getCameraTopic(),
    note: source.note || source.description || source.message || "等待现场补充说明",
    alarmId: source.alarmId || source.alarm_id || source.eventId || source.event_id || null,
    imageUrl,
    timestampMs,
    timestampText: formatTime(timestampMs),
    fileName: source.fileName || source.file_name || null,
    mimeType: source.mimeType || source.mime_type || null,
  };
}

function upsertItem(list, item, maxSize) {
  const next = [
    item,
    ...list.filter((entry) => {
      const sameId = entry.id === item.id;
      const sameClientRef = entry.clientRef && item.clientRef && entry.clientRef === item.clientRef;
      return !sameId && !sameClientRef;
    }),
  ];
  next.sort((left, right) => right.timestampMs - left.timestampMs);
  return next.slice(0, maxSize);
}

function splitDataUrl(value) {
  const match = /^data:([^;]+);base64,(.+)$/i.exec(String(value || "").trim());
  if (!match) {
    return null;
  }
  return {
    mimeType: match[1],
    base64: match[2],
  };
}

function buildPhotoPersistencePayload(sourcePayload, photo) {
  const source = sourcePayload && typeof sourcePayload === "object" ? sourcePayload : {};
  const imageCandidate = String(
    source.dataUrl ||
      source.imageUrl ||
      source.photoUrl ||
      source.snapshotUrl ||
      source.url ||
      source.src ||
      source.path ||
      photo.imageUrl ||
      "",
  ).trim();
  const dataUrlParts = splitDataUrl(imageCandidate);

  return {
    clientRef: photo.clientRef || photo.id,
    title: source.title || photo.title,
    location: source.location || photo.location,
    type: source.type || source.category || source.scene || photo.type,
    source: source.source || photo.source,
    note: source.note || source.description || source.message || photo.note,
    level: source.level || source.severity || photo.level,
    alarmId: source.alarmId || source.alarm_id || photo.alarmId || null,
    capturedAt:
      source.capturedAt ||
      source.captureTime ||
      source.timestamp ||
      source.time ||
      new Date(photo.timestampMs).toISOString(),
    originalName: source.originalName || source.original_name || source.fileName || source.file_name || photo.fileName || null,
    mimeType: source.mimeType || source.mime_type || dataUrlParts?.mimeType || photo.mimeType || null,
    dataUrl: dataUrlParts ? imageCandidate : null,
    base64: !dataUrlParts ? source.base64 || source.imageBase64 || null : null,
    imageUrl: !dataUrlParts ? imageCandidate || null : null,
  };
}

async function loadPersistedPhotos() {
  if (!PHOTO_DATABASE_ENABLED) {
    return;
  }

  try {
    const response = await fetch(`${PHOTO_DATABASE_ENDPOINT}?limit=${MAX_PHOTOS}`);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const payload = await response.json();
    const items = Array.isArray(payload.items) ? payload.items : [];
    items.forEach((item) => {
      state.photos = upsertItem(state.photos, normalizePhoto(item), MAX_PHOTOS);
    });
    renderAll();
  } catch (error) {
    log(`读取照片数据库失败：${error?.message || error}`);
  }
}

async function persistPhotoToDatabase(sourcePayload, photo) {
  if (!PHOTO_DATABASE_ENABLED) {
    return;
  }

  const payload = buildPhotoPersistencePayload(sourcePayload, photo);
  if (!payload.dataUrl && !payload.base64 && !payload.imageUrl) {
    return;
  }

  try {
    const response = await fetch(PHOTO_DATABASE_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const failure = await response.json().catch(() => ({}));
      throw new Error(failure.error || `HTTP ${response.status}`);
    }

    const result = await response.json();
    if (!result.photo) {
      return;
    }

    const persistedPhoto = normalizePhoto(result.photo);
    state.photos = upsertItem(state.photos, persistedPhoto, MAX_PHOTOS);
    if (!state.selectedPhotoId || state.selectedPhotoId === photo.id || state.selectedPhotoId === photo.clientRef) {
      state.selectedPhotoId = persistedPhoto.id;
    }
    renderAll();
    log(`照片已入库：${result.photo.fileName || persistedPhoto.clientRef}`);
  } catch (error) {
    log(`照片入库失败：${error?.message || error}`);
  }
}

function ensureSelections() {
  if (!state.alarms.find((alarm) => alarm.id === state.selectedAlarmId)) {
    state.selectedAlarmId = state.alarms[0]?.id || null;
  }
  if (!state.photos.find((photo) => photo.id === state.selectedPhotoId)) {
    state.selectedPhotoId = state.photos[0]?.id || null;
  }
}

function getSelectedAlarm() {
  ensureSelections();
  return state.alarms.find((alarm) => alarm.id === state.selectedAlarmId) || null;
}

function getSelectedPhoto() {
  ensureSelections();
  return state.photos.find((photo) => photo.id === state.selectedPhotoId) || null;
}

function getAlarmCounts() {
  return state.alarms.reduce(
    (counts, alarm) => {
      counts.total += 1;
      counts[alarm.level] = (counts[alarm.level] || 0) + 1;
      if (alarm.status === "active") {
        counts.active += 1;
      }
      return counts;
    },
    { total: 0, active: 0, critical: 0, high: 0, medium: 0, low: 0, normal: 0 },
  );
}

function getHighestSeverity() {
  const counts = getAlarmCounts();
  if (counts.critical) {
    return "critical";
  }
  if (counts.high) {
    return "high";
  }
  if (counts.medium) {
    return "medium";
  }
  if (counts.low) {
    return "low";
  }
  return "normal";
}

function getRelatedPhotos(alarm) {
  if (!alarm) {
    return state.photos.slice(0, 8);
  }
  const matched = state.photos.filter((photo) => {
    if (alarm.photoId && photo.id === String(alarm.photoId)) {
      return true;
    }
    if (photo.alarmId && String(photo.alarmId) === alarm.id) {
      return true;
    }
    if (photo.location === alarm.location) {
      return true;
    }
    return photo.level === alarm.level;
  });
  return matched.slice(0, 8);
}

function renderPageMeta() {
  const meta = viewMeta[state.activeView] || viewMeta.dashboard;
  elements.summaryViewName.textContent = meta.name;
  elements.bannerEyebrow.textContent = meta.eyebrow;
  elements.bannerTitle.textContent = meta.title;
  elements.bannerDescription.textContent = meta.description;
}

function renderSummaries() {
  const counts = getAlarmCounts();
  const highestSeverity = getHighestSeverity();
  const highestMeta = getSeverityMeta(highestSeverity);

  elements.summaryPlatformStatus.textContent = state.rosConnected ? "已连接" : "未连接";
  elements.summaryPlatformStatus.className = state.rosConnected ? "level-normal" : "level-warning";
  elements.summaryAlarmCount.textContent = String(counts.active);
  elements.summaryPriorityCount.textContent = String(counts.critical + counts.high);
  elements.summaryPhotoCount.textContent = String(state.photos.length);

  elements.overviewRosState.textContent = state.rosConnected ? "连接正常" : "等待连接";
  elements.overviewCameraState.textContent = getCameraStatusText();
  elements.overviewAlarmState.textContent = counts.active ? `${highestMeta.label}级 ${counts.active} 条` : "暂无实时报警";
  elements.overviewCaptureState.textContent = state.photos[0]
    ? `${state.photos.length} 张 / ${getRelativeTime(state.photos[0].timestampMs)}`
    : "暂无采集";

  elements.dashboardAlarmCountChip.textContent = `${counts.total} 条`;
  elements.dashboardPhotoCountChip.textContent = `${state.photos.length} 张`;
  elements.monitorAlertCount.textContent = String(counts.active);
  elements.monitorCriticalCount.textContent = String(counts.critical + counts.high);
  elements.alertCountCritical.textContent = String(counts.critical);
  elements.alertCountHigh.textContent = String(counts.high);
  elements.alertCountMedium.textContent = String(counts.medium);
  elements.alertCountLow.textContent = String(counts.low + counts.normal);
  elements.alertCenterCountChip.textContent = `${counts.total} 条`;
  elements.monitorPhotoCountChip.textContent = `${state.photos.length} 张`;
}

function renderCameraState() {
  const statusText = getCameraStatusText();
  const urlText = state.cameraUrl || "等待加载";
  const activeSurface = getActiveCameraSurface();
  const loadingCopy = {
    title: "视频加载中",
    text: "正在连接实时视频流，请稍候",
  };
  const errorCopy = {
    title: "视频流加载失败",
    text: state.cameraError || "请检查 web_video_server、话题名和视频端口",
  };

  elements.cameraUrlText.textContent = urlText;
  elements.dashboardCameraUrlText.textContent = urlText;
  elements.dashboardCameraState.textContent = statusText;

  getCameraSurfaces().forEach((surface) => {
    const { image, empty, idleTitle, idleText } = surface;
    const showVideo = state.cameraStatus === "live" && Boolean(activeSurface) && image === activeSurface.image;
    const showOverlay = !showVideo;
    const message =
      state.cameraStatus === "loading"
        ? loadingCopy
        : state.cameraStatus === "error"
          ? errorCopy
          : { title: idleTitle, text: idleText };

    image.classList.toggle("active", showVideo);
    empty.style.display = showOverlay ? "grid" : "none";
    if (showOverlay) {
      empty.innerHTML = `<strong>${escapeHtml(message.title)}</strong><span>${escapeHtml(message.text)}</span>`;
    }
  });
}

function renderAlarmList(container, emptyElement, alarms, options = {}) {
  const { selectedId = "", emptyTitle = "等待报警数据", emptyText = "连接 ROS 并订阅报警话题后显示" } = options;
  if (!alarms.length) {
    container.innerHTML = "";
    emptyElement.classList.remove("hidden");
    emptyElement.innerHTML = `<strong>${escapeHtml(emptyTitle)}</strong><span>${escapeHtml(emptyText)}</span>`;
    return;
  }

  emptyElement.classList.add("hidden");
  container.innerHTML = alarms
    .map((alarm) => {
      const severity = getSeverityMeta(alarm.level);
      return `
        <button class="alarm-item${alarm.id === selectedId ? " active" : ""}" type="button" data-alarm-id="${escapeHtml(alarm.id)}">
          <div class="alarm-item-top">
            <span class="severity-chip ${severity.className}">${severity.label}</span>
            <span class="alarm-time">${escapeHtml(getRelativeTime(alarm.timestampMs))}</span>
          </div>
          <strong>${escapeHtml(alarm.title)}</strong>
          <p>${escapeHtml(alarm.message)}</p>
          <div class="alarm-meta">
            <span>${escapeHtml(alarm.location)}</span>
            <span>${escapeHtml(getStatusLabel(alarm.status))}</span>
          </div>
        </button>
      `;
    })
    .join("");
}

function renderPhotoGrid(container, emptyElement, photos, options = {}) {
  const { selectedId = "", emptyTitle = "等待采集照片", emptyText = "连接 ROS 并接收采集照片消息后显示" } = options;
  if (!photos.length) {
    container.innerHTML = "";
    emptyElement.classList.remove("hidden");
    emptyElement.innerHTML = `<strong>${escapeHtml(emptyTitle)}</strong><span>${escapeHtml(emptyText)}</span>`;
    return;
  }

  emptyElement.classList.add("hidden");
  container.innerHTML = photos
    .map((photo) => {
      const severity = getSeverityMeta(photo.level);
      const imageMarkup = photo.imageUrl
        ? `<img src="${escapeHtml(photo.imageUrl)}" alt="${escapeHtml(photo.title)}" loading="lazy" />`
        : `<div class="photo-thumb-empty">暂无图像</div>`;
      return `
        <button class="photo-card${photo.id === selectedId ? " active" : ""}" type="button" data-photo-id="${escapeHtml(photo.id)}">
          <div class="photo-thumb">
            ${imageMarkup}
            <span class="severity-chip ${severity.className} small">${severity.label}</span>
          </div>
          <div class="photo-caption">
            <strong>${escapeHtml(photo.title)}</strong>
            <span>${escapeHtml(photo.location)}</span>
            <span>${escapeHtml(photo.timestampText)}</span>
          </div>
        </button>
      `;
    })
    .join("");
}

function renderPhotoDetail(prefix, photo) {
  const emptyElement = elements[`${prefix}PhotoDetailEmpty`];
  const panel = elements[`${prefix}PhotoDetailPanel`];
  const image = elements[`${prefix}PhotoDetailImage`];
  const title = elements[`${prefix}PhotoDetailTitle`];
  const capturedAt = elements[`${prefix}PhotoDetailCapturedAt`];
  const location = elements[`${prefix}PhotoDetailLocation`];
  const type = elements[`${prefix}PhotoDetailType`];
  const source = elements[`${prefix}PhotoDetailSource`];
  const note = elements[`${prefix}PhotoDetailNote`];

  if (!photo) {
    emptyElement.classList.remove("hidden");
    panel.classList.add("hidden");
    return;
  }

  emptyElement.classList.add("hidden");
  panel.classList.remove("hidden");
  image.src = photo.imageUrl || "";
  image.alt = photo.title;
  title.textContent = photo.title;
  capturedAt.textContent = photo.timestampText;
  location.textContent = photo.location;
  type.textContent = photo.type;
  source.textContent = photo.source;
  note.textContent = photo.note;
}

function syncInputValue(input, value) {
  if (document.activeElement !== input) {
    input.value = value;
  }
}

function setSelectOptions(select, items, selectedValue, emptyLabel) {
  const normalized = Array.isArray(items) ? items : [];
  if (!normalized.length) {
    select.innerHTML = `<option value="">${escapeHtml(emptyLabel)}</option>`;
    select.value = "";
    return;
  }

  select.innerHTML = normalized
    .map((item) => {
      const option = typeof item === "string" ? { value: item, label: item } : item;
      return `<option value="${escapeHtml(option.value)}">${escapeHtml(option.label)}</option>`;
    })
    .join("");

  if (normalized.some((item) => (typeof item === "string" ? item : item.value) === selectedValue)) {
    select.value = selectedValue;
  } else {
    select.selectedIndex = 0;
  }
}

function renderWaypointList() {
  const waypoints = state.routeDraft.waypoints;
  const currentMissionWaypointId = state.missionStatus.currentWaypointId;
  const isMissionActive = ["running", "starting", "waiting_photo", "paused"].includes(state.missionStatus.state);
  const progressCurrent = state.missionStatus.waypointCount
    ? Math.min(state.missionStatus.waypointCount, Math.max(0, state.missionStatus.currentWaypointIndex + 1))
    : 0;

  elements.monitorRoutePointCountChip.textContent = `${waypoints.length} 个`;
  elements.monitorRouteDraftText.textContent = state.routeDraft.routeName || "未创建";
  elements.monitorRouteMapText.textContent = state.routeDraft.mapName || state.activeMapName || "未加载地图";

  if (!waypoints.length) {
    elements.monitorWaypointList.innerHTML = "";
    elements.monitorWaypointEmpty.classList.remove("hidden");
    return;
  }

  elements.monitorWaypointEmpty.classList.add("hidden");
  elements.monitorWaypointList.innerHTML = waypoints
    .map((waypoint, index) => {
      const isActive = waypoint.id === currentMissionWaypointId;
      const isReached = isMissionActive && index < progressCurrent - 1;
      const isCurrent = isMissionActive && index === progressCurrent - 1;
      const isUpcoming = isMissionActive && index >= progressCurrent;
      const isPhotographed = state.photographedWaypoints.has(waypoint.id);
      let reachableClass = "";
      let statusText = "";
      if (isMissionActive) {
        if (isReached) {
          reachableClass = isPhotographed ? "wp-photographed" : "wp-reached";
          statusText = isPhotographed ? "已拍照" : "已完成";
        } else if (isCurrent) {
          reachableClass = "wp-current";
          statusText = state.missionStatus.waitingPhoto ? "等待拍照" : "导航中";
        } else {
          reachableClass = "wp-upcoming";
          statusText = "待到达";
        }
      }
      const isEditable = !isMissionActive || index >= progressCurrent;
      const disabledAttr = isEditable ? "" : "disabled";
      return `
        <div class="waypoint-item${isActive ? " active" : ""} ${reachableClass}" data-waypoint-id="${escapeHtml(waypoint.id)}">
          ${isMissionActive ? `<span class="waypoint-status-tag ${reachableClass}">${statusText}</span>` : ""}
          <div class="waypoint-item-top">
            <span class="waypoint-order">${index + 1}</span>
            <input
              class="waypoint-name-input"
              type="text"
              value="${escapeHtml(waypoint.name)}"
              data-waypoint-id="${escapeHtml(waypoint.id)}"
              data-waypoint-field="name"
              ${disabledAttr}
            />
          </div>
          <div class="waypoint-meta">
            <div>
              <span>X</span>
              <strong>${escapeHtml(formatCoordinate(waypoint.x))}</strong>
            </div>
            <div>
              <span>Y</span>
              <strong>${escapeHtml(formatCoordinate(waypoint.y))}</strong>
            </div>
            <div>
              <span>Yaw</span>
              <strong>${escapeHtml(formatCoordinate(waypoint.yaw))}</strong>
            </div>
          </div>
          <label class="waypoint-toggle">
            <span>到点拍照</span>
            <input
              type="checkbox"
              data-waypoint-id="${escapeHtml(waypoint.id)}"
              data-waypoint-field="photoRequired"
              ${waypoint.photoRequired ? "checked" : ""}
              ${disabledAttr}
            />
          </label>
          <div class="waypoint-actions">
            <button class="control-btn" type="button" data-waypoint-action="up" data-waypoint-id="${escapeHtml(waypoint.id)}" ${disabledAttr}>上移</button>
            <button class="control-btn" type="button" data-waypoint-action="down" data-waypoint-id="${escapeHtml(waypoint.id)}" ${disabledAttr}>下移</button>
            <button class="control-btn danger" type="button" data-waypoint-action="delete" data-waypoint-id="${escapeHtml(waypoint.id)}" ${disabledAttr}>删除</button>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderMapCanvas() {
  const canvas = elements.monitorMapCanvas;
  const map = state.map;
  const size = syncMapCanvasSize();
  if (!canvas || !size) {
    return;
  }

  const ctx = canvas.getContext("2d");
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!map?.width || !map?.height || !map?.resolution) {
    elements.monitorMapEmpty.classList.remove("hidden");
    return;
  }

  const transform = getMapTransform(canvas, map);
  if (!transform) {
    elements.monitorMapEmpty.classList.remove("hidden");
    return;
  }

  elements.monitorMapEmpty.classList.add("hidden");

  const rasterCanvas = document.createElement("canvas");
  rasterCanvas.width = map.width;
  rasterCanvas.height = map.height;
  const rasterContext = rasterCanvas.getContext("2d");
  const imageData = rasterContext.createImageData(map.width, map.height);
  for (let y = 0; y < map.height; y += 1) {
    for (let x = 0; x < map.width; x += 1) {
      const sourceIndex = x + y * map.width;
      const targetY = map.height - 1 - y;
      const targetIndex = (x + targetY * map.width) * 4;
      const cell = Number(map.data[sourceIndex]);
      const channel = cell < 0 ? 206 : Math.max(0, 255 - Math.round((cell / 100) * 255));
      imageData.data[targetIndex] = channel;
      imageData.data[targetIndex + 1] = channel;
      imageData.data[targetIndex + 2] = channel;
      imageData.data[targetIndex + 3] = 255;
    }
  }
  rasterContext.putImageData(imageData, 0, 0);

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    rasterCanvas,
    transform.offsetX,
    transform.offsetY,
    transform.worldWidth * transform.scale,
    transform.worldHeight * transform.scale,
  );

  const scanTransform = state.laserScan?.frameId ? resolveTfTransform(DEFAULT_MAP_FRAME, state.laserScan.frameId) : null;
  const lidarPose = scanTransform ||
    (state.robotPose ? { x: state.robotPose.x, y: state.robotPose.y, yaw: state.robotPose.yaw || 0 } : null);

  if (lidarPose && state.laserScan?.points?.length) {
    ctx.save();
    ctx.fillStyle = "rgba(21, 128, 61, 0.62)";
    state.laserScan.points.forEach((point) => {
      const worldPoint = {
        x: lidarPose.x + Math.cos(lidarPose.yaw) * point.x - Math.sin(lidarPose.yaw) * point.y,
        y: lidarPose.y + Math.sin(lidarPose.yaw) * point.x + Math.cos(lidarPose.yaw) * point.y,
      };
      const canvasPoint = worldToCanvasPoint(map, transform, worldPoint.x, worldPoint.y);
      ctx.fillRect(canvasPoint.x - 1.5, canvasPoint.y - 1.5, 3, 3);
    });
    ctx.restore();
  }

  ctx.strokeStyle = "rgba(15, 61, 104, 0.45)";
  ctx.lineWidth = 2;
  ctx.strokeRect(
    transform.offsetX,
    transform.offsetY,
    transform.worldWidth * transform.scale,
    transform.worldHeight * transform.scale,
  );

  const routeToDraw =
    state.routeDraft.mapName === state.activeMapName && state.routeDraft.waypoints.length
      ? state.routeDraft
      : getCurrentMissionRoute();

  if (routeToDraw?.waypoints?.length && routeToDraw.mapName === state.activeMapName) {
    ctx.save();
    ctx.strokeStyle = "rgba(180, 35, 24, 0.72)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    routeToDraw.waypoints.forEach((waypoint, index) => {
      const point = worldToCanvasPoint(map, transform, waypoint.x, waypoint.y);
      if (index === 0) {
        ctx.moveTo(point.x, point.y);
      } else {
        ctx.lineTo(point.x, point.y);
        const prev = routeToDraw.waypoints[index - 1];
        const dist = Math.sqrt((waypoint.x - prev.x) ** 2 + (waypoint.y - prev.y) ** 2);
        const midX = (point.x + worldToCanvasPoint(map, transform, prev.x, prev.y).x) / 2;
        const midY = (point.y + worldToCanvasPoint(map, transform, prev.x, prev.y).y) / 2;
        ctx.fillStyle = "rgba(15, 61, 104, 0.65)";
        ctx.font = `${Math.max(10, Math.round(canvas.width * 0.012))}px Microsoft YaHei`;
        ctx.fillText(`${dist.toFixed(1)}m`, midX + 6, midY - 6);
      }
    });
    ctx.stroke();

    routeToDraw.waypoints.forEach((waypoint, index) => {
      const point = worldToCanvasPoint(map, transform, waypoint.x, waypoint.y);
      const isCurrent = waypoint.id === state.missionStatus.currentWaypointId;
      const isPhotographed = state.photographedWaypoints.has(waypoint.id);
      const isPhotoWaiting = isCurrent && state.missionStatus.waitingPhoto;

      if (isPhotoWaiting) {
        ctx.fillStyle = "rgba(217, 119, 6, 0.25)";
        ctx.beginPath();
        ctx.arc(point.x, point.y, 16, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = isPhotographed ? "#15803d" : isCurrent ? "#b42318" : "#0f3d68";
      ctx.beginPath();
      ctx.arc(point.x, point.y, isCurrent ? 10 : 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = `${Math.max(12, Math.round(canvas.width * 0.016))}px Microsoft YaHei`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(index + 1), point.x, point.y);
    });
    ctx.restore();
  }

  if (state.robotPose) {
    const point = worldToCanvasPoint(map, transform, state.robotPose.x, state.robotPose.y);
    const heading = state.robotPose.yaw || 0;
    ctx.save();
    ctx.translate(point.x, point.y);
    ctx.rotate(-heading);
    ctx.fillStyle = "#15803d";
    ctx.strokeStyle = "#0f3d68";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.lineTo(-10, 10);
    ctx.lineTo(-6, 0);
    ctx.lineTo(-10, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  if (state.navigationGoal && state.navStatus === "active") {
    const goalPoint = worldToCanvasPoint(map, transform, state.navigationGoal.x, state.navigationGoal.y);
    ctx.save();
    ctx.strokeStyle = "rgba(21, 128, 61, 0.7)";
    ctx.lineWidth = 2;
    const size = 14;
    ctx.beginPath();
    ctx.moveTo(goalPoint.x - size, goalPoint.y);
    ctx.lineTo(goalPoint.x + size, goalPoint.y);
    ctx.moveTo(goalPoint.x, goalPoint.y - size);
    ctx.lineTo(goalPoint.x, goalPoint.y + size);
    ctx.stroke();
    ctx.fillStyle = "#15803d";
    ctx.beginPath();
    ctx.arc(goalPoint.x, goalPoint.y, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (state.navigationPath && state.navStatus === "active") {
    ctx.save();
    ctx.strokeStyle = "rgba(37, 99, 235, 0.7)";
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    const first = worldToCanvasPoint(map, transform, state.navigationPath[0].x, state.navigationPath[0].y);
    ctx.moveTo(first.x, first.y);
    for (let i = 1; i < state.navigationPath.length; i++) {
      const pt = worldToCanvasPoint(map, transform, state.navigationPath[i].x, state.navigationPath[i].y);
      ctx.lineTo(pt.x, pt.y);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  if (state.interactionStart && state.interactionCurrent) {
    const from = worldToCanvasPoint(map, transform, state.interactionStart.x, state.interactionStart.y);
    const to = worldToCanvasPoint(map, transform, state.interactionCurrent.x, state.interactionCurrent.y);
    ctx.save();
    ctx.setLineDash([10, 6]);
    ctx.strokeStyle = "rgba(217, 119, 6, 0.9)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "rgba(217, 119, 6, 0.9)";
    ctx.beginPath();
    ctx.arc(from.x, from.y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function renderWorkstation() {
  const missionStateMeta = getMissionStateMeta(state.missionStatus.state);
  const missionWaypoint = getCurrentMissionWaypoint();
  const selectedMapName = state.activeMapName || getSelectedMapName();
  const selectedRouteName = getSelectedRouteName();
  const progressCurrent = state.missionStatus.waypointCount
    ? Math.min(state.missionStatus.waypointCount, Math.max(0, state.missionStatus.currentWaypointIndex + 1))
    : 0;

  setSelectOptions(
    elements.monitorMapSelect,
    state.availableMaps.map((name) => ({ value: name, label: name })),
    selectedMapName,
    "暂无地图",
  );
  setSelectOptions(
    elements.monitorRouteSelect,
    state.availableRoutes.map((route) => ({ value: route.routeName, label: route.routeName })),
    selectedRouteName,
    "暂无路线",
  );

  syncInputValue(elements.monitorMapNameInput, elements.monitorMapNameInput.value.trim() || selectedMapName || "");
  syncInputValue(
    elements.monitorRouteNameInput,
    elements.monitorRouteNameInput.value.trim() || state.routeDraft.routeName || selectedRouteName || "",
  );

  elements.monitorMapModeChip.textContent = getModeLabel(state.missionStatus.mode);
  elements.monitorInteractionModeText.textContent = getInteractionModeLabel(state.interactionMode);
  elements.monitorMapStatusText.textContent = state.map
    ? `${getModeLabel(state.missionStatus.mode)} / 地图在线`
    : getModeLabel(state.missionStatus.mode);
  elements.monitorRobotPoseText.textContent = state.robotPose
    ? `${formatCoordinate(state.robotPose.x)}, ${formatCoordinate(state.robotPose.y)} / ${formatCoordinate(state.robotPose.yaw)}`
    : "等待定位";
  elements.monitorNavStatusText.textContent = getNavStatusLabel(state.missionStatus.navStatus || state.navStatus);
  elements.monitorNavDistanceText.textContent = getNavDistanceText();
  elements.monitorLidarStatusText.textContent = state.laserScan
    ? state.robotPose || resolveTfTransform(DEFAULT_MAP_FRAME, state.laserScan.frameId)
      ? `在线 / ${state.laserScan.pointCount} 点`
      : `已接收 / ${state.laserScan.pointCount} 点`
    : `等待 ${getScanTopic()}`;
  elements.monitorMapInfoText.textContent = state.map
    ? `${state.map.width} x ${state.map.height} / ${state.map.resolution.toFixed(3)} m`
    : "等待 /map";
  elements.monitorActiveMapText.textContent = state.activeMapName || state.missionStatus.mapName || "未加载";

  elements.monitorMissionStateChip.className = `severity-chip ${missionStateMeta.className}`;
  elements.monitorMissionStateChip.textContent = missionStateMeta.label;
  elements.monitorMissionRouteText.textContent = state.missionStatus.routeName || "未启动";
  elements.monitorMissionModeText.textContent = getModeLabel(state.missionStatus.mode);
  elements.monitorMissionMapText.textContent = state.missionStatus.mapName || state.activeMapName || "未加载";
  elements.monitorMissionRunIdText.textContent = state.missionStatus.runId || "-";
  elements.monitorMissionWaypointText.textContent = missionWaypoint?.name || state.missionStatus.currentWaypointId || "-";
  elements.monitorMissionProgressText.textContent = `${progressCurrent} / ${state.missionStatus.waypointCount || 0}`;
  elements.monitorMissionMessageText.textContent = state.missionStatus.message || "等待任务";

  elements.missionPhotoRouteText.textContent = state.missionStatus.routeName || "等待任务";
  elements.missionPhotoWaypointText.textContent = missionWaypoint?.name || state.missionStatus.currentWaypointId || "等待任务";
  elements.missionPhotoStateText.textContent = state.missionStatus.waitingPhoto ? "等待人工拍照" : "未进入拍照点";
  elements.missionPhotoHint.textContent = state.missionStatus.waitingPhoto
    ? "已到达拍照点，请点击按钮发送拍照请求，并等待 /safepro/photo_events 回传。"
    : "到达拍照点后，向 /safepro/photo_capture_request 发送拍照请求。";

  const captureCard = document.querySelector(".capture-action-card");
  if (captureCard) {
    captureCard.classList.toggle("awaiting-photo", state.missionStatus.waitingPhoto);
  }

  if (state.missionStatus.waitingPhoto && !state.lastWaitingPhoto) {
    appendTaskLog("到达拍照点", `点位: ${state.missionStatus.currentWaypointId || getCurrentMissionWaypoint()?.name || "-"}`);
  }
  state.lastWaitingPhoto = state.missionStatus.waitingPhoto;

  elements.takeMissionPhotoBtn.disabled = !state.rosConnected || !state.missionStatus.waitingPhoto;
  elements.startMappingBtn.disabled = !state.rosConnected;
  elements.stopMappingBtn.disabled = !state.rosConnected;
  elements.refreshWorkbenchBtn.disabled = !state.rosConnected;
  elements.saveMapBtn.disabled = !state.rosConnected || !elements.monitorMapNameInput.value.trim();
  elements.loadMapBtn.disabled = !state.rosConnected || !getSelectedMapName();
  elements.setInitialPoseBtn.disabled = !state.rosConnected || !state.map;
  elements.newRouteBtn.disabled = !state.rosConnected || !state.activeMapName;
  elements.appendWaypointModeBtn.disabled = !state.rosConnected || !state.activeMapName;
  elements.saveRouteBtn.disabled =
    !state.rosConnected || !state.routeDraft.mapName || !state.routeDraft.waypoints.length || !elements.monitorRouteNameInput.value.trim();
  elements.startMissionBtn.disabled = !state.rosConnected || !state.activeMapName || !getSelectedRouteName();
  elements.missionPauseBtn.disabled = !state.rosConnected || state.missionStatus.state !== "running";
  elements.missionResumeBtn.disabled = !state.rosConnected || state.missionStatus.state !== "paused";
  elements.missionCancelBtn.disabled = !state.rosConnected || !["running", "paused", "waiting_photo", "starting"].includes(state.missionStatus.state);
  elements.missionSkipPhotoBtn.disabled = !state.rosConnected || state.missionStatus.state !== "waiting_photo";

  elements.setInitialPoseBtn.textContent =
    state.interactionMode === MAP_INTERACTION_MODES.initialPose ? "退出初始位姿" : "设置初始位姿";
  elements.appendWaypointModeBtn.textContent =
    state.interactionMode === MAP_INTERACTION_MODES.waypoint ? "结束点选" : "点选路径点";
  if (elements.navigateToBtn) {
    elements.navigateToBtn.textContent =
      state.interactionMode === MAP_INTERACTION_MODES.navigation ? "退出导航模式" : "导航到此处";
    elements.navigateToBtn.disabled = !state.rosConnected || !state.map;
  }
  if (elements.cancelNavGoalBtn) {
    elements.cancelNavGoalBtn.disabled = !state.rosConnected || !state.navigationGoal || state.navStatus !== "active";
  }

  renderWaypointList();
  renderMapCanvas();
  if (state.activeView === "tasks") {
    renderTaskPage();
  }
}

function renderTaskPage() {
  const missionStateMeta = getMissionStateMeta(state.missionStatus.state);
  const missionWaypoint = getCurrentMissionWaypoint();
  const progressCurrent = state.missionStatus.waypointCount
    ? Math.min(state.missionStatus.waypointCount, Math.max(0, state.missionStatus.currentWaypointIndex + 1))
    : 0;
  const progressPercent = state.missionStatus.waypointCount
    ? Math.round((progressCurrent / state.missionStatus.waypointCount) * 100)
    : 0;
  const isRunning = ["running", "starting", "waiting_photo", "paused"].includes(state.missionStatus.state);

  elements.taskMissionStateChip.className = `severity-chip ${missionStateMeta.className}`;
  elements.taskMissionStateChip.textContent = missionStateMeta.label;

  elements.taskModeBadge.textContent = getModeLabel(state.missionStatus.mode);
  elements.taskModeBadge.className = `task-mode-badge${state.missionStatus.mode === "mapping" ? " mode-mapping" : ""}${state.missionStatus.mode === "localization" ? " mode-localization" : ""}`;
  elements.taskRouteTitle.textContent = isRunning
    ? `${state.missionStatus.routeName || "未命名路线"}`
    : state.missionStatus.runId ? state.missionStatus.routeName : "未启动巡检";
  elements.taskMissionMessage.textContent = state.missionStatus.message
    || (isRunning ? "巡检任务执行中" : "连接 ROS 后可在视频监控页启动巡检任务");

  elements.taskProgressText.textContent = `${progressCurrent} / ${state.missionStatus.waypointCount || 0}`;
  elements.taskProgressFill.style.width = `${progressPercent}%`;

  elements.taskModeText.textContent = getModeLabel(state.missionStatus.mode);
  elements.taskMapText.textContent = state.missionStatus.mapName || state.activeMapName || "未加载";
  elements.taskRunIdText.textContent = state.missionStatus.runId || "-";
  elements.taskWaypointText.textContent = missionWaypoint?.name || state.missionStatus.currentWaypointId || "-";
  elements.taskNavStatusText.textContent = getNavStatusLabel(state.missionStatus.navStatus || state.navStatus);
  elements.taskPhotoStateText.textContent = state.missionStatus.waitingPhoto
    ? "等待人工拍照"
    : missionWaypoint?.photoRequired
      ? "拍照点 (未触发)"
      : "无需拍照";

  const route = getCurrentMissionRoute();
  const waypoints = route?.waypoints || [];
  elements.taskWaypointCount.textContent = `${waypoints.length} 个`;

  if (!waypoints.length) {
    elements.taskWaypointList.innerHTML = "";
    elements.taskWaypointEmpty.classList.remove("hidden");
  } else {
    elements.taskWaypointEmpty.classList.add("hidden");
    elements.taskWaypointList.innerHTML = waypoints
      .map((wp, i) => {
        let rowClass = "";
        let statusLabel = "";
        if (i < progressCurrent - 1 || (i === progressCurrent - 1 && state.missionStatus.state === "completed")) {
          rowClass = "reached";
          statusLabel = state.photographedWaypoints.has(wp.id) ? "已拍照" : "已完成";
        } else if (i === progressCurrent - 1 && isRunning) {
          if (state.missionStatus.waitingPhoto) {
            rowClass = "reached";
            statusLabel = "已到达";
          } else {
            rowClass = "current";
            statusLabel = "导航中";
          }
        } else if (i === progressCurrent && wp.photoRequired && state.missionStatus.waitingPhoto) {
          rowClass = "current";
          statusLabel = "待拍照";
        } else {
          statusLabel = "待到达";
        }
        const isPhotographed = state.photographedWaypoints.has(wp.id);
        return `
          <div class="task-waypoint-row ${rowClass}">
            <span class="task-waypoint-index">${i + 1}</span>
            <div class="task-waypoint-info">
              <strong>${escapeHtml(wp.name)}</strong>
              <span>${formatCoordinate(wp.x)}, ${formatCoordinate(wp.y)}</span>
            </div>
            <div class="task-waypoint-badges">
              ${wp.photoRequired ? '<span class="task-waypoint-badge photo">拍照</span>' : ""}
              ${isPhotographed ? '<span class="task-waypoint-badge done">已拍照</span>' : ""}
              <span class="task-waypoint-badge status ${rowClass === "reached" ? "done" : rowClass === "current" ? "photo" : ""}">${statusLabel}</span>
            </div>
          </div>
        `;
      })
      .join("");
  }

  if (!state.taskLog.length) {
    elements.taskLogList.innerHTML = "";
    elements.taskLogEmpty.classList.remove("hidden");
  } else {
    elements.taskLogEmpty.classList.add("hidden");
    elements.taskLogList.innerHTML = state.taskLog
      .slice(-30)
      .reverse()
      .map((entry) => `
        <div class="task-log-entry">
          <span class="task-log-time">${escapeHtml(entry.time)}</span>
          <span class="task-log-action">${escapeHtml(entry.action)}</span>
          <span class="task-log-detail">${escapeHtml(entry.detail)}</span>
        </div>
      `)
      .join("");
  }
}

function appendTaskLog(action, detail) {
  const now = new Date();
  const time = now.toLocaleTimeString("zh-CN", { hour12: false });
  state.taskLog.push({ time, action, detail });
  if (state.taskLog.length > 200) {
    state.taskLog = state.taskLog.slice(-200);
  }
  if (state.activeView === "tasks") {
    renderTaskPage();
  }
}

function renderAlarmDetail(alarm) {
  if (!alarm) {
    elements.alarmDetailEmpty.classList.remove("hidden");
    elements.alarmDetailPanel.classList.add("hidden");
    return;
  }

  const severity = getSeverityMeta(alarm.level);
  elements.alarmDetailEmpty.classList.add("hidden");
  elements.alarmDetailPanel.classList.remove("hidden");
  elements.alarmDetailLevel.className = `severity-chip ${severity.className}`;
  elements.alarmDetailLevel.textContent = severity.label;
  elements.alarmDetailTitle.textContent = alarm.title;
  elements.alarmDetailTime.textContent = alarm.timestampText;
  elements.alarmDetailLocation.textContent = alarm.location;
  elements.alarmDetailStatus.textContent = getStatusLabel(alarm.status);
  elements.alarmDetailSource.textContent = alarm.source;
  elements.alarmDetailType.textContent = alarm.eventType;
  elements.alarmDetailMessage.textContent = alarm.message;
}

function setInteractionMode(mode) {
  state.interactionMode = state.interactionMode === mode ? MAP_INTERACTION_MODES.view : mode;
  state.interactionStart = null;
  state.interactionCurrent = null;
  renderAll();
}

function replaceRouteDraft(route) {
  state.routeDraft = normalizeRoutePayload(route, route?.mapName || state.activeMapName, route?.routeName || "");
  if (!state.routeDraft.mapName) {
    state.routeDraft.mapName = state.activeMapName;
  }
  if (!state.routeDraft.routeName) {
    state.routeDraft.routeName = elements.monitorRouteNameInput.value.trim();
  }
}

function createWaypointAt(worldPoint, yaw) {
  const nextIndex = state.routeDraft.waypoints.length + 1;
  return {
    id: `wp-${String(nextIndex).padStart(3, "0")}`,
    name: `点位 ${nextIndex}`,
    x: Number(worldPoint.x.toFixed(3)),
    y: Number(worldPoint.y.toFixed(3)),
    yaw: Number(yaw.toFixed(3)),
    photoRequired: false,
  };
}

function loadRouteDraftByName(routeName) {
  const matched = state.availableRoutes.find((route) => route.routeName === routeName);
  if (!matched) {
    return;
  }
  replaceRouteDraft(matched);
  state.activeMapName = matched.mapName || state.activeMapName;
  renderAll();
}

async function refreshMapList() {
  const response = await callRosService("/safepro/map/list", "safepro_task_manager/ListMaps");
  if (response.success === false) {
    throw new Error("map list service reported failure");
  }
  state.availableMaps = Array.isArray(response.map_names) ? response.map_names.map((item) => String(item)) : [];
  if (state.activeMapName && !state.availableMaps.includes(state.activeMapName)) {
    state.activeMapName = "";
  }
  if (!state.activeMapName && state.availableMaps[0]) {
    state.activeMapName = state.availableMaps[0];
  }
}

async function refreshRouteList(mapName = state.activeMapName || getSelectedMapName()) {
  if (!mapName) {
    state.availableRoutes = [];
    return;
  }
  const previousRouteName = state.routeDraft.mapName === mapName ? state.routeDraft.routeName : "";
  const response = await callRosService("/safepro/route/list", "safepro_task_manager/ListRoutes", {
    map_name: mapName,
  });
  if (response.success === false) {
    throw new Error("route list service reported failure");
  }
  const names = Array.isArray(response.route_names) ? response.route_names : [];
  const payloads = Array.isArray(response.route_jsons) ? response.route_jsons : [];
  state.availableRoutes = names.map((routeName, index) => {
    try {
      return normalizeRoutePayload(JSON.parse(payloads[index] || "{}"), mapName, routeName);
    } catch {
      return normalizeRoutePayload({ routeName, mapName, waypoints: [] }, mapName, routeName);
    }
  });
  if (state.availableRoutes.length) {
    const routeToLoad = state.availableRoutes.some((route) => route.routeName === previousRouteName)
      ? previousRouteName
      : state.availableRoutes[0].routeName;
    loadRouteDraftByName(routeToLoad);
  } else {
    state.routeDraft = createEmptyRouteDraft(mapName);
  }
}

async function refreshWorkbenchData() {
  if (!state.rosConnected) {
    return;
  }

  try {
    await refreshMapList();
    if (state.activeMapName || getSelectedMapName()) {
      await refreshRouteList();
    }
  } catch (error) {
    log(`工作台数据刷新失败：${error?.message || error}`);
  }
  renderAll();
}

function publishNavigationGoal(worldPoint, yaw) {
  if (!state.ros) {
    throw new Error("ROS is not connected");
  }
  const goalTopic = new ROSLIB.Topic({
    ros: state.ros,
    name: "/move_base_simple/goal",
    messageType: "geometry_msgs/PoseStamped",
  });
  goalTopic.publish(
    new ROSLIB.Message({
      header: {
        frame_id: "map",
      },
      pose: {
        position: {
          x: worldPoint.x,
          y: worldPoint.y,
          z: 0,
        },
        orientation: quaternionFromYaw(yaw),
      },
    }),
  );
  state.navigationGoal = { x: worldPoint.x, y: worldPoint.y, yaw, timestamp: Date.now() };
  log(`导航目标已发送：${formatCoordinate(worldPoint.x)}, ${formatCoordinate(worldPoint.y)}`);
  if (state.activeView !== "monitoring") {
    appendTaskLog("导航目标", `坐标: ${formatCoordinate(worldPoint.x)}, ${formatCoordinate(worldPoint.y)}`);
  }
}

function cancelNavigationGoal() {
  if (!state.ros) {
    return;
  }
  const cancelTopic = new ROSLIB.Topic({
    ros: state.ros,
    name: "/move_base/cancel",
    messageType: "actionlib_msgs/GoalID",
  });
  cancelTopic.publish(new ROSLIB.Message({}));
  state.navigationGoal = null;
  state.navigationPath = null;
  log("导航目标已取消");
  appendTaskLog("取消导航", "已取消当前导航目标");
  renderAll();
}

function publishInitialPose(worldPoint, yaw) {
  if (!state.ros) {
    throw new Error("ROS is not connected");
  }
  const initialPoseTopic = new ROSLIB.Topic({
    ros: state.ros,
    name: "/initialpose",
    messageType: "geometry_msgs/PoseWithCovarianceStamped",
  });
  initialPoseTopic.publish(
    new ROSLIB.Message({
      header: {
        frame_id: "map",
      },
      pose: {
        pose: {
          position: {
            x: worldPoint.x,
            y: worldPoint.y,
            z: 0,
          },
          orientation: quaternionFromYaw(yaw),
        },
        covariance: [
          0.25, 0, 0, 0, 0, 0,
          0, 0.25, 0, 0, 0, 0,
          0, 0, 0, 0, 0, 0,
          0, 0, 0, 0, 0, 0,
          0, 0, 0, 0, 0, 0,
          0, 0, 0, 0, 0, 0.068,
        ],
      },
    }),
  );
}

function finalizeMapInteraction() {
  if (!state.interactionStart) {
    return;
  }

  const start = state.interactionStart;
  const end = state.interactionCurrent || state.interactionStart;
  const deltaX = end.x - start.x;
  const deltaY = end.y - start.y;
  const yaw = Math.abs(deltaX) + Math.abs(deltaY) < (state.map?.resolution || 0.05)
    ? state.robotPose?.yaw || 0
    : Math.atan2(deltaY, deltaX);

  if (state.interactionMode === MAP_INTERACTION_MODES.initialPose) {
    publishInitialPose(start, yaw);
    log(`初始位姿已发布：${formatCoordinate(start.x)}, ${formatCoordinate(start.y)}`);
    state.interactionMode = MAP_INTERACTION_MODES.view;
  } else if (state.interactionMode === MAP_INTERACTION_MODES.navigation) {
    try {
      publishNavigationGoal(start, yaw);
    } catch (error) {
      log(`导航目标发送失败：${error?.message || error}`);
    }
    state.interactionMode = MAP_INTERACTION_MODES.view;
  } else if (state.interactionMode === MAP_INTERACTION_MODES.waypoint) {
    if (!state.activeMapName) {
      log("请先读取地图后再添加路径点");
    } else {
      if (!state.routeDraft.mapName || state.routeDraft.mapName !== state.activeMapName) {
        state.routeDraft = createEmptyRouteDraft(state.activeMapName);
        state.routeDraft.routeName = elements.monitorRouteNameInput.value.trim();
      }
      state.routeDraft.routeName = elements.monitorRouteNameInput.value.trim() || state.routeDraft.routeName;
      state.routeDraft.mapName = state.activeMapName;
      state.routeDraft.waypoints = [...state.routeDraft.waypoints, createWaypointAt(start, yaw)];
      log(`已添加路径点：${formatCoordinate(start.x)}, ${formatCoordinate(start.y)}`);
    }
  }

  state.interactionStart = null;
  state.interactionCurrent = null;
  renderAll();
}

function handleMapPointerDown(event) {
  if (!state.map || state.interactionMode === MAP_INTERACTION_MODES.view) {
    return;
  }
  const worldPoint = getMapWorldPointFromEvent(event);
  if (!worldPoint) {
    return;
  }
  state.interactionStart = worldPoint;
  state.interactionCurrent = worldPoint;
  elements.monitorMapCanvas.setPointerCapture?.(event.pointerId);
  renderAll();
}

function handleMapPointerMove(event) {
  if (!state.interactionStart) {
    return;
  }
  const worldPoint = getMapWorldPointFromEvent(event);
  if (!worldPoint) {
    return;
  }
  state.interactionCurrent = worldPoint;
  renderAll();
}

function handleMapPointerUp() {
  finalizeMapInteraction();
}

function updateRouteWaypoint(routeId, field, value, options = {}) {
  state.routeDraft.waypoints = state.routeDraft.waypoints.map((waypoint) =>
    waypoint.id === routeId ? { ...waypoint, [field]: value } : waypoint,
  );
  if (options.render !== false) {
    renderAll();
  }
}

function reorderWaypoint(routeId, direction) {
  const currentIndex = state.routeDraft.waypoints.findIndex((waypoint) => waypoint.id === routeId);
  if (currentIndex < 0) {
    return;
  }
  const nextIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;
  if (nextIndex < 0 || nextIndex >= state.routeDraft.waypoints.length) {
    return;
  }
  const next = state.routeDraft.waypoints.slice();
  [next[currentIndex], next[nextIndex]] = [next[nextIndex], next[currentIndex]];
  state.routeDraft.waypoints = next;
  renderAll();
}

function deleteWaypoint(routeId) {
  state.routeDraft.waypoints = state.routeDraft.waypoints.filter((waypoint) => waypoint.id !== routeId);
  renderAll();
}

async function handleStartMapping() {
  try {
    const response = await callRosService("/safepro/mapping/start", "std_srvs/Trigger");
    log(response.message || "建图模式已启动");
    appendTaskLog("开始建图", "建图模式已启动");
    await refreshWorkbenchData();
  } catch (error) {
    log(`开始建图失败：${error?.message || error}`);
  }
}

async function handleStopMapping() {
  try {
    const response = await callRosService("/safepro/mapping/stop", "std_srvs/Trigger");
    log(response.message || "建图模式已结束");
    appendTaskLog("结束建图", "建图模式已结束");
    await refreshWorkbenchData();
  } catch (error) {
    log(`结束建图失败：${error?.message || error}`);
  }
}

async function handleSaveMap() {
  const mapName = elements.monitorMapNameInput.value.trim();
  if (!mapName) {
    log("请先输入地图名称");
    return;
  }

  try {
    const response = await callRosService("/safepro/map/save", "safepro_task_manager/SaveNamedMap", {
      map_name: mapName,
    });
    if (!response.success) {
      throw new Error(response.message || "map save failed");
    }
    state.activeMapName = mapName;
    log(response.message || `地图已保存：${mapName}`);
    await refreshWorkbenchData();
  } catch (error) {
    log(`保存地图失败：${error?.message || error}`);
  }
}

async function handleLoadMap() {
  const mapName = getSelectedMapName();
  if (!mapName) {
    log("请先选择要读取的地图");
    return;
  }

  try {
    const response = await callRosService("/safepro/map/load", "safepro_task_manager/LoadNamedMap", {
      map_name: mapName,
    });
    if (!response.success) {
      throw new Error(response.message || "map load failed");
    }
    state.activeMapName = mapName;
    state.routeDraft = createEmptyRouteDraft(mapName);
    log(response.message || `地图已读取：${mapName}`);
    await refreshWorkbenchData();
  } catch (error) {
    log(`读取地图失败：${error?.message || error}`);
  }
}

async function handleSaveRoute() {
  const routeName = elements.monitorRouteNameInput.value.trim();
  if (!state.activeMapName) {
    log("请先读取地图再保存路线");
    return;
  }
  if (!routeName) {
    log("请先输入路线名称");
    return;
  }
  if (!state.routeDraft.waypoints.length) {
    log("当前路线还没有路径点");
    return;
  }

  const payload = {
    routeName,
    mapName: state.activeMapName,
    waypoints: state.routeDraft.waypoints,
  };

  try {
    const response = await callRosService("/safepro/route/save", "safepro_task_manager/SaveRoute", {
      map_name: state.activeMapName,
      route_name: routeName,
      route_json: JSON.stringify(payload),
    });
    if (!response.success) {
      throw new Error(response.message || "route save failed");
    }
    state.routeDraft.routeName = routeName;
    log(response.message || `路线已保存：${routeName}`);
    await refreshRouteList(state.activeMapName);
    loadRouteDraftByName(routeName);
  } catch (error) {
    log(`保存路线失败：${error?.message || error}`);
  }
}

async function handleStartMission() {
  const mapName = state.activeMapName || getSelectedMapName();
  const routeName = getSelectedRouteName();
  if (!mapName || !routeName) {
    log("请先选择地图和路线");
    return;
  }

  try {
    const response = await callRosService("/safepro/mission/start", "safepro_task_manager/StartMission", {
      map_name: mapName,
      route_name: routeName,
    });
    if (!response.success) {
      throw new Error(response.message || "mission start failed");
    }
    state.missionStatus.runId = response.run_id || state.missionStatus.runId;
    state.photographedWaypoints.clear();
    state.lastWaitingPhoto = false;
    log(response.message || `巡检任务已启动：${routeName}`);
    appendTaskLog("任务启动", `路线: ${routeName} / 地图: ${mapName}`);
    renderAll();
  } catch (error) {
    log(`启动巡检失败：${error?.message || error}`);
  }
}

async function handleMissionControl(command) {
  if (!state.missionStatus.runId && command !== "cancel") {
    log("当前没有活动任务");
    return;
  }

  try {
    const response = await callRosService("/safepro/mission/control", "safepro_task_manager/MissionControl", {
      run_id: state.missionStatus.runId,
      command,
      waypoint_id: state.missionStatus.currentWaypointId || "",
    });
    if (!response.success) {
      throw new Error(response.message || `mission ${command} failed`);
    }
    log(response.message || `任务控制已发送：${command}`);
    appendTaskLog(`任务${command === "pause" ? "暂停" : command === "resume" ? "继续" : command === "cancel" ? "取消" : command === "skip_photo" ? "跳过拍照" : command}`, `Run ID: ${state.missionStatus.runId}`);
    renderAll();
  } catch (error) {
    log(`任务控制失败：${error?.message || error}`);
  }
}

function handleMissionStatusMessage(message) {
  const previousState = state.missionStatus.state;
  state.missionStatus = normalizeMissionStatusMessage(message);
  const newState = state.missionStatus.state;

  if (newState !== previousState) {
    if (newState === "completed") {
      appendTaskLog("任务完成", `路线: ${state.missionStatus.routeName}`);
    } else if (newState === "paused") {
      appendTaskLog("任务暂停", `路线: ${state.missionStatus.routeName}`);
    } else if (newState === "running" && previousState === "paused") {
      appendTaskLog("任务继续", `路线: ${state.missionStatus.routeName}`);
    } else if (newState === "canceled") {
      appendTaskLog("任务取消", `路线: ${state.missionStatus.routeName}`);
    } else if (newState === "error") {
      appendTaskLog("任务异常", `路线: ${state.missionStatus.routeName}`);
    }
  }

  if (state.missionStatus.routeName) {
    state.routeDraft.routeName = state.missionStatus.routeName;
  }
  if (state.missionStatus.mapName && state.missionStatus.mapName !== state.activeMapName) {
    state.activeMapName = state.missionStatus.mapName;
    void refreshRouteList(state.activeMapName).then(() => {
      if (state.missionStatus.routeName && state.availableRoutes.some((route) => route.routeName === state.missionStatus.routeName)) {
        loadRouteDraftByName(state.missionStatus.routeName);
      }
    }).catch((error) => log(`路线列表刷新失败：${error?.message || error}`));
  } else if (state.missionStatus.routeName && state.availableRoutes.some((route) => route.routeName === state.missionStatus.routeName)) {
    loadRouteDraftByName(state.missionStatus.routeName);
  }
  renderAll();
}

function handleMapFeedMessage(message) {
  state.map = normalizeMapMessage(message);
  renderAll();
}

function handlePoseFeedMessage(message) {
  state.robotPose = normalizeRobotPoseMessage(message);
  renderAll();
}

function handleLaserScanMessage(message) {
  state.laserScan = normalizeLaserScanMessage(message);
  if (!state.robotPose) {
    updateRobotPoseFromTf();
  }
  renderAll();
}

function handleTfFeedMessage(message) {
  if (!updateTfTree(message)) {
    return;
  }
  updateRobotPoseFromTf();
  if (state.map || state.laserScan) {
    renderAll();
  }
}

function handleMoveBaseStatusFeed(message) {
  const latest = message?.status_list?.[message.status_list.length - 1]?.status;
  if (latest === 0) {
    state.navStatus = "pending";
  } else if (latest === 1) {
    state.navStatus = "active";
  } else if (latest === 2) {
    state.navStatus = "preempted";
    state.navigationPath = null;
  } else if (latest === 3) {
    state.navStatus = "succeeded";
    state.navigationPath = null;
    if (state.navigationGoal) {
      log("导航到达目标点");
      appendTaskLog("导航到达", `坐标: ${formatCoordinate(state.navigationGoal.x)}, ${formatCoordinate(state.navigationGoal.y)}`);
      state.navigationGoal = null;
    }
  } else if (latest === 4) {
    state.navStatus = "aborted";
    state.navigationPath = null;
    if (state.navigationGoal) {
      log("导航目标被中断");
      state.navigationGoal = null;
    }
  } else {
    state.navStatus = "idle";
  }
  renderAll();
}

function handleNavPathMessage(message) {
  if (!message?.poses?.length) {
    return;
  }
  state.navigationPath = message.poses.map((poseStamped) => ({
    x: poseStamped.pose.position.x,
    y: poseStamped.pose.position.y,
  }));
  renderAll();
}

function handleManualPhotoCapture() {
  if (!state.missionStatus.waitingPhoto) {
    log("当前未进入拍照点");
    return;
  }

  const payload = {
    runId: state.missionStatus.runId,
    routeName: state.missionStatus.routeName,
    waypointId: state.missionStatus.currentWaypointId,
    mapName: state.missionStatus.mapName || state.activeMapName,
  };

  try {
    publishPhotoCaptureRequest(payload);
    state.photographedWaypoints.add(payload.waypointId);
    log(`已发送拍照请求：${payload.waypointId}`);
    appendTaskLog("巡检拍照", `点位: ${payload.waypointId}`);
    elements.missionPhotoHint.textContent = "拍照请求已发送，等待 /safepro/photo_events 回传后自动继续。";
  } catch (error) {
    log(`发送拍照请求失败：${error?.message || error}`);
  }
}

function openPhotoCaptureModal() {
  if (!state.rosConnected) {
    log("请先连接 ROS 再拍照");
    return;
  }

  state.standaloneCapture = {
    pending: true,
    runId: `standalone-${Date.now()}`,
    waypointId: "",
    capturedPhotoUrl: "",
  };

  elements.photoCaptureTitle.value = "";
  elements.photoCaptureLocation.value = "";
  elements.photoCaptureNote.value = "";
  elements.photoCapturePreview.classList.remove("active");
  elements.photoCapturePreviewEmpty.classList.remove("hidden");
  elements.photoCapturePreview.src = "";
  elements.photoCaptureConfirmBtn.disabled = true;
  elements.photoCaptureModal.classList.remove("hidden");

  const captureId = state.standaloneCapture.runId;
  const payload = {
    runId: captureId,
    routeName: "",
    waypointId: "",
    mapName: state.activeMapName || "",
  };

  try {
    publishPhotoCaptureRequest(payload);
    log("已发送即时拍照请求");
  } catch (error) {
    log(`发送拍照请求失败：${error?.message || error}`);
    closePhotoCaptureModal();
  }
}

function closePhotoCaptureModal() {
  elements.photoCaptureModal.classList.add("hidden");
  state.standaloneCapture.pending = false;
}

function handleStandalonePhotoEvent(photo) {
  if (!state.standaloneCapture.pending) {
    return false;
  }

  const imageUrl = photo.imageUrl || "";
  if (!imageUrl) {
    log("拍照回传数据无图片地址");
    return true;
  }

  state.standaloneCapture.capturedPhotoUrl = imageUrl;
  elements.photoCapturePreview.src = imageUrl;
  elements.photoCapturePreview.classList.add("active");
  elements.photoCapturePreviewEmpty.classList.add("hidden");
  elements.photoCaptureConfirmBtn.disabled = false;

  if (!elements.photoCaptureTitle.value.trim()) {
    elements.photoCaptureTitle.value = photo.title || "即时采集照片";
  }
  if (!elements.photoCaptureLocation.value.trim()) {
    elements.photoCaptureLocation.value = photo.location || "未标注区域";
  }

  log("拍照回传成功，请确认信息后保存");
  return true;
}

async function confirmStandaloneCapture() {
  if (!state.standaloneCapture.capturedPhotoUrl) {
    log("暂无拍照数据");
    return;
  }

  const title = elements.photoCaptureTitle.value.trim() || "即时采集照片";
  const location = elements.photoCaptureLocation.value.trim() || "未标注区域";
  const note = elements.photoCaptureNote.value.trim() || "即时拍照采集";

  const payload = {
    clientRef: `standalone-${Date.now()}`,
    title,
    location,
    type: "即时采集",
    source: "safepro standalone capture",
    note,
    capturedAt: new Date().toISOString(),
    imageUrl: state.standaloneCapture.capturedPhotoUrl,
  };

  try {
    const response = await fetch(PHOTO_DATABASE_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const failure = await response.json().catch(() => ({}));
      throw new Error(failure.error || `HTTP ${response.status}`);
    }

    const result = await response.json();
    if (result.photo) {
      const persistedPhoto = normalizePhoto(result.photo);
      state.photos = upsertItem(state.photos, persistedPhoto, MAX_PHOTOS);
      state.selectedPhotoId = persistedPhoto.id;
    }

    renderAll();
    log(`照片已保存：${title} / ${location}`);
    appendTaskLog("即时拍照", `已保存: ${title} / ${location}`);
    closePhotoCaptureModal();
  } catch (error) {
    log(`照片保存失败：${error?.message || error}`);
  }
}

function openPhotoLightbox(imageUrl) {
  if (!imageUrl) {
    return;
  }
  elements.photoLightboxImage.src = imageUrl;
  elements.photoLightbox.classList.remove("hidden");
}

function openSkipPhotoConfirm() {
  elements.skipPhotoConfirm.classList.remove("hidden");
}

function closeSkipPhotoConfirm() {
  elements.skipPhotoConfirm.classList.add("hidden");
}

function confirmSkipPhoto() {
  closeSkipPhotoConfirm();
  void handleMissionControl("skip_photo");
}

function closePhotoLightbox() {
  elements.photoLightbox.classList.add("hidden");
  elements.photoLightboxImage.src = "";
}

function renderDataViews() {
  ensureSelections();
  const selectedAlarm = getSelectedAlarm();
  const selectedPhoto = getSelectedPhoto();
  const relatedPhotos = getRelatedPhotos(selectedAlarm);
  const relatedSelectedPhoto = relatedPhotos.find((photo) => photo.id === selectedPhoto?.id) || relatedPhotos[0] || null;

  renderAlarmList(elements.dashboardAlarmList, elements.dashboardAlarmEmpty, state.alarms.slice(0, 5), {
    selectedId: selectedAlarm?.id || "",
    emptyText: `等待 ${getAlarmTopic()} 推送报警 JSON 数据`,
  });
  renderPhotoGrid(elements.dashboardPhotoGrid, elements.dashboardPhotoEmpty, state.photos.slice(0, 4), {
    selectedId: selectedPhoto?.id || "",
    emptyText: `等待 ${getPhotoTopic()} 推送现场照片数据`,
  });

  renderAlarmList(elements.monitorAlarmList, elements.monitorAlarmEmpty, state.alarms.slice(0, 8), {
    selectedId: selectedAlarm?.id || "",
    emptyTitle: "等待实时报警",
    emptyText: `当前订阅 ${getAlarmTopic()}，默认解析 std_msgs/String JSON`,
  });
  renderPhotoGrid(elements.monitorPhotoGrid, elements.monitorPhotoEmpty, state.photos.slice(0, 12), {
    selectedId: selectedPhoto?.id || "",
    emptyTitle: "等待采集照片",
    emptyText: `当前订阅 ${getPhotoTopic()}，支持 url 或 base64 字段`,
  });
  renderPhotoDetail("monitor", selectedPhoto);

  renderAlarmList(elements.alertCenterList, elements.alertCenterEmpty, state.alarms, {
    selectedId: selectedAlarm?.id || "",
    emptyTitle: "暂无报警记录",
    emptyText: `订阅 ${getAlarmTopic()} 后将在这里汇总展示`,
  });
  renderAlarmDetail(selectedAlarm);
  renderPhotoGrid(elements.alertPhotoGrid, elements.alertPhotoEmpty, relatedPhotos, {
    selectedId: relatedSelectedPhoto?.id || "",
    emptyTitle: "暂无关联照片",
    emptyText: "报警事件暂未关联到现场采集照片",
  });
  renderPhotoDetail("alert", relatedSelectedPhoto);

  elements.alertRelatedPhotoCount.textContent = `${relatedPhotos.length} 张`;
  elements.monitorLastAlarmAt.textContent = state.alarms[0] ? state.alarms[0].timestampText : "等待接收";
  elements.monitorLatestCapture.textContent = state.photos[0] ? state.photos[0].timestampText : "等待接收";
}

function renderAll() {
  renderPageMeta();
  renderSummaries();
  renderCameraState();
  renderWorkstation();
  renderDataViews();
}

function switchView(view) {
  state.activeView = viewMeta[view] ? view : "dashboard";
  elements.navButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.view === state.activeView);
  });
  elements.pageViews.forEach((panel) => {
    panel.classList.toggle("active", panel.dataset.viewPanel === state.activeView);
  });
  if (state.cameraUrl && (state.cameraStatus === "live" || state.cameraStatus === "loading")) {
    if (getActiveCameraSurface()) {
      state.cameraStatus = "loading";
    }
    syncCameraStreamSurface(true);
  }
  if (state.activeView === "monitoring" && state.rosConnected) {
    void refreshWorkbenchData();
  }
  renderAll();
}

function selectAlarm(alarmId, options = {}) {
  if (!alarmId) {
    return;
  }
  state.selectedAlarmId = alarmId;
  const alarm = getSelectedAlarm();
  const relatedPhotos = getRelatedPhotos(alarm);
  const currentRelatedPhoto = relatedPhotos.find((photo) => photo.id === state.selectedPhotoId);
  if (!currentRelatedPhoto && relatedPhotos[0]) {
    state.selectedPhotoId = relatedPhotos[0].id;
  }
  if (options.jumpToAlerts) {
    switchView("alerts");
    return;
  }
  renderAll();
}

function selectPhoto(photoId, options = {}) {
  if (!photoId) {
    return;
  }
  state.selectedPhotoId = photoId;
  if (options.jumpToMonitoring) {
    switchView("monitoring");
    return;
  }
  renderAll();
}

function handleAlarmMessage(message) {
  const alarm = normalizeAlarm(parseRosPayload(message));
  state.alarms = upsertItem(state.alarms, alarm, MAX_ALARMS);
  if (!state.selectedAlarmId) {
    state.selectedAlarmId = alarm.id;
  }
  renderAll();
  log(`收到报警：${alarm.title} / ${alarm.location}`);
}

function handlePhotoMessage(message) {
  const payload = parseRosPayload(message);
  const photo = normalizePhoto(payload);

  if (handleStandalonePhotoEvent(photo)) {
    return;
  }

  state.photos = upsertItem(state.photos, photo, MAX_PHOTOS);
  if (!state.selectedPhotoId) {
    state.selectedPhotoId = photo.id;
  }
  renderAll();
  log(`收到采集照片：${photo.title} / ${photo.location}`);
  void persistPhotoToDatabase(payload, photo);
}

function resetWorkstationState() {
  state.map = null;
  state.robotPose = null;
  state.navStatus = "idle";
  state.laserScan = null;
  state.tfTree = {};
  state.availableMaps = [];
  state.availableRoutes = [];
  state.activeMapName = "";
  state.interactionMode = MAP_INTERACTION_MODES.view;
  state.interactionStart = null;
  state.interactionCurrent = null;
  state.routeDraft = createEmptyRouteDraft();
  state.missionStatus = createDefaultMissionStatus();
  state.photoCapturePublisher = null;
  state.photographedWaypoints.clear();
  state.lastWaitingPhoto = false;
  state.navigationGoal = null;
  state.navigationPath = null;
}

function unsubscribeRosFeeds() {
  if (state.alarmFeed) {
    state.alarmFeed.unsubscribe();
    state.alarmFeed = null;
  }
  if (state.photoFeed) {
    state.photoFeed.unsubscribe();
    state.photoFeed = null;
  }
  if (state.mapFeed) {
    state.mapFeed.unsubscribe();
    state.mapFeed = null;
  }
  if (state.amclPoseFeed) {
    state.amclPoseFeed.unsubscribe();
    state.amclPoseFeed = null;
  }
  if (state.moveBaseStatusFeed) {
    state.moveBaseStatusFeed.unsubscribe();
    state.moveBaseStatusFeed = null;
  }
  if (state.navPathFeed) {
    state.navPathFeed.unsubscribe();
    state.navPathFeed = null;
  }
  if (state.missionStatusFeed) {
    state.missionStatusFeed.unsubscribe();
    state.missionStatusFeed = null;
  }
  if (state.laserScanFeed) {
    state.laserScanFeed.unsubscribe();
    state.laserScanFeed = null;
  }
  if (state.tfFeed) {
    state.tfFeed.unsubscribe();
    state.tfFeed = null;
  }
  if (state.tfStaticFeed) {
    state.tfStaticFeed.unsubscribe();
    state.tfStaticFeed = null;
  }
  state.photoCapturePublisher = null;
}

function subscribeRosFeeds() {
  if (!state.ros) {
    return;
  }
  unsubscribeRosFeeds();

  state.alarmFeed = new ROSLIB.Topic({
    ros: state.ros,
    name: getAlarmTopic(),
    messageType: "std_msgs/String",
  });
  state.photoFeed = new ROSLIB.Topic({
    ros: state.ros,
    name: getPhotoTopic(),
    messageType: "std_msgs/String",
  });
  state.mapFeed = new ROSLIB.Topic({
    ros: state.ros,
    name: getMapTopic(),
    messageType: "nav_msgs/OccupancyGrid",
    throttle_rate: 500,
  });
  state.amclPoseFeed = new ROSLIB.Topic({
    ros: state.ros,
    name: getAmclPoseTopic(),
    messageType: "geometry_msgs/PoseWithCovarianceStamped",
  });
  state.moveBaseStatusFeed = new ROSLIB.Topic({
    ros: state.ros,
    name: getMoveBaseStatusTopic(),
    messageType: "actionlib_msgs/GoalStatusArray",
  });
  state.navPathFeed = new ROSLIB.Topic({
    ros: state.ros,
    name: getMoveBasePlanTopic(),
    messageType: "nav_msgs/Path",
    throttle_rate: 300,
  });
  state.missionStatusFeed = new ROSLIB.Topic({
    ros: state.ros,
    name: getMissionStatusTopic(),
    messageType: "std_msgs/String",
  });
  state.laserScanFeed = new ROSLIB.Topic({
    ros: state.ros,
    name: getScanTopic(),
    messageType: "sensor_msgs/LaserScan",
    throttle_rate: 120,
  });
  state.tfFeed = new ROSLIB.Topic({
    ros: state.ros,
    name: DEFAULT_TF_TOPIC,
    messageType: "tf2_msgs/TFMessage",
    throttle_rate: 120,
  });
  state.tfStaticFeed = new ROSLIB.Topic({
    ros: state.ros,
    name: DEFAULT_TF_STATIC_TOPIC,
    messageType: "tf2_msgs/TFMessage",
  });

  state.alarmFeed.subscribe(handleAlarmMessage);
  state.photoFeed.subscribe(handlePhotoMessage);
  state.mapFeed.subscribe(handleMapFeedMessage);
  state.amclPoseFeed.subscribe(handlePoseFeedMessage);
  state.moveBaseStatusFeed.subscribe(handleMoveBaseStatusFeed);
  state.navPathFeed.subscribe(handleNavPathMessage);
  state.missionStatusFeed.subscribe(handleMissionStatusMessage);
  state.laserScanFeed.subscribe(handleLaserScanMessage);
  state.tfFeed.subscribe(handleTfFeedMessage);
  state.tfStaticFeed.subscribe(handleTfFeedMessage);
  ensurePhotoCapturePublisher();
  log(`已订阅报警话题：${getAlarmTopic()}`);
  log(`已订阅照片话题：${getPhotoTopic()}`);
  log(`已订阅雷达话题：${getScanTopic()}`);
}

function connectRos() {
  if (!window.ROSLIB) {
    setStatus("缺少 ROSLIB", "error");
    log("无法加载 roslib，请检查 vendor/roslib.min.js");
    return;
  }

  if (state.ros) {
    disconnectRos({ silent: true });
  }

  saveSettings();
  const url = `ws://${getRobotIp()}:${elements.rosPort.value}`;
  setStatus("连接中");
  log(`连接 rosbridge：${url}`);

  state.ros = new ROSLIB.Ros({ url });
  state.cmdVel = new ROSLIB.Topic({
    ros: state.ros,
    name: elements.cmdTopic.value.trim() || "/cmd_vel",
    messageType: "geometry_msgs/Twist",
  });

  state.ros.on("connection", () => {
    state.rosConnected = true;
    setStatus("已连接", "connected");
    subscribeRosFeeds();
    void refreshWorkbenchData();
    renderAll();
    log("ROS 已连接");
  });

  state.ros.on("error", (error) => {
    state.rosConnected = false;
    setStatus("连接错误", "error");
    renderAll();
    log(`ROS 连接错误：${error?.message || error}`);
  });

  state.ros.on("close", () => {
    unsubscribeRosFeeds();
    state.rosConnected = false;
    state.cmdVel = null;
    resetWorkstationState();
    setStatus("已断开");
    renderAll();
    log("ROS 连接已断开");
  });
}

function disconnectRos(options = {}) {
  const { silent = false } = options;
  stopMotion();
  unsubscribeRosFeeds();
  if (state.ros) {
    state.ros.close();
    state.ros = null;
  }
  state.cmdVel = null;
  state.rosConnected = false;
  resetWorkstationState();
  if (!silent) {
    setStatus("未连接");
  }
  renderAll();
}

function publishTwist(linear, angular) {
  state.linear = linear;
  state.angular = angular;
  elements.linearReadout.textContent = linear.toFixed(2);
  elements.angularReadout.textContent = angular.toFixed(2);
  elements.monitorLinearReadout.textContent = linear.toFixed(2);
  elements.monitorAngularReadout.textContent = angular.toFixed(2);

  if (!state.cmdVel) {
    log("尚未连接 ROS，控制指令未发送");
    return;
  }

  const twist = new ROSLIB.Message({
    linear: { x: linear, y: 0, z: 0 },
    angular: { x: 0, y: 0, z: angular },
  });
  state.cmdVel.publish(twist);
}

function stopMotion() {
  if (elements.linearReadout && elements.angularReadout) {
    publishTwist(0, 0);
  }
  if (state.holdTimer) {
    clearInterval(state.holdTimer);
    state.holdTimer = null;
  }
}

function motionVector(type) {
  const linear = Number(elements.linearSpeed.value);
  const angular = Number(elements.angularSpeed.value);
  const vectors = {
    forward: [linear, 0],
    backward: [-linear, 0],
    left: [0, angular],
    right: [0, -angular],
    stop: [0, 0],
  };
  return vectors[type] || vectors.stop;
}

function startMotion(type) {
  const [linear, angular] = motionVector(type);
  publishTwist(linear, angular);

  if (state.holdTimer) {
    clearInterval(state.holdTimer);
  }

  if (type !== "stop") {
    state.holdTimer = setInterval(() => publishTwist(linear, angular), 160);
  }
}

function loadCamera() {
  saveSettings();
  const url = buildCameraStreamUrl();
  state.cameraStatus = "loading";
  state.cameraUrl = url;
  state.cameraError = "";
  syncCameraStreamSurface(true);
  renderAll();
  log(`加载视频：${url}`);
}

function handleCameraLoaded() {
  state.cameraStatus = "live";
  state.cameraError = "";
  renderAll();
}

function handleCameraError() {
  const hadError = state.cameraStatus === "error";
  state.cameraStatus = "error";
  state.cameraError = "请先在浏览器中直接打开视频地址，确认视频服务可访问";
  renderAll();
  if (!hadError) {
    log("摄像头加载失败，请检查 web_video_server、话题名称和视频端口");
  }
}

const keyMap = {
  ArrowUp: "forward",
  KeyW: "forward",
  ArrowDown: "backward",
  KeyS: "backward",
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  Space: "stop",
};

const activeKeys = new Set();

function bindSelectableLists() {
  elements.dashboardAlarmList.addEventListener("click", (event) => {
    const target = event.target.closest("[data-alarm-id]");
    if (!target) {
      return;
    }
    selectAlarm(target.dataset.alarmId, { jumpToAlerts: true });
  });

  elements.monitorAlarmList.addEventListener("click", (event) => {
    const target = event.target.closest("[data-alarm-id]");
    if (!target) {
      return;
    }
    selectAlarm(target.dataset.alarmId);
  });

  elements.alertCenterList.addEventListener("click", (event) => {
    const target = event.target.closest("[data-alarm-id]");
    if (!target) {
      return;
    }
    selectAlarm(target.dataset.alarmId);
  });

  [elements.dashboardPhotoGrid, elements.monitorPhotoGrid].forEach((container) => {
    container.addEventListener("click", (event) => {
      const target = event.target.closest("[data-photo-id]");
      if (!target) {
        return;
      }
      selectPhoto(target.dataset.photoId, container === elements.dashboardPhotoGrid ? { jumpToMonitoring: true } : {});
    });
    container.addEventListener("dblclick", (event) => {
      const target = event.target.closest("[data-photo-id]");
      if (!target) {
        return;
      }
      const photo = state.photos.find((p) => p.id === target.dataset.photoId);
      if (photo?.imageUrl) {
        openPhotoLightbox(photo.imageUrl);
      }
    });
  });

  elements.alertPhotoGrid.addEventListener("click", (event) => {
    const target = event.target.closest("[data-photo-id]");
    if (!target) {
      return;
    }
    selectPhoto(target.dataset.photoId);
  });

  elements.monitorWaypointList.addEventListener("click", (event) => {
    const target = event.target.closest("[data-waypoint-action]");
    if (!target) {
      return;
    }

    if (target.dataset.waypointAction === "up") {
      reorderWaypoint(target.dataset.waypointId, "up");
      return;
    }
    if (target.dataset.waypointAction === "down") {
      reorderWaypoint(target.dataset.waypointId, "down");
      return;
    }
    if (target.dataset.waypointAction === "delete") {
      deleteWaypoint(target.dataset.waypointId);
    }
  });

  elements.monitorWaypointList.addEventListener("input", (event) => {
    const target = event.target.closest("[data-waypoint-field='name']");
    if (!target) {
      return;
    }
    updateRouteWaypoint(target.dataset.waypointId, "name", target.value, { render: false });
  });

  elements.monitorWaypointList.addEventListener("change", (event) => {
    const target = event.target.closest("[data-waypoint-field='photoRequired']");
    if (!target) {
      return;
    }
    updateRouteWaypoint(target.dataset.waypointId, "photoRequired", target.checked);
  });
}

function bindEvents() {
  elements.loginTab.addEventListener("click", () => switchAuthMode("login"));
  elements.registerTab.addEventListener("click", () => switchAuthMode("register"));
  elements.loginForm.addEventListener("submit", loginAccount);
  elements.registerForm.addEventListener("submit", registerAccount);
  elements.logoutBtn.addEventListener("click", showLogin);

  elements.navButtons.forEach((button) => {
    button.addEventListener("click", () => switchView(button.dataset.view));
  });

  elements.connectBtn.addEventListener("click", connectRos);
  elements.disconnectBtn.addEventListener("click", disconnectRos);
  elements.loadCameraBtn.addEventListener("click", loadCamera);
  elements.dashboardLoadCameraBtn.addEventListener("click", loadCamera);
  elements.dashboardOpenMonitoringBtn.addEventListener("click", () => switchView("monitoring"));
  elements.takeMissionPhotoBtn.addEventListener("click", handleManualPhotoCapture);
  elements.dashboardStandaloneCaptureBtn.addEventListener("click", openPhotoCaptureModal);
  elements.monitorStandaloneCaptureBtn.addEventListener("click", openPhotoCaptureModal);
  elements.photoCaptureOverlay.addEventListener("click", closePhotoCaptureModal);
  elements.photoCaptureCloseBtn.addEventListener("click", closePhotoCaptureModal);
  elements.photoCaptureCancelBtn.addEventListener("click", closePhotoCaptureModal);
  elements.photoCaptureConfirmBtn.addEventListener("click", () => void confirmStandaloneCapture());
  elements.photoLightboxOverlay.addEventListener("click", closePhotoLightbox);
  elements.photoLightboxClose.addEventListener("click", closePhotoLightbox);
  elements.taskJumpMappingBtn.addEventListener("click", () => switchView("monitoring"));
  elements.taskJumpDashboardBtn.addEventListener("click", () => switchView("dashboard"));
  elements.taskJumpAlertsBtn.addEventListener("click", () => switchView("alerts"));
  elements.taskRefreshBtn.addEventListener("click", () => void refreshWorkbenchData());
  elements.taskClearLogBtn.addEventListener("click", () => {
    state.taskLog = [];
    renderTaskPage();
  });
  elements.startMappingBtn.addEventListener("click", () => void handleStartMapping());
  elements.stopMappingBtn.addEventListener("click", () => void handleStopMapping());
  elements.saveMapBtn.addEventListener("click", () => void handleSaveMap());
  elements.loadMapBtn.addEventListener("click", () => void handleLoadMap());
  elements.refreshWorkbenchBtn.addEventListener("click", () => void refreshWorkbenchData());
  elements.setInitialPoseBtn.addEventListener("click", () => setInteractionMode(MAP_INTERACTION_MODES.initialPose));
  elements.navigateToBtn.addEventListener("click", () => setInteractionMode(MAP_INTERACTION_MODES.navigation));
  elements.cancelNavGoalBtn.addEventListener("click", () => cancelNavigationGoal());
  elements.newRouteBtn.addEventListener("click", () => {
    if (!state.activeMapName) {
      log("请先读取地图后再新建路线");
      return;
    }
    state.routeDraft = createEmptyRouteDraft(state.activeMapName);
    state.routeDraft.routeName = elements.monitorRouteNameInput.value.trim();
    setInteractionMode(MAP_INTERACTION_MODES.waypoint);
  });
  elements.appendWaypointModeBtn.addEventListener("click", () => {
    if (!state.activeMapName) {
      log("请先读取地图后再点选路径点");
      return;
    }
    if (!state.routeDraft.mapName) {
      state.routeDraft.mapName = state.activeMapName;
    }
    state.routeDraft.routeName = elements.monitorRouteNameInput.value.trim() || state.routeDraft.routeName;
    setInteractionMode(MAP_INTERACTION_MODES.waypoint);
  });
  elements.saveRouteBtn.addEventListener("click", () => void handleSaveRoute());
  elements.startMissionBtn.addEventListener("click", () => void handleStartMission());
  elements.missionPauseBtn.addEventListener("click", () => void handleMissionControl("pause"));
  elements.missionResumeBtn.addEventListener("click", () => void handleMissionControl("resume"));
  elements.missionCancelBtn.addEventListener("click", () => void handleMissionControl("cancel"));
  elements.missionSkipPhotoBtn.addEventListener("click", openSkipPhotoConfirm);
  elements.skipPhotoOverlay.addEventListener("click", closeSkipPhotoConfirm);
  elements.skipPhotoCancelBtn.addEventListener("click", closeSkipPhotoConfirm);
  elements.skipPhotoConfirmBtn.addEventListener("click", () => void confirmSkipPhoto());
  [elements.cameraStream, elements.dashboardCameraStream].forEach((image) => {
    image.addEventListener("error", handleCameraError);
    image.addEventListener("load", handleCameraLoaded);
  });
  elements.monitorMapCanvas.addEventListener("pointerdown", handleMapPointerDown);
  elements.monitorMapCanvas.addEventListener("pointermove", handleMapPointerMove);
  elements.monitorMapCanvas.addEventListener("pointerup", handleMapPointerUp);
  elements.monitorMapCanvas.addEventListener("pointerleave", handleMapPointerUp);
  elements.useRgbCamBtn.addEventListener("click", () => {
    elements.cameraTopic.value = "/camera/rgb/image_raw";
    saveSettings();
    loadCamera();
  });
  elements.useUsbCamBtn.addEventListener("click", () => {
    elements.cameraTopic.value = "/usb_cam/image_raw";
    saveSettings();
    loadCamera();
  });
  elements.stopBtn.addEventListener("click", stopMotion);
  elements.monitorStopBtn.addEventListener("click", stopMotion);
  elements.clearLogBtn.addEventListener("click", () => {
    elements.logOutput.textContent = "";
  });

  document.querySelectorAll("[data-motion]").forEach((button) => {
    button.addEventListener("pointerdown", () => startMotion(button.dataset.motion));
    button.addEventListener("pointerup", stopMotion);
    button.addEventListener("pointercancel", stopMotion);
    button.addEventListener("pointerleave", stopMotion);
  });

  [elements.linearSpeed, elements.angularSpeed].forEach((input) => {
    input.addEventListener("input", () => {
      updateSpeedLabels();
      saveSettings();
    });
  });
  elements.monitorLinearSpeed.addEventListener("input", () => {
    elements.linearSpeed.value = elements.monitorLinearSpeed.value;
    updateSpeedLabels();
    saveSettings();
  });
  elements.monitorAngularSpeed.addEventListener("input", () => {
    elements.angularSpeed.value = elements.monitorAngularSpeed.value;
    updateSpeedLabels();
    saveSettings();
  });

  elements.monitorMapSelect.addEventListener("change", () => {
    state.activeMapName = elements.monitorMapSelect.value;
    if (state.activeMapName) {
      void refreshRouteList(state.activeMapName)
        .then(renderAll)
        .catch((error) => log(`路线列表刷新失败：${error?.message || error}`));
    } else {
      renderAll();
    }
  });
  elements.monitorRouteSelect.addEventListener("change", () => {
    const routeName = elements.monitorRouteSelect.value;
    if (routeName) {
      loadRouteDraftByName(routeName);
    }
  });
  elements.monitorMapNameInput.addEventListener("input", saveSettings);
  elements.monitorRouteNameInput.addEventListener("input", () => {
    state.routeDraft.routeName = elements.monitorRouteNameInput.value.trim();
    saveSettings();
    renderAll();
  });

  [
    elements.robotIp,
    elements.rosPort,
    elements.cmdTopic,
    elements.cameraTopic,
    elements.videoPort,
    elements.alarmTopic,
    elements.photoTopic,
    elements.scanTopic,
  ].forEach((input) => {
    input.addEventListener("input", saveSettings);
    input.addEventListener("change", saveSettings);
  });

  bindSelectableLists();

  window.addEventListener("keydown", (event) => {
    if (elements.authScreen && !elements.authScreen.classList.contains("hidden")) {
      return;
    }
    const motion = keyMap[event.code];
    if (!motion || activeKeys.has(event.code)) {
      return;
    }
    event.preventDefault();
    activeKeys.add(event.code);
    startMotion(motion);
  });

  window.addEventListener("keyup", (event) => {
    if (!keyMap[event.code]) {
      return;
    }
    event.preventDefault();
    activeKeys.delete(event.code);
    stopMotion();
  });

  window.addEventListener("blur", stopMotion);
  window.addEventListener("resize", renderAll);

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (!elements.photoLightbox.classList.contains("hidden")) {
        closePhotoLightbox();
      } else if (!elements.skipPhotoConfirm.classList.contains("hidden")) {
        closeSkipPhotoConfirm();
      } else if (!elements.photoCaptureModal.classList.contains("hidden")) {
        closePhotoCaptureModal();
      }
    }
  });
}

function initAuth() {
  const rememberedUsername = getRememberedUsername();
  if (rememberedUsername) {
    elements.loginUsername.value = rememberedUsername;
  }

  const sessionUser = getStorageValue(AUTH_SESSION_KEY, [LEGACY_AUTH_SESSION_KEY]);
  if (sessionUser && getUsers()[sessionUser]) {
    showApp(sessionUser);
  }
}

bindEvents();
loadSettings();
updateBridgePreview();
updateDateTime();
setInterval(updateDateTime, 1000);
initAuth();
renderAll();
void loadPersistedPhotos();
log("平台已就绪");
