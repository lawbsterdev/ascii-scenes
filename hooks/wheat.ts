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

const MOON = vec3(1, 0.93, 0.78)
const NIGHT = vec3(0.4, 0.46, 0.56)
const CLOUD = vec3(0.66, 0.68, 0.76)
const GREEN_STEM = vec3(0.42, 0.56, 0.3)
const GREEN_EAR = vec3(0.66, 0.82, 0.36)
const RIPE_STEM = vec3(0.72, 0.54, 0.24)
const RIPE_EAR = vec3(1, 0.78, 0.32)
const POPPY = vec3(1, 0.2, 0.17)
const AMBER = vec3(1, 0.7, 0.24)
const SACK = vec3(0.86, 0.74, 0.52)
const COAT = vec3(0.6, 0.46, 0.4)
const CROW = vec3(0.58, 0.64, 0.76)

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

// Everything that stands in the field grows with the window.
const grown = (): number => clamp(size.y / 880, 0.75, 1.6)

const horizon = (): number => size.y * 0.42
const moonAt = (): vec2 => vec2(laneLeft() + 34, size.y * 0.83)
const TOWARD_MOON = vec3(-0.52, 0.66, 0.54)

// The wind a tool call sets off, the last beat, 1 once it exists, how far the mill has turned.
const breeze: Buffer = buffer({ size: [1, 1], float: 32, filter: 'nearest' }, () => {
  const was = breeze.at(vec2(0, 0))
  if (was.z < 0.5) return vec4(0, now.beat, 1, 0.4)
  const wind = min(max(was.x - dt * 0.35, 0) + abs(now.beat - was.y) * 0.7, 1)
  return vec4(wind, now.beat, 1, was.w + min(dt, 0.05) * (0.6 + 0.4 * now.busy + 0.8 * wind) * (1 - 0.5 * now.waiting))
})

// How far the wheat leans at each spot, and how fast it is moving: a field of springs.
const lean: Buffer = buffer({ scale: 1 / 14, float: 16, filter: 'linear' }, p => {
  const q = p.point
  const was = lean.at(p.cell)
  const step = min(dt, 0.04)

  // It always blows, harder while Claude works, softer while it waits for an answer. Gusts
  // roll over the field, and the stalks shiver in them.
  const strength = (0.62 + 0.25 * now.busy + 0.4 * breeze.at(vec2(0, 0)).x) * (1 - 0.5 * now.waiting)
  const gust = smoothstep(0.25, 0.75, noise(vec2(q.x * 0.0042 - time * 0.5, q.y * 0.011 + time * 0.07)))
  const shiver = sin(q.x * 0.045 - time * 2.6 + 3 * sin(q.y * 0.03))
  const wanted = strength * (0.1 + 0.9 * gust + 0.14 * shiver * (0.4 + gust))

  const speed = was.y + ((wanted - was.x) * 24 - was.y * 5.5) * step
  return vec4(clamp(was.x + speed * step, -2, 2), clamp(speed, -20, 20), 0, 1)
})
const leanAt = (at: vec2): number => lean.sample(vec2(at / size)).x

// The nearer of `best` and a tapered limb between two points: the surface's lean across
// and up, its nearness, and `kind` plus how far along.
const limb = (q: vec2, a: vec4, b: vec4, kind: number, best: vec4): vec4 => {
  const span = vec2(b.xy - a.xy)
  const from = vec2(q - a.xy)
  const t = clamp(dot(from, span) / max(dot(span, span), 0.01), 0, 1)
  const off = vec2(from - span * t)
  const away = length(off)
  const r = mix(a.w, b.w, t)
  const depth = mix(a.z, b.z, t) + sqrt(max(r * r - away * away, 0))
  return away > r || depth < best.z ? best : vec4(off / r, depth, kind + t * 0.9)
}
const moonlit = (tilt: vec2): number =>
  max(dot(vec3(tilt, sqrt(max(1 - dot(tilt, tilt), 0))), TOWARD_MOON), 0)

// One stalk of wheat, drawn once for the whole field: how lit it is, how much of an ear
// it is, and whether it is there. 40 points wide and 215 tall.
const STALK = vec2(40, 215)
const stalk: Buffer = buffer({ size: [80, 322], float: 16, filter: 'linear', once: true }, p => {
  const q = vec2(((p.cell + 0.5) / vec2(80, 322)) * STALK - vec2(20, 0))
  const x = q.x - 2.4 * sin(q.y * 0.017)
  let out = vec4(0)
  for (let i = 0; i < 3; i++) {
    const side = i === 1 ? -1 : 1
    const along = x * side
    const middle = 34 + i * 34 + along * 3.4 - along * along * 0.15
    const wide = 5.2 * sin(PI * clamp(along / 19 + 0.12, 0, 1))
    if (along > 0 && along < 18 && abs(q.y - middle) < wide) {
      out = vec4(q.y > middle ? 0.62 : 0.26, 0, 0, 1)
    }
  }
  if (abs(x) < 1.7 && q.y < 150) out = vec4(0.62 - 0.22 * x, 0, 0, 1)
  // Long bristles fan out of the ear.
  const rise = q.y - 126
  if (rise > 14 && q.y < 213 - abs(x) * 0.9) {
    const spread = abs(x) / rise
    const nearest = abs(fract(spread * 13) - 0.5) / 13
    if (spread < 0.21 && nearest * rise < 0.6) out = vec4(0.34, 0.85, 0, 1)
  }
  // Grains, plump and overlapping, up both sides of the ear.
  for (let i = 0; i < 16; i++) {
    const side = mod(i, 2) < 1 ? 1 : -1
    const row = floor(i / 2)
    const big = 1 - 0.055 * row
    const from = vec2(x - side * 3.9 * big, q.y - 140 - i * 3.9)
    const turned = vec2(vec2(from.x * 0.94 - from.y * 0.34 * side, from.y * 0.94 + from.x * 0.34 * side) / vec2(4.3 * big, 7.4 * big))
    if (dot(turned, turned) < 1) {
      const crease = 1 - 0.45 * smoothstep(0.28, 0.05, abs(turned.x + 0.1 * side))
      out = vec4((0.14 + 0.95 * moonlit(turned)) * crease, 1, 0, 1)
    }
  }
  return out
})

// A crow in four stages of a wing beat, one above the other.
const BIRD = vec2(112, 84)
const crow: Buffer = buffer({ size: [112, 336], float: 16, filter: 'linear' }, p => {
  const row = floor(p.cell.y / 84)
  const q = vec2(vec2(p.cell.x + 0.5, p.cell.y - row * 84 + 0.5) - BIRD * 0.5)
  const turn = time * 6.4 + row * PI * 0.5
  const flap = sin(turn)
  const fold = 0.5 + 0.5 * cos(turn)
  let hit = vec4(0, 0, -999, 0)
  hit = limb(q, vec4(-15, -1, 0, 4), vec4(13, 1, 0, 7), 1, hit)
  hit = limb(q, vec4(17, 4, 1, 5.4), vec4(20, 5, 1, 5), 1, hit)
  hit = limb(q, vec4(23, 5, 1, 2.6), vec4(33, 2.5, 1, 0.6), 2, hit)
  for (let i = 0; i < 3; i++) hit = limb(q, vec4(-14, -1, -1, 3), vec4(-37, -5 + i * 4, -1, 2.2), 1, hit)
  for (let i = 0; i < 2; i++) {
    // The far wing first, a little behind and dimmer.
    const isNear = i > 0.5
    const z = isNear ? 9 : -9
    const lift = flap * 30 - (isNear ? 3 : -3)
    const wrist = vec4(9 - 5 * fold + (isNear ? 0 : 5), 3 + lift * 0.62, z, 4.6)
    hit = limb(q, vec4(6, 3, z * 0.5, 6), wrist, isNear ? 1 : 3, hit)
    for (let k = 0; k < 5; k++) {
      const tip = vec4(wrist.x + 7 - k * 9.5, wrist.y + lift * (0.62 - 0.12 * k) - 2 - k * 1.5, z, 1.3)
      hit = limb(q, vec4(mix(wrist.x, 0, k * 0.2), mix(wrist.y, 3, k * 0.2), z, 4.4), tip, isNear ? 1 : 3, hit)
    }
  }
  if (hit.z < -900) return vec4(0)
  if (length(vec2(q - vec2(20.5, 6.4))) < 1.5) return vec4(AMBER, 1)
  const kind = floor(hit.w)
  const barb = 0.65 + 0.5 * abs(sin(q.x * 0.9 + q.y * 0.5))
  const key = moonlit(hit.xy)
  const lit = (0.12 + 1.1 * key * key) * barb * (kind === 3 ? 0.55 : 1)
  return inked(kind === 2 ? vec3(0.8, 0.78, 0.7) : CROW, lit)
})

// The scarecrow, from the foot of its pole. Its head turns slowly, as if it looked out over
// the field.
const GUARD = vec2(212, 276)
// How much larger than its picture it stands, and where.
const tall = (): number => 1.45 * grown()
const guardAt = (): vec2 => vec2(laneRight() + 24, horizon() * 0.36)
const guard: Buffer = buffer({ size: [212, 276], float: 16, filter: 'linear' }, p => {
  const q = vec2(p.cell + 0.5 - vec2(106, 0))
  const foot = guardAt()
  const bent = leanAt(vec2(foot + vec2(0, 200)))
  const look = 0.8 * sin(time * 0.17) * sin(time * 0.071 + 1)
  const tilt = 0.07 * sin(time * 0.6) + 0.1 * look
  const flutter = bent * 16

  let color = vec3(0)
  let lit = 0
  let hit = vec4(0, 0, -999, 0)
  hit = limb(q, vec4(0, 0, 0, 4.4), vec4(0, 196, 0, 4), 1, hit)
  hit = limb(q, vec4(-84, 170, 0, 3.4), vec4(84, 175, 0, 3.4), 1, hit)
  for (let i = 0; i < 8; i++) {
    // Straw for hands.
    const side = i < 3.5 ? -1 : 1
    const k = mod(i, 4)
    const sway = 4 * sin(time * 1.7 + i) + flutter * 0.4
    hit = limb(q, vec4(76 * side, 172, 1, 2.4), vec4((94 + 5 * sin(i * 2.4)) * side + sway * 0.4, 186 - k * 11 + sway, 1, 0.8), 2, hit)
  }
  if (hit.z > -900) {
    const isStraw = hit.w > 1.95
    color = isStraw ? RIPE_EAR : vec3(0.56, 0.47, 0.38)
    lit = (0.14 + 0.8 * moonlit(hit.xy)) * (0.7 + 0.45 * speckle(vec2(q.x * 0.9, q.y * 0.16)))
  }

  // The coat, its folds and its torn hem blowing about.
  const fall = 180 - q.y
  const blow = flutter * fall * 0.011 + 0.035 * fall * sin(time * 2.1 + fall * 0.035)
  const cx = q.x - blow
  const wide = 25 + fall * 0.2
  const hem = 128 + 9 * sin(cx * 0.42 + 1) + 6 * sin(cx * 0.93)
  const isTorso = fall > 0 && fall < hem && abs(cx) < wide
  const arm = abs(q.x)
  const cuff = 25 + 9 * sin(arm * 0.15 + 2) + 6 * sin(arm * 0.5 + time * 2) + flutter * 0.25
  const isSleeve = arm > 16 && arm < 74 && fall > -1 && fall < cuff
  if (isTorso || isSleeve) {
    const fold = isTorso ? sin(cx * 0.34 + fall * 0.02 + 1.5 * sin(fall * 0.03)) : sin(q.x * 0.36 + time)
    const across = isTorso ? (cx / wide) * 0.75 + 0.32 * fold : 0.4 * fold
    const isPatch = isTorso && abs(cx - 10) < 9 && abs(fall - 78) < 11
    const weave = 0.75 + 0.4 * speckle(vec2(q.x * 0.5, q.y * 0.5))
    lit = (0.07 + 0.85 * moonlit(vec2(across, isTorso ? 0.12 : 0.45 - fall * 0.03))) * weave
    if (isTorso && abs(cx) < 1.6) lit = lit * 0.35
    color = isPatch ? vec3(0.4, 0.55, 0.62) : COAT
  }

  // The sack for a head, stitched shut.
  const inHead = vec2(q - vec2(4 * look, 205))
  const turned = vec2(inHead.x * cos(tilt) + inHead.y * sin(tilt), inHead.y * cos(tilt) - inHead.x * sin(tilt))
  const round = vec2(turned / vec2(25, 28))
  if (dot(round, round) < 1) {
    const weave = 0.72 + 0.4 * speckle(vec2(turned.x * 0.55 + 30, turned.y * 0.5))
    const crease = 0.8 + 0.2 * sin(turned.y * 0.8 + 2 * sin(turned.x * 0.3))
    lit = (0.22 + 1.05 * moonlit(round)) * weave * crease
    color = SACK
    const apart = abs(turned.x - 6 * look) - 10
    const inEye = vec2(apart, turned.y - 3 + 0.4 * apart)
    const isEye = length(vec2(inEye / vec2(6, 4.4))) < 1
    // Hollows around the eyes, so they read from across the room.
    if (length(vec2(inEye / vec2(9, 8))) < 1) lit = lit * 0.25
    const grin = turned.y + 12 - 0.03 * (turned.x - 5 * look) * (turned.x - 5 * look)
    const isStitch = abs(grin) < 3.6 && abs(fract(turned.x / 4.6) - 0.5) < 0.17
    if (isEye) {
      // They burn while Claude waits for an answer.
      const burn = clamp(0.2 + now.waiting * (0.7 + 0.3 * sin(time * 3)), 0, 1)
      color = AMBER
      lit = burn
    } else if ((abs(grin) < 1.1 || isStitch) && abs(turned.x - 5 * look) < 16) {
      lit = 0.04
    }
  }
  const brim = vec2(vec2(turned.x, turned.y - 17 + 0.1 * turned.x) / vec2(42, 6.5))
  const crown = turned.y - 19
  const taper = 22 - crown * 0.2 + 2 * sin(crown * 0.3)
  const isCrown = crown > 0 && crown < 32 + 3 * sin(turned.x * 0.3) && abs(turned.x - crown * 0.16) < taper
  if (dot(brim, brim) < 1 || isCrown) {
    const isBand = isCrown && crown < 8
    const across = isCrown ? (turned.x - crown * 0.16) / taper : turned.x / 60
    lit = (0.07 + 0.8 * moonlit(vec2(across, isCrown ? 0.1 : 0.55))) * (0.7 + 0.45 * speckle(vec2(q.x * 0.7, q.y * 0.35)))
    color = isBand ? vec3(0.75, 0.22, 0.18) : vec3(0.58, 0.5, 0.42)
  }
  return lit > 0 ? inked(color, lit) : vec4(0)
})

// The mill on the hill. It turns with the wind, and its window is lit while Claude works.
const MILL = vec2(210, 232)
const mill: Buffer = buffer({ size: [210, 232], float: 16, filter: 'linear' }, p => {
  const q = vec2(p.cell + 0.5 - vec2(105, 0))
  let out = vec4(0)
  const wide = 27 - q.y * 0.1
  if (q.y < 118 && abs(q.x) < wide) {
    const course = floor(q.y / 6)
    const joint = abs(fract((q.x + mod(course, 2) * 6) / 12) - 0.5) > 0.42 || fract(q.y / 6) < 0.2
    const stone = 0.75 + 0.4 * speckle(vec2(floor((q.x + mod(course, 2) * 6) / 12) + 20, course))
    out = inked(vec3(0.62, 0.62, 0.66), (0.14 + 1.1 * moonlit(vec2(q.x / wide, 0.1))) * stone * (joint ? 0.45 : 1))
    if (abs(q.x - 4) < 4.5 && abs(q.y - 66) < 7) {
      const pane = abs(q.x - 4) < 0.8 || abs(q.y - 66) < 0.8
      out = inked(AMBER, pane ? 0.12 : 0.18 + 0.82 * now.busy)
    }
  }
  const cap = vec2(q.x / 19, (q.y - 116) / 21)
  if (cap.y > 0 && dot(cap, cap) < 1) out = inked(vec3(0.6, 0.42, 0.36), 0.08 + 0.85 * moonlit(cap))
  const from = vec2(q - vec2(0, 124))
  const turn = breeze.at(vec2(0, 0)).w
  for (let i = 0; i < 4; i++) {
    const a = turn + i * PI * 0.5
    const along = from.x * cos(a) + from.y * sin(a)
    const across = from.y * cos(a) - from.x * sin(a)
    if (along > 0 && along < 100) {
      const isSpar = abs(across) < 1.6
      const isSail = along > 18 && across > 0 && across < 17
      const isLath = isSail && (fract(along / 9) < 0.24 || across > 15.2 || abs(across - 8) < 0.8)
      if (isSpar || isLath) out = inked(SACK, isSpar ? 0.75 : 0.6)
      else if (isSail) out = inked(SACK, 0.24)
    }
  }
  if (length(from) < 5) out = inked(SACK, 0.7)
  return out
})

// Where each error's poppy grows: its lane, its x in the lane, its share of the height.
const POPPIES = table([[1, 104, 0.2], [-1, -70, 0.18], [1, -72, 0.14], [-1, 66, 0.23], [1, 44, 0.09], [-1, -8, 0.08]])

const over = (behind: vec4, top: vec4): vec4 => (top.w > 0.035 ? top : behind)

// How thick the clouds are, billow upon billow.
const billow = (p: vec2): number =>
  0.5 * noise(p) + 0.27 * noise(vec2(p * 2.03 + 17)) + 0.15 * noise(vec2(p * 4.1 + 31)) + 0.08 * noise(vec2(p * 8.3 + 53))

const LAYERS = 12

// The field in light and shade, six samples a character: its color, and how dense a
// character it asks for.
const solid: Buffer = buffer({ size: [1464, 702], float: 16, filter: 'mipmap' }, p => {
  const q = vec2(((p.cell + 0.5) * cellSize()) / vec2(2, 3))
  if (q.x > size.x + 40 || q.y > size.y + 40) return vec4(0)
  const grain = speckle(vec2(q / CELL))
  const edge = horizon()
  let drawn = vec4(0)

  if (q.y > edge - 30) {
    const high = clamp((q.y - edge) / (size.y - edge), 0, 1)
    const moon = moonAt()
    const toMoon = vec2(q - moon)
    const far = length(toMoon)
    const shine = exp(-far / 210)

    // Night air, and stars that breathe slowly.
    const air = (0.05 + 0.1 * (1 - high) + 0.3 * shine) * (0.6 + 0.7 * grain)
    drawn = vec4(NIGHT * (0.12 + 0.8 * air), air)
    const seed = speckle(vec2(q / vec2(CW * 2, CH * 2)))
    const star = speckle(vec2(q / CELL + 61))
    if (seed > 0.93 && star > 0.72) drawn = vec4(vec3(0.85, 0.9, 1) * (0.45 + 0.4 * sin(time * 0.8 + seed * 900)), 0.5)

    const face = vec2(toMoon / (58 * grown()))
    const r = dot(face, face)
    if (r < 1) {
      const up = sqrt(1 - r)
      const sea = noise(vec2(toMoon * 0.045 + 40)) * 0.6 + noise(vec2(toMoon * 0.12 + 70)) * 0.4
      let pit = 0
      for (let i = 0; i < 6; i++) {
        const from = vec2(face - 1.1 * (vec2(hash(i + 3), hash(i + 12)) - 0.5))
        const rim = length(from) / (0.09 + 0.13 * hash(i + 21))
        pit += rim < 1 ? -0.2 - 0.2 * from.x : rim < 1.3 ? 0.18 : 0
      }
      drawn = inked(MOON, clamp((0.35 + 0.75 * up) * (0.55 + 0.7 * smoothstep(0.35, 0.65, sea)) + pit, 0.1, 1))
    }

    // Clouds, wider apart overhead than at the horizon, and lit from the moon's side.
    const near = 0.34 + 0.9 * high
    const at = vec2((q.x - size.x * 0.5) * 0.0105 / near + time * 0.05 + 60, (q.y - edge) * 0.03 / near + 20)
    const thick = billow(at)
    const toward = vec2(normalize(vec2(moon - q + 0.01)) * vec2(0.55, 0.9))
    const body = smoothstep(0.47, 0.6, thick + 0.05 * (1 - high))
    if (body > 0.04) {
      const lift = clamp((thick - billow(vec2(at + toward))) * 4.2 + 0.36, 0, 1)
      const silver = (1 - body) * 0.7 * shine
      const lit = clamp((0.1 + 0.62 * lift * lift + 0.55 * shine * lift + silver) * (0.8 + 0.35 * grain) * (0.45 + 0.55 * body), 0.05, 1)
      const cloud = inked(vec3(mix(CLOUD, MOON, shine * 0.8)), lit)
      drawn = vec4(mix(drawn, cloud, smoothstep(0.04, 0.5, body)))
    }

    // Crows: a pair of their own, and one more for each running subagent.
    for (let i = 0; i < 8; i++) {
      const here = i < 1.5 ? 1 : clamp(now.agents - i + 2, 0, 1)
      if (here > 0.01) {
        const way = mod(i, 2) < 1 ? 1 : -1
        const big = (0.74 + 0.4 * hash(i + 4)) * grown()
        const x = mix(-80, size.x + 80, fract(time * (0.02 + 0.012 * hash(i)) * way + i * 0.37 + 0.1))
        const y = size.y * (0.56 + 0.05 * i) + 26 * sin(time * 0.5 + i * 2) + 0.5 * size.y * (1 - here)
        const from = vec2(vec2((q.x - x) * way, q.y - y) / big + BIRD * 0.5)
        if (from.x > 1 && from.x < 111 && from.y > 1 && from.y < 83) {
          drawn = over(drawn, crow.sample(vec2(from.x / 112, (from.y + 84 * mod(i, 4)) / 336)))
        }
      }
    }

    // Hills, a dark line of trees, and the mill.
    const hill = edge + 26 + 30 * noise(vec2(q.x * 0.008, 5)) + 12 * noise(vec2(q.x * 0.03, 9))
    const inMill = vec2((q - vec2(laneLeft() + 12, edge + 14)) / grown() + vec2(105, 0))
    if (inMill.x > 0 && inMill.x < 210 && inMill.y > 0 && inMill.y < 232) drawn = over(drawn, mill.sample(vec2(inMill / MILL)))
    if (q.y < hill) {
      const slope = 0.1 + 0.22 * noise(vec2(q.x * 0.05, q.y * 0.12)) + 0.16 * smoothstep(9, 0, hill - q.y)
      drawn = inked(vec3(0.42, 0.5, 0.52), slope * (0.7 + 0.5 * grain))
    }
    const trees = edge + 6 + 24 * noise(vec2(q.x * 0.075, 14)) * smoothstep(0.35, 0.6, noise(vec2(q.x * 0.014, 22)))
    if (q.y < trees) drawn = inked(vec3(0.34, 0.46, 0.4), 0.05 + 0.3 * noise(vec2(q.x * 0.24, q.y * 0.24)) * smoothstep(20, 0, trees - q.y))
  }

  // Rows of wheat, the nearest first, each standing in front of the next.
  let isHit = false
  const isLow = q.y < edge + 40
  const inGuard = vec2((q - guardAt()) / tall() + vec2(106, 0))
  const isGuard = inGuard.x > 0 && inGuard.x < GUARD.x && inGuard.y > 0 && inGuard.y < GUARD.y
  if (isLow) {
    if (q.y < edge) drawn = inked(GREEN_STEM, 0.04 + 0.2 * noise(vec2(q.x * 0.3, q.y * 0.03)) * (0.5 + grain))
    for (let i = 0; i < 6; i++) {
      if (now.broken > i + 0.5) {
        const root = laneSpot(POPPIES.at(i))
        const at = vec2((q - root) / grown())
        const up = at.y / 92
        const x = at.x - leanAt(root) * up * up * 34
        const from = vec2(x, at.y - 92)
        const turn = atan(from.y, from.x)
        const reach = 19 + 3.5 * sin(turn * 4 + i)
        const r = length(from) / reach
        if (r < 1) {
          const petal = 0.5 + 0.5 * abs(sin(turn * 2 + i))
          drawn = r < 0.24 ? vec4(0.05, 0.05, 0.04, 0.05) : inked(POPPY, (0.25 + 0.75 * petal * moonlit(vec2(from * 0.8 / reach))) * (0.7 + 0.45 * r) + 0.15)
          isHit = true
        } else if (up > 0 && up < 1 && abs(x) < 1.6) {
          drawn = inked(GREEN_STEM, 0.55)
          isHit = true
        }
      }
    }
  }
  // The stalk in front: how lit it is, how much of an ear, how far up it, and its seed. Then
  // its row and how far it bends. It takes its color once, after the loop.
  let front = vec4(0)
  let row = -1
  let bow = 0
  for (let i = 0; i < LAYERS; i++) {
    const t = i / (LAYERS - 1)
    const big = mix(1.6, 0.19, pow(t, 0.6)) * grown()
    // The ground rolls, so no row is straight.
    const roll = (sin(q.x * (0.0031 + 0.0011 * i) + i * 2.4) + 0.6 * sin(q.x * (0.0083 + 0.0017 * i) + i * 4.1)) * big
    const root = mix(-214 * grown(), edge - 14, 1 - pow(1 - t, 1.8)) + 10 * roll
    const up = (q.y - root) / (STALK.y * big)
    if (!isHit && isLow && up > 0 && up < 1) {
      const bent = leanAt(vec2(q.x, root + STALK.y * big * 0.7))
      const x = (q.x - bent * up * up * STALK.y * big * 0.24) / (STALK.x * big)
      for (let k = 0; k < 2; k++) {
        const column = floor(x + k * 0.5)
        const seed = hash(column * 1.7 + i * 31.3 + k * 11)
        // Each stalk leans its own way, and they stand taller in some patches than in others.
        const own = hash(seed * 91)
        const off = x + k * 0.5 - column - (0.24 + 0.55 * up * up) * (seed - 0.5)
        const tall = up / (0.72 + 0.2 * own + 0.08 * sin(column * 0.31 + i * 1.7))
        const part = stalk.sample(vec2(seed > 0.5 ? off : 1 - off, tall))
        if (!isHit && tall < 1 && part.w > 0.5) {
          front = vec4(part.xy, tall, seed)
          row = i
          bow = bent
          isHit = true
        }
      }
    }
    // The scarecrow stands between two rows.
    if (i === 5 && !isHit && isGuard) {
      const seen = guard.sample(vec2(inGuard / GUARD))
      if (seen.w > 0.035) {
        drawn = seen
        isHit = true
      }
    }
  }
  if (row >= 0) {
    // Light reaches the ears and dies among the stems.
    const t = row / (LAYERS - 1)
    const deep = smoothstep(0.42, 0.88, front.z)
    const ripe = clamp(now.fill * 1.25 + 0.3 * (front.w - 0.5), 0, 1)
    const stem = vec3(mix(GREEN_STEM, RIPE_STEM, ripe))
    const ear = vec3(mix(GREEN_EAR, RIPE_EAR, ripe))
    const sheen = mix(0.34, 1.25, front.y) * mix(1, 0.6, t) * (0.72 + 0.62 * clamp(bow, 0, 1.2))
    const tone = front.x * ((0.1 + 0.95 * deep) * sheen)
    drawn = inked(vec3(mix(mix(stem, ear, front.y), NIGHT, 0.45 * t)), tone)
  }

  // Fireflies beside the chat while Claude waits for an answer.
  if (now.waiting > 0.02) {
    for (let i = 0; i < 12; i++) {
      const x = (mod(i, 2) < 1 ? laneRight() : laneLeft()) + 260 * (hash(i + 2) - 0.5) + 26 * sin(time * 0.5 + i * 2.1)
      const y = size.y * (0.16 + 0.4 * hash(i + 8)) + 22 * sin(time * 0.7 + i * 1.3)
      const r = length(vec2(q - vec2(x, y)))
      const lit = now.waiting * (0.6 + 0.4 * sin(time * 1.6 + i * 2.7)) * smoothstep(9, 2, r)
      if (lit > 0.12) drawn = inked(AMBER, lit)
    }
  }
  // Light lingers a moment, or things crossing a spot flicker enough for the app to
  // freeze the scene.
  const kept = vec4(solid.at(p.cell) * exp(-dt * 8))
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
    cells.at(p.cell), 9,
  )
})

const show = picture(p => {
  const cell = vec2(floor(p.point / cellSize()))
  const drawn = cells.at(cell)
  const uv = vec2(p.point / (cellSize() * vec2(COLS, ROWS)))
  const glow = vec3(solid.sample(uv, 2).rgb * 0.08 + solid.sample(uv, 4.5).rgb * 0.1)
  const toMoon = length(vec2(p.point - moonAt()))
  const halo = vec3(MOON * (0.1 * exp(-toMoon / 80) + 0.05 * exp(-toMoon / 260)))
  // The light and shade behind the characters give a body its weight.
  const shade = vec3(solid.sample(uv, 0.8).rgb * 0.4)
  const ink = 0.85 * letter(vec2(p.point / cellSize() - cell), drawn.w, p.px)
  return vec4(vec3(0.082, 0.086, 0.096) + shade + glow + halo + drawn.rgb * ink, 1)
})

export default shader({ fps: 60, passes: [font, inks, room, grit, stalk, breeze, lean, crow, guard, mill, solid, cells, show] })
