# dsh-custom-modes

为 [DeepSeek Harness](https://www.deepseek.com/)（DSH）桌面端增加「自定义提示词模式」的插件。

在内置模式（标准 / PTC / 极简 / 创造）的基础上叠加你自己的系统提示词，生成新的模式；新模式出现在新会话页面的模式下拉菜单里，并在侧边栏的 **提示词模式** 页面中统一管理。

默认情况下原有系统提示词不会被改动：自定义内容作为一个独立段落追加进去。需要更大的自由度时，可以逐段去掉原有系统提示词，直到只剩你自己写的内容。

## 功能

- 多个自定义模式，可新建、编辑、复制、删除、停用。
- 每个模式选择一个内置模式作为基础，继承它的全部系统提示词与工具。
- 逐段去掉原有系统提示词：列出基础模式的每个段落（平台身份、身份设定、各工具的使用守则、文件引用格式、界面说明等），可预览原文并单独去掉；也可以去掉运行时上下文。
- 按能力开关工具集（终端、文件读写、联网搜索、子代理等）。
- 作用范围：所有工作区，或只在指定工作区内注入自定义提示词。
- 导入 / 导出（JSON），便于备份和分享。
- 界面支持中文和英文。

## 让 Agent 一键安装

把下面整段提示词复制给你的编程 Agent（Claude Code、Codex、Cursor 等），它会完成下载和安装：

```text
请帮我给本机的 DeepSeek Harness（DSH）桌面端安装插件 dsh-custom-modes。
仓库地址：https://github.com/Albertdeng23/dsh-custom-modes

按下面的步骤执行，每一步确认成功后再做下一步：

1. 找到 DSH 命令行工具。先试 `dsh --version`；找不到时使用应用自带的那一份：
   - macOS：/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh
   - 其他系统：在 DeepSeek Harness 安装目录下查找 runtime/cli/bin/dsh
   如果本机没有安装 DeepSeek Harness，停下来告诉我，不要继续。

2. 把仓库克隆到一个长期保留的目录（插件以链接方式安装，这个目录不能删、不能放在临时目录）：
   git clone https://github.com/Albertdeng23/dsh-custom-modes.git ~/dsh-plugins/dsh-custom-modes
   目录已存在时改为进入该目录执行 `git pull`。

3. 确认克隆结果里有这三个文件：lib/index.js、lib/prompt.js、client/client.js。
   缺少任何一个都不要安装——缺少客户端文件会导致 DSH 无法启动。

4. 备份桌面端配置：把 ~/.dsh/profiles/desktop/ 下的 package.json 和 cordis.patch.yml
   复制到 ~/.dsh/profiles/desktop-backup-<当前日期时间>/。
   （如果我设置过 DSH_HOME 环境变量，用它代替 ~/.dsh。）

5. 安装，路径必须是第 2 步克隆目录的绝对路径：
   dsh plugin --profile desktop add link:<克隆目录的绝对路径>

6. 验证：~/.dsh/profiles/desktop/package.json 的 dependencies 里出现 "dsh-custom-modes"，
   并且 dsh.profile.bundles 数组里包含 "dsh-custom-modes"，原有的其他插件条目都还在。

7. 不要替我结束或重启 DeepSeek Harness 进程。告诉我：需要我自己完全退出并重新打开
   DeepSeek Harness，之后侧边栏会出现「提示词模式」，在那里新建模式，保存后可以在
   新会话页面的模式下拉菜单里选用。

如果任何一步失败，或者重启后 DSH 无法启动，执行
   dsh plugin --profile desktop remove dsh-custom-modes
并用第 4 步的备份恢复配置，然后把完整的报错告诉我。

这个插件没有 npm 依赖，不需要 npm install，也不需要构建。
```

## 手动安装

```sh
git clone https://github.com/Albertdeng23/dsh-custom-modes.git ~/dsh-plugins/dsh-custom-modes
dsh plugin --profile desktop add link:$HOME/dsh-plugins/dsh-custom-modes
```

然后完全退出并重新打开 DeepSeek Harness。

没有 `dsh` 命令时，用应用自带的 CLI（macOS）：

```sh
"/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh" plugin --profile desktop add link:$HOME/dsh-plugins/dsh-custom-modes
```

插件没有 npm 依赖，不需要安装依赖或构建。克隆目录是链接安装的来源，安装后请不要删除或移动它。

### 更新与卸载

```sh
# 更新：拉取后重启 DeepSeek Harness
git -C ~/dsh-plugins/dsh-custom-modes pull

# 卸载：执行后重启 DeepSeek Harness
dsh plugin --profile desktop remove dsh-custom-modes
```

卸载不会删除你保存的模式数据（见下文「数据」）。

## 使用

1. 打开侧边栏的 **提示词模式**，点击「新建模式」。
2. 填写下表中的各项并保存。
3. 新建会话时，在模式下拉菜单里选择它；自定义模式排在内置模式之后。

| 项目 | 说明 |
|---|---|
| 名称 / 描述 | 模式下拉菜单中显示的标题与说明 |
| 基础模式 | 标准 / PTC / 极简 / 创造之一，继承其全部原有系统提示词与工具 |
| 自定义提示词 | 原样追加为独立段落 `custom-mode:<id>`，不替换任何原有段落；`{{...}}` 按字面发送 |
| 插入位置 | 原提示词末尾（默认），或紧跟身份设定之后 |
| 原有系统提示词 | 列出基础模式的全部段落，取消勾选即去掉；默认全部保留。影响功能的段落在去掉时会显示后果说明 |
| 去掉运行时上下文 | 不再向模型附带沙箱策略、审批策略等环境信息；DSH 标为必需的条目（如当前工作目录）仍保留 |
| 可用工具集 | 按基础模式的能力行开关（终端、文件、联网、子代理等） |
| 作用范围 | 所有工作区，或仅在指定工作区内注入自定义提示词 |
| 启用 | 停用后从模式下拉菜单中移除 |

## 行为说明

- 修改只影响之后新建的会话；进行中的会话保持原有提示词和工具。
- 会话日志记录的是模式 id。删除或停用模式后，使用过它的历史会话在模式恢复前无法继续对话。导出文件保留 id，重新导入（id 未被占用时）可以恢复。
- 作用范围只控制自定义提示词是否注入：模式在下拉菜单中始终可见，工具集开关不受作用范围影响。
- 基于极简模式时，系统提示词只有一段身份设定，自定义提示词接在其后；此时文本中的 `{{` 会写成 `{ {`，以免被当作提示词变量。
- 自定义模式不能以另一个自定义模式为基础。
- 去掉段落只是不把它发给模型，对应的工具仍然可用；要连工具一起去掉，请在「可用工具集」里关闭。
- 去掉的段落按名称记录。DSH 升级后新增的段落默认保留，需要时再到页面里去掉。
- 去掉段落与自定义提示词一样受作用范围限制：在未勾选的工作区里，提示词与基础模式完全一致。「去掉运行时上下文」不受作用范围影响。
- 几个去掉后影响较大的段落：PTC 模式的 `tools:sdk`（去掉后模型不知道如何编写 `run_code`，基本无法调用工具）；`tool:web_search` / `tool:web_fetch`（其中要求模型把网页内容当作不可信数据）。

## 数据

模式保存在 `$DSH_HOME/plugins/dsh-custom-modes/modes.json`，默认是 `~/.dsh/plugins/dsh-custom-modes/modes.json`，首次保存时创建。文件损坏时插件不会覆盖它，管理页面会提示原因。

## 兼容性

在 DeepSeek Harness 0.2.2-rc.5（macOS）上开发和测试。插件依赖 DSH 的 `agentPresets`、`systemPrompt` 服务以及内置模式的定义；DSH 升级后如果这些接口有变化，模式可能在管理页面显示为「异常」并给出原因。

## 实现

- `lib/index.js`（Host）：读取模式，为每个启用的模式向 `agentPresets` 注册一个 preset（基础模式的插件行 − 关闭的行 + 提示词行），并提供 `/api/dsh-custom-modes/*` 接口。
- `lib/prompt.js`（preset 子插件）：通过 `ctx.systemPrompt.section()` 注入自定义段落，在 `system-prompt/assemble` 流水线中滤掉被去掉的段落，并按会话工作目录判断作用范围。
- `client/client.js`：侧边栏入口与管理页面。
- `cordis.patch.yml`：把插件挂进 DSH 配置的补丁。

## 许可

GPL V3
