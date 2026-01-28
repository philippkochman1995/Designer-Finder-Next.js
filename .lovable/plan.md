
# URL-Synchronisation fuer Filter-Parameter

## Ziel
Alle aktiven Filter werden in der URL als Query-Parameter gespeichert und synchronisiert.

**Beispiel-URL:**
```
/designer?profession=webdesign&bundesland=Wien,Tirol&budget=€,€€&industry=technologie&awards=true&students=true
```

## Filter-Parameter Mapping

| Filter | URL-Parameter | Beispiel |
|--------|--------------|----------|
| Berufe | `profession` | `webdesign,grafikdesign` |
| Bundeslaender | `bundesland` | `Wien,Tirol` |
| Budget | `budget` | `€,€€` |
| Branchen | `industry` | `technologie,mode` |
| Preisgekroente | `awards` | `true` |
| Studierende | `students` | `true` |

---

## Technische Umsetzung

### 1. Neuer Custom Hook: useFilterParams

**Neue Datei: src/hooks/useFilterParams.ts**

Dieser Hook kapselt die gesamte URL-Synchronisation:

```
import { useSearchParams } from 'react-router-dom';
import { useCallback, useMemo } from 'react';

export function useFilterParams() {
  const [searchParams, setSearchParams] = useSearchParams();

  // URL -> State: Parameter auslesen
  const filters = useMemo(() => ({
    professions: searchParams.get('profession')?.split(',').filter(Boolean) || [],
    bundeslaender: searchParams.get('bundesland')?.split(',').filter(Boolean) || [],
    budgets: searchParams.get('budget')?.split(',').filter(Boolean) || [],
    industries: searchParams.get('industry')?.split(',').filter(Boolean) || [],
    showAwardWinners: searchParams.get('awards') === 'true',
    showStudents: searchParams.get('students') === 'true',
  }), [searchParams]);

  // State -> URL: Parameter setzen (mit History-Eintrag)
  const setFilter = useCallback((key, value) => {
    const newParams = new URLSearchParams(searchParams);
    
    if (Array.isArray(value)) {
      value.length > 0 ? newParams.set(key, value.join(',')) : newParams.delete(key);
    } else if (typeof value === 'boolean') {
      value ? newParams.set(key, 'true') : newParams.delete(key);
    }
    
    setSearchParams(newParams, { replace: false }); // replace: false = History-Eintrag
  }, [searchParams, setSearchParams]);

  // Alle Filter loeschen
  const clearAll = useCallback(() => {
    setSearchParams({}, { replace: false });
  }, [setSearchParams]);

  return { filters, setFilter, clearAll };
}
```

### 2. Designers.tsx refactoren

**Datei: src/pages/Designers.tsx**

Lokale State-Variablen durch den Hook ersetzen:

**Vorher (lokaler State):**
```
const [selectedBundeslaender, setSelectedBundeslaender] = useState<string[]>([]);
const [selectedBudgets, setSelectedBudgets] = useState<BudgetLevelType[]>(initialBudgets);
const [selectedIndustryLabels, setSelectedIndustryLabels] = useState<string[]>([]);
const [showAwardWinners, setShowAwardWinners] = useState(false);
const [showStudents, setShowStudents] = useState(false);
const [selectedProfessions] = useState<ProfessionType[]>(initialProfessions);
```

**Nachher (URL-synchronisiert):**
```
const { filters, setFilter, clearAll } = useFilterParams();

const selectedProfessions = filters.professions as ProfessionType[];
const selectedBundeslaender = filters.bundeslaender;
const selectedBudgets = filters.budgets as BudgetLevelType[];
const selectedIndustryLabels = filters.industries;
const showAwardWinners = filters.showAwardWinners;
const showStudents = filters.showStudents;
```

**Handler anpassen:**

```
const handleBundeslandChange = (bundesland: string) => {
  const newValue = selectedBundeslaender.includes(bundesland)
    ? selectedBundeslaender.filter((b) => b !== bundesland)
    : [...selectedBundeslaender, bundesland];
  setFilter('bundesland', newValue);
};

const handleBudgetChange = (budget: BudgetLevelType) => {
  const newValue = selectedBudgets.includes(budget)
    ? selectedBudgets.filter((b) => b !== budget)
    : [...selectedBudgets, budget];
  setFilter('budget', newValue);
};

const handleIndustryChange = (industry: string) => {
  const newValue = selectedIndustryLabels.includes(industry)
    ? selectedIndustryLabels.filter((i) => i !== industry)
    : [...selectedIndustryLabels, industry];
  setFilter('industry', newValue);
};

const handleClearAll = () => clearAll();

const handleRemoveFilter = (type, value) => {
  switch (type) {
    case 'bundesland':
      setFilter('bundesland', selectedBundeslaender.filter((b) => b !== value));
      break;
    case 'budget':
      setFilter('budget', selectedBudgets.filter((b) => b !== value));
      break;
    case 'industry':
      setFilter('industry', selectedIndustryLabels.filter((i) => i !== value));
      break;
  }
};
```

---

## Datei-Aenderungen

| Datei | Aenderung |
|-------|-----------|
| `src/hooks/useFilterParams.ts` | **NEU** - Custom Hook fuer URL-Synchronisation |
| `src/pages/Designers.tsx` | useState durch useFilterParams ersetzen, Handler anpassen |

---

## Erwartetes Verhalten

| Aktion | Ergebnis |
|--------|----------|
| Filter aendern | URL aktualisiert sich sofort |
| Seite refreshen (F5) | Filter bleiben aktiv |
| URL teilen | Empfaenger sieht gleiche Filter |
| Zurueck-Button | Vorherige Filter-Kombination |
| Vorwaerts-Button | Naechste Filter-Kombination |
| "Alle Filter loeschen" | URL wird geleert, alle Filter weg |

---

## Beispiel-Workflow

```
1. User oeffnet /designer
2. Waehlt "Wien" → URL: /designer?bundesland=Wien
3. Waehlt "€€" → URL: /designer?bundesland=Wien&budget=€€
4. Aktiviert "Preisgekroent" → URL: /designer?bundesland=Wien&budget=€€&awards=true
5. Klickt Zurueck → URL: /designer?bundesland=Wien&budget=€€ (Awards weg)
6. Teilt Link → Freund sieht exakt die gleichen Filter
```
