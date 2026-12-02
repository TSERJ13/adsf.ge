import type { Metadata } from "next";
import CompetitionList from "@/components/CompetitionList";
import PageHead from "@/components/PageHead";
import { sortedCompetitions, upcomingCompetitions } from "@/content/competitions";
import { getDict } from "@/lib/dict";
import { asLang, type LangParams } from "@/lib/i18n";

export const revalidate = 3600;

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  return { title: getDict(asLang((await params).lang)).competitions };
}

export default async function CompetitionsPage({ params }: LangParams) {
  const lang = asLang((await params).lang);
  const t = getDict(lang);
  const upcoming = upcomingCompetitions();
  const past = sortedCompetitions().filter((c) => !upcoming.includes(c)).reverse();

  return (
    <>
      <PageHead label={t.calendar} title={t.competitions}>{t.competitionsLead}</PageHead>
      <section className="section">
        <div className="wrap">
          <div className="head"><h2>{t.upcoming}</h2></div>
          <CompetitionList items={upcoming} lang={lang} />
          {past.length > 0 && (
            <>
              <div className="head" style={{ marginTop: 90 }}><h2>{t.past}</h2></div>
              <CompetitionList items={past} lang={lang} />
            </>
          )}
        </div>
      </section>
    </>
  );
}
