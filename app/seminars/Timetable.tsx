import type { Seminar } from "@/content/seminars";

/** Compact timetable card: every session in time order, plus the 13:00 break. */
export default function Timetable({ seminar }: { seminar: Seminar }) {
  type Row = { time: string; label: string; coach?: string; muted?: boolean };
  const sessions: Row[] = seminar.groups.flatMap((g) =>
    g.sessions.map((x) => ({ time: x.time, label: g.label, coach: x.coach })),
  );
  const rows = [...sessions, { time: "13:00", label: "დასვენება", muted: true }].sort((a, b) =>
    a.time.localeCompare(b.time),
  );
  const teacherNote = seminar.notes.find((n) => n.startsWith("პედაგოგ"));

  return (
    <div className="tt">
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
