"use client";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SEO } from "@/components/SEO";

export default function Impressum() {
  return (
    <>
      <SEO
        title="Impressum"
        description="Impressum und rechtliche Angaben von DesignerFinder gemäß § 5 ECG und § 25 Mediengesetz."
        noIndex
      />
      <Header />
      <main className="container max-w-3xl py-16 space-y-10">
        <h1 className="font-display text-3xl font-bold">Impressum</h1>

        <p className="text-sm text-muted-foreground">
          Angaben gemäß § 5 ECG und § 25 Mediengesetz
        </p>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold">Diensteanbieter und Medieninhaber</h2>
          <p>
            Philipp Kochman<br />
            Werbeagentur<br />
            1090 Wien<br />
            Österreich
          </p>
          <p>
            E-Mail:{" "}
            <a href="mailto:support@designer-finder.com" className="text-primary hover:underline">
              support@designer-finder.com
            </a>
          </p>
          <p>
            Website:{" "}
            <a
              href="https://designer-finder.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              https://designer-finder.com
            </a>
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold">Unternehmensgegenstand</h2>
          <p>
            Betrieb einer Online-Plattform zur Präsentation und Vermittlung von
            Design-Dienstleistungen sowie zur Vernetzung von selbstständigen Designern
            und Auftraggebern.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold">Kammerzugehörigkeit</h2>
          <p>
            Mitglied der Wirtschaftskammer Wien<br />
            Fachgruppe Werbung und Marktkommunikation
          </p>
          <p>
            Anwendbare Rechtsvorschriften: Gewerbeordnung (GewO)<br />
            Einsehbar unter:{" "}
            <a
              href="https://www.ris.bka.gv.at"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              https://www.ris.bka.gv.at
            </a>
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold">Redaktionelle Verantwortung</h2>
          <p>
            Für den Inhalt verantwortlich:<br />
            Philipp Kochman<br />
            1090 Wien<br />
            Österreich
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold">Haftung für Inhalte</h2>
          <p>
            Die Inhalte dieser Website wurden mit größtmöglicher Sorgfalt erstellt. Für die
            Richtigkeit, Vollständigkeit und Aktualität der Inhalte wird jedoch keine Gewähr
            übernommen.
          </p>
          <p>
            DesignerFinder fungiert als Vermittlungs- und Präsentationsplattform. Für Inhalte,
            Angaben oder Leistungen der registrierten Designer übernimmt der Betreiber keine
            Haftung.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold">Haftung für Links</h2>
          <p>
            Diese Website enthält Links zu externen Websites Dritter, auf deren Inhalte kein
            Einfluss besteht. Für diese fremden Inhalte wird keine Gewähr übernommen. Für die
            Inhalte der verlinkten Seiten ist stets der jeweilige Anbieter verantwortlich.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold">Urheberrecht</h2>
          <p>
            Die durch den Betreiber erstellten Inhalte und Werke auf dieser Website unterliegen
            dem österreichischen Urheberrecht. Beiträge Dritter sind als solche gekennzeichnet.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold">Online-Streitbeilegung</h2>
          <p>
            Verbraucher haben die Möglichkeit, Beschwerden an die
            Online-Streitbeilegungsplattform der EU zu richten:{" "}
            <a
              href="https://ec.europa.eu/consumers/odr/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              https://ec.europa.eu/consumers/odr/
            </a>
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}
