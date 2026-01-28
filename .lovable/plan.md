
# Design-Anpassung an PDF-Mockups

## Zusammenfassung
Das aktuelle Design verwendet ein Navy/Coral-Farbschema mit dunklem Hero-Bereich. Die Mockups aus dem PDF zeigen jedoch ein helles, minimalistisches Design mit blauer Primärfarbe und einem Foto-Hintergrund im Hero-Bereich.

---

## Geplante Änderungen

### 1. Farbschema anpassen
**Aktuell:** Coral/Orange als Primärfarbe (`hsl(14 100% 57%)`)
**Neu:** Blau als Primärfarbe (`~#4A7CFF` / `hsl(224 100% 65%)`)

| Token | Aktuell | Neu |
|-------|---------|-----|
| `--primary` | Coral `14 100% 57%` | Blau `224 100% 65%` |
| `--ring` | Coral | Blau |
| `--gradient-hero` | Navy Gradient | Entfernen (Foto-Hintergrund) |

### 2. Hero-Bereich umgestalten
**Aktuell:** Dunkler Navy-Gradient mit zentriertem Text
**Neu laut Mockup:**
- Vollbild-Hintergrundbild (Designer-Arbeitsplatz-Foto)
- Semi-transparente weiße Karte auf der linken Seite
- Kategorieauswahl und Budget-Selector in der Karte
- Blauer "Designer anzeigen" Button

### 3. Header modernisieren
- Hellerer, cleaner Look
- Blaue Primärfarbe für "Beitreten" Button
- Suchfeld in der Navigation (optional, für spätere Phase)

### 4. Karten-Design anpassen
- Hellere Borders und Shadows
- Blauer Akzent bei Selektion statt Coral
- Checkmark-Badge in Blau

---

## Technische Änderungen

### Datei: `src/index.css`
- Primärfarbe von Coral auf Blau ändern
- Ring-Farbe anpassen
- Hero-Gradient durch Foto-Hintergrund ersetzen
- Neue CSS-Klasse für Hero-Overlay erstellen

### Datei: `src/components/home/HeroSection.tsx`
- Layout ändern: Split-Screen mit Foto rechts, Karte links
- Hintergrundbild hinzufügen (Platzhalter oder Unsplash)
- Semi-transparente weiße Karte für Inhalt
- Text-Farben anpassen (dunkel statt hell)

### Datei: `src/components/home/ProfessionCard.tsx`
- Border-Color bei Selektion auf Blau
- Checkmark-Badge in Blau

### Datei: `src/components/home/BudgetSelector.tsx`
- Selektierte Farbe auf Blau ändern

### Datei: `src/components/layout/Header.tsx`
- Button-Styling validieren (wird automatisch blau durch CSS-Variable)

### Datei: `src/components/layout/Footer.tsx`
- Logo-Hintergrund wird automatisch blau durch CSS-Variable

---

## Visuelles Ergebnis

```text
+----------------------------------------------------------+
|  [DF] DesignerFinder    Designer finden    AT v  [♡] [B] |
+----------------------------------------------------------+
|                                                          |
|   +------------------------+                             |
|   | Finde den richtigen    |                            |
|   | Designer               |     [HERO-FOTO:            |
|   |                        |      Designer am           |
|   | [Profession Cards]     |      Arbeitsplatz]         |
|   |                        |                            |
|   | [Budget: € €€ €€€]     |                            |
|   |                        |                            |
|   | [Designer anzeigen ->] |                            |
|   +------------------------+                             |
|                                                          |
+----------------------------------------------------------+
```

---

## Implementierungsschritte

1. **CSS-Variablen aktualisieren** - Primärfarbe auf Blau ändern
2. **Hero-Layout umbauen** - Split-Screen mit Hintergrundbild
3. **Hero-Karte erstellen** - Semi-transparente weiße Card
4. **Komponenten anpassen** - ProfessionCard, BudgetSelector
5. **Testen** - Alle Seiten auf konsistente Farbgebung prüfen

---

## Hinweis zum Hintergrundbild
Für das Hero-Bild wird zunächst ein Platzhalter-Bild verwendet. Du kannst später ein eigenes Bild hochladen oder einen Unsplash-Link bereitstellen.
