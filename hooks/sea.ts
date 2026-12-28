import {
  PI, abs, atan, buffer, clamp, composer, cos, dot, dt, exp, floor, fract, length, max, min, mix,
  mod, normalize, picture, pointers, pow, shader, sin, size, smoothstep, sqrt, step, table, time,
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

const LAMP = vec3(1, 0.76, 0.34)
const HIDE = vec3(0.36, 0.78, 0.76)
const BONE = vec3(0.92, 0.95, 0.84)
const JELLY = vec3(0.78, 0.46, 1)
const WATER = vec3(0.36, 0.5, 0.54)
const KELP = vec3(0.24, 0.7, 0.44)
const STONE = vec3(0.5, 0.58, 0.6)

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
// The nearest x to this one that no panel covers.
const inRoom = (x: number): number => {
  const free = room.at(vec2(0, 0))
  return clamp(x, free.x + 60, free.y - 60)
}
// A spot given as its lane (1 is the right one), its x in the lane, and its share of the height.
const laneSpot = (spot: vec3): vec2 =>
  vec2((spot.x > 0 ? laneRight() : laneLeft()) + spot.y, size.y * spot.z)

// Everything alive grows with the window.
const big = (): number => clamp(size.y / 880, 0.75, 1.6)
// How much larger than her picture the anglerfish swims.
const herSize = (): number => 1.4 * big()

const LIGHT = 0
const TIDE = 1
const SCARE = 2
const HUNTER = 3
const POSE = 4
const MOOD = 5
const DRIFT = 6
const SHOAL = 8
const SHOAL_COUNT = 7

// What the water remembers, one texel each:
//   LIGHT   where the cursor's light is, seconds since it moved, how bright it is
//   TIDE    bubbles owed for tool calls, the last beat, 0, 1 once it all exists
//   SCARE   where the last press landed, seconds since
//   HUNTER  the anglerfish's position and velocity
//   POSE    the way she faces, how far she tips, how wide her mouth is, her tail's swing
//   MOOD    the side she lives on, seconds until she crosses over, how fast she is turning
//   DRIFT   the great jellyfish's position
//   SHOAL   each fish's position and velocity
// The app empties buffers now and then, so TIDE.w 0 starts it all over.
const water: Buffer = buffer({ size: [16, 1], float: 32, filter: 'nearest' }, p => {
  const slot = p.cell.x
  const step = min(dt, 0.05)
  const light = water.at(vec2(LIGHT, 0))
  const tide = water.at(vec2(TIDE, 0))
  const scare = water.at(vec2(SCARE, 0))
  const hunter = water.at(vec2(HUNTER, 0))
  const pose = water.at(vec2(POSE, 0))
  const mood = water.at(vec2(MOOD, 0))
  const isNew = tide.w < 0.5

  let cursor = vec2(light.xy)
  let moved = 0
  let isHere = false
  let isPress = false
  for (const one of pointers) {
    if (one.gone <= 0) {
      cursor = one.at
      moved = length(vec2(one.at - one.was))
      isHere = true
      if (one.down > 0 && one.age <= 0) isPress = true
    }
  }
  const quiet = isNew ? 99 : isHere && (isPress || moved > 0.3) ? 0 : min(light.z + step, 99)
  const isHunting = isHere && quiet < 8

  if (slot === LIGHT) return vec4(mix(light.xy, cursor, isNew ? 1 : 1 - exp(-step * 8)), quiet, mix(light.w, isHunting ? 1 : 0, 1 - exp(-step * 2)))
  if (slot === TIDE) {
    if (isNew) return vec4(0, now.beat, 0, 1)
    return vec4(min(max(tide.x - step * 0.5, 0) + abs(now.beat - tide.y) * 1.2, 1), now.beat, 0, 1)
  }
  if (slot === SCARE) {
    if (isNew) return vec4(0, 0, 9, 0)
    return isPress ? vec4(cursor, 0, 0) : vec4(scare.xy, min(scare.z + step, 9), 0)
  }

  const middle = (chatLeft() + chatRight()) * 0.5
  let side = isNew ? 1 : mood.x
  let wait = isNew ? 16 : mood.y - step
  if (isHunting) {
    side = cursor.x > middle ? 1 : -1
    wait = 14
  } else if (wait <= 0) {
    side = -side
    wait = now.busy > 0.5 ? 14 : 26
  }

  const laneX = side > 0 ? laneRight() : laneLeft()
  const pos = isNew ? vec2(laneX, size.y * 0.52) : vec2(hunter.xy)
  const away = vec2(cursor - pos)
  const far = length(away)
  let goal = vec2(laneX + 34 * sin(time * 0.19), size.y * (0.5 + 0.16 * sin(time * 0.13 + 1)))
  let pace = now.busy > 0.5 ? 70 : 42
  if (now.waiting > 0.5) goal = vec2(laneX, 210)
  if (abs(laneX - pos.x) > 150) pace = 210
  if (isHunting) {
    // The chat hides her, so a cursor over it is watched from the edge.
    const x = cursor.x - 115 * herSize() * (away.x > 0 ? 1 : -1)
    const beside = side > 0 ? max(x, chatRight() + 130) : min(x, chatLeft() - 130)
    goal = vec2(inRoom(beside), clamp(cursor.y - 26, 190, size.y - 150))
    pace = 150
  }
  const ahead = vec2(goal - pos)
  const left = length(ahead)
  const facing = cos(pose.x)
  if (slot === HUNTER) {
    // She swims the way she faces, so she turns first and only then sets off. Backward she
    // can do no more than drift.
    const drive = ahead.x * facing > 0 ? smoothstep(0.1, 0.75, abs(facing)) : 0.16
    const wanted = vec2((ahead / max(left, 1)) * min(pace, left * 1.3) * vec2(drive, 0.35 + 0.65 * drive))
    const speed = isNew ? vec2(0) : vec2(mix(hunter.zw, wanted, 1 - exp(-step * 1.8)))
    return vec4(pos + speed * step, speed)
  }
  // She turns through facing the person, never through showing her back. Having set off she
  // keeps going until she is there, and a small step to the side is not worth a turn.
  let way = side > 0 ? PI - 0.62 : 0.62
  if (abs(ahead.x) > (ahead.x * facing > 0 ? 25 : 90)) way = ahead.x > 0 ? 0.42 : PI - 0.42
  if (isHunting) way = (abs(away.x) > 70 ? away.x : facing) > 0 ? 0.5 : PI - 0.5
  if (now.waiting > 0.5) way = PI * 0.5 + side * 0.5
  const spin = isNew ? 0 : mood.z + step * (11 * (way - pose.x) - 6 * mood.z)
  if (slot === MOOD) return vec4(side, wait, spin, 0)
  if (slot === POSE) {
    const isClose = isHunting && far < 330
    const isSnap = scare.z > 0.12 && scare.z < 0.5
    const gape = isSnap ? 0 : isPress || scare.z <= 0.12 ? 1.25 : isClose ? 0.8 : 0.42 + 0.16 * sin(time * 1.1)
    if (isNew) return vec4(way, 0, gape, 0)
    const tip = clamp(hunter.w / 260, -0.4, 0.4)
    return vec4(
      pose.x + spin * step,
      mix(pose.y, tip, 1 - exp(-step * 3)),
      mix(pose.z, gape, 1 - exp(-step * (isSnap ? 26 : 5))),
      mod(pose.w + step * (2.2 + 2 * now.busy), 2 * PI),
    )
  }
  if (slot === DRIFT) {
    const was = water.at(p.cell)
    const other = side > 0 ? laneLeft() : laneRight()
    const to = vec2(other + 40 * sin(time * 0.11), size.y * (0.66 + 0.05 * sin(time * 0.17)))
    return isNew ? vec4(to, 0, 0) : vec4(mix(was.xy, to, 1 - exp(-step * 0.35)), 0, 0)
  }

  const i = slot - SHOAL
  if (i < 0 || i >= SHOAL_COUNT) return vec4(0)
  const was = water.at(p.cell)
  const turn = time * (0.34 + 0.1 * hash(i + 3)) + i * 0.9
  // The shoal keeps clear of the anglerfish until a light comes along.
  const home = isHunting ? cursor : vec2(side > 0 ? laneLeft() : laneRight(), size.y * 0.42)
  const orbit = (isHunting ? 74 : 92) + 12 * i
  const target = vec2(home + vec2(cos(turn) * orbit, sin(turn * 1.3 + i) * orbit * 0.62))
  const at = isNew ? target : vec2(was.xy)
  const path = vec2(target - at)
  let wanted = vec2(path * min(1.4, 170 / max(length(path), 1)))
  const mouth = vec2(at - hunter.xy)
  if (length(mouth) < 210) wanted = vec2(wanted + normalize(vec2(mouth + 0.01)) * (210 - length(mouth)) * 2.2)
  const from = vec2(at - scare.xy)
  if (scare.z < 0.7 && length(from) < 280) wanted = vec2(normalize(vec2(from + 0.01)) * 420)
  const speed = isNew ? vec2(0) : vec2(mix(was.zw, wanted, 1 - exp(-step * (scare.z < 0.7 ? 9 : 2.2))))
  return vec4(at + speed * step, speed)
})

// The anglerfish is a solid body in a space of her own: x ahead, y up, z to her side.
// `way` 0 has her facing right, and a quarter turn has her facing the person.
const outward = (at: vec3, way: number): vec3 =>
  vec3(at.x * cos(way) - at.z * sin(way), at.y, at.x * sin(way) + at.z * cos(way))
const inward = (at: vec3, way: number): vec3 =>
  vec3(at.x * cos(way) + at.z * sin(way), at.y, at.z * cos(way) - at.x * sin(way))
// How far to the side each part of her is: her tail beats, and in a turn it trails behind her
// head, so she bends.
const wagAt = (x: number, swing: number, spin: number): number =>
  15 * smoothstep(0, -130, x) * sin(swing + x * 0.035) + clamp(spin * 0.3, -0.9, 0.9) * 0.0034 * min(x - 10, 0) * min(x - 10, 0)
const HINGE = vec3(0, -14, 0)
const jawTurn = (gape: number): number => 0.62 * gape - 0.1
const fromJaw = (at: vec3, gape: number): vec3 => {
  const c = cos(jawTurn(gape))
  const s = sin(jawTurn(gape))
  return vec3(HINGE.x + at.x * c + at.y * s, HINGE.y - at.x * s + at.y * c, at.z)
}

// Points on her, turned to face the person: x, y, nearness, radius.
//   0 to 21   upper teeth, root and tip
//   22 to 43  lower teeth, root and tip
//   44 to 45  eyes
//   46 to 49  the stalk of her lamp, and the lamp
//   50 to 57  side fins: root and three tips, each side
//   58 to 61  the line of her back: root and end of her tail, both ends of her crest
const LOWER = 22
const EYE = 44
const STALK = 46
const FIN = 50
const BACK = 58
const points: Buffer = buffer({ size: [62, 1], float: 32, filter: 'nearest' }, p => {
  const slot = p.cell.x
  const pose = water.at(vec2(POSE, 0))
  const gape = pose.z
  const way = pose.x
  if (slot < EYE) {
    const isLower = slot >= LOWER
    const k = slot - (isLower ? LOWER : 0)
    const tooth = floor(k / 2)
    const isTip = k - tooth * 2 > 0.5
    const turn = (tooth - 5 + (isLower ? 0.5 : 0)) * 0.29
    const long = isLower ? 7 + 15 * hash(tooth * 3.3 + 40) : 11 + 23 * hash(tooth * 3.3 + 7)
    const r = isTip ? 0.4 : 2.3
    if (isLower) {
      const root = vec3(34 + 45 * cos(turn), 2, 35 * sin(turn))
      const at = isTip ? vec3(root + vec3(-5, long + 3, 0)) : root
      return vec4(outward(fromJaw(at, gape), way), r)
    }
    const root = vec3(16 + 52 * cos(turn), 1 + 7 * gape, 37 * sin(turn))
    return vec4(outward(isTip ? vec3(root + vec3(3, -long, 0)) : root, way), r)
  }
  if (slot < STALK) return vec4(outward(vec3(36, 30, slot === EYE ? -31 : 31), way), 10.5)
  if (slot < FIN) {
    const k = slot - STALK
    const bob = 6 * sin(time * 1.3 + k * 0.7)
    const at = k < 0.5 ? vec3(20, 50, 0) : k < 1.5 ? vec3(28, 84 + bob * 0.4, 0) : k < 2.5 ? vec3(62, 104 + bob, 4) : vec3(98, 84 + bob * 1.4, 8)
    return vec4(outward(at, way), k > 2.5 ? 8 : 2.6 - 0.5 * k)
  }
  if (slot >= BACK) {
    const k = slot - BACK
    const x = k < 0.5 ? -100 : k < 1.5 ? -158 : k < 2.5 ? -66 : -4
    return vec4(outward(vec3(x, 4, wagAt(x, pose.w, water.at(vec2(MOOD, 0)).z)), way), 0)
  }
  const k = slot - FIN
  const hand = k < 4 ? -1 : 1
  const tip = k < 4 ? k : k - 4
  if (tip < 0.5) return vec4(outward(vec3(-6, -8, 36 * hand), way), 4)
  const beat = sin(time * 2.1 + hand)
  return vec4(outward(vec3(-34 - 5 * tip, 22 - 17 * tip + 9 * beat, (54 + 5 * beat) * hand), way), 1.4)
})

const oval = (p: vec3, r: vec3): number => {
  const k = length(vec3(p / r))
  return (k * (k - 1)) / max(length(vec3(p / vec3(r * r))), 0.0001)
}
const joined = (a: number, b: number, soft: number): number => {
  const h = max(soft - abs(a - b), 0) / soft
  return min(a, b) - h * h * soft * 0.25
}
const throat = (p: vec3, gape: number): number => oval(vec3(p - vec3(62, -7, 0)), vec3(58, 7 + 15 * gape, 60))
// How far a spot is from her skin.
const flesh = (p: vec3, gape: number, swing: number, spin: number): number => {
  const q = vec3(p.x, p.y, p.z - wagAt(p.x, swing, spin))
  const body = joined(
    oval(vec3(q - vec3(14, 6, 0)), vec3(58, 50, 42)),
    oval(vec3(q - vec3(-56, 4, 0)), vec3(62, 25, 18)),
    34,
  )
  const cut = max(body, -throat(q, gape))
  const from = vec3(q - HINGE)
  const c = cos(jawTurn(gape))
  const s = sin(jawTurn(gape))
  const jaw = oval(vec3(vec3(from.x * c - from.y * s, from.x * s + from.y * c, from.z) - vec3(34, -10, 0)), vec3(48, 14, 38))
  return joined(cut, jaw, 7)
}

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

const TOOTH = 1
const STEM = 2
const WEB = 3

// How far the anglerfish's picture reaches from her middle, in points.
const SPAN = vec2(184, 136)
// Where her lamp is in the window, tipped as she is.
const lampAt = (): vec2 => {
  const pose = water.at(vec2(POSE, 0))
  const bulb = points.at(vec2(STALK + 3, 0))
  const tip = pose.y * cos(pose.x)
  const turned = vec2(bulb.x * cos(tip) - bulb.y * sin(tip), bulb.y * cos(tip) + bulb.x * sin(tip))
  return vec2(water.at(vec2(HUNTER, 0)).xy + turned * herSize())
}
// A fin seen edge on still shows as a thin line.
const wideEnough = (x: number): number => (x < 0 ? min(x, -5) : max(x, 5))
const angler: Buffer = buffer({ size: [256, 184], float: 16, filter: 'linear' }, p => {
  const pose = water.at(vec2(POSE, 0))
  const way = pose.x
  const gape = pose.z
  const spin = water.at(vec2(MOOD, 0)).z
  const flat = vec2(((p.cell + 0.5) / vec2(256, 184)) * 2 * SPAN - SPAN)
  const tip = pose.y * cos(way)
  const q = vec2(flat.x * cos(tip) + flat.y * sin(tip), flat.y * cos(tip) - flat.x * sin(tip))

  let hit = vec4(0, 0, -999, 0)
  for (let i = 0; i < 22; i++) hit = limb(q, points.at(vec2(i * 2, 0)), points.at(vec2(i * 2 + 1, 0)), TOOTH, hit)
  for (let i = 0; i < 3; i++) hit = limb(q, points.at(vec2(STALK + i, 0)), points.at(vec2(STALK + i + 1, 0)), STEM, hit)
  for (let i = 0; i < 2; i++) {
    const root = points.at(vec2(FIN + i * 4, 0))
    for (let k = 1; k < 4; k++) hit = limb(q, root, points.at(vec2(FIN + i * 4 + k, 0)), WEB, hit)
  }

  // Walk along the line of sight until it meets her skin.
  let z = 100
  let isSkin = false
  for (let i = 0; i < 24; i++) {
    const near = flesh(inward(vec3(q, z), way), gape, pose.w, spin)
    if (near < 0.5) {
      isSkin = true
      break
    }
    z -= near * 0.82
    if (z < -100) break
  }
  const lamp = points.at(vec2(STALK + 3, 0))
  const flare = 0.8 + 0.2 * sin(time * 3) + 0.5 * now.waiting
  const eyeA = points.at(vec2(EYE, 0))
  const eyeB = points.at(vec2(EYE + 1, 0))
  const eye = eyeA.z > eyeB.z ? eyeA : eyeB
  const inEye = vec2(q - eye.xy)

  if (length(vec2(q - lamp.xy)) < lamp.w) return vec4(mix(LAMP, vec3(1), 0.5), 1)
  if (isSkin && z > hit.z) {
    const at = vec3(q, z)
    const here = inward(at, way)
    if (length(inEye) < eye.w && eye.z > z - 16) {
      // A pale eye with a slit that keeps to the cursor.
      const look = vec2(water.at(vec2(LIGHT, 0)).xy - water.at(vec2(HUNTER, 0)).xy - eye.xy)
      const pupil = vec2(inEye - normalize(vec2(look + 0.01)) * 3)
      return length(vec2(pupil / vec2(2.7, 7))) < 1 ? vec4(0.02, 0.03, 0.03, 0.03) : vec4(vec3(0.85, 1, 0.55), 1)
    }
    const wide = 1.2
    const base = flesh(here, gape, pose.w, spin)
    const n = normalize(vec3(
      flesh(inward(vec3(at + vec3(wide, 0, 0)), way), gape, pose.w, spin) - base,
      flesh(inward(vec3(at + vec3(0, wide, 0)), way), gape, pose.w, spin) - base,
      flesh(inward(vec3(at + vec3(0, 0, wide)), way), gape, pose.w, spin) - base,
    ))
    const toLamp = vec3(vec3(lamp.xy, lamp.z) - at)
    const reach = length(toLamp)
    const glow = max(dot(n, vec3(toLamp / reach)), 0) * flare * (8600 / (reach * reach + 3400))
    if (throat(here, gape) < 3 && here.x > 4) return vec4(vec3(0.75, 0.16, 0.14) * (0.12 + 0.5 * glow), 0.1 + 0.4 * glow)

    // Warts and folds, fixed to her skin.
    const wart = noise(vec2(here.x * 0.2 + here.z * 0.13, here.y * 0.2 + 9))
    const fine = speckle(vec2(here.x * 0.42 + here.z * 0.3, here.y * 0.42 + 40))
    const fold = 0.7 + 0.3 * sin(here.x * 0.16 + 3 * wart)
    const sky = max(dot(n, vec3(-0.35, 0.86, 0.36)), 0)
    const rim = (1 - n.z) * (1 - n.z)
    const cool = (0.14 + 0.72 * sky + 0.5 * rim) * (0.45 + 0.8 * wart) * (0.75 + 0.5 * fine) * fold
    const warm = glow * (0.5 + 0.7 * wart) * (0.75 + 0.5 * fine)
    // Lights along her flank.
    const spot = vec2(fract((here.x + 100) / 15) - 0.5, (here.y + 2 - 0.0016 * here.x * here.x) / 15)
    if (here.x < 4 && here.x > -104 && length(spot) < 0.17) return vec4(vec3(0.4, 1, 0.92), 0.55 + 0.45 * sin(time * 2.4 + here.x * 0.08))
    const lit = clamp(cool + warm, 0.05, 1)
    return inked(vec3(mix(HIDE, LAMP, warm / (warm + cool + 0.01))), lit)
  }
  if (hit.z > -900) {
    const kind = floor(hit.w)
    const up = sqrt(max(1 - dot(hit.xy, hit.xy), 0))
    const key = max(dot(vec3(hit.xy, up), vec3(-0.4, 0.6, 0.65)), 0)
    if (kind === TOOTH) return vec4(BONE * (0.45 + 0.6 * key), 0.6 + 0.4 * key)
    if (kind === STEM) return vec4(mix(HIDE * 0.5, LAMP, (hit.w - kind) * 0.5) * (0.4 + 0.6 * key), 0.35 + 0.4 * key)
    return inked(HIDE, 0.35 + 0.6 * key)
  }

  // Fins on the line of her back, thin enough to see the light through.
  const root = points.at(vec2(BACK, 0)).x
  const tail = (q.x - root) / wideEnough(points.at(vec2(BACK + 1, 0)).x - root)
  const sweep = q.y - 4 - 6 * sin(time * 2.6 + tail * 2)
  const isTail = tail > -0.12 && tail < 1 - 0.13 * sin(sweep * 0.45) && abs(sweep) < 13 + 34 * tail
  const rear = points.at(vec2(BACK + 2, 0)).x
  const back = (q.x - rear) / wideEnough(points.at(vec2(BACK + 3, 0)).x - rear)
  const crest = 27 + 34 * sin(PI * clamp(back, 0, 1)) + 5 * sin(back * 34)
  const isBack = back > 0 && back < 1 && q.y > 14 && q.y < crest + 12 * back
  if (isTail || isBack) {
    const ray = isTail ? abs(sin((sweep / (13 + 34 * tail)) * 11)) : abs(sin(back * 20 + q.y * 0.06))
    return inked(HIDE, 0.16 + 0.6 * ray * ray)
  }
  return vec4(0)
})

// A jellyfish, drawn once for all of them: a bell, ruffled arms, and long threads.
const BELL = vec2(76, 236)
const jelly: Buffer = buffer({ size: [128, 224], float: 16, filter: 'linear' }, p => {
  const q = vec2(vec2((p.cell + 0.5) / vec2(128, 224)) * vec2(152, 300) - BELL)
  const beat = sin(time * 1.5)
  const wide = 56 - 6 * beat
  const tall = 46 + 6 * beat
  let color = vec3(0)
  let dense = 0

  const down = -q.y
  if (down > -4) {
    const sway = down / 236
    for (let i = 0; i < 9; i++) {
      const root = (i - 4) * 0.23 * wide
      const x = root * (1 - 0.3 * sway) + (6 + 20 * sway) * sin(down * 0.03 - time * 1.5 + i * 0.8) * sway * 1.4
      const long = 130 + 100 * hash(i + 2)
      const off = abs(q.x - x)
      if (off < 1.8 && down < long) {
        dense = 0.5 - 0.3 * (down / long)
        color = vec3(JELLY * dense * 1.2)
      }
    }
    for (let i = 0; i < 4; i++) {
      const root = (i - 1.5) * 15
      const x = root * (1 + 0.3 * sway) + 12 * sway * sin(down * 0.045 - time * 1.2 + i * 1.7)
      const long = 96 + 30 * hash(i + 30)
      const ruffle = (7.5 + 3 * sin(down * 0.42 + i * 2 + time)) * (1 - down / long)
      const off = (q.x - x) / max(ruffle, 0.5)
      if (down < long && abs(off) < 1) {
        const lit = (0.35 + 0.55 * abs(sin(down * 0.42 + i * 2 + off * 1.4 + time))) * (1 - 0.6 * (down / long))
        dense = lit
        color = vec3(mix(JELLY, vec3(1, 0.72, 0.9), 0.5) * lit)
      }
    }
  }
  const lip = -7 - 4 * abs(sin(q.x * 0.2))
  const flat = vec2(q / vec2(wide, tall))
  const r = length(flat)
  if (r < 1 && q.y > lip) {
    const up = sqrt(1 - r * r)
    const turn = atan(flat.x, up + 0.15)
    const rib = pow(abs(cos(turn * 5.5)), 6)
    const rim = pow(1 - up, 2)
    const heart = exp(-dot(vec2(flat - vec2(0, 0.3)), vec2(flat - vec2(0, 0.3))) * 9) * (0.7 + 0.3 * abs(sin(atan(flat.y - 0.3, flat.x) * 2)))
    const gleam = exp(-dot(vec2(flat - vec2(-0.4, 0.55)), vec2(flat - vec2(-0.4, 0.55))) * 26)
    const edge = smoothstep(7, 0, q.y - lip)
    const lit = clamp(0.12 + 0.2 * rib * (1 - up * 0.4) + 0.75 * rim + 0.7 * heart + 0.7 * gleam + 0.45 * edge, 0, 1)
    dense = lit
    color = vec3(mix(JELLY, vec3(1, 0.86, 1), clamp(heart + gleam, 0, 1) * 0.7) * (0.12 + lit))
  }
  return vec4(color, dense)
})

// A fish in four stages of a tail beat, one above the other, and at the top its bones.
const FISH = vec2(100, 48)
const fish: Buffer = buffer({ size: [100, 240], float: 16, filter: 'linear' }, p => {
  const row = floor(p.cell.y / 48)
  const flat = vec2(vec2(p.cell.x + 0.5, p.cell.y - row * 48 + 0.5) - FISH * 0.5)
  const beat = row * PI * 0.5 + time * 7
  const isBones = row > 3.5
  const bend = isBones ? 0 : 3.4 * sin(beat + flat.x * 0.05) * smoothstep(16, -46, flat.x)
  const q = vec2(flat.x, flat.y - bend)
  const t = (q.x + 28) / 70
  const tall = 19 * pow(clamp(t, 0, 1), 0.5) * sqrt(max(1 - pow(clamp(t, 0, 1), 3.4), 0)) + 2.4 * step(0, t) * step(t, 0.3)

  if (isBones) {
    const isHead = t > 0.7 && t < 1 && abs(q.y) < tall
    const isSocket = length(vec2(q - vec2(27, 3))) < 3
    const isSpine = q.x > -40 && t < 0.72 && abs(q.y) < 1.4
    const rib = abs(fract((q.x + abs(q.y) * 0.35) / 6.5) - 0.5) < 0.17 && t > 0.08 && t < 0.7 && abs(q.y) < tall
    const isFin = q.x < -30 && q.x > -44 && abs(abs(q.y) - (-30 - q.x) * 0.8) < 1.6
    const lit = isSocket ? 0.05 : isHead ? 0.6 + 0.02 * q.y : isSpine || rib || isFin ? 0.75 : 0
    return vec4(BONE * lit, lit)
  }

  if (t > 0 && t < 1 && abs(q.y) < tall) {
    const v = q.y / tall
    const up = sqrt(1 - v * v)
    if (length(vec2(q - vec2(29, 3))) < 3.4) return length(vec2(q - vec2(29.6, 3))) < 1.7 ? vec4(0.02, 0.02, 0.02, 0.03) : vec4(1, 0.96, 0.8, 1)
    const key = max(dot(vec3(0.35 * (t - 0.6), v, up), vec3(-0.2, 0.75, 0.62)), 0)
    const stripe = smoothstep(0.1, 0.45, abs(fract(q.x / 17 + 0.06 * v) - 0.5))
    const scale = 0.72 + 0.5 * speckle(vec2(q.x * 0.34 + floor(q.y * 0.34) * 0.5, q.y * 0.34))
    const gill = 1 - 0.7 * smoothstep(1.8, 0.4, abs(q.x - 20 + v * v * 5))
    const lit = clamp((0.2 + 1.05 * key) * scale * gill * (0.7 + 0.45 * stripe), 0.08, 1)
    const tone = vec3(mix(vec3(1, 0.5, 0.2), vec3(0.6, 0.95, 1), stripe))
    return inked(tone, lit)
  }
  const tail = (-26 - q.x) / 19
  const isTail = tail > 0 && tail < 1 - 0.55 * smoothstep(9, 0, abs(q.y)) && abs(q.y) < 3 + 17 * tail
  const isTop = q.x > -14 && q.x < 16 && q.y > 0 && q.y < tall + 9 * sin(PI * clamp((q.x + 14) / 30, 0, 1))
  const isLow = q.x > -10 && q.x < 10 && q.y < 0 && -q.y < tall + 7 * sin(PI * clamp((q.x + 10) / 20, 0, 1))
  if (isTail || isTop || isLow) {
    const ray = 0.2 + 0.35 * abs(sin((isTail ? q.y * 0.9 : q.x * 0.9) + 1))
    return inked(vec3(1, 0.62, 0.3), 0.15 + ray)
  }
  return vec4(0)
})

// One length of each weed, repeated up every strand: kelp with a blade to each side, a broad
// ruffled ribbon, and a bushy one hung with little floats.
const frond: Buffer = buffer({ size: [240, 48], float: 16, filter: 'linear', once: true }, p => {
  const kind = floor(p.cell.x / 80)
  const off = p.cell.x - kind * 80 - 39.5
  const round = ((p.cell.y + 0.5) / 48) * 2 * PI
  if (kind === 1) {
    const x = off - 4 * sin(round)
    const wide = 15 + 3 * sin(round * 2 + 1) + 2 * sin(round * 5 + (off > 0 ? 2 : 0))
    const fold = 0.5 + 0.5 * sin(x * 0.42 + 2.2 * sin(round * 2) * (x > 0 ? 1 : -1))
    return vec4(abs(x) > wide ? 0 : abs(x) < 1.5 ? 0.95 : (0.22 + 0.6 * fold) * (x > 0 ? 1 : 0.65), 0, 0, 1)
  }
  let leaf = abs(off) < 1.8 ? 0.5 : 0
  if (kind === 2) {
    for (let n = -2; n < 5; n++) {
      const side = mod(n, 2) < 1 ? 1 : -1
      const from = vec2(off * side, p.cell.y + 0.5 - n * 12)
      const along = from.x * 0.8 + from.y * 0.6
      const wing = from.y * 0.8 - from.x * 0.6 - 2 * sin(along * 0.25)
      if (along > 0 && along < 27 && abs(wing) < 1.5) leaf = max(leaf, 0.55)
      if (along > 8 && along < 27 && abs(wing) < 6 && abs(fract((along - abs(wing)) / 6) - 0.5) < 0.16) leaf = max(leaf, 0.42)
      const bulb = vec2(along - 27, wing)
      if (length(bulb) < 4.2) leaf = max(leaf, 0.35 + 0.6 * smoothstep(4, 0, length(vec2(bulb - vec2(-1, 1.4)))))
    }
    return vec4(leaf, 0, 0, 1)
  }
  for (let n = -1; n < 2; n++) {
    const side = mod(n, 2) < 1 ? 1 : -1
    const from = vec2(off * side, p.cell.y + 0.5 - n * 24)
    const along = from.x * 0.86 + from.y * 0.5
    const wing = from.y * 0.86 - from.x * 0.5
    if (along > 0 && along < 42 && abs(wing) < 7.5 * sin(PI * clamp(along / 42, 0, 1))) {
      // Each blade is folded along its middle, so one half catches the light.
      leaf = max(leaf, (wing > 0 ? 0.9 : 0.38) * (0.55 + 0.45 * abs(sin(along * 0.5))))
    }
  }
  return vec4(leaf, 0, 0, 1)
})

// Where each running subagent's jellyfish floats, and how big it is beside the great one.
const YOUNG = table([[1, 74, 0.84], [-1, -78, 0.5], [1, -86, 0.6], [-1, 84, 0.86], [1, 88, 0.42], [-1, 6, 0.36]])
// Where each error's bones lie on the sea floor.
const WRECKS = table([[1, 34, 0.07], [-1, -30, 0.06], [1, -76, 0.045], [-1, 72, 0.07], [1, 116, 0.05], [-1, -120, 0.05]])
// Rocks: lane, x in the lane, height of the middle, radius.
const ROCKS = table([[1, 96, 30, 62], [1, -52, 14, 44], [1, 176, 40, 78], [-1, -92, 26, 66], [-1, 34, 12, 46], [-1, -190, 44, 80]])

const bedAt = (x: number): number => 78 * big() + 20 * sin(x * 0.007 + 1) + 9 * sin(x * 0.021)

const over = (behind: vec4, top: vec4): vec4 => (top.w > 0.035 ? top : behind)

// Bubbles from the rocks while Claude works, and a burst from her mouth at each tool call:
// where each one is, how big it is, how clearly it shows.
const bubbles: Buffer = buffer({ size: [10, 1], float: 32, filter: 'nearest' }, p => {
  const i = p.cell.x
  const hunter = water.at(vec2(HUNTER, 0))
  const pose = water.at(vec2(POSE, 0))
  const isHers = i > 5.5
  const share = isHers ? water.at(vec2(TIDE, 0)).x : now.busy
  const climb = fract(time * (0.08 + 0.07 * hash(i + 61)) * (isHers ? 3 : 1) + hash(i + 62))
  const lane = mod(i, 2) < 1 ? laneRight() : laneLeft()
  const start = isHers ? vec2(hunter.xy + vec2(84 * cos(pose.x), 0)) : vec2(lane + 220 * (hash(i + 63) - 0.5), 40)
  return vec4(
    start.x + 11 * sin(climb * 19 + i),
    start.y + climb * (isHers ? 260 : size.y - 40),
    (3.5 + 5 * hash(i + 64)) * (0.6 + 0.6 * climb),
    share * smoothstep(1, 0.85, climb),
  )
})

// The sea in light and shade, six samples a character: its color, and how dense a
// character it asks for.
const solid: Buffer = buffer({ size: [1464, 702], float: 16, filter: 'mipmap' }, p => {
  const q = vec2(((p.cell + 0.5) * cellSize()) / vec2(2, 3))
  if (q.x > size.x + 40 || q.y > size.y + 40) return vec4(0)
  const light = water.at(vec2(LIGHT, 0))
  const hunter = water.at(vec2(HUNTER, 0))
  const pose = water.at(vec2(POSE, 0))
  const toLamp = vec2(q - lampAt())
  const shine = exp(-dot(toLamp, toLamp) / 15000)
  const toLight = vec2(q - light.xy)
  const glare = light.w * exp(-dot(toLight, toLight) / 17000)
  const grain = speckle(vec2(q / CELL))
  const height = q.y / size.y

  // Shafts of daylight that fail as the context fills, over a slow swell.
  const day = 1 - 0.75 * now.fill
  const across = q.x + (size.y - q.y) * 0.42
  const shaft = pow(0.5 + 0.5 * sin(across * 0.013 + time * 0.09 + 1.3 * sin(across * 0.0047 - time * 0.05)), 3)
  const swell = 0.5 + 0.5 * sin(q.y * 0.075 + 1.6 * sin(q.x * 0.011 + time * 0.35) + time * 0.4)
  const haze = 0.04 + 0.08 * swell + (0.34 * shaft + 0.1) * day * height * height
  const surface = day * smoothstep(0.86, 1, height + 0.02 * sin(q.x * 0.03 + time)) * (0.35 + 0.5 * swell)
  const lit = (haze + surface + 0.16 * glare + 0.12 * shine) * (0.55 + 0.75 * grain)
  let drawn = vec4(mix(WATER, LAMP, shine * 0.6) * (0.1 + 0.95 * lit), lit)

  // Ridges far off, darker than the water in front of them.
  const ridge = size.y * 0.2 + 46 * noise(vec2(q.x * 0.009, 3)) + 30 * noise(vec2(q.x * 0.03, 8))
  if (q.y < ridge) {
    const face = noise(vec2(q.x * 0.05 + q.y * 0.03, q.y * 0.09))
    const far = (0.06 + 0.16 * face + 0.14 * smoothstep(12, 0, ridge - q.y)) * (0.7 + 0.5 * grain)
    drawn = vec4(STONE * (0.14 + 0.8 * far), far)
  }

  // Weed, two deep, bending away from the cursor.
  const isBeside = q.x < chatLeft() + 60 || q.x > chatRight() - 60
  const push = light.w * 34 * exp(-dot(toLight, toLight) / 9000) * (toLight.x > 0 ? 1 : -1)
  let blade = vec3(0)
  for (let i = 0; i < 4; i++) {
    const isFront = i > 1.5
    const wide = isFront ? 84 : 50
    // The two strands a spot lies between can both reach it.
    const strand = floor(q.x / wide - 0.5) + mod(i, 2)
    const seed = strand * 1.7 + (isFront ? 50 : 0)
    const sort = hash(seed + 21)
    // Kelp stands tallest, the ribbons are shorter, and the bushy weed keeps to the bottom.
    const kind = sort < 0.46 ? 0 : sort < 0.74 ? 1 : 2
    const tall = size.y * (0.56 - 0.14 * kind) * (0.45 + 0.75 * hash(seed))
    const up = q.y / tall
    if (isBeside && up < 1 && hash(seed + 9) > 0.26) {
      const broad = (isFront ? 0.75 : 0.5) + 0.5 * hash(seed + 33)
      const x = (strand + 0.2 + 0.6 * hash(seed + 4)) * wide + up * (24 * sin(q.y * 0.011 + time * 0.55 + seed) + push + 60 * (sort - 0.5))
      const off = (q.x - x) / (broad * (1.05 - 0.75 * up * up))
      if (abs(off) < 39) {
        const leaf = frond.sample(vec2((off + 40 + 80 * kind) / 240, fract(q.y / (48 * broad) + sort))).x
        if (leaf > 0.1) blade = vec3(leaf, i, kind)
      }
    }
  }
  if (blade.x > 0) {
    const isFront = blade.y > 1.5
    const lift = (isFront ? 0.62 : 0.26) + 0.5 * day * height + 0.6 * glare + 0.7 * shine
    const tone = clamp(blade.x * lift * 1.5, 0.05, 1)
    const leafy = blade.z > 1.5 ? vec3(0.72, 0.36, 0.34) : blade.z > 0.5 ? vec3(0.52, 0.7, 0.3) : KELP
    drawn = inked(vec3(mix(leafy, LAMP, shine * 0.6) * (isFront ? 1 : 0.55)), tone)
  }
  const great = water.at(vec2(DRIFT, 0))
  const inGreat = vec2((q - great.xy) / big() + BELL)
  if (inGreat.x > 0 && inGreat.x < 152 && inGreat.y > 0 && inGreat.y < 300) {
    drawn = over(drawn, jelly.sample(vec2(inGreat / vec2(152, 300))))
  }
  // The young float apart from each other, so one look at the picture serves all six.
  let young = vec2(-1)
  for (let i = 0; i < 6; i++) {
    if (now.agents > i + 0.01) {
      const spot = laneSpot(YOUNG.at(i))
      const wide = (0.42 + 0.1 * hash(i)) * big()
      const at = vec2(spot.x + 12 * sin(time * 0.3 + i * 2), mix(size.y + 160, spot.y, clamp(now.agents - i, 0, 1)) + 12 * sin(time * 0.5 + i))
      const from = vec2((q - at) / wide + BELL)
      if (from.x > 0 && from.x < 152 && from.y > 0 && from.y < 300) young = from
    }
  }
  if (young.x > 0) drawn = over(drawn, jelly.sample(vec2(young / vec2(152, 300))))

  for (let i = 0; i < SHOAL_COUNT; i++) {
    const one = water.at(vec2(SHOAL + i, 0))
    const near = 0.72 + 0.4 * hash(i + 20)
    const way = one.z < 0 ? -1 : 1
    const climb = clamp(one.w / (abs(one.z) + 60), -0.6, 0.6)
    const off = vec2((q - one.xy) / (near * big()))
    const from = vec2(vec2(off.x * way, off.y - off.x * way * climb) + FISH * 0.5)
    if (from.x > 1 && from.x < 99 && from.y > 1 && from.y < 47) {
      const drawnFish = fish.sample(vec2(from.x / 100, (from.y + 48 * mod(i, 4)) / 240))
      const close = 0.55 + 0.35 * near + 0.5 * glare
      drawn = over(drawn, vec4(drawnFish.rgb * close, drawnFish.w * min(close, 1)))
    }
  }

  const inHunter = vec2((q - hunter.xy) / herSize() + SPAN)
  if (inHunter.x > 0 && inHunter.y > 0 && inHunter.x < SPAN.x * 2 && inHunter.y < SPAN.y * 2) {
    const her = angler.sample(vec2(inHunter / vec2(SPAN * 2)))
    drawn = over(drawn, vec4(her.rgb * (1 + 0.6 * glare), min(her.w * (1 + 0.4 * glare), 1)))
  }

  // The sea floor, rippled sand with rocks on it.
  const bed = bedAt(q.x)
  if (q.y < bed) {
    const near = 1 - q.y / bed
    const ripple = 0.5 + 0.5 * sin(q.y * (0.62 - 0.3 * near) + 3.4 * noise(vec2(q.x * 0.018, q.y * 0.02)) + q.x * 0.014)
    const sand = (0.24 + 0.4 * near) * (0.35 + 0.75 * ripple) * (0.7 + 0.5 * grain) + 0.25 * glare + 0.3 * shine
    drawn = inked(vec3(0.66, 0.66, 0.56), sand)
  }
  // The rock in front: where on it this spot is, and which one.
  let stone = vec3(0, 0, -1)
  for (let i = 0; i < 6; i++) {
    const rock = ROCKS.at(i)
    const at = vec2((rock.x > 0 ? laneRight() : laneLeft()) + rock.y, rock.z * big())
    const rough = 1 + 0.2 * (noise(vec2(q.x * 0.045 + i * 9, q.y * 0.045)) - 0.5)
    const from = vec2((q - at) / (vec2(1, 0.72) * rock.w * big() * rough))
    if (dot(from, from) < 1) stone = vec3(from, i)
  }
  if (stone.z >= 0) {
    const lean = vec3(stone.xy, sqrt(max(1 - dot(stone.xy, stone.xy), 0)))
    const pit = noise(vec2(q.x * 0.11 + stone.z * 5, q.y * 0.13))
    const top = max(dot(lean, vec3(-0.42, 0.72, 0.55)), 0)
    const tone = clamp((0.08 + 0.85 * top * top) * (0.3 + 1.2 * pit) + 0.3 * glare + 0.35 * shine * top, 0.04, 1)
    drawn = inked(vec3(mix(STONE, KELP, 0.45 * pit)), tone)
  }
  let bones = vec2(-1)
  for (let i = 0; i < 6; i++) {
    if (now.broken > i + 0.5) {
      const from = vec2(q - laneSpot(WRECKS.at(i)))
      const lean = 0.18 * (hash(i + 5) - 0.5)
      const at = vec2(vec2(from.x * (mod(i, 2) < 1 ? 1 : -1), from.y + from.x * lean) + FISH * 0.5)
      if (at.x > 1 && at.x < 99 && at.y > 1 && at.y < 47) bones = at
    }
  }
  if (bones.x > 0) drawn = over(drawn, fish.sample(vec2(bones.x / 100, (bones.y + 192) / 240)))

  for (let i = 0; i < 10; i++) {
    const bubble = bubbles.at(vec2(i, 0))
    const r = bubble.z
    const from = vec2(q - bubble.xy)
    const away = length(from)
    if (away < r) {
      const ring = smoothstep(r - 3.4, r - 1, away) + smoothstep(2.4, 1, length(vec2(from - vec2(-r, r) * 0.36)))
      const tone = clamp(ring, 0, 1) * bubble.w
      if (tone > 0.1) drawn = vec4(vec3(0.7, 0.95, 1) * tone, tone)
    }
  }
  // Light lingers a moment, or things crossing a spot flicker enough for the app to
  // freeze the scene.
  const kept = vec4(solid.at(p.cell) * exp(-dt * 10))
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
  const glow = vec3(solid.sample(uv, 2).rgb * 0.12 + solid.sample(uv, 4).rgb * 0.16)
  const toLamp = vec2(p.point - lampAt())
  const away = dot(toLamp, toLamp)
  const halo = vec3(LAMP * (0.3 * exp(-away / 700) + 0.13 * exp(-away / 9000)) * (1 + 0.5 * now.waiting * sin(time * 3)))
  // Dark gray at the surface, and a shade darker once the context is nearly full.
  const deep = vec3(mix(vec3(0.092, 0.104, 0.114), vec3(0.06, 0.068, 0.078), now.fill))
  // The light and shade behind the characters give a body its weight.
  const shade = vec3(solid.sample(uv, 0.8).rgb * 0.4)
  const ink = 0.9 * letter(vec2(p.point / cellSize() - cell), drawn.w, p.px)
  return vec4(deep + shade + glow + halo + drawn.rgb * ink, 1)
})

export default shader({ fps: 60, passes: [font, inks, room, grit, frond, water, points, angler, jelly, fish, bubbles, solid, cells, show] })
