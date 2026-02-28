

## Datenschutzerklärung erstellen

Neue Seite `/datenschutz` mit DSGVO-konformer Datenschutzerklärung für den Gerichtsstand Österreich. Basierend auf dem tatsächlichen Tech-Stack und den Features der Plattform.

### Relevante Dienste (aus Memory und Code)
- **Supabase** (Datenbank, Auth, Storage, Edge Functions) – Server in der EU
- **Stripe** (Zahlungsabwicklung) – für Abonnements
- **Resend** (E-Mail-Versand) – Bestätigungsmails, Kontaktanfragen
- **Cloudflare Turnstile** (Bot-Schutz) – beim Kontaktformular
- **Google OAuth** (Login/Registrierung)
- **Eigenes cookie-loses Analytics** (sessionStorage-basiert, keine Drittanbieter-Tracker)

### Änderungen

**1. Neue Datei `src/pages/Datenschutz.tsx`**

Inhalt der Datenschutzerklärung mit folgenden Abschnitten:
1. Verantwortlicher (Philipp Kochman, 1090 Wien)
2. Grundlagen der Datenverarbeitung (Art. 6 DSGVO)
3. Erhobene Daten bei Registrierung (E-Mail, Name, Google-Profildaten)
4. Designerprofil-Daten (Name, Adresse, Portfolio-Bilder, Berufsinformationen – öffentlich einsehbar)
5. Kontaktanfragen (Name, E-Mail, Nachricht des Kunden)
6. Zahlungsdaten (Stripe, keine Kreditkartendaten beim Betreiber)
7. E-Mail-Versand (Resend als Auftragsverarbeiter)
8. Bot-Schutz (Cloudflare Turnstile)
9. Webanalyse (eigene cookie-lose Lösung, keine Drittanbieter)
10. Hosting und Speicherung (EU-Server)
11. Rechte der Betroffenen (Auskunft, Berichtigung, Löschung, Einschränkung, Datenübertragbarkeit, Widerspruch)
12. Beschwerderecht bei der Datenschutzbehörde (dsb.gv.at)
13. Aufbewahrungsfristen
14. Änderungen der Datenschutzerklärung

Layout wie Impressum/AGB: Header, Footer, SEO mit `noIndex`.

**2. `src/App.tsx`** — Route `/datenschutz` registrieren

Der Footer-Link zu `/datenschutz` existiert bereits (Zeile 80-82).

