cmake_minimum_required(VERSION 3.0.2)
project(safepro_task_manager)

find_package(
  catkin REQUIRED COMPONENTS
    actionlib
    actionlib_msgs
    geometry_msgs
    message_generation
    move_base_msgs
    rospy
    std_msgs
    std_srvs
)

add_service_files(
  FILES
    SaveNamedMap.srv
    ListMaps.srv
    LoadNamedMap.srv
    SaveRoute.srv
    ListRoutes.srv
    StartMission.srv
    MissionControl.srv
)

generate_messages(
  DEPENDENCIES
    std_msgs
)

catkin_package(
  CATKIN_DEPENDS
    actionlib
    actionlib_msgs
    geometry_msgs
    message_runtime
    move_base_msgs
    rospy
    std_msgs
    std_srvs
)

catkin_install_python(
  PROGRAMS
    scripts/task_manager_node.py
  DESTINATION ${CATKIN_PACKAGE_BIN_DESTINATION}
)

install(
  DIRECTORY launch srv config
  DESTINATION ${CATKIN_PACKAGE_SHARE_DESTINATION}
)
