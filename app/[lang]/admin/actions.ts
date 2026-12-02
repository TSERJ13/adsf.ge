"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient, getAdmin } from "@/lib/supabase/server";

export async function signIn(_prev: string | null, form: FormData): Promise<string | null> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: String(form.get("email") ?? "").trim(),
    password: String(form.get("password") ?? ""),
  });
  if (error) return "ელ-ფოსტა ან პაროლი არასწორია.";
  redirect("/admin");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export async function setStatus(form: FormData) {
  const { supabase, isAdmin } = await getAdmin();
  if (!isAdmin) return;
  const id = String(form.get("id") ?? "");
  const status = String(form.get("status") ?? "");
  if (!["new", "paid", "cancelled"].includes(status)) return;
  await supabase.from("adsf_seminar_registrations").update({ status }).eq("id", id);
  revalidatePath("/admin");
}

export async function deleteRegistration(form: FormData) {
  const { supabase, isAdmin } = await getAdmin();
  if (!isAdmin) return;
  await supabase.from("adsf_seminar_registrations").delete().eq("id", String(form.get("id") ?? ""));
  revalidatePath("/admin");
}
