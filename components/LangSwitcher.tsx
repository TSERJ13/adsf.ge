"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { href, splitPath, type Lang } from "@/lib/i18n";

const order: { lang: Lang; label: string }[] = [
  { lang: "ka", label: "GE" },
  { lang: "en", label: "EN" },
  { lang: "ru", label: "RU" },
];

/** Floating language switcher (bottom-right). Full pill on desktop; on phones a round button that opens. */
export default function LangSwitcher({ lang }: { lang: Lang }) {
  const { path } = splitPath(usePathname());
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => setOpen(false), [path, lang]);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [open]);

  const current = order.find((o) => o.lang === lang)!;
  if (path.startsWith("/admin")) return null; // admin is Georgian-only

  return (
    <div ref={ref} className={`lang-fab${open ? " open" : ""}`}>
      <button type="button" className="lang-current" aria-label="Language" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        {current.label}
      </button>
      <div className="lang-list">
        {order.map((o) => (
          <Link key={o.lang} href={href(o.lang, path)} hrefLang={o.lang} className={o.lang === lang ? "on" : undefined}>
            {o.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
