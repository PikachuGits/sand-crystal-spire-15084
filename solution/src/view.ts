import { Run, rooms, LIVES, sawY, SEED } from './model.js'
import {
  type C,
  box,
  line,
  sparkle,
  glow,
  diamond,
  landscape,
  platform,
  gate,
  saw,
  flag,
  wall,
} from './art.js'
const cream = '#fff0c4',
  amber = '#ffbe55',
  cyan = '#7dffff',
  ink = '#1b142e'
const glyphs = [
  ['0 2 3 4', '0 8 3 10', '0 19 4 13', '9 5 6 11', '13 0 13 12 10 12', '17 5 20 10', '18 11 14 16 7 19'],
  [
    '3 0 3 8 17 8 17 0 3 0',
    '3 4 17 4',
    '0 11 0 20 8 20 8 11 0 11',
    '0 15 8 15',
    '12 11 12 20 20 20 20 11 12 11',
    '12 15 20 15',
  ],
  [
    '9 0 10 2',
    '0 2 20 2',
    '4 5 4 9 16 9 16 5 4 5',
    '0 20 0 12 20 12 20 20 17 20',
    '5 15 5 19 14 19 14 15 5 15',
  ],
  [
    '2 2 2 17',
    '0 7 5 7',
    '0 18 5 16',
    '7 2 20 2',
    '10 0 10 4',
    '17 0 17 4',
    '6 10 13 5 20 10',
    '10 10 16 10',
    '8 14 8 20 18 20 18 14 8 14',
  ],
]
function wordmark(c: C) {
  for (const [offset, col] of [
    [3, ink],
    [2, '#a33237'],
    [1, '#fe9141'],
    [0, '#fff2bd'],
  ] as const) {
    glyphs.forEach((glyph, i) =>
      glyph.forEach((stroke) => {
        let coords = stroke.split(' ').map(Number)
        for (let j = 2; j < coords.length; j += 2) {
          const x = 28 + i * 44,
            y = 62 + offset
          line(
            c,
            col,
            x + 1.7 * coords[j - 2],
            y + 1.7 * coords[j - 1],
            x + 1.7 * coords[j],
            y + 1.7 * coords[j + 1],
            i === 3 ? 3 : 4,
          )
        }
      }),
    )
  }
}
export function text(
  c: C,
  msg: string,
  x: number,
  y: number,
  size = 18,
  color = cream,
  align: CanvasTextAlign = 'center',
  weight = 700,
) {
  c.font = weight + ' ' + size + 'px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'
  c.textAlign = align
  c.textBaseline = 'middle'
  c.fillStyle = color
  c.fillText(msg, x, y)
}
function panel(c: C, x: number, y: number, w: number, h: number, col = ink, border = '#cd7946') {
  box(c, ink, x + 6, y + 6, w - 12, h + 6)
  box(c, border, x + 4, y, w - 8, h)
  box(c, border, x, y + 4, w, h - 8)
  box(c, col, x + 6, y + 2, w - 12, h - 4)
  box(c, col, x + 2, y + 6, w - 4, h - 12)
}
function button(c: C, x: number, y: number, label: string) {
  panel(c, x, y, 310, 64, '#ffbf52', '#ffe69d')
  box(c, '#ec8741', x + 5, y + 56, 300, 6)
  for (let i = 0; i < 12; i++) box(c, ink, x + 25 + i, y + 20 + i * 0.8, 1, 21 - i * 1.6)
  text(c, label, x + 103, y + 31, 25, ink)
  box(c, '#eb9648', x + 197, y + 14, 86, 33)
  text(c, 'ENTER', x + 240, y + 31, 16, ink)
}
function heading(c: C, label: string) {
  for (let k of [0, 1]) {
    box(c, amber, 354 + 312 * k, 189, 132, 2)
    diamond(c, 357 + 438 * k, 190, 5, amber)
  }
  text(c, label, 576, 190, 17, amber)
}
export function clock(f: number) {
  return (
    Math.floor(f / 3600)
      .toString()
      .padStart(2, '0') +
    '∶' +
    (Math.floor(f / 60) % 60).toString().padStart(2, '0')
  )
}
type Particle = { x: number; y: number; v: number; w: number; age: number; col: string }
export class Painter {
  bg = document.createElement('canvas')
  key = ''
  dust: Particle[] = []
  seed = SEED
  tick = 0
  constructor(
    public c: C,
    public u: C,
    public sprite: Phaser.GameObjects.Sprite,
  ) {}
  rand() {
    return (this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0) / 4294967296
  }
  advance(r: Run) {
    if (r.phase === 'title') this.tick++
    else if (r.phase === 'play' || r.phase === 'dead') {
      if (r.ticks === 0 || r.time === 0) {
        this.dust = []
        this.seed = SEED
      }
      for (let d of this.dust) {
        d.x += d.v
        d.y += d.w
        d.w += 0.09
        d.age--
      }
      this.dust = this.dust.filter((d) => d.age > 0)
      for (const { x, y, type } of r.events) {
        const n = type === 'break' ? 38 : type === 'dead' ? 48 : type === 'crack' ? 20 : 9
        for (let i = 0; i < n; i++)
          this.dust.push({
            x,
            y: y - (type === 'break' ? this.rand() * 65 - 32 : 0),
            v: (this.rand() - 0.5) * 4,
            w: -this.rand() * 2.5,
            age: this.rand() * 20 + 6,
            col: i % 3 ? (type === 'break' ? cyan : type === 'dead' ? '#ff5342' : amber) : cream,
          })
      }
    }
  }
  draw(r: Run, help: boolean, muted: boolean) {
    const { c, u } = this,
      title = r.phase === 'title',
      t = title ? this.tick : r.ticks
    let key = title ? 'cover' : String(r.room)
    if (key !== this.key) {
      this.key = key
      this.bg.width = 384
      this.bg.height = 216
      landscape(this.bg.getContext('2d')!, r.room, title)
      if (title) wordmark(this.bg.getContext('2d')!)
    }
    u.clearRect(0, 0, 1152, 648)
    c.drawImage(this.bg, 0, 0)
    for (let i = 0; i < 66; i++) {
      const x = (i * 73 + t * 0.19 + 4 * Math.sin(i + t * 0.04)) % 384,
        y = (i * 59 + 216 - ((t * 0.09) % 216)) % 216
      if (i % 17 === 0) sparkle(c, x, y, Math.round(1 + Math.cos(t * 0.05 + i)), cream)
      else box(c, i % 2 ? '#ffd78aaf' : '#fffbc977', x, y, 1, 1)
    }
    if (title) this.cover(t)
    else this.play(r, t)
    if (help || ['pause', 'win', 'loss'].includes(r.phase)) this.modal(r, help)
    text(u, muted ? 'M   静音' : 'M   音效', 1118, 620, 15, '#ffdfb7', 'right')
  }
  person(x: number, y: number, f: number, s: number, face: number, t: number) {
    const { c, sprite } = this
    sprite
      .setVisible(true)
      .setTexture('hero' + f)
      .setFlipX(face < 0)
      .setScale(s * 3)
      .setPosition(Math.round(x) * 3, Math.round(y) * 3)
    for (let i = 0; i < (f > 1 ? 21 : 16) * s; i++) {
      let a = x - face * i,
        b = y - 7 * s + Math.sin((i * 0.35) / s - t * 0.13) * s * 1.4 + i * 0.11
      box(c, '#97183d', a, b, 1, 3 * s)
      box(c, '#ff452f', a, b, 1, 2 * s)
    }
  }
  cover(t: number) {
    const { c, u } = this
    flag(c, 271, 77, t, 11)
    flag(c, 310, 92, t + 9, 14)
    sparkle(c, 287, 31, Math.round(2 + Math.sin(t * 0.06)), cream)
    for (let i = 0; i < 4; i++) {
      let x = 169 + i * 23
      platform(c, x, 189 - i * 7, 26, -1, false, true)
    }
    platform(c, -4, 194, 183, -1, false, true)
    for (let i = 0; i < 27; i++) box(c, ink, 261 + i, 176 + i * 2, 1, 42)
    for (let i = 0; i < 60; i++) box(c, ink, 324 + i, 202 - i * 0.7 + 4 * Math.sin(i * 0.35), 1, 76)
    flag(c, 365, 151, t, 16)
    this.person(248, 168, Math.floor(t / 36) % 2, 2, 1, t)
    for (const x of [29, 196]) {
      diamond(c, x, 49, 2, amber)
      box(c, amber, x === 29 ? 32 : 159, 49, 35, 1)
    }
    text(u, 'S A N D S P I R E', 339, 148, 23, amber)
    text(u, '穿越五重遗迹，点亮塔顶星晶', 342, 362, 23, cream, 'center', 600)
    button(u, 85, 426, '开始攀登')
    panel(u, 411, 426, 191, 64, '#291b36')
    text(u, '操作说明   H', 507, 457, 21)
    text(u, '困难模式    /    五层试炼    /    九次机会', 86, 551, 18, '#ffdda9', 'left')
  }
  play(r: Run, t: number) {
    const { c, u, sprite } = this,
      { floors, walls, spikes, star, saws, name, hint } = r.stage
    gate(c, 362, floors[3][1], t)
    flag(c, 7, floors[0][1] - 26, t, 12)
    floors.forEach(([x, y, w, life], i) => platform(c, x, y, w, r.life[i], !!life, i === 0 || i === 3))
    for (let x of walls) if (!r.broken.has(x)) wall(c, x, t)
    for (const [x, y, w] of spikes)
      for (let j = 0; j < w; j += 7) {
        diamond(c, x + j + 3, y - 3, 3, ink, 6)
        diamond(c, x + j + 3, y - 3, 2, '#ff3044', 5)
        box(c, cream, x + j + 3, y - 8, 1, 4)
      }
    for (const s of saws) {
      for (let y = s[1]; y < s[2]; y += 4) box(c, ink, s[0], y, 1, 2)
      saw(c, s[0], sawY(s, r.time), t)
    }
    if (!r.star) {
      let [x, y] = star
      y += Math.sin(t * 0.07) * 1.5
      glow(c, x, y, 17, '#fff97599')
      diamond(c, x, y, 6, ink, 9)
      diamond(c, x, y, 5, amber, 8)
      diamond(c, x, y, 3, '#fffbb7', 6)
      sparkle(c, x, y, 2, '#ffffff')
    }
    for (let p of this.dust) box(c, p.col, p.x, p.y, p.age > 8 ? 2 : 1, 2)
    sprite.setVisible(false)
    if (!r.respawn) {
      if (r.burst) {
        glow(c, r.x, r.y - 7, 23, '#47fffd99')
        for (let i = 0; i < 9; i++)
          box(
            c,
            i % 3 ? '#61fffbab' : cream,
            r.x,
            r.y - 15 + 1.7 * i,
            -r.face * (13 + ((t + i * 5) % 7) * 3),
            1,
          )
      }
      this.person(
        r.x,
        r.y,
        r.burst
          ? 6
          : r.ground < 0
            ? r.vy < 0
              ? 5
              : 4
            : r.vx
              ? [2, 3, 4, 3][Math.floor(t / 5) % 4]
              : Math.floor(t / 33) % 2,
        1,
        r.face,
        t,
      )
      if (r.energy) {
        diamond(c, r.x, r.y - 22, 3, ink, 4)
        diamond(c, r.x, r.y - 22, 2, cyan, 3)
      }
    }
    const fade = u.createLinearGradient(0, 0, 0, 93)
    fade.addColorStop(0, '#17102cec')
    fade.addColorStop(1, '#17102c00')
    u.fillStyle = fade
    u.fillRect(0, 0, 1152, 96)
    panel(u, 24, 16, 260, 50)
    text(u, '0' + (r.room + 1) + ' / 05', 86, 42, 19, amber)
    text(u, name, 202, 42, 22)
    u.save()
    if (r.room >= 2) u.translate(0, 503)
    panel(u, 815, 16, 313, 50)
    diamond(u, 843, 41, 7, amber, 11)
    text(u, String(r.stars + Number(r.star && r.phase !== 'win')) + ' / 5', 889, 42, 19)
    diamond(u, 949, 40, 9, '#ff6559', 11)
    text(u, '× ' + (LIVES - r.deaths), 984, 42, 19)
    text(u, clock(r.ticks), 1068, 42, 21)
    u.restore()
    box(u, '#161026ed', 0, 588, 1152, 60)
    box(u, '#9b634f', 0, 588, 1152, 2)
    diamond(u, 39, 619, 8, r.energy ? cyan : '#735370', 12)
    text(u, r.energy ? '冲刺就绪' : '等待落地', 111, 620, 21, r.energy ? cyan : '#d3b4cf')
    text(u, '← → 移动     空格 跳跃     X 冲刺     Esc 暂停     R 重开', 607, 620, 18)
    if (r.time < 215 && r.phase === 'play') {
      const w = hint.length * 19 + 48
      panel(u, (1152 - w) / 2, 529, w, 40, '#241632ee', '#b67253')
      text(u, hint, 576, 550, 18)
    }
    if (r.arrival && r.phase === 'play') {
      panel(u, 390, 249, 372, 92)
      text(u, '第 ' + (r.room + 1) + ' 层    ' + name, 576, 291, 27)
      box(u, amber, 405, 324, (342 * r.arrival) / 42, 3)
    }
    if (r.phase === 'dead') {
      panel(u, 385, 251, 382, 94)
      text(u, '回到本层  ·  剩余 ' + (LIVES - r.deaths) + ' 次', 576, 298, 26)
    }
  }
  modal(r: Run, help: boolean) {
    const u = this.u,
      paused = r.phase === 'pause'
    box(u, '#100c22bc', 0, 0, 1152, 648)
    panel(u, 257, 81, 638, 487, '#241934', amber)
    for (let x of [278, 874]) for (let y of [103, 546]) diamond(u, x, y, 4, amber)
    text(
      u,
      help ? '操作说明' : paused ? '攀登暂停' : r.phase === 'win' ? '塔冠已点亮' : '沙海吞没了你',
      576,
      142,
      41,
    )
    heading(u, help ? '攀登指南' : paused ? '稍事休息' : r.phase === 'win' ? '登顶成功' : '挑战失败')
    if (help) {
      const rows = [
        '← → 或 A D 移动，空格跳跃，X 或 Shift 水平冲刺',
        '跳到高处再冲刺，穿过蓝色晶墙，落地恢复一次',
        '红刺与锯刃致命，裂纹台限时，掉落后回到本层',
        '进入金门登上下一层，收集金色星晶可挑战全收集',
        'Esc 暂停或继续，R 从第一层重开，M 切换音效',
      ]
      rows.forEach((s, i) => text(u, s, 576, 245 + i * 40, 20))
      button(u, 421, 456, '返回封面')
    } else {
      text(u, '第 ' + (r.room + 1) + ' 层    ·    ' + rooms[r.room].name, 576, 256, 25, amber)
      text(
        u,
        '星晶  ' +
          (r.stars + Number(r.star && paused)) +
          ' / 5      碎墙  ' +
          r.breaks +
          '      失误  ' +
          r.deaths,
        576,
        316,
        23,
      )
      text(u, '攀登用时    ' + clock(r.ticks), 576, 368, 23)
      button(u, 421, 414, paused ? '继续攀登' : '再试一次')
      text(u, paused ? 'R  重新开局     /     Esc  继续' : 'Esc  返回封面', 576, 522, 17, amber)
    }
  }
}
