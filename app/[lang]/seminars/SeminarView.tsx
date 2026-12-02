import Link from "next/link";
import PageHead from "@/components/PageHead";
import { seminarDates, type Seminar } from "@/content/seminars";
import { getDict } from "@/lib/dict";
import { href, tr, type Lang } from "@/lib/i18n";
import SeminarRegistration from "./SeminarRegistration";

export default function SeminarView({ seminar: s, others, lang }: { seminar: Seminar; others: Seminar[]; lang: Lang }) {
  const t = getDict(lang);
  return (
    <>
      <PageHead label={t.seminarReg} title={tr(s.title, lang)}>
        {seminarDates(s, lang)}. {t.feePerPerson(s.feePerPerson)}
      </PageHead>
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
