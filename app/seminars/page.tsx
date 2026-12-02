import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import { currentSeminar as s } from "@/content/seminars";
import SeminarForm from "./SeminarForm";
import Timetable from "./Timetable";

export const metadata: Metadata = { title: s.title, description: `${s.title} — განრიგი და რეგისტრაცია.` };

export default function SeminarsPage() {
  return (
    <>
      <PageHead label="სემინარი · რეგისტრაცია" title={s.title}>
        საფასური: {s.feePerPerson} ₾ ერთ მონაწილეზე.
      </PageHead>
      <section className="section sem">
        <div className="wrap sem-grid">
          <aside className="sem-side">
            <details className="tt-fold">
              <summary>განრიგი · {s.dates}</summary>
              <Timetable seminar={s} />
            </details>
          </aside>
          <div id="register">
            {s.registrationOpen ? <SeminarForm seminar={s} /> : <p className="lead">რეგისტრაცია დახურულია.</p>}
          </div>
        </div>
      </section>
    </>
  );
}
