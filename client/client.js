window.__ModuleLoader__.load({ id: "dsh-custom-modes", factory: (require) => {
	var module = { exports: {} };
	var exports = module.exports;
	const React = require("react");
	const h = React.createElement;
	const { useCallback, useEffect, useMemo, useRef, useState } = React;

	const name = "dsh-custom-modes";
	const inject = ["slots", "locale"];
	const NS = "dsh-custom-modes";
	const RPC = "/api/dsh-custom-modes";
	const EXPORT_TYPE = "dsh-custom-modes";

	/* ------------------------------------------------------------------ *
	 * Copy                                                               *
	 * ------------------------------------------------------------------ */

	const zh = {
		nav: "提示词模式",
		title: "自定义提示词模式",
		subtitle: "在内置模式的基础上叠加你自己的系统提示词。保存后的模式会出现在新会话的模式选择器中。",
		newMode: "新建模式",
		importModes: "导入",
		exportAll: "导出全部",
		exportOne: "导出",
		duplicate: "复制为新模式",
		remove: "删除",
		save: "保存",
		saving: "保存中…",
		create: "创建模式",
		discard: "放弃修改",
		loading: "加载中…",
		retry: "重试",
		empty: "还没有自定义模式",
		emptyHint: "新建一个模式：选择基础模式，写下要追加的提示词，保存后即可在模式选择器中选用。",
		unsaved: "未保存",
		draftName: "新模式",
		copySuffix: " 副本",
		fName: "名称",
		fNameHint: "显示在模式选择器中",
		fDescription: "描述",
		fDescriptionHint: "模式选择器中名称下方的说明文字",
		fBase: "基础模式",
		fBaseHint: "继承该模式的原有系统提示词和工具；自定义提示词在其基础上追加。原有段落默认全部保留，可在下方逐段去掉。",
		fPrompt: "自定义提示词",
		fPromptHint: "原样发送给模型，作为系统提示词中的独立段落。",
		fPromptPlaceholder: "例如：始终使用简体中文回答；修改代码前先说明方案……",
		fPosition: "插入位置",
		posEnd: "追加在原提示词末尾",
		posStart: "紧跟身份设定之后",
		posComplete: "该基础模式的系统提示词只有一段身份设定，自定义提示词会接在它的后面。",
		fTools: "可用工具集",
		fToolsHint: "取消勾选会从该模式中移除对应的能力。部分能力互相依赖，保存后如有问题会在此页显示原因。",
		toolsAllOn: "全部启用",
		fScope: "作用范围",
		scopeAll: "所有工作区",
		scopeSome: "仅指定工作区",
		scopeHint: "模式在选择器中始终可见；在未勾选的工作区中选用时，自定义提示词不会注入，行为与基础模式的提示词一致。工具集设置不受作用范围影响。",
		scopeNone: "请至少勾选一个工作区",
		scopeMissing: "（已不在工作区列表中）",
		fSections: "原有系统提示词",
		fSectionsHint: "基础模式的系统提示词由下列段落组成。取消勾选即从该模式中去掉；去掉的段落不会发送给模型。",
		sectionsLoading: "正在读取基础模式的提示词段落…",
		sectionsError: "无法读取基础模式的提示词段落：",
		sectionsRemoveAll: "全部去掉",
		sectionsKeepAll: "全部保留",
		sectionsSummary: "保留 {kept} / {total} 段，约 {chars} 字符",
		sectionEmpty: "当前为空，按会话情况动态生成",
		sectionTruncated: "\n…（仅显示前 {count} 字符）",
		sectionStale: "当前基础模式中没有这一段",
		fRuntime: "去掉运行时上下文",
		fRuntimeHint: "运行时上下文是每轮附带给模型的环境信息（沙箱策略、审批策略、子代理委派等）。去掉后模型不再了解这些边界；DSH 标为必需的条目（如当前工作目录）仍会保留。此开关不受作用范围影响。",
		secTool: "工具守则：{tool}",
		"sec.harness:identity": "平台身份",
		"sec.deployment:persona-prefix": "身份设定",
		"sec.deployment:persona-suffix": "身份设定（结尾）",
		"sec.plan:policy": "计划模式规则",
		"sec.team:policy": "团队协作规则",
		"sec.tools:ptc-only": "PTC：只能调用 run_code",
		"sec.tools:sdk": "PTC：run_code 编写说明",
		"sec.mcp-resource-servers": "MCP 资源服务器",
		"sec.ui:deliverable-file-references": "文件引用与交付格式",
		"sec.harness:source": "DSH 源码位置说明",
		"sec.app:web-surface": "界面说明（Web GUI）",
		"sec.structured-output": "结构化输出",
		warnSdk: "去掉后模型不知道如何编写 run_code，在 PTC 模式下基本无法调用任何工具。",
		warnPtcOnly: "去掉后模型可能直接调用不存在的工具而失败。",
		warnUntrusted: "这一段要求模型把网页内容当作不可信数据。去掉后更容易被网页中的指令误导。",
		warnTool: "工具仍然可用，但模型失去这条使用守则。",
		warnDeliverable: "去掉后回复中的文件链接和文件卡片可能不再规范。",
		warnPersona: "这一段告诉模型它是谁、使用的模型名称。去掉后建议在自定义提示词里自行说明。",
		fEnabled: "启用该模式",
		fEnabledHint: "停用后不再出现在模式选择器中；使用该模式的历史会话在重新启用前无法继续。",
		chars: "{count} 字符",
		basedOn: "基于{base}",
		stActive: "已生效",
		stDisabled: "已停用",
		stBroken: "加载失败",
		stFailed: "未注册",
		problem: "该模式当前无法使用：",
		noteNewSessions: "修改只影响之后新建的会话，进行中的会话保持原有提示词和工具。",
		saved: "已保存。新会话可在模式选择器中选用「{name}」。",
		savedProblem: "已保存，但模式加载失败，原因见下方。",
		removed: "已删除「{name}」",
		confirmRemove: "删除「{name}」？使用该模式的历史会话将无法继续对话。",
		confirmRemoveYes: "确认删除",
		cancel: "取消",
		confirmDiscard: "当前修改尚未保存，确定放弃？",
		imported: "已导入 {count} 个模式",
		importInvalid: "无法导入：文件不是有效的模式导出文件",
		exported: "已导出 {count} 个模式",
		exportCopied: "无法保存文件，已将导出内容复制到剪贴板",
		nothingToExport: "没有可导出的模式",
		storePath: "模式保存在 {path}",
		"base.standard": "标准模式",
		"base.ptc": "PTC 模式",
		"base.minimal": "极简模式",
		"base.cordis": "创造模式",
		"row.agent-instructions": "项目指令文件（AGENTS.md 等）",
		"row.time-context": "当前时间",
		"row.tool-bash": "终端（bash）",
		"row.tool-pwsh": "终端（PowerShell，仅 Windows）",
		"row.tool-fs": "文件读取、写入与编辑",
		"row.tool-fs-search": "文件检索（glob / grep）",
		"row.tool-jobs": "后台任务",
		"row.tool-schedule": "定时任务",
		"row.skill-filesystem": "技能目录",
		"row.tool-skill": "技能工具",
		"row.command-goal": "/goal 命令",
		"row.tool-goal": "目标工具",
		"row.planning": "计划模式",
		"row.compaction": "上下文压缩",
		"row.delegation": "子代理与工作流",
		"row.tool-ask-user": "向用户提问",
		"row.tool-todo": "待办清单",
		"row.tool-web": "联网搜索与网页抓取",
		"row.present": "成果展示",
		"row.tool-office": "Office 文档",
		"row.tool-plugin-manager": "插件管理",
		"row.persistent-shell": "持久终端",
		"row.tool-executor-ptc": "程序化工具调用（PTC）",
		"row.tool-cordis": "DSH 运行时检查（创造模式）",
		"row.tool-plugin-market": "插件市场",
	};

	const en = {
		nav: "Prompt modes",
		title: "Custom prompt modes",
		subtitle: "Layer your own system prompt on top of a built-in mode. Saved modes appear in the mode picker of a new session.",
		newMode: "New mode",
		importModes: "Import",
		exportAll: "Export all",
		exportOne: "Export",
		duplicate: "Duplicate",
		remove: "Delete",
		save: "Save",
		saving: "Saving…",
		create: "Create mode",
		discard: "Discard changes",
		loading: "Loading…",
		retry: "Retry",
		empty: "No custom modes yet",
		emptyHint: "Create a mode: pick a base mode, write the prompt to add, and save. It then appears in the mode picker.",
		unsaved: "Unsaved",
		draftName: "New mode",
		copySuffix: " copy",
		fName: "Name",
		fNameHint: "Shown in the mode picker",
		fDescription: "Description",
		fDescriptionHint: "The line under the name in the mode picker",
		fBase: "Base mode",
		fBaseHint: "Inherits this mode's system prompt and tools. Your prompt is added on top. Original sections are all kept by default and can be removed one by one below.",
		fPrompt: "Custom prompt",
		fPromptHint: "Sent to the model as written, as a separate section of the system prompt.",
		fPromptPlaceholder: "For example: Always explain the plan before changing code…",
		fPosition: "Position",
		posEnd: "After the original prompt",
		posStart: "Right after the identity section",
		posComplete: "This base mode's system prompt is a single identity section; your prompt is appended to it.",
		fTools: "Tool set",
		fToolsHint: "Unchecking removes that capability from the mode. Some capabilities depend on each other; a problem after saving is shown on this page.",
		toolsAllOn: "Enable all",
		fScope: "Scope",
		scopeAll: "All workspaces",
		scopeSome: "Selected workspaces only",
		scopeHint: "The mode is always listed in the picker. Used in a workspace that is not checked, the custom prompt is not injected and the prompt matches the base mode. The tool set is not affected by scope.",
		scopeNone: "Check at least one workspace",
		scopeMissing: " (no longer in the workspace list)",
		fSections: "Original system prompt",
		fSectionsHint: "The base mode's system prompt is made of the sections below. Uncheck one to remove it from this mode; removed sections are not sent to the model.",
		sectionsLoading: "Reading the base mode's prompt sections…",
		sectionsError: "Could not read the base mode's prompt sections: ",
		sectionsRemoveAll: "Remove all",
		sectionsKeepAll: "Keep all",
		sectionsSummary: "Keeping {kept} of {total} sections, about {chars} characters",
		sectionEmpty: "Empty right now; generated when the session needs it",
		sectionTruncated: "\n… (first {count} characters shown)",
		sectionStale: "Not part of the current base mode",
		fRuntime: "Remove the runtime context",
		fRuntimeHint: "The runtime context is environment information sent with every turn (sandbox policy, approval policy, subagent delegation and so on). Without it the model no longer knows these limits; entries DSH marks as required, such as the working directory, are kept. This switch is not affected by scope.",
		secTool: "Tool guidance: {tool}",
		"sec.harness:identity": "Platform identity",
		"sec.deployment:persona-prefix": "Persona",
		"sec.deployment:persona-suffix": "Persona (closing)",
		"sec.plan:policy": "Plan mode rules",
		"sec.team:policy": "Team rules",
		"sec.tools:ptc-only": "PTC: run_code is the only tool",
		"sec.tools:sdk": "PTC: how to write run_code",
		"sec.mcp-resource-servers": "MCP resource servers",
		"sec.ui:deliverable-file-references": "File references and deliverables",
		"sec.harness:source": "DSH source checkout note",
		"sec.app:web-surface": "Interface note (Web GUI)",
		"sec.structured-output": "Structured output",
		warnSdk: "Without this the model does not know how to write run_code and can barely call any tool in PTC mode.",
		warnPtcOnly: "Without this the model may call tools that do not exist and fail.",
		warnUntrusted: "This section tells the model to treat web content as untrusted data. Without it the model is easier to mislead with instructions found in pages.",
		warnTool: "The tool stays available, but the model loses this guidance.",
		warnDeliverable: "Without this, file links and file cards in replies may be less consistent.",
		warnPersona: "This section tells the model who it is and which model it runs on. Consider stating that in your own prompt.",
		fEnabled: "Enable this mode",
		fEnabledHint: "A disabled mode leaves the mode picker; sessions that used it cannot continue until it is enabled again.",
		chars: "{count} characters",
		basedOn: "Based on {base}",
		stActive: "Active",
		stDisabled: "Disabled",
		stBroken: "Failed to load",
		stFailed: "Not registered",
		problem: "This mode cannot be used right now: ",
		noteNewSessions: "Changes apply to sessions created afterwards; running sessions keep their prompt and tools.",
		saved: "Saved. New sessions can pick \"{name}\" in the mode picker.",
		savedProblem: "Saved, but the mode failed to load. See the reason below.",
		removed: "Deleted \"{name}\"",
		confirmRemove: "Delete \"{name}\"? Sessions that used this mode will not be able to continue.",
		confirmRemoveYes: "Delete",
		cancel: "Cancel",
		confirmDiscard: "Discard unsaved changes?",
		imported: "Imported {count} mode(s)",
		importInvalid: "Cannot import: the file is not a valid mode export",
		exported: "Exported {count} mode(s)",
		exportCopied: "The file could not be saved; the export was copied to the clipboard",
		nothingToExport: "There are no modes to export",
		storePath: "Modes are stored in {path}",
		"base.standard": "Standard mode",
		"base.ptc": "PTC mode",
		"base.minimal": "Minimal mode",
		"base.cordis": "Creator mode",
		"row.agent-instructions": "Project instruction files (AGENTS.md etc.)",
		"row.time-context": "Current time",
		"row.tool-bash": "Shell (bash)",
		"row.tool-pwsh": "Shell (PowerShell, Windows only)",
		"row.tool-fs": "File read, write and edit",
		"row.tool-fs-search": "File search (glob / grep)",
		"row.tool-jobs": "Background jobs",
		"row.tool-schedule": "Scheduled tasks",
		"row.skill-filesystem": "Skill directories",
		"row.tool-skill": "Skill tool",
		"row.command-goal": "/goal command",
		"row.tool-goal": "Goal tool",
		"row.planning": "Plan mode",
		"row.compaction": "Context compaction",
		"row.delegation": "Subagents and workflows",
		"row.tool-ask-user": "Ask the user",
		"row.tool-todo": "Todo list",
		"row.tool-web": "Web search and fetch",
		"row.present": "Present results",
		"row.tool-office": "Office documents",
		"row.tool-plugin-manager": "Plugin manager",
		"row.persistent-shell": "Persistent shell",
		"row.tool-executor-ptc": "Programmatic tool calling (PTC)",
		"row.tool-cordis": "DSH runtime inspection (creator mode)",
		"row.tool-plugin-market": "Plugin market",
	};

	/* ------------------------------------------------------------------ *
	 * Styles (host theme tokens only)                                    *
	 * ------------------------------------------------------------------ */

	const CSS = `
.dcm-page { box-sizing: border-box; display: flex; flex-direction: column; width: 100%; min-width: 0; height: 100%; min-height: 0; overflow: hidden; background: var(--lc-canvas, var(--dsw-alias-bg-base)); color: var(--dsw-alias-label-primary); font-size: 13px; container: dcm-page / inline-size; }
.dcm-page *, .dcm-page *::before, .dcm-page *::after { box-sizing: border-box; }
.dcm-head { flex: none; display: flex; flex-wrap: wrap; align-items: flex-end; gap: 12px; padding: 28px clamp(16px, 2.5cqi, 32px) 16px; }
[data-platform=darwin] .dcm-page .dcm-head { padding-top: calc(28px + var(--dsh-frame-top-clearance, 0px)); }
.dcm-head-text { flex: 1 1 320px; min-width: 0; }
.dcm-title { margin: 0; font-size: 18px; font-weight: 600; line-height: 26px; }
.dcm-subtitle { margin: 4px 0 0; color: var(--dsw-alias-label-secondary); line-height: 20px; }
.dcm-actions { display: flex; flex-wrap: wrap; gap: 8px; }
.dcm-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 30px; padding: 5px 14px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font: inherit; line-height: 18px; cursor: pointer; white-space: nowrap; transition: background-color .15s ease, border-color .15s ease; }
.dcm-btn:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }
.dcm-btn:focus-visible, .dcm-item:focus-visible, .dcm-input:focus-visible, .dcm-textarea:focus-visible, .dcm-select:focus-visible { outline: 2px solid var(--dsw-alias-button-primary-fill); outline-offset: 1px; }
.dcm-btn:disabled { opacity: .5; cursor: default; }
.dcm-btn-primary { border-color: transparent; background: var(--dsw-alias-button-primary-fill); color: var(--dsw-alias-label-primary-foreground); font-weight: 600; }
.dcm-btn-primary:hover:not(:disabled) { background: var(--dsw-alias-button-primary-fill); filter: brightness(1.08); }
.dcm-btn-danger { color: var(--dsw-alias-state-error-primary); }
.dcm-body { flex: auto; min-height: 0; display: grid; grid-template-columns: minmax(220px, 280px) minmax(0, 1fr); gap: 16px; padding: 0 clamp(16px, 2.5cqi, 32px) 24px; }
.dcm-list { min-height: 0; overflow-y: auto; display: flex; flex-direction: column; gap: 6px; padding: 2px; }
.dcm-item { display: flex; flex-direction: column; gap: 4px; width: 100%; padding: 10px 12px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px; background: var(--dsw-alias-bg-layer-1); color: inherit; font: inherit; text-align: left; cursor: pointer; }
.dcm-item:hover { background: var(--dsw-alias-interactive-bg-hover); }
.dcm-item[aria-current=true] { border-color: var(--dsw-alias-button-primary-fill); background: var(--dsw-alias-bg-layer-2); }
.dcm-item-top { display: flex; align-items: center; gap: 8px; min-width: 0; }
.dcm-item-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600; }
.dcm-item-meta { color: var(--dsw-alias-label-secondary); font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dcm-badge { flex: none; padding: 1px 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 16px; white-space: nowrap; }
.dcm-badge-error { border-color: var(--dsw-alias-state-error-primary); color: var(--dsw-alias-state-error-primary); }
.dcm-editor { min-height: 0; overflow-y: auto; scrollbar-gutter: stable; border: 1px solid var(--dsw-alias-border-l2); border-radius: 12px; background: var(--dsw-alias-bg-layer-1); }
.dcm-form { display: flex; flex-direction: column; gap: 20px; max-width: 880px; padding: 20px clamp(16px, 2.5cqi, 28px) 8px; }
.dcm-field { display: flex; flex-direction: column; gap: 6px; min-width: 0; border: 0; margin: 0; padding: 0; }
.dcm-row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
.dcm-label { padding: 0; font-weight: 600; line-height: 20px; }
.dcm-label-line { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
.dcm-hint { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }
.dcm-input, .dcm-select, .dcm-textarea { width: 100%; padding: 7px 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font: inherit; line-height: 20px; }
.dcm-textarea { min-height: 260px; resize: vertical; font-family: var(--ds-font-family-code, ui-monospace, SFMono-Regular, Menlo, monospace); font-size: 12.5px; line-height: 19px; tab-size: 2; }
.dcm-checks { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 4px 16px; }
.dcm-check { display: flex; align-items: flex-start; gap: 8px; padding: 4px 0; line-height: 20px; cursor: pointer; min-width: 0; }
.dcm-check input { flex: none; margin: 3px 0 0; accent-color: var(--dsw-alias-button-primary-fill); }
.dcm-check span { min-width: 0; overflow-wrap: anywhere; }
.dcm-check small { display: block; color: var(--dsw-alias-label-secondary); font-size: 11px; overflow-wrap: anywhere; }
.dcm-sections { display: flex; flex-direction: column; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; overflow: hidden; }
.dcm-section { display: flex; flex-direction: column; gap: 2px; padding: 6px 10px; border-top: 1px solid var(--dsw-alias-border-l2); }
.dcm-section:first-child { border-top: 0; }
.dcm-section[data-removed=true] .dcm-section-name { color: var(--dsw-alias-label-secondary); text-decoration: line-through; }
.dcm-section-head { display: flex; align-items: flex-start; gap: 8px; min-width: 0; }
.dcm-section-head .dcm-check { flex: 1; padding: 0; }
.dcm-section-size { flex: none; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 20px; white-space: nowrap; }
.dcm-section-warn { margin: 0 0 0 21px; color: var(--dsw-alias-state-error-primary); font-size: 12px; line-height: 18px; }
.dcm-section details { margin-left: 21px; }
.dcm-section summary { color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; cursor: pointer; }
.dcm-section pre { margin: 4px 0; max-height: 220px; overflow: auto; padding: 8px 10px; border-radius: 6px; background: var(--dsw-alias-bg-base); font-family: var(--ds-font-family-code, ui-monospace, SFMono-Regular, Menlo, monospace); font-size: 12px; line-height: 18px; white-space: pre-wrap; overflow-wrap: anywhere; }
.dcm-section-tools { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 14px; }
.dcm-radios { display: flex; flex-wrap: wrap; gap: 4px 20px; }
.dcm-link { padding: 0; border: 0; background: none; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 12px; text-decoration: underline; cursor: pointer; }
.dcm-link:hover { color: var(--dsw-alias-label-primary); }
.dcm-notice { margin: 0; padding: 8px 12px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); line-height: 19px; white-space: pre-wrap; overflow-wrap: anywhere; }
.dcm-notice-error { border-color: var(--dsw-alias-state-error-primary); color: var(--dsw-alias-state-error-primary); }
.dcm-footer { position: sticky; bottom: 0; display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 12px; padding: 12px clamp(16px, 2.5cqi, 28px); border-top: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-1); }
.dcm-footer-note { flex: 1 1 240px; min-width: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }
.dcm-status { flex: none; margin: 0 clamp(16px, 2.5cqi, 32px) 12px; }
.dcm-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; height: 100%; padding: 32px; text-align: center; color: var(--dsw-alias-label-secondary); }
.dcm-empty strong { color: var(--dsw-alias-label-primary); font-size: 15px; }
.dcm-empty p { max-width: 420px; margin: 0 0 8px; line-height: 20px; }
.dcm-path { padding: 0 clamp(16px, 2.5cqi, 32px) 12px; color: var(--dsw-alias-label-dimmed, var(--dsw-alias-label-secondary)); font-size: 11px; overflow-wrap: anywhere; }
.dcm-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@container dcm-page (width <= 760px) {
	.dcm-body { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); overflow-y: auto; }
	.dcm-list { flex-direction: row; overflow-x: auto; overflow-y: visible; }
	.dcm-item { flex: none; width: 200px; }
	.dcm-editor { overflow: visible; }
	.dcm-row { grid-template-columns: minmax(0, 1fr); }
}
`;

	/* ------------------------------------------------------------------ *
	 * Data                                                               *
	 * ------------------------------------------------------------------ */

	async function rpc(path, body) {
		const response = await fetch(`${RPC}/${path}`, {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: JSON.stringify(body ?? {}),
		});
		let payload;
		try {
			payload = await response.json();
		} catch {
			throw new Error(`HTTP ${response.status}`);
		}
		if (payload?.ok !== true) throw new Error(payload?.error?.message ?? `HTTP ${response.status}`);
		return payload.value;
	}

	const DRAFT_ID = "__draft__";
	const EDITABLE = ["name", "description", "base", "prompt", "position", "disabledRows", "removedSections", "suppressRuntimeContext", "workspaces", "enabled"];

	function pickEditable(mode) {
		return {
			name: mode.name ?? "",
			description: mode.description ?? "",
			base: mode.base ?? "standard",
			prompt: mode.prompt ?? "",
			position: mode.position === "start" ? "start" : "end",
			disabledRows: [...(mode.disabledRows ?? [])],
			removedSections: [...(mode.removedSections ?? [])],
			suppressRuntimeContext: mode.suppressRuntimeContext === true,
			workspaces: [...(mode.workspaces ?? [])],
			enabled: mode.enabled !== false,
		};
	}

	function sameForm(a, b) {
		return EDITABLE.every((key) => JSON.stringify(a[key]) === JSON.stringify(b[key]));
	}

	function exportPayload(modes) {
		return {
			type: EXPORT_TYPE,
			version: 1,
			exportedAt: new Date().toISOString(),
			modes: modes.map((mode) => ({ id: mode.id, ...pickEditable(mode) })),
		};
	}

	/** Save JSON as a file; fall back to the clipboard where downloads are unavailable. */
	async function deliverExport(filename, payload) {
		const text = `${JSON.stringify(payload, null, 2)}\n`;
		try {
			const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
			const anchor = document.createElement("a");
			anchor.href = url;
			anchor.download = filename;
			anchor.click();
			setTimeout(() => URL.revokeObjectURL(url), 10000);
			return "file";
		} catch {
			await navigator.clipboard.writeText(text);
			return "clipboard";
		}
	}

	function SidebarIcon({ size = 18 }) {
		return h("svg", {
			width: size, height: size, viewBox: "0 0 24 24", fill: "none",
			stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round",
			"aria-hidden": "true",
		},
			h("path", { d: "M5 4h10l4 4v12H5z" }),
			h("path", { d: "M15 4v4h4" }),
			h("path", { d: "M8.5 12h7M8.5 15.5h4.5" })
		);
	}

	/* ------------------------------------------------------------------ *
	 * Page                                                               *
	 * ------------------------------------------------------------------ */

	function ModesPage({ t }) {
		const [state, setState] = useState(null);
		const [loadError, setLoadError] = useState(null);
		const [selectedId, setSelectedId] = useState(null);
		const [form, setForm] = useState(null);
		const [busy, setBusy] = useState(false);
		const [notice, setNotice] = useState(null);
		const [confirmingRemove, setConfirmingRemove] = useState(false);
		const fileInput = useRef(null);
		const nameInput = useRef(null);

		const baseLabel = useCallback((id) => {
			const base = state?.bases.find((item) => item.id === id);
			if (base?.name) return base.name;
			const key = `base.${id}`;
			const text = t(key);
			return text && text !== key ? text : id;
		}, [state, t]);

		const rowLabel = useCallback((id) => {
			const key = `row.${id}`;
			const text = t(key);
			return text && text !== key ? text : id;
		}, [t]);

		const select = useCallback((nextState, id) => {
			const mode = nextState.modes.find((item) => item.id === id);
			setSelectedId(mode ? id : null);
			setForm(mode ? pickEditable(mode) : null);
			setConfirmingRemove(false);
		}, []);

		const load = useCallback(async () => {
			setLoadError(null);
			try {
				const next = await rpc("state");
				setState(next);
				setSelectedId((current) => {
					if (current === DRAFT_ID) return current;
					const keep = next.modes.find((item) => item.id === current) ?? next.modes[0];
					setForm(keep ? pickEditable(keep) : null);
					return keep ? keep.id : null;
				});
			} catch (error) {
				setLoadError(error instanceof Error ? error.message : String(error));
			}
		}, []);

		useEffect(() => { void load(); }, [load]);

		const [sectionsByBase, setSectionsByBase] = useState({});
		const formBase = form?.base;
		useEffect(() => {
			if (!formBase || !state?.bases.some((item) => item.id === formBase)) return;
			if (sectionsByBase[formBase] !== undefined) return;
			setSectionsByBase((current) => ({ ...current, [formBase]: { loading: true } }));
			rpc("sections", { base: formBase }).then(
				(result) => setSectionsByBase((current) => ({ ...current, [formBase]: { sections: result.sections } })),
				(error) => setSectionsByBase((current) => ({ ...current, [formBase]: { error: error instanceof Error ? error.message : String(error) } }))
			);
		}, [formBase, state, sectionsByBase]);

		const sectionLabel = (name) => {
			const key = `sec.${name}`;
			const text = t(key);
			if (text && text !== key) return text;
			return name.startsWith("tool:") ? t("secTool", { tool: name.slice(5) }) : name;
		};
		const sectionWarning = (name) => {
			if (name === "tools:sdk") return t("warnSdk");
			if (name === "tools:ptc-only") return t("warnPtcOnly");
			if (name === "tool:web_search" || name === "tool:web_fetch") return t("warnUntrusted");
			if (name.startsWith("tool:")) return t("warnTool");
			if (name === "ui:deliverable-file-references") return t("warnDeliverable");
			if (name === "deployment:persona-prefix") return t("warnPersona");
			return null;
		};

		const saved = selectedId === DRAFT_ID ? null : state?.modes.find((item) => item.id === selectedId) ?? null;
		const dirty = form !== null && (selectedId === DRAFT_ID || (saved !== null && !sameForm(form, pickEditable(saved))));
		const base = form === null ? undefined : state?.bases.find((item) => item.id === form.base);
		const scoped = form !== null && form.workspaces.length > 0;
		const [scopeMode, setScopeMode] = useState("all");
		useEffect(() => { setScopeMode(scoped ? "some" : "all"); }, [selectedId]); // eslint-disable-line react-hooks/exhaustive-deps

		const guardDirty = () => !dirty || window.confirm(t("confirmDiscard"));

		const startDraft = (seed) => {
			if (!guardDirty()) return;
			const fallbackBase = state?.bases.find((item) => item.id === "standard")?.id ?? state?.bases[0]?.id ?? "standard";
			setSelectedId(DRAFT_ID);
			setForm(seed ?? pickEditable({ name: "", base: fallbackBase }));
			setConfirmingRemove(false);
			setNotice(null);
			setTimeout(() => nameInput.current?.focus(), 0);
		};

		const choose = (id) => {
			if (id === selectedId || !guardDirty() || state === null) return;
			setNotice(null);
			select(state, id);
		};

		const patch = (changes) => setForm((current) => ({ ...current, ...changes }));

		const toggleIn = (key, value, on) => {
			const set = new Set(form[key]);
			if (on) set.add(value); else set.delete(value);
			patch({ [key]: [...set] });
		};

		const run = async (task) => {
			setBusy(true);
			try {
				await task();
			} catch (error) {
				setNotice({ kind: "error", text: error instanceof Error ? error.message : String(error) });
			} finally {
				setBusy(false);
			}
		};

		const save = () => run(async () => {
			if (scopeMode === "some" && form.workspaces.length === 0) throw new Error(t("scopeNone"));
			const mode = { ...form, workspaces: scopeMode === "all" ? [] : form.workspaces };
			if (selectedId !== DRAFT_ID) mode.id = selectedId;
			const result = await rpc("save", { mode });
			setState(result.state);
			select(result.state, result.id);
			const after = result.state.modes.find((item) => item.id === result.id);
			setNotice(after?.problem
				? { kind: "error", text: t("savedProblem") }
				: { kind: "info", text: t("saved", { name: mode.name.trim() }) });
		});

		const remove = () => run(async () => {
			const removedName = saved?.name ?? "";
			const result = await rpc("delete", { id: selectedId });
			setState(result.state);
			select(result.state, result.state.modes[0]?.id ?? null);
			setNotice({ kind: "info", text: t("removed", { name: removedName }) });
		});

		const doExport = (modes) => run(async () => {
			if (modes.length === 0) throw new Error(t("nothingToExport"));
			const filename = modes.length === 1 ? `dsh-mode-${modes[0].id}.json` : "dsh-custom-modes.json";
			const how = await deliverExport(filename, exportPayload(modes));
			setNotice({ kind: "info", text: how === "file" ? t("exported", { count: modes.length }) : t("exportCopied") });
		});

		const onImportFile = (event) => {
			const file = event.target.files?.[0];
			event.target.value = "";
			if (!file) return;
			void run(async () => {
				let parsed;
				try {
					parsed = JSON.parse(await file.text());
				} catch {
					throw new Error(t("importInvalid"));
				}
				const modes = Array.isArray(parsed) ? parsed : parsed?.modes;
				if (!Array.isArray(modes) || modes.length === 0) throw new Error(t("importInvalid"));
				const result = await rpc("import", { modes });
				setState(result.state);
				if (!dirty) select(result.state, result.state.modes[result.state.modes.length - 1]?.id ?? null);
				setNotice({ kind: "info", text: t("imported", { count: result.imported }) });
			});
		};

		const statusBadge = (mode) => {
			if (mode.status === "active") return null;
			const key = mode.status === "disabled" ? "stDisabled" : mode.status === "broken" ? "stBroken" : "stFailed";
			return h("span", { className: `dcm-badge${mode.status === "disabled" ? "" : " dcm-badge-error"}` }, t(key));
		};

		const workspaceOptions = useMemo(() => {
			if (state === null || form === null) return [];
			const known = state.workspaces.map((item) => ({ ...item, missing: false }));
			const extra = form.workspaces
				.filter((path) => !known.some((item) => item.path === path))
				.map((path) => ({ path, title: path, missing: true }));
			return [...known, ...extra];
		}, [state, form]);

		const style = h("style", { "data-plugin": NS }, CSS);

		if (state === null) {
			return h("section", { className: "dcm-page", "aria-label": t("title") }, style,
				h("div", { className: "dcm-empty" },
					loadError === null
						? h("span", null, t("loading"))
						: h(React.Fragment, null,
							h("p", { className: "dcm-notice dcm-notice-error", role: "alert" }, loadError),
							h("button", { type: "button", className: "dcm-btn", onClick: () => void load() }, t("retry"))
						)
				)
			);
		}

		const listItems = state.modes.map((mode) => h("button", {
			key: mode.id,
			type: "button",
			className: "dcm-item",
			"aria-current": mode.id === selectedId ? "true" : undefined,
			onClick: () => choose(mode.id),
		},
			h("span", { className: "dcm-item-top" },
				h("span", { className: "dcm-item-name" }, mode.name),
				statusBadge(mode)
			),
			h("span", { className: "dcm-item-meta" }, t("basedOn", { base: baseLabel(mode.base) }))
		));
		if (selectedId === DRAFT_ID) {
			listItems.push(h("button", { key: DRAFT_ID, type: "button", className: "dcm-item", "aria-current": "true" },
				h("span", { className: "dcm-item-top" },
					h("span", { className: "dcm-item-name" }, form?.name.trim() || t("draftName")),
					h("span", { className: "dcm-badge" }, t("unsaved"))
				),
				h("span", { className: "dcm-item-meta" }, t("basedOn", { base: baseLabel(form?.base) }))
			));
		}

		const editor = form === null
			? h("div", { className: "dcm-empty" },
				h("strong", null, t("empty")),
				h("p", null, t("emptyHint")),
				h("button", { type: "button", className: "dcm-btn dcm-btn-primary", onClick: () => startDraft() }, t("newMode"))
			)
			: h("form", {
				onSubmit: (event) => { event.preventDefault(); if (!busy) void save(); },
			},
				h("div", { className: "dcm-form" },
					saved?.problem ? h("p", { className: "dcm-notice dcm-notice-error", role: "alert" }, t("problem") + saved.problem) : null,

					h("div", { className: "dcm-row" },
						h("label", { className: "dcm-field" },
							h("span", { className: "dcm-label" }, t("fName")),
							h("input", {
								ref: nameInput, className: "dcm-input", type: "text", required: true, maxLength: 60,
								value: form.name, onChange: (event) => patch({ name: event.target.value }),
							}),
							h("span", { className: "dcm-hint" }, t("fNameHint"))
						),
						h("label", { className: "dcm-field" },
							h("span", { className: "dcm-label" }, t("fBase")),
							h("select", {
								className: "dcm-select", value: form.base,
								onChange: (event) => patch({ base: event.target.value, disabledRows: [], removedSections: [] }),
							},
								state.bases.some((item) => item.id === form.base) ? null : h("option", { value: form.base }, form.base),
								state.bases.map((item) => h("option", { key: item.id, value: item.id }, baseLabel(item.id)))
							),
							h("span", { className: "dcm-hint" }, t("fBaseHint"))
						)
					),

					h("label", { className: "dcm-field" },
						h("span", { className: "dcm-label" }, t("fDescription")),
						h("input", {
							className: "dcm-input", type: "text", maxLength: 300,
							value: form.description, onChange: (event) => patch({ description: event.target.value }),
						}),
						h("span", { className: "dcm-hint" }, t("fDescriptionHint"))
					),

					h("label", { className: "dcm-field" },
						h("span", { className: "dcm-label-line" },
							h("span", { className: "dcm-label" }, t("fPrompt")),
							h("span", { className: "dcm-hint" }, t("chars", { count: form.prompt.length }))
						),
						h("textarea", {
							className: "dcm-textarea", spellCheck: false, placeholder: t("fPromptPlaceholder"),
							value: form.prompt, onChange: (event) => patch({ prompt: event.target.value }),
						}),
						h("span", { className: "dcm-hint" }, t("fPromptHint"))
					),

					h("fieldset", { className: "dcm-field" },
						h("legend", { className: "dcm-label" }, t("fPosition")),
						base?.completePersona
							? h("p", { className: "dcm-hint" }, t("posComplete"))
							: h("div", { className: "dcm-radios" },
								["end", "start"].map((value) => h("label", { key: value, className: "dcm-check" },
									h("input", { type: "radio", name: "dcm-position", checked: form.position === value, onChange: () => patch({ position: value }) }),
									h("span", null, t(value === "end" ? "posEnd" : "posStart"))
								))
							)
					),

					(() => {
						const entry = sectionsByBase[form.base];
						const known = entry?.sections ?? [];
						const stale = form.removedSections.filter((name) => !known.some((item) => item.name === name));
						const rows = [...known, ...(entry?.sections ? stale.map((name) => ({ name, length: 0, preview: "", stale: true })) : [])];
						const keptRows = known.filter((item) => !form.removedSections.includes(item.name));
						return h("fieldset", { className: "dcm-field" },
							h("legend", { className: "dcm-label" }, t("fSections")),
							h("p", { className: "dcm-hint" }, t("fSectionsHint")),
							entry === undefined || entry.loading ? h("p", { className: "dcm-hint" }, t("sectionsLoading")) : null,
							entry?.error ? h("p", { className: "dcm-notice dcm-notice-error" }, t("sectionsError"), entry.error, " ",
								h("button", { type: "button", className: "dcm-link", onClick: () => setSectionsByBase((current) => { const next = { ...current }; delete next[form.base]; return next; }) }, t("retry"))
							) : null,
							rows.length > 0 ? h("div", { className: "dcm-section-tools" },
								h("span", { className: "dcm-hint" }, t("sectionsSummary", { kept: keptRows.length, total: known.length, chars: keptRows.reduce((sum, item) => sum + item.length, 0) })),
								h("button", { type: "button", className: "dcm-link", onClick: () => patch({ removedSections: known.map((item) => item.name) }) }, t("sectionsRemoveAll")),
								h("button", { type: "button", className: "dcm-link", onClick: () => patch({ removedSections: [] }) }, t("sectionsKeepAll"))
							) : null,
							rows.length > 0 ? h("div", { className: "dcm-sections" },
								rows.map((item) => {
									const removed = form.removedSections.includes(item.name);
									const warning = item.stale ? null : sectionWarning(item.name);
									return h("div", { key: item.name, className: "dcm-section", "data-removed": removed ? "true" : "false" },
										h("div", { className: "dcm-section-head" },
											h("label", { className: "dcm-check" },
												h("input", { type: "checkbox", checked: !removed, onChange: (event) => toggleIn("removedSections", item.name, !event.target.checked) }),
												h("span", null, h("span", { className: "dcm-section-name" }, sectionLabel(item.name)), h("small", null, item.name))
											),
											h("span", { className: "dcm-section-size" }, item.stale ? t("sectionStale") : item.length === 0 ? t("sectionEmpty") : t("chars", { count: item.length }))
										),
										removed && warning ? h("p", { className: "dcm-section-warn" }, warning) : null,
										item.preview ? h("details", null,
											h("summary", null, item.preview.slice(0, 80).replace(/\s+/g, " "), item.length > 80 ? "…" : ""),
											h("pre", null, item.preview, item.length > item.preview.length ? t("sectionTruncated", { count: item.preview.length }) : "")
										) : null
									);
								})
							) : null,
							h("label", { className: "dcm-check" },
								h("input", { type: "checkbox", checked: form.suppressRuntimeContext, onChange: (event) => patch({ suppressRuntimeContext: event.target.checked }) }),
								h("span", null, t("fRuntime"))
							),
							h("p", { className: "dcm-hint" }, t("fRuntimeHint"))
						);
					})(),

					h("fieldset", { className: "dcm-field" },
						h("legend", { className: "dcm-label" }, t("fTools")),
						h("div", { className: "dcm-checks" },
							(base?.rows ?? []).map((row) => h("label", { key: row.id, className: "dcm-check" },
								h("input", {
									type: "checkbox", checked: !form.disabledRows.includes(row.id),
									onChange: (event) => toggleIn("disabledRows", row.id, !event.target.checked),
								}),
								h("span", null, rowLabel(row.id), rowLabel(row.id) === row.id ? null : h("small", null, row.id))
							))
						),
						h("p", { className: "dcm-hint" }, t("fToolsHint"), " ",
							form.disabledRows.length > 0
								? h("button", { type: "button", className: "dcm-link", onClick: () => patch({ disabledRows: [] }) }, t("toolsAllOn"))
								: null
						)
					),

					h("fieldset", { className: "dcm-field" },
						h("legend", { className: "dcm-label" }, t("fScope")),
						h("div", { className: "dcm-radios" },
							["all", "some"].map((value) => h("label", { key: value, className: "dcm-check" },
								h("input", { type: "radio", name: "dcm-scope", checked: scopeMode === value, onChange: () => setScopeMode(value) }),
								h("span", null, t(value === "all" ? "scopeAll" : "scopeSome"))
							))
						),
						scopeMode === "some" ? h("div", { className: "dcm-checks" },
							workspaceOptions.map((item) => h("label", { key: item.path, className: "dcm-check" },
								h("input", {
									type: "checkbox", checked: form.workspaces.includes(item.path),
									onChange: (event) => toggleIn("workspaces", item.path, event.target.checked),
								}),
								h("span", null, item.title, item.missing ? t("scopeMissing") : null, h("small", null, item.path))
							))
						) : null,
						scopeMode === "some" ? h("p", { className: "dcm-hint" }, t("scopeHint")) : null
					),

					h("div", { className: "dcm-field" },
						h("label", { className: "dcm-check" },
							h("input", { type: "checkbox", checked: form.enabled, onChange: (event) => patch({ enabled: event.target.checked }) }),
							h("span", { className: "dcm-label" }, t("fEnabled"))
						),
						h("p", { className: "dcm-hint" }, t("fEnabledHint"))
					)
				),

				h("div", { className: "dcm-footer" },
					h("span", { className: "dcm-footer-note" }, confirmingRemove ? t("confirmRemove", { name: saved?.name ?? "" }) : t("noteNewSessions")),
					confirmingRemove
						? h(React.Fragment, null,
							h("button", { type: "button", className: "dcm-btn", disabled: busy, onClick: () => setConfirmingRemove(false) }, t("cancel")),
							h("button", { type: "button", className: "dcm-btn dcm-btn-danger", disabled: busy, onClick: () => void remove() }, t("confirmRemoveYes"))
						)
						: h(React.Fragment, null,
							saved !== null ? h("button", { type: "button", className: "dcm-btn dcm-btn-danger", disabled: busy, onClick: () => setConfirmingRemove(true) }, t("remove")) : null,
							saved !== null ? h("button", { type: "button", className: "dcm-btn", disabled: busy, onClick: () => void doExport([saved]) }, t("exportOne")) : null,
							saved !== null ? h("button", {
								type: "button", className: "dcm-btn", disabled: busy,
								onClick: () => startDraft({ ...pickEditable(saved), name: `${saved.name}${t("copySuffix")}`.slice(0, 60) }),
							}, t("duplicate")) : null,
							dirty ? h("button", {
								type: "button", className: "dcm-btn", disabled: busy,
								onClick: () => { setNotice(null); select(state, saved?.id ?? state.modes[0]?.id ?? null); },
							}, t("discard")) : null,
							h("button", { type: "submit", className: "dcm-btn dcm-btn-primary", disabled: busy || !dirty },
								busy ? t("saving") : selectedId === DRAFT_ID ? t("create") : t("save"))
						)
				)
			);

		return h("section", { className: "dcm-page", "aria-label": t("title") }, style,
			h("header", { className: "dcm-head" },
				h("div", { className: "dcm-head-text" },
					h("h1", { className: "dcm-title" }, t("title")),
					h("p", { className: "dcm-subtitle" }, t("subtitle"))
				),
				h("div", { className: "dcm-actions" },
					h("input", { ref: fileInput, className: "dcm-sr", type: "file", accept: "application/json,.json", tabIndex: -1, "aria-hidden": "true", onChange: onImportFile }),
					h("button", { type: "button", className: "dcm-btn", disabled: busy, onClick: () => fileInput.current?.click() }, t("importModes")),
					h("button", { type: "button", className: "dcm-btn", disabled: busy || state.modes.length === 0, onClick: () => void doExport(state.modes) }, t("exportAll")),
					h("button", { type: "button", className: "dcm-btn dcm-btn-primary", disabled: busy || selectedId === DRAFT_ID, onClick: () => startDraft() }, t("newMode"))
				)
			),
			state.storeError ? h("p", { className: "dcm-notice dcm-notice-error dcm-status", role: "alert" }, state.storeError) : null,
			notice !== null ? h("p", {
				className: `dcm-notice dcm-status${notice.kind === "error" ? " dcm-notice-error" : ""}`,
				role: notice.kind === "error" ? "alert" : "status",
			}, notice.text) : null,
			h("div", { className: "dcm-body" },
				listItems.length > 0 ? h("nav", { className: "dcm-list", "aria-label": t("nav") }, listItems) : h("div", null),
				h("div", { className: "dcm-editor" }, editor)
			),
			h("div", { className: "dcm-path" }, t("storePath", { path: state.storePath }))
		);
	}

	/* ------------------------------------------------------------------ *
	 * Registration                                                       *
	 * ------------------------------------------------------------------ */

	function apply(ctx) {
		ctx.effect(() => ctx.locale.register(NS, { zh, en }), "dsh-custom-modes: dictionaries");
		const t = ctx.locale.bind(NS);

		// Full-page view opened from the sidebar entry (matching key / id).
		ctx.slots.inject("main", () => ctx.slots.register({
			name: "main",
			key: NS,
			locale: NS,
		}, () => h(ModesPage, { t })));

		ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({
			name: "sidebar.panellist",
			id: NS,
			order: 26,
			label: () => t("nav"),
			locale: NS,
		}, (props = {}) => h(SidebarIcon, { size: typeof props.size === "number" ? props.size : 18 })));
	}

	exports.name = name;
	exports.inject = inject;
	exports.apply = apply;
	return module.exports;
} });
