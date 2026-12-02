"use client";

import { useEffect, useId, useRef, useState } from "react";

export type SelectOption = { value: string; label: string; sub?: React.ReactNode };

/** Styled dropdown that submits through a hidden input. */
export default function Select({
  name,
  options,
  value,
  onChange,
  placeholder,
}: {
  name: string;
  options: SelectOption[];
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [up, setUp] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const listId = useId();
  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  const openList = () => {
    // Open upward when there is not enough room below (desktop only; phones use a bottom sheet).
    const r = ref.current?.getBoundingClientRect();
    if (r) {
      const below = window.innerHeight - r.bottom;
      setUp(window.innerWidth > 960 && below < 420 && r.top > below);
    }
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  };
  const choose = (i: number) => {
    onChange(options[i].value);
    setOpen(false);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (!open && ["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      openList();
      return;
    }
    if (!open) return;
    if (e.key === "Escape") setOpen(false);
    else if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(options.length - 1, a + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(active); }
    else if (e.key === "Tab") setOpen(false);
  };

  return (
    <div ref={ref} className={`sel${open ? " open" : ""}${up ? " up" : ""}`}>
      <input type="hidden" name={name} value={value} />
      <button
        type="button"
        className={`sel-btn${selected ? "" : " ph"}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKey}
      >
        <span className="sel-val">
          {selected ? (
            <>
              <span>{selected.label}</span>
              {selected.sub && <small>{selected.sub}</small>}
            </>
          ) : (
            placeholder
          )}
        </span>
        <svg width="12" height="8" viewBox="0 0 12 8" aria-hidden><path d="M1 1.5 6 6.5l5-5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
      </button>
      {open && <div className="sel-backdrop" onMouseDown={() => setOpen(false)} />}
      {open && (
        <ul className="sel-list" role="listbox" id={listId}>
          {options.map((o, i) => (
            <li
              key={o.value}
              role="option"
              aria-selected={o.value === value}
              className={`${i === active ? "act" : ""}${o.value === value ? " cur" : ""}`}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(i)}
            >
              <span className="sel-opt">
                <span>{o.label}</span>
                {o.sub && <small>{o.sub}</small>}
              </span>
              {o.value === value && <span className="sel-check">✓</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
