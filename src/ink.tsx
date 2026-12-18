// Shared geometry keeps the lesson marks identical to the ones in the hero.
export const pen = {
  rays: "M143 133l-32-14m48-6-20-35m47 23-3-22",
  star: "M557 87q-6 44-43 45 37 8 36 49 9-41 43-42-34-10-36-52Z",
  spark: "M517 189q-3 15-17 17 14 2 15 18 2-15 17-17-14-2-15-18Z",
  violet: "M56 433q-9 39-41 36 30 9 30 43 7-34 40-35-32-7-29-44Z",
  sweep: "M549 514q30 10 40-10m-47 26q34 15 59-4",
};
const frames = {
  star: "490 80 110 150",
  rays: "105 73 88 67",
  violet: "9 426 83 92",
  sweep: "535 498 73 47",
};
export function Ink({ kind }: { kind: keyof typeof frames }) {
  const fill =
    kind === "star" ? "#ffe071" : kind === "violet" ? "#c1a8ff" : "none";
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={"ink ink-" + kind}
      viewBox={frames[kind]}
      stroke="#1c1c20"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={pen[kind]} fill={fill} strokeWidth={fill === "none" ? 5 : 3.5} />
      {kind === "star" && <path d={pen.spark} fill="#fff" strokeWidth="3.2" />}
    </svg>
  );
}
