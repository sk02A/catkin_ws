;; Auto-generated. Do not edit!


(when (boundp 'safepro_task_manager::SaveRoute)
  (if (not (find-package "SAFEPRO_TASK_MANAGER"))
    (make-package "SAFEPRO_TASK_MANAGER"))
  (shadow 'SaveRoute (find-package "SAFEPRO_TASK_MANAGER")))
(unless (find-package "SAFEPRO_TASK_MANAGER::SAVEROUTE")
  (make-package "SAFEPRO_TASK_MANAGER::SAVEROUTE"))
(unless (find-package "SAFEPRO_TASK_MANAGER::SAVEROUTEREQUEST")
  (make-package "SAFEPRO_TASK_MANAGER::SAVEROUTEREQUEST"))
(unless (find-package "SAFEPRO_TASK_MANAGER::SAVEROUTERESPONSE")
  (make-package "SAFEPRO_TASK_MANAGER::SAVEROUTERESPONSE"))

(in-package "ROS")





(defclass safepro_task_manager::SaveRouteRequest
  :super ros::object
  :slots (_map_name _route_name _route_json ))

(defmethod safepro_task_manager::SaveRouteRequest
  (:init
   (&key
    ((:map_name __map_name) "")
    ((:route_name __route_name) "")
    ((:route_json __route_json) "")
    )
   (send-super :init)
   (setq _map_name (string __map_name))
   (setq _route_name (string __route_name))
   (setq _route_json (string __route_json))
   self)
  (:map_name
   (&optional __map_name)
   (if __map_name (setq _map_name __map_name)) _map_name)
  (:route_name
   (&optional __route_name)
   (if __route_name (setq _route_name __route_name)) _route_name)
  (:route_json
   (&optional __route_json)
   (if __route_json (setq _route_json __route_json)) _route_json)
  (:serialization-length
   ()
   (+
    ;; string _map_name
    4 (length _map_name)
    ;; string _route_name
    4 (length _route_name)
    ;; string _route_json
    4 (length _route_json)
    ))
  (:serialize
   (&optional strm)
   (let ((s (if strm strm
              (make-string-output-stream (send self :serialization-length)))))
     ;; string _map_name
       (write-long (length _map_name) s) (princ _map_name s)
     ;; string _route_name
       (write-long (length _route_name) s) (princ _route_name s)
     ;; string _route_json
       (write-long (length _route_json) s) (princ _route_json s)
     ;;
     (if (null strm) (get-output-stream-string s))))
  (:deserialize
   (buf &optional (ptr- 0))
   ;; string _map_name
     (let (n) (setq n (sys::peek buf ptr- :integer)) (incf ptr- 4) (setq _map_name (subseq buf ptr- (+ ptr- n))) (incf ptr- n))
   ;; string _route_name
     (let (n) (setq n (sys::peek buf ptr- :integer)) (incf ptr- 4) (setq _route_name (subseq buf ptr- (+ ptr- n))) (incf ptr- n))
   ;; string _route_json
     (let (n) (setq n (sys::peek buf ptr- :integer)) (incf ptr- 4) (setq _route_json (subseq buf ptr- (+ ptr- n))) (incf ptr- n))
   ;;
   self)
  )

(defclass safepro_task_manager::SaveRouteResponse
  :super ros::object
  :slots (_success _message _file_path ))

(defmethod safepro_task_manager::SaveRouteResponse
  (:init
   (&key
    ((:success __success) nil)
    ((:message __message) "")
    ((:file_path __file_path) "")
    )
   (send-super :init)
   (setq _success __success)
   (setq _message (string __message))
   (setq _file_path (string __file_path))
   self)
  (:success
   (&optional __success)
   (if __success (setq _success __success)) _success)
  (:message
   (&optional __message)
   (if __message (setq _message __message)) _message)
  (:file_path
   (&optional __file_path)
   (if __file_path (setq _file_path __file_path)) _file_path)
  (:serialization-length
   ()
   (+
    ;; bool _success
    1
    ;; string _message
    4 (length _message)
    ;; string _file_path
    4 (length _file_path)
    ))
  (:serialize
   (&optional strm)
   (let ((s (if strm strm
              (make-string-output-stream (send self :serialization-length)))))
     ;; bool _success
       (if _success (write-byte -1 s) (write-byte 0 s))
     ;; string _message
       (write-long (length _message) s) (princ _message s)
     ;; string _file_path
       (write-long (length _file_path) s) (princ _file_path s)
     ;;
     (if (null strm) (get-output-stream-string s))))
  (:deserialize
   (buf &optional (ptr- 0))
   ;; bool _success
     (setq _success (not (= 0 (sys::peek buf ptr- :char)))) (incf ptr- 1)
   ;; string _message
     (let (n) (setq n (sys::peek buf ptr- :integer)) (incf ptr- 4) (setq _message (subseq buf ptr- (+ ptr- n))) (incf ptr- n))
   ;; string _file_path
     (let (n) (setq n (sys::peek buf ptr- :integer)) (incf ptr- 4) (setq _file_path (subseq buf ptr- (+ ptr- n))) (incf ptr- n))
   ;;
   self)
  )

(defclass safepro_task_manager::SaveRoute
  :super ros::object
  :slots ())

(setf (get safepro_task_manager::SaveRoute :md5sum-) "cac991233b74f204d5c595842d6ee01e")
(setf (get safepro_task_manager::SaveRoute :datatype-) "safepro_task_manager/SaveRoute")
(setf (get safepro_task_manager::SaveRoute :request) safepro_task_manager::SaveRouteRequest)
(setf (get safepro_task_manager::SaveRoute :response) safepro_task_manager::SaveRouteResponse)

(defmethod safepro_task_manager::SaveRouteRequest
  (:response () (instance safepro_task_manager::SaveRouteResponse :init)))

(setf (get safepro_task_manager::SaveRouteRequest :md5sum-) "cac991233b74f204d5c595842d6ee01e")
(setf (get safepro_task_manager::SaveRouteRequest :datatype-) "safepro_task_manager/SaveRouteRequest")
(setf (get safepro_task_manager::SaveRouteRequest :definition-)
      "string map_name
string route_name
string route_json
---
bool success
string message
string file_path

")

(setf (get safepro_task_manager::SaveRouteResponse :md5sum-) "cac991233b74f204d5c595842d6ee01e")
(setf (get safepro_task_manager::SaveRouteResponse :datatype-) "safepro_task_manager/SaveRouteResponse")
(setf (get safepro_task_manager::SaveRouteResponse :definition-)
      "string map_name
string route_name
string route_json
---
bool success
string message
string file_path

")



(provide :safepro_task_manager/SaveRoute "cac991233b74f204d5c595842d6ee01e")


