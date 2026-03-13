"use client";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SEO } from "@/components/SEO";

export default function AGB() {
  return (
    <>
      <SEO
        title="Allgemeine Geschäftsbedingungen"
        description="Allgemeine Geschäftsbedingungen (AGB) der Plattform DesignerFinder für registrierte Designer."
        noIndex
      />
      <Header />
      <main className="container max-w-3xl py-16 space-y-10">
        <h1 className="font-display text-3xl font-bold">
          Allgemeine Geschäftsbedingungen
        </h1>
        <p className="text-sm text-muted-foreground">
          DesignerFinder – Stand: 28. Februar 2026
        </p>

        {/* 1 */}
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold">
            1. Betreiber und Geltungsbereich
          </h2>
          <p>
            1.1 Betreiber der Plattform „DesignerFinder" ist:
          </p>
          <p>
            Philipp Kochman, Werbeagentur<br />
            Inhaber: Philipp Kochman<br />
            1090 Wien, Österreich<br />
            E-Mail:{" "}
            <a href="mailto:support@designer-finder.com" className="text-primary hover:underline">
              support@designer-finder.com
            </a>
          </p>
          <p>
            1.2 Diese Allgemeinen Geschäftsbedingungen (AGB) regeln die Nutzung der
            Online-Plattform durch registrierte Designer.
          </p>
          <p>
            1.3 Die Plattform richtet sich ausschließlich an Unternehmer im Sinne des
            § 1 UGB. Ein Vertragsabschluss mit Verbrauchern ist ausgeschlossen.
          </p>
        </section>

        {/* 2 */}
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold">
            2. Leistungsbeschreibung
          </h2>
          <p>
            2.1 DesignerFinder ist eine Online-Plattform zur Präsentation
            selbstständig tätiger Designer.
          </p>
          <p>2.2 Die Plattform ermöglicht:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Erstellung eines Designerprofils</li>
            <li>Veröffentlichung von Portfolio-Inhalten</li>
            <li>Empfang von Kontaktanfragen über ein Kontaktformular</li>
            <li>
              Abschluss eines optionalen kostenpflichtigen Abonnements (z.&nbsp;B.
              „Plus", „Studio" oder „Agency")
            </li>
          </ul>
          <p>
            2.3 DesignerFinder ist nicht Vertragspartei von Verträgen zwischen
            Designern und deren Kunden. Verträge kommen ausschließlich direkt
            zwischen diesen zustande.
          </p>
        </section>

        {/* 3 */}
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold">
            3. Registrierung und Unternehmereigenschaft
          </h2>
          <p>3.1 Die Registrierung erfolgt über:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Google-Login oder</li>
            <li>E-Mail-Adresse mit Verifizierungslink.</li>
          </ul>
          <p>
            3.2 Mit Abschluss der Registrierung kommt ein Nutzungsvertrag zustande.
          </p>
          <p>
            3.3 Voraussetzung für die Registrierung ist die
            Unternehmereigenschaft. Der Designer bestätigt bei Registrierung
            ausdrücklich:
          </p>
          <ul className="list-disc pl-6 space-y-1">
            <li>
              dass er als Unternehmer im Sinne des § 1 UGB handelt,
            </li>
            <li>dass er seine Tätigkeit selbstständig ausübt,</li>
            <li>
              dass er für die Einhaltung aller gewerbe-, steuer- und
              berufsrechtlichen Vorschriften selbst verantwortlich ist.
            </li>
          </ul>
          <p>
            3.4 Der Betreiber ist nicht verpflichtet, die Unternehmereigenschaft
            oder sonstige Angaben des Designers zu überprüfen.
          </p>
          <p>
            3.5 Falschangaben berechtigen den Betreiber zur sofortigen Sperrung
            oder Löschung des Profils.
          </p>
        </section>

        {/* 4 */}
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold">
            4. Redaktionelle Prüfung und Freischaltung
          </h2>
          <p>
            4.1 Profile werden vor Veröffentlichung redaktionell geprüft.
          </p>
          <p>
            4.2 Es besteht kein Anspruch auf Freischaltung oder
            Veröffentlichung.
          </p>
          <p>
            4.3 Der Betreiber ist berechtigt, Profile oder einzelne Inhalte ohne
            Angabe von Gründen abzulehnen, zu entfernen oder zu sperren.
          </p>
        </section>

        {/* 5 */}
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold">
            5. Kontaktanfragen
          </h2>
          <p>
            5.1 Kunden können über ein Kontaktformular Anfragen an Designer
            senden.
          </p>
          <p>
            5.2 Die Anfragen werden im Dashboard des Designers angezeigt und
            zusätzlich an die vom Designer hinterlegte E-Mail-Adresse
            übermittelt.
          </p>
          <p>5.3 Der Betreiber übernimmt keine Haftung für:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>das Zustandekommen von Verträgen,</li>
            <li>die Qualität der Leistungen,</li>
            <li>Zahlungsausfälle oder Vertragsstörungen,</li>
            <li>sonstige Handlungen von Designern oder Kunden.</li>
          </ul>
        </section>

        {/* 6 */}
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold">
            6. Kostenpflichtige Abonnements
          </h2>
          <p>
            6.1 Designer können ein kostenpflichtiges Abonnement (z.&nbsp;B.
            „Plus", „Studio" oder „Agency") abschließen.
          </p>
          <p>
            6.2 Die aktuellen Preise sind auf der Preisseite der Plattform
            einsehbar. Die Zahlungsabwicklung erfolgt über den externen
            Zahlungsdienstleister Stripe.
          </p>
          <p>
            6.3 Sofern die Kleinunternehmerregelung gemäß § 6 Abs 1 Z 27 UStG
            angewendet wird, wird keine Umsatzsteuer ausgewiesen.
          </p>
          <p>6.4 Das Abonnement:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>
              verlängert sich automatisch um jeweils einen weiteren Monat,
            </li>
            <li>ist jederzeit kündbar,</li>
            <li>
              bleibt bis zum Ende der bereits bezahlten Abrechnungsperiode
              aktiv.
            </li>
          </ul>
          <p>
            6.5 Eine anteilige Rückerstattung bereits geleisteter Zahlungen
            erfolgt nicht.
          </p>
          <p>
            6.6 Der Betreiber ist berechtigt, Preise angemessen anzupassen.
            Preisänderungen werden mindestens 30 Tage vor Inkrafttreten
            bekanntgegeben.
          </p>
        </section>

        {/* 7 */}
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold">
            7. Ranking, Darstellung und Sichtbarkeit (P2B-Transparenz)
          </h2>
          <p>
            7.1 Die Anzeige der Designerprofile erfolgt grundsätzlich in
            zufälliger Reihenfolge („Rotation"). Bei jedem Seitenaufruf kann
            eine neue zufällige Reihenfolge generiert werden.
          </p>
          <p>
            7.2 Profile mit aktivem kostenpflichtigen Abonnement werden
            gegenüber Profilen ohne Abonnement bevorzugt angezeigt. Die
            Bevorzugung besteht darin, dass zahlende Profile innerhalb der
            Ergebnisliste vor Profilen ohne Abonnement dargestellt werden.
            Innerhalb der jeweiligen Gruppe erfolgt die Reihenfolge zufällig.
          </p>
          <p>
            7.3 Nutzer können die Anzeige durch Filterfunktionen einschränken.
            Die Darstellung richtet sich ausschließlich nach den gewählten
            Filterkriterien. Relevante Filterparameter sind insbesondere:
          </p>
          <ul className="list-disc pl-6 space-y-1">
            <li>
              vom Designer gewählte Branchen-Zuordnungen (z.&nbsp;B.
              Verknüpfung von Portfolio-Bildern mit bestimmten Branchen),
            </li>
            <li>
              vom Designer angegebene Preiskategorien (z.&nbsp;B.
              €-Kennzeichnung),
            </li>
            <li>
              sonstige im Profil hinterlegte Auswahlmerkmale.
            </li>
          </ul>
          <p>
            7.4 Es werden ausschließlich jene Profile angezeigt, die die
            jeweils gewählten Filterkriterien erfüllen.
          </p>
          <p>
            7.5 Ein Anspruch auf eine bestimmte Platzierung, Sichtbarkeit oder
            Reichweite besteht nicht.
          </p>
          <p>
            7.6 Der Betreiber behält sich vor, die Gewichtung oder
            Funktionsweise der dargestellten Rankingparameter jederzeit zu
            ändern.
          </p>
        </section>

        {/* 8 */}
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold">
            8. Pflichten der Designer
          </h2>
          <p>Designer verpflichten sich insbesondere:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>keine rechtswidrigen Inhalte hochzuladen,</li>
            <li>
              keine Urheber-, Marken- oder Persönlichkeitsrechte Dritter zu
              verletzen,
            </li>
            <li>keine irreführenden oder falschen Angaben zu machen,</li>
            <li>
              keine diskriminierenden oder sittenwidrigen Inhalte zu
              veröffentlichen.
            </li>
          </ul>
        </section>

        {/* 9 */}
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold">
            9. Nutzungsrechte an Inhalten
          </h2>
          <p>
            9.1 Der Designer räumt dem Betreiber ein einfaches,
            nicht-exklusives, zeitlich auf die Vertragsdauer beschränktes Recht
            ein, die hochgeladenen Inhalte auf der Plattform öffentlich
            zugänglich zu machen.
          </p>
          <p>
            9.2 Der Designer bleibt Inhaber sämtlicher Rechte an seinen
            Inhalten.
          </p>
          <p>
            9.3 Der Betreiber ist berechtigt, Inhalte zur Bewerbung der
            Plattform zu verwenden, sofern keine berechtigten Interessen des
            Designers entgegenstehen.
          </p>
        </section>

        {/* 10 */}
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold">10. Haftung</h2>
          <p>
            10.1 Der Betreiber haftet ausschließlich für Schäden, die
            vorsätzlich oder grob fahrlässig verursacht wurden.
          </p>
          <p>
            10.2 Bei leichter Fahrlässigkeit haftet der Betreiber nur bei
            Verletzung wesentlicher Vertragspflichten.
          </p>
          <p>
            10.3 Die Haftung für entgangenen Gewinn ist ausgeschlossen.
          </p>
          <p>
            10.4 Die Haftungsbeschränkungen gelten nicht für Personenschäden
            oder zwingende gesetzliche Haftungsbestimmungen.
          </p>
        </section>

        {/* 11 */}
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold">
            11. Vertragsdauer und Kündigung
          </h2>
          <p>
            11.1 Der kostenlose Nutzungsvertrag kann von beiden Parteien
            jederzeit beendet werden.
          </p>
          <p>
            11.2 Bei Beendigung wird das Profil deaktiviert oder gelöscht.
          </p>
          <p>
            11.3 Bereits bezahlte Abonnements bleiben bis zum Ende der
            jeweiligen Abrechnungsperiode aktiv.
          </p>
        </section>

        {/* 12 */}
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold">
            12. Datenschutz
          </h2>
          <p>
            Die Erhebung und Verarbeitung personenbezogener Daten erfolgt gemäß
            der Datenschutz-Grundverordnung (DSGVO) und dem österreichischen
            Datenschutzgesetz (DSG). Nähere Informationen finden sich in der
            Datenschutzerklärung.
          </p>
        </section>

        {/* 13 */}
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold">
            13. Änderungen der AGB
          </h2>
          <p>
            13.1 Der Betreiber ist berechtigt, diese AGB zu ändern.
          </p>
          <p>
            13.2 Änderungen werden per E-Mail bekanntgegeben.
          </p>
          <p>
            13.3 Widerspricht der Designer nicht innerhalb von 14 Tagen nach
            Mitteilung, gelten die Änderungen als akzeptiert.
          </p>
        </section>

        {/* 14 */}
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold">
            14. Anwendbares Recht und Gerichtsstand
          </h2>
          <p>
            14.1 Es gilt österreichisches Recht unter Ausschluss des
            UN-Kaufrechts.
          </p>
          <p>
            14.2 Gerichtsstand für Unternehmer ist Wien, Österreich.
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}
