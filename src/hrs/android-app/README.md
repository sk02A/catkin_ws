# safepro-hrs Android App

这是 `safepro-hrs` 的 Android WebView 版本，内置与 Web 端一致的页面资源：

- `index.html`
- `styles.css`
- `app.js`
- `vendor/roslib.min.js`

当前 Android 端和 Web 端功能保持一致，已经包含：

- 综合控制
- 实时视频监控
- 建图与定位工作台
- 路线点编辑
- 巡检任务状态
- 到点人工拍照

## 构建方式

1. 安装 Android Studio
2. 打开 `android-app` 目录
3. 等待 Gradle 同步完成
4. 连接 Android 手机后点击 `Run`

也可以使用：

```bash
gradle assembleDebug
```

APK 默认输出：

```text
android-app/app/build/outputs/apk/debug/app-debug.apk
```

## 使用说明

### 运行前提

- 手机与机器人必须在同一局域网
- 机器人端已启动 `rosbridge_server`
- 机器人端已启动 `web_video_server`
- 如需使用建图与巡检任务，机器人端还需要部署并启动 `safepro_task_manager`

### 连接参数

进入 App 后填写：

```text
机器人 IP: 机器人 ROS 主机 IP
rosbridge 端口: 9091
速度话题: /cmd_vel
摄像头话题: /camera/rgb/image_raw
视频端口: 8080
```

### 机器人端基础启动

```bash
roslaunch rosbridge_server rosbridge_websocket.launch port:=9091
rosrun web_video_server web_video_server
```

如果要启用建图、读取地图、路线保存和巡检任务，还需要额外启动：

```bash
roslaunch safepro_task_manager safepro_task_manager.launch \
  mapping_command:='roslaunch turtlebot3_slam turtlebot3_slam.launch slam_methods:=gmapping' \
  localization_command:='roslaunch your_robot_bringup localization_navigation.launch map:={map_yaml}'
```

## 注意事项

- App 已开启 `usesCleartextTraffic=true`，允许访问局域网内的 `http://` 视频流和 `ws://` rosbridge
- Android 端工作流与 Web 端一致，建议首次联调优先使用浏览器，便于查看日志和调试工作台状态
- 默认 `mapping_command` 已适配 `turtlebot3_slam` + `gmapping`，`localization_command` 仍需要替换成你机器人实际可用的 launch 命令
