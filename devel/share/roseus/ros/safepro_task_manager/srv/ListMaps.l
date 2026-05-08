;; Auto-generated. Do not edit!


(when (boundp 'safepro_task_manager::ListMaps)
  (if (not (find-package "SAFEPRO_TASK_MANAGER"))
    (make-package "SAFEPRO_TASK_MANAGER"))
  (shadow 'ListMaps (find-package "SAFEPRO_TASK_MANAGER")))
(unless (find-package "SAFEPRO_TASK_MANAGER::LISTMAPS")
  (make-package "SAFEPRO_TASK_MANAGER::LISTMAPS"))
(unless (find-package "SAFEPRO_TASK_MANAGER::LISTMAPSREQUEST")
  (make-package "SAFEPRO_TASK_MANAGER::LISTMAPSREQUEST"))
(unless (find-package "SAFEPRO_TASK_MANAGER::LISTMAPSRESPONSE")
  (make-package "SAFEPRO_TASK_MANAGER::LISTMAPSRESPONSE"))

(in-package "ROS")





(defclass safepro_task_manager::ListMapsRequest
  :super ros::object
  :slots ())

(defmethod safepro_task_manager::ListMapsRequest
  (:init
   (&key
    )
   (send-super :init)
   self)
  (:serialization-length
   ()
   (+
    0
    ))
  (:serialize
   (&optional strm)
   (let ((s (if strm strm
              (make-string-output-stream (send self :serialization-length)))))
     ;;
     (if (null strm) (get-output-stream-string s))))
  (:deserialize
   (buf &optional (ptr- 0))
   ;;
   self)
  )

(defclass safepro_task_manager::ListMapsResponse
  :super ros::object
  :slots (_success _map_names ))

(defmethod safepro_task_manager::ListMapsResponse
  (:init
   (&key
    ((:success __success) nil)
    ((:map_names __map_names) (let (r) (dotimes (i 0) (push "" r)) r))
    )
   (send-super :init)
   (setq _success __success)
   (setq _map_names __map_names)
   self)
  (:success
   (&optional __success)
   (if __success (setq _success __success)) _success)
  (:map_names
   (&optional __map_names)
   (if __map_names (setq _map_names __map_names)) _map_names)
  (:serialization-length
   ()
   (+
    ;; bool _success
    1
    ;; string[] _map_names
    (apply #'+ (mapcar #'(lambda (x) (+ 4 (length x))) _map_names)) 4
    ))
  (:serialize
   (&optional strm)
   (let ((s (if strm strm
              (make-string-output-stream (send self :serialization-length)))))
     ;; bool _success
       (if _success (write-byte -1 s) (write-byte 0 s))
     ;; string[] _map_names
     (write-long (length _map_names) s)
     (dolist (elem _map_names)
       (write-long (length elem) s) (princ elem s)
       )
     ;;
     (if (null strm) (get-output-stream-string s))))
  (:deserialize
   (buf &optional (ptr- 0))
   ;; bool _success
     (setq _success (not (= 0 (sys::peek buf ptr- :char)))) (incf ptr- 1)
   ;; string[] _map_names
   (let (n)
     (setq n (sys::peek buf ptr- :integer)) (incf ptr- 4)
     (setq _map_names (make-list n))
     (dotimes (i n)
     (let (n) (setq n (sys::peek buf ptr- :integer)) (incf ptr- 4) (setf (elt _map_names i) (subseq buf ptr- (+ ptr- n))) (incf ptr- n))
     ))
   ;;
   self)
  )

(defclass safepro_task_manager::ListMaps
  :super ros::object
  :slots ())

(setf (get safepro_task_manager::ListMaps :md5sum-) "f945263fa19f03f00de7bb4b783c85a0")
(setf (get safepro_task_manager::ListMaps :datatype-) "safepro_task_manager/ListMaps")
(setf (get safepro_task_manager::ListMaps :request) safepro_task_manager::ListMapsRequest)
(setf (get safepro_task_manager::ListMaps :response) safepro_task_manager::ListMapsResponse)

(defmethod safepro_task_manager::ListMapsRequest
  (:response () (instance safepro_task_manager::ListMapsResponse :init)))

(setf (get safepro_task_manager::ListMapsRequest :md5sum-) "f945263fa19f03f00de7bb4b783c85a0")
(setf (get safepro_task_manager::ListMapsRequest :datatype-) "safepro_task_manager/ListMapsRequest")
(setf (get safepro_task_manager::ListMapsRequest :definition-)
      "---
bool success
string[] map_names

")

(setf (get safepro_task_manager::ListMapsResponse :md5sum-) "f945263fa19f03f00de7bb4b783c85a0")
(setf (get safepro_task_manager::ListMapsResponse :datatype-) "safepro_task_manager/ListMapsResponse")
(setf (get safepro_task_manager::ListMapsResponse :definition-)
      "---
bool success
string[] map_names

")



(provide :safepro_task_manager/ListMaps "f945263fa19f03f00de7bb4b783c85a0")


