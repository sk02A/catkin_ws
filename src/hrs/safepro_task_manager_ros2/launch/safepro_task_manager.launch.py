from launch import LaunchDescription
from launch_ros.actions import Node
from launch.actions import DeclareLaunchArgument
from launch.substitutions import LaunchConfiguration


def generate_launch_description():
    maps_root = LaunchConfiguration("maps_root", default="~/.safepro_hrs/maps")
    routes_root = LaunchConfiguration("routes_root", default="~/.safepro_hrs/routes")
    map_save_command = LaunchConfiguration(
        "map_save_command", default="ros2 run nav2_map_server map_saver_cli -f {map_prefix}"
    )

    return LaunchDescription([
        DeclareLaunchArgument("maps_root", default_value="~/.safepro_hrs/maps"),
        DeclareLaunchArgument("routes_root", default_value="~/.safepro_hrs/routes"),
        DeclareLaunchArgument(
            "map_save_command",
            default_value="ros2 run nav2_map_server map_saver_cli -f {map_prefix}"
        ),

        Node(
            package="safepro_task_manager_ros2",
            executable="task_manager_node.py",
            name="safepro_task_manager",
            output="screen",
            parameters=[{
                "maps_root": maps_root,
                "routes_root": routes_root,
                "map_save_command": map_save_command,
            }],
        ),
    ])
