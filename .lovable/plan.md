Profilbild-Thumbnail auf Designer-Karten

Wie bei der Fiverr-Referenz soll ein kleines rundes Profilbild (Avatar) links neben dem Namen auf jeder Designer-Karte erscheinen.

### Was sich aendert

**1. Datenmodell erweitern (`useDesigners.ts`)**

- Das Feld `avatarUrl` zum `DesignerWithPortfolio`-Interface hinzufuegen
- In der Transform-Logik (Step 6) die bereits geladene `avatar_url` aus `profileMap` einbinden:
  ```
  avatarUrl: profileMap[d.user_id]?.avatar_url || null,
  ```
- Kein zusaetzlicher API-Call noetig -- die Daten werden bereits ueber `fetchPublicProfiles` geladen

**2. Designer-Karte anpassen (`DesignerCard.tsx`)**

- Neben dem Namen ein kleines Avatar-Bild (ca. 28-32px) anzeigen, aehnlich wie bei Fiverr
- Layout der Namenszeile aendern: Avatar links, dann Name + Badges
- Verwendung der bestehenden `Avatar`/`AvatarImage`/`AvatarFallback`-Komponenten
- Fallback: Initialen des Designers bei fehlendem Bild

**3. Optimierte Thumbnail-URL**

- Supabase Storage unterstuetzt serverseitige Bild-Transformationen ueber URL-Parameter
- Fuer die Karten-Ansicht wird das Avatar-Bild per `supabase.storage.from('avatars').getPublicUrl(path, { transform: { width: 64, height: 64 } })` in einer kleinen Version geladen
- Da die Avatare aber als vollstaendige URLs gespeichert sind, wird stattdessen eine Hilfsfunktion erstellt, die den Supabase-Transform-Parameter (`?width=64&height=64`) an die bestehende URL anhaengt
- Damit wird ein ~64px Thumbnail geladen statt des vollen 400px-Bildes -- deutlich schnellere Ladezeit bei vielen Karten

### Technische Details

```text
Vorher (Namenszeile):
+----------------------------------+
| Name  [Plus] [Verified] [Award]  |
+----------------------------------+

Nachher (Namenszeile):
+--------------------------------------+
| (o) Name  [Plus] [Verified] [Award]  |
+--------------------------------------+
  ^-- 28-32px rundes Avatar
```

Dateien die geaendert werden:

- `src/hooks/useDesigners.ts` -- `avatarUrl` zum Interface und zur Transform-Logik
- `src/components/designers/DesignerCard.tsx` -- Avatar-Anzeige neben dem Namen
- Optional: kleine Utility-Funktion fuer Thumbnail-URL-Generierung