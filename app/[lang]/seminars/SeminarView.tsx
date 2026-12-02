import Link from "next/link";
import { seminarDates, type Seminar } from "@/content/seminars";
import { getDict } from "@/lib/dict";
import { href, tr, type Lang } from "@/lib/i18n";
import SeminarRegistration from "./SeminarRegistration";

export default function SeminarView({ seminar: s, others, lang }: { seminar: Seminar; others: Seminar[]; lang: Lang }) {
  const t = getDict(lang);
  const coaches = Array.from(new Set(s.groups.flatMap((g) => g.sessions.map((x) => x.coach)))).filter((c) => !c.includes("&"));
  const days = Math.round((Date.parse(s.endDate) - Date.parse(s.startDate)) / 86400000) + 1;

  return (
    <>
      <section className="sem-hero">
        <div className="wrap">
          <div className="label">{t.seminarReg}</div>
          <h1>{tr(s.title, lang)}</h1>
          <div className="sem-facts">
            <div><small>{t.date}</small><b>{seminarDates(s, lang)}</b></div>
            <div><small>{t.fee}</small><b>{s.feePerPerson} ₾ <em>{t.perPersonShort}</em></b></div>
            <div><small>{t.groups}</small><b>{s.groups.length}</b></div>
            {coaches.length > 0 && <div><small>{t.coaches}</small><b>{coaches.join(", ")}</b></div>}
            {days > 1 && <div><small>{t.days}</small><b>{days}</b></div>}
          </div>
          <Link href={href(lang, `/seminars/${s.slug}/participants`)} className="btn btn-outline hero-cta">
            {t.seeParticipants} →
          </Link>
        </div>
      </section>

      <section className="section sem" id="register">
        <div className="wrap">
          {s.registrationOpen ? <SeminarRegistration seminar={s} lang={lang} /> : <p className="lead">{t.registrationClosed}</p>}
        </div>
      </section>

      {others.length > 0 && (
        <section className="section tight">
          <div className="wrap">
            <div className="head"><h2>{t.otherSeminars}</h2></div>
            <div className="list">
              {others.map((o) => (
                <Link key={o.id} href={href(lang, `/seminars/${o.slug}`)} className="row">
                  <div className="d">{seminarDates(o, lang).split(" ")[0]}<small>{seminarDates(o, lang).split(" ").slice(1).join(" ")}</small></div>
                  <h4>{tr(o.title, lang)}</h4>
                  <div className="pl">{o.registrationOpen ? t.registrationOpen : ""}</div>
                  <div className="ar">→</div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
