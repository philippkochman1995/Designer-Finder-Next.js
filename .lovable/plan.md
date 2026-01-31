
# Plan: Teilbare Merkliste

## Übersicht
Benutzer können ihre Merkliste mit einem generierten Link teilen. Wenn jemand diesen Link öffnet, sieht er dieselbe Auswahl an Designern.

## Datenbank-Änderungen

### Neue Tabelle: `shared_lists`
```sql
CREATE TABLE public.shared_lists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  share_code text UNIQUE NOT NULL,
  designer_ids uuid[] NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  expires_at timestamptz DEFAULT (now() + interval '30 days')
);

-- RLS: Jeder darf lesen (öffentliche Links)
ALTER TABLE public.shared_lists ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view shared lists"
  ON public.shared_lists FOR SELECT
  USING (true);

-- Jeder kann erstellen (auch Gäste via localStorage)
CREATE POLICY "Anyone can create shared lists"
  ON public.shared_lists FOR INSERT
  WITH CHECK (true);
```

**Warum diese Struktur?**
- `share_code`: Kurzer, lesbarer Code für die URL (z.B. "abc123xyz")
- `designer_ids`: Array der Designer-IDs in der Liste
- `expires_at`: Optional - Links verfallen nach 30 Tagen (Aufräumung)

## Frontend-Änderungen

### 1. Favorites Page erweitern (`src/pages/Favorites.tsx`)
- "Merkliste teilen" Button hinzufügen
- Bei Klick: 
  - Generiert kurzen Share-Code
  - Speichert in `shared_lists` Tabelle
  - Zeigt kopierbaren Link in einem Dialog

### 2. Neue Shared List Page (`src/pages/SharedFavorites.tsx`)
- Route: `/merkliste/s/:shareCode`
- Lädt Designer-IDs aus `shared_lists` anhand des Codes
- Zeigt Designer im gleichen Grid-Layout
- Hinweis: "Dies ist eine geteilte Merkliste"

### 3. Neuer Hook (`src/hooks/useSharedList.ts`)
- Erstellt Share-Link aus aktuellen Favoriten
- Lädt geteilte Liste anhand des Codes

### 4. Share Dialog Komponente (`src/components/favorites/ShareListDialog.tsx`)
- Modal mit kopierarbem Link
- "Link kopieren" Button
- Erfolgsmeldung nach Kopieren

## Benutzerfluss

```text
1. Kunde öffnet /merkliste
2. Klickt auf "Merkliste teilen"
3. System generiert Code (z.B. "x7k9m2p4")
4. Dialog zeigt: "https://domain.app/merkliste/s/x7k9m2p4"
5. Kunde kopiert Link
6. Empfänger öffnet Link
7. Sieht die gleiche Designer-Auswahl
```

## Technische Details

### Share-Code Generierung
```typescript
function generateShareCode(): string {
  // 8 Zeichen, URL-safe
  return crypto.randomUUID().slice(0, 8);
}
```

### Datei-Änderungen
| Datei | Änderung |
|-------|----------|
| `src/pages/Favorites.tsx` | Share-Button und Dialog hinzufügen |
| `src/pages/SharedFavorites.tsx` | Neue Seite erstellen |
| `src/hooks/useSharedList.ts` | Hook für Share-Logik |
| `src/components/favorites/ShareListDialog.tsx` | Dialog-Komponente |
| `src/App.tsx` | Neue Route hinzufügen |

### RLS-Sicherheit
- Jeder kann Links erstellen (INSERT) - ermöglicht auch Gästen das Teilen
- Jeder kann Links lesen (SELECT) - Links sind per Design öffentlich
- Kein UPDATE/DELETE nötig - Links sind immutabel
