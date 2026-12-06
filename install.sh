#!/usr/bin/env bash
# 即梦创作工坊 —— 一键安装到 WorkBuddy 本地插件市场
# 用法：bash install.sh
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SRC="$HERE/jimeng-studio"
DEST_ROOT="$HOME/.workbuddy/plugins/marketplaces/workbuddy-plugins-local"
DEST="$DEST_ROOT/jimeng-studio"

echo
echo "============================================================"
echo "  即梦创作工坊 安装器"
echo "============================================================"
echo

# ---- 前置检查 ----
if [ ! -d "$SRC" ]; then
  echo "[错误] 找不到插件目录：$SRC"
  echo "       请确认在仓库根目录运行本脚本。"
  exit 1
fi

if ! command -v node >/dev/null 2>&1; then
  echo "[错误] 未检测到 Node.js。连接器是本地进程，需要 Node.js 20 或更高版本。"
  echo "       下载：https://nodejs.org/ （选 LTS 版）"
  exit 1
fi

NODE_VER="$(node --version | sed 's/^v//')"
NODE_MAJOR="${NODE_VER%%.*}"
if [ "${NODE_MAJOR:-0}" -lt 20 ]; then
  echo "[错误] 检测到 Node.js $NODE_VER，需要 20 或更高版本。"
  exit 1
fi
echo "[检测] Node.js v$NODE_VER"

# ---- 安装插件文件 ----
mkdir -p "$DEST_ROOT"

if [ -d "$DEST" ]; then
  echo "[更新] 已存在旧版本，先移除..."
  rm -rf "$DEST"
fi

echo "[安装] 复制插件到 $DEST"
cp -r "$SRC" "$DEST"

# ---- 注册到市场清单 ----
MKT="$DEST_ROOT/.codebuddy-plugin/marketplace.json"
mkdir -p "$(dirname "$MKT")"

if [ -f "$MKT" ]; then
  echo "[备份] 原市场清单已备份到 $MKT.bak"
  cp "$MKT" "$MKT.bak"
fi

# 用 node 处理 JSON，避免依赖 jq
node -e '
const fs = require("fs");
const p = process.argv[1];
let data = { name: "workbuddy-plugins-local",
             description: "workbuddy-plugins-local marketplace (auto-generated)",
             plugins: [] };
if (fs.existsSync(p)) {
  try { data = JSON.parse(fs.readFileSync(p, "utf8")); }
  catch (e) {
    console.error("[错误] 现有 marketplace.json 不是合法 JSON：" + e.message);
    console.error("       已备份到 " + p + ".bak，请修复后重试。");
    process.exit(1);
  }
}
if (!Array.isArray(data.plugins)) data.plugins = [];
const entry = {
  name: "jimeng-studio",
  source: "./jimeng-studio",
  description: "即梦 AI 生图与生视频，配套分镜与提示词工程技能包",
  version: "1.0.0"
};
const i = data.plugins.findIndex(x => x && x.name === "jimeng-studio");
if (i >= 0) { data.plugins[i] = entry; console.log("[更新] 已覆盖同名条目"); }
else { data.plugins.push(entry); console.log("[注册] 已加入市场清单"); }
fs.writeFileSync(p, JSON.stringify(data, null, 2) + "\n", "utf8");
' "$MKT"

echo
echo "============================================================"
echo "  安装完成，还差三步："
echo
echo "  1. 完全退出 WorkBuddy 再重新打开（不是最小化窗口）"
echo
echo "  2. 左侧栏「插件」→ 找到「即梦创作工坊」→ 启用"
echo
echo "  3. 首次连接会弹出授权窗口，填入即梦 sessionid："
echo "     浏览器登录 https://jimeng.jianying.com"
echo "     → F12 → Application → Cookies → 复制 sessionid 的值"
echo
echo "  凭据只在本机加密存储，填一次即可长期使用。"
echo "============================================================"
echo
