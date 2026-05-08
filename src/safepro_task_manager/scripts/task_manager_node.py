#!/usr/bin/env python3
import json
import math
import os
import re
import signal
import subprocess
import threading
import time
import uuid

import actionlib
import rospy
from actionlib_msgs.msg import GoalStatus, GoalStatusArray
from geometry_msgs.msg import PoseStamped, PoseWithCovarianceStamped
from move_base_msgs.msg import MoveBaseAction, MoveBaseGoal
from std_msgs.msg import String
from std_srvs.srv import Trigger, TriggerResponse

from safepro_task_manager.srv import (
    ListMaps,
    ListMapsResponse,
    ListRoutes,
    ListRoutesResponse,
    LoadNamedMap,
    LoadNamedMapResponse,
    MissionControl,
    MissionControlResponse,
    SaveNamedMap,
    SaveNamedMapResponse,
    SaveRoute,
    SaveRouteResponse,
    StartMission,
    StartMissionResponse,
)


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

    def recent_output(self, max_lines=12):
        if not self.log_path or not os.path.exists(self.log_path):
            return ""
        try:
            with open(self.log_path, "r", encoding="utf-8", errors="ignore") as handle:
                lines = [line.strip() for line in handle.readlines()[-max_lines:] if line.strip()]
        except Exception:
            return ""
        return " | ".join(lines)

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
            ["/bin/bash", "-lc", command],
            preexec_fn=os.setsid,
            **popen_kwargs,
        )
        if self.startup_timeout:
            time.sleep(self.startup_timeout)
            exit_code = self.process.poll()
            if exit_code is not None:
                if self.log_handle is not None:
                    self.log_handle.flush()
                recent_output = self.recent_output()
                self.process = None
                self.close_log_handle()
                detail = f"{self.name} process exited early with code {exit_code}"
                if recent_output:
                    detail = f"{detail}: {recent_output}"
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


class SafeproTaskManager:
    def __init__(self):
        self.lock = threading.RLock()
        self.maps_root = os.path.expanduser(rospy.get_param("~maps_root", "~/.safepro_hrs/maps"))
        self.routes_root = os.path.expanduser(rospy.get_param("~routes_root", "~/.safepro_hrs/routes"))
        self.mapping_command = rospy.get_param("~mapping_command", "")
        self.localization_command = rospy.get_param("~localization_command", "")
        self.localization_fallback_command = rospy.get_param(
            "~localization_fallback_command",
            "roslaunch safepro_task_manager localization_navigation.launch map_yaml:={map_yaml}",
        )
        self.map_save_command = rospy.get_param(
            "~map_save_command",
            "rosrun map_server map_saver -f {map_prefix}",
        )
        self.process_log_root = os.path.expanduser(rospy.get_param("~process_log_root", "~/.safepro_hrs/logs"))
        self.process_startup_timeout = float(rospy.get_param("~process_startup_timeout", 1.2))
        self.map_frame = rospy.get_param("~map_frame", "map")
        self.move_base_action_name = rospy.get_param("~move_base_action", "/move_base")
        self.photo_event_topic = rospy.get_param("~photo_event_topic", "/safepro/photo_events")
        self.status_topic = rospy.get_param("~mission_status_topic", "/safepro/mission/status")
        self.amcl_pose_topic = rospy.get_param("~amcl_pose_topic", "/amcl_pose")
        self.map_saver_timeout = float(rospy.get_param("~map_saver_timeout", 45.0))
        self.move_base_wait_timeout = float(rospy.get_param("~move_base_wait_timeout", 8.0))
        self.amcl_pose_timeout = float(rospy.get_param("~amcl_pose_timeout", 5.0))
        self.amcl_covariance_threshold = float(rospy.get_param("~amcl_covariance_threshold", 0.5))

        os.makedirs(self.maps_root, exist_ok=True)
        os.makedirs(self.routes_root, exist_ok=True)
        os.makedirs(self.process_log_root, exist_ok=True)

        self.mapping_process = ManagedProcess("mapping", self.process_log_root, self.process_startup_timeout)
        self.localization_process = ManagedProcess("localization", self.process_log_root, self.process_startup_timeout)

        self.mode = "idle"
        self.current_map_name = ""
        self.current_map_yaml = ""
        self.move_base_status = "idle"
        self.message = "待命"

        self.route_payload = None
        self.current_route_name = ""
        self.current_run_id = ""
        self.current_waypoint_index = -1
        self.current_waypoint_id = ""
        self.waiting_photo = False
        self.mission_state = "idle"
        self.mapping_pending_save = False
        self.last_amcl_pose_at = 0.0
        self.last_amcl_covariance = float("inf")
        self.external_nav_active = False

        self.status_pub = rospy.Publisher(self.status_topic, String, queue_size=10, latch=True)
        self.photo_sub = rospy.Subscriber(self.photo_event_topic, String, self.handle_photo_event, queue_size=20)
        self.amcl_pose_sub = rospy.Subscriber(
            self.amcl_pose_topic,
            PoseWithCovarianceStamped,
            self.handle_amcl_pose,
            queue_size=20,
        )
        self.move_base_status_sub = rospy.Subscriber(
            f"{self.move_base_action_name}/status",
            GoalStatusArray,
            self.handle_move_base_status,
            queue_size=20,
        )
        self.move_base_client = actionlib.SimpleActionClient(self.move_base_action_name, MoveBaseAction)
        self.move_base_simple_goal_sub = rospy.Subscriber(
            "/move_base_simple/goal",
            PoseStamped,
            self.handle_external_nav_goal,
            queue_size=10,
        )

        self.mapping_start_srv = rospy.Service("/safepro/mapping/start", Trigger, self.handle_mapping_start)
        self.mapping_stop_srv = rospy.Service("/safepro/mapping/stop", Trigger, self.handle_mapping_stop)
        self.map_save_srv = rospy.Service("/safepro/map/save", SaveNamedMap, self.handle_map_save)
        self.map_list_srv = rospy.Service("/safepro/map/list", ListMaps, self.handle_map_list)
        self.map_load_srv = rospy.Service("/safepro/map/load", LoadNamedMap, self.handle_map_load)
        self.route_save_srv = rospy.Service("/safepro/route/save", SaveRoute, self.handle_route_save)
        self.route_list_srv = rospy.Service("/safepro/route/list", ListRoutes, self.handle_route_list)
        self.mission_start_srv = rospy.Service("/safepro/mission/start", StartMission, self.handle_mission_start)
        self.mission_control_srv = rospy.Service("/safepro/mission/control", MissionControl, self.handle_mission_control)

        rospy.on_shutdown(self.handle_shutdown)
        self.publish_status("safepro task manager ready")

    def log(self, message):
        rospy.loginfo("[safepro_task_manager] %s", message)

    def warn(self, message):
        rospy.logwarn("[safepro_task_manager] %s", message)

    def format_command(self, template, **kwargs):
        if not template:
            return ""
        try:
            return template.format(**kwargs)
        except KeyError as exc:
            raise RuntimeError(f"missing command template variable: {exc}") from exc

    def sanitize_name(self, value, fallback):
        name = str(value or "").strip()
        if not name:
            return fallback
        name = name.replace("\\", "-").replace("/", "-")
        name = re.sub(r'[:*?"<>|]+', "-", name)
        name = re.sub(r"\s+", " ", name).strip(" .")
        return name or fallback

    def to_float(self, value, default=0.0):
        try:
            return float(value)
        except (TypeError, ValueError):
            return default

    def to_bool(self, value):
        if isinstance(value, bool):
            return value
        if isinstance(value, (int, float)):
            return value != 0
        normalized = str(value or "").strip().lower()
        if normalized in ("1", "true", "yes", "y", "on", "required"):
            return True
        if normalized in ("0", "false", "no", "n", "off", "", "none", "null"):
            return False
        return bool(value)

    def wait_for_files(self, paths, timeout=4.0, poll_interval=0.2):
        deadline = time.time() + max(0.0, timeout)
        while time.time() <= deadline:
            if all(os.path.exists(path) and os.path.getsize(path) > 0 for path in paths):
                return True
            time.sleep(poll_interval)
        return all(os.path.exists(path) and os.path.getsize(path) > 0 for path in paths)

    def run_shell(self, command, timeout):
        completed = subprocess.run(
            ["/bin/bash", "-lc", command],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            universal_newlines=True,
            timeout=timeout,
            check=False,
        )
        output = (completed.stdout or "") + (completed.stderr or "")
        if completed.returncode != 0:
            raise RuntimeError(output.strip() or f"command failed: {command}")
        return output.strip()

    def list_map_names(self):
        names = []
        for entry in sorted(os.listdir(self.maps_root)):
            if entry.endswith(".yaml"):
                names.append(os.path.splitext(entry)[0])
        return names

    def resolve_map_yaml(self, map_name):
        safe_name = self.sanitize_name(map_name, "map")
        yaml_path = os.path.join(self.maps_root, f"{safe_name}.yaml")
        if not os.path.exists(yaml_path):
            return None, safe_name
        return yaml_path, safe_name

    def route_dir_for_map(self, map_name):
        safe_name = self.sanitize_name(map_name, "map")
        path = os.path.join(self.routes_root, safe_name)
        os.makedirs(path, exist_ok=True)
        return path

    def list_route_payloads(self, map_name):
        route_dir = self.route_dir_for_map(map_name)
        payloads = []
        for entry in sorted(os.listdir(route_dir)):
            if not entry.endswith(".json"):
                continue
            file_path = os.path.join(route_dir, entry)
            try:
                with open(file_path, "r", encoding="utf-8") as handle:
                    payload = json.load(handle)
            except Exception as exc:
                self.warn(f"failed to load route file {file_path}: {exc}")
                continue
            payloads.append((file_path, payload))
        return payloads

    def find_route_file(self, map_name, route_name):
        safe_name = self.sanitize_name(route_name, "route")
        route_dir = self.route_dir_for_map(map_name)
        exact_path = os.path.join(route_dir, f"{safe_name}.json")
        if os.path.exists(exact_path):
            return exact_path

        route_name = route_name.strip()
        for file_path, payload in self.list_route_payloads(map_name):
            if payload.get("routeName") == route_name:
                return file_path
        return None

    def mission_active(self):
        return self.mission_state in ("starting", "running", "paused", "waiting_photo")

    def active_waypoints(self):
        return self.route_payload.get("waypoints", []) if self.route_payload else []

    def get_current_waypoint(self):
        waypoints = self.active_waypoints()
        if 0 <= self.current_waypoint_index < len(waypoints):
            return waypoints[self.current_waypoint_index]
        return None

    def cancel_move_base_goals(self):
        try:
            self.move_base_client.cancel_all_goals()
        except Exception as exc:
            self.warn(f"failed to cancel move_base goals: {exc}")

    def reset_active_mission(self):
        self.route_payload = None
        self.current_route_name = ""
        self.current_run_id = ""
        self.current_waypoint_index = -1
        self.current_waypoint_id = ""
        self.waiting_photo = False
        self.mission_state = "idle"
        self.move_base_status = "idle"

    def clear_mapping_pending_save(self):
        self.mapping_pending_save = False

    def has_recent_amcl_pose(self):
        if self.last_amcl_pose_at <= 0.0:
            return False
        if (time.time() - self.last_amcl_pose_at) > self.amcl_pose_timeout:
            return False
        if self.last_amcl_covariance > self.amcl_covariance_threshold:
            rospy.logwarn(
                "AMCL pose covariance too large (%.4f > %.4f), pose may not be converged",
                self.last_amcl_covariance,
                self.amcl_covariance_threshold,
            )
            return False
        return True

    def publish_status(self, message=None):
        if message:
            self.message = message
        payload = {
            "mode": self.mode,
            "mapName": self.current_map_name,
            "routeName": self.current_route_name,
            "runId": self.current_run_id,
            "state": self.mission_state,
            "currentWaypointIndex": self.current_waypoint_index,
            "currentWaypointId": self.current_waypoint_id,
            "waitingPhoto": self.waiting_photo,
            "message": self.message,
            "waypointCount": len(self.active_waypoints()),
            "navStatus": self.move_base_status,
            "externalNavActive": self.external_nav_active,
        }
        self.status_pub.publish(String(data=json.dumps(payload, ensure_ascii=False)))

    def stop_processes_for_mode(self, target_mode):
        if target_mode == "mapping":
            self.localization_process.stop()
        elif target_mode == "localization":
            self.mapping_process.stop()

    def handle_mapping_start(self, _request):
        with self.lock:
            if self.mission_active():
                return TriggerResponse(success=False, message="mission is active")
            if not self.mapping_command:
                return TriggerResponse(success=False, message="mapping_command is not configured")

            if self.mapping_pending_save and self.mapping_process.is_running():
                self.mapping_process.stop()
                self.clear_mapping_pending_save()
            self.cancel_move_base_goals()
            self.stop_processes_for_mode("mapping")
            success, message = self.mapping_process.start(self.mapping_command)
            if success:
                self.mode = "mapping"
                self.current_map_name = ""
                self.current_map_yaml = ""
                self.last_amcl_pose_at = 0.0
                self.last_amcl_covariance = float("inf")
                self.clear_mapping_pending_save()
                self.reset_active_mission()
                self.publish_status("建图模式运行中")
            else:
                self.mode = "idle"
                self.current_map_name = ""
                self.current_map_yaml = ""
                self.clear_mapping_pending_save()
                self.reset_active_mission()
                self.publish_status(message)
            return TriggerResponse(success=success, message=message)

    def handle_mapping_stop(self, _request):
        with self.lock:
            if self.mode == "mapping" and self.mapping_process.is_running():
                self.mode = "idle"
                self.mapping_pending_save = True
                self.publish_status("建图已结束，可继续保存当前地图")
                return TriggerResponse(success=True, message="mapping stopped; current map is kept alive for saving")

            success, message = self.mapping_process.stop()
            if success:
                self.clear_mapping_pending_save()
            if success and self.mode == "mapping":
                self.mode = "idle"
                self.publish_status("建图已结束")
            return TriggerResponse(success=success, message=message)

    def handle_map_save(self, request):
        with self.lock:
            map_name = self.sanitize_name(request.map_name, "map")
            map_prefix = os.path.join(self.maps_root, map_name)
            yaml_path = f"{map_prefix}.yaml"
            pgm_path = f"{map_prefix}.pgm"
            command = self.format_command(
                self.map_save_command,
                map_name=map_name,
                map_prefix=map_prefix,
                map_yaml=yaml_path,
            )

        try:
            self.run_shell(command, timeout=self.map_saver_timeout)
        except Exception as exc:
            return SaveNamedMapResponse(success=False, message=str(exc), yaml_path="")

        if not self.wait_for_files([yaml_path, pgm_path], timeout=4.0):
            return SaveNamedMapResponse(
                success=False,
                message="map_saver finished without generating yaml/pgm files",
                yaml_path="",
            )

        with self.lock:
            self.current_map_name = map_name
            self.current_map_yaml = yaml_path
            should_stop_mapping = self.mapping_pending_save and self.mapping_process.is_running()
            self.clear_mapping_pending_save()
            self.publish_status(f"地图已保存：{map_name}")
            if should_stop_mapping:
                self.mapping_process.stop()
        return SaveNamedMapResponse(success=True, message="map saved", yaml_path=yaml_path)

    def handle_map_list(self, _request):
        return ListMapsResponse(success=True, map_names=self.list_map_names())

    def resolve_localization_command(self, safe_name, yaml_path):
        template = self.localization_command or self.localization_fallback_command
        if not template:
            return "", False
        command = self.format_command(
            template,
            map_name=safe_name,
            map_yaml=yaml_path,
            maps_root=self.maps_root,
            routes_root=self.routes_root,
        )
        return command, not bool(self.localization_command)

    def start_localization_for_map(self, map_name):
        yaml_path, safe_name = self.resolve_map_yaml(map_name)
        if not yaml_path:
            return False, "map yaml does not exist"
        command, using_fallback = self.resolve_localization_command(safe_name, yaml_path)
        if not command:
            return False, "localization_command is not configured"

        self.cancel_move_base_goals()
        self.stop_processes_for_mode("localization")
        self.localization_process.stop()
        self.clear_mapping_pending_save()
        success, message = self.localization_process.start(command)
        if success:
            self.mode = "localization"
            self.current_map_name = safe_name
            self.current_map_yaml = yaml_path
            self.last_amcl_pose_at = 0.0
            self.last_amcl_covariance = float("inf")
            self.reset_active_mission()
            status_message = (
                f"地图已加载：{safe_name}（仅启动 map_server，未自动启动定位导航）"
                if using_fallback
                else f"定位地图已加载：{safe_name}"
            )
            self.publish_status(status_message)
            return True, status_message
        self.mode = "idle"
        self.current_map_name = ""
        self.current_map_yaml = ""
        self.reset_active_mission()
        self.publish_status(message)
        return success, message

    def handle_map_load(self, request):
        with self.lock:
            if self.mission_active():
                return LoadNamedMapResponse(success=False, message="mission is active")
            success, message = self.start_localization_for_map(request.map_name)
            return LoadNamedMapResponse(success=success, message=message)

    def normalize_waypoint(self, waypoint, index):
        x = self.to_float(waypoint.get("x", 0.0))
        y = self.to_float(waypoint.get("y", 0.0))
        yaw = self.to_float(waypoint.get("yaw", 0.0))
        point_id = str(waypoint.get("id") or f"wp-{index + 1:03d}").strip()
        return {
            "id": point_id or f"wp-{index + 1:03d}",
            "name": str(waypoint.get("name") or f"点位 {index + 1}"),
            "x": x,
            "y": y,
            "yaw": yaw,
            "photoRequired": self.to_bool(waypoint.get("photoRequired")),
        }

    def normalize_waypoints(self, waypoints):
        normalized = []
        used_ids = set()
        for index, waypoint in enumerate(waypoints):
            item = self.normalize_waypoint(waypoint, index)
            base_id = item["id"]
            suffix = 2
            while item["id"] in used_ids:
                item["id"] = f"{base_id}-{suffix}"
                suffix += 1
            used_ids.add(item["id"])
            normalized.append(item)
        return normalized

    def handle_route_save(self, request):
        map_name = self.sanitize_name(request.map_name, "map")
        route_name = request.route_name.strip()
        if not route_name:
            return SaveRouteResponse(success=False, message="route_name is required", file_path="")
        if not self.resolve_map_yaml(map_name)[0]:
            return SaveRouteResponse(success=False, message="map does not exist", file_path="")

        try:
            payload = json.loads(request.route_json or "{}")
        except json.JSONDecodeError as exc:
            return SaveRouteResponse(success=False, message=f"invalid route json: {exc}", file_path="")

        raw_waypoints = payload.get("waypoints", [])
        if not isinstance(raw_waypoints, list) or not raw_waypoints:
            return SaveRouteResponse(success=False, message="route must contain at least one waypoint", file_path="")

        normalized = self.normalize_waypoints(raw_waypoints)
        payload["routeName"] = route_name
        payload["mapName"] = map_name
        payload["waypoints"] = normalized

        route_stem = self.sanitize_name(route_name, "route")
        file_path = os.path.join(self.route_dir_for_map(map_name), f"{route_stem}.json")
        with open(file_path, "w", encoding="utf-8") as handle:
            json.dump(payload, handle, ensure_ascii=False, indent=2)

        self.publish_status(f"路线已保存：{route_name}")
        return SaveRouteResponse(success=True, message="route saved", file_path=file_path)

    def handle_route_list(self, request):
        map_name = self.sanitize_name(request.map_name, "map")
        route_names = []
        route_jsons = []
        for _file_path, payload in self.list_route_payloads(map_name):
            route_names.append(str(payload.get("routeName") or "未命名路线"))
            route_jsons.append(json.dumps(payload, ensure_ascii=False))
        return ListRoutesResponse(success=True, route_names=route_names, route_jsons=route_jsons)

    def load_route_payload(self, map_name, route_name):
        route_file = self.find_route_file(map_name, route_name)
        if not route_file:
            raise RuntimeError("route file does not exist")
        with open(route_file, "r", encoding="utf-8") as handle:
            payload = json.load(handle)
        payload_map_name = self.sanitize_name(payload.get("mapName"), "map")
        if payload_map_name != self.sanitize_name(map_name, "map"):
            raise RuntimeError("route mapName does not match the selected map")
        payload["waypoints"] = self.normalize_waypoints(payload.get("waypoints", []))
        if not payload["waypoints"]:
            raise RuntimeError("route does not contain any waypoint")
        return payload

    def ensure_move_base_server(self):
        if self.move_base_client.wait_for_server(rospy.Duration(self.move_base_wait_timeout)):
            return True
        return False

    def send_current_waypoint_goal(self):
        waypoint = self.get_current_waypoint()
        if not waypoint:
            self.mission_state = "completed"
            self.current_waypoint_id = ""
            self.waiting_photo = False
            self.publish_status("巡检任务已完成")
            return True

        if not self.ensure_move_base_server():
            self.mission_state = "error"
            self.publish_status("move_base action server is unavailable")
            return False

        goal = MoveBaseGoal()
        goal.target_pose.header.frame_id = self.map_frame
        goal.target_pose.header.stamp = rospy.Time.now()
        goal.target_pose.pose.position.x = waypoint["x"]
        goal.target_pose.pose.position.y = waypoint["y"]
        goal.target_pose.pose.position.z = 0.0
        goal.target_pose.pose.orientation.z = math.sin(waypoint["yaw"] * 0.5)
        goal.target_pose.pose.orientation.w = math.cos(waypoint["yaw"] * 0.5)

        self.current_waypoint_id = waypoint["id"]
        self.waiting_photo = False
        self.mission_state = "running"
        self.publish_status(f"前往 {waypoint['name']}")
        self.move_base_client.send_goal(goal, done_cb=self.handle_goal_done)
        return True

    def handle_mission_start(self, request):
        with self.lock:
            if self.mission_active():
                return StartMissionResponse(success=False, message="mission is already active", run_id="")

            map_name = self.sanitize_name(request.map_name or self.current_map_name, "map")
            if self.mode != "localization" or map_name != self.current_map_name:
                success, message = self.start_localization_for_map(map_name)
                if not success:
                    return StartMissionResponse(success=False, message=message, run_id="")
                if not self.ensure_move_base_server():
                    return StartMissionResponse(
                        success=False,
                        message="localization started, but move_base is not ready yet",
                        run_id="",
                    )
                if not self.has_recent_amcl_pose():
                    return StartMissionResponse(
                        success=False,
                        message="localization started; please set initial pose before starting mission",
                        run_id="",
                    )
            elif not self.has_recent_amcl_pose():
                return StartMissionResponse(
                    success=False,
                    message="please set initial pose before starting mission",
                    run_id="",
                )

            try:
                payload = self.load_route_payload(map_name, request.route_name)
            except Exception as exc:
                return StartMissionResponse(success=False, message=str(exc), run_id="")

            self.route_payload = payload
            self.current_route_name = str(payload.get("routeName") or request.route_name)
            self.current_run_id = f"run-{int(time.time())}-{uuid.uuid4().hex[:8]}"
            self.current_waypoint_index = 0
            self.current_waypoint_id = ""
            self.waiting_photo = False
            self.move_base_status = "idle"
            self.mission_state = "starting"
            self.publish_status(f"巡检任务已启动：{self.current_route_name}")

            if not self.send_current_waypoint_goal():
                failure_message = self.message
                self.reset_active_mission()
                self.current_map_name = map_name
                self.current_map_yaml = self.resolve_map_yaml(map_name)[0] or self.current_map_yaml
                self.mode = "localization"
                self.publish_status(failure_message)
                return StartMissionResponse(success=False, message=failure_message, run_id="")
            return StartMissionResponse(success=True, message="mission started", run_id=self.current_run_id)

    def clear_mission(self, state, message):
        self.mission_state = state
        self.waiting_photo = False
        self.current_waypoint_id = ""
        self.publish_status(message)

    def advance_mission(self, message):
        self.current_waypoint_index += 1
        if self.current_waypoint_index >= len(self.active_waypoints()):
            self.clear_mission("completed", message)
            return
        self.send_current_waypoint_goal()

    def handle_mission_control(self, request):
        with self.lock:
            if request.run_id and request.run_id != self.current_run_id:
                return MissionControlResponse(success=False, message="run id does not match active mission")

            command = request.command.strip().lower()
            if command == "pause":
                if self.mission_state != "running":
                    return MissionControlResponse(success=False, message="mission is not running")
                self.mission_state = "paused"
                self.move_base_client.cancel_goal()
                self.publish_status("巡检任务已暂停")
                return MissionControlResponse(success=True, message="mission paused")

            if command == "resume":
                if self.mission_state != "paused":
                    return MissionControlResponse(success=False, message="mission is not paused")
                success = self.send_current_waypoint_goal()
                return MissionControlResponse(success=success, message=self.message if not success else "mission resumed")

            if command == "cancel":
                if not self.mission_active():
                    return MissionControlResponse(success=False, message="mission is not active")
                self.cancel_move_base_goals()
                self.mission_state = "canceled"
                self.waiting_photo = False
                self.current_waypoint_id = ""
                self.publish_status("巡检任务已取消")
                return MissionControlResponse(success=True, message="mission canceled")

            if command == "skip_photo":
                if self.mission_state != "waiting_photo":
                    return MissionControlResponse(success=False, message="mission is not waiting for photo confirmation")
                self.waiting_photo = False
                self.advance_mission("已跳过拍照点，继续巡检")
                return MissionControlResponse(success=True, message="photo checkpoint skipped")

            return MissionControlResponse(success=False, message=f"unsupported command: {command}")

    def handle_goal_done(self, status, _result):
        with self.lock:
            if self.mission_state in ("paused", "canceled"):
                self.publish_status(self.message)
                return

            if status == GoalStatus.SUCCEEDED:
                waypoint = self.get_current_waypoint()
                if waypoint and waypoint.get("photoRequired"):
                    self.mission_state = "waiting_photo"
                    self.waiting_photo = True
                    self.publish_status(f"{waypoint['name']} 已到达，等待人工拍照")
                    return
                self.advance_mission("已到达点位，继续前往下一个目标")
                return

            if status == GoalStatus.PREEMPTED:
                self.mission_state = "paused"
                self.publish_status("巡检任务已暂停")
                return

            self.mission_state = "error"
            self.waiting_photo = False
            self.publish_status(f"导航失败，状态码：{status}")

    def handle_photo_event(self, message):
        with self.lock:
            if self.mission_state != "waiting_photo":
                return

            try:
                payload = json.loads(message.data.strip())
            except Exception:
                return

            mission_payload = payload.get("mission") if isinstance(payload.get("mission"), dict) else {}
            run_id = str(
                payload.get("runId")
                or payload.get("run_id")
                or mission_payload.get("runId")
                or mission_payload.get("run_id")
                or ""
            ).strip()
            waypoint_id = str(
                payload.get("waypointId")
                or payload.get("waypoint_id")
                or mission_payload.get("waypointId")
                or mission_payload.get("waypoint_id")
                or ""
            ).strip()
            route_name = str(
                payload.get("routeName")
                or payload.get("route_name")
                or mission_payload.get("routeName")
                or mission_payload.get("route_name")
                or ""
            ).strip()
            map_name = str(
                payload.get("mapName")
                or payload.get("map_name")
                or mission_payload.get("mapName")
                or mission_payload.get("map_name")
                or ""
            ).strip()

            if waypoint_id != self.current_waypoint_id:
                return
            if run_id and run_id != self.current_run_id:
                return
            if route_name and route_name != self.current_route_name:
                return
            if map_name and self.current_map_name and self.sanitize_name(map_name, "map") != self.current_map_name:
                return

            self.waiting_photo = False
            self.advance_mission("拍照已回传，继续巡检")

    def handle_move_base_status(self, message):
        status_label = "idle"
        if message.status_list:
            latest = message.status_list[-1].status
            if latest == GoalStatus.PENDING:
                status_label = "pending"
            elif latest == GoalStatus.ACTIVE:
                status_label = "active"
            elif latest == GoalStatus.PREEMPTED:
                status_label = "preempted"
            elif latest == GoalStatus.SUCCEEDED:
                status_label = "succeeded"
            elif latest == GoalStatus.ABORTED:
                status_label = "aborted"
            else:
                status_label = str(latest)

        with self.lock:
            self.move_base_status = status_label
            if status_label in ("succeeded", "aborted", "preempted"):
                self.external_nav_active = False
            self.publish_status(self.message)

    def handle_external_nav_goal(self, message):
        with self.lock:
            self.external_nav_active = True
            rospy.loginfo(
                "External nav goal received: x=%.3f y=%.3f",
                message.pose.position.x,
                message.pose.position.y,
            )
            if not self.mission_active():
                self.publish_status("收到外部导航目标")

    def handle_amcl_pose(self, message):
        with self.lock:
            self.last_amcl_pose_at = time.time()
            cov = message.pose.covariance
            self.last_amcl_covariance = (
                cov[0] + cov[7]
            )

    def handle_shutdown(self):
        with self.lock:
            try:
                self.move_base_client.cancel_all_goals()
            except Exception:
                pass
            self.clear_mapping_pending_save()
            self.mapping_process.stop()
            self.localization_process.stop()


def main():
    rospy.init_node("safepro_task_manager")
    SafeproTaskManager()
    rospy.spin()


if __name__ == "__main__":
    main()
