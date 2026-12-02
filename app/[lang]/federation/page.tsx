import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import { site } from "@/content/site";
import { getDict } from "@/lib/dict";
import { asLang, tr, type LangParams } from "@/lib/i18n";

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  return { title: getDict(asLang((await params).lang)).federation };
}

// TODO: ჩაანაცვლეთ ფედერაციის რეალური ისტორიით, გამგეობით და დოკუმენტებით.
export default async function FederationPage({ params }: LangParams) {
  const lang = asLang((await params).lang);
  const t = getDict(lang);
  return (
    <>
      <PageHead label={t.aboutLabel} title={t.federation}>{tr(site.name, lang)}</PageHead>
      <section className="section">
        <div className="wrap">
          <div className="prose">
            <p>{t.aboutP1}</p>
            <h2>{t.goals}</h2>
            <p>{t.goalsP}</p>
            <h2>{t.board}</h2>
            <p>{t.comingSoon}</p>
            <h2>{t.documents}</h2>
            <p>{t.docsSoon}</p>
          </div>
        </div>
      </section>
    </>
  );
}
