// Local frame numbers, starting at 1 after crossing a gate.
// [jump edge, dash edge, release right (0 = hold), landing, expected x, expected y]
export const path = [
  [
    [23, 45, 60, 73, 152.4, 150],
    [88, 110, 122, 138, 265.6, 124],
    [143, 159, 170, 185, 352.6, 97],
  ],
  [
    [19, 41, 58, 67, 149.6, 128],
    [75, 89, 100, 129, 238.2, 161],
    [132, 154, 0, 178, 354, 122],
  ],
  [
    [5, 27, 52, 54, 141, 146],
    [58, 80, 91, 106, 236, 113],
    [110, 132, 157, 161, 353.4, 88],
  ],
  [
    [4, 26, 0, 51, 141, 118],
    [55, 77, 92, 119, 242.4, 151],
    [120, 142, 0, 167, 356.6, 114],
  ],
  [
    [4, 22, 46, 46, 131.4, 144],
    [50, 72, 89, 97, 236, 108],
    [102, 124, 150, 150, 356.6, 73],
  ],
]
export function input(i, t) {
  let [jump, dash, stop] = path[i].find((row) => row[3] >= t) || []
  return { right: !stop || t < stop, jump: t === jump, dash: t === dash }
}
