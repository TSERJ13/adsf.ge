"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { nav, site } from "@/content/site";
import { getDict } from "@/lib/dict";
import { href, langNames, locales, splitPath, tr, type Lang } from "@/lib/i18n";

export default function Header({ lang }: { lang: Lang }) {
  const pathname = usePathname();
  const { path } = splitPath(pathname);
  const [open, setOpen] = useState(false);
  const t = getDict(lang);

  useEffect(() => setOpen(false), [pathname]);

  const isActive = (p: string) => (p === "/" ? path === "/" : path.startsWith(p));
  const [l1, l2] = site.headerLines[lang];

  return (
    <header className="header">
      <div className="wrap">
        <Link href={href(lang, "/")} className="brand" aria-label={tr(site.name, lang)}>
          <Image src="/logo-sm.png" alt="" width={180} height={112} priority />
          <span className="brand-name">
            {l1}
            <br />
            {l2}
          </span>
        </Link>
        <button className="burger" aria-label={t.menu} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          <span />
          <span />
          <span />
        </button>
        <nav className={`nav${open ? " open" : ""}`}>
          {nav.map((item) => (
            <Link key={item.path} href={href(lang, item.path)} className={isActive(item.path) ? "active" : undefined}>
              {tr(item.label, lang)}
            </Link>
          ))}
          <span className="langs">
            {locales.map((l) => (
              <Link key={l} href={href(l, path)} className={l === lang ? "on" : undefined} hrefLang={l} lang={l}>
                {langNames[l]}
              </Link>
            ))}
          </span>
        </nav>
      </div>
    </header>
  );
}
