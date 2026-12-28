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
  spun: [0, 11],
})

// Everything is drawn as characters on a grid of cells, in points.
const CW = 5
const CH = 9
const CELL = vec2(CW, CH)
// Buffer sizes have to be constants, so the grid covers a 3840 x 2304 window.
const COLS = 768
const ROWS = 256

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
const KNOT = 34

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

const NEON = vec3(0.22, 1, 0.08)
const EMBER = vec3(1, 0.2, 0.16)
const SILK = vec3(0.62, 0.68, 0.66)

const hash = (n: number): number => fract(sin(n * 12.9898 + 4.1) * 43758.5453)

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

// The web: spokes from a hub behind the chat, tied to every edge of the window, and
// rings of thread knotted to them. Each knot sits a little off its even place.
const SPOKES = 26
const hub = (): vec2 => vec2((chatLeft() + chatRight()) * 0.5, size.y * 0.62)
const spokeAt = (slot: number): number => (slot + 0.5 * (hash(mod(slot, SPOKES) + 9) - 0.5)) * 0.24166
const knotAt = (slot: number, ring: number): vec2 => {
  const turn = spokeAt(slot)
  const r = 28 * pow(max(ring + 0.42 * (hash(mod(slot, SPOKES) * 31 + ring * 17) - 0.5), 0.2), 1.14)
  return vec2(hub() + vec2(cos(turn), sin(turn)) * r)
}
const slotAt = (q: vec2): number => {
  const rel = vec2(q - hub())
  const slot = floor(fract(atan(rel.y, rel.x) / (2 * PI) + 1) * SPOKES)
  const angle = fract(atan(rel.y, rel.x) / (2 * PI) + 1) * 2 * PI
  return angle < spokeAt(slot) ? slot - 1 : angle > spokeAt(slot + 1) ? slot + 1 : slot
}
const ringAt = (q: vec2): number => floor(pow(max(length(vec2(q - hub())), 1) / 28, 0.877) + 0.5)

// The nearest spot on the thread between two knots, which hangs slack toward the hub,
// and the way the thread runs there.
const slack = (q: vec2, a: vec2, b: vec2): vec4 => {
  const span = vec2(b - a)
  const t = clamp(dot(vec2(q - a), span) / max(dot(span, span), 1), 0, 1)
  const at = vec2(a + span * t)
  const sag = vec2(normalize(vec2(hub() - at + 0.01)) * 0.3 * length(span))
  return vec4(at + sag * t * (1 - t), span + sag * (1 - 2 * t))
}
// Where a foot reaching for a spot takes hold of the web.
const grip = (q: vec2): vec2 => {
  const slot = slotAt(q)
  const ring = max(ringAt(q), 1)
  let best = vec2(q)
  let near = 999
  for (let i = -1; i < 2; i++) {
    const a = knotAt(slot, max(ring + i, 1))
    const b = knotAt(slot + 1, max(ring + i, 1))
    const at = vec2(slack(q, a, b).xy)
    const toA = length(vec2(q - a)) * 0.6
    const toB = length(vec2(q - b)) * 0.6
    const off = length(vec2(q - at))
    if (off < near) {
      near = off
      best = at
    }
    // A knot is worth reaching a little further for.
    if (toA < near) {
      near = toA
      best = a
    }
    if (toB < near) {
      near = toB
      best = b
    }
  }
  return best
}

// She stands on the web and is seen from in front and above: height moves a point up
// the window by this share.
const TILT = 0.62
// A point on the web and its height, as window x, window y and nearness.
const lift = (p: vec3): vec3 => vec3(p.x, p.y + TILT * p.z, (p.z - TILT * p.y) * 0.85)

// A leg's resting foot, ahead of the body and out to the side.
const REST = table([[150, 62], [76, 142], [-54, 150], [-150, 92]])
const REACH = 150

const BODY = 0
const FACE = 1
const SENSE = 2
const LULL = 3
const PLUCK = 4
const RIPPLE = 5
const FEET = 8
const PATHS = 16

// Her mind, one texel a thought:
//   BODY    position on the web, velocity
//   FACE    the way she faces, how raised her front legs are, 1 once she exists
//   SENSE   where the cursor last touched the web, seconds since, seconds left at the box
//   LULL    whether Claude was busy, the side she lives on, seconds until she crosses over,
//           how far through a stride she is
//   PLUCK   how far the web is pulled at the cursor, and how fast
//   RIPPLE  where the last press landed, seconds since
//   FEET    each foot, its progress through a step then seconds since it landed, its height
//   PATHS   each step's start and end
// The app empties buffers now and then, so FACE.w 0 starts her over.
const mind: Buffer = buffer({ size: [24, 1], float: 32, filter: 'nearest' }, p => {
  const slot = p.cell.x
  const step = min(dt, 0.05)
  const body = mind.at(vec2(BODY, 0))
  const face = mind.at(vec2(FACE, 0))
  const sense = mind.at(vec2(SENSE, 0))
  const lull = mind.at(vec2(LULL, 0))
  const isNew = face.w < 0.5

  // Before a cursor first shows up, it is far from everything.
  let cursor = vec2(isNew ? vec2(-999) : sense.xy)
  let drag = vec2(0)
  let isHere = false
  let isPress = false
  for (const one of pointers) {
    if (one.gone <= 0) {
      cursor = one.at
      drag = vec2(one.at - one.was)
      isHere = true
      if (one.down > 0 && one.age <= 0) isPress = true
    }
  }
  const isStirred = isHere && (isPress || length(drag) > 0.3)
  const quiet = isNew ? 99 : isStirred ? 0 : min(sense.z + step, 99)
  const isHunting = isHere && quiet < 6

  if (slot === PLUCK) {
    const was = mind.at(vec2(PLUCK, 0))
    if (isNew) return vec4(0)
    const pull = vec2(isHere ? drag * 14 : drag * 0)
    const speed = vec2(was.zw + pull - (was.xy * 70 + was.zw * 7) * step)
    const bent = vec2(was.xy + speed * step)
    return vec4(bent * min(1, 26 / max(length(bent), 1)), speed)
  }
  if (slot === RIPPLE) {
    const was = mind.at(vec2(RIPPLE, 0))
    if (isNew) return vec4(0, 0, 9, 0)
    return isPress ? vec4(cursor, 0, 0) : vec4(was.xy, min(was.z + step, 9), 0)
  }

  // She comes down beside the message box when a turn ends, and when Claude needs an answer.
  const hasStopped = lull.x > 0.5 && now.busy <= 0.5
  const rest = isNew || now.busy > 0.5 ? 0 : hasStopped ? 9 : max(sense.w - step, 0)
  const isAtBox = rest > 0 || now.waiting > 0.5
  const middle = (chatLeft() + chatRight()) * 0.5

  // Left alone, she crosses behind the chat to the other side now and then.
  let side = isNew ? 1 : lull.y
  let wait = isNew ? 10 : lull.z - step
  if (isHunting) {
    side = cursor.x > middle ? 1 : -1
    wait = 12
  } else if (wait <= 0) {
    side = -side
    wait = now.busy > 0.5 ? 11 : 20
  }
  const stride = isNew ? 0 : fract(lull.w + step * mix(1.6, 4.5, clamp(length(body.zw) / 380, 0, 1)))
  if (slot === LULL) return vec4(now.busy, side, wait, stride)

  const laneX = side > 0 ? laneRight() : laneLeft()
  let pos = isNew ? vec2(laneX, size.y * 0.5) : vec2(body.xy)
  // She waits, then darts to a new spot, sooner while Claude works.
  const turn = floor(time / (now.busy > 0.5 ? 3.1 : 6.5))
  let goal = vec2(laneX + 90 * (hash(turn + 3) - 0.5), size.y * (0.28 + 0.4 * hash(turn)))
  let pace = 170
  if (isAtBox) goal = vec2(laneX, 190)
  if (abs(laneX - pos.x) > 190) pace = 400

  const prey = vec2(cursor - pos)
  const away = length(prey)
  if (isHunting) {
    // The chat hides her, so a cursor over it is watched from the edge.
    const spot = vec2(cursor - normalize(vec2(prey + 0.01)) * REACH)
    const x = inRoom(side > 0 ? max(spot.x, chatRight() + 110) : min(spot.x, chatLeft() - 110))
    goal = vec2(x, clamp(spot.y, 120, size.y - 130))
    // Spiders run in bursts, and stop to feel the web again.
    pace = 460 * mix(0.15, 1, smoothstep(0.2, 0.32, fract(time * 1.5)))
  }

  const ahead = vec2(goal - pos)
  const left = length(ahead)
  const wanted = vec2(left > 3 ? (ahead / left) * min(pace, left * 4) : ahead * 0)
  const speed = isNew ? vec2(0) : vec2(mix(body.zw, wanted, 1 - exp(-step * 7)))
  pos = vec2(pos + speed * step)
  if (slot === BODY) return vec4(pos, speed)

  const pull = length(speed)
  // At rest she looks out of the window, at the person.
  let gaze = vec2(0.5 * sin(time * 0.23) - 0.3 * side, -1)
  if (isHunting && away > 30) gaze = vec2(prey / away)
  else if (pull > 30) gaze = vec2(speed / pull)
  else if (isAtBox) gaze = vec2(-0.75 * side, -0.66)
  const facing = isNew ? vec2(0, -1) : normalize(vec2(mix(face.xy, gaze, 1 - exp(-step * 2.8)) + vec2(0.0001, 0)))
  const right = vec2(facing.y, -facing.x)
  const isRaised = pull < 60 && ((isHunting && away < 460) || (isAtBox && left < 40))

  if (slot === FACE) {
    const raised = isNew ? 0 : mix(face.z, isRaised ? 1 : 0, 1 - exp(-step * 6))
    return vec4(facing, raised, 1)
  }
  if (slot === SENSE) return vec4(cursor, quiet, rest)

  const isPath = slot >= PATHS
  const leg = isPath ? slot - PATHS : slot - FEET
  if (leg < 0) return vec4(0)
  const hand = leg < 4 ? -1 : 1
  const pair = leg < 4 ? leg : leg - 4
  const out = REST.at(pair)
  const home = vec2(pos + facing * out.x + right * out.y * hand + speed * 0.14)
  const foot = mind.at(vec2(FEET + leg, 0))
  const path = mind.at(vec2(PATHS + leg, 0))
  const off = length(vec2(home - foot.xy))
  const run = clamp(pull / 380, 0, 1)

  let at = vec2(foot.xy)
  let t = foot.z
  let high = 0
  let from = vec2(path.xy)
  let to = vec2(path.zw)
  // Two sets of four take turns, so she always stands on the other set.
  const set = mod(pair + (hand > 0 ? 1 : 0), 2)
  const beat = floor(lull.w * 2)
  // Standing still, a foot lets go now and then and feels for a better hold.
  const itch = hash(floor(time * 1.3) + leg * 7.3) > 0.94 && t > 3
  if (isNew || off > 330) {
    at = grip(home)
    from = at
    to = at
    t = 9
  } else if (pair < 1 && face.z > 0.3) {
    // Front legs up, feeling the air.
    const spread = right * hand * (50 + 12 * cos(time * 2.3 + hand))
    at = vec2(mix(at, pos + facing * (104 + 10 * sin(time * 2.9 + hand)) + spread, 1 - exp(-step * 9)))
    high = mix(foot.w, 104 + 12 * sin(time * 2.1 + hand * 1.4), 1 - exp(-step * 7))
    t = 9
    from = at
    to = at
  } else if (t < 1) {
    t = t + step / mix(0.3, 0.13, run)
    at = vec2(mix(from, to, smoothstep(0, 1, t)))
    // A raised leg comes down over its step.
    high = max(34 * sin(PI * min(t, 1)), foot.w * (1 - t))
  } else if (foot.w > 1 || itch || (off > 40 && (beat === set || off > 92))) {
    from = at
    to = grip(itch ? vec2(home + 34 * vec2(hash(time) - 0.5, hash(time + 5) - 0.5)) : home)
    t = 0
    high = foot.w
  } else {
    t = min(t + step, 99)
  }

  return isPath ? vec4(from, to) : vec4(at, t, high)
})

// How far the web is pushed at each spot: by the cursor, a press, her weight, and
// every foot, which draws its thread toward her and sets it trembling as it lands.
const strain: Buffer = buffer({ scale: 0.1, float: 16, filter: 'linear' }, p => {
  const q = p.point
  const body = mind.at(vec2(BODY, 0))
  const pluck = mind.at(vec2(PLUCK, 0))
  const ripple = mind.at(vec2(RIPPLE, 0))
  const toCursor = length(vec2(q - mind.at(vec2(SENSE, 0)).xy))
  const toPress = vec2(q - ripple.xy)
  const wave = (length(toPress) - ripple.z * 560) / 26
  const crest = exp(-wave * wave) * max(1 - ripple.z, 0)
  let push = vec2(pluck.xy * exp(-(toCursor * toCursor) / 12000) + normalize(vec2(toPress + 0.01)) * crest * 10)

  for (let i = 0; i < 8; i++) {
    const foot = mind.at(vec2(FEET + i, 0))
    const from = vec2(q - foot.xy)
    const held = exp(-dot(from, from) / 1500) * (foot.z >= 1 && foot.w < 1 ? 1 : 0)
    const since = foot.z - 1
    const twang = 7 * sin(since * 15) * exp(-since * 4.5)
    push = vec2(push + (normalize(vec2(body.xy - foot.xy + 0.01)) * 7 + vec2(0, twang)) * held)
  }
  return vec4(push, crest, 1)
})

// The character for a line through a cell, or 0 where it misses: one a row for a steep
// line, one a column for a shallow one, so a thread is never two characters wide.
// `off` is from any spot on the line to the middle of the cell.
const lineThrough = (off: vec2, way: vec2): number => {
  const miss = off.x * way.y - off.y * way.x
  const slash = way.x * way.y > 0 ? 10 : 11
  if (abs(way.y) > abs(way.x) * 1.8) {
    if (abs(miss) > abs(way.y) * CW * 0.5) return 0
    return abs(way.y) > abs(way.x) * 5 ? 12 : slash
  }
  const high = CH * 0.5 + miss / way.x
  if (high < -1.9 || high > 7.1) return 0
  if (abs(way.y) > abs(way.x) * 0.8) return slash
  return high < 2.6 ? 6 : 5
}

// Where each running subagent's young hangs: its lane, its x in the lane, its height.
const BROOD = table([[1, -84, 0.8], [-1, 70, 0.84], [1, 84, 0.66], [-1, -76, 0.7], [1, 6, 0.9], [-1, 0, 0.56]])
// Where each error's torn thread hangs: its lane, its x in the lane, its height.
const TORN = table([[1, 96, 0.5], [-1, -84, 0.34], [1, -90, 0.3], [-1, 92, 0.54], [1, 30, 0.16], [-1, 20, 0.14]])

const youngAt = (i: number): vec2 => {
  const spot = laneSpot(BROOD.at(i))
  const out = clamp(now.agents - i, 0, 1)
  return vec2(spot.x + 7 * sin(time * 0.7 + i * 1.7), mix(size.y + 60, spot.y, out) + 9 * sin(time * 0.9 + i))
}

// The web, one texel a cell: its color and its character.
const cells: Buffer = buffer({ size: [COLS, ROWS], float: 16, filter: 'nearest' }, p => {
  const point = vec2((p.cell + 0.5) * CELL)
  if (point.x > size.x + CW || point.y > size.y + CH) return vec4(0)
  const push = strain.sample(vec2(point / size))
  const q = vec2(point - push.xy)
  const slot = slotAt(q)
  const ring = ringAt(q)
  const toCursor = length(vec2(point - mind.at(vec2(SENSE, 0)).xy))
  const near = vec2(point - mind.at(vec2(BODY, 0)).xy)
  const light = 0.4 + 0.5 * exp(-(toCursor * toCursor) / 26000) + 0.6 * push.z + 0.2 * exp(-dot(near, near) / 60000)

  let glyph = 0
  let color = vec3(SILK * light)
  // Every tool call spins more of the fine thread between the rings, from the hub out.
  for (let i = -1; i < 2; i += 2) {
    const at = max(ring + i * 0.5, 0.5)
    if (at < 4 + now.spun * 2.6) {
      const fine = slack(q, knotAt(slot, at), knotAt(slot + 1, at))
      const drawn = lineThrough(vec2(q - fine.xy), fine.zw)
      if (drawn > 0) {
        glyph = drawn
        color = vec3(SILK * light * 0.5)
      }
    }
  }
  for (let i = 0; i < 2; i++) {
    const turn = spokeAt(slot + i)
    const drawn = lineThrough(vec2(q - hub()), vec2(cos(turn), sin(turn)))
    if (drawn > 0) {
      glyph = drawn
      color = vec3(SILK * light * 0.85)
    }
  }
  for (let i = -1; i < 2; i++) {
    const at = max(ring + i, 1)
    const a = knotAt(slot, at)
    const b = knotAt(slot + 1, at)
    const strand = slack(q, a, b)
    const drawn = lineThrough(vec2(q - strand.xy), strand.zw)
    if (drawn > 0 && glyph !== KNOT) {
      glyph = drawn
      color = vec3(SILK * light)
    }
    const toA = vec2(abs(vec2(q - a)) / CELL)
    const toB = vec2(abs(vec2(q - b)) / CELL)
    if (min(max(toA.x, toA.y), max(toB.x, toB.y)) <= 0.5) {
      glyph = KNOT
      color = vec3(SILK * (light * 1.6 + 0.35))
    }
  }

  for (let i = 0; i < 6; i++) {
    if (now.broken > i + 0.5) {
      const top = laneSpot(TORN.at(i))
      const drop = top.y - point.y
      const swing = 0.0016 * sin(time * 0.7 + i * 2)
      const wag = drop * 0.07 + time * 0.9 + i
      const off = point.x - top.x - swing * drop * drop - 5 * sin(wag)
      const drawn = lineThrough(vec2(off, 0), vec2(-2 * swing * drop - 0.35 * cos(wag), 1))
      if (drop > 0 && drop < 96 && drawn > 0) {
        glyph = drawn
        color = vec3(EMBER * (0.95 - drop * 0.006))
      }
    }
    if (now.agents > i + 0.01) {
      const at = youngAt(i)
      if (point.y > at.y + 14 && abs(point.x - at.x) < CW * 0.5) {
        glyph = 12
        color = vec3(SILK * 0.6)
      }
    }
  }

  // Cells fade out instead of switching off, or a trembling web flickers enough for the
  // app to freeze the scene.
  const old = cells.at(p.cell)
  const kept = vec3(old.rgb * exp(-dt * 4))
  return glyph > 0 && max(color.r, color.g) > max(kept.r, kept.g) ? vec4(color, glyph) : vec4(kept, old.w)
})
// Where her joints are in the window, around her own spot on the web: x, y, nearness, radius.
//   0 to 31   eight legs: hip, knee, ankle, foot
//   32 to 37  two feelers: root, bend, tip
//   38 to 43  two jaws: root, end, fang tip
const PALPS = 32
const JAWS = 38
const bones: Buffer = buffer({ size: [44, 1], float: 32, filter: 'nearest' }, p => {
  const slot = p.cell.x
  const body = mind.at(vec2(BODY, 0))
  const face = mind.at(vec2(FACE, 0))
  const facing = vec2(face.xy)
  const right = vec2(facing.y, -facing.x)
  const breath = 1.6 * sin(time * 1.9)

  if (slot < PALPS) {
    const leg = floor(slot / 4)
    const joint = slot - leg * 4
    const hand = leg < 4 ? -1 : 1
    const pair = leg < 4 ? leg : leg - 4
    const foot = mind.at(vec2(FEET + leg, 0))
    const hip = vec2(facing * (24 - pair * 13) + right * hand * 15)
    // A foot rides the thread it holds.
    const plant = vec2(foot.xy + strain.sample(vec2(foot.xy / size)).xy - body.xy)
    const span = vec2(plant - hip)
    const far = max(length(span), 1)
    // A shorter reach folds the knee higher.
    const top = 30 + clamp(150 - far * 0.5, 44, 108) + foot.w * 0.4 + breath
    if (joint < 0.5) return vec4(lift(vec3(hip, 30 + breath)), 7)
    if (joint < 1.5) return vec4(lift(vec3(hip + span * 0.36, top)), 5.6)
    if (joint < 2.5) return vec4(lift(vec3(hip + span * 0.78, mix(top, foot.w, 0.62))), 3.6)
    return vec4(lift(vec3(plant, foot.w)), 1.7)
  }
  const isJaw = slot >= JAWS
  const index = slot - (isJaw ? JAWS : PALPS)
  const hand = index < 3 ? -1 : 1
  const joint = index < 3 ? index : index - 3
  const chew = sin(time * (now.busy > 0.5 ? 5 : 1.7) + (isJaw ? 0 : hand * 1.3))
  if (isJaw) {
    // The jaws open as she rears up.
    const gape = 3.5 * face.z + 1.2 * chew
    if (joint < 0.5) return vec4(lift(vec3(facing * 32 + right * hand * 8, 32 + breath)), 8.5)
    if (joint < 1.5) return vec4(lift(vec3(facing * 48 + right * hand * (9 + gape), 17 + breath)), 7)
    return vec4(lift(vec3(facing * 47 + right * hand * (4 + gape), -5 + breath)), 1.6)
  }
  if (joint < 0.5) return vec4(lift(vec3(facing * 30 + right * hand * 15, 28 + breath)), 5)
  if (joint < 1.5) return vec4(lift(vec3(facing * 60 + right * hand * 30, 46 + 4 * chew)), 4.6)
  return vec4(lift(vec3(facing * (80 + 3 * chew) + right * hand * 22, 7 + 5 * chew)), 3.4)
})

const SKIN = 1
const BRISTLE = 2
const JAW = 3
const FANG = 4
const EYE = 5
const HEAD = 6
const BELLY = 7

// The nearer of `best` and a tapered limb between two joints. A hit is the surface's
// lean across and up, its nearness, and what it is plus how far along.
const limb = (q: vec2, a: vec4, b: vec4, kind: number, hair: number, best: vec4): vec4 => {
  const span = vec2(b.xy - a.xy)
  const from = vec2(q - a.xy)
  const t = clamp(dot(from, span) / max(dot(span, span), 0.01), 0, 1)
  const off = vec2(from - span * t)
  const away = length(off)
  const r = mix(a.w, b.w, t)
  if (away > r + hair) return best
  if (away > r) {
    // Bristles stand off both edges, combed toward the foot.
    const turn = span.x * off.y - span.y * off.x > 0 ? 0 : 2.6
    const comb = sin((t * length(span) - (away - r) * 0.8) * 1.25 + turn + a.w * 9)
    const depth = mix(a.z, b.z, t) - 3
    if (comb < 0.2 + (away - r) * 0.12 || depth < best.z) return best
    return vec4(off / away, depth, BRISTLE)
  }
  const depth = mix(a.z, b.z, t) + sqrt(r * r - away * away)
  return depth < best.z ? best : vec4(off / r, depth, kind + t * 0.9)
}

// Where the line of sight through q first meets an egg shape, in the egg's own frame:
// ahead, out and up, each -1 to 1, and how near. Nearness -999 is a miss.
const egg = (q: vec2, at: vec3, facing: vec2, radii: vec3): vec4 => {
  const right = vec2(facing.y, -facing.x)
  const from = vec2(q - at.xy)
  const start = vec3(vec3(dot(from, facing), dot(from, right), -at.z) / radii)
  const ray = vec3(vec3(-TILT * facing.y, -TILT * right.y, 1) / radii)
  const a = dot(ray, ray)
  const b = dot(start, ray)
  const inside = b * b - a * (dot(start, start) - 1)
  if (inside < 0) return vec4(0, 0, 0, -999)
  const z = (sqrt(inside) - b) / a
  return vec4(start + ray * z, (z - TILT * (q.y - TILT * z)) * 0.85)
}
// How an egg's surface leans across and up the window.
const eggLean = (hit: vec4, facing: vec2, radii: vec3): vec2 => {
  const right = vec2(facing.y, -facing.x)
  const n = vec3(hit.xyz / radii)
  const flat = vec2(facing * n.x + right * n.y)
  const lean = normalize(vec3(flat, n.z))
  return vec2(lean.x, lean.y * 0.85 + lean.z * 0.527)
}

const HEAD_RADII = vec3(32, 24, 17)
const BELLY_RADII = vec3(50, 38, 34)
// Her eyes, ahead of the head's middle, out and up, and how big.
const EYES = table([[25, 7, 13, 5.2], [21, 16, 11, 3.6], [15, 8, 18, 3.4], [7, 17, 14, 2.8]])

// She is drawn on a grid of her own that moves with her, in characters smaller than
// the web's. To the right of her on it is one of her young, drawn once for all of them.
const FINE = vec2(3.5, 6)
const DOT = vec2(1.75, 2)
const HER = vec2(196, 180)
const YOUNG_FROM = 224
const YOUNG = vec2(42, 36)

const coat: Buffer = buffer({ size: [272, 204], float: 16, filter: 'mipmap' }, p => {
  if (p.cell.x >= YOUNG_FROM) {
    const from = vec2((p.cell - vec2(YOUNG_FROM, 0) + 0.5) * DOT - YOUNG)
    if (from.y > YOUNG.y) return vec4(0)
    const s = from.x < 0 ? -1 : 1
    let kid = vec4(0, 0, -999, 0)
    kid = limb(from, vec4(0, 8, 0, 10), vec4(0, 13, 0, 10), SKIN, 2, kid)
    kid = limb(from, vec4(0, -6, 2, 6), vec4(0, -8, 2, 6), SKIN, 0, kid)
    for (let k = 0; k < 4; k++) {
      const kick = 3 * sin(time * 3 + k * 1.6 + s)
      const knee = vec4(s * (18 + 2 * k), 13 - k * 9 + kick, -2, 1.6)
      kid = limb(from, vec4(0, -2, -3, 2), knee, SKIN, 0, kid)
      kid = limb(from, knee, vec4(s * (25 + k), -2 - k * 10 + kick, -4, 0.9), SKIN, 0, kid)
    }
    if (kid.z < -900) return vec4(0)
    const up = sqrt(max(1 - dot(kid.xy, kid.xy), 0))
    const lit = 0.12 + 0.85 * max(dot(vec3(kid.xy, up), vec3(-0.5, 0.62, 0.6)), 0) + 0.3 * (1 - up)
    return vec4(NEON * (0.2 + 0.8 * lit), lit)
  }
  const near = vec2((p.cell + 0.5) * DOT - HER)
  const face = mind.at(vec2(FACE, 0))
  const facing = vec2(face.xy)

  let hit = vec4(0, 0, -999, 0)
  for (let i = 0; i < 8; i++) {
    const hip = bones.at(vec2(i * 4, 0))
    const knee = bones.at(vec2(i * 4 + 1, 0))
    const ankle = bones.at(vec2(i * 4 + 2, 0))
    const foot = bones.at(vec2(i * 4 + 3, 0))
    hit = limb(near, hip, knee, SKIN, 4, hit)
    hit = limb(near, knee, ankle, SKIN, 5, hit)
    hit = limb(near, ankle, foot, SKIN, 3, hit)
  }
  for (let i = 0; i < 2; i++) {
    const root = PALPS + i * 3
    hit = limb(near, bones.at(vec2(root, 0)), bones.at(vec2(root + 1, 0)), SKIN, 3, hit)
    hit = limb(near, bones.at(vec2(root + 1, 0)), bones.at(vec2(root + 2, 0)), SKIN, 4, hit)
    const jaw = JAWS + i * 3
    hit = limb(near, bones.at(vec2(jaw, 0)), bones.at(vec2(jaw + 1, 0)), JAW, 2, hit)
    hit = limb(near, bones.at(vec2(jaw + 1, 0)), bones.at(vec2(jaw + 2, 0)), FANG, 0, hit)
  }

  const right = vec2(facing.y, -facing.x)
  const breath = 1 + 0.035 * sin(time * 1.9)
  const head = egg(near, vec3(facing * 12, 32), facing, HEAD_RADII)
  if (head.w > hit.z) hit = vec4(eggLean(head, facing, HEAD_RADII), head.w, HEAD)
  const radii = vec3(BELLY_RADII * breath)
  const belly = egg(near, vec3(facing * -62, 42), facing, radii)
  // Fur stands off her back: the outline of a slightly larger egg, broken into tufts.
  const tuft = egg(near, vec3(facing * -62, 42), facing, vec3(radii + 6))
  if (belly.w > hit.z) hit = vec4(eggLean(belly, facing, radii), belly.w, BELLY)
  else if (belly.w < -900 && tuft.w > hit.z) {
    const comb = sin(atan(tuft.y, tuft.x) * 46 + length(vec2(tuft.xy)) * 9)
    if (comb > 0.1) hit = vec4(0, 0, tuft.w, BRISTLE)
  }
  for (let i = 0; i < 4; i++) {
    const eye = EYES.at(i)
    for (let s = -1; s < 2; s += 2) {
      const spot = vec4(lift(vec3(facing * (12 + eye.x) + right * eye.y * s, 32 + eye.z)), eye.w)
      hit = limb(near, spot, vec4(spot.xy + 0.01, spot.zw), EYE, 0, hit)
    }
  }
  if (hit.z < -900) return vec4(0)

  // Lit from the upper left, with a thin glow along her edges. She fades toward the
  // tips of her legs, so the eye goes to her head.
  const kind = floor(hit.w)
  const along = hit.w - kind
  const up = sqrt(max(1 - dot(hit.xy, hit.xy), 0))
  const lean = vec3(hit.xy, up)
  const key = max(dot(lean, vec3(-0.5, 0.64, 0.58)), 0)
  const rim = (1 - up) * (1 - up)
  const gleam = pow(max(dot(lean, vec3(-0.34, 0.46, 0.82)), 0), 20)
  const fade = (1.12 - 0.45 * smoothstep(50, 210, length(near))) * (0.5 + 0.55 * smoothstep(-70, 50, hit.z))

  if (kind === EYE) return vec4(mix(EMBER * (0.7 + 0.5 * key), vec3(1, 0.92, 0.85), gleam), 1)
  if (kind === FANG) return vec4(vec3(0.95, 1, 0.9) * (0.45 + 0.55 * key), 0.6 + 0.4 * key)
  if (kind === BRISTLE) return vec4(NEON * 0.4 * fade, 0.36)

  let lit = 0.08 + 1.05 * key * sqrt(key) + 0.3 * rim + 0.4 * gleam
  if (kind === SKIN || kind === JAW) {
    // A coat combed along the leg, and pale bands at the joints.
    const strand = hash(floor(hit.x * 3.5) * 3.1 + floor(hit.y * 3.5) * 7.7 + floor(along * 17) * 1.3)
    const band = smoothstep(0.14, 0.02, along) + smoothstep(0.76, 0.88, along)
    lit = 1.2 * lit * (0.55 + 0.75 * strand) + 0.3 * band * key + 0.08
  }
  if (kind === HEAD) {
    // Grooves run out from the middle of the head.
    const groove = abs(sin(atan(head.y, head.x + 0.2) * 4))
    const strand = hash(floor(head.x * 11) * 3.1 + floor(head.y * 9) * 7.7)
    lit = lit * (0.4 + 0.6 * smoothstep(0.05, 0.5, groove)) * (0.6 + 0.6 * strand)
  }
  if (kind === BELLY) {
    // The markings on her back light up, tail first, as the context fills.
    const spine = abs(belly.y)
    const chevron = abs(fract(belly.x * 2.3 - spine * 1.6) - 0.5)
    const isMarked = belly.z > 0 && spine < 0.6 * (1 - belly.x * belly.x * 0.7) && chevron < 0.15
    const isFull = belly.x * 0.5 + 0.5 < now.fill
    const strand = hash(floor(belly.x * 16 + spine * 5) * 3.1 + floor(belly.y * 15) * 7.7)
    lit = lit * (0.4 + 0.85 * strand)
    if (isMarked && isFull) return vec4(mix(NEON, vec3(1), 0.3), 0.95)
    if (isMarked) lit = lit * 0.25
  }
  lit = clamp(lit * fade, 0.05, 1)
  return vec4(mix(NEON, vec3(0.9, 1, 0.85), gleam * 0.6) * (0.14 + 0.95 * lit), lit)
})

const fur: Buffer = buffer({ size: [136, 68], float: 16, filter: 'nearest' }, p => {
  const at = vec2(p.cell * vec2(2, 3))
  return pick(
    coat.at(vec2(at + vec2(0, 2))), coat.at(vec2(at + vec2(1, 2))),
    coat.at(vec2(at + vec2(0, 1))), coat.at(vec2(at + vec2(1, 1))),
    coat.at(at), coat.at(vec2(at + vec2(1, 0))),
    fur.at(p.cell), 20,
  )
})

// The fur grid at `at`, in points from its corner, over what is behind it.
const furred = (at: vec2, behind: vec3, wide: number): vec3 => {
  const cell = vec2(floor(at / FINE))
  const drawn = fur.at(cell)
  // Her characters soften as she runs. Sharp ones sweeping by flicker enough for the app
  // to freeze the scene.
  const rush = clamp(length(vec2(mind.at(vec2(BODY, 0)).zw)) / 260, 0, 1)
  const skin = coat.sample(vec2(at / DOT / vec2(272, 204)), 0)
  const cover = smoothstep(0.01, 0.06, skin.w)
  const ink = letter(vec2(at / FINE - cell), drawn.w, wide)
  // Her own dark body under the fur hides the web, and gives the light parts depth.
  return vec3(mix(behind, vec3(0.03, 0.05, 0.035) + skin.rgb * 0.25, cover) + drawn.rgb * ink * (0.98 - 0.72 * rush))
}

const show = picture(p => {
  const cell = vec2(floor(p.point / CELL))
  const drawn = cells.at(cell)
  const body = mind.at(vec2(BODY, 0))
  const near = vec2(p.point - body.xy)
  // Her shadow falls on the web below and to the right of her.
  const under = vec2(near - vec2(16, -14))
  const shade = 1 - 0.6 * exp(-dot(under, under) / 9000)
  let color = vec3(vec3(0.106, 0.11, 0.118) * (0.6 + 0.4 * shade))
  color = vec3(color + drawn.rgb * letter(vec2(p.point / CELL - cell), drawn.w, p.px) * shade)

  const at = vec2(near + HER)
  if (at.x > 0 && at.y > 0 && at.x < 392 && at.y < 408) {
    const edge = min(min(at.x, 392 - at.x), min(at.y, 408 - at.y))
    const uv = vec2(at / DOT / vec2(272, 204))
    const glow = vec3(coat.sample(uv, 3).rgb * 0.24 + coat.sample(uv, 4.5).rgb * 0.3)
    color = furred(at, vec3(color + glow * smoothstep(0, 40, edge)), p.px)
  }
  for (let i = 0; i < 6; i++) {
    if (now.agents > i + 0.01) {
      const from = vec2(p.point - youngAt(i) + YOUNG)
      if (from.x > 0 && from.y > 0 && from.x < YOUNG.x * 2 && from.y < YOUNG.y * 2) {
        color = furred(vec2(from + vec2(YOUNG_FROM * DOT.x, 0)), color, p.px)
      }
    }
  }
  return vec4(color, 1)
})

export default shader({ fps: 60, passes: [font, inks, room, mind, strain, cells, bones, coat, fur, show] })
