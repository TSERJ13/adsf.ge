"use client";

import { useState, useTransition } from "react";
import { setPaid } from "../../../actions";

export type PayRow = { id: string; names: string; sub: string; group: string; amount: number; paid: boolean };

export default function Checklist({ rows: initial }: { rows: PayRow[] }) {
  const [rows, setRows] = useState(initial);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [, start] = useTransition();

  const paidSum = rows.filter((r) => r.paid).reduce((n, r) => n + r.amount, 0);
  const total = rows.reduce((n, r) => n + r.amount, 0);
  const paidCount = rows.filter((r) => r.paid).length;

  const toggle = (r: PayRow) => {
    const next = !r.paid;
    setRows((rs) => rs.map((x) => (x.id === r.id ? { ...x, paid: next } : x)));
    setBusy(r.id);
    setError("");
    start(async () => {
      const res = await setPaid(r.id, next);
      if (!res.ok) {
        setRows((rs) => rs.map((x) => (x.id === r.id ? { ...x, paid: !next } : x)));
        setError("ვერ შეინახა — სცადეთ თავიდან.");
      }
      setBusy(null);
    });
  };

  return (
    <>
      <div className="pay-sum">
        <div><small>გადახდილი</small><b className="ok">{paidSum} ₾</b></div>
        <div><small>დარჩენილი</small><b className={total - paidSum > 0 ? "due" : "ok"}>{total - paidSum} ₾</b></div>
        <div><small>მოსატანი სულ</small><b>{total} ₾</b></div>
        <div><small>მონიშნული</small><b>{paidCount} / {rows.length}</b></div>
      </div>
      <div className="paybar"><span style={{ width: `${total ? (paidSum / total) * 100 : 0}%` }} /></div>
      {error && <div className="notice err" style={{ marginTop: 14 }}>{error}</div>}

      <ul className="paylist">
        {rows.map((r) => (
          <li key={r.id} className={r.paid ? "paid" : undefined}>
            <label>
              <input type="checkbox" checked={r.paid} onChange={() => toggle(r)} disabled={busy === r.id} />
              <span className="box" aria-hidden>✓</span>
              <span className="who">
                <b>{r.names}</b>
                <small>{r.sub}</small>
                <small>{r.group}</small>
              </span>
              <span className="amt">{r.amount} ₾</span>
            </label>
          </li>
        ))}
      </ul>
    </>
  );
}
