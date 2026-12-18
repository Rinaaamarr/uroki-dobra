import { grades, type Grade } from "./content";
export const fresh = () => ({
  who: "",
  need: "",
  ideas: [] as string[],
  roles: [] as string[],
  title: "",
  result: "",
});
export type Plan = ReturnType<typeof fresh>;
export const blank = () => ({
  step: 0,
  answers: [-1, -1, -1, -1, -1],
  opened: [] as number[],
  done: false,
});
export type Task = ReturnType<typeof blank>;
export const initial = (grade: Grade | null = null) => ({
  grade,
  current: -1,
  tasks: [blank(), blank(), blank()],
  plan: fresh(),
  ended: false,
});
export type Session = ReturnType<typeof initial>;
export type Props = { s: Session; update: (x: Partial<Session>) => void };
export function last(i: number, g: Grade | null) {
  return i === 1 && g === "1–4" ? 3 : 7;
}
export function read(): Session {
  try {
    const s: Session = JSON.parse(localStorage.getItem("uroki.v2") || "null");
    if (!s)
      return initial(
        grades.find((g) => g.id === localStorage.getItem("uroki.grade"))?.id,
      );
    if (s.ended === true) return { ...initial(), ended: true };
    const p = s.plan,
      text = (a: string) => typeof a === "string" && a.length <= 100;
    if (
      !grades.some((g) => s.grade === g.id) ||
      ![-1, 0, 1, 2].includes(s.current) ||
      typeof s.ended !== "boolean" ||
      !Array.isArray(s.tasks) ||
      s.tasks.length !== 3 ||
      !s.tasks.every(
        (t, i) =>
          Number.isInteger(t.step) &&
          t.step >= 0 &&
          t.step <= last(i, s.grade) &&
          typeof t.done === "boolean" &&
          Array.isArray(t.answers) &&
          t.answers.length === 5 &&
          t.answers.every((x) => [-1, 0, 1, 2].includes(x)) &&
          Array.isArray(t.opened) &&
          t.opened.length <= 7 &&
          t.opened.every((x) => Number.isInteger(x) && x >= 0 && x < 7),
      ) ||
      ![p.who, p.need, p.title, p.result].every(text) ||
      ![p.roles, p.ideas].every(
        (a) => Array.isArray(a) && a.length <= 5 && a.every(text),
      )
    )
      return initial();
    // A malformed draft must not land on an unusable poster or an empty review.
    if (
      p.ideas.length > 3 ||
      [p.roles, p.ideas].some(
        (items) =>
          new Set(items).size !== items.length ||
          items.some((value) => !value.trim()),
      )
    )
      return initial();
    const board = s.tasks[2];
    const missing = [p.who, p.need, p.ideas.length, p.roles.length].findIndex(
      (x) => !x,
    );
    if (missing >= 0 && board.step > missing + 1) {
      board.step = missing + 1;
      board.done = false;
    }
    return s;
  } catch {
    return initial();
  }
}

export function started(t: Task) {
  return (
    t.done || t.step > 0 || t.answers.some((a) => a >= 0) || t.opened.length > 0
  );
}
export function hasPlan(p: Plan) {
  return !!(
    p.who ||
    p.need ||
    p.title ||
    p.result ||
    p.ideas.length ||
    p.roles.length
  );
}
