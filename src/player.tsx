import { Ink } from "./ink";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Maximize2,
  Minimize2,
  RotateCcw,
  X,
  Check,
} from "lucide-react";
import {
  lessons,
  feedbackTitles,
  goals,
  discussion,
  outcomes,
  deck,
  junior,
  senior,
  matches,
} from "./content";
import {
  fresh,
  blank,
  last,
  started,
  hasPlan,
  type Props,
  type Task,
} from "./session";
import { Art, Modal, ModalActions } from "./ui";
import { Board, valid, stages } from "./board";
type Interaction = { t: Task; patch: (v: Partial<Task>) => void };
function Cards({ t, patch }: Interaction) {
  const active = t.opened.at(-1);
  function flip(k: number) {
    patch({ opened: [...t.opened.filter((x) => x !== k), k] });
    requestAnimationFrame(() =>
      document.querySelector(".example")?.scrollIntoView({ block: "nearest" }),
    );
  }
  const next = deck.findIndex((_, n) => !t.opened.includes(n));
  return (
    <div className="collection">
      <h2>Чем можно поделиться?</h2>
      <div className="deck">
        <div className="reader">
          <Art name="leaf" eager />
          <Ink kind="violet" />
        </div>
        {deck.map(([name, img], k) => (
          <button
            className="flash"
            key={name}
            onClick={() => flip(k)}
            aria-pressed={active === k}
          >
            <Art name={"prop" + img} />
            {name}
            {t.opened.includes(k) && <Check aria-label="Открыто" />}
          </button>
        ))}
      </div>
      <div className="example" aria-live="polite">
        {active !== undefined && (
          <span className="revealed" key={active}>
            <Art name={"prop" + deck[active][1]} eager />
          </span>
        )}
        {active === undefined ? (
          "Откройте любую карточку и обсудите пример."
        ) : (
          <Explanation text={deck[active][2]} />
        )}
        {next >= 0 && (
          <button className="btn secondary" onClick={() => flip(next)}>
            {active === undefined ? "Открыть первую" : "Следующая карточка"}
          </button>
        )}
      </div>
    </div>
  );
}
function Explanation({
  text,
  question,
  title = "Пример доброго дела",
}: {
  text: string;
  question?: string;
  title?: string;
}) {
  return (
    <div className="explanation">
      <div>
        <strong>
          <Ink kind="violet" /> {title}
        </strong>
        <p>{text}</p>
      </div>
      {question && (
        <div className="follow">
          <p>{question}</p>
        </div>
      )}
    </div>
  );
}
function Situation({
  t,
  patch,
  match,
  older,
}: Interaction & { match: boolean; older: boolean }) {
  const n = t.step - 1,
    a = t.answers[n];
  const [title, story, question, , talk, options] = (
    match ? matches : older ? senior : junior
  )[n];
  return (
    <div className={match ? "case pairing" : "case"}>
      <div className="sceneHead">
        <div>
          <h2>{title}</h2>
          <p>{story}</p>
        </div>
        <div className="caseArt">
          <span className="grid" aria-hidden="true" />
          {(!older || match) && <Ink kind={match ? "star" : "rays"} />}
          <Art
            eager
            name={
              (match
                ? ["plan", "donation", "letter", "plant", "read"]
                : older
                  ? ["support", "quiet", "donation", "draw", "song"]
                  : ["bud", "quiet", "food", "draw", "study"])[n]
            }
          />
        </div>
      </div>
      <div className="answers">
        <h3>{question}</h3>
        <div className="choices">
          {options.map(([label], k) => (
            <button
              key={label}
              aria-pressed={a === k}
              onClick={() =>
                patch({ answers: t.answers.map((v, j) => (j === n ? k : v)) })
              }
            >
              {match && (
                <Art
                  name={
                    "prop" +
                    (deck.find(([s]) => s === label)?.[1] ??
                      (label === "Сбор корма" ? 3 : 6))
                  }
                />
              )}
              {label}
              {a === k && <Check aria-hidden="true" />}
            </button>
          ))}
        </div>
        <div className="response" aria-live="polite" aria-atomic="true">
          {a < 0 ? (
            match ? (
              "Выберите подходящий способ помощи. Можно сравнить несколько вариантов."
            ) : (
              "Выберите действие и обсудите, что может произойти."
            )
          ) : (
            <Explanation
              title={feedbackTitles[options[a][2]]}
              text={options[a][1]}
              question={talk}
            />
          )}
        </div>
      </div>
    </div>
  );
}
export function Player({ s, update }: Props) {
  const n = s.current,
    l = lessons[n],
    t = s.tasks[n],
    i = t.step,
    end = last(n, s.grade),
    older = s.grade === "5–7";
  const [full, setFull] = useState(false),
    [reset, ask] = useState(false);
  const cards = n === 1 && !older;
  const intro = i === 0,
    summary = i === end,
    discuss = i === end - 1;
  const stage = intro
    ? "Инструкция"
    : summary
      ? "Итог"
      : discuss
        ? "Обсуждение"
        : n === 2
          ? "Доска добрых дел"
          : cards
            ? "Карточки"
            : (n === 1 ? "Сопоставление " : "Ситуация ") + i + " из 5";
  const ready =
    intro ||
    summary ||
    discuss ||
    (n === 2
      ? valid(s.plan, i)
      : cards
        ? t.opened.length > 0
        : t.answers[i - 1] >= 0);
  function patch(v: Partial<Task>, wipe = false) {
    update({
      tasks: s.tasks.map((x, k) => (k === n ? { ...x, ...v } : x)),
      ...(wipe ? { plan: fresh() } : {}),
    });
  }
  function step(j: number) {
    if (j < 0) location.hash = "catalog";
    else patch({ step: j, done: t.done || j === end });
  }
  useEffect(() => {
    const onFull = () => setFull(!!document.fullscreenElement);
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector("dialog[open]")) return;
      if (e.key === "Escape") {
        setFull(false);
        if (document.fullscreenElement)
          document.exitFullscreen().catch(() => {});
      }
      if (
        e.target instanceof HTMLInputElement ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.repeat
      )
        return;
      if (e.key === "ArrowRight" && ready && !summary) step(i + 1);
      if (e.key === "ArrowLeft") step(i - 1);
    };
    document.addEventListener("fullscreenchange", onFull);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("fullscreenchange", onFull);
      window.removeEventListener("keydown", onKey);
    };
  });
  useEffect(
    () => () => {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    },
    [],
  );
  useEffect(() => {
    window.scrollTo(0, 0);
    document
      .querySelector<HTMLElement>(".workspace")
      ?.focus({ preventScroll: true });
  }, [i, n]);
  function zoom() {
    if (full) {
      setFull(false);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    } else {
      setFull(true);
      document.documentElement.requestFullscreen?.().catch(() => {});
    }
  }
  const instruction = [
    older
      ? "Прочитайте пять историй. Выбирайте действия, сравнивайте последствия и обсуждайте границы помощи."
      : "Послушайте историю. Вместе выберите, как поступить. Попробуйте другой вариант и сравните, что изменилось.",
    older
      ? "Прочитайте запрос и подберите к нему способ помощи. Обсудите объяснение и попробуйте другую пару."
      : "Открывайте карточки по очереди. Называйте примеры из жизни. Можно остановиться после любой карточки.",
    older
      ? "Выберите адресата, уточните запрос, запишите свои идеи и распределите роли. Сформулируйте ожидаемый результат."
      : "Выберите, кому помочь. Узнайте, что нужно. Придумайте дело вместе и решите, кто что сделает.",
  ][n];
  return (
    <main
      id="content"
      className={"player " + l.slug + "Mode" + (full ? " cinema" : "")}
      tabIndex={-1}
    >
      <div className="toolbar">
        <img
          src={import.meta.env.BASE_URL + "mark.svg"}
          width="44"
          height="44"
          alt=""
        />
        <div>
          <h1>{l.name}</h1>
          <small>{s.grade} классы</small>
        </div>
        <button
          disabled={!started(t) && !(n === 2 && hasPlan(s.plan))}
          onClick={() => ask(true)}
          title="Начать заново"
          aria-label="Начать заново"
        >
          <RotateCcw />
        </button>
        <button
          onClick={zoom}
          aria-pressed={full}
          aria-label={full ? "Выйти из полноэкранного режима" : "На весь экран"}
          title={full ? "Свернуть" : "На весь экран"}
        >
          {full ? <Minimize2 /> : <Maximize2 />}
        </button>
        <a href="#catalog" aria-label="Выйти к упражнениям">
          <X />
          <span>Выйти</span>
        </a>
      </div>
      <div className="meter">
        {stage}
        <progress
          max={end + 1}
          value={i + 1}
          aria-label="Прогресс упражнения"
        />
        {i + 1} / {end + 1}
      </div>
      <div key={i} tabIndex={-1} className="workspace">
        {intro || summary || discuss ? (
          <div className={discuss ? "brief talk" : "brief"}>
            <div>
              <h2>
                {intro
                  ? goals[n]
                  : summary
                    ? "Что запомним?"
                    : "Обсудим вместе"}
              </h2>
              <p>
                {intro ? instruction : summary ? outcomes[n] : discussion[n]}
              </p>
              {intro && (
                <small>
                  Учитель управляет с одного устройства. Можно отвечать вслух
                  или просто слушать.
                </small>
              )}
              {discuss && n === 2 && (
                <a href="#board">
                  Посмотреть план <ArrowRight />
                </a>
              )}
              {summary && (
                <div className="row">
                  {n === 2 && (
                    <a className="btn secondary" href="#board">
                      Доска добрых дел
                    </a>
                  )}
                  <a className="btn secondary" href="#catalog">
                    К упражнениям
                  </a>
                  <a className="btn secondary" href="#finish">
                    Завершить занятие
                  </a>
                </div>
              )}
            </div>
            {discuss ? (
              <div className="speaker">
                <Art name={["sun", "study", "plan"][n]} eager />
                <Ink kind="rays" />
              </div>
            ) : (
              <div className="portrait">
                <Art
                  name={
                    summary
                      ? ["read", "plant", "friends"][n]
                      : ["plane", "letter", "blocks"][n]
                  }
                  eager
                />
                <Ink kind={summary ? "star" : n === 2 ? "violet" : "rays"} />
                {!older && intro && n !== 2 && <Ink kind="star" />}
              </div>
            )}
          </div>
        ) : n === 2 ? (
          <Board
            p={s.plan}
            i={i}
            older={older}
            patch={(x) => update({ plan: { ...s.plan, ...x } })}
          />
        ) : cards ? (
          <Cards t={t} patch={patch} />
        ) : (
          <Situation t={t} patch={patch} match={n === 1} older={older} />
        )}
      </div>
      <div className="controls">
        <button className="btn secondary" onClick={() => step(i - 1)}>
          <ArrowLeft />
          Назад
        </button>
        {summary ? (
          <a href={"#play" + ((n + 1) % 3)} className="btn primary">
            Следующее упражнение <ArrowRight />
          </a>
        ) : (
          <button
            className="btn primary"
            disabled={!ready}
            onClick={() => step(i + 1)}
          >
            {intro ? "Начать" : "Далее"}
            <ArrowRight />
          </button>
        )}
      </div>
      {reset && (
        <Modal close={() => ask(false)} title="Начать заново?">
          <p>
            Ответы этого упражнения{n === 2 ? " и общий план" : ""} будут
            удалены. Остальные задания сохранятся.
          </p>
          <ModalActions cancel={() => ask(false)}>
            <button
              className="btn primary"
              onClick={() => {
                patch(blank(), n === 2);
                ask(false);
              }}
            >
              Начать заново
            </button>
          </ModalActions>
        </Modal>
      )}
    </main>
  );
}
