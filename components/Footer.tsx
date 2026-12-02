import Image from "next/image";
import Link from "next/link";
import { site } from "@/content/site";

export default function Footer() {
  return (
    <>
      <div className="stripe" />
      <footer className="footer">
        <div className="wrap">
          <Link href="/" className="brand">
            <Image src="/logo-sm.png" alt="" width={180} height={112} />
            <span>
              © {new Date().getFullYear()} {site.nameShort}
            </span>
          </Link>
          <div className="f">
            <a href={site.social.facebook} target="_blank" rel="noreferrer">Facebook</a>
            <a href={site.social.instagram} target="_blank" rel="noreferrer">Instagram</a>
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </div>
        </div>
      </footer>
    </>
  );
}
