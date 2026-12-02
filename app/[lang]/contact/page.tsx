import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import { site } from "@/content/site";
import { getDict } from "@/lib/dict";
import { asLang, tr, type LangParams } from "@/lib/i18n";

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  return { title: getDict(asLang((await params).lang)).contact };
}

export default async function ContactPage({ params }: LangParams) {
  const lang = asLang((await params).lang);
  const t = getDict(lang);
  return (
    <>
      <PageHead label={t.contact} title={t.contactUs} />
      <section className="section">
        <div className="wrap">
          <div className="contact">
            <div><small>{t.email}</small><a href={`mailto:${site.email}`}>{site.email}</a></div>
            <div><small>{t.phone}</small><a href={`tel:${site.phone.replace(/\s/g, "")}`}>{site.phone}</a></div>
            <div><small>{t.address}</small><span>{tr(site.address, lang)}</span></div>
          </div>
        </div>
      </section>
    </>
  );
}
