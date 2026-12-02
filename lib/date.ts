import type { Lang } from "./i18n";

const months: Record<Lang, string[]> = {
  ka: ["იანვარი", "თებერვალი", "მარტი", "აპრილი", "მაისი", "ივნისი", "ივლისი", "აგვისტო", "სექტემბერი", "ოქტომბერი", "ნოემბერი", "დეკემბერი"],
  ru: ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
};
const short: Record<Lang, string[]> = {
  ka: ["იან", "თებ", "მარ", "აპრ", "მაი", "ივნ", "ივლ", "აგვ", "სექ", "ოქტ", "ნოე", "დეკ"],
  ru: ["янв", "фев", "мар", "апр", "мая", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};

function parts(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return { y, m: m - 1, d };
}

/** "14 მარტი, 2027" / "14 марта 2027" / "14 March 2027" */
export function formatDate(iso: string, lang: Lang = "ka") {
  const { y, m, d } = parts(iso);
  return lang === "ka" ? `${d} ${months.ka[m]}, ${y}` : `${d} ${months[lang][m]} ${y}`;
}

/** Month + year without the day. */
export function formatMonthYear(iso: string, lang: Lang = "ka") {
  const { y, m } = parts(iso);
  return lang === "ka" ? `${months.ka[m]}, ${y}` : `${months[lang][m]} ${y}`;
}

export function formatDayMonth(iso: string, lang: Lang = "ka") {
  const { m, d } = parts(iso);
  return `${d} ${months[lang][m]}`;
}

export const day = (iso: string) => String(parts(iso).d).padStart(2, "0");
export const monthShort = (iso: string, lang: Lang = "ka") => short[lang][parts(iso).m];
