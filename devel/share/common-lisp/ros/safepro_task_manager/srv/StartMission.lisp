; Auto-generated. Do not edit!


(cl:in-package safepro_task_manager-srv)


;//! \htmlinclude StartMission-request.msg.html

(cl:defclass <StartMission-request> (roslisp-msg-protocol:ros-message)
  ((map_name
    :reader map_name
    :initarg :map_name
    :type cl:string
    :initform "")
   (route_name
    :reader route_name
    :initarg :route_name
    :type cl:string
    :initform ""))
)

(cl:defclass StartMission-request (<StartMission-request>)
  ())

(cl:defmethod cl:initialize-instance :after ((m <StartMission-request>) cl:&rest args)
  (cl:declare (cl:ignorable args))
  (cl:unless (cl:typep m 'StartMission-request)
    (roslisp-msg-protocol:msg-deprecation-warning "using old message class name safepro_task_manager-srv:<StartMission-request> is deprecated: use safepro_task_manager-srv:StartMission-request instead.")))

(cl:ensure-generic-function 'map_name-val :lambda-list '(m))
(cl:defmethod map_name-val ((m <StartMission-request>))
  (roslisp-msg-protocol:msg-deprecation-warning "Using old-style slot reader safepro_task_manager-srv:map_name-val is deprecated.  Use safepro_task_manager-srv:map_name instead.")
  (map_name m))

(cl:ensure-generic-function 'route_name-val :lambda-list '(m))
(cl:defmethod route_name-val ((m <StartMission-request>))
  (roslisp-msg-protocol:msg-deprecation-warning "Using old-style slot reader safepro_task_manager-srv:route_name-val is deprecated.  Use safepro_task_manager-srv:route_name instead.")
  (route_name m))
(cl:defmethod roslisp-msg-protocol:serialize ((msg <StartMission-request>) ostream)
  "Serializes a message object of type '<StartMission-request>"
  (cl:let ((__ros_str_len (cl:length (cl:slot-value msg 'map_name))))
    (cl:write-byte (cl:ldb (cl:byte 8 0) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 8) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 16) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 24) __ros_str_len) ostream))
  (cl:map cl:nil #'(cl:lambda (c) (cl:write-byte (cl:char-code c) ostream)) (cl:slot-value msg 'map_name))
  (cl:let ((__ros_str_len (cl:length (cl:slot-value msg 'route_name))))
    (cl:write-byte (cl:ldb (cl:byte 8 0) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 8) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 16) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 24) __ros_str_len) ostream))
  (cl:map cl:nil #'(cl:lambda (c) (cl:write-byte (cl:char-code c) ostream)) (cl:slot-value msg 'route_name))
)
(cl:defmethod roslisp-msg-protocol:deserialize ((msg <StartMission-request>) istream)
  "Deserializes a message object of type '<StartMission-request>"
    (cl:let ((__ros_str_len 0))
      (cl:setf (cl:ldb (cl:byte 8 0) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:ldb (cl:byte 8 8) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:ldb (cl:byte 8 16) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:ldb (cl:byte 8 24) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:slot-value msg 'map_name) (cl:make-string __ros_str_len))
      (cl:dotimes (__ros_str_idx __ros_str_len msg)
        (cl:setf (cl:char (cl:slot-value msg 'map_name) __ros_str_idx) (cl:code-char (cl:read-byte istream)))))
    (cl:let ((__ros_str_len 0))
      (cl:setf (cl:ldb (cl:byte 8 0) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:ldb (cl:byte 8 8) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:ldb (cl:byte 8 16) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:ldb (cl:byte 8 24) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:slot-value msg 'route_name) (cl:make-string __ros_str_len))
      (cl:dotimes (__ros_str_idx __ros_str_len msg)
        (cl:setf (cl:char (cl:slot-value msg 'route_name) __ros_str_idx) (cl:code-char (cl:read-byte istream)))))
  msg
)
(cl:defmethod roslisp-msg-protocol:ros-datatype ((msg (cl:eql '<StartMission-request>)))
  "Returns string type for a service object of type '<StartMission-request>"
  "safepro_task_manager/StartMissionRequest")
(cl:defmethod roslisp-msg-protocol:ros-datatype ((msg (cl:eql 'StartMission-request)))
  "Returns string type for a service object of type 'StartMission-request"
  "safepro_task_manager/StartMissionRequest")
(cl:defmethod roslisp-msg-protocol:md5sum ((type (cl:eql '<StartMission-request>)))
  "Returns md5sum for a message object of type '<StartMission-request>"
  "b924274e3c9c59c5fe93869e746bb644")
(cl:defmethod roslisp-msg-protocol:md5sum ((type (cl:eql 'StartMission-request)))
  "Returns md5sum for a message object of type 'StartMission-request"
  "b924274e3c9c59c5fe93869e746bb644")
(cl:defmethod roslisp-msg-protocol:message-definition ((type (cl:eql '<StartMission-request>)))
  "Returns full string definition for message of type '<StartMission-request>"
  (cl:format cl:nil "string map_name~%string route_name~%~%~%"))
(cl:defmethod roslisp-msg-protocol:message-definition ((type (cl:eql 'StartMission-request)))
  "Returns full string definition for message of type 'StartMission-request"
  (cl:format cl:nil "string map_name~%string route_name~%~%~%"))
(cl:defmethod roslisp-msg-protocol:serialization-length ((msg <StartMission-request>))
  (cl:+ 0
     4 (cl:length (cl:slot-value msg 'map_name))
     4 (cl:length (cl:slot-value msg 'route_name))
))
(cl:defmethod roslisp-msg-protocol:ros-message-to-list ((msg <StartMission-request>))
  "Converts a ROS message object to a list"
  (cl:list 'StartMission-request
    (cl:cons ':map_name (map_name msg))
    (cl:cons ':route_name (route_name msg))
))
;//! \htmlinclude StartMission-response.msg.html

(cl:defclass <StartMission-response> (roslisp-msg-protocol:ros-message)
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
   (run_id
    :reader run_id
    :initarg :run_id
    :type cl:string
    :initform ""))
)

(cl:defclass StartMission-response (<StartMission-response>)
  ())

(cl:defmethod cl:initialize-instance :after ((m <StartMission-response>) cl:&rest args)
  (cl:declare (cl:ignorable args))
  (cl:unless (cl:typep m 'StartMission-response)
    (roslisp-msg-protocol:msg-deprecation-warning "using old message class name safepro_task_manager-srv:<StartMission-response> is deprecated: use safepro_task_manager-srv:StartMission-response instead.")))

(cl:ensure-generic-function 'success-val :lambda-list '(m))
(cl:defmethod success-val ((m <StartMission-response>))
  (roslisp-msg-protocol:msg-deprecation-warning "Using old-style slot reader safepro_task_manager-srv:success-val is deprecated.  Use safepro_task_manager-srv:success instead.")
  (success m))

(cl:ensure-generic-function 'message-val :lambda-list '(m))
(cl:defmethod message-val ((m <StartMission-response>))
  (roslisp-msg-protocol:msg-deprecation-warning "Using old-style slot reader safepro_task_manager-srv:message-val is deprecated.  Use safepro_task_manager-srv:message instead.")
  (message m))

(cl:ensure-generic-function 'run_id-val :lambda-list '(m))
(cl:defmethod run_id-val ((m <StartMission-response>))
  (roslisp-msg-protocol:msg-deprecation-warning "Using old-style slot reader safepro_task_manager-srv:run_id-val is deprecated.  Use safepro_task_manager-srv:run_id instead.")
  (run_id m))
(cl:defmethod roslisp-msg-protocol:serialize ((msg <StartMission-response>) ostream)
  "Serializes a message object of type '<StartMission-response>"
  (cl:write-byte (cl:ldb (cl:byte 8 0) (cl:if (cl:slot-value msg 'success) 1 0)) ostream)
  (cl:let ((__ros_str_len (cl:length (cl:slot-value msg 'message))))
    (cl:write-byte (cl:ldb (cl:byte 8 0) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 8) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 16) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 24) __ros_str_len) ostream))
  (cl:map cl:nil #'(cl:lambda (c) (cl:write-byte (cl:char-code c) ostream)) (cl:slot-value msg 'message))
  (cl:let ((__ros_str_len (cl:length (cl:slot-value msg 'run_id))))
    (cl:write-byte (cl:ldb (cl:byte 8 0) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 8) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 16) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 24) __ros_str_len) ostream))
  (cl:map cl:nil #'(cl:lambda (c) (cl:write-byte (cl:char-code c) ostream)) (cl:slot-value msg 'run_id))
)
(cl:defmethod roslisp-msg-protocol:deserialize ((msg <StartMission-response>) istream)
  "Deserializes a message object of type '<StartMission-response>"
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
      (cl:setf (cl:slot-value msg 'run_id) (cl:make-string __ros_str_len))
      (cl:dotimes (__ros_str_idx __ros_str_len msg)
        (cl:setf (cl:char (cl:slot-value msg 'run_id) __ros_str_idx) (cl:code-char (cl:read-byte istream)))))
  msg
)
(cl:defmethod roslisp-msg-protocol:ros-datatype ((msg (cl:eql '<StartMission-response>)))
  "Returns string type for a service object of type '<StartMission-response>"
  "safepro_task_manager/StartMissionResponse")
(cl:defmethod roslisp-msg-protocol:ros-datatype ((msg (cl:eql 'StartMission-response)))
  "Returns string type for a service object of type 'StartMission-response"
  "safepro_task_manager/StartMissionResponse")
(cl:defmethod roslisp-msg-protocol:md5sum ((type (cl:eql '<StartMission-response>)))
  "Returns md5sum for a message object of type '<StartMission-response>"
  "b924274e3c9c59c5fe93869e746bb644")
(cl:defmethod roslisp-msg-protocol:md5sum ((type (cl:eql 'StartMission-response)))
  "Returns md5sum for a message object of type 'StartMission-response"
  "b924274e3c9c59c5fe93869e746bb644")
(cl:defmethod roslisp-msg-protocol:message-definition ((type (cl:eql '<StartMission-response>)))
  "Returns full string definition for message of type '<StartMission-response>"
  (cl:format cl:nil "bool success~%string message~%string run_id~%~%~%~%"))
(cl:defmethod roslisp-msg-protocol:message-definition ((type (cl:eql 'StartMission-response)))
  "Returns full string definition for message of type 'StartMission-response"
  (cl:format cl:nil "bool success~%string message~%string run_id~%~%~%~%"))
(cl:defmethod roslisp-msg-protocol:serialization-length ((msg <StartMission-response>))
  (cl:+ 0
     1
     4 (cl:length (cl:slot-value msg 'message))
     4 (cl:length (cl:slot-value msg 'run_id))
))
(cl:defmethod roslisp-msg-protocol:ros-message-to-list ((msg <StartMission-response>))
  "Converts a ROS message object to a list"
  (cl:list 'StartMission-response
    (cl:cons ':success (success msg))
    (cl:cons ':message (message msg))
    (cl:cons ':run_id (run_id msg))
))
(cl:defmethod roslisp-msg-protocol:service-request-type ((msg (cl:eql 'StartMission)))
  'StartMission-request)
(cl:defmethod roslisp-msg-protocol:service-response-type ((msg (cl:eql 'StartMission)))
  'StartMission-response)
(cl:defmethod roslisp-msg-protocol:ros-datatype ((msg (cl:eql 'StartMission)))
  "Returns string type for a service object of type '<StartMission>"
  "safepro_task_manager/StartMission")