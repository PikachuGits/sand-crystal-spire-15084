import { hero } from './art.js'
import { Run, type Cue } from './model.js'
import { Painter } from './view.js'

const manual = new URLSearchParams(location.search).has('frames')
const stepMs = 1000 / 60
class Tower extends Phaser.Scene {
  run = new Run()
  painter!: Painter
  held = new Set<string>()
  pending = new Set<string>()
  elapsed = 0
  help = false
  muted = false
  audio?: AudioContext
  effect(type: Cue) {
    const ac = this.audio
    if (!ac || this.muted) return
    const [hz, end, duration] = {
      jump: [190, 490, 0.12],
      dash: [990, 180, 0.12],
      land: [140, 55, 0.055],
      dead: [280, 40, 0.37],
      break: [1850, 440, 0.15],
      crack: [200, 61, 0.18],
      star: [850, 1690, 0.2],
      gate: [340, 920, 0.3],
      win: [460, 1560, 0.66],
    }[type]
    const t = ac.currentTime,
      osc = ac.createOscillator(),
      vol = ac.createGain()
    osc.type = 'triangle'
    osc.frequency.value = hz
    osc.frequency.exponentialRampToValueAtTime(end, t + duration)
    vol.gain.setValueAtTime(0.12, t)
    vol.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    osc.connect(vol).connect(ac.destination)
    osc.start()
    osc.stop(t + duration)
  }
  create() {
    const surface = (name: string, w: number, h: number) => this.textures.createCanvas(name, w, h)!
    const world = surface('world', 384, 216),
      hud = surface('hud', 1152, 648)
    this.add.image(0, 0, 'world').setOrigin(0).setScale(3)
    for (let i = 0; i < 7; i++) hero(surface('hero' + i, 20, 17).context, i)
    this.painter = new Painter(
      world.context,
      hud.context,
      this.add.sprite(0, 0, 'hero0').setOrigin(0.5, 1),
    )
    this.add.image(0, 0, 'hud').setOrigin(0)
    const kb = this.input.keyboard!
    kb.addCapture('SPACE,UP,DOWN,LEFT,RIGHT')
    kb.on('keydown', (e: KeyboardEvent) => {
      // One scene owns input. Phaser can replay its queue within the same RAF.
      e.stopPropagation()
      if (e.repeat || this.held.has(e.code)) return
      this.held.add(e.code)
      this.press(e.code)
    })
    kb.on('keyup', (e: KeyboardEvent) => {
      e.stopPropagation()
      this.held.delete(e.code)
    })
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      const inRect = (x: number, y: number, w: number, h: number) =>
        p.x >= x && p.x < x + w && p.y >= y && p.y < y + h
      if (inRect(1028, 594, 124, 54)) this.press('KeyM')
      else if (this.help) {
        if (inRect(421, 456, 310, 64)) this.press('Enter')
      } else if (this.run.phase === 'title') {
        if (inRect(85, 426, 310, 64)) this.press('Enter')
        if (inRect(411, 426, 191, 64)) this.press('KeyH')
      } else if (['pause', 'loss', 'win'].includes(this.run.phase) && inRect(421, 414, 310, 64))
        this.press('Enter')
    })
    this.game.events.on(Phaser.Core.Events.BLUR, () => {
      this.held.clear()
      this.pending.clear()
      if (this.run.phase === 'play') this.run.pause()
    })
    if (manual)
      Object.assign(window, {
        review: {
          state: () => this.run.snapshot(),
          frames: (n: number) => {
            for (let i = 0; i < n; i++) this.tick()
            return this.run.snapshot()
          },
        },
      })
  }
  press(k: string) {
    if (!this.audio && window.AudioContext) this.audio = new AudioContext()
    if (this.audio?.state === 'suspended') void this.audio.resume()
    let r = this.run
    if (k === 'KeyM') {
      this.muted = !this.muted
      return
    }
    if (this.help) {
      if (['KeyH', 'Escape', 'Enter'].includes(k)) this.help = false
      return
    }
    if (k === 'KeyH' && r.phase === 'title') this.help = true
    else if (
      (k === 'KeyR' && r.phase !== 'title') ||
      (k === 'Enter' && ['title', 'win', 'loss'].includes(r.phase))
    ) {
      this.pending.clear()
      r.start()
      this.effect('gate')
    } else if (k === 'Escape' && ['loss', 'win'].includes(r.phase)) r.phase = 'title'
    else if (k === 'Escape' || (k === 'Enter' && r.phase === 'pause')) {
      r.pause()
      this.pending.clear()
    } else if (r.phase === 'play') this.pending.add(k)
  }
  tick() {
    const has = (...keys: string[]) => keys.some((k) => this.held.has(k) || this.pending.has(k))
    this.run.step({
      left: has('ArrowLeft', 'KeyA'),
      right: has('ArrowRight', 'KeyD'),
      jump: this.pending.has('Space'),
      dash: ['KeyX', 'ShiftLeft', 'ShiftRight'].some((k) => this.pending.has(k)),
    })
    this.pending.clear()
    for (let event of this.run.events) this.effect(event.type)
    this.painter.advance(this.run)
  }
  update(_: number, dt: number) {
    if (!manual) {
      this.elapsed += Math.min(dt, 100)
      while (this.elapsed >= stepMs) {
        this.tick()
        this.elapsed -= stepMs
      }
    }
    this.painter.draw(this.run, this.help, this.muted)
  }
}
new Phaser.Game({
  type: Phaser.CANVAS,
  parent: 'game',
  width: 1152,
  height: 648,
  pixelArt: true,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  banner: false,
  audio: { noAudio: true },
  scene: Tower,
})
