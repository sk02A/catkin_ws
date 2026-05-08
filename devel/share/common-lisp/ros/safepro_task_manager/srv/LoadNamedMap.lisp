; Auto-generated. Do not edit!


(cl:in-package safepro_task_manager-srv)


;//! \htmlinclude LoadNamedMap-request.msg.html

(cl:defclass <LoadNamedMap-request> (roslisp-msg-protocol:ros-message)
  ((map_name
    :reader map_name
    :initarg :map_name
    :type cl:string
    :initform ""))
)

(cl:defclass LoadNamedMap-request (<LoadNamedMap-request>)
  ())

(cl:defmethod cl:initialize-instance :after ((m <LoadNamedMap-request>) cl:&rest args)
  (cl:declare (cl:ignorable args))
  (cl:unless (cl:typep m 'LoadNamedMap-request)
    (roslisp-msg-protocol:msg-deprecation-warning "using old message class name safepro_task_manager-srv:<LoadNamedMap-request> is deprecated: use safepro_task_manager-srv:LoadNamedMap-request instead.")))

(cl:ensure-generic-function 'map_name-val :lambda-list '(m))
(cl:defmethod map_name-val ((m <LoadNamedMap-request>))
  (roslisp-msg-protocol:msg-deprecation-warning "Using old-style slot reader safepro_task_manager-srv:map_name-val is deprecated.  Use safepro_task_manager-srv:map_name instead.")
  (map_name m))
(cl:defmethod roslisp-msg-protocol:serialize ((msg <LoadNamedMap-request>) ostream)
  "Serializes a message object of type '<LoadNamedMap-request>"
  (cl:let ((__ros_str_len (cl:length (cl:slot-value msg 'map_name))))
    (cl:write-byte (cl:ldb (cl:byte 8 0) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 8) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 16) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 24) __ros_str_len) ostream))
  (cl:map cl:nil #'(cl:lambda (c) (cl:write-byte (cl:char-code c) ostream)) (cl:slot-value msg 'map_name))
)
(cl:defmethod roslisp-msg-protocol:deserialize ((msg <LoadNamedMap-request>) istream)
  "Deserializes a message object of type '<LoadNamedMap-request>"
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
(cl:defmethod roslisp-msg-protocol:ros-datatype ((msg (cl:eql '<LoadNamedMap-request>)))
  "Returns string type for a service object of type '<LoadNamedMap-request>"
  "safepro_task_manager/LoadNamedMapRequest")
(cl:defmethod roslisp-msg-protocol:ros-datatype ((msg (cl:eql 'LoadNamedMap-request)))
  "Returns string type for a service object of type 'LoadNamedMap-request"
  "safepro_task_manager/LoadNamedMapRequest")
(cl:defmethod roslisp-msg-protocol:md5sum ((type (cl:eql '<LoadNamedMap-request>)))
  "Returns md5sum for a message object of type '<LoadNamedMap-request>"
  "064aeca76673f2a462ec6871c0fe6870")
(cl:defmethod roslisp-msg-protocol:md5sum ((type (cl:eql 'LoadNamedMap-request)))
  "Returns md5sum for a message object of type 'LoadNamedMap-request"
  "064aeca76673f2a462ec6871c0fe6870")
(cl:defmethod roslisp-msg-protocol:message-definition ((type (cl:eql '<LoadNamedMap-request>)))
  "Returns full string definition for message of type '<LoadNamedMap-request>"
  (cl:format cl:nil "string map_name~%~%~%"))
(cl:defmethod roslisp-msg-protocol:message-definition ((type (cl:eql 'LoadNamedMap-request)))
  "Returns full string definition for message of type 'LoadNamedMap-request"
  (cl:format cl:nil "string map_name~%~%~%"))
(cl:defmethod roslisp-msg-protocol:serialization-length ((msg <LoadNamedMap-request>))
  (cl:+ 0
     4 (cl:length (cl:slot-value msg 'map_name))
))
(cl:defmethod roslisp-msg-protocol:ros-message-to-list ((msg <LoadNamedMap-request>))
  "Converts a ROS message object to a list"
  (cl:list 'LoadNamedMap-request
    (cl:cons ':map_name (map_name msg))
))
;//! \htmlinclude LoadNamedMap-response.msg.html

(cl:defclass <LoadNamedMap-response> (roslisp-msg-protocol:ros-message)
  ((success
    :reader success
    :initarg :success
    :type cl:boolean
    :initform cl:nil)
   (message
    :reader message
    :initarg :message
    :type cl:string
    :initform ""))
)

(cl:defclass LoadNamedMap-response (<LoadNamedMap-response>)
  ())

(cl:defmethod cl:initialize-instance :after ((m <LoadNamedMap-response>) cl:&rest args)
  (cl:declare (cl:ignorable args))
  (cl:unless (cl:typep m 'LoadNamedMap-response)
    (roslisp-msg-protocol:msg-deprecation-warning "using old message class name safepro_task_manager-srv:<LoadNamedMap-response> is deprecated: use safepro_task_manager-srv:LoadNamedMap-response instead.")))

(cl:ensure-generic-function 'success-val :lambda-list '(m))
(cl:defmethod success-val ((m <LoadNamedMap-response>))
  (roslisp-msg-protocol:msg-deprecation-warning "Using old-style slot reader safepro_task_manager-srv:success-val is deprecated.  Use safepro_task_manager-srv:success instead.")
  (success m))

(cl:ensure-generic-function 'message-val :lambda-list '(m))
(cl:defmethod message-val ((m <LoadNamedMap-response>))
  (roslisp-msg-protocol:msg-deprecation-warning "Using old-style slot reader safepro_task_manager-srv:message-val is deprecated.  Use safepro_task_manager-srv:message instead.")
  (message m))
(cl:defmethod roslisp-msg-protocol:serialize ((msg <LoadNamedMap-response>) ostream)
  "Serializes a message object of type '<LoadNamedMap-response>"
  (cl:write-byte (cl:ldb (cl:byte 8 0) (cl:if (cl:slot-value msg 'success) 1 0)) ostream)
  (cl:let ((__ros_str_len (cl:length (cl:slot-value msg 'message))))
    (cl:write-byte (cl:ldb (cl:byte 8 0) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 8) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 16) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 24) __ros_str_len) ostream))
  (cl:map cl:nil #'(cl:lambda (c) (cl:write-byte (cl:char-code c) ostream)) (cl:slot-value msg 'message))
)
(cl:defmethod roslisp-msg-protocol:deserialize ((msg <LoadNamedMap-response>) istream)
  "Deserializes a message object of type '<LoadNamedMap-response>"
    (cl:setf (cl:slot-value msg 'success) (cl:not (cl:zerop (cl:read-byte istream))))
    (cl:let ((__ros_str_len 0))
      (cl:setf (cl:ldb (cl:byte 8 0) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:ldb (cl:byte 8 8) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:ldb (cl:byte 8 16) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:ldb (cl:byte 8 24) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:slot-value msg 'message) (cl:make-string __ros_str_len))
      (cl:dotimes (__ros_str_idx __ros_str_len msg)
        (cl:setf (cl:char (cl:slot-value msg 'message) __ros_str_idx) (cl:code-char (cl:read-byte istream)))))
  msg
)
(cl:defmethod roslisp-msg-protocol:ros-datatype ((msg (cl:eql '<LoadNamedMap-response>)))
  "Returns string type for a service object of type '<LoadNamedMap-response>"
  "safepro_task_manager/LoadNamedMapResponse")
(cl:defmethod roslisp-msg-protocol:ros-datatype ((msg (cl:eql 'LoadNamedMap-response)))
  "Returns string type for a service object of type 'LoadNamedMap-response"
  "safepro_task_manager/LoadNamedMapResponse")
(cl:defmethod roslisp-msg-protocol:md5sum ((type (cl:eql '<LoadNamedMap-response>)))
  "Returns md5sum for a message object of type '<LoadNamedMap-response>"
  "064aeca76673f2a462ec6871c0fe6870")
(cl:defmethod roslisp-msg-protocol:md5sum ((type (cl:eql 'LoadNamedMap-response)))
  "Returns md5sum for a message object of type 'LoadNamedMap-response"
  "064aeca76673f2a462ec6871c0fe6870")
(cl:defmethod roslisp-msg-protocol:message-definition ((type (cl:eql '<LoadNamedMap-response>)))
  "Returns full string definition for message of type '<LoadNamedMap-response>"
  (cl:format cl:nil "bool success~%string message~%~%~%~%"))
(cl:defmethod roslisp-msg-protocol:message-definition ((type (cl:eql 'LoadNamedMap-response)))
  "Returns full string definition for message of type 'LoadNamedMap-response"
  (cl:format cl:nil "bool success~%string message~%~%~%~%"))
(cl:defmethod roslisp-msg-protocol:serialization-length ((msg <LoadNamedMap-response>))
  (cl:+ 0
     1
     4 (cl:length (cl:slot-value msg 'message))
))
(cl:defmethod roslisp-msg-protocol:ros-message-to-list ((msg <LoadNamedMap-response>))
  "Converts a ROS message object to a list"
  (cl:list 'LoadNamedMap-response
    (cl:cons ':success (success msg))
    (cl:cons ':message (message msg))
))
(cl:defmethod roslisp-msg-protocol:service-request-type ((msg (cl:eql 'LoadNamedMap)))
  'LoadNamedMap-request)
(cl:defmethod roslisp-msg-protocol:service-response-type ((msg (cl:eql 'LoadNamedMap)))
  'LoadNamedMap-response)
(cl:defmethod roslisp-msg-protocol:ros-datatype ((msg (cl:eql 'LoadNamedMap)))
  "Returns string type for a service object of type '<LoadNamedMap>"
  "safepro_task_manager/LoadNamedMap")