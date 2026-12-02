"use client";

import { deleteSeminar } from "../actions";

export default function DeleteSeminar({ id, regCount }: { id: string; regCount: number }) {
  return (
    <form
      action={deleteSeminar}
      onSubmit={(e) => {
        const msg = regCount
          ? `სემინარი და მისი ${regCount} რეგისტრაცია სამუდამოდ წაიშლება. გავაგრძელოთ?`
          : "სემინარი სამუდამოდ წაიშლება. გავაგრძელოთ?";
        if (!confirm(msg)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button className="btn btn-danger">სემინარის წაშლა</button>
    </form>
  );
}
