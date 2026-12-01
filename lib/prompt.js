/**
 * Preset child row of dsh-custom-modes.
 *
 * Mounted inside one custom mode's agent preset, so every registration here is
 * scoped to the agents that selected that mode. It contributes the mode's
 * custom instructions as a prompt section of its own; the base mode's persona,
 * tool guidance and every other section stay exactly as the base declares them.
 *
 * When the base persona is "complete" (the minimal mode: the persona prefix is
 * the whole system prompt and no other section survives), a separate section
 * would be dropped. For that case the Host plugin hands the base persona over
 * in `config.persona` and this row registers the persona sections itself, with
 * the custom text appended to the prefix.
 *
 * `config.removedSections` names base sections to leave out. They are filtered
 * in the `system-prompt/assemble` waterfall of this mode's scope, so the base
 * rows that register them stay untouched; like the custom text, the removal
 * only applies inside the mode's workspaces. `config.suppressRuntimeContext`
 * drops the optional runtime context (DSH keeps the entries it marks required).
 */

const PERSONA_PREFIX_SECTION = 'deployment:persona-prefix'
const PERSONA_SUFFIX_SECTION = 'deployment:persona-suffix'

export const name = 'custom-mode-prompt'
export const inject = ['systemPrompt']

/** True when `cwd` is one of the workspaces or sits below one. */
export function pathInWorkspaces(cwd, workspaces) {
	if (!Array.isArray(workspaces) || workspaces.length === 0) return true
	if (typeof cwd !== 'string' || cwd === '') return false
	const norm = value => value.replace(/[\\/]+$/, '')
	const here = norm(cwd)
	return workspaces.some((workspace) => {
		const root = norm(String(workspace))
		return here === root || here.startsWith(`${root}/`) || here.startsWith(`${root}\\`)
	})
}

/** A persona prefix is a strict `{{variable}}` template; keep user text literal there. */
export function literalInTemplate(text) {
	return text.replaceAll('{{', '{ {')
}

export function apply(ctx, config) {
	const text = typeof config?.text === 'string' ? config.text.trim() : ''
	const workspaces = Array.isArray(config?.workspaces) ? config.workspaces.filter(item => typeof item === 'string' && item !== '') : []

	/** Whether this assembly's agent works inside the mode's workspaces. */
	const applies = (context) => {
		if (workspaces.length === 0) return true
		const session = context?.agent?.session
		const directories = ctx.get('workingDirectory')
		if (session === undefined || directories === undefined) return false
		try {
			return pathInWorkspaces(directories.get(session), workspaces)
		} catch {
			return false
		}
	}

	const removed = new Set(Array.isArray(config?.removedSections) ? config.removedSections.filter(item => typeof item === 'string') : [])
	if (config?.suppressRuntimeContext === true) ctx.systemPrompt.suppressRuntimeContext()

	const persona = config?.persona
	if (persona !== undefined && persona !== null) {
		// Complete-persona base: same registrations as @deepseek-ai/dsh-persona,
		// with the custom text joined to the prefix.
		// The complete section is restored after the waterfall, so removing the
		// base persona here means leaving it out of the text itself.
		const prefix = typeof persona.prefix === 'string' ? persona.prefix : ''
		const literal = literalInTemplate(text)
		const kept = removed.has(PERSONA_PREFIX_SECTION) ? '' : prefix
		const joined = text === '' ? kept : kept === '' ? literal : `${kept}\n\n${literal}`
		ctx.effect(() => ctx.systemPrompt.section({
			name: PERSONA_PREFIX_SECTION,
			order: ctx.systemPrompt.getSectionOrder('DEPLOYMENT_PERSONA_PREFIX'),
			text: workspaces.length === 0 ? joined : context => (applies(context) ? joined : prefix),
			complete: true,
		}), 'custom-mode.persona()')
		ctx.effect(() => ctx.systemPrompt.section({
			name: PERSONA_SUFFIX_SECTION,
			order: ctx.systemPrompt.getSectionOrder('DEPLOYMENT_PERSONA_SUFFIX'),
			text: '',
		}), 'custom-mode.persona-suffix()')
		if (persona.includeRuntimeContext === false) ctx.systemPrompt.suppressRuntimeContext()
		return
	}

	if (removed.size > 0) {
		ctx.on('system-prompt/assemble', async (_assembly, context, next) => {
			const assembly = await next()
			if (!applies(context)) return assembly
			return { ...assembly, sections: assembly.sections.filter(section => !removed.has(section.name)) }
		})
	}

	if (text === '') return
	const order = config?.position === 'start'
		? ctx.systemPrompt.getSectionOrder('DEPLOYMENT_PERSONA_PREFIX') + 1
		: ctx.systemPrompt.getSectionOrder('DEPLOYMENT_PERSONA_SUFFIX') + 100
	ctx.effect(() => ctx.systemPrompt.section({
		name: `custom-mode:${String(config?.modeId ?? 'instructions')}`,
		order,
		// User text is literal: `{{...}}` must not be read as a prompt variable.
		interpolate: false,
		text: workspaces.length === 0 ? text : context => (applies(context) ? text : ''),
	}), 'custom-mode.section()')
}
