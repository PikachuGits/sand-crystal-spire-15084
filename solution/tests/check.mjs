import assert from 'node:assert/strict'
export function check(id, frame, action, expected, actual) {
  console.log(JSON.stringify({ id, frame, action, expected, actual }))
  assert.deepStrictEqual(actual, expected, id + ' ' + action)
}
export const summary = {
  arrival: 0,
  phase: 'win',
  room: 5,
  ticks: 853,
  time: 151,
  x: 358.2,
  y: 73,
  ground: 3,
  energy: 1,
  burst: 0,
  broken: [85, 193, 302],
  life: [-1, 0, 0, -1],
  deaths: 0,
  stars: 5,
  star: true,
  breaks: 12,
  uses: 15,
}
