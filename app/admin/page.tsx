import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCompetition, sortedCompetitions } from "@/content/competitions";
import { statusLabels } from "@/content/registration";
import { formatDate } from "@/lib/date";
import { getAdmin } from "@/lib/supabase/server";
import { deleteRegistration, setStatus, signOut } from "./actions";

export const metadata: Metadata = { title: "ადმინი", robots: { index: false } };

type Props = { searchParams: Promise<{ c?: string; s?: string }> };

type Registration = {
  id: string;
  created_at: string;
  competition_slug: string;
  partner1_name: string;
  partner1_birth: string;
  partner2_name: string | null;
  partner2_birth: string | null;
  club: string;
  coach: string;
  age_category: string;
  discipline: string;
  phone: string;
  email: string;
  note: string | null;
  status: string;
};

export default async function AdminPage({ searchParams }: Props) {
  const { supabase, user, isAdmin } = await getAdmin();
  if (!user) redirect("/admin/login");

  if (!isAdmin) {
    return (
      <section className="section">
        <div className="wrap">
          <p className="lead">ანგარიშს ({user.email}) ადმინის უფლება არ აქვს.</p>
          <form action={signOut} style={{ marginTop: 24 }}><button className="btn">გასვლა</button></form>
        </div>
      </section>
    );
  }

  const { c, s } = await searchParams;
  let query = supabase.from("adsf_registrations").select("*").order("created_at", { ascending: false });
  if (c) query = query.eq("competition_slug", c);
  if (s) query = query.eq("status", s);
  const { data, error } = await query;
  const rows = (data ?? []) as Registration[];

  const qs = (next: { c?: string; s?: string }) => {
    const p = new URLSearchParams();
    const cc = "c" in next ? next.c : c;
    const ss = "s" in next ? next.s : s;
    if (cc) p.set("c", cc);
    if (ss) p.set("s", ss);
    const str = p.toString();
    return str ? `?${str}` : "";
  };

  return (
    <section className="section admin">
      <div className="wrap">
        <div className="head">
          <div>
            <div className="label">ადმინისტრირება</div>
            <h2>რეგისტრაციები</h2>
          </div>
          <div className="cta" style={{ marginTop: 0 }}>
            <a className="link" href={`/admin/export${qs({})}`}>CSV ჩამოტვირთვა</a>
            <form action={signOut}><button className="link as-button">გასვლა ({user.email})</button></form>
          </div>
        </div>

        <div className="filters">
          <Link href={`/admin${qs({ c: undefined })}`} className={!c ? "on" : ""}>ყველა შეჯიბრება</Link>
          {sortedCompetitions().map((comp) => (
            <Link key={comp.slug} href={`/admin${qs({ c: comp.slug })}`} className={c === comp.slug ? "on" : ""}>
              {comp.title}
            </Link>
          ))}
        </div>
        <div className="filters">
          <Link href={`/admin${qs({ s: undefined })}`} className={!s ? "on" : ""}>ყველა სტატუსი</Link>
          {Object.entries(statusLabels).map(([k, v]) => (
            <Link key={k} href={`/admin${qs({ s: k })}`} className={s === k ? "on" : ""}>{v}</Link>
          ))}
        </div>

        {error && <div className="notice err">მონაცემები ვერ ჩაიტვირთა: {error.message}</div>}
        <p className="count">სულ: {rows.length}</p>

        {rows.length === 0 ? (
          <p className="empty">რეგისტრაციები არ არის.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>თარიღი</th><th>შეჯიბრება</th><th>სპორტსმენები</th><th>კლუბი / მწვრთნელი</th>
                  <th>კატეგორია</th><th>კონტაქტი</th><th>სტატუსი</th><th></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className={`st-${r.status}`}>
                    <td>{formatDate(r.created_at.slice(0, 10))}</td>
                    <td>{getCompetition(r.competition_slug)?.title ?? r.competition_slug}</td>
                    <td>
                      {r.partner1_name} <small>({r.partner1_birth})</small>
                      {r.partner2_name && (<><br />{r.partner2_name} <small>({r.partner2_birth})</small></>)}
                      {r.note && <div className="note">{r.note}</div>}
                    </td>
                    <td>{r.club}<br /><small>{r.coach}</small></td>
                    <td>{r.age_category}<br /><small>{r.discipline}</small></td>
                    <td><a href={`tel:${r.phone}`}>{r.phone}</a><br /><a href={`mailto:${r.email}`}><small>{r.email}</small></a></td>
                    <td>
                      <form action={setStatus} className="status">
                        <input type="hidden" name="id" value={r.id} />
                        <select name="status" defaultValue={r.status}>
                          {Object.entries(statusLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                        </select>
                        <button>შენახვა</button>
                      </form>
                    </td>
                    <td>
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
  );
}
