import Image from "next/image";
import Link from "next/link";
import CompetitionList from "@/components/CompetitionList";
import NewsCard from "@/components/NewsCard";
import { upcomingCompetitions } from "@/content/competitions";
import { sortedNews } from "@/content/news";
import { currentSeminar } from "@/lib/seminars";
import { site } from "@/content/site";
import { day, formatMonthYear } from "@/lib/date";
import { getDict } from "@/lib/dict";
import { asLang, href, tr, type LangParams } from "@/lib/i18n";

// განახლდეს საათში ერთხელ, რომ „მომდევნო შეჯიბრება“ თავისით შეიცვალოს.
export const revalidate = 60;

export default async function Home({ params }: LangParams) {
  const lang = asLang((await params).lang);
  const t = getDict(lang);
  const upcoming = upcomingCompetitions();
  const next = upcoming[0];
  const latest = sortedNews().slice(0, 3);
  const sem = await currentSeminar();

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div>
            <div className="label">{t.officialSite}</div>
            <h1>
              {t.heroTitle[0]}
              <span>{t.heroTitle[1]}</span>
            </h1>
            <p className="lead">
              {tr(site.name, lang)} {t.heroLead}
            </p>
            <div className="cta">
              <Link href={href(lang, "/seminars#register")} className="btn">{t.seminarRegister}</Link>
              <Link href={href(lang, "/federation")} className="link">{t.aboutFederation}</Link>
            </div>
          </div>
          <div className="art">
            <Image src="/logo.png" alt={tr(site.name, lang)} width={900} height={562} priority sizes="(max-width: 960px) 90vw, 520px" />
          </div>
        </div>
      </section>

      {sem?.registrationOpen ? (
        <div className="next">
          <div className="wrap">
            <div className="date">
              {Number(day(sem.startDate))}
              {sem.endDate !== sem.startDate && <>–{Number(day(sem.endDate))}</>}
              <small>{formatMonthYear(sem.startDate, lang)}</small>
            </div>
            <div>
              <div className="label">{t.registrationOpen}</div>
              <h3>{tr(sem.title, lang)}</h3>
              <p>
                {sem.groups.length} {t.groups} · {t.fee} {sem.feePerPerson} ₾
              </p>
            </div>
            <Link href={href(lang, `/seminars/${sem.slug}#register`)} className="btn btn-red">{t.register}</Link>
          </div>
        </div>
      ) : (
        next && (
          <div className="next">
            <div className="wrap">
              <div className="date">
                {day(next.date)}
                <small>{formatMonthYear(next.date, lang)}</small>
              </div>
              <div>
                <div className="label">{t.nextCompetition}</div>
                <h3>{tr(next.title, lang)}</h3>
                <p>
                  {tr(next.venue, lang)}, {tr(next.city, lang)} · {tr(next.disciplines, lang)}
                </p>
              </div>
              <Link href={href(lang, `/competitions/${next.slug}`)} className="btn btn-red">{t.details}</Link>
            </div>
          </div>
        )
      )}

      <section className="section">
        <div className="wrap">
          <div className="head">
            <div>
              <div className="label">{t.calendar}</div>
              <h2>{t.competitions}</h2>
            </div>
            <Link href={href(lang, "/competitions")} className="link">{t.fullCalendar}</Link>
          </div>
          <CompetitionList items={upcoming.slice(0, 3)} lang={lang} />
        </div>
      </section>

      <section className="section tight">
        <div className="wrap">
          <div className="head">
            <div>
              <div className="label">{t.news}</div>
              <h2>{t.federationLife}</h2>
            </div>
            <Link href={href(lang, "/news")} className="link">{t.allNews}</Link>
          </div>
          <div className="news">
            {latest.map((n) => (
              <NewsCard key={n.slug} item={n} lang={lang} />
            ))}
          </div>
        </div>
      </section>

      <div className="gnd">
        <div className="wrap">
          <div>
            <div className="label">{t.nationalFederation}</div>
            <h2>{t.gndsfBand}</h2>
          </div>
          <a href={site.gndsfUrl} className="btn btn-outline" target="_blank" rel="noreferrer">GNDSF.ge ↗</a>
        </div>
      </div>
    </>
  );
}
