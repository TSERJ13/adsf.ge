import type { Metadata } from "next";
import { AdminBar, NoAccess, requireAdmin } from "../../AdminShell";
import SeminarForm from "../SeminarForm";

export const metadata: Metadata = { title: "ახალი სემინარი", robots: { index: false } };

export default async function NewSeminar() {
  const { supabase, user, isAdmin } = await requireAdmin();
  if (!isAdmin) return <NoAccess email={user?.email} />;
  // Start from the studios of the most recent seminar.
  const { data } = await supabase.from("adsf_seminars").select("studios").order("start_date", { ascending: false }).limit(1);
  return (
    <>
      <AdminBar email={user?.email} crumbs={[{ label: "ახალი სემინარი" }]} />
      <section className="section admin">
        <div className="wrap">
          <div className="head"><div><div className="label">ადმინისტრირება</div><h2>ახალი სემინარი</h2></div></div>
          <SeminarForm defaultStudios={data?.[0]?.studios ?? []} />
        </div>
      </section>
    </>
  );
}
