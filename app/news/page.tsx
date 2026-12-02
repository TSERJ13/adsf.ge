import type { Metadata } from "next";
import NewsCard from "@/components/NewsCard";
import PageHead from "@/components/PageHead";
import { sortedNews } from "@/content/news";

export const metadata: Metadata = { title: "სიახლეები" };

export default function NewsPage() {
  return (
    <>
      <PageHead label="სიახლეები" title="ფედერაციის ცხოვრება" />
      <section className="section">
        <div className="wrap">
          <div className="news">
            {sortedNews().map((n) => (
              <NewsCard key={n.slug} item={n} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
