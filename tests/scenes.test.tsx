import { expect, mock, test } from 'claude-code/testing'
import type { On } from 'claude-code'

import { checkColors } from '../hooks/make-colors.js'

const STAGE = {
  plugin: 'ascii-scenes',
  component: 'Backdrop',
  requestId: 'backdrop',
  surface: 'desktop',
} as const
const drawn = (scene: string) => ({ scene, plugin: 'ascii-scenes', glass: false }) as const

// Every scene but the spider, whose still picture is older and is allowed its brackets.
const DENSE = ['sea', 'wheat', 'snake', 'kraken', 'forest', 'koi', 'hole', 'city', 'rex'] as const
const SCENES = ['spider', ...DENSE] as const

const START = { cwd: '/', surface: 'desktop', isInteractive: true } as const

const typed = (args: string) =>
  ({ command: 'scene', args, origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } }) as const

const engine = (on: On, stored: Record<string, unknown> = {}) => {
  const shown: string[] = []
  mock.store(on, stored)
  on('command.register', () => ({ value: { command: 'scene' } }))
  on('session.usage', () => ({
    value: { startedAt: 0, context: { window: 200000, percent: 40 }, rateLimits: [] },
  }))
  on('theme.set', (_, e) => {
    if (e.backdrop?.scene !== undefined) shown.push(e.backdrop.scene)
    return { value: { isDrawn: true, requestId: 'backdrop' } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  return shown
}

test('Desktop paints the colors of every scene', async ($, on) => {
  const problems: string[] = []
  mock.store(on)
  on('theme.set', (_, e) => {
    problems.push(...checkColors(e.colors))
    return { value: { isDrawn: true, requestId: 'backdrop' } }
  })

  for (const scene of SCENES) await $.command.run(typed(scene))
  expect(problems.filter(line => line.startsWith("Desktop won't paint"))).toEqual([])
})

test('the spider shows when no scene was kept', async ($, on) => {
  const shown = engine(on)
  await $.session.start(START)
  expect(shown).toEqual(['spider'])
})

test('a scene kept from another session comes back', async ($, on) => {
  const shown = engine(on, { scene: 'wheat' })
  await $.session.start(START)
  expect(shown).toEqual(['wheat'])
})

test('/scene switches by name, moves on with no name, and refuses an unknown one', async ($, on) => {
  const shown = engine(on)
  await $.session.start(START)

  expect((await $.command.run(typed('sea'))).text).toBe('Scene: deep sea.')
  expect((await $.command.run(typed(''))).text).toBe('Scene: wheat field.')
  expect((await $.command.run(typed('moon'))).text).toMatch(/no scene called moon/)
  expect(shown).toEqual(['spider', 'sea', 'wheat'])
})

test('tool calls spin thread, and a failed one snaps a thread', async ($, on) => {
  engine(on)
  on('tool.call', (_, e) =>
    e.tool === 'Read' ? { isError: true, result: 'ENOENT', text: 'ENOENT' } : { result: {} },
  )
  await $.session.start(START)
  const ui = await $.ui.mount({ ...STAGE, props: drawn('spider') })
  const values = async () => (await ui.find({ type: 'Shader' }))?.props.values

  expect(await values()).toMatchObject({ spun: 0, broken: 0, fill: 0.4 })
  await $.tool.call({ tool: 'Bash', command: 'ls' })
  await $.tool.call({ tool: 'Read', file_path: '/none' })
  const after = (await values()) as { spun: number; broken: number }
  expect(after.broken).toBe(1)
  expect(after.spun).toBeGreaterThan(0.6)
  await ui.unmount()
})

test('a new conversation starts with a whole web and keeps the status', async ($, on) => {
  engine(on)
  on('tool.call', () => ({ isError: true, result: 'ENOENT', text: 'ENOENT' }))
  on('session.state', (_, e) => e)
  on('session.end', (_, e) => ({ sessionId: e.sessionId }))
  await $.session.start(START)
  const ui = await $.ui.mount({ ...STAGE, props: drawn('spider') })
  const values = async () => (await ui.find({ type: 'Shader' }))?.props.values

  for (const reason of ['clear', 'resume'] as const) {
    await $.session.state({ status: 'busy' })
    await $.tool.call({ tool: 'Read', file_path: '/none' })
    expect(await values()).toMatchObject({ busy: 1, broken: 1 })
    await $.session.end({ reason, sessionId: 'one', resume: { id: 'one' } })
    expect(await values()).toMatchObject({ busy: 1, broken: 0, spun: 0 })
  }
  await ui.unmount()
})

test('each scene draws its own shader', async ($, on) => {
  engine(on)
  await $.session.start(START)

  for (const scene of SCENES) {
    const ui = await $.ui.mount({ ...STAGE, props: drawn(scene) })
    expect((await ui.find({ type: 'Shader' }))?.props.module).toMatch(new RegExp(`/${scene}\\.`))
    await ui.unmount()
  }
})

// Desktop allows brackets, by nesting times double dashes, up to a limit, and an unclosed
// quote can hide the tags after it. A picture past the limit takes its shader down too.
test('no still picture reads as badly nested code', async ($, on) => {
  engine(on)
  await $.session.start(START)

  for (const scene of DENSE) {
    const ui = await $.ui.mount({ ...STAGE, props: drawn(scene) })
    const source = String((await ui.find({ type: 'Svg' }))?.props.source)
    expect(source.length).toBeGreaterThan(10000)
    expect(source.length).toBeLessThan(55000)
    expect(source.replace(/<[^>]*>/g, '')).not.toMatch(/[()[\]{}'"\\@*/&-]/)
    await ui.unmount()
  }
})
