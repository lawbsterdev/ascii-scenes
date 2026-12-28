import {
  PI, abs, atan, buffer, clamp, composer, cos, dot, dt, exp, floor, fract, length, max, min, mix,
  mod, normalize, picture, pointers, pow, shader, sin, size, smoothstep, sqrt, table, time, values,
  vec2, vec3, vec4,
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

const PINK = vec3(1, 0.2, 0.66)
const CYAN = vec3(0.18, 0.92, 1)
const VIOLET = vec3(0.56, 0.32, 1)
const WARM = vec3(1, 0.76, 0.4)
const COOL = vec3(0.6, 0.88, 1)
const SMOG = vec3(0.62, 0.26, 0.6)
const STEEL = vec3(0.5, 0.48, 0.82)
const ALERT = vec3(1, 0.2, 0.16)

const hash = (n: number): number => fract(sin(n * 12.9898 + 4.1) * 43758.5453)
// Random grains, worked out once. Read between its texels it is smooth noise.
const grit: Buffer = buffer({ size: [128, 128], float: 16, filter: 'linear', once: true }, p =>
  vec4(hash(p.cell.x * 3.17 + p.cell.y * 57.31), 0, 0, 1))
const speckle = (p: vec2): number => grit.at(vec2(mod(floor(p.x), 128), mod(floor(p.y), 128))).x
// Mirrored past its edges, so no seam shows.
const noise = (p: vec2): number => grit.sample(vec2((0.5 + 127 * abs(fract(vec2(p / 254)) * 2 - 1)) / 128)).x

// A lit surface as a sample: how light it is sets both its color and its character.
const inked = (color: vec3, lit: number): vec4 => vec4(color * (0.3 + 0.8 * lit), clamp(lit, 0.04, 1))

// How far a spot is from an egg shape, and two shapes grown together.
const oval = (p: vec3, r: vec3): number => {
  const k = length(vec3(p / r))
  return (k * (k - 1)) / max(length(vec3(p / vec3(r * r))), 0.0001)
}
const joined = (a: number, b: number, soft: number): number => {
  const h = max(soft - abs(a - b), 0) / soft
  return min(a, b) - h * h * soft * 0.25
}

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
// A spot given as its lane (1 is the right one), its x in the lane, and its share of the height.
const laneSpot = (spot: vec3): vec2 =>
  vec2((spot.x > 0 ? laneRight() : laneLeft()) + spot.y, size.y * spot.z)

// The city grows with the window.
const big = (): number => clamp(size.y / 880, 0.75, 1.6)

const SENSE = 0
const STRIKE = 1
const GAZE = 2
const WHALE = 3
const WAKE = 4

// What the city knows, one texel a thought:
//   SENSE   where the cursor is, seconds until it is forgotten, seconds left at the box
//   STRIKE  where the last press landed, seconds since, the last beat
//   GAZE    where the searchlights point, how far the towers have shifted with the cursor,
//           which windows are lit
//   WHALE   where the whale is across the window and in depth, the way it swims, its height
//   WAKE    the beat of its tail, how far the traffic has run, whether Claude was busy,
//           1 once it all exists
// The app empties buffers now and then, so WAKE.w 0 starts it over.
const mind: Buffer = buffer({ size: [5, 1], float: 32, filter: 'nearest' }, p => {
  const slot = p.cell.x
  const step = min(dt, 0.05)
  const sense = mind.at(vec2(SENSE, 0))
  const strike = mind.at(vec2(STRIKE, 0))
  const gaze = mind.at(vec2(GAZE, 0))
  const whale1 = mind.at(vec2(WHALE, 0))
  const wake = mind.at(vec2(WAKE, 0))
  const isNew = wake.w < 0.5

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
  const hasStopped = wake.z > 0.5 && now.busy <= 0.5
  const rest = isNew || now.busy > 0.5 ? 0 : hasStopped ? 8 : max(sense.w - step, 0)
  if (slot === SENSE) return vec4(cursor, care, rest)
  if (slot === STRIKE) {
    if (isNew) return vec4(0, 0, 9, now.beat)
    return isPress ? vec4(cursor, 0, now.beat) : vec4(strike.xy, min(strike.z + step, 9), now.beat)
  }
  if (slot === GAZE) {
    const idle = vec2(size.x * (0.5 + 0.42 * sin(time * 0.19)), size.y * (0.8 + 0.08 * sin(time * 0.31)))
    const to = vec2(care > 0 ? cursor : idle)
    const shift = care > 0 ? (cursor.x - size.x * 0.5) * 0.02 : 9 * sin(time * 0.13)
    return isNew ? vec4(idle, 0, 0) : vec4(mix(gaze.xy, to, 1 - exp(-step * 4)), mix(gaze.z, shift, 1 - exp(-step * 1.5)), fract(gaze.w + max(now.beat - strike.w, 0) * 0.0173))
  }
  if (slot === WAKE) return isNew ? vec4(0, 0, now.busy, 1) : vec4(mod(wake.x + step * 1.7, 628.3185), wake.y + step * (0.8 + 0.4 * now.busy), now.busy, 1)

  // It always swims forward, so to stay near something it circles it, in depth.
  if (isNew) return vec4(laneRight(), 0, 2.4, size.y * 0.62)
  const isRight = mod(floor(time / 33), 2) < 0.5
  let goal = vec3(isRight ? laneRight() : laneLeft(), size.y * (0.62 + 0.08 * sin(time * 0.21)), 60 * sin(time * 0.3))
  if (rest > 0 || now.waiting > 0.5) goal = vec3(isRight ? chatRight() + 60 : chatLeft() - 60, size.y * 0.3, 0)
  if (care > 0) goal = vec3(cursor.x > size.x * 0.5 ? max(cursor.x, chatRight() + 90) : min(cursor.x, chatLeft() - 90), clamp(cursor.y + 30, size.y * 0.24, size.y * 0.84), 0)
  const want = atan(goal.z - whale1.y, goal.x - whale1.x)
  const off = atan(sin(want - whale1.z), cos(want - whale1.z))
  const turn = whale1.z + clamp(off * 1.4, -1, 1) * 0.62 * step
  const pace = 62 + 40 * smoothstep(200, 600, abs(goal.x - whale1.x))
  return vec4(whale1.x + cos(turn) * pace * step, clamp(whale1.y + sin(turn) * pace * step, -170, 170), mod(turn, 2 * PI), mix(whale1.w, goal.y, 1 - exp(-step * 0.7)))
})

// The whale, x toward its head, y up, z to its side.
const whaleOf = (spot: vec3, beat: number): number => {
  const back = clamp((56 - spot.x) / 170, 0, 1.2)
  const at = vec3(spot.x, spot.y - 20 * back * back * sin(beat - back * 1.6), spot.z)
  const wide = abs(at.z)
  const body = oval(vec3(at.x - 14, at.y, at.z), vec3(74, 27, 28))
  const stock = oval(vec3(at.x + 58, at.y - 2, at.z), vec3(66, 12.5, 11))
  const brow = oval(vec3(at.x - 62, at.y - 1, at.z), vec3(46, 19, 21))
  const jaw = oval(vec3(at.x - 54, at.y + 12, at.z), vec3(50, 17, 22))
  const fold = 0.5 + 0.3 * sin(beat * 0.5)
  const fx = at.x - 14 + 0.7 * (wide - 24)
  const fy = at.y + 13 + fold * (wide - 22)
  const fin = oval(vec3(fx, fy, wide - 50), vec3(12, 4.4, 34))
  const fluke = oval(vec3(at.x + 122 + 0.62 * wide, at.y - 3, wide - 21), vec3(12, 3.6, 26))
  const ridge = oval(vec3(at.x + 34, at.y - 24, at.z), vec3(15, 9, 4))
  return min(joined(joined(joined(joined(body, stock, 20), min(brow, jaw), 12), ridge, 8), fin, 6), joined(stock, fluke, 8))
}

const LONG = 138
const TALL = 88
// Light held in the shape of a whale: lit edges, lines that scan down it, and sparks inside.
const whale: Buffer = buffer({ size: [264, 168], float: 16, filter: 'linear' }, p => {
  const q = vec2(((p.cell + 0.5) / vec2(264, 168)) * 2 * vec2(LONG, TALL) - vec2(LONG, TALL))
  const swim = mind.at(vec2(WHALE, 0))
  const beat = mind.at(vec2(WAKE, 0)).x
  const c = cos(swim.z)
  const s = sin(swim.z)
  let z = 135
  let near = 0
  let here = vec3(0)
  let isHit = false
  for (let i = 0; i < 26; i++) {
    here = vec3(q.x * c + z * s, q.y, z * c - q.x * s)
    near = whaleOf(here, beat)
    if (near < 0.7) {
      isHit = true
      break
    }
    z -= near * 0.86
    if (z < -135) break
  }
  if (!isHit) return vec4(0)
  const n = vec3(normalize(vec3(
    whaleOf(vec3(here + vec3(1, 0, 0)), beat) - near,
    whaleOf(vec3(here + vec3(0, 1, 0)), beat) - near,
    whaleOf(vec3(here + vec3(0, 0, 1)), beat) - near,
  )))
  const lean = vec3(n.x * c - n.z * s, n.y, n.x * s + n.z * c)
  const eye = length(vec3(here.x - 60, here.y + 2, abs(here.z) - 20))
  if (eye < 5) return vec4(vec3(1, 0.95, 0.8), 1)
  if (eye < 7.5) return vec4(0.02, 0.05, 0.1, 0.05)
  const key = max(dot(lean, vec3(-0.35, 0.75, 0.56)), 0)
  const edge = pow(1 - max(lean.z, 0), 1.8)
  // Pleats run along its throat, and spots across its back.
  const pleat = here.x > -4 && here.y < -4 ? 0.45 + 0.75 * smoothstep(0.3, 0.7, abs(fract(atan(here.z, -here.y) * 3.6) - 0.5) * 2) : 1
  const spot = smoothstep(0.62, 0.7, noise(vec2(here.x * 0.17 + 30, here.z * 0.2 + here.y * 0.1 + 60)))
  const scan = 0.8 + 0.2 * sin(here.y * 1.05 + time * 1.4)
  const lit = clamp(((0.08 + 0.62 * key) * pleat + 0.5 * spot * smoothstep(-4, 8, here.y) + 0.75 * edge) * scan, 0.05, 1)
  const color = vec3(mix(vec3(mix(CYAN, PINK, smoothstep(6, -26, here.y))), vec3(0.85, 1, 1), 0.5 * edge * edge + 0.4 * spot))
  return vec4(color * (0.12 + 0.95 * lit), lit)
})

// A flying car, x ahead, y up, z to its side.
const block = (p: vec3, r: vec3, soft: number): number => length(vec3(max(vec3(abs(p) - r), vec3(0)))) - soft
const carOf = (at: vec3): number => {
  const wide = abs(at.z)
  // The hull is a wedge, low at the nose.
  const hull = block(vec3(at.x, at.y + 0.055 * at.x, at.z), vec3(62 - 0.012 * at.z * at.z, 5.5 - 0.035 * at.x, 19), 4.5)
  const roof = block(vec3(at.x + 9 + 0.9 * max(at.y - 8, 0) * (at.x > -9 ? 1 : -0.7), at.y - 11, at.z), vec3(27, 4.5, 11), 5)
  const pod = min(
    oval(vec3(at.x - 40, at.y + 7, wide - 24), vec3(21, 7, 7.5)),
    oval(vec3(at.x + 43, at.y + 5, wide - 25), vec3(25, 9.5, 9)),
  )
  const fin = block(vec3(at.x + 58 + 0.7 * (at.y - 10), at.y - 12, wide - 20), vec3(9, 8, 0.6), 1)
  return min(joined(joined(hull, roof, 5), pod, 4), fin)
}
const CAR = vec2(92, 41)
const car: Buffer = buffer({ size: [240, 107], float: 16, filter: 'linear' }, p => {
  const q = vec2(((p.cell + 0.5) / vec2(240, 107)) * 2 * CAR - CAR)
  const c = 0.9
  const s = 0.436
  let z = 76
  let near = 0
  let here = vec3(0)
  let isHit = false
  for (let i = 0; i < 22; i++) {
    here = vec3(q.x * c + z * s, q.y + 0.12 * z, z * c - q.x * s)
    near = carOf(here)
    if (near < 0.5) {
      isHit = true
      break
    }
    z -= near * 0.9
    if (z < -76) break
  }
  if (!isHit) return vec4(0)
  const wide = abs(here.z)
  if (here.x > 55 && abs(wide - 15) < 6.5 && abs(here.y + 3) < 3) return vec4(1, 0.97, 0.86, 1)
  if (here.x < -60 && abs(here.y - 4) < 2.4) return vec4(ALERT, 1)
  const n = vec3(normalize(vec3(
    carOf(vec3(here + vec3(1, 0, 0))) - near,
    carOf(vec3(here + vec3(0, 1, 0))) - near,
    carOf(vec3(here + vec3(0, 0, 1))) - near,
  )))
  const lean = vec3(n.x * c - n.z * s, n.y, n.x * s + n.z * c)
  const key = max(dot(lean, vec3(-0.35, 0.8, 0.48)), 0)
  const edge = pow(1 - clamp(lean.z, 0, 1), 2)
  const gleam = pow(key, 16)
  // Dark glass above, paint that mirrors the neon below, and thrusters that glow underneath.
  if (here.y > 8.5 && wide < 15.5 && here.x > -46) {
    const post = abs(here.x + 10) < 1.3 ? 0.4 : 0
    const lit = clamp(0.06 + post + 0.4 * edge + 0.9 * gleam, 0.05, 1)
    return vec4(vec3(mix(CYAN, vec3(1), gleam)) * (0.1 + 0.9 * lit), lit)
  }
  if (lean.y < -0.5 && wide > 15) return vec4(CYAN, 0.9)
  if (abs(here.y + 1 + 0.05 * here.x) < 0.9 && wide > 21) return vec4(PINK, 0.95)
  const seam = min(abs(here.x + 24), abs(here.x - 16)) < 0.8 && wide > 18 ? 0.3 : 1
  const lit = clamp((0.09 + 0.42 * key + 0.35 * edge) * seam + 0.8 * gleam, 0.05, 1)
  return vec4(vec3(mix(vec3(mix(PINK, STEEL, smoothstep(-0.5, 0.35, lean.y))), vec3(0.9, 0.97, 1), gleam)) * (0.12 + 0.95 * lit), lit)
})

const ground = (): number => size.y * 0.17
// The tower a spot falls on: how far it is from the middle, half the width, the height
// there, and which tower it is: its place in the row times 8, plus the row (the near one is
// 0, and 3 is none).
const towerAt = (q: vec2, shift: number): vec4 => {
  const eye = ground() + 40
  for (let i = 0; i < 3; i++) {
    const wide = (252 - 78 * i) * big()
    const x = q.x + shift * (3.2 - i) + 70 + i * 47
    const c = floor(x / wide)
    const seed = c * 3.7 + i * 41
    const half = wide * (0.33 + 0.13 * hash(seed))
    const from = x - (c + 0.5) * wide
    // Walls run away from the corner, so the roof and floors slope toward the eye.
    const away = abs(from / half - 0.7 * (hash(seed + 2) - 0.5)) * half
    let tall = size.y * (0.33 + 0.18 * i + (0.24 - 0.04 * i) * hash(seed + 1))
    // Roofs step in, and some carry a mast.
    const out = abs(from) / half
    tall *= out > 0.8 ? 0.84 : out > 0.52 ? 0.95 : 1
    if (hash(seed + 5) > 0.45 && abs(from - half * 0.5 * (hash(seed + 6) - 0.5)) < 2.2) tall += size.y * 0.07
    if (out < 1 && q.y < eye + (tall - eye) * (1 - away * 0.0013)) return vec4(from, half, tall, i + c * 8)
  }
  return vec4(0, 0, 0, 3)
}

// A made-up letter on a five by six grid, the same on both sides.
const signAt = (at: vec2, id: number): number => {
  const c = vec2(floor(vec2(at * vec2(5, 6))))
  if (at.x < 0 || at.x > 1 || at.y < 0 || at.y > 1) return 0
  const x = min(c.x, 4 - c.x)
  return hash(x * 7.7 + c.y * 3.1 + id * 17.3) > 0.45 ? 1 : 0
}

// Where each error hangs a warning in the air: the lane, x in the lane, share of the height.
const ALERTS = table([[1, 92, 0.5], [-1, -72, 0.72], [1, -92, 0.76], [-1, 96, 0.34], [1, 24, 0.9], [-1, 20, 0.9]])

// Everything in light and shade, six samples a character: the color, and how dense a
// character it asks for.
const solid: Buffer = buffer({ size: [1464, 702], float: 16, filter: 'mipmap' }, p => {
  const spot = vec2(((p.cell + 0.5) * cellSize()) / vec2(2, 3))
  if (spot.x > size.x + 40 || spot.y > size.y + 40) return vec4(0)
  const strike = mind.at(vec2(STRIKE, 0))
  const gaze = mind.at(vec2(GAZE, 0))
  const swim = mind.at(vec2(WHALE, 0))

  // The wet street below mirrors all that stands on it.
  const isStreet = spot.y < ground()
  const down = ground() - spot.y
  const wave = isStreet ? (noise(vec2(spot.x * 0.05, spot.y * 0.24 + time * 0.25)) - 0.5) * (4 + 0.16 * down) : 0
  const q = vec2(spot.x + wave * 1.6, isStreet ? ground() + down * 2.4 : spot.y)

  const high = clamp((q.y - ground()) / (size.y - ground()), 0, 1)
  const smoke = noise(vec2(q.x * 0.0065 + time * 0.05, q.y * 0.014)) * 0.6 + noise(vec2(q.x * 0.018 - time * 0.04, q.y * 0.036 + 50)) * 0.4
  const haze = exp(-high * 2.2)
  const base = 0.02 + 0.62 * haze * (0.4 + 0.9 * smoke) + 0.3 * smoothstep(0.46, 0.74, smoke) * (0.3 + 0.7 * high)
  // The glow of the streets hangs in the smog, pink below and violet above.
  let drawn = vec4(vec3(mix(VIOLET, vec3(mix(SMOG, PINK, 0.35 * haze)), smoothstep(0.1, 0.75, haze))) * (0.04 + 0.95 * base), base)

  // The whale and the cars, which cover the light that lingers.
  let isSolid = false

  // Searchlights stand on both sides and meet at the cursor.
  let beam = 0
  for (let i = 0; i < 2; i++) {
    const from = vec2(i < 0.5 ? laneRight() + 130 : laneLeft() - 120, ground() + 30)
    const way = vec2(gaze.xy - from)
    const long = length(way)
    const on = vec2(q - from)
    const along = dot(on, way) / long
    const off = abs(on.x * way.y - on.y * way.x) / long
    const wide = 5 + 0.055 * along
    if (along > 0) beam += exp((-off * off) / (wide * wide)) * (0.4 - 0.12 * clamp(along / 900, 0, 1)) * smoothstep(long + 26, long - 10, along)
  }
  const toGaze = vec2(q - gaze.xy)
  beam += 0.42 * exp(-dot(toGaze, toGaze) / 1500) * (0.6 + 0.8 * smoke)

  const tower = towerAt(q, gaze.z)
  const row = mod(tower.w, 8)
  if (row > 0.5) drawn = vec4(drawn.rgb + COOL * 0.7 * beam, clamp(drawn.w + 0.9 * beam, 0, 1))
  if (row < 2.5) {
    const id = ((tower.w - row) / 8) * 3.7 + row * 41
    const corner = 0.7 * (hash(id + 2) - 0.5) * tower.y
    const isRight = tower.x > corner
    const away = abs(tower.x - corner)
    const eye = ground() + 40
    const y = eye + (q.y - eye) / (1 - away * 0.0013)
    const x = away * (isRight ? 1.25 : 1)
    const cw = (17 - 3.5 * row) * big()
    const ch = (22 - 4.5 * row) * big()
    const c = vec2(floor(x / cw) + (isRight ? 40 : 0), floor(y / ch))
    const f = vec2(fract(x / cw), fract(y / ch))
    const seedOf = hash(c.x * 5.31 + c.y * 9.17 + id * 3.3)
    const level = hash(c.y * 3.7 + id)
    const build = hash(id + 12)
    // Glass comes as single panes, as long bands, or as tall strips. Whole floors are dark or
    // at work. Every tool call lights some windows and puts others out, and more stay lit as
    // the context fills.
    const isPane =
      build < 0.4 ? f.x > 0.24 && f.x < 0.8 && f.y > 0.3 && f.y < 0.8
      : build < 0.7 ? f.y > 0.42 && f.y < 0.82 && (mod(c.x, 4) > 0.5 || f.x > 0.35)
      : f.x > 0.36 && f.x < 0.76 && (mod(c.y, 6) > 0.5 || f.y > 0.5)
    const isLit = fract(seedOf + gaze.w) < 0.1 + 0.3 * now.fill + (level > 0.84 ? 0.5 : level < 0.35 ? -0.08 : 0.06)

    // Dark concrete, stained by the rain, one side turned to the light. Ribs and ledges stand
    // out from it, and the street lights it from below.
    const stain = 0.45 + 0.55 * noise(vec2(x * 0.11 + id, y * 0.016)) + 0.35 * noise(vec2(x * 0.3 + id, y * 0.21))
    const rib = f.x < 0.14 ? 1.7 : f.x > 0.9 ? 0.45 : 1
    const ledge = f.y < 0.1 ? 0.35 : f.y < 0.22 ? 1.5 : 1
    const under = exp((ground() - q.y) / (size.y * 0.11))
    let color = vec3(mix(STEEL, PINK, 0.65 * under))
    let lit = (isRight ? 0.2 : 0.07) * stain * rib * ledge + 0.2 * under * stain + 0.2 * smoothstep(3.5, 0.5, away) + 0.45 * beam * (row > 0.5 ? 0.6 : 0.35)
    if (isPane) {
      const kind = hash(seedOf * 91 + id)
      color = isLit ? vec3(kind < 0.62 ? WARM : kind < 0.9 ? COOL : PINK) : vec3(mix(STEEL, COOL, 0.5))
      lit = isLit ? (0.5 + 0.5 * hash(seedOf * 57)) * (0.7 + 0.3 * f.y) : 0.025 + 0.13 * smoke * (isRight ? 1 : 0.4)
    }
    // Lines of neon mark a few corners and floors, and a lamp tops each mast.
    const trim = hash(id + 7)
    const line = vec3(trim < 0.35 ? PINK : trim < 0.7 ? CYAN : VIOLET)
    const fromTop = tower.z - y
    if ((away < 1.8 && hash(id + 8) > 0.7) || (mod(c.y, 13) < 0.5 && f.y < 0.2 && hash(id + 9) > 0.7)) {
      color = line
      lit = 0.92
    } else if (fromTop < 3) {
      color = line
      lit = 0.42
    }

    // Signs hang down the nearer towers and color the wall around them.
    const small = (1 + 0.4 * row) / (1.25 * big())
    const at = vec2(vec2(tower.x - 2, tower.z * 0.8 - q.y) * small)
    const letters = 3 + floor(3 * hash(id + 21))
    const isSigned = row < 1.5 && hash(id + 20) > 0.25
    const neon = vec3(hash(id + 22) < 0.5 ? PINK : hash(id + 22) < 0.75 ? CYAN : WARM)
    if (isSigned) {
      const beside = max(max(-at.x, at.x - 34), max(-at.y, at.y - letters * 40))
      const spill = 0.5 * exp(-max(beside, 0) / 15) * (isPane ? 0.4 : stain)
      color = vec3(mix(color, neon, clamp(spill * 2.4, 0, 0.9)))
      lit += spill
    }
    // Fog fills the streets between the rows, so each stands dark against the next.
    const mist = clamp(0.21 * row + (0.12 + 0.34 * row) * exp((ground() - q.y) / (size.y * 0.2)) * (0.45 + smoke), 0, 0.88)
    drawn = vec4(mix(color * (0.08 + 0.97 * lit), drawn.rgb, mist), mix(clamp(lit, 0, 1), drawn.w, mist))

    if (isSigned && at.x > 0 && at.x < 34 && at.y > 0 && at.y < letters * 40) {
      const n = floor(at.y / 40)
      const isFrame = min(at.x, 34 - at.x) < 2 || min(at.y, letters * 40 - at.y) < 2.4
      const ink = signAt(vec2((at.x - 6) / 22, 1 - (fract(at.y / 40) * 40 - 5) / 30), id + n * 3)
      const hum = 0.86 + 0.14 * sin(time * 1.9 + id + n)
      const on = isFrame ? 0.7 : ink * hum
      drawn = vec4(neon * (0.1 + 0.95 * on), 0.07 + 0.93 * on)
    }
  }

  // Traffic in two streams, one coming and one going, behind the near towers.
  if (row > 0.5) {
    const traffic = mind.at(vec2(WAKE, 0)).y
    for (let i = 0; i < 3; i++) {
      const way = mod(i, 2) < 0.5 ? 1 : -1
      const level = size.y * (0.42 + 0.16 * i) + 8 * sin(q.x * 0.006 + i * 2)
      const gap = 150 + 22 * i
      const run = q.x * way - traffic * (52 + 9 * i) + i * 70
      const n = floor(run / gap)
      const x = run - (n + 0.3 + 0.4 * hash(n + i * 9)) * gap
      const y = q.y - level - 5 * hash(n + 3)
      const scale1 = (1.4 - 0.2 * i) * big()
      const at = vec2(x / scale1, y / scale1)
      if (hash(n * 1.7 + i) > 0.25 && abs(y) < 14) {
        const shell = max(abs(at.x) - 13 + 0.5 * max(at.y, 0), abs(at.y) - 3.6)
        const cabin = max(abs(at.x + 1) - 7 + 0.8 * max(at.y - 3, 0), abs(at.y - 5) - 3)
        if (min(shell, cabin) < 0) drawn = cabin < 0 && shell > 0 ? inked(CYAN, 0.55) : inked(STEEL, 0.28 + 0.08 * at.y)
        if (length(vec2(at.x - 13, at.y)) < 3) drawn = vec4(1, 0.96, 0.8, 1)
        if (length(vec2(at.x + 13, at.y)) < 2.6) drawn = vec4(ALERT, 1)
        const glow = at.x > 13 ? exp(-(at.x - 13) / 15) * smoothstep(5, 0, abs(at.y)) : at.x < -13 ? 0.7 * exp((at.x + 13) / 9) * smoothstep(3, 0, abs(at.y)) : 0
        if (glow > 0.1) drawn = vec4(drawn.rgb + vec3(at.x > 0 ? WARM : ALERT) * 0.6 * glow, max(drawn.w, 0.7 * glow))
      }
    }
    // The whale swims between the rows of towers, and the city shows through it.
    const grown = 1.34 * big() * (1 + 0.0016 * swim.y)
    const on = vec2(vec2(q - vec2(swim.x, swim.w)) / (grown * 2 * vec2(LONG, TALL)) + 0.5)
    if (on.x > 0 && on.x < 1 && on.y > 0 && on.y < 1) {
      const ghost = whale.sample(on)
      if (ghost.w > 0.03) {
        drawn = vec4(drawn.rgb * 0.3 + ghost.rgb, clamp(drawn.w * 0.2 + ghost.w, 0, 1))
        isSolid = true
      }
    }
  }

  // A billboard with an eye that watches the cursor.
  const board = vec2(laneLeft() - 8, size.y * 0.44)
  const on = vec2(vec2(q.x - board.x, q.y - board.y - 0.1 * (q.x - board.x)) / big())
  if (abs(on.x) < 104 && abs(on.y) < 62) {
    const edge = min(104 - abs(on.x), 62 - abs(on.y))
    const scan = 0.86 + 0.14 * sin(on.y * 1.05 - time * 1.2)
    const look = vec2(gaze.xy - board)
    const aim = vec2((look / max(length(look), 330)) * vec2(26, 14))
    const blink = 1 - pow(max(sin(time * 0.47), 0), 110)
    const lid = 40 * sqrt(max(1 - (on.x * on.x) / 7700, 0)) * blink
    const iris = length(vec2(on - aim))
    const ray = 0.6 + 0.4 * sin(atan(on.y - aim.y, on.x - aim.x) * 15)
    let color = VIOLET
    let lit = 0.1 + 0.12 * noise(vec2(on * 0.06 + vec2(time * 0.2, 0)))
    if (abs(on.y) < lid * (1 - 0.35 * abs(on.x) / 88)) {
      color = vec3(iris < 12 ? vec3(0.02, 0.02, 0.06) : iris < 31 ? mix(CYAN, PINK, (iris - 12) / 19) : COOL)
      lit = iris < 12 ? 0.03 : iris < 31 ? 0.45 + 0.5 * ray : 0.34 - 0.0016 * iris
      if (length(vec2(on - aim - vec2(-6, 7))) < 4) lit = 1
    } else if (abs(on.y) < lid + 5 && blink > 0.3) {
      color = PINK
      lit = 0.95
    }
    if (edge < 4) {
      color = CYAN
      lit = 0.85
    }
    drawn = vec4(color * (0.08 + 0.95 * lit * scan), clamp(lit * scan, 0.03, 1))
  }

  for (let i = 0; i < 6; i++) {
    const grown = clamp(now.agents - i, 0, 1)
    if (grown > 0.02) {
      // One drone for each running subagent, with a lamp under it.
      const side = mod(i, 2) < 0.5 ? laneRight() : laneLeft()
      const at = vec2(side + 112 * sin(time * (0.24 + 0.02 * i) + i * 2.2), size.y * (0.5 + 0.052 * i) + 24 * sin(time * 0.37 + i))
      const from = vec2(vec2(q - at) / grown)
      if (abs(from.x) < 30 && abs(from.y) < 56) {
        const arm = abs(from.x)
        if (length(vec2(from.x, from.y * 1.5)) < 9.5) drawn = inked(STEEL, 0.4 + 0.045 * from.y)
        if (arm > 7 && arm < 21 && abs(from.y - 3 - 0.2 * arm) < 1.5) drawn = inked(STEEL, 0.5)
        if (arm > 10 && arm < 29 && abs(from.y - 9) < 1.4) drawn = vec4(COOL * 0.5, 0.4)
        if (length(from) < 3.6) drawn = vec4(vec3(mix(CYAN, PINK, 0.5 + 0.5 * sin(time * 1.6 + i))), 1)
        const cone = from.y < -7 ? smoothstep(0.32 * -from.y, 0, arm) * exp((from.y + 7) / 26) : 0
        if (cone > 0.03) drawn = vec4(drawn.rgb + CYAN * 0.4 * cone, clamp(drawn.w + 0.4 * cone, 0, 1))
      }
    }
    if (now.broken > i + 0.5) {
      const from = vec2(q - laneSpot(ALERTS.at(i)) - vec2(0, 5 * sin(time * 0.8 + i)))
      const side = max(abs(from.x) * 0.866 + from.y * 0.5, -from.y) - 17
      if (side < 0) {
        const isMark = abs(from.x) < 2.6 && ((from.y > -4 && from.y < 17) || (from.y > -12 && from.y < -7.5))
        const on1 = side > -4 || isMark ? 0.85 + 0.15 * sin(time * 2.2 + i) : 0.16
        drawn = vec4(ALERT * (0.1 + 0.95 * on1), on1)
      }
    }
  }

  // Now and then a car passes close by, one of them just above the street.
  for (let k = 0; k < 3; k++) {
    const i = 2 - k
    const way = i === 1 ? -1 : 1
    const long = size.x + 560
    const run = fract((mind.at(vec2(WAKE, 0)).y * (175 - 22 * i)) / long + 0.37 * i) - 0.5
    const at = vec2(size.x * 0.5 + way * run * long, i < 0.5 ? ground() + 46 * big() : size.y * (0.18 + 0.17 * i) + 9 * sin(time * 0.7 + i))
    const from = vec2(vec2(q - at) / ((1.62 - 0.3 * i) * big()))
    const ahead = from.x * way
    if (abs(ahead) < 300 && abs(from.y) < 60) {
      const cone = ahead > 62 ? exp((62 - ahead) / 75) * smoothstep(9 + 0.2 * (ahead - 62), 0, abs(from.y + 3 + 0.05 * ahead)) : 0
      drawn = vec4(drawn.rgb + WARM * 0.55 * cone, clamp(drawn.w + 0.6 * cone, 0, 1))
      if (abs(ahead) < CAR.x && abs(from.y) < CAR.y) {
        const body = car.sample(vec2(vec2(ahead, from.y) / (CAR * 2) + 0.5))
        if (body.w > 0.035) {
          drawn = body
          isSolid = true
        }
      }
    }
  }

  // People walk the length of the street under glowing umbrellas.
  if (spot.y < ground() + 62 * big()) {
    const long = size.x + 80
    for (let i = 0; i < 10; i++) {
      const way = mod(i, 2) < 0.5 ? 1 : -1
      const at = size.x * 0.5 + way * long * (fract((time * (9 + i)) / long + hash(i)) - 0.5)
      const from = vec2(vec2(q.x - at, q.y - ground() - 1.4 * abs(sin(time * 3.2 + i))) / big())
      const dome = vec2(from.x / 19, (from.y - 42) / 13)
      const stride = 3.6 * sin(time * 3.2 + i)
      if (dome.y > 0 && dot(dome, dome) < 1) drawn = inked(vec3(mod(i, 3) < 0.5 ? PINK : mod(i, 3) < 1.5 ? CYAN : WARM), 0.5 + 0.4 * abs(cos(dome.x * 5)))
      else if ((from.y > 16 && from.y < 34 && abs(from.x) < 5.5) || length(vec2(from.x, from.y - 39)) < 4) drawn = inked(STEEL, 0.2)
      else if (from.y > 0 && from.y <= 16 && abs(abs(from.x) - abs(stride) * (1 - from.y / 16)) < 1.8) drawn = inked(STEEL, 0.2)
    }
  }
  if (isStreet) {
    // Puddles mirror it all, and rough asphalt between them only smears the light.
    const near = down / ground()
    const wet = smoothstep(0.42, 0.56, noise(vec2(spot.x * 0.011 + 7, (spot.y * 0.03) / (0.35 + near))))
    const rough = noise(vec2(spot.x * 0.35, spot.y * 0.5)) * 0.6 + noise(vec2(spot.x * 0.1, spot.y * 0.02 + 20)) * 0.6
    const shine = (0.4 + 0.75 * wet) * (1 - 0.45 * near) * mix(rough * 1.3, 1, wet)
    const grit1 = (0.07 + 0.1 * rough) * (1 - 0.6 * wet)
    drawn = vec4(drawn.rgb * shine + STEEL * grit1, clamp(drawn.w * shine + grit1, 0.02, 1))
    // The curb, and the worn line down the middle of the road.
    if (down < 3) drawn = inked(STEEL, 0.5)
    if (abs(near - 0.55) < 0.02 && fract(spot.x / 150) < 0.5) drawn = inked(WARM, 0.25 + 0.35 * rough)
  }

  // Slanting rain, and one ring of light from a press.
  const slant = spot.x + spot.y * 0.14
  const drop = speckle(vec2(slant / 5, (spot.y + time * 210) / 56 + 9 * hash(floor(slant / 5))))
  if (drop > 0.92 && drawn.w < 0.3) drawn = vec4(drawn.rgb + vec3(0.05, 0.055, 0.075), drawn.w + 0.08)
  const crest = (length(vec2(spot - strike.xy)) - 12 - 270 * strike.z) / 13
  const ring = exp(-crest * crest) * exp(-strike.z * 2.2)
  drawn = vec4(drawn.rgb + CYAN * 0.7 * ring, clamp(drawn.w + 0.8 * ring, 0, 1))

  // Light lingers a moment, or things crossing a spot flicker enough for the app to
  // freeze the scene.
  const kept = vec4(solid.at(p.cell) * exp(-dt * 11))
  return kept.w > drawn.w && !isSolid ? kept : drawn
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
  return vec4(vec3(0.068, 0.055, 0.1) + shade + glow + drawn.rgb * ink, 1)
})

export default shader({ fps: 60, passes: [font, inks, room, grit, mind, whale, car, solid, cells, show] })
