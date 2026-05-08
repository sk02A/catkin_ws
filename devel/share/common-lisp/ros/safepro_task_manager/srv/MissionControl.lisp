; Auto-generated. Do not edit!


(cl:in-package safepro_task_manager-srv)


;//! \htmlinclude MissionControl-request.msg.html

(cl:defclass <MissionControl-request> (roslisp-msg-protocol:ros-message)
  ((run_id
    :reader run_id
    :initarg :run_id
    :type cl:string
    :initform "")
   (command
    :reader command
    :initarg :command
    :type cl:string
    :initform "")
   (waypoint_id
    :reader waypoint_id
    :initarg :waypoint_id
    :type cl:string
    :initform ""))
)

(cl:defclass MissionControl-request (<MissionControl-request>)
  ())

(cl:defmethod cl:initialize-instance :after ((m <MissionControl-request>) cl:&rest args)
  (cl:declare (cl:ignorable args))
  (cl:unless (cl:typep m 'MissionControl-request)
    (roslisp-msg-protocol:msg-deprecation-warning "using old message class name safepro_task_manager-srv:<MissionControl-request> is deprecated: use safepro_task_manager-srv:MissionControl-request instead.")))

(cl:ensure-generic-function 'run_id-val :lambda-list '(m))
(cl:defmethod run_id-val ((m <MissionControl-request>))
  (roslisp-msg-protocol:msg-deprecation-warning "Using old-style slot reader safepro_task_manager-srv:run_id-val is deprecated.  Use safepro_task_manager-srv:run_id instead.")
  (run_id m))

(cl:ensure-generic-function 'command-val :lambda-list '(m))
(cl:defmethod command-val ((m <MissionControl-request>))
  (roslisp-msg-protocol:msg-deprecation-warning "Using old-style slot reader safepro_task_manager-srv:command-val is deprecated.  Use safepro_task_manager-srv:command instead.")
  (command m))

(cl:ensure-generic-function 'waypoint_id-val :lambda-list '(m))
(cl:defmethod waypoint_id-val ((m <MissionControl-request>))
  (roslisp-msg-protocol:msg-deprecation-warning "Using old-style slot reader safepro_task_manager-srv:waypoint_id-val is deprecated.  Use safepro_task_manager-srv:waypoint_id instead.")
  (waypoint_id m))
(cl:defmethod roslisp-msg-protocol:serialize ((msg <MissionControl-request>) ostream)
  "Serializes a message object of type '<MissionControl-request>"
  (cl:let ((__ros_str_len (cl:length (cl:slot-value msg 'run_id))))
    (cl:write-byte (cl:ldb (cl:byte 8 0) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 8) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 16) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 24) __ros_str_len) ostream))
  (cl:map cl:nil #'(cl:lambda (c) (cl:write-byte (cl:char-code c) ostream)) (cl:slot-value msg 'run_id))
  (cl:let ((__ros_str_len (cl:length (cl:slot-value msg 'command))))
    (cl:write-byte (cl:ldb (cl:byte 8 0) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 8) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 16) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 24) __ros_str_len) ostream))
  (cl:map cl:nil #'(cl:lambda (c) (cl:write-byte (cl:char-code c) ostream)) (cl:slot-value msg 'command))
  (cl:let ((__ros_str_len (cl:length (cl:slot-value msg 'waypoint_id))))
    (cl:write-byte (cl:ldb (cl:byte 8 0) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 8) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 16) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 24) __ros_str_len) ostream))
  (cl:map cl:nil #'(cl:lambda (c) (cl:write-byte (cl:char-code c) ostream)) (cl:slot-value msg 'waypoint_id))
)
(cl:defmethod roslisp-msg-protocol:deserialize ((msg <MissionControl-request>) istream)
  "Deserializes a message object of type '<MissionControl-request>"
    (cl:let ((__ros_str_len 0))
      (cl:setf (cl:ldb (cl:byte 8 0) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:ldb (cl:byte 8 8) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:ldb (cl:byte 8 16) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:ldb (cl:byte 8 24) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:slot-value msg 'run_id) (cl:make-string __ros_str_len))
      (cl:dotimes (__ros_str_idx __ros_str_len msg)
        (cl:setf (cl:char (cl:slot-value msg 'run_id) __ros_str_idx) (cl:code-char (cl:read-byte istream)))))
    (cl:let ((__ros_str_len 0))
      (cl:setf (cl:ldb (cl:byte 8 0) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:ldb (cl:byte 8 8) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:ldb (cl:byte 8 16) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:ldb (cl:byte 8 24) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:slot-value msg 'command) (cl:make-string __ros_str_len))
      (cl:dotimes (__ros_str_idx __ros_str_len msg)
        (cl:setf (cl:char (cl:slot-value msg 'command) __ros_str_idx) (cl:code-char (cl:read-byte istream)))))
    (cl:let ((__ros_str_len 0))
      (cl:setf (cl:ldb (cl:byte 8 0) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:ldb (cl:byte 8 8) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:ldb (cl:byte 8 16) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:ldb (cl:byte 8 24) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:slot-value msg 'waypoint_id) (cl:make-string __ros_str_len))
      (cl:dotimes (__ros_str_idx __ros_str_len msg)
        (cl:setf (cl:char (cl:slot-value msg 'waypoint_id) __ros_str_idx) (cl:code-char (cl:read-byte istream)))))
  msg
)
(cl:defmethod roslisp-msg-protocol:ros-datatype ((msg (cl:eql '<MissionControl-request>)))
  "Returns string type for a service object of type '<MissionControl-request>"
  "safepro_task_manager/MissionControlRequest")
(cl:defmethod roslisp-msg-protocol:ros-datatype ((msg (cl:eql 'MissionControl-request)))
  "Returns string type for a service object of type 'MissionControl-request"
  "safepro_task_manager/MissionControlRequest")
(cl:defmethod roslisp-msg-protocol:md5sum ((type (cl:eql '<MissionControl-request>)))
  "Returns md5sum for a message object of type '<MissionControl-request>"
  "61fd75cbcfed0c4f1294ccf252549be1")
(cl:defmethod roslisp-msg-protocol:md5sum ((type (cl:eql 'MissionControl-request)))
  "Returns md5sum for a message object of type 'MissionControl-request"
  "61fd75cbcfed0c4f1294ccf252549be1")
(cl:defmethod roslisp-msg-protocol:message-definition ((type (cl:eql '<MissionControl-request>)))
  "Returns full string definition for message of type '<MissionControl-request>"
  (cl:format cl:nil "string run_id~%string command~%string waypoint_id~%~%~%"))
(cl:defmethod roslisp-msg-protocol:message-definition ((type (cl:eql 'MissionControl-request)))
  "Returns full string definition for message of type 'MissionControl-request"
  (cl:format cl:nil "string run_id~%string command~%string waypoint_id~%~%~%"))
(cl:defmethod roslisp-msg-protocol:serialization-length ((msg <MissionControl-request>))
  (cl:+ 0
     4 (cl:length (cl:slot-value msg 'run_id))
     4 (cl:length (cl:slot-value msg 'command))
     4 (cl:length (cl:slot-value msg 'waypoint_id))
))
(cl:defmethod roslisp-msg-protocol:ros-message-to-list ((msg <MissionControl-request>))
  "Converts a ROS message object to a list"
  (cl:list 'MissionControl-request
    (cl:cons ':run_id (run_id msg))
    (cl:cons ':command (command msg))
    (cl:cons ':waypoint_id (waypoint_id msg))
))
;//! \htmlinclude MissionControl-response.msg.html

(cl:defclass <MissionControl-response> (roslisp-msg-protocol:ros-message)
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

(cl:defclass MissionControl-response (<MissionControl-response>)
  ())

(cl:defmethod cl:initialize-instance :after ((m <MissionControl-response>) cl:&rest args)
  (cl:declare (cl:ignorable args))
  (cl:unless (cl:typep m 'MissionControl-response)
    (roslisp-msg-protocol:msg-deprecation-warning "using old message class name safepro_task_manager-srv:<MissionControl-response> is deprecated: use safepro_task_manager-srv:MissionControl-response instead.")))

(cl:ensure-generic-function 'success-val :lambda-list '(m))
(cl:defmethod success-val ((m <MissionControl-response>))
  (roslisp-msg-protocol:msg-deprecation-warning "Using old-style slot reader safepro_task_manager-srv:success-val is deprecated.  Use safepro_task_manager-srv:success instead.")
  (success m))

(cl:ensure-generic-function 'message-val :lambda-list '(m))
(cl:defmethod message-val ((m <MissionControl-response>))
  (roslisp-msg-protocol:msg-deprecation-warning "Using old-style slot reader safepro_task_manager-srv:message-val is deprecated.  Use safepro_task_manager-srv:message instead.")
  (message m))
(cl:defmethod roslisp-msg-protocol:serialize ((msg <MissionControl-response>) ostream)
  "Serializes a message object of type '<MissionControl-response>"
  (cl:write-byte (cl:ldb (cl:byte 8 0) (cl:if (cl:slot-value msg 'success) 1 0)) ostream)
  (cl:let ((__ros_str_len (cl:length (cl:slot-value msg 'message))))
    (cl:write-byte (cl:ldb (cl:byte 8 0) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 8) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 16) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 24) __ros_str_len) ostream))
  (cl:map cl:nil #'(cl:lambda (c) (cl:write-byte (cl:char-code c) ostream)) (cl:slot-value msg 'message))
)
(cl:defmethod roslisp-msg-protocol:deserialize ((msg <MissionControl-response>) istream)
  "Deserializes a message object of type '<MissionControl-response>"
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
(cl:defmethod roslisp-msg-protocol:ros-datatype ((msg (cl:eql '<MissionControl-response>)))
  "Returns string type for a service object of type '<MissionControl-response>"
  "safepro_task_manager/MissionControlResponse")
(cl:defmethod roslisp-msg-protocol:ros-datatype ((msg (cl:eql 'MissionControl-response)))
  "Returns string type for a service object of type 'MissionControl-response"
  "safepro_task_manager/MissionControlResponse")
(cl:defmethod roslisp-msg-protocol:md5sum ((type (cl:eql '<MissionControl-response>)))
  "Returns md5sum for a message object of type '<MissionControl-response>"
  "61fd75cbcfed0c4f1294ccf252549be1")
(cl:defmethod roslisp-msg-protocol:md5sum ((type (cl:eql 'MissionControl-response)))
  "Returns md5sum for a message object of type 'MissionControl-response"
  "61fd75cbcfed0c4f1294ccf252549be1")
(cl:defmethod roslisp-msg-protocol:message-definition ((type (cl:eql '<MissionControl-response>)))
  "Returns full string definition for message of type '<MissionControl-response>"
  (cl:format cl:nil "bool success~%string message~%~%~%~%"))
(cl:defmethod roslisp-msg-protocol:message-definition ((type (cl:eql 'MissionControl-response)))
  "Returns full string definition for message of type 'MissionControl-response"
  (cl:format cl:nil "bool success~%string message~%~%~%~%"))
(cl:defmethod roslisp-msg-protocol:serialization-length ((msg <MissionControl-response>))
  (cl:+ 0
     1
     4 (cl:length (cl:slot-value msg 'message))
))
(cl:defmethod roslisp-msg-protocol:ros-message-to-list ((msg <MissionControl-response>))
  "Converts a ROS message object to a list"
  (cl:list 'MissionControl-response
    (cl:cons ':success (success msg))
    (cl:cons ':message (message msg))
))
(cl:defmethod roslisp-msg-protocol:service-request-type ((msg (cl:eql 'MissionControl)))
  'MissionControl-request)
(cl:defmethod roslisp-msg-protocol:service-response-type ((msg (cl:eql 'MissionControl)))
  'MissionControl-response)
(cl:defmethod roslisp-msg-protocol:ros-datatype ((msg (cl:eql 'MissionControl)))
  "Returns string type for a service object of type '<MissionControl>"
  "safepro_task_manager/MissionControl")