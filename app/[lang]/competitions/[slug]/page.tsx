import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { competitions, getCompetition } from "@/content/competitions";
import { formatDate } from "@/lib/date";
import { getDict } from "@/lib/dict";
import { asLang, href, locales, tr } from "@/lib/i18n";

type Props = { params: Promise<{ lang: string; slug: string }> };

export const generateStaticParams = () =>
  locales.flatMap((lang) => competitions.map((c) => ({ lang, slug: c.slug })));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang: l, slug } = await params;
  const lang = asLang(l);
  const c = getCompetition(slug);
  return c ? { title: tr(c.title, lang), description: tr(c.description, lang) } : {};
}

export default async function CompetitionPage({ params }: Props) {
  const { lang: l, slug } = await params;
  const lang = asLang(l);
  const t = getDict(lang);
  const c = getCompetition(slug);
  if (!c) notFound();

  return (
    <>
      <div className="page-head">
        <div className="wrap">
          <Link href={href(lang, "/competitions")} className="back">← {t.competitions}</Link>
          <div className="label">{formatDate(c.date, lang)}</div>
          <h1 className="plain">{tr(c.title, lang)}</h1>
        </div>
      </div>
      <section className="section">
        <div className="wrap">
          <div className="facts">
            <div><small>{t.date}</small><b>{formatDate(c.date, lang)}</b></div>
            <div><small>{t.venue}</small><b>{tr(c.venue, lang)}, {tr(c.city, lang)}</b></div>
            <div><small>{t.disciplines}</small><b>{tr(c.disciplines, lang)}</b></div>
          </div>
          <div className="prose"><p>{tr(c.description, lang)}</p></div>
          <p className="lead" style={{ marginTop: 40 }}>{t.registrationNotStarted}</p>
        </div>
      </section>
    </>
  );
}
