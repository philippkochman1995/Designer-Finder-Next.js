
# Plan: Sticky Filter-Leiste mit Mobile Collapsible

## Ziel
Die Filterleiste soll beim Scrollen sticky unterhalb des Headers bleiben. Auf Mobile-Geräten wird sie in einen aufklappbaren Bereich umgewandelt, der über einen "Filter"-Button geöffnet werden kann.

## Technische Umsetzung

### Datei: `src/pages/Designers.tsx`

**Änderungen:**
1. Den Filter-Container mit `sticky top-16 z-40` versehen (unterhalb des Headers mit `h-16`)
2. Hintergrund und Border hinzufügen für visuelle Trennung beim Scrollen
3. Padding anpassen für bessere Optik im sticky-Zustand

### Datei: `src/components/designers/FilterBar.tsx`

**Änderungen:**
1. Import von `SlidersHorizontal` Icon für den Mobile-Button
2. State für Mobile-Collapsible: `isOpen`
3. Hook `useIsMobile` für responsive Erkennung

**Mobile-Verhalten:**
- Button "Filter" mit Badge für aktive Filter-Anzahl
- Beim Klick: Filter-Optionen klappen untereinander auf
- Collapsible-Komponente für sanfte Animation

**Desktop-Verhalten:**
- Bleibt wie bisher (inline Filter-Controls)

### Struktur auf Mobile (aufgeklappt):

```text
┌─────────────────────────────┐
│ [Filter ▼]  (3 aktiv)       │  <- Button mit Badge
├─────────────────────────────┤
│ Bundesland         [▼]      │
│ Budget             [▼]      │
│ Branchen           [▼]      │
│ ☐ Preisgekrönte Designer    │
│ ☐ Studierende               │
│ [Alle Filter löschen]       │
├─────────────────────────────┤
│ Wien × | €€ × | Fashion ×   │  <- Active Pills
└─────────────────────────────┘
```

## Datei-Änderungen

| Datei | Beschreibung |
|-------|--------------|
| `src/pages/Designers.tsx` | Sticky-Container für FilterBar |
| `src/components/designers/FilterBar.tsx` | Mobile Collapsible-Logik |

## Technische Details

### Sticky-Positionierung
```tsx
// In Designers.tsx - Filter-Container
<div className="sticky top-16 z-40 -mx-4 mb-6 border-b bg-background px-4 py-4 md:static md:mx-0 md:border-0 md:bg-transparent md:px-0 md:py-0">
  <FilterBar ... />
</div>
```

### Mobile Collapsible in FilterBar
```tsx
// Neue Imports
import { SlidersHorizontal, ChevronUp } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useIsMobile } from '@/hooks/use-mobile';

// Komponenten-Logik
const isMobile = useIsMobile();
const [isOpen, setIsOpen] = useState(false);

const activeFilterCount = 
  selectedBundeslaender.length + 
  selectedBudgets.length + 
  selectedIndustries.length + 
  (showAwardWinners ? 1 : 0) + 
  (showStudents ? 1 : 0);

// Mobile: Collapsible mit Button
// Desktop: Direkte Anzeige der Filter
```

## Visuelles Verhalten

**Desktop:**
- Filter-Leiste sticky unter Header (64px Offset)
- Weißer Hintergrund mit Bottom-Border beim Scrollen
- Alle Filter horizontal angeordnet

**Mobile:**
- "Filter"-Button mit Anzahl aktiver Filter als Badge
- Beim Tap: Sanftes Aufklappen der Filter untereinander
- Chevron-Icon dreht sich beim Öffnen/Schließen
- Aktive Filter-Pills bleiben immer sichtbar (unter dem Button)
