

# Sichtbare Checkbox-Kaestchen im Dropdown

## Problem
Aktuell zeigt die `DropdownMenuCheckboxItem` Komponente nur ein Haekchen-Icon wenn ausgewaehlt, aber kein sichtbares Checkbox-Kaestchen. Im Screenshot ist zu sehen, dass ein richtiges Quadrat (leer oder gefuellt) gewuenscht ist.

## Loesung
Die `DropdownMenuCheckboxItem` Komponente anpassen, sodass immer ein Checkbox-Kaestchen sichtbar ist - mit Haekchen wenn ausgewaehlt, leer wenn nicht ausgewaehlt.

---

## Technische Aenderung

### dropdown-menu.tsx anpassen

**Aktuell (Zeilen 91-112):**
```text
<span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
  <DropdownMenuPrimitive.ItemIndicator>
    <Check className="h-4 w-4" />
  </DropdownMenuPrimitive.ItemIndicator>
</span>
```

Das `ItemIndicator` wird nur angezeigt wenn `checked=true`. Daher ist bei unchecked nichts sichtbar.

**Neu:**
```text
<span className="absolute left-2 flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border border-primary">
  <DropdownMenuPrimitive.ItemIndicator>
    <Check className="h-3 w-3 text-primary" />
  </DropdownMenuPrimitive.ItemIndicator>
</span>
```

Das Kaestchen (border) ist immer sichtbar. Nur das Haekchen darin erscheint/verschwindet.

---

## Styling Details

| Element | Stil |
|---------|------|
| Kaestchen | `h-4 w-4 rounded-sm border border-primary` |
| Haekchen | `h-3 w-3 text-primary` (etwas kleiner als Kaestchen) |
| Bei checked | Hintergrund optional `bg-primary` mit weissem Haekchen |

### Option: Gefuellter Hintergrund bei checked

Fuer noch bessere Sichtbarkeit wie im Screenshot:
```text
<span className={cn(
  "absolute left-2 flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border border-primary",
  checked && "bg-primary text-primary-foreground"
)}>
```

---

## Datei-Aenderung

| Datei | Aenderung |
|-------|-----------|
| `src/components/ui/dropdown-menu.tsx` | DropdownMenuCheckboxItem mit sichtbarem Kaestchen |

---

## Erwartetes Ergebnis

Vorher:
```text
    Burgenland       (leer - kein visueller Indikator)
✓   Niederoesterreich  (nur Haekchen sichtbar)
```

Nachher:
```text
[ ] Burgenland         (leeres Kaestchen sichtbar)
[✓] Niederoesterreich  (Kaestchen mit Haekchen, gefuellt)
```

