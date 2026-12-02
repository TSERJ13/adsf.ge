import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import { clubs } from "@/content/clubs";
import { getDict } from "@/lib/dict";
import { asLang, tr, type LangParams } from "@/lib/i18n";

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  return { title: getDict(asLang((await params).lang)).clubs };
}

export default async function ClubsPage({ params }: LangParams) {
  const lang = asLang((await params).lang);
  const t = getDict(lang);
  return (
    <>
      <PageHead label={t.memberClubs} title={t.clubs}>{t.clubsLead}</PageHead>
      <section className="section">
        <div className="wrap">
          <div className="clubs">
            {clubs.map((c) => (
              <div key={c.name} className="club">
                <div>
                  <h4>{c.name}</h4>
                  {c.city && <p>{tr(c.city, lang)}</p>}
                </div>
                {c.phone && <a href={`tel:${c.phone}`} className="link">{c.phone}</a>}
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
