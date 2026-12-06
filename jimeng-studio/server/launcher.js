#!/usr/bin/env node
// jimeng-studio 插件 MCP 启动器
//
// 从环境变量 JIMENG_API_TOKEN 读取即梦 sessionid（由 WorkBuddy 客户端注入，
// 用户在授权弹窗填写、本机加密存储），启动 jimeng-mcp 服务，stdio 直通。
//
// 密钥只经环境变量传入，不落盘、不写进 mcp.json。
//
// 注意：本文件位于 server/ 目录，继承根 package.json 的 "type": "module"，
// 因此必须用 ESM 写法。
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const entry = path.join(__dirname, 'lib', 'index.js');

const token = (process.env.JIMENG_API_TOKEN || '').trim();

// 只拒绝空值和明显的占位符。不能用子串匹配：
// 真实 sessionid 是随机串，可能恰好包含 "here" / "xxxx" 之类字符而误杀。
const PLACEHOLDERS = new Set([
  '',
  'xxxxxx',
  'your_sessionid_here',
  '你的即梦sessionid',
  '在这里填写',
]);

if (PLACEHOLDERS.has(token) || token.length < 8) {
  console.error('[jimeng-studio] 未检测到即梦登录凭据。');
  console.error('[jimeng-studio] 请在 WorkBuddy 的连接器设置中填写即梦 sessionid。');
  console.error('[jimeng-studio] 获取方式：浏览器登录 https://jimeng.jianying.com');
  console.error('[jimeng-studio]           → 按 F12 → Application → Cookies → 复制 sessionid 的值');
  process.exit(1);
}

// 清理代理环境变量：axios 会自动读取 http_proxy / https_proxy，
// 若本机配置了本地代理，请求会被发成明文 HTTP 落到即梦的 HTTPS 端口，
// 报错 "The plain HTTP request was sent to HTTPS port"。即梦在国内可直连。
const childEnv = { ...process.env, JIMENG_API_TOKEN: token };
for (const k of [
  'http_proxy', 'https_proxy', 'HTTP_PROXY', 'HTTPS_PROXY',
  'all_proxy', 'ALL_PROXY',
]) {
  delete childEnv[k];
}

const r = spawnSync(process.execPath, [entry], {
  env: childEnv,
  stdio: 'inherit',
});

if (r.error) {
  console.error('[jimeng-studio] 启动失败：' + r.error.message);
  process.exit(1);
}
process.exit(r.status == null ? 1 : r.status);
