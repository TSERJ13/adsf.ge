export const locales = ["ka", "ru", "en"] as const;
export type Lang = (typeof locales)[number];
export const defaultLang: Lang = "ka";

export const isLang = (v: string): v is Lang => (locales as readonly string[]).includes(v);

/** Localized text. */
export type L = Record<Lang, string>;
export const tr = (l: L, lang: Lang) => l?.[lang] || l?.ka || "";

/** Path for a locale: Georgian has no prefix (adsf.ge/seminars), others do (/ru/seminars). */
export const href = (lang: Lang, path: string) =>
  lang === defaultLang ? path : `/${lang}${path === "/" ? "" : path}`;

/** Strip a locale prefix from a visible pathname. */
export function splitPath(pathname: string): { lang: Lang; path: string } {
  const seg = pathname.split("/")[1] ?? "";
  // The proxy serves Georgian at /ka/... internally, so the prefix can show up for it too.
  if (isLang(seg)) return { lang: seg, path: pathname.slice(seg.length + 1) || "/" };
  return { lang: defaultLang, path: pathname };
}

export const langNames: Record<Lang, string> = { ka: "ქარ", ru: "РУС", en: "ENG" };

export const asLang = (v: string): Lang => (isLang(v) ? v : defaultLang);

/** Props for pages under app/[lang]. */
export type LangParams = { params: Promise<{ lang: string }> };
