import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { AsciiScenesPulse } from '../types'
import { makeColors } from './make-colors.js'
import {
  CITY_STILL,
  FOREST_STILL,
  HOLE_STILL,
  KOI_STILL,
  KRAKEN_STILL,
  REX_STILL,
  SEA_STILL,
  SNAKE_STILL,
  SPIDER_STILL,
  WHEAT_STILL,
} from './stills'

const SCENES = [
  'spider',
  'sea',
  'wheat',
  'snake',
  'kraken',
  'forest',
  'koi',
  'hole',
  'city',
  'rex',
] as const
type Scene = (typeof SCENES)[number]

const NAMES: Record<Scene, string> = {
  spider: 'spider',
  sea: 'deep sea',
  wheat: 'wheat field',
  snake: 'giant snake',
  kraken: 'kraken',
  forest: 'night forest',
  koi: 'koi pond',
  hole: 'black hole',
  city: 'neon city',
  rex: 'T. rex',
}
const ACCENTS: Record<Scene, string> = {
  spider: '#39ff14',
  sea: '#2fd6c8',
  wheat: '#e3b341',
  snake: '#ff4fd8',
  kraken: '#5aa9ff',
  forest: '#5fe0a0',
  koi: '#ff9a76',
  hole: '#c08cff',
  city: '#2fe0ff',
  rex: '#ff7a33',
}

const QUIET: AsciiScenesPulse = { calls: 0, errors: 0, agents: [], status: 'idle', fill: 0 }
const pulse = atom({ plugin: 'ascii-scenes', key: 'pulse' } as const, QUIET, { shape: 'pulse-1' })

const sceneNamed = (name: unknown) => SCENES.find(scene => scene === name)

const show = ($: EngineInterface, scene: Scene) => {
  const { theme } = makeColors({
    label: 'ASCII scenes',
    only: 'dark',
    roles: { accent: ACCENTS[scene], danger: '#ff5c6c', success: '#5fd07a', warning: '#e8b04a', pro: '#b08cff' },
    dark: {
      gray: {
        anchors: {
          'surface-0': '#1b1c1e',
          'surface-1': '#222326',
          'surface-2': '#292a2e',
          'surface-3': '#2f3034',
          'text-primary': '#eeeef0',
          'text-secondary': '#c4c5ca',
          'text-muted': '#a0a1a8',
        },
      },
    },
  })

  return $.theme.set({ colors: theme, backdrop: { scene } })
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'scene',
      description: `Changes the animated backdrop: ${Object.values(NAMES).join(', ')}`,
      argumentHint: `[${SCENES.join(' | ')}]`,
      immediate: true,
    })
    const { context } = await $.session.usage()
    await update($, pulse, now => ({ ...now, fill: (context.percent ?? 0) / 100 }))
    await show($, sceneNamed(await $.store.get('scene')) ?? 'spider')

    return next(e)
  })

  on('command.run', { command: 'scene' }, async ($, e) => {
    const asked = e.args.trim()
    const current = sceneNamed(await $.store.get('scene')) ?? 'spider'
    const following = SCENES[(SCENES.indexOf(current) + 1) % SCENES.length]
    const scene = asked === '' ? following : sceneNamed(asked)

    if (scene === undefined) {
      return { text: `There is no scene called ${asked}. Pick one of: ${SCENES.join(', ')}.` }
    }
    await $.store.set('scene', scene)
    await show($, scene)

    return { text: `Scene: ${NAMES[scene]}.` }
  })

  on('tool.call', async ($, e, next) => {
    const ran = await next(e)
    await update($, pulse, now => ({
      ...now,
      calls: now.calls + 1,
      errors: now.errors + (ran.isError ? 1 : 0),
    }))

    return ran
  })

  on('turn.start', async ($, e, next) => {
    const { agentId } = e

    if (agentId !== undefined) {
      await update($, pulse, now => ({ ...now, agents: [...now.agents, agentId] }))
    }

    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    const { agentId } = e

    if (agentId !== undefined) {
      await update($, pulse, now => ({ ...now, agents: now.agents.filter(id => id !== agentId) }))
    }

    return next(e)
  })

  on('session.state', async ($, e, next) => {
    await update($, pulse, now => ({ ...now, status: e.status }))

    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    await update($, pulse, now => ({ ...now, fill: (e.context.percent ?? 0) / 100 }))

    return next(e)
  })

  // These raise no session.start, so the new conversation begins here. The status goes on,
  // as it is only announced when it changes.
  on('session.end', { reason: ['clear', 'resume'] }, async ($, e, next) => {
    await update($, pulse, now => ({ ...QUIET, status: now.status }))

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if (e.props.plugin !== 'ascii-scenes' || (e.surface !== 'desktop' && e.surface !== 'mobile')) {
      return next(e)
    }
    const { Shader, Svg } = $.ui.resolve(e)
    const { calls, errors, agents, status, fill } = await read($, pulse)
    const mood = {
      busy: status === 'busy' ? 1 : 0,
      waiting: status === 'waiting' ? 1 : 0,
      agents: Math.min(agents.length, 6),
      fill,
    }
    const broken = Math.min(errors, 6)
    // A scene reads each step of the count as one nudge.
    const beat = calls % 1024

    if (e.props.scene === 'sea') {
      return (
        <Shader module="./sea.ts" values={{ ...mood, broken, beat }}>
          <Svg source={SEA_STILL} alt="An anglerfish, a jellyfish and a shoal of fish in a dark sea, drawn in ASCII" />
        </Shader>
      )
    }

    if (e.props.scene === 'wheat') {
      return (
        <Shader module="./wheat.ts" values={{ ...mood, broken, beat }}>
          <Svg source={WHEAT_STILL} alt="A wheat field in the moonlight, with a windmill and a scarecrow, drawn in ASCII" />
        </Shader>
      )
    }

    if (e.props.scene === 'snake') {
      return (
        <Shader module="./snake.ts" values={{ ...mood, broken, beat }}>
          <Svg source={SNAKE_STILL} alt="A giant hooded snake in front of a ruined temple, drawn in ASCII" />
        </Shader>
      )
    }

    if (e.props.scene === 'kraken') {
      return (
        <Shader module="./kraken.ts" values={{ ...mood, broken, beat }}>
          <Svg source={KRAKEN_STILL} alt="A kraken and a galleon in a stormy sea, drawn in ASCII" />
        </Shader>
      )
    }

    if (e.props.scene === 'forest') {
      return (
        <Shader module="./forest.ts" values={{ ...mood, broken, beat }}>
          <Svg source={FOREST_STILL} alt="A stag in a flooded forest, in front of a huge glowing tree, drawn in ASCII" />
        </Shader>
      )
    }

    if (e.props.scene === 'koi') {
      return (
        <Shader module="./koi.ts" values={{ ...mood, broken, beat }}>
          <Svg source={KOI_STILL} alt="Koi swimming among lily pads, seen from above and drawn in ASCII" />
        </Shader>
      )
    }

    if (e.props.scene === 'hole') {
      return (
        <Shader module="./hole.ts" values={{ ...mood, broken, beat }}>
          <Svg source={HOLE_STILL} alt="A black hole tearing a ringed planet apart, drawn in ASCII" />
        </Shader>
      )
    }

    if (e.props.scene === 'city') {
      return (
        <Shader module="./city.ts" values={{ ...mood, broken, beat }}>
          <Svg source={CITY_STILL} alt="A neon city in the rain, with a whale of light between the towers, drawn in ASCII" />
        </Shader>
      )
    }

    if (e.props.scene === 'rex') {
      return (
        <Shader module="./rex.ts" values={{ ...mood, broken, beat }}>
          <Svg source={REX_STILL} alt="A T. rex on the shore of a lava lake, in front of an erupting volcano, drawn in ASCII" />
        </Shader>
      )
    }

    // The web always has room to grow: each thread adds a little less than the last.
    const spun = 11 * (1 - Math.exp(-calls / 30))

    return (
      <Shader module="./spider.ts" values={{ ...mood, broken, spun }}>
        <Svg source={SPIDER_STILL} alt="A neon spider on her web, drawn in ASCII" />
      </Shader>
    )
  })
}
