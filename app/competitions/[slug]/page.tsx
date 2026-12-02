import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { competitions, getCompetition } from "@/content/competitions";
import { site } from "@/content/site";
import { formatDate } from "@/lib/date";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return competitions.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = getCompetition((await params).slug);
  return c ? { title: c.title, description: c.description } : {};
}

export default async function CompetitionPage({ params }: Props) {
  const c = getCompetition((await params).slug);
  if (!c) notFound();

  return (
    <>
      <div className="page-head">
        <div className="wrap">
          <Link href="/competitions" className="back">← შეჯიბრებები</Link>
          <div className="label">{formatDate(c.date)}</div>
          <h1 style={{ textTransform: "none" }}>{c.title}</h1>
        </div>
      </div>
      <section className="section">
        <div className="wrap">
          <div className="facts">
            <div><small>თარიღი</small><b>{formatDate(c.date)}</b></div>
            <div><small>ადგილი</small><b>{c.venue}, {c.city}</b></div>
            <div><small>დისციპლინები</small><b>{c.disciplines}</b></div>
          </div>
          <div className="prose"><p>{c.description}</p></div>
          <div className="cta">
            {c.registrationOpen ? (
              <a href={`mailto:${site.email}?subject=${encodeURIComponent("რეგისტრაცია: " + c.title)}`} className="btn btn-red">
                რეგისტრაცია
              </a>
            ) : (
              <span className="lead">რეგისტრაცია ჯერ არ დაწყებულა.</span>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
