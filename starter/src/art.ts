import { SEED } from './model.js'
export type C = CanvasRenderingContext2D
const ink = '#201934',
  cream = '#fff1b2',
  gold = '#ffb951',
  red = '#e74448',
  light = '#77ffff'
export function box(c: C, color: string, x: number, y: number, w: number, h: number) {
  c.fillStyle = color
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
}
export function line(c: C, col: string, x: number, y: number, u: number, v: number, w = 1) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x - u), Math.abs(y - v))))
  for (let i = 0; i <= n; i++) box(c, col, x + ((u - x) * i) / n, y + ((v - y) * i) / n, w, w)
}
export function diamond(c: C, x: number, y: number, r: number, color: string, h = r) {
  for (let i = -h; i <= h; i++) {
    let w = Math.round((1 - Math.abs(i) / h) * r)
    box(c, color, x - w, y + i, 2 * w + 1, 1)
  }
}
function disc(c: C, x: number, y: number, r: number, color: string) {
  for (let i = -r; i <= r; i++) {
    let w = Math.round(Math.sqrt(r * r - i * i))
    box(c, color, x - w, y + i, w * 2 + 1, 1)
  }
}
export function glow(c: C, x: number, y: number, r: number, col: string) {
  let g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, col)
  g.addColorStop(1, col.slice(0, 7) + '00')
  c.fillStyle = g
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
}
function circle(c: C, x: number, y: number, r: number, col: string) {
  for (let i = 0; i < r * 7; i++) box(c, col, x + r * Math.cos(i / r), y + r * Math.sin(i / r), 1, 1)
}
export function sparkle(c: C, x: number, y: number, r: number, color: string) {
  box(c, color, x - r, y, 2 * r + 1, 1)
  box(c, color, x, y - r - 1, 1, 2 * r + 3)
  if (r >= 3) diamond(c, x, y, 2, color)
}
function rng(seed: number) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
const skies = [
  ['#39224f', '#b74d71', '#ff9162', '#ffda82', '#dc6b59', '#9f435f', '#652e53', '#371d40'],
  ['#202053', '#693978', '#e36680', '#ffbd74', '#bc5672', '#853665', '#502454', '#261c40'],
  ['#102148', '#214879', '#49869b', '#ffcd9a', '#71608a', '#484572', '#2d315c', '#191d42'],
  ['#351433', '#993051', '#f95351', '#ffae54', '#cd5050', '#8d2a48', '#5e2140', '#2f1831'],
  ['#100f34', '#30266e', '#895bb0', '#ffb387', '#864989', '#532d76', '#331f56', '#20173d'],
]
function turret(c: C, x: number, y: number, r: number, color: string, side: string) {
  box(c, color, x - r, y, r * 2, 190)
  box(c, side, x - r, y, r * 0.7, 190)
  disc(c, x, y, r, color)
  box(c, color, x, y - 2 * r, 1, r)
  diamond(c, x, y - r - 2, 1, color, 2)
  for (let i = 0; i < 3; i++) box(c, color, x - r - 2, y + i * 7, 2 * r + 4, 2)
  for (let i = 0; i < 4; i++) box(c, side, x - r + 2 + (i * r) / 2, y + 3, 1, 3)
}
export function landscape(c: C, index: number, title: boolean) {
  const seed = rng(SEED + index),
    p = skies[index],
    g = c.createLinearGradient(0, 0, 0, 148)
  p.slice(0, 4).forEach((color, i) => g.addColorStop(i / 3, color))
  c.fillStyle = g
  c.fillRect(0, 0, 384, 216)
  for (let i = 0; i < 180; i++) {
    const x = seed() * 384,
      y = seed() * 99
    if (i % 23 === 0) sparkle(c, x, y, 1, cream)
    else box(c, '#ffdd9499', x, y, 1, 1)
  }
  const sx = title ? 287 : [262, 98, 248, 155, 192][index],
    sy = title ? 88 : 96
  glow(c, sx, sy, 112, '#ffbf64b0')
  for (const r of [49, 52, 68, 95]) circle(c, sx, sy, r, '#ffeda958')
  for (let i = 0; i < 12; i++) {
    let a = (i * Math.PI) / 6
    diamond(c, sx + 68 * Math.cos(a), sy + 68 * Math.sin(a), i % 3 ? 1 : 2, '#ffe39f')
  }
  disc(c, sx, sy, 42, index === 2 ? '#fff8dc' : '#ffedab')
  disc(c, sx, sy, 39, '#fff6c7')
  if (index === 4) disc(c, sx, sy - 5, 33, '#613a81')
  for (let i = 0; i < 32; i++) {
    let x = seed() * 430 - 50,
      y = seed() * 78 + 47,
      w = seed() * 71
    box(c, '#ffcb8b63', x, y, w, 1)
    if (i % 3 === 0) continue
    for (let j = 0; j < 4; j++)
      box(c, '#ffbe8870', x + seed() * w * 0.65, y - 1 - (j % 2), w * 0.4, 2 + (j % 2))
  }
  for (let layer = 0; layer < 4; layer++) {
    const color = p[layer + 4],
      side = layer ? p[layer + 3] : p[3]
    let base = 133 + layer * 21
    for (let x = 0; x < 384; x++) {
      let y =
        base +
        Math.sin(x * 0.041 + layer * 3) * 8 +
        Math.sin(x * 0.09) * 3 +
        Math.sin(x * 0.23) * 1.2 +
        seed() * 2
      box(c, color, x, y, 1, 140)
    }
    for (let i = 0; i < 25; i++) {
      let x = seed() * 384,
        y = base - seed() * 11
      box(c, color, x, y, seed() * 14, 50)
      if (i % 3 === 0 && layer < 3) turret(c, x | 0, y | 0, 2 + layer, color, color)
    }
    if (layer === 1 || layer === 2) {
      for (const x of layer === 1 ? [25, 48, 151, 327, 349] : [12, 76, 371]) {
        const y = base - 30 - seed() * 36
        turret(c, x, y, layer * 3, color, side + '66')
        for (let j = 0; j < 2; j++) turret(c, x + 10 + j * 7, y + 16 + seed() * 20, 3, color, color)
      }
    }
    for (let j = 0; j < 18; j++) {
      let x = seed() * 384,
        y = base + 10 + seed() * 10
      box(c, side + '55', x, y, seed() * 22, 1)
    }
  }
  // Ruined arcade along the shadow line
  for (let j = 0; j < 19; j++) {
    const x = j * 22 - 6,
      y = 180 + (j > 3 && j < 10 ? 10 : 0)
    box(c, p[7], x, y, 5, 60)
    box(c, p[7], x - 2, y, 9, 3)
    if (j % 6 === 3) continue
    for (let i = 0; i < 18; i++) box(c, p[7], x + 5 + i, y, 1, 11 - Math.sqrt(81 - (i - 9) ** 2))
    box(c, p[6], x - 2, y, 22, 1)
  }
  const fade = c.createLinearGradient(0, 144, 0, 216)
  fade.addColorStop(0, '#1c112900')
  fade.addColorStop(1, '#190f27ee')
  c.fillStyle = fade
  c.fillRect(0, 144, 384, 72)
  if (title) {
    citadel(c, sx)
    const shadow = c.createLinearGradient(0, 0, 260, 0)
    shadow.addColorStop(0, '#170f2aca')
    shadow.addColorStop(0.55, '#27143488')
    shadow.addColorStop(1, '#35123800')
    c.fillStyle = shadow
    c.fillRect(0, 0, 264, 216)
  }
}
function citadel(c: C, x: number) {
  const random = rng(600)
  function shaft(cx: number, y: number, r: number) {
    const side = '#9d4053'
    box(c, ink, cx - r, y, r * 2, 190)
    box(c, side, cx - r, y, 3, 180)
    box(c, '#42213f', cx - r + 3, y, r * 0.8, 180)
    for (let i = 0; i < 6; i++) {
      const v = y + i * 19
      box(c, '#562745', cx - r - 2, v, 2 * r + 4, 4)
      box(c, ink, cx - r - 1, v + 3, 2 * r + 3, 2)
      box(c, '#ef8254', cx - r - 2, v, 2 * r + 4, 1)
      for (let j = 0; j < 2 * r - 4; j += 5)
        box(c, random() > 0.6 ? gold : '#75354a', cx - r + 3 + j, v + 8, 1, 5)
    }
    for (let j = 0; j < r * 2 + 1; j++) {
      let h = (r - Math.abs(j - r)) * 1.4
      box(c, j < r ? '#b6514d' : '#50203b', cx - r + j, y - h - 1, 1, h + 1)
    }
    line(c, gold, cx - r, y - 1, cx, y - r * 1.4 - 1)
    box(c, ink, cx, y - r * 1.4 - 12, 1, 12)
    diamond(c, cx, y - r * 1.4 - 6, 1, gold, 2)
  }
  shaft(x, 69, 12)
  for (let side of [-1, 1]) {
    shaft(x + 18 * side, 88, 6)
    shaft(x + 28 * side, 117, 6)
    shaft(x + 38 * side, 131, 5)
    for (let j = 0; j < 25; j++) box(c, ink, x + (19 + j) * side, 117 + j * 2, 1, 80)
    for (let i = 0; i < 25; i++) {
      box(c, ink, x + (39 + i) * side, 157 - i * 0.2, 1, 5)
      if (i % 10 < 3) box(c, ink, x + (39 + i) * side, 161 - i * 0.2, 1, 50)
    }
  }
  shaft(x, 107, 15)
  box(c, ink, x - 9, 79, 19, 44)
  diamond(c, x, 99, 10, gold, 16)
  diamond(c, x, 99, 9, ink, 14)
  diamond(c, x, 99, 5, light, 9)
  diamond(c, x, 99, 2, '#ffffff', 6)
  glow(c, x, 99, 19, '#1affeaa8')
  for (let i = 0; i < 26; i++) {
    const w = 5 + i * 0.9
    box(c, ink, x - w, 129 + i * 3, w * 2, 4)
    box(c, '#87364b', x - w, 129 + i * 3, w * 2, 1)
    box(c, '#e86847', x - w, 129 + i * 3, 3, 1)
  }
  glow(c, x, 33, 15, '#ffde76a0')
  diamond(c, x, 32, 4, gold, 8)
  diamond(c, x, 32, 2, cream, 6)
}
export function flag(c: C, x: number, y: number, t: number, len: number) {
  box(c, ink, x, y, 1, 26)
  diamond(c, x, y - 1, 1, gold, 2)
  for (let i = 1; i <= len; i++) {
    let q = y + 2 + Math.sin(i * 0.25 - t * 0.09) * 1.6
    box(c, i % 9 < 4 ? '#9a1c3a' : red, x + i, q, 1, i > len - 6 ? len - i + 1 : 7)
    box(c, '#ff8b49', x + i, q, 1, 1)
  }
}
export function platform(
  c: C,
  x: number,
  y: number,
  w: number,
  life = -1,
  cracked = false,
  base = false,
) {
  const seed = rng(w * 59 + x)
  if (life === 0) return
  if (life > 0 && life < 20) y += Math.round(Math.sin(life * 3))
  const h = base ? 100 : 11
  if (!base) {
    for (let j = 3; j < w - 3; j += 4) {
      const height = 4 + Math.round(seed() * 7)
      box(c, ink, x + j, y + 7, 4, height)
      box(c, '#61334a', x + j, y + 9, 1, height - 4)
    }
    diamond(c, x + (w >> 1), y + 13, 6, ink, 10)
    diamond(c, x + (w >> 1), y + 14, 3, '#93424c', 6)
    diamond(c, x + (w >> 1), y + 14, 1, cracked ? red : gold, 3)
  }
  box(c, ink, x + 2, y, w - 4, h)
  if (base)
    for (let j = 0; j < w - 5; j += 11) {
      box(c, '#40243d', x + 4 + j, y + 8, 6, h)
      box(c, '#5a3047', x + 4 + j, y + 9, 1, h)
      for (let i = 0; i < 7; i++) box(c, ink, x + 4 + j, y + 12 + i * 14 + (j % 2) * 6, 6, 2)
    }
  box(c, ink, x - 1, y - 1, w + 2, 9)
  box(c, '#994550', x, y + 2, w, 4)
  box(c, cracked ? '#ff6745' : gold, x, y, w, 3)
  box(c, cream, x, y, w, 1)
  for (let i = 3; i < w - 1; i += 7) {
    box(c, '#552743', x + i, y + 2, 1, 4)
    box(c, '#e88147', x + i + 1, y + 3, 2, 2)
    if (cracked) line(c, ink, x + i, y, x + i - 2, y + 3)
  }
  box(c, '#e07c48', x + 2, y + 7, w - 4, 1)
  for (let dx of [2, w - 3]) diamond(c, x + dx, y + 4, 1, cream, 2)
  if (life > 0) box(c, '#ff402b', x, y - 2, (w * life) / 65, 2)
}
export function gate(c: C, x: number, y: number, t: number) {
  glow(c, x, y - 20, 33, '#ffda6a88')
  for (let j = -14; j <= 14; j++) {
    const h = 46 - Math.abs(j)
    box(c, ink, x + j, y - h, 1, h)
    box(c, '#ac5544', x + j, y - h + 1, 1, 4)
    box(c, cream, x + j, y - h + 1, 1, 1)
    if (Math.abs(j) < 10) box(c, '#ff9b46', x + j, y - h + 8, 1, h - 8)
    if (Math.abs(j) < 8) box(c, '#fff0a1', x + j, y - h + 10, 1, h - 10)
  }
  for (let s of [-1, 1]) {
    box(c, gold, x + 12 * s, y - 31, 1, 30)
    for (let k of [6, 29]) box(c, gold, x + 12 * s - 3, y - k, 7, 2)
  }
  diamond(c, x, y - 41, 4, ink, 6)
  diamond(c, x, y - 41, 2, cream, 4)
  diamond(c, x, y - 20 + Math.sin(t / 14) * 2, 3, '#fa8241', 6)
  glow(c, x, y - 16, 20, '#fff77c77')
}
export function wall(c: C, x: number, t: number) {
  glow(c, x, 110, 43, '#00ddff38')
  for (let j = 0; j < 11; j++) {
    const y = 22 + j * 19
    diamond(c, x, y, 6, ink, 18)
    diamond(c, x, y, 5, '#1588a6', 16)
    diamond(c, x - 1, y - 1, 3, '#4ce1eb', 13)
    line(c, light, x - 4, y, x, y - 14)
    line(c, '#05628b', x - 4, y, x + 3, y + 7)
    line(c, '#b7fff7', x - 4, y - 1, x + 3, y + 6)
    if ((j + Math.floor(t / 9)) % 6 === 0) sparkle(c, x + 2, y, 2, '#ffffff')
  }
}
export function saw(c: C, x: number, y: number, t: number) {
  glow(c, x, y, 18, '#ff303087')
  for (let j = 0; j < 8; j++) {
    const a = t * 0.09 + (j * Math.PI) / 4
    line(
      c,
      ink,
      x + 5 * Math.sin(a - 0.5),
      y + 5 * Math.cos(a - 0.5),
      x + 10 * Math.sin(a),
      y + 10 * Math.cos(a),
      2,
    )
    line(
      c,
      '#ff5550',
      x + 5 * Math.sin(a - 0.5),
      y + 5 * Math.cos(a - 0.5),
      x + 9 * Math.sin(a),
      y + 9 * Math.cos(a),
    )
  }
  disc(c, x, y, 8, ink)
  disc(c, x, y, 7, '#ff384a')
  disc(c, x, y, 5, '#721436')
  diamond(c, x, y, 3, '#ff9753')
  diamond(c, x, y, 2, cream)
}
// Sprite atlas frames. Transparent dots, left-facing variants via Phaser flipX.
export function hero(c: C, f: number) {
  const pal: Record<string, string> = {
    k: '#1b142e',
    p: '#473354',
    v: '#915164',
    w: '#fff6dd',
    b: '#ffcf92',
    r: '#d71e46',
    o: '#ff6b37',
    y: '#ffcf44',
    c: '#74ffff',
  }
  const rows = [
    '......kkkkkk....',
    '....kkwwwwwwk...',
    '...kwwwwwwwwwk..',
    '..kwwwbwwwwwwwk.',
    '..kwwbwwbkkkkkk.',
    '.kwwbbkkkpppppkk',
    '.kwbbkkkckkkkckk',
    '..kbbkkkckkkkck.',
    '..kkbbkkkkkkkkk.',
    '...krroyyyyork..',
    '...kvrroorrrk...',
    '..kwbkkbbwpkk...',
    '..kbkkpwbbkyk...',
    '...kkkkyyykk....',
    '....kppkkppk....',
    '....kvpk.kvpk...',
    '...kkkkk.kkkk...',
  ]
  if (f === 2 || f === 4) rows.splice(14, 3, '...kppkkkkpk....', '..kvpk...kvvkk..', '.kkkk....kkkkk..')
  if (f === 3) rows.splice(14, 3, '.....kppppk.....', '.....kvppk......', '.....kkkkk......')
  if (f === 5 || f === 6) rows.splice(14, 3, '...kppkkkppkk...', '..kvpk..kkkkk...', '..kkk...........')
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (ch !== '.')
        box(
          c,
          pal[ch],
          x + (f === 6 ? Math.floor((14 - y) / 4) : 0) + 2,
          y + (f === 1 && y < 14 ? 1 : 0),
          1,
          1,
        )
    }),
  )
}
