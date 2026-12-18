import { pen } from "./ink";
import { useState, useRef } from "react";

import {
  ArrowUpRight,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Menu,
  X,
  Check,
  BookOpen,
  Plus,
} from "lucide-react";
import "@fontsource-variable/onest";
import { Art, Start, Modal, ModalActions } from "./ui";
import { grades, lessons, steps, type Grade } from "./content";

const links = [
  ["about", "О проекте"],
  ["lessons", "О заданиях"],
  ["guide", "Учителям"],
];
function Brand() {
  return (
    <a className="brand" href="#home">
      <img
        src={import.meta.env.BASE_URL + "mark.svg"}
        alt=""
        width="47"
        height="47"
      />
      Уроки добра
    </a>
  );
}
function Nav({ footer = false }: { footer?: boolean }) {
  return (
    <nav aria-label={footer ? "В подвале" : "Основная"}>
      {links.map(([id, text]) => (
        <a key={id} href={"#" + id}>
          {text}
        </a>
      ))}
    </nav>
  );
}
export function Header({ choosing }: { choosing: boolean }) {
  const [open, toggle] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <header
      className="wrap"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) toggle(false);
      }}
      onClick={(e) => {
        if ((e.target as Element).closest("a")) toggle(false);
      }}
      onKeyDown={(e) => {
        if (open && e.key === "Escape") {
          toggle(false);
          trigger.current?.focus();
        }
      }}
    >
      <Brand />
      <div className={open ? "drop open" : "drop"} id="navigation">
        <Nav />
      </div>
      {choosing ? (
        <a href="#home" className="back">
          <ArrowLeft /> На главную
        </a>
      ) : (
        <a className="btn secondary" href="#class">
          Начать урок <ArrowUpRight />
        </a>
      )}
      <button
        ref={trigger}
        className="burger round"
        aria-controls="navigation"
        aria-expanded={open}
        aria-label={open ? "Закрыть меню" : "Открыть меню"}
        onClick={() => {
          toggle(!open);
          if (!open)
            requestAnimationFrame(() =>
              document.querySelector<HTMLAnchorElement>(".open a")?.focus(),
            );
        }}
      >
        {open ? <X /> : <Menu />}
      </button>
    </header>
  );
}
function Scene() {
  return (
    <div className="scene">
      <div className="grid" />
      <Art
        name="together"
        eager
        alt="Двое друзей вместе несут большое красное сердце"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 640 610"
        className="heroInk"
        fill="none"
        stroke="#1c1c20"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={pen.rays} />
        <path fill="#ffe071" strokeWidth="3" d={pen.star} />
        <path d={pen.spark} strokeWidth="2.6" fill="#fff" />
        <path d={pen.violet} fill="#c1a8ff" strokeWidth="3" />
        <path d={pen.sweep} />
      </svg>
    </div>
  );
}
function Hero() {
  return (
    <section className="hero wrap">
      <h1>
        Большое{" "}
        <span>
          добро
          <svg aria-hidden="true" viewBox="0 0 242 24">
            <path
              d="M6 17 Q109 -1 235 12 Q131 8 42 21"
              fill="none"
              stroke="#ac96ff"
              strokeWidth="7"
              strokeLinecap="round"
            />
          </svg>
        </span>
        <br />
        начинается
        <br />
        с маленьких
        <br />
        поступков.
      </h1>
      <Scene />
      <div className="lead">
        <p>
          Интерактивные занятия, которые помогают школьникам понять, что такое
          благотворительность, научиться поддерживать других и делать добрые
          дела вместе.
        </p>
        <div className="actions">
          <Start />
          <a href="#how" className="how">
            <ArrowDown />
            Как это работает
          </a>
        </div>
      </div>
    </section>
  );
}
type Choice = { choose: (grade: Grade) => void };
function Grades({ choose }: Choice) {
  return (
    <div className="grades">
      {grades.map(({ id, intro, body, art, alt }) => (
        <button
          key={id}
          className={id === "1–4" ? "grade sunBg" : "grade leafBg"}
          onClick={() => choose(id)}
        >
          <strong>{id} классы</strong>
          <span>{intro}</span>
          <span>{body}</span>
          <Art
            name={art}
            alt={alt}
            eager={["#class", "#change-class"].includes(location.hash)}
          />
          <b className="btn">
            Выбрать {id} классы <ArrowRight />
          </b>
        </button>
      ))}
    </div>
  );
}
export function Selection(props: Choice) {
  return (
    <main id="content" className="wrap selection" tabIndex={-1}>
      <h1>
        С кем сегодня будем
        <br /> учиться добру?
      </h1>
      <p>
        Выберите возрастную группу, чтобы открыть подходящие для вашего класса
        задания.
      </p>
      <Grades {...props} />
    </main>
  );
}
function About() {
  return (
    <section id="about" className="wide about">
      <div>
        <h2>
          Что такое
          <br /> Уроки добра?
        </h2>
        <Art name="cloud" alt="Голубой герой протягивает сердце" />
      </div>
      <div>
        <p>
          «Уроки добра» — интерактивные занятия, которые помогают детям
          познакомиться с культурой благотворительности, развить эмпатию
          и понять, что каждый человек может помогать другим.
        </p>
        <ul>
          {["Понимать других", "Помогать осознанно", "Действовать вместе"].map(
            (x) => (
              <li key={x}>
                <svg
                  aria-hidden="true"
                  width="21"
                  height="21"
                  viewBox="0 0 20 20"
                  stroke="currentColor"
                  strokeWidth="3"
                >
                  <path d="M10 0v20M0 10h20M3 3l14 14M3 17L17 3" />
                </svg>
                {x}
              </li>
            ),
          )}
        </ul>
        <small>
          Самостоятельная концепция цифрового дополнения к благотворительной
          акции «Уроки добра» Фонда Константина Хабенского.
        </small>
      </div>
    </section>
  );
}
export function Home(props: Choice) {
  const [detail, setDetail] = useState<number | null>(null);
  const item = detail !== null ? lessons[detail] : undefined;
  return (
    <main id="content" tabIndex={-1}>
      <Hero />
      <About />
      <section className="wrap space">
        <h2>
          У каждого возраста —<br /> свой путь к добру
        </h2>
        <Grades {...props} />
      </section>
      <section className="wrap space" id="lessons">
        <h2>Учимся делать добро</h2>
        <div className="lessons">
          {lessons.map((l, i) => (
            <article key={l.slug} className={"exercise " + l.slug}>
              <div className="format">
                <b>0{i + 1}</b>
                {l.format}
              </div>
              <h3>{l.name}</h3>
              <p>{l.text}</p>
              <Art name={l.slug === "team" ? "friends" : l.art} />
              <button
                onClick={() => setDetail(i)}
                className="round"
                aria-label={"Об упражнении «" + l.name + "»"}
              >
                <Plus />
              </button>
            </article>
          ))}
        </div>
      </section>
      <section className="wide space process" id="how">
        <h2>
          Всё готово к вашему
          <br /> следующему уроку
        </h2>
        <ol>
          {steps.map((s, i) => (
            <li key={s}>
              <b>0{i + 1}</b>
              {s}
            </li>
          ))}
        </ol>
      </section>
      <section id="teachers" className="wrap space teachers">
        <div>
          <h2>Учителям</h2>
          <p>
            Для занятия достаточно открыть сайт на компьютере и вывести его
            на проектор или интерактивную доску.
          </p>
        </div>
        <div>
          {[
            "Бесплатно, без регистрации и установки приложений",
            "Задания по возрасту школьников",
            "Вопросы для обсуждения всем классом",
          ].map((s) => (
            <p key={s}>
              <Check />
              {s}
            </p>
          ))}
          <button
            className="btn secondary"
            onClick={() => (location.hash = "guide")}
          >
            <BookOpen />
            Методические рекомендации
          </button>
        </div>
      </section>
      <section className="wide end">
        <Art name="bud" />
        <div>
          <h2>Давайте сделаем мир немного добрее.</h2>
          <p>
            Начните с одного урока, одного разговора и одного маленького
            поступка.
          </p>
          <Start />
        </div>
        <Art name="sun" />
      </section>
      <footer className="wrap">
        <Brand />
        <Nav footer />
        <a href="https://bfkh.ru/" target="_blank" rel="noopener noreferrer">
          Фонд Константина Хабенского <ArrowUpRight />
        </a>
        <small>
          Занятия о взаимопомощи для 1–7 классов. Самостоятельная концепция
          цифрового образовательного продукта. Это не официальный сайт Фонда.
        </small>
      </footer>
      {detail !== null && (
        <Modal
          close={() => setDetail(null)}
          title={item?.name ?? "Методические рекомендации"}
        >
          {item && (
            <>
              <p>{item.text}</p>
              <h3>Вопрос для класса</h3>
              <p>{item.question}</p>
              <ModalActions>
                <a
                  className="btn primary"
                  href="#class"
                  onClick={() => setDetail(null)}
                >
                  Выбрать класс <ArrowRight />
                </a>
              </ModalActions>
            </>
          )}
        </Modal>
      )}
    </main>
  );
}
