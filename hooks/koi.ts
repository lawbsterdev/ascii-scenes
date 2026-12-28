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

const PEARL = vec3(1, 0.95, 0.9)
const DAY = vec3(0.1, 0.56, 0.56)
const EVENING = vec3(0.26, 0.24, 0.72)
const LEAF = vec3(0.24, 0.84, 0.42)
const LOTUS = vec3(1, 0.46, 0.76)
const MAPLE = vec3(1, 0.2, 0.12)
const LAMP = vec3(1, 0.68, 0.26)
const FOAM = vec3(0.7, 1, 0.98)

const hash = (n: number): number => fract(sin(n * 12.9898 + 4.1) * 43758.5453)
// Random grains, worked out once. Read between its texels it is smooth noise.
const grit: Buffer = buffer({ size: [128, 128], float: 16, filter: 'linear', once: true }, p =>
  vec4(hash(p.cell.x * 3.17 + p.cell.y * 57.31), 0, 0, 1))
const speckle = (p: vec2): number => grit.at(vec2(mod(floor(p.x), 128), mod(floor(p.y), 128))).x
// Mirrored past its edges, so no seam shows.
const noise = (p: vec2): number => grit.sample(vec2((0.5 + 127 * abs(fract(vec2(p / 254)) * 2 - 1)) / 128)).x

// A lit surface as a sample: how light it is sets both its color and its character.
const inked = (color: vec3, lit: number): vec4 => vec4(color * (0.3 + 0.8 * lit), clamp(lit, 0.04, 1))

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

// Everything alive grows with the window.
const big = (): number => clamp(size.y / 880, 0.75, 1.6)

const SENSE = 0
const STRIKE = 1
const DROP = 2

// What the pond knows, one texel a thought:
//   SENSE   where the cursor is, seconds until the fish lose interest, seconds left at the box
//   STRIKE  where the last press dropped food, seconds since, the last beat
//   DROP    where a tool call's drop fell, seconds since, 1 while Claude rests or 2 while it
//           works, 0 before it exists
// The app empties buffers now and then, so DROP.w 0 starts it over.
const mind: Buffer = buffer({ size: [3, 1], float: 32, filter: 'nearest' }, p => {
  const slot = p.cell.x
  const step = min(dt, 0.05)
  const sense = mind.at(vec2(SENSE, 0))
  const strike = mind.at(vec2(STRIKE, 0))
  const drop = mind.at(vec2(DROP, 0))
  const isNew = drop.w < 0.5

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
  const rest = isNew || now.busy > 0.5 ? 0 : drop.w > 1.5 ? 8 : max(sense.w - step, 0)
  if (slot === SENSE) return vec4(cursor, care, rest)
  if (slot === STRIKE) {
    if (isNew) return vec4(0, 0, 9, now.beat)
    return isPress ? vec4(cursor, 0, now.beat) : vec4(strike.xy, min(strike.z + step, 9), now.beat)
  }
  const state = now.busy > 0.5 ? 2 : 1
  // The app eases the count from one call to the next, so only whole steps are calls.
  if (!isNew && floor(now.beat + 0.5) !== floor(strike.w + 0.5) && drop.z > 0.35) {
    const lane = hash(now.beat + 7) > 0.5 ? laneRight() : laneLeft()
    return vec4(lane + 280 * (hash(now.beat) - 0.5), size.y * (0.15 + 0.7 * hash(now.beat + 31)), 0, state)
  }
  return vec4(drop.xy, isNew ? 9 : min(drop.z + step, 9), state)
})

const SHOAL = 11
// The color of each koi's patches, and how much of it they cover. The first five are always
// in the pond, and each running subagent adds a smaller one.
const COATS = table([
  [1, 0.26, 0.14, 0.52], [1, 0.72, 0.16, 1], [0.24, 0.52, 1, 0.7], [1, 0.34, 0.12, 0.62], [0.14, 0.1, 0.24, 0.5],
  [1, 0.3, 0.6, 0.6], [0.3, 0.9, 0.9, 0.6], [1, 0.5, 0.14, 0.8], [1, 0.26, 0.14, 0.45], [0.66, 0.4, 1, 0.7], [1, 0.72, 0.16, 0.6],
])
const longOf = (i: number): number => (i < 4.5 ? 226 + 64 * hash(i + 3) : 136 + 26 * hash(i)) * big()

// Each koi is a row: where its nose is and the way it points; its speed, the beat of its
// tail, how far it has come up from the deep, 1 once it exists; then the points its body
// is drawn through, each following the one before.
const BONES = 9
const fish: Buffer = buffer({ size: [2 + BONES, SHOAL], float: 32, filter: 'nearest' }, p => {
  const i = p.cell.y
  const slot = p.cell.x
  const step = min(dt, 0.05)
  const nose = fish.at(vec2(0, i))
  const vital = fish.at(vec2(1, i))
  const isNew = vital.w < 0.5
  const lane = mod(i + floor(time / 41 + hash(i) * 5), 2) < 0.5 ? laneRight() : laneLeft()
  const roam = vec2(lane + 120 * sin(time * (0.13 + 0.02 * hash(i)) + i * 2.3), size.y * (0.5 + 0.4 * sin(time * 0.1 + i * 1.7)))
  const piece = longOf(i) / (BONES - 1)
  if (isNew) {
    if (slot === 0) return vec4(roam, 0, 1)
    if (slot === 1) return vec4(40, i * 2, i < 4.5 ? 1 : 0, 1)
    return vec4(roam - vec2(0, (slot - 2) * piece), 0, 0)
  }
  if (slot > 1.5) {
    // A rope: each point keeps its distance to the one ahead.
    if (slot < 2.5) return vec4(nose.xy, 0, 0)
    const was = fish.at(p.cell).xy
    const ahead = fish.at(vec2(slot - 1, i)).xy
    const back = vec2(was - ahead)
    return vec4(ahead + (back / max(length(back), 0.01)) * piece, 0, 0)
  }
  const sense = mind.at(vec2(SENSE, 0))
  const strike = mind.at(vec2(STRIKE, 0))
  const shown = i < 4.5 ? 1 : clamp(now.agents - (i - 5), 0, 1)
  let goal = roam
  let pace = 44 + 22 * hash(i + 60) + 14 * now.busy
  if (sense.w > 0 || now.waiting > 0.5) {
    goal = vec2((lane > size.x * 0.5 ? chatRight() + 70 : chatLeft() - 70) + 60 * sin(time * 0.3 + i * 2), 110 + 60 * cos(time * 0.27 + i))
    pace = 80
  }
  if (sense.z > 0) {
    // They circle whatever touches the water.
    const round = i * 1.26 + time * (0.32 + 0.1 * hash(i))
    goal = vec2(sense.xy + (96 + 40 * hash(i + 9)) * big() * vec2(cos(round), sin(round)))
    pace = min(60 + 0.55 * length(vec2(goal - nose.xy)), 170)
  }
  if (strike.z < 3) {
    goal = vec2(strike.xy + 26 * vec2(cos(i * 1.26), sin(i * 1.26)))
    pace = min(40 + 1.1 * length(vec2(goal - nose.xy)), 220)
  }
  let push = vec2(0)
  for (let j = 0; j < 11; j++) {
    const other = fish.at(vec2(0, j))
    const off = vec2(nose.xy - other.xy)
    const near = length(off)
    if (abs(j - i) > 0.5 && near < 110) push = vec2(push + (off / max(near, 1)) * (1 - near / 110) * fish.at(vec2(1, j)).z)
  }
  if (slot === 1) return vec4(mix(vital.x, pace, 1 - exp(-step * 1.8)), mod(vital.y + step * (1.8 + vital.x * 0.042), 628.3185), mix(vital.z, shown, 1 - exp(-step)), 1)
  const to = vec2(goal - nose.xy)
  const wish = vec2(to / max(length(to), 1) + push * 1.3)
  const way = vec2(normalize(vec2(mix(nose.zw, wish, 1 - exp(-step * (0.5 + vital.x * 0.011))) + vec2(0.0002, 0))))
  return vec4(nose.xy + way * vital.x * step, way)
})

// The points as drawn, one koi after another, with the swing of the tail: x, y, and how far
// it has come up.
const spine: Buffer = buffer({ size: [SHOAL * BONES, 1], float: 32, filter: 'nearest' }, p => {
  const i = floor(p.cell.x / BONES)
  const k = p.cell.x - i * BONES
  const vital = fish.at(vec2(1, i))
  const at = fish.at(vec2(2 + k, i)).xy
  const ahead = fish.at(vec2(max(1 + k, 2), i)).xy
  const behind = fish.at(vec2(min(3 + k, 1 + BONES), i)).xy
  const run = vec2(ahead - behind)
  const across = vec2(vec2(-run.y, run.x) / max(length(run), 0.01))
  const t = k / (BONES - 1)
  const swing = longOf(i) * (0.012 + 0.075 * t * t) * (0.6 + vital.x * 0.005) * sin(vital.y - t * 4.2)
  return vec4(at + across * swing, vital.z, 1)
})

// The two koi nearest to each patch of the picture, the upper one first, and how far down
// their bodies it is. -1 is none.
const above: Buffer = buffer({ size: [183, 88], float: 16, filter: 'nearest' }, p => {
  const patch = vec2(cellSize() * vec2(4, 2.6667))
  const q = vec2((p.cell + 0.5) * patch)
  let first = -1
  let second = -1
  let nearFirst = 999
  let nearSecond = 999
  let onFirst = 0
  let onSecond = 0
  for (let i = 0; i < 11; i++) {
    const a = spine.at(vec2(i * BONES, 0))
    const b = spine.at(vec2(i * BONES + 4, 0))
    const c = spine.at(vec2(i * BONES + 8, 0))
    const reach = longOf(i) * 0.3 + 14
    const ab = vec2(b.xy - a.xy)
    const bc = vec2(c.xy - b.xy)
    const ta = clamp(dot(vec2(q - a.xy), ab) / max(dot(ab, ab), 1), 0, 1)
    const tb = clamp(dot(vec2(q - b.xy), bc) / max(dot(bc, bc), 1), 0, 1)
    const one = length(vec2(q - a.xy - ab * ta))
    const two = length(vec2(q - b.xy - bc * tb))
    const near = min(one, two)
    const on = one < two ? ta * 4 : 4 + tb * 4
    if (a.z > 0.05 && near < reach) {
      if (near < nearFirst) {
        second = first
        nearSecond = nearFirst
        onSecond = onFirst
        first = i
        nearFirst = near
        onFirst = on
      } else if (near < nearSecond) {
        second = i
        nearSecond = near
        onSecond = on
      }
    }
  }
  if (second < 0) return vec4(first, -1, onFirst, 0)
  return first < second ? vec4(first, second, onFirst, onSecond) : vec4(second, first, onSecond, onFirst)
})

// Lily pads: the lane, x in the lane, share of the height, radius.
const PADS = table([[1, 132, 0.86, 62], [1, 70, 0.95, 44], [-1, -128, 0.13, 66], [-1, -52, 0.05, 46], [1, 150, 0.12, 52], [-1, 128, 0.9, 54], [-1, 60, 0.97, 36]])
const padSize = (i: number): number => PADS.at(i).w * big()
// Where each error leaves a red leaf on the water.
const LEAVES = table([[1, -96, 0.7], [-1, 84, 0.62], [1, 60, 0.42], [-1, -84, 0.4], [1, -40, 0.2], [-1, 30, 0.24]])

// All that floats: 7 pads, 6 leaves, and 10 petals that drift down the pond. Where each is,
// and the cosine and sine of its turn.
const LEAFY = 7
const PETALS = 13
const afloat: Buffer = buffer({ size: [23, 1], float: 32, filter: 'nearest' }, p => {
  const slot = p.cell.x
  if (slot < LEAFY) return vec4(laneSpot(PADS.at(slot).xyz) + vec2(5 * sin(time * 0.31 + slot * 2), 4 * sin(time * 0.27 + slot)), 1, 0)
  if (slot < PETALS) {
    const i = slot - LEAFY
    const turn = i * 1.9 + 0.4 + 0.3 * sin(time * 0.17 + i)
    return vec4(laneSpot(LEAVES.at(i)) + vec2(12 * sin(time * 0.2 + i), 8 * sin(time * 0.26 + i * 2)), cos(turn), sin(turn))
  }
  const i = slot - PETALS
  const lane = mod(i, 2) < 0.5 ? laneRight() : laneLeft()
  const down = fract(hash(i + 70) + time * (0.011 + 0.006 * hash(i)))
  const turn = i * 1.3 + 0.7 * sin(time * 0.24 + i)
  return vec4(lane + 310 * (hash(i + 20) - 0.5) + 22 * sin(time * 0.33 + i * 2), size.y * (1.05 - 1.1 * down), cos(turn), sin(turn))
})
const padAt = (i: number): vec2 => afloat.at(vec2(i, 0)).xy

// How dark the bed is under koi and pads.
const shadow: Buffer = buffer({ size: [183, 88], float: 16, filter: 'linear' }, p => {
  const q = vec2((p.cell + 0.5) * cellSize() * vec2(4, 2.6667) + vec2(-26, 34))
  let dark = 0
  for (let k = 0; k < 55; k++) {
    const i = floor(k / 5)
    const at = spine.at(vec2(i * BONES + 0.5 + mod(k, 5) * 1.6, 0))
    const r = longOf(i) * 0.125
    const off = vec2(q - at.xy)
    dark = max(dark, at.z * exp(-dot(off, off) / (r * r)))
  }
  for (let i = 0; i < 7; i++) dark = max(dark, 0.9 * smoothstep(1.25, 0.8, length(vec2(q - padAt(i))) / padSize(i)))
  return vec4(dark, 0, 0, 1)
})

// The surface: how high the water stands and how fast it is moving.
const water: Buffer = buffer({ size: [366, 234], float: 16, filter: 'linear' }, p => {
  const q = vec2((p.cell + 0.5) * cellSize() * vec2(2, 1))
  const was = water.at(p.cell)
  const around = water.at(vec2(p.cell + vec2(1, 0))).x + water.at(vec2(p.cell - vec2(1, 0))).x + water.at(vec2(p.cell + vec2(0, 1))).x + water.at(vec2(p.cell - vec2(0, 1))).x
  let speed = (was.y + 0.13 * (around - 4 * was.x)) * 0.988
  for (const one of pointers) {
    const off = dot(vec2(q - one.at), vec2(q - one.at)) / 260
    const stir = min(length(vec2(one.at - one.was)), 14)
    if (one.gone <= 0) speed -= 0.016 * stir * (1 - off) * exp(-off)
  }
  const strike = mind.at(vec2(STRIKE, 0))
  const drop = mind.at(vec2(DROP, 0))
  // Water pushed down in the middle rises around it, which is what makes narrow rings.
  const toStrike = dot(vec2(q - strike.xy), vec2(q - strike.xy)) / 330
  const toDrop = dot(vec2(q - drop.xy), vec2(q - drop.xy)) / 220
  if (strike.z < 0.09) speed -= 0.3 * (1 - toStrike) * exp(-toStrike)
  if (drop.z < 0.09) speed -= 0.2 * (1 - toDrop) * exp(-toDrop)
  for (let i = 0; i < 11; i++) {
    const nose = fish.at(vec2(0, i))
    const vital = fish.at(vec2(1, i))
    const off = vec2(q - nose.xy)
    speed += 0.00016 * vital.x * vital.z * exp(-dot(off, off) / 340)
  }
  return vec4(clamp(was.x + speed, -2, 2) * 0.997, speed, 0, 1)
})

// The bed of the pond, laid once: how light each pebble is, its tint, and how high it lies.
const bed: Buffer = buffer({ size: [COLS, 468], float: 16, filter: 'linear', once: true }, p => {
  const q = vec2((p.cell + 0.5) * vec2(CW, CH * 0.5))
  let best = vec4(0, 0, -9, 0)
  for (let k = 0; k < 18; k++) {
    // Large stones lie over a layer of small ones.
    const isLarge = k > 8.5
    const wide = isLarge ? 74 : 27
    const n = mod(k, 9)
    const c = vec2(floor(vec2(q / wide)) + vec2(mod(n, 3) - 1, floor(n / 3) - 1))
    const seed = c.x * 7.13 + c.y * 91.7 + (isLarge ? 400 : 0)
    const at = vec2((c + 0.5 + 0.7 * (vec2(hash(seed), hash(seed + 11)) - 0.5)) * wide)
    const turn = hash(seed + 23) * 3.14
    const off = vec2(q - at)
    const r = wide * (0.42 + 0.24 * hash(seed + 5))
    const on = vec2((off.x * cos(turn) + off.y * sin(turn)) / r, (off.y * cos(turn) - off.x * sin(turn)) / (r * 0.76))
    const d = dot(on, on)
    if (d < 1 && (!isLarge || hash(seed + 40) > 0.55)) {
      const high = sqrt(1 - d) + (isLarge ? 2 : 0) + 0.3 * hash(seed + 2)
      if (high > best.z) {
        const lit = max(0.32 + 0.55 * dot(vec2(off / r), vec2(-0.6, 0.7)) + 0.35 * sqrt(1 - d), 0.05)
        best = vec4(lit * (0.6 + 0.6 * hash(seed + 71)) * (0.8 + 0.35 * speckle(vec2(q * 0.5))), hash(seed + 90), high, 1)
      }
    }
  }
  return best
})

// One koi over what lies behind it, seen from above.
const koiAt = (q: vec2, i: number, on: number, behind: vec4): vec4 => {
  const base = i * BONES
  const long = longOf(i)
  const vital = fish.at(vec2(1, i))
  let best = vec4(999, 0, 1, 0)
  const start = clamp(floor(on - 1.5), 0, 4)
  for (let j = 0; j < 4; j++) {
    const k = start + j
    const a = spine.at(vec2(base + k, 0)).xy
    const b = spine.at(vec2(base + k + 1, 0)).xy
    const span = vec2(b - a)
    const from = vec2(q - a)
    const t = clamp(dot(from, span) / max(dot(span, span), 0.01), 0, 1)
    const d = length(vec2(from - span * t))
    if (d < best.x) best = vec4(d, k + t, span.x * from.y > span.y * from.x ? 1 : -1, k)
  }
  const a = spine.at(vec2(base + best.w, 0)).xy
  const run = vec2(normalize(vec2(spine.at(vec2(base + best.w + 1, 0)).xy - a + vec2(0.001, 0))))
  const u = best.y / (BONES - 1)
  const coat = COATS.at(i)
  const hold = vital.z
  let drawn = behind

  // Fins: the front pair, and a small pair further back.
  for (let j = 0; j < 2; j++) {
    const root = spine.at(vec2(base + 2 + 3 * j, 0)).xy
    const next = spine.at(vec2(base + 3 + 3 * j, 0)).xy
    const down = vec2(normalize(vec2(next - root + vec2(0.001, 0))))
    const from = vec2(q - root)
    const side = down.x * from.y > down.y * from.x ? 1 : -1
    const out = side * (down.x * from.y - down.y * from.x) - long * (0.085 - 0.02 * j)
    const back = dot(from, down)
    const fan = 0.72 + 0.24 * sin(vital.y * 0.5 + side + j)
    const fin = long * (0.215 - 0.085 * j)
    const fx = back * cos(fan) + out * sin(fan)
    const fy = out * cos(fan) - back * sin(fan)
    // A fan of rays from the root, rounded at the end and nicked between the rays.
    const turn = atan(fy, fx)
    const far = length(vec2(fx, fy)) / (fin * (1 - 0.5 * turn * turn - 0.07 * abs(sin(turn * 9))))
    if (out > -3 && abs(turn) < 0.72 && far < 1) {
      const ray = smoothstep(0.25, 0.95, abs(cos(turn * 9)))
      const rim = smoothstep(0.86, 0.97, far) + smoothstep(0.62, 0.7, -turn)
      const lit = hold * clamp(0.12 + 0.55 * ray * (1 - 0.35 * far) + 0.4 * rim, 0, 1)
      drawn = vec4(vec3(mix(behind.rgb * 0.6, vec3(mix(PEARL, coat.rgb, 0.25 + 0.45 * far)) * (0.14 + 0.92 * lit), 0.3 + 0.7 * smoothstep(0.1, 0.5, lit))), max(lit, behind.w * 0.6))
    }
  }

  if (u > 0.78) {
    // The tail, a deeply forked fan of rays.
    const t = (u - 0.78) / 0.22
    const wide = long * (0.02 + 0.15 * pow(t, 0.8))
    const v = best.x / wide
    const tip = 0.5 + 0.52 * pow(v, 1.3) - 0.05 * abs(sin(v * 13))
    if (v < 1 && t < tip && best.y < BONES - 1.02) {
      const ray = smoothstep(0.2, 0.95, abs(cos(v * 13)))
      const lit = hold * clamp(0.14 + 0.58 * ray * (1 - 0.3 * t) + 0.35 * smoothstep(0.88, 0.97, v) + 0.3 * smoothstep(0.07, 0.02, tip - t), 0, 1)
      drawn = vec4(vec3(mix(PEARL, coat.rgb, 0.3 + 0.5 * t)) * (0.12 + 0.92 * lit), max(lit, 0.06))
    }
  }
  // Two whiskers at the corners of its mouth.
  if (best.w < 0.5) {
    const nose = spine.at(vec2(base, 0)).xy
    const ahead = -dot(vec2(q - nose), run)
    const aside = abs(run.x * (q.y - nose.y) - run.y * (q.x - nose.x))
    if (ahead > -0.02 * long && ahead < 0.05 * long && abs(aside - 0.035 * long - 0.5 * ahead - 2 * sin(vital.y * 0.3)) < 1.3) drawn = vec4(PEARL * 0.75, 0.6 * hold)
  }
  const wide = long * 0.118 * pow(clamp(u / 0.28, 0, 1), 0.46) * (1 - 0.84 * smoothstep(0.3, 0.84, u))
  const v = best.x / max(wide, 0.01)
  if (v >= 1 || u > 0.87) return drawn
  const up = sqrt(1 - v * v)
  const hand = best.z * v
  const lean = vec3(vec2(-run.y, run.x) * hand, up)
  const key = max(dot(lean, vec3(-0.4, 0.55, 0.73)), 0)
  const shine = pow(max(dot(lean, vec3(-0.2, 0.28, 0.94)), 0), 26)

  const patch = noise(vec2(u * 9.5 + i * 23, hand * 1.7 + 11)) * 0.75 + noise(vec2(u * 24 + i * 9, hand * 4 + 30)) * 0.25
  const isPatch = smoothstep(-0.02, 0.02, patch - 0.86 + 0.62 * coat.w)
  let color = vec3(mix(PEARL, coat.rgb, isPatch))
  // Scales, which blur as it darts, as sharp ones flicker enough for the app to freeze
  // the scene.
  const rush = clamp((vital.x - 55) / 60, 0, 1)
  const fine = 0.55 + 0.45 * wide / (long * 0.118)
  const row = (u * long) / (17 * big())
  const col = (atan(hand, max(up, 0.05)) * wide) / (13 * fine * big())
  const f = fract(row + col)
  const g = fract(row - col)
  // Each scale is lit at its free edge, toward the tail, and dark where it slips under the
  // one ahead.
  const dome = smoothstep(0.02, 0.3, min(f, g)) * (0.35 + 0.65 * max(f, g)) * (max(f, g) > 0.9 ? 0.45 : 1)
  const isScaled = smoothstep(0.2, 0.26, u)
  const net = mix(1, mix(0.3 + 1.05 * dome, 0.9, 0.75 * rush), isScaled)
  let lit = (0.2 + 0.72 * key) * net * mix(0.94, 0.86, isPatch) + 0.45 * shine
  // The gill plate, the back fin, and the eyes.
  if (abs(u - 0.205 + 0.05 * v * v) < 0.009) lit *= 0.35
  const fold = (u - 0.32) / 0.34
  if (fold > 0 && fold < 1 && best.x < 1.4 + 4.6 * sin(PI * pow(fold, 0.6)) * (best.z > 0 ? 1 : 0.3)) lit = 0.25 + 0.75 * smoothstep(0.2, 0.9, abs(sin(u * 110 + v * 3)))
  if (length(vec2((u - 0.085) * long, best.x - 0.8 * wide)) < long * 0.017) return vec4(0.03, 0.03, 0.06, 0.05)
  lit = clamp(lit, 0.05, 1)
  color = vec3(mix(color, vec3(1), 0.5 * shine))
  return vec4(mix(behind.rgb, color * (0.14 + 0.95 * lit), 0.25 + 0.75 * hold), mix(behind.w, lit, hold))
}

// A maple leaf, drawn once: seven pointed lobes with toothed edges, longest at the tip, each
// folded along its vein, and a stalk.
const LOBES = table([[0, 1], [0.86, 0.86], [-0.86, 0.9], [1.68, 0.62], [-1.68, 0.58], [2.35, 0.32], [-2.35, 0.34]])
const leaf: Buffer = buffer({ size: [112, 112], float: 16, filter: 'linear', once: true }, p => {
  const at = vec2(((p.cell + 0.5) / 112) * 2.2 - vec2(1.1, 0.95))
  let face = abs(at.x - 0.12 * at.y) < 0.022 && at.y < 0 && at.y > -0.8 ? 0.5 : 0
  for (let i = 0; i < 7; i++) {
    const lobe = LOBES.at(i)
    const along = (at.y * cos(lobe.x) + at.x * sin(lobe.x)) / lobe.y
    const across = (at.x * cos(lobe.x) - at.y * sin(lobe.x)) / lobe.y
    const saw = fract(along * 4.6 + 0.35)
    const wide = 0.27 * pow(max(1 - along, 0), 0.8) * smoothstep(-0.12, 0.34, along) * (0.72 + 0.5 * (1 - saw))
    if (along > -0.05 && along < 1 && abs(across) < wide) {
      const twig = abs(fract((along - abs(across) * 0.9) * 5) - 0.5) < 0.1 ? 0.25 : 0
      const tone = abs(across) < 0.02 ? 1 : (across > 0 ? 0.62 : 0.36) + 0.12 * along + twig
      face = max(face, tone)
    }
  }
  return vec4(face, 0, 0, 1)
})

// Everything in light and shade, six samples a character: the color, and how dense a
// character it asks for.
const solid: Buffer = buffer({ size: [1464, 702], float: 16, filter: 'mipmap' }, p => {
  const q = vec2(((p.cell + 0.5) * cellSize()) / vec2(2, 3))
  if (q.x > size.x + 40 || q.y > size.y + 40) return vec4(0)
  const uv = vec2(q / (cellSize() * vec2(COLS, ROWS)))
  const h = water.sample(uv).x
  const slope = vec2(water.sample(vec2(uv + vec2(1 / 366, 0))).x - h, water.sample(vec2(uv + vec2(0, 1 / 234))).x - h)
  const dusk = smoothstep(0.1, 1, now.fill)
  const tint = vec3(mix(DAY, EVENING, dusk))

  // The bed, bent by the ripples, under slow nets of light.
  const bent = vec2(q + slope * 60)
  const stone = bed.sample(vec2(bent / (cellSize() * vec2(COLS, ROWS))))
  const one = noise(vec2(bent * 0.034 + vec2(time * 0.13, 5)))
  const two = noise(vec2(bent * 0.041 + vec2(40, -time * 0.11)))
  const net = smoothstep(0.1, 0, abs(one - two)) * (0.6 + 0.8 * one)
  const deep = 0.62 + 0.5 * noise(vec2(q * 0.007 + 70))
  const dark = shadow.sample(vec2(uv + slope * 0.02)).x
  const day = 1 - 0.45 * dusk
  let lit = (0.05 + 0.36 * stone.x * deep + 0.3 * net * (0.35 + stone.x)) * day * (1 - 0.72 * dark)
  let drawn = vec4(vec3(mix(tint, vec3(0.75, 0.72, 0.62), 0.32 * stone.y)) * (0.12 + 0.95 * lit), lit)

  const patch = above.at(vec2(floor(p.cell / 8)))
  const swum = vec2(q + slope * 22)
  if (patch.y > -0.5) drawn = koiAt(swum, patch.y, patch.w, drawn)
  if (patch.x > -0.5) drawn = koiAt(swum, patch.x, patch.z, drawn)

  // The surface catches the sky in a thin line on the near side of each ripple, and the far
  // side is a little darker.
  const facing = dot(slope, vec2(0.6, -0.75)) * 6
  const gleam = 0.55 * smoothstep(0.16, 0.5, facing) * smoothstep(1.3, 0.6, facing)
  const shade = 1 - 0.35 * smoothstep(0.05, 0.6, -facing)
  drawn = vec4(drawn.rgb * shade + vec3(mix(FOAM, vec3(1, 0.72, 0.86), dusk)) * gleam * 0.6, clamp(drawn.w * shade + gleam, 0.02, 1))

  // Food from a press, until the koi have eaten it.
  const strike = mind.at(vec2(STRIKE, 0))
  if (strike.z < 3.2) {
    for (let i = 0; i < 6; i++) {
      const at = vec2(strike.xy + (10 + 20 * hash(i + 3)) * (0.5 + 0.35 * strike.z) * vec2(cos(i * 1.9), sin(i * 1.9)))
      if (length(vec2(q - at)) < 4.6 * (1 - strike.z / 3.2)) drawn = vec4(LAMP, 0.95)
    }
  }

  // The pad on top here: where on it this spot is, and which one.
  let pad = vec3(0, 0, -1)
  for (let i = 0; i < 7; i++) {
    const from = vec2(q - padAt(i) + slope * 14)
    if (length(from) < padSize(i)) pad = vec3(from, i)
  }
  if (pad.z >= 0) {
    const i = pad.z
    const from = vec2(pad.xy)
    const r = padSize(i)
    const out = length(from)
    const turn = i * 1.9 + 0.12 * sin(time * 0.23 + i)
    const angle = atan(from.y, from.x) + turn
    const around = abs(fract(angle / (2 * PI)) - 0.5) * 2 * PI
    const edge = r * (0.965 + 0.035 * sin(angle * 9))
    // A notch cut to the stalk, and veins that branch toward the rim.
    if (out < edge && around > 0.17) {
      const vein = abs(fract((around * 11) / (2 * PI)) - 0.5) * out * 1.14
      const rim = smoothstep(edge - 7, edge - 1.5, out)
      const cup = 0.5 + 0.5 * dot(vec2(from / r), vec2(-0.6, 0.75))
      const cell = noise(vec2(from * 0.16 + i * 30))
      const face = clamp((0.16 + 0.34 * cup + 0.2 * cell) * (vein < 1.5 ? 1.6 : 1) + 0.42 * rim * cup, 0.04, 1) * (1 - 0.35 * dusk)
      drawn = vec4(vec3(mix(LEAF, vec3(0.2, 0.62, 0.66), 0.5 * dusk + 0.3 * rim)) * (0.1 + 0.95 * face), face)
    }
  }
  // A lotus beside one pad in each lane, petal ring over petal ring.
  for (let i = 0; i < 2; i++) {
    const from = vec2(vec2(q - padAt(i * 2)) / big() + vec2(i < 0.5 ? 58 : -64, i < 0.5 ? 34 : -44))
    const out = length(from)
    if (out < 50) {
      const angle = atan(from.y, from.x) + 0.1 * sin(time * 0.3 + i)
      for (let j = 0; j < 3; j++) {
        const r = 47 - 13 * j
        const f = abs(fract((angle * (8 - j)) / (2 * PI) + j * 0.5) - 0.5) * 2
        const tip = r * (1 - 0.42 * pow(f, 2.2))
        if (out < tip) {
          const t = out / tip
          const face = clamp(0.2 + 0.68 * t * (1 - 0.5 * f) + (t > 0.9 ? 0.2 : 0) + 0.07 * j, 0.05, 1)
          drawn = vec4(vec3(mix(LOTUS, PEARL, 0.75 * t * t)) * (0.12 + 0.95 * face), face)
        }
      }
      if (out < 9) drawn = vec4(LAMP * (0.7 + 0.3 * sin(from.x * 2) * sin(from.y * 2)), 0.9)
    }
  }

  let onLeaf = vec2(9)
  for (let i = 0; i < 6; i++) {
    if (now.broken > i + 0.5) {
      const one = afloat.at(vec2(LEAFY + i, 0))
      const from = vec2(q - one.xy + slope * 16)
      const at = vec2(vec2(from.x * one.z + from.y * one.w, from.y * one.z - from.x * one.w) / (54 * big()))
      if (max(abs(at.x), abs(at.y)) < 1) onLeaf = at
    }
  }
  if (onLeaf.x < 2) {
    const face = leaf.sample(vec2((onLeaf + vec2(1.1, 0.95)) / 2.2)).x
    if (face > 0.2) drawn = vec4(vec3(mix(MAPLE, LAMP, 0.45 * smoothstep(0.7, 1, face))) * (0.12 + 0.95 * face), face)
  }

  // Petals, and two paper lamps that float in while Claude waits.
  for (let i = 0; i < 10; i++) {
    const petal = afloat.at(vec2(PETALS + i, 0))
    const from = vec2((q - petal.xy) / big() + slope * 18)
    if (abs(from.x) < 13 && abs(from.y) < 13) {
      const on = vec2(from.x * petal.z + from.y * petal.w, from.y * petal.z - from.x * petal.w)
      const wide = 5.2 * sqrt(max(1 - (on.x * on.x) / 110, 0)) * (0.65 + 0.035 * on.x)
      if (abs(on.y) < wide) drawn = inked(vec3(mix(LOTUS, PEARL, 0.45)), 0.62 + 0.05 * on.y)
    }
  }
  if (now.waiting > 0.02) {
    for (let i = 0; i < 2; i++) {
      const at = vec2((i < 0.5 ? chatRight() + 74 : chatLeft() - 74) + 6 * sin(time * 0.4 + i), 150 * now.waiting - 40 + 5 * sin(time * 0.5 + i))
      const from = vec2(abs(q.x - at.x), abs(q.y - at.y))
      const glow = exp(-dot(from, from) / 5200) * now.waiting * (0.85 + 0.15 * sin(time * 1.7 + i))
      drawn = vec4(drawn.rgb + LAMP * 0.3 * glow, clamp(drawn.w + 0.3 * glow, 0, 1))
      if (max(from.x, from.y) < 27) {
        const rib = min(abs(fract(from.x / 9) - 0.5), abs(fract(from.y / 9) - 0.5)) > 0.4 || max(from.x, from.y) > 24 ? 0.5 : 1
        drawn = vec4(LAMP * rib * (0.5 + 0.5 * glow), rib * (0.4 + 0.6 * glow))
      }
    }
  }

  // Light lingers a moment, or things crossing a spot flicker enough for the app to
  // freeze the scene.
  const kept = vec4(solid.at(p.cell) * exp(-dt * 7))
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
  return vec4(vec3(mix(vec3(0.045, 0.085, 0.1), vec3(0.065, 0.062, 0.115), now.fill)) + shade + glow + drawn.rgb * ink, 1)
})

export default shader({ fps: 60, passes: [font, inks, room, grit, mind, afloat, fish, spine, above, shadow, water, bed, leaf, solid, cells, show] })
