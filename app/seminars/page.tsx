import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import { currentSeminar as s } from "@/content/seminars";
import SeminarForm from "./SeminarForm";

export const metadata: Metadata = { title: s.title, description: `${s.title} — განრიგი და რეგისტრაცია.` };

export default function SeminarsPage() {
  return (
    <>
      <PageHead label="სემინარი" title={s.title}>
        {s.dates}. საფასური: {s.feePerPerson} ₾ ერთ მონაწილეზე.
      </PageHead>
      <section className="section">
        <div className="wrap">
          <div className="head"><div><div className="label">განრიგი</div><h2>ჯგუფები</h2></div></div>
          <div className="list schedule">
            {s.groups.map((g) => (
              <div key={g.id} className="row">
                <div className="d">{g.time}</div>
                <h4>{g.label}</h4>
                <div className="pl">{g.coach}</div>
                <div />
              </div>
            ))}
          </div>
          {s.notes.map((n) => <p key={n} className="small-note">{n}</p>)}

          <div id="register" style={{ marginTop: 80 }}>
            <div className="label">ონლაინ რეგისტრაცია</div>
            <h2 style={{ marginBottom: 32 }}>რეგისტრაცია</h2>
            {s.registrationOpen ? <SeminarForm seminar={s} /> : <p className="lead">რეგისტრაცია დახურულია.</p>}
          </div>
        </div>
      </section>
    </>
  );
}
