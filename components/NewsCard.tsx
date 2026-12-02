import Image from "next/image";
import Link from "next/link";
import type { NewsItem } from "@/content/news";
import { formatDayMonth } from "@/lib/date";

export default function NewsCard({ item }: { item: NewsItem }) {
  const tone = item.tone && item.tone !== "light" ? ` ${item.tone}` : "";
  return (
    <Link href={`/news/${item.slug}`} className="card">
      <div className={`img${tone}`}>
        {item.image ? (
          <Image className="photo" src={item.image} alt="" fill sizes="(max-width: 960px) 100vw, 33vw" />
        ) : (
          <Image className="ph" src="/logo.png" alt="" width={900} height={562} sizes="300px" />
        )}
      </div>
      <div className="meta">
        {formatDayMonth(item.date)} · {item.category}
      </div>
      <h4>{item.title}</h4>
    </Link>
  );
}
