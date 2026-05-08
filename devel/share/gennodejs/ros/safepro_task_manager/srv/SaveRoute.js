// Auto-generated. Do not edit!

// (in-package safepro_task_manager.srv)


"use strict";

const _serializer = _ros_msg_utils.Serialize;
const _arraySerializer = _serializer.Array;
const _deserializer = _ros_msg_utils.Deserialize;
const _arrayDeserializer = _deserializer.Array;
const _finder = _ros_msg_utils.Find;
const _getByteLength = _ros_msg_utils.getByteLength;

//-----------------------------------------------------------


//-----------------------------------------------------------

class SaveRouteRequest {
  constructor(initObj={}) {
    if (initObj === null) {
      // initObj === null is a special case for deserialization where we don't initialize fields
      this.map_name = null;
      this.route_name = null;
      this.route_json = null;
    }
    else {
      if (initObj.hasOwnProperty('map_name')) {
        this.map_name = initObj.map_name
      }
      else {
        this.map_name = '';
      }
      if (initObj.hasOwnProperty('route_name')) {
        this.route_name = initObj.route_name
      }
      else {
        this.route_name = '';
      }
      if (initObj.hasOwnProperty('route_json')) {
        this.route_json = initObj.route_json
      }
      else {
        this.route_json = '';
      }
    }
  }

  static serialize(obj, buffer, bufferOffset) {
    // Serializes a message object of type SaveRouteRequest
    // Serialize message field [map_name]
    bufferOffset = _serializer.string(obj.map_name, buffer, bufferOffset);
    // Serialize message field [route_name]
    bufferOffset = _serializer.string(obj.route_name, buffer, bufferOffset);
    // Serialize message field [route_json]
    bufferOffset = _serializer.string(obj.route_json, buffer, bufferOffset);
    return bufferOffset;
  }

  static deserialize(buffer, bufferOffset=[0]) {
    //deserializes a message object of type SaveRouteRequest
    let len;
    let data = new SaveRouteRequest(null);
    // Deserialize message field [map_name]
    data.map_name = _deserializer.string(buffer, bufferOffset);
    // Deserialize message field [route_name]
    data.route_name = _deserializer.string(buffer, bufferOffset);
    // Deserialize message field [route_json]
    data.route_json = _deserializer.string(buffer, bufferOffset);
    return data;
  }

  static getMessageSize(object) {
    let length = 0;
    length += object.map_name.length;
    length += object.route_name.length;
    length += object.route_json.length;
    return length + 12;
  }

  static datatype() {
    // Returns string type for a service object
    return 'safepro_task_manager/SaveRouteRequest';
  }

  static md5sum() {
    //Returns md5sum for a message object
    return 'c7591f886ea1179a7583aa339b399aee';
  }

  static messageDefinition() {
    // Returns full string definition for message
    return `
    string map_name
    string route_name
    string route_json
    
    `;
  }

  static Resolve(msg) {
    // deep-construct a valid message object instance of whatever was passed in
    if (typeof msg !== 'object' || msg === null) {
      msg = {};
    }
    const resolved = new SaveRouteRequest(null);
    if (msg.map_name !== undefined) {
      resolved.map_name = msg.map_name;
    }
    else {
      resolved.map_name = ''
    }

    if (msg.route_name !== undefined) {
      resolved.route_name = msg.route_name;
    }
    else {
      resolved.route_name = ''
    }

    if (msg.route_json !== undefined) {
      resolved.route_json = msg.route_json;
    }
    else {
      resolved.route_json = ''
    }

    return resolved;
    }
};

class SaveRouteResponse {
  constructor(initObj={}) {
    if (initObj === null) {
      // initObj === null is a special case for deserialization where we don't initialize fields
      this.success = null;
      this.message = null;
      this.file_path = null;
    }
    else {
      if (initObj.hasOwnProperty('success')) {
        this.success = initObj.success
      }
      else {
        this.success = false;
      }
      if (initObj.hasOwnProperty('message')) {
        this.message = initObj.message
      }
      else {
        this.message = '';
      }
      if (initObj.hasOwnProperty('file_path')) {
        this.file_path = initObj.file_path
      }
      else {
        this.file_path = '';
      }
    }
  }

  static serialize(obj, buffer, bufferOffset) {
    // Serializes a message object of type SaveRouteResponse
    // Serialize message field [success]
    bufferOffset = _serializer.bool(obj.success, buffer, bufferOffset);
    // Serialize message field [message]
    bufferOffset = _serializer.string(obj.message, buffer, bufferOffset);
    // Serialize message field [file_path]
    bufferOffset = _serializer.string(obj.file_path, buffer, bufferOffset);
    return bufferOffset;
  }

  static deserialize(buffer, bufferOffset=[0]) {
    //deserializes a message object of type SaveRouteResponse
    let len;
    let data = new SaveRouteResponse(null);
    // Deserialize message field [success]
    data.success = _deserializer.bool(buffer, bufferOffset);
    // Deserialize message field [message]
    data.message = _deserializer.string(buffer, bufferOffset);
    // Deserialize message field [file_path]
    data.file_path = _deserializer.string(buffer, bufferOffset);
    return data;
  }

  static getMessageSize(object) {
    let length = 0;
    length += object.message.length;
    length += object.file_path.length;
    return length + 9;
  }

  static datatype() {
    // Returns string type for a service object
    return 'safepro_task_manager/SaveRouteResponse';
  }

  static md5sum() {
    //Returns md5sum for a message object
    return '15e9795cc19328747cb761385c9f79f4';
  }

  static messageDefinition() {
    // Returns full string definition for message
    return `
    bool success
    string message
    string file_path
    
    
    `;
  }

  static Resolve(msg) {
    // deep-construct a valid message object instance of whatever was passed in
    if (typeof msg !== 'object' || msg === null) {
      msg = {};
    }
    const resolved = new SaveRouteResponse(null);
    if (msg.success !== undefined) {
      resolved.success = msg.success;
    }
    else {
      resolved.success = false
    }

    if (msg.message !== undefined) {
      resolved.message = msg.message;
    }
    else {
      resolved.message = ''
    }

    if (msg.file_path !== undefined) {
      resolved.file_path = msg.file_path;
    }
    else {
      resolved.file_path = ''
    }

    return resolved;
    }
};

module.exports = {
  Request: SaveRouteRequest,
  Response: SaveRouteResponse,
  md5sum() { return 'cac991233b74f204d5c595842d6ee01e'; },
  datatype() { return 'safepro_task_manager/SaveRoute'; }
};
