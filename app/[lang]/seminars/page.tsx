import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import { currentSeminar as s } from "@/content/seminars";
import { getDict } from "@/lib/dict";
import { asLang, tr, type LangParams } from "@/lib/i18n";
import SeminarRegistration from "./SeminarRegistration";

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = asLang((await params).lang);
  return { title: tr(s.title, lang), description: `${tr(s.title, lang)} — ${getDict(lang).timetable}` };
}

export default async function SeminarsPage({ params }: LangParams) {
  const lang = asLang((await params).lang);
  const t = getDict(lang);
  return (
    <>
      <PageHead label={t.seminarReg} title={tr(s.title, lang)}>
        {tr(s.dates, lang)}. {t.feePerPerson(s.feePerPerson)}
      </PageHead>
      <section className="section sem" id="register">
        <div className="wrap">
          {s.registrationOpen ? <SeminarRegistration seminar={s} lang={lang} /> : <p className="lead">{t.registrationClosed}</p>}
        </div>
      </section>
    </>
  );
}
