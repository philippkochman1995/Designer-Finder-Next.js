# CSR-only zu SSR: Architektur und Migrationsschritte

## 1. Ziel und Scope

Diese Dokumentation beschreibt, wie aus der ursprünglichen CSR-only App eine SSR-fähige App wurde.  
Hauptquelle ist der Migrations-Commit `9adffef` vom **23. Februar 2026**.

Ziel der Migration:
1. Serverseitiges HTML für öffentliche Seiten liefern.
2. SEO-relevante Head-Tags serverseitig ausgeben.
3. React-Query Daten serverseitig vorladen und clientseitig hydratisieren.
4. Staging-Deployment mit Passwortschutz und Healthcheck betreiben.
5. SSR-Fallback auf CSR-Shell sicherstellen, falls Rendern fehlschlägt.

Nicht-Ziel:
1. Vollständige serverseitige Session-Auth für geschützte Dashboard-Routen.
2. Austausch von Supabase oder React Query.

---

## 2. Architektur (vorher vs. nachher)

### 2.1 Vorher: CSR-only

1. `index.html` enthielt nur `<div id="root"></div>` und lud `/src/main.tsx`.
2. `src/main.tsx` führte direkt `createRoot(...).render(<App />)` aus.
3. `src/App.tsx` enthielt Router, Provider und Routen in einer großen Client-Komposition.
4. Datenlogik lag primär in Hooks (`useDesigners`, `useDesignerProfile`, `useSearchDesigners`, `useSharedList`).
5. Kein eigener Node-Server für SSR.

### 2.2 Nachher: SSR-Architektur

1. **Entry-Split**:
   - Client: `src/entry-client.tsx`
   - Server: `src/entry-server.tsx`
   - `src/main.tsx` wird nur noch Alias auf `entry-client`.
2. **Node SSR Runtime** in `server/server.mjs`:
   - Dev-Modus via Vite middleware.
   - Prod-Modus mit vorgebautem `dist/client` + `dist/server/entry-server.js`.
3. **Template-Injektion** in `index.html`:
   - `<!--app-head-->`
   - `<!--app-html-->`
   - `<!--react-query-state-->`
4. **Shared App Composition**:
   - Provider in `src/app/AppProviders.tsx`
   - Routing in `src/app/AppRoutes.tsx`
   - QueryClient Factory in `src/app/queryClient.ts`
5. **SSR Data-Prefetch Layer**:
   - `src/ssr/prefetch.ts` lädt routeabhängige Daten vor und bestimmt HTTP-Status.
6. **Hydration-Vertrag**:
   - Server dehydratisiert Query Cache.
   - Client hydratisiert mit `window.__REACT_QUERY_STATE__`.
7. **Staging Operations**:
   - Render Blueprint in `render.yaml`.
   - Basic Auth + `/healthz` über `server/auth.mjs`.

### 2.3 Request-Lifecycle (neu)

1. Request trifft auf `server/server.mjs`.
2. Optional:
   - `/healthz` sofort `200 ok`.
   - Basic Auth Prüfung (wenn Env gesetzt).
3. In Produktion:
   - statische Assets aus `dist/client` direkt ausliefern.
4. Für HTML-Routen:
   - `render(url, meta)` aus `entry-server` aufrufen.
   - `prefetchPublicRouteData` ausführen.
   - `renderToString` mit `StaticRouter`.
   - Head + HTML + dehydrated state in Template injizieren.
5. Fehlerfall:
   - SSR-Fehler -> CSR-Shell-Fallback mit leerem App-HTML, aber funktionierendem Client-Boot.

---

## 3. Detail-Schritte (chronologisch)

## Schritt 1: HTML-Shell SSR-fähig machen

Ziel:
CSR-Template in SSR-Injektionstemplate umstellen.

Änderungen:
1. `index.html`:
   - `<!--app-head-->` im `<head>`.
   - `<div id="root"><!--app-html--></div>`.
   - `<!--react-query-state-->`.
   - Client-Einstieg auf `/src/entry-client.tsx`.

Warum:
Server muss Head, Markup und Zustand in feste Marker schreiben können.

Validierung:
1. Nach SSR-Render enthält Antwort bereits HTML-Inhalt.
2. Head enthält serverseitig erzeugte Meta/Title.

## Schritt 2: Client/Server Entry trennen

Ziel:
Client-Hydration von Server-Rendering entkoppeln.

Änderungen:
1. Neu `src/entry-client.tsx`:
   - `hydrateRoot` wenn bereits SSR-HTML vorhanden.
   - `createRoot` als Fallback.
2. Neu `src/entry-server.tsx`:
   - `renderToString` + `StaticRouter`.
   - Übergabe von `status`, `head`, `dehydratedState`.
3. `src/main.tsx` wird auf `import "./entry-client";` reduziert.

Warum:
SSR benötigt eigenen Server-Einstieg; Client braucht Hydration statt immer Full-Render.

Validierung:
1. SSR-Seite hydratisiert ohne kompletten DOM-Reset.
2. CSR-Fallback rendert weiterhin.

## Schritt 3: App-Komposition für SSR wiederverwendbar machen

Ziel:
Gleiche Provider- und Route-Struktur in Client und Server verwenden.

Änderungen:
1. Neu `src/app/AppProviders.tsx`.
2. Neu `src/app/AppRoutes.tsx`.
3. Neu `src/app/queryClient.ts`.
4. `src/App.tsx` auf neue Bausteine umgestellt.

Warum:
Server und Client müssen dieselbe Struktur rendern, sonst Hydration-Mismatches.

Validierung:
1. `AppRoutes` ist single source of truth für Routing.
2. Hydration-Warnungen bleiben aus (abseits bewusst unterdrückter UI-Islands).

## Schritt 4: Datenzugriff von Hooks in Data-Layer extrahieren

Ziel:
Datenfunktionen serverseitig im Prefetch verwenden können.

Änderungen:
1. Neu:
   - `src/data/designers.ts`
   - `src/data/designerProfile.ts`
   - `src/data/searchDesigners.ts`
   - `src/data/sharedList.ts`
2. Hooks auf dünne Query-Wrapper reduziert:
   - `useDesigners`, `useDesignerProfile`, `useSearchDesigners`, `useSharedList`.

Warum:
Prefetch braucht direkte `fetch*`-Funktionen ohne Hook-Kontext.

Validierung:
1. Hooks verwenden `get*QueryKey` + `fetch*`.
2. Prefetch kann dieselben Query Keys/Fetcher nutzen.

## Schritt 5: SSR-sichere Supabase-Integration einführen

Ziel:
Serverzugriff ohne Browser-Storage und ohne `window`-Abhängigkeit.

Änderungen:
1. Neu `src/integrations/supabase/server.ts`:
   - `persistSession: false`, `autoRefreshToken: false`.
2. `src/integrations/supabase/client.ts`:
   - Browser-Guards für `localStorage`/Session-Optionen.
3. `src/lib/fetchDesignerNames.ts`:
   - optionaler Supabase-Client parameterisiert.

Warum:
Node-SSR darf keine Browser-APIs voraussetzen.

Validierung:
1. SSR läuft ohne `ReferenceError: window/localStorage`.
2. Datenfunktionen können wahlweise Browser- oder Server-Client nutzen.

## Schritt 6: Route-basiertes SSR-Prefetching implementieren

Ziel:
Nur relevante öffentliche Routen serverseitig vorladen und Status korrekt setzen.

Änderungen:
1. Neu `src/ssr/prefetch.ts`:
   - Erkennung bekannter Routen.
   - Prefetch für:
     - `/`
     - `/designer`
     - `/profil/:slug`
     - `/suche?q=...`
     - `/merkliste/s/:shareCode`
   - 404 für unbekannte Routen und fehlende Profile/Shared Lists.
2. `src/entry-server.tsx` ruft `prefetchPublicRouteData` vor `renderToString` auf.

Warum:
SSR muss HTTP-Status und Datenbestand vor Rendern kennen.

Validierung:
1. Unbekannte Route ergibt `status: 404`.
2. Profil ohne Daten ergibt `status: 404`.
3. Prefetched Queries erscheinen im dehydrated state.

## Schritt 7: Node SSR Server bauen (Dev + Prod)

Ziel:
Eigene SSR-Runtime außerhalb reiner Vite-Preview schaffen.

Änderungen:
1. Neu `server/server.mjs`:
   - Dev: Vite middleware + `ssrLoadModule`.
   - Prod: `dist/client` + `dist/server` laden.
   - statische Dateiauslieferung.
   - Template-Injektion.
   - CSR-Fallback bei SSR-Fehlern.
2. Utility `escapeForInlineScript` gegen HTML-Breakout in JSON-State.
3. HTTP Status aus `renderResult.status` wird übernommen.

Warum:
SSR benötigt kontrollierten Request/Response-Layer.

Validierung:
1. `npm run dev:ssr` liefert SSR-HTML.
2. `npm run build:ssr && npm run start:ssr` funktioniert.
3. Bei absichtlichem SSR-Fehler greift Fallback.

## Schritt 8: Build- und Runtime-Verträge anpassen

Ziel:
SSR in lokale und CI-Workflows integrieren.

Änderungen:
1. `package.json`:
   - `dev:ssr`
   - `build:ssr`
   - `start:ssr`
2. `vite.config.ts`:
   - `build.target = "esnext"`
   - `ssr.noExternal = ["react-helmet-async"]`

Warum:
Serverbundle und Clientbundle müssen konsistent gebaut werden.

Validierung:
1. Beide Bundles landen in `dist/client` und `dist/server`.
2. `react-helmet-async` funktioniert im SSR-Betrieb.

## Schritt 9: SSR-Safety für Browser-only Code ergänzen

Ziel:
Client-only APIs in SSR-Pfaden absichern.

Änderungen:
1. `src/integrations/lovable/index.ts`:
   - OAuth-Init nur im Browser.
2. `src/hooks/useTrackEvent.ts`:
   - sessionStorage/window nur mit Guards.
3. `src/test/setup.ts`:
   - `matchMedia` nur setzen, wenn `window` vorhanden.
4. `src/hooks/useSharedList.ts`:
   - `window.location.origin` guarden.

Warum:
Vermeidet serverseitige Laufzeitfehler.

Validierung:
1. SSR-Tests laufen in Node-Umgebung stabil.
2. Keine Browser-API Exceptions im Serverlog.

## Schritt 10: Staging mit Render + Basic Auth operationalisieren

Ziel:
Getrennte, geschützte SSR-Staging-Umgebung bereitstellen.

Änderungen:
1. Neu `render.yaml`:
   - Build `npm ci && npm run build:ssr`
   - Start `npm run start:ssr`
   - Healthcheck `/healthz`
2. Neu `server/auth.mjs`:
   - Basic Auth Helper + `WWW-Authenticate`.
3. Neu `docu/render-staging.md`:
   - Setup-Ablauf für Branch `staging` und Env Vars.

Warum:
Sichere Vorabprüfung der SSR-App vor Promotion auf `main`.

Validierung:
1. `/healthz` ohne Auth erreichbar.
2. Sonstige Seiten sind mit Basic Auth geschützt, wenn Env gesetzt.

---

## 4. Öffentliche Schnittstellen und Verträge

### 4.1 Scripts

In `package.json`:
1. `npm run dev:ssr`
2. `npm run build:ssr`
3. `npm run start:ssr`

### 4.2 Environment Variablen

Für SSR-Betrieb relevant:
1. `NODE_ENV`
2. `PORT`
3. `VITE_SUPABASE_URL`
4. `VITE_SUPABASE_PUBLISHABLE_KEY`
5. `STAGING_BASIC_AUTH_USER` (optional, staging)
6. `STAGING_BASIC_AUTH_PASS` (optional, staging)

### 4.3 SSR Global

1. `window.__REACT_QUERY_STATE__?: DehydratedState` in `src/ssr-globals.d.ts`.

### 4.4 Exportierte SSR-Kernfunktionen

1. `render(...)` in `src/entry-server.tsx`.
2. `prefetchPublicRouteData(...)` in `src/ssr/prefetch.ts`.
3. `createServerSupabaseClient()` in `src/integrations/supabase/server.ts`.

---

## 5. Testnachweise

1. `src/ssr/entry-server.test.ts`:
   - SSR-Output + Head + Status-Propagation.
2. `src/ssr/prefetch.test.ts`:
   - known route, unknown route, 404-Pfade, Query-Prefetch.
3. `src/ssr/staging-auth.test.ts`:
   - Auth on/off, Credentials, 401 Header, Healthcheck-Erkennung.
4. `src/test/setup.ts`:
   - SSR-verträgliche Testumgebung.

---

## 6. Replikations-Checkliste für künftiges Codex

1. SSR-Template-Platzhalter in `index.html` einführen.
2. `entry-client` und `entry-server` splitten.
3. Provider/Routes/QueryClient in wiederverwendbare Module extrahieren.
4. Data-Layer aus Hooks auslagern (`fetch*`, `get*QueryKey`).
5. Serverfähigen Backend-Client ergänzen.
6. Routebasiertes Prefetch + Status-Mapping umsetzen.
7. Node SSR-Server für Dev/Prod implementieren.
8. Build-Skripte und Vite SSR-Optionen ergänzen.
9. Browser-only APIs per Guards absichern.
10. SSR-Tests und Staging-Auth-Tests hinzufügen.
11. Deployment-Blueprint + Healthcheck + optional Basic Auth konfigurieren.

---

## 7. Grenzen und offene Punkte

1. Migration ist als großer Sammel-Commit erfolgt; Feingranularität einzelner Zwischenentscheidungen ist nicht versioniert.
2. Dashboard-Routen sind als bekannte Pfade berücksichtigt, aber ohne vollständiges serverseitiges Auth-Rendering.
3. Fehlerfall ist bewusst robust auf CSR-Fallback ausgelegt, nicht auf Hard-Fail.
