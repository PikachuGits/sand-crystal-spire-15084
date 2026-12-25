import { hero, landscape, gate, platform, wall } from './art.js'

// Exercise scaffold. See ../brief for the mechanics to implement.
class Workshop extends Phaser.Scene {
  px = 22
  elapsed = 0
  runner!: Phaser.GameObjects.Sprite
  arrows!: Phaser.Types.Input.Keyboard.CursorKeys
  create() {
    const map = this.textures.createCanvas('map', 384, 216)!.context
    landscape(map, 0, false)
    platform(map, 0, 176, 68, -1, false, true)
    platform(map, 128, 150, 57)
    platform(map, 246, 124, 46)
    gate(map, 362, 97, 0)
    platform(map, 328, 97, 56, -1, false, true)
    wall(map, 99, 0)
    wall(map, 217, 0)
    this.add.image(0, 0, 'map').setOrigin(0).setScale(3)
    for (let f = 0; f < 7; f++) hero(this.textures.createCanvas('hero' + f, 20, 17)!.context, f)
    this.runner = this.add.sprite(66, 528, 'hero0').setOrigin(0.5, 1).setScale(3)
    this.arrows = this.input.keyboard!.createCursorKeys()
    this.add.rectangle(156, 40, 293, 52, 0x201933, 0.95)
    this.add.rectangle(576, 600, 1152, 66, 0x201933, 0.95)
    this.add.text(32, 26, '沙晶高塔    /    起始工程', {
      fontFamily: 'sans-serif',
      fontSize: '25px',
      color: '#ffe198',
    })
    this.add
      .text(576, 600, '← →  在起点平台移动     ·     练习目标    实现跳跃、破墙与登塔', {
        fontFamily: 'sans-serif',
        fontSize: '22px',
      })
      .setOrigin(0.5)
  }
  update(t: number, dt: number) {
    this.elapsed += Math.min(100, dt)
    const direction = Number(this.arrows.right.isDown) - Number(this.arrows.left.isDown)
    while (this.elapsed >= 1000 / 60) {
      this.elapsed -= 1000 / 60
      this.px = Phaser.Math.Clamp(this.px + direction * 1.6, 4, 66)
      // Add vertical physics, collisions and charge state here.
    }
    if (direction) this.runner.setFlipX(direction < 0)
    this.runner.x = Math.round(this.px) * 3
    this.runner.setTexture('hero' + (direction ? 2 + (Math.floor(t / 90) % 3) : Math.floor(t / 500) % 2))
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
  scene: Workshop,
})
