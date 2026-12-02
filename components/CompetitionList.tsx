import Link from "next/link";
import type { Competition } from "@/content/competitions";
import { day, monthShort } from "@/lib/date";

export default function CompetitionList({ items }: { items: Competition[] }) {
  if (items.length === 0) return <p className="empty">შეჯიბრებები ჯერ არ არის დაგეგმილი.</p>;
  return (
    <div className="list">
      {items.map((c) => (
        <Link key={c.slug} href={`/competitions/${c.slug}`} className="row">
          <div className="d">
            {day(c.date)}
            <small>{monthShort(c.date)}</small>
          </div>
          <h4>{c.title}</h4>
          <div className="pl">{c.city}</div>
          <div className="ar">→</div>
        </Link>
      ))}
    </div>
  );
}
