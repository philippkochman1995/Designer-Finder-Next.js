
# Mobile UX: Hamburger-Menue als Overlay + Filter als Fullscreen-Sheet

## 1. Hamburger-Menue als Overlay

**Aktuell:** Das mobile Menue schiebt den Content nach unten (inline `div` unter dem Header).

**Neu:** Das Menue oeffnet sich als Sheet/Overlay von rechts (oder links), das ueber dem Content liegt. Verwendet wird die bereits vorhandene `Sheet`-Komponente (`src/components/ui/sheet.tsx`).

- Der Hamburger-Button oeffnet ein `Sheet` mit `side="right"`
- Inhalt bleibt identisch (Navigation, Auth-Buttons, Kontaktanfragen-Badge)
- Der Content dahinter wird nicht verschoben, nur abgedunkelt (Overlay)
- Schliessen per X-Button oder Klick auf Overlay

## 2. Filter als Fullscreen-Sheet auf Mobile

**Aktuell:** Filter oeffnen sich als `Collapsible`, das den Content nach unten schiebt. Bundesland/Budget/Branchen nutzen kleine Dropdown-Menues, die auf Mobile schwer zu bedienen sind.

**Neu:** Klick auf "Filter" oeffnet ein `Sheet` mit `side="bottom"` (oder ein `Drawer` via vaul, ebenfalls bereits installiert), das fast den ganzen Bildschirm einnimmt.

- Innerhalb des Sheets: Alle Filteroptionen werden als scrollbare Listen mit Checkboxen dargestellt (keine Dropdown-Menues mehr auf Mobile)
- Bundeslaender, Budget-Stufen und Branchen werden jeweils als eigene Accordion-Sektionen angezeigt mit Checkbox-Listen
- Toggles fuer "Preisgekroente Designer" und "Studierende" bleiben als Switch
- Unten im Sheet: "Ergebnisse anzeigen"-Button und "Alle Filter loeschen"-Link
- Active-Filter-Pills bleiben ausserhalb des Sheets sichtbar

## Betroffene Dateien

### `src/components/layout/Header.tsx`
- Mobiles Menue von inline `div` auf `Sheet` (side="right") umbauen
- `mobileMenuOpen` State wird durch Sheet `open`-Prop gesteuert
- Bestehende Links und Auth-Bereich wandern in `SheetContent`

### `src/components/designers/FilterBar.tsx`
- Mobile-Zweig: `Collapsible` ersetzen durch `Drawer` (vaul, bereits installiert) -- oeffnet sich von unten, fast fullscreen
- Innerhalb des Drawers: Statt `DropdownMenu` werden die Optionen direkt als Checkbox-Listen in Accordion-Sektionen gerendert
- "Ergebnisse anzeigen"-Button unten im Drawer zum Schliessen
- Desktop-Ansicht bleibt voellig unveraendert

### Keine neuen Dateien noetig
- `Sheet` und `Drawer` Komponenten sind bereits vorhanden
- `Accordion` Komponente ist bereits vorhanden
- `Checkbox` Komponente ist bereits vorhanden
