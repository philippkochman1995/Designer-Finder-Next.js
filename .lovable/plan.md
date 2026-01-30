
# Scroll-to-Top bei Seitenwechsel

## Problem

React Router nutzt die Browser History API, die standardmaessig die Scroll-Position behaelt. Das fuehrt dazu, dass man beim Wechsel auf ein Designer-Profil mitten auf der Seite landet, statt oben.

## Loesung

Eine kleine `ScrollToTop`-Komponente, die auf Routenaenderungen reagiert und automatisch nach oben scrollt.

## Technische Umsetzung

### 1. Neue Komponente erstellen

**Datei:** `src/components/ScrollToTop.tsx`

```typescript
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return null;
};
```

**Funktionsweise:**
- `useLocation()` liefert die aktuelle URL
- Bei jeder Aenderung von `pathname` wird `window.scrollTo` aufgerufen
- `behavior: "instant"` sorgt fuer sofortiges Scrollen ohne Animation

### 2. In App.tsx einbinden

Die Komponente muss **innerhalb** des `BrowserRouter` platziert werden:

```typescript
<BrowserRouter>
  <ScrollToTop />  {/* <-- Hier einfuegen */}
  <Routes>
    ...
  </Routes>
</BrowserRouter>
```

## Dateiaenderungen

| Datei | Aenderung |
|-------|-----------|
| `src/components/ScrollToTop.tsx` | Neue Komponente erstellen |
| `src/App.tsx` | ScrollToTop importieren und einbinden |

## Hinweis

Das ist eine Standardloesung fuer React Router v6. Die Komponente rendert nichts (`return null`) und hat keinen Einfluss auf die Performance.
