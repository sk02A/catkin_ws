#!/usr/bin/env python2
# -*- coding: utf-8 -*
from time import time
import rospy
from geometry_msgs.msg import  Twist , Pose, PoseWithCovarianceStamped, Point, Quaternion,PoseStamped
from nav_msgs.msg   import Odometry
import math
import numpy as np
import matplotlib.pyplot as plt
from nav_msgs.msg import OccupancyGrid


tar_x=0
tar_y=0
vel_x = 0
vel_z = 0
i=0
#获取目标坐标点 x,y
def getTarPose(self):
        global tar_x,tar_y
        tar_x =self.pose.position.x
        tar_y =self.pose.position.y
 
#获取实施速度
def callback1(da):  
    global vel_x,vel_z
    vel_x = da.linear.x
    vel_z = da.angular.z
    #print("vel",vel_x)

def callback(data):
    rospy.loginfo(data.pose.pose.orientation.w)
    car_pub = rospy.Publisher("/cmd_vel",Twist, queue_size=10)
    car_cmd = Twist()
    #theta = math.acos(data.pose.pose.orientation.w)
    in_x = data.pose.pose.position.x
    in_y = data.pose.pose.position.y
    v_x  =vel_x
    v_z = vel_z
    #发布速度指令
    if v_z >0 
         car_cmd.angular.z=3.0
         car_cmd.linear.x = v_x * 0.2
         car_pub.publish(car_cmd)    
    else
          car_cmd.angular.z=-3.0
          car_cmd.linear.x = v_x * 0.5
          car_pub.publish(car_cmd)    
    car_cmd.linear.x = v_x  * 0.5
    car_pub.publish(car_cmd)    

def listener():
    rospy.init_node("listener",anonymous=True)
    rospy.Subscriber("/odom",Odometry,callback)
    rospy.Subscriber("/cmd_vel",Twist,callback1)
    rospy.Subscriber("/move_base_simple/goal",PoseStamped,getTarPose)

    rospy.spin()


if __name__ == '__main__': 
  
  listener()
  