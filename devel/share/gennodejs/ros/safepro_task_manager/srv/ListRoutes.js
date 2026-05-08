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

class ListRoutesRequest {
  constructor(initObj={}) {
    if (initObj === null) {
      // initObj === null is a special case for deserialization where we don't initialize fields
      this.map_name = null;
    }
    else {
      if (initObj.hasOwnProperty('map_name')) {
        this.map_name = initObj.map_name
      }
      else {
        this.map_name = '';
      }
    }
  }

  static serialize(obj, buffer, bufferOffset) {
    // Serializes a message object of type ListRoutesRequest
    // Serialize message field [map_name]
    bufferOffset = _serializer.string(obj.map_name, buffer, bufferOffset);
    return bufferOffset;
  }

  static deserialize(buffer, bufferOffset=[0]) {
    //deserializes a message object of type ListRoutesRequest
    let len;
    let data = new ListRoutesRequest(null);
    // Deserialize message field [map_name]
    data.map_name = _deserializer.string(buffer, bufferOffset);
    return data;
  }

  static getMessageSize(object) {
    let length = 0;
    length += object.map_name.length;
    return length + 4;
  }

  static datatype() {
    // Returns string type for a service object
    return 'safepro_task_manager/ListRoutesRequest';
  }

  static md5sum() {
    //Returns md5sum for a message object
    return '25e928a2d4ff388c294895b7af935978';
  }

  static messageDefinition() {
    // Returns full string definition for message
    return `
    string map_name
    
    `;
  }

  static Resolve(msg) {
    // deep-construct a valid message object instance of whatever was passed in
    if (typeof msg !== 'object' || msg === null) {
      msg = {};
    }
    const resolved = new ListRoutesRequest(null);
    if (msg.map_name !== undefined) {
      resolved.map_name = msg.map_name;
    }
    else {
      resolved.map_name = ''
    }

    return resolved;
    }
};

class ListRoutesResponse {
  constructor(initObj={}) {
    if (initObj === null) {
      // initObj === null is a special case for deserialization where we don't initialize fields
      this.success = null;
      this.route_names = null;
      this.route_jsons = null;
    }
    else {
      if (initObj.hasOwnProperty('success')) {
        this.success = initObj.success
      }
      else {
        this.success = false;
      }
      if (initObj.hasOwnProperty('route_names')) {
        this.route_names = initObj.route_names
      }
      else {
        this.route_names = [];
      }
      if (initObj.hasOwnProperty('route_jsons')) {
        this.route_jsons = initObj.route_jsons
      }
      else {
        this.route_jsons = [];
      }
    }
  }

  static serialize(obj, buffer, bufferOffset) {
    // Serializes a message object of type ListRoutesResponse
    // Serialize message field [success]
    bufferOffset = _serializer.bool(obj.success, buffer, bufferOffset);
    // Serialize message field [route_names]
    bufferOffset = _arraySerializer.string(obj.route_names, buffer, bufferOffset, null);
    // Serialize message field [route_jsons]
    bufferOffset = _arraySerializer.string(obj.route_jsons, buffer, bufferOffset, null);
    return bufferOffset;
  }

  static deserialize(buffer, bufferOffset=[0]) {
    //deserializes a message object of type ListRoutesResponse
    let len;
    let data = new ListRoutesResponse(null);
    // Deserialize message field [success]
    data.success = _deserializer.bool(buffer, bufferOffset);
    // Deserialize message field [route_names]
    data.route_names = _arrayDeserializer.string(buffer, bufferOffset, null)
    // Deserialize message field [route_jsons]
    data.route_jsons = _arrayDeserializer.string(buffer, bufferOffset, null)
    return data;
  }

  static getMessageSize(object) {
    let length = 0;
    object.route_names.forEach((val) => {
      length += 4 + val.length;
    });
    object.route_jsons.forEach((val) => {
      length += 4 + val.length;
    });
    return length + 9;
  }

  static datatype() {
    // Returns string type for a service object
    return 'safepro_task_manager/ListRoutesResponse';
  }

  static md5sum() {
    //Returns md5sum for a message object
    return '2513b3bbef8d2178eb14c204b3acd937';
  }

  static messageDefinition() {
    // Returns full string definition for message
    return `
    bool success
    string[] route_names
    string[] route_jsons
    
    
    `;
  }

  static Resolve(msg) {
    // deep-construct a valid message object instance of whatever was passed in
    if (typeof msg !== 'object' || msg === null) {
      msg = {};
    }
    const resolved = new ListRoutesResponse(null);
    if (msg.success !== undefined) {
      resolved.success = msg.success;
    }
    else {
      resolved.success = false
    }

    if (msg.route_names !== undefined) {
      resolved.route_names = msg.route_names;
    }
    else {
      resolved.route_names = []
    }

    if (msg.route_jsons !== undefined) {
      resolved.route_jsons = msg.route_jsons;
    }
    else {
      resolved.route_jsons = []
    }

    return resolved;
    }
};

module.exports = {
  Request: ListRoutesRequest,
  Response: ListRoutesResponse,
  md5sum() { return '769677f2f04741cb4f6091705d0dda6f'; },
  datatype() { return 'safepro_task_manager/ListRoutes'; }
};
