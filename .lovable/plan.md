
# Fix: Designer kann eigenes Profil nicht bearbeiten

## Problem-Analyse

Dein Designer-Profil existiert in der Datenbank:
- `designer_profile_id`: ce5c148e-4366-407d-aa06-5e547f533b45
- `user_id`: f17d3c98-1c77-4064-b728-a5d417acde4e
- `is_visible`: false

Aber die aktuelle RLS-Policy blockiert den Zugriff:

```
Policy: "Anyone can view visible designer profiles"
Using Expression: (is_visible = true)
```

Diese Policy ist fuer die oeffentliche Suche gedacht - Designer sollten aber IMMER ihr eigenes Profil lesen koennen.

## Loesung

Eine neue RLS-Policy hinzufuegen, die dem Besitzer den Lesezugriff erlaubt:

### SQL Migration

```sql
-- Designer koennen ihr eigenes Profil immer lesen
CREATE POLICY "Designers can view own profile"
ON public.designer_profiles
FOR SELECT
TO authenticated
USING (user_id = auth.uid());
```

## Warum das funktioniert

PostgreSQL RLS kombiniert mehrere Policies mit OR. Das bedeutet:
- ENTWEDER `is_visible = true` (oeffentlich sichtbar)
- ODER `user_id = auth.uid()` (eigenes Profil)

So kann jeder sein eigenes Profil bearbeiten, auch wenn es nicht oeffentlich sichtbar ist.

## Betroffene Tabelle

`designer_profiles` - nur eine neue Policy hinzufuegen

## Aufwand

Minimal - eine SQL-Zeile als Migration
