import { copyFileSync } from 'node:fs'
for (const [path, name] of [
  ['index.html', 'index.html'],
  ['node_modules/phaser/dist/phaser.min.js', 'phaser.js'],
  ['node_modules/phaser/LICENSE.md', 'LICENSE-phaser.md'],
  ['node_modules/eventemitter3/LICENSE', 'LICENSE-eventemitter3.txt'],
])
  copyFileSync(path, 'dist/' + name)
