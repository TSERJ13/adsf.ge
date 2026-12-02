import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "ადმინი", robots: { index: false } };

export default function LoginPage() {
  return (
    <>
      <PageHead label="ადმინისტრირება" title="შესვლა" />
      <section className="section">
        <div className="wrap">
          <LoginForm />
        </div>
      </section>
    </>
  );
}
