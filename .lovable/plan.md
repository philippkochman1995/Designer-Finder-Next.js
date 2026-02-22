## Portfolio-Limits anpassen

Einfache Konfigurationsanpassung der Portfolio-Bild-Limits fur Free und Plus.

### Anderungen

**1. `src/lib/membership.ts**` -- Limits anpassen

- Free: `portfolioImages` von 4 auf **5**
- Plus: `portfolioImages` von 7 auf **10**

**2. `src/pages/HowItWorks.tsx**` -- Text aktualisieren

- "Bis zu 15 Portfolio-Bilder (je nach Plan)" aktualisieren, da sich die Werte geandert haben

### Was automatisch funktioniert (keine Anderung notig)

- Die Portfolio-Manager-Seite liest das Limit aus `getPortfolioLimit()` -- zeigt automatisch die neuen Werte
- Die Pricing-Tabelle liest die Zahlen aus `TIER_CONFIG` -- zeigt automatisch die neuen Werte
- Die Upgrade-Hinweise im Portfolio-Manager nutzen ebenfalls `TIER_CONFIG`