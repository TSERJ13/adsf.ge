import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { groupSessions, participants, seminarDates } from "@/content/seminars";
import type { RegRow } from "@/lib/admin/studioReport";
import { tr } from "@/lib/i18n";
import { toSeminar } from "@/lib/seminars";
import { AdminBar, NoAccess, requireAdmin } from "../../../AdminShell";
import PrintButton from "../studio/PrintButton";

export const metadata: Metadata = { title: "შემაჯამებელი ანგარიში", robots: { index: false } };

// Categorical palette, fixed order; a studio keeps its colour by its place in the seminar's studio list.
const SERIES = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17", "#6a4ce2", "#ec4647"];
const OTHER = "#9aa0ac";

function Donut({ parts, total }: { parts: { label: string; value: number; color: string }[]; total: number }) {
  const R = 80, r = 52, C = 100;
  let a0 = -Math.PI / 2;
  const gap = 0.012; // ~2px gap between segments
  const pt = (rad: number, a: number) => [C + rad * Math.cos(a), C + rad * Math.sin(a)];
  return (
    <svg viewBox="0 0 200 200" className="donut" role="img" aria-label="მონაწილეები სტუდიების მიხედვით">
      {total === 0 && <circle cx={C} cy={C} r={(R + r) / 2} fill="none" stroke="#e4dccd" strokeWidth={R - r} />}
      {parts.filter((p) => p.value > 0).map((p) => {
        const sweep = (p.value / total) * Math.PI * 2;
        const s = a0 + (sweep < Math.PI * 2 ? gap : 0), e = a0 + sweep - (sweep < Math.PI * 2 ? gap : 0);
        a0 += sweep;
        if (sweep >= Math.PI * 2 - 1e-6) {
          return <circle key={p.label} cx={C} cy={C} r={(R + r) / 2} fill="none" stroke={p.color} strokeWidth={R - r}><title>{`${p.label}: ${p.value}`}</title></circle>;
        }
        const large = e - s > Math.PI ? 1 : 0;
        const [x1, y1] = pt(R, s), [x2, y2] = pt(R, e), [x3, y3] = pt(r, e), [x4, y4] = pt(r, s);
        return (
          <path key={p.label} fill={p.color} d={`M${x1} ${y1} A${R} ${R} 0 ${large} 1 ${x2} ${y2} L${x3} ${y3} A${r} ${r} 0 ${large} 0 ${x4} ${y4} Z`}>
            <title>{`${p.label}: ${p.value} (${Math.round((p.value / total) * 100)}%)`}</title>
          </path>
        );
      })}
      <text x={C} y={C - 2} textAnchor="middle" className="donut-n">{total}</text>
      <text x={C} y={C + 18} textAnchor="middle" className="donut-l">მონაწილე</text>
    </svg>
  );
}

export default async function SummaryReport({ params }: { params: Promise<{ id: string }> }) {
  const { supabase, user, isAdmin } = await requireAdmin();
  if (!isAdmin) return <NoAccess email={user?.email} />;
  const { id } = await params;
  const { data: semRow } = await supabase.from("adsf_seminars").select("*").eq("id", id).maybeSingle();
  if (!semRow) notFound();
  const sem = toSeminar(semRow, true);
  const { data } = await supabase.from("adsf_seminar_registrations").select("*").eq("seminar", sem.slug);
  const all = (data ?? []) as RegRow[];
  const active = all.filter((r) => r.status !== "cancelled");
  const price = sem.feePerPerson;
  const ppl = (rs: RegRow[]) => rs.reduce((n, r) => n + participants(r.kind), 0);

  const studios = sem.studios.map((name, i) => {
    const rs = active.filter((r) => r.studio === name);
    const due = ppl(rs) * price;
    const paid = ppl(rs.filter((r) => r.status === "paid")) * price;
    return { name, color: i < SERIES.length ? SERIES[i] : OTHER, regs: rs.length, people: ppl(rs), due, paid, left: due - paid };
  });
  const tot = studios.reduce((a, s) => ({ regs: a.regs + s.regs, people: a.people + s.people, due: a.due + s.due, paid: a.paid + s.paid }), { regs: 0, people: 0, due: 0, paid: 0 });
  const usedStudios = studios.filter((s) => s.people > 0).length;
  const paidPct = tot.due ? Math.round((tot.paid / tot.due) * 100) : 0;

  const first = (g: (typeof sem.groups)[number]) => g.sessions[0]?.time ?? "";
  const groups = [...sem.groups].sort((a, b) => first(a).localeCompare(first(b))).map((g) => ({
    label: tr(g.label, "ka"),
    times: groupSessions(g),
    people: ppl(active.filter((r) => r.group_id === g.id)),
  }));
  const maxG = Math.max(1, ...groups.map((g) => g.people));
  const cancelled = all.length - active.length;
  const now = new Date().toLocaleString("ka-GE", { timeZone: "Asia/Tbilisi", dateStyle: "long", timeStyle: "short" });

  return (
    <>
      <AdminBar email={user?.email} crumbs={[{ href: `/admin/seminars/${id}`, label: tr(sem.title, "ka") }, { label: "შემაჯამებელი ანგარიში" }]} />
      <section className="section admin sheet report">
        <div className="wrap">
          <div className="head">
            <div>
              <div className="label">შემაჯამებელი ანგარიში · {seminarDates(sem, "ka")}</div>
              <h2>{tr(sem.title, "ka")}</h2>
              <p className="muted report-date">
                მომზადდა: {now} · საფასური: {price} ₾ ერთ მონაწილეზე (წყვილი = 2 მონაწილე)
                {cancelled > 0 && ` · გაუქმებული (${cancelled}) ჯამებში არ ითვლება`}
              </p>
            </div>
            <div className="admin-actions no-print"><PrintButton /></div>
          </div>

          <div className="cards report-cards">
            <div><small>მონაწილეები</small><b>{tot.people}</b></div>
            <div><small>რეგისტრაციები</small><b>{tot.regs}</b></div>
            <div><small>სტუდიები</small><b>{usedStudios}</b></div>
            <div><small>მოსატანი სულ</small><b>{tot.due} ₾</b></div>
          </div>

          <div className="report-grid">
            <div className="report-box">
              <h3>მონაწილეები სტუდიების მიხედვით</h3>
              <div className="donut-wrap">
                <Donut total={tot.people} parts={studios.map((s) => ({ label: s.name, value: s.people, color: s.color }))} />
                <ul className="legend">
                  {studios.map((s) => (
                    <li key={s.name}>
                      <i style={{ background: s.color }} />
                      <span>{s.name}</span>
                      <b>{s.people}</b>
                      <em>{tot.people ? Math.round((s.people / tot.people) * 100) : 0}%</em>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="report-box">
              <h3>გადახდა</h3>
              <div className="paybar" role="img" aria-label={`გადახდილია ${paidPct}%`}>
                <span style={{ width: `${paidPct}%` }} />
              </div>
              <div className="paylegend">
                <div><i className="p" />გადახდილი <b>{tot.paid} ₾</b></div>
                <div><i className="l" />დარჩენილი <b>{tot.due - tot.paid} ₾</b></div>
                <div className="muted">შემოსულია {paidPct}%</div>
              </div>

              <h3 style={{ marginTop: 28 }}>მონაწილეები ჯგუფების მიხედვით</h3>
              <ul className="hbars">
                {groups.map((g) => (
                  <li key={g.label + g.times}>
                    <div className="hbar-label"><span>{g.label}</span><small>{g.times}</small></div>
                    <div className="hbar"><span style={{ width: `${(g.people / maxG) * 100}%` }} /></div>
                    <b>{g.people}</b>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <h3 className="report-h">სტუდიები</h3>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr><th>სტუდია</th><th className="num">რეგისტრაცია</th><th className="num">მონაწილე</th><th className="num">მოსატანი</th><th className="num">გადახდილი</th><th className="num">დარჩენილი</th></tr>
              </thead>
              <tbody>
                {studios.map((s) => (
                  <tr key={s.name}>
                    <td><i className="dot" style={{ background: s.color }} />{s.name}</td>
                    <td className="num">{s.regs}</td><td className="num">{s.people}</td>
                    <td className="num">{s.due} ₾</td><td className="num">{s.paid} ₾</td><td className="num">{s.left} ₾</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr><td>სულ</td><td className="num">{tot.regs}</td><td className="num">{tot.people}</td><td className="num">{tot.due} ₾</td><td className="num">{tot.paid} ₾</td><td className="num">{tot.due - tot.paid} ₾</td></tr>
              </tfoot>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
