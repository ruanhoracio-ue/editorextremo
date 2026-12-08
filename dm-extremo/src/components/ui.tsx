import { CircleNotch, X } from "@phosphor-icons/react";
import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

/* ── Botão (pílula, como no design system) ─────────────────────────────── */
type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "shiny" | "brand" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md";
  loading?: boolean;
  icon?: ReactNode;
};
export function Button({ variant = "secondary", size = "md", loading, icon, className, children, disabled, ...rest }: BtnProps) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer";
  const sizes = { sm: "h-8 px-3.5 text-[13px]", md: "h-10 px-5 text-[14px]" };
  const variants = {
    shiny: "btn-shiny",
    brand: "bg-emerald-500 text-white hover:bg-emerald-600",
    secondary: "border border-hairline-strong bg-surface text-ink hover:border-emerald-500",
    ghost: "text-mute hover:text-ink hover:bg-ink/5",
    danger: "border border-hairline-strong bg-surface text-danger-deep hover:border-danger-deep",
  };
  return (
    <button className={cx(base, sizes[size], variants[variant], className)} disabled={disabled || loading} {...rest}>
      {loading ? <CircleNotch className="animate-spin" size={16} /> : icon}
      {children}
    </button>
  );
}

/* ── Superfícies ───────────────────────────────────────────────────────── */
export function Card({ className, children, ...rest }: { className?: string; children: ReactNode } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx("rounded-xl border border-hairline bg-surface", className)} {...rest}>
      {children}
    </div>
  );
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("text-eyebrow uppercase text-mute", className)}>{children}</div>;
}

export function Badge({ tone = "neutral", children }: { tone?: "neutral" | "emerald" | "warning" | "danger" | "info"; children: ReactNode }) {
  const tones = {
    neutral: "bg-elevated text-mute",
    emerald: "bg-emerald-soft text-emerald-deep",
    warning: "bg-warning-soft text-warning-deep",
    danger: "bg-danger-soft text-danger-deep",
    info: "bg-info-soft text-info-deep",
  };
  return <span className={cx("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold", tones[tone])}>{children}</span>;
}

/* ── Campos ────────────────────────────────────────────────────────────── */
const fieldCls =
  "w-full rounded-md border border-hairline-strong bg-surface px-3 text-[14px] text-ink placeholder:text-faint transition-colors focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20";

export function Field({
  label,
  hint,
  counter,
  children,
  htmlFor,
}: {
  label: ReactNode;
  hint?: ReactNode;
  counter?: { value: number; max: number };
  children: ReactNode;
  htmlFor?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={htmlFor} className="text-label text-ink">
          {label}
        </label>
        {counter && (
          <span className={cx("font-mono text-[11px] tabular-nums", counter.value > counter.max ? "text-danger-deep" : "text-faint")}>
            {counter.value}/{counter.max}
          </span>
        )}
      </div>
      {children}
      {hint && <p className="text-caption text-mute">{hint}</p>}
    </div>
  );
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cx(fieldCls, "h-9", props.className)} />;
}

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cx(fieldCls, "min-h-[92px] resize-y py-2 leading-relaxed", props.className)} />;
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={cx(fieldCls, "h-9 pr-8", props.className)} />;
}

/* ── Interruptor ───────────────────────────────────────────────────────── */
export function Toggle({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cx(
        "relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 disabled:opacity-50",
        checked ? "bg-emerald-500" : "bg-hairline-strong",
      )}
    >
      <span className={cx("inline-block h-4 w-4 rounded-full bg-white shadow transition-transform duration-200", checked ? "translate-x-[18px]" : "translate-x-0.5")} />
    </button>
  );
}

/** Linha com título, descrição e interruptor à direita. */
export function ToggleRow({
  title,
  description,
  checked,
  onChange,
  children,
}: {
  title: string;
  description?: ReactNode;
  checked: boolean;
  onChange: (v: boolean) => void;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-label text-ink">{title}</div>
          {description && <p className="mt-1 text-caption text-mute">{description}</p>}
        </div>
        <Toggle checked={checked} onChange={onChange} label={title} />
      </div>
      {checked && children}
    </div>
  );
}

/* ── Controle segmentado ──────────────────────────────────────────────── */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap rounded-full border border-hairline bg-elevated p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cx(
            "h-7 cursor-pointer rounded-full px-3 text-[12.5px] font-medium transition-colors",
            value === o.value ? "bg-surface text-ink shadow-sm" : "text-mute hover:text-ink",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ── Lista de palavras (chips) ─────────────────────────────────────────── */
export function ChipsInput({
  values,
  onChange,
  placeholder,
  upper,
  id,
}: {
  values: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
  upper?: boolean;
  id?: string;
}) {
  const [text, setText] = useState("");
  const add = (raw: string) => {
    const parts = raw
      .split(",")
      .map((p) => (upper ? p.trim().toUpperCase() : p.trim()))
      .filter(Boolean)
      .filter((p) => !values.some((v) => v.toLowerCase() === p.toLowerCase()));
    if (parts.length) onChange([...values, ...parts]);
    setText("");
  };
  return (
    <div className="flex min-h-9 flex-wrap items-center gap-1.5 rounded-md border border-hairline-strong bg-surface px-2 py-1.5 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/20">
      {values.map((v) => (
        <span key={v} className="inline-flex items-center gap-1 rounded-full bg-emerald-soft py-0.5 pl-2.5 pr-1 text-[12.5px] font-semibold text-emerald-deep">
          {v}
          <button
            type="button"
            aria-label={`Remover ${v}`}
            onClick={() => onChange(values.filter((x) => x !== v))}
            className="grid h-4 w-4 cursor-pointer place-items-center rounded-full hover:bg-emerald-deep/15"
          >
            <X size={10} weight="bold" />
          </button>
        </span>
      ))}
      <input
        id={id}
        value={text}
        onChange={(e) => (e.target.value.endsWith(",") ? add(e.target.value) : setText(e.target.value))}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            add(text);
          } else if (e.key === "Backspace" && !text && values.length) {
            onChange(values.slice(0, -1));
          }
        }}
        onBlur={() => text && add(text)}
        placeholder={values.length ? "" : placeholder}
        className="h-6 min-w-[120px] flex-1 bg-transparent px-1 text-[14px] text-ink placeholder:text-faint focus:outline-none"
      />
    </div>
  );
}

/* ── Modal ─────────────────────────────────────────────────────────────── */
export function Modal({
  open,
  onClose,
  title,
  children,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  wide?: boolean;
}) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      prev?.focus();
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4 sm:p-8" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        className={cx("animate-fade-in w-full rounded-xl border border-hairline bg-surface shadow-xl focus:outline-none", wide ? "max-w-3xl" : "max-w-lg")}
      >
        <div className="flex items-center justify-between gap-4 border-b border-hairline px-5 py-4">
          <h2 id={id} className="text-heading-md text-ink">
            {title}
          </h2>
          <button type="button" onClick={onClose} aria-label="Fechar" className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-mute hover:bg-ink/5 hover:text-ink">
            <X size={16} />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function Spinner({ label = "Carregando…" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-10 text-body-sm text-mute" role="status">
      <CircleNotch size={18} className="animate-spin" />
      {label}
    </div>
  );
}

export function Empty({ icon, title, children }: { icon: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-hairline-strong px-6 py-14 text-center">
      <div className="grid h-12 w-12 place-items-center rounded-full bg-emerald-soft text-emerald-deep">{icon}</div>
      <div className="text-heading-sm text-ink">{title}</div>
      {children && <div className="max-w-md text-body-sm text-mute">{children}</div>}
    </div>
  );
}

export function Avatar({ src, name, size = 32 }: { src?: string | null; name?: string; size?: number }) {
  const [broken, setBroken] = useState(false);
  const initials = (name || "?").replace(/[^A-Za-zÀ-ú0-9 ]/g, "").split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase() || "?";
  if (src && !broken)
    return <img src={src} alt="" width={size} height={size} onError={() => setBroken(true)} className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />;
  return (
    <div className="grid shrink-0 place-items-center rounded-full bg-brand-gradient font-semibold text-white" style={{ width: size, height: size, fontSize: size * 0.38 }}>
      {initials}
    </div>
  );
}
