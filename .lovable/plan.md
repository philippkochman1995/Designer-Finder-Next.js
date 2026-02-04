
# SEO-Optimierung mit react-helmet-async

## Ziel
Dynamische Meta-Tags pro Seite implementieren, um die SEO-Performance zu verbessern und korrekte Vorschauen in Suchmaschinen und Social Media sicherzustellen.

## Umsetzungsschritte

### Schritt 1: index.html korrigieren (Fallback-Werte)

Die `index.html` wird mit korrekten deutschen Inhalten aktualisiert:

| Attribut | Aktuell | Neu |
|----------|---------|-----|
| `lang` | `en` | `de` |
| `title` | `Lovable App` | `DesignerFinder - Designer finden in Österreich` |
| `description` | `Lovable Generated Project` | `Finde verifizierte Designer:innen für Grafikdesign, Webdesign, Fotografie und mehr. Die Plattform für Kreativprojekte in Österreich.` |
| `og:title` | `Lovable App` | `DesignerFinder - Designer finden in Österreich` |
| `og:description` | `Lovable Generated Project` | `Finde verifizierte Designer:innen für dein Projekt` |
| `og:image` | Lovable-Standard | Eigenes Bild (vorerst Placeholder) |
| `twitter:site` | `@Lovable` | Entfernen oder eigenen Handle |

### Schritt 2: react-helmet-async installieren und einrichten

1. **Dependency hinzufügen**: `react-helmet-async`
2. **HelmetProvider** in `App.tsx` als Wrapper einbinden
3. **SEO-Komponente** erstellen (`src/components/SEO.tsx`) als wiederverwendbare Komponente

### Schritt 3: SEO-Komponente erstellen

Eine zentrale `<SEO>` Komponente mit Props:
- `title` - Seitentitel
- `description` - Meta-Beschreibung
- `canonicalUrl` - Canonical URL (optional)
- `ogImage` - Open Graph Bild (optional)
- `noIndex` - Für Seiten die nicht indexiert werden sollen (optional)

### Schritt 4: Seiten mit Meta-Tags ausstatten

| Seite | Title | Description |
|-------|-------|-------------|
| **Index** | `DesignerFinder - Designer finden in Österreich` | `Finde verifizierte Designer:innen für Grafikdesign, Webdesign, Fotografie und mehr.` |
| **Designers** | `{Profession} finden - DesignerFinder` (dynamisch) | `Finde verifizierte {Profession}-Expert:innen für dein Projekt.` |
| **DesignerProfile** | `{Name} - {Profession} - DesignerFinder` | `{Tagline oder Kurzbeschreibung}` |
| **Search** | `Designer suchen - DesignerFinder` | `Suche nach Designer:innen in Österreich.` |
| **Favorites** | `Merkliste - DesignerFinder` | `Deine gemerkten Designer:innen.` |
| **Login** | `Anmelden - DesignerFinder` | `Melde dich bei DesignerFinder an.` |
| **Register** | `Registrieren - DesignerFinder` | `Registriere dich als Designer bei DesignerFinder.` |
| **Dashboard** | `Dashboard - DesignerFinder` + `noIndex` | Nicht indexieren |

### Schritt 5: JSON-LD Structured Data für Designer-Profile

Für bessere Suchmaschinen-Darstellung wird JSON-LD hinzugefügt:

```text
┌─────────────────────────────────────────────┐
│  DesignerProfile Page                       │
│  ┌───────────────────────────────────────┐  │
│  │  <SEO title="..." description="..." /> │  │
│  │                                       │  │
│  │  <script type="application/ld+json">  │  │
│  │  {                                    │  │
│  │    "@context": "schema.org",          │  │
│  │    "@type": "Person",                 │  │
│  │    "name": "Felix Schneider",         │  │
│  │    "jobTitle": "Webdesigner",         │  │
│  │    "address": { ... }                 │  │
│  │  }                                    │  │
│  │  </script>                            │  │
│  └───────────────────────────────────────┘  │
└─────────────────────────────────────────────┘
```

## Dateien die geändert werden

| Datei | Änderung |
|-------|----------|
| `package.json` | `react-helmet-async` hinzufügen |
| `index.html` | Deutsche Meta-Tags, `lang="de"` |
| `src/App.tsx` | `HelmetProvider` Wrapper hinzufügen |
| `src/components/SEO.tsx` | Neue Komponente erstellen |
| `src/pages/Index.tsx` | SEO-Komponente einbinden |
| `src/pages/Designers.tsx` | Dynamische SEO-Tags |
| `src/pages/DesignerProfile.tsx` | Dynamische SEO + JSON-LD |
| `src/pages/Search.tsx` | SEO-Komponente einbinden |
| `src/pages/Favorites.tsx` | SEO-Komponente einbinden |
| `src/pages/Login.tsx` | SEO-Komponente einbinden |
| `src/pages/Register.tsx` | SEO-Komponente einbinden |
| `src/pages/Dashboard.tsx` | SEO mit noIndex |
| `src/pages/NotFound.tsx` | SEO mit noIndex |

## Technische Details

### SEO.tsx Komponenten-Struktur:

```typescript
interface SEOProps {
  title: string;
  description?: string;
  canonicalUrl?: string;
  ogImage?: string;
  noIndex?: boolean;
  jsonLd?: object;
}
```

### Wichtige Hinweise
- **CSR-Limitierung**: Bei Client-Side Rendering sehen Social-Media-Crawler (Facebook, Twitter) nur die `index.html` Fallback-Werte. Googlebot kann JavaScript rendern, aber mit Verzögerung.
- **Für optimale Social-Media-Previews** wäre langfristig Server-Side Rendering (SSR) oder ein Pre-Rendering-Service notwendig.
- **Canonical URLs**: Werden automatisch aus der aktuellen URL generiert, um Duplicate Content zu vermeiden.
