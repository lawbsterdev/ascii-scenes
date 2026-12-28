import {
  abs, buffer, clamp, composer, cos, dot, dt, exp, floor, fract, length, max, min, mix, mod,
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

const SAP = vec3(0.2, 1, 0.8)
const MIST = vec3(0.1, 0.6, 0.6)
const DUSK = vec3(0.2, 0.15, 0.5)
const MOON = vec3(0.8, 1, 0.95)
const BLOOM = vec3(0.8, 0.4, 1)
const BARK = vec3(0.3, 0.4, 0.5)
const RED = vec3(1, 0.2, 0.2)

const hash = (n: number): number => fract(sin(n * 12.9898 + 4.1) * 43758.5453)
// Random grains, worked out once. Read between its texels it is smooth noise.
const grit: Buffer = buffer({ size: [128, 128], float: 16, filter: 'linear', once: true }, p =>
  vec4(hash(p.cell.x * 3.17 + p.cell.y * 57.31), 0, 0, 1))
const speckle = (p: vec2): number => grit.at(vec2(mod(floor(p.x), 128), mod(floor(p.y), 128))).x
// Mirrored past its edges, so no seam shows.
const noise = (p: vec2): number => grit.sample(vec2((0.5 + 127 * abs(fract(vec2(p / 254)) * 2 - 1)) / 128)).x

// How far a spot is from two shapes grown together.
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

// Everything grows with the window.
const big = (): number => clamp(size.y / 880, 0.75, 1.6)
// How high the water stands: it rises as the context fills.
const shoreAt = (): number => size.y * (0.15 + 0.05 * now.fill)
// Where the great tree stands, and where the stag does.
const trunkAt = (): vec2 => vec2(laneRight() + 70 * big(), size.y * 0.14)
const TALL = 1.15
const stagAt = (): vec2 => vec2(laneLeft() - 20 * big(), size.y * 0.02)

const SENSE = 0
const STRIKE = 1
const NIGHT = 2
const WATCH = 3

// The forest's mind, one texel a thought:
//   SENSE   where the cursor is, seconds until he loses interest, seconds left at the box
//   STRIKE  where the last press landed, seconds since, the last beat
//   NIGHT   whether Claude was busy, seconds since a tool call, how far the trees have
//           shifted with the cursor, 1 once it all exists
//   WATCH   how far the stag has turned his head, sideways and up, how startled he is, how
//           far the sap has run
// The app empties buffers now and then, so NIGHT.w 0 starts it over.
const mind: Buffer = buffer({ size: [4, 1], float: 32, filter: 'nearest' }, p => {
  const slot = p.cell.x
  const step = min(dt, 0.05)
  const sense = mind.at(vec2(SENSE, 0))
  const strike = mind.at(vec2(STRIKE, 0))
  const night = mind.at(vec2(NIGHT, 0))
  const watch = mind.at(vec2(WATCH, 0))
  const isNew = night.w < 0.5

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
  const care = !isHere ? 0 : isStirred || isPress ? 7 : isNew ? 0 : max(sense.z - step, 0)
  const hasStopped = night.x > 0.5 && now.busy <= 0.5
  const rest = isNew || now.busy > 0.5 ? 0 : hasStopped ? 8 : max(sense.w - step, 0)
  if (slot === SENSE) return vec4(cursor, care, rest)
  if (slot === STRIKE) {
    if (isNew) return vec4(0, 0, 9, now.beat)
    // Clicks in quick succession share one ring, or the rings would flicker over each other.
    return isPress && strike.z > 1.2 ? vec4(cursor, 0, now.beat) : vec4(strike.xy, min(strike.z + step, 9), now.beat)
  }
  if (slot === NIGHT) {
    const shift = care > 0 ? (cursor.x - size.x * 0.5) * 0.02 : 9 * sin(time * 0.13)
    return vec4(now.busy, isNew ? 9 : now.beat !== strike.w ? 0 : min(night.y + step, 9), isNew ? 0 : mix(night.z, shift, 1 - exp(-step * 1.5)), 1)
  }
  const face = vec2(stagAt() + vec2(126, 318) * TALL * big())
  const idle = vec2(face + 400 * vec2(0.5 + sin(time * 0.23), 0.3 * sin(time * 0.31)))
  const goal = vec2((care > 0 ? cursor : rest > 0 || now.waiting > 0.5 ? vec2(size.x * 0.5, 40) : idle) - face)
  const to = vec2(goal / max(length(goal), 420))
  const alarm = strike.z < 1.4 ? 1 : 0
  if (isNew) return vec4(0.2, 0, 0, 0)
  return vec4(mix(watch.xyz, vec3(to, alarm), 1 - exp(-step * 2.6)), mod(watch.w + step * (0.5 + 0.6 * now.busy - 0.25 * now.waiting), 100))
})

// The great tree, in units: x from the middle of its trunk, y up from where it stands. It is a
// bundle of strands twisted around each other, which part into roots below and boughs above.
const RANGE = vec2(1700, 900)
const RANGE_AT = vec2(1350, 60)
// For each spot: how near it is, how far from a vein of sap, how far along its strand, and
// whether the tree is here at all.
const grown: Buffer = buffer({ size: [1100, 582], float: 16, filter: 'linear', once: true }, p => {
  const q = vec2(p.uv * RANGE - RANGE_AT)
  let hit = vec4(-999, 0, 0, 0)
  let wide = 1
  for (let i = 0; i < 40; i++) {
    const a = hash(i + 1)
    const b = hash(i + 40)
    const side = mod(i, 5) < 2.5 ? -1 : 1
    const bent = vec2(q + vec2(24, 40) * (vec2(noise(vec2(q.y * 0.015, i * 9)), noise(vec2(q.x * 0.01, i * 9 + 4))) - 0.5))
    const low = clamp(1 - bent.y / 170, 0, 1.4)
    const high = clamp((bent.y - 330) / 520, 0, 1.1)
    const root = side * (60 + (side < 0 ? 800 : 240) * a * a)
    const bough = side * (100 + (side < 0 ? 1100 : 300) * b)
    const turn = i * 2.4 + bent.y * 0.005
    const girth = 78 - 26 * sin(clamp(bent.y / 400, 0, 1) * 3.1)
    const x = girth * sin(turn) + root * pow(low, 2.4) + bough * pow(high, 1.8) - 30 * sin(bent.y * 0.006)
    const slope = girth * 0.005 * cos(turn) - (root * 2.4 * pow(low, 1.4)) / 170 + (bough * 1.8 * pow(high, 0.8)) / 520
    // Boughs fork twice on their way out.
    const away = (bent.x - x) / sqrt(1 + slope * slope)
    const fork = abs(away) - 34 * b * smoothstep(0.2, 0.8, high)
    const near = high > 0.2 ? abs(fork) - 16 * a * smoothstep(0.5, 1, high) : away
    const r = (15 + 16 * hash(i + 80)) * (1 - 0.5 * min(low, 1)) * (1 - 0.75 * min(high, 1))
    if (abs(near) < r) {
      const z = girth * cos(turn) * (1 - 0.6 * min(high, 1)) + sqrt(r * r - near * near) + 40 * low
      if (z > hit.x) {
        hit = vec4(z, near / r, bent.y - abs(root) * pow(low, 2.4) + abs(bough) * pow(high, 1.8), i + 1)
        wide = r
      }
    }
  }
  if (hit.w < 0.5) return vec4(-200, 99, 0, 0)
  // Bark in long ridges, split across here and there.
  const ridge = noise(vec2(hit.y * 5 + hit.w * 9, hit.z * 0.03)) * 0.6 + noise(vec2(hit.y * 12 + hit.w * 9, hit.z * 0.08)) * 0.4
  const vein = abs(hit.y - 0.6 * sin(hit.z * 0.018 + hit.w * 2) - 0.3 * (noise(vec2(hit.z * 0.06, hit.w * 5)) - 0.5)) * wide
  return vec4(hit.x + 9 * ridge - 5 * smoothstep(4, 0, vein), hash(hit.w + 7) > 0.3 ? vein : 99, hit.z, 1)
})
// And how the moon and the mist light its bark, in place of how near it is.
const bark: Buffer = buffer({ size: [1100, 582], float: 16, filter: 'linear', once: true }, p => {
  const here = grown.at(p.cell)
  if (here.w < 0.5) return vec4(0, 99, 0, 0)
  const east = grown.at(vec2(p.cell + vec2(1, 0))).x
  const west = grown.at(vec2(p.cell - vec2(1, 0))).x
  const north = grown.at(vec2(p.cell + vec2(0, 1))).x
  const south = grown.at(vec2(p.cell - vec2(0, 1))).x
  const n = vec3(normalize(vec3(clamp(vec2(west - east, south - north), -12, 12), 4)))
  let hollow = 0
  for (let i = 0; i < 12; i++) {
    const other = grown.sample(vec2(p.uv + ((3 + 2 * i) * vec2(cos(i * 2.4), sin(i * 2.4))) / RANGE)).x
    hollow += clamp((other - here.x) / 60, 0, 0.16)
  }
  const key = max(dot(n, vec3(-0.75, 0.4, 0.5)), 0)
  const rim = pow(1 - n.z, 2) * max(-n.x, 0)
  return vec4((0.12 + 0.75 * key + 0.6 * rim) * clamp(1 - hollow, 0.1, 1), here.yzw)
})

// The woods behind, three rows of bare trees, one to a lane of the texture, worked out once.
const WOODS = vec2(1600, 900)
const woods: Buffer = buffer({ size: [1024, 512], float: 16, filter: 'linear', once: true }, p => {
  const q = vec2(p.uv * WOODS)
  let rows = vec3(0)
  for (let i = 0; i < 3; i++) {
    const wide = i < 0.5 ? 80 : i < 1.5 ? 160 : 320
    const home = floor(q.x / wide)
    let cover = 0
    for (let k = 0; k < 3; k++) {
      // Trees past the last one are the first ones again, so no seam shows.
      const c = mod(home + k - 1, 1600 / wide)
      const own = c + i * 31 + 3
      const x = q.x - (home + k - 0.5 + 0.5 * (hash(own) - 0.5)) * wide - (6 + 5 * i) * (2 * noise(vec2(q.y * 0.01, own * 7)) - 1)
      const r = (4 + 5 * i) * (0.7 + 0.6 * hash(own + 50)) * (1 - 0.6 * (q.y / 900)) * (1 + 0.8 * exp(-q.y / 40))
      cover = max(cover, smoothstep(1.5, -0.5, abs(x) - r))
      for (let j = 0; j < 9; j++) {
        // Boughs leave to either side, climb, and fork.
        const side = mod(j, 2) < 0.5 ? 1 : -1
        const out = x * side
        const long = wide * (0.35 + 0.5 * hash(own + j * 3))
        const t = out / long
        if (t > 0 && t < 1) {
          const rise = q.y - 230 - 75 * j - 40 * hash(own + j) - out * (0.35 + 0.5 * t) - 14 * (noise(vec2(out * 0.06, own + j * 5)) - 0.5) * (1 + i)
          const near = abs(abs(rise) - 0.24 * long * t * t)
          cover = max(cover, smoothstep(1.4, 0, near * 0.8 - r * 0.45 * (1 - t)))
        }
      }
    }
    if (i < 0.5) rows = vec3(cover, rows.yz)
    else if (i < 1.5) rows = vec3(rows.x, cover, rows.z)
    else rows = vec3(rows.xy, cover)
  }
  return vec4(rows, 1)
})

// Fur, lit and dark strand by strand, across and along the way it lies.
const tress = (across: number, along: number): number => {
  const bent = across + 7 * noise(vec2(across * 0.05 + 20, along * 0.05)) + 2.4 * noise(vec2(across * 0.2, along * 0.12 + 50))
  return clamp(1.5 * (0.6 * noise(vec2(bent / 2.4, along / 15)) + 0.4 * noise(vec2(bent / 6, along / 26 + 30))) - 0.25, 0, 1)
}
// The higher of two swells, grown together, and how much of it is the second one.
const swell = (a: number, b: number, soft: number): vec2 => {
  const w = clamp(0.5 + (0.5 * (b - a)) / soft, 0, 1)
  return vec2(mix(a, b, w) + soft * w * (1 - w), w)
}
// A limb between two joints, each x, y, how near it is and how thick: how near a spot of it
// is, how far past its edge, how far along, and how far to the side.
const tube = (q: vec2, a: vec4, b: vec4): vec4 => {
  const span = vec2(b.xy - a.xy)
  const from = vec2(q - a.xy)
  const long = max(length(span), 0.1)
  const t = clamp(dot(from, span) / (long * long), 0, 1)
  const away = length(vec2(from - span * t))
  const r = mix(a.w, b.w, t)
  return vec4(mix(a.z, b.z, t) + (away < r ? sqrt(r * r - away * away) : 4 * (r - away)), away - r, t * long, (from.y * span.x - from.x * span.y) / long)
}

// The stag stands side on, in units: x forward, y up from his hooves. He is 230 tall at the
// shoulder. His bones, joint to joint, the far legs first.
const BONES = table([
  [82, 150, -22, 17], [104, 96, -20, 8], [104, 96, -20, 8], [92, 50, -20, 5], [92, 50, -20, 5], [80, 36, -20, 6],
  [-66, 180, -20, 32], [-40, 136, -20, 20], [-40, 136, -20, 19], [-68, 86, -20, 8], [-68, 86, -20, 8], [-54, 0, -20, 5],
  [58, 186, 0, 42], [0, 180, 0, 37], [0, 180, 0, 37], [-56, 190, 0, 33], [-56, 190, 0, 33], [-88, 186, 0, 32],
  [54, 200, 14, 30], [64, 140, 20, 17], [64, 140, 20, 15], [68, 80, 20, 8], [68, 80, 20, 8], [66, 0, 20, 5],
  [-86, 190, 12, 32], [-62, 140, 20, 21], [-62, 140, 20, 19], [-98, 86, 20, 9], [-98, 86, 20, 9], [-84, 0, 20, 5],
  [-116, 200, 0, 8], [-128, 174, 0, 4],
])
const HIDE = vec2(420, 560)
const HIDE_AT = vec2(160, 0)
// All of him that keeps still, worked out once: how near it is, 1 for fur, how his strands
// fall, how pale he is.
const hull: Buffer = buffer({ size: [360, 480], float: 16, filter: 'nearest', once: true }, p => {
  const q = vec2(p.uv * HIDE - HIDE_AT)
  let rise = -400
  let edge = 99
  let leg = 0
  for (let i = 0; i < 16; i++) {
    const one = tube(q, BONES.at(i * 2), BONES.at(i * 2 + 1))
    if (one.y < 6) {
      const both = swell(rise, one.x, 10)
      const isBody = i > 5.5 && i < 8.5
      rise = both.x
      leg = mix(leg, isBody ? 0 : 1, both.y)
    }
    edge = min(edge, one.y)
  }
  const strand = tress(mix(q.y + 0.2 * q.x, q.x, leg), mix(-q.x, -q.y, leg))
  if (edge > 4 * strand * strand * smoothstep(60, 130, q.y)) return vec4(-400, 0, 0, 0)
  // Paler under the belly, inside the legs and at the rump.
  const pale = 0.35 + 0.35 * smoothstep(170, 140, q.y) * (1 - leg) + 0.4 * smoothstep(-100, -122, q.x)
  return vec4(rise + 4 * strand, 1, strand, pale)
})

// His head, joint to joint, in units of its own: x out to the side, y up, z along the
// muzzle. Skull, muzzle, jaw, brow, ear, then the beam of an antler and its tines.
const HEAD = table([
  [0, 6, -6, 17], [0, -8, 12, 15], [0, -8, 14, 13], [0, -34, 48, 8], [4, -14, 8, 11], [3, -38, 42, 6], [10, 8, 8, 8], [13, 0, 16, 6],
  [15, 8, -8, 4], [34, 15, -8, 9], [34, 15, -8, 9], [54, 18, -14, 1],
  [8, 18, -4, 8], [36, 44, -20, 6], [36, 44, -20, 6], [66, 88, -26, 5], [66, 88, -26, 5], [78, 140, -16, 4], [78, 140, -16, 4], [58, 196, 6, 1],
  [11, 26, -6, 5], [20, 38, 26, 4], [20, 38, 26, 4], [26, 66, 40, 1], [52, 70, -24, 5], [44, 112, 12, 1],
  [70, 98, -26, 4], [106, 126, -20, 1], [76, 128, -18, 4], [116, 170, -26, 1], [78, 140, -14, 4], [92, 206, -14, 1],
])
const nape = (): vec2 => {
  const watch = mind.at(vec2(WATCH, 0))
  return vec2(126 + 8 * watch.x, 318 + 10 * watch.y + 8 * watch.z + 1.6 * sin(time * 1.3))
}
// Every joint of his head where it is now. Row 0 holds where a bone starts, row 1 where it
// ends, his left and right side in turn.
const pose: Buffer = buffer({ size: [32, 2], float: 32, filter: 'nearest' }, p => {
  const watch = mind.at(vec2(WATCH, 0))
  const one = HEAD.at(floor(p.cell.x / 2) * 2 + p.cell.y)
  const side = mod(p.cell.x, 2) < 0.5 ? 1 : -1
  const yaw = 0.2 + 0.8 * watch.x
  const nod = 0.35 * watch.y + 0.25 * watch.z + 0.05
  const y = one.y * cos(nod) + one.z * sin(nod)
  const z = one.z * cos(nod) - one.y * sin(nod)
  return vec4(vec3(one.x * side * cos(yaw) + z * sin(yaw), y, z * cos(yaw) - one.x * side * sin(yaw) + 40) + vec3(nape(), 0), one.w)
})
// All of him as he is now. What each spot is made of: 1 fur, 2 antler, 3 eye.
const pelt: Buffer = buffer({ size: [360, 480], float: 16, filter: 'linear' }, p => {
  const q = vec2(p.uv * HIDE - HIDE_AT)
  const breath = 0.8 * sin(time * 1.3) * smoothstep(120, 170, q.y)
  let drawn = hull.at(vec2(floor(vec2(p.cell + vec2(0, breath)))))
  if (q.y < 140 || q.x < 0) return drawn
  const head = nape()
  // His neck, and the mane that hangs from his throat.
  const neck = tube(q, vec4(56, 202, 0, 34), vec4(head.x - 6, head.y - 8, 14, 14))
  const mane = tube(q, vec4(78, 184, 12, 28), vec4(head.x - 14, head.y - 40, 22, 9))
  const both = swell(neck.x, mane.x, 12)
  const past = joined(neck.y, mane.y, 10)
  if (past < 14) {
    const lock = tress(q.x * 0.9 + 0.3 * q.y + 90, 0.8 * q.x - q.y)
    // Short along his crest, long under his throat.
    if (past < (5 + 9 * both.y) * lock * lock) {
      const grownIn = swell(drawn.x, both.x, 14)
      drawn = vec4(grownIn.x + 5 * lock, 1, lock, 0.3 + 0.35 * both.y)
    }
  }
  if (length(vec2(q - head - vec2(0, 80))) > 150) return drawn
  let top = vec4(-99, 0, 0, 0)
  for (let i = 0; i < 32; i++) {
    const one = tube(q, pose.at(vec2(i, 0)), pose.at(vec2(i, 1)))
    if (one.y < 0) {
      const grownIn = swell(top.x, one.x, i < 7.5 ? 7 : 1)
      if (one.x > top.x) top = vec4(grownIn.x, i < 11.5 ? 1 : 2, one.z, i)
      else top = vec4(grownIn.x, top.yzw)
    }
  }
  if (top.y > 0.5 && top.x > drawn.x) {
    const isHorn = top.y > 1.5
    const strand = isHorn ? noise(vec2(top.z * 0.12, top.w * 7 + q.x * 0.6)) : tress(q.x + 50, q.y)
    // His muzzle is dark, his brow and the inside of his ears are pale.
    const pale = isHorn ? clamp((q.y - head.y) / 200, 0, 1) : top.w > 7.5 ? 0.55 : 0.5 - 0.3 * smoothstep(-16, -34, q.y - head.y)
    drawn = vec4(top.x + 2 * strand, top.y, strand, pale)
  }
  for (let i = 0; i < 2; i++) {
    const eye = pose.at(vec2(6 + i, 1))
    const from = length(vec2((q - eye.xy - vec2(i < 0.5 ? 2 : -2, 1)) / vec2(1.5, 1)))
    if (from < 3.4 && eye.z + 12 > drawn.x - 6) drawn = vec4(drawn.x, 3, from / 3.4, 1)
  }
  return drawn
})
const stag: Buffer = buffer({ size: [360, 480], float: 16, filter: 'linear' }, p => {
  const here = pelt.at(p.cell)
  if (here.y < 0.5) return vec4(0)
  if (here.y > 2.5) return vec4(vec3(mix(vec3(1), SAP, here.z)) * 1.2, 1)
  const east = pelt.at(vec2(p.cell + vec2(1, 0))).x - here.x
  const west = here.x - pelt.at(vec2(p.cell - vec2(1, 0))).x
  const north = pelt.at(vec2(p.cell + vec2(0, 1))).x - here.x
  const south = here.x - pelt.at(vec2(p.cell - vec2(0, 1))).x
  // Across an edge the smaller step is the one that stays on him.
  const slope = vec2(abs(east) < abs(west) ? east : west, abs(north) < abs(south) ? north : south)
  const n = vec3(normalize(vec3(-slope / 1.17, 1.1)))
  // The tree lights him from the front, the moon only his outline from behind.
  const key = pow(max(dot(n, vec3(0.85, 0.15, 0.3)), 0), 1.5)
  const rim = pow(1 - n.z, 2) * max(0.3 + 0.7 * n.y - 0.4 * n.x, 0)
  const isHorn = here.y > 1.5
  const coat = isHorn ? 0.5 + 0.5 * here.z : (0.25 + 1.1 * here.z) * (0.4 + here.w)
  const glow = isHorn ? here.w * here.w * here.w * (0.5 + 0.6 * here.z) : 0
  const fill = 0.06 + 0.12 * max(n.y, 0)
  const lit = clamp((fill + 0.85 * key) * coat + 1.1 * rim * (0.35 + here.z) + glow, 0.03, 1)
  const color = vec3(mix(vec3(mix(DUSK, SAP, clamp(0.1 + key * 1.6 + glow, 0, 1))), MOON, clamp(rim * 1.5, 0, 0.9)))
  return vec4(color * (0.08 + 1.05 * lit), lit)
})

// Lights that drift between the trees, one more for each subagent: where each is, how bright.
const wisps: Buffer = buffer({ size: [8, 1], float: 32, filter: 'nearest' }, p => {
  const i = p.cell.x
  const side = mod(i, 2) < 0.5 ? laneRight() - 60 : laneLeft() + 40
  return vec4(
    side + 150 * sin(time * (0.2 + 0.02 * i) + i * 2.4),
    size.y * (0.4 + 0.15 * sin(time * (0.18 + 0.012 * i) + i * 4.5)),
    clamp(now.agents + 2 - i, 0, 1) * (0.75 + 0.25 * sin(time * 1.6 + i * 2)),
    1,
  )
})

// All that stands behind the water: the mist, the moon, the woods, the tree and what hangs
// from it.
const far: Buffer = buffer({ size: [1200, 574], float: 16, filter: 'linear' }, p => {
  const q = vec2(p.uv * size)
  const zoom = big()
  const night = mind.at(vec2(NIGHT, 0))
  const flow = mind.at(vec2(WATCH, 0)).w
  const high = q.y / size.y
  const g = vec2((q - trunkAt()) / zoom)
  const m = vec2((q - stagAt()) / zoom - vec2(70, 520))

  // Mist, lit by the moon on one side and by the tree on the other.
  const veil = noise(vec2(q.x * 0.006 + time * 0.05, q.y * 0.016)) * 0.6 + noise(vec2(q.x * 0.017 - time * 0.04, q.y * 0.045 + 30)) * 0.4
  const halo = exp(-max(length(m) - 120, 0) / 170)
  const aura = exp(-length(vec2(g - vec2(0, 260))) / 330)
  const low = exp(-abs(high - 0.17) * (9 - 3 * now.fill))
  const air = clamp(0.05 + 0.5 * halo + 0.5 * aura * (0.8 + 0.2 * sin(flow * 1.2)) + 0.5 * low * (0.4 + veil), 0, 1) * (0.45 + 0.9 * veil)
  const hue = vec3(mix(vec3(mix(DUSK, MIST, clamp(1.3 * air + 0.4 * low, 0, 1))), MOON, 0.5 * halo * halo))
  let drawn = vec4(hue * (0.06 + 0.95 * air), air)
  if (length(m) < 126) {
    const crater = noise(vec2(m * 0.05 + 50)) * 0.6 + noise(vec2(m * 0.16)) * 0.4
    const face = (0.5 + 0.65 * crater) * (1 - 0.3 * smoothstep(80, 126, length(m)))
    drawn = vec4(MOON * face, clamp(face, 0.1, 1))
  }

  // The rows of trees, each nearer one darker, with mist between them.
  for (let i = 0; i < 3; i++) {
    // The nearest row leaves a gap where the stag's antlers stand against the moon.
    const seen = woods.sample(vec2(fract(((q.x - stagAt().x) / zoom + night.z * (0.6 + i) + 612 * i) / WOODS.x), q.y / zoom / WOODS.y))
    // Its light swallows the thin boughs in front of it.
    const cover = (i < 0.5 ? seen.x : i < 1.5 ? seen.y : seen.z) * (1 - 0.8 * smoothstep(170, 90, length(m)))
    const lit = air * (0.6 - 0.2 * i) + 0.02
    drawn = vec4(mix(drawn, vec4(hue * (0.04 + 0.7 * lit), lit), cover * (0.6 + 0.2 * i)))
  }

  // The great tree. Sap runs from its roots to its boughs, and a tool call sends a wave of it
  // all the way out.
  const into = vec2((g + RANGE_AT) / RANGE)
  if (into.x > 0 && into.x < 1 && into.y > 0 && into.y < 1) {
    const here = bark.sample(into)
    if (here.w > 0.5) {
      const run = noise(vec2(here.z * 0.016 - flow * 1.2, here.y * 0.05 + 9))
      const front = night.y * 700 - abs(here.z - 200)
      const surge = smoothstep(0, 120, front) * exp(-max(front, 0) / 400)
      const heat = smoothstep(5, 0.5, here.y) * (0.25 + 1.5 * run * run + 1.4 * surge)
      const spill = exp(-here.y / 11) * (0.25 + 0.8 * run + 1.5 * surge)
      const lit = clamp(here.x * (0.3 + 0.5 * halo + 0.5 * veil * low) + (0.15 + here.x) * spill, 0.03, 1)
      drawn = vec4(vec3(mix(BARK, SAP, clamp(1.5 * spill, 0, 1))) * (0.05 + lit), lit)
      if (heat > lit) drawn = vec4(vec3(mix(SAP, vec3(0.9, 1, 1), clamp(heat - 0.5, 0, 1))) * (0.15 + heat), clamp(heat, 0, 1))
    }
  }

  // Its lights hang down across the whole wood, in two rows, and sway.
  const down = (size.y - q.y) / zoom
  for (let i = 0; i < 2; i++) {
    const wide = 44 - 14 * i
    const sway = (16 * sin(time * 0.6 + q.x * 0.004 + i) + 5 * sin(time * 1.5 + q.x * 0.02 + down * 0.01)) * pow(down / 400, 1.5)
    const x = q.x / zoom + sway + 50 * i + night.z * (2 + i)
    const c = floor(x / wide)
    const own = hash(c + i * 57)
    // They part in front of the moon.
    const long = (420 * smoothstep(0.35, 0.8, noise(vec2(c * wide * 0.02, i * 9 + 8))) * (0.5 + 0.5 * own) + 100 * own) * (1 - 0.8 * smoothstep(210, 120, abs(m.x)))
    if (down < long) {
      const t = down / long
      const off = x - (c + 0.35 + 0.3 * hash(c + 9)) * wide - 5 * sin(down * 0.02 + own * 20)
      // Slim leaves droop to either side in turn.
      const leaf = fract(down / 14 + own * 9 + (off > 0 ? 0.5 : 0))
      const isLeaf = abs(abs(off) - 9 * leaf * (1 - 0.5 * t)) < 1.7 * (1 - leaf) + 0.6
      if (isLeaf || abs(off) < 0.8) {
        const run = noise(vec2(down * 0.02 - flow * 1.1, c * 3.7))
        const lit = clamp((0.08 + 0.35 * t * t + 1.2 * run * run * t) * (0.6 + 0.4 * i), 0.03, 1)
        const color = vec3(hash(c * 5 + i) < 0.06 * now.broken ? RED : mix(SAP, BLOOM, smoothstep(0.7, 0.8, hash(c * 3 + i))))
        drawn = vec4(color * (0.1 + 1.1 * lit), lit)
      }
    }
  }
  return drawn
})

// Everything in light and shade, six samples a character: the color, and how dense a
// character it asks for.
const solid: Buffer = buffer({ size: [1464, 702], float: 16, filter: 'mipmap' }, p => {
  const q = vec2(((p.cell + 0.5) * cellSize()) / vec2(2, 3))
  if (q.x > size.x + 40 || q.y > size.y + 40) return vec4(0)
  const zoom = big()
  const strike = mind.at(vec2(STRIKE, 0))
  const shore = shoreAt()

  // Still water gives it all back upside down, broken by ripples that widen toward the viewer.
  const near = clamp(1 - q.y / shore, 0, 1)
  const isWet = q.y < shore
  const foot = vec2(stagAt() + vec2(0, 40) * zoom)
  const ring = length(vec2((q.x - foot.x) / 1.4, (q.y - foot.y) * 4)) / zoom
  const hit = length(vec2(q.x - strike.x, (q.y - min(strike.y, shore * 0.6)) * 4)) / zoom
  const wave = strike.z < 2.4 ? sin((hit - 260 * strike.z) * 0.09) * exp(-abs(hit - 260 * strike.z) / 50 - strike.z) : 0
  const ripple = isWet ? (noise(vec2((q.x * 0.03) / (0.3 + near), (q.y * 0.4) / (0.3 + near) + time * 0.7)) - 0.5) * (3 + 30 * near) + 6 * sin(ring * 0.13 - time * 1.6) * exp(-ring / 110) + 40 * wave : 0
  const seen = vec2(q.x + ripple, isWet ? 2 * shore - q.y + 0.6 * ripple : q.y)
  let drawn = far.sample(vec2(seen / size))
  if (isWet) {
    const glint = smoothstep(0.62, 0.8, noise(vec2((q.x * 0.02) / (0.3 + near), (q.y * 0.5) / (0.3 + near) - time * 0.5)))
    const lit = drawn.w * (0.75 - 0.4 * near) + 0.12 * glint + 0.8 * max(wave, 0) + 0.3 * smoothstep(4, 0, shore - q.y)
    drawn = vec4(drawn.rgb * (0.75 - 0.35 * near) + SAP * (0.12 * glint + 0.8 * max(wave, 0) + 0.12 * smoothstep(4, 0, shore - q.y)), clamp(lit, 0.03, 1))
  }

  // The stag, wading, and his reflection.
  const isUnder = q.y < foot.y
  const him = vec2(q.x + (isUnder ? ripple * 0.7 : 0), isUnder ? 2 * foot.y - q.y : q.y)
  const body = vec2(((him - stagAt()) / (TALL * zoom) + HIDE_AT) / HIDE)
  if (body.x > 0 && body.x < 1 && body.y > 0 && body.y < 1) {
    const one = stag.sample(body)
    if (one.w > 0.025) drawn = isUnder ? vec4(one * 0.55) : one
  }

  let glow = 0
  for (let i = 0; i < 8; i++) {
    const one = wisps.at(vec2(i, 0))
    const from = length(vec2(seen - one.xy)) / zoom
    glow = max(glow, one.z * (smoothstep(6, 2, from) + 0.35 * exp(-from / 14)))
  }
  if (glow > 0.03) drawn = vec4(drawn.rgb + vec3(0.7, 1, 0.5) * glow, clamp(drawn.w + glow, 0, 1))

  // Spores on the air, one to a patch of it.
  const air = vec2((seen + vec2(16 * time + 14 * sin(time * 0.5 + q.y * 0.012), 13 * time)) / (70 * zoom))
  const c = vec2(floor(air))
  const deal = vec2(speckle(c), speckle(vec2(c.yx + 40)))
  const spore = smoothstep(0.035, 0.01, length(vec2(air - c - 0.15 - deal * 0.7))) * (deal.x > 0.5 ? 0.5 + 0.4 * sin(time * 1.5 + deal.y * 40) : 0)
  if (spore > drawn.w) drawn = vec4(MOON * spore, spore)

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
  const glow = vec3(solid.sample(uv, 2).rgb * 0.12 + solid.sample(uv, 4.5).rgb * 0.25)
  // The light and shade behind the characters give a body its weight.
  const shade = vec3(solid.sample(uv, 0.4).rgb * 0.5)
  const ink = 0.85 * letter(vec2(p.point / cellSize() - cell), drawn.w, p.px)
  return vec4(vec3(0.05, 0.06, 0.1) + shade + glow + drawn.rgb * ink, 1)
})

export default shader({ fps: 60, passes: [font, inks, room, grit, grown, bark, woods, hull, mind, pose, pelt, stag, wisps, far, solid, cells, show] })
