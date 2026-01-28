
# Beispielfotos für Designer-Galerien hinzufügen

## Zusammenfassung
Ersetze die `/placeholder.svg` Bilder durch professionelle Beispielfotos, die zum jeweiligen Designer-Beruf passen. Jeder Designer bekommt 2-3 hochwertige Unsplash-Bilder, die seine Profession widerspiegeln.

---

## Geplante Änderungen

### Bilder pro Profession

| Profession | Bildthemen |
|------------|------------|
| **Grafikdesign** | Logo-Designs, Branding-Materialien, Print-Design |
| **Webdesign** | Website-Screenshots, UI-Designs, App-Interfaces |
| **Animation** | Motion Graphics, Animationsframes, Storyboards |
| **Illustration** | Digitale Kunst, Zeichnungen, Buchillustrationen |
| **Fotografie** | Portrait-Fotos, Produktfotos, Event-Fotografie |
| **Videografie** | Film-Stills, Video-Equipment, Filmsets |
| **3D Artist** | 3D-Renderings, CGI-Kunst, Product-Visualisierungen |

---

## Technische Umsetzung

### Datei: `src/lib/constants.ts`

Ersetze alle `portfolioImages` Arrays mit echten Unsplash-URLs, passend zur Profession:

```text
Beispiel für Grafikdesigner:
portfolioImages: [
  'https://images.unsplash.com/photo-1626785774573-4b799315345d?w=800',  // Logo Design
  'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800',  // Branding
  'https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=800',  // Print
]

Beispiel für Webdesigner:
portfolioImages: [
  'https://images.unsplash.com/photo-1547658719-da2b51169166?w=800',  // Website
  'https://images.unsplash.com/photo-1559028012-481c04fa702d?w=800',  // UI Design
]

Beispiel für Fotografen:
portfolioImages: [
  'https://images.unsplash.com/photo-1554048612-b6a482bc67e5?w=800',  // Portrait
  'https://images.unsplash.com/photo-1542038784456-1ea8e935640e?w=800',  // Product
]
```

---

## Ergebnis

- 16 Designer mit insgesamt ~35-40 echten Beispielfotos
- Bilder sind passend zur jeweiligen Profession kuratiert
- Slideshow-Navigation funktioniert mit den neuen Bildern
- Visuell ansprechendes Grid, das einen realistischen Eindruck vermittelt
