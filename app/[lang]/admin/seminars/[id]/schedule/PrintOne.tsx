"use client";

/** Print (or save as PDF) just one studio's page; the PDF is named after the studio. */
export default function PrintOne({ target, title }: { target: string; title: string }) {
  return (
    <button
      type="button"
      className="btn btn-light btn-sm"
      onClick={() => {
        const el = document.getElementById(target);
        if (!el) return;
        const oldTitle = document.title;
        document.title = title;
        document.body.classList.add("print-one");
        el.classList.add("print-me");
        const done = () => {
          document.body.classList.remove("print-one");
          el.classList.remove("print-me");
          document.title = oldTitle;
          window.removeEventListener("afterprint", done);
        };
        window.addEventListener("afterprint", done);
        window.print();
      }}
    >
      PDF / ბეჭდვა
    </button>
  );
}
