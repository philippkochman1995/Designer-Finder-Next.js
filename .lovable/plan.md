

# Mobile Filter: Direkte Filter-Buttons statt einzelnem Filter-Button

## Was sich aendert

Aktuell gibt es auf Mobile einen einzelnen "Filter"-Button, der einen Drawer mit allen Filtern als Accordion oeffnet. Das wird ersetzt durch **einzelne Filter-Buttons direkt sichtbar** in einem 2-Spalten-Grid (aehnlich dem Splice-Screenshot), wobei jeder Button seinen eigenen Bottom-Sheet/Drawer oeffnet.

## Layout (Mobile)

```text
+---------------------+---------------------+
| Bundesland  v       | Budget  v           |
+---------------------+---------------------+
| Branchen  v         | Preisgekroent       |
+---------------------+---------------------+
| Studierende         |                     |
+---------------------+---------------------+
```

- Bundesland, Budget und Branchen sind Buttons mit Chevron, die jeweils einen eigenen **Bottom-Drawer** mit Checkbox-Liste oeffnen (Slide von unten, wie aktuell)
- Preisgekroent und Studierende sind **Toggle-Buttons** (aktiv/inaktiv, kein Drawer noetig)
- Aktive Filter zeigen einen Badge/Zaehler am Button
- Darunter weiterhin die aktiven Filter-Pills

## Technische Umsetzung

### Datei: `src/components/designers/FilterBar.tsx`

- Der Mobile-Branch (`if (isMobile)`) wird umgebaut:
  - Statt eines einzigen "Filter"-Buttons: ein `grid grid-cols-2 gap-2` mit 5 Elementen
  - 3 davon (Bundesland, Budget, Branchen) oeffnen jeweils einen eigenen kleinen Drawer
  - 2 davon (Preisgekroent, Studierende) sind Toggle-Buttons (variant wechselt zwischen `outline` und `default`)
  - State fuer 3 separate Drawer-open-Zustande (`bundeslandDrawerOpen`, `budgetDrawerOpen`, `branchenDrawerOpen`)

### Datei: `src/components/designers/MobileFilterDrawer.tsx`

- Wird durch eine neue, einfachere Komponente **`MobileFilterSheet.tsx`** ersetzt (oder stark umgebaut)
- Diese zeigt nur **einen** Filter-Typ pro Oeffnung (z.B. nur Bundesland-Checkboxen)
- Oeffnet sich von unten als Drawer/Sheet
- Hat einen "Fertig"-Button unten

### Betroffene Dateien

| Datei | Aenderung |
|-------|-----------|
| `src/components/designers/FilterBar.tsx` | Mobile-Bereich komplett umbauen: Grid mit einzelnen Buttons statt einem Filter-Button |
| `src/components/designers/MobileFilterSheet.tsx` (neu) | Generischer Bottom-Sheet fuer einen einzelnen Filter-Typ (Titel, Checkbox-Liste, Fertig-Button) |
| `src/components/designers/MobileFilterDrawer.tsx` | Kann entfernt werden (wird nicht mehr benoetigt) |

