import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { RegRow } from "@/lib/admin/studioReport";
import { tr } from "@/lib/i18n";
import { toSeminar } from "@/lib/seminars";
import { AdminBar, NoAccess, requireAdmin } from "../../../../AdminShell";
import RegEditForm from "./RegEditForm";

export const metadata: Metadata = { title: "რეგისტრაციის რედაქტირება", robots: { index: false } };

type Props = { params: Promise<{ id: string; rid: string }>; searchParams: Promise<{ back?: string }> };

export default async function EditRegistration({ params, searchParams }: Props) {
  const { supabase, user, isAdmin } = await requireAdmin();
  if (!isAdmin) return <NoAccess email={user?.email} />;
  const { id, rid } = await params;
  const { back } = await searchParams;
  const { data: semRow } = await supabase.from("adsf_seminars").select("*").eq("id", id).maybeSingle();
  if (!semRow) notFound();
  const sem = toSeminar(semRow, true);
  const { data: reg } = await supabase.from("adsf_seminar_registrations").select("*").eq("id", rid).eq("seminar", sem.slug).maybeSingle();
  if (!reg) notFound();
  const backUrl = back && back.startsWith("/admin/") ? back : `/admin/seminars/${id}`;

  return (
    <>
      <AdminBar
        email={user?.email}
        crumbs={[{ href: backUrl, label: tr(sem.title, "ka") }, { label: "რეგისტრაციის რედაქტირება" }]}
      />
      <section className="section admin">
        <div className="wrap">
          <div className="head">
            <div>
              <div className="label">რეგისტრაციის რედაქტირება</div>
              <h2>{reg.p1_first} {reg.p1_last}{reg.p2_first ? ` / ${reg.p2_first} ${reg.p2_last}` : ""}</h2>
            </div>
          </div>
          <RegEditForm sem={sem} reg={reg as RegRow} back={backUrl} />
        </div>
      </section>
    </>
  );
}
