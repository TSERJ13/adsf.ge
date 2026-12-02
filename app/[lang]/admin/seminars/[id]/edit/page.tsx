import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { tr } from "@/lib/i18n";
import { toSeminar } from "@/lib/seminars";
import { AdminBar, NoAccess, requireAdmin } from "../../../AdminShell";
import DeleteSeminar from "../../DeleteSeminar";
import SeminarForm from "../../SeminarForm";

export const metadata: Metadata = { title: "რედაქტირება", robots: { index: false } };

export default async function EditSeminar({ params }: { params: Promise<{ id: string }> }) {
  const { supabase, user, isAdmin } = await requireAdmin();
  if (!isAdmin) return <NoAccess email={user?.email} />;
  const { id } = await params;
  const { data } = await supabase.from("adsf_seminars").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const sem = toSeminar(data, true);
  const { count } = await supabase.from("adsf_seminar_registrations").select("id", { count: "exact", head: true }).eq("seminar", sem.slug);

  return (
    <>
      <AdminBar
        email={user?.email}
        crumbs={[{ href: `/admin/seminars/${id}`, label: tr(sem.title, "ka") }, { label: "რედაქტირება" }]}
      />
      <section className="section admin">
        <div className="wrap">
          <div className="head"><div><div className="label">რედაქტირება</div><h2>{tr(sem.title, "ka")}</h2></div></div>
          <SeminarForm seminar={sem} defaultStudios={sem.studios} />
          <div className="danger-zone">
            <div>
              <b>სემინარის წაშლა</b>
              <p>წაიშლება სემინარი და მისი ყველა რეგისტრაცია ({count ?? 0}).</p>
            </div>
            <DeleteSeminar id={sem.id} regCount={count ?? 0} />
          </div>
        </div>
      </section>
    </>
  );
}
