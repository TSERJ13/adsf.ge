import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getNews, news } from "@/content/news";
import { formatDate } from "@/lib/date";
import { getDict } from "@/lib/dict";
import { asLang, href, locales, tr } from "@/lib/i18n";

type Props = { params: Promise<{ lang: string; slug: string }> };

export const generateStaticParams = () => locales.flatMap((lang) => news.map((n) => ({ lang, slug: n.slug })));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang: l, slug } = await params;
  const lang = asLang(l);
  const n = getNews(slug);
  return n ? { title: tr(n.title, lang), description: tr(n.excerpt, lang) } : {};
}

export default async function NewsArticle({ params }: Props) {
  const { lang: l, slug } = await params;
  const lang = asLang(l);
  const t = getDict(lang);
  const n = getNews(slug);
  if (!n) notFound();

  return (
    <>
      <div className="page-head">
        <div className="wrap">
          <Link href={href(lang, "/news")} className="back">← {t.news}</Link>
          <div className="label">{formatDate(n.date, lang)} · {tr(n.category, lang)}</div>
          <h1 className="plain" style={{ maxWidth: 900 }}>{tr(n.title, lang)}</h1>
        </div>
      </div>
      <section className="section">
        <div className="wrap">
          <div className="prose">
            {n.body.map((p, i) => <p key={i}>{tr(p, lang)}</p>)}
          </div>
        </div>
      </section>
    </>
  );
}
