#!/usr/bin/env python3
"""
safepro_task_manager ROS2 Humble node
Handles: mapping, map save/load, route management, patrol mission scheduling,
         photo capture/events, alarm events, status publishing.
"""
import json
import math
import os
import re
import signal
import subprocess
import threading
import time
import uuid

import rclpy
from rclpy.node import Node
from rclpy.action import ActionClient
from rclpy.callback_groups import ReentrantCallbackGroup

from std_msgs.msg import String
from std_srvs.srv import Trigger
from geometry_msgs.msg import PoseStamped, PoseWithCovarianceStamped, Twist
from nav2_msgs.action import NavigateToPose

from safepro_task_manager_ros2.srv import (
    SaveNamedMap,
    ListMaps,
    LoadNamedMap,
    SaveRoute,
    ListRoutes,
    StartMission,
    MissionControl,
)


# ---------------------------------------------------------------------------
# Subprocess manager (portable, same logic as ROS1 version)
# ---------------------------------------------------------------------------

class ManagedProcess:
    def __init__(self, name, log_root="", startup_timeout=1.2):
        self.name = name
        self.process = None
        self.command = ""
        self.log_root = os.path.expanduser(log_root) if log_root else ""
        self.log_path = os.path.join(self.log_root, f"{self.name}.log") if self.log_root else ""
        self.startup_timeout = max(0.0, float(startup_timeout))
        self.log_handle = None

    def is_running(self):
        return self.process is not None and self.process.poll() is None

    def close_log_handle(self):
        if self.log_handle is not None:
            try:
                self.log_handle.close()
            except Exception:
                pass
            self.log_handle = None

    def start(self, command):
        if not command:
            return False, f"{self.name} command is not configured"
        if self.is_running():
            return False, f"{self.name} process is already running"
        self.command = command
        self.close_log_handle()
        popen_kwargs = {}
        if self.log_path:
            os.makedirs(self.log_root, exist_ok=True)
            self.log_handle = open(self.log_path, "a", encoding="utf-8")
            self.log_handle.write(f"\n[{time.strftime('%Y-%m-%d %H:%M:%S')}] $ {command}\n")
            self.log_handle.flush()
            popen_kwargs["stdout"] = self.log_handle
            popen_kwargs["stderr"] = subprocess.STDOUT
        self.process = subprocess.Popen(
            command, shell=True, executable="/bin/bash",
            preexec_fn=os.setsid, **popen_kwargs,
        )
        if self.startup_timeout:
            time.sleep(self.startup_timeout)
            exit_code = self.process.poll()
            if exit_code is not None:
                if self.log_handle is not None:
                    self.log_handle.flush()
                detail = f"{self.name} process exited early with code {exit_code}"
                self.process = None
                self.close_log_handle()
                return False, detail
        return True, f"{self.name} process started"

    def stop(self, timeout=10.0):
        if not self.is_running():
            self.process = None
            self.close_log_handle()
            return True, f"{self.name} process is not running"
        process = self.process
        try:
            os.killpg(os.getpgid(process.pid), signal.SIGTERM)
            process.wait(timeout=timeout)
        except ProcessLookupError:
            pass
        except subprocess.TimeoutExpired:
            os.killpg(os.getpgid(process.pid), signal.SIGKILL)
            process.wait(timeout=3.0)
        finally:
            self.process = None
            self.close_log_handle()
        return True, f"{self.name} process stopped"


# ---------------------------------------------------------------------------
# Main ROS2 Node
# ---------------------------------------------------------------------------

class SafeproTaskManagerNode(Node):
    def __init__(self):
        super().__init__("safepro_task_manager")

        # --- Parameters ---
        self.declare_parameter("maps_root", "~/.safepro_hrs/maps")
        self.declare_parameter("routes_root", "~/.safepro_hrs/routes")
        self.declare_parameter("mapping_command", "")
        self.declare_parameter("localization_command", "")
        self.declare_parameter("map_save_command", "ros2 run nav2_map_server map_saver_cli -f {map_prefix}")
        self.declare_parameter("process_log_root", "~/.safepro_hrs/logs")
        self.declare_parameter("process_startup_timeout", 1.2)
        self.declare_parameter("map_frame", "map")
        self.declare_parameter("amcl_pose_topic", "/amcl_pose")
        self.declare_parameter("photo_capture_topic", "/safepro/photo_capture_request")
        self.declare_parameter("photo_event_topic", "/safepro/photo_events")
        self.declare_parameter("alarm_event_topic", "/safepro/alarm_events")
        self.declare_parameter("mission_status_topic", "/safepro/mission/status")
        self.declare_parameter("navigate_to_pose_action", "/navigate_to_pose")
        self.declare_parameter("amcl_pose_timeout", 5.0)
        self.declare_parameter("amcl_covariance_threshold", 0.5)

        self.maps_root = os.path.expanduser(self.get_parameter("maps_root").value)
        self.routes_root = os.path.expanduser(self.get_parameter("routes_root").value)
        self.mapping_command = self.get_parameter("mapping_command").value
        self.localization_command = self.get_parameter("localization_command").value
        self.map_save_command = self.get_parameter("map_save_command").value
        self.process_log_root = os.path.expanduser(self.get_parameter("process_log_root").value)
        self.process_startup_timeout = self.get_parameter("process_startup_timeout").value
        self.map_frame = self.get_parameter("map_frame").value
        self.navigate_action_name = self.get_parameter("navigate_to_pose_action").value

        os.makedirs(self.maps_root, exist_ok=True)
        os.makedirs(self.routes_root, exist_ok=True)
        os.makedirs(self.process_log_root, exist_ok=True)

        # --- Subprocess handles ---
        self.mapping_process = ManagedProcess("mapping", self.process_log_root, self.process_startup_timeout)
        self.localization_process = ManagedProcess("localization", self.process_log_root, self.process_startup_timeout)

        # --- State ---
        self.lock = threading.RLock()
        self.mode = "idle"           # idle | mapping | localization
        self.current_map_name = ""
        self.current_map_yaml = ""
        self.mapping_pending_save = False
        self.message = "待命"

        # Mission state
        self.route_payload = None
        self.current_route_name = ""
        self.current_run_id = ""
        self.current_waypoint_index = -1
        self.current_waypoint_id = ""
        self.waypoint_count = 0
        self.waiting_photo = False
        self.mission_state = "idle"  # idle | running | paused | waiting_photo | completed | canceled | error
        self.nav_status = "idle"
        self.last_amcl_pose_at = 0.0
        self.last_amcl_covariance = float("inf")
        self.external_nav_active = False

        # Nav2 action client
        self.nav_client = ActionClient(self, NavigateToPose, self.navigate_action_name)
        self.nav_goal_handle = None
        self.nav_result_future = None

        # --- Publishers ---
        self.status_pub = self.create_publisher(
            String, self.get_parameter("mission_status_topic").value, 10)
        self.photo_event_pub = self.create_publisher(
            String, self.get_parameter("photo_event_topic").value, 10)

        # --- Subscribers ---
        self.photo_capture_sub = self.create_subscription(
            String, self.get_parameter("photo_capture_topic").value,
            self.handle_photo_capture_request, 20)
        self.amcl_pose_sub = self.create_subscription(
            PoseWithCovarianceStamped,
            self.get_parameter("amcl_pose_topic").value,
            self.handle_amcl_pose, 20)
        self.move_base_simple_goal_sub = self.create_subscription(
            PoseStamped, "/move_base_simple/goal",
            self.handle_external_nav_goal, 10)

        # --- Services ---
        self.create_service(Trigger, "/safepro/mapping/start", self.handle_mapping_start)
        self.create_service(Trigger, "/safepro/mapping/stop", self.handle_mapping_stop)
        self.create_service(SaveNamedMap, "/safepro/map/save", self.handle_map_save)
        self.create_service(ListMaps, "/safepro/map/list", self.handle_map_list)
        self.create_service(LoadNamedMap, "/safepro/map/load", self.handle_map_load)
        self.create_service(SaveRoute, "/safepro/route/save", self.handle_route_save)
        self.create_service(ListRoutes, "/safepro/route/list", self.handle_route_list)
        self.create_service(StartMission, "/safepro/mission/start", self.handle_mission_start)
        self.create_service(MissionControl, "/safepro/mission/control", self.handle_mission_control)

        # --- Timer ---
        self.status_timer = self.create_timer(0.5, self.publish_status)
        self.nav_monitor_timer = self.create_timer(1.0, self.monitor_navigation)

        self.get_logger().info("safepro_task_manager ready")
        self.publish_status()

    # -----------------------------------------------------------------------
    # Helpers
    # -----------------------------------------------------------------------

    def safe_map_name(self, name):
        return re.sub(r"[^a-zA-Z0-9_\-.]", "_", name.strip()) if name else ""

    def resolve_map_yaml(self, map_name):
        return os.path.join(self.maps_root, f"{map_name}.yaml")

    def route_dir(self, map_name):
        return os.path.join(self.routes_root, map_name)

    def route_path(self, map_name, route_name):
        return os.path.join(self.route_dir(map_name), f"{route_name}.json")

    def distance(self, a, b):
        return math.sqrt((a["x"] - b["x"]) ** 2 + (a["y"] - b["y"]) ** 2)

    def has_recent_amcl_pose(self):
        if self.last_amcl_pose_at <= 0.0:
            return False
        timeout = self.get_parameter("amcl_pose_timeout").value
        if (time.time() - self.last_amcl_pose_at) > timeout:
            return False
        threshold = self.get_parameter("amcl_covariance_threshold").value
        if self.last_amcl_covariance > threshold:
            self.get_logger().warn(
                f"AMCL pose covariance too large "
                f"({self.last_amcl_covariance:.4f} > {threshold:.4f}), "
                f"pose may not be converged"
            )
            return False
        return True

    # -----------------------------------------------------------------------
    # Status publishing
    # -----------------------------------------------------------------------

    def build_status(self):
        status = {
            "mode": self.mode,
            "mapName": self.current_map_name,
            "routeName": self.current_route_name,
            "runId": self.current_run_id,
            "state": self.mission_state,
            "currentWaypointIndex": self.current_waypoint_index,
            "currentWaypointId": self.current_waypoint_id,
            "waitingPhoto": self.waiting_photo,
            "waypointCount": self.waypoint_count,
            "navStatus": self.nav_status,
            "externalNavActive": self.external_nav_active,
            "message": self.message,
        }
        return json.dumps(status, ensure_ascii=False)

    def publish_status(self):
        msg = String()
        msg.data = self.build_status()
        self.status_pub.publish(msg)

    # -----------------------------------------------------------------------
    # Mapping services
    # -----------------------------------------------------------------------

    def handle_mapping_start(self, request, response):
        with self.lock:
            if self.mode == "mapping":
                response.success = False
                response.message = "Already in mapping mode"
                return response
            if self.mission_state == "running":
                response.success = False
                response.message = "Cannot start mapping while mission is running"
                return response
            if self.mode == "localization":
                self.localization_process.stop()
                self.mode = "idle"
            if self.mapping_command:
                ok, detail = self.mapping_process.start(self.mapping_command)
                if not ok:
                    response.success = False
                    response.message = detail
                    return response
            self.mode = "mapping"
            self.mapping_pending_save = True
            self.message = "建图中"
            self.publish_status()
            self.get_logger().info("Mapping started")
            response.success = True
            response.message = "Mapping started"
        return response

    def handle_mapping_stop(self, request, response):
        with self.lock:
            if self.mode != "mapping":
                response.success = False
                response.message = "Not in mapping mode"
                return response
            ok, detail = self.mapping_process.stop()
            self.mode = "idle"
            self.message = "建图已结束"
            self.publish_status()
            self.get_logger().info("Mapping stopped")
            response.success = True
            response.message = "Mapping stopped"
        return response

    # -----------------------------------------------------------------------
    # Map services
    # -----------------------------------------------------------------------

    def handle_map_save(self, request, response):
        with self.lock:
            map_name = self.safe_map_name(request.map_name)
            if not map_name:
                response.success = False
                response.message = "Invalid map name"
                return response
            map_prefix = os.path.join(self.maps_root, map_name)
            command = self.map_save_command.format(map_prefix=map_prefix, map_name=map_name)
            try:
                result = subprocess.run(
                    command, shell=True, capture_output=True, text=True, timeout=60.0)
                if result.returncode != 0:
                    response.success = False
                    response.message = f"map_saver failed: {result.stderr.strip() or result.stdout.strip()}"
                    return response
            except subprocess.TimeoutExpired:
                response.success = False
                response.message = "map_saver timed out"
                return response
            yaml_path = os.path.join(self.maps_root, f"{map_name}.yaml")
            if os.path.exists(yaml_path):
                self.current_map_name = map_name
                self.current_map_yaml = yaml_path
                self.mapping_pending_save = False
                self.message = f"地图已保存：{map_name}"
                self.publish_status()
                response.success = True
                response.message = f"Map saved: {map_name}"
            else:
                response.success = False
                response.message = f"Map file not found after save: {yaml_path}"
        return response

    def handle_map_list(self, request, response):
        with self.lock:
            names = []
            if os.path.isdir(self.maps_root):
                for fname in sorted(os.listdir(self.maps_root)):
                    if fname.endswith(".yaml") or fname.endswith(".yml"):
                        name = fname.rsplit(".", 1)[0]
                        if os.path.isfile(os.path.join(self.maps_root, fname)):
                            names.append(name)
            response.success = True
            response.message = ""
            response.map_names = names
        return response

    def handle_map_load(self, request, response):
        with self.lock:
            map_name = self.safe_map_name(request.map_name)
            yaml_path = self.resolve_map_yaml(map_name)
            if not os.path.isfile(yaml_path):
                response.success = False
                response.message = f"Map not found: {map_name}"
                return response
            if self.mode == "mapping":
                self.mapping_process.stop()
            self.current_map_name = map_name
            self.current_map_yaml = yaml_path
            self.last_amcl_pose_at = 0.0
            self.last_amcl_covariance = float("inf")
            self.mode = "idle"
            self.message = f"地图已加载：{map_name}"
            self.publish_status()
            response.success = True
            response.message = f"Map loaded: {map_name}"
        return response

    # -----------------------------------------------------------------------
    # Route services
    # -----------------------------------------------------------------------

    def handle_route_save(self, request, response):
        with self.lock:
            map_name = self.safe_map_name(request.map_name)
            route_name = request.route_name.strip()
            if not map_name or not route_name:
                response.success = False
                response.message = "map_name and route_name required"
                return response
            try:
                route_data = json.loads(request.route_json)
            except json.JSONDecodeError as e:
                response.success = False
                response.message = f"Invalid route JSON: {e}"
                return response
            route_data.setdefault("routeName", route_name)
            route_data.setdefault("mapName", map_name)
            route_data.setdefault("waypoints", [])
            d = self.route_dir(map_name)
            os.makedirs(d, exist_ok=True)
            with open(self.route_path(map_name, route_name), "w", encoding="utf-8") as f:
                json.dump(route_data, f, ensure_ascii=False, indent=2)
            self.get_logger().info(f"Route saved: {route_name}")
            response.success = True
            response.message = f"Route saved: {route_name}"
        return response

    def handle_route_list(self, request, response):
        with self.lock:
            map_name = self.safe_map_name(request.map_name)
            d = self.route_dir(map_name)
            names = []
            jsons = []
            if os.path.isdir(d):
                for fname in sorted(os.listdir(d)):
                    if fname.endswith(".json"):
                        name = fname[:-5]
                        try:
                            with open(os.path.join(d, fname), "r", encoding="utf-8") as f:
                                jsons.append(f.read())
                        except Exception:
                            jsons.append("{}")
                        names.append(name)
            response.success = True
            response.message = ""
            response.route_names = names
            response.route_jsons = jsons
        return response

    # -----------------------------------------------------------------------
    # Photo events
    # -----------------------------------------------------------------------

    def handle_photo_capture_request(self, msg):
        """Front-end published a photo capture request.
        The machine-dog's camera node should listen to this topic and publish
        a response to /safepro/photo_events with matching runId/waypointId."""
        with self.lock:
            try:
                payload = json.loads(msg.data) if msg.data else {}
            except json.JSONDecodeError:
                return
            run_id = payload.get("runId", "")
            waypoint_id = payload.get("waypointId", "")
            self.get_logger().info(f"Photo capture request: runId={run_id} waypointId={waypoint_id}")
            if self.waiting_photo and run_id == self.current_run_id:
                self.message = f"等待照片回传：{waypoint_id}"
                self.publish_status()

    def handle_amcl_pose(self, msg):
        with self.lock:
            self.last_amcl_pose_at = time.time()
            cov = msg.pose.covariance
            self.last_amcl_covariance = cov[0] + cov[7]

    def handle_external_nav_goal(self, msg):
        with self.lock:
            self.external_nav_active = True
            self.get_logger().info(
                f"External nav goal received: "
                f"x={msg.pose.position.x:.3f} y={msg.pose.position.y:.3f}"
            )
            if self.mission_state not in ("running", "starting", "paused", "waiting_photo"):
                self.message = "收到外部导航目标"
                self.publish_status()

    # -----------------------------------------------------------------------
    # Mission start
    # -----------------------------------------------------------------------

    def handle_mission_start(self, request, response):
        with self.lock:
            map_name = self.safe_map_name(request.map_name)
            route_name = request.route_name.strip()
            if self.mission_state == "running":
                response.success = False
                response.message = "A mission is already running"
                return response
            if not self.has_recent_amcl_pose():
                response.success = False
                response.message = "AMCL pose not converged; please set initial pose first"
                return response
            rp = self.route_path(map_name, route_name)
            if not os.path.isfile(rp):
                response.success = False
                response.message = f"Route not found: {map_name}/{route_name}"
                return response
            try:
                with open(rp, "r", encoding="utf-8") as f:
                    self.route_payload = json.load(f)
            except Exception as e:
                response.success = False
                response.message = f"Failed to read route: {e}"
                return response
            waypoints = self.route_payload.get("waypoints", [])
            if not waypoints:
                response.success = False
                response.message = "Route has no waypoints"
                return response
            self.current_map_name = map_name
            self.current_map_yaml = self.resolve_map_yaml(map_name)
            self.current_route_name = route_name
            self.current_run_id = f"run-{uuid.uuid4().hex[:12]}"
            self.current_waypoint_index = -1
            self.current_waypoint_id = ""
            self.waypoint_count = len(waypoints)
            self.waiting_photo = False
            self.mission_state = "starting"
            self.message = f"巡检启动：{route_name}"
            self.publish_status()
            self.get_logger().info(f"Mission started: {self.current_run_id}")
            response.success = True
            response.message = f"Mission started: {route_name}"
            response.run_id = self.current_run_id
            # Immediately advance to first waypoint
            threading.Thread(target=self._advance_waypoint, daemon=True).start()
        return response

    # -----------------------------------------------------------------------
    # Mission control
    # -----------------------------------------------------------------------

    def handle_mission_control(self, request, response):
        with self.lock:
            command = (request.command or "").strip().lower()
            if command == "pause":
                self.mission_state = "paused"
                self.message = "任务已暂停"
                self._cancel_nav_goal()
            elif command == "resume":
                if self.mission_state != "paused":
                    response.success = False
                    response.message = "Mission is not paused"
                    return response
                self.mission_state = "running"
                self.message = "任务已继续"
                threading.Thread(target=self._advance_waypoint, daemon=True).start()
            elif command == "cancel":
                self._cancel_nav_goal()
                self.mission_state = "canceled"
                self.message = "任务已取消"
                self.current_run_id = ""
            elif command == "skip_photo":
                if not self.waiting_photo:
                    response.success = False
                    response.message = "Not waiting for photo"
                    return response
                self.waiting_photo = False
                self.mission_state = "running"
                self.message = f"跳过拍照：{self.current_waypoint_id}"
                self.publish_status()
                threading.Thread(target=self._advance_waypoint, daemon=True).start()
            else:
                response.success = False
                response.message = f"Unknown command: {command}"
                return response
            self.publish_status()
            response.success = True
            response.message = f"Command '{command}' executed"
        return response

    # -----------------------------------------------------------------------
    # Waypoint navigation
    # -----------------------------------------------------------------------

    def _cancel_nav_goal(self):
        if self.nav_goal_handle is not None:
            self.nav_client._cancel_goal_async(self.nav_goal_handle)
            self.nav_goal_handle = None
        self.nav_status = "idle"
        self.external_nav_active = False

    def _advance_waypoint(self):
        with self.lock:
            if self.mission_state not in ("running", "starting"):
                return
            if self.current_waypoint_index + 1 >= self.waypoint_count:
                self.mission_state = "completed"
                self.message = "巡检完成"
                self.get_logger().info("Mission completed")
                self.publish_status()
                return
            self.current_waypoint_index += 1
            waypoints = self.route_payload.get("waypoints", [])
            wp = waypoints[self.current_waypoint_index]
            self.current_waypoint_id = wp.get("id", f"wp-{self.current_waypoint_index + 1:03d}")
            self.mission_state = "running"
            self.message = f"导航到：{wp.get('name', self.current_waypoint_id)}"
            self.publish_status()
            self._send_nav_goal(wp)

    def _send_nav_goal(self, wp):
        goal_msg = NavigateToPose.Goal()
        goal_msg.pose.header.frame_id = self.map_frame
        goal_msg.pose.header.stamp = self.get_clock().now().to_msg()
        goal_msg.pose.pose.position.x = float(wp.get("x", 0))
        goal_msg.pose.pose.position.y = float(wp.get("y", 0))
        goal_msg.pose.pose.position.z = 0.0
        # Yaw to quaternion
        yaw = float(wp.get("yaw", 0))
        goal_msg.pose.pose.orientation.z = math.sin(yaw / 2)
        goal_msg.pose.pose.orientation.w = math.cos(yaw / 2)

        self.get_logger().info(f"Navigating to {self.current_waypoint_id}: ({wp.get('x')}, {wp.get('y')})")
        if not self.nav_client.wait_for_server(timeout_sec=3.0):
            self.get_logger().error("Nav2 action server not available")
            self.nav_status = "error"
            self.message = "导航服务器不可用"
            self.publish_status()
            return
        self.nav_status = "active"
        send_goal_future = self.nav_client.send_goal_async(goal_msg)
        send_goal_future.add_done_callback(self._nav_goal_response_callback)

    def _nav_goal_response_callback(self, future):
        self.nav_goal_handle = future.result()
        if not self.nav_goal_handle or not self.nav_goal_handle.accepted:
            self.get_logger().error("Nav goal rejected")
            self.nav_status = "error"
            self.message = "导航目标被拒绝"
            self.publish_status()
            return
        self.get_logger().info("Nav goal accepted")
        self.nav_result_future = self.nav_goal_handle.get_result_async()
        self.nav_result_future.add_done_callback(self._nav_result_callback)

    def _nav_result_callback(self, future):
        with self.lock:
            self.nav_status = "succeeded"
            self.external_nav_active = False
            self.get_logger().info(f"Reached waypoint: {self.current_waypoint_id}")
            if self.mission_state == "running":
                waypoints = self.route_payload.get("waypoints", [])
                wp = waypoints[self.current_waypoint_index] if self.current_waypoint_index < self.waypoint_count else {}
                if wp.get("photoRequired"):
                    self.waiting_photo = True
                    self.mission_state = "waiting_photo"
                    self.message = f"到达拍照点：{wp.get('name', self.current_waypoint_id)}"
                    self.publish_status()
                else:
                    self.message = f"已到达：{wp.get('name', self.current_waypoint_id)}"
                    self.publish_status()
                    threading.Thread(target=self._advance_waypoint, daemon=True).start()

    # -----------------------------------------------------------------------
    # Navigation monitor
    # -----------------------------------------------------------------------

    def monitor_navigation(self):
        # Called periodically to check Nav2 status
        pass  # Status is tracked via action callbacks, this is a fallback


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------

def main(args=None):
    rclpy.init(args=args)
    node = SafeproTaskManagerNode()
    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        pass
    node.destroy_node()
    rclpy.shutdown()


if __name__ == "__main__":
    main()
