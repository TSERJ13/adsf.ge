import { formatMonthYear } from "@/lib/date";
import { tr, type L, type Lang } from "@/lib/i18n";

// Seminars are stored in Supabase (table adsf_seminars) and edited in /admin.
export type GroupKind = "solo" | "couple" | "both" | "teacher";
export type Session = { time: string; coach: string };

export type SeminarGroup = {
  id: string;
  label: L;
  kind: GroupKind; // both = მონაწილე თავად ირჩევს სოლოს ან წყვილს
  /** ერთ ჯგუფს შეიძლება ჰქონდეს რამდენიმე გაკვეთილი (სხვადასხვა მწვრთნელთან). */
  sessions: Session[];
};

export type Seminar = {
  id: string;
  slug: string;
  title: L;
  startDate: string; // YYYY-MM-DD
  endDate: string;
  registrationOpen: boolean;
  /** საფასური ერთ მონაწილეზე (წყვილი = 2 მონაწილე). */
  feePerPerson: number;
  feeNote: L;
  note: L;
  studios: string[];
  groups: SeminarGroup[];
  breaks: string[];
  /** Secret part of the private participants link (admin only). */
  participantsKey?: string;
};

/** "4–6 დეკემბერი, 2026" / "4–6 декабря 2026" / "4–6 December 2026" */
export function seminarDates(s: Pick<Seminar, "startDate" | "endDate">, lang: Lang) {
  const [, , d1] = s.startDate.split("-").map(Number);
  const [, , d2] = s.endDate.split("-").map(Number);
  const sameMonth = s.startDate.slice(0, 7) === s.endDate.slice(0, 7);
  if (s.startDate === s.endDate) return `${d1} ${formatMonthYear(s.startDate, lang)}`;
  if (sameMonth) return `${d1}–${d2} ${formatMonthYear(s.startDate, lang)}`;
  return `${d1} ${formatMonthYear(s.startDate, lang)} – ${d2} ${formatMonthYear(s.endDate, lang)}`;
}

/** "15:30 + 18:30" */
export const groupTime = (g: SeminarGroup) => g.sessions.map((x) => x.time).join(" + ");
/** "15:30 Elena + 18:30 Oto" */
export const groupSessions = (g: SeminarGroup) => g.sessions.map((x) => `${x.time} ${x.coach}`).join(" + ");

export function groupLabel(s: Seminar, id: string, lang: Lang = "ka") {
  const g = s.groups.find((x) => x.id === id);
  return g ? `${tr(g.label, lang)} · ${groupSessions(g)}` : id;
}

export const kindLabels: Record<Lang, Record<string, string>> = {
  ka: { solo: "სოლო", couple: "წყვილი", teacher: "პედაგოგი", both: "სოლო ან წყვილი" },
  ru: { solo: "Соло", couple: "Пара", teacher: "Педагог", both: "Соло или пара" },
  en: { solo: "Solo", couple: "Couple", teacher: "Teacher", both: "Solo or couple" },
};

export const participants = (kind: string) => (kind === "couple" ? 2 : 1);

export const breakLabel: L = { ka: "დასვენება", ru: "Перерыв", en: "Break" };

/** Coach colour slots for the timetable (index into a small palette; "&" = joint lesson). */
export function coachColors(groups: SeminarGroup[]) {
  const names = Array.from(new Set(groups.flatMap((g) => g.sessions.map((s) => s.coach)))).filter((c) => !c.includes("&"));
  const cls = (coach: string) => (coach.includes("&") ? "c-both" : `c-${names.indexOf(coach) % 4}`);
  return { names, cls };
}

const geo: Record<string, string> = {
  ა: "a", ბ: "b", გ: "g", დ: "d", ე: "e", ვ: "v", ზ: "z", თ: "t", ი: "i", კ: "k", ლ: "l", მ: "m", ნ: "n", ო: "o",
  პ: "p", ჟ: "zh", რ: "r", ს: "s", ტ: "t", უ: "u", ფ: "p", ქ: "k", ღ: "gh", ყ: "q", შ: "sh", ჩ: "ch", ც: "ts",
  ძ: "dz", წ: "ts", ჭ: "ch", ხ: "kh", ჯ: "j", ჰ: "h",
};
/** "სემინარი დეკემბერი 2026" -> "seminari-dekemberi-2026" (URL name suggestion). */
export function slugify(text: string) {
  return text
    .toLowerCase()
    .split("")
    .map((c) => geo[c] ?? c)
    .join("")
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}
