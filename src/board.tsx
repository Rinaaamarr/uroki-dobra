import { ru } from "./ru";
import { Ink } from "./ink";
import { useState } from "react";
import { Pencil, Trash2, Plus, Printer, Check } from "lucide-react";
import { Art, Modal, ModalActions } from "./ui";
import type { Plan } from "./session";
const groups = [
  "Пожилым людям",
  "Детям, которым нужна поддержка",
  "Животным из приютов",
  "Окружающей среде",
  "Людям в трудной ситуации",
];
const needs = [
  ["Общение", "Тёплые письма"],
  ["Радостные впечатления", "Материалы для творчества"],
  ["Корм по списку", "Чистые полотенца"],
  ["Чистый двор", "Забота о птицах"],
  ["Сезонная одежда", "Школьные принадлежности"],
];
const actions = [
  "Создать открытки",
  "Устроить творческую встречу",
  "Собрать нужные вещи",
  "Рассказать об инициативе",
  "Провести экологическую акцию",
];
const teams = [
  "Организаторы",
  "Авторы идей",
  "Художники и оформители",
  "Подготовка материалов",
  "Информационная поддержка",
];
// Keep stored preset identities stable across releases.
function preset(value: string, options: string[]) {
  return options.includes(value) ? ru(value) : value;
}
const jobs = [
  "Согласуют план со взрослыми",
  "Предложат варианты",
  "Нарисуют афишу",
  "Проверят список вещей",
  "Подготовят объявление",
];
export const stages = [
  "Кому мы хотим помочь?",
  "Какая помощь действительно нужна?",
  "Что мы можем сделать?",
  "Как будем действовать вместе?",
  "Наше доброе дело",
];
export function valid(p: Plan, i: number) {
  return !![true, p.who, p.need, p.ideas.length, p.roles.length, true][i];
}
export function Poster({
  p,
  standalone = false,
}: {
  p: Plan;
  standalone?: boolean;
}) {
  const Heading = standalone ? "h2" : "h3";
  const expected = [
    "Люди получат весточку и почувствуют внимание.",
    "Дети получат знак поддержки.",
    "В приюте появятся нужные запасы.",
    "У школьного двора появятся постоянные помощники.",
    "Люди получат нужную им поддержку.",
  ][groups.indexOf(p.who)];
  return (
    <div className="poster ym-hide-content">
      <div className="printTitle">Доска добрых дел</div>
      <Heading>
        {p.title.trim() || "Вместе мы можем " + p.ideas[0]?.toLowerCase()}
      </Heading>
      <div className="notes">
        {[
          ["Кому поможем", preset(p.who, groups)],
          ["Что нужно", preset(p.need, needs.flat())],
          ["Наши действия", p.ideas.map((a) => preset(a, actions)).join(", ")],
          ["Команда", p.roles.map((a) => preset(a, teams)).join(", ")],
          [
            "Ожидаемый результат",
            p.result.trim() ||
              expected ||
              "Получатели смогут воспользоваться согласованной помощью.",
          ],
        ].map(([key, value]) => (
          <div key={key}>
            <small>{key}</small>
            {value}
          </div>
        ))}
        <Art name="cloud" />
      </div>
    </div>
  );
}
export function Print() {
  return (
    <button className="btn secondary noPrint" onClick={() => window.print()}>
      <Printer />
      Печать или PDF
    </button>
  );
}
export function Board({
  p,
  patch,
  i,
  older,
}: {
  p: Plan;
  patch: (x: Partial<Plan>) => void;
  i: number;
  older: boolean;
}) {
  const [edit, setEdit] = useState(-2);
  const [value, setValue] = useState("");
  const group = groups.indexOf(p.who);
  const options =
    i === 1
      ? groups
      : i === 2
        ? needs[group] || ["Внимание и общение", "Вещи по запросу"]
        : i === 3
          ? actions
          : teams;
  function change(t: string) {
    if (i === 1 && p.who !== t) patch({ who: t, need: "", result: "" });
    if (i === 2) patch({ need: t });
    if (i === 3 && !p.ideas.includes(t)) patch({ ideas: [...p.ideas, t] });
    if (i === 4)
      patch({
        roles: p.roles.includes(t)
          ? p.roles.filter((r) => r !== t)
          : [...p.roles, t],
      });
  }
  const custom = i === 1 ? p.who : p.need;
  const ownValue = i < 3 && !options.includes(custom) ? custom : "";
  const action = ownValue
    ? "Изменить свой вариант"
    : i === 3
      ? "Добавить свою идею"
      : "Добавить свой вариант";
  const editing = edit >= 0 || !!ownValue;
  function open(n = -1) {
    setEdit(n);
    setValue(n >= 0 ? p.ideas[n] : ownValue);
  }
  const hint = older
    ? "Обсудите, как проверить запрос."
    : "Сначала спросим, а потом решим.";
  return (
    <div className={"board board" + i + " ym-hide-content"}>
      <h2>{stages[i - 1]}</h2>
      {i === 5 ? (
        <>
          <Poster p={p} />
          <a className="btn secondary noPrint" href="#board">
            Открыть доску
          </a>
        </>
      ) : (
        <>
          <p>
            {
              [
                "",
                "Выберите одно направление или добавьте своё.",
                "Наш выбор — " +
                  preset(p.who, groups).toLowerCase() +
                  ". Взрослый уточнит запрос и правила у получателей или организации. " +
                  hint,
                "Нам важно учесть запрос «" +
                  preset(p.need, needs.flat()) +
                  "». Выберите до трёх действий или добавьте свои.",
                "Выберите одну или несколько ролей без имён. Обсудите, кто за что отвечает.",
              ][i]
            }
          </p>
          <div className="desk">
            {i === 1 && (
              <div className="crew">
                <Art name="bud" />
                <Art name="sun" />
                <Ink kind="rays" />
              </div>
            )}
            {i === 2 && <Art name="leaf" />}
            {i === 3 && (
              <div className="ideaGuide">
                <Art name="cloud" eager />
                <Ink kind="violet" />
              </div>
            )}
            {options.map((t, k) => {
              const on =
                i === 4
                  ? p.roles.includes(t)
                  : i === 3
                    ? p.ideas.includes(t)
                    : custom === t;
              return (
                <button
                  key={t}
                  className="note"
                  aria-pressed={on}
                  disabled={i === 3 && (on || p.ideas.length >= 3)}
                  onClick={() => change(t)}
                >
                  {i !== 2 && (
                    <Art
                      name={
                        "prop" +
                        (i === 1
                          ? [1, 4, 3, 5, 6]
                          : i === 3
                            ? [4, 0, 6, 7, 5]
                            : [0, 2, 4, 6, 7])[k]
                      }
                    />
                  )}
                  {ru(t)}
                  {i === 4 && older && <small>{jobs[k]}</small>}
                  {on && <Check />}
                </button>
              );
            })}
            {i < 4 && (
              <button
                type="button"
                className="note own"
                aria-label={ownValue ? ownValue + ". " + action : undefined}
                data-filled={!!ownValue}
                aria-haspopup="dialog"
                disabled={i === 3 && p.ideas.length >= 3}
                onClick={() => open()}
              >
                <span className="ownIcon" aria-hidden="true">
                  {ownValue ? <Pencil /> : <Plus />}
                </span>
                <span>
                  {ownValue && <strong>{ownValue}</strong>}
                  {!ownValue && (
                    <span className="ownLabel">
                      {i === 3 ? "Своя идея" : "Свой вариант"}
                    </span>
                  )}
                </span>
              </button>
            )}
          </div>
          {i === 3 && (
            <div className="ideas">
              {p.ideas.map((a, n) => (
                <div key={n}>
                  {preset(a, actions)}
                  <button
                    aria-label={"Изменить идею " + (n + 1)}
                    onClick={() => open(n)}
                  >
                    <Pencil />
                  </button>
                  <button
                    aria-label={"Удалить идею " + (n + 1)}
                    onClick={() =>
                      patch({ ideas: p.ideas.filter((_, k) => n !== k) })
                    }
                  >
                    <Trash2 />
                  </button>
                </div>
              ))}
            </div>
          )}
          {i === 4 && (
            <div className="customize">
              {(["title", "result"] as const).map((k) => (
                <label key={k}>
                  {k === "title" ? "Название дела" : "Ожидаемый результат"}
                  <input
                    className="ym-disable-keys"
                    name={k}
                    autoComplete="off"
                    value={p[k]}
                    maxLength={older ? 52 : 40}
                    onChange={(e) => patch({ [k]: e.target.value })}
                    placeholder={
                      older ? "Свой текст без имён" : "Можно оставить пустым"
                    }
                  />
                </label>
              ))}
            </div>
          )}
          {edit !== -2 && (
            <Modal
              atChoice={edit === -1}
              close={() => setEdit(-2)}
              title={edit >= 0 ? "Изменить идею" : action}
            >
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (
                    !value.trim() ||
                    (i === 3 &&
                      p.ideas.some((t, k) => k !== edit && t === value.trim()))
                  )
                    return;
                  if (edit >= 0)
                    patch({
                      ideas: p.ideas.map((t, k) =>
                        k === edit ? value.trim() : t,
                      ),
                    });
                  else change(value.trim());
                  setEdit(-2);
                }}
              >
                <label>
                  {edit >= 0 && stages[i - 1]}
                  <input
                    className="ym-disable-keys"
                    autoComplete="off"
                    name="proposal"
                    aria-label={stages[i - 1]}
                    aria-describedby="proposal-help"
                    placeholder={
                      [
                        "",
                        "Например, птицам",
                        "Например, тёплое гнездо",
                        "Например, посадить цветы",
                      ][i]
                    }
                    maxLength={older ? 44 : 34}
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                  />
                </label>
                <small id="proposal-help" aria-live="polite">
                  {i === 3 &&
                  p.ideas.some((t, k) => k !== edit && t === value.trim())
                    ? "Такая идея уже есть. Измените формулировку."
                    : "Без имён, адресов и контактов."}
                </small>
                <ModalActions
                  cancel={edit >= 0 ? () => setEdit(-2) : undefined}
                >
                  <button
                    className="btn primary"
                    disabled={
                      !value.trim() ||
                      (i === 3 &&
                        p.ideas.some(
                          (t, k) => k !== edit && t === value.trim(),
                        ))
                    }
                  >
                    {editing ? "Сохранить" : "Добавить"}
                  </button>
                </ModalActions>
              </form>
            </Modal>
          )}
        </>
      )}
    </div>
  );
}
