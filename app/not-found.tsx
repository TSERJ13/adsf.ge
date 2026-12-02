import Link from "next/link";
import PageHead from "@/components/PageHead";

export default function NotFound() {
  return (
    <>
      <PageHead label="404" title="გვერდი ვერ მოიძებნა" />
      <section className="section">
        <div className="wrap">
          <Link href="/" className="btn">მთავარზე დაბრუნება</Link>
        </div>
      </section>
    </>
  );
}
