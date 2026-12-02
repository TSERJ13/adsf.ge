// სემინარები. ახალი სემინარისთვის დაამატეთ ახალი ობიექტი და შეცვალეთ `currentSeminar`.
export type GroupKind = "solo" | "couple" | "both" | "teacher";

export type SeminarGroup = {
  id: string;
  time: string;
  label: string;
  coach: string;
  kind: GroupKind; // both = მონაწილე თავად ირჩევს სოლოს ან წყვილს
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
      { id: "beginners", time: "10:00", label: "დამწყებები (სოლო / წყვილები), 8–11 წ.", coach: "Elena", kind: "both" },
      { id: "solo-4-6", time: "11:30", label: "სოლო გოგონები (4–6 ცეკვა)", coach: "Oto", kind: "solo" },
      { id: "couples-elena", time: "14:00", label: "წყვილები (8–10 ცეკვა)", coach: "Elena", kind: "couple" },
      { id: "solo-8-10-elena", time: "15:30", label: "სოლო გოგონები (8–10 ცეკვა)", coach: "Elena", kind: "solo" },
      { id: "couples-oto", time: "17:00", label: "წყვილები (8–10 ცეკვა)", coach: "Oto", kind: "couple" },
      { id: "solo-8-10-oto", time: "18:30", label: "სოლო გოგონები (8–10 ცეკვა)", coach: "Oto", kind: "solo" },
      { id: "teachers", time: "20:00", label: "პედაგოგები", coach: "Oto & Elena", kind: "teacher" },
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

export function groupLabel(s: Seminar, id: string) {
  const g = s.groups.find((x) => x.id === id);
  return g ? `${g.time} · ${g.label} · ${g.coach}` : id;
}

export const kindLabels: Record<string, string> = { solo: "სოლო", couple: "წყვილი", teacher: "პედაგოგი" };

export const participants = (kind: string) => (kind === "couple" ? 2 : 1);
