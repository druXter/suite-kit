# Konventionen der Suite

Was neben dem Aussehen ([DESIGN.md](DESIGN.md)) in allen Tools gleich sein soll: Aufbau, Betrieb, Sicherheit,
Datenschutz, Tests und Doku. Die Regeln sind aus dem Stand der Tools abgeleitet (geprüft am 2026-10-24, Abschnitt
[Prüfung](#prüfung-vom-2026-10-24)) - meist hat ein Tool sie schon gut gelöst, die anderen ziehen nach.

**Ein Tool weicht nur mit Begründung ab** und schreibt sie in sein README bzw. seine `CLAUDE.md`. Eine Regel ändert
man hier und zieht dann alle Tools nach, nicht umgekehrt.

## Aufbau eines Tools

* **Stack:** Next.js (App Router), React, Prisma mit SQLite, Tailwind 4, `suite-kit` als Git-Abhängigkeit mit
  festem Tag. **Alle Tools auf derselben Next-Minor-Version**: Sicherheitskorrekturen kommen über Minor-Versionen,
  ein Tool auf einem alten Stand ist die Lücke der ganzen Suite.
* **Ein Prisma-Client pro Tool** in `app/lib/prisma.ts`, nie `new PrismaClient()` in einer Seite oder Route (jeder
  Client hält eigene Verbindungen und eigenen Speicher, in der Entwicklung kommt bei jedem Hot Reload einer dazu).
* **Logik in `app/lib`**, rein und testbar, wo es geht (`buildX` rein, `loadX` liest die Datenbank). Seiten und
  Server Actions sind dünne Adapter. Eine Regel, die an zwei Stellen gilt (z.B. Kapazität, Rechte), hat genau eine
  Funktion.
* **Oberfläche nur aus `app/ui/kit`** (re-exportiert `suite-kit/ui`), siehe DESIGN.md. Eingabefelder immer mit
  `inputClass` bzw. `fieldClass` (eigene Breite), Beschriftung mit `labelClass`, Knöpfe mit `buttonClass` - nie die
  Klassen kopieren (sonst fehlen z.B. die 16 px unter `sm` und iOS zoomt ins Formular). Bewusste Ausnahmen mit Kommentar
  (Live-Steuerung in Zeitplan: größere Knöpfe für die Bedienung mit einer Hand).
* **Skripte im Hauptordner** (`create-user.js`, `auskunft.js`, Migrationen, `seed.js` …, seit 2026-11-21): eigenständige
  Node-Skripte als CommonJS (`.js`, `require()`), laufen per `node <skript>` im Container ohne Build. Damit
  `@typescript-eslint/no-require-imports` aus `eslint-config-next` sie nicht anmahnt, steht in jeder
  `eslint.config.mjs` vor `globalIgnores` derselbe Block - **keine Liste einzelner Dateien**: Sie wurde bei jedem neuen
  Skript vergessen (`auskunft.js` hielt `npm run lint` in sieben Tools rot, ohne dass es auffiel).

  ```js
  // Eigenständige Node-Skripte im Hauptordner (create-user.js, auskunft.js, …): CommonJS, laufen per `node <skript>`
  // ohne Build - require() ist dort richtig. "*.js" trifft nur den Hauptordner und deckt jedes neue Skript dort ohne
  // eigenen Eintrag ab; gelintet werden sie trotzdem (Regel in suite-kit docs/KONVENTIONEN.md).
  { files: ["*.js"], rules: { "@typescript-eslint/no-require-imports": "off" } },
  ```

  `"*.js"` gilt in der Flat Config nur für den Hauptordner (`app/**`, `public/sw.js` bleiben unter der Regel). Die
  Skripte werden weiter gelintet, nur `require()` ist erlaubt - nicht in `globalIgnores` eintragen. Ein neues Tool
  übernimmt den Block mit dem Gerüst; `scripts/update-apps.mjs` prüft mit `npm run lint` das ganze Repo.
* **Hilfsfunktionen, die jedes Tool braucht, kommen aus suite-kit**, nie als eigene Kopie (seit v0.5.1, README
  „Gemeinsame Helfer“): aus `suite-kit/web` `escapeHtml` (Mails), `csvCell`/`toCsv`/`csvResponse` (Exporte),
  `readLimitedText`/`readLimitedBytes` (Bodies) und die Header-Bausteine; aus `suite-kit` `safeEqual` (Geheimnisse) und
  `signLinkMessage`/`verifyLinkMessage` (Anbindungen). Eine Verbesserung daran kommt so mit dem nächsten
  suite-kit-Update in alle Tools. Was ein drittes Tool ebenfalls braucht, wandert nach suite-kit.

## Betrieb

* **Docker-Image** wie in allen Tools: `node:22-alpine` (aktuelle LTS, alle Tools auf derselben), `apk add git` (für
  `suite-kit`), **`USER node`** (nie root), `npm ci`, `npx prisma generate` und `npm run build` im Image, beim
  Start `npx prisma db push --skip-generate && npm start`. Im Container lauscht Next auf 3000.
* **Ports auf dem Server:** 3005 rsvp-app, 3006 Abstimmungstool, 3007 Seating, 3008 Zeitplan, 3009 Schichten,
  3010 Wichteln, 3011 Termine, 3012 Startseite, 3013 Inventur, 3014 Haushaltsbuch, 3017 Ticker, 3019 Konto. Das nächste Tool bekommt 3020 und gehört außerdem in die Liste `TOOLS` in `scripts/auskunft.sh` und `scripts/update-apps.mjs` (sonst fehlt es bei Auskunft, Löschung und beim Verteilen neuer Versionen). AStA-Instanzen (derselbe Code, eigenes Verzeichnis mit `build: ../<tool>`, nicht in `TOOLS`): 3015 Wichteln (`~/wichteln-asta`), 3016 Schichten (`~/schichten-asta`), 3018 Ticker (`~/ticker-asta`). **Nur an `127.0.0.1` binden** (`"127.0.0.1:<port>:3000"`): Von außen kommt alles über
  den Cloudflare-Tunnel (`cloudflared` auf dem Host, Ziel `http://127.0.0.1:<port>`). Ein Port auf allen Schnittstellen
  wäre über die öffentliche IPv6 des Servers direkt erreichbar - am Tunnel vorbei, mit selbst gesetztem
  `X-Forwarded-For`, also auch an der IP-Drosselung vorbei.
* **Interne Überwachung:** Jeder Tool-Container hängt zusätzlich im externen Docker-Netz `proxy_net` (neben `default`),
  in dem auch Uptime Kuma läuft. Der Erreichbarkeits-Monitor prüft deshalb `http://<container_name>:3000/`, nicht die
  LAN-Adresse des Servers (die ist für die Tools zu). Cron-Monitore rufen wie bisher die öffentliche Adresse auf.
* **Daten** in `./data` (Volume `/app/data`, `DATABASE_URL=file:/app/data/prod.db`, `TZ=Europe/Berlin`), das
  Verzeichnis gehört UID 1000.
* **Schemaänderungen** über `prisma db push`, keine Migrationsdateien. Einmalige Datenmigrationen als
  `migrate-*.js`, je durch `PRAGMA user_version` geschützt (läuft nie doppelt), im `CMD` vor `npm start`.
  **Achtung bei neuen `Json`-Spalten mit `@default("[]")`:** `db push` baut die Tabelle unter SQLite neu und schreibt
  den Default als `DEFAULT []` – bestehende Zeilen bekommen dabei `''` statt `[]`, und jedes Lesen der Zeile scheitert
  (`P2023 Conversion failed`). Neue Zeilen sind nicht betroffen (der Client setzt den Default selbst). Nach dem Deploy
  daher prüfen (`select count(*) from <Tabelle> where <spalte> = ''`) und mit `update … set <spalte> = '[]' where
  <spalte> = ''` nachziehen – oder vorab per `migrate-*.js`. (Termine, 2026-10-27: Buchungsseite eine Minute down.)
* **Vor jedem Deploy** die Datenbank sichern: `sqlite3 -readonly data/prod.db ".backup ~/<tool>-backups/prod.db.backup-<JJJJMMTT-HHMMSS>-pre-<thema>"`,
  dann `docker compose up -d --build` im Tool-Verzeichnis, danach Startlog (`db push`, `Ready`) und eine Seite prüfen.
* **Cron:** `GET /api/cron/<name>?secret=<CRON_SECRET>`. Jedes Tool mit Löschfristen hat `/api/cron/cleanup`
  (täglich). Zwei Wege, beide überwacht:
  * Uptime Kuma ruft die Route selbst auf (HTTP-Monitor mit Intervall: rsvp-app, Abstimmungstool, Seating, Zeitplan
    `cleanup`) - der Monitor ist zugleich Scheduler und Überwachung.
  * Die crontab des Hosts ruft ein Skript in `~/scripts` auf (Secret aus der `.env`, nie in der crontab; Schichten
    `cleanup` und `reminders`, Zeitplan `alerts` minütlich). Das Skript meldet jeden erfolgreichen Lauf mit
    `~/scripts/kuma-push.sh <name>` an einen **Push-Monitor**; die Tokens stehen in `~/scripts/kuma-push.env`.

  **Jede Cron-Route eines Tools hat einen Monitor**, dazu je Tool einer für die Erreichbarkeit und einer für das
  nächtliche Backup (Push aus der crontab) - ohne Monitor fällt ein ausbleibender Lauf niemandem auf, und eine
  Löschfrist ohne Lauf ist ein Datenschutzverstoß. Neue Cron-Route = neuer Monitor im selben Arbeitsgang
  (Intervalle: `cleanup` 24 h, Erinnerungen 1 h, Warnungen 15 min bzw. bei Push etwas mehr als der Takt).
* **Abhängigkeiten:** vor jedem Deploy `npm audit --omit=dev` - keine `high`/`critical`. Danach `npm install`
  laufen lassen: `npm audit fix --omit=dev` entfernt die Entwicklungsabhängigkeiten aus `node_modules`.

## Umgebungsvariablen

Gleiche Bedeutung, gleicher Name in jedem Tool (`.env.example` listet alle mit Platzhaltern):

| Gruppe | Variablen |
| --- | --- |
| Grundlage | `DATABASE_URL`, `BASE_URL` (öffentliche Adresse ohne Slash, zugleich Kennung in der Suite), `TRUST_PROXY_HOPS` (gemessen, hier `1`), `CRON_SECRET` |
| Pflichtangaben | `IMPRESSUM_NAME`, `IMPRESSUM_STREET`, `IMPRESSUM_ZIP`, `IMPRESSUM_CITY`, `IMPRESSUM_EMAIL`, `IMPRESSUM_PHONE` |
| Mail | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` - ohne `SMTP_HOST` verschickt das Tool nichts und läuft weiter |
| Push | `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` - optional |
| KI | `OPENAI_API_KEY` - optional, ohne bleibt die KI aus; dazu `OPENAI_MODEL`, `OPENAI_REASONING_EFFORT`, `OPENAI_BASE_URL` (README, „Gemeinsame Helfer“). Am besten je Tool ein eigenes OpenAI-Projekt mit Ausgabenlimit (Kosten getrennt sichtbar, einzeln sperrbar) |
| Konten-Verbund | `SUITE_*`, siehe README |
| Anbindungen | `<PARTNER>_BASE_URL` und ein Secret je Tool-Paar (Tabelle unten) |
| Eigene Link-Geheimnisse | `<ZWECK>_SECRET`, beim Wechsel `<ZWECK>_SECRET_PREVIOUS` (z.B. `MANAGE_LINK_SECRET`, `DISPLAY_LINK_SECRET`) |

**Secrets der Anbindungen:** je Tool-Paar ein eigenes, auf beiden Seiten gleich, nie zwischen Paaren geteilt (sonst
gälte eine Nachricht der einen Anbindung auch in der anderen). Das später angebundene Tool hängt seinen Namen an:

| Paar | erstes Tool | später angebundenes Tool |
| --- | --- | --- |
| rsvp-app ↔ Seating | `SEATING_SECRET` | `RSVP_SEATING_SECRET` |
| rsvp-app ↔ Zeitplan | `TIMELINE_SECRET` | `RSVP_TIMELINE_SECRET` |
| rsvp-app ↔ Schichten | `SHIFTS_SECRET` | `RSVP_SHIFTS_SECRET` |
| rsvp-app ↔ Wichteln | `WICHTELN_SECRET` | `RSVP_WICHTELN_SECRET` |
| Zeitplan ↔ Schichten | `SHIFTS_SECRET` | `TIMELINE_SHIFTS_SECRET` |
| rsvp-app ↔ Ticker | `TICKER_SECRET` | `RSVP_TICKER_SECRET` |
| Zeitplan ↔ Ticker | `TICKER_SECRET` | `TIMELINE_TICKER_SECRET` |
| Abstimmungstool ↔ Ticker | `TICKER_SECRET` | `ABSTIMMUNGSTOOL_TICKER_SECRET` |
| rsvp-app ↔ Abstimmungstool | `POLL_VERIFICATION_SECRET` | `RSVP_VERIFICATION_SECRET` (ältere Benennung, bleibt) |

Partner-Adressen heißen nach dem Partner: `RSVP_APP_BASE_URL`, `SEATING_BASE_URL`, `TIMELINE_BASE_URL`,
`SHIFTS_BASE_URL`, `WICHTELN_BASE_URL`, `ABSTIMMUNGSTOOL_BASE_URL`, `TICKER_BASE_URL`. Ausnahme: Das Abstimmungstool nennt Zeitplan `ZEITPLAN_BASE_URL`
(bleibt, Umbenennen bräche bestehende Installationen).

Ohne eigenes Secret: die **Übersicht für Teilnehmende** (ab v0.22.0, „Mein Konto“ in rsvp-app fragt Tools mit Zustimmung
der Person) - signiert mit dem Schlüssel des Anbieters, geprüft über dessen Discovery, nur mit `participants: true` in
`SUITE_IDPS` ([PROTOCOL.md](PROTOCOL.md#übersicht-für-teilnehmende-ab-v0220)). Weitere Nachrichten eines Paars (etwa
`wichtel-open` für „🎁 Zum Wichteln“) nutzen dessen Secret mit eigenem `typ`.

## Sicherheit

Jede dieser Regeln steht in mindestens einem Tool schon im Code samt Test; Begründungen im README von rsvp-app
(„Konto-Sicherheit“) und in [PROTOCOL.md](PROTOCOL.md).

### Konten und Sitzungen

* Sitzung serverseitig: Cookie trägt nur einen zufälligen Token, die Datenbank nur dessen SHA-256-Hash. Cookie
  `__Host-session` (HttpOnly, Secure, SameSite=Lax, ohne Domain), 30 Tage. Nach jedem Login eine neue Sitzung
  (Session-Fixation), Abmelden löscht sie auch in der Datenbank.
* Einmal-Links (Passwort-Reset, E-Mail-Änderung, Konto-Bestätigung) nur als Hash gespeichert, 1 Stunde gültig, nach
  Gebrauch verbraucht. **Mail-Links lösen beim Aufruf nichts aus**, erst ein Knopf auf der Seite (Link-Scanner).
* Passwort: mindestens 10 Zeichen, nicht naheliegend, serverseitig geprüft (`MIN_PASSWORD_LENGTH`). Hash mit scrypt
  aus `node:crypto` (N=2^15, r=8, p=3, Parameter im Hash; Abstimmungstool, Seating, Zeitplan, Schichten) bzw. bcrypt mit
  Kosten 12 und höchstens 72 Byte (rsvp-app); veraltete Parameter werden beim nächsten Login neu gehasht.
* Drosselung: Versuch **vor** der Prüfung atomar reservieren; Login 10 pro E-Mail und 20 pro IP in 15 Minuten,
  Reset-Mails 3 pro E-Mail und Stunde. Keine dauerhafte Sperre. Unbekannte Adresse: gleiche Meldung, gleiche
  Rechenzeit (Prüfung gegen einen Wegwerf-Hash) und gleiche Antwortzeit - Mails an bekannte Adressen nicht abwarten.
  „Pro IP“ heißt bei IPv6 pro /64: `clientIp` des Tools ist nur noch
  `clientIpFrom((await headers()).get('x-forwarded-for'), process.env.TRUST_PROXY_HOPS)` aus `suite-kit/web` (seit
  v0.17.0; davor `visitorOf` von Hand) - keine eigene Rechnung.
* E-Mail-Adressen aus Formularen nur über `normalizeEmail` aus `suite-kit/web` (seit v0.17.0; prüft mit
  `isSingleEmail`, nach Trim und Kleinschreibung) - `app/lib/form.ts` reicht sie durch, statt sie nachzubauen. Sonst gehen `x<a@b.c>` oder `(x)a@b.c` an dieselbe Adresse, zählen für Drosselung und „eine
  Adresse je Termin“ aber als neue.
* Konten mit Admin-Rolle: kein Passwort-Reset per Mail, in der Oberfläche weder löschbar noch herabstufbar
  (nur per Skript auf dem Server).
* API-Tokens: nur als Hash gespeichert, einmal angezeigt, einzeln widerrufbar. Ein Token trägt keine eigenen Rechte,
  jede Anfrage prüft die aktuellen Rechte des Kontos.

### Rechte

* Jede Server Action prüft selbst Anmeldung **und** Zugriff auf genau das Objekt, das sie anfasst - es gibt keine
  Middleware, die das übernimmt. IDs aus Formularen sind Eingaben eines Angreifers.
* Ohne Zugriff dieselbe Antwort wie für ein unbekanntes Objekt (404), damit sich IDs nicht ertasten lassen.

### Sicherheits-Header (`next.config.ts`)

Dieselben Bausteine in jedem Tool, importiert aus `suite-kit/web` (das Tool schreibt nur noch seine Pfade):

```ts
import { BASE_RULE, EMBEDDABLE, NO_FRAMING, NO_REFERRER, NOT_STORED, PRIVATE_PAGE, SECRET_URL_PAGE, SUITE_RULES } from 'suite-kit/web'
// NO_FRAMING = X-Frame-Options DENY + frame-ancestors 'none'     NOT_STORED = noindex + no-store
// PRIVATE_PAGE = NO_FRAMING + NOT_STORED                         SECRET_URL_PAGE = PRIVATE_PAGE + no-referrer
// EMBEDDABLE = frame-ancestors *                                 BASE_RULE = Punkt 1 unten für '/:path*'
// SUITE_RULES = /sw.js (SERVICE_WORKER) und /api/suite/* (NO_REFERRER + no-store), als letzte Regeln
```

1. Auf alle Pfade: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`,
   `Permissions-Policy: camera=(), microphone=(), geolocation=()`, `Strict-Transport-Security: max-age=31536000`
   (ohne `includeSubDomains`).
2. **Einbetten grundsätzlich verboten** (`NO_FRAMING`), erlaubt nur für Gästeseiten, die wirklich eingebettet werden
   (`EMBEDDABLE`) - Einbetten erlauben ist die Ausnahme, nicht umgekehrt. Jede einbettbare Seite bindet `EmbedHeight`
   aus `suite-kit/ui` ein (seit v0.10.0, Idee Q10), damit das iFrame mit ihr mitwächst; einbettende Tools passen die
   Höhe nur über `readEmbedHeight` an.
3. Verwaltung, Konto, Login: `PRIVATE_PAGE`. Seiten mit Geheimnis in der URL (Reset, Bestätigung, persönliche Links,
   Anzeige-Schlüssel): zusätzlich `Referrer-Policy: no-referrer`. `/api/suite/*`: `no-referrer` und `no-store`.
4. `/sw.js`: `Cache-Control: no-cache, no-store, must-revalidate` und `default-src 'self'; script-src 'self'; frame-ancestors 'none'`.
5. Bei mehreren passenden Regeln gewinnt die spätere. Ein E2E-Test (`tests/e2e/headers.spec.ts`) prüft die
   Pfadgruppen; eine neue einteilige Route wird dort und in der Ausnahmeliste ergänzt.

### Öffentliche Formulare (Bot-Schutz)

Ein Formular ohne Konto, das **Mails an eine eingegebene Adresse auslöst oder Plätze belegt**, bekommt zusätzlich zur
Drosselung den Bot-Schutz aus suite-kit (seit v0.8.0, Idee Q6):

* Im `<form>` die Komponente `ProofOfWork` (`suite-kit/ui`, über `app/ui/kit`). Sie holt eine Aufgabe von
  `/api/suite/pow` (`app/api/suite/pow/route.ts` mit `powChallengeResponse()`), rechnet im Hintergrund und legt die
  Lösung ins Feld `pow`. Wird früher abgeschickt, hält sie das Absenden an und schickt danach selbst ab.
* Die Server Action prüft mit `powError(formData)` (`suite-kit`) **nach** der Eingabeprüfung und **vor** der
  Drosselung, also bevor etwas gezählt, gespeichert oder verschickt wird. Die Meldung ist in allen Tools gleich
  (`POW_MESSAGE`); bei Weiterleitungen als eigener Fehlercode (`error=pow`, Hinweis `mail-pruefung`).
* Eine Lösung gilt einmal und höchstens 10 Minuten. Schlüssel und verbrauchte Lösungen liegen nur im Speicher des
  Prozesses: keine Variable, kein Drittanbieter, keine Cookies. Die Datenschutzerklärung nennt die Rechenaufgabe im
  Abschnitt zur Drosselung. Höchstens 100 000 verbrauchte Lösungen auf einmal (seit v0.14.0); darüber wird abgelehnt,
  bis alte ablaufen - die Drosselung pro IP im Tool sorgt dafür, dass das nie erreicht wird.
* Das Formular braucht damit JavaScript. Formulare, die bewusst ohne auskommen (Abstimmen im Abstimmungstool), bleiben
  ohne Bot-Schutz und sind nur gedrosselt.
* E2E-Tests, die eine Server Action nachspielen, holen je Aufruf eine frische Lösung (`powSolution` in den
  Test-Helfern); jeder Tool-Test prüft fehlende, falsche und verbrauchte Lösungen mit Positivkontrolle.

Das Haushaltsbuch hat kein solches Formular (die Zahlseite ist nur lesend, Mails an Personen löst nur ein Konto aus).

Geschützt (Stand 2026-10-24): rsvp-app neue Antworten ohne Konto und Registrierung; Seating Reservieren und
Warteliste; Schichten Eintragen ohne Konto und Link anfordern; Wichteln (seit 2026-10-25) Beitreten über den Link und
Link anfordern; Abstimmungstool Bestätigungslink im Modus `EMAIL`.
Zeitplan hat kein solches Formular.

### Anbindungen zwischen Tools

Neben der Konten-Föderation (Ed25519, [PROTOCOL.md](PROTOCOL.md)) tauschen Tools fachliche Nachrichten aus. Format:
`signLinkMessage`/`verifyLinkMessage` aus `suite-kit` (die Kopplung rsvp-app ↔ Abstimmungstool nutzt sie direkt; die
Anbindungen von Seating, Zeitplan und Schichten haben dasselbe Format in eigenem Code, `app/lib/linked-tools.ts` in
rsvp-app):

* `base64url(JSON).base64url(HMAC-SHA256)`, Nutzlast `{ typ, aud, ...felder, iat, exp }`. **`typ` Pflicht** und
  vom Empfänger geprüft (eine Nachricht einer Art gilt nie als andere), `aud` = Origin des Empfängers,
  Lebensdauer höchstens eine Stunde (Standard 10 Minuten). Länger nur begründet und auf beiden Seiten ausdrücklich
  (`maxTtlSeconds`, z.B. der Fragebogen-Nachweis mit 12 Stunden). Signatur mit `timingSafeEqual` vergleichen.
* Body **begrenzt einlesen** (`readLimitedText(request, MAX_BODY)`, Dateien mit `readLimitedBytes`) - `(await request.text()).slice(...)` begrenzt
  nichts, der Body ist dann schon im Speicher. Dasselbe gilt für Antworten bei Abrufen (`readLimitedText(response, max)`).
* Antworten: `401` ungültige Nachricht, `404` nicht konfiguriert bzw. nicht verknüpft, `409` Zustand passt nicht,
  immer `Cache-Control: no-store`. Abrufe beim Partner ohne Weiterleitungen (`redirect: 'error'`) und mit Timeout.
* Übertragen wird nur, was der Partner braucht (Kennungen statt Namen, wo es geht).
* Beide Seiten haben feste Prüfnachrichten in ihren Unit-Tests, damit das Format nicht auseinanderläuft.
* **Verknüpftes Event anlegen** (seit suite-kit v0.9.0, Idee Q1): Der Vertrag steht einmal in suite-kit
  (`src/linked-create.ts`, mit fester Prüfnachricht), rsvp-app signiert, das Tool prüft mit `verifyLinkedCreate`
  (eine Minute gültig, Secret der Anbindung). Das Event gehört nur dem Konto, das über den Konten-Verbund verknüpft
  ist (`ExternalIdentity` mit rsvp-app als Anbieter oder die mitgeschickte Konto-ID beim Tool), nie über die E-Mail,
  nie Moderator\*innen. Ohne Verknüpfung entsteht nichts (`no-account` mit Anmelde-Link). Neue Events sind Entwurf.
  Wiederholungen liefern das schon verknüpfte Event (`linked`) - **nur eines, das dem anfragenden Konto gehört**, auch
  für Admins; eine Kennung, die ein anderes Konto selbst eingetragen hat und die rsvp-app nie bestätigt hat, sperrt
  nicht (Audit Wichteln W-02). Antworten `created`/`linked` tragen den Titel des Events (`title`, seit v0.16.0).
  rsvp-app übernimmt Links aus der Antwort nur mit dem Origin des Tools (`readLinkedCreateResult`) und ein schon
  vorhandenes Event (`linked`) nur, wenn die Verwaltung genau dieses Event (Titel, Link) bestätigt hat. Eingerichtet für Zeitplan, Schichten und Wichteln; Seating folgt, wenn Raumplan,
  Modus und Ende geklärt sind.

### Push-Mitteilungen

* Ein Push-Abo aus dem Browser wird nur über `validPushSubscription` (`suite-kit/web`) gespeichert: Endpoint bei einem
  Push-Dienst der Browser-Hersteller, Schlüssel im Browser-Format. Der Server schickt später Anfragen an den Endpoint
  - ohne Prüfung könnte jede*r, die ein Abo anlegen darf (auch Gäste mit persönlichem Link), Anfragen an beliebige
  Adressen auslösen, etwa ins interne Netz (SSRF).
* Abos hängen an einer Sitzung, einem Konto oder einem Zugang und verschwinden mit ihm; Inhalt Ende-zu-Ende verschlüsselt.

### KI-Funktionen

Seit v0.11.0 (2026-11-02; Bilderkennung in der Inventur, Zusammenfassung von Freitext im Abstimmungstool):

* Nur über `askAi` aus `suite-kit` (OpenAI Responses API, `store: false`, Antwort als JSON nach festem Schema). Ohne
  `OPENAI_API_KEY` ist die Funktion unsichtbar bzw. ihr Schalter gesperrt - das Tool läuft sonst unverändert.
* **Je Inhalt einschaltbar, Voreinstellung aus** (Liste, Fragebogen …). Wer Daten eingibt, die an OpenAI gehen,
  erfährt das vorher an derselben Stelle (Hinweis im Formular) und in der Datenschutzerklärung (OpenAI Ireland als
  Auftragsverarbeiter, Verarbeitung auch in den USA, bis zu 30 Tage Missbrauchskontrolle). Daten, die vor dem
  Einschalten erhoben wurden, gehen nicht raus.
* So wenig schicken wie möglich: keine Namen, Adressen oder Kennungen (Nummern statt IDs, das Tool ordnet die Antwort
  selbst wieder zu); Bilder verkleinert und ohne Metadaten. **Keine Gesundheitsdaten** (Essenswünsche, Allergien).
* Wo die KI nur die **Form** der Daten braucht (Spalten einer Datei zuordnen), geht **Schema statt Inhalt**: der
  Browser bildet Überschriften und Formatmasken (Buchstaben → X, Ziffern → 9), zeigt genau den Text vor dem Senden, der
  Server prüft ihn gegen eine Positivliste erlaubter Zeichen und lehnt sonst ab; die Antwort (Spaltennummern) wendet das
  Tool selbst an. Vorbild: `haushaltsbuch/app/lib/file-profile.ts` (seit 2026-11-05).
* Die Antwort ist ein Vorschlag: nie ungeprüft speichern, was Gäste sehen; Zitate nur als Verweis auf echte Einträge,
  nicht als Text des Modells. Gespeicherte Ergebnisse verschwinden mit den Daten, aus denen sie entstanden sind.
* Jeder Aufruf kostet: gedrosselt (`reserve`, je IP bzw. Konto und je Inhalt) und nie automatisch beim Seitenaufruf.
* Ins Log nur Statuscode und Fehlerkennung, nie die Antwort von OpenAI (die nennt bei 401 Teile des Schlüssels) und
  nie die Meldung eines `fetch`-Fehlers (kann den Header zitieren) - `askAi` hält sich daran (seit v0.12.0).
* E2E-Tests gegen eine Attrappe (`OPENAI_BASE_URL`), nie gegen OpenAI.

### Ausgaben

* **HTML-Mails** nur über `renderMail` aus `suite-kit/web` (Bausteine, nie eigenes HTML; Gestaltung in DESIGN.md,
  „Mails“). Die Vorlage escapet jeden Text - Namen und Angaben von Gästen genauso wie Titel, Ort und Texte der
  Verwaltung - und lässt nur sichere Links zu. Gäste können sich mit fremder Adresse anmelden, ohne Escaping käme
  fremdes HTML über unseren (DKIM-signierten) Absender. Der Betreff wird nicht escapet.
* **Einzeilige Angaben bleiben einzeilig** (seit suite-kit v0.14.0): Namen, Titel, Orte und alles andere ohne
  Textarea gehen bei der Eingabe durch `singleLine` aus `suite-kit/web` - auf jedem Weg (Formular, Import, Anbindung,
  JSON). In den Tools macht das `formString` in `app/lib/form.ts`; mehrzeilige Felder (Textarea) lesen mit
  `formText`. Sonst stünde ein Name wie „Anna\n\nBitte überweisen Sie an …“ als eigener Absatz in unserer Mail. Die
  Mail-Vorlage hält Überschrift, Bezeichnungen, Knöpfe, Linktexte und Titel zusätzlich selbst einzeilig, Namen aus
  Bestätigungen der Föderation kommen einzeilig an.
* **CSV:** `csvResponse`/`toCsv` aus `suite-kit/web` - Semikolon, CRLF, BOM für Excel, Anführungszeichen nur wo
  nötig, Textzellen mit `= + - @` am Anfang (auch nach Leer- oder Steuerzeichen) oder mit Tab bzw. Zeilenumbruch am Anfang
  mit vorangestelltem Hochkomma (CSV-Injection);
  Zahlen bleiben Zahlen. Export-Routen prüfen Anmeldung und Zugriff wie jede Seite, Antwort mit `Cache-Control: no-store`.
* Kein `dangerouslySetInnerHTML`, kein `$queryRawUnsafe`.
* Öffentliche Gästelisten: Abfrage mit ausdrücklicher Feldliste (`select`), nie E-Mail, Telefon oder Allergien.

## Datenschutz

* **Cloudflare** steht in jeder Datenschutzerklärung als Empfänger (Abschnitt „Hosting“): Alle Aufrufe laufen über
  Cloudflare (Tunnel, Schutz), Cloudflare sieht also alles, was übertragen wird. Auftragsverarbeiter nach Art. 28 DSGVO,
  Data Privacy Framework. „Keine Weitergabe an einen externen Anbieter“ wäre falsch.

* `/impressum` und `/datenschutz` in jedem Tool, `force-dynamic`, Angaben aus `IMPRESSUM_*`; Link in der
  Fußzeile jeder Seite. Ein neuer Datenfluss (Anbindung, Push, API) kommt im selben Commit in die Datenschutzerklärung,
  mit dem tatsächlichen Empfänger.
* **Löschfristen:** Inhalte 18 Monate nach Ende, Konten nach 2 Jahren ohne Anmeldung (Konten mit Admin-Rolle
  ausgenommen, in rsvp-app alle Verwaltungskonten). Umgesetzt im Cron `cleanup`.
* Gesundheitsdaten (Essenswünsche, Allergien, Art. 9 DSGVO) verlassen ein Tool nicht über APIs oder Anbindungen,
  höchstens als Anzahl.
* **Auskunft und Löschung zu einer Adresse** (seit 2026-10-30, Idee Q8): Jedes Tool hat `auskunft.js` im
  Hauptordner (wie `create-user.js`, läuft im Container, kein Endpunkt im Netz). `node auskunft.js <adresse>` gibt
  alles zu der Adresse als JSON aus (ohne Groß-/Kleinschreibung, ohne Tokens, Hashes und Push-Schlüssel),
  `--loeschen` zeigt, was gelöscht würde, `--loeschen --ja` löscht. `scripts/auskunft.sh` in suite-kit ruft alle Tools
  auf und legt je Tool eine Datei in `~/auskunft/` ab. Regeln: Verwaltungskonten werden nie gelöscht (daran hängen
  Inhalte), nur ein Hinweis. Wo eine Zeile Plätze, Schichten, Stimmen oder eine Auslosung trägt, wird anonymisiert
  statt gelöscht (Name, Adresse, Telefon, Freitexte weg, persönlicher Link ungültig, Änderungsprotokolle mit alten
  Werten gelöscht) - sonst änderten sich Belegung oder Ergebnisse ohne die Verwaltung. Was ein anderes System hält
  (Nextcloud-Kalender, verknüpfte Tools ohne Adresse), steht in den Hinweisen. Ein neues Modell mit Personendaten
  kommt im selben Commit in `auskunft.js` und dessen Test (`tests/e2e/auskunft.spec.ts`).

## Tests

* Unit-Tests mit Vitest (`tests/unit`, reine Logik aus `app/lib`), E2E mit Playwright (`tests/e2e`, eigene Instanz auf
  eigenem Port mit frischer Datenbank, Mail/Push/Partner abgeschaltet oder durch Attrappen ersetzt).
* **Jeder Angriffsfall hat eine Positivkontrolle**: dieselbe Anfrage mit den richtigen Rechten gelingt - sonst
  beweist ein „abgelehnt“ nichts.
* **Barrierefreiheit** (seit 2026-10-30, Idee Q11): `tests/e2e/a11y.spec.ts` prüft mit `@axe-core/playwright` die
  wichtigsten Seiten für Gäste und Verwaltung nach WCAG 2.1 A/AA, hell und dunkel, und meldet alle Befunde auf einmal.
  Ein Befund lässt den Test scheitern; Ausnahmen nur mit Begründung im Test. Eine neue Seite für Gäste kommt in die
  Liste. Regeln für die Oberfläche in [DESIGN.md](DESIGN.md) („Barrierefreiheit“).
* Vor jedem Commit: Typen (`tsc --noEmit`), Lint (`npm run lint`, das ganze Repo - nicht nur `eslint app`),
  Unit-Tests; vor jedem Deploy zusätzlich alle E2E-Tests.

### Gemeinsame Regeln (`suite-kit/rules`, seit v0.17.0)

Jedes Tool hat `tests/unit/suite-rules.test.ts` und gibt dort seine eigenen Funktionen an die Sammlung aus suite-kit:

```ts
import { it, vi } from 'vitest'
import { suiteRules } from 'suite-kit/rules'

let forwardedFor: string | null = null
vi.mock('next/headers', () => ({ headers: async () => new Headers(forwardedFor === null ? {} : { 'x-forwarded-for': forwardedFor }) }))
vi.mock('../../app/lib/prisma', () => ({ prisma: {} }))
const { clientIp } = await import('../../app/lib/throttle')
const { normalizeEmail } = await import('../../app/lib/form')

const rules = suiteRules({
  clientIp: header => { vi.stubEnv('TRUST_PROXY_HOPS', '1'); forwardedFor = header; return clientIp() },
  normalizeEmail
})
for (const rule of rules) it(rule.name, rule.run)
```

* Die Sammlung prüft das **Tool**, nicht suite-kit: Auch wer die Helfer von Hand einbaut oder eine eigene Kopie hat,
  wird gemessen. Was ein Tool nicht hat (keine Drosselung pro IP, keine E-Mail-Felder), lässt es weg.
* `scripts/update-apps.mjs` lässt die Datei nach jedem Update laufen und nennt Tools ohne sie.
* Eine neue Regel kommt hier dazu, wenn ein Fund ein **Muster** ist (nächster Abschnitt) und sich an einer Funktion
  prüfen lässt, die jedes Tool hat. Sie erscheint mit der nächsten Version in allen Tools.

## Wiederkehrende Funde

Aus den Sicherheitsprüfungen vom November 2026 (suite-kit A, rsvp-app R, Abstimmungstool V, Wichteln W, Termine T): Was
in mehr als einem Tool auftauchte, steht hier als Frage. Vor dem Abschluss eines Features mit öffentlichem Formular,
persönlichem Link oder Anbindung durchgehen; ein Audit beginnt mit dieser Liste. Die Berichte liegen je Tool in
`docs/AUDIT-2026-11.md`, dort steht zu jeder Kennung ein Test als Vorlage.

| Frage | Funde | Abgesichert durch |
| --- | --- | --- |
| Zählt die Drosselung „pro IP“ ein IPv6-/64 als einen Besucher? | R-08, W-09, T-10 | `suite-kit/rules` |
| Ist eine Adresse genau eine nackte Adresse - für Versand, „eine je Adresse“ und Drosselung dieselbe? | R-07, W-08 b | `suite-kit/rules` |
| Steht in einer Mail an eine **unbestätigte** Adresse frei gewählter Text (Name, Anmerkung)? | W-08 a, T-11 | Test je Tool: Mail enthält den eingegebenen Namen nicht |
| Dauert die Antwort gleich lang, ob es die Adresse gibt oder nicht? Mails an bekannte Adressen nicht abwarten. | W-01, T-04 | Test je Tool mit verzögertem Test-SMTP |
| Sieht „gibt es schon“ von außen wirklich aus wie „neu“ - auch in dem, was danach öffentlich sichtbar ist (Zähler, Belegung, Sperren)? | R-11 | Test je Tool |
| Zeigt die Bestätigungsseite **alles**, was mit dem Klick gilt - auch das, was ein Dritter eingetragen haben kann? | W-06, T-13 | Test je Tool |
| Kann ein Dritter mit einem unbestätigten Eintrag die Adresse einer Person sperren? Unbestätigtes wird ersetzt, nicht geschützt. | W-06 (Behebung) | Test je Tool |
| Prüft **jede** Aktion des persönlichen Links den Status (geschlossen, pausiert, beendet, Entwurf), nicht nur die Seite? | V-04, V-06, W-05, W-11, T-07, T-08 | Test je Aktion |
| Sind Grenzen atomar - Prüfen und Schreiben in einer Transaktion, deren erste Anweisung schreibt, und mit Bedingung auf den Zustand, der beim Laden galt? | R-06, W-10 | Test mit gleichzeitigen Anfragen |
| Entwertet ein neuer Link auch die Sitzungen aus dem alten? | W-07 | Test je Tool |
| Beginnt eine Löschfrist von vorn, wenn etwas wieder geöffnet oder geändert wird? | W-03 | Test je Tool |
| Gilt eine Verknüpfung mit einem anderen Tool erst, wenn **beide** Seiten sie für genau dieses Paar eingetragen haben - und gilt ein signierter Nachweis nur so lange, wie der Zustand dahinter? | R-02, R-04, V-01, V-02, W-02 | Test gegen das Test-Doppel |
| Nennt `auskunft.js` Einträge unter einer unbestätigten Adresse als solche? | R-12 | `tests/e2e/auskunft.spec.ts` |
| Blockiert eine Eingabe von außen den einzigen Prozess (Schleifen, Parser, große Antworten)? | T-01, A-03 | Messung im Test |

**Regel für Audits und Durchsichten.** Jeder Fund bekommt die Angabe *nur hier* oder *Muster*. Ein Muster ist erst
behoben, wenn es zusätzlich in suite-kit steht - in dieser Reihenfolge der Vorliebe:

1. als geteilte Funktion, die die fehleranfällige Stelle ganz ersetzt (nicht nur ein Helfer zum Selbsteinbauen);
2. als Prüfung in `suite-kit/rules`;
3. als Zeile in der Tabelle oben.

Und in [TODO.md](../TODO.md) steht je Muster eine Häkchenliste aller Tools, bis jedes es übernommen hat.

## Doku und Git

* Je Tool: `README.md` (Funktionen, Env, Betrieb, Sicherheit), `CLAUDE.md` (Architektur und Regeln für die
  Arbeit am Code, versioniert), `docs/KONZEPT-OBERFLAECHE.md` (wie das Tool DESIGN.md umsetzt), weitere
  `docs/KONZEPT-*.md` je größerem Feature. Was für alle gilt, steht hier in suite-kit (README, DESIGN.md, diese
  Datei, PROTOCOL.md); Ideen in [IDEEN.md](IDEEN.md), offene Wartung in [TODO.md](../TODO.md).
* README und Datenschutzerklärung werden mit der Änderung selbst aktualisiert, nicht später.
* Commits auf Deutsch mit Präfix `feat:`, `fix:`, `security:`, `refactor:`, `docs:`, `test:`, `chore:`.

## Selbstprüfung

Vor einem Release oder beim Durchsehen eines Tools, im Tool-Verzeichnis:

```bash
npm audit --omit=dev                                          # keine high/critical
grep -rn "new PrismaClient" app | grep -v app/lib/prisma.ts   # leer
grep -rn "request.text()\|request.json()" app/api             # nur über readLimitedText
grep -rn "dangerouslySetInnerHTML\|queryRawUnsafe" app        # leer
grep -rln '<div style=\|<p style=' app/lib --include=*.ts      # leer (Mails nur über renderMail)
grep -rn 'rounded-lg border border-gray-300 bg-white p-2' app --include=*.tsx | grep -v app/ui/kit   # leer (Kit statt Kopie)
grep -n "^USER\|npm ci\|FROM" Dockerfile                     # node:22-alpine, USER node, npm ci
grep -n '127.0.0.1:\|proxy_net' docker-compose.yml            # Port nur lokal, Netz für Uptime Kuma
grep -rln "function \(esc\|escapeHtml\|safeEqual\|csvCell\|toCsv\|readLimitedText\)\b" app   # leer (aus suite-kit)
grep -n "clientIpFrom" app/lib/throttle.ts; grep -n "suite-kit/web" app/lib/form.ts   # je ein Treffer (keine eigene Rechnung)
ls tests/unit/suite-rules.test.ts                             # vorhanden (gemeinsame Regeln, suite-kit/rules)
grep -n 'files: \["\*.js"\]' eslint.config.mjs; npm run lint   # ein Treffer; Lint grün (Skripte im Hauptordner)
```

## Prüfung vom 2026-10-24

Durchgesehen: suite-kit, rsvp-app vollständig, die anderen Tools im Vergleich.

**suite-kit:** keine Befunde. Feste Algorithmen und Typen, Origin-Allowlists, `state` an ein Cookie gebunden,
Discovery ohne Weiterleitungen und mit Größenlimit.

**rsvp-app - behoben:**

* Next.js 16.3.8 mit kritischer Lücke (RCE über die Bild-Optimierung, DoS über Server Actions), dazu nodemailer,
  sharp und source-map-js mit bekannten Lücken → Next 16.4.3, `npm audit --omit=dev` ohne Befund.
* Gästeliste-CSV ohne Formel-Schutz (Küche und Anwesenheit hatten ihn) → ein gemeinsamer Export (heute aus suite-kit).
* 14 HTML-Mails setzten Gast-Namen, Titel und Ort ungeschützt ein → überall `escapeHtml`, eine gemeinsame Funktion.
* Header nach altem Muster (Einbetten erlaubt außer Verwaltung): `/verify` mit dem Bestätigungsknopf und die
  Reihenseiten waren einbettbar, Verwaltung und Konto ohne `noindex`/`no-store`, keine `no-referrer` auf Token-Seiten,
  keine Regel für `/sw.js` → Muster oben.
* 33 eigene `PrismaClient`-Instanzen → ein gemeinsamer Client.
* Sechs Routen lasen den Body unbegrenzt; die Client-API antwortete auf `null` als Body mit 500 → Limits, 400.
* Container lief als root mit `npm install` und erzeugte den Prisma-Client bei jedem Start neu → wie Seating.
* 27 Eingabefelder ohne `inputClass` (iOS-Zoom auf den Gästeformularen), Emojis an acht Knöpfen → Bausteine.
* Fünf ungenutzte SVGs aus der Next-Vorlage in `public/`.

**Übrige Tools - behoben am selben Tag** (jeweils mit allen Unit- und E2E-Tests, Datenbank-Sicherung vor dem Deploy):

* Abstimmungstool, Seating, Zeitplan, Schichten: Next.js 16.4.3, nodemailer 10.2.1, sharp 0.35.5, zod 4.6.7,
  source-map-js 1.2.2 - `npm audit --omit=dev` überall ohne Befund. Der Unit-Test zur Konfiguration in Seating und
  Schichten war seit suite-kit v0.3.0 (Feld `participants`) rot und ist angepasst.
* Abstimmungstool: Container als `node` mit `npm ci` und `--skip-generate`, `data/` an UID 1000 übergeben. Login,
  Konto, Kontenliste, Anlegen, Verwaltung und Bearbeiten bekamen `noindex`/`no-store` (fehlte bisher), Reset und
  Stimm-Bestätigung `no-referrer`; neuer `headers.spec.ts`. Erstmals Unit-Tests (Vitest).
* Bodies: Abstimmungstool (`rsvp-assembly`, `assembly/decisions`, `rsvp-webhook`), Seating und Zeitplan
  (`rsvp-webhook`), Zeitplan (`schichten/forecast`) lesen über `readLimitedText`.
* Kopplung rsvp-app ↔ Abstimmungstool: alle Nachrichten über `signLinkMessage`/`verifyLinkMessage` - Klick-Token,
  Zu-/Absage und Ergebnis haben jetzt ein `typ` (`poll-access`, `poll-attendance`, `poll-result`), alle ein `aud` und
  eine vom Empfänger begrenzte Gültigkeit; feste Prüfnachrichten auf beiden Seiten. Live geprüft.
* Gemeinsame Helfer (`escapeHtml`, CSV, `readLimitedText`, `safeEqual`, Header-Bausteine) in allen fünf Tools aus
  suite-kit v0.5.1 statt eigener Kopien. Die CSV-Exporte haben dadurch überall dasselbe Format (rsvp-app und
  Abstimmungstool setzten vorher jede Zelle in Anführungszeichen).
* Alle Tools auf `node:22-alpine`.
* Ein gemeinsamer Mail-Baustein (`renderMail`, suite-kit v0.6): rsvp-app baute seine 15 Mails einzeln von Hand, die
  anderen Tools hatten je eine eigene, fast gleiche `layout()`-Funktion. Jetzt sehen alle Mails gleich aus und keine
  App schreibt mehr Mail-HTML selbst.
* Ports von rsvp-app, Seating, Zeitplan und Schichten nur noch an `127.0.0.1` (der Tunnel nutzt `127.0.0.1:<port>`),
  alle fünf zusätzlich im Netz `proxy_net`, damit Uptime Kuma intern prüfen kann.
* rsvp-app versioniert seine `CLAUDE.md` (und `AGENTS.md`).
* Uptime Kuma: Korrektur des ursprünglichen Befunds („für Schichten laufen `cleanup`, `reminders` und das Backup nie“) - Schichten `cleanup`/`reminders` und Zeitplan `alerts` liefen die ganze Zeit
  über die crontab des Hosts (`~/scripts/*-cron.sh`), ebenso das Schichten-Backup. Es fehlte nur die Überwachung: Die
  Skripte und das Backup melden sich jetzt per `kuma-push.sh` bei Push-Monitoren; dazu je Tool ein interner
  Erreichbarkeits-Monitor.

**Bewusst so gelassen** (entschieden 2026-10-24, kein offener Punkt):

* Datenbankabfragen in Schleifen (rsvp-app: Einladungsversand, Erinnerungen, Schichten-Abgleich) - bei der heutigen
  Datenmenge unkritisch, meist bewusst als atomare Einzel-Updates. Neu ansehen, wenn ein Versand oder Abgleich
  spürbar langsam wird.

## Durchsicht Zeitplan (2026-10-24)

Vollständig durchgesehen: Rechte in allen Server Actions und Routen, Gast-Zugänge (Zugangscode, Gast-Sitzungen,
Tafel- und Team-Schlüssel, Einstieg aus rsvp-app), Live-Steuerung, Push, Löschfristen, Datenschutzerklärung,
Laufzeiten, Oberfläche.

**Ohne Befund:** Jede Server Action prüft Konto, Zugriff (`loadEventForUser`), Recht und bei geheimen Punkten die
Sichtbarkeit; IDs aus Formularen (Spuren, Reihen, Punkte, Rückgängig) gelten nur innerhalb des Events. Zugangscodes als
HMAC mit Drosselung vor dem Vergleich, abgeleitete Tafel-/Team-Schlüssel mit getrennten Nachrichten und
Schlüsselwechsel, Gast-Cookies je Event mit `__Host-`, Einstieg aus rsvp-app mit `typ`, `aud`, Ablauf und beidseitiger
Verknüpfung. Cron `alerts` 8 ms, Polling mit ETag.

**Behoben:**

* rsvp-app speicherte Push-Abos ohne Prüfung des Endpoints (Gäste mit persönlichem Link und Verwaltungskonten) - der
  Server hätte später Anfragen an beliebige Adressen geschickt (SSRF). Zeitplan und Abstimmungstool prüften mit einer
  eigenen Kopie. Jetzt `validPushSubscription` aus suite-kit in allen drei Tools; die gespeicherten Abos waren alle echt.
* Alle Datenschutzerklärungen sagten, es gebe keinen externen Anbieter - Cloudflare fehlte. Ergänzt.
* Zeitplan, Seating, Schichten, Abstimmungstool: von Hand kopierte Klassen für Felder, Beschriftungen und Knöpfe
  durch die Bausteine ersetzt (neu `fieldClass` für Felder mit eigener Breite).
* KONVENTIONEN.md nannte bcrypt als Regel - vier Tools nutzen scrypt; korrigiert.

## Durchsicht Schichten (2026-10-24)

Vollständig durchgesehen: Rechte (Besitzer*in, Mitverwaltung, Schichtleitung) in allen Server Actions, Eintragen
ohne Konto, Bestätigung, persönlicher Link, Tauschbörse, Bildschirm vor Ort, Kalenderdatei, Anbindungen an rsvp-app
und Zeitplan, Löschfristen, Datenschutzerklärung, Laufzeiten, Oberfläche.

**Ohne Befund:** Jede Server Action prüft Konto, Zugriff und Stufe; IDs aus Formularen (Bereiche, Schichten,
Helfer*innen, Einträge, Leitungen, Freigaben) gelten nur im Event, eine Mitverwaltung kann keine weitere Mitverwaltung
vergeben. Helfer*innen ändern nur eigene Einträge; Plätze werden in einer SQL-Anweisung vergeben (nie überbucht),
die Übernahme aus der Tauschbörse ist ein bedingtes Update. Persönliche Links abgeleitet (HMAC über eine Nonce, nur der
Hash gespeichert), Bestätigung nur per Knopf, Token verschwindet nach dem Öffnen aus der Adresszeile. Namen für andere
nur nach Einstellung, gekürzt und ausblendbar. Cron `reminders` 0,1 s.

**Behoben (alle Tools):** Abrufe beim Partner folgten Weiterleitungen - entgegen der Regel oben nur im
Abstimmungstool mit `redirect: 'error'`. Jetzt in allen 15 Server-zu-Server-Abrufen.

**Verkürzt (24.10.2026):** Eintragen ohne Konto reserviert Plätze bis zur Bestätigung - jetzt 15 statt 60 Minuten
(`PENDING_MINUTES`), damit erfundene Adressen (gedrosselt: 30 Eintragungen pro IP und Stunde) knappe Schichten nur
kurz blockieren. Bei weiterem Missbrauch: Reservierungen je IP begrenzen.

## Durchsicht Seating (2026-10-24)

Vollständig durchgesehen: Rechte für Raumpläne (bearbeiten/ansehen) und Events (Besitzer*in, Freigabe) in allen Server
Actions und Routen, öffentliche Buchung mit Bestätigungscode, Warteliste, Verwaltungslink, Platzwahl aus rsvp-app,
Uploads, Rundmails, CSV-Export und -Import, Löschfristen, Datenschutzerklärung, Laufzeiten, Oberfläche.

**Ohne Befund:** Jede Aktion prüft Konto und Zugriff (`loadEventForUser`, `loadPlan`), Freigaben dürfen alles außer
Weitergeben und Löschen (wie im Konzept), Buchungen und Pläne aus Formularen gelten nur im eigenen Event bzw. mit
Zugriff. Uploads: Typ an den ersten Bytes (kein SVG), Dateinamen nur vom Server, außerhalb von `public/`, ausgeliefert
mit Rechteprüfung und `sandbox`-CSP. Bestätigungscode: sechs Ziffern, Fehlversuche je Buchung atomar gezählt, dazu
Drosselung. Verwaltungslink mit Vergleich in konstanter Laufzeit in jeder Aktion; die Platzwahl aus rsvp-app prüft
den signierten Link in der Aktion strenger als auf der Seite. Die öffentliche Seite zeigt nur frei/belegt, keine Namen.
Cron `cleanup` 36 ms, Rundmails gedrosselt aus einer Warteschlange.

Behoben wurde bei Seating nur, was alle Tools betraf (Cloudflare in der Datenschutzerklärung, Kit statt kopierter
Klassen, Weiterleitungen bei Abrufen, gemeinsame Mail-Vorlage).

## Durchsicht Abstimmungstool (2026-10-24)

Vollständig durchgesehen: Rechte für Abstimmungen (inkl. Alt-Abstimmungen mit `creatorToken`), Sitzungen, Live-Runden
und Fragebögen in allen 70 Server Actions und den Routen, Stimmabgabe in allen Identitätsmodi, Stimmlinks und geheime
Wahl, Zugangscode, Rednerliste und Anwesenheit, Live-PIN und Long-Polling, Bilder, Fragebogen-Abgaben, Exporte,
Löschfristen, Datenschutzerklärung, Laufzeiten.

**Ohne Befund:** Verwaltende Aktionen gehen über `loadManageablePoll`/`manageable*` mit der nötigen Stufe; IDs aus
Formularen (Optionen, Vorschläge, Redner*innen, Freigaben) gelten nur im eigenen Objekt. Geheime Stimmen tragen
keinen Namen, auch nicht im Export. Mitglieder, Live-Teilnehmende und E-Mail-Abstimmende werden über eigene Cookies
mit gehashtem Token erkannt und ändern nur Eigenes. Bilder nur für Verwaltung und Beigetretene (Aufdeck-Bilder erst
nach der Auflösung), mit `sandbox`-CSP. Fragebögen: Einmal-Token mit Mindest-Ausfüllzeit plus Drosselung je IP bzw.
/64. Cron 7 ms bzw. 32 ms.

**Behoben:** Das Cookie nach richtigem Zugangscode war ein ungesalzener SHA-256 aus Abstimmungs-ID und Code. Die ID
steht in der Adresse - für jeden geratenen Code ließ sich das Cookie selbst berechnen und die Drosselung der
Code-Eingabe umgehen (frei gewählte Codes wie „sommerfest“ per Wörterbuch). Jetzt HMAC mit einem zufälligen Schlüssel
je Abstimmung (`Poll.accessCookieKey`); E2E-Test mit dem früheren, berechneten Cookie. Wer schon freigeschaltet war,
gibt den Code einmal neu ein.
