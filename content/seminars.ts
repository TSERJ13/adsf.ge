// სემინარები. ახალი სემინარისთვის დაამატეთ ახალი ობიექტი და შეცვალეთ `currentSeminar`.
export type GroupKind = "solo" | "couple" | "both" | "teacher";

export type Session = { time: string; coach: string };

export type SeminarGroup = {
  id: string;
  label: string;
  kind: GroupKind; // both = მონაწილე თავად ირჩევს სოლოს ან წყვილს
  /** ერთ ჯგუფს შეიძლება ჰქონდეს რამდენიმე გაკვეთილი (სხვადასხვა მწვრთნელთან). */
  sessions: Session[];
};

export type Seminar = {
  slug: string;
  title: string;
  dates: string;
  registrationOpen: boolean;
  /** საფასური ერთ მონაწილეზე (წყვილი = 2 მონაწილე). */
  feePerPerson: number;
  feeNote: string;
  studios: string[];
  groups: SeminarGroup[];
  notes: string[];
};

export const seminars: Seminar[] = [
  {
    slug: "dec-2026",
    title: "სემინარები 4–5–6 დეკემბერი",
    dates: "4, 5, 6 დეკემბერი 2026",
    registrationOpen: true,
    feePerPerson: 50,
    feeNote: "საფასური გადაიხდება სტუდიის მეშვეობით.",
    studios: ["Arabeski", "Terra", "Nike", "Las Vegas", "S_T Dance Studio", "BT ART", "Evrazia"],
    groups: [
      { id: "beginners", label: "დამწყებები (სოლო / წყვილები), 8–11 წ.", kind: "both", sessions: [{ time: "10:00", coach: "Elena" }] },
      { id: "solo-4-6", label: "სოლო გოგონები (4–6 ცეკვა)", kind: "solo", sessions: [{ time: "11:30", coach: "Oto" }] },
      { id: "couples-elena", label: "წყვილები (8–10 ცეკვა)", kind: "couple", sessions: [{ time: "14:00", coach: "Elena" }] },
      {
        id: "solo-8-10",
        label: "სოლო გოგონები (8–10 ცეკვა)",
        kind: "solo",
        sessions: [{ time: "15:30", coach: "Elena" }, { time: "18:30", coach: "Oto" }],
      },
      { id: "couples-oto", label: "წყვილები (8–10 ცეკვა)", kind: "couple", sessions: [{ time: "17:00", coach: "Oto" }] },
      { id: "teachers", label: "პედაგოგები", kind: "teacher", sessions: [{ time: "20:00", coach: "Oto & Elena" }] },
    ],
    notes: [
      "13:00 — დასვენება.",
      "პედაგოგებს შეუძლიათ მთელი დღის განმავლობაში დაესწრონ (განუსაზღვრელი დროით).",
    ],
  },
];

export const currentSeminar = seminars[0];

export function getSeminar(slug: string) {
  return seminars.find((s) => s.slug === slug);
}

/** "15:30 + 18:30" */
export const groupTime = (g: SeminarGroup) => g.sessions.map((x) => x.time).join(" + ");

/** "15:30 Elena + 18:30 Oto" */
export const groupSessions = (g: SeminarGroup) => g.sessions.map((x) => `${x.time} ${x.coach}`).join(" + ");

export function groupLabel(s: Seminar, id: string) {
  const g = s.groups.find((x) => x.id === id);
  return g ? `${g.label} · ${groupSessions(g)}` : id;
}

export const kindLabels: Record<string, string> = { solo: "სოლო", couple: "წყვილი", teacher: "პედაგოგი" };

export const participants = (kind: string) => (kind === "couple" ? 2 : 1);
