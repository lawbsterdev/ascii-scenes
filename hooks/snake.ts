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

const SKIN = vec3(1, 0.2, 0.74)
const SHADOW = vec3(0.5, 0.08, 0.78)
const BAND = vec3(0.25, 0.5, 1)
const BELLY = vec3(1, 0.74, 0.84)
const GOLD = vec3(1, 0.82, 0.24)
const STONE = vec3(0.5, 0.5, 0.6)
const VINE = vec3(0.3, 0.62, 0.42)
const EMBER = vec3(1, 0.22, 0.16)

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
// The nearest x to this one that no panel covers.
const inRoom = (x: number): number => {
  const free = room.at(vec2(0, 0))
  return clamp(x, free.x + 60, free.y - 60)
}
// A spot given as its lane (1 is the right one), its x in the lane, and its share of the height.
const laneSpot = (spot: vec3): vec2 =>
  vec2((spot.x > 0 ? laneRight() : laneLeft()) + spot.y, size.y * spot.z)

// She grows with the window.
const big = (): number => clamp(size.y / 880, 0.75, 1.4)

const HEAD = 0
const GAIT = 1
const SENSE = 2
const LULL = 3
const STRIKE = 4
const FACE = 5
const CROWN = 6

// Her body keeps to the path her head took, marked every GAP points.
const GAP = 24
const MARKS = 120
// How much of her the neck is, which rises off the wall when she rears.
const NECK = 250

// Her mind, one texel a thought:
//   HEAD    where the root of her neck is on the wall, the way it points
//   GAIT    speed, distance since the last mark, distance in all, 1 when a mark is due
//   SENSE   where the cursor is, seconds until she loses interest, seconds left at the box
//   LULL    whether Claude was busy, the side she lives on, seconds until she crosses over,
//           seconds since a tool call
//   STRIKE  where the last press landed, seconds since, the last beat
//   FACE    how far she has reared up, how wide her mouth is, how closely she watches the
//           cursor, 1 once she exists
//   CROWN   where her head hangs when she is reared up, where her neck leaves the wall
// The app empties buffers now and then, so FACE.w 0 starts her over.
const mind: Buffer = buffer({ size: [7, 1], float: 32, filter: 'nearest' }, p => {
  const slot = p.cell.x
  const step = min(dt, 0.05)
  const head = mind.at(vec2(HEAD, 0))
  const gait = mind.at(vec2(GAIT, 0))
  const sense = mind.at(vec2(SENSE, 0))
  const lull = mind.at(vec2(LULL, 0))
  const strike = mind.at(vec2(STRIKE, 0))
  const face = mind.at(vec2(FACE, 0))
  const isNew = face.w < 0.5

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
  const isHunting = isHere && care > 0

  const hasStopped = lull.x > 0.5 && now.busy <= 0.5
  const rest = isNew || now.busy > 0.5 ? 0 : hasStopped ? 8 : max(sense.w - step, 0)
  const isAtBox = !isHunting && (rest > 0 || now.waiting > 0.5)
  if (slot === SENSE) return vec4(cursor, isHere ? care : 0, rest)

  if (slot === STRIKE) {
    if (isNew) return vec4(0, 0, 9, now.beat)
    return isPress ? vec4(cursor, 0, now.beat) : vec4(strike.xy, min(strike.z + step, 9), now.beat)
  }

  const middle = (chatLeft() + chatRight()) * 0.5
  let side = isNew ? 1 : lull.y
  let wait = isNew ? 13 : lull.z - step
  if (isHunting) {
    side = cursor.x > middle ? 1 : -1
    wait = 12
  } else if (wait <= 0) {
    side = -side
    wait = now.busy > 0.5 ? 13 : 22
  }
  if (slot === LULL) return vec4(now.busy, side, wait, isNew ? 9 : now.beat !== strike.w ? 0 : min(lull.w + step, 9))

  const laneX = side > 0 ? laneRight() : laneLeft()
  const pos = isNew ? vec2(laneX, size.y * 0.55) : vec2(head.xy)
  const way = isNew ? vec2(-0.6, 0.8) : vec2(head.zw)
  // Left alone, she winds around the lane, over her own coils.
  const round = time * 0.42
  let goal = vec2(laneX + 118 * cos(round), size.y * (0.5 + 0.27 * sin(round * 0.8 + 1)))
  let pace = now.busy > 0.5 ? 170 : 105
  if (abs(laneX - pos.x) > 230) pace = 330
  if (isAtBox) {
    goal = vec2(laneX, size.y * 0.26)
    pace = 240
  }
  if (isHunting) {
    // The chat hides her, so a cursor over it is watched from the edge.
    const beside = side > 0 ? max(cursor.x, chatRight() + 120) : min(cursor.x, chatLeft() - 120)
    goal = vec2(inRoom(beside), clamp(cursor.y - 250, 90, size.y - 330))
    pace = 370
  }
  const ahead = vec2(goal - pos)
  const left = length(ahead)
  // Her neck leaves the wall NECK points behind its root, and reaches a cursor near there.
  const back = max((NECK - gait.y) / GAP, 0)
  const root = vec2(mix(trail.at(vec2(floor(back), 0)).xy, trail.at(vec2(floor(back) + 1, 0)).xy, fract(back)))
  const prey = isHunting ? cursor : vec2(root + vec2(14, 330))
  const reaching = vec2(prey - root)
  // Without room for her neck above, she circles lower first.
  const isNear = root.y < size.y - 300 && (isHunting ? length(reaching) < (face.x > 0.3 ? 420 : 340) : left < 130)
  const isThere = (isHunting || isAtBox) && isNear && !isNew
  const speed = isNew ? 0 : mix(gait.x, isThere ? 0 : min(pace, (isHunting ? 170 : 60) + left * 1.6), 1 - exp(-step * 4))

  // She steers toward the goal, swinging from side to side as she goes.
  const swing = 0.62 * sin(gait.z * 0.021)
  const straight = vec2(normalize(vec2(ahead + 0.01)))
  const wanted = vec2(straight.x * cos(swing) - straight.y * sin(swing), straight.x * sin(swing) + straight.y * cos(swing))
  const turned = vec2(normalize(vec2(mix(way, wanted, 1 - exp(-step * (0.6 + speed * 0.011))) + vec2(0.0003, 0))))
  if (slot === HEAD) return vec4(pos + turned * speed * step, turned)
  if (slot === GAIT) {
    const since = isNew ? 0 : gait.y + speed * step
    return vec4(speed, since >= GAP ? since - GAP : since, isNew ? 0 : mod(gait.z + speed * step, 5984), since >= GAP ? 1 : 0)
  }

  if (slot === CROWN) {
    const crown = mind.at(vec2(CROWN, 0))
    const far = max(length(reaching), 1)
    // She always stands over her own coils, so a low cursor is looked down on.
    const lean = vec2(root + (reaching / far) * clamp(far - 84, 60, 225) + vec2(0, 40))
    const to = vec2(lean.x, max(lean.y, root.y + 205))
    return isNew || face.x < 0.02 ? vec4(root + vec2(0, 150), root) : vec4(mix(crown.xy, to, 1 - exp(-step * 3.2)), root)
  }
  const isUp = isThere && speed < 60
  const isSnap = strike.z < 0.34
  const gape = isSnap ? 1.15 : isPress ? 1.15 : isUp && isHunting ? 0.42 + 0.12 * sin(time * 1.4) : 0.04
  return vec4(
    isNew ? 0 : mix(face.x, isUp || (isSnap && isHunting) ? 1 : 0, 1 - exp(-step * (isUp ? 3.4 : 5))),
    isNew ? 0 : mix(face.y, gape, 1 - exp(-step * (isSnap ? 22 : 6))),
    isNew ? 0 : mix(face.z, isHunting ? 1 : 0, 1 - exp(-step * 6)),
    1,
  )
})

const trail: Buffer = buffer({ size: [MARKS, 1], float: 32, filter: 'nearest' }, p => {
  const i = p.cell.x
  const head = mind.at(vec2(HEAD, 0))
  const gait = mind.at(vec2(GAIT, 0))
  const was = trail.at(p.cell)
  if (was.w < 0.5) {
    // She starts already wound through both lanes.
    const s = (i + 1) * GAP
    const along = smoothstep(620, 1500, s)
    return vec4(mix(laneRight(), laneLeft(), along) + 96 * sin(s * 0.0105), size.y * 0.55 - 150 * sin(s * 0.0088), 0, 1)
  }
  if (gait.w < 0.5) return was
  return i < 0.5 ? vec4(head.xy - head.zw * gait.y, 0, 1) : trail.at(vec2(i - 1, 0))
})

const lengthOf = (): number => 2050 + 780 * now.fill
const alongAt = (i: number): number => (i < 0.5 ? 0 : mind.at(vec2(GAIT, 0)).y + (i - 1) * GAP)

// Her spine as it is drawn: x, y, 0, radius.
const spine: Buffer = buffer({ size: [121, 1], float: 32, filter: 'nearest' }, p => {
  const i = p.cell.x
  const head = mind.at(vec2(HEAD, 0))
  const face = mind.at(vec2(FACE, 0))
  const sense = mind.at(vec2(SENSE, 0))
  const strike = mind.at(vec2(STRIKE, 0))
  const s = alongAt(i)
  const at = i < 0.5 ? vec2(head.xy) : vec2(trail.at(vec2(i - 1, 0)).xy)
  const up = clamp(1 - s / NECK, 0, 1)
  // Reared up, her neck curves off the wall and then stands straight under her head.
  const crown = mind.at(vec2(CROWN, 0))
  const root = vec2(crown.zw)
  const sway = vec2(15 * sin(time * 1.1), 5 * sin(time * 2.2))
  const lunge = 1 - smoothstep(0.05, 0.7, strike.z)
  const aim = vec2(sense.xy - crown.xy)
  const peak = vec2(crown.xy + sway + normalize(vec2(aim + 0.01)) * lunge * min(length(aim), 120))
  const pull = vec2(at - root)
  const low = vec2(root + normalize(vec2(pull + 0.01)) * 70 + vec2(0, 30))
  const high = vec2(peak - vec2(0, 118))
  const down = 1 - up
  const stood = vec2(root * down * down * down + low * 3 * down * down * up + high * 3 * down * up * up + peak * up * up * up)
  const rise = face.x * smoothstep(0, 0.3, up)

  const drawn = vec2(mix(at, stood, rise))

  const long = lengthOf()
  const thin = pow(clamp((long - s) / 1000, 0, 1), 0.75)
  const hood = 1 + 2.1 * face.x * exp(-pow((s - 82) / 52, 2))
  const breath = 1 + 0.025 * sin(time * 1.5 - s * 0.012)
  const r = (s > long ? 0 : (18 + 17 * smoothstep(60, 620, s)) * big() * thin * hood * breath)
  return vec4(drawn, 0, r)
})

// How many times 60 pieces her body has.
const SPANS = 2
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

const KEY = vec3(-0.42, 0.68, 0.6)
// Violet in the dark, the skin's own color in the light, and nearly white where it shines.
const glossy = (color: vec3, lit: number): vec4 => {
  const tint = lit < 0.5 ? vec3(mix(SHADOW, color, lit * 2)) : vec3(mix(color, vec3(1, 0.86, 0.98), (lit - 0.5) * 1.1))
  return vec4(tint * (0.2 + 0.85 * lit), clamp(lit, 0.04, 1))
}

// Her skin in light and shade.
const scaled = (part: vec4): vec4 => {
  const across = length(part.xy)
  const up = sqrt(max(1 - across * across, 0))
  const s = part.z
  const face = mind.at(vec2(FACE, 0))
  const throat = face.x * smoothstep(NECK, NECK - 70, s)
  // The hood is a flat sheet, so it takes the light evenly.
  const lean = vec3(normalize(vec3(part.xy * (1 - 0.6 * throat), up + 0.4 * throat)))
  const gait = mind.at(vec2(GAIT, 0))
  const around = atan(across, max(up, 0.01)) * part.w

  // Rows of overlapping scales, each a small dome. They soften as she runs, as sharp ones
  // sliding by flicker enough for the app to freeze the scene.
  const rush = clamp(gait.x / 200, 0, 1)
  const fine = clamp(part.w / 24, 0.45, 1)
  const u = s / (25 * fine)
  const w = around / (19 * fine)
  const f = abs(fract(u + w) - 0.5) * 2
  const g = abs(fract(u - w) - 0.5) * 2
  const dome = 1 - max(f, g)
  const tip = fract(u + w) + fract(u - w) - 1
  let net = mix((0.1 + 1.2 * smoothstep(0.04, 0.5, dome)) * (0.9 + 0.5 * tip), 0.85, 0.88 * rush)

  // Dark saddles down her back, each with a bright edge.
  // No two are as long or as wide, and their edges fray along the scales.
  const drift = noise(vec2(s * 0.011, 3))
  const saddle = sin(s * 0.03 + 7 * drift) + 0.7 * cos(across * 2.6) - 0.75 + 0.9 * noise(vec2(s * 0.02, 60)) + 0.16 * (f - g)
  const isEdge = smoothstep(0.3, 0.1, abs(saddle))
  const isSaddle = smoothstep(-0.05, 0.12, saddle)
  let color = vec3(mix(SKIN, BAND, max(isSaddle, isEdge)))
  // Between them a paler blotch on each side.
  const blotch = smoothstep(0.62, 0.72, noise(vec2(s * 0.045 + 9, around * 0.05 + 30))) * smoothstep(0.35, 0.6, across) * (1 - isSaddle)
  color = vec3(mix(color, BELLY, 0.7 * blotch))
  let tone = mix(1, 0.5 + 0.25 * rush, isSaddle) + (0.6 - 0.4 * rush) * isEdge
  // Reared up, her throat shows: broad plates, and ribs that spread the hood.
  if (throat > 0.4) {
    const plate = fract(s / 15)
    const isPlate = across < 0.46
    const rib = 0.62 + 0.38 * sin(across * 15 + s * 0.05)
    color = isPlate ? BELLY : SKIN
    tone = isPlate ? 0.35 + 0.75 * plate : rib * (1.1 - 0.35 * across)
    if (isPlate) net = 1
    if (abs(s - 128) < 11 && !isPlate) color = GOLD
  }
  const key = max(dot(lean, KEY), 0)
  const shine = pow(max(dot(lean, vec3(-0.25, 0.42, 0.87)), 0), 26)
  const edge = pow(1 - up, 2.4)
  const lull = mind.at(vec2(LULL, 0))
  // Each tool call sends a glow down her whole length.
  const wave = (s - lull.w * 1500) / 110
  const glow = exp(-wave * wave)
  const lit = clamp((0.13 + 0.95 * key * sqrt(key)) * net * tone + 0.5 * shine * dome + 0.34 * edge * (0.4 + 0.6 * dome) + 0.26 * glow * (0.5 + dome), 0.03, 1)
  return glossy(color, lit)
}

// Which way her head points, as three axes: ahead, up and out of her right side. Then its
// joints around its middle in the window: two fangs, root to tip, and the tongue: root,
// fork and two tips.
const AHEAD = 0
const ABOVE = 1
const BESIDE = 2
const FANGS = 3
const TONGUE = 7
const crossed = (a: vec3, b: vec3): vec3 => vec3(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x)
const pose: Buffer = buffer({ size: [11, 1], float: 32, filter: 'nearest' }, p => {
  const slot = p.cell.x
  const head = mind.at(vec2(HEAD, 0))
  const face = mind.at(vec2(FACE, 0))
  const sense = mind.at(vec2(SENSE, 0))
  const at = spine.at(vec2(0, 0))
  const look = vec2(sense.xy - at.xy)
  const eager = face.z
  const aim = vec2(normalize(vec2(look + 0.01)) * min(length(look) / 260, 0.6) * eager)
  const wander = vec2(0.35 * sin(time * 0.5), -0.12)
  const front = vec3(normalize(vec3(aim + wander * (1 - eager), 0.75)))
  const ahead = vec3(normalize(vec3(mix(vec3(head.zw, 0.12), front, face.x))))
  const lift = vec3(mix(vec3(0, 0.25, 0.97), vec3(0, 1, 0.15), face.x))
  const above = vec3(normalize(vec3(lift - ahead * dot(lift, ahead))))
  const beside = crossed(ahead, above)
  if (slot === AHEAD) return vec4(ahead, 0)
  if (slot === ABOVE) return vec4(above, 0)
  if (slot === BESIDE) return vec4(beside, 0)

  const gape = face.y
  let on = vec3(0)
  let r = 0
  if (slot < TONGUE) {
    const k = slot - FANGS
    const hand = k < 1.5 ? -1 : 1
    const isTip = mod(k, 2) > 0.5
    on = isTip ? vec3(31, -7 - 25 * clamp(gape * 1.6, 0, 1), 8 * hand) : vec3(38, -4, 9 * hand)
    r = isTip ? 0.5 : 3.2
  } else {
    // The tongue flicks out in bursts.
    const k = slot - TONGUE
    const out = smoothstep(0.25, 0.6, sin(time * 1.7)) * (0.75 + 0.25 * sin(time * 9))
    const wag = 5 * sin(time * 11)
    on = k < 0.5 ? vec3(40, -8, 0) : k < 1.5 ? vec3(44 + 26 * out, -10 + wag * 0.4, 0) : vec3(46 + 44 * out, -9 + wag, k < 2.5 ? -9 * out : 9 * out)
    r = k < 0.5 ? 2.2 : k < 1.5 ? 1.8 : 1
  }
  return vec4(ahead * on.x + above * on.y + beside * on.z, r)
})

const HINGE = vec2(-14, -5)
// How far a spot is from her head: x ahead, y up, z to her side.
const skullAt = (at: vec3, gape: number): number => {
  const wide = abs(at.z)
  const crown = oval(vec3(at - vec3(-4, 3, 0)), vec3(37, 16, 23))
  // The glands behind her jaws make her head broad and her neck look thin.
  const cheek = oval(vec3(at.x + 18, at.y + 1, wide - 22), vec3(25, 14, 15))
  const snout = oval(vec3(at - vec3(32, 0, 0)), vec3(27, 11, 15.5))
  // Brows that jut out over her eyes and come to a point behind them.
  const brow = oval(vec3(at.x - 13, at.y - 12.5 + 0.22 * (at.x - 13), wide - 17), vec3(19, 4, 7.5))
  const top = joined(joined(joined(crown, cheek, 10), snout, 16), brow, 4)
  const cut = max(top, -(at.y + 6 + 0.05 * at.x) * (at.x > -16 ? 1 : 0.0))
  const c = cos(gape * 0.75)
  const s = sin(gape * 0.75)
  const from = vec2(at.xy - HINGE)
  const jaw = oval(vec3(from.x * c - from.y * s - 29, from.x * s + from.y * c + 6, at.z), vec3(37, 7, 18))
  return min(cut, jaw)
}

const SPAN = 104
const BIG = 2.15
const skull: Buffer = buffer({ size: [256, 256], float: 16, filter: 'linear' }, p => {
  const q = vec2(((p.cell + 0.5) / 256) * 2 * SPAN - SPAN)
  const ahead = vec3(pose.at(vec2(AHEAD, 0)).xyz)
  const above = vec3(pose.at(vec2(ABOVE, 0)).xyz)
  const beside = vec3(pose.at(vec2(BESIDE, 0)).xyz)
  const face = mind.at(vec2(FACE, 0))
  const gape = face.y

  let hit = vec4(0, 0, -999, 0)
  for (let i = 0; i < 2; i++) hit = limb(q, pose.at(vec2(FANGS + i * 2, 0)), pose.at(vec2(FANGS + i * 2 + 1, 0)), 1, hit)
  hit = limb(q, pose.at(vec2(TONGUE, 0)), pose.at(vec2(TONGUE + 1, 0)), 2, hit)
  for (let i = 0; i < 2; i++) hit = limb(q, pose.at(vec2(TONGUE + 1, 0)), pose.at(vec2(TONGUE + 2 + i, 0)), 2, hit)

  let z = 66
  let isSkin = false
  let here = vec3(0)
  if (length(q) < 70) {
    for (let i = 0; i < 26; i++) {
      const spot = vec3(q, z)
      here = vec3(dot(spot, ahead), dot(spot, above), dot(spot, beside))
      const near = skullAt(here, gape)
      if (near < 0.4) {
        isSkin = true
        break
      }
      z -= near * 0.85
      if (z < -66) break
    }
  }
  if (isSkin && z > hit.z) {
    const base = skullAt(here, gape)
    const n = vec3(normalize(vec3(
      skullAt(vec3(here + vec3(1, 0, 0)), gape) - base,
      skullAt(vec3(here + vec3(0, 1, 0)), gape) - base,
      skullAt(vec3(here + vec3(0, 0, 1)), gape) - base,
    )))
    const lean = vec3(ahead * n.x + above * n.y + beside * n.z)
    const key = max(dot(lean, KEY), 0)
    const shine = pow(max(dot(lean, vec3(-0.25, 0.42, 0.87)), 0), 22)
    const edge = pow(1 - max(lean.z, 0), 2.2)
    const eye = vec3(here.x - 18, here.y - 7, abs(here.z) - 18)
    const out = length(eye)
    if (out < 10.5) {
      // Gold eyes with a slit, set in a dark ring under the brow.
      const burn = (0.85 + 0.15 * now.waiting * sin(time * 3)) * (0.6 + 0.4 * smoothstep(9, 3, out))
      return out > 9.6 || abs(eye.x) < 1.1 ? vec4(0.03, 0.02, 0, 0.03) : vec4(vec3(mix(vec3(1, 0.4, 0.1), GOLD, smoothstep(9, 4, out))) * burn, burn)
    }
    // Inside her mouth, between palate and jaw.
    const isMouth = here.x > -12 && here.x < 54 && here.y < -4 && gape > 0.12 && ((n.y < -0.55 && here.y > -12) || (n.y > 0.55 && here.y < -7))
    if (isMouth) return inked(vec3(1, 0.2, 0.32), 0.16 + 0.4 * key)
    // Large plates on top of her head, small scales on its sides.
    const u = here.x / 11
    const w = here.z / 9
    const f = abs(fract(u + w) - 0.5) * 2
    const g = abs(fract(u - w) - 0.5) * 2
    const dome = 1 - max(f, g)
    const net = 0.25 + 1 * smoothstep(0, 0.4, dome)
    // A dark arrow on her crown, edged with light, points down her snout.
    const arrow = abs(here.z) - 3 - 0.3 * (34 - here.x)
    const isMask = smoothstep(1.5, -1.5, arrow) * smoothstep(-2, 4, here.y)
    const rim = smoothstep(3.4, 1, abs(arrow - 1)) * smoothstep(-2, 4, here.y)
    const lip = smoothstep(2.4, 0.8, abs(here.y + 6))
    const nostril = length(vec3(here.x - 50, here.y - 3, abs(here.z) - 7)) < 3 ? 0.1 : 1
    // A dark mark runs from each eye to the back of her head.
    const mark = smoothstep(5, 1.5, abs(abs(here.z) - 15 - 0.08 * (18 - here.x))) * smoothstep(22, 14, here.x)
    const color = vec3(mix(vec3(mix(SKIN, BAND, 0.9 * isMask)), BELLY, 0.8 * rim))
    const lit = clamp(((0.03 + 0.72 * key * key) * net * (1 - 0.8 * mark) * (1 - 0.35 * isMask + 0.6 * rim) + 0.3 * shine * dome + 0.4 * edge) * nostril - 0.4 * lip, 0.03, 1)
    return glossy(color, lit)
  }
  if (hit.z > -900) {
    if (hit.w > 1.95) return vec4(vec3(1, 0.25, 0.3) * 0.95, 0.8)
    return gape > 0.1 ? vec4(vec3(1, 0.96, 0.86) * (0.6 + 0.4 * hit.y), 0.9) : vec4(0)
  }
  return vec4(0)
})

// Where each running subagent's young climbs, and where each error cracks the wall: the
// lane, x in the lane, share of the height.
const BROOD = table([[1, -110, 0.8], [-1, 96, 0.72], [1, 120, 0.3], [-1, -104, 0.34], [1, 20, 0.9], [-1, 10, 0.88]])
const CRACKS = table([[1, 96, 0.72], [-1, -84, 0.6], [1, -92, 0.42], [-1, 88, 0.36], [1, 30, 0.2], [-1, 0, 0.86]])

// The wall and her on it, in light and shade, six samples a character: the color, and how
// dense a character it asks for.
const solid: Buffer = buffer({ size: [1464, 702], float: 16, filter: 'mipmap' }, p => {
  const q = vec2(((p.cell + 0.5) * cellSize()) / vec2(2, 3))
  if (q.x > size.x + 40 || q.y > size.y + 40) return vec4(0)
  const sense = mind.at(vec2(SENSE, 0))
  const toLight = vec2(q - sense.xy)
  const glare = exp(-dot(toLight, toLight) / 26000) * mind.at(vec2(FACE, 0)).z
  const crown = spine.at(vec2(0, 0))
  const toHead = vec2(q - crown.xy)
  const cast = exp(-dot(toHead, toHead) / 30000)
  const grain = speckle(vec2(q / CELL))

  // A temple wall: worn blocks, some of them carved.
  const row = floor(q.y / 62)
  const wide = 118 + 40 * hash(row)
  const shift = q.x + 200 * hash(row + 7)
  const block = row * 17 + floor(shift / wide)
  const in1 = vec2(fract(shift / wide) * wide, fract(q.y / 62) * 62)
  const gapX = min(in1.x, wide - in1.x)
  const gapY = min(in1.y, 62 - in1.y)
  const worn = 5 * noise(vec2(q * 0.06))
  const rim = min(gapX, gapY) - worn
  const rough = noise(vec2(q * 0.05 + block * 3)) * 0.6 + noise(vec2(q * 0.15 + 40)) * 0.4
  let relief = 0
  if (hash(block) > 0.62) {
    // A coiled snake cut into the stone.
    const from = vec2(in1 - vec2(wide * 0.5, 31))
    const r = length(from)
    const coil = r - atan(from.y, from.x) * 1.45
    relief = r < 25 ? smoothstep(0.32, 0.1, abs(fract(coil / 9.1) - 0.5)) : 0
  }
  const bevel = rim < 0 ? 0.12 : rim < 5 ? (gapY < gapX ? (in1.y > 31 ? 1.7 : 0.5) : in1.x < wide * 0.5 ? 1.45 : 0.6) : 1
  const face = (0.35 + 0.85 * rough) * bevel * (0.75 + 0.35 * hash(block + 3)) * (1 - 0.6 * relief)
  const fall = 0.55 + 0.45 * smoothstep(0, size.y, q.y)
  const lit = face * (0.26 * fall + 0.34 * glare + 0.15 * cast) * (0.75 + 0.4 * grain)
  let drawn = vec4(mix(STONE, SKIN, 0.5 * cast) * (0.12 + 0.95 * lit), lit)

  // Vines over the stone, swaying a little.
  const strand = floor(q.x / 74)
  const tall = size.y * (0.12 + 0.5 * hash(strand + 31))
  const down = size.y - q.y
  if (down < tall && hash(strand + 60) > 0.35) {
    const x = (strand + 0.3 + 0.4 * hash(strand + 12)) * 74 + (7 * sin(down * 0.03 + time * 0.5 + strand) + 5 * sin(down * 0.071)) * min(down / 90, 1)
    const off = q.x - x
    const leaf = 17 * abs(sin(down * 0.105 + strand)) * (1 - 0.5 * down / tall)
    const hand = sin(down * 0.0525 + strand * 0.5) > 0 ? 1 : -1
    if (abs(off) < 1.6 || (off * hand > 0 && abs(off) < leaf)) {
      const fold = 0.5 + 0.5 * sin(down * 0.21 + strand * 2 + abs(off) * 0.4)
      drawn = inked(VINE, (0.2 + 0.4 * fold) * (0.8 * fall + 0.7 * glare + 0.4 * cast))
    }
  }

  for (let i = 0; i < 6; i++) {
    if (now.broken > i + 0.5) {
      const at = laneSpot(CRACKS.at(i))
      const down1 = (at.y + 74 - q.y) / 148
      const jag = 46 * (noise(vec2(q.y * 0.055, i * 9 + 3)) - 0.5) + 14 * (noise(vec2(q.y * 0.21, i * 5)) - 0.5)
      const off = abs(q.x - at.x - jag)
      if (down1 > 0 && down1 < 1 && off < 9) {
        const core = smoothstep(3.6 * sin(PI * down1) + 0.6, 0.4, off)
        if (core > 0.05 || off < 5) drawn = vec4(EMBER * (0.12 + 0.95 * core), 0.1 + 0.85 * core)
      }
    }
    if (now.agents > i + 0.01) {
      const spot = laneSpot(BROOD.at(i))
      const grown = clamp(now.agents - i, 0, 1)
      const s = spot.y + 20 * sin(time * 0.4 + i) - q.y
      const bend = 17 * sin(s * 0.062 + time * 2.4 + i) * (0.4 + 0.6 * clamp(s / 90, 0, 1))
      const long = 160 * grown
      const r = s < 0 || s > long ? 0 : s < 20 ? 6 + 4 * sin(PI * clamp(s / 20, 0, 1)) : 7.5 * pow(1 - s / long, 0.6)
      const off = (q.x - spot.x - bend) / max(r, 0.01)
      if (r > 0.5 && abs(off) < 1) {
        const top = sqrt(1 - off * off)
        const ring = 0.6 + 0.4 * smoothstep(-0.3, 0.3, sin(s * 0.42))
        const isEye = s > 8 && s < 13 && abs(abs(off) - 0.6) < 0.25
        drawn = isEye ? vec4(GOLD, 1) : inked(BAND, clamp((0.15 + 0.85 * max(-0.45 * off + 0.75 * top, 0)) * ring, 0.05, 1))
      }
    }
  }

  // Her body: the turn below first, then the one over it, each shading what it lies on.
  const patch = reach.at(vec2(floor(p.cell / 8)))
  if (patch.x > -0.5) {
    const top = bodyAt(q, patch.x)
    const topAcross = length(top.xy)
    if (patch.y > -0.5 && topAcross > 0.96) {
      const under = bodyAt(q, patch.y)
      const across = length(under.xy)
      if (across < 1) drawn = scaled(under)
      else drawn = vec4(drawn * mix(0.25, 1, smoothstep(1, 1.7, across)))
    }
    if (topAcross < 1) drawn = scaled(top)
    else drawn = vec4(drawn * mix(0.18, 1, smoothstep(1, 1.75, topAcross)))
  }
  const inHead = vec2(toHead / (BIG * big() * SPAN * 2) + 0.5)
  if (inHead.x > 0 && inHead.x < 1 && inHead.y > 0 && inHead.y < 1) drawn = over(drawn, skull.sample(inHead))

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
  const glow = vec3(solid.sample(uv, 2).rgb * 0.13 + solid.sample(uv, 4.5).rgb * 0.24)
  // The light and shade behind the characters give a body its weight.
  const shade = vec3(solid.sample(uv, 0.8).rgb * 0.4)
  const ink = 0.9 * letter(vec2(p.point / cellSize() - cell), drawn.w, p.px)
  return vec4(vec3(0.092, 0.09, 0.102) + shade + glow + drawn.rgb * ink, 1)
})

export default shader({ fps: 60, passes: [font, inks, room, grit, mind, trail, spine, reach, pose, skull, solid, cells, show] })
