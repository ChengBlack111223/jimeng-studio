# 即梦创作工坊（Jimeng Studio）

把即梦 AI 的生图与生视频能力接入 WorkBuddy，附带一套分镜与提示词工程技能。

> ⚠️ **使用前必读**
> 本插件通过即梦网页端登录凭据调用其生成能力，**不是官方开放 API**。
> 使用可能不符合即梦服务条款，**账号存在被限制或风控的风险**。
> 建议使用专门的测试账号，不要在重要账号上使用。
> 详见 [使用须知与风险提示](jimeng-studio/README.md#使用须知与风险提示)。

## 这是什么

| 组件 | 说明 |
|---|---|
| 连接器 `jimeng` | 调用即梦 AI 生成图片与视频 |
| 技能 `jimeng-storyboard` | 把剧本、文案或想法拆成镜头表与画面提示词 |
| 技能 `jimeng-video-prompts` | 视频提示词六段式模板、模型与参数、抽帧验证、长片拼接 |
| 技能 `jimeng-image-prompts` | 图片提示词、画幅与精细度、参考图、角色设定图、视频首尾帧 |

技能的提示词方法论不依赖账号 —— 即使不填凭据，也能用它们讨论分镜、设计镜头语言、起草画面 prompt。

## 安装

### 前置条件

- **WorkBuddy 5.12 或更高版本**
- **Node.js 20 或更高版本**（连接器是本地进程，需要本机有 `node`）
- **即梦账号**，且有可用积分或会员权益

### 步骤

**1. 克隆仓库**（两个镜像任选，国内推荐 GitCode）

```bash
# 国内镜像（GitCode，无需代理，速度快）
git clone https://gitcode.com/ChengBlack111223/jimeng-studio.git

# 国际镜像（GitHub）
git clone https://github.com/ChengBlack111223/jimeng-studio.git

cd jimeng-studio
```

**2. 装到 WorkBuddy 插件目录**

Windows（PowerShell）：

```powershell
$dst = "$env:USERPROFILE\.workbuddy\plugins\marketplaces\workbuddy-plugins-local"
New-Item -ItemType Directory -Force -Path $dst | Out-Null
Copy-Item -Recurse -Force .\jimeng-studio "$dst\jimeng-studio"
```

macOS / Linux：

```bash
mkdir -p ~/.workbuddy/plugins/marketplaces/workbuddy-plugins-local
cp -r ./jimeng-studio ~/.workbuddy/plugins/marketplaces/workbuddy-plugins-local/
```

> 仓库里已包含运行依赖（`server/node_modules`），**不需要额外 `npm install`**。

**3. 注册到本地市场**

用文本编辑器打开：

```
~/.workbuddy/plugins/marketplaces/workbuddy-plugins-local/.codebuddy-plugin/marketplace.json
```

如果文件不存在就新建，内容如下；如果已存在，把 `jimeng-studio` 这一项加进 `plugins` 数组：

```json
{
  "name": "workbuddy-plugins-local",
  "description": "workbuddy-plugins-local marketplace (auto-generated)",
  "plugins": [
    {
      "name": "jimeng-studio",
      "source": "./jimeng-studio",
      "description": "即梦 AI 生图与生视频，配套分镜与提示词工程技能包",
      "version": "1.0.0"
    }
  ]
}
```

**4. 重启 WorkBuddy**

完全退出后重新打开（不是最小化窗口）。

**5. 启用并填写凭据**

左侧栏 **「插件」** → 找到 **「即梦创作工坊」** → 启用。

首次连接会弹出授权窗口，填入你的即梦 `sessionid`：

1. 浏览器登录 <https://jimeng.jianying.com>
2. 按 `F12` → **Application**（应用）标签
3. 左侧展开 **Cookies** → 选中 `jimeng.jianying.com`
4. 找到 **`sessionid`**，复制它的值
5. 粘贴到授权窗口

凭据只在本机加密存储。**填一次即可长期使用**。

## 怎么用

直接说人话：

```
用即梦生成一张赛博朋克风格的上海夜景，16:9
```

```
帮我把这个故事拆成分镜
```

```
生成一段 10 秒视频：一只白鹤飞过雪山，航拍
```

```
用这张图当首帧生成视频
```

### 可用模型

**图像**：`jimeng-5.0`（默认）/ 4.6 / 4.5 / 4.1 / 4.0 / 3.1 / 3.0

**视频**：`jimeng-video-seedance-2.5-flash` / `jimeng-video-seedance-2.5-pro` / `jimeng-video-3.5-pro` / `jimeng-video-3.0-fast`

> ⚠️ `seedance-2.0` 系列当前被即梦拦截（返回 4013），**不要使用**。

视频参数：时长 4–15 秒、帧率 24/30、分辨率 720p/1080p、参考图最多 2 张（首帧 + 尾帧）。生成结果自带音轨。

## 能力边界

- **不承诺人物锁脸**。参考图只能提高一致性，多镜头之间靠逐字复用人物描述。
- **不支持视频作为参考**，也不支持参考音频或音色。需要时把关键帧截图当首尾帧。
- **单次最长 15 秒**。更长的片子按节拍拆段，用上一段末帧截图作下一段首帧，再 ffmpeg 拼接。
- 只有 3 个工具：生图、生视频、连通性测试。即梦的智能画布、局部重绘、扩图等功能未接入。

## 常见问题

**插件列表里看不到「即梦创作工坊」？**
确认已完全重启 WorkBuddy，并检查 `marketplace.json` 里的 `plugins` 数组是否包含该条目。

**填了 sessionid 还是不能用？**
依次确认：① 重启了 WorkBuddy；② 插件已启用；③ sessionid 是当前账号的（重新登录即梦后会失效）；④ 账号积分充足。

**提示积分不足 / 1006？**
即梦账号积分用完了。每日有免费积分可领，或充值会员。

**日志出现 `1014 system busy`？**
这是即梦对积分查询接口的限制，**不影响生成**，可以忽略。

**生成一直排队？**
即梦高峰期需要排队，状态码 42/45 表示排队中。等待上限约 5 分钟，视频生成通常更久。

## 卸载

删除这两个位置：

```
~/.workbuddy/plugins/marketplaces/workbuddy-plugins-local/jimeng-studio/
~/.workbuddy/plugins/marketplaces/workbuddy-plugins-local/.codebuddy-plugin/marketplace.json 里的 jimeng-studio 条目
```

## 致谢

提示词方法论与分镜参考资料改编自以下开源项目：

- [masonmosen/muse-video-prompt-skill](https://github.com/masonmosen/muse-video-prompt-skill) — 六段式视频提示词模板（MIT）
- [zenstory-ai/drama-skills](https://github.com/zenstory-ai/drama-skills) — 短剧分镜与提示词工程（MIT）
- [c-rick/jimeng-mcp](https://github.com/c-rick/jimeng-mcp) — 即梦 MCP 服务实现（MIT）

## 许可

MIT
