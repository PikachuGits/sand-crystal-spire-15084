// One unit is one art pixel. x is the centre, y the soles of the boots.
export type Ledge = [x: number, y: number, width: number, life?: number]
type Saw = [x: number, top: number, bottom: number, phase: number]
type Room = {
  name: string
  hint: string
  floors: Ledge[]
  walls: number[]
  star: number[]
  saws: Saw[]
  spikes: number[][]
}
export const rooms: Room[] = [
  {
    name: '流沙门廊',
    hint: '跳至高处时按 X 冲破蓝墙，落地后冲刺恢复',
    floors: [
      [0, 176, 68],
      [128, 150, 57],
      [246, 124, 46],
      [328, 97, 56],
    ],
    walls: [99, 217],
    star: [306, 75],
    saws: [],
    spikes: [],
  },
  {
    name: '断桥残影',
    hint: '红刺致命，裂纹台会崩塌。别让脚步停下',
    floors: [
      [0, 162, 55],
      [132, 128, 42, 65],
      [221, 161, 38],
      [332, 122, 52],
    ],
    walls: [93, 295],
    star: [197, 84],
    saws: [],
    spikes: [[245, 161, 14]],
  },
  {
    name: '逆风回廊',
    hint: '看准锯刃的升降，从空隙冲过去',
    floors: [
      [0, 178, 52],
      [124, 146, 39],
      [221, 113, 34],
      [331, 88, 53],
    ],
    walls: [89, 294],
    star: [193, 94],
    saws: [
      [191, 76, 158, 33],
      [311, 42, 127, 15],
    ],
    spikes: [],
  },
  {
    name: '赤砂天堑',
    hint: '连续踏上两座裂纹台，留意第二把锯刃',
    floors: [
      [0, 155, 47],
      [126, 118, 34, 48],
      [229, 151, 30, 44],
      [338, 114, 46],
    ],
    walls: [92, 202, 305],
    star: [174, 71],
    saws: [
      [112, 55, 150, 46],
      [278, 91, 181, 89],
    ],
    spikes: [],
  },
  {
    name: '星落塔冠',
    hint: '最后三道晶墙，逐次落地补充冲刺',
    floors: [
      [0, 180, 39],
      [119, 144, 27, 38],
      [225, 108, 26, 34],
      [337, 73, 47],
    ],
    walls: [85, 193, 302],
    star: [278, 58],
    saws: [
      [102, 84, 180, 56],
      [212, 51, 163, 80],
      [321, 29, 114, 7],
    ],
    spikes: [],
  },
]
export const SEED = 15084,
  LIVES = 9
export type Input = { left?: boolean; right?: boolean; jump?: boolean; dash?: boolean }
export type Phase = 'title' | 'play' | 'pause' | 'dead' | 'loss' | 'win'
export function charge(value: number, land: boolean) {
  return land ? 1 : Math.max(0, value - 1)
}
export function sawY([, a, b, offset]: Saw, time: number) {
  return a + ((b - a) * Math.abs(((time + offset) % 144) - 72)) / 72
}
export type Cue = 'jump' | 'dash' | 'break' | 'land' | 'star' | 'dead' | 'win' | 'gate' | 'crack'
export class Run {
  phase: Phase = 'title'
  arrival = 0
  room = 0
  ticks = 0
  time = 0
  deaths = 0
  stars = 0
  breaks = 0
  uses = 0
  x = 22
  y = 176
  vx = 0
  vy = 0
  face = 1
  ground = 0
  energy = 1
  burst = 0
  coyote = 0
  buffer = 0
  respawn = 0
  star = false
  broken = new Set<number>()
  life: number[] = []
  events: { type: Cue; x: number; y: number }[] = []
  get stage() {
    return rooms[this.room]
  }
  constructor() {
    this.spawn()
  }
  spawn() {
    this.time = this.respawn = 0
    this.x = 22
    this.y = this.stage.floors[0][1]
    this.ground = 0
    this.energy = this.face = 1
    this.burst = this.vx = this.vy = this.buffer = this.coyote = 0
    this.broken.clear()
    this.star = false
    this.life = this.stage.floors.map(() => -1)
  }
  start() {
    Object.assign(this, new Run())
    this.phase = 'play'
  }
  pause() {
    if (this.phase === 'play') this.phase = 'pause'
    else if (this.phase === 'pause') this.phase = 'play'
  }
  cue(type: Cue, x = this.x, y = this.y) {
    this.events.push({ type, x, y })
  }
  die() {
    this.cue('dead')
    this.deaths++
    this.phase = this.deaths >= LIVES ? 'loss' : 'dead'
    this.respawn = 36
  }
  step(input: Input) {
    this.events = []
    if (this.phase === 'dead') {
      if (!--this.respawn) {
        this.spawn()
        this.phase = 'play'
      }
      return
    }
    if (this.phase !== 'play') return
    if (this.arrival) {
      this.arrival--
      return
    }
    this.ticks++
    this.time++
    const { walls, floors, star, saws, spikes } = this.stage
    this.life.forEach((v, i) => {
      if (v > 0 && !--this.life[i]) {
        const [x, y, w] = floors[i]
        this.cue('crack', x + w / 2, y)
        if (i === this.ground) this.ground = -1
      }
    })
    if (input.jump) this.buffer = 6
    const dir = Number(!!input.right) - Number(!!input.left)
    if (this.ground >= 0) this.coyote = 6
    if (!this.burst) {
      if (dir) this.face = dir
      this.vx = dir * 1.6
      if (this.buffer && this.coyote) {
        this.vy = -4.65
        this.ground = -1
        this.coyote = this.buffer = 0
        this.cue('jump')
      }
      if (input.dash && this.energy) {
        this.energy = charge(this.energy, false)
        this.uses++
        this.burst = 11
        this.vx = this.face * 5
        this.vy = 0
        this.cue('dash')
      }
    }
    if (this.buffer) this.buffer--
    if (this.coyote) this.coyote--
    const oldY = this.y
    this.x = Math.max(4, Math.min(380, this.x + this.vx))
    for (const wall of walls) {
      if (this.broken.has(wall) || Math.abs(this.x - wall) >= 8) continue
      if (this.burst) {
        this.broken.add(wall)
        this.breaks++
        this.cue('break', wall, this.y - 7)
      } else {
        this.x = wall - 8 * Math.sign(this.vx)
        this.vx = 0
      }
    }
    if (this.ground >= 0) {
      const [x, , w] = floors[this.ground]
      if (this.x < x - 2 || this.x > x + w + 2) this.ground = -1
    }
    if (this.burst) this.burst--
    else if (this.ground < 0) {
      this.y += this.vy = Math.min(6, this.vy + 0.18)
      // Only a crossing from above counts. Ground dashes cannot repeatedly refill.
      for (const [i, [x, y, w, life]] of floors.entries()) {
        if (
          this.life[i] === 0 ||
          this.vy < 0 ||
          oldY > y ||
          this.y < y ||
          this.x < x - 2 ||
          this.x > x + w + 2
        )
          continue
        this.ground = i
        this.y = y
        this.vy = 0
        this.energy = charge(this.energy, true)
        if (life && this.life[i] < 0) this.life[i] = life
        this.cue('land')
        break
      }
    }
    if (
      this.y > 234 ||
      spikes.some(
        ([x, y, w]) => this.x > x - 2 && this.x < x + w + 2 && this.y > y - 7 && this.y < y + 13,
      ) ||
      saws.some(
        (s) =>
          Math.hypot(this.x - s[0], Math.max(0, Math.abs(this.y - 7 - sawY(s, this.time)) - 4)) < 10,
      )
    ) {
      this.die()
      return
    }
    if (!this.star && Math.hypot(this.x - star[0], this.y - 7 - star[1]) < 12) {
      this.star = true
      this.cue('star', ...(star as [number, number]))
    }
    if (this.ground === floors.length - 1 && this.x >= 358) {
      if (this.star) this.stars++
      if (this.room === rooms.length - 1) {
        this.phase = 'win'
        this.cue('win')
      } else {
        this.room++
        this.spawn()
        this.arrival = 42
        this.cue('gate')
      }
    }
  }
  snapshot() {
    return {
      arrival: this.arrival,
      phase: this.phase,
      room: this.room + 1,
      ticks: this.ticks,
      time: this.time,
      x: +this.x.toFixed(2),
      y: +this.y.toFixed(2),
      ground: this.ground,
      energy: this.energy,
      burst: this.burst,
      broken: [...this.broken],
      life: [...this.life],
      deaths: this.deaths,
      stars: this.stars,
      star: this.star,
      breaks: this.breaks,
      uses: this.uses,
    }
  }
}
