import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { competitions, getCompetition } from "@/content/competitions";
import { formatDate } from "@/lib/date";
import RegistrationForm from "./RegistrationForm";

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
          {c.registrationOpen ? (
            <div id="register" style={{ marginTop: 70 }}>
              <div className="label">ონლაინ რეგისტრაცია</div>
              <h2 style={{ marginBottom: 32 }}>რეგისტრაცია</h2>
              <RegistrationForm competition={c.slug} />
            </div>
          ) : (
            <p className="lead" style={{ marginTop: 40 }}>რეგისტრაცია ჯერ არ დაწყებულა.</p>
          )}
        </div>
      </section>
    </>
  );
}
