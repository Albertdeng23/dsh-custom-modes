/**
 * dsh-custom-modes Host plugin.
 *
 * A custom mode is an agent preset derived from a built-in one: the base
 * preset's plugin rows (minus the rows the user switched off) plus one extra
 * row, `./prompt.js`, that contributes the user's instructions as a prompt
 * section of its own. Nothing in the base prompt is replaced; a mode may
 * additionally name base sections to leave out (`removedSections`) and ask
 * for the optional runtime context to be suppressed.
 *
 * Modes live in `$DSH_HOME/plugins/dsh-custom-modes/modes.json`. This plugin
 * registers one preset per enabled mode with the `agentPresets` registry, so
 * the mode picker lists them beside the built-in modes, and serves the
 * management page over `connection.fetch` routes under /api/dsh-custom-modes.
 *
 * Editing a mode retires its preset revision and registers a new one; running
 * sessions keep the revision they started with, new sessions get the new one.
 */

import { randomBytes } from 'node:crypto'
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, isAbsolute, join } from 'node:path'

export const name = 'dsh-custom-modes'
export const inject = ['agentPresets']

const RPC_PREFIX = '/api/dsh-custom-modes'
const PROMPT_ROW_ID = 'custom-mode-prompt'
const PROMPT_PLUGIN = new URL('./prompt.js', import.meta.url).href
const PERSONA_PLUGIN = '@deepseek-ai/dsh-persona'
const ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const LIMITS = { name: 60, description: 300, prompt: 200000 }
const ORDER_BASE = 100
const SECTION_PREVIEW = 3000

/* ------------------------------------------------------------------ *
 * Store                                                              *
 * ------------------------------------------------------------------ */

function dshHome() {
	const fromEnv = process.env.DSH_HOME
	return typeof fromEnv === 'string' && fromEnv !== '' ? fromEnv : join(homedir(), '.dsh')
}

function storePath() {
	return join(dshHome(), 'plugins', 'dsh-custom-modes', 'modes.json')
}

function readStore() {
	let raw
	try {
		raw = readFileSync(storePath(), 'utf8')
	} catch (error) {
		if (error?.code === 'ENOENT') return { modes: [] }
		throw error
	}
	const parsed = JSON.parse(raw)
	const modes = Array.isArray(parsed?.modes) ? parsed.modes : []
	return { modes: modes.map(normalizeStored).filter(mode => mode !== undefined) }
}

function writeStore(modes) {
	const file = storePath()
	mkdirSync(dirname(file), { recursive: true })
	const temporary = `${file}.${process.pid}.tmp`
	writeFileSync(temporary, `${JSON.stringify({ version: 1, modes }, null, 2)}\n`, 'utf8')
	renameSync(temporary, file)
}

function stringList(value) {
	return Array.isArray(value) ? [...new Set(value.filter(item => typeof item === 'string' && item !== ''))] : []
}

/** Stored rows are trusted less than fresh input: drop what cannot be a mode, keep the rest. */
function normalizeStored(row) {
	if (typeof row !== 'object' || row === null) return undefined
	if (typeof row.id !== 'string' || !ID_PATTERN.test(row.id)) return undefined
	return {
		id: row.id,
		name: typeof row.name === 'string' && row.name.trim() !== '' ? row.name.trim() : row.id,
		description: typeof row.description === 'string' ? row.description : '',
		base: typeof row.base === 'string' && row.base !== '' ? row.base : 'standard',
		prompt: typeof row.prompt === 'string' ? row.prompt : '',
		position: row.position === 'start' ? 'start' : 'end',
		disabledRows: stringList(row.disabledRows),
		removedSections: stringList(row.removedSections),
		suppressRuntimeContext: row.suppressRuntimeContext === true,
		workspaces: stringList(row.workspaces),
		enabled: row.enabled !== false,
		createdAt: typeof row.createdAt === 'number' ? row.createdAt : Date.now(),
		updatedAt: typeof row.updatedAt === 'number' ? row.updatedAt : Date.now(),
	}
}

class InputError extends Error {}

/** Validate one mode submitted by the page or an import file. */
function validateInput(input, baseIds) {
	if (typeof input !== 'object' || input === null) throw new InputError('模式数据格式不正确')
	const modeName = typeof input.name === 'string' ? input.name.trim() : ''
	if (modeName === '') throw new InputError('请填写模式名称')
	if (modeName.length > LIMITS.name) throw new InputError(`模式名称不能超过 ${LIMITS.name} 个字符`)
	const description = typeof input.description === 'string' ? input.description.trim() : ''
	if (description.length > LIMITS.description) throw new InputError(`模式描述不能超过 ${LIMITS.description} 个字符`)
	const prompt = typeof input.prompt === 'string' ? input.prompt : ''
	if (prompt.length > LIMITS.prompt) throw new InputError(`提示词不能超过 ${LIMITS.prompt} 个字符`)
	const base = typeof input.base === 'string' ? input.base : ''
	if (!baseIds.includes(base)) throw new InputError(`基础模式「${base || '(空)'}」不存在，可选：${baseIds.join('、')}`)
	const workspaces = stringList(input.workspaces)
	const relative = workspaces.find(path => !isAbsolute(path))
	if (relative !== undefined) throw new InputError(`工作区路径必须是绝对路径：${relative}`)
	return {
		name: modeName,
		description,
		base,
		prompt,
		position: input.position === 'start' ? 'start' : 'end',
		disabledRows: stringList(input.disabledRows),
		removedSections: stringList(input.removedSections),
		suppressRuntimeContext: input.suppressRuntimeContext === true,
		workspaces,
		enabled: input.enabled !== false,
	}
}

function newId(taken) {
	for (;;) {
		const id = `custom-${randomBytes(4).toString('hex')}`
		if (!taken.has(id)) return id
	}
}

/* ------------------------------------------------------------------ *
 * Preset composition                                                 *
 * ------------------------------------------------------------------ */

const rowKey = row => (typeof row?.id === 'string' && row.id !== '' ? row.id : String(row?.name ?? ''))
const isPersonaRow = row => row?.name === PERSONA_PLUGIN

/** Rows of a base preset the page offers as switches. */
function switchableRows(plugins) {
	return plugins
		.filter(row => !isPersonaRow(row) && row?.disabled !== true)
		.map(row => ({
			id: rowKey(row),
			plugin: String(row.name),
			...(row.group === true && Array.isArray(row.config)
				? { children: row.config.filter(child => child?.disabled !== true).map(rowKey) }
				: {}),
		}))
}

/** The child plugin list of one custom mode. Base rows are reused, never mutated. */
function composePlugins(mode, basePlugins) {
	const off = new Set(mode.disabledRows)
	const kept = basePlugins.filter(row => isPersonaRow(row) || !off.has(rowKey(row)))
	const promptConfig = {
		modeId: mode.id,
		text: mode.prompt,
		position: mode.position,
		workspaces: mode.workspaces,
		removedSections: mode.removedSections,
		suppressRuntimeContext: mode.suppressRuntimeContext,
	}
	const persona = kept.find(isPersonaRow)
	if (persona?.config?.complete === true) {
		// A complete persona is the whole system prompt, so a separate section
		// would be dropped: the prompt row takes the persona over instead.
		promptConfig.persona = {
			prefix: persona.config.prefix,
			includeRuntimeContext: persona.config.includeRuntimeContext !== false,
		}
		return [...kept.filter(row => row !== persona), { id: PROMPT_ROW_ID, name: PROMPT_PLUGIN, config: promptConfig }]
	}
	return [...kept, { id: PROMPT_ROW_ID, name: PROMPT_PLUGIN, config: promptConfig }]
}

/* ------------------------------------------------------------------ *
 * Workspaces (read-only, for the scope picker)                       *
 * ------------------------------------------------------------------ */

function readWorkspaces() {
	try {
		const parsed = JSON.parse(readFileSync(join(dshHome(), 'storages', 'workspace.json'), 'utf8'))
		const table = parsed?.tables?.workspaces
		const rows = Array.isArray(table) ? table : Object.values(table ?? {})
		return rows
			.filter(row => typeof row?.path === 'string' && row.path !== '')
			.map(row => ({ path: row.path, title: typeof row.title === 'string' && row.title !== '' ? row.title : row.path }))
	} catch {
		return []
	}
}

/* ------------------------------------------------------------------ *
 * HTTP helpers                                                       *
 * ------------------------------------------------------------------ */

function json(value, status = 200) {
	return Response.json(value, { status, headers: { 'cache-control': 'no-store' } })
}

function registerFetch(ctx, path, handler) {
	ctx.inject(['connection'], (connCtx) => {
		const connection = connCtx.get('connection')
		const register = connection?.fetch?.register?.bind(connection.fetch)
		if (register === undefined) return
		try {
			connCtx.effect(() => register({ path, methods: ['POST'], requestBody: 'buffered', fetch: handler }), `dsh-custom-modes: ${path}`)
		} catch (error) {
			ctx.logger.warn('dsh-custom-modes: route %s failed (%s)', path, error instanceof Error ? error.message : String(error))
		}
	})
}

/* ------------------------------------------------------------------ *
 * Plugin                                                             *
 * ------------------------------------------------------------------ */

export function apply(ctx) {
	let modes = []
	let storeError
	try {
		modes = readStore().modes
	} catch (error) {
		// A damaged store must not be overwritten by the next save.
		storeError = `无法读取 ${storePath()}：${error instanceof Error ? error.message : String(error)}`
		ctx.logger.warn('dsh-custom-modes: %s', storeError)
	}

	/** id -> { dispose, signature } for every preset this plugin registered. */
	const live = new Map()
	/** id -> why the mode is not registered. */
	const errors = new Map()
	let disposed = false
	let queue = Promise.resolve()
	const serialize = (task) => {
		const run = queue.then(task, task)
		queue = run.catch(() => undefined)
		return run
	}

	const registry = () => ctx.agentPresets
	const isCustom = id => modes.some(mode => mode.id === id)

	/** The registry's record of a declared preset: its definition and resolution base. */
	const baseRecord = (id) => {
		const definitions = registry().definitions
		return typeof definitions?.get === 'function' ? definitions.get(id) : undefined
	}

	const retire = async (id) => {
		const entry = live.get(id)
		if (entry === undefined) return
		live.delete(id)
		try {
			await entry.dispose()
		} catch (error) {
			ctx.logger.warn('dsh-custom-modes: retiring %s failed (%s)', id, error instanceof Error ? error.message : String(error))
		}
	}

	const sync = async () => {
		if (disposed) return
		const wanted = new Map()
		modes.forEach((mode, index) => {
			if (mode.enabled) wanted.set(mode.id, { mode, order: ORDER_BASE + index })
		})
		for (const id of [...live.keys()]) if (!wanted.has(id)) await retire(id)
		for (const id of [...errors.keys()]) if (!wanted.has(id)) errors.delete(id)
		for (const [id, { mode, order }] of wanted) {
			const signature = JSON.stringify([mode.name, mode.description, mode.base, mode.prompt, mode.position, mode.disabledRows, mode.removedSections, mode.suppressRuntimeContext, mode.workspaces, order])
			if (live.get(id)?.signature === signature) continue
			await retire(id)
			const base = isCustom(mode.base) ? undefined : baseRecord(mode.base)
			if (base === undefined) {
				errors.set(id, `基础模式「${mode.base}」不可用`)
				continue
			}
			try {
				const definition = {
					id,
					name: mode.name,
					...(mode.description === '' ? {} : { description: mode.description }),
					order,
					plugins: composePlugins(mode, base.config.plugins),
				}
				// Base rows carry expressions written against the base bundle's
				// resolution base, so the derived preset mounts from the same one.
				const baseUrl = base.context?.baseUrl
				const declaring = baseUrl === undefined ? ctx : ctx.extend({ baseUrl })
				const dispose = await declaring.agentPresets.register(definition)
				if (disposed) {
					await dispose()
					return
				}
				live.set(id, { dispose, signature })
				errors.delete(id)
			} catch (error) {
				errors.set(id, error instanceof Error ? error.message : String(error))
				ctx.logger.warn('dsh-custom-modes: registering %s failed (%s)', id, errors.get(id))
			}
		}
	}

	ctx.effect(() => () => {
		disposed = true
		const entries = [...live.values()]
		live.clear()
		return Promise.allSettled(entries.map(entry => entry.dispose()))
	}, 'dsh-custom-modes: presets')

	// Built-in presets are declared by other rows of the same Loader tree. Try
	// once now, then again when the tree has settled, outside this activation.
	const boot = setTimeout(() => {
		void serialize(sync).then(async () => {
			try {
				await ctx.get('loader')?.await?.()
			} catch {}
			await serialize(sync)
		}).catch(error => ctx.logger.warn('dsh-custom-modes: initial sync failed (%s)', String(error)))
	}, 0)
	ctx.effect(() => () => clearTimeout(boot), 'dsh-custom-modes: boot')

	const state = async () => {
		const roster = await registry().list()
		const brokenById = new Map(roster.filter(row => row.broken !== undefined).map(row => [row.id, row.broken]))
		const bases = roster.filter(row => !isCustom(row.id)).map((row) => {
			const record = baseRecord(row.id)
			const plugins = record?.config?.plugins ?? []
			return {
				id: row.id,
				...(row.name === undefined ? {} : { name: row.name }),
				...(row.description === undefined ? {} : { description: row.description }),
				...(row.broken === undefined ? {} : { broken: row.broken }),
				completePersona: plugins.find(isPersonaRow)?.config?.complete === true,
				rows: switchableRows(plugins),
			}
		})
		return {
			modes: modes.map(mode => ({
				...mode,
				status: !mode.enabled ? 'disabled' : live.has(mode.id) ? (brokenById.has(mode.id) ? 'broken' : 'active') : 'failed',
				...(brokenById.has(mode.id) ? { problem: brokenById.get(mode.id) } : errors.has(mode.id) ? { problem: errors.get(mode.id) } : {}),
			})),
			bases,
			workspaces: readWorkspaces(),
			storePath: storePath(),
			...(storeError === undefined ? {} : { storeError }),
		}
	}

	/** base id -> prompt sections of that built-in mode, as the registry assembles them. */
	const sectionCache = new Map()
	const inspectSections = async (baseId) => {
		if (sectionCache.has(baseId)) return sectionCache.get(baseId)
		const systemPrompt = ctx.get('systemPrompt')
		if (systemPrompt === undefined) throw new Error('systemPrompt 服务不可用')
		const lease = await registry().acquireScope(baseId)
		let sections
		try {
			const assembly = await systemPrompt.assemble({ scope: lease.key })
			sections = assembly.sections.map(section => ({
				name: section.name,
				length: section.text.length,
				preview: section.text.slice(0, SECTION_PREVIEW),
			}))
		} finally {
			await lease[Symbol.asyncDispose]()
		}
		sectionCache.set(baseId, sections)
		return sections
	}

	const baseIds = async () => (await registry().list()).map(row => row.id).filter(id => !isCustom(id))

	const commit = async (next) => {
		if (storeError !== undefined) throw new InputError(`${storeError}。请先修复或移走该文件，再保存。`)
		writeStore(next)
		modes = next
		await serialize(sync)
	}

	const route = (path, handler) => registerFetch(ctx, `${RPC_PREFIX}/${path}`, async (request) => {
		try {
			const body = await request.json().catch(() => ({}))
			return json({ ok: true, value: await handler(body ?? {}) })
		} catch (error) {
			const message = error instanceof Error ? error.message : String(error)
			if (!(error instanceof InputError)) ctx.logger.warn('dsh-custom-modes: %s failed (%s)', path, message)
			return json({ ok: false, error: { code: error instanceof InputError ? 'invalid' : 'internal', message } })
		}
	})

	route('state', () => state())

	route('sections', async (body) => {
		const base = typeof body.base === 'string' ? body.base : ''
		if (!(await baseIds()).includes(base)) throw new InputError(`基础模式「${base || '(空)'}」不存在`)
		return { base, sections: await inspectSections(base) }
	})

	route('save', async (body) => {
		const fields = validateInput(body.mode, await baseIds())
		const now = Date.now()
		const id = typeof body.mode.id === 'string' ? body.mode.id : undefined
		let next
		let savedId = id
		if (id !== undefined && modes.some(mode => mode.id === id)) {
			next = modes.map(mode => (mode.id === id ? { ...mode, ...fields, updatedAt: now } : mode))
		} else {
			savedId = newId(new Set([...(await registry().list()).map(row => row.id), ...modes.map(mode => mode.id)]))
			next = [...modes, { id: savedId, ...fields, createdAt: now, updatedAt: now }]
		}
		await commit(next)
		return { id: savedId, state: await state() }
	})

	route('delete', async (body) => {
		if (typeof body.id !== 'string' || !modes.some(mode => mode.id === body.id)) throw new InputError('要删除的模式不存在')
		await commit(modes.filter(mode => mode.id !== body.id))
		return { state: await state() }
	})

	route('reorder', async (body) => {
		const order = stringList(body.ids)
		if (order.length !== modes.length || modes.some(mode => !order.includes(mode.id))) throw new InputError('排序列表与现有模式不一致')
		await commit(order.map(id => modes.find(mode => mode.id === id)))
		return { state: await state() }
	})

	route('import', async (body) => {
		const incoming = Array.isArray(body.modes) ? body.modes : undefined
		if (incoming === undefined || incoming.length === 0) throw new InputError('导入文件中没有模式')
		const bases = await baseIds()
		const taken = new Set([...(await registry().list()).map(row => row.id), ...modes.map(mode => mode.id)])
		const now = Date.now()
		const added = incoming.map((row, index) => {
			let fields
			try {
				fields = validateInput(row, bases)
			} catch (error) {
				throw new InputError(`第 ${index + 1} 个模式无法导入：${error instanceof Error ? error.message : String(error)}`)
			}
			// Keep the exported id when it is free, so sessions recorded under it stay resumable.
			const id = typeof row.id === 'string' && ID_PATTERN.test(row.id) && !taken.has(row.id) ? row.id : newId(taken)
			taken.add(id)
			return { id, ...fields, createdAt: now, updatedAt: now }
		})
		await commit([...modes, ...added])
		return { imported: added.length, state: await state() }
	})

	ctx.logger.info('dsh-custom-modes: %d mode(s) loaded from %s', modes.length, storePath())
}
