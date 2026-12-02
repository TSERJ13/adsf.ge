import { tr, type L, type Lang } from "@/lib/i18n";

// სემინარები. ახალი სემინარისთვის დაამატეთ ობიექტი და შეცვალეთ `currentSeminar`.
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
  slug: string;
  title: L;
  dates: L;
  days: string[]; // YYYY-MM-DD
  registrationOpen: boolean;
  /** საფასური ერთ მონაწილეზე (წყვილი = 2 მონაწილე). */
  feePerPerson: number;
  feeNote: L;
  studios: string[];
  groups: SeminarGroup[];
  breaks: { time: string; label: L }[];
  teacherNote: L;
};

const couples: L = { ka: "წყვილები (8–10 ცეკვა)", ru: "Пары (8–10 танцев)", en: "Couples (8–10 dances)" };

export const seminars: Seminar[] = [
  {
    slug: "dec-2026",
    title: { ka: "სემინარები 4–5–6 დეკემბერი", ru: "Семинары 4–5–6 декабря", en: "Seminars 4–5–6 December" },
    dates: { ka: "4, 5, 6 დეკემბერი 2026", ru: "4, 5, 6 декабря 2026", en: "4, 5, 6 December 2026" },
    days: ["2026-12-04", "2026-12-05", "2026-12-06"],
    registrationOpen: true,
    feePerPerson: 50,
    feeNote: {
      ka: "საფასური გადაიხდება სტუდიის მეშვეობით.",
      ru: "Оплата производится через студию.",
      en: "The fee is paid through your studio.",
    },
    studios: ["Arabeski", "Terra", "Nike", "Las Vegas", "S_T Dance Studio", "BT ART", "Evrazia"],
    groups: [
      {
        id: "beginners",
        label: { ka: "დამწყებები (სოლო / წყვილები), 8–11 წ.", ru: "Начинающие (соло / пары), 8–11 лет", en: "Beginners (solo / couples), ages 8–11" },
        kind: "both",
        sessions: [{ time: "10:00", coach: "Elena" }],
      },
      {
        id: "solo-4-6",
        label: { ka: "სოლო გოგონები (4–6 ცეკვა)", ru: "Соло девочки (4–6 танцев)", en: "Solo girls (4–6 dances)" },
        kind: "solo",
        sessions: [{ time: "11:30", coach: "Oto" }],
      },
      { id: "couples-elena", label: couples, kind: "couple", sessions: [{ time: "14:00", coach: "Elena" }] },
      {
        id: "solo-8-10",
        label: { ka: "სოლო გოგონები (8–10 ცეკვა)", ru: "Соло девочки (8–10 танцев)", en: "Solo girls (8–10 dances)" },
        kind: "solo",
        sessions: [{ time: "15:30", coach: "Elena" }, { time: "18:30", coach: "Oto" }],
      },
      { id: "couples-oto", label: couples, kind: "couple", sessions: [{ time: "17:00", coach: "Oto" }] },
      {
        id: "teachers",
        label: { ka: "პედაგოგები", ru: "Педагоги", en: "Teachers" },
        kind: "teacher",
        sessions: [{ time: "20:00", coach: "Oto & Elena" }],
      },
    ],
    breaks: [{ time: "13:00", label: { ka: "დასვენება", ru: "Перерыв", en: "Break" } }],
    teacherNote: {
      ka: "პედაგოგებს შეუძლიათ მთელი დღის განმავლობაში დაესწრონ (განუსაზღვრელი დროით).",
      ru: "Педагоги могут присутствовать в течение всего дня (без ограничения времени).",
      en: "Teachers may attend throughout the whole day (no time limit).",
    },
  },
];

export const currentSeminar = seminars[0];
export const getSeminar = (slug: string) => seminars.find((s) => s.slug === slug);

/** "15:30 + 18:30" */
export const groupTime = (g: SeminarGroup) => g.sessions.map((x) => x.time).join(" + ");
/** "15:30 Elena + 18:30 Oto" */
export const groupSessions = (g: SeminarGroup) => g.sessions.map((x) => `${x.time} ${x.coach}`).join(" + ");

export function groupLabel(s: Seminar, id: string, lang: Lang = "ka") {
  const g = s.groups.find((x) => x.id === id);
  return g ? `${tr(g.label, lang)} · ${groupSessions(g)}` : id;
}

export const kindLabels: Record<Lang, Record<string, string>> = {
  ka: { solo: "სოლო", couple: "წყვილი", teacher: "პედაგოგი" },
  ru: { solo: "Соло", couple: "Пара", teacher: "Педагог" },
  en: { solo: "Solo", couple: "Couple", teacher: "Teacher" },
};

export const participants = (kind: string) => (kind === "couple" ? 2 : 1);
