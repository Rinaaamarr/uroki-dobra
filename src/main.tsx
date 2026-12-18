import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { ArrowRight, ArrowLeft, Clock3 } from "lucide-react";
import { Header, Home, Selection } from "./home";
import { Art, Start, Modal, ModalActions } from "./ui";
import {
  steps,
  lessons,
  tips,
  goals,
  minutes,
  questions,
  type Grade,
} from "./content";
import { initial, read, blank, fresh, type Session } from "./session";
import { Player } from "./player";
import { Print, Poster } from "./board";
import "./style.css";
import "./lesson.css";

function Catalog({
  s,
  update,
}: {
  s: Session;
  update: (x: Partial<Session>) => void;
}) {
  function restart(i: number) {
    update({
      tasks: s.tasks.map((t, k) => (k === i ? blank() : t)),
      ...(i === 2 ? { plan: fresh() } : {}),
    });
    location.hash = "play" + i;
  }
  return (
    <main id="content" className="wrap hub" tabIndex={-1}>
      <div className="hubTitle">
        <h1>Чему сегодня научимся?</h1>
        <a href="#change-class" className="btn secondary">
          {s.grade} классы <span>Изменить</span>
        </a>
      </div>
      <div className="shelf">
        {lessons.map((l, i) => {
          const t = s.tasks[i];
          return (
            <article key={l.slug} className={"lessonCard tone" + i}>
              <div className="cap">
                <b>0{i + 1}</b>
              </div>
              <Art name={l.art} eager />
              <h2>{l.name}</h2>
              <p>{goals[i]}</p>
              <div className="duration">
                <Clock3 />
                Около {minutes[i]} минут
              </div>
              <small>
                {i === 1 && s.grade === "5–7"
                  ? "Сопоставление ситуаций"
                  : l.format}
              </small>
              <a
                href={"#play" + i}
                className="btn primary"
                aria-label={`Начать упражнение «${l.name}»`}
                onClick={(e) => {
                  if (t.done && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
                    e.preventDefault();
                    restart(i);
                  }
                }}
              >
                Начать упражнение <ArrowRight />
              </a>
            </article>
          );
        })}
      </div>
      <div className="row hubBottom">
        <a href="#guide">
          Учителям <ArrowRight />
        </a>
        {s.plan.roles.length > 0 && s.plan.ideas.length > 0 && (
          <a href="#board">
            Доска добрых дел <ArrowRight />
          </a>
        )}
        <a className="btn secondary" href="#finish">
          Подвести итоги
        </a>
      </div>
    </main>
  );
}
function Guide() {
  return (
    <main id="content" className="wrap guide" tabIndex={-1}>
      <div className="hubTitle">
        <h1>Учителям</h1>
        <Print />
      </div>
      <p>
        «Уроки добра» помогают классу обсудить благотворительность
        и спланировать посильное дело. Занятие бесплатное. Достаточно одного
        устройства учителя.
      </p>
      <section>
        <h2>Как провести урок</h2>
        <div>
          <ol>
            {steps.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ol>
          <p>
            Начните с пары минут в кругу, затем предложите подумать в парах
            и собрать идеи вслух. Можно выбрать одно упражнение или несколько.
            Время ориентировочное.
          </p>
          {tips.map((x) => (
            <p key={x}>{x}</p>
          ))}
        </div>
      </section>
      <section>
        <h2>Как выбрать задание</h2>
        <div>
          {lessons.map((l, i) => (
            <div className="method" key={l.slug}>
              <h3>{l.name}</h3>
              <b>{minutes[i]} минут</b>
              <p>
                {goals[i]} {l.question}
              </p>
            </div>
          ))}
          <p>
            <b>1–4 классы.</b> Читайте короткие истории вслух. Открывайте
            картинки вместе и выбирайте из готовых действий.
          </p>
          <p>
            <b>5–7 классы.</b> Обсудите личные границы и надёжность источников.
            Сопоставьте запросы со способами помощи. Предложите самим
            сформулировать план.
          </p>
        </div>
      </section>
      <section>
        <h2>Что советует фонд</h2>
        <div>
          <p>
            Фонд предлагает игру, беседу, творческую деятельность, просмотр
            и обсуждение видеоматериалов. Цифровые задания дополняют эти
            форматы. Например, после ролика спросите, кому именно помогли
            и как узнали о его потребностях.
          </p>
          <p>
            Помощь не требует геройства. Лучше небольшие регулярные дела
            по силам и возрасту. Обсудите, как даже с добрыми намерениями можно
            навредить. Расскажите, чем занимается выбранная организация и кто
            получит помощь. Оставьте детям выбор и настоящие задачи.
          </p>
          <p>
            Для младших подойдут письма и открытки. Выгул животных в приюте
            в инструкции отнесён к 8–11 классам. Любые контакты с организациями,
            незнакомыми людьми и животными организуют взрослые с учётом правил
            принимающей стороны.
          </p>
        </div>
      </section>
      <section>
        <h2>После занятия</h2>
        <div>
          <p>
            Сыграйте в «Эстафету слов» по принципу «Городов» со словами
            о благотворительности. Обсудите, всегда ли нужна денежная помощь
            и чем занимается волонтёр.
          </p>
          <p>
            Создайте открытки, нарисуйте экологический плакат или придумайте
            свою благотворительную организацию. Кому она помогает? Какой у неё
            знак? Какую акцию предложит класс?
          </p>
          <p>
            На «Доске добрых дел» оставьте общий план. Договоритесь, когда
            обсудите его результат, без сравнения детей.
          </p>
        </div>
      </section>
      <section>
        <h2>Проектор и печать</h2>
        <div>
          <p>
            Подключите проектор, включите дублирование экрана 16:9. В упражнении
            нажмите «На весь экран». Переключайте шаги стрелками ← и →, кнопки
            выбирайте клавишей Tab и активируйте Enter. Для выхода нажмите
            Escape.
          </p>
          <p>
            В итоговой карточке нажмите «Печать или PDF». В системном окне
            выберите принтер или сохранение в PDF.
          </p>
        </div>
      </section>
      <section>
        <h2>Источник</h2>
        <p>
          Методическая инструкция «Стоит помогать» Благотворительного Фонда
          Константина Хабенского. Форматы занятий, принципы и примеры посильной
          помощи взяты из инструкции. Ситуации, цифровые механики и рекомендации
          по времени разработаны авторами платформы. Официального согласования
          фонда нет.
        </p>
      </section>
      <Start />
    </main>
  );
}
function Finish({ s, end }: { s: Session; end: () => void }) {
  const completed = s.tasks.some((t) => t.done);
  const next = s.tasks.findIndex((t) => !t.done);
  return (
    <main id="content" className="wrap finish" tabIndex={-1}>
      <div>
        <h1>Добро начинается с нас</h1>
        {completed && (
          <>
            <h2>Сегодня мы обсудили</h2>
            {s.tasks.map(
              (t, n) =>
                t.done && (
                  <p key={n}>
                    {
                      [
                        "Как учитывать потребности другого человека",
                        "Какие дела не требуют денег",
                        "Как составить план помощи вместе",
                      ][n]
                    }
                  </p>
                ),
            )}
          </>
        )}
        <h2>Вопросы для класса</h2>
        <div className="reflections">
          {completed ? (
            questions.map(
              (q, k) => (k === 0 || s.tasks[k - 1].done) && <p key={q}>{q}</p>,
            )
          ) : (
            <p>Какой случай взаимопомощи вам запомнился?</p>
          )}
        </div>
      </div>
      <Art name="wave" alt="Четверо друзей машут классу на прощание" eager />
      <div className="row">
        <a
          className="btn primary"
          href={
            next < 0
              ? "#play" + Math.max(0, s.current)
              : "#play" +
                (s.current >= 0 && !s.tasks[s.current].done ? s.current : next)
          }
        >
          Продолжить занятие
        </a>
        <a href="#catalog">Вернуться к упражнениям</a>
        <button className="btn secondary" onClick={end}>
          Завершить урок
        </button>
      </div>
    </main>
  );
}
function App() {
  const [s, set] = useState(read),
    [hash, route] = useState(location.hash),
    [warning, warn] = useState(false);
  const [resetBoard, setResetBoard] = useState(false);
  const update = (x: Partial<Session>) => set((old) => ({ ...old, ...x }));
  const boardReady =
    !!s.plan.who.trim() &&
    !!s.plan.need.trim() &&
    s.plan.ideas.length > 0 &&
    s.plan.roles.length > 0;
  const play = /^#play[012]$/.test(hash) && !!s.grade;
  const n = play ? Number(hash.at(-1)) : s.current;
  const choosePage =
    hash === "#class" ||
    hash === "#change-class" ||
    (!s.grade && /^#(play[012]|catalog|finish|board)$/.test(hash));
  useEffect(() => {
    const on = () => {
      setResetBoard(false);
      route(location.hash);
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem("uroki.v2", JSON.stringify(s));
      if (s.grade) localStorage.setItem("uroki.grade", s.grade);
      else localStorage.removeItem("uroki.grade");
    } catch {
      warn(true);
    }
  }, [s]);
  useEffect(() => {
    const known =
      /^#(home|about|lessons|teachers|how|class|change-class|catalog|guide|finish|board|play[012])$/;
    if (
      (hash && !known.test(hash)) ||
      (hash === "#board" && s.grade && !boardReady)
    ) {
      const fallback = hash === "#board" ? "#catalog" : "#home";
      history.replaceState(null, "", fallback);
      route(fallback);
      return;
    }
    if (play) update({ current: n, ended: false });
    document.title =
      (play
        ? lessons[n].name
        : choosePage
          ? "Выбор класса"
          : hash === "#guide"
            ? "Учителям"
            : hash === "#catalog"
              ? "Упражнения"
              : hash === "#finish"
                ? "Итоги"
                : hash === "#board"
                  ? "Доска добрых дел"
                  : "Главная") + " — Уроки добра";
    const target = document.getElementById(hash.slice(1));
    if (target) {
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
      target.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
      if (hash)
        document
          .querySelector<HTMLElement>("main")
          ?.focus({ preventScroll: true });
    }
  }, [hash]);
  function choose(g: Grade) {
    set(initial(g));
    location.hash = "catalog";
  }
  function clearBoard() {
    update({ tasks: [s.tasks[0], s.tasks[1], blank()], plan: fresh() });
    setResetBoard(false);
    location.hash = "play2";
  }
  return (
    <>
      {warning && (play || hash === "#catalog" || hash === "#board") && (
        <div role="alert">
          Сохранение недоступно. Не закрывайте вкладку до конца занятия.
        </div>
      )}
      <a
        className="skip"
        href="#content"
        onClick={(e) => {
          e.preventDefault();
          document.querySelector<HTMLElement>("main")?.focus();
        }}
      >
        К содержанию
      </a>
      {!play && (
        <Header
          choosing={
            choosePage ||
            ["#catalog", "#guide", "#finish", "#board"].includes(hash)
          }
        />
      )}
      {play ? (
        <Player key={n} s={{ ...s, current: n }} update={update} />
      ) : choosePage ? (
        <Selection choose={choose} />
      ) : hash === "#catalog" ? (
        <Catalog s={s} update={update} />
      ) : hash === "#guide" ? (
        <Guide />
      ) : hash === "#finish" ? (
        <Finish
          s={s}
          end={() => {
            set({ ...initial(), ended: true });
            location.hash = "home";
          }}
        />
      ) : hash === "#board" && boardReady ? (
        <main id="content" className="wrap artifact" tabIndex={-1}>
          <h1>Доска добрых дел</h1>
          <Poster p={s.plan} standalone />
          <div className="row">
            <Print />
            <button
              onClick={() => {
                update({
                  tasks: [
                    s.tasks[0],
                    s.tasks[1],
                    { ...s.tasks[2], step: 1, done: false },
                  ],
                });
                location.hash = "play2";
              }}
            >
              Изменить план
            </button>
            <button onClick={() => setResetBoard(true)}>Новое дело</button>
            <a href="#play2">
              <ArrowLeft />
              К заданию
            </a>
            <a href="#catalog">К упражнениям</a>
          </div>
        </main>
      ) : (
        <Home choose={choose} />
      )}
      {resetBoard && hash === "#board" && (
        <Modal close={() => setResetBoard(false)} title="Начать новое дело?">
          <p>Новый план заменит текущую доску.</p>
          <ModalActions cancel={() => setResetBoard(false)}>
            <button className="btn primary" onClick={clearBoard}>
              Новое дело
            </button>
          </ModalActions>
        </Modal>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
