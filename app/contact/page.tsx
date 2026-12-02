import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "კონტაქტი" };

export default function ContactPage() {
  return (
    <>
      <PageHead label="კონტაქტი" title="დაგვიკავშირდით" />
      <section className="section">
        <div className="wrap">
          <div className="contact">
            <div><small>ელ-ფოსტა</small><a href={`mailto:${site.email}`}>{site.email}</a></div>
            <div><small>ტელეფონი</small><a href={`tel:${site.phone.replace(/\s/g, "")}`}>{site.phone}</a></div>
            <div><small>მისამართი</small><span>{site.address}</span></div>
          </div>
        </div>
      </section>
    </>
  );
}
