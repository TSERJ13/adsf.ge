import { groupSessions, participants, type Seminar } from "@/content/seminars";
import { tr } from "@/lib/i18n";

export type RegRow = {
  id: string;
  created_at: string;
  studio: string;
  group_id: string;
  kind: string;
  p1_first: string;
  p1_last: string;
  p1_birth_year: number | null;
  p2_first: string | null;
  p2_last: string | null;
  p2_birth_year: number | null;
  email: string;
  phone: string | null;
  status: string;
};

export const statusLabels: Record<string, string> = { new: "გადასახდელი", paid: "გადახდილი", cancelled: "გაუქმებული" };

export type Person = {
  name: string;
  birthYear: number | null;
  partner: string;
  fee: number;
  status: string;
  phone: string | null;
  email: string;
};

/** One studio's attendees, grouped by seminar group (in timetable order), with totals. Cancelled ones are left out. */
export function studioReport(sem: Seminar, studio: string, rows: RegRow[]) {
  const price = sem.feePerPerson;
  const mine = rows.filter((r) => r.studio === studio && r.status !== "cancelled");
  const groups = sem.groups
    .map((g) => {
      const people: Person[] = [];
      for (const r of mine.filter((x) => x.group_id === g.id)) {
        const p1 = `${r.p1_first} ${r.p1_last}`;
        const p2 = r.p2_first ? `${r.p2_first} ${r.p2_last}` : "";
        people.push({ name: p1, birthYear: r.p1_birth_year, partner: p2, fee: price, status: r.status, phone: r.phone, email: r.email });
        if (p2) people.push({ name: p2, birthYear: r.p2_birth_year, partner: p1, fee: price, status: r.status, phone: r.phone, email: r.email });
      }
      return { id: g.id, label: tr(g.label, "ka"), sessions: groupSessions(g), people };
    })
    .filter((g) => g.people.length > 0);
  const people = mine.reduce((n, r) => n + participants(r.kind), 0);
  const paid = mine.filter((r) => r.status === "paid").reduce((n, r) => n + participants(r.kind), 0) * price;
  return { groups, people, regs: mine.length, due: people * price, paid, left: people * price - paid };
}

export type TimelineSlot =
  | { type: "break"; time: string }
  | {
      type: "lesson";
      time: string;
      coach: string;
      label: string;
      other: string[];
      people: { name: string; birthYear: number | null; partner: string; kind: string }[];
    };

/** A studio's day hour by hour: every lesson in time order with that studio's attendees (cancelled left out). */
export function studioTimeline(sem: Seminar, studio: string, rows: RegRow[]): TimelineSlot[] {
  const mine = rows.filter((r) => r.studio === studio && r.status !== "cancelled");
  const slots: TimelineSlot[] = [];
  for (const g of sem.groups) {
    const regs = mine.filter((r) => r.group_id === g.id);
    for (const x of g.sessions) {
      slots.push({
        type: "lesson",
        time: x.time,
        coach: x.coach,
        label: tr(g.label, "ka"),
        other: g.sessions.filter((y) => y.time !== x.time).map((y) => y.time),
        people: regs.flatMap((r) => {
          const p1 = `${r.p1_first} ${r.p1_last}`;
          const p2 = r.p2_first ? `${r.p2_first} ${r.p2_last}` : "";
          return [
            { name: p1, birthYear: r.p1_birth_year, partner: p2, kind: r.kind },
            ...(p2 ? [{ name: p2, birthYear: r.p2_birth_year, partner: p1, kind: r.kind }] : []),
          ];
        }),
      });
    }
  }
  for (const b of sem.breaks) slots.push({ type: "break", time: b });
  return slots.sort((a, b) => a.time.localeCompare(b.time));
}
