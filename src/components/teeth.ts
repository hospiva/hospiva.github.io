/** The chart as the dentist sees it: the patient's right side is on the left. */
const quarters = {
  upper: [
    { digit: 1, mirrored: false },
    { digit: 2, mirrored: true },
  ],
  lower: [
    { digit: 4, mirrored: false },
    { digit: 3, mirrored: true },
  ],
};
/** Left edge, upper edge, width and height of each drawing in assets/teeth.svg, from the midline outwards. */
const frames = {
  upper: [
    [-46.9, -240, 94, 242],
    [-36.5, -225, 73.1, 227],
    [-41.5, -275, 83, 277],
    [-39, -230, 78, 232],
    [-38, -230, 76, 232],
    [-55.1, -211, 110.1, 213],
    [-54.4, -201, 104.5, 203],
    [-57, -179, 103.1, 181],
  ],
  lower: [
    [-29.7, -2, 59.4, 222],
    [-32.7, -2, 64.8, 237],
    [-39.2, -2, 77.2, 272],
    [-38.6, -2, 76.7, 231],
    [-39, -2, 77.5, 235],
    [-64.5, -2, 124.1, 221],
    [-63.4, -2, 119.5, 207],
    [-72.7, -2, 126.2, 185],
  ],
} as const;

const rounded = (value: number) => Math.round(value * 10) / 10;

export const jaws = (["upper", "lower"] as const).map((jaw) => ({
  jaw,
  quarters: quarters[jaw].map(({ digit, mirrored }) => {
    const teeth = frames[jaw].map(([left, top, width, height], index) => ({
      number: digit * 10 + index + 1,
      drawing: `${jaw === "upper" ? "U" : "L"}${index + 1}`,
      /** Wide teeth, for which a phone shows one side at a time. */
      rear: index > 2,
      viewBox: [mirrored ? rounded(-left - width) : left, top, width, height].join(" "),
      transform: `scale(${mirrored ? -1 : 1} ${jaw === "upper" ? -1 : 1})`,
    }));
    return { digit, teeth: mirrored ? teeth : teeth.toReversed() };
  }),
}));
