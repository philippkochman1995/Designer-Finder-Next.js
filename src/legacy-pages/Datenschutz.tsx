"use client";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SEO } from "@/components/SEO";

export default function Datenschutz() {
  return (
    <>
      <SEO
        title="Datenschutzerklärung"
        description="Datenschutzerklärung von DesignerFinder gemäß DSGVO. Informationen zur Verarbeitung personenbezogener Daten."
        noIndex
      />
      <Header />
      <main className="container max-w-3xl py-16 space-y-10">
        <h1 className="font-display text-3xl font-bold">Datenschutzerklärung</h1>

        <p className="text-sm text-muted-foreground">Stand: 28. Februar 2026</p>

        {/* 1. Verantwortlicher */}
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold">1. Verantwortlicher</h2>
          <p>
            Philipp Kochman<br />
            Werbeagentur<br />
            1090 Wien, Österreich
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

        {/* 2. Grundlagen */}
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold">2. Grundlagen der Datenverarbeitung</h2>
          <p>
            Wir verarbeiten personenbezogene Daten im Einklang mit der Europäischen
            Datenschutz-Grundverordnung (DSGVO) und dem österreichischen Datenschutzgesetz (DSG).
            Die Verarbeitung erfolgt auf Basis folgender Rechtsgrundlagen:
          </p>
          <ul className="list-disc pl-6 space-y-1">
            <li><strong>Art. 6 Abs. 1 lit. a DSGVO</strong> – Einwilligung (z.&nbsp;B. bei der Registrierung)</li>
            <li><strong>Art. 6 Abs. 1 lit. b DSGVO</strong> – Vertragserfüllung (z.&nbsp;B. Bereitstellung der Plattform, Abonnements)</li>
            <li><strong>Art. 6 Abs. 1 lit. f DSGVO</strong> – Berechtigtes Interesse (z.&nbsp;B. Plattformsicherheit, interne Analyse)</li>
          </ul>
        </section>

        {/* 3. Registrierung */}
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold">3. Registrierung und Nutzerkonto</h2>
          <p>Bei der Registrierung erheben wir folgende Daten:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li><strong>E-Mail-Registrierung:</strong> E-Mail-Adresse, vollständiger Name</li>
            <li><strong>Google-Login:</strong> Name, E-Mail-Adresse und Profilbild (von Google bereitgestellt)</li>
          </ul>
          <p>
            Diese Daten werden zur Erstellung und Verwaltung Ihres Nutzerkontos verwendet.
            Die Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO (Vertragserfüllung).
          </p>
          <p>
            Bei der Registrierung via Google werden Daten von Google Ireland Limited,
            Gordon House, Barrow Street, Dublin 4, Irland, übermittelt. Es gelten die{" "}
            <a
              href="https://policies.google.com/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              Datenschutzbestimmungen von Google
            </a>.
          </p>
        </section>

        {/* 4. Designerprofil */}
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold">4. Designerprofil-Daten</h2>
          <p>
            Designer:innen, die ein Profil erstellen, stellen folgende Daten öffentlich zur Verfügung:
          </p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Vollständiger Name und Profilbild</li>
            <li>Geschäftsadresse (Straße, PLZ, Ort, Bundesland)</li>
            <li>Beruf, Berufserfahrung, Kurzbeschreibung und Bio</li>
            <li>Portfolio-Bilder mit Titel und Branchenzuordnung</li>
            <li>Website-URL</li>
          </ul>
          <p>
            Diese Daten sind bewusst öffentlich einsehbar, da sie der geschäftlichen Präsentation
            und lokalen Auffindbarkeit dienen. Die Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO
            (Vertragserfüllung) in Verbindung mit der Einwilligung bei Profilerstellung.
          </p>
        </section>

        {/* 5. Kontaktanfragen */}
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold">5. Kontaktanfragen</h2>
          <p>
            Wenn Kund:innen über die Plattform eine Kontaktanfrage an Designer:innen senden,
            werden folgende Daten verarbeitet:
          </p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Name des Absenders</li>
            <li>E-Mail-Adresse des Absenders</li>
            <li>Nachrichteninhalt</li>
          </ul>
          <p>
            Die Daten werden an die jeweilige Designer:in weitergeleitet und im System gespeichert.
            Die Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO (vorvertragliche Maßnahmen).
          </p>
        </section>

        {/* 6. Zahlungsdaten */}
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold">6. Zahlungsdaten</h2>
          <p>
            Für kostenpflichtige Mitgliedschaften nutzen wir den Zahlungsdienstleister{" "}
            <strong>Stripe, Inc.</strong> (354 Oyster Point Blvd, South San Francisco, CA 94080, USA).
          </p>
          <p>
            Stripe verarbeitet Zahlungsdaten (Kreditkartendaten, Bankverbindungen) direkt.
            Wir selbst speichern <strong>keine Kreditkarten- oder Bankdaten</strong> – lediglich
            die Stripe-Kunden-ID und den Abonnementstatus.
          </p>
          <p>
            Stripe ist nach dem EU-U.S. Data Privacy Framework zertifiziert. Weitere Informationen:{" "}
            <a
              href="https://stripe.com/at/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              Datenschutzerklärung von Stripe
            </a>.
          </p>
          <p>Die Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO (Vertragserfüllung).</p>
        </section>

        {/* 7. E-Mail-Versand */}
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold">7. E-Mail-Versand</h2>
          <p>
            Für den Versand transaktionaler E-Mails (Registrierungsbestätigung, Passwort-Zurücksetzen,
            Kontaktanfragen-Benachrichtigungen, wöchentliche Statistiken) nutzen wir den Dienst{" "}
            <strong>Resend</strong> (Resend, Inc., USA) als Auftragsverarbeiter.
          </p>
          <p>
            Dabei werden E-Mail-Adresse und Name des Empfängers an Resend übermittelt.
            Die Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO (Vertragserfüllung).
          </p>
          <p>
            Weitere Informationen:{" "}
            <a
              href="https://resend.com/legal/privacy-policy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              Datenschutzerklärung von Resend
            </a>.
          </p>
        </section>

        {/* 8. Bot-Schutz */}
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold">8. Bot-Schutz (Cloudflare Turnstile)</h2>
          <p>
            Zum Schutz vor automatisierten Missbrauch verwenden wir auf bestimmten Formularen
            (z.&nbsp;B. Kontaktformular) den Dienst{" "}
            <strong>Cloudflare Turnstile</strong> (Cloudflare, Inc., 101 Townsend St, San Francisco, CA 94107, USA).
          </p>
          <p>
            Turnstile analysiert das Nutzerverhalten, um zwischen menschlichen Nutzern und Bots zu unterscheiden.
            Es werden dabei keine Cookies gesetzt und kein CAPTCHA angezeigt. Es können jedoch
            technische Daten (IP-Adresse, Browserinformationen) an Cloudflare übermittelt werden.
          </p>
          <p>
            Die Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an der
            Sicherheit der Plattform).
          </p>
          <p>
            Weitere Informationen:{" "}
            <a
              href="https://www.cloudflare.com/privacypolicy/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              Datenschutzerklärung von Cloudflare
            </a>.
          </p>
        </section>

        {/* 9. Webanalyse */}
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold">9. Webanalyse</h2>
          <p>
            Wir verwenden ein <strong>eigenes, cookie-loses Analyse-System</strong> zur Auswertung
            der Nutzung von Designerprofilen. Dieses System:
          </p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Setzt <strong>keine Cookies</strong> und verwendet keine Drittanbieter-Tracker</li>
            <li>Nutzt eine tab-basierte Sitzungskennung (sessionStorage), die beim Schließen des Tabs automatisch gelöscht wird</li>
            <li>Erfasst anonymisierte Interaktionsdaten (Profilaufrufe, Klicks, Slideshow-Nutzung)</li>
            <li>Speichert Rohdaten maximal 90 Tage, danach werden nur noch aggregierte, anonyme Statistiken aufbewahrt</li>
          </ul>
          <p>
            Eingeloggte Nutzer:innen können optional über ihre User-ID zugeordnet werden
            (für zukünftige Premium-Funktionen). Anonyme Besucher:innen sind nicht persönlich identifizierbar.
          </p>
          <p>
            Die Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an der
            Verbesserung des Angebots).
          </p>
        </section>

        {/* 10. Hosting */}
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold">10. Hosting und Speicherung</h2>
          <p>
            Die Plattform und alle zugehörigen Daten (Datenbank, Dateispeicher, Authentifizierung)
            werden auf Servern innerhalb der <strong>Europäischen Union</strong> gehostet.
          </p>
          <p>
            Für Hosting und Datenspeicherung kommt eine EU-basierte Infrastruktur zum Einsatz,
            die den Anforderungen der DSGVO entspricht.
          </p>
        </section>

        {/* 11. Rechte */}
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold">11. Ihre Rechte als betroffene Person</h2>
          <p>Gemäß DSGVO stehen Ihnen folgende Rechte zu:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li><strong>Auskunftsrecht</strong> (Art. 15 DSGVO) – Sie können Auskunft über die von uns verarbeiteten Daten verlangen.</li>
            <li><strong>Recht auf Berichtigung</strong> (Art. 16 DSGVO) – Sie können die Korrektur unrichtiger Daten verlangen.</li>
            <li><strong>Recht auf Löschung</strong> (Art. 17 DSGVO) – Sie können die Löschung Ihrer Daten verlangen, sofern keine gesetzlichen Aufbewahrungspflichten bestehen.</li>
            <li><strong>Recht auf Einschränkung</strong> (Art. 18 DSGVO) – Sie können die Einschränkung der Verarbeitung verlangen.</li>
            <li><strong>Recht auf Datenübertragbarkeit</strong> (Art. 20 DSGVO) – Sie können Ihre Daten in einem maschinenlesbaren Format erhalten.</li>
            <li><strong>Widerspruchsrecht</strong> (Art. 21 DSGVO) – Sie können der Verarbeitung auf Basis berechtigter Interessen widersprechen.</li>
          </ul>
          <p>
            Zur Ausübung Ihrer Rechte wenden Sie sich bitte an:{" "}
            <a href="mailto:support@designer-finder.com" className="text-primary hover:underline">
              support@designer-finder.com
            </a>
          </p>
        </section>

        {/* 12. Beschwerderecht */}
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold">12. Beschwerderecht bei der Aufsichtsbehörde</h2>
          <p>
            Sie haben das Recht, sich bei der zuständigen Datenschutzbehörde zu beschweren,
            wenn Sie der Ansicht sind, dass die Verarbeitung Ihrer Daten gegen die DSGVO verstößt.
          </p>
          <p>
            Zuständige Aufsichtsbehörde in Österreich:<br />
            <strong>Österreichische Datenschutzbehörde</strong><br />
            Barichgasse 40–42, 1030 Wien<br />
            Telefon: +43 1 52 152-0<br />
            E-Mail:{" "}
            <a href="mailto:dsb@dsb.gv.at" className="text-primary hover:underline">
              dsb@dsb.gv.at
            </a><br />
            Website:{" "}
            <a
              href="https://www.dsb.gv.at"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              https://www.dsb.gv.at
            </a>
          </p>
        </section>

        {/* 13. Aufbewahrungsfristen */}
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold">13. Aufbewahrungsfristen</h2>
          <p>Wir speichern personenbezogene Daten nur so lange, wie es für den jeweiligen Zweck erforderlich ist:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li><strong>Nutzerkonto-Daten:</strong> Bis zur Löschung des Kontos</li>
            <li><strong>Designerprofil-Daten:</strong> Bis zur Löschung des Profils oder des Kontos</li>
            <li><strong>Kontaktanfragen:</strong> Bis zur Löschung durch die Designer:in oder Kontolöschung</li>
            <li><strong>Analyse-Rohdaten:</strong> Maximal 90 Tage</li>
            <li><strong>Aggregierte Statistiken:</strong> Unbefristet (anonymisiert, kein Personenbezug)</li>
            <li><strong>Zahlungsdaten (bei Stripe):</strong> Gemäß den Aufbewahrungsrichtlinien von Stripe und gesetzlicher Aufbewahrungspflichten</li>
          </ul>
        </section>

        {/* 14. Änderungen */}
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold">14. Änderungen dieser Datenschutzerklärung</h2>
          <p>
            Wir behalten uns vor, diese Datenschutzerklärung bei Bedarf anzupassen, um sie an
            geänderte Rechtslage oder bei Änderungen des Dienstes oder der Datenverarbeitung
            anzupassen. Die jeweils aktuelle Version ist auf dieser Seite abrufbar.
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}
