;; Auto-generated. Do not edit!


(when (boundp 'safepro_task_manager::LoadNamedMap)
  (if (not (find-package "SAFEPRO_TASK_MANAGER"))
    (make-package "SAFEPRO_TASK_MANAGER"))
  (shadow 'LoadNamedMap (find-package "SAFEPRO_TASK_MANAGER")))
(unless (find-package "SAFEPRO_TASK_MANAGER::LOADNAMEDMAP")
  (make-package "SAFEPRO_TASK_MANAGER::LOADNAMEDMAP"))
(unless (find-package "SAFEPRO_TASK_MANAGER::LOADNAMEDMAPREQUEST")
  (make-package "SAFEPRO_TASK_MANAGER::LOADNAMEDMAPREQUEST"))
(unless (find-package "SAFEPRO_TASK_MANAGER::LOADNAMEDMAPRESPONSE")
  (make-package "SAFEPRO_TASK_MANAGER::LOADNAMEDMAPRESPONSE"))

(in-package "ROS")





(defclass safepro_task_manager::LoadNamedMapRequest
  :super ros::object
  :slots (_map_name ))

(defmethod safepro_task_manager::LoadNamedMapRequest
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

(defclass safepro_task_manager::LoadNamedMapResponse
  :super ros::object
  :slots (_success _message ))

(defmethod safepro_task_manager::LoadNamedMapResponse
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

(defclass safepro_task_manager::LoadNamedMap
  :super ros::object
  :slots ())

(setf (get safepro_task_manager::LoadNamedMap :md5sum-) "064aeca76673f2a462ec6871c0fe6870")
(setf (get safepro_task_manager::LoadNamedMap :datatype-) "safepro_task_manager/LoadNamedMap")
(setf (get safepro_task_manager::LoadNamedMap :request) safepro_task_manager::LoadNamedMapRequest)
(setf (get safepro_task_manager::LoadNamedMap :response) safepro_task_manager::LoadNamedMapResponse)

(defmethod safepro_task_manager::LoadNamedMapRequest
  (:response () (instance safepro_task_manager::LoadNamedMapResponse :init)))

(setf (get safepro_task_manager::LoadNamedMapRequest :md5sum-) "064aeca76673f2a462ec6871c0fe6870")
(setf (get safepro_task_manager::LoadNamedMapRequest :datatype-) "safepro_task_manager/LoadNamedMapRequest")
(setf (get safepro_task_manager::LoadNamedMapRequest :definition-)
      "string map_name
---
bool success
string message

")

(setf (get safepro_task_manager::LoadNamedMapResponse :md5sum-) "064aeca76673f2a462ec6871c0fe6870")
(setf (get safepro_task_manager::LoadNamedMapResponse :datatype-) "safepro_task_manager/LoadNamedMapResponse")
(setf (get safepro_task_manager::LoadNamedMapResponse :definition-)
      "string map_name
---
bool success
string message

")



(provide :safepro_task_manager/LoadNamedMap "064aeca76673f2a462ec6871c0fe6870")


