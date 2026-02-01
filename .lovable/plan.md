
# Plan: Sekundäre Kategorien-Navigation

## Ziel
Eine sekundäre Menüleiste unterhalb des Hauptheaders, die auf allen Übersichtsseiten angezeigt wird. Damit können Nutzer schnell zwischen den verschiedenen Designer-Sparten wechseln, ohne zur Startseite zurückzukehren.

## Design-Referenz
Basierend auf dem Screenshot:
- Horizontale Leiste direkt unter dem Header
- Links: "Alle Designer", gefolgt von den 7 Berufs-Kategorien
- Dezentes Design mit dünner Linie darunter
- Horizontal scrollbar auf Mobile

## Technische Umsetzung

### Neue Komponente: `CategoryNav.tsx`

Eine wiederverwendbare Komponente, die die Professions-Links anzeigt:

```text
+-----------------------------------------------------------------------+
| Alle Designer | Grafikdesign | Animation | Webdesign | Illustration |...
+-----------------------------------------------------------------------+
                        (unterstreichung bei aktivem Item)
```

**Funktionen:**
- Zeigt "Alle Designer" + alle 7 Berufs-Kategorien
- Aktive Kategorie wird hervorgehoben (basierend auf URL-Parametern)
- Horizontal scrollbar auf Mobile-Geräten
- Klick navigiert zu `/designer?profession=<id>`

### Datei-Änderungen

| Datei | Beschreibung |
|-------|--------------|
| `src/components/layout/CategoryNav.tsx` | Neue Komponente (erstellen) |
| `src/pages/Designers.tsx` | CategoryNav einbinden |
| `src/pages/Favorites.tsx` | CategoryNav einbinden |
| `src/pages/SharedFavorites.tsx` | CategoryNav einbinden |

### Struktur der Komponente

```tsx
// src/components/layout/CategoryNav.tsx
import { Link, useSearchParams } from 'react-router-dom';
import { PROFESSIONS } from '@/lib/constants';
import { cn } from '@/lib/utils';

export function CategoryNav() {
  const [searchParams] = useSearchParams();
  const activeProfession = searchParams.get('profession');

  const categories = [
    { id: null, label: 'Alle Designer', href: '/designer' },
    ...PROFESSIONS.map(p => ({
      id: p.id,
      label: p.label,
      href: `/designer?profession=${p.id}`
    }))
  ];

  return (
    <nav className="border-b bg-background">
      <div className="container">
        <div className="flex gap-6 overflow-x-auto scrollbar-hide py-3">
          {categories.map((cat) => (
            <Link
              key={cat.id || 'all'}
              to={cat.href}
              className={cn(
                "whitespace-nowrap text-sm font-medium transition-colors",
                activeProfession === cat.id
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {cat.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
```

### Integration in Seiten

**Designers.tsx:**
```tsx
import { CategoryNav } from '@/components/layout/CategoryNav';

// In der Return-Struktur:
<Header />
<CategoryNav />
<main>...</main>
```

**Favorites.tsx & SharedFavorites.tsx:**
```tsx
// Gleiche Integration
<Header />
<CategoryNav />
<main>...</main>
```

### Aktive Kategorie-Erkennung

Die Komponente liest den URL-Parameter `profession` aus:
- Kein Parameter → "Alle Designer" aktiv
- `?profession=grafikdesign` → "Grafikdesign" aktiv
- usw.

### Styling-Details

- Container mit `container` Klasse für konsistente Breiten
- `overflow-x-auto` für horizontales Scrollen auf Mobile
- `scrollbar-hide` CSS-Klasse um Scrollbar auf Mobile zu verstecken
- Aktives Item: dunklere Textfarbe
- Hover: Sanfter Farbübergang
- Border-bottom für visuelle Trennung vom Content

### Mobile-Verhalten

```text
Breit genug:
[Alle Designer] [Grafikdesign] [Animation] [Webdesign] [Illustration] [Fotografie] [Videografie] [3D Artist]

Mobile (scrollbar):
[Alle Designer] [Grafikdesign] [Animation] [Web... → (scroll)
```

## Zusätzliche CSS-Klasse

Falls `scrollbar-hide` nicht existiert, wird sie in `index.css` hinzugefügt:

```css
.scrollbar-hide::-webkit-scrollbar {
  display: none;
}
.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
```
