import {
  PI, abs, atan, buffer, clamp, composer, cos, dot, dt, exp, floor, fract, length, log, max, min,
  mix, mod, normalize, picture, pointers, pow, shader, sin, size, smoothstep, sqrt, table, time,
  values, vec2, vec3, vec4,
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

const ASH = vec3(0.5, 0.44, 0.5)
const ROCK = vec3(0.44, 0.36, 0.35)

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

// Everything grows with the window, so she fills her lane on a large screen too.
const big = (): number => clamp(size.y / 880, 0.75, 1.6)
// The ground under her hips, far enough in for her tail to show, and how large she is.
const footing = (): vec2 => vec2(clamp(laneRight() + 190 * big(), room.at(vec2(0, 0)).y - 130 * big(), room.at(vec2(0, 0)).y - 88 * big()), 30 * big())
const SIZE = 0.7
// Where her mouth is, near enough.
const skullAt = (): vec2 => vec2(footing() + vec2(-388, 484) * SIZE * big())
// The mouth of the volcano.
const peak = (): vec2 => vec2(laneLeft() + 14, size.y * 0.7)

const SENSE = 0
const STRIKE = 1
const MOOD = 2
const GAZE = 3
const FIRE = 4
const POSE = 5

// Her mind and the volcano's, one texel a thought:
//   SENSE   where she last saw the cursor move, seconds since, seconds left at the box
//   STRIKE  seconds since she last roared, the last beat
//   MOOD    whether Claude was busy, seconds since a tool call, how far the far things have
//           shifted with the cursor, 1 once it all exists
//   GAZE    the spot she is looking at, how wide her mouth is, how sure she is of the cursor
//   FIRE    how far the eruption has run, how far the lava has flowed, how high it stands,
//           how hot the last tool call left it
//   POSE    how far she stretches toward the cursor, how high she carries her head, how far
//           she draws back before a roar, seconds since she last snapped at the cursor
// The app empties buffers now and then, so MOOD.w 0 starts it over.
const mind: Buffer = buffer({ size: [6, 1], float: 32, filter: 'nearest' }, p => {
  const slot = p.cell.x
  const step = min(dt, 0.05)
  const sense = mind.at(vec2(SENSE, 0))
  const strike = mind.at(vec2(STRIKE, 0))
  const mood = mind.at(vec2(MOOD, 0))
  const gaze = mind.at(vec2(GAZE, 0))
  const isNew = mood.w < 0.5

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
  // She only sees what moves. A cursor that holds still is lost to her after a moment.
  const still = isNew ? 99 : isStirred || isPress ? 0 : min((isHere ? sense.z : max(sense.z, 1.6)) + step, 99)
  const hasStopped = mood.x > 0.5 && now.busy <= 0.5
  const rest = isNew || now.busy > 0.5 ? 0 : hasStopped ? 8 : max(sense.w - step, 0)
  if (slot === SENSE) return vec4(cursor, still, rest)

  // The app eases the count from one call to the next, so only whole steps are calls.
  const beat = floor(now.beat + 0.5)
  const isCall = !isNew && beat !== strike.y
  // One roar at a time, or quick presses would make the light swing.
  const isRoar = isPress && strike.x > 1.7
  if (slot === STRIKE) return vec4(isNew ? 9 : isRoar ? 0 : min(strike.x + step, 9), beat, 0, 0)
  if (slot === MOOD) {
    const shift = still < 6 ? (cursor.x - size.x * 0.5) * 0.02 : 9 * sin(time * 0.13)
    return vec4(now.busy, isNew ? 9 : isCall && mood.y > 0.7 ? 0 : min(mood.y + step, 9), isNew ? 0 : mix(mood.z, shift, 1 - exp(-step * 1.5)), 1)
  }
  if (slot === FIRE) {
    const fire = mind.at(vec2(FIRE, 0))
    if (isNew) return vec4(0, 0, now.fill, 0)
    return vec4(
      fire.x + step * (0.75 + 0.5 * now.busy),
      mod(fire.y + step * (0.55 + 0.55 * now.busy + 0.5 * fire.w), 2540),
      mix(fire.z, now.fill, 1 - exp(-step * 0.8)),
      isCall ? min(fire.w + 0.6, 1) : max(fire.w - step * 0.45, 0),
    )
  }
  const isSeen = still < 1.6
  const pose = mind.at(vec2(POSE, 0))
  // She snaps at a cursor that comes close to her mouth.
  const isClose = isSeen && length(vec2(cursor - skullAt())) < 190 * big()
  if (slot === POSE) {
    const high = clamp((gaze.y - skullAt().y) / (260 * big()), -1, 1)
    const wind = strike.x < 0.28 ? 1 : 0
    return isNew
      ? vec4(0, 0, 0, 9)
      : vec4(
          mix(pose.x, isSeen ? 1 : 0, 1 - exp(-step * (isClose ? 9 : 2.5))),
          mix(pose.y, high, 1 - exp(-step * 3)),
          mix(pose.z, wind, 1 - exp(-step * 14)),
          isClose && pose.w > 1.15 ? 0 : min(pose.w + step, 9),
        )
  }
  const turn = floor(time / 3.3)
  const idle = vec2(size.x * (0.35 + 0.5 * hash(turn)), size.y * (0.35 + 0.35 * hash(turn + 50)))
  const box = vec2(chatRight() - 60, 40)
  // Once she has lost it, she searches around the spot where it last moved.
  const hunt = vec2(cursor + vec2(230 * sin(time * 0.9), 80 * sin(time * 1.4 + 1)))
  const goal = vec2(isSeen ? cursor : rest > 0 || now.waiting > 0.5 ? box : still < 9 ? hunt : idle)
  if (isNew) return vec4(idle, 0, 0)
  const isRoaring = strike.x > 0.2 && strike.x < 1.7
  const isBiting = pose.w < 0.42
  const isShutting = pose.w > 0.42 && pose.w < 0.7
  const gape = isRoaring ? 0.86 + 0.03 * sin(time * 23) : isBiting ? 0.66 : isShutting ? 0.02 : 0.22 + 0.04 * sin(time * 1.5) + 0.05 * gaze.w
  return vec4(
    mix(gaze.xy, goal, 1 - exp(-step * (isSeen ? 10 : 2.4))),
    mix(gaze.z, gape, 1 - exp(-step * (isRoaring || isBiting ? 10 : isShutting ? 26 : 4))),
    mix(gaze.w, isSeen ? 1 : 0, 1 - exp(-step * (isSeen ? 8 : 1.5))),
  )
})
// Noise across the grain of the characters, so its own grid does not show.
const grain = (p: vec2): number => noise(vec2(p.x * 0.83 + p.y * 0.56 + 40, p.y * 0.83 - p.x * 0.56 + 90))
// How far she has turned her head to the side and up, 0 facing the viewer. She always shows
// it from the side, where her jaws are.
const poise = (): vec2 => {
  const look = vec2((mind.at(vec2(GAZE, 0)).xy - skullAt()) / big())
  const aim = vec2(look / max(length(look), 200))
  return vec2(clamp(1.35 * aim.x - 0.25, -1.4, -0.75), 0.5 * aim.y - 0.06)
}
// How far into a roar she is, 0 to 1.
const roarOf = (gape: number): number => smoothstep(0.24, 0.8, gape)
const hollowed = (a: number, b: number, soft: number): number => -joined(-a, b, soft)
const cone = (p: vec3, a: vec3, b: vec3, wide: number, tip: number): number => {
  const span = vec3(b - a)
  const t = clamp(dot(p - a, span) / dot(span, span), 0, 1)
  return length(vec3(p - a - span * t)) - mix(wide, tip, t)
}

// Her skull in her own units, 170 from the neck to the snout: x out to the side, y up, z
// along the snout. Its roof, the line of its upper lip and half its width, along the snout.
const bell = (x: number): number => exp(-x * x)
const roofAt = (z: number): number => mix(46, 35, smoothstep(6, 112, z)) + 4 * bell((z - 20) / 15) - 7 * smoothstep(-12, -46, z)
const lipAt = (z: number): number => -8 - 10 * sin(PI * clamp((z - 2) / 124, 0, 1)) + 5 * smoothstep(100, 128, z)
const sideAt = (z: number): number =>
  (mix(43, 23, smoothstep(-4, 42, z)) - 3 * smoothstep(70, 105, z)) * sqrt(1 - 0.98 * pow(clamp((z - 96) / 34, 0, 1), 2))
// A shape drawn out along the snout between a floor and a roof, boxy as a skull is.
const block = (p: vec3, wide: number, low: number, top: number): number => {
  const tall = max((top - low) * 0.5, 3)
  const x = p.x / max(wide * (1 - 0.28 * smoothstep(low + tall, top, p.y)), 3)
  const y = (p.y - low - tall) / tall
  return (pow(pow(abs(x), 3) + pow(abs(y), 3), 1 / 3) - 1) * min(max(wide, 3), tall)
}
const EYE_AT = vec3(33, 30, 22)
const crownOf = (p: vec3): number => {
  const z = p.z
  const nose = sqrt(1 - 0.96 * pow(clamp((z - 90) / 40, 0, 1), 2))
  const low = lipAt(z)
  // Her head rounds off into the neck behind.
  const back = sqrt(1 - 0.9 * pow(clamp((-6 - z) / 40, 0, 1), 2))
  let d = max(max(block(p, sideAt(z) * back, mix(8, low, back), mix(8, low + (roofAt(z) - low) * nose, back)), z - 128), -46 - z)
  // Cheek bone, the muscles that shut her jaw, and the hollow behind the eye.
  d = joined(d, oval(vec3(p.x - 38, p.y + 1, z + 4), vec3(12, 15, 28)), 12)
  d = joined(d, oval(vec3(p.x - 30, p.y - 20, z + 26), vec3(20, 24, 20)), 10)
  d = hollowed(d, oval(vec3(p.x - 49, p.y - 20, z - 0), vec3(8, 13, 7)), 9)
  // The long hollow in the side of her snout.
  d = hollowed(d, oval(vec3(p.x - 33, p.y - 15 + 0.1 * (z - 55), z - 57), vec3(12, 10, 21)), 8)
  // A heavy brow that slants down toward the snout, and the socket under it.
  d = hollowed(d, length(vec3(p.x - 41, p.y - 29, z - 24)) - 12, 5)
  d = joined(d, oval(vec3(p.x - 31, p.y - 39 + 0.24 * (z - 20), z - 20), vec3(12, 5, 25)), 7)
  d = joined(d, oval(vec3(p.x - 35, p.y - 41, z - 6), vec3(6, 5, 9)), 5)
  // Lids around the eye, cut to a slanted slit.
  const slant = p.y - EYE_AT.y + 1 + 0.4 * (z - EYE_AT.z)
  d = joined(d, max(length(vec3(p - EYE_AT)) - 9, 3 - abs(slant + 0.6)), 2.5)
  // Knobs down the nose in two uneven rows.
  for (let i = 0; i < 8; i++) {
    const at = 40 + 10.5 * i
    d = joined(d, length(vec3(p.x - 4 - 5 * mod(i, 2), p.y - low - (roofAt(at) - low) * nose + 1.5, z - at)) - 4.6 - 1.2 * hash(i), 3)
  }
  // A thick lip over the roots of the teeth, the nostril, and the roof of the mouth.
  d = joined(d, max(length(vec2(p.x - sideAt(z) + 3, p.y - low - 3)) - 3.4, abs(z - 62) - 56), 4)
  d = hollowed(d, oval(vec3(p.x - 15, p.y - 14, z - 116), vec3(6, 4.5, 6.5)), 3)
  return hollowed(d, oval(vec3(p.x, p.y - low + 3, z - 62), vec3(max(sideAt(z) - 6, 4), 12, 62)), 3)
}
// Teeth like bananas: a root, a curve back, and no two the same length.
const fangsOf = (p: vec3): number => {
  let d = 60
  for (let i = 0; i < 11; i++) {
    const z = 17 + 9.7 * i + 2.5 * hash(i + 3)
    const long = (8 + 17 * bell((i - 6.4) / 3.4)) * (0.6 + 0.5 * hash(i + 20))
    const root = vec3(sideAt(z) - 4.5, lipAt(z) + 3, z)
    const bend = vec3(root.x - 0.5, root.y - long * 0.6, z - long * 0.06)
    d = min(d, min(cone(p, root, bend, 4.2, 3.4), cone(p, bend, vec3(root.x - 2.5, root.y - long - 3, z - long * 0.36), 3.4, 0.5)))
  }
  return d
}
const jawOf = (p: vec3): number => {
  const z = p.z
  const chin = sqrt(1 - 0.94 * pow(clamp((z - 82) / 40, 0, 1), 2))
  const top = lipAt(z) - 3
  const low = mix(-47, -39, smoothstep(0, 90, z)) + 9 * smoothstep(-10, -46, z)
  let d = max(max(block(p, 0.86 * sideAt(z), top - (top - low) * chin, top), z - 121), -44 - z)
  d = joined(d, oval(vec3(p.x - 33, p.y + 25, z + 12), vec3(12, 20, 24)), 11)
  d = joined(d, oval(vec3(p.x, p.y + 42, z - 8), vec3(26, 13, 44)), 10)
  d = joined(d, max(length(vec2(p.x - 0.86 * sideAt(z) + 2.5, p.y - top + 3)) - 3, abs(z - 58) - 52), 3)
  // The floor of her mouth, with the tongue lying in it.
  d = hollowed(d, oval(vec3(p.x, p.y - top - 1, z - 58), vec3(max(0.86 * sideAt(z) - 6, 3), 11, 62)), 3)
  return joined(d, oval(vec3(p.x, p.y - top + 8 - 0.07 * (z - 40), z - 50), vec3(9.5, 5, 44)), 2)
}
const tusksOf = (p: vec3): number => {
  let d = 60
  for (let i = 0; i < 10; i++) {
    const z = 22 + 9.6 * i + 2 * hash(i + 40)
    const long = (7 + 9 * bell((i - 7) / 3)) * (0.65 + 0.5 * hash(i + 60))
    const root = vec3(0.86 * sideAt(z) - 3.5, lipAt(z) - 6, z)
    d = min(d, cone(p, root, vec3(root.x + 1, root.y + long + 3, z - long * 0.22), 3.9, 0.5))
  }
  return d
}
// All of that, worked out once: 24 slices from the middle of her head outward, each a picture
// of how far every spot is from her skull and from her jaw, here and one slice further out.
const SLICE = vec2(128, 86)
const FINE = 1.5
const APART = 2.4
const skull: Buffer = buffer({ size: [768, 344], float: 16, filter: 'linear', once: true }, p => {
  const tile = vec2(floor(vec2(p.cell / SLICE)))
  const into = vec2(p.cell - tile * SLICE)
  const at = vec3((tile.x + tile.y * 6) * APART, into.y * FINE - 66, into.x * FINE - 50)
  const next = vec3(at.x + APART, at.yz)
  return vec4(min(crownOf(at), fangsOf(at)), min(jawOf(at), tusksOf(at)), min(crownOf(next), fangsOf(next)), min(jawOf(next), tusksOf(next)))
})
const bone = (at: vec3): vec4 => {
  const layer = floor(clamp(abs(at.x) / APART, 0, 23))
  const spot = vec2(clamp(vec2((at.z + 50) / FINE + 0.5, (at.y + 66) / FINE + 0.5), vec2(0.5), vec2(SLICE - 0.5)))
  return skull.sample(vec2((spot + vec2(mod(layer, 6), floor(layer / 6)) * SLICE) / (SLICE * vec2(6, 4))))
}
// She faces left and a little toward the viewer. Her joints are given from the ground under
// her hips: how far forward, how high, how far out to her left. 120 units are a meter, and her
// bones are as long as a grown animal's: skull 1.4, thigh 1.3, shin 1.2, foot 0.7.
const HEADING = 0.62
const stand = (ahead: number, high: number, left: number): vec3 => {
  const near = ahead * sin(HEADING) + left * cos(HEADING)
  return vec3(left * sin(HEADING) - ahead * cos(HEADING), high - 0.1 * near, near)
}
// Where her head joins her neck. It follows what she looks at, drops low when she searches,
// and is thrown forward in a roar.
const napeOf = (): vec3 => {
  const gaze = mind.at(vec2(GAZE, 0))
  const pose = mind.at(vec2(POSE, 0))
  const roar = roarOf(gaze.z)
  return stand(
    350 + 22 * pose.x + 14 * roar - 34 * pose.z + 5 * sin(time * 0.7),
    474 + 56 * pose.y - 34 * (1 - gaze.w) + 24 * roar + 5 * sin(time * 1.1) + 2 * roar * sin(time * 31),
    12 * sin(time * 0.43) + 24 * (1 - gaze.w) * sin(time * 0.9),
  )
}
// How far her tail has swung aside, `reach` at most, and more in a roar.
const lash = (reach: number, roar: number): number => reach * sin(time * 0.8 - reach * 0.02) * (0.6 + 0.7 * roar)
// Her skeleton in flesh, one column a limb: where it starts and how thick it is there, where
// it ends and how thick, then how deep its folds are, how far apart, how softly it grows into
// what it touches, and what it is made of (1 hide, 5 claw). Her spine comes first, then her
// arms, then her legs, six and sixteen limbs to a side.
const BODY = 24
const LIMBS = 56
const bones: Buffer = buffer({ size: [56, 3], float: 16, filter: 'nearest' }, p => {
  const i = p.cell.x
  const pose = mind.at(vec2(POSE, 0))
  const roar = roarOf(mind.at(vec2(GAZE, 0)).z)
  const breath = sin(time * 1.5) * (1 + roar)
  const nape = napeOf()
  // Her weight shifts from leg to leg, and her chest dips as the roar comes out.
  const lean = 6 * sin(time * 0.5) + 10 * pose.x
  const dip = 5 * sin(time * 1.1 + 1) - 14 * roar - 10 * pose.z
  const hip = stand(lean, 364 + dip * 0.3, 0)
  const rib = stand(112 + lean, 352 + dip * 0.6, 0)
  const chest = stand(212 + lean, 362 + dip, 0)
  const root = stand(284 + lean, 394 + dip + 14 * pose.y, 0)
  const mid = vec3(vec3(mix(root, nape, 0.5)) + stand(-16, 15, 0))
  const rump = stand(-150, 374, lash(10, roar))
  const whip = stand(-340, 392, lash(38, roar))
  let a = vec4(0)
  let b = vec4(0)
  let c = vec4(5, 24, 28, 1)
  if (i === 0) { a = vec4(hip, 72); b = vec4(rib, 86 + 2 * breath); c = vec4(4, 24, 80, 1) }
  if (i === 1) { a = vec4(rib, 86 + 2 * breath); b = vec4(chest, 80 + 3 * breath); c = vec4(4, 24, 60, 1) }
  if (i === 2) { a = vec4(chest, 78 + 3 * breath); b = vec4(root, 68) }
  if (i === 3) { a = vec4(root, 68); b = vec4(mid, 60); c = vec4(5, 18, 26, 1) }
  if (i === 4) { a = vec4(mid, 61); b = vec4(nape, 53); c = vec4(5, 16, 24, 1) }
  // Her tail is as thick as her hips where it starts, and level with her back.
  if (i === 5) { a = vec4(hip, 72); b = vec4(rump, 54); c = vec4(4, 24, 80, 1) }
  if (i === 6) { a = vec4(rump, 54); b = vec4(whip, 32) }
  if (i === 7) { a = vec4(whip, 32); b = vec4(stand(-660, 440, lash(90, roar)), 4) }
  // Her belly, in deep bands, drawn up toward the hips.
  if (i === 8) { a = vec4(stand(46 + lean, 318 + dip * 0.4, 0), 48); b = vec4(stand(196 + lean, 318 + dip, 0), 58 + 2 * breath); c = vec4(5, 17, 26, 1) }
  // The loose skin of her throat.
  if (i === 9) { a = vec4(vec3(root + stand(14, -38, 0)), 44); b = vec4(vec3(nape + stand(20, -28, 0)), 31 + 5 * roar); c = vec4(5, 14, 20, 1) }
  // The shoulder over her ribs, and the muscle that pulls her thigh back to the tail.
  if (i === 10) { a = vec4(stand(276 + lean, 420 + dip, 30), 26); b = vec4(stand(244 + lean, 350 + dip, 36), 20); c = vec4(2, 24, 60, 1) }
  if (i === 11) { a = vec4(stand(-130, 352, 26), 36); b = vec4(stand(0, 280, 54), 34); c = vec4(3, 20, 50, 1) }
  // Two arms no longer than her foot, the claws opening as she roars.
  if (i > 11.5 && i < 23.5) {
    const side = i > 17.5 ? -1 : 1
    const k = mod(i - 12, 6)
    const lift = dip + 4 * sin(time * 1.7 + side) + 10 * roar
    const grip = mod(k, 2)
    const shoulder = stand(244 + lean, 322 + dip, side * 44)
    const elbow = stand(214 + lean, 288 + dip, side * 70)
    const wrist = stand(232 + lean, 274 + lift, side * 68)
    const knuckle = stand(248 + lean, 268 + lift - 10 * grip + 5 * roar, side * (64 - 10 * grip))
    const claw = stand(260 + lean, 252 + lift - 12 * grip, side * (62 - 12 * grip))
    if (k === 0) { a = vec4(shoulder, 16); b = vec4(elbow, 10); c = vec4(1, 12, 20, 1) }
    if (k === 1) { a = vec4(elbow, 10); b = vec4(wrist, 7); c = vec4(1, 12, 8, 1) }
    if (k > 1.5 && k < 3.5) { a = vec4(wrist, 7); b = vec4(knuckle, 5); c = vec4(1, 7, 6, 1) }
    if (k > 3.5) { a = vec4(knuckle, 5); b = vec4(claw, 1); c = vec4(0, 9, 2, 5) }
  }
  if (i > 23.5) {
    // Thigh forward, shin back, foot forward: her legs stay bent. The far one is a step ahead.
    const side = i > 39.5 ? -1 : 1
    const k = mod(i - 24, 16)
    const ahead = side > 0 ? -16 : 78
    const out = mod(k - 7, 3) - 1
    // Now and then she lifts one foot and sets it down hard.
    const step = 40 * pow(max(sin(time * 0.45 + 1.6 * side), 0), 20)
    const knee = stand(86 + ahead * 0.5 + lean * 0.6 + 0.5 * step, 226 + dip * 0.3 + 0.5 * step, side * 70)
    const ankle = stand(ahead - 18, 112 + step, side * 62)
    const foot = stand(ahead + 20, 34 + step, side * 62)
    const knuckle = stand(ahead + 66 - 10 * abs(out), 27 + 0.8 * step, side * 62 + 26 * out)
    const toe = stand(ahead + 104 - 20 * abs(out), 12 + 0.4 * step, side * 62 + 44 * out)
    if (k === 0) { a = vec4(stand(lean, 350, side * 62), 74); b = vec4(knee, 36) }
    // The muscles in front of and behind the thigh.
    if (k === 1) { a = vec4(stand(40 + lean, 368, side * 62), 44); b = vec4(vec3(knee + stand(8, 10, 0)), 27); c = vec4(2, 24, 12, 1) }
    if (k === 2) { a = vec4(stand(lean - 44, 340, side * 62), 50); b = vec4(vec3(knee - stand(44, 16, 0)), 27); c = vec4(2, 24, 12, 1) }
    // The shin, the calf high up behind it, and the tendon from there to the heel.
    if (k === 3) { a = vec4(knee, 31); b = vec4(ankle, 13); c = vec4(2, 24, 12, 1) }
    if (k === 4) { a = vec4(vec3(mix(knee, ankle, 0.14) - stand(28, 0, 0)), 38); b = vec4(vec3(mix(knee, ankle, 0.6) - stand(20, 0, 0)), 14); c = vec4(2, 24, 8, 1) }
    if (k === 5) { a = vec4(vec3(mix(knee, ankle, 0.5) - stand(28, 0, 0)), 10); b = vec4(vec3(ankle - stand(20, 0, 0)), 10); c = vec4(0, 24, 4, 1) }
    if (k === 6) { a = vec4(ankle, 15); b = vec4(foot, 23); c = vec4(2, 24, 12, 1) }
    // Three toes, arched at the knuckle and spread under her weight, each with a heavy claw.
    if (k > 6.5 && k < 9.5) { a = vec4(foot, 20); b = vec4(knuckle, 14); c = vec4(0, 24, 6, 1) }
    if (k > 9.5 && k < 12.5) { a = vec4(knuckle, 14); b = vec4(toe, 11); c = vec4(0, 24, 4, 1) }
    if (k > 12.5) { a = vec4(vec3(toe + stand(4, 4, 0)), 9); b = vec4(vec3(toe + stand(36, -11, 8 * out)), 1); c = vec4(0, 24, 2, 5) }
  }
  return p.cell.y < 0.5 ? a : p.cell.y < 1.5 ? b : c
})
// Her head, seen from the front. A coarse look first finds how near each patch of it may be,
// so that the fine one starts just off her skin.
const FACE = vec2(264, 246)
const FACE_AT = vec2(192, 132)
const JOINT = vec3(0, 6, -38)
const HINGE = vec2(-14, -20)
// The cosine and sine of each way her head is turned: aside and up, then tilted over, then how
// wide her jaw is open.
const aimOf = (): vec4 => {
  const turned = poise()
  const roar = roarOf(mind.at(vec2(GAZE, 0)).z)
  const yaw = turned.x + 0.04 * roar * sin(time * 27)
  const nod = turned.y + 0.34 * roar
  return vec4(cos(yaw), sin(yaw), cos(nod), sin(nod))
}
const lollOf = (): vec4 => {
  const gaze = mind.at(vec2(GAZE, 0))
  const roar = roarOf(gaze.z)
  // She cocks her head while she searches, and shakes it as she roars.
  const cock = 0.14 * (1 - gaze.w) * sin(time * 0.9) + 0.05 * roar * sin(time * 19) - 0.1 * roar
  return vec4(cos(cock), sin(cock), cos(gaze.z), sin(gaze.z))
}
// A spot in front of the viewer, measured along her skull, and the same along her jaw.
const skullward = (flat: vec2, z: number, aim: vec4, loll: vec4): vec3 => {
  const q = vec2(flat.x * loll.x + flat.y * loll.y, flat.y * loll.x - flat.x * loll.y)
  const ahead = q.x * aim.y + z * aim.x
  return vec3(q.x * aim.x - z * aim.y, q.y * aim.z - ahead * aim.w + JOINT.y, q.y * aim.w + ahead * aim.z + JOINT.z)
}
const jawward = (at: vec3, loll: vec4): vec3 => {
  const o = vec2(at.zy - HINGE)
  return vec3(at.x, o.y * loll.z + o.x * loll.w + HINGE.y, o.x * loll.z - o.y * loll.w + HINGE.x)
}
const headFrom = (at: vec3, loll: vec4): number => {
  const j = jawward(at, loll)
  const crown = bone(at)
  const jaw = bone(j)
  const side = vec3(abs(at.x), at.y, at.z)
  const deep = clamp(side.x / APART - floor(clamp(side.x / APART, 0, 23)), 0, 1)
  // The skin at the corner of her mouth, stretched between skull and jaw.
  const from = vec2(vec2(12, -15) - HINGE)
  const lower = vec3(32, from.y * loll.z - from.x * loll.w + HINGE.y, from.x * loll.z + from.y * loll.w + HINGE.x)
  const web = cone(side, vec3(35, -5, 9), lower, 5, 5)
  return joined(joined(mix(crown.x, crown.z, deep), web, 9), mix(jaw.y, jaw.w, deep), 0.5 + 10 * smoothstep(22, 2, at.z))
}
const guess: Buffer = buffer({ size: [44, 41], float: 16, filter: 'nearest' }, p => {
  const flat = vec2(p.uv * FACE - FACE_AT)
  const aim = aimOf()
  const loll = lollOf()
  let z = 176
  for (let i = 0; i < 26; i++) {
    const near = headFrom(skullward(flat, z, aim, loll), loll)
    if (near < 3.6) return vec4(z, 0, 0, 0)
    z -= (near - 2) * 0.9
    if (z < -90) return vec4(-999, 0, 0, 0)
  }
  return vec4(z, 0, 0, 0)
})
// How near each spot is, what it is made of (1 hide, 2 tooth, 3 mouth, 4 eye), and where on
// her it lies, for the grain of her hide.
const head: Buffer = buffer({ size: [132, 123], float: 32, filter: 'nearest' }, p => {
  const flat = vec2(p.uv * FACE - FACE_AT)
  const aim = aimOf()
  const loll = lollOf()
  let z = guess.at(vec2(floor(vec2(p.cell / 3)))).x
  if (z < -900) return vec4(-999, 0, 0, 0)
  let near = 0
  let at = vec3(0)
  for (let i = 0; i < 8; i++) {
    at = skullward(flat, z, aim, loll)
    near = min(headFrom(at, loll), length(vec3(abs(at.x) - EYE_AT.x, at.y - EYE_AT.y, at.z - EYE_AT.z)) - 7)
    if (near < 0.4) break
    z -= near * 0.9
  }
  if (near > 1.6) return vec4(-999, 0, 0, 0)

  const j = jawward(at, loll)
  const wide = abs(at.x)
  const side = vec3(wide, at.yz)
  if (length(vec3(side - EYE_AT)) < 8) return vec4(z, 4, at.z - EYE_AT.z, at.y - EYE_AT.y)
  if (fangsOf(side) < 0.9 && at.y < lipAt(at.z) + 1) return vec4(z, 2, clamp((lipAt(at.z) - at.y) / 14, 0, 1), at.z)
  if (tusksOf(vec3(wide, j.yz)) < 0.9 && j.y > lipAt(j.z) - 5) return vec4(z, 2, clamp((j.y - lipAt(j.z) + 5) / 10, 0, 1), at.z)
  const isRoof = at.y < lipAt(at.z) + 9 && wide < sideAt(at.z) - 5 && at.z > 0 && at.y > lipAt(at.z) - 4
  const isFloor = j.y > lipAt(j.z) - 17 && wide < 0.86 * sideAt(j.z) - 4.5 && j.z > 0 && j.y < lipAt(j.z)
  if (isRoof || isFloor) return vec4(z, 3, at.z, wide)
  return vec4(z, 1, at.z, at.y + 0.5 * wide)
})
// All of her as one body: every limb, and her head, grown together where they touch. Each
// spot holds how near it is, what it is made of, and where on her it lies.
const FRAME = vec2(700, 700)
const FEET = vec2(490, 24)
const FLESH = vec4(-400, 400, 0, 1)
// How the folds wander at a spot, and how deep they are: they come and go as old hide does.
const wornAt = (q: vec2): vec2 => vec2(3 * noise(vec2(q * 0.024 + 40)), smoothstep(0.35, 0.7, noise(vec2(q * 0.045 + 9))))
// Limb `i` grown onto what is there: how near, how far from the edge, the fold it lies in,
// and what it is made of.
const grown = (was: vec4, i: number, q: vec2, worn: vec2): vec4 => {
  const a = bones.at(vec2(i, 0))
  const b = bones.at(vec2(i, 1))
  const c = bones.at(vec2(i, 2))
  const span = vec2(b.xy - a.xy)
  const from = vec2(q - a.xy)
  const long = max(dot(span, span), 1)
  const t = clamp(dot(from, span) / long, 0, 1)
  const off = vec2(from - span * t)
  const away = length(off)
  // Spikes stand along the top of her spine.
  const spike = i < 7 ? 8 * smoothstep(0.95, 1, (0.3 * off.x + 0.95 * off.y) / max(away, 1)) * pow(1 - abs(2 * fract((t * sqrt(long)) / 14.5) - 1), 1.5) : 0
  const r = mix(a.w, b.w, t) + spike
  // Past its edge a limb falls away steeply, so that two of them meet in a fillet.
  const rise = mix(a.z, b.z, t) + (away < r ? sqrt(r * r - away * away) : 9 * (r - away))
  const w = clamp(0.5 + (0.5 * (rise - was.x)) / c.z, 0, 1)
  // Folds run around the limb.
  const groove = abs(fract((t * sqrt(long) + 0.12 * away) / c.y + worn.x) - 0.5)
  const fold = c.x * smoothstep(0.34, 0.5, groove) * worn.y
  return vec4(mix(was.x, rise, w) + c.z * w * (1 - w), joined(was.y, away - r, c.z * 0.6), mix(was.z, fold, w), w > 0.5 ? c.w : was.w)
}
// Her legs come first, on a smaller picture of their own. Its texels are 2 units wide, like
// those of her body and her head, so that the three fit together without seams.
const LEGS = vec2(400, 470)
const LEGS_AT = vec2(254, 24)
const legs: Buffer = buffer({ size: [200, 235], float: 32, filter: 'nearest' }, p => {
  const q = vec2(p.uv * LEGS - LEGS_AT)
  const worn = wornAt(q)
  let sum = FLESH
  for (let i = BODY; i < LIMBS; i++) sum = grown(sum, i, q, worn)
  return sum
})
const flesh: Buffer = buffer({ size: [350, 350], float: 32, filter: 'nearest' }, p => {
  const q = vec2(p.uv * FRAME - FEET)
  const low = vec2((q + LEGS_AT) / 2)
  let sum = low.x > 0 && low.x < 200 && low.y < 235 ? legs.at(low) : FLESH
  const worn = wornAt(q)
  for (let i = 0; i < BODY; i++) sum = grown(sum, i, q, worn)
  const nape = napeOf()
  const into = vec2((q - floor(vec2(nape.xy / 2)) * 2 + FACE_AT) / 2)
  const face = into.x > 0 && into.x < 132 && into.y > 0 && into.y < 123 ? head.at(into) : vec4(0)
  if (face.y > 0.5) {
    const rise = face.x + nape.z
    if (face.y > 1.5) return rise > sum.x ? vec4(rise, face.yzw) : vec4(sum.x - sum.z, sum.w, q)
    const w = clamp(0.5 + (rise - sum.x) / 40, 0, 1)
    return vec4(mix(sum.x - sum.z, rise, w) + 20 * w * (1 - w), w > 0.5 ? 1 : sum.w, w > 0.5 ? face.zw : q)
  }
  return sum.y > 0 ? vec4(-400, 0, 0, 0) : vec4(sum.x - sum.z, sum.w, q)
})
// The same, blurred, to tell hollows from ridges.
const mold: Buffer = buffer({ size: [175, 175], float: 16, filter: 'mipmap' }, p => vec4(flesh.sample(p.uv).x, 0, 0, 0))

// One hide under one fire: the volcano burns to her left, its lava shines from below, a thin
// pale light edges her back, and a little of it all fills the shade.
const HIDE = vec3(0.72, 0.53, 0.4)
const HORN = vec3(1, 0.9, 0.7)
const FLAME = vec3(1.4, 0.74, 0.34)
const EMBER = vec3(1.1, 0.24, 0.1)
const NIGHT = vec3(0.62, 0.6, 0.62)
const GLOOM = vec3(0.8, 0.56, 0.46)
const TOWARD = vec3(-0.8, 0.45, 0.4)
const skin: Buffer = buffer({ size: [350, 350], float: 16, filter: 'linear' }, p => {
  const here = flesh.at(p.cell)
  if (here.y < 0.5) return vec4(0)
  const east = flesh.at(vec2(p.cell + vec2(1, 0))).x - here.x
  const west = here.x - flesh.at(vec2(p.cell - vec2(1, 0))).x
  const north = flesh.at(vec2(p.cell + vec2(0, 1))).x - here.x
  const south = here.x - flesh.at(vec2(p.cell - vec2(0, 1))).x
  // Across an edge the smaller step is the one that stays on her.
  const slope = vec2(abs(east) < abs(west) ? east : west, abs(north) < abs(south) ? north : south)
  const spot = here.zw
  // Fine scales, felt in the light and not painted on.
  const rough = here.y < 1.5 ? 1 : 0
  const bump = vec2(
    grain(vec2((spot + vec2(1.6, 0)) * 0.21)) - grain(vec2((spot - vec2(1.6, 0)) * 0.21)),
    grain(vec2((spot + vec2(0, 1.6)) * 0.21)) - grain(vec2((spot - vec2(0, 1.6)) * 0.21)),
  )
  const n = vec3(normalize(vec3(-slope / 2 - bump * 0.5 * rough, 1)))

  // What stands between her and the fire.
  let shade = 1
  for (let i = 1; i < 8; i++) {
    const off = i * i * 2.6 + 3
    const other = flesh.sample(vec2(p.uv + (TOWARD.xy * off) / FRAME)).x
    shade = min(shade, 1 - smoothstep(0, 14 + off * 0.2, other - here.x - TOWARD.z * off - 3))
  }
  const hollow = clamp(1 + (here.x - mold.sample(p.uv, 1).x) * 0.13, 0.15, 1) * clamp(1 + (here.x - mold.sample(p.uv, 3).x) * 0.022, 0.3, 1)
  const fire = mind.at(vec2(FIRE, 0))
  const gaze = mind.at(vec2(GAZE, 0))
  const key = max(dot(n, TOWARD), 0) * shade * (0.95 + 0.25 * fire.w)
  const shine = pow(max(dot(n, vec3(-0.48, 0.27, 0.84)), 0), 26) * shade
  const under = max(-n.y * 0.8 - n.x * 0.3 + 0.1, 0) * hollow
  const rim = pow(1 - n.z, 2) * max(n.x * 0.6 + n.y * 0.8, 0)

  if (here.y > 3.5 && here.y < 4.5) {
    // A small bright eye, its slit narrowing on what she sees.
    const slit = abs(here.z + 0.4) < mix(1.9, 1.1, gaze.w)
    const burn = 0.75 + 0.25 * gaze.w + 0.1 * sin(time * 2)
    return slit ? vec4(0.02, 0.01, 0, 0.04) : vec4(vec3(1.5, 0.95, 0.1) * burn, 0.9 * burn)
  }
  if (here.y > 2.5 && here.y < 3.5) {
    const wet = (0.14 + 0.6 * key + 0.6 * shine) * smoothstep(-6, 66, here.z) * hollow
    return vec4(vec3(1.1, 0.2, 0.16) * (0.1 + 0.9 * wet), clamp(wet, 0.03, 1))
  }
  if (here.y > 1.5 && here.y < 2.5) {
    const lit = clamp((0.34 + 0.75 * key + 0.4 * shine) * (0.35 + 0.65 * here.z), 0.03, 1)
    return vec4(vec3(mix(vec3(0.8, 0.42, 0.2), vec3(1.1, 0.94, 0.72), here.z)) * (0.12 + 0.95 * lit), lit)
  }
  // Dark along the back and paler below, as most animals are, and dimmer on her far side.
  const back = mix(0.55, 1, smoothstep(-160, 60, here.x)) * mix(1, 0.62, smoothstep(-0.1, 0.75, n.y))
  const burn = (1.7 * key * key + 0.12 * key + 1.4 * shine) * hollow * back
  const glow = vec3(FLAME * burn + EMBER * 0.3 * under * back + NIGHT * rim + GLOOM * 0.075 * hollow * hollow * (0.25 + 0.75 * n.z))
  const lit = clamp(1.15 * (glow.r * 0.5 + glow.g * 0.4 + glow.b * 0.25), 0.05, 1)
  // What is dim keeps its color, so that her shaded side is drawn in faint characters too.
  const hue = vec3(glow / max(max(glow.r, glow.g), max(glow.b, 0.02)))
  return vec4(mix(HORN, HIDE, rough) * hue * (0.1 + 1.5 * lit), lit)
})
// What glows: dull red, then orange, then nearly white.
const molten = (heat: number): vec4 => {
  const h = clamp(heat, 0, 1.2)
  return vec4(min(0.12 + 1.5 * h, 1.1), 1.02 * h * h, 0.62 * h * h * h * h, clamp(h, 0.03, 1))
}

// The mountain, seen from a little above. Its units are points around the middle of its
// crater: x to the right, y up, z away from the viewer.
const RIM = 84
const LOOK = vec2(0.98, 0.2)
// How far the slope has dropped below the rim, `r` away from the middle.
const dropAt = (r: number): number => (r < RIM ? (RIM - r) * 1.2 : (sqrt(1.1 + 0.0084 * (r - RIM)) - 1.05) / 0.0042)
// Noise with no creases, for slopes that catch the light.
const soft = (p: vec2): number => {
  const f = vec2(fract(p))
  return noise(vec2(p - f + f * f * (3 - 2 * f)))
}
// Its bare rock: a broken rim, ridges that run down from it, and rubble.
const rockAt = (at: vec2): number => {
  const r = length(at)
  const turn = atan(at.x, -at.y)
  const drop = dropAt(r)
  const way = log(r + 1)
  const bent = turn + 0.3 * soft(vec2(way * 3, turn * 2 + 70))
  const crest = 0.6 * abs(2 * soft(vec2(bent * 5 + 40, way * 2)) - 1) + 0.4 * abs(2 * soft(vec2(bent * 14 + 90, way * 4)) - 1)
  const lip = 40 * (soft(vec2(turn * 3 + 20, 5)) - 0.5) - 26 * bell(turn * 4)
  return lip * exp(-drop / 30) - drop - (8 + 0.14 * min(drop, 300)) * crest + 14 * soft(vec2(at * 0.03 + 60)) + 7 * soft(vec2(at * 0.1 + 60))
}
// How far a spot is from the nearest stream of lava. The broad one pours out where the rim is
// broken. The others leave the rim, wander, and part twice on their way down.
const streamAt = (at: vec2): number => {
  const r = length(at)
  const turn = atan(at.x, -at.y)
  const drop = dropAt(r)
  const way = log(r + 1)
  let near = abs(turn) * r - 20 + 0.2 * max(drop - 30, 0) + 16 * (soft(vec2(turn * 12, way * 9)) - 0.5)
  for (let i = 0; i < 6; i++) {
    const root = 0.52 * i - 1.2 + 0.2 * hash(i + 2)
    const bend = 0.3 * (soft(vec2(way * 2.4, i * 9 + 3)) - 0.5) + 0.07 * (soft(vec2(way * 9, i * 9 + 30)) - 0.5)
    const fork = abs(turn - root - bend) - 0.08 * smoothstep(60, 190, drop + 90 * hash(i))
    const split = abs(fork) - 0.035 * smoothstep(210, 330, drop)
    near = min(near, abs(split) * r - (2 + 9 * hash(i + 8) + 0.02 * drop) * (0.4 + 1.1 * soft(vec2(way * 8, i * 5 + 60))))
  }
  return r < RIM * 0.8 ? -20 : near
}
const slopeAt = (at: vec2): number => rockAt(at) - 12 * smoothstep(26, -4, streamAt(at))
// All of it, worked out once: how much light a spot takes from the sky and from the fire in
// the crater, how far it is from lava, and how far down it lies. Where there is only sky, that
// is below 0.
const RANGE = vec2(2500, 760)
const RANGE_AT = vec2(800, 700)
const mount: Buffer = buffer({ size: [1100, 334], float: 16, filter: 'linear', once: true }, p => {
  const flat = vec2(p.uv * RANGE - RANGE_AT)
  let t = -1600
  let gap = 0
  for (let i = 0; i < 36; i++) {
    gap = flat.y * LOOK.x - t * LOOK.y - rockAt(vec2(flat.x, flat.y * LOOK.y + t * LOOK.x))
    if (gap < 0.5) break
    t += max(gap * 0.8, 1)
    if (t > 400) return vec4(0, 0, 200, -60)
  }
  const at = vec2(flat.x, flat.y * LOOK.y + t * LOOK.x)
  const high = slopeAt(at)
  const n = vec3(normalize(vec3(slopeAt(vec2(at - vec2(3, 0))) - slopeAt(vec2(at + vec2(3, 0))), 6, slopeAt(vec2(at - vec2(0, 3))) - slopeAt(vec2(at + vec2(0, 3))))))
  // Hollows lie below what is around them.
  const around = (rockAt(vec2(at + vec2(16, 0))) + rockAt(vec2(at - vec2(16, 0))) + rockAt(vec2(at + vec2(0, 16))) + rockAt(vec2(at - vec2(0, 16)))) / 4
  const hollow = clamp(0.75 + (high - around) * 0.05, 0.1, 1.2)
  const toward = vec3(-at.x, 130 - high, -at.y)
  const reach = length(toward)
  let shade = 1
  for (let i = 1; i < 12; i++) {
    const s = (i * i) / 300
    shade = min(shade, smoothstep(-8, 4, high + toward.y * s - rockAt(vec2(at + toward.xz * s))))
  }
  const key = (max(dot(n, toward) / reach, 0) * shade) / (1 + pow(reach / 330, 2))
  const sky = clamp(0.62 * n.y - 0.3 * n.z + 0.34 * n.x, 0, 1) * hollow
  return vec4(sky, key * hollow, streamAt(at), dropAt(length(at)) + 1)
})

// The fountain over the crater. A burst flings out all its sparks at once, so where a spot is
// and how old the burst is tell how fast a spark left to be there, and speeds are dealt out on
// a grid. The last burst is the one a tool call sets off.
const FOUNT = vec2(560, 640)
const FOUNT_AT = vec2(280, 230)
const spray: Buffer = buffer({ size: [280, 320], float: 16, filter: 'linear' }, p => {
  const q = vec2(p.uv * FOUNT - FOUNT_AT)
  const fire = mind.at(vec2(FIRE, 0))
  const mood = mind.at(vec2(MOOD, 0))
  let heat = 0
  for (let i = 0; i < 7; i++) {
    const run = fire.x / 3 + i / 6
    const seed = i < 6 ? floor(run) * 7 + i * 31 : mind.at(vec2(STRIKE, 0)).y * 5
    const t = max(i < 6 ? fract(run) * 3 : mood.y, 0.04)
    const speed = vec2(q.x / t - 50 * (hash(seed) - 0.5), (q.y + 24) / t + 70 * t)
    const top = (i < 6 ? 250 + 70 * hash(seed + 5) : 360) * (0.45 + 0.85 * noise(vec2((14 * speed.x) / max(speed.y, 1) + seed, seed)))
    const isIn = smoothstep(top, top * 0.8, length(speed)) * smoothstep(0.42, 0.24, abs(speed.x) / max(speed.y, 1))
    if (isIn > 0) {
      const gout = noise(vec2(speed * 0.04 + seed)) * 0.55 + noise(vec2(speed * 0.13 + seed)) * 0.45
      const c = vec2(floor(vec2(speed / 11)))
      const deal = vec2(speckle(vec2(c + seed)), speckle(vec2(c.yx + seed + 50)))
      const spark = smoothstep(2.6, 0.8, length(vec2(speed / 11 - c - 0.2 - deal * 0.6)) * 11 * t) * (deal.x > 0.35 ? 1.15 - 0.34 * t * (0.5 + deal.y) : 0)
      heat = max(heat, isIn * max(smoothstep(0.42, 0.7, gout) * 1.3 * exp(-t * 1.3), spark))
    }
  }
  const lands = smoothstep(-230, -60, q.y + 0.4 * abs(q.x))
  return vec4(max(heat * lands, spray.at(p.cell).x * exp(-dt * 5)), 0, 0, 1)
})

// Where each error hangs in the sky as a falling star: the lane, x in the lane, its height.
const STARS = table([[1, -84, 0.93], [-1, -88, 0.92], [1, 40, 0.965], [-1, 150, 0.84], [-1, 40, 0.965], [1, 110, 0.86]])

// A flying reptile seen from the front, in four stages of a wing beat, one above the other.
const KITE = vec2(136, 64)
const kite: Buffer = buffer({ size: [136, 256], float: 16, filter: 'linear' }, p => {
  const row = floor(p.cell.y / 64)
  const q = vec2(p.cell.x + 0.5 - 68, p.cell.y - row * 64 + 0.5 - 34)
  const beat = sin(time * 3.1 + row * PI * 0.5)
  const wide = abs(q.x)
  // A long finger holds out each wing, with skin stretched from its tip to the hip.
  const front = wide < 22 ? mix(3, 8 + 7 * beat, wide / 22) : mix(8 + 7 * beat, 17 * beat - 4, (wide - 22) / 44)
  const depth = 19 * pow(max(1 - wide / 66, 0), 0.6) * (1 - 0.22 * abs(sin(wide * 0.12)))
  const into = (front - q.y) / max(depth, 0.5)
  let drawn = vec4(0)
  if (wide < 66 && into > 0 && into < 1) {
    const bone = into < 0.14 || abs(fract(wide / 15 + into * 0.4) - 0.5) < 0.07
    drawn = inked(vec3(1, 0.46, 0.2), bone ? 0.62 : 0.3 - 0.14 * into)
  }
  const chest = vec2(q.x / 5.5, (q.y + 2) / 10)
  if (dot(chest, chest) < 1) drawn = inked(vec3(0.75, 0.5, 0.5), 0.3 + 0.3 * (1 - chest.y))
  // Its head is turned aside, with a crest behind and a long beak in front.
  const skull = vec2(q.x + 2, q.y - 11)
  if (abs(skull.y - 0.36 * skull.x) < 3.6 * (1 - abs(skull.x) / 22)) drawn = inked(vec3(1, 0.62, 0.36), 0.6)
  return drawn
})

// Flying reptiles, one for each running subagent, on wide slow circles: where each one is,
// how small, whether it is there.
const flock: Buffer = buffer({ size: [6, 1], float: 32, filter: 'nearest' }, p => {
  const i = p.cell.x
  const lane = mod(i, 2) < 0.5 ? laneLeft() : laneRight()
  const high = 0.9 - 0.055 * i + 0.4 * (1 - clamp(now.agents - i, 0, 1))
  return vec4(
    lane + 130 * sin(time * 0.17 + i * 2.2),
    size.y * high + 14 * sin(time * 0.6 + i),
    1 / (big() * (1.02 - 0.09 * i)),
    now.agents > i + 0.01 ? 1 : 0,
  )
})

// The far things: the sky, the ash and the lightning in it, the mountain, the forest at its
// foot, the lake of lava and the bank she stands on.
const far: Buffer = buffer({ size: [880, 420], float: 16, filter: 'linear' }, p => {
  const q = vec2(p.uv * size)
  const fire = mind.at(vec2(FIRE, 0))
  const mood = mind.at(vec2(MOOD, 0))
  const zoom = big()
  const g = vec2((q - peak()) / zoom + vec2(mood.z * 0.6, 0))
  const high = q.y / size.y
  const pulse = 0.86 + 0.14 * sin(fire.x * 1.9) + 0.3 * fire.w
  const flash = exp(-mood.y * 3.4)

  // A night red with fire near the ground, under clouds of ash lit from the crater's side.
  const loft = vec2(g.x * 0.006 - time * 0.02, g.y * 0.012)
  const veil = grain(loft) * 0.6 + grain(vec2(loft * 2.7)) * 0.4
  const turned = veil - grain(vec2(loft - 0.3)) * 0.6 - grain(vec2(loft * 2.7 - 0.5)) * 0.4 + 0.3 * grain(vec2(loft * 8)) - 0.15
  const dusk = exp(-max(high - 0.2, 0) * 3.4)
  const near = exp(-length(g) / 420)
  const edge = smoothstep(-0.05, 0.3, turned) * smoothstep(0.3, 0.6, veil)
  const air = 0.01 + 0.1 * dusk + (0.04 + 0.5 * edge) * (0.26 * high + near * pulse + 0.4 * dusk) + 0.14 * flash * edge * high
  let drawn = vec4(vec3(mix(vec3(0.56, 0.42, 0.38), vec3(1, 0.3, 0.14), clamp(dusk + near, 0, 1))) * (0.05 + 1.1 * air), air)

  // The ash rises in billows, red below and moonlit on top.
  const lean = g.x - 0.12 * g.y - 20 * sin(g.y * 0.01 - fire.x * 0.3)
  const half = 60 + 0.55 * max(g.y, 0)
  const puff = vec2(lean * 0.016, g.y * 0.014 - fire.x * 0.36)
  const billow = grain(puff) * 0.55 + grain(vec2(puff * 2.3)) * 0.3 + grain(vec2(puff * 5.1)) * 0.15
  const under = grain(vec2(puff + vec2(0.24, -0.5))) * 0.55 + grain(vec2(puff * 2.3 + vec2(0.3, -0.7))) * 0.3
  const ash = smoothstep(0, 0.3, 1 - abs(lean) / half + 1.3 * (billow - 0.5)) * smoothstep(-14, 6, g.y)
  if (ash > 0.02) {
    const glow = clamp(exp(-max(g.y, 0) / 190) * pulse, 0, 1)
    const body = smoothstep(-0.26, 0.3, billow - 0.075 - under)
    const cold = clamp((1 - body) * 0.4 + 0.4 * (lean / half + 0.3), 0, 1)
    const lit = clamp((0.02 + 0.9 * body * body) * (0.24 + 1.1 * glow) + 0.2 * cold * body + flash * 0.3 * body, 0.03, 1)
    const color = vec3(mix(vec3(mix(ASH, vec3(0.6, 0.64, 0.8), cold)), vec3(1, 0.4, 0.13), clamp(glow * 1.2, 0, 1)))
    drawn = vec4(mix(drawn, vec4(color * (0.08 + 1.1 * lit), lit), ash))
  }

  // Lightning forks through the ash at each tool call.
  if (mood.y < 0.6 && g.y > 20) {
    const jag = 70 * (noise(vec2(g.y * 0.035, mind.at(vec2(STRIKE, 0)).y * 7.3)) - 0.5) + 24 * (noise(vec2(g.y * 0.14, 40)) - 0.5)
    const bolt = smoothstep(4.5, 0.6, abs(lean - jag)) * flash * smoothstep(330, 200, g.y)
    drawn = vec4(drawn.rgb + vec3(0.8, 0.84, 1) * bolt, clamp(drawn.w + bolt, 0, 1))
  }

  // The falling stars, brightest at the head.
  let star = vec4(0, 99, 0, -1)
  for (let i = 0; i < 6; i++) {
    const from = vec2(q - laneSpot(STARS.at(i)))
    const along = from.x * 0.62 + from.y * 0.78
    const across = abs(from.y * 0.62 - from.x * 0.78)
    if (now.broken > i + 0.5 && along > -9 && along < 150 && across < 11 && across < star.y) star = vec4(along, across, 0, i)
  }
  if (star.w >= 0) {
    const tail = clamp(star.x / 150, 0, 1)
    const lick = noise(vec2(star.x * 0.07 - time * 4, star.y * 0.3 + star.w * 9))
    const heat = star.x < 0 ? smoothstep(9, 4, length(star.xy)) : smoothstep(1, 0.3, star.y / (9.5 * (1 - tail) + 1)) * (1 - tail) * (0.6 + 0.7 * lick)
    if (heat > drawn.w) drawn = vec4(vec3(1.1, 0.24 + 0.7 * heat * heat, 0.14 + 0.4 * heat * heat * heat) * heat, heat)
  }

  // The mountain, lit by what it spits out.
  const rock = mount.sample(vec2((g + RANGE_AT) / RANGE))
  if (rock.w > 0) {
    const down = rock.w
    const run = noise(vec2(rock.z * 0.2 + 40, down * 0.02 - fire.y)) * 0.5 + noise(vec2(rock.z * 0.4 + 90, down * 0.06 - fire.y * 3)) * 0.5
    // What a tool call throws up runs down the streams as a hotter front.
    const front = mood.y * 190 - down
    const surge = smoothstep(0, 80, front) * exp(-max(front, 0) / 160)
    // White where it runs hottest, with darker crust riding on it.
    const heat = smoothstep(4, -5, rock.z) * (0.1 + 1.9 * run * run + 0.35 * surge) * mix(1.1, 0.8, clamp(down / 500, 0, 1))
    const spill = exp(-max(rock.z, 0) / 34) * (0.55 + 0.5 * run + 0.5 * surge)
    const warm = 3 * rock.y * pulse + (0.1 + 1.3 * rock.x) * spill
    const lit = clamp(0.03 + 0.2 * rock.x * rock.x + warm * 0.8, 0.03, 1)
    drawn = vec4(vec3(mix(ROCK, vec3(1, 0.36, 0.12), clamp(warm * 1.6, 0, 1))) * (0.06 + 1.1 * lit), lit)
    if (heat > 0.2) drawn = molten(heat)
  }
  const into = vec2((g + FOUNT_AT) / FOUNT)
  if (into.x > 0 && into.x < 1 && into.y > 0 && into.y < 1) {
    const heat = spray.sample(into).x
    drawn = vec4(mix(drawn, molten(heat), smoothstep(0.06, 0.3, heat)))
  }

  let flier = vec3(0, 0, -1)
  for (let i = 0; i < 6; i++) {
    const one = flock.at(vec2(i, 0))
    const from = vec2((q - one.xy) * one.z)
    if (one.w > 0 && abs(from.x) < 67 && abs(from.y) < 31) flier = vec3(from + KITE * 0.5, i)
  }
  if (flier.z >= 0) drawn = over(drawn, kite.sample(vec2(flier.x / 136, (flier.y + 64 * mod(flier.z, 4)) / 256)))

  // Trees at its foot, no bigger than splinters, black against the glow.
  const shore = size.y * (0.075 + 0.1 * fire.z) + 9 * noise(vec2(q.x * 0.03, 30))
  const tree = q.x / (9 * zoom)
  const tall = hash(floor(tree))
  const wood = shore + zoom * (14 + 90 * noise(vec2(q.x * 0.007, 5)) + (8 + 40 * tall * tall) * (1 - 2 * abs(fract(tree) - 0.5)))
  if (q.y < wood) {
    const lit = 0.03 + 0.14 * smoothstep(7, 0, wood - q.y) + (0.1 + 0.5 * noise(vec2(q * 0.16))) * exp((shore - q.y) / 24)
    drawn = vec4(vec3(1, 0.34, 0.15) * (0.02 + 0.8 * lit), lit)
  }

  // A lake of lava that rises with the context, under a black crust that drifts and cracks.
  if (q.y < shore) {
    const nearness = 1 - q.y / shore
    // Plates of crust, seen low across the lake, wider than they are deep.
    const x = ((q.x - size.x * 0.5) * 0.03) / (0.6 + nearness)
    const y = 14 / (0.6 + nearness)
    const crack = abs(noise(vec2(x + fire.y * 0.5, y + 60)) - 0.5) + 0.35 * abs(noise(vec2(x * 2.6 + fire.y * 0.7, y * 2)) - 0.5)
    drawn = molten(0.03 + 0.8 * smoothstep(0.08, 0, crack) + (0.26 + 0.3 * exp(-abs(g.x) / 110)) * smoothstep(0.24, 0, crack) + 0.4 * smoothstep(5, 0, shore - q.y))
  }

  // The bank she stands on, its edge lit by the lake.
  const ledge = (q.x - laneRight()) / zoom + 78 + 34 * (noise(vec2(q.y * 0.05, 3)) - 0.5)
  const bank = zoom * (110 * smoothstep(-6, 90, ledge) + 26 * noise(vec2(q.x * 0.03, 7)) + 9 * noise(vec2(q.x * 0.12, 7)))
  if (ledge > 0 && q.y < bank) {
    const stone = clamp((grain(vec2(q.x * 0.05, q.y * 0.12)) * 0.6 + grain(vec2(q.x * 0.17, q.y * 0.3)) * 0.4 - 0.3) * 2, 0, 1)
    const spill = exp(-ledge / 46) * pulse
    const top = smoothstep(9, 0, bank - q.y)
    const lit = clamp(0.03 + 0.32 * stone * stone + (0.08 + 0.7 * stone) * 0.7 * spill + 0.3 * top * stone, 0.03, 1)
    drawn = vec4(vec3(mix(ROCK, vec3(1, 0.4, 0.14), clamp(spill * 1.3 + 0.5 * top, 0, 1))) * (0.06 + 0.95 * lit), lit)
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
  let drawn = far.sample(vec2(q / size))
  const body = vec2(((q - footing()) / (zoom * SIZE) + FEET) / FRAME)
  if (body.x > 0 && body.x < 1 && body.y > 0 && body.y < 1) drawn = over(drawn, skin.sample(body))

  // Embers on the wind, one to a patch of air. Her roar blows them away from her.
  const gust = 90 * strike.x * exp(-strike.x * 1.6)
  const air = vec2((q + vec2(gust - 24 * time + 14 * sin(time * 0.8 + q.y * 0.012), -38 * time)) / (74 * zoom))
  const c = vec2(floor(air))
  const deal = vec2(speckle(c), speckle(vec2(c.yx + 40)))
  const spark = smoothstep(0.032, 0.01, length(vec2(air - c - 0.15 - deal * 0.7))) * (deal.x > 0.6 ? 0.6 + 0.4 * sin(time * 3 + deal.y * 40) : 0)
  if (spark > max(drawn.w, 0.12)) drawn = molten(spark)

  // Light lingers a moment, or things crossing a spot flicker enough for the app to
  // freeze the scene.
  const kept = vec4(solid.at(p.cell) * exp(-dt * 13))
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
  const glow = vec3(solid.sample(uv, 2).rgb * 0.08 + solid.sample(uv, 4.5).rgb * 0.2)
  // The light and shade behind the characters give a body its weight.
  const shade = vec3(solid.sample(uv, 0.4).rgb * 0.6)
  const ink = 0.75 * letter(vec2(p.point / cellSize() - cell), drawn.w, p.px)
  return vec4(vec3(0.082, 0.066, 0.076) + shade + glow + drawn.rgb * ink, 1)
})

export default shader({ fps: 60, passes: [font, inks, room, grit, mind, mount, spray, kite, flock, far, skull, bones, guess, head, legs, flesh, mold, skin, solid, cells, show] })
