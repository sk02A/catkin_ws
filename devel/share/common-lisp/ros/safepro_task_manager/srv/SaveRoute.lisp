; Auto-generated. Do not edit!


(cl:in-package safepro_task_manager-srv)


;//! \htmlinclude SaveRoute-request.msg.html

(cl:defclass <SaveRoute-request> (roslisp-msg-protocol:ros-message)
  ((map_name
    :reader map_name
    :initarg :map_name
    :type cl:string
    :initform "")
   (route_name
    :reader route_name
    :initarg :route_name
    :type cl:string
    :initform "")
   (route_json
    :reader route_json
    :initarg :route_json
    :type cl:string
    :initform ""))
)

(cl:defclass SaveRoute-request (<SaveRoute-request>)
  ())

(cl:defmethod cl:initialize-instance :after ((m <SaveRoute-request>) cl:&rest args)
  (cl:declare (cl:ignorable args))
  (cl:unless (cl:typep m 'SaveRoute-request)
    (roslisp-msg-protocol:msg-deprecation-warning "using old message class name safepro_task_manager-srv:<SaveRoute-request> is deprecated: use safepro_task_manager-srv:SaveRoute-request instead.")))

(cl:ensure-generic-function 'map_name-val :lambda-list '(m))
(cl:defmethod map_name-val ((m <SaveRoute-request>))
  (roslisp-msg-protocol:msg-deprecation-warning "Using old-style slot reader safepro_task_manager-srv:map_name-val is deprecated.  Use safepro_task_manager-srv:map_name instead.")
  (map_name m))

(cl:ensure-generic-function 'route_name-val :lambda-list '(m))
(cl:defmethod route_name-val ((m <SaveRoute-request>))
  (roslisp-msg-protocol:msg-deprecation-warning "Using old-style slot reader safepro_task_manager-srv:route_name-val is deprecated.  Use safepro_task_manager-srv:route_name instead.")
  (route_name m))

(cl:ensure-generic-function 'route_json-val :lambda-list '(m))
(cl:defmethod route_json-val ((m <SaveRoute-request>))
  (roslisp-msg-protocol:msg-deprecation-warning "Using old-style slot reader safepro_task_manager-srv:route_json-val is deprecated.  Use safepro_task_manager-srv:route_json instead.")
  (route_json m))
(cl:defmethod roslisp-msg-protocol:serialize ((msg <SaveRoute-request>) ostream)
  "Serializes a message object of type '<SaveRoute-request>"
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
  (cl:let ((__ros_str_len (cl:length (cl:slot-value msg 'route_json))))
    (cl:write-byte (cl:ldb (cl:byte 8 0) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 8) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 16) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 24) __ros_str_len) ostream))
  (cl:map cl:nil #'(cl:lambda (c) (cl:write-byte (cl:char-code c) ostream)) (cl:slot-value msg 'route_json))
)
(cl:defmethod roslisp-msg-protocol:deserialize ((msg <SaveRoute-request>) istream)
  "Deserializes a message object of type '<SaveRoute-request>"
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
    (cl:let ((__ros_str_len 0))
      (cl:setf (cl:ldb (cl:byte 8 0) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:ldb (cl:byte 8 8) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:ldb (cl:byte 8 16) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:ldb (cl:byte 8 24) __ros_str_len) (cl:read-byte istream))
      (cl:setf (cl:slot-value msg 'route_json) (cl:make-string __ros_str_len))
      (cl:dotimes (__ros_str_idx __ros_str_len msg)
        (cl:setf (cl:char (cl:slot-value msg 'route_json) __ros_str_idx) (cl:code-char (cl:read-byte istream)))))
  msg
)
(cl:defmethod roslisp-msg-protocol:ros-datatype ((msg (cl:eql '<SaveRoute-request>)))
  "Returns string type for a service object of type '<SaveRoute-request>"
  "safepro_task_manager/SaveRouteRequest")
(cl:defmethod roslisp-msg-protocol:ros-datatype ((msg (cl:eql 'SaveRoute-request)))
  "Returns string type for a service object of type 'SaveRoute-request"
  "safepro_task_manager/SaveRouteRequest")
(cl:defmethod roslisp-msg-protocol:md5sum ((type (cl:eql '<SaveRoute-request>)))
  "Returns md5sum for a message object of type '<SaveRoute-request>"
  "cac991233b74f204d5c595842d6ee01e")
(cl:defmethod roslisp-msg-protocol:md5sum ((type (cl:eql 'SaveRoute-request)))
  "Returns md5sum for a message object of type 'SaveRoute-request"
  "cac991233b74f204d5c595842d6ee01e")
(cl:defmethod roslisp-msg-protocol:message-definition ((type (cl:eql '<SaveRoute-request>)))
  "Returns full string definition for message of type '<SaveRoute-request>"
  (cl:format cl:nil "string map_name~%string route_name~%string route_json~%~%~%"))
(cl:defmethod roslisp-msg-protocol:message-definition ((type (cl:eql 'SaveRoute-request)))
  "Returns full string definition for message of type 'SaveRoute-request"
  (cl:format cl:nil "string map_name~%string route_name~%string route_json~%~%~%"))
(cl:defmethod roslisp-msg-protocol:serialization-length ((msg <SaveRoute-request>))
  (cl:+ 0
     4 (cl:length (cl:slot-value msg 'map_name))
     4 (cl:length (cl:slot-value msg 'route_name))
     4 (cl:length (cl:slot-value msg 'route_json))
))
(cl:defmethod roslisp-msg-protocol:ros-message-to-list ((msg <SaveRoute-request>))
  "Converts a ROS message object to a list"
  (cl:list 'SaveRoute-request
    (cl:cons ':map_name (map_name msg))
    (cl:cons ':route_name (route_name msg))
    (cl:cons ':route_json (route_json msg))
))
;//! \htmlinclude SaveRoute-response.msg.html

(cl:defclass <SaveRoute-response> (roslisp-msg-protocol:ros-message)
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
   (file_path
    :reader file_path
    :initarg :file_path
    :type cl:string
    :initform ""))
)

(cl:defclass SaveRoute-response (<SaveRoute-response>)
  ())

(cl:defmethod cl:initialize-instance :after ((m <SaveRoute-response>) cl:&rest args)
  (cl:declare (cl:ignorable args))
  (cl:unless (cl:typep m 'SaveRoute-response)
    (roslisp-msg-protocol:msg-deprecation-warning "using old message class name safepro_task_manager-srv:<SaveRoute-response> is deprecated: use safepro_task_manager-srv:SaveRoute-response instead.")))

(cl:ensure-generic-function 'success-val :lambda-list '(m))
(cl:defmethod success-val ((m <SaveRoute-response>))
  (roslisp-msg-protocol:msg-deprecation-warning "Using old-style slot reader safepro_task_manager-srv:success-val is deprecated.  Use safepro_task_manager-srv:success instead.")
  (success m))

(cl:ensure-generic-function 'message-val :lambda-list '(m))
(cl:defmethod message-val ((m <SaveRoute-response>))
  (roslisp-msg-protocol:msg-deprecation-warning "Using old-style slot reader safepro_task_manager-srv:message-val is deprecated.  Use safepro_task_manager-srv:message instead.")
  (message m))

(cl:ensure-generic-function 'file_path-val :lambda-list '(m))
(cl:defmethod file_path-val ((m <SaveRoute-response>))
  (roslisp-msg-protocol:msg-deprecation-warning "Using old-style slot reader safepro_task_manager-srv:file_path-val is deprecated.  Use safepro_task_manager-srv:file_path instead.")
  (file_path m))
(cl:defmethod roslisp-msg-protocol:serialize ((msg <SaveRoute-response>) ostream)
  "Serializes a message object of type '<SaveRoute-response>"
  (cl:write-byte (cl:ldb (cl:byte 8 0) (cl:if (cl:slot-value msg 'success) 1 0)) ostream)
  (cl:let ((__ros_str_len (cl:length (cl:slot-value msg 'message))))
    (cl:write-byte (cl:ldb (cl:byte 8 0) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 8) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 16) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 24) __ros_str_len) ostream))
  (cl:map cl:nil #'(cl:lambda (c) (cl:write-byte (cl:char-code c) ostream)) (cl:slot-value msg 'message))
  (cl:let ((__ros_str_len (cl:length (cl:slot-value msg 'file_path))))
    (cl:write-byte (cl:ldb (cl:byte 8 0) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 8) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 16) __ros_str_len) ostream)
    (cl:write-byte (cl:ldb (cl:byte 8 24) __ros_str_len) ostream))
  (cl:map cl:nil #'(cl:lambda (c) (cl:write-byte (cl:char-code c) ostream)) (cl:slot-value msg 'file_path))
)
(cl:defmethod roslisp-msg-protocol:deserialize ((msg <SaveRoute-response>) istream)
  "Deserializes a message object of type '<SaveRoute-response>"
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
      (cl:setf (cl:slot-value msg 'file_path) (cl:make-string __ros_str_len))
      (cl:dotimes (__ros_str_idx __ros_str_len msg)
        (cl:setf (cl:char (cl:slot-value msg 'file_path) __ros_str_idx) (cl:code-char (cl:read-byte istream)))))
  msg
)
(cl:defmethod roslisp-msg-protocol:ros-datatype ((msg (cl:eql '<SaveRoute-response>)))
  "Returns string type for a service object of type '<SaveRoute-response>"
  "safepro_task_manager/SaveRouteResponse")
(cl:defmethod roslisp-msg-protocol:ros-datatype ((msg (cl:eql 'SaveRoute-response)))
  "Returns string type for a service object of type 'SaveRoute-response"
  "safepro_task_manager/SaveRouteResponse")
(cl:defmethod roslisp-msg-protocol:md5sum ((type (cl:eql '<SaveRoute-response>)))
  "Returns md5sum for a message object of type '<SaveRoute-response>"
  "cac991233b74f204d5c595842d6ee01e")
(cl:defmethod roslisp-msg-protocol:md5sum ((type (cl:eql 'SaveRoute-response)))
  "Returns md5sum for a message object of type 'SaveRoute-response"
  "cac991233b74f204d5c595842d6ee01e")
(cl:defmethod roslisp-msg-protocol:message-definition ((type (cl:eql '<SaveRoute-response>)))
  "Returns full string definition for message of type '<SaveRoute-response>"
  (cl:format cl:nil "bool success~%string message~%string file_path~%~%~%~%"))
(cl:defmethod roslisp-msg-protocol:message-definition ((type (cl:eql 'SaveRoute-response)))
  "Returns full string definition for message of type 'SaveRoute-response"
  (cl:format cl:nil "bool success~%string message~%string file_path~%~%~%~%"))
(cl:defmethod roslisp-msg-protocol:serialization-length ((msg <SaveRoute-response>))
  (cl:+ 0
     1
     4 (cl:length (cl:slot-value msg 'message))
     4 (cl:length (cl:slot-value msg 'file_path))
))
(cl:defmethod roslisp-msg-protocol:ros-message-to-list ((msg <SaveRoute-response>))
  "Converts a ROS message object to a list"
  (cl:list 'SaveRoute-response
    (cl:cons ':success (success msg))
    (cl:cons ':message (message msg))
    (cl:cons ':file_path (file_path msg))
))
(cl:defmethod roslisp-msg-protocol:service-request-type ((msg (cl:eql 'SaveRoute)))
  'SaveRoute-request)
(cl:defmethod roslisp-msg-protocol:service-response-type ((msg (cl:eql 'SaveRoute)))
  'SaveRoute-response)
(cl:defmethod roslisp-msg-protocol:ros-datatype ((msg (cl:eql 'SaveRoute)))
  "Returns string type for a service object of type '<SaveRoute>"
  "safepro_task_manager/SaveRoute")