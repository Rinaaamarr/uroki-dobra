import {
  useLayoutEffect,
  useRef,
  useId,
  type ReactNode,
  type InputHTMLAttributes,
} from "react";
import { ArrowRight, X, Check } from "lucide-react";
export function Start() {
  return (
    <a className="btn primary" href="#class">
      Начать урок <ArrowRight />
    </a>
  );
}
const base = import.meta.env.BASE_URL;
export function Art({
  name,
  alt = "",
  eager = false,
}: {
  name: string;
  alt?: string;
  eager?: boolean;
}) {
  return (
    <img
      {...(name === "together"
        ? {
            srcSet: `${base}heart-400.webp 400w, ${base}heart-680.webp 680w, ${base}heart-960.webp 960w, ${base}heart-1254.webp 1254w`,
            sizes: "(max-width:720px) min(68vw,318px), min(40vw,620px)",
            fetchPriority: "high" as const,
            width: 1254,
            height: 1254,
          }
        : {})}
      onError={
        name === "together"
          ? (e) => {
              const el = e.currentTarget;
              if (el.hasAttribute("srcset")) {
                el.removeAttribute("srcset");
                el.src = base + "together.webp";
              }
            }
          : undefined
      }
      loading={eager ? "eager" : "lazy"}
      className={"toy " + name}
      src={base + (name === "together" ? "heart-680" : name) + ".webp"}
      alt={alt}
    />
  );
}
export function Modal({
  atChoice = false,
  close,
  title,
  children,
}: {
  atChoice?: boolean;
  close: () => void;
  title: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    const trigger = document.activeElement;
    const slot = atChoice
      ? dialog.closest(".board")?.querySelector(".own")
      : null;
    dialog.showModal();
    // Keep the editor over the chosen note, including during mobile keyboard resize.
    const place = () => {
      if (!slot) return;
      const rect = slot.getBoundingClientRect(),
        view = window.visualViewport;
      const w = view?.width ?? innerWidth,
        h = view?.height ?? innerHeight;
      dialog.style.width = Math.min(w - 24, Math.max(rect.width, 310)) + "px";
      dialog.style.left =
        Math.max(
          12,
          Math.min(
            w - dialog.offsetWidth - 12,
            rect.left + (rect.width - dialog.offsetWidth) / 2,
          ),
        ) + "px";
      const top = view?.offsetTop ?? 0;
      dialog.style.top =
        Math.max(
          top + 12,
          Math.min(
            top + h - dialog.offsetHeight - 12,
            rect.top + (rect.height - dialog.offsetHeight) / 2,
          ),
        ) + "px";
    };
    const observer = slot ? new ResizeObserver(place) : null;
    observer?.observe(dialog);
    if (slot) {
      place();
      window.addEventListener("resize", place);
      window.visualViewport?.addEventListener("resize", place);
      window.visualViewport?.addEventListener("scroll", place);
    }
    const first = dialog.querySelector<HTMLElement>(
      atChoice || matchMedia("(pointer:fine)").matches
        ? "input, .modal-actions .secondary"
        : ".modal-actions .secondary",
    );
    first?.focus({ preventScroll: true });
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", place);
      window.visualViewport?.removeEventListener("resize", place);
      window.visualViewport?.removeEventListener("scroll", place);
      dialog.close();
      if (trigger instanceof HTMLElement && trigger.isConnected)
        trigger.focus({ preventScroll: true });
    };
  }, [atChoice]);
  return (
    <dialog
      className={atChoice ? "choiceEditor" : undefined}
      ref={ref}
      aria-labelledby="modal-heading"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onKeyDown={(e) => {
        if (e.key !== "Tab") return;
        const fields = e.currentTarget.querySelectorAll<HTMLElement>(
          "button:enabled,input:enabled,a[href]",
        );
        const first = fields[0],
          last = fields[fields.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <article>
        <div className="modal-title">
          <h2 id="modal-heading">{title}</h2>
          <button
            aria-label="Закрыть"
            className="round"
            type="button"
            onClick={close}
          >
            <X />
          </button>
        </div>
        {children}
      </article>
    </dialog>
  );
}
export function Feedback({ children }: { children: ReactNode }) {
  return (
    <div role="status" className="feedback">
      <Check />
      {children}
    </div>
  );
}
export function Field({
  label,
  hint,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; hint: string }) {
  const id = useId();
  return (
    <label>
      {label}
      <input {...props} aria-describedby={id} />
      <small id={id}>{hint}</small>
    </label>
  );
}
export function Progress({ step, total }: { step: number; total: number }) {
  return (
    <label>
      Шаг {step} из {total}
      <progress value={step} max={total} />
    </label>
  );
}

export function ModalActions({
  cancel,
  children,
}: {
  cancel?: () => void;
  children: ReactNode;
}) {
  return (
    <div className="modal-actions">
      {cancel && (
        <button type="button" className="btn secondary" onClick={cancel}>
          Отмена
        </button>
      )}
      {children}
    </div>
  );
}
