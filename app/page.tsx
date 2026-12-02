import Image from "next/image";
import Link from "next/link";
import CompetitionList from "@/components/CompetitionList";
import NewsCard from "@/components/NewsCard";
import { upcomingCompetitions } from "@/content/competitions";
import { sortedNews } from "@/content/news";
import { currentSeminar } from "@/content/seminars";
import { site } from "@/content/site";
import { day, formatDate } from "@/lib/date";

// განახლდეს საათში ერთხელ, რომ „მომდევნო შეჯიბრება“ თავისით შეიცვალოს.
export const revalidate = 3600;

export default function Home() {
  const upcoming = upcomingCompetitions();
  const next = upcoming[0];
  const latest = sortedNews().slice(0, 3);

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div>
            <div className="label">ოფიციალური საიტი</div>
            <h1>
              სპორტული ცეკვა <span>აჭარაში</span>
            </h1>
            <p className="lead">
              {site.name} აერთიანებს რეგიონის კლუბებს, მწვრთნელებს და სპორტსმენებს. აქ ნახავთ
              შეჯიბრებების კალენდარს, რეგისტრაციას და ფედერაციის სიახლეებს.
            </p>
            <div className="cta">
              <Link href="/seminars#register" className="btn">სემინარზე რეგისტრაცია</Link>
              <Link href="/federation" className="link">ფედერაციის შესახებ</Link>
            </div>
          </div>
          <div className="art">
            <Image src="/logo.png" alt={site.name} width={900} height={562} priority sizes="(max-width: 960px) 90vw, 520px" />
          </div>
        </div>
      </section>

      {currentSeminar.registrationOpen && (
        <div className="next">
          <div className="wrap">
            <div className="date">
              4–6
              <small>დეკემბერი</small>
            </div>
            <div>
              <div className="label">რეგისტრაცია ღიაა</div>
              <h3>{currentSeminar.title}</h3>
              <p>
                {currentSeminar.groups.length} ჯგუფი · საფასური {currentSeminar.feePerPerson} ₾
              </p>
            </div>
            <Link href="/seminars#register" className="btn btn-red">რეგისტრაცია</Link>
          </div>
        </div>
      )}

      {!currentSeminar.registrationOpen && next && (
        <div className="next">
          <div className="wrap">
            <div className="date">
              {day(next.date)}
              <small>{formatDate(next.date).replace(/^\d+ /, "")}</small>
            </div>
            <div>
              <div className="label">მომდევნო შეჯიბრება</div>
              <h3>{next.title}</h3>
              <p>
                {next.venue}, {next.city} · {next.disciplines}
              </p>
            </div>
            <Link href={`/competitions/${next.slug}${next.registrationOpen ? "#register" : ""}`} className="btn btn-red">
              {next.registrationOpen ? "რეგისტრაცია" : "დეტალები"}
            </Link>
          </div>
        </div>
      )}

      <section className="section">
        <div className="wrap">
          <div className="head">
            <div>
              <div className="label">კალენდარი</div>
              <h2>შეჯიბრებები</h2>
            </div>
            <Link href="/competitions" className="link">სრული კალენდარი</Link>
          </div>
          <CompetitionList items={upcoming.slice(0, 3)} />
        </div>
      </section>

      <section className="section tight">
        <div className="wrap">
          <div className="head">
            <div>
              <div className="label">სიახლეები</div>
              <h2>ფედერაციის ცხოვრება</h2>
            </div>
            <Link href="/news" className="link">ყველა სიახლე</Link>
          </div>
          <div className="news">
            {latest.map((n) => (
              <NewsCard key={n.slug} item={n} />
            ))}
          </div>
        </div>
      </section>

      <div className="gnd">
        <div className="wrap">
          <div>
            <div className="label">ეროვნული ფედერაცია</div>
            <h2>სპორტსმენები, კლუბები და რეიტინგი — ერთიან სისტემაში GNDSF.ge-სთან</h2>
          </div>
          <a href={site.gndsfUrl} className="btn btn-outline" target="_blank" rel="noreferrer">
            GNDSF.ge ↗
          </a>
        </div>
      </div>
    </>
  );
}
