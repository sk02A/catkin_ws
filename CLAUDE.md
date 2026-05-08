# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

`safepro-hrs` is a ROS1 (Melodic) fire inspection robot remote control and patrol mission workstation. It consists of:

- **Web frontend** (`src/hrs/`): Vanilla JS/HTML/CSS single-page app with robot teleop, 2D map display, waypoint editing, and patrol mission control.
- **Node.js server** (`src/hrs/server.js`): Static file server + REST API for photo management backed by SQLite.
- **ROS1 task manager** (`src/hrs/safepro_task_manager/`): Python ROS node that manages SLAM mapping, AMCL localization, map save/load, route management, and patrol mission execution.
- **ROS1 web bringup** (`src/robot_web_bringup/`): Launch file for `rosbridge_server` (port 9091) and `web_video_server` (port 8080).
- **Android app** (`src/hrs/android-app/`): WebView wrapper of the web UI.

## Build & Run Commands

### ROS1 packages (on the robot/ROS host)
```bash
cd ~/catkin_ws
catkin_make
source devel/setup.bash
```

### Launch ROS services
```bash
# ROS-Web bridge + video streaming
roslaunch robot_web_bringup web_control.launch

# Task manager (SLAM + navigation)
roslaunch safepro_task_manager safepro_task_manager.launch
```

### Web server
```bash
cd src/hrs
node server.js          # starts on port 8000
# Alternative: python -m http.server 8000 --bind 0.0.0.0
```

### Android app
```bash
cd src/hrs/android-app
gradle assembleDebug
# APK: app/build/outputs/apk/debug/app-debug.apk
```

## Architecture

### ROS topology (key topics & services)

| Direction | Name | Type |
|---|---|---|
| Sub | `/map` | `nav_msgs/OccupancyGrid` |
| Sub | `/amcl_pose` | `geometry_msgs/PoseWithCovarianceStamped` |
| Sub | `/move_base/status` | `actionlib_msgs/GoalStatusArray` |
| Sub | `/safepro/mission/status` | `std_msgs/String` |
| Sub | `/safepro/alarm_events` | `std_msgs/String` |
| Sub | `/safepro/photo_events` | `std_msgs/String` |
| Pub | `/cmd_vel` | `geometry_msgs/Twist` |
| Pub | `/initialpose` | `geometry_msgs/PoseWithCovarianceStamped` |
| Pub | `/safepro/photo_capture_request` | `std_msgs/String` |
| Service | `/safepro/mapping/start`, `/safepro/mapping/stop` | `std_srvs/Trigger` |
| Service | `/safepro/map/save`, `/safepro/map/load`, `/safepro/map/list` | custom |
| Service | `/safepro/route/save`, `/safepro/route/list` | custom |
| Service | `/safepro/mission/start`, `/safepro/mission/control` | custom |

### Task manager states
The `task_manager_node.py` operates in three modes: `idle`, `mapping`, `localization`. It spawns subprocesses for `gmapping` (SLAM) and `map_server + amcl + move_base` (localization/navigation). Mission lifecycle: start → pause → resume → cancel → photo-triggered advance.

### Data paths
- Maps: `~/.safepro_hrs/maps/<name>.yaml` + `.pgm`
- Routes: `~/.safepro_hrs/routes/<map_name>/<route_name>.json`
- Photos: `src/hrs/data/photos/`
- Database: `src/hrs/data/safepro-hrs.sqlite`

### Frontend key files
- `src/hrs/app.js` (~3200 lines): All frontend logic — ROS connection via `roslib.js`, canvas-based 2D map rendering, robot pose display, waypoint editing, mission control, teleop (WASD/buttons), video streaming, alarm/photo event handling.
- `src/hrs/styles.css` (~30KB): Complete styling for the web UI.
- `src/hrs/index.html`: Auth/login screen, dashboard layout, video surveillance workstation.

## Current Development Status

### 已完成
- 远程控制（底盘 WASD/按钮控制、紧急停止）
- 视频传输（web_video_server MJPEG 流、RGB/USB 摄像头切换）
- 建图与保存地图（gmapping 建图、地图保存/读取/列表）
- 定位（前端已实现拖拽设置初始位姿，发布到 `/initialpose`）

### 当前开发中（Phase 1 重点）
- **定点巡检**：路线创建、路径点编辑已有后台逻辑，需完善前端交互
- **拍照**：巡检内拍照流程已有，需添加独立即时拍照功能

### 缺失功能
- 导航目标发送（前端无 move_base goal 发送功能）
- 巡检任务页是纯文档，无交互界面

## Roadmap: ROS2 机器狗对接

创始人要求未来支持 ROS2 机器狗对接。关键事实：

- **前端无需重写** — 浏览器通过 rosbridge (WebSocket) 通信，`roslibjs` 同时兼容 ROS1/ROS2 的 rosbridge
- **前端改动**：话题名可能带命名空间（如 `/loco/cmd_vel`），加配置项即可
- **后端需改写**：`task_manager_node.py` 需从 ROS1 catkin 改为 ROS2 ament_python
- **`.srv` 定义需迁移**：从 catkin 编译改为 ROS2 接口定义
- **rosbridge 启动方式不同**：ROS2 用 `ros2 launch rosbridge_server rosbridge_websocket_launch.xml`

设计建议：前端代码中尽量将话题名/服务名通过配置对象管理，避免硬编码，便于将来对接 ROS2 机器狗时快速切换。
