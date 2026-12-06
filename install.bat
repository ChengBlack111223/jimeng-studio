@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion
cd /d "%~dp0"

echo.
echo ============================================================
echo   即梦创作工坊 安装器
echo ============================================================
echo.

set "SRC=%~dp0jimeng-studio"
set "DEST_ROOT=%USERPROFILE%\.workbuddy\plugins\marketplaces\workbuddy-plugins-local"
set "DEST=%DEST_ROOT%\jimeng-studio"

if not exist "%SRC%" (
    echo [错误] 找不到插件目录：%SRC%
    echo        请确认在仓库根目录运行本脚本。
    goto :fail
)

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [错误] 未检测到 Node.js。连接器是本地进程，需要 Node.js 20 或更高版本。
    echo        下载：https://nodejs.org/  选 LTS 版
    goto :fail
)

for /f "delims=" %%v in ('node --version') do set "NODE_RAW=%%v"
set "NODE_VER=%NODE_RAW:v=%"
for /f "tokens=1 delims=." %%m in ("%NODE_VER%") do set "NODE_MAJOR=%%m"
if %NODE_MAJOR% lss 20 (
    echo [错误] 检测到 Node.js %NODE_VER%，需要 20 或更高版本。
    goto :fail
)
echo [检测] Node.js v%NODE_VER%

if not exist "%DEST_ROOT%" mkdir "%DEST_ROOT%"

if exist "%DEST%" (
    echo [更新] 已存在旧版本，先移除...
    rmdir /s /q "%DEST%"
)

echo [安装] 复制插件到 %DEST%
xcopy "%SRC%" "%DEST%" /e /i /q /y >nul
if %errorlevel% neq 0 (
    echo [错误] 复制失败，请检查权限后重试。
    goto :fail
)

set "MKT=%DEST_ROOT%\.codebuddy-plugin\marketplace.json"
if not exist "%DEST_ROOT%\.codebuddy-plugin" mkdir "%DEST_ROOT%\.codebuddy-plugin"

if exist "%MKT%" (
    echo [备份] 原市场清单已备份到 %MKT%.bak
    copy /y "%MKT%" "%MKT%.bak" >nul
)

node -e "const fs=require('fs');const p=process.argv[1];let d={name:'workbuddy-plugins-local',description:'workbuddy-plugins-local marketplace (auto-generated)',plugins:[]};if(fs.existsSync(p)){try{d=JSON.parse(fs.readFileSync(p,'utf8'));}catch(e){console.error('[错误] 现有 marketplace.json 不是合法 JSON：'+e.message);console.error('       已备份到 '+p+'.bak，请修复后重试。');process.exit(1);}}if(!Array.isArray(d.plugins))d.plugins=[];const e={name:'jimeng-studio',source:'./jimeng-studio',description:'即梦 AI 生图与生视频，配套分镜与提示词工程技能包',version:'1.0.0'};const i=d.plugins.findIndex(x=>x&&x.name==='jimeng-studio');if(i>=0){d.plugins[i]=e;console.log('[更新] 已覆盖同名条目');}else{d.plugins.push(e);console.log('[注册] 已加入市场清单');}fs.writeFileSync(p,JSON.stringify(d,null,2)+'\n','utf8');" "%MKT%"
if %errorlevel% neq 0 goto :fail

echo.
echo ============================================================
echo   安装完成，还差三步：
echo.
echo   1. 完全退出 WorkBuddy 再重新打开（不是最小化窗口）
echo.
echo   2. 左侧栏「插件」→ 找到「即梦创作工坊」→ 启用
echo.
echo   3. 首次连接会弹出授权窗口，填入即梦 sessionid：
echo      浏览器登录 https://jimeng.jianying.com
echo      → F12 → Application → Cookies → 复制 sessionid 的值
echo.
echo   凭据只在本机加密存储，填一次即可长期使用。
echo ============================================================
echo.
pause
exit /b 0

:fail
echo.
pause
exit /b 1
