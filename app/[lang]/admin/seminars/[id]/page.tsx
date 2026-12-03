import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { groupLabel, groupSessions, kindLabels, participants, seminarDates } from "@/content/seminars";
import { tr } from "@/lib/i18n";
import { toSeminar } from "@/lib/seminars";
import { deleteRegistration, setStatus, toggleRegistration } from "../../actions";
import CopyLink from "../CopyLink";
import { AdminBar, NoAccess, requireAdmin } from "../../AdminShell";

export const metadata: Metadata = { title: "ადმინი", robots: { index: false } };

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ studio?: string; group?: string; s?: string }>;
};

type Row = {
  id: string;
  created_at: string;
  studio: string;
  group_id: string;
  kind: string;
  p1_first: string;
  p1_last: string;
  p1_birth_year: number | null;
  p2_first: string | null;
  p2_last: string | null;
  p2_birth_year: number | null;
  email: string;
  phone: string | null;
  status: string;
};

const statusLabels: Record<string, string> = { new: "გადასახდელი", paid: "გადახდილი", cancelled: "გაუქმებული" };

export default async function SeminarDashboard({ params, searchParams }: Props) {
  const { supabase, user, isAdmin } = await requireAdmin();
  if (!isAdmin) return <NoAccess email={user?.email} />;

  const { id } = await params;
  const { data: semRow } = await supabase.from("adsf_seminars").select("*").eq("id", id).maybeSingle();
  if (!semRow) notFound();
  const sem = toSeminar(semRow, true);
  const price = sem.feePerPerson;
  const { studio, group, s } = await searchParams;

  const { data, error } = await supabase
    .from("adsf_seminar_registrations")
    .select("*")
    .eq("seminar", sem.slug)
    .order("created_at", { ascending: false });
  const all = (data ?? []) as Row[];
  const active = all.filter((r) => r.status !== "cancelled");

  // Summary per studio
  const byStudio = sem.studios.map((name) => {
    const rows = active.filter((r) => r.studio === name);
    const people = rows.reduce((n, r) => n + participants(r.kind), 0);
    const paidPeople = rows.filter((r) => r.status === "paid").reduce((n, r) => n + participants(r.kind), 0);
    return { name, regs: rows.length, people, due: people * price, paid: paidPeople * price };
  });
  const tot = byStudio.reduce(
    (a, b) => ({ regs: a.regs + b.regs, people: a.people + b.people, due: a.due + b.due, paid: a.paid + b.paid }),
    { regs: 0, people: 0, due: 0, paid: 0 },
  );

  // Participants per group × studio
  const cell = (g: string, st: string) =>
    active.filter((r) => r.group_id === g && r.studio === st).reduce((n, r) => n + participants(r.kind), 0);

  const rows = all.filter(
    (r) => (!studio || r.studio === studio) && (!group || r.group_id === group) && (!s || r.status === s),
  );

  const qs = (next: { studio?: string; group?: string; s?: string }) => {
    const p = new URLSearchParams();
    const v = { studio, group, s, ...next };
    for (const [k, val] of Object.entries(v)) if (val) p.set(k, val);
    const str = p.toString();
    return str ? `?${str}` : "";
  };

  return (
    <>
    <AdminBar email={user?.email} crumbs={[{ label: tr(sem.title, "ka") }]} />
    <section className="section admin">
      <div className="wrap">
        <div className="head">
          <div>
            <div className="label">{seminarDates(sem, "ka")}</div>
            <h2>{tr(sem.title, "ka")}</h2>
          </div>
          <div className="admin-actions">
            <form action={toggleRegistration}>
              <input type="hidden" name="id" value={sem.id} />
              <input type="hidden" name="open" value={sem.registrationOpen ? "0" : "1"} />
              <button className={`btn ${sem.registrationOpen ? "btn-light" : "btn-red"}`}>
                {sem.registrationOpen ? "რეგისტრაციის დახურვა" : "რეგისტრაციის გახსნა"}
              </button>
            </form>
            <Link href={`/admin/seminars/${sem.id}/payments`} className="btn btn-red">გადახდები</Link>
            <Link href={`/admin/seminars/${sem.id}/summary`} className="btn btn-light">შემაჯამებელი ანგარიში</Link>
            <Link href={`/admin/seminars/${sem.id}/schedule`} className="btn btn-light">საათობრივი განრიგი</Link>
            <Link href={`/admin/seminars/${sem.id}/edit`} className="btn btn-light">რედაქტირება</Link>
            <a className="link" href={`/admin/export?seminar=${encodeURIComponent(sem.slug)}${qs({}).replace("?", "&")}`}>CSV</a>
            <a className="link" href={`/seminars/${sem.slug}`} target="_blank">საიტზე ნახვა ↗</a>
          </div>
        </div>
        <p className={`badge ${sem.registrationOpen ? "on" : ""}`} style={{ marginTop: -24, marginBottom: 24 }}>
          {sem.registrationOpen ? "რეგისტრაცია ღიაა" : "რეგისტრაცია დახურულია"}
        </p>

        <div className="links-panel">
          <div>
            <small>საჯარო ბმული — რეგისტრაცია</small>
            <CopyLink url={`https://www.adsf.ge/seminars/${sem.slug}`} />
          </div>
          <div>
            <small>მონაწილეების სია</small>
            <CopyLink url={`https://www.adsf.ge/seminars/${sem.slug}/participants`} />
          </div>
        </div>

        {error && <div className="notice err">მონაცემები ვერ ჩაიტვირთა: {error.message}</div>}

        <div className="summary">
          <div className="cards">
            <div><small>რეგისტრაციები</small><b>{tot.regs}</b></div>
            <div><small>მონაწილეები</small><b>{tot.people}</b></div>
            <div><small>მოსატანი სულ</small><b>{tot.due} ₾</b></div>
            <div><small>გადახდილი</small><b>{tot.paid} ₾</b></div>
          </div>

          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr><th>სტუდია</th><th>ჩამოტვირთვა</th><th className="num">რეგისტრაცია</th><th className="num">მონაწილე</th><th className="num">მოსატანი</th><th className="num">გადახდილი</th><th className="num">დარჩენილი</th></tr>
              </thead>
              <tbody>
                {byStudio.map((b) => (
                  <tr key={b.name}>
                    <td><Link href={`/admin/seminars/${id}${qs({ studio: b.name })}`}>{b.name}</Link></td>
                    <td className="dl">
                      <Link href={`/admin/seminars/${id}/schedule?name=${encodeURIComponent(b.name)}`}>განრიგი</Link>
                      <Link href={`/admin/seminars/${id}/studio?name=${encodeURIComponent(b.name)}`}>სია / PDF</Link>
                      <a href={`/admin/export?seminar=${encodeURIComponent(sem.slug)}&studio=${encodeURIComponent(b.name)}&format=studio`}>Excel</a>
                    </td>
                    <td className="num">{b.regs}</td><td className="num">{b.people}</td>
                    <td className="num">{b.due} ₾</td><td className="num">{b.paid} ₾</td><td className="num">{b.due - b.paid} ₾</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr><td>სულ</td><td className="dl"><a href={`/admin/export?seminar=${encodeURIComponent(sem.slug)}`}>ყველა (Excel)</a></td><td className="num">{tot.regs}</td><td className="num">{tot.people}</td><td className="num">{tot.due} ₾</td><td className="num">{tot.paid} ₾</td><td className="num">{tot.due - tot.paid} ₾</td></tr>
              </tfoot>
            </table>
          </div>

          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>ჯგუფი (მონაწილეები)</th>
                  {sem.studios.map((st) => <th key={st} className="num">{st}</th>)}
                  <th className="num">სულ</th>
                </tr>
              </thead>
              <tbody>
                {sem.groups.map((g) => {
                  const counts = sem.studios.map((st) => cell(g.id, st));
                  return (
                    <tr key={g.id}>
                      <td><Link href={`/admin/seminars/${id}${qs({ group: g.id })}`}>{tr(g.label, "ka")}</Link><br /><small>{groupSessions(g)}</small></td>
                      {counts.map((c, i) => <td key={i} className="num">{c || ""}</td>)}
                      <td className="num"><b>{counts.reduce((a, b) => a + b, 0)}</b></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <h3 style={{ fontSize: 22, marginBottom: 18 }}>რეგისტრაციები</h3>
        <div className="filters">
          <Link href={`/admin/seminars/${id}${qs({ studio: undefined })}`} className={!studio ? "on" : ""}>ყველა სტუდია</Link>
          {sem.studios.map((st) => (
            <Link key={st} href={`/admin/seminars/${id}${qs({ studio: st })}`} className={studio === st ? "on" : ""}>{st}</Link>
          ))}
        </div>
        <div className="filters">
          <Link href={`/admin/seminars/${id}${qs({ group: undefined })}`} className={!group ? "on" : ""}>ყველა ჯგუფი</Link>
          {sem.groups.map((g) => (
            <Link key={g.id} href={`/admin/seminars/${id}${qs({ group: g.id })}`} className={group === g.id ? "on" : ""}>{tr(g.label, "ka").replace(/ \(.*\)/, "")} {groupSessions(g)}</Link>
          ))}
        </div>
        <div className="filters">
          <Link href={`/admin/seminars/${id}${qs({ s: undefined })}`} className={!s ? "on" : ""}>ყველა სტატუსი</Link>
          {Object.entries(statusLabels).map(([k, v]) => (
            <Link key={k} href={`/admin/seminars/${id}${qs({ s: k })}`} className={s === k ? "on" : ""}>{v}</Link>
          ))}
        </div>
        <p className="count">ნაჩვენებია: {rows.length}</p>

        {rows.length === 0 ? (
          <p className="empty">რეგისტრაციები არ არის.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr><th>თარიღი</th><th>სტუდია</th><th>ჯგუფი</th><th>მონაწილე(ები)</th><th>კონტაქტი</th><th className="num">თანხა</th><th>სტატუსი</th><th></th></tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className={`st-${r.status}`}>
                    <td>{r.created_at.slice(0, 16).replace("T", " ")}</td>
                    <td>{r.studio}</td>
                    <td>{groupLabel(sem, r.group_id)}<br /><small>{kindLabels.ka[r.kind]}</small></td>
                    <td>
                      {r.p1_first} {r.p1_last} {r.p1_birth_year && <small>({r.p1_birth_year})</small>}
                      {r.p2_first && (<><br />{r.p2_first} {r.p2_last} <small>({r.p2_birth_year})</small></>)}
                    </td>
                    <td><a href={`mailto:${r.email}`}><small>{r.email}</small></a>{r.phone && (<><br /><a href={`tel:${r.phone}`}><small>{r.phone}</small></a></>)}</td>
                    <td className="num">{participants(r.kind) * price} ₾</td>
                    <td>
                      <form action={setStatus} className="status">
                        <input type="hidden" name="id" value={r.id} />
                        <select name="status" defaultValue={r.status}>
                          {Object.entries(statusLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                        </select>
                        <button>შენახვა</button>
                      </form>
                    </td>
                    <td className="row-actions">
                      <Link
                        href={`/admin/seminars/${id}/registrations/${r.id}?back=${encodeURIComponent(`/admin/seminars/${id}${qs({})}`)}`}
                        className="edit"
                        title="რედაქტირება"
                      >
                        ✎
                      </Link>
                      <form action={deleteRegistration}>
                        <input type="hidden" name="id" value={r.id} />
                        <button className="del" title="წაშლა">✕</button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
    </>
  );
}
