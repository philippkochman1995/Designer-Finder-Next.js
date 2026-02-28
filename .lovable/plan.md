## AGB-Seite erstellen

### Änderungen  
  
1. Prüfen der bereitgestellten AGB in Bezug auf die aktuelle Architektur und Funktionsweise der Website. Gegebenenfalls adaptieren der AGB für einen rechtskonformen Inhalt für den Gerichtsstand Österreich

**1. Neue Datei `src/pages/AGB.tsx**`

- Seite mit den bereitgestellten AGB-Inhalten
- Platzhalter ersetzen mit den Daten aus dem Impressum:
  - `[Name des Einzelunternehmens]` → "Philipp Kochman, Werbeagentur"
  - `[Inhaber: Name]` → "Philipp Kochman"
  - `[Adresse]` → "1090 Wien, Österreich"
  - `[E-Mail-Adresse]` → "[support@designer-finder.com](mailto:support@designer-finder.com)"
  - `[Datum einsetzen]` → "28. Februar 2026"
- Layout wie Impressum: Header, Footer, SEO mit `noIndex`

**2. `src/App.tsx**` — Route `/agb` registrieren

Der Footer-Link zu `/agb` existiert bereits.