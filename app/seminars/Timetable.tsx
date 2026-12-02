import type { Seminar } from "@/content/seminars";

/** Compact timetable card, including the 13:00 break row. */
export default function Timetable({ seminar }: { seminar: Seminar }) {
  const rows: { time: string; label: string; coach?: string; muted?: boolean }[] = [];
  for (const g of seminar.groups) {
    if (g.time >= "13:00" && !rows.some((r) => r.time === "13:00")) {
      rows.push({ time: "13:00", label: "დასვენება", muted: true });
    }
    rows.push({ time: g.time, label: g.label, coach: g.coach });
  }
  const teacherNote = seminar.notes.find((n) => n.startsWith("პედაგოგ"));

  return (
    <div className="tt">
      <div className="tt-head">
        <div className="label">განრიგი</div>
        <b>{seminar.dates}</b>
      </div>
      <ul>
        {rows.map((r) => (
          <li key={r.time + r.label} className={r.muted ? "muted" : undefined}>
            <span className="tt-time">{r.time}</span>
            <span className="tt-label">{r.label}</span>
            {r.coach && <span className="tt-coach">{r.coach}</span>}
          </li>
        ))}
      </ul>
      {teacherNote && <p className="tt-note">{teacherNote}</p>}
    </div>
  );
}
