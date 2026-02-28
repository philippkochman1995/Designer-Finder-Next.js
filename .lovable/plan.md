

## Problem

Beim `signUp()` erstellt Supabase sofort einen Auth-User und gibt eine Session zurück — auch wenn die E-Mail noch nicht bestätigt wurde. Der `AuthContext` erkennt diese Session und zeigt den User als eingeloggt an (Avatar "U" im Header, Zugang zum Dashboard).

## Ursache

Zwei Stellen sind betroffen:

1. **`Register.tsx`** (Zeile 54-60): Nach `signUp()` wird der User nicht ausgeloggt. Supabase setzt automatisch eine Session, die der `AuthContext` aufnimmt.

2. **`AuthContext.tsx`**: Es gibt keine Prüfung, ob die E-Mail des Users bestätigt ist (`email_confirmed_at`). Jeder User mit Session wird als authentifiziert behandelt.

## Lösung

### 1. Register.tsx — Nach signUp sofort ausloggen

Nach dem erfolgreichen `signUp()` und `register_as_designer` RPC-Aufruf sofort `supabase.auth.signOut()` aufrufen, damit keine unbestätigte Session aktiv bleibt.

### 2. AuthContext.tsx — Unbestätigte User ignorieren

In der Auth-State-Logik prüfen: Wenn `user.email_confirmed_at` null ist, den User als nicht eingeloggt behandeln (`setUser(null)`, `setSession(null)`). Das betrifft:
- `onAuthStateChange` Callback
- `initializeAuth` Funktion

Google-OAuth-User haben `email_confirmed_at` automatisch gesetzt und sind davon nicht betroffen.

### 3. Header.tsx — Keine Änderung nötig

Der Header reagiert bereits korrekt auf `user` aus dem AuthContext. Wenn `user` null ist, wird der Login/Register-Button angezeigt.

## Technische Details

```text
Register Flow (vorher):
  signUp() → Session aktiv → AuthContext zeigt User → Avatar sichtbar

Register Flow (nachher):
  signUp() → signOut() → keine Session → AuthContext: kein User → Login-Button sichtbar
  
  Zusätzlich: AuthContext filtert unbestätigte User als Sicherheitsnetz
```

