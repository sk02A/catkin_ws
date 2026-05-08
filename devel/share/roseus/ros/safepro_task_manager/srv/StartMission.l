;; Auto-generated. Do not edit!


(when (boundp 'safepro_task_manager::StartMission)
  (if (not (find-package "SAFEPRO_TASK_MANAGER"))
    (make-package "SAFEPRO_TASK_MANAGER"))
  (shadow 'StartMission (find-package "SAFEPRO_TASK_MANAGER")))
(unless (find-package "SAFEPRO_TASK_MANAGER::STARTMISSION")
  (make-package "SAFEPRO_TASK_MANAGER::STARTMISSION"))
(unless (find-package "SAFEPRO_TASK_MANAGER::STARTMISSIONREQUEST")
  (make-package "SAFEPRO_TASK_MANAGER::STARTMISSIONREQUEST"))
(unless (find-package "SAFEPRO_TASK_MANAGER::STARTMISSIONRESPONSE")
  (make-package "SAFEPRO_TASK_MANAGER::STARTMISSIONRESPONSE"))

(in-package "ROS")





(defclass safepro_task_manager::StartMissionRequest
  :super ros::object
  :slots (_map_name _route_name ))

(defmethod safepro_task_manager::StartMissionRequest
  (:init
   (&key
    ((:map_name __map_name) "")
    ((:route_name __route_name) "")
    )
   (send-super :init)
   (setq _map_name (string __map_name))
   (setq _route_name (string __route_name))
   self)
  (:map_name
   (&optional __map_name)
   (if __map_name (setq _map_name __map_name)) _map_name)
  (:route_name
   (&optional __route_name)
   (if __route_name (setq _route_name __route_name)) _route_name)
  (:serialization-length
   ()
   (+
    ;; string _map_name
    4 (length _map_name)
    ;; string _route_name
    4 (length _route_name)
    ))
  (:serialize
   (&optional strm)
   (let ((s (if strm strm
              (make-string-output-stream (send self :serialization-length)))))
     ;; string _map_name
       (write-long (length _map_name) s) (princ _map_name s)
     ;; string _route_name
       (write-long (length _route_name) s) (princ _route_name s)
     ;;
     (if (null strm) (get-output-stream-string s))))
  (:deserialize
   (buf &optional (ptr- 0))
   ;; string _map_name
     (let (n) (setq n (sys::peek buf ptr- :integer)) (incf ptr- 4) (setq _map_name (subseq buf ptr- (+ ptr- n))) (incf ptr- n))
   ;; string _route_name
     (let (n) (setq n (sys::peek buf ptr- :integer)) (incf ptr- 4) (setq _route_name (subseq buf ptr- (+ ptr- n))) (incf ptr- n))
   ;;
   self)
  )

(defclass safepro_task_manager::StartMissionResponse
  :super ros::object
  :slots (_success _message _run_id ))

(defmethod safepro_task_manager::StartMissionResponse
  (:init
   (&key
    ((:success __success) nil)
    ((:message __message) "")
    ((:run_id __run_id) "")
    )
   (send-super :init)
   (setq _success __success)
   (setq _message (string __message))
   (setq _run_id (string __run_id))
   self)
  (:success
   (&optional __success)
   (if __success (setq _success __success)) _success)
  (:message
   (&optional __message)
   (if __message (setq _message __message)) _message)
  (:run_id
   (&optional __run_id)
   (if __run_id (setq _run_id __run_id)) _run_id)
  (:serialization-length
   ()
   (+
    ;; bool _success
    1
    ;; string _message
    4 (length _message)
    ;; string _run_id
    4 (length _run_id)
    ))
  (:serialize
   (&optional strm)
   (let ((s (if strm strm
              (make-string-output-stream (send self :serialization-length)))))
     ;; bool _success
       (if _success (write-byte -1 s) (write-byte 0 s))
     ;; string _message
       (write-long (length _message) s) (princ _message s)
     ;; string _run_id
       (write-long (length _run_id) s) (princ _run_id s)
     ;;
     (if (null strm) (get-output-stream-string s))))
  (:deserialize
   (buf &optional (ptr- 0))
   ;; bool _success
     (setq _success (not (= 0 (sys::peek buf ptr- :char)))) (incf ptr- 1)
   ;; string _message
     (let (n) (setq n (sys::peek buf ptr- :integer)) (incf ptr- 4) (setq _message (subseq buf ptr- (+ ptr- n))) (incf ptr- n))
   ;; string _run_id
     (let (n) (setq n (sys::peek buf ptr- :integer)) (incf ptr- 4) (setq _run_id (subseq buf ptr- (+ ptr- n))) (incf ptr- n))
   ;;
   self)
  )

(defclass safepro_task_manager::StartMission
  :super ros::object
  :slots ())

(setf (get safepro_task_manager::StartMission :md5sum-) "b924274e3c9c59c5fe93869e746bb644")
(setf (get safepro_task_manager::StartMission :datatype-) "safepro_task_manager/StartMission")
(setf (get safepro_task_manager::StartMission :request) safepro_task_manager::StartMissionRequest)
(setf (get safepro_task_manager::StartMission :response) safepro_task_manager::StartMissionResponse)

(defmethod safepro_task_manager::StartMissionRequest
  (:response () (instance safepro_task_manager::StartMissionResponse :init)))

(setf (get safepro_task_manager::StartMissionRequest :md5sum-) "b924274e3c9c59c5fe93869e746bb644")
(setf (get safepro_task_manager::StartMissionRequest :datatype-) "safepro_task_manager/StartMissionRequest")
(setf (get safepro_task_manager::StartMissionRequest :definition-)
      "string map_name
string route_name
---
bool success
string message
string run_id

")

(setf (get safepro_task_manager::StartMissionResponse :md5sum-) "b924274e3c9c59c5fe93869e746bb644")
(setf (get safepro_task_manager::StartMissionResponse :datatype-) "safepro_task_manager/StartMissionResponse")
(setf (get safepro_task_manager::StartMissionResponse :definition-)
      "string map_name
string route_name
---
bool success
string message
string run_id

")



(provide :safepro_task_manager/StartMission "b924274e3c9c59c5fe93869e746bb644")


