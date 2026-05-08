# safepro-hrs

`safepro-hrs` 是一个面向 ROS1 巡检机器人的消防预警、远程控制与巡检任务工作台，提供：

- Web 浏览器版本
- Android WebView 封装版本
- 机器人端 ROS1 `safepro_task_manager` 管理包

当前版本已经覆盖两类能力：

- 综合控制：ROS 连接、底盘控制、报警与照片回传
- 视频监控工作台：建图、保存地图、读取地图、定位、地图点选路径点、到点人工拍照、巡检任务联动

## 功能概览

- 账号注册、登录与本地会话保存
- 通过 `rosbridge_server` 连接 ROS
- 向 `/cmd_vel` 发布 `geometry_msgs/Twist` 控制底盘
- 通过 `web_video_server` 加载摄像头视频流
- 支持按钮控制、紧急停止、`WASD` 和方向键控制
- 订阅报警与照片事件，并将照片写入本地数据库
- 在“视频监控”页内显示 2D 地图、机器人位姿、路线点和任务状态
- 通过 ROS 服务管理建图、存图、读图、路线保存与巡检任务
- 支持 Android WebView 封装版本

## 项目结构

```text
.
├─ index.html                          Web 页面入口
├─ styles.css                          页面样式
├─ app.js                              前端交互、ROS 接入、地图与任务工作台
├─ server.js                           静态资源与照片数据库服务
├─ vendor/roslib.min.js                浏览器端 ROS 库
├─ data/
│  ├─ safepro-hrs.sqlite               照片数据库
│  └─ photos/                          照片文件目录
├─ safepro_task_manager/               机器人端 ROS1 管理包
│  ├─ launch/
│  ├─ scripts/task_manager_node.py
│  ├─ srv/
│  ├─ CMakeLists.txt
│  └─ package.xml
├─ android-app/                        Android WebView 工程
└─ README.md                           使用说明
```

## 运行前提

### Web / Android 端

- 浏览器或手机与机器人处于同一局域网
- 可访问机器人 ROS 主机 IP
- 可访问 `rosbridge_server` 与 `web_video_server`

### 机器人端

当前实现按以下栈规划：

- ROS1
- `gmapping + amcl + move_base`
- 允许新增 ROS 节点、launch 和自定义 `.srv`

默认常见参数：

- Web 端口：`8000`
- rosbridge 端口：`9091`
- 视频流端口：`8080`
- 底盘速度话题：`/cmd_vel`
- RGB 摄像头话题：`/camera/rgb/image_raw`
- USB 摄像头话题：`/usb_cam/image_raw`
- 地图话题：`/map`
- 定位话题：`/amcl_pose`
- 导航状态话题：`/move_base/status`
- 任务状态话题：`/safepro/mission/status`
- 拍照请求话题：`/safepro/photo_capture_request`
- 照片回传话题：`/safepro/photo_events`

## 快速启动

### 1. 启动机器人基础 ROS 服务

先启动底盘、雷达/相机驱动和导航相关节点，然后至少保证下面两个服务可用：

```bash
roslaunch rosbridge_server rosbridge_websocket.launch port:=9091
rosrun web_video_server web_video_server
```

建议先检查：

```bash
rostopic list
```

重点确认：

- `/cmd_vel`
- `/camera/rgb/image_raw` 或你的实际相机话题
- `/map`
- `/amcl_pose`
- `/move_base/status`

### 2. 启动 Web 服务

在项目根目录执行：

```bash
node server.js
```

如果本机没有 Node.js，也可以临时使用：

```bash
python -m http.server 8000 --bind 0.0.0.0
```

然后访问：

```text
http://你的电脑IP:8000
```

本机可直接打开：

```text
http://127.0.0.1:8000
```

## 机器人端 `safepro_task_manager` 说明

`safepro_task_manager` 是这次新增的 ROS1 管理包，负责把前端工作台动作转换成 ROS 能力。

它负责：

- 建图模式与定位模式切换
- 地图保存、地图列表、地图加载
- 路线保存、路线列表、路线读取
- 向 `move_base` 顺序派发路径点
- 到拍照点后等待人工拍照
- 收到匹配的 `/safepro/photo_events` 后继续巡检

### 文件落点

默认保存位置：

- 地图：`~/.safepro_hrs/maps/<map_name>.yaml`
- 地图图像：`~/.safepro_hrs/maps/<map_name>.pgm`
- 路线：`~/.safepro_hrs/routes/<map_name>/<route_name>.json`

### 编译

将 `safepro_task_manager` 放到你的 catkin 工作空间 `src/` 下后执行：

```bash
cd ~/catkin_ws
catkin_make
source devel/setup.bash
```

### 启动

基础启动命令：

```bash
roslaunch safepro_task_manager safepro_task_manager.launch \
  mapping_command:='roslaunch turtlebot3_slam turtlebot3_slam.launch slam_methods:=gmapping'
```

说明：

- 当前默认 `mapping_command` 已按 TurtleBot3 gmapping 配置为：`roslaunch turtlebot3_slam turtlebot3_slam.launch slam_methods:=gmapping`
- 当前默认 `localization_command` 已内置为：`roslaunch safepro_task_manager localization_navigation.launch map_yaml:={map_yaml}`
- 这套默认定位导航后端会启动 `map_server + amcl + move_base`，并默认使用 `base_local_planner/TrajectoryPlannerROS`
- 默认配置已按当前工作区的常见话题约定接入：`/scan`、`odom`、`base_footprint`、`map`
- 如果你的机器人使用了不同的底盘坐标系、激光话题或自定义导航 launch，仍然可以手动覆盖 `localization_command`
- `map_save_command` 默认是 `rosrun map_server map_saver -f {map_prefix}`
- 当默认定位导航后端不可用时，节点仍然可以退回到 `localization_fallback_command`，默认仅启动 `map_server` 以便前端先显示地图
- 进程启动日志默认写入 `~/.safepro_hrs/logs/`，可用于排查建图或定位命令启动后立即退出的问题

如果你在 Codex 中查看，请直接打开：

- [safepro_task_manager.launch](<C:/Users/zpy09/Documents/New project/safepro_task_manager/launch/safepro_task_manager.launch:1>)
- [task_manager_node.py](<C:/Users/zpy09/Documents/New project/safepro_task_manager/scripts/task_manager_node.py:1>)

## 视频监控工作台使用流程

当前“视频监控”页已经升级为建图与巡检工作台，建议按下面顺序使用。

### 1. 登录并连接 ROS

- 填写 `机器人 IP`
- 填写 `rosbridge 端口`，默认 `9091`
- 点击“连接 ROS”

### 2. 加载视频

- 点击“加载视频”
- 也可以切换 RGB / USB 话题快捷按钮
- 视频测试地址示例：

```text
http://机器人IP:8080/stream?topic=/camera/rgb/image_raw
```

### 3. 建图

在“视频监控”页右侧工作台中：

- 点击“开始建图”
- 使用原有底盘控制按钮或键盘控制机器人移动
- 地图会通过 `/map` 实时显示在 2D 画布上

### 4. 保存地图

- 如果已经点击“结束建图”，后端会暂时保留当前地图源，直到这一步保存成功
- 在“地图名称”输入框填写名称，例如 `factory-1f`
- 点击“保存地图”
- 成功后会在 `~/.safepro_hrs/maps/` 下生成 `.yaml + .pgm`

### 5. 读取地图并定位

- 在“地图列表”选择已保存地图
- 点击“读取地图”
- 点击“设置初始位姿”
- 在地图上按下并拖动，确定位置和朝向
- 前端会向 `/initialpose` 发布初始位姿

### 6. 创建路线

- 点击“新建路线”
- 在“路线名称”填写名称，例如 `A线`
- 点击“点选路径点”
- 在地图上按下并拖动，为每个点设置位置和朝向
- 在右侧“路径点列表”中：
  - 修改点位名称
  - 勾选“到点拍照”
  - 调整顺序
  - 删除点位
- 点击“保存路线”

### 7. 启动巡检

- 确保当前已加载地图
- 在“路线列表”中选择已保存路线
- 点击“启动巡检”

运行时：

- 任务状态卡会显示当前模式、当前路线、当前点位、任务进度、Run ID
- 地图上会高亮当前目标点
- 非拍照点到达后会自动进入下一点
- 拍照点到达后会切成等待人工拍照

### 8. 到点人工拍照

到达拍照点后：

- 左侧“人工拍照确认”卡会高亮当前任务与点位
- 点击“人工拍照并等待回传”
- 前端会向 `/safepro/photo_capture_request` 发布：

```json
{
  "runId": "run-...",
  "routeName": "A线",
  "waypointId": "wp-001",
  "mapName": "factory-1f"
}
```

收到匹配的 `/safepro/photo_events` 回传后：

- 任务自动继续
- 照片写入数据库并显示在“照片回传”区域

如果这个点不需要继续等拍照，可点击“跳过拍照”。

### 9. 暂停 / 继续 / 取消

任务过程中支持：

- 暂停
- 继续
- 取消

这些控制都会通过 `/safepro/mission/control` 发给机器人端管理节点。

## ROS 接口说明

### 订阅的话题

- `/safepro/alarm_events` -> `std_msgs/String`
- `/safepro/photo_events` -> `std_msgs/String`
- `/map` -> `nav_msgs/OccupancyGrid`
- `/amcl_pose` -> `geometry_msgs/PoseWithCovarianceStamped`
- `/move_base/status` -> `actionlib_msgs/GoalStatusArray`
- `/safepro/mission/status` -> `std_msgs/String`

### 发布的话题

- `/cmd_vel` -> `geometry_msgs/Twist`
- `/initialpose` -> `geometry_msgs/PoseWithCovarianceStamped`
- `/safepro/photo_capture_request` -> `std_msgs/String`

### 服务

- `/safepro/mapping/start` -> `std_srvs/Trigger`
- `/safepro/mapping/stop` -> `std_srvs/Trigger`
- `/safepro/map/save` -> `safepro_task_manager/SaveNamedMap`
- `/safepro/map/list` -> `safepro_task_manager/ListMaps`
- `/safepro/map/load` -> `safepro_task_manager/LoadNamedMap`
- `/safepro/route/save` -> `safepro_task_manager/SaveRoute`
- `/safepro/route/list` -> `safepro_task_manager/ListRoutes`
- `/safepro/mission/start` -> `safepro_task_manager/StartMission`
- `/safepro/mission/control` -> `safepro_task_manager/MissionControl`

### 路线 JSON 结构

```json
{
  "routeName": "A线",
  "mapName": "factory-1f",
  "waypoints": [
    {
      "id": "wp-001",
      "name": "东门",
      "x": 1.23,
      "y": 4.56,
      "yaw": 1.57,
      "photoRequired": true
    }
  ]
}
```

## 照片数据库说明

项目继续保留本地照片数据库与文件归档能力：

- SQLite 数据库文件：`data/safepro-hrs.sqlite`
- 照片目录：`data/photos/`
- 接口：
  - `GET /api/photos`
  - `POST /api/photos`

`POST /api/photos` 支持：

- `imageUrl`
- `dataUrl`
- `base64`

最简单示例：

```json
{
  "clientRef": "camera-a-202605051742",
  "title": "烟雾区域抓拍",
  "location": "1号厂房东侧",
  "type": "现场采集",
  "source": "safepro camera",
  "capturedAt": "2026-05-05T17:42:00+08:00",
  "imageUrl": "http://127.0.0.1:8080/snapshot.jpg"
}
```

## Android 版使用方式

Android 工程位于 `android-app/`，它会直接加载与 Web 版相同的页面资源，所以“视频监控工作台”的建图、路线和巡检功能在 Android 端同样可用。

构建：

```bash
cd android-app
gradle assembleDebug
```

APK 输出位置：

```text
android-app/app/build/outputs/apk/debug/app-debug.apk
```

使用建议：

- 手机与机器人必须在同一局域网
- 首次联调优先使用 Web 浏览器，方便查看调试日志
- ROS 连接参数、地图操作和任务流程与 Web 端一致

## Ubuntu 部署

### 上传项目

建议部署到：

```text
/opt/safepro-hrs
```

### 安装 Web 运行环境

```bash
sudo apt update
sudo apt install -y nodejs npm
```

### 启动 Web 服务

```bash
cd /opt/safepro-hrs
node server.js
```

### systemd 自启

创建：

```bash
sudo nano /etc/systemd/system/safepro-hrs.service
```

内容：

```ini
[Unit]
Description=safepro-hrs web server
After=network.target

[Service]
WorkingDirectory=/opt/safepro-hrs
ExecStart=/usr/bin/node /opt/safepro-hrs/server.js
Restart=always
User=root
Environment=HOST=0.0.0.0
Environment=PORT=8000

[Install]
WantedBy=multi-user.target
```

启用：

```bash
sudo systemctl daemon-reload
sudo systemctl enable safepro-hrs
sudo systemctl start safepro-hrs
```

### 防火墙

至少放行：

```bash
sudo ufw allow 8000
sudo ufw allow 9091
sudo ufw allow 8080
```

## 常见问题

### 1. 页面可以打开，但无法连接 ROS

检查：

- 机器人 IP 是否正确
- `9091` 是否放通
- `rosbridge_server` 是否运行
- 浏览器所在设备是否能访问机器人主机

### 2. 视频无法显示

检查：

- `web_video_server` 是否运行
- 视频端口是否正确
- 摄像头话题是否正确
- 直接访问：

```text
http://机器人IP:8080/stream?topic=/camera/rgb/image_raw
```

### 3. 地图不显示

检查：

- `/map` 是否正在发布
- 当前是否已进入建图模式或已加载定位地图
- `rosbridge_server` 是否能透传 `nav_msgs/OccupancyGrid`

### 4. 设置初始位姿后不收敛

检查：

- `amcl` 是否正常运行
- 当前加载地图是否正确
- 雷达/里程计 TF 是否正常
- `/initialpose` 是否被正确接收

### 5. 启动巡检后不动

检查：

- `move_base` action server 是否在线
- 当前是否已读取地图并完成定位
- 任务路线 `mapName` 是否和当前地图一致
- 机器人底盘和局部/全局规划器是否运行

### 6. 到拍照点后不会继续

检查：

- 是否点击了“人工拍照并等待回传”
- 机器人端相机节点是否向 `/safepro/photo_events` 回传了 `runId` 与 `waypointId`
- 如果只想跳过，可点击“跳过拍照”

## 部署建议

- 当前账号体系仍基于浏览器本地存储，适合演示、测试或内网试运行
- 正式部署建议接入后端鉴权与账号管理
- 机器人控制、任务启动、拍照链路建议增加权限控制、操作日志和安全互锁
- `safepro_task_manager` 的默认 `mapping_command` 已适配 `turtlebot3_slam` + `gmapping`，但 `localization_command` 仍需要替换成你机器人真实可用的 launch 命令
