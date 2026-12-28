import {
  PI, abs, buffer, clamp, composer, cos, dot, dt, exp, floor, fract, length, max, min, mix, mod,
  normalize, picture, pointers, pow, shader, sin, size, smoothstep, sqrt, table, time, values, vec2,
  vec3, vec4,
} from 'claude-code/shader'
import type { Buffer } from 'claude-code/shader'

const now = values({
  busy: [0, 1],
  waiting: [0, 1],
  agents: [0, 6],
  fill: [0, 1],
  broken: [0, 6],
  beat: [0, 1023],
})

// Everything is drawn as characters on a grid of cells, in points.
const CW = 3.5
const CH = 6
const CELL = vec2(CW, CH)
// Buffer sizes have to be constants, so the grid covers a 2560 x 1400 window. A larger
// window stretches its cells.
const COLS = 732
const ROWS = 234
const cellSize = (): vec2 => vec2(CELL * max(1, max(size.x / (COLS * CW), size.y / (ROWS * CH))))

// Letters are drawn as strokes on a grid 5 wide and 9 tall, then stretched to a cell.
const SHEET = vec2(5, 9)
const OFF = [-99, -99, -99, -99] as const
// Six strokes a character, each x0, y0, x1, y1. In order:
//   space . ' , : - _ ~ " ^ / \ | ( ) < > = + * v x o c L 7 J T Y V A X H 0 # % & 8 M @
const STROKES = table([
  OFF, OFF, OFF, OFF, OFF, OFF,
  [2.3, 2, 2.7, 2], OFF, OFF, OFF, OFF, OFF,
  [2.5, 8, 2.5, 6.5], OFF, OFF, OFF, OFF, OFF,
  [2.75, 2.25, 2, 0.75], OFF, OFF, OFF, OFF, OFF,
  [2.3, 2, 2.7, 2], [2.3, 5, 2.7, 5], OFF, OFF, OFF, OFF,
  [1, 4.5, 4, 4.5], OFF, OFF, OFF, OFF, OFF,
  [0.25, 0.75, 4.75, 0.75], OFF, OFF, OFF, OFF, OFF,
  [0.5, 4, 1.75, 5], [1.75, 5, 3.25, 4], [3.25, 4, 4.5, 5], OFF, OFF, OFF,
  [1.5, 8, 1.5, 6.5], [3.5, 8, 3.5, 6.5], OFF, OFF, OFF, OFF,
  [1, 6, 2.5, 8], [2.5, 8, 4, 6], OFF, OFF, OFF, OFF,
  [0.5, 1, 4.5, 8.25], OFF, OFF, OFF, OFF, OFF,
  [0.5, 8.25, 4.5, 1], OFF, OFF, OFF, OFF, OFF,
  [2.5, 0.5, 2.5, 8.5], OFF, OFF, OFF, OFF, OFF,
  [3.5, 0.75, 2, 3], [2, 3, 2, 6], [2, 6, 3.5, 8.25], OFF, OFF, OFF,
  [1.5, 0.75, 3, 3], [3, 3, 3, 6], [3, 6, 1.5, 8.25], OFF, OFF, OFF,
  [3.75, 2.25, 1.25, 4.5], [1.25, 4.5, 3.75, 6.75], OFF, OFF, OFF, OFF,
  [1.25, 2.25, 3.75, 4.5], [3.75, 4.5, 1.25, 6.75], OFF, OFF, OFF, OFF,
  [0.75, 3.5, 4.25, 3.5], [0.75, 5.5, 4.25, 5.5], OFF, OFF, OFF, OFF,
  [0.75, 4.5, 4.25, 4.5], [2.5, 2.5, 2.5, 6.5], OFF, OFF, OFF, OFF,
  [2.5, 2.5, 2.5, 6.5], [1, 3.5, 4, 5.5], [1, 5.5, 4, 3.5], OFF, OFF, OFF,
  [0.75, 5.5, 2.5, 2], [2.5, 2, 4.25, 5.5], OFF, OFF, OFF, OFF,
  [1, 2, 4, 5.5], [1, 5.5, 4, 2], OFF, OFF, OFF, OFF,
  [1.75, 2, 3.25, 2], [3.25, 2, 4.25, 3.75], [4.25, 3.75, 3.25, 5.5], [3.25, 5.5, 1.75, 5.5], [1.75, 5.5, 0.75, 3.75], [0.75, 3.75, 1.75, 2],
  [4, 2.5, 2.25, 2], [2.25, 2, 1, 3.75], [1, 3.75, 2.25, 5.5], [2.25, 5.5, 4, 5], OFF, OFF,
  [1, 8, 1, 2], [1, 2, 4.25, 2], OFF, OFF, OFF, OFF,
  [0.75, 8, 4.25, 8], [4.25, 8, 2, 2], OFF, OFF, OFF, OFF,
  [3.75, 8, 3.75, 3], [3.75, 3, 2.5, 2], [2.5, 2, 1, 2.5], OFF, OFF, OFF,
  [0.5, 8, 4.5, 8], [2.5, 8, 2.5, 2], OFF, OFF, OFF, OFF,
  [0.75, 8, 2.5, 5], [4.25, 8, 2.5, 5], [2.5, 5, 2.5, 2], OFF, OFF, OFF,
  [0.5, 8, 2.5, 2], [2.5, 2, 4.5, 8], OFF, OFF, OFF, OFF,
  [0.5, 2, 2.5, 8], [2.5, 8, 4.5, 2], [1.5, 4, 3.5, 4], OFF, OFF, OFF,
  [0.75, 2, 4.25, 8], [0.75, 8, 4.25, 2], OFF, OFF, OFF, OFF,
  [1, 2, 1, 8], [4, 2, 4, 8], [1, 5, 4, 5], OFF, OFF, OFF,
  [1.75, 2, 3.25, 2], [3.25, 2, 4.25, 5], [4.25, 5, 3.25, 8], [3.25, 8, 1.75, 8], [1.75, 8, 0.75, 5], [0.75, 5, 1.75, 2],
  [1.75, 1.75, 1.75, 8.25], [3.25, 1.75, 3.25, 8.25], [0.5, 3.75, 4.5, 3.75], [0.5, 6.25, 4.5, 6.25], OFF, OFF,
  [0.75, 2, 4.25, 8], [1, 6.5, 1.75, 8], [3.25, 2, 4, 3.5], OFF, OFF, OFF,
  [4.25, 2, 1.5, 6.5], [1.5, 6.5, 2.5, 8], [2.5, 8, 3.25, 6.5], [3.25, 6.5, 1, 3.5], [1, 3.5, 2, 2], [2, 2, 4.25, 4.5],
  [2.5, 5, 1, 6.5], [1, 6.5, 2.5, 8], [2.5, 8, 4, 6.5], [4, 6.5, 1, 3.5], [1, 3.5, 2.5, 2], [2.5, 2, 4, 3.5],
  [0.75, 2, 0.75, 8], [0.75, 8, 2.5, 4.5], [2.5, 4.5, 4.25, 8], [4.25, 8, 4.25, 2], OFF, OFF,
  [4.25, 2.5, 1.75, 2], [1.75, 2, 0.75, 5], [0.75, 5, 1.75, 8], [1.75, 8, 4.25, 7], [4.25, 7, 4.25, 4], [4.25, 4, 2.5, 5],
])
const GLYPHS = 40
const TILE = vec2(16, 28)

const strokeNear = (at: vec2, glyph: number): number => {
  let near = 99
  for (let i = 0; i < 6; i++) {
    const stroke = STROKES.at(glyph * 6 + i)
    const along = vec2(stroke.zw - stroke.xy)
    const from = vec2(at - stroke.xy)
    const t = clamp(dot(from, along) / max(dot(along, along), 0.01), 0, 1)
    near = min(near, length(vec2(from - along * t)))
  }
  return near
}

// How far each spot of each character is from its strokes, worked out once.
const font: Buffer = buffer({ size: [640, 28], float: 16, filter: 'linear', once: true }, p => {
  const glyph = floor(p.cell.x / TILE.x)
  const at = vec2(((p.cell - vec2(glyph * TILE.x, 0) + 0.5) / TILE) * SHEET)
  return vec4(strokeNear(at, glyph), 0, 0, 1)
})

const inkAt = (at: vec2, glyph: number): number => smoothstep(1.1, 0.3, strokeNear(at, glyph))

// How much ink each character has in each sixth of its cell: the top and middle
// pairs in row 0, the bottom pair in row 1.
const inks: Buffer = buffer({ size: [40, 2], float: 16, filter: 'nearest', once: true }, p => {
  const base = p.cell.y < 0.5 ? 3 : 0
  let sum = vec4(0)
  for (let y = 0; y < 3; y++) {
    for (let x = 0; x < 3; x++) {
      const spot = vec2((x + 0.5) * 0.833, base + y + 0.5)
      const low = vec2(inkAt(spot, p.cell.x), inkAt(vec2(spot + vec2(2.5, 0)), p.cell.x))
      const high = vec2(inkAt(vec2(spot + vec2(0, 3)), p.cell.x), inkAt(vec2(spot + vec2(2.5, 3)), p.cell.x))
      sum = vec4(sum + vec4(high, low))
    }
  }
  return vec4(min(sum / 5.2, 1))
})

// The character whose shape is closest to six samples of a cell, and their color.
// The character already there wins a close call, which keeps still things still.
const pick = (a: vec4, b: vec4, c: vec4, d: vec4, e: vec4, f: vec4, old: vec4, fade: number): vec4 => {
  const peak = max(max(max(a.w, b.w), max(c.w, d.w)), max(e.w, f.w))
  const kept = vec3(old.rgb * exp(-dt * fade))
  if (peak < 0.02) return vec4(kept, old.w)

  // Darker sixths are pushed down, so an edge picks a character that leans its way.
  const top = vec4(pow(vec4(vec4(a.w, b.w, c.w, d.w) / peak), vec4(1.6)) * peak)
  const foot = vec2(pow(vec2(vec2(e.w, f.w) / peak), vec2(1.6)) * peak)
  let best = 99
  let glyph = 0
  for (let i = 1; i < GLYPHS; i++) {
    const over = vec4(top - inks.at(vec2(i, 0)))
    const under = vec2(foot - inks.at(vec2(i, 1)).xy)
    // A bar would win nearly every even gray, and turn it into stripes.
    const taste = (abs(old.w - i) < 0.5 ? 0.7 : 1) * (i === 12 ? 3.4 : 1)
    const score = (dot(over, over) + dot(under, under) + 0.01) * taste
    if (score < best) {
      best = score
      glyph = i
    }
  }
  const total = a.w + b.w + c.w + d.w + e.w + f.w
  const color = vec3((a.rgb * a.w + b.rgb * b.w + c.rgb * c.w + d.rgb * d.w + e.rgb * e.w + f.rgb * f.w) / total)
  // Cells fade out instead of switching off, or fast things flicker enough for the app
  // to freeze the scene.
  const isKept = max(kept.r, max(kept.g, kept.b)) > max(color.r, max(color.g, color.b))
  return isKept ? vec4(kept, old.w) : vec4(color, glyph)
}

// How much of a character's line covers a spot in its cell, each 0 to 1 across.
const letter = (into: vec2, glyph: number, wide: number): number => {
  const at = vec2(clamp(into * TILE, vec2(0.5), TILE - 0.5))
  const near = font.sample(vec2((at + vec2(floor(glyph + 0.5) * TILE.x, 0)) / vec2(640, 28))).x
  return smoothstep(0.42 + wide * 0.6, 0.42 - wide * 0.4, near)
}

const HOT = vec3(1, 0.94, 0.8)
const GOLD = vec3(1, 0.62, 0.16)
const ROSE = vec3(1, 0.22, 0.42)
const VIOLET = vec3(0.52, 0.26, 1)
const TEAL = vec3(0.16, 0.78, 0.86)
const ICE = vec3(0.7, 0.9, 1)
const JET = vec3(0.36, 0.66, 1)
const EMBER = vec3(1, 0.24, 0.12)

const hash = (n: number): number => fract(sin(n * 12.9898 + 4.1) * 43758.5453)
// Random grains, worked out once. Read between its texels it is smooth noise.
const grit: Buffer = buffer({ size: [128, 128], float: 16, filter: 'linear', once: true }, p =>
  vec4(hash(p.cell.x * 3.17 + p.cell.y * 57.31), 0, 0, 1))
// Mirrored past its edges, so no seam shows.
const noise = (p: vec2): number => grit.sample(vec2((0.5 + 127 * abs(fract(vec2(p / 254)) * 2 - 1)) / 128)).x

// The chat hides the middle of the window, and the app's panels hide its outer edges, so
// whatever is alive keeps to a lane on each side of the chat. The app may leave the
// message box at zero. Its place is then guessed, to fit with the sidebar open or shut.
const isPlaced = (): boolean => composer.z > composer.x + 0.05
const chatLeft = (): number => (isPlaced() ? composer.x * size.x : size.x * 0.5 - 263)
const chatRight = (): number => (isPlaced() ? composer.z * size.x : size.x * 0.5 + 389)

// Nothing says when a panel is open, but a cursor tells the app from the bare backdrop.
// One texel each:
//   0  how far in from the left and the right the panels reach, 1 once the cursor has
//      been on bare backdrop, the window's width
//   1  the middle of each lane, eased clear of the panels
// The app empties buffers now and then, which reads as a new width and starts both over.
const room: Buffer = buffer({ size: [2, 1], float: 32, filter: 'nearest' }, p => {
  const was = room.at(vec2(0, 0))
  const isNew = was.w !== size.x
  let left = isNew ? 0 : was.x
  let right = isNew ? size.x : was.y
  let seen = isNew ? 0 : was.z
  if (p.cell.x > 0.5) {
    const to = vec2(
      max(isPlaced() ? chatLeft() - 160 : size.x * 0.25 - 37, left + 150),
      min(max(min(isPlaced() ? chatRight() + 160 : size.x * 0.75 + 170, right - 150), size.x * 0.5 + 440), right - 60),
    )
    return isNew ? vec4(to, 0, 0) : vec4(mix(room.at(p.cell).xy, to, 1 - exp(-min(dt, 0.05) * 1.6)), 0, 0)
  }
  for (const one of pointers) {
    // The bars along the top and the message box say nothing about the panels.
    if (one.gone <= 0 && one.at.y > 130 && one.at.y < size.y - 70) {
      const x = one.at.x
      if (one.over < 0.5) {
        seen = 1
        if (x < left) left = 0
        if (x > right) right = size.x
      } else if (seen > 0.5) {
        if (x < min(340, chatLeft())) left = max(left, x)
        if (x > size.x * 0.5 + 480) right = min(right, x)
      }
    }
  }
  return vec4(left, right, seen, size.x)
})
const laneLeft = (): number => room.at(vec2(1, 0)).x
const laneRight = (): number => room.at(vec2(1, 0)).y

// The hole and its worlds grow with the window.
const big = (): number => clamp(size.y / 880, 0.75, 1.6)

const SENSE = 0
const STRIKE = 1
const FLOW = 2
const PULL = 3

// What the sky knows, one texel a thought:
//   SENSE   where the cursor is, seconds until the light forgets it
//   STRIKE  where the last press landed, seconds since, the last beat
//   FLOW    how far the disk is through a turn, 0 to 1, how far the torn matter has run, the
//           power of the jets, 1 once it all exists
//   PULL    where the light bends toward the cursor, how strongly, seconds since a tool call
// The app empties buffers now and then, so FLOW.w 0 starts it over.
const mind: Buffer = buffer({ size: [4, 1], float: 32, filter: 'nearest' }, p => {
  const slot = p.cell.x
  const step = min(dt, 0.05)
  const sense = mind.at(vec2(SENSE, 0))
  const strike = mind.at(vec2(STRIKE, 0))
  const flow = mind.at(vec2(FLOW, 0))
  const pull = mind.at(vec2(PULL, 0))
  const isNew = flow.w < 0.5

  let cursor = vec2(isNew ? vec2(-999) : sense.xy)
  let isHere = false
  let isPress = false
  let isStirred = false
  for (const one of pointers) {
    if (one.gone <= 0) {
      cursor = one.at
      isHere = true
      if (length(vec2(one.at - one.was)) > 0.3) isStirred = true
      if (one.down > 0 && one.age <= 0) isPress = true
    }
  }
  const care = !isHere ? 0 : isStirred || isPress ? 9 : isNew ? 0 : max(sense.z - step, 0)
  if (slot === SENSE) return vec4(cursor, care, 0)
  if (slot === STRIKE) {
    if (isNew) return vec4(0, 0, 9, now.beat)
    return isPress ? vec4(cursor, 0, now.beat) : vec4(strike.xy, min(strike.z + step, 9), now.beat)
  }
  const since = isNew ? 9 : now.beat !== strike.w ? 0 : min(pull.w + step, 9)
  if (slot === FLOW) {
    if (isNew) return vec4(0, 0, now.busy, 1)
    const power = min(0.22 + 0.5 * now.busy + 0.5 * exp(-since * 1.4), 1)
    return vec4(fract(flow.x + step * (0.12 + 0.08 * now.busy)), mod(flow.y + step * (0.8 + 0.5 * now.busy), 12700), mix(flow.z, power, 1 - exp(-step * 3)), 1)
  }
  const isFar = isNew || pull.z < 0.03
  const at = vec2(isFar ? cursor : mix(pull.xy, cursor, 1 - exp(-step * 9)))
  return vec4(at, isNew ? 0 : mix(pull.z, care > 0 ? 1 : 0, 1 - exp(-step * 3)), since)
})

const holeAt = (): vec2 => vec2(laneRight() + 4 * sin(time * 0.17), size.y * 0.54)
// The radius nothing escapes from, in points. It grows as the context fills.
const horizon = (): number => (24 + 11 * now.fill) * big()

// The view, tipped so the disk is seen almost from its edge.
const TIP = 0.2
const ROLL = -0.36
const VIEW = 8
// Streaks wound around the hole, at one stage of a turn. Matter close in goes around faster.
const streakAt = (on: vec2, r: number, stage: number): number => {
  const wind = (stage - 0.5) * 7.5 * pow(2.1 / r, 1.5) + 7.5 / r + 0.9 * r
  const c = cos(wind)
  const s = sin(wind)
  const wound = vec2(on.x * c - on.y * s, on.x * s + on.y * c)
  return noise(vec2(wound * 1.7 + 60)) * 0.55 + noise(vec2(wound * 4.1 + 20)) * 0.33
}
// Light traced backwards from the window past the hole. It bends on the way, so the far
// side of the disk shows above and below the shadow. Color, and how dense a character.
const disk: Buffer = buffer({ size: [288, 288], float: 16, filter: 'linear' }, p => {
  const q = vec2(((p.cell + 0.5) / 288) * 2 * VIEW - VIEW)
  const spin = mind.at(vec2(FLOW, 0)).x
  const flat = vec2(q.x * cos(ROLL) + q.y * sin(ROLL), q.y * cos(ROLL) - q.x * sin(ROLL))
  let at = vec3(flat.x, flat.y * cos(TIP) + 9 * sin(TIP), 9 * cos(TIP) - flat.y * sin(TIP))
  let way = vec3(0, -sin(TIP), -cos(TIP))
  const turn = vec3(at.y * way.z - at.z * way.y, at.z * way.x - at.x * way.z, at.x * way.y - at.y * way.x)
  const bend = 1.5 * dot(turn, turn)
  // Where it goes through the disk, up to three times: the spot, and how much the disk there
  // turns toward the window.
  let one = vec4(0)
  let two = vec4(0)
  let three = vec4(0)
  for (let i = 0; i < 46; i++) {
    const far = length(at)
    if (far < 1.02 || three.w > 0.5 || (i > 14 && far > 10)) break
    const step = clamp(0.13 * far * (1 + 0.6 * max(far - 5, 0)), 0.05, 1.6)
    const next = vec3(at + way * step)
    way = vec3(way - next * ((bend * step) / pow(length(next), 5)))
    if (at.y * next.y < 0) {
      const t = at.y / (at.y - next.y)
      const on = vec2(mix(at.x, next.x, t), mix(at.z, next.z, t))
      const r = length(on)
      if (r > 2.1 && r < 7.2) {
        const through = vec4(on, (on.y * way.x - on.x * way.z) / r, 1)
        if (one.w < 0.5) one = through
        else if (two.w < 0.5) two = through
        else three = through
      }
    }
    at = next
  }
  // Left to run, the streaks would wind up without end. So there are two sets, half a turn
  // apart, and each starts over while the other one shows.
  const other = fract(spin + 0.5)
  let glow = vec3(0)
  let seen = 0
  for (let i = 0; i < 3; i++) {
    const on = vec4(i < 0.5 ? one : i < 1.5 ? two : three)
    if (on.w < 0.5) break
    const r = length(on.xy)
    const out = (r - 2.1) / 5.1
    const streak = mix(streakAt(on.xy, r, other), streakAt(on.xy, r, spin), 1 - abs(2 * spin - 1)) + noise(vec2(r * 7.5, 9)) * 0.4
    const thick = clamp(smoothstep(0.34, 0.85, streak) * smoothstep(0, 0.07, out) * smoothstep(1, 0.45, out) * 1.35, 0, 1)
    // The side that turns toward the window burns brighter.
    const beam = pow(1 / (1 - 0.42 * on.z), 1.7)
    const heat = vec3(out < 0.2 ? mix(HOT, GOLD, out / 0.2) : out < 0.5 ? mix(GOLD, ROSE, (out - 0.2) / 0.3) : mix(ROSE, VIOLET, clamp((out - 0.5) / 0.35, 0, 1)))
    glow = vec3(glow + heat * ((1 - seen) * thick * beam * (1.15 - 0.5 * out)))
    seen += (1 - seen) * thick * 0.9
  }
  // The thin ring where light circles the hole before it leaves.
  const rim = (length(q) - 2.64) / 0.09
  const ring = exp(-rim * rim) * (0.55 + 0.3 * now.waiting * sin(time * 2)) * (1 - seen)
  glow = vec3(glow + HOT * ring)
  // Bright spots level off, so their streaks still show.
  glow = vec3((glow * 1.25) / (1 + 0.45 * max(max(glow.x, glow.y), glow.z)))
  return vec4(glow, max(max(glow.x, glow.y), glow.z))
})

// One layer of stars: how bright the sky is at a spot, and which star makes it so.
const starsAt = (q: vec2, wide: number, seed: number): vec2 => {
  const c = vec2(floor(vec2(q / wide)))
  const id = c.x * 7.31 + c.y * 113.7 + seed
  const from = vec2(q - (c + 0.2 + 0.6 * vec2(hash(id), hash(id + 5))) * wide)
  const size1 = pow(hash(id + 9), 5)
  const off = length(from)
  const flare = size1 > 0.5 ? exp(-min(abs(from.x), abs(from.y)) * 1.6) * exp(-off / 7) : 0
  return vec2((smoothstep(2.6 + 2.2 * size1, 0.6, off) * (0.28 + 0.9 * size1) + flare) * (0.85 + 0.15 * sin(time * (0.7 + hash(id)) + id)), id)
}

const planetSize = (): number => 98 * big()
const planetAt = (): vec2 => vec2(laneLeft() - 26 + 3 * sin(time * 0.21), size.y * 0.52 + 6 * sin(time * 0.16))

// The planet and its rings around their middle, in planet radii, over the sky behind.
const worldAt = (at: vec2, behind: vec4): vec4 => {
  const run = mind.at(vec2(FLOW, 0)).y
  const tip = vec2(at.x * 0.93 + at.y * 0.36, at.y * 0.93 - at.x * 0.36)
  const ring = length(vec2(tip.x, tip.y / 0.23))
  let drawn = behind
  let band = vec4(0)
  if (ring > 1.32 && ring < 2.35) {
    const groove = noise(vec2(ring * 26, 5)) * 0.6 + noise(vec2(ring * 70, 19)) * 0.4
    const gap = smoothstep(0.02, 0.05, abs(ring - 1.92))
    const dust = noise(vec2(tip * 7 + vec2(0, run * 0.2)))
    // The planet's shadow falls across the rings on the side away from the disk.
    const shade = tip.x < 0 && abs(tip.y) < 0.24 && ring < 2.2 ? 0.25 : 1
    const lit = clamp((0.16 + 0.8 * groove) * gap * shade * (0.75 + 0.4 * dust) * smoothstep(2.35, 2.2, ring), 0, 1)
    band = vec4(vec3(mix(GOLD, ICE, groove)) * (0.1 + 0.95 * lit), lit)
  }
  if (tip.y > 0) drawn = band.w > 0.06 ? band : drawn
  // Its near side is breaking up toward the hole: the crust has cracked, whole pieces are
  // gone, and the rock glows along every break.
  const out = length(at)
  const crust = noise(vec2(at * 3.8 + 30)) * 0.66 + noise(vec2(at * 9 + 7)) * 0.34
  const left = crust - 0.66 * smoothstep(0.3, 1.02, at.x + 0.12 * at.y)
  if (out < 1 && left < 0) drawn = vec4(EMBER * 0.22, 0.12)
  if (out < 1 && left > 0) {
    const flat = at
    const up = sqrt(max(1 - dot(flat, flat), 0))
    const wave = noise(vec2(tip.x * 3.4 + run * 0.16, tip.y * 6)) - 0.5
    const lane = tip.y * 7.5 + 1.7 * wave
    const belt = 0.5 + 0.5 * sin(lane * 2.1) * (0.7 + 0.6 * noise(vec2(lane * 1.4, 40)))
    const spot = length(vec2((tip.x + 0.28) / 0.3, (tip.y + 0.34) / 0.15))
    const storm = smoothstep(1, 0.75, spot)
    let color = vec3(mix(TEAL, vec3(mix(VIOLET, ICE, belt)), 0.25 + 0.55 * belt))
    color = vec3(mix(color, ROSE, storm))
    // Light reaches it from the disk alone.
    const key = max(0.86 * flat.x + 0.2 * flat.y + 0.42 * up, 0)
    const curl = 0.72 + 0.5 * noise(vec2(tip.x * 9 + run * 0.3, tip.y * 21))
    const air = pow(1 - up, 2.5)
    const lit = clamp((0.05 + 0.92 * key) * (0.45 + 0.65 * belt) * curl * (1 - 0.35 * storm * abs(sin(spot * 9))) + 0.45 * air * clamp(0.4 + flat.x, 0.12, 1), 0.03, 1)
    const heat = smoothstep(0.075, 0, left) * smoothstep(0.05, 0.4, at.x)
    drawn = vec4(mix(vec3(mix(color, HOT, 0.35 * air * max(flat.x, 0))) * (0.1 + 0.98 * lit), vec3(mix(EMBER, GOLD, heat)), heat), max(lit, 0.9 * heat))
  }
  // The stones that came loose drift off toward the hole, fewer and smaller further out.
  if (at.x > 0.5 && abs(at.y) < 0.98 - 0.32 * at.x) {
    const grid = vec2((at.x - run * 0.09) / 0.225, at.y / 0.225)
    const c = vec2(floor(grid))
    const id = c.x * 7.3 + c.y * 51.7
    const r = (0.1 + 0.4 * hash(id + 3)) * (1.15 - 0.4 * at.x)
    const from = vec2((fract(grid) - 0.5 - 0.4 * (vec2(hash(id + 8), hash(id + 15)) - 0.5)) / r)
    const off = dot(from, from) * (0.7 + 0.8 * noise(vec2(from * 1.3 + id)))
    if (hash(id) < 1.2 - 0.45 * at.x && off < 1) {
      const key = clamp(0.12 + 0.7 * from.x + 0.2 * from.y + 0.5 * sqrt(1 - off), 0.06, 1)
      drawn = vec4(vec3(mix(vec3(mix(VIOLET, ICE, 0.6)), GOLD, smoothstep(0.55, 1, key))) * (0.1 + 0.95 * key), key)
    }
  }
  if (tip.y <= 0) drawn = band.w > 0.06 ? band : drawn
  return drawn
}

// One small world for each running subagent, on a steep orbit around the hole: where it is,
// its radius, and above 0 when it is in front.
const worlds: Buffer = buffer({ size: [6, 1], float: 32, filter: 'nearest' }, p => {
  const i = p.cell.x
  const turn = time * (0.21 - 0.014 * i) + i * 2.1
  const at = vec2(holeAt() + big() * vec2((118 + 7 * i) * sin(turn) * cos(i * 0.5 - 0.5), (232 + 15 * i) * cos(turn)))
  return vec4(at, clamp(now.agents - i, 0, 1) * (13 + 7 * hash(i + 4)) * big(), sin(turn))
})

// Everything in light and shade, six samples a character: the color, and how dense a
// character it asks for.
const solid: Buffer = buffer({ size: [1464, 702], float: 16, filter: 'mipmap' }, p => {
  const q = vec2(((p.cell + 0.5) * cellSize()) / vec2(2, 3))
  if (q.x > size.x + 40 || q.y > size.y + 40) return vec4(0)
  const strike = mind.at(vec2(STRIKE, 0))
  const flow = mind.at(vec2(FLOW, 0))
  const pull = mind.at(vec2(PULL, 0))
  const hole = holeAt()
  const rs = horizon()

  // The cursor bends the light around it, and a press sends a ring of bent light out.
  const toPull = vec2(q - pull.xy)
  const lens = (pull.z * 1500) / (dot(toPull, toPull) + 240)
  const toStrike = vec2(q - strike.xy)
  const farStrike = length(toStrike)
  const crest = (farStrike - 16 - 250 * strike.z) / 24
  const ring = exp(-crest * crest) * exp(-strike.z * 1.9)
  const bent = vec2(q - toPull * lens + (toStrike / max(farStrike, 1)) * ring * 30)

  // Behind everything the hole bends the sky itself.
  const toHole = vec2(bent - hole)
  const far = length(toHole)
  const sky = vec2(bent - toHole * ((rs * rs * 15) / max(far * far, 1)))
  const cloud = noise(vec2(sky * 0.0075 + vec2(9, 30))) * 0.5 + noise(vec2(sky * 0.019 + vec2(50, 4))) * 0.3 + noise(vec2(sky * 0.051 + 80)) * 0.2
  const tone = noise(vec2(sky * 0.0045 + vec2(70, 12)))
  const lane = smoothstep(0.09, 0.02, abs(noise(vec2(sky * 0.011 + vec2(24, 90))) - 0.5))
  const gas = pow(clamp((cloud - 0.34) * 2.3, 0, 1), 1.5) * (1 - 0.45 * lane)
  const hue = vec3(tone < 0.5 ? mix(TEAL, VIOLET, clamp(tone * 2.4 - 0.2, 0, 1)) : mix(VIOLET, ROSE, clamp(tone * 3 - 1.5, 0, 1)))
  let drawn = vec4(hue * (0.03 + 0.6 * gas), 0.02 + 0.5 * gas)
  const small = starsAt(sky, 27, 0)
  const large = starsAt(sky, 83, 400)
  const star = max(small.x, large.x)
  if (star > 0.08) {
    const id = small.x > large.x ? small.y : large.y
    drawn = vec4(drawn.rgb + vec3(mix(ICE, vec3(1, 0.8, 0.6), hash(id + 3))) * star, clamp(drawn.w + star, 0, 1))
  }
  // Nothing shines from the shadow.
  drawn = vec4(drawn * smoothstep(2.45 * rs, 2.75 * rs, far))

  // Jets stand on the hole's poles, with knots of light that run outward.
  const pole = vec2(-sin(ROLL), cos(ROLL))
  const along = dot(toHole, pole)
  const aside = abs(toHole.x * pole.y - toHole.y * pole.x)
  const wide = 3 * big() + 0.085 * abs(along) + 2 * noise(vec2(abs(along) * 0.03 - flow.y * 0.7, 3))
  const core = exp(-pow(aside / wide, 2)) * smoothstep(2.6 * rs, 3.8 * rs, abs(along)) * exp(-abs(along) / (330 * big()))
  const knot = 0.42 + 0.95 * noise(vec2(abs(along) * 0.045 - flow.y * 1.6, along > 0 ? 40 : 70))
  const jet = core * knot * flow.z
  drawn = vec4(drawn.rgb + vec3(mix(JET, ICE, core * core)) * jet, clamp(drawn.w + jet, 0, 1))

  // The matter torn off the planet runs behind the chat and falls into the disk.
  const planet = planetAt()
  const u = (bent.x - planet.x - 70 * big()) / (hole.x - planet.x - 70 * big())
  if (u > 0 && u < 1) {
    const mid = mix(planet.y + 4, hole.y + 34 * big(), smoothstep(0, 1, u)) + 74 * sin(PI * u) * (1 - 0.3 * u)
    const thick = mix(48, 15, sqrt(u)) * big()
    const off = (bent.y - mid) / thick
    if (abs(off) < 1.5) {
      const strand = noise(vec2(u * 26 - flow.y * 1.1, off * 2.6 + 9)) * 0.55 + noise(vec2(u * 60 - flow.y * 2, off * 7 + 30)) * 0.45
      const run = smoothstep(0.34, 0.75, strand + 0.2 * (1 - abs(off))) * exp(-off * off * 1.4) * smoothstep(0, 0.05, u) * smoothstep(2.7 * rs, 3.6 * rs, far)
      drawn = vec4(vec3(mix(drawn.rgb, vec3(u < 0.5 ? mix(TEAL, ROSE, u * 2) : mix(ROSE, GOLD, u * 2 - 1)), run)), max(drawn.w, 0.9 * run))
    }
  }

  const toPlanet = vec2((bent - planet) / planetSize())
  if (length(toPlanet) < 2.4) drawn = worldAt(toPlanet, drawn)

  // The small world here, if any: where on it this spot is, and which one.
  let front = vec4(0)
  let small1 = vec3(0, 0, -1)
  for (let i = 0; i < 6; i++) {
    const one = worlds.at(vec2(i, 0))
    const from = vec2(vec2(bent - one.xy) / max(one.z, 0.01))
    if (dot(from, from) < 1) small1 = vec3(from, i)
  }
  if (small1.z >= 0) {
    // They are lit by the disk, so each shows a phase.
    const i = small1.z
    const from = vec2(small1.xy)
    const one = worlds.at(vec2(i, 0))
    const key = max(dot(from, vec2(normalize(vec2(hole - one.xy)))) * 0.85 + 0.4 * sqrt(max(1 - dot(from, from), 0)), 0)
    const land = noise(vec2(from * 2.4 + vec2(time * 0.2 + i * 20, i * 7)))
    const lit = clamp((0.07 + 0.95 * key) * (0.55 + 0.8 * land), 0.05, 1)
    const color = vec3(mix(vec3(mix(TEAL, GOLD, hash(i + 11))), ICE, smoothstep(0.55, 0.7, land)))
    const ball = vec4(color * (0.12 + 0.95 * lit), lit)
    if (one.w > 0) front = ball
    else drawn = ball
  }

  const spot = vec2(toHole / (rs * VIEW * 2) + 0.5)
  if (spot.x > 0 && spot.x < 1 && spot.y > 0 && spot.y < 1) {
    const fire = disk.sample(spot)
    const cover = clamp(fire.w * 1.6, 0, 1)
    drawn = vec4(drawn.rgb * (1 - cover) + fire.rgb, clamp(drawn.w * (1 - cover) + 0.92 * fire.w, 0, 1))
  }
  drawn = front.w > 0.01 ? front : drawn

  // Each error is a red comet that falls past.
  for (let i = 0; i < 6; i++) {
    if (now.broken > i + 0.5) {
      const down = fract(time * 0.032 + hash(i + 2))
      const lane1 = mod(i, 2) < 0.5 ? laneRight() : laneLeft()
      const at = vec2(lane1 + 250 - 470 * down, size.y * (1.15 - 1.25 * down) - 60 * mod(i, 3))
      const from = vec2((bent - at) / big())
      const tail = vec2(0.42, 0.907)
      const back = dot(from, tail)
      const off = abs(from.x * tail.y - from.y * tail.x)
      if (back > -9 && back < 170) {
        const wide1 = back < 0 ? sqrt(max(81 - back * back, 0)) : 9 - 0.03 * back
        const burn = smoothstep(wide1, 0, off) * (back < 6 ? 1 : exp(-back / 62) * (0.55 + 0.6 * noise(vec2(back * 0.09 - time * 2, off * 0.3 + i * 9))))
        if (burn > 0.05) drawn = vec4(vec3(mix(EMBER, HOT, burn * burn)) * (0.1 + burn), max(drawn.w, burn))
      }
    }
  }
  drawn = vec4(drawn.rgb + VIOLET * 0.5 * ring, clamp(drawn.w + 0.4 * ring, 0, 1))

  // Light lingers a moment, or things crossing a spot flicker enough for the app to
  // freeze the scene.
  const kept = vec4(solid.at(p.cell) * exp(-dt * 11))
  return kept.w > drawn.w ? kept : drawn
})

const cells: Buffer = buffer({ size: [COLS, ROWS], float: 16, filter: 'nearest' }, p => {
  const corner = vec2(p.cell * cellSize())
  if (corner.x > size.x || corner.y > size.y) return vec4(0)
  const at = vec2(p.cell * vec2(2, 3))
  return pick(
    solid.at(vec2(at + vec2(0, 2))), solid.at(vec2(at + vec2(1, 2))),
    solid.at(vec2(at + vec2(0, 1))), solid.at(vec2(at + vec2(1, 1))),
    solid.at(at), solid.at(vec2(at + vec2(1, 0))),
    cells.at(p.cell), 13,
  )
})

const show = picture(p => {
  const cell = vec2(floor(p.point / cellSize()))
  const drawn = cells.at(cell)
  const uv = vec2(p.point / (cellSize() * vec2(COLS, ROWS)))
  const glow = vec3(solid.sample(uv, 2).rgb * 0.13 + solid.sample(uv, 4.5).rgb * 0.26)
  // The light and shade behind the characters give a body its weight.
  const shade = vec3(solid.sample(uv, 0.8).rgb * 0.4)
  const ink = 0.9 * letter(vec2(p.point / cellSize() - cell), drawn.w, p.px)
  return vec4(vec3(0.05, 0.048, 0.078) + shade + glow + drawn.rgb * ink, 1)
})

export default shader({ fps: 60, passes: [font, inks, room, grit, mind, disk, worlds, solid, cells, show] })
