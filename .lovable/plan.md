
# Website-Domain-Einzigartigkeit validieren

## Zusammenfassung
Beim Speichern der Website-URL im Designer-Profil soll geprüft werden, ob die Domain (inklusive Subdomains der gleichen Root-Domain) bereits von einem anderen Account verwendet wird. Bei Duplikaten erscheint eine rote Fehlermeldung mit Hinweis auf den Support.

## Umsetzung

### 1. Datenbank-Funktion erstellen
Eine neue PostgreSQL-Funktion `check_website_domain_unique` die:
- Die Root-Domain aus einer URL extrahiert (z.B. `www.example.com` → `example.com`)
- Prüft ob diese Root-Domain bereits in einem anderen Designer-Profil verwendet wird
- Auch Subdomains blockiert (z.B. wenn `example.com` existiert, wird `sub.example.com` abgelehnt und umgekehrt)

### 2. Frontend-Validierung erweitern
Im **ProfileEditor.tsx**:
- Beim Blur oder vor dem Speichern die Datenbank-Funktion aufrufen
- Bei Konflikt eine rote Fehlermeldung anzeigen: *"Diese Website-Domain wird bereits verwendet. Bitte kontaktiere den Support."*
- Das Speichern blockieren wenn die Domain nicht einzigartig ist

---

## Technische Details

### Datenbank-Migration
```sql
CREATE OR REPLACE FUNCTION check_website_domain_unique(
  p_website text,
  p_current_designer_id uuid
) RETURNS boolean
```

Die Funktion:
1. Extrahiert die Root-Domain (entfernt `www.`, Protokoll, Pfade)
2. Sucht nach anderen Profilen mit der gleichen oder verwandten Domain
3. Gibt `true` zurück wenn einzigartig, `false` wenn Duplikat

### Logik für Domain-Matching
- `example.com` blockiert auch `www.example.com`, `sub.example.com`
- `sub.example.com` blockiert auch `example.com`, `other.example.com`
- Verschiedene Root-Domains sind erlaubt (z.B. `service-a.com` und `service-b.com`)

### Frontend-Änderungen
- Neue async Validierung im `ProfileEditor.tsx`
- Fehlermeldung unter dem Website-Feld in Rot
- Speichern-Button deaktiviert bei Domain-Konflikt
