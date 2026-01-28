
# Dropdown offen halten bei Checkbox-Auswahl

## Problem
Aktuell schliesst sich das Dropdown-Menu nach jedem Checkbox-Klick automatisch. Das macht es unmoeglich, mehrere Filter schnell hintereinander auszuwaehlen.

## Loesung
Das DropdownMenu auf "kontrolliert" umstellen, sodass es offen bleibt wenn Checkboxen angeklickt werden. Nur wenn ausserhalb geklickt wird oder Escape gedrueckt wird, schliesst es sich.

---

## Technische Aenderungen

### FilterBar.tsx anpassen

**1. State fuer offene Dropdowns hinzufuegen**

```text
const [bundeslandOpen, setBundeslandOpen] = useState(false);
const [budgetOpen, setBudgetOpen] = useState(false);
const [industriesOpen, setIndustriesOpen] = useState(false);
```

**2. DropdownMenu kontrolliert machen**

Vorher:
```text
<DropdownMenu>
```

Nachher:
```text
<DropdownMenu open={bundeslandOpen} onOpenChange={setBundeslandOpen}>
```

**3. Checkbox-Item Event-Propagation stoppen**

Um zu verhindern, dass das Dropdown beim Klick auf eine Checkbox schliesst:

```text
<DropdownMenuCheckboxItem
  onSelect={(e) => e.preventDefault()}
  ...
>
```

---

## Vollstaendige Aenderung pro Dropdown

### Bundesland Dropdown

```text
<DropdownMenu open={bundeslandOpen} onOpenChange={setBundeslandOpen}>
  <DropdownMenuTrigger asChild>
    <Button variant="outline" className="gap-2">
      Bundesland
      <ChevronDown className="h-4 w-4" />
    </Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent className="z-50 w-56 bg-popover">
    {BUNDESLAENDER_AT.map((bundesland) => (
      <DropdownMenuCheckboxItem
        key={bundesland}
        checked={selectedBundeslaender.includes(bundesland)}
        onCheckedChange={() => onBundeslandChange(bundesland)}
        onSelect={(e) => e.preventDefault()}
      >
        {bundesland}
      </DropdownMenuCheckboxItem>
    ))}
  </DropdownMenuContent>
</DropdownMenu>
```

### Budget und Branchen
Gleiche Aenderung fuer beide anderen Dropdowns.

---

## Datei-Aenderung

| Datei | Aenderung |
|-------|-----------|
| `src/components/designers/FilterBar.tsx` | State hinzufuegen, Dropdowns kontrolliert machen, onSelect preventDefault |

---

## Erwartetes Ergebnis

Vorher:
- Klick auf Checkbox -> Dropdown schliesst -> muss neu geoeffnet werden

Nachher:
- Klick auf Checkbox -> Dropdown bleibt offen -> weitere Auswahl moeglich
- Klick ausserhalb oder Escape -> Dropdown schliesst
