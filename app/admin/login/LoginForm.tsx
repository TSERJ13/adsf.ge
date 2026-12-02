"use client";

import { useActionState } from "react";
import { signIn } from "../actions";

export default function LoginForm() {
  const [error, action, pending] = useActionState(signIn, null);
  return (
    <form action={action} className="form narrow">
      <label>ელ-ფოსტა<input name="email" type="email" required autoComplete="username" /></label>
      <label>პაროლი<input name="password" type="password" required autoComplete="current-password" /></label>
      {error && <div className="notice err">{error}</div>}
      <button className="btn" disabled={pending}>{pending ? "…" : "შესვლა"}</button>
    </form>
  );
}
