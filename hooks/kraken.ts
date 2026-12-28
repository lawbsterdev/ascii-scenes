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

const SKIN = vec3(1, 0.2, 0.27)
const SHADOW = vec3(0.5, 0.04, 0.42)
// The same skin where the sun never reached it.
const PALE = vec3(1, 0.56, 0.5)
const SUCKER = vec3(0.3, 1, 0.88)
const WATER = vec3(0.12, 0.42, 0.66)
const FOAM = vec3(0.62, 0.95, 1)
const CLOUD = vec3(0.42, 0.46, 0.72)
const LAMP = vec3(1, 0.7, 0.24)

const hash = (n: number): number => fract(sin(n * 12.9898 + 4.1) * 43758.5453)
// Random grains, worked out once. Read between its texels it is smooth noise.
const grit: Buffer = buffer({ size: [128, 128], float: 16, filter: 'linear', once: true }, p =>
  vec4(hash(p.cell.x * 3.17 + p.cell.y * 57.31), 0, 0, 1))
const speckle = (p: vec2): number => grit.at(vec2(mod(floor(p.x), 128), mod(floor(p.y), 128))).x
// Mirrored past its edges, so no seam shows.
const noise = (p: vec2): number => grit.sample(vec2((0.5 + 127 * abs(fract(vec2(p / 254)) * 2 - 1)) / 128)).x

// A lit surface as a sample: how light it is sets both its color and its character.
const inked = (color: vec3, lit: number): vec4 => vec4(color * (0.3 + 0.8 * lit), clamp(lit, 0.04, 1))
const over = (behind: vec4, top: vec4): vec4 => (top.w > 0.035 ? top : behind)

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

// Everything alive grows with the window.
const big = (): number => clamp(size.y / 880, 0.75, 1.6)

const SENSE = 0
const STRIKE = 1
const STORM = 2
const GAZE = 3

// The monster's mind, one texel a thought:
//   SENSE   where the cursor is, seconds until it loses interest, seconds left at the box
//   STRIKE  where the last press landed, seconds since, the last beat
//   STORM   whether Claude was busy, seconds since lightning, its x, 1 once it all exists
//   GAZE    the spot it is looking at, how far it has risen, how far the light has run
//           along its suckers
// The app empties buffers now and then, so STORM.w 0 starts it over.
const mind: Buffer = buffer({ size: [4, 1], float: 32, filter: 'nearest' }, p => {
  const slot = p.cell.x
  const step = min(dt, 0.05)
  const sense = mind.at(vec2(SENSE, 0))
  const strike = mind.at(vec2(STRIKE, 0))
  const storm = mind.at(vec2(STORM, 0))
  const gaze = mind.at(vec2(GAZE, 0))
  const isNew = storm.w < 0.5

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
  const care = isHere && (isStirred || isPress) ? 7 : isNew ? 0 : max(sense.z - step, 0)
  const hasStopped = storm.x > 0.5 && now.busy <= 0.5
  const rest = isNew || now.busy > 0.5 ? 0 : hasStopped ? 8 : max(sense.w - step, 0)
  if (slot === SENSE) return vec4(cursor, isHere ? care : 0, rest)

  if (slot === STRIKE) {
    if (isNew) return vec4(0, 0, 9, now.beat)
    // Quick presses share one splash, or their rings would flicker over each other.
    return isPress && strike.z > 0.9 ? vec4(cursor, 0, now.beat) : vec4(strike.xy, min(strike.z + step, 9), now.beat)
  }
  if (slot === STORM) {
    // A tool call brings lightning, though never two flashes in one second.
    if (!isNew && now.beat !== strike.w && storm.y > 1.4) {
      const side = hash(now.beat + 3) > 0.5 ? laneRight() : laneLeft()
      return vec4(now.busy, 0, side + 220 * (hash(now.beat) - 0.5), 1)
    }
    return vec4(now.busy, isNew ? 9 : min(storm.y + step, 9), storm.z, 1)
  }
  const idle = vec2(laneRight() - 260 + 240 * sin(time * 0.31), size.y * (0.42 + 0.18 * sin(time * 0.23)))
  const box = vec2(chatRight(), 60)
  const goal = vec2(isHere && care > 0 ? cursor : rest > 0 || now.waiting > 0.5 ? box : idle)
  return isNew ? vec4(idle, 0, 0) : vec4(mix(gaze.xy, goal, 1 - exp(-step * 5)), mix(gaze.z, 0.35 + 0.65 * now.fill, 1 - exp(-step * 0.8)), mod(gaze.w + step * (1.6 + 1.2 * now.busy), 2 * PI))
})

const ROLLS = 10
// Rows of swell, the far ones first. The ship rides one, and what rises from the sea does so
// between two of them.
const SHIP_ROLL = 3
const HEAD_ROLL = 6
const ARM_ROLL = 7
const rollBase = (i: number): number => size.y * 0.47 * (1 - pow((i + 0.6) / ROLLS, 1.5))
const crestAt = (i: number, x: number): number => {
  const a = 3.5 + 2.3 * i
  const long = 34 + 15 * i
  const one = sin(x / long + time * (0.62 - i * 0.02) + i * 1.9)
  const two = sin(x / (long * 0.43) - time * 0.75 + i * 4.1)
  // Peaked on top and round below, as water is.
  return rollBase(i) + a * (1.5 - 2.1 * sqrt(one * one + 0.03)) + a * 0.32 * two
}

// The swell, one row a roll, worked out once for each column of characters: height, slope,
// and how much it foams.
const swell: Buffer = buffer({ size: [COLS, ROLLS], float: 32, filter: 'nearest' }, p => {
  const i = p.cell.y
  const x = (p.cell.x + 0.5) * cellSize().x
  const strike = mind.at(vec2(STRIKE, 0))
  // A press throws up a ring that runs out along the water, tallest in the near rolls.
  const run = abs(x - strike.x) - 40 - strike.z * 330
  const ring = exp((-run * run) / 1800) * exp(-strike.z * 1.9) * (strike.z < 5 ? 1 : 0)
  const h = crestAt(i, x)
  const slope = (crestAt(i, x + 3) - h) / 3
  let foam = 0.35 + 0.5 * noise(vec2(x * 0.045 + i * 31 - time * 1.2, i * 7))
  if (i === HEAD_ROLL) {
    const off = (x - laneRight()) / 150
    foam += 0.9 * exp(-off * off * off * off) * (0.7 + 0.3 * sin(time * 1.3 + x * 0.05))
  }
  return vec4(h + ring * (8 + 5 * i), slope, foam + ring * 1.1, 1)
})

const NODES = 24
// Its arms, the front ones first: the lane, x in the lane, length, and the way each curls.
// The last six belong to running subagents.
const ARMS = table([
  [1, 166, 480, -1], [-1, -118, 500, -1], [1, -176, 450, 1], [-1, 112, 400, 1], [1, 92, 600, -1],
  [-1, -30, 540, 1], [1, -96, 600, 1], [-1, 60, 480, -1], [1, 40, 640, -1], [-1, -80, 420, 1],
])
const rootOf = (i: number): vec2 => {
  const arm = ARMS.at(i)
  return vec2((arm.x > 0 ? laneRight() : laneLeft()) + arm.y, rollBase(ARM_ROLL) - 34)
}

// Where each arm is reaching, how far it is out of the water, 1 once it exists.
const arms: Buffer = buffer({ size: [10, 1], float: 32, filter: 'nearest' }, p => {
  const i = p.cell.x
  const step = min(dt, 0.05)
  const arm = ARMS.at(i)
  const was = arms.at(p.cell)
  const sense = mind.at(vec2(SENSE, 0))
  const strike = mind.at(vec2(STRIKE, 0))
  const root = rootOf(i)
  const isNew = was.w < 0.5
  const roam = vec2(74 * sin(time * 0.5 + i * 2.1), arm.z * (0.62 + 0.16 * sin(time * 0.37 + i * 1.3)))
  // The front pair on its own side opens away from its face.
  let goal = vec2(root + roam + vec2(i < 2.5 && arm.x > 0 ? arm.y * 0.3 : 0, 0))
  let pace = 1.1
  if (sense.w > 0 || now.waiting > 0.5) goal = vec2(arm.x > 0 ? chatRight() + 40 : chatLeft() - 40, 90 + 34 * i)
  // One arm keeps feeling for the ship.
  else if (i === 1) goal = vec2(laneLeft() - 20 + 46 * sin(time * 0.4), size.y * 0.5 + 40 * sin(time * 0.55))
  if (sense.z > 0) {
    goal = vec2(sense.xy + 26 * vec2(sin(time * 0.9 + i * 2.4), cos(time * 0.8 + i * 2.4)))
    pace = 1.8 + 1.6 * hash(i)
  }
  if (strike.z < 0.5) {
    goal = strike.xy
    pace = 7
  }
  const out = i < 3.5 ? 1 : clamp(now.agents - (i - 4), 0, 1)
  if (isNew) return vec4(root + roam, i < 3.5 ? 0.6 : 0, 1)
  return vec4(mix(was.xy, goal, 1 - exp(-step * pace)), mix(was.z, out, 1 - exp(-step * 1.5)), 1)
})

// Every arm's joints, one arm after another: x, y, unused, radius.
const spine: Buffer = buffer({ size: [241, 1], float: 32, filter: 'nearest' }, p => {
  const i = floor(p.cell.x / NODES)
  const k = p.cell.x - i * NODES
  if (i > 9.5) return vec4(0)
  const arm = ARMS.at(i)
  const state = arms.at(vec2(i, 0))
  const root = rootOf(i)
  const long = arm.z * big() * (0.2 + 0.8 * state.z)
  const to = vec2(state.xy - root)
  // An arc whose ends are as far apart as the reach asks for, and a tip that curls on.
  const far = clamp(length(to) / (long * 0.84), 0.2, 0.98)
  const bend = sqrt(6 * (1 - far)) * 1.08
  const aim = atan(to.y, to.x)
  const curl = 3.1 + 0.8 * sin(time * 0.62 + i * 1.7)
  let at = root
  for (let j = 0; j < 24; j++) {
    if (j >= k) break
    const t = (j + 0.5) / 23
    const late = smoothstep(0.55, 1, t)
    const turn = aim + arm.w * (bend * (1 - 2 * t) - curl * late * late) + 0.2 * sin(time * 1.25 - t * 5.5 + i * 1.7) * (0.4 + t)
    at = vec2(at + (long / 23) * vec2(cos(turn), sin(turn)))
  }
  const t = k / 23
  const r = k > 22.5 ? 0 : (arm.z * 0.08 * big() * pow(1 - t, 0.85) + 1.8) * smoothstep(0, 0.12, state.z)
  return vec4(at, 0, r)
})
const alongAt = (i: number): number => i

// How many times 60 pieces the arms have.
const SPANS = 4
// For each patch of the picture, the nearest piece of the topmost two turns of a body
// that reach it, so the pictures below look at those alone. -1 is none.
const reach: Buffer = buffer({ size: [183, 88], float: 16, filter: 'nearest' }, p => {
  const patch = vec2(cellSize() * vec2(4, 2.6667))
  const q = vec2((p.cell + 0.5) * patch)
  const wide = length(patch) * 0.5 + 22
  let first = -1
  let second = -1
  let nearFirst = 999
  let nearSecond = 999
  let lastFirst = -9
  let lastSecond = -9
  for (let g = 0; g < SPANS; g++) {
    for (let k = 0; k < 60; k++) {
      const i = g * 60 + k
      const a = spine.at(vec2(i, 0))
      const b = spine.at(vec2(i + 1, 0))
      const span = vec2(b.xy - a.xy)
      const from = vec2(q - a.xy)
      const t = clamp(dot(from, span) / max(dot(span, span), 0.01), 0, 1)
      const off = length(vec2(from - span * t)) - mix(a.w, b.w, t)
      // The widest parts, such as an open hood, throw their shadow further.
      if (a.w > 0.5 && off < wide + max(a.w - 36, 0)) {
        if (second < 0 && (first < 0 || i - lastFirst < 1.5)) {
          lastFirst = i
          if (off < nearFirst) {
            nearFirst = off
            first = i
          }
        } else if (second < 0 || i - lastSecond < 1.5) {
          lastSecond = i
          if (off < nearSecond) {
            nearSecond = off
            second = i
          }
        }
      }
    }
  }
  return vec4(first, second, 0, 1)
})

// The body at a spot: how far across it is, sideways and up, then how far along, and its
// radius. More than 1 across is past its side.
const bodyAt = (q: vec2, i: number): vec4 => {
  let best = vec4(9, 0, 0, 1)
  for (let k = -1; k < 2; k++) {
    const n = clamp(i + k, 0, SPANS * 60 - 1)
    const a = spine.at(vec2(n, 0))
    const b = spine.at(vec2(n + 1, 0))
    const span = vec2(b.xy - a.xy)
    const from = vec2(q - a.xy)
    const t = clamp(dot(from, span) / max(dot(span, span), 0.01), 0, 1)
    const r = mix(a.w, b.w, t)
    const off = vec2(vec2(from - span * t) / max(r, 0.01))
    if (a.w > 0.5 && r > 0.6 && dot(off, off) < dot(best.xy, best.xy)) best = vec4(off, mix(alongAt(n), alongAt(n + 1), t), r)
  }
  return best
}

const KEY = vec3(-0.5, 0.62, 0.6)
// Violet in the dark, the skin's own color in the light, and nearly white where it is wet.
const wet = (color: vec3, lit: number): vec4 => {
  const tint = lit < 0.5 ? vec3(mix(SHADOW, color, lit * 2)) : vec3(mix(color, vec3(1, 0.9, 0.86), (lit - 0.5) * 1.1))
  return vec4(tint * (0.2 + 0.85 * lit), clamp(lit, 0.04, 1))
}

const limbed = (part: vec4): vec4 => {
  const n = floor(part.z)
  const i = floor(n / NODES)
  const k = part.z - i * NODES
  const a = spine.at(vec2(n, 0))
  const b = spine.at(vec2(n + 1, 0))
  const way = vec2(normalize(vec2(b.xy - a.xy + vec2(0.001, 0))))
  const across = length(part.xy)
  const up = sqrt(max(1 - across * across, 0))
  const lean = vec3(part.xy, up)
  const key = max(dot(lean, KEY), 0)
  const shine = pow(max(dot(lean, vec3(-0.25, 0.42, 0.87)), 0), 24)
  const edge = pow(1 - up, 2.4)
  // The inner side of the curl, where the suckers are, is 1, and the back is -1.
  const inner = -ARMS.at(i).w * (part.y * way.x - part.x * way.y)
  const strike = mind.at(vec2(STRIKE, 0))

  const mottle = noise(vec2(k * 5.2 + i * 40, inner * 9 + 20)) * 0.6 + noise(vec2(k * 13, inner * 21 + i * 9)) * 0.4
  const wart = smoothstep(0.52, 0.7, mottle) * smoothstep(0.1, -0.3, inner)
  const fold = 0.8 + 0.2 * sin(k * 7 + mottle * 9)
  const color = vec3(mix(SKIN, PALE, smoothstep(-0.25, 0.3, inner)))
  let lit = (0.1 + 1.05 * key * sqrt(key)) * (0.55 + 0.6 * mottle + 0.35 * wart) * fold + 0.5 * shine * (0.6 + wart) + 0.32 * edge

  if (inner > 0.02) {
    // Two rows of suckers, closer together toward the tip.
    const dense = 1 + 0.07 * k
    const hold = mind.at(vec2(SENSE, 0))
    const piece = length(vec2(b.xy - a.xy)) / dense
    const phase = k + 0.035 * k * k
    const row = inner > 0.62 ? 1 : 0
    const du = (fract(phase + row * 0.5) - 0.5) * piece
    const dv = (inner - (row > 0.5 ? 0.82 : 0.36)) * part.w * (row > 0.5 ? 1.7 : 1)
    const cup = length(vec2(du, dv)) / min(0.47 * piece, 0.3 * part.w + 0.6)
    lit = lit * 0.8 + 0.06
    if (cup < 1) {
      // They light up from the root to the tip in turn, faster while Claude works.
      const wave = 0.5 + 0.5 * sin(phase * 0.55 - mind.at(vec2(GAZE, 0)).w + i)
      const glow = (0.35 + 0.65 * wave) * (0.8 + 0.2 * clamp(hold.z, 0, 1)) + 0.3 * exp(-strike.z * 3)
      // A fleshy rim, lit on the side that faces the light, around a hollow that glows inside.
      const rim = smoothstep(0.42, 0.7, cup)
      const round = 0.35 + 0.65 * key + 0.4 * (du * way.x - dv * way.y) / max(length(vec2(du, dv)), 0.1)
      const flesh = wet(PALE, clamp(0.2 + 0.75 * round, 0.05, 1))
      const pit = 0.1 + 0.85 * glow * smoothstep(0.05, 0.4, cup)
      return vec4(mix(SUCKER * pit, flesh.rgb, rim), mix(pit, flesh.w, rim))
    }
  }
  return wet(color, clamp(lit, 0.03, 1))
}

// Its head, x to its left, y up, z toward the window.
const EYE = vec3(37, -14, 33)
const bulk = (at: vec3): number => {
  const wide = abs(at.x)
  const breath = 1 + 0.025 * sin(time * 1.1)
  // A long sack of a body that sags back over one side.
  const low = oval(vec3(at - vec3(6, 42, -14)), vec3(vec3(58, 58, 52) * breath))
  const high = oval(vec3(at - vec3(26, 108, -36)), vec3(vec3(43, 62, 42) * breath))
  const tip = oval(vec3(at - vec3(54, 160, -56)), vec3(20, 30, 20))
  const mantle = joined(joined(low, high, 30), tip, 26)
  const face = oval(vec3(at - vec3(0, -20, 4)), vec3(62, 40, 43))
  // Heavy brows, each drawn up into a horn of skin.
  const brow = oval(vec3(wide - 36, at.y - 8 - 0.3 * (wide - 36), at.z - 34), vec3(29, 10, 19))
  const horn = vec3(vec3(wide, at.yz) - vec3(44, 16, 24))
  const along = clamp((0.42 * horn.x + 0.8 * horn.y - 0.42 * horn.z) / 52, 0, 1)
  const spike = length(vec3(horn - vec3(22, 42, -22) * along)) - 10 * (1 - along) - 1
  const cheek = oval(vec3(wide - 46, at.y + 58, at.z - 16), vec3(25, 36, 27))
  const middle = oval(vec3(at.x, at.y + 62, at.z - 26), vec3(20, 34, 26))
  return joined(joined(joined(joined(joined(mantle, face, 30), brow, 11), spike, 9), cheek, 20), middle, 14)
}

const WIDE = 165
const head: Buffer = buffer({ size: [232, 232], float: 16, filter: 'linear' }, p => {
  const q = vec2(((p.cell + 0.5) / 232) * 2 * WIDE - WIDE + vec2(8, 28))
  const gaze = mind.at(vec2(GAZE, 0))
  const sense = mind.at(vec2(SENSE, 0))
  const look = vec2(gaze.xy - vec2(laneRight(), size.y * 0.33))
  const aim = vec2(look / max(length(look), 170))
  // The whole head turns a little after the eyes.
  const yaw = 0.42 * aim.x
  const nod = 0.2 * aim.y
  const cy = cos(yaw)
  const sy = sin(yaw)
  const cn = cos(nod)
  const sn = sin(nod)

  let z = 84
  let near = 0
  let here = vec3(0)
  let isEye = false
  let isHit = false
  for (let i = 0; i < 20; i++) {
    const tall = q.y * cn - z * sn
    const deep = q.y * sn + z * cn
    here = vec3(q.x * cy - deep * sy, tall, q.x * sy + deep * cy)
    near = bulk(here)
    const ball = length(vec3(abs(here.x) - EYE.x, here.y - EYE.y, here.z - EYE.z)) - 23
    isEye = ball < near
    near = min(near, ball)
    if (near < 0.9) {
      isHit = true
      break
    }
    z -= near * 0.94
    if (z < -92) break
  }
  if (!isHit) return vec4(0)

  if (isEye) {
    const side = here.x > 0 ? 1 : -1
    const n = vec3(vec3(here.x - side * EYE.x, here.y - EYE.y, here.z - EYE.z) / 23)
    const off = vec2(n.xy - vec2(aim.x * 0.6 - yaw * 0.6, aim.y * 0.22))
    const out = length(off)
    const blink = pow(max(sin(time * 0.43), 0), 90)
    const lid = 0.46 + 0.42 * n.x * side - 1.7 * blink
    const wetness = pow(max(dot(n, vec3(-0.35, 0.5, 0.79)), 0), 60)
    if (n.y > lid || n.y < -0.46 - 0.2 * n.x * side) return wet(SKIN, 0.06 + 0.6 * max(dot(n, KEY), 0))
    // A level bar, as an octopus has, that narrows on what it watches.
    const slit = sense.z > 0 ? 0.1 : 0.19
    if (abs(off.y + 0.12 * off.x * off.x) < slit * sqrt(max(1 - (off.x * off.x) / 0.36, 0))) return vec4(vec3(0.02, 0, 0.02) + wetness, 0.03 + wetness)
    const ray = 0.6 + 0.4 * sin(atan(off.y, off.x) * 17 + 3 * noise(vec2(out * 40, side * 9)))
    const iris = smoothstep(0.92, 0.82, out)
    const burn = (0.95 + (0.07 + 0.11 * now.waiting) * sin(time * 2)) * (0.62 + 0.5 * ray * iris) * (0.55 + 0.45 * iris)
    return vec4(mix(vec3(1, 0.3, 0.08), vec3(1, 0.86, 0.22), iris * smoothstep(0.75, 0.2, out)) * burn + wetness, clamp(burn, 0.1, 1))
  }

  const n = vec3(normalize(vec3(
    bulk(vec3(here + vec3(1.2, 0, 0))) - near,
    bulk(vec3(here + vec3(0, 1.2, 0))) - near,
    bulk(vec3(here + vec3(0, 0, 1.2))) - near,
  )))
  const tilt = vec3(n.x, n.y * cn + n.z * sn, n.z * cn - n.y * sn)
  const lean = vec3(tilt.x * cy + tilt.z * sy, tilt.y, tilt.z * cy - tilt.x * sy)
  const patch = noise(vec2(here.x * 0.09 + 60, here.y * 0.075 + here.z * 0.04 + 30))
  const fine = noise(vec2(here.x * 0.3 + here.z * 0.1, here.y * 0.27 + 9))
  const wart = smoothstep(0.62, 0.8, fine)
  const key = max(dot(lean, KEY), 0)
  const shine = pow(max(dot(lean, vec3(-0.25, 0.42, 0.87)), 0), 20)
  const edge = pow(1 - max(lean.z, 0), 2.4)
  // The skin wrinkles over the brow, runs in long folds up the body, and darkens in the
  // sockets.
  const around = atan(here.x - 0.3 * max(here.y, 0), here.z + 62)
  const long = smoothstep(26, 64, here.y)
  const fold = (1 - 0.4 * smoothstep(0.4, 0.9, sin(here.y * 0.5 + 0.02 * here.x * here.x + 4 * patch)) * smoothstep(34, 14, abs(here.y - 16))) * (1 - 0.5 * long * smoothstep(0.3, 1, sin(around * 17 + 5 * patch)))
  const socket = smoothstep(20, 34, length(vec2(abs(here.x) - EYE.x, here.y - EYE.y)))
  const lit = clamp((0.07 + 0.82 * key * key) * (0.4 + 0.6 * fine + 0.45 * patch) * fold * (0.3 + 0.7 * socket) + 0.4 * shine * (0.4 + wart) + 0.42 * edge, 0.03, 1)
  const skin = wet(vec3(mix(PALE, SKIN, smoothstep(-80, -10, here.y))), lit * (1 - 0.3 * smoothstep(40, 170, here.y)))
  // Points of light sit in rows along the folds and flicker upward, as in the deep.
  const dot1 = vec2(fract(around * 2.7) - 0.5, fract(here.y / 17 + 0.5 * floor(around * 2.7)) - 0.5)
  const pulse = long * smoothstep(0.2, 0.1, length(vec2(dot1.x * 1.5, dot1.y))) * (0.45 + 0.5 * sin(time * 1.4 - here.y * 0.05))
  return vec4(mix(skin.rgb, SUCKER, max(pulse, 0)), max(skin.w, pulse))
})

// A galleon, its keel at 0: masts, sails, rigging, hull and lamps.
const MASTS = table([[-42, 76, 17], [0, 98, 21], [40, 70, 16]])
const shipAt = (at: vec2): vec4 => {
  let drawn = vec4(0)
  for (let i = 0; i < 3; i++) {
    const mast = MASTS.at(i)
    const from = at.x - mast.x
    // Rigging runs from each masthead to the rail.
    const down = mast.y - at.y
    if (down > 0 && at.y > 12) {
      const line = min(abs(abs(from) - down * 0.42), abs(from - down * 0.16))
      if (line < 0.8 && abs(from) < 34) drawn = vec4(vec3(0.2, 0.23, 0.32), 0.2)
      if (abs(from) < 1.5) drawn = vec4(vec3(0.42, 0.3, 0.24), 0.5)
    }
    for (let j = 0; j < 2; j++) {
      const wide = mast.z * (1 - 0.28 * j)
      const mid = mast.y * (0.5 + 0.32 * j)
      const x = from / wide
      const y = (at.y - mid) / (mast.y * 0.145)
      if (abs(x) < 1 - 0.09 * y && y < 1 && y > -1 + 0.35 * (1 - x * x)) {
        const belly = 0.35 + 0.65 * sqrt(max(1 - (x + 0.35) * (x + 0.35) * 0.5, 0)) * (0.72 + 0.28 * y)
        const seam = abs(fract(x * 2.5) - 0.5) < 0.08 ? 0.6 : 1
        const lit = 0.62 * belly * seam
        drawn = vec4(vec3(0.74, 0.84, 1) * (0.15 + 0.9 * lit), lit)
      }
    }
  }
  const pennant = vec2(at.x, at.y - 101 - 2 * sin(at.x * 0.3 + time * 3))
  if (pennant.x > 0 && pennant.x < 20 && abs(pennant.y) < 3.6 * (1 - pennant.x / 20)) drawn = vec4(SKIN * 0.9, 0.8)
  const bow = abs(at.x / 72)
  const rail = 9 + 15 * pow(bow, 2.6) * (at.x < 0 ? 1.35 : 1)
  if (bow < 1 && at.y < rail && at.y > -26 + 30 * pow(bow, 5) && bow < 1 - 0.0045 * (rail - at.y)) {
    const plank = abs(fract((at.y - rail) / 6.5) - 0.5) < 0.12 ? 0.35 : 1
    const lit = (at.y > rail - 2.5 ? 0.75 : 0.36 * plank) * (0.7 + 0.3 * speckle(vec2(at / vec2(9, 6.5))))
    drawn = vec4(vec3(0.72, 0.44, 0.3) * (0.15 + lit), lit)
    const port = vec2(abs(fract(at.x / 15) - 0.5) * 15, at.y + 1)
    if (bow < 0.82 && max(port.x, abs(port.y)) < 2.8) drawn = vec4(LAMP * 0.95, 0.9)
  }
  if (length(vec2(at.x + 66, at.y - 36)) < 4) drawn = vec4(LAMP, 1)
  return drawn
}

// Where each error leaves a burning wreck: the lane, x in the lane, the roll it drifts on.
const WRECKS = table([[1, -120, 4], [-1, 96, 5], [-1, -120, 8], [1, 118, 8], [-1, 20, 9], [1, 0, 9]])

// The spray a press throws up: where each drop is, how big it is, and its tint.
const drops: Buffer = buffer({ size: [12, 1], float: 32, filter: 'nearest' }, p => {
  const i = p.cell.x
  const strike = mind.at(vec2(STRIKE, 0))
  const fling = vec2(260 * (hash(i + 1) - 0.5), 190 + 190 * hash(i + 21))
  const at = vec2(strike.xy + fling * strike.z - vec2(0, 330 * strike.z * strike.z))
  return vec4(at, 9 * (1 - strike.z / 1.3) * (0.5 + hash(i + 40)), hash(i))
})

// Everything in light and shade, six samples a character: the color, and how dense a
// character it asks for.
const solid: Buffer = buffer({ size: [1464, 702], float: 16, filter: 'mipmap' }, p => {
  const q = vec2(((p.cell + 0.5) * cellSize()) / vec2(2, 3))
  if (q.x > size.x + 40 || q.y > size.y + 40) return vec4(0)
  const col = floor(p.cell.x / 2)
  const storm = mind.at(vec2(STORM, 0))
  const gaze = mind.at(vec2(GAZE, 0))
  const strike = mind.at(vec2(STRIKE, 0))
  const flash = exp(-storm.y * 3.2)
  const toFlash = (q.x - storm.z) / 420
  const sky = flash * exp(-toFlash * toFlash)

  let row = -1
  for (let i = 0; i < 10; i++) if (q.y < swell.at(vec2(col, i)).x) row = i
  let drawn = vec4(0)
  const moon = vec2(laneLeft() - 40, size.y * 0.86)
  const toMoon = vec2(q - moon)
  const moonOut = length(toMoon)
  if (row < 0) {
    // Storm clouds, lit from behind by the moon and from inside by lightning.
    const drift = vec2(q.x * 0.011 + time * 0.09, q.y * 0.02)
    const cloud = noise(vec2(drift + 9)) * 0.5 + noise(vec2(drift * 2.3 + vec2(time * 0.05, 40))) * 0.3 + noise(vec2(drift * 5.7 + 70)) * 0.2
    const thick = smoothstep(0.36, 0.7, cloud + 0.12 * smoothstep(size.y * 0.5, size.y, q.y))
    const rim = smoothstep(0.22, 0.02, abs(cloud - 0.5))
    const halo = exp(-moonOut / 130)
    const lit = 0.03 + thick * (0.02 + 0.2 * cloud) + rim * (0.13 + 0.55 * halo) + 0.2 * halo + sky * (0.05 + 0.5 * thick * cloud)
    drawn = vec4(mix(CLOUD, vec3(0.8, 0.86, 1), clamp(halo + sky, 0, 1)) * (0.06 + 0.9 * lit), lit)
    if (moonOut < 48 * big()) {
      const crater = noise(vec2(toMoon * 0.12 + 50)) * 0.6 + noise(vec2(toMoon * 0.32)) * 0.4
      const face = (0.5 + 0.6 * crater) * (1 - 0.25 * smoothstep(30, 48, moonOut / big())) * (1 - 0.72 * thick * rim)
      drawn = vec4(vec3(0.95, 0.95, 0.86) * face, clamp(face, 0.1, 1))
    }
    // The bolt itself, with a jagged path from cloud to sea.
    if (storm.y < 0.8) {
      const jag = 90 * (noise(vec2(q.y * 0.03, storm.z)) - 0.5) + 26 * (noise(vec2(q.y * 0.13, storm.z + 40)) - 0.5)
      const bolt = smoothstep(5.5, 0.5, abs(q.x - storm.z - jag)) * exp(-storm.y * 4.5)
      drawn = vec4(drawn.rgb + vec3(0.82, 0.9, 1) * bolt, clamp(drawn.w + bolt, 0, 1))
    }
  } else {
    const roll = swell.at(vec2(col, row))
    const down = roll.x - q.y
    const tall = 10 + row * 5
    const foam = smoothstep(2.5 + row * 0.7, 0, down) * clamp(roll.z, 0, 1.3)
    // Lace trails down the face from the foam.
    const lace = smoothstep(0.5, 0.72, noise(vec2(q.x * (0.16 - row * 0.008) + row * 17, down * 0.2 - time * 0.7))) * exp(-down / tall) * clamp(roll.z, 0, 1.4)
    const slope = clamp(0.5 - roll.y * 1.3, 0, 1)
    const band = 0.5 + 0.5 * sin(down * (0.75 - row * 0.05) + 6 * noise(vec2(q.x * 0.03, row * 5 + time * 0.2)))
    const face = (0.1 + 0.34 * slope) * exp(-down / (tall * 1.6)) + 0.05 + 0.09 * band
    // The moon's path, and the red of the beast under it.
    const path = exp(-pow((q.x - moon.x) / (26 + row * 9), 2)) * band * (0.55 - row * 0.03)
    const under = exp(-pow((q.x - laneRight()) / 130, 2)) * band * (row >= HEAD_ROLL ? 0.4 : 0.06)
    const lit = clamp(face + 0.85 * foam + 0.42 * lace + path + under + 0.25 * sky, 0.03, 1)
    drawn = vec4(vec3(mix(vec3(mix(WATER, FOAM, clamp(foam + lace * 0.6 + path, 0, 1))), SKIN, clamp(under * 0.7 - foam, 0, 0.5))) * (0.14 + 0.95 * lit), lit)
  }

  // The ship pitches on her roll.
  const helm = vec2(laneLeft() + 34, rollBase(SHIP_ROLL) + 18)
  const toShip = vec2((q - helm) / big())
  if (row < SHIP_ROLL && abs(toShip.x) < 100 && abs(toShip.y - 34) < 110) {
    const rock = 0.13 * sin(time * 0.62)
    const spot = vec2(toShip.x * cos(rock) + toShip.y * sin(rock), toShip.y * cos(rock) - toShip.x * sin(rock) - 6 * sin(time * 0.8))
    drawn = over(drawn, shipAt(spot))
  }

  for (let i = 0; i < 6; i++) {
    if (now.broken > i + 0.5) {
      const wreck = WRECKS.at(i)
      const x = (wreck.x > 0 ? laneRight() : laneLeft()) + wreck.y
      const from = vec2(q.x - x, q.y - rollBase(wreck.z) - 6 * sin(time * 0.7 + i))
      if (row < wreck.z && abs(from.x) < 60 && from.y < 90) {
        // A snapped mast, leaning, with fire at its foot.
        const tilt = from.x - from.y * (mod(i, 2) < 0.5 ? 0.5 : -0.45)
        if (abs(tilt) < 3 && from.y < 62) drawn = inked(vec3(0.8, 0.5, 0.36), 0.42)
        if (abs(from.y - 40 + 0.5 * tilt) < 1.8 && abs(tilt) < 22) drawn = inked(vec3(0.8, 0.5, 0.36), 0.36)
        const lick = noise(vec2(from.x * 0.16 + i * 20, from.y * 0.075 - time * 1.5))
        const fire = smoothstep(0, 0.4, lick * 1.5 - abs(from.x) / 26 - from.y / 62)
        if (fire > 0.08) drawn = vec4(mix(vec3(1, 0.2, 0.08), LAMP, fire) * (0.25 + 0.75 * fire), 0.15 + 0.8 * fire)
      }
    }
  }

  if (row < HEAD_ROLL) {
    const tall = rollBase(HEAD_ROLL) + (90 + 62 * gaze.z) * big() + 7 * sin(time * 0.7)
    const spot = vec2(vec2(q - vec2(laneRight() + 6 * sin(time * 0.4), tall)) / (1.55 * big() * WIDE * 2) + 0.5)
    if (spot.x > 0 && spot.x < 1 && spot.y > 0 && spot.y < 1) drawn = over(drawn, head.sample(spot))
  }

  // The arms: the one behind first, then the one over it, each shading what it lies on.
  if (row < ARM_ROLL) {
    const patch = reach.at(vec2(floor(p.cell / 8)))
    if (patch.x > -0.5) {
      const top = bodyAt(q, patch.x)
      const topAcross = length(top.xy)
      let skin = top
      let isSkin = topAcross < 1
      if (patch.y > -0.5 && !isSkin) {
        const under = bodyAt(q, patch.y)
        const across = length(under.xy)
        if (across < 1) {
          skin = under
          isSkin = true
        } else drawn = vec4(drawn * mix(0.35, 1, smoothstep(1, 1.6, across)))
      }
      if (isSkin) drawn = limbed(skin)
      if (topAcross >= 1) drawn = vec4(drawn * mix(0.25, 1, smoothstep(1, 1.65, topAcross)))
    }
  }

  // Slanting rain, and the spray of a press.
  const slant = q.x + q.y * 0.2
  const drop = speckle(vec2(slant / 5, (q.y + time * 230) / 52 + 9 * hash(floor(slant / 5))))
  if (drop > 0.93 && drawn.w < 0.3) drawn = vec4(drawn.rgb + 0.05, drawn.w + 0.07)
  if (strike.z < 1.3) {
    for (let i = 0; i < 12; i++) {
      const drip = drops.at(vec2(i, 0))
      const off = length(vec2(vec2(q - drip.xy) * vec2(1, 0.7)))
      if (off < drip.z) drawn = vec4(mix(FOAM, SUCKER, drip.w), 0.95 - 0.5 * off / drip.z)
    }
  }

  // Light lingers a moment, or things crossing a spot flicker enough for the app to
  // freeze the scene.
  const kept = vec4(solid.at(p.cell) * exp(-dt * 9))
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
  const glow = vec3(solid.sample(uv, 2).rgb * 0.13 + solid.sample(uv, 4.5).rgb * 0.24)
  // The light and shade behind the characters give a body its weight.
  const shade = vec3(solid.sample(uv, 0.8).rgb * 0.4)
  const ink = 0.9 * letter(vec2(p.point / cellSize() - cell), drawn.w, p.px)
  return vec4(vec3(0.07, 0.082, 0.112) + shade + glow + drawn.rgb * ink, 1)
})

export default shader({ fps: 60, passes: [font, inks, room, grit, mind, swell, arms, spine, reach, head, drops, solid, cells, show] })
