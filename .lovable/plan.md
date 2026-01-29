
# Fix: Slideshow-Navigation oeffnet Detailseite

## Problem

Die DesignerCard ist komplett in einen `<Link>` gewickelt. Wenn man auf die Slideshow-Pfeile klickt, wird zwar `e.stopPropagation()` aufgerufen, aber nicht `e.preventDefault()`. Bei einem Link reicht `stopPropagation()` allein nicht aus - der Link fuehrt trotzdem die Navigation aus.

## Loesung

In allen Button-Handlern zusaetzlich `e.preventDefault()` aufrufen:

| Handler | Aktuell | Korrektur |
|---------|---------|-----------|
| handlePrevImage | stopPropagation | + preventDefault |
| handleNextImage | stopPropagation | + preventDefault |
| handleFavorite | stopPropagation | + preventDefault |
| Dots onClick | Bereits korrekt | - |

## Betroffene Datei

`src/components/designers/DesignerCard.tsx`

## Aenderungen

### handlePrevImage (Zeile 23-26)
```typescript
const handlePrevImage = (e: React.MouseEvent) => {
  e.stopPropagation();
  e.preventDefault();  // NEU
  setCurrentImageIndex((prev) => (prev === 0 ? totalImages - 1 : prev - 1));
};
```

### handleNextImage (Zeile 28-31)
```typescript
const handleNextImage = (e: React.MouseEvent) => {
  e.stopPropagation();
  e.preventDefault();  // NEU
  setCurrentImageIndex((prev) => (prev === totalImages - 1 ? 0 : prev + 1));
};
```

### handleFavorite (Zeile 33-37)
```typescript
const handleFavorite = (e: React.MouseEvent) => {
  e.stopPropagation();
  e.preventDefault();  // NEU
  setIsFavorite(!isFavorite);
  onToggleFavorite?.(designer.id);
};
```

## Warum beide Methoden noetig sind

- `stopPropagation()`: Verhindert, dass das Event zu Parent-Elementen bubbled
- `preventDefault()`: Verhindert die Standard-Aktion des Elements (bei Links: Navigation)

Da die Buttons innerhalb eines `<Link>` liegen, muss die Link-Navigation explizit verhindert werden.

## Aufwand

Minimal - nur 3 Zeilen hinzufuegen in einer Datei.
