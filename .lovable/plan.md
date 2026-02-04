
# Mitgliedschafts- und Bezahlsystem mit Stripe

## Zusammenfassung
Implementierung eines vollstaendigen Mitgliedschaftssystems mit vier Stufen (Free, Plus, Studio, Agency) gemaess dem Masterplan. Designer koennen im Dashboard ihre Mitgliedschaft verwalten und upgraden, wobei die Zahlung ueber Stripe abgewickelt wird.

## Pricing-Stufen (aus Masterplan)

| Feature               | Free | Plus (24 EUR/Monat) | Studio (44 EUR/Monat) | Agency (110 EUR/Monat) |
| --------------------- | ---- | ------------------- | --------------------- | ---------------------- |
| Bevorzugtes Ranking   | -    | Ja                  | Ja                    | Ja                     |
| Professionen          | 1    | 1                   | 3                     | 5                      |
| Slideshow Fotos       | 5    | 7                   | 10                    | 15                     |
| Awards anzeigen       | -    | Ja                  | Ja                    | Ja                     |
| Mehrere Locations     | -    | -                   | Ja                    | Ja                     |
| Branchen-Match        | -    | -                   | Ja                    | Ja                     |
| Internationaler Markt | -    | -                   | Ja                    | Ja                     |

---

## Umsetzung

### 1. Stripe einrichten
- Stripe-Integration aktivieren (es existiert bereits eine Lovable Stripe-Integration)
- Produkte und Preise fuer Plus, Studio und Agency in Stripe anlegen
- Webhook fuer Subscription-Events einrichten

### 2. Datenbank erweitern
Die Spalte `membership_tier` existiert bereits in `designer_profiles` mit dem Enum `['free', 'plus', 'studio', 'agency']`. Zusaetzlich benoetigt:
- Neue Tabelle `subscriptions` fuer Stripe-Subscription-Daten
- Spalten: `designer_id`, `stripe_customer_id`, `stripe_subscription_id`, `status`, `current_period_end`

### 3. Backend (Edge Functions)
- **create-checkout-session**: Erstellt eine Stripe Checkout Session fuer Upgrades
- **stripe-webhook**: Verarbeitet Subscription-Events (created, updated, cancelled)
- **customer-portal**: Leitet zum Stripe Customer Portal fuer Subscription-Verwaltung

### 4. Frontend-Komponenten

#### Neue Komponente: MembershipCard
Prominente Anzeige im Dashboard mit:
- Aktueller Plan (Badge)
- Naechstes Rechnungsdatum (falls bezahlt)
- Upgrade-Button fuer Free-User
- "Plan verwalten"-Button fuer bezahlte User

#### Dashboard-Sidebar erweitern
- Neuer Menuepunkt "Mitgliedschaft" mit Crown-Icon
- Visueller Hinweis wenn Free-Plan aktiv ist

#### Neue Seite: MembershipManager (/dashboard/mitgliedschaft)
- Vergleichstabelle aller Plaene
- Feature-Uebersicht pro Plan
- Upgrade-Buttons mit Stripe Checkout
- Kuendigungsoption ueber Stripe Portal

#### Settings.tsx aktualisieren
- Mitgliedschafts-Card mit echten Daten ersetzen
- Link zur Mitgliedschaftsseite

### 5. Feature-Gating implementieren
Basierend auf `membership_tier` folgende Limits durchsetzen:
- Portfolio-Bilder: Free=5, Plus=7, Studio=10, Agency=15
- Awards-Anzeige: Nur ab Plus
- Ranking: Bezahlte Profile vor Free-Profilen anzeigen

---

## Technische Details

### Datenbank-Migration
```sql
-- Subscriptions-Tabelle fuer Stripe-Daten
CREATE TABLE subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  designer_id uuid REFERENCES designer_profiles(id) ON DELETE CASCADE,
  stripe_customer_id text UNIQUE,
  stripe_subscription_id text UNIQUE,
  status text DEFAULT 'inactive',
  current_period_end timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- RLS Policies
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
-- Designer kann nur eigene Subscription sehen
```

### Edge Function: create-checkout-session
```typescript
// Empfaengt: { priceId: string, designerId: string }
// Erstellt Stripe Checkout Session
// Gibt session.url zurueck fuer Redirect
```

### Edge Function: stripe-webhook
```typescript
// Verarbeitet Events:
// - customer.subscription.created -> membership_tier setzen
// - customer.subscription.updated -> Status aktualisieren
// - customer.subscription.deleted -> zurueck auf 'free'
```

### Frontend-Flow

```text
+------------------+     +-----------------------+     +------------------+
|  Dashboard       | --> |  Mitgliedschaftsseite | --> |  Stripe Checkout |
|  (Upgrade-Hint)  |     |  (Planvergleich)      |     |  (Zahlung)       |
+------------------+     +-----------------------+     +------------------+
                                                              |
                                                              v
+------------------+     +-----------------------+     +------------------+
|  Dashboard       | <-- |  Success-Page         | <-- |  Webhook         |
|  (Neuer Status)  |     |  (Bestaetigung)       |     |  (DB Update)     |
+------------------+     +-----------------------+     +------------------+
```

### Neue Dateien
- `src/pages/dashboard/MembershipManager.tsx` - Hauptseite fuer Mitgliedschaft
- `src/components/dashboard/MembershipCard.tsx` - Kompakte Anzeige-Komponente
- `src/components/dashboard/PricingTable.tsx` - Vergleichstabelle
- `src/hooks/useSubscription.ts` - Hook fuer Subscription-Daten
- `src/lib/membership.ts` - Constants und Tier-Limits
- `supabase/functions/create-checkout-session/index.ts`
- `supabase/functions/stripe-webhook/index.ts`
- `supabase/functions/customer-portal/index.ts`

### Zu aendernde Dateien
- `src/components/dashboard/DashboardSidebar.tsx` - Neuer Menuepunkt
- `src/pages/dashboard/Settings.tsx` - Mitgliedschafts-Card
- `src/pages/dashboard/PortfolioManager.tsx` - Bild-Limit pro Tier
- `src/hooks/useDesigners.ts` - Ranking-Sortierung (bezahlt vor free)
- `src/App.tsx` - Neue Route /dashboard/mitgliedschaft
