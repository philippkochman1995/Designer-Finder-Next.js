

## Anpassungen an der Preistabelle (PricingTable)

### 1. Features entfernen
- **Branchen-Match** und **Internationaler Markt** werden aus der `FEATURE_LABELS`-Liste entfernt, sodass sie in keiner Tier-Karte mehr angezeigt werden.

### 2. Standorte mit konkreten Angaben
- Das Feature "Mehrere Standorte" wird umbenannt und tier-spezifisch dargestellt:
  - **Free / Plus**: X-Icon, "1 Standort" (ausgegraut)
  - **Studio**: Check-Icon, "2 Standorte (z.B. Wien und Graz)"
  - **Agency**: Check-Icon, "3 Standorte"
- Dazu wird `multipleLocations` in `membership.ts` von `boolean` auf eine Zahl umgestellt (free: 1, plus: 1, studio: 2, agency: 3), und die Anzeige-Logik in der PricingTable entsprechend angepasst.

### 3. Tooltip bei "Bevorzugtes Ranking"
- Neben dem Text "Bevorzugtes Ranking" erscheint ein kleines, dezentes Info-Icon (Lucide `Info`, grau, ca. 14px) mit einem Tooltip.
- Tooltip-Text (sinngemäss): *"Plus-, Studio- und Agency-Profile werden in den Suchergebnissen immer vor Free-Profilen angezeigt. Innerhalb jeder Gruppe wird die Reihenfolge zufällig gemischt -- es gibt kein festes Ranking."*
- Verwendet die bereits vorhandenen `Tooltip`-Komponenten aus `@radix-ui/react-tooltip`.

### Technische Details

**Dateien die geaendert werden:**

1. **`src/lib/membership.ts`**
   - `multipleLocations` von `boolean` auf `number` aendern (1, 1, 2, 3)
   - `industryMatch` und `internationalMarket` koennen aus dem features-Interface entfernt werden

2. **`src/components/dashboard/PricingTable.tsx`**
   - `FEATURE_LABELS`: Eintraege fuer `industryMatch` und `internationalMarket` entfernen
   - `multipleLocations`-Eintrag wird zu einer Custom-Render-Zeile mit tier-spezifischem Text:
     - Wert 1: ausgegraut "1 Standort"
     - Wert 2: "2 Standorte (z.B. Wien und Graz)"
     - Wert 3: "3 Standorte"
   - Import von `Info` aus lucide-react, `Tooltip/TooltipTrigger/TooltipContent/TooltipProvider` aus UI-Komponenten
   - Bei "Bevorzugtes Ranking" ein `Info`-Icon mit Tooltip einfuegen

