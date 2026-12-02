import Link from "next/link";
import type { Competition } from "@/content/competitions";
import { day, monthShort } from "@/lib/date";
import { getDict } from "@/lib/dict";
import { href, tr, type Lang } from "@/lib/i18n";

export default function CompetitionList({ items, lang }: { items: Competition[]; lang: Lang }) {
  if (items.length === 0) return <p className="empty">{getDict(lang).noCompetitions}</p>;
  return (
    <div className="list">
      {items.map((c) => (
        <Link key={c.slug} href={href(lang, `/competitions/${c.slug}`)} className="row">
          <div className="d">
            {day(c.date)}
            <small>{monthShort(c.date, lang)}</small>
          </div>
          <h4>{tr(c.title, lang)}</h4>
          <div className="pl">{tr(c.city, lang)}</div>
          <div className="ar">→</div>
        </Link>
      ))}
    </div>
  );
}
