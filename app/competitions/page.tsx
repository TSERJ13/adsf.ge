import type { Metadata } from "next";
import CompetitionList from "@/components/CompetitionList";
import PageHead from "@/components/PageHead";
import { sortedCompetitions, upcomingCompetitions } from "@/content/competitions";

export const metadata: Metadata = { title: "შეჯიბრებები" };
export const revalidate = 3600;

export default function CompetitionsPage() {
  const upcoming = upcomingCompetitions();
  const past = sortedCompetitions()
    .filter((c) => !upcoming.includes(c))
    .reverse();

  return (
    <>
      <PageHead label="კალენდარი" title="შეჯიბრებები">
        ფედერაციის მიერ ორგანიზებული და აჭარაში გამართული შეჯიბრებები.
      </PageHead>
      <section className="section">
        <div className="wrap">
          <div className="head"><h2>მოახლოებული</h2></div>
          <CompetitionList items={upcoming} />
          {past.length > 0 && (
            <>
              <div className="head" style={{ marginTop: 90 }}><h2>გასული</h2></div>
              <CompetitionList items={past} />
            </>
          )}
        </div>
      </section>
    </>
  );
}
