; Auto-generated. Do not edit!


(cl:in-package safepro_task_manager-srv)


;//! \htmlinclude SaveNamedMap-request.msg.html

(cl:defclass <SaveNamedMap-request> (roslisp-msg-protocol:ros-message)
  ((map_name
    :reader map_name
    :initarg :map_name
    :type cl:string
    :initform ""))
)

(cl:defclass SaveNamedMap-request (<SaveNamedMap-request>)
  ())

(cl:defmethod cl:initialize-instance :after ((m <SaveNamedMap-request>) cl:&rest args)
  (cl:declare (cl:ignorable args))
  (cl:unless (cl:typep m 'SaveNamedMap-request)
    (roslisp-msg-protocol:msg-deprecation-warning "using old message class name safepro_task_manager-srv:<SaveNamedMap-request> is deprecated: use safepro_task_manager-srv:SaveNamedMap-request instead.")))

(cl:ensure-generic-function 'map_name-val :lambda-list '(m))
(cl:defmethod map_name-val ((m <SaveNamedMap-request>))
  (roslisp-msg-protocol:msg-deprecation-warning "Using old-style slot reader safepro_task_manager-srv:map_name-val is deprecated.  Use safepro_task_manager-srv:map_name instead.")
  (map_name m))
(cl:defmethod roslisp-msg-protocol:serialize ((msg <SaveNamedMap-request>) ostream)
  "Serializes a message object of type '<SaveNamedMap-request>"
  (cl:let ((__ros_str_len (cl:length (cl:slot-value msg 'map_name))))
    (cl:write-byte (cl:ldb (cl:byte 8 0) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 8) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 16) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 24) __ros_str_len) ostream))
  (cl:map cl:nil #'(cl:lambda (c) (cl:write-byte (cl:char-code c) ostream)) (cl:slot-value msg 'map_name))
)
(cl:defmethod roslisp-msg-protocol:deserialize ((msg <SaveNamedMap-request>) istream)
  "Deserializes a message object of type '<SaveNamedMap-request>"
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
(cl:defmethod roslisp-msg-protocol:ros-datatype ((msg (cl:eql '<SaveNamedMap-request>)))
  "Returns string type for a service object of type '<SaveNamedMap-request>"
  "safepro_task_manager/SaveNamedMapRequest")
(cl:defmethod roslisp-msg-protocol:ros-datatype ((msg (cl:eql 'SaveNamedMap-request)))
  "Returns string type for a service object of type 'SaveNamedMap-request"
  "safepro_task_manager/SaveNamedMapRequest")
(cl:defmethod roslisp-msg-protocol:md5sum ((type (cl:eql '<SaveNamedMap-request>)))
  "Returns md5sum for a message object of type '<SaveNamedMap-request>"
  "20efe081925b727d471440062c8685b3")
(cl:defmethod roslisp-msg-protocol:md5sum ((type (cl:eql 'SaveNamedMap-request)))
  "Returns md5sum for a message object of type 'SaveNamedMap-request"
  "20efe081925b727d471440062c8685b3")
(cl:defmethod roslisp-msg-protocol:message-definition ((type (cl:eql '<SaveNamedMap-request>)))
  "Returns full string definition for message of type '<SaveNamedMap-request>"
  (cl:format cl:nil "string map_name~%~%~%"))
(cl:defmethod roslisp-msg-protocol:message-definition ((type (cl:eql 'SaveNamedMap-request)))
  "Returns full string definition for message of type 'SaveNamedMap-request"
  (cl:format cl:nil "string map_name~%~%~%"))
(cl:defmethod roslisp-msg-protocol:serialization-length ((msg <SaveNamedMap-request>))
  (cl:+ 0
     4 (cl:length (cl:slot-value msg 'map_name))
))
(cl:defmethod roslisp-msg-protocol:ros-message-to-list ((msg <SaveNamedMap-request>))
  "Converts a ROS message object to a list"
  (cl:list 'SaveNamedMap-request
    (cl:cons ':map_name (map_name msg))
))
;//! \htmlinclude SaveNamedMap-response.msg.html

(cl:defclass <SaveNamedMap-response> (roslisp-msg-protocol:ros-message)
  ((success
    :reader success
    :initarg :success
    :type cl:boolean
    :initform cl:nil)
   (message
    :reader message
    :initarg :message
    :type cl:string
    :initform "")
   (yaml_path
    :reader yaml_path
    :initarg :yaml_path
    :type cl:string
    :initform ""))
)

(cl:defclass SaveNamedMap-response (<SaveNamedMap-response>)
  ())

(cl:defmethod cl:initialize-instance :after ((m <SaveNamedMap-response>) cl:&rest args)
  (cl:declare (cl:ignorable args))
  (cl:unless (cl:typep m 'SaveNamedMap-response)
    (roslisp-msg-protocol:msg-deprecation-warning "using old message class name safepro_task_manager-srv:<SaveNamedMap-response> is deprecated: use safepro_task_manager-srv:SaveNamedMap-response instead.")))

(cl:ensure-generic-function 'success-val :lambda-list '(m))
(cl:defmethod success-val ((m <SaveNamedMap-response>))
  (roslisp-msg-protocol:msg-deprecation-warning "Using old-style slot reader safepro_task_manager-srv:success-val is deprecated.  Use safepro_task_manager-srv:success instead.")
  (success m))

(cl:ensure-generic-function 'message-val :lambda-list '(m))
(cl:defmethod message-val ((m <SaveNamedMap-response>))
  (roslisp-msg-protocol:msg-deprecation-warning "Using old-style slot reader safepro_task_manager-srv:message-val is deprecated.  Use safepro_task_manager-srv:message instead.")
  (message m))

(cl:ensure-generic-function 'yaml_path-val :lambda-list '(m))
(cl:defmethod yaml_path-val ((m <SaveNamedMap-response>))
  (roslisp-msg-protocol:msg-deprecation-warning "Using old-style slot reader safepro_task_manager-srv:yaml_path-val is deprecated.  Use safepro_task_manager-srv:yaml_path instead.")
  (yaml_path m))
(cl:defmethod roslisp-msg-protocol:serialize ((msg <SaveNamedMap-response>) ostream)
  "Serializes a message object of type '<SaveNamedMap-response>"
  (cl:write-byte (cl:ldb (cl:byte 8 0) (cl:if (cl:slot-value msg 'success) 1 0)) ostream)
  (cl:let ((__ros_str_len (cl:length (cl:slot-value msg 'message))))
    (cl:write-byte (cl:ldb (cl:byte 8 0) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 8) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 16) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 24) __ros_str_len) ostream))
  (cl:map cl:nil #'(cl:lambda (c) (cl:write-byte (cl:char-code c) ostream)) (cl:slot-value msg 'message))
  (cl:let ((__ros_str_len (cl:length (cl:slot-value msg 'yaml_path))))
    (cl:write-byte (cl:ldb (cl:byte 8 0) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 8) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 16) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 24) __ros_str_len) ostream))
  (cl:map cl:nil #'(cl:lambda (c) (cl:write-byte (cl:char-code c) ostream)) (cl:slot-value msg 'yaml_path))
)
(cl:defmethod roslisp-msg-protocol:deserialize ((msg <SaveNamedMap-response>) istream)
  "Deserializes a message object of type '<SaveNamedMap-response>"
    (cl:setf (cl:slot-value msg 'success) (cl:not (cl:zerop (cl:read-byte istream))))
    (cl:let ((__ros_str_len 0))
      (cl:setf (cl:ldb (cl:byte 8 0) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:ldb (cl:byte 8 8) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:ldb (cl:byte 8 16) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:ldb (cl:byte 8 24) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:slot-value msg 'message) (cl:make-string __ros_str_len))
      (cl:dotimes (__ros_str_idx __ros_str_len msg)
        (cl:setf (cl:char (cl:slot-value msg 'message) __ros_str_idx) (cl:code-char (cl:read-byte istream)))))
    (cl:let ((__ros_str_len 0))
      (cl:setf (cl:ldb (cl:byte 8 0) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:ldb (cl:byte 8 8) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:ldb (cl:byte 8 16) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:ldb (cl:byte 8 24) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:slot-value msg 'yaml_path) (cl:make-string __ros_str_len))
      (cl:dotimes (__ros_str_idx __ros_str_len msg)
        (cl:setf (cl:char (cl:slot-value msg 'yaml_path) __ros_str_idx) (cl:code-char (cl:read-byte istream)))))
  msg
)
(cl:defmethod roslisp-msg-protocol:ros-datatype ((msg (cl:eql '<SaveNamedMap-response>)))
  "Returns string type for a service object of type '<SaveNamedMap-response>"
  "safepro_task_manager/SaveNamedMapResponse")
(cl:defmethod roslisp-msg-protocol:ros-datatype ((msg (cl:eql 'SaveNamedMap-response)))
  "Returns string type for a service object of type 'SaveNamedMap-response"
  "safepro_task_manager/SaveNamedMapResponse")
(cl:defmethod roslisp-msg-protocol:md5sum ((type (cl:eql '<SaveNamedMap-response>)))
  "Returns md5sum for a message object of type '<SaveNamedMap-response>"
  "20efe081925b727d471440062c8685b3")
(cl:defmethod roslisp-msg-protocol:md5sum ((type (cl:eql 'SaveNamedMap-response)))
  "Returns md5sum for a message object of type 'SaveNamedMap-response"
  "20efe081925b727d471440062c8685b3")
(cl:defmethod roslisp-msg-protocol:message-definition ((type (cl:eql '<SaveNamedMap-response>)))
  "Returns full string definition for message of type '<SaveNamedMap-response>"
  (cl:format cl:nil "bool success~%string message~%string yaml_path~%~%~%~%"))
(cl:defmethod roslisp-msg-protocol:message-definition ((type (cl:eql 'SaveNamedMap-response)))
  "Returns full string definition for message of type 'SaveNamedMap-response"
  (cl:format cl:nil "bool success~%string message~%string yaml_path~%~%~%~%"))
(cl:defmethod roslisp-msg-protocol:serialization-length ((msg <SaveNamedMap-response>))
  (cl:+ 0
     1
     4 (cl:length (cl:slot-value msg 'message))
     4 (cl:length (cl:slot-value msg 'yaml_path))
))
(cl:defmethod roslisp-msg-protocol:ros-message-to-list ((msg <SaveNamedMap-response>))
  "Converts a ROS message object to a list"
  (cl:list 'SaveNamedMap-response
    (cl:cons ':success (success msg))
    (cl:cons ':message (message msg))
    (cl:cons ':yaml_path (yaml_path msg))
))
(cl:defmethod roslisp-msg-protocol:service-request-type ((msg (cl:eql 'SaveNamedMap)))
  'SaveNamedMap-request)
(cl:defmethod roslisp-msg-protocol:service-response-type ((msg (cl:eql 'SaveNamedMap)))
  'SaveNamedMap-response)
(cl:defmethod roslisp-msg-protocol:ros-datatype ((msg (cl:eql 'SaveNamedMap)))
  "Returns string type for a service object of type '<SaveNamedMap>"
  "safepro_task_manager/SaveNamedMap")