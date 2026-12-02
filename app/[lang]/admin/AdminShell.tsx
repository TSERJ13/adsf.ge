import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/supabase/server";
import { signOut } from "./actions";

/** Loads the signed-in admin; shows a "no access" page for non-admins. */
export async function requireAdmin() {
  const ctx = await getAdmin();
  if (!ctx.user) redirect("/admin/login");
  return ctx;
}

export function NoAccess({ email }: { email?: string }) {
  return (
    <section className="section">
      <div className="wrap">
        <p className="lead">ანგარიშს ({email}) ადმინის უფლება არ აქვს.</p>
        <form action={signOut} style={{ marginTop: 24 }}><button className="btn">გასვლა</button></form>
      </div>
    </section>
  );
}

export function AdminBar({ email, crumbs }: { email?: string; crumbs?: { href?: string; label: string }[] }) {
  return (
    <div className="admin-bar">
      <div className="wrap">
        <nav className="crumbs">
          <Link href="/admin">ადმინი</Link>
          {crumbs?.map((c, i) => (
            <span key={i}>
              <i>/</i>
              {c.href ? <Link href={c.href}>{c.label}</Link> : <b>{c.label}</b>}
            </span>
          ))}
        </nav>
        <form action={signOut}><button className="link as-button">გასვლა ({email})</button></form>
      </div>
    </div>
  );
}
