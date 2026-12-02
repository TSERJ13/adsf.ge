import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import { clubs } from "@/content/clubs";

export const metadata: Metadata = { title: "კლუბები" };

export default function ClubsPage() {
  return (
    <>
      <PageHead label="წევრი კლუბები" title="კლუბები">
        ფედერაციის წევრი სპორტული ცეკვების კლუბები აჭარაში.
      </PageHead>
      <section className="section">
        <div className="wrap">
          <div className="clubs">
            {clubs.map((c) => (
              <div key={c.name} className="club">
                <div>
                  <h4>{c.name}</h4>
                  <p>{c.city} · მწვრთნელი: {c.coach}</p>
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
