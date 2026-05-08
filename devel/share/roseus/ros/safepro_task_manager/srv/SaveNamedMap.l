;; Auto-generated. Do not edit!


(when (boundp 'safepro_task_manager::SaveNamedMap)
  (if (not (find-package "SAFEPRO_TASK_MANAGER"))
    (make-package "SAFEPRO_TASK_MANAGER"))
  (shadow 'SaveNamedMap (find-package "SAFEPRO_TASK_MANAGER")))
(unless (find-package "SAFEPRO_TASK_MANAGER::SAVENAMEDMAP")
  (make-package "SAFEPRO_TASK_MANAGER::SAVENAMEDMAP"))
(unless (find-package "SAFEPRO_TASK_MANAGER::SAVENAMEDMAPREQUEST")
  (make-package "SAFEPRO_TASK_MANAGER::SAVENAMEDMAPREQUEST"))
(unless (find-package "SAFEPRO_TASK_MANAGER::SAVENAMEDMAPRESPONSE")
  (make-package "SAFEPRO_TASK_MANAGER::SAVENAMEDMAPRESPONSE"))

(in-package "ROS")





(defclass safepro_task_manager::SaveNamedMapRequest
  :super ros::object
  :slots (_map_name ))

(defmethod safepro_task_manager::SaveNamedMapRequest
  (:init
   (&key
    ((:map_name __map_name) "")
    )
   (send-super :init)
   (setq _map_name (string __map_name))
   self)
  (:map_name
   (&optional __map_name)
   (if __map_name (setq _map_name __map_name)) _map_name)
  (:serialization-length
   ()
   (+
    ;; string _map_name
    4 (length _map_name)
    ))
  (:serialize
   (&optional strm)
   (let ((s (if strm strm
              (make-string-output-stream (send self :serialization-length)))))
     ;; string _map_name
       (write-long (length _map_name) s) (princ _map_name s)
     ;;
     (if (null strm) (get-output-stream-string s))))
  (:deserialize
   (buf &optional (ptr- 0))
   ;; string _map_name
     (let (n) (setq n (sys::peek buf ptr- :integer)) (incf ptr- 4) (setq _map_name (subseq buf ptr- (+ ptr- n))) (incf ptr- n))
   ;;
   self)
  )

(defclass safepro_task_manager::SaveNamedMapResponse
  :super ros::object
  :slots (_success _message _yaml_path ))

(defmethod safepro_task_manager::SaveNamedMapResponse
  (:init
   (&key
    ((:success __success) nil)
    ((:message __message) "")
    ((:yaml_path __yaml_path) "")
    )
   (send-super :init)
   (setq _success __success)
   (setq _message (string __message))
   (setq _yaml_path (string __yaml_path))
   self)
  (:success
   (&optional __success)
   (if __success (setq _success __success)) _success)
  (:message
   (&optional __message)
   (if __message (setq _message __message)) _message)
  (:yaml_path
   (&optional __yaml_path)
   (if __yaml_path (setq _yaml_path __yaml_path)) _yaml_path)
  (:serialization-length
   ()
   (+
    ;; bool _success
    1
    ;; string _message
    4 (length _message)
    ;; string _yaml_path
    4 (length _yaml_path)
    ))
  (:serialize
   (&optional strm)
   (let ((s (if strm strm
              (make-string-output-stream (send self :serialization-length)))))
     ;; bool _success
       (if _success (write-byte -1 s) (write-byte 0 s))
     ;; string _message
       (write-long (length _message) s) (princ _message s)
     ;; string _yaml_path
       (write-long (length _yaml_path) s) (princ _yaml_path s)
     ;;
     (if (null strm) (get-output-stream-string s))))
  (:deserialize
   (buf &optional (ptr- 0))
   ;; bool _success
     (setq _success (not (= 0 (sys::peek buf ptr- :char)))) (incf ptr- 1)
   ;; string _message
     (let (n) (setq n (sys::peek buf ptr- :integer)) (incf ptr- 4) (setq _message (subseq buf ptr- (+ ptr- n))) (incf ptr- n))
   ;; string _yaml_path
     (let (n) (setq n (sys::peek buf ptr- :integer)) (incf ptr- 4) (setq _yaml_path (subseq buf ptr- (+ ptr- n))) (incf ptr- n))
   ;;
   self)
  )

(defclass safepro_task_manager::SaveNamedMap
  :super ros::object
  :slots ())

(setf (get safepro_task_manager::SaveNamedMap :md5sum-) "20efe081925b727d471440062c8685b3")
(setf (get safepro_task_manager::SaveNamedMap :datatype-) "safepro_task_manager/SaveNamedMap")
(setf (get safepro_task_manager::SaveNamedMap :request) safepro_task_manager::SaveNamedMapRequest)
(setf (get safepro_task_manager::SaveNamedMap :response) safepro_task_manager::SaveNamedMapResponse)

(defmethod safepro_task_manager::SaveNamedMapRequest
  (:response () (instance safepro_task_manager::SaveNamedMapResponse :init)))

(setf (get safepro_task_manager::SaveNamedMapRequest :md5sum-) "20efe081925b727d471440062c8685b3")
(setf (get safepro_task_manager::SaveNamedMapRequest :datatype-) "safepro_task_manager/SaveNamedMapRequest")
(setf (get safepro_task_manager::SaveNamedMapRequest :definition-)
      "string map_name
---
bool success
string message
string yaml_path

")

(setf (get safepro_task_manager::SaveNamedMapResponse :md5sum-) "20efe081925b727d471440062c8685b3")
(setf (get safepro_task_manager::SaveNamedMapResponse :datatype-) "safepro_task_manager/SaveNamedMapResponse")
(setf (get safepro_task_manager::SaveNamedMapResponse :definition-)
      "string map_name
---
bool success
string message
string yaml_path

")



(provide :safepro_task_manager/SaveNamedMap "20efe081925b727d471440062c8685b3")


