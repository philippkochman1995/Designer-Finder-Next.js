

# Filter von Dropdowns zu Checkboxen umstellen

## Zusammenfassung
Die drei Filtergruppen (Bundesland, Budget, Branchen) werden von Dropdown-Menus auf direkt sichtbare Checkbox-Listen umgestellt. Das ermoeglicht schnelleres Filtern ohne zusaetzliche Klicks.

---

## Aenderungen

### FilterBar.tsx komplett refactoren

**Entfernen:**
- DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuCheckboxItem
- ChevronDown Icon

**Hinzufuegen:**
- Checkbox Komponente aus `@/components/ui/checkbox`

---

## Neues Layout

### Struktur

```text
+--------------------------------------------------+
| BUNDESLAND                                        |
| [ ] Wien  [ ] Niederoesterreich  [ ] Steiermark  |
| [ ] Oberoesterreich  [ ] Tirol  [ ] Salzburg     |
| [ ] Kaernten  [ ] Vorarlberg  [ ] Burgenland     |
+--------------------------------------------------+
| BUDGET                                            |
| [ ] € - Einsteiger  [ ] €€ - Standard  [ ] €€€  |
+--------------------------------------------------+
| BRANCHEN                                          |
| [ ] Events  [ ] Finanzen & Recht  [ ] Gesundheit |
| [ ] Handel  [ ] Handwerk  [ ] Immobilien  ...    |
+--------------------------------------------------+
| [Toggle] Preisgekroente  [Toggle] Studierende    |
| [Alle Filter loeschen]                           |
+--------------------------------------------------+
```

---

## Technische Details

### Neue Imports

```text
- Checkbox aus '@/components/ui/checkbox'
- Label bleibt
- Entfernen: DropdownMenu-Komponenten, ChevronDown
```

### Checkbox-Gruppe Struktur

Jede Filtergruppe besteht aus:
1. Ueberschrift (z.B. "Bundesland")
2. Flexbox-Container mit Checkboxen
3. Jede Checkbox: Icon + Label, klickbar

### Beispiel einer Checkbox-Zeile

```text
<div className="flex items-center gap-2">
  <Checkbox
    id="bundesland-wien"
    checked={selectedBundeslaender.includes('Wien')}
    onCheckedChange={() => onBundeslandChange('Wien')}
  />
  <Label htmlFor="bundesland-wien" className="cursor-pointer">
    Wien
  </Label>
</div>
```

---

## Styling

### Filtergruppen-Container

```text
- Hintergrund: bg-card oder bg-muted/30
- Rundung: rounded-lg
- Padding: p-4
- Abstand zwischen Gruppen: space-y-4
```

### Checkbox-Grid

```text
- Display: flex flex-wrap
- Gap: gap-x-6 gap-y-2
- Fuer Branchen: evtl. 2-3 Spalten mit grid
```

---

## Responsive Verhalten

- Desktop: Alle Checkboxen nebeneinander in Wrap
- Mobile: Checkboxen umbrechen automatisch
- Branchen (12 Stueck): Optional in collapsible Section

---

## Datei-Aenderung

| Datei | Aenderung |
|-------|-----------|
| `src/components/designers/FilterBar.tsx` | Dropdowns durch Checkbox-Gruppen ersetzen |

### Keine weiteren Aenderungen noetig
- Props-Interface bleibt identisch
- Designers.tsx bleibt unveraendert
- Active Filter Pills bleiben erhalten

---

## Erwartetes Ergebnis

Vorher:
- 3 Buttons die man klicken muss um Dropdown zu oeffnen
- Dann Auswahl treffen

Nachher:
- Alle Optionen sofort sichtbar
- Ein Klick auf Checkbox aktiviert/deaktiviert Filter
- Schnelleres Arbeiten mit Filtern

