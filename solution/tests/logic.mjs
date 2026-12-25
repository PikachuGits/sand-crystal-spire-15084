import { Run, SEED, charge } from '../dist/model.js'
import { input, path } from './route.mjs'
import { check, summary } from './check.mjs'
const a = new Run()
const test = (id, action, expected, actual) => check(id, a.ticks, action, expected, actual)
const wait = (n, i = {}) => {
  for (let j = 0; j < n; j++) a.step(i)
}
console.log('logic seed=' + SEED + ' step=1/60')
test(
  'L01',
  '[0,1,0] reduce',
  0,
  [0, 1, 0].reduce((n, v) => charge(n, !!v), 1),
)
a.start()
const initial = a.snapshot()
for (let i = 1; i <= 74; i++) {
  let keys = input(0, i)
  if ([50, 56, 72, 74].includes(i)) keys.dash = true
  a.step(keys)
  if (i === 45) test('L02', 'X at wall', [0, 1, [99], 10], [a.energy, a.uses, [...a.broken], a.burst])
  if (i === 72) test('L02', 'repeated X midair', [0, 1, -1], [a.energy, a.uses, a.ground])
  if (i === 73) test('L02', 'land restores one', [1, 1, 150], [a.energy, a.ground, a.y])
}
test('L02', 'X after landing', [0, 2], [a.energy, a.uses])
a.start()
wait(12, { dash: true })
test('L03', 'ground dash, no auto-refill', [0, 1, 77], [a.energy, a.uses, a.x])
a.start()
wait(60, { left: true, right: true, junk: true })
test('L04', 'cancel opposing and ignore unknown input', [22, 176, 0], [a.x, a.y, a.uses])
wait(60, { left: true })
test('L04', 'left clamp', 4, a.x)
a.start()
wait(45, { right: true })
test('L04', 'solid crystal blocks walk', [91, 0], [a.x, a.breaks])
a.pause()
let saved = a.snapshot()
wait(100, { right: true, jump: true, dash: true })
test('L05', 'pause 100', saved, a.snapshot())
a.pause()
wait(9, { right: true })
test('L06', 'fall at 54', ['dead', 1], [a.phase, a.deaths])
wait(35)
test('L06', 'respawn -1', ['dead', 1], [a.phase, a.respawn])
wait(1)
test('L06', 'respawn frame 36', ['play', 22, 176, 1, 1], [a.phase, a.x, a.y, a.energy, a.deaths])
wait(8 * 90, { right: true })
test('L07', 'nine misses', ['loss', 9], [a.phase, a.deaths])
a.start()
test('L07', 'restart', initial, a.snapshot())
function replay(report) {
  a.start()
  for (let i = 1; i <= 853; i++) {
    if (a.arrival) {
      wait(41, { right: true })
      if (report) test('L13', 'gate lock +41', [1, 22, 0], [a.arrival, a.x, a.time])
      wait(1)
    }
    const room = a.room,
      t = a.time + 1
    a.step(input(room, t))
    const row = path[room].find((r) => r[3] === t)
    if (report && row)
      test(
        'L08',
        'room ' + (room + 1) + ' landing ' + t,
        [row[4], row[5], 1, path[room].indexOf(row) + 1],
        [a.snapshot().x, a.y, a.energy, a.ground],
      )
  }
  return a.snapshot()
}
const outcome = replay(true)
test('L09', 'complete', summary, outcome)
test('L09', 'same seed replay', outcome, replay(false))
a.start()
test('L09', 'restart after win', initial, a.snapshot())
function until(frame) {
  a.start()
  for (let i = 0; i < frame; i++) {
    if (a.arrival) wait(42)
    a.step(input(a.room, a.time + 1))
  }
}
until(256)
wait(64)
test('L10', 'crumble -1', [1, 1], [a.life[1], a.ground])
wait(1)
test('L10', 'crumble expires', [0, -1], [a.life[1], a.ground])
until(318)
wait(4, { right: true })
test('L11', 'walk onto spikes', ['dead', 1], [a.phase, a.deaths])
until(424)
wait(102)
for (let t = 55; t <= 95 && a.phase === 'play'; t++) a.step(input(2, t))
test('L12', 'delay before saw', ['dead', 1], [a.phase, a.deaths])
wait(36)
test(
  'L14',
  'local checkpoint after saw',
  [3, 22, 178, 1, 2, false, [], [-1, -1, -1, -1], 0],
  [a.room + 1, a.x, a.y, a.energy, a.stars, a.star, [...a.broken], a.life, a.time],
)
