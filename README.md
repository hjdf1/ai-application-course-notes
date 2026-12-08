# 《人工智能应用》课程笔记

本仓库用于整理《人工智能应用》课程中的 DeepSeek、GitHub，以及 Windows 环境下在 Codex 中接入 DeepSeek 并调用 API 的实践笔记。仓库公开后，老师和同学可通过本 README 快速了解项目内容并使用其中的操作步骤。

> **在线课程笔记页面：** <https://hjdf1.github.io/ai-application-course-notes/>
>
> 页面支持卡通式阅读界面，并可以直接新增、修改或删除个人笔记。个人笔记保存在当前浏览器中，也可以通过页面按钮导出或导入 JSON 备份。

## 项目特色

| 特色 | 说明 |
| --- | --- |
| 聚焦课程主题 | 内容限定为 DeepSeek 认识、GitHub 使用，以及 Windows 下的 Codex 接入与 API 调用。 |
| Windows 可直接操作 | 配置和接口示例均使用 PowerShell，读者可以从头照做。 |
| 区分两套调用方式 | 明确区分 Codex 使用的 Responses API 与直接调用 DeepSeek 使用的 Chat Completions API，避免混淆地址和协议。 |
| 重视密钥安全 | 所有示例仅使用占位符，说明如何避免把 API Key 上传到公开仓库。 |

## 目录

- [一、认识 DeepSeek](#一认识-deepseek)
- [二、认识 GitHub](#二认识-github)
- [三、Windows 环境说明](#三windows-环境说明)
- [四、在 Codex 中将 DeepSeek 配置为模型提供方：方法一](#四在-codex-中将-deepseek-配置为模型提供方方法一)
- [五、调用 DeepSeek API](#五调用-deepseek-api)
- [六、常见问题与检查方法](#六常见问题与检查方法)
- [七、参考资料](#七参考资料)

## 一、认识 DeepSeek

### 1. DeepSeek 是什么

DeepSeek 是提供大语言模型能力的 AI 平台。用户既可以通过网页或客户端使用 DeepSeek，也可以申请 API Key，通过程序调用 DeepSeek 模型，把对话、内容生成、代码辅助、信息提取、工具调用等能力接入自己的应用或开发工具。

在《人工智能应用》课程中，可以重点关注以下三层：

1. **模型层**：选择要使用的 DeepSeek 模型，例如 `deepseek-flash` 或 `deepseek-v4-pro`。
2. **接口层**：按照接口协议发送请求，并读取模型返回的内容和 token 用量。
3. **工具层**：把 DeepSeek 接入 Codex 等开发工具，在日常编程任务中使用模型。

### 2. 当前常用模型

根据 DeepSeek 当前接口文档：

| 模型名 | 主要定位 | 使用提示 |
| --- | --- | --- |
| `deepseek-flash` | 快速模型，支持文本，也可接收图片输入 | 适合日常问答、编程辅助和多模态输入。 |
| `deepseek-v4-pro` | 能力更强的专业模型 | 适合更复杂的推理、分析和代码任务。 |

模型名称会随平台更新而变化。配置或调用前，应以 DeepSeek 官方接口文档中当前列出的模型名为准，不要在旧教程中直接照抄已经停用的模型名。

### 3. 需要认识的 API 概念

**API Key**

API Key 相当于程序访问 DeepSeek 的凭证，通常以 `sk-` 开头。它可以产生调用费用，也可能访问账户额度，因此不能公开分享，不能提交到 GitHub，不能写进课程报告或聊天记录。

**请求与响应**

调用 API 时，客户端发送一个 HTTP 请求，通常包含：

- `model`：使用哪个模型；
- `messages`：对话消息列表；
- `stream`：是否流式返回；
- `thinking` 或 `reasoning_effort`：是否启用思考模式以及思考强度；
- `max_tokens`：限制本次输出的 token 数量。

接口返回对话结果、结束原因、token 用量等信息。程序读取结果时，不能只假设返回一定成功，还应检查 HTTP 状态码和错误信息。

**上下文**

`messages` 中既有当前问题，也可以包含前面的对话和系统提示。上下文越长，通常消耗的 token 越多，因此长对话和长文件处理需要关注模型上下文上限及费用。

**思考模式与推理强度**

DeepSeek 支持通过 `thinking` 控制思考模式，也可以使用 `reasoning_effort` 调整推理强度。推理越深入，通常耗时和 token 用量也可能增加。普通问答可先使用较低开销配置，复杂任务再提高推理强度。

**Chat Completions 与 Responses**

这两个名称描述的是不同的接口协议，不能只替换 URL 就混用：

- DeepSeek 直接调用的常用接口是 `POST https://api.deepseek.com/chat/completions`；
- Codex 接入 DeepSeek 时，官方配置使用 `wire_api = "responses"`，由 DeepSeek 提供 Responses API 兼容能力。

### 4. 使用边界

DeepSeek 的生成结果仍然需要人工检查。代码可能存在错误，事实性内容可能需要核验，涉及隐私、账号、费用或关键决策的内容应特别谨慎。不要把未脱敏的身份证号、密码、API Key、内部资料或他人的隐私数据发送给模型。

## 二、认识 GitHub

### 1. GitHub 是什么

GitHub 是基于 Git 的代码托管和协作平台。Git 负责记录文件版本，GitHub 负责在云端保存仓库，并提供网页浏览、问题讨论、协作和发布等功能。

可以这样区分：

- **Git**：版本控制工具，记录每次修改；
- **GitHub**：托管 Git 仓库的网站和协作平台；
- **仓库（Repository）**：一个项目及其版本历史的集合；
- **README.md**：仓库首页最常见的说明文件，GitHub 会自动渲染其中的 Markdown 内容。

本课程笔记仓库中的 `README.md` 会在仓库首页直接显示，适合让老师和同学快速了解项目特色、配置方法和 API 示例。

### 2. 本项目中会遇到的 GitHub 概念

| 概念 | 含义 | 在本项目中的作用 |
| --- | --- | --- |
| Repository / 仓库 | 保存项目文件的云端空间 | 保存《人工智能应用》课程笔记。 |
| Public / 公开仓库 | 互联网上可读取的仓库 | 老师和同学无需私下传输文件即可访问。 |
| Commit / 提交 | 一次有说明的文件版本记录 | 记录笔记的创建或修改。 |
| Branch / 分支 | 从某个版本继续开发的独立线路 | 在不影响主版本的情况下修改内容。 |
| Pull Request / PR | 请求把一个分支的修改合并到另一个分支 | 用于审阅和讨论修改。 |
| Issue | 问题或任务记录 | 可用于记录笔记错误或改进事项。 |
| Fork | 复制他人的仓库到自己的账户 | 学生可在自己的副本中练习修改。 |
| Clone | 把云端仓库下载到本地 | 在本地编辑笔记。 |

### 3. 公开访问与编辑权限

公开仓库允许任何人通过网址查看和下载 README。公开不等于任何人都能直接修改主分支：

- 访问者可以阅读、复制或收藏公开内容；
- 要直接修改原仓库，通常需要有写权限，或被添加为协作者；
- 没有写权限的人可以先 Fork，再提交 Pull Request；
- 涉及 API Key 的内容绝不能因为仓库“公开”而被当作普通课程材料上传。

### 4. 适合课程笔记的基本流程

1. 在 GitHub 创建仓库并编写 `README.md`；
2. 把仓库链接发给老师和同学；
3. 修改内容时写清楚 commit 说明；
4. 较大修改通过分支和 Pull Request 提交，便于比较差异；
5. 每次发布前再次检查是否误传密钥、账号或个人数据。

## 三、Windows 环境说明

本节面向 Windows 10/11 用户，命令均在 **Windows PowerShell** 中执行。

### 1. 前置条件

继续配置前，应确认：

- 已安装 Codex CLI、ChatGPT 桌面端或 VS Code 的 Codex 插件；
- 至少成功运行过一次 Codex，使 `%USERPROFILE%\.codex` 目录存在；
- 已注册 DeepSeek Platform，并创建可用的 API Key；
- 当前网络可以访问 DeepSeek 官方脚本地址和 API 地址。

Codex CLI、ChatGPT 桌面端和 VS Code 的 Codex 插件通常共用同一份配置文件。配置一次后，相关客户端会读取相同的模型设置。

### 2. 打开 PowerShell

1. 按 `Win` 键；
2. 输入 `PowerShell`；
3. 打开 **Windows PowerShell**；
4. 进入准备运行 Codex 的项目目录。

检查 Codex 配置目录是否存在：

```powershell
Test-Path "$env:USERPROFILE\.codex"
```

返回 `True` 表示目录已经存在；返回 `False` 时，先启动一次 Codex 并完成初始化。

### 3. 默认配置位置

Windows 下 Codex 的主要配置位置如下：

```text
C:\Users\<用户名>\.codex\config.toml
C:\Users\<用户名>\.codex\models.json
```

其中 `config.toml` 保存模型提供方和默认模型，`models.json` 保存自定义模型的元数据。使用本文的方法一时，不需要手工编写这两个文件，脚本会自动处理。

> 注意：配置文件中可能包含 DeepSeek API Key。截图、复制配置或提交文件前，必须先隐藏或删除密钥。

## 四、在 Codex 中将 DeepSeek 配置为模型提供方：方法一

### 1. 方法一说明

DeepSeek 官方提供了一键配置脚本。Windows 用户可在 PowerShell 中运行脚本，然后按菜单选择模型。脚本会自动完成以下工作：

- 备份原有的 `%USERPROFILE%\.codex\config.toml`；
- 写入模型目录 `%USERPROFILE%\.codex\models.json`；
- 配置 DeepSeek 模型提供方；
- 保存默认模型和相关推理参数；
- 检查生成结果后再应用配置。

官方脚本会优先备份现有配置，适合已经正常使用 Codex、但现在想切换到 DeepSeek 的用户。

### 2. 运行官方一键脚本

在 Windows PowerShell 中执行：

```powershell
irm https://cdn.deepseek.com/api-docs/codex-deepseek-setup-en.ps1 | iex
```

这条命令包括两部分：

- `irm`：即 `Invoke-RestMethod`，从 DeepSeek 官方 CDN 获取 PowerShell 脚本；
- `iex`：即 `Invoke-Expression`，执行获取到的脚本。

如果需要先下载并检查脚本内容，可以执行：

```powershell
$setupUrl = "https://cdn.deepseek.com/api-docs/codex-deepseek-setup-en.ps1"
$setupFile = Join-Path $env:TEMP "codex-deepseek-setup-en.ps1"
Invoke-WebRequest -Uri $setupUrl -OutFile $setupFile
Get-Content $setupFile
& $setupFile
```

检查脚本来源和内容后，再执行最后一行。

### 3. 按菜单选择操作

脚本启动后会显示菜单。按照官方说明：

| 菜单项 | 作用 | 适用情况 |
| --- | --- | --- |
| `1` | 将 `deepseek-flash` 配置为默认模型 | 日常使用，兼顾响应速度；该模型也支持图片输入。 |
| `2` | 将 `deepseek-v4-pro` 配置为默认模型 | 需要更强推理或复杂代码任务时使用。 |
| `9` | 恢复默认 Codex 配置并删除 DeepSeek 相关配置 | 想回到接入前状态时使用。 |

首次运行时会要求输入 DeepSeek API Key。输入时不要把密钥发给其他人，也不要把包含密钥的终端截图发到班级群。

### 4. 脚本如何与 Codex 通信

方法一完成后，`config.toml` 中会出现与下面等价的关键配置，但实际文件中的 API Key 不应公开：

```toml
model = "deepseek-flash"
model_provider = "deepseek"

[model_providers.deepseek]
name = "deepseek"
base_url = "https://api.deepseek.com/"
wire_api = "responses"
experimental_bearer_token = "<你的 DeepSeek API Key>"
```

关键字段含义：

| 字段 | 含义 |
| --- | --- |
| `model` | Codex 默认调用的模型。 |
| `model_provider` | 使用的模型提供方 ID。 |
| `base_url` | DeepSeek API 的根地址。 |
| `wire_api` | Codex 与 DeepSeek 通信使用的协议，这里是 `responses`。 |
| `experimental_bearer_token` | 认证用的 API Key；真实值只能保存在本机配置中。 |

本节配置的是 **Codex 的 Responses API 接入方式**。不要把它与第五节的直接 Chat Completions 调用混淆。

### 5. 脚本的其他行为

当前官方脚本还会：

- 写入自定义模型目录 `models.json`，让 Codex 知道 DeepSeek 模型的上下文、工具调用和推理能力；
- 开启 Codex 不稳定功能相关的告警抑制；
- 启用 DeepSeek 的独立联网搜索能力；
- 设置桌面端可选的推理强度档位。

独立联网搜索会产生额外的 Search/Fetch 请求，并按官方规则计费。如果不需要联网搜索，官方文档给出的关闭方式是在 `config.toml` 顶层、第一个 `[section]` 之前加入：

```toml
web_search = "disabled"
```

修改后重启 Codex。之后如果重新运行一键脚本并选择模型，脚本可能再次开启搜索功能。

### 6. 确认配置是否生效

先只检查不含密钥的关键字段：

```powershell
$configPath = "$env:USERPROFILE\.codex\config.toml"
Get-Content $configPath | Select-String -Pattern '^model\s*=|^model_provider\s*=|^base_url\s*=|^wire_api\s*='
```

应能看到类似内容：

```text
model = "deepseek-flash"
model_provider = "deepseek"
base_url = "https://api.deepseek.com/"
wire_api = "responses"
```

随后重启 Codex 客户端。

在 **Codex CLI** 中，进入项目目录并运行：

```powershell
codex
```

检查启动界面显示的模型名称。在 **ChatGPT 桌面端**中，模型选择器可能显示“自定义”、`deepseek-flash` 或 `deepseek-v4-pro`。在 **VS Code Codex 插件**中，扩展会读取同一份配置。

### 7. 备份与恢复

官方脚本会把原配置备份到：

```text
%USERPROFILE%\.codex\backup-deepseek\
```

恢复时优先重新运行方法一脚本并选择菜单项 `9`。恢复到原先的 Codex 登录方式后，之前的官方会话会重新显示。

### 8. 会话记录为什么可能“消失”

切换到第三方 API 后，Codex 可能按登录方式分组展示会话。原先使用 ChatGPT 官方订阅产生的会话通常没有被删除，只是当前分组不显示。恢复原来的登录和提供方配置后，它们会重新出现。

## 五、调用 DeepSeek API

### 1. 接口概览

DeepSeek 的基础对话接口如下：

```text
POST https://api.deepseek.com/chat/completions
```

必需信息：

| 项目 | 值或说明 |
| --- | --- |
| HTTP 方法 | `POST` |
| 请求地址 | `https://api.deepseek.com/chat/completions` |
| 认证方式 | `Authorization: Bearer <DeepSeek API Key>` |
| 内容类型 | `application/json` |
| 模型 | `deepseek-flash` 或 `deepseek-v4-pro` |
| 消息列表 | `messages`，至少一条消息 |

如果使用 OpenAI SDK 的兼容地址，基础地址为：

```text
https://api.deepseek.com
```

本节直接调用 Chat Completions API，不经过 Codex 的 `responses` 适配层。

### 2. 在 PowerShell 中准备 API Key

为避免把密钥硬编码在示例文件中，先在当前 PowerShell 会话设置环境变量：

```powershell
$env:DEEPSEEK_API_KEY = Read-Host "请输入 DeepSeek API Key"
```

检查是否已经设置，但不要打印完整密钥：

```powershell
if ([string]::IsNullOrWhiteSpace($env:DEEPSEEK_API_KEY)) {
    Write-Host "未设置 API Key"
} else {
    Write-Host "API Key 已设置"
}
```

这种写法只影响当前 PowerShell 窗口。关闭窗口后，环境变量会消失，不会写入公开仓库。

### 3. 发起一次普通对话请求

下面的示例使用 `deepseek-flash`，开启思考模式，但不使用流式输出：

```powershell
$headers = @{
    Authorization = "Bearer $env:DEEPSEEK_API_KEY"
}

$bodyObject = @{
    model = "deepseek-flash"
    messages = @(
        @{
            role = "system"
            content = "你是一名《人工智能应用》课程的助教。请使用中文回答。"
        }
        @{
            role = "user"
            content = "请用三句话说明什么是大语言模型。"
        }
    )
    thinking = @{
        type = "enabled"
    }
    reasoning_effort = "high"
    stream = $false
}

$json = $bodyObject | ConvertTo-Json -Depth 10
$bodyBytes = [System.Text.Encoding]::UTF8.GetBytes($json)

try {
    $response = Invoke-RestMethod `
        -Method Post `
        -Uri "https://api.deepseek.com/chat/completions" `
        -Headers $headers `
        -ContentType "application/json; charset=utf-8" `
        -Body $bodyBytes

    $response.choices[0].message.content
} catch {
    Write-Host "请求失败：" -ForegroundColor Red
    $_.ErrorDetails.Message
}
```

请求字段说明：

| 字段 | 示例值 | 说明 |
| --- | --- | --- |
| `model` | `deepseek-flash` | 指定调用的模型。 |
| `messages` | 消息数组 | 包含系统提示和用户问题。 |
| `thinking.type` | `enabled` | 启用思考模式；设为 `disabled` 可关闭。 |
| `reasoning_effort` | `high` | 设置思考强度。 |
| `stream` | `$false` | 一次性返回完整结果。 |

### 4. 读取响应内容

可以把响应保存为变量后分别读取：

```powershell
$response.choices[0].message.content
$response.choices[0].message.reasoning_content
$response.choices[0].finish_reason
$response.usage.total_tokens
```

常见字段含义：

| 字段 | 含义 |
| --- | --- |
| `choices[0].message.content` | 模型返回给用户的最终回答。 |
| `choices[0].message.reasoning_content` | 思考模式下的推理内容；普通模式或接口未返回时可能为空。 |
| `choices[0].finish_reason` | 结束原因，例如 `stop`、`length`、`content_filter`、`tool_calls`。 |
| `usage.prompt_tokens` | 输入消耗的 token 数。 |
| `usage.completion_tokens` | 输出消耗的 token 数。 |
| `usage.total_tokens` | 本次请求的 token 总用量。 |

如果 `finish_reason` 是 `length`，说明输出达到长度或上下文限制，可以提高 `max_tokens` 或缩短输入。

### 5. 流式输出说明

将请求中的：

```powershell
stream = $false
```

改为：

```powershell
stream = $true
```

后，接口会以 SSE（Server-Sent Events）格式逐步发送结果，最后以 `data: [DONE]` 结束。普通 `Invoke-RestMethod` 更适合先验证非流式请求；流式客户端需要逐块读取并解析事件，不能用同一种方式直接读取完整对象。

### 6. 请求示例的结构

对应的 JSON 请求体在逻辑上类似：

```json
{
  "model": "deepseek-flash",
  "messages": [
    {
      "role": "system",
      "content": "你是一名《人工智能应用》课程的助教。请使用中文回答。"
    },
    {
      "role": "user",
      "content": "请用三句话说明什么是大语言模型。"
    }
  ],
  "thinking": {
    "type": "enabled"
  },
  "reasoning_effort": "high",
  "stream": false
}
```

不要把示例中的 Key 占位符替换后直接提交到 Git 仓库。PowerShell 示例从当前会话的环境变量读取密钥，更适合作业提交和公开分享。

### 7. 错误排查

| 现象 | 常见原因 | 检查方法 |
| --- | --- | --- |
| `401 Unauthorized` | API Key 错误、过期或没有正确传入 | 重新创建 Key，并检查 `Authorization` 是否为 Bearer 格式。 |
| `400 Bad Request` | 请求 JSON 字段错误、模型名不存在或参数组合不合法 | 对照官方接口文档检查 `model`、`messages` 和参数类型。 |
| `402` 或额度错误 | 账户余额或可用额度不足 | 登录 DeepSeek Platform 检查账户状态。 |
| `429 Too Many Requests` | 请求过快或达到限速 | 降低请求频率并稍后重试。 |
| 中文乱码 | 请求体编码不正确 | 使用 UTF-8 字节数组并设置 `charset=utf-8`。 |
| 长时间没有返回 | 推理强度高、输入过长或网络异常 | 先缩短输入，使用较低 `reasoning_effort`，并检查网络。 |

发生错误时，不要公开包含请求头、完整配置或 API Key 的错误截图。只保留状态码、错误类型和必要的脱敏信息。

## 六、常见问题与检查方法

### 1. 一键脚本提示下载失败

确认 PowerShell 可以访问 DeepSeek 官方 CDN。检查 URL 是否完整：

```text
https://cdn.deepseek.com/api-docs/codex-deepseek-setup-en.ps1
```

网络代理、DNS 或安全软件拦截都可能导致下载失败。不要在未确认来源的情况下从陌生镜像下载替代脚本。

### 2. 脚本运行成功，但 Codex 仍使用旧模型

按顺序检查：

1. 完整关闭并重新启动 Codex；
2. 确认 `%USERPROFILE%\.codex\config.toml` 中 `model_provider` 为 `deepseek`；
3. 确认 `base_url` 为 `https://api.deepseek.com/`；
4. 确认 `wire_api` 为 `responses`；
5. 检查当前客户端是否读取了另一份配置。

只检查上述字段，不要直接分享完整配置。

### 3. API 能直接调用，但 Codex 不能使用

直接 API 示例使用 `/chat/completions`，Codex 自定义提供方配置使用 `wire_api = "responses"`。如果错误地让 Codex 使用 Chat Completions 参数或给直接请求使用 Codex 的完整地址，都会出现协议不匹配。应分别按照对应章节检查。

### 4. 如何避免密钥泄露

提交课程笔记前执行人工检查：

```powershell
Get-ChildItem -File -Recurse |
    Select-String -Pattern 'sk-[A-Za-z0-9_-]{8,}' |
    Select-Object Path, LineNumber
```

该命令只列出可能含有密钥的文件和行号，不应把完整配置内容发布到公开群聊。即使之后删除文件，Git 历史仍可能保留旧内容；一旦密钥误传，应立即在 DeepSeek Platform 撤销并重新创建。

### 5. 仓库是否适合老师和同学访问

公开仓库建立后，把仓库首页网址发给老师和同学即可阅读。任何拥有网址的人都能查看公开内容，因此发布前必须确认：

- 没有真实 API Key；
- 没有账号密码或个人隐私；
- 没有未经允许上传的课程材料；
- 示例中的个人信息只使用占位符。

## 七、参考资料

以下资料用于核对本文中的模型名、配置字段和接口参数：

- [DeepSeek：接入 Codex](https://api-docs.deepseek.com/zh-cn/quick_start/agent_integrations/codex/)
- [DeepSeek：Your First API Call](https://api-docs.deepseek.com/)
- [DeepSeek：Chat Completions API](https://api-docs.deepseek.com/zh-cn/api/create-chat-completion/)
- [GitHub Docs：About repositories](https://docs.github.com/en/repositories/creating-and-managing-repositories/about-repositories)
- [GitHub Docs：About READMEs](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes)

