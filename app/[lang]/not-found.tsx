"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import PageHead from "@/components/PageHead";
import { getDict } from "@/lib/dict";
import { href, splitPath } from "@/lib/i18n";

export default function NotFound() {
  const { lang } = splitPath(usePathname());
  const t = getDict(lang);
  return (
    <>
      <PageHead label="404" title={t.notFound} />
      <section className="section">
        <div className="wrap">
          <Link href={href(lang, "/")} className="btn">{t.backHome}</Link>
        </div>
      </section>
    </>
  );
}
