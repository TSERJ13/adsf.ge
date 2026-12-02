import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getNews, news } from "@/content/news";
import { formatDate } from "@/lib/date";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return news.map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const n = getNews((await params).slug);
  return n ? { title: n.title, description: n.excerpt } : {};
}

export default async function NewsArticle({ params }: Props) {
  const n = getNews((await params).slug);
  if (!n) notFound();

  return (
    <>
      <div className="page-head">
        <div className="wrap">
          <Link href="/news" className="back">← სიახლეები</Link>
          <div className="label">{formatDate(n.date)} · {n.category}</div>
          <h1 style={{ textTransform: "none", maxWidth: 900 }}>{n.title}</h1>
        </div>
      </div>
      <section className="section">
        <div className="wrap">
          <div className="prose">
            {n.body.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
