"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// src/server.ts
var import_mcp = require("@modelcontextprotocol/sdk/server/mcp.js");
var import_stdio = require("@modelcontextprotocol/sdk/server/stdio.js");
var import_zod = require("zod");

// src/api.ts
var import_axios = __toESM(require("axios"), 1);
var crypto = __toESM(require("crypto"), 1);
var import_path = __toESM(require("path"), 1);
var import_fs = __toESM(require("fs"), 1);
var import_crc32 = __toESM(require("crc32"), 1);

// src/utils/a_bogus.ts
function rc4_encrypt(plaintext, key) {
  const s = [];
  for (let i2 = 0; i2 < 256; i2++) {
    s[i2] = i2;
  }
  let j = 0;
  for (let i2 = 0; i2 < 256; i2++) {
    j = (j + s[i2] + key.charCodeAt(i2 % key.length)) % 256;
    [s[i2], s[j]] = [s[j], s[i2]];
  }
  let i = 0;
  j = 0;
  const cipher = [];
  for (let k = 0; k < plaintext.length; k++) {
    i = (i + 1) % 256;
    j = (j + s[i]) % 256;
    [s[i], s[j]] = [s[j], s[i]];
    const t = (s[i] + s[j]) % 256;
    cipher.push(String.fromCharCode(s[t] ^ plaintext.charCodeAt(k)));
  }
  return cipher.join("");
}
function le(e, r) {
  r %= 32;
  return (e << r | e >>> 32 - r) >>> 0;
}
function de(e) {
  if (0 <= e && e < 16) return 2043430169;
  if (16 <= e && e < 64) return 2055708042;
  console.error("invalid j for constant Tj");
  return void 0;
}
function pe(e, r, t, n) {
  if (0 <= e && e < 16) return (r ^ t ^ n) >>> 0;
  if (16 <= e && e < 64) return (r & t | r & n | t & n) >>> 0;
  console.error("invalid j for bool function FF");
  return 0;
}
function he(e, r, t, n) {
  if (0 <= e && e < 16) return (r ^ t ^ n) >>> 0;
  if (16 <= e && e < 64) return (r & t | ~r & n) >>> 0;
  console.error("invalid j for bool function GG");
  return 0;
}
function reset() {
  this.reg[0] = 1937774191;
  this.reg[1] = 1226093241;
  this.reg[2] = 388252375;
  this.reg[3] = 3666478592;
  this.reg[4] = 2842636476;
  this.reg[5] = 372324522;
  this.reg[6] = 3817729613;
  this.reg[7] = 2969243214;
  this.chunk = [];
  this.size = 0;
}
function write(e) {
  const a = typeof e === "string" ? (() => {
    let n = encodeURIComponent(e).replace(/%([0-9A-F]{2})/g, (_, r) => String.fromCharCode(parseInt(r, 16)));
    const arr = new Array(n.length);
    Array.prototype.forEach.call(n, (ch, idx) => {
      arr[idx] = ch.charCodeAt(0);
    });
    return arr;
  })() : e;
  this.size += a.length;
  let f = 64 - this.chunk.length;
  if (a.length < f) {
    this.chunk = this.chunk.concat(a);
  } else {
    this.chunk = this.chunk.concat(a.slice(0, f));
    while (this.chunk.length >= 64) {
      this._compress(this.chunk);
      if (f < a.length) {
        this.chunk = a.slice(f, Math.min(f + 64, a.length));
      } else {
        this.chunk = [];
      }
      f += 64;
    }
  }
}
function se(str, len, pad) {
  return pad.repeat(len - str.length) + str;
}
function sum(e, t) {
  if (e) {
    this.reset();
    this.write(e);
  }
  this._fill();
  for (let f = 0; f < this.chunk.length; f += 64) {
    this._compress(this.chunk.slice(f, f + 64));
  }
  let i = null;
  if (t === "hex") {
    i = "";
    for (let f = 0; f < 8; f++) {
      i += se(this.reg[f].toString(16), 8, "0");
    }
  } else {
    i = new Array(32);
    for (let f = 0; f < 8; f++) {
      let c = this.reg[f];
      i[4 * f + 3] = (255 & c) >>> 0;
      c >>>= 8;
      i[4 * f + 2] = (255 & c) >>> 0;
      c >>>= 8;
      i[4 * f + 1] = (255 & c) >>> 0;
      c >>>= 8;
      i[4 * f] = (255 & c) >>> 0;
    }
  }
  this.reset();
  return i;
}
function _compress(t) {
  if (t.length < 64) {
    console.error("compress error: not enough data");
  } else {
    const f = (() => {
      const r = new Array(132);
      for (let idx = 0; idx < 16; idx++) {
        r[idx] = idx * 4 < t.length ? t[idx * 4] << 24 : 0;
        r[idx] |= idx * 4 + 1 < t.length ? t[idx * 4 + 1] << 16 : 0;
        r[idx] |= idx * 4 + 2 < t.length ? t[idx * 4 + 2] << 8 : 0;
        r[idx] |= idx * 4 + 3 < t.length ? t[idx * 4 + 3] : 0;
        r[idx] >>>= 0;
      }
      for (let n = 16; n < 68; n++) {
        let a = r[n - 16] ^ r[n - 9] ^ le(r[n - 3], 15);
        a = a ^ le(a, 15) ^ le(a, 23);
        r[n] = (a ^ le(r[n - 13], 7) ^ r[n - 6]) >>> 0;
      }
      for (let n = 0; n < 64; n++) {
        r[n + 68] = (r[n] ^ r[n + 4]) >>> 0;
      }
      return r;
    })();
    const i = this.reg.slice(0);
    for (let c = 0; c < 64; c++) {
      let o = le(i[0], 12) + i[4] + le(de(c), c);
      let s = ((o = le((4294967295 & o) >>> 0, 7)) ^ le(i[0], 12)) >>> 0;
      let u = pe(c, i[0], i[1], i[2]);
      u = (4294967295 & u + i[3] + s + f[c + 68]) >>> 0;
      let b = he(c, i[4], i[5], i[6]);
      b = (4294967295 & b + i[7] + o + f[c]) >>> 0;
      i[3] = i[2];
      i[2] = le(i[1], 9);
      i[1] = i[0];
      i[0] = u;
      i[7] = i[6];
      i[6] = le(i[5], 19);
      i[5] = i[4];
      i[4] = (b ^ le(b, 9) ^ le(b, 17)) >>> 0;
    }
    for (let l = 0; l < 8; l++) {
      this.reg[l] = (this.reg[l] ^ i[l]) >>> 0;
    }
  }
}
function _fill() {
  const a = 8 * this.size;
  let f = this.chunk.push(128) % 64;
  if (64 - f < 8) f -= 64;
  while (f < 56) {
    this.chunk.push(0);
    f++;
  }
  for (let i = 0; i < 4; i++) {
    const c = Math.floor(a / 4294967296);
    this.chunk.push(c >>> 8 * (3 - i) & 255);
  }
  for (let i = 0; i < 4; i++) {
    this.chunk.push(a >>> 8 * (3 - i) & 255);
  }
}
var SM3 = class {
  constructor() {
    this.reset = reset;
    this.write = write;
    this.sum = sum;
    this._compress = _compress;
    this._fill = _fill;
    this.reg = [];
    this.chunk = [];
    this.size = 0;
    this.reset();
  }
};
var s_obj = {
  s0: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=",
  s1: "Dkdpgh4ZKsQB80/Mfvw36XI1R25+WUAlEi7NLboqYTOPuzmFjJnryx9HVGcaStCe=",
  s2: "Dkdpgh4ZKsQB80/Mfvw36XI1R25-WUAlEi7NLboqYTOPuzmFjJnryx9HVGcaStCe=",
  s3: "ckdp1h4ZKsUB80/Mfvw36XIgR25+WQAlEi7NLboqYTOPuzmFjJnryx9HVGDaStCe",
  s4: "Dkdpgh2ZmsQB80/MfvV36XI1R45-WUAlEixNLwoqYTOPuzKFjJnry79HbGcaStCe"
};
function result_encrypt(long_str, num = null) {
  const constant = {
    "0": 16515072,
    "1": 258048,
    "2": 4032,
    "str": num ? s_obj[num] : s_obj["s0"]
  };
  let result = "";
  let lound = 0;
  let long_int = get_long_int(lound, long_str);
  for (let i = 0; i < Math.floor(long_str.length / 3 * 4); i++) {
    if (Math.floor(i / 4) !== lound) {
      lound += 1;
      long_int = get_long_int(lound, long_str);
    }
    let key = i % 4;
    let temp_int;
    switch (key) {
      case 0:
        temp_int = (long_int & constant["0"]) >> 18;
        result += constant["str"].charAt(temp_int);
        break;
      case 1:
        temp_int = (long_int & constant["1"]) >> 12;
        result += constant["str"].charAt(temp_int);
        break;
      case 2:
        temp_int = (long_int & constant["2"]) >> 6;
        result += constant["str"].charAt(temp_int);
        break;
      case 3:
        temp_int = long_int & 63;
        result += constant["str"].charAt(temp_int);
        break;
      default:
        break;
    }
  }
  return result;
}
function get_long_int(round, long_str) {
  round = round * 3;
  return long_str.charCodeAt(round) << 16 | long_str.charCodeAt(round + 1) << 8 | long_str.charCodeAt(round + 2);
}
function gener_random(random, option) {
  return [
    random & 255 & 170 | option[0] & 85,
    // 163
    random & 255 & 85 | option[0] & 170,
    //87
    random >> 8 & 255 & 170 | option[1] & 85,
    //37
    random >> 8 & 255 & 85 | option[1] & 170
    //41
  ];
}
function generate_rc4_bb_str(url_search_params, user_agent, window_env_str, suffix = "cus", Arguments = [0, 1, 14]) {
  const sm3 = new SM3();
  const start_time = Date.now();
  const url_search_params_list = sm3.sum(sm3.sum(url_search_params + suffix));
  const cus = sm3.sum(sm3.sum(suffix));
  const ua = sm3.sum(result_encrypt(rc4_encrypt(user_agent, String.fromCharCode(390625e-8, 1, 14)), "s3"));
  const end_time = Date.now();
  const b = {
    8: 3,
    10: end_time,
    15: {
      "aid": 6383,
      "pageId": 6241,
      "boe": false,
      "ddrt": 7,
      "paths": {
        "include": [{}, {}, {}, {}, {}, {}, {}],
        "exclude": []
      },
      "track": {
        "mode": 0,
        "delay": 300,
        "paths": []
      },
      "dump": true,
      "rpU": ""
    },
    16: start_time,
    18: 44,
    19: [1, 0, 1, 5]
  };
  b[20] = b[16] >> 24 & 255;
  b[21] = b[16] >> 16 & 255;
  b[22] = b[16] >> 8 & 255;
  b[23] = b[16] & 255;
  b[24] = b[16] / 256 / 256 / 256 / 256 >> 0;
  b[25] = b[16] / 256 / 256 / 256 / 256 / 256 >> 0;
  b[26] = Arguments[0] >> 24 & 255;
  b[27] = Arguments[0] >> 16 & 255;
  b[28] = Arguments[0] >> 8 & 255;
  b[29] = Arguments[0] & 255;
  b[30] = Arguments[1] / 256 & 255;
  b[31] = Arguments[1] % 256 & 255;
  b[32] = Arguments[1] >> 24 & 255;
  b[33] = Arguments[1] >> 16 & 255;
  b[34] = Arguments[2] >> 24 & 255;
  b[35] = Arguments[2] >> 16 & 255;
  b[36] = Arguments[2] >> 8 & 255;
  b[37] = Arguments[2] & 255;
  b[38] = url_search_params_list[21];
  b[39] = url_search_params_list[22];
  b[40] = cus[21];
  b[41] = cus[22];
  b[42] = ua[23];
  b[43] = ua[24];
  b[44] = b[10] >> 24 & 255;
  b[45] = b[10] >> 16 & 255;
  b[46] = b[10] >> 8 & 255;
  b[47] = b[10] & 255;
  b[48] = b[8];
  b[49] = b[10] / 256 / 256 / 256 / 256 >> 0;
  b[50] = b[10] / 256 / 256 / 256 / 256 / 256 >> 0;
  b[51] = b[15]["pageId"];
  b[52] = b[15]["pageId"] >> 24 & 255;
  b[53] = b[15]["pageId"] >> 16 & 255;
  b[54] = b[15]["pageId"] >> 8 & 255;
  b[55] = b[15]["pageId"] & 255;
  b[56] = b[15]["aid"];
  b[57] = b[15]["aid"] & 255;
  b[58] = b[15]["aid"] >> 8 & 255;
  b[59] = b[15]["aid"] >> 16 & 255;
  b[60] = b[15]["aid"] >> 24 & 255;
  const window_env_list = [];
  for (let index = 0; index < window_env_str.length; index++) {
    window_env_list.push(window_env_str.charCodeAt(index));
  }
  b[64] = window_env_list.length;
  b[65] = b[64] & 255;
  b[66] = b[64] >> 8 & 255;
  b[69] = [].length;
  b[70] = b[69] & 255;
  b[71] = b[69] >> 8 & 255;
  b[72] = b[18] ^ b[20] ^ b[26] ^ b[30] ^ b[38] ^ b[40] ^ b[42] ^ b[21] ^ b[27] ^ b[31] ^ b[35] ^ b[39] ^ b[41] ^ b[43] ^ b[22] ^ b[28] ^ b[32] ^ b[36] ^ b[23] ^ b[29] ^ b[33] ^ b[37] ^ b[44] ^ b[45] ^ b[46] ^ b[47] ^ b[48] ^ b[49] ^ b[50] ^ b[24] ^ b[25] ^ b[52] ^ b[53] ^ b[54] ^ b[55] ^ b[57] ^ b[58] ^ b[59] ^ b[60] ^ b[65] ^ b[66] ^ b[70] ^ b[71];
  let bb = [
    b[18],
    b[20],
    b[52],
    b[26],
    b[30],
    b[34],
    b[58],
    b[38],
    b[40],
    b[53],
    b[42],
    b[21],
    b[27],
    b[54],
    b[55],
    b[31],
    b[35],
    b[57],
    b[39],
    b[41],
    b[43],
    b[22],
    b[28],
    b[32],
    b[60],
    b[36],
    b[23],
    b[29],
    b[33],
    b[37],
    b[44],
    b[45],
    b[59],
    b[46],
    b[47],
    b[48],
    b[49],
    b[50],
    b[24],
    b[25],
    b[65],
    b[66],
    b[70],
    b[71]
  ];
  bb = bb.concat(window_env_list).concat(b[72]);
  return rc4_encrypt(String.fromCharCode(...bb), String.fromCharCode(121));
}
function generate_random_str() {
  let random_str_list = [];
  random_str_list = random_str_list.concat(gener_random(Math.random() * 1e4, [3, 45]));
  random_str_list = random_str_list.concat(gener_random(Math.random() * 1e4, [1, 0]));
  random_str_list = random_str_list.concat(gener_random(Math.random() * 1e4, [1, 5]));
  return String.fromCharCode(...random_str_list);
}
function generate_a_bogus(url_search_params, user_agent) {
  const result_str = generate_random_str() + generate_rc4_bb_str(
    url_search_params,
    user_agent,
    "1536|747|1536|834|0|30|0|0|1536|834|1536|864|1525|747|24|24|Win32"
  );
  return result_encrypt(result_str, "s4") + "=";
}

// src/utils/index.ts
var import_uuid = require("uuid");
function toUrlParams(obj) {
  const params = new URLSearchParams();
  Object.entries(obj).forEach(([key, value]) => {
    if (value !== void 0 && value !== null) {
      if (Array.isArray(value)) {
        value.forEach((v) => params.append(key, String(v)));
      } else {
        params.append(key, String(value));
      }
    }
  });
  return params.toString();
}
var generateMsToken = (randomlength = 128) => {
  const baseStr = "ABCDEFGHIGKLMNOPQRSTUVWXYZabcdefghigklmnopqrstuvwxyz0123456789=";
  let random_str = "";
  const length = baseStr.length - 1;
  for (let i = 0; i < randomlength; i++) {
    random_str += baseStr[Math.floor(Math.random() * length)];
  }
  return random_str;
};
var generateUuid = () => {
  return (0, import_uuid.v4)();
};
var jsonEncode = (obj) => {
  return JSON.stringify(obj);
};
var urlEncode = (str) => {
  return encodeURI(str);
};
var unixTimestamp = () => {
  return parseInt(`${Date.now() / 1e3}`);
};

// src/api.ts
var MODEL_MAP = {
  // image - new models (Seedream)
  "jimeng-5.0": "high_aes_general_v50",
  "jimeng-4.6": "high_aes_general_v42",
  "jimeng-4.5": "high_aes_general_v40l",
  "jimeng-4.1": "high_aes_general_v41",
  "jimeng-4.0": "high_aes_general_v40",
  "jimeng-3.1": "high_aes_general_v30l_art_fangzhou:general_v3.0_18b",
  "jimeng-3.0": "high_aes_general_v30l:general_v3.0_18b",
  // image - legacy models
  "jimeng-2.1": "high_aes_general_v21_L:general_v2.1_L",
  "jimeng-2.0-pro": "high_aes_general_v20_L:general_v2.0_L",
  "jimeng-2.0": "high_aes_general_v20:general_v2.0",
  "jimeng-1.4": "high_aes_general_v14:general_v1.4",
  "jimeng-xl-pro": "text2img_xl_sft",
  // video - new models (Seedance)
  "jimeng-video-seedance-2.0": "dreamina_seedance_40_pro",
  "jimeng-video-seedance-2.0-fast": "dreamina_seedance_40",
  "jimeng-video-3.5-pro": "dreamina_ic_generate_video_model_vgfm_3.5_pro",
  "jimeng-video-3.0-pro": "dreamina_ic_generate_video_model_vgfm_3.0_pro",
  "jimeng-video-3.0-fast": "dreamina_ic_generate_video_model_vgfm_3.0_fast",
  "jimeng-video-3.0": "dreamina_ic_generate_video_model_vgfm_3.0",
  // video - Seedance 2.5 系列（内部代号 45，实测可用）
  "jimeng-video-seedance-2.5-flash": "dreamina_seedance_45_flash",
  "jimeng-video-seedance-2.5": "dreamina_seedance_45_pro",
  "jimeng-video-seedance-2.5-pro": "dreamina_seedance_45_pro",
  "jimeng-video-seedance-2.5-draft": "dreamina_seedance_45_pro_draft",
  "jimeng-video-seedance-2.5-recast": "dreamina_seedance_45_pro_recast",
  "jimeng-video-seedance-2.0-mini": "dreamina_seedance_40_mini",
  // video - legacy aliases
  "jimeng-video-2.0": "dreamina_seedance_40",
  "jimeng-video-2.0-pro": "dreamina_seedance_40_pro"
};
var DEFAULT_MODEL = "jimeng-5.0";
var DEFAULT_VIDEO_MODEL = "jimeng-video-3.0-fast";
var DEFAULT_BLEND_MODEL = "jimeng-3.0";
var DRAFT_VERSION = "3.0.2";
var DEFAULT_ASSISTANT_ID = "513695";
var WEB_ID = Math.random() * 1e18 + 7e18;
var USER_ID = generateUuid().replace(/-/g, "");
var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
function generateCookie(refreshToken) {
  return [
    `_tea_web_id=${WEB_ID}`,
    `is_staff_user=false`,
    `store-region=cn-gd`,
    `store-region-src=uid`,
    `sid_guard=${refreshToken}%7C${unixTimestamp()}%7C5184000%7CMon%2C+03-Feb-2025+08%3A17%3A09+GMT`,
    `uid_tt=${USER_ID}`,
    `uid_tt_ss=${USER_ID}`,
    `sid_tt=${refreshToken}`,
    `sessionid=${refreshToken}`,
    `sessionid_ss=${refreshToken}`,
    `sid_tt=${refreshToken}`
  ].join("; ");
}
var JimengApiClient = class {
  constructor() {
    this.tokenIndex = 0;
    this.getUploadImageProofUrl = "https://imagex.bytedanceapi.com/";
    const raw = process.env.JIMENG_API_TOKEN || "";
    if (!raw) {
      throw new Error("JIMENG_API_TOKEN \u73AF\u5883\u53D8\u91CF\u672A\u8BBE\u7F6E");
    }
    this.tokens = raw.split(",").map((t) => t.trim()).filter(Boolean);
    if (this.tokens.length === 0) {
      throw new Error("JIMENG_API_TOKEN \u672A\u914D\u7F6E\u6709\u6548\u7684 token");
    }
  }
  get refreshToken() {
    return this.tokens[this.tokenIndex];
  }
  nextToken() {
    this.tokens.splice(this.tokenIndex, 1);
    if (this.tokens.length > 0) {
      this.tokenIndex = this.tokenIndex % this.tokens.length;
    }
  }
  /**
   * 获取模型映射
   * @param model 模型名称
   * @returns 映射后的模型名称
   */
  getModel(model) {
    return MODEL_MAP[model] || model || MODEL_MAP[DEFAULT_MODEL];
  }
  /**
   * 发送请求到即梦API
   * @param method 请求方法
   * @param path 请求路径
   * @param data 请求数据
   * @param params 请求参数
   * @param headers 请求头
   * @returns 响应结果
   */
  async request(method, path2, data = {}, params = {}, headers = {}) {
    const baseUrl = "https://jimeng.jianying.com";
    const url = path2.includes("https://") ? path2 : `${baseUrl}${path2}`;
    const FAKE_HEADERS = {
      Accept: "application/json, text/plain, */*",
      "Accept-Encoding": "gzip, deflate, br, zstd",
      "Accept-language": "zh-CN,zh;q=0.9",
      "Cache-control": "no-cache",
      "Last-event-id": "undefined",
      Appid: DEFAULT_ASSISTANT_ID,
      Appvr: "5.8.0",
      Origin: "https://jimeng.jianying.com",
      Pragma: "no-cache",
      Priority: "u=1, i",
      Referer: "https://jimeng.jianying.com",
      Pf: "7",
      "Sec-Ch-Ua": '"Google Chrome";v="131", "Chromium";v="131", "Not_A Brand";v="24"',
      "Sec-Ch-Ua-Mobile": "?0",
      "Sec-Ch-Ua-Platform": '"Windows"',
      "Sec-Fetch-Dest": "empty",
      "Sec-Fetch-Mode": "cors",
      "Sec-Fetch-Site": "same-origin",
      "User-Agent": UA
    };
    const requestHeaders = {
      ...FAKE_HEADERS,
      "Cookie": generateCookie(this.refreshToken),
      ...headers
    };
    try {
      const response = await (0, import_axios.default)({
        method: method.toLowerCase(),
        url,
        data: method.toUpperCase() !== "GET" ? data : void 0,
        params: method.toUpperCase() === "GET" ? { ...data, ...params } : params,
        headers: requestHeaders,
        timeout: 6e4
      });
      return response.data;
    } catch (error) {
      if (import_axios.default.isAxiosError(error) && error.response) {
        throw new Error(`\u5373\u68A6API\u8BF7\u6C42\u9519\u8BEF: ${JSON.stringify(error.response.data)}`);
      } else {
        throw new Error(`\u5373\u68A6API\u8BF7\u6C42\u5931\u8D25: ${error}`);
      }
    }
  }
  /**
   * 获取积分信息
   * @returns 积分信息
   */
  async getCredit() {
    const result = await this.request(
      "POST",
      "/commerce/v1/benefits/user_credit",
      {},
      {},
      { "Referer": "https://jimeng.jianying.com/ai-tool/image/generate" }
    );
    const credit = result.credit || {};
    const giftCredit = credit.gift_credit || 0;
    const purchaseCredit = credit.purchase_credit || 0;
    const vipCredit = credit.vip_credit || 0;
    return {
      giftCredit,
      purchaseCredit,
      vipCredit,
      totalCredit: giftCredit + purchaseCredit + vipCredit
    };
  }
  /**
   * 领取积分
   */
  async receiveCredit() {
    const credit = await this.request(
      "POST",
      "/commerce/v1/benefits/credit_receive",
      { "time_zone": "Asia/Shanghai" },
      {},
      { "Referer": "https://jimeng.jianying.com/ai-tool/image/generate" }
    );
    console.log("\u9886\u53D6\u79EF\u5206", credit);
  }
  /**
   * 即梦AI图像生成
   * @param params 图像生成参数
   * @returns 生成的图像URL列表
   */
  async generateImage(params) {
    if (!params.prompt || typeof params.prompt !== "string") {
      throw new Error("prompt\u5FC5\u987B\u662F\u975E\u7A7A\u5B57\u7B26\u4E32");
    }
    const hasFilePath = params == null ? void 0 : params.filePath;
    let uploadID = null;
    if (params == null ? void 0 : params.filePath) {
      uploadID = await this.uploadCoverFile(params.filePath);
    }
    const modelName = hasFilePath ? DEFAULT_BLEND_MODEL : params.model || DEFAULT_MODEL;
    const actualModel = this.getModel(modelName);
    const componentId = generateUuid();
    const rqParams = {
      "babi_param": urlEncode(jsonEncode({
        "scenario": "image_video_generation",
        "feature_key": hasFilePath ? "to_image_referenceimage_generate" : "aigc_to_image",
        "feature_entrance": "to_image",
        "feature_entrance_detail": hasFilePath ? "to_image-referenceimage-byte_edit" : `to_image-${actualModel}`
      })),
      "aid": parseInt(DEFAULT_ASSISTANT_ID),
      "device_platform": "web",
      "region": "CN",
      "web_id": WEB_ID
    };
    let abilities = {};
    if (hasFilePath) {
      abilities = {
        "blend": {
          "type": "",
          "id": generateUuid(),
          "min_features": [],
          "core_param": {
            "type": "",
            "id": generateUuid(),
            "model": actualModel,
            "prompt": params.prompt + "##",
            "sample_strength": params.sample_strength || 0.5,
            "image_ratio": 1,
            "large_image_info": {
              "type": "",
              "id": generateUuid(),
              "height": 1360,
              "width": 1360,
              "resolution_type": "1k"
            }
          },
          "ability_list": [
            {
              "type": "",
              "id": generateUuid(),
              "name": "byte_edit",
              "image_uri_list": [
                uploadID
              ],
              "image_list": [
                {
                  "type": "image",
                  "id": generateUuid(),
                  "source_from": "upload",
                  "platform_type": 1,
                  "name": "",
                  "image_uri": uploadID,
                  "width": 0,
                  "height": 0,
                  "format": "",
                  "uri": uploadID
                }
              ],
              "strength": 0.5
            }
          ],
          "history_option": {
            "type": "",
            "id": generateUuid()
          },
          "prompt_placeholder_info_list": [
            {
              "type": "",
              "id": generateUuid(),
              "ability_index": 0
            }
          ],
          "postedit_param": {
            "type": "",
            "id": generateUuid(),
            "generate_type": 0
          }
        }
      };
    } else {
      abilities = {
        "generate": {
          "type": "",
          "id": generateUuid(),
          "core_param": {
            "type": "",
            "id": generateUuid(),
            "model": actualModel,
            "prompt": params.prompt,
            "negative_prompt": params.negative_prompt || "",
            "seed": Math.floor(Math.random() * 1e8) + 25e8,
            "sample_strength": params.sample_strength || 0.5,
            "image_ratio": 1,
            "large_image_info": {
              "type": "",
              "id": generateUuid(),
              "height": params.height || 1024,
              "width": params.width || 1024,
              "resolution_type": "1k"
            }
          },
          "history_option": {
            "type": "",
            "id": generateUuid()
          }
        }
      };
    }
    let submitId = generateUuid();
    const rqData = {
      "extend": {
        "root_model": actualModel,
        "template_id": ""
      },
      "submit_id": submitId,
      "metrics_extra": hasFilePath ? void 0 : jsonEncode({
        "templateId": "",
        "generateCount": 1,
        "promptSource": "custom",
        "templateSource": "",
        "lastRequestId": "",
        "originRequestId": "",
        "enterFrom": "click",
        "position": "page_bottom_box"
      }),
      "draft_content": jsonEncode({
        "type": "draft",
        "id": generateUuid(),
        "min_version": DRAFT_VERSION,
        "is_from_tsn": true,
        "version": "3.2.2",
        "main_component_id": componentId,
        "component_list": [{
          "type": "image_base_component",
          "id": componentId,
          "min_version": DRAFT_VERSION,
          "metadata": {
            "type": "",
            "id": generateUuid(),
            "created_platform": 3,
            "created_platform_version": "",
            "created_time_in_ms": Date.now(),
            "created_did": ""
          },
          "generate_type": hasFilePath ? "blend" : "generate",
          "aigc_mode": "workbench",
          "abilities": {
            "type": "",
            "id": generateUuid(),
            ...abilities
          }
        }]
      })
    };
    let generateResult;
    while (this.tokens.length > 0) {
      const creditInfo = await this.getCredit();
      if (creditInfo.totalCredit <= 0) {
        await this.receiveCredit();
      }
      generateResult = await this.request(
        "POST",
        "/mweb/v1/aigc_draft/generate",
        rqData,
        rqParams
      );
      if ((generateResult == null ? void 0 : generateResult.ret) === "1006") {
        console.log(`Token [${this.tokenIndex + 1}/${this.tokens.length}] \u79EF\u5206\u4E0D\u8DB3\uFF0C\u79FB\u9664\u5E76\u5207\u6362\u4E0B\u4E00\u4E2AToken\u91CD\u8BD5`);
        this.nextToken();
        if (this.tokens.length === 0) break;
        submitId = generateUuid();
        rqData.submit_id = submitId;
        continue;
      }
      break;
    }
    if (!generateResult || (generateResult == null ? void 0 : generateResult.ret) === "1006") {
      throw new Error("\u6240\u6709Token\u79EF\u5206\u4E0D\u8DB3\u6216\u6CA1\u6709\u76F8\u5173\u6743\u76CA");
    }
    const itemList = await this.pollResultWithHistory(generateResult, submitId);
    const resultList = (itemList || []).map((item) => {
      var _a, _b, _c, _d;
      const imageUrl = ((_c = (_b = (_a = item == null ? void 0 : item.image) == null ? void 0 : _a.large_images) == null ? void 0 : _b[0]) == null ? void 0 : _c.image_url) || ((_d = item == null ? void 0 : item.common_attr) == null ? void 0 : _d.cover_url);
      return imageUrl;
    }).filter(Boolean);
    console.log("\u751F\u6210\u56FE\u7247\u7ED3\u679C:", resultList);
    return resultList;
  }
  async pollResultWithHistory(result, submitId) {
    var _a;
    if (!submitId) {
      if (result == null ? void 0 : result.errmsg) {
        throw new Error(result.errmsg);
      } else {
        throw new Error("\u8BB0\u5F55ID\u4E0D\u5B58\u5728");
      }
    }
    let status = 20;
    let failCode = null;
    let itemList = [];
    const POLL_MAX = 300;
    let pollCount = 0;
    const DONE_STATUS = /* @__PURE__ */ new Set([10, 50]);
    while (status !== 30 && pollCount < POLL_MAX) {
      pollCount++;
      const waitMs = status === 42 || status === 45 ? 1e4 : 2e3;
      await new Promise((resolve) => setTimeout(resolve, waitMs));
      const result2 = await this.request(
        "POST",
        "/mweb/v1/get_history_by_ids",
        {
          "submit_ids": [submitId]
        }
      );
      const record = (_a = result2 == null ? void 0 : result2.data) == null ? void 0 : _a[submitId];
      if (!record) {
        throw new Error("\u8BB0\u5F55\u4E0D\u5B58\u5728");
      }
      status = record.status;
      failCode = record.fail_code;
      if (status === 30) {
        if (failCode === "2038") {
          throw new Error("\u5185\u5BB9\u88AB\u8FC7\u6EE4");
        }
        throw new Error("\u751F\u6210\u5931\u8D25");
      }
      if (record.item_list && record.item_list.length > 0) {
        return record.item_list;
      }
      if (DONE_STATUS.has(status)) {
        console.log("\u4EFB\u52A1\u5DF2\u5B8C\u6210\u4F46\u672A\u8FD4\u56DE\u56FE\u7247\uFF0C\u72B6\u6001\u7801:", status);
        break;
      }
      if (![20, 42, 45, 10].includes(status)) {
        console.log("\u8F6E\u8BE2\u7ED3\u675F\uFF0C\u672A\u77E5\u72B6\u6001\u7801:", status);
        break;
      }
    }
    if (pollCount >= POLL_MAX) {
      console.log("\u8F6E\u8BE2\u8D85\u65F6\uFF0C\u4EFB\u52A1\u53EF\u80FD\u4ECD\u5728\u6392\u961F\u6216\u5904\u7406\u4E2D");
    }
    return [];
  }
  /**
  * 获取上传凭证所需Ak和Tk
  */
  async getUploadAuth() {
    return new Promise(async (resolve, reject) => {
      try {
        const authRes = await this.request(
          "POST",
          "/mweb/v1/get_upload_token?aid=513695&da_version=3.2.2&aigc_features=app_lip_sync",
          {
            scene: 2
          },
          {}
        );
        if (!authRes.data) {
          reject(authRes.errmsg ?? "\u83B7\u53D6\u4E0A\u4F20\u51ED\u8BC1\u5931\u8D25,\u8D26\u53F7\u53EF\u80FD\u5DF2\u6389\u7EBF!");
          return;
        }
        resolve(authRes.data);
      } catch (err) {
        console.error("\u83B7\u53D6\u4E0A\u4F20\u51ED\u8BC1\u5931\u8D25:", err);
        reject(err);
      }
    });
  }
  async getFileContent(filePath) {
    try {
      if (filePath.includes("https://") || filePath.includes("http://")) {
        const res = await import_axios.default.get(filePath, { responseType: "arraybuffer" });
        return Buffer.from(res.data);
      } else {
        const absolutePath = import_path.default.resolve(filePath);
        return await import_fs.default.promises.readFile(absolutePath);
      }
    } catch (error) {
      console.error("Failed to read file:", error);
      throw new Error(`\u8BFB\u53D6\u6587\u4EF6\u5931\u8D25: filePath`);
    }
  }
  generateRandomString(length) {
    let result = "";
    const characters = "abcdefghijklmnopqrstuvwxyz0123456789";
    const charactersLength = characters.length;
    for (let i = 0; i < length; i++) {
      result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }
    return result;
  }
  /**
  * 生成请求所需Header
  */
  addHeaders(amzDate, sessionToken, requestBody) {
    const headers = {
      "X-Amz-Date": amzDate,
      "X-Amz-Security-Token": sessionToken
    };
    if (Object.keys(requestBody).length > 0) {
      headers["X-Amz-Content-Sha256"] = crypto.createHash("sha256").update(JSON.stringify(requestBody)).digest("hex");
    }
    return headers;
  }
  /**
   * 生成请求所需Header
   */
  async generateAuthorizationAndHeader(accessKeyID, secretAccessKey, sessionToken, region, service, requestMethod, requestParams, requestBody = {}) {
    return new Promise((resolve) => {
      const now = /* @__PURE__ */ new Date();
      const amzDate = now.toISOString().replace(/[:\-]|\.\d{3}/g, "").slice(0, 15) + "Z";
      const requestHeaders = this.addHeaders(
        amzDate,
        sessionToken,
        requestBody
      );
      if (Object.keys(requestBody).length > 0) {
        requestHeaders["X-Amz-Content-Sha256"] = crypto.createHash("sha256").update(JSON.stringify(requestBody)).digest("hex");
      }
      const authorizationParams = [
        "AWS4-HMAC-SHA256 Credential=" + accessKeyID + "/" + this.credentialString(amzDate, region, service),
        "SignedHeaders=" + this.signedHeaders(requestHeaders),
        "Signature=" + this.signature(
          secretAccessKey,
          amzDate,
          region,
          service,
          requestMethod,
          requestParams,
          requestHeaders,
          requestBody
        )
      ];
      const authorization = authorizationParams.join(", ");
      const headers = {};
      for (const key in requestHeaders) {
        headers[key] = requestHeaders[key];
      }
      headers["Authorization"] = authorization;
      resolve(headers);
    });
  }
  /**
   * 获取credentialString
   */
  credentialString(amzDate, region, service) {
    const credentialArr = [
      amzDate.substring(0, 8),
      region,
      service,
      "aws4_request"
    ];
    return credentialArr.join("/");
  }
  /**
   * 生成http请求参数字符串
   */
  httpBuildQuery(params) {
    const searchParams = new URLSearchParams();
    for (const key in params) {
      if (params == null ? void 0 : params.hasOwnProperty(key)) {
        searchParams.append(key, params[key]);
      }
    }
    return searchParams.toString();
  }
  signedHeaders(requestHeaders) {
    const headers = [];
    Object.keys(requestHeaders).forEach(function(r) {
      r = r.toLowerCase();
      headers.push(r);
    });
    return headers.sort().join(";");
  }
  /**
   * 生成canonicalString
   */
  canonicalString(requestMethod, requestParams, requestHeaders, requestBody) {
    let canonicalHeaders = [];
    const headerKeys = Object.keys(requestHeaders).sort();
    for (let i = 0; i < headerKeys.length; i++) {
      canonicalHeaders.push(
        headerKeys[i].toLowerCase() + ":" + requestHeaders[headerKeys[i]]
      );
    }
    canonicalHeaders = canonicalHeaders.join("\n") + "\n";
    let body = "";
    if (Object.keys(requestBody).length > 0) {
      body = JSON.stringify(requestBody);
    }
    const canonicalStringArr = [
      requestMethod.toUpperCase(),
      "/",
      this.httpBuildQuery(requestParams),
      canonicalHeaders,
      this.signedHeaders(requestHeaders),
      crypto.createHash("sha256").update(body).digest("hex")
    ];
    return canonicalStringArr.join("\n");
  }
  signature(secretAccessKey, amzDate, region, service, requestMethod, requestParams, requestHeaders, requestBody) {
    const amzDay = amzDate.substring(0, 8);
    const kDate = crypto.createHmac("sha256", "AWS4" + secretAccessKey).update(amzDay).digest();
    const kRegion = crypto.createHmac("sha256", kDate).update(region).digest();
    const kService = crypto.createHmac("sha256", kRegion).update(service).digest();
    const signingKey = crypto.createHmac("sha256", kService).update("aws4_request").digest();
    const stringToSignArr = [
      "AWS4-HMAC-SHA256",
      amzDate,
      this.credentialString(amzDate, region, service),
      crypto.createHash("sha256").update(
        this.canonicalString(
          requestMethod,
          requestParams,
          requestHeaders,
          requestBody
        )
      ).digest("hex")
    ];
    const stringToSign = stringToSignArr.join("\n");
    return crypto.createHmac("sha256", signingKey).update(stringToSign).digest("hex");
  }
  /**
   * 上传文件到远程服务器
   * @param url 上传地址
   * @param fileContent 文件内容
   * @param headers 请求头
   * @param method HTTP 方法
   * @param proxy
   */
  async uploadFile(url, fileContent, headers, method = "PUT") {
    return new Promise(async (resolve, reject) => {
      const res = await this.request(
        "POST",
        url,
        fileContent,
        {},
        headers
      );
      resolve(res);
    });
  }
  /**
   * 上传文件
   */
  async uploadCoverFile(filePath) {
    return new Promise(async (resolve, reject) => {
      var _a, _b;
      try {
        console.log("\u5F00\u59CB\u4E0A\u4F20\u6587\u4EF6:", filePath);
        const uploadAuth = await this.getUploadAuth();
        const imageRes = await this.getFileContent(filePath);
        const imageCrc32 = (0, import_crc32.default)(imageRes).toString(16);
        const getUploadImageProofRequestParams = {
          Action: "ApplyImageUpload",
          FileSize: imageRes.length,
          ServiceId: "tb4s082cfz",
          Version: "2018-08-01",
          s: this.generateRandomString(11)
        };
        const requestHeadersInfo = await this.generateAuthorizationAndHeader(
          uploadAuth.access_key_id,
          uploadAuth.secret_access_key,
          uploadAuth.session_token,
          "cn-north-1",
          "imagex",
          "GET",
          getUploadImageProofRequestParams
        );
        const uploadImgRes = await this.request(
          "GET",
          this.getUploadImageProofUrl + "?" + this.httpBuildQuery(getUploadImageProofRequestParams),
          {},
          {},
          requestHeadersInfo
        );
        if ((_a = uploadImgRes == null ? void 0 : uploadImgRes["Response  "]) == null ? void 0 : _a.hasOwnProperty("Error")) {
          reject(uploadImgRes["Response "]["Error"]["Message"]);
          return;
        }
        const UploadAddress = uploadImgRes.Result.UploadAddress;
        const uploadImgUrl = `https://${UploadAddress.UploadHosts[0]}/upload/v1/${UploadAddress.StoreInfos[0].StoreUri}`;
        const imageUploadRes = await this.uploadFile(
          uploadImgUrl,
          imageRes,
          {
            Authorization: UploadAddress.StoreInfos[0].Auth,
            "Content-Crc32": imageCrc32,
            "Content-Type": "application/octet-stream"
            // 'X-Storage-U': '3674996648187204',
          },
          "POST"
        );
        if (imageUploadRes.code !== 2e3) {
          reject(imageUploadRes.message);
          return;
        }
        const commitImgParams = {
          Action: "CommitImageUpload",
          FileSize: imageRes.length,
          ServiceId: "tb4s082cfz",
          Version: "2018-08-01"
          // user_id: userUid,
        };
        const commitImgContent = {
          SessionKey: UploadAddress.SessionKey
        };
        const commitImgHead = await this.generateAuthorizationAndHeader(
          uploadAuth.access_key_id,
          uploadAuth.secret_access_key,
          uploadAuth.session_token,
          "cn-north-1",
          "imagex",
          "POST",
          commitImgParams,
          commitImgContent
        );
        const commitImg = await this.request(
          "POST",
          this.getUploadImageProofUrl + "?" + this.httpBuildQuery(commitImgParams),
          commitImgContent,
          {},
          {
            ...commitImgHead,
            "Content-Type": "application/json"
          }
        );
        if ((_b = commitImg["Response "]) == null ? void 0 : _b.hasOwnProperty("Error")) {
          reject(commitImg["Response  "]["Error"]["Message"]);
          return;
        }
        resolve(commitImg.Result.Results[0].Uri);
      } catch (err) {
        console.error("\u4E0A\u4F20\u6587\u4EF6\u5931\u8D25:", err);
        const errorMessage = (err == null ? void 0 : err.message) || err || "\u672A\u77E5";
        reject("\u4E0A\u4F20\u5931\u8D25,\u5931\u8D25\u539F\u56E0:" + errorMessage);
      }
    });
  }
  async generateVideo(params) {
    var _a, _b, _c, _d;
    if (!params.prompt || typeof params.prompt !== "string") {
      throw new Error("prompt\u5FC5\u987B\u662F\u975E\u7A7A\u5B57\u7B26\u4E32");
    }
    const actualModel = this.getModel(params.model || DEFAULT_VIDEO_MODEL);
    let first_frame_image = void 0;
    let end_frame_image = void 0;
    if (params == null ? void 0 : params.filePath) {
      let uploadIDs = [];
      for (const item of params.filePath) {
        const uploadID = await this.uploadCoverFile(item);
        uploadIDs.push(uploadID);
      }
      if (uploadIDs[0]) {
        first_frame_image = {
          format: "",
          height: params.height || 1024,
          id: generateUuid(),
          image_uri: uploadIDs[0],
          name: "",
          platform_type: 1,
          source_from: "upload",
          type: "image",
          uri: uploadIDs[0],
          width: params.width || 1024
        };
      }
      if (uploadIDs[1]) {
        end_frame_image = {
          format: "",
          height: params.height || 1024,
          id: generateUuid(),
          image_uri: uploadIDs[1],
          name: "",
          platform_type: 1,
          source_from: "upload",
          type: "image",
          uri: uploadIDs[1],
          width: params.width || 1024
        };
      }
      if (!first_frame_image && !end_frame_image) {
        throw new Error("\u4E0A\u4F20\u5C01\u9762\u56FE\u7247\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u56FE\u7247\u8DEF\u5F84\u662F\u5426\u6B63\u786E");
      }
    }
    const componentId = generateUuid();
    let submitId = generateUuid();
    const metricsExtra = jsonEncode({
      "enterFrom": "click",
      "isDefaultSeed": 1,
      "promptSource": "custom",
      "isRegenerate": false,
      "originSubmitId": submitId,
      "position": "page_bottom_box"
    });
    const rqParams = {
      msToken: generateMsToken(),
      aigc_features: "app_lip_sync",
      web_version: "6.6.0",
      "da_version": "3.2.8",
      "aid": parseInt(DEFAULT_ASSISTANT_ID),
      "device_platform": "web",
      "region": "CN",
      "web_id": WEB_ID
    };
    rqParams["a_bogus"] = generate_a_bogus(toUrlParams(rqParams), UA);
    const rqData = {
      "extend": {
        "root_model": actualModel,
        "m_video_commerce_info": {
          benefit_type: "basic_video_operation_vgfm_v_three",
          resource_id: "generate_video",
          resource_id_type: "str",
          resource_sub_type: "aigc"
        },
        "m_video_commerce_info_list": [{
          benefit_type: "basic_video_operation_vgfm_v_three",
          resource_id: "generate_video",
          resource_id_type: "str",
          resource_sub_type: "aigc"
        }]
      },
      "submit_id": submitId,
      "metrics_extra": metricsExtra,
      "draft_content": jsonEncode({
        "type": "draft",
        "id": generateUuid(),
        "min_version": "3.0.5",
        "is_from_tsn": true,
        "version": "3.3.11",
        "main_component_id": componentId,
        "component_list": [{
          "type": "video_base_component",
          "id": componentId,
          "min_version": "1.0.0",
          "metadata": {
            "type": "",
            "id": generateUuid(),
            "created_platform": 3,
            "created_platform_version": "",
            "created_time_in_ms": Date.now(),
            "created_did": ""
          },
          "generate_type": "gen_video",
          "aigc_mode": "workbench",
          "abilities": {
            "type": "",
            "id": generateUuid(),
            "gen_video": {
              "id": generateUuid(),
              "type": "",
              "text_to_video_params": {
                "type": "",
                "id": generateUuid(),
                "model_req_key": actualModel,
                "priority": 0,
                "seed": Math.floor(Math.random() * 1e8) + 25e8,
                "video_aspect_ratio": "1:1",
                "video_gen_inputs": [{
                  duration_ms: Math.round((params.duration ?? 5) * 1e3),
                  first_frame_image,
                  end_frame_image,
                  fps: params.fps ?? 24,
                  id: generateUuid(),
                  min_version: "3.0.5",
                  prompt: params.prompt,
                  resolution: params.resolution || "720p",
                  type: "",
                  video_mode: 2
                }]
              },
              "video_task_extra": metricsExtra
            }
          }
        }]
      })
    };
    let generateResult;
    while (this.tokens.length > 0) {
      const creditInfo = await this.getCredit();
      if (creditInfo.totalCredit <= 0) {
        await this.receiveCredit();
      }
      generateResult = await this.request(
        "POST",
        "/mweb/v1/aigc_draft/generate",
        rqData,
        rqParams
      );
      if ((generateResult == null ? void 0 : generateResult.ret) === "1006") {
        console.log(`Token [${this.tokenIndex + 1}/${this.tokens.length}] \u79EF\u5206\u4E0D\u8DB3\uFF0C\u79FB\u9664\u5E76\u5207\u6362\u4E0B\u4E00\u4E2AToken\u91CD\u8BD5`);
        this.nextToken();
        if (this.tokens.length === 0) break;
        submitId = generateUuid();
        rqData.submit_id = submitId;
        continue;
      }
      break;
    }
    if (!generateResult || (generateResult == null ? void 0 : generateResult.ret) === "1006") {
      throw new Error("\u6240\u6709Token\u79EF\u5206\u4E0D\u8DB3\u6216\u6CA1\u6709\u76F8\u5173\u6743\u76CA");
    }
    console.log("\u751F\u6210\u8BF7\u6C42\u7ED3\u679C:", generateResult);
    const itemList = await this.pollResultWithHistory(generateResult, submitId);
    const videoUrl = (_d = (_c = (_b = (_a = itemList == null ? void 0 : itemList[0]) == null ? void 0 : _a.video) == null ? void 0 : _b.transcoded_video) == null ? void 0 : _c.origin) == null ? void 0 : _d.video_url;
    console.log("\u751F\u6210\u89C6\u9891\u7ED3\u679C:", videoUrl);
    return videoUrl;
  }
};
var apiClient = new JimengApiClient();
var generateImage = (params) => {
  return apiClient.generateImage(params);
};
var generateVideo = (params) => {
  return apiClient.generateVideo(params);
};

// src/server.ts
var createServer = () => {
  const server = new import_mcp.McpServer({
    name: "Jimeng MCP Server",
    version: "1.0.0"
  });
  server.tool(
    "hello",
    { name: import_zod.z.string() },
    async ({ name }) => ({
      content: [{ type: "text", text: `\u4F60\u597D\uFF0C${name}\uFF01` }]
    })
  );
  server.tool(
    "generateImage",
    {
      filePath: import_zod.z.string().optional().describe("\u672C\u5730\u56FE\u7247\u8DEF\u5F84\u6216\u56FE\u7247URL\uFF08\u53EF\u9009\uFF0C\u82E5\u586B\u5199\u5219\u4E3A\u56FE\u7247\u6DF7\u5408/\u53C2\u8003\u56FE\u751F\u6210\u529F\u80FD\uFF09"),
      prompt: import_zod.z.string().describe("\u751F\u6210\u56FE\u50CF\u7684\u6587\u672C\u63CF\u8FF0"),
      model: import_zod.z.string().optional().describe("\u6A21\u578B\u540D\u79F0\uFF0C\u53EF\u9009\u503C: jimeng-5.0, jimeng-4.6, jimeng-4.5, jimeng-4.1, jimeng-4.0, jimeng-3.1, jimeng-3.0\uFF08\u65E7\u7248: jimeng-2.1, jimeng-2.0-pro, jimeng-2.0, jimeng-1.4, jimeng-xl-pro\uFF09"),
      width: import_zod.z.number().optional().default(1024).describe("\u56FE\u50CF\u5BBD\u5EA6\uFF0C\u9ED8\u8BA4\u503C\uFF1A1024"),
      height: import_zod.z.number().optional().default(1024).describe("\u56FE\u50CF\u9AD8\u5EA6\uFF0C\u9ED8\u8BA4\u503C\uFF1A1024"),
      sample_strength: import_zod.z.number().optional().default(0.5).describe("\u7CBE\u7EC6\u5EA6\uFF0C\u9ED8\u8BA4\u503C\uFF1A0.5\uFF0C\u8303\u56F40-1"),
      negative_prompt: import_zod.z.string().optional().default("").describe("\u53CD\u5411\u63D0\u793A\u8BCD\uFF0C\u544A\u8BC9\u6A21\u578B\u4E0D\u8981\u751F\u6210\u4EC0\u4E48\u5185\u5BB9")
    },
    async (params) => {
      try {
        const imageUrls = await generateImage({
          filePath: params.filePath,
          prompt: params.prompt,
          model: params.model,
          width: params.width,
          height: params.height,
          sample_strength: params.sample_strength,
          negative_prompt: params.negative_prompt
        });
        if (!imageUrls || Array.isArray(imageUrls) && imageUrls.length === 0) {
          return {
            content: [{ type: "text", text: "\u56FE\u50CF\u751F\u6210\u5931\u8D25\uFF1A\u672A\u80FD\u83B7\u53D6\u56FE\u50CFURL" }],
            isError: true
          };
        }
        const responseContent = [];
        if (typeof imageUrls === "string") {
          responseContent.push({
            type: "text",
            text: imageUrls
          });
        } else if (Array.isArray(imageUrls)) {
          for (const url of imageUrls) {
            responseContent.push({
              type: "text",
              text: url
            });
          }
        }
        return {
          content: responseContent
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        return {
          content: [{ type: "text", text: `\u56FE\u50CF\u751F\u6210\u5931\u8D25: ${errorMessage}` }],
          isError: true
        };
      }
    }
  );
  server.tool(
    "generateVideo",
    {
      filePath: import_zod.z.array(import_zod.z.string()).optional().describe("\u9996\u5E27\u548C\u5C3E\u5E27\u56FE\u7247\u8DEF\u5F84\uFF0C\u652F\u6301\u6570\u7EC4\uFF0C\u6700\u591A2\u4E2A\u5143\u7D20\uFF0C\u5206\u522B\u4E3A\u9996\u5E27\u548C\u5C3E\u5E27"),
      resolution: import_zod.z.string().optional().describe("\u5206\u8FA8\u7387\uFF0C\u53EF\u9009720p\u62161080p\uFF0C\u9ED8\u8BA4720p"),
      duration: import_zod.z.number().optional().describe("\u89C6\u9891\u65F6\u957F\uFF08\u79D2\uFF09\uFF0C\u9ED8\u8BA45\u3002Seedance 2.0 \u7CFB\u5217\u652F\u6301 4-15 \u79D2\u6574\u6570\uFF0C\u5176\u4ED6\u6A21\u578B\u4E00\u822C 5 \u6216 10 \u79D2"),
      fps: import_zod.z.number().optional().describe("\u5E27\u7387\uFF0C\u9ED8\u8BA424\u3002\u53EF\u9009 24 \u6216 30\uFF08\u90E8\u5206\u6A21\u578B\u4EC5\u652F\u630124\uFF09"),
      model: import_zod.z.string().optional().describe("\u6A21\u578B\u540D\u79F0\uFF0C\u53EF\u9009\u503C: jimeng-video-seedance-2.5-flash, jimeng-video-seedance-2.5-pro, jimeng-video-seedance-2.0, jimeng-video-seedance-2.0-fast, jimeng-video-3.5-pro, jimeng-video-3.0-fast\uFF0C\u9ED8\u8BA4jimeng-video-3.0-fast"),
      prompt: import_zod.z.string().describe("\u751F\u6210\u89C6\u9891\u7684\u6587\u672C\u63CF\u8FF0"),
      width: import_zod.z.number().optional().default(1024).describe("\u89C6\u9891\u5BBD\u5EA6\uFF0C\u9ED8\u8BA41024"),
      height: import_zod.z.number().optional().default(1024).describe("\u89C6\u9891\u9AD8\u5EA6\uFF0C\u9ED8\u8BA41024"),
      refresh_token: import_zod.z.string().optional().describe("\u5373\u68A6API\u4EE4\u724C\uFF08\u53EF\u9009\uFF0C\u901A\u5E38\u4ECE\u73AF\u5883\u53D8\u91CF\u8BFB\u53D6\uFF09"),
      req_key: import_zod.z.string().optional().describe("\u81EA\u5B9A\u4E49\u53C2\u6570\uFF0C\u517C\u5BB9\u65E7\u63A5\u53E3")
    },
    async (params) => {
      try {
        const videoUrl = await generateVideo({
          filePath: params.filePath,
          resolution: params.resolution,
          model: params.model,
          prompt: params.prompt,
          width: params.width,
          height: params.height,
          refresh_token: params.refresh_token,
          req_key: params.req_key
        });
        if (!videoUrl) {
          return {
            content: [{ type: "text", text: "\u89C6\u9891\u751F\u6210\u5931\u8D25\uFF1A\u672A\u80FD\u83B7\u53D6\u89C6\u9891URL" }],
            isError: true
          };
        }
        return {
          content: [{ type: "text", text: videoUrl }]
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        return {
          content: [{ type: "text", text: `\u89C6\u9891\u751F\u6210\u5931\u8D25: ${errorMessage}` }],
          isError: true
        };
      }
    }
  );
  server.resource(
    "greeting",
    new import_mcp.ResourceTemplate("greeting://{name}", { list: void 0 }),
    async (uri, { name }) => ({
      contents: [{
        uri: uri.href,
        text: `\u6B22\u8FCE\u4F7F\u7528Jimeng MCP\u670D\u52A1\u5668\uFF0C${name}\uFF01`
      }]
    })
  );
  server.resource(
    "info",
    "info://server",
    async (uri) => ({
      contents: [{
        uri: uri.href,
        text: `
            Jimeng MCP \u670D\u52A1\u5668
            \u7248\u672C: 1.0.0
            \u8FD0\u884C\u4E8E: ${process.platform}
            Node\u7248\u672C: ${process.version}
        `
      }]
    })
  );
  server.resource(
    "jimeng-ai",
    "jimeng-ai://info",
    async (uri) => ({
      contents: [{
        uri: uri.href,
        text: `
          \u5373\u68A6AI\u56FE\u50CF\u751F\u6210\u670D\u52A1
          -----------------
          \u901A\u8FC7\u4F7F\u7528 generateImage \u5DE5\u5177\u63D0\u4EA4\u56FE\u50CF\u751F\u6210\u8BF7\u6C42

          \u9700\u8981\u5728\u73AF\u5883\u53D8\u91CF\u4E2D\u8BBE\u7F6E:
          JIMENG_API_TOKEN - \u5373\u68A6API\u4EE4\u724C\uFF08\u4ECE\u5373\u68A6\u7F51\u7AD9\u83B7\u53D6\u7684sessionid\uFF09

          \u53C2\u6570\u8BF4\u660E:
          - filePath: \u672C\u5730\u56FE\u7247\u8DEF\u5F84\u6216\u56FE\u7247URL\uFF08\u53EF\u9009\uFF0C\u82E5\u586B\u5199\u5219\u4E3A\u56FE\u7247\u6DF7\u5408/\u53C2\u8003\u56FE\u751F\u6210\u529F\u80FD\uFF09
          - prompt: \u751F\u6210\u56FE\u50CF\u7684\u6587\u672C\u63CF\u8FF0\uFF08\u5FC5\u586B\uFF09
          - model: \u6A21\u578B\u540D\u79F0\uFF0C\u53EF\u9009\u503C: jimeng-5.0, jimeng-4.6, jimeng-4.5, jimeng-4.1, jimeng-4.0, jimeng-3.1, jimeng-3.0\uFF08\u53EF\u9009\uFF09
          - width: \u56FE\u50CF\u5BBD\u5EA6\uFF0C\u9ED8\u8BA4\u503C\uFF1A1024\uFF08\u53EF\u9009\uFF09
          - height: \u56FE\u50CF\u9AD8\u5EA6\uFF0C\u9ED8\u8BA4\u503C\uFF1A1024\uFF08\u53EF\u9009\uFF09
          - sample_strength: \u7CBE\u7EC6\u5EA6\uFF0C\u9ED8\u8BA4\u503C\uFF1A0.5\uFF0C\u8303\u56F40-1\uFF08\u53EF\u9009\uFF09
          - negative_prompt: \u53CD\u5411\u63D0\u793A\u8BCD\uFF0C\u544A\u8BC9\u6A21\u578B\u4E0D\u8981\u751F\u6210\u4EC0\u4E48\u5185\u5BB9\uFF08\u53EF\u9009\uFF09

          \u793A\u4F8B:
          generateImage({
            "filePath": "./test.png",
            "prompt": "\u4E00\u53EA\u53EF\u7231\u7684\u732B\u54AA",
            "model": "jimeng-5.0",
            "width": 1024,
            "height": 1024,
            "sample_strength": 0.7,
            "negative_prompt": "\u6A21\u7CCA\uFF0C\u626D\u66F2\uFF0C\u4F4E\u8D28\u91CF"
          })
        `
      }]
    })
  );
  server.resource(
    "jimeng-ai-video",
    "jimeng-ai-video://info",
    async (uri) => ({
      contents: [{
        uri: uri.href,
        text: `
          \u5373\u68A6AI\u89C6\u9891\u751F\u6210\u670D\u52A1
          -----------------
          \u901A\u8FC7\u4F7F\u7528 generateVideo \u5DE5\u5177\u63D0\u4EA4\u89C6\u9891\u751F\u6210\u8BF7\u6C42

          \u9700\u8981\u5728\u73AF\u5883\u53D8\u91CF\u4E2D\u8BBE\u7F6E:
          JIMENG_API_TOKEN - \u5373\u68A6API\u4EE4\u724C\uFF08\u4ECE\u5373\u68A6\u7F51\u7AD9\u83B7\u53D6\u7684sessionid\uFF09

          \u53C2\u6570\u8BF4\u660E:
          - filePath: \u9996\u5E27\u548C\u5C3E\u5E27\u56FE\u7247\u8DEF\u5F84\uFF0C\u652F\u6301\u6570\u7EC4\uFF0C\u6700\u591A2\u4E2A\u5143\u7D20\uFF0C\u5206\u522B\u4E3A\u9996\u5E27\u548C\u5C3E\u5E27\uFF08\u53EF\u9009\uFF09
          - prompt: \u751F\u6210\u89C6\u9891\u7684\u6587\u672C\u63CF\u8FF0\uFF08\u5FC5\u586B\uFF09
          - model: \u6A21\u578B\u540D\u79F0\uFF0C\u53EF\u9009\u503C: jimeng-video-seedance-2.0, jimeng-video-seedance-2.0-fast, jimeng-video-3.5-pro, jimeng-video-3.0-pro, jimeng-video-3.0-fast, jimeng-video-3.0\uFF0C\u9ED8\u8BA4jimeng-video-3.0-fast\uFF08\u53EF\u9009\uFF09
          - resolution: \u5206\u8FA8\u7387\uFF0C\u53EF\u9009720p\u62161080p\uFF0C\u9ED8\u8BA4720p\uFF08\u53EF\u9009\uFF09
          - width: \u89C6\u9891\u5BBD\u5EA6\uFF0C\u9ED8\u8BA41024\uFF08\u53EF\u9009\uFF09
          - height: \u89C6\u9891\u9AD8\u5EA6\uFF0C\u9ED8\u8BA41024\uFF08\u53EF\u9009\uFF09
          - refresh_token: \u5373\u68A6API\u4EE4\u724C\uFF08\u53EF\u9009\uFF0C\u901A\u5E38\u4ECE\u73AF\u5883\u53D8\u91CF\u8BFB\u53D6\uFF09
          - req_key: \u81EA\u5B9A\u4E49\u53C2\u6570\uFF0C\u517C\u5BB9\u65E7\u63A5\u53E3\uFF08\u53EF\u9009\uFF09

          \u793A\u4F8B:
          generateVideo({
            "filePath": ["./first.png", "./last.png"],
            "prompt": "\u4E00\u53EA\u5C0F\u72D7\u5728\u8349\u5730\u4E0A\u5954\u8DD1\uFF0C\u9633\u5149\u660E\u5A9A\uFF0C\u9AD8\u6E05",
            "model": "jimeng-video-3.0-fast",
            "resolution": "720p",
            "width": 1024,
            "height": 1024
          })
        `
      }]
    })
  );
  return server;
};
var startServer = async () => {
  const server = createServer();
  const transport = new import_stdio.StdioServerTransport();
  console.log("Jimeng MCP Server \u6B63\u5728\u542F\u52A8...");
  await server.connect(transport);
  console.log("Jimeng MCP Server \u5DF2\u542F\u52A8");
  return { server, transport };
};

// src/index.ts
process.on("uncaughtException", (error) => {
  console.error("\u672A\u6355\u83B7\u7684\u5F02\u5E38:", error);
});
process.on("unhandledRejection", (reason, promise) => {
  console.error("\u672A\u5904\u7406\u7684Promise\u62D2\u7EDD:", reason);
});
var main = async () => {
  try {
    if (!process.env.JIMENG_API_TOKEN) {
      throw new Error("JIMENG_API_TOKEN is required!");
    }
    await startServer();
  } catch (error) {
    console.error("\u542F\u52A8\u670D\u52A1\u5668\u65F6\u51FA\u9519:", error);
    process.exit(1);
  }
};
main();
//# sourceMappingURL=index.cjs.map