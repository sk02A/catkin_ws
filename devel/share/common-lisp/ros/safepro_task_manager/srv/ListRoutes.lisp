; Auto-generated. Do not edit!


(cl:in-package safepro_task_manager-srv)


;//! \htmlinclude ListRoutes-request.msg.html

(cl:defclass <ListRoutes-request> (roslisp-msg-protocol:ros-message)
  ((map_name
    :reader map_name
    :initarg :map_name
    :type cl:string
    :initform ""))
)

(cl:defclass ListRoutes-request (<ListRoutes-request>)
  ())

(cl:defmethod cl:initialize-instance :after ((m <ListRoutes-request>) cl:&rest args)
  (cl:declare (cl:ignorable args))
  (cl:unless (cl:typep m 'ListRoutes-request)
    (roslisp-msg-protocol:msg-deprecation-warning "using old message class name safepro_task_manager-srv:<ListRoutes-request> is deprecated: use safepro_task_manager-srv:ListRoutes-request instead.")))

(cl:ensure-generic-function 'map_name-val :lambda-list '(m))
(cl:defmethod map_name-val ((m <ListRoutes-request>))
  (roslisp-msg-protocol:msg-deprecation-warning "Using old-style slot reader safepro_task_manager-srv:map_name-val is deprecated.  Use safepro_task_manager-srv:map_name instead.")
  (map_name m))
(cl:defmethod roslisp-msg-protocol:serialize ((msg <ListRoutes-request>) ostream)
  "Serializes a message object of type '<ListRoutes-request>"
  (cl:let ((__ros_str_len (cl:length (cl:slot-value msg 'map_name))))
    (cl:write-byte (cl:ldb (cl:byte 8 0) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 8) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 16) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 24) __ros_str_len) ostream))
  (cl:map cl:nil #'(cl:lambda (c) (cl:write-byte (cl:char-code c) ostream)) (cl:slot-value msg 'map_name))
)
(cl:defmethod roslisp-msg-protocol:deserialize ((msg <ListRoutes-request>) istream)
  "Deserializes a message object of type '<ListRoutes-request>"
    (cl:let ((__ros_str_len 0))
      (cl:setf (cl:ldb (cl:byte 8 0) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:ldb (cl:byte 8 8) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:ldb (cl:byte 8 16) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:ldb (cl:byte 8 24) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:slot-value msg 'map_name) (cl:make-string __ros_str_len))
      (cl:dotimes (__ros_str_idx __ros_str_len msg)
        (cl:setf (cl:char (cl:slot-value msg 'map_name) __ros_str_idx) (cl:code-char (cl:read-byte istream)))))
  msg
)
(cl:defmethod roslisp-msg-protocol:ros-datatype ((msg (cl:eql '<ListRoutes-request>)))
  "Returns string type for a service object of type '<ListRoutes-request>"
  "safepro_task_manager/ListRoutesRequest")
(cl:defmethod roslisp-msg-protocol:ros-datatype ((msg (cl:eql 'ListRoutes-request)))
  "Returns string type for a service object of type 'ListRoutes-request"
  "safepro_task_manager/ListRoutesRequest")
(cl:defmethod roslisp-msg-protocol:md5sum ((type (cl:eql '<ListRoutes-request>)))
  "Returns md5sum for a message object of type '<ListRoutes-request>"
  "769677f2f04741cb4f6091705d0dda6f")
(cl:defmethod roslisp-msg-protocol:md5sum ((type (cl:eql 'ListRoutes-request)))
  "Returns md5sum for a message object of type 'ListRoutes-request"
  "769677f2f04741cb4f6091705d0dda6f")
(cl:defmethod roslisp-msg-protocol:message-definition ((type (cl:eql '<ListRoutes-request>)))
  "Returns full string definition for message of type '<ListRoutes-request>"
  (cl:format cl:nil "string map_name~%~%~%"))
(cl:defmethod roslisp-msg-protocol:message-definition ((type (cl:eql 'ListRoutes-request)))
  "Returns full string definition for message of type 'ListRoutes-request"
  (cl:format cl:nil "string map_name~%~%~%"))
(cl:defmethod roslisp-msg-protocol:serialization-length ((msg <ListRoutes-request>))
  (cl:+ 0
     4 (cl:length (cl:slot-value msg 'map_name))
))
(cl:defmethod roslisp-msg-protocol:ros-message-to-list ((msg <ListRoutes-request>))
  "Converts a ROS message object to a list"
  (cl:list 'ListRoutes-request
    (cl:cons ':map_name (map_name msg))
))
;//! \htmlinclude ListRoutes-response.msg.html

(cl:defclass <ListRoutes-response> (roslisp-msg-protocol:ros-message)
  ((success
    :reader success
    :initarg :success
    :type cl:boolean
    :initform cl:nil)
   (route_names
    :reader route_names
    :initarg :route_names
    :type (cl:vector cl:string)
   :initform (cl:make-array 0 :element-type 'cl:string :initial-element ""))
   (route_jsons
    :reader route_jsons
    :initarg :route_jsons
    :type (cl:vector cl:string)
   :initform (cl:make-array 0 :element-type 'cl:string :initial-element "")))
)

(cl:defclass ListRoutes-response (<ListRoutes-response>)
  ())

(cl:defmethod cl:initialize-instance :after ((m <ListRoutes-response>) cl:&rest args)
  (cl:declare (cl:ignorable args))
  (cl:unless (cl:typep m 'ListRoutes-response)
    (roslisp-msg-protocol:msg-deprecation-warning "using old message class name safepro_task_manager-srv:<ListRoutes-response> is deprecated: use safepro_task_manager-srv:ListRoutes-response instead.")))

(cl:ensure-generic-function 'success-val :lambda-list '(m))
(cl:defmethod success-val ((m <ListRoutes-response>))
  (roslisp-msg-protocol:msg-deprecation-warning "Using old-style slot reader safepro_task_manager-srv:success-val is deprecated.  Use safepro_task_manager-srv:success instead.")
  (success m))

(cl:ensure-generic-function 'route_names-val :lambda-list '(m))
(cl:defmethod route_names-val ((m <ListRoutes-response>))
  (roslisp-msg-protocol:msg-deprecation-warning "Using old-style slot reader safepro_task_manager-srv:route_names-val is deprecated.  Use safepro_task_manager-srv:route_names instead.")
  (route_names m))

(cl:ensure-generic-function 'route_jsons-val :lambda-list '(m))
(cl:defmethod route_jsons-val ((m <ListRoutes-response>))
  (roslisp-msg-protocol:msg-deprecation-warning "Using old-style slot reader safepro_task_manager-srv:route_jsons-val is deprecated.  Use safepro_task_manager-srv:route_jsons instead.")
  (route_jsons m))
(cl:defmethod roslisp-msg-protocol:serialize ((msg <ListRoutes-response>) ostream)
  "Serializes a message object of type '<ListRoutes-response>"
  (cl:write-byte (cl:ldb (cl:byte 8 0) (cl:if (cl:slot-value msg 'success) 1 0)) ostream)
  (cl:let ((__ros_arr_len (cl:length (cl:slot-value msg 'route_names))))
    (cl:write-byte (cl:ldb (cl:byte 8 0) __ros_arr_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 8) __ros_arr_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 16) __ros_arr_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 24) __ros_arr_len) ostream))
  (cl:map cl:nil #'(cl:lambda (ele) (cl:let ((__ros_str_len (cl:length ele)))
    (cl:write-byte (cl:ldb (cl:byte 8 0) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 8) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 16) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 24) __ros_str_len) ostream))
  (cl:map cl:nil #'(cl:lambda (c) (cl:write-byte (cl:char-code c) ostream)) ele))
   (cl:slot-value msg 'route_names))
  (cl:let ((__ros_arr_len (cl:length (cl:slot-value msg 'route_jsons))))
    (cl:write-byte (cl:ldb (cl:byte 8 0) __ros_arr_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 8) __ros_arr_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 16) __ros_arr_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 24) __ros_arr_len) ostream))
  (cl:map cl:nil #'(cl:lambda (ele) (cl:let ((__ros_str_len (cl:length ele)))
    (cl:write-byte (cl:ldb (cl:byte 8 0) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 8) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 16) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 24) __ros_str_len) ostream))
  (cl:map cl:nil #'(cl:lambda (c) (cl:write-byte (cl:char-code c) ostream)) ele))
   (cl:slot-value msg 'route_jsons))
)
(cl:defmethod roslisp-msg-protocol:deserialize ((msg <ListRoutes-response>) istream)
  "Deserializes a message object of type '<ListRoutes-response>"
    (cl:setf (cl:slot-value msg 'success) (cl:not (cl:zerop (cl:read-byte istream))))
  (cl:let ((__ros_arr_len 0))
    (cl:setf (cl:ldb (cl:byte 8 0) __ros_arr_len) (cl:read-byte istream))
    (cl:setf (cl:ldb (cl:byte 8 8) __ros_arr_len) (cl:read-byte istream))
    (cl:setf (cl:ldb (cl:byte 8 16) __ros_arr_len) (cl:read-byte istream))
    (cl:setf (cl:ldb (cl:byte 8 24) __ros_arr_len) (cl:read-byte istream))
  (cl:setf (cl:slot-value msg 'route_names) (cl:make-array __ros_arr_len))
  (cl:let ((vals (cl:slot-value msg 'route_names)))
    (cl:dotimes (i __ros_arr_len)
    (cl:let ((__ros_str_len 0))
      (cl:setf (cl:ldb (cl:byte 8 0) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:ldb (cl:byte 8 8) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:ldb (cl:byte 8 16) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:ldb (cl:byte 8 24) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:aref vals i) (cl:make-string __ros_str_len))
      (cl:dotimes (__ros_str_idx __ros_str_len msg)
        (cl:setf (cl:char (cl:aref vals i) __ros_str_idx) (cl:code-char (cl:read-byte istream))))))))
  (cl:let ((__ros_arr_len 0))
    (cl:setf (cl:ldb (cl:byte 8 0) __ros_arr_len) (cl:read-byte istream))
    (cl:setf (cl:ldb (cl:byte 8 8) __ros_arr_len) (cl:read-byte istream))
    (cl:setf (cl:ldb (cl:byte 8 16) __ros_arr_len) (cl:read-byte istream))
    (cl:setf (cl:ldb (cl:byte 8 24) __ros_arr_len) (cl:read-byte istream))
  (cl:setf (cl:slot-value msg 'route_jsons) (cl:make-array __ros_arr_len))
  (cl:let ((vals (cl:slot-value msg 'route_jsons)))
    (cl:dotimes (i __ros_arr_len)
    (cl:let ((__ros_str_len 0))
      (cl:setf (cl:ldb (cl:byte 8 0) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:ldb (cl:byte 8 8) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:ldb (cl:byte 8 16) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:ldb (cl:byte 8 24) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:aref vals i) (cl:make-string __ros_str_len))
      (cl:dotimes (__ros_str_idx __ros_str_len msg)
        (cl:setf (cl:char (cl:aref vals i) __ros_str_idx) (cl:code-char (cl:read-byte istream))))))))
  msg
)
(cl:defmethod roslisp-msg-protocol:ros-datatype ((msg (cl:eql '<ListRoutes-response>)))
  "Returns string type for a service object of type '<ListRoutes-response>"
  "safepro_task_manager/ListRoutesResponse")
(cl:defmethod roslisp-msg-protocol:ros-datatype ((msg (cl:eql 'ListRoutes-response)))
  "Returns string type for a service object of type 'ListRoutes-response"
  "safepro_task_manager/ListRoutesResponse")
(cl:defmethod roslisp-msg-protocol:md5sum ((type (cl:eql '<ListRoutes-response>)))
  "Returns md5sum for a message object of type '<ListRoutes-response>"
  "769677f2f04741cb4f6091705d0dda6f")
(cl:defmethod roslisp-msg-protocol:md5sum ((type (cl:eql 'ListRoutes-response)))
  "Returns md5sum for a message object of type 'ListRoutes-response"
  "769677f2f04741cb4f6091705d0dda6f")
(cl:defmethod roslisp-msg-protocol:message-definition ((type (cl:eql '<ListRoutes-response>)))
  "Returns full string definition for message of type '<ListRoutes-response>"
  (cl:format cl:nil "bool success~%string[] route_names~%string[] route_jsons~%~%~%~%"))
(cl:defmethod roslisp-msg-protocol:message-definition ((type (cl:eql 'ListRoutes-response)))
  "Returns full string definition for message of type 'ListRoutes-response"
  (cl:format cl:nil "bool success~%string[] route_names~%string[] route_jsons~%~%~%~%"))
(cl:defmethod roslisp-msg-protocol:serialization-length ((msg <ListRoutes-response>))
  (cl:+ 0
     1
     4 (cl:reduce #'cl:+ (cl:slot-value msg 'route_names) :key #'(cl:lambda (ele) (cl:declare (cl:ignorable ele)) (cl:+ 4 (cl:length ele))))
     4 (cl:reduce #'cl:+ (cl:slot-value msg 'route_jsons) :key #'(cl:lambda (ele) (cl:declare (cl:ignorable ele)) (cl:+ 4 (cl:length ele))))
))
(cl:defmethod roslisp-msg-protocol:ros-message-to-list ((msg <ListRoutes-response>))
  "Converts a ROS message object to a list"
  (cl:list 'ListRoutes-response
    (cl:cons ':success (success msg))
    (cl:cons ':route_names (route_names msg))
    (cl:cons ':route_jsons (route_jsons msg))
))
(cl:defmethod roslisp-msg-protocol:service-request-type ((msg (cl:eql 'ListRoutes)))
  'ListRoutes-request)
(cl:defmethod roslisp-msg-protocol:service-response-type ((msg (cl:eql 'ListRoutes)))
  'ListRoutes-response)
(cl:defmethod roslisp-msg-protocol:ros-datatype ((msg (cl:eql 'ListRoutes)))
  "Returns string type for a service object of type '<ListRoutes>"
  "safepro_task_manager/ListRoutes")