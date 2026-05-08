;; Auto-generated. Do not edit!


(when (boundp 'safepro_task_manager::MissionControl)
  (if (not (find-package "SAFEPRO_TASK_MANAGER"))
    (make-package "SAFEPRO_TASK_MANAGER"))
  (shadow 'MissionControl (find-package "SAFEPRO_TASK_MANAGER")))
(unless (find-package "SAFEPRO_TASK_MANAGER::MISSIONCONTROL")
  (make-package "SAFEPRO_TASK_MANAGER::MISSIONCONTROL"))
(unless (find-package "SAFEPRO_TASK_MANAGER::MISSIONCONTROLREQUEST")
  (make-package "SAFEPRO_TASK_MANAGER::MISSIONCONTROLREQUEST"))
(unless (find-package "SAFEPRO_TASK_MANAGER::MISSIONCONTROLRESPONSE")
  (make-package "SAFEPRO_TASK_MANAGER::MISSIONCONTROLRESPONSE"))

(in-package "ROS")





(defclass safepro_task_manager::MissionControlRequest
  :super ros::object
  :slots (_run_id _command _waypoint_id ))

(defmethod safepro_task_manager::MissionControlRequest
  (:init
   (&key
    ((:run_id __run_id) "")
    ((:command __command) "")
    ((:waypoint_id __waypoint_id) "")
    )
   (send-super :init)
   (setq _run_id (string __run_id))
   (setq _command (string __command))
   (setq _waypoint_id (string __waypoint_id))
   self)
  (:run_id
   (&optional __run_id)
   (if __run_id (setq _run_id __run_id)) _run_id)
  (:command
   (&optional __command)
   (if __command (setq _command __command)) _command)
  (:waypoint_id
   (&optional __waypoint_id)
   (if __waypoint_id (setq _waypoint_id __waypoint_id)) _waypoint_id)
  (:serialization-length
   ()
   (+
    ;; string _run_id
    4 (length _run_id)
    ;; string _command
    4 (length _command)
    ;; string _waypoint_id
    4 (length _waypoint_id)
    ))
  (:serialize
   (&optional strm)
   (let ((s (if strm strm
              (make-string-output-stream (send self :serialization-length)))))
     ;; string _run_id
       (write-long (length _run_id) s) (princ _run_id s)
     ;; string _command
       (write-long (length _command) s) (princ _command s)
     ;; string _waypoint_id
       (write-long (length _waypoint_id) s) (princ _waypoint_id s)
     ;;
     (if (null strm) (get-output-stream-string s))))
  (:deserialize
   (buf &optional (ptr- 0))
   ;; string _run_id
     (let (n) (setq n (sys::peek buf ptr- :integer)) (incf ptr- 4) (setq _run_id (subseq buf ptr- (+ ptr- n))) (incf ptr- n))
   ;; string _command
     (let (n) (setq n (sys::peek buf ptr- :integer)) (incf ptr- 4) (setq _command (subseq buf ptr- (+ ptr- n))) (incf ptr- n))
   ;; string _waypoint_id
     (let (n) (setq n (sys::peek buf ptr- :integer)) (incf ptr- 4) (setq _waypoint_id (subseq buf ptr- (+ ptr- n))) (incf ptr- n))
   ;;
   self)
  )

(defclass safepro_task_manager::MissionControlResponse
  :super ros::object
  :slots (_success _message ))

(defmethod safepro_task_manager::MissionControlResponse
  (:init
   (&key
    ((:success __success) nil)
    ((:message __message) "")
    )
   (send-super :init)
   (setq _success __success)
   (setq _message (string __message))
   self)
  (:success
   (&optional __success)
   (if __success (setq _success __success)) _success)
  (:message
   (&optional __message)
   (if __message (setq _message __message)) _message)
  (:serialization-length
   ()
   (+
    ;; bool _success
    1
    ;; string _message
    4 (length _message)
    ))
  (:serialize
   (&optional strm)
   (let ((s (if strm strm
              (make-string-output-stream (send self :serialization-length)))))
     ;; bool _success
       (if _success (write-byte -1 s) (write-byte 0 s))
     ;; string _message
       (write-long (length _message) s) (princ _message s)
     ;;
     (if (null strm) (get-output-stream-string s))))
  (:deserialize
   (buf &optional (ptr- 0))
   ;; bool _success
     (setq _success (not (= 0 (sys::peek buf ptr- :char)))) (incf ptr- 1)
   ;; string _message
     (let (n) (setq n (sys::peek buf ptr- :integer)) (incf ptr- 4) (setq _message (subseq buf ptr- (+ ptr- n))) (incf ptr- n))
   ;;
   self)
  )

(defclass safepro_task_manager::MissionControl
  :super ros::object
  :slots ())

(setf (get safepro_task_manager::MissionControl :md5sum-) "61fd75cbcfed0c4f1294ccf252549be1")
(setf (get safepro_task_manager::MissionControl :datatype-) "safepro_task_manager/MissionControl")
(setf (get safepro_task_manager::MissionControl :request) safepro_task_manager::MissionControlRequest)
(setf (get safepro_task_manager::MissionControl :response) safepro_task_manager::MissionControlResponse)

(defmethod safepro_task_manager::MissionControlRequest
  (:response () (instance safepro_task_manager::MissionControlResponse :init)))

(setf (get safepro_task_manager::MissionControlRequest :md5sum-) "61fd75cbcfed0c4f1294ccf252549be1")
(setf (get safepro_task_manager::MissionControlRequest :datatype-) "safepro_task_manager/MissionControlRequest")
(setf (get safepro_task_manager::MissionControlRequest :definition-)
      "string run_id
string command
string waypoint_id
---
bool success
string message

")

(setf (get safepro_task_manager::MissionControlResponse :md5sum-) "61fd75cbcfed0c4f1294ccf252549be1")
(setf (get safepro_task_manager::MissionControlResponse :datatype-) "safepro_task_manager/MissionControlResponse")
(setf (get safepro_task_manager::MissionControlResponse :definition-)
      "string run_id
string command
string waypoint_id
---
bool success
string message

")



(provide :safepro_task_manager/MissionControl "61fd75cbcfed0c4f1294ccf252549be1")


