import type { Metadata } from "next";
import NewsCard from "@/components/NewsCard";
import PageHead from "@/components/PageHead";
import { sortedNews } from "@/content/news";
import { getDict } from "@/lib/dict";
import { asLang, type LangParams } from "@/lib/i18n";

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  return { title: getDict(asLang((await params).lang)).news };
}

export default async function NewsPage({ params }: LangParams) {
  const lang = asLang((await params).lang);
  const t = getDict(lang);
  return (
    <>
      <PageHead label={t.news} title={t.federationLife} />
      <section className="section">
        <div className="wrap">
          <div className="news">
            {sortedNews().map((n) => <NewsCard key={n.slug} item={n} lang={lang} />)}
          </div>
        </div>
      </section>
    </>
  );
}
