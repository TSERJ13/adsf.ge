import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "ფედერაცია" };

// TODO: ჩაანაცვლეთ ფედერაციის რეალური ისტორიით, გამგეობით და დოკუმენტებით.
export default function FederationPage() {
  return (
    <>
      <PageHead label="ფედერაციის შესახებ" title="ფედერაცია">
        {site.name}
      </PageHead>
      <section className="section">
        <div className="wrap">
          <div className="prose">
            <p>
              ფედერაცია აერთიანებს აჭარის სპორტული ცეკვების კლუბებს, მწვრთნელებს, მსაჯებს და
              სპორტსმენებს. ჩვენი მიზანია სპორტული ცეკვის განვითარება რეგიონში და ახალგაზრდა
              სპორტსმენების მომზადება ეროვნული და საერთაშორისო შეჯიბრებებისთვის.
            </p>
            <h2>მიზნები</h2>
            <p>
              შეჯიბრებების ორგანიზება, მწვრთნელთა და მსაჯთა განათლება, კლუბების მხარდაჭერა და
              თანამშრომლობა საქართველოს ეროვნულ ფედერაციასთან (GNDSF).
            </p>
            <h2>გამგეობა</h2>
            <p>ინფორმაცია მალე დაემატება.</p>
            <h2>დოკუმენტები</h2>
            <p>წესდება, რეგლამენტები და სხვა დოკუმენტები მალე დაემატება.</p>
          </div>
        </div>
      </section>
    </>
  );
}
