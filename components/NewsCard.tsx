import Image from "next/image";
import Link from "next/link";
import type { NewsItem } from "@/content/news";
import { formatDayMonth } from "@/lib/date";
import { href, tr, type Lang } from "@/lib/i18n";

export default function NewsCard({ item, lang }: { item: NewsItem; lang: Lang }) {
  const tone = item.tone && item.tone !== "light" ? ` ${item.tone}` : "";
  return (
    <Link href={href(lang, `/news/${item.slug}`)} className="card">
      <div className={`img${tone}`}>
        {item.image ? (
          <Image className="photo" src={item.image} alt="" fill sizes="(max-width: 960px) 100vw, 33vw" />
        ) : (
          <Image className="ph" src="/logo.png" alt="" width={900} height={562} sizes="300px" />
        )}
      </div>
      <div className="meta">
        {formatDayMonth(item.date, lang)} · {tr(item.category, lang)}
      </div>
      <h4>{tr(item.title, lang)}</h4>
    </Link>
  );
}
