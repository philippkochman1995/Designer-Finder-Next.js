
# Mobile Hero-Redesign und Designer-Preview auf der Startseite

## Was sich aendert

### 1. Hero Section auf Mobil (ohne Hintergrundbild)
- Auf Mobilgeraeten (unter 768px) wird das Hintergrundbild ausgeblendet
- Die Card verliert ihren Rahmen/Schatten und wird zur normalen, vollbreiten Section
- Auf Desktop bleibt alles wie bisher (Hintergrundbild + Card)

### 2. Neue Section: "Designer entdecken" (nur Mobil sichtbar)
- Unterhalb der Hero Section erscheint eine neue Section mit 4 zufaelligen Designer-Karten
- Die Karten nutzen die bestehende `DesignerCard`-Komponente im 2-Spalten-Grid
- Darunter ein Button "Noch mehr Designer entdecken", der zu `/designer` navigiert
- Auf Desktop wird diese Section ausgeblendet (da die Hero Section dort bereits dominant ist)

## Technische Details

### HeroSection.tsx Aenderungen
- Hintergrundbild: `hidden md:block` hinzufuegen, damit es nur ab md sichtbar ist
- Card-Wrapper: Auf Mobil kein `Card`, sondern ein einfaches `div` ohne Border/Schatten. Ab `md:` wird die Card mit bisherigem Styling angezeigt
- Container: Auf Mobil kein `min-h-[calc(100vh-4rem)]` und kein `items-center`, stattdessen normales Padding

### Neue Komponente: FeaturedDesigners.tsx (src/components/home/FeaturedDesigners.tsx)
- Nutzt den bestehenden `useDesigners`-Hook ohne Filter, um alle Designer zu laden
- Nimmt die ersten 4 Designer aus dem bereits zufaellig sortierten Ergebnis
- Zeigt sie in einem 2-Spalten-Grid mit `DesignerCard`
- Darunter ein `Button` mit Variant `outline` und Text "Noch mehr Designer entdecken" der zu `/designer` navigiert
- Die gesamte Section hat `md:hidden`, ist also nur auf Mobil sichtbar

### Index.tsx Aenderung
- Import und Einbinden der neuen `FeaturedDesigners`-Komponente unterhalb von `HeroSection`
