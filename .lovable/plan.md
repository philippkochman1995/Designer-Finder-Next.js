
# Plan: Meta-Infos im ProfileHeader vereinfachen

## Ziel
Die Eigenschaften (Beruf, Budget, Erfahrung) im ProfileHeader sollen durch Mittelpunkte (·) getrennt werden - genau wie auf der DesignerCard. Nur die Location behält das MapPin-Icon.

## Änderungen

### Datei: `src/components/profile/ProfileHeader.tsx`

1. **Imports bereinigen** (Zeile 2)
   - Entfernen: `Briefcase`, `Clock`, `Wallet`
   - Behalten: `Check`, `Award`, `GraduationCap`, `MapPin`

2. **Meta-Info Bereich umbauen** (Zeilen 64-87)
   
   **Vorher:** Separate divs mit Icons für jede Eigenschaft
   
   **Nachher:**
   ```tsx
   {/* Meta Info */}
   <div className="flex flex-wrap items-center gap-x-1 gap-y-2 text-sm text-muted-foreground">
     <span>{professionLabel}</span>
     <span>·</span>
     <span>{designer.budget}</span>
     {designer.yearsExperience && (
       <>
         <span>·</span>
         <span>{designer.yearsExperience} Jahre Erfahrung</span>
       </>
     )}
   </div>
   
   {/* Location - behält MapPin */}
   <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
     <MapPin className="h-4 w-4" />
     <span>{locationString}</span>
   </div>
   ```

## Ergebnis
- Beruf, Budget und Erfahrung werden durch `·` getrennt (wie DesignerCard)
- Location bleibt als separate Zeile mit MapPin-Icon
- Konsistentes Design zwischen Karten-Übersicht und Detail-Seite
