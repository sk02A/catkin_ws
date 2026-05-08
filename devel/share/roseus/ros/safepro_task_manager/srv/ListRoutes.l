;; Auto-generated. Do not edit!


(when (boundp 'safepro_task_manager::ListRoutes)
  (if (not (find-package "SAFEPRO_TASK_MANAGER"))
    (make-package "SAFEPRO_TASK_MANAGER"))
  (shadow 'ListRoutes (find-package "SAFEPRO_TASK_MANAGER")))
(unless (find-package "SAFEPRO_TASK_MANAGER::LISTROUTES")
  (make-package "SAFEPRO_TASK_MANAGER::LISTROUTES"))
(unless (find-package "SAFEPRO_TASK_MANAGER::LISTROUTESREQUEST")
  (make-package "SAFEPRO_TASK_MANAGER::LISTROUTESREQUEST"))
(unless (find-package "SAFEPRO_TASK_MANAGER::LISTROUTESRESPONSE")
  (make-package "SAFEPRO_TASK_MANAGER::LISTROUTESRESPONSE"))

(in-package "ROS")





(defclass safepro_task_manager::ListRoutesRequest
  :super ros::object
  :slots (_map_name ))

(defmethod safepro_task_manager::ListRoutesRequest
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

(defclass safepro_task_manager::ListRoutesResponse
  :super ros::object
  :slots (_success _route_names _route_jsons ))

(defmethod safepro_task_manager::ListRoutesResponse
  (:init
   (&key
    ((:success __success) nil)
    ((:route_names __route_names) (let (r) (dotimes (i 0) (push "" r)) r))
    ((:route_jsons __route_jsons) (let (r) (dotimes (i 0) (push "" r)) r))
    )
   (send-super :init)
   (setq _success __success)
   (setq _route_names __route_names)
   (setq _route_jsons __route_jsons)
   self)
  (:success
   (&optional __success)
   (if __success (setq _success __success)) _success)
  (:route_names
   (&optional __route_names)
   (if __route_names (setq _route_names __route_names)) _route_names)
  (:route_jsons
   (&optional __route_jsons)
   (if __route_jsons (setq _route_jsons __route_jsons)) _route_jsons)
  (:serialization-length
   ()
   (+
    ;; bool _success
    1
    ;; string[] _route_names
    (apply #'+ (mapcar #'(lambda (x) (+ 4 (length x))) _route_names)) 4
    ;; string[] _route_jsons
    (apply #'+ (mapcar #'(lambda (x) (+ 4 (length x))) _route_jsons)) 4
    ))
  (:serialize
   (&optional strm)
   (let ((s (if strm strm
              (make-string-output-stream (send self :serialization-length)))))
     ;; bool _success
       (if _success (write-byte -1 s) (write-byte 0 s))
     ;; string[] _route_names
     (write-long (length _route_names) s)
     (dolist (elem _route_names)
       (write-long (length elem) s) (princ elem s)
       )
     ;; string[] _route_jsons
     (write-long (length _route_jsons) s)
     (dolist (elem _route_jsons)
       (write-long (length elem) s) (princ elem s)
       )
     ;;
     (if (null strm) (get-output-stream-string s))))
  (:deserialize
   (buf &optional (ptr- 0))
   ;; bool _success
     (setq _success (not (= 0 (sys::peek buf ptr- :char)))) (incf ptr- 1)
   ;; string[] _route_names
   (let (n)
     (setq n (sys::peek buf ptr- :integer)) (incf ptr- 4)
     (setq _route_names (make-list n))
     (dotimes (i n)
     (let (n) (setq n (sys::peek buf ptr- :integer)) (incf ptr- 4) (setf (elt _route_names i) (subseq buf ptr- (+ ptr- n))) (incf ptr- n))
     ))
   ;; string[] _route_jsons
   (let (n)
     (setq n (sys::peek buf ptr- :integer)) (incf ptr- 4)
     (setq _route_jsons (make-list n))
     (dotimes (i n)
     (let (n) (setq n (sys::peek buf ptr- :integer)) (incf ptr- 4) (setf (elt _route_jsons i) (subseq buf ptr- (+ ptr- n))) (incf ptr- n))
     ))
   ;;
   self)
  )

(defclass safepro_task_manager::ListRoutes
  :super ros::object
  :slots ())

(setf (get safepro_task_manager::ListRoutes :md5sum-) "769677f2f04741cb4f6091705d0dda6f")
(setf (get safepro_task_manager::ListRoutes :datatype-) "safepro_task_manager/ListRoutes")
(setf (get safepro_task_manager::ListRoutes :request) safepro_task_manager::ListRoutesRequest)
(setf (get safepro_task_manager::ListRoutes :response) safepro_task_manager::ListRoutesResponse)

(defmethod safepro_task_manager::ListRoutesRequest
  (:response () (instance safepro_task_manager::ListRoutesResponse :init)))

(setf (get safepro_task_manager::ListRoutesRequest :md5sum-) "769677f2f04741cb4f6091705d0dda6f")
(setf (get safepro_task_manager::ListRoutesRequest :datatype-) "safepro_task_manager/ListRoutesRequest")
(setf (get safepro_task_manager::ListRoutesRequest :definition-)
      "string map_name
---
bool success
string[] route_names
string[] route_jsons

")

(setf (get safepro_task_manager::ListRoutesResponse :md5sum-) "769677f2f04741cb4f6091705d0dda6f")
(setf (get safepro_task_manager::ListRoutesResponse :datatype-) "safepro_task_manager/ListRoutesResponse")
(setf (get safepro_task_manager::ListRoutesResponse :definition-)
      "string map_name
---
bool success
string[] route_names
string[] route_jsons

")



(provide :safepro_task_manager/ListRoutes "769677f2f04741cb4f6091705d0dda6f")


