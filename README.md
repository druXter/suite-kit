# App-Suite

Mehrere kleine, **eigenständige** Web-Tools, die sich **optional** miteinander verzahnen lassen. Jedes Tool läuft
allein - mit eigener Datenbank, eigenen Konten, eigenem Deployment. Sind mehrere Tools eingerichtet, greifen sie
ineinander: gemeinsame Anmeldung, verlinkte Inhalte, Rückmeldungen zwischen den Tools.

Dieses Repository (`suite-kit`) ist die gemeinsame Bibliothek dahinter und zugleich die Übersicht über die Suite:
Konto-Föderation (`suite-kit`), gemeinsame Oberfläche (`suite-kit/ui`, `suite-kit/theme.css`, Regeln in
[docs/DESIGN.md](docs/DESIGN.md)) und gemeinsame Helfer für Routen, Exporte und Mails (`suite-kit/web`). Was darüber hinaus in allen Tools gleich sein soll (Betrieb, Sicherheit,
Datenschutz, Tests, Doku), steht in [docs/KONVENTIONEN.md](docs/KONVENTIONEN.md).

## Die Tools

| Tool | Zweck | Repository |
| --- | --- | --- |
| **rsvp-app** | Zu-/Absagen zu Veranstaltungen, Gästelisten, Wartelisten, Einlass | [druXter/rsvp-app](https://github.com/druXter/rsvp-app) |
| **abstimmungstool** | Gruppenabstimmungen mit beliebig vielen Optionen | [druXter/abstimmungstool](https://github.com/druXter/abstimmungstool) |
| **seating** | Raumpläne, Tischbuchung, Platzwahl, Sitzordnung; an rsvp-app anbindbar | [druXter/seating](https://github.com/druXter/seating) |
| **zeitplan** | Ablauf großer Events mit Live-Prognose: Gästeansicht, Anzeigetafel, Live-Steuerung fürs Handy; an rsvp-app anbindbar | [druXter/zeitplan](https://github.com/druXter/zeitplan) |
| **schichten** | Dienste und Schichten für Helfer\*innen: Eintragen ohne Konto, Tauschbörse, Erinnerungen, Abhaken vor Ort; an rsvp-app (Helfer-Zusagen) und Zeitplan (Schicht folgt Programmpunkt) anbindbar | [druXter/schichten](https://github.com/druXter/schichten) (privat) |
| **wichteln** | Wichteln (Secret Santa): Beitreten ohne Konto, Wunschzettel, Adresse nur für den eigenen Wichtel, Auslosen (Kreis, Paare, frei, Ausschlüsse) oder von Hand; an rsvp-app anbindbar (Zusagen werden eingeladen) | [druXter/wichteln](https://github.com/druXter/wichteln) (privat) |
| **konto** | Optionales gemeinsames Konto: Anmeldung mit Code per Mail, Freigaben je Tool, Seite „Mein Konto“ mit der Übersicht aus allen verbundenen Tools | [druXter/konto](https://github.com/druXter/konto) (privat) |
| **suite-kit** | Gemeinsame Konto-Föderation und Oberfläche (dieses Repo) | [druXter/suite-kit](https://github.com/druXter/suite-kit) |

Jedes Tool hat sein eigenes README mit Funktionen, Einrichtung und Betrieb. Hier steht, was für **alle** gilt.

Ideen für Erweiterungen und neue Tools sammelt [docs/IDEEN.md](docs/IDEEN.md), mit Bewertung und Status pro Idee
(zuletzt bewertet am 2026-10-07, zuletzt ergänzt am 2026-10-30), darunter das Suite-Paket für ein gemeinsames Deployment. Offene Wartungs- und
Betriebsaufgaben, die mehrere Tools betreffen (z.B. Node-Updates), stehen in [TODO.md](TODO.md). Das Konzept für
das gemeinsame, optionale Konto (Idee N20) samt Umzugsplan steht in `konto/docs/KONZEPT.md`.

Die Sicherheitsprüfung von suite-kit vom November 2026 steht in [docs/AUDIT-2026-11.md](docs/AUDIT-2026-11.md): 13 Funde
(A-01 bis A-13), alle behoben (v0.11.1 bis v0.13.0); je Fund ein Regressionstest in `test/audit-2026-11.test.ts`.

## Leitprinzipien

1. **Eigenständig zuerst.** Ohne Konfiguration der Suite verhält sich jedes Tool wie ein einzelnes Programm - es gibt
   nicht einmal einen Login-Button für andere Tools. Die Verzahnung ist immer ein Zusatz, nie eine Voraussetzung.
2. **Konten gehören dem Tool.** Jedes Tool legt und verwaltet seine Konten selbst (E-Mail, Passwort, Rolle) und bleibt
   ohne fremde Anmeldung voll nutzbar. Ein gemeinsames Konto ist ein Zusatz: Es beweist nur, wer jemand ist, und kein
   Tool darf davon abhängen.
3. **Vertrauen ist ausdrücklich und einseitig konfiguriert.** Ein Tool nimmt Anmeldungen nur von Tools an, die der
   Betreiber in `SUITE_IDPS` eingetragen hat, und stellt Anmeldungen nur für Tools aus, die in `SUITE_TRUSTED_APPS`
   stehen.
4. **Identität, keine Rechte.** Eine Anmeldung aus einem anderen Tool beweist nur, *wer* jemand ist. Welche Rechte das
   Konto im Empfänger-Tool hat, entscheidet allein der Empfänger.
5. **Kein gemeinsames Geheimnis.** Anmeldungen sind mit Ed25519 signiert; jedes Tool hat sein eigenes Schlüsselpaar und
   veröffentlicht nur den öffentlichen Teil. Ein kompromittiertes Tool kann keine Anmeldungen im Namen eines anderen
   fälschen.

## Begriffe

Gleich in allen Tools, READMEs und Datenschutzerklärungen (Code-Bezeichner und Pfade bleiben, wie sie sind):

* **Verwaltungskonto:** Konto mit der Rolle Admin, Creator oder Moderator (Code: `User`). Damit legt man Inhalte an
  und verwaltet sie. In der Oberfläche heißt die Kontenliste „Konten“, der Bereich „Verwaltung“.
* **Teilnehmendenkonto:** freiwilliges Konto für Gäste und Abstimmende, ohne jede Verwaltungsrolle. In
  rsvp-app (`GuestUser`, unter „Mein Konto“; früher „Nutzer-Konto“) und im optionalen Tool Konto.
* **Admin** ist nur der Name einer Rolle, nie eine Kontoart: „Konto mit Admin-Rolle“, nicht „Admin-Konto“.

Dieselbe Person kann ein Verwaltungs- und ein Teilnehmendenkonto haben; die beiden bleiben bewusst getrennt. In
rsvp-app lassen sie sich **verknüpfen**: Der Verwaltungs-Login meldet dann auch unter „Mein Konto“ an, nie umgekehrt
(Begründung im README von rsvp-app, Abschnitt „Konto-Sicherheit“; Bewertung in [docs/IDEEN.md](docs/IDEEN.md#q7-verwaltungs--und-teilnehmendenkonto-verknüpfen)).

## Konten-Verbund im Überblick

Ein Konto aus Tool A kann in Tool B genutzt werden. Beide bleiben vollständig getrennt (eigene Sitzungen, eigene
Datenbank); dazwischen wandert nur eine kurz gültige, signierte Bestätigung.

```
Browser              Tool B (Empfänger)                       Tool A (Anbieter)
   │ "Mit A anmelden"      │                                        │
   │ ─────────────────────►│ state erzeugen, als Cookie speichern   │
   │ ◄─── Redirect ─────────────────────────────────────────────────►│  lokal eingeloggt? sonst normaler Login
   │ ◄─── Redirect zurück mit signierter Bestätigung ────────────────│
   │ ─────────────────────►│ Signatur, Audience, state prüfen,      │
   │                       │ eigene Sitzung anlegen                 │
```

Wichtige Regeln (Details und Begründungen: [docs/PROTOCOL.md](docs/PROTOCOL.md)):

* **Identität = (Anbieter, Konto-ID)**, nie die E-Mail. Es gibt **kein automatisches Zusammenführen** über die E-Mail: Hat
  der Empfänger schon ein lokales Konto mit derselben Adresse, wird der Verbund-Login abgelehnt. Man verknüpft bewusst aus
  einer bestehenden Sitzung heraus (Konto-Einstellungen).
* **Keine Ketten:** Ein Tool bestätigt nur Konten, die sich bei ihm selbst anmelden, nie rein föderierte.
* **Rollen:** `autoProvision` (erster Login legt automatisch ein Konto an) und `mapAdminRole` (Admin bleibt Admin) sind
  **pro Anbieter** einstellbar. Sinnvolle Voreinstellung: ein Tool, dessen Konten nur Admins anlegen dürfen, setzt
  `autoProvision: false`; `mapAdminRole` bleibt aus, Admin-Rechte vergibt man lokal. Ebenso tragen Tools, deren Konten
  nur Veranstalter\*innen brauchen (Seating, genauso rsvp-app), die anderen Tools in `SUITE_IDPS` mit
  `autoProvision: false` ein - anmelden kann sich dann nur, wer vor Ort schon ein Konto hat und es bewusst verknüpft.

### Zusammenspiel der Tools

Die Anmeldung ist **unabhängig** von der fachlichen Kopplung: rsvp-app und das Abstimmungstool tauschen daneben weiterhin
signierte Tokens für "Abstimmen nur mit bestätigter Zusage" und die Ergebnis-Meldung aus (`RSVP_VERIFICATION_SECRET`,
siehe README des Abstimmungstools). Das ist ein eigener Vertrag für einen anderen Zweck - Gäste ohne Konto sind davon
nicht betroffen. **Teilnehmendenkonten** (ab v0.2.0) nehmen getrennt davon teil: rsvp-app bestätigt sie dem
Abstimmungstool (Modus „Nur mit Konto“) mit eigenem Bestätigungstyp, paarweiser Kennung und ohne E-Mail, nur nach Zustimmung
der Person - Details in [docs/PROTOCOL.md](docs/PROTOCOL.md#teilnehmenden-bestätigung-ab-v020). Seit v0.22.0 gehen
sie auch in Gruppenkassen des Haushaltsbuchs (Idee Q14), und „Mein Konto“ in rsvp-app fragt die Tools mit Zustimmung
nach einer **Übersicht** (signierte Anfrage, nur Titel und Stand, [PROTOCOL.md](docs/PROTOCOL.md#übersicht-für-teilnehmende-ab-v0220)).

Ebenso haben **rsvp-app und Seating** einen eigenen fachlichen Vertrag: Platzwahl über eine Zusage, Abruf der Gästeliste,
Rückmeldung der Plätze an rsvp-app und ein Webhook bei jeder Änderung einer Zusage. Die Nachrichten sind HMAC-signiert
mit einem **eigenen** Secret (Seating `RSVP_SEATING_SECRET` = rsvp-app `SEATING_SECRET`) - unabhängig von der
Konto-Föderation und nie identisch mit `RSVP_VERIFICATION_SECRET`, sonst gälte eine Nachricht der einen Kopplung auch
in der anderen. Details: README von Seating, Abschnitt "Anbindung an rsvp-app".

Ebenso haben **rsvp-app und Zeitplan** einen eigenen Vertrag: rsvp-app erzeugt bei jedem Klick auf „Zeitplan“ einen kurz
gültigen, signierten Link (`timeline-link`), Zeitplan legt daraus eine Gast-Sitzung an; eine Absage (Webhook
`rsvp-change`) beendet sie. Übertragen werden nur Kennungen, keine Namen oder Adressen. Eigenes Secret: Zeitplan
`RSVP_TIMELINE_SECRET` = rsvp-app `TIMELINE_SECRET`, nie identisch mit dem Secret einer anderen Anbindung. Details:
README von Zeitplan, Abschnitt „Anbindung an rsvp-app“.

**Schichten** hat zwei Verträge, jeweils mit eigenem Secret: an **rsvp-app** meldet es den vollständigen Stand der
bestätigten Helfer\*innen (`shift-helpers`: Name, E-Mail, Zahl der Schichten; Schichten `RSVP_SHIFTS_SECRET` = rsvp-app
`SHIFTS_SECRET`), rsvp-app vergibt daraus Zusagen nach Stufen. Bei **Zeitplan** ruft es die Prognose der Programmpunkte
ab (`forecast-request`/`timeline-forecast`, ohne geheime Punkte und ohne Personen; Schichten `TIMELINE_SHIFTS_SECRET` =
Zeitplan `SHIFTS_SECRET`). Feste Prüfnachrichten in den Unit-Tests beider Seiten halten die Formate gleich. Details:
README von Schichten, Abschnitte „Anbindung an rsvp-app“ und „Anbindung an Zeitplan“.

**Wichteln und rsvp-app:** Wichteln holt die Gästeliste eines verknüpften Termins (`wichtel-guests-request` →
`wichtel-guests`: Name und E-Mail der Zusagen, die zählen) und lädt sie ein; rsvp-app schickt bei jeder Änderung einer
Zusage nur einen Anstoß ohne Inhalt (`rsvp-change`). Wichteln `RSVP_WICHTELN_SECRET` = rsvp-app `WICHTELN_SECRET`.
Format `signLinkMessage`, feste Prüfnachrichten auf beiden Seiten. Details: README von Wichteln, Abschnitt „Anbindung an
rsvp-app“.

## Konfiguration (Env)

Identisch in jedem Tool der Suite:

| Variable | Rolle | Bedeutung |
| --- | --- | --- |
| `BASE_URL` | beide | Öffentliche Adresse des Tools ohne Slash. **Zugleich seine Kennung** (`iss`/`aud`) gegenüber den anderen Tools. |
| `SUITE_APP_NAME` | Anbieter | Anzeigename auf den Login-Buttons anderer Tools. |
| `SUITE_SIGNING_KEY` | Anbieter | Privater Ed25519-Schlüssel dieses Tools (`node node_modules/suite-kit/bin/suite-keygen.js`). Leer = stellt keine Anmeldungen aus. |
| `SUITE_SIGNING_KEY_PREVIOUS` | Anbieter | Nur während eines Schlüsselwechsels (Ablauf: [docs/PROTOCOL.md](docs/PROTOCOL.md#schlüsselwechsel)). |
| `SUITE_TRUSTED_APPS` | Anbieter | Kommagetrennte Origins der Tools, die Anmeldungen von hier empfangen dürfen. |
| `SUITE_PARTICIPANT_APPS` | Anbieter | Tools, die Anmeldungen mit **Teilnehmendenkonten** von hier bekommen (ab v0.2.0; Anbieter sind rsvp-app und Konto). |
| `SUITE_PARTICIPANT_EMAIL_APPS` | Anbieter | Davon die Tools, die dabei auch die bestätigte E-Mail-Adresse bekommen (ab v0.23.0). Leer = keine. |
| `SUITE_IDPS` | Empfänger | Tools, deren Konten hier zugelassen sind: Origins kommagetrennt oder JSON `[{"issuer","label","autoProvision","mapAdminRole","participants","staff"}]`. `participants: true` nimmt zusätzlich Teilnehmendenkonten an (ab v0.2.0), `staff: false` nimmt keine Verwaltungskonten an (ab v0.24.0, für Konto). |
| `SUITE_LOGIN_REDIRECT` | Empfänger | Optional: bevorzugter Anbieter, ein Origin aus `SUITE_IDPS`. Die Login-Seite leitet ohne Sitzung direkt dorthin weiter (Regeln unten unter „Ein weiteres Tool anbinden“). Leer = Formular wie bisher. |
| `TRUST_PROXY_HOPS` | beide | Wie viele Reverse Proxys vor dem Tool stehen (für die IP der Anmelde-Drosselung). **Messen, nicht raten** - siehe unten. |

**Beispiel für zwei Tools** (`A` = `https://a.example.de`, `B` = `https://b.example.de`, beide sollen sich gegenseitig
vertrauen): In A `SUITE_SIGNING_KEY=<Schlüssel A>`, `SUITE_TRUSTED_APPS=https://b.example.de`,
`SUITE_IDPS=https://b.example.de`; in B entsprechend umgekehrt mit einem **eigenen** Schlüssel. Schlüssel werden nie
zwischen Tools kopiert.

## Betrieb

* **Schlüssel** pro Tool einzeln erzeugen und nur in dessen `.env` ablegen. **Schlüsselwechsel** (geplant oder im
  Notfall): Ablauf in [docs/PROTOCOL.md](docs/PROTOCOL.md#schlüsselwechsel) - im Notfall auch alle Empfänger neu starten.
* **Kein gemeinsames Abmelden:** Abmelden wirkt nur im jeweiligen Tool (bewusst, siehe docs/PROTOCOL.md).
* **Zwei Werte müssen zur Umgebung passen:** `BASE_URL` (exakt die Adresse, unter der die anderen Tools das Tool erreichen)
  und `TRUST_PROXY_HOPS`. Letzteres hängt von der Proxy-Kette ab; hinter Cloudflare + Nginx Proxy Manager (mit dessen
  Real-IP-Erkennung) war die echte IP der *letzte* `X-Forwarded-For`-Eintrag, also `1`. Prüfen: einen Fehlversuch beim Login
  machen und in der Tabelle `LoginThrottle` schauen, ob der Schlüssel `SHA-256("login:ip" + 0x00 + <eigene IP>)` existiert.
* **Cron-Endpunkte** (Uptime Kuma o. Ä.): Jedes Tool mit automatischer Löschung stellt `/api/cron/cleanup?secret=…` bereit
  (täglich). Ein leeres oder fehlendes `CRON_SECRET` lässt niemanden durch. Jeder Lauf ist überwacht, ebenso Erreichbarkeit
  und Backup jedes Tools (Monitore und Ablauf in [docs/KONVENTIONEN.md](docs/KONVENTIONEN.md#betrieb)).
* **Ports nur an `127.0.0.1`**, von außen nur über den Cloudflare-Tunnel; für die interne Überwachung hängt jedes Tool
  zusätzlich im Docker-Netz `proxy_net` (Details in KONVENTIONEN.md, „Betrieb“).
* **Datenbank sichern** vor jedem Update (SQLite-Datei kopieren, Container dafür kurz stoppen oder sichern, wenn wenig los ist).
* **Löschfristen** sind suite-weit gleich: Inhalte 18 Monate nach Ende, Konten nach 2 Jahren ohne Anmeldung (Konten mit
  Admin-Rolle ausgenommen, in rsvp-app alle Verwaltungskonten).
* Wird `suite-kit` als Git-Abhängigkeit eingebunden (`"suite-kit": "github:druXter/suite-kit#v0.5.1"`, heute in allen Tools), braucht der
  Docker-Build `git` im Image (`apk add --no-cache git`); `dist/` wird beim Installieren per `prepare`-Skript gebaut.

## Ein weiteres Tool anbinden

Referenzimplementierungen: das **Abstimmungstool** und **Seating**, beide mit denselben Dateien (`app/api/suite/*`,
`app/.well-known/suite-identity`, `app/lib/{suite,suite-flow,auth,throttle,password}.ts`). Die Zwischenseite (Schritt 3)
heißt bei Seating `/login/continue`.

1. **Abhängigkeit** `suite-kit` eintragen, `git` im Dockerfile ergänzen.
2. **Schema:** `User` (mit nullbarem `passwordHash`), `Session` (Token nur als Hash), `ExternalIdentity(issuer, subject)`,
   `LoginThrottle`. Einmal-Tokens (Reset, Einladung) ebenfalls nur als Hash speichern.
3. **Endpunkte** übernehmen: `/.well-known/suite-identity`, `/api/suite/authorize`, `/api/suite/login`, `/api/suite/callback`
   sowie die Zwischenseite, die nach einem Login im Anbieter-Ablauf einen **echten** Seitenwechsel auslöst (siehe Stolpersteine).
4. **Login-Seite:** Buttons aus `SUITE_IDPS`; Konto-Seite: Verknüpfungen anzeigen/entfernen. Optional
   `SUITE_LOGIN_REDIRECT` (`loginRedirectIdp`/`shouldAutoRedirect` in `app/lib/suite.ts` der anderen Tools):
   weiterleiten nur beim schlichten Aufruf (höchstens `next`), nie mit `error` (sonst Schleife nach einem Fehlschlag),
   `reset` oder `local`, und nie, wenn `next` auf `/api/suite/` zeigt - dann ist das Tool selbst als Anbieter gefragt
   und braucht ein lokales Konto mit Passwort (keine Ketten). Weiterleiten per echtem Seitenwechsel
   (`window.location.replace`), Link „Stattdessen mit E-Mail und Passwort anmelden“ auf `?local=1`. Führt das Abmelden
   auf die Login-Seite, dorthin ebenfalls mit `?local=1`, sonst ist man sofort wieder angemeldet.
5. **Sicherheitsregeln einhalten** (siehe [docs/PROTOCOL.md](docs/PROTOCOL.md) und die Liste unten).
6. **Konfigurieren:** eigenes Schlüsselpaar, das neue Tool in `SUITE_TRUSTED_APPS`/`SUITE_IDPS` der anderen eintragen (und
   umgekehrt), Neustart der betroffenen Tools.
7. **Testen:** mindestens die Fälle aus dem Abschnitt "Was getestet wird" - als Vorlage für automatisierte Tests eignen
   sich die Test-Doppel von Seating (`tests/e2e/suite-server.ts`, siehe dort).

### Sicherheitsregeln für jedes Tool

* Passwörter mit starkem Hash, serverseitige Passwort-Regel (nicht nur `minLength` im HTML), Hashes bei Bedarf automatisch erneuern.
* Sitzungen und Einmal-Links nur als SHA-256-Hash speichern; Cookie mit `__Host-`-Präfix (kein Cookie-Tossing zwischen Subdomains).
* Anmelde-Drosselung pro IP **und** pro Ziel-E-Mail, den Versuch **vor** der Prüfung atomar reservieren (sonst umgehen viele
  gleichzeitige Anfragen das Limit). Keine dauerhafte Kontosperre. Mail auslösende Formulare (Reset, Registrierung) ebenso drosseln.
* Unbekannte Adresse: gleiche Antwort *und* gleiche Rechenzeit (Wegwerf-Hash); Reset antwortet immer neutral.
* Berechtigungen serverseitig in **jeder** Server Action prüfen - eine Seitenprüfung schützt nicht vor direkt abgeschickten Formularen.
* Föderations-Antworten mit `Cache-Control: no-store` und `Referrer-Policy: no-referrer`; Clickjacking-Schutz für Login, Konto, Verwaltung.
* Cron-Secrets: leeren Wert ablehnen, mit konstantem Zeitvergleich prüfen.

### Stolpersteine (alle beim Aufbau tatsächlich aufgetreten)

* **Login-Fortsetzung in den Anbieter-Ablauf:** Leitet eine Next.js-Server-Action nach dem Login auf einen Route Handler weiter,
  der selbst zu einer anderen Domain umleitet, bleibt der Browser hängen (Client-Router-Übergang). Lösung: Zwischenseite mit
  `window.location.replace(...)`, Ziel auf `/api/suite/authorize?` beschränkt.
* **Header-Reihenfolge:** Bei mehreren passenden `headers()`-Regeln in `next.config.ts` gewinnt für denselben Header die
  *spätere*. Ausnahmen (z. B. `Referrer-Policy: no-referrer` für `/api/suite/*`, `frame-ancestors 'none'` für `/admin`) müssen
  hinter den allgemeinen Regeln stehen - und `/admin` passt auch auf `/:slug`.
* **Einbettbare Seiten:** rsvp-app bettet Event-Seiten bewusst als iFrame ein (`frame-ancestors *`). Ein globales
  `frame-ancestors 'none'` würde das brechen - Schutz daher nur für sensible Bereiche.
* **Fehler beim Verknüpfen nicht auf die Login-Seite leiten:** Im Modus `link` (z. B. `linked-other`, `sso`) ist die Person
  bereits eingeloggt - die Login-Seite leitet sie sofort weiter, und die Fehlermeldung erscheint nie. Im Modus `link`
  daher auf die Konto-Seite leiten, aber **nur mit bestehender Sitzung**: Ohne Sitzung (abgelaufen, in einem anderen
  Browser beendet) leitet die Konto-Seite selbst zum Login weiter und verliert dabei den Fehlercode - dann gleich auf
  die Login-Seite. Referenz: `fail()` in `app/api/suite/callback/route.ts` von rsvp-app.
* **`'use server'`-Dateien** dürfen nur asynchrone Funktionen exportieren (keine Konstanten wie Cookie-Namen).
* **Cookies sind nicht an Ports gebunden:** Zwei Tools auf `localhost:3001`/`localhost:3002` teilen sich Cookies gleichen Namens.
  Für lokale Tests unterschiedliche Hostnamen nehmen (`localhost` und `127.0.0.1`).
* **`TRUST_PROXY_HOPS`** nicht schätzen: Mit dem falschen Wert landen alle Besucher in einem gemeinsamen Zähler.
* Formulardaten für gefälschte POSTs im Test **nach einem frischen Seitenaufruf** lesen - nach einer Client-Navigation fehlt
  die serverseitig gerenderte `$ACTION_ID` im DOM, und der Test prüft dann nichts.

## Was getestet wird

rsvp-app und das Abstimmungstool wurden im Browser (Playwright/Chromium) gegen laufende Instanzen geprüft, einschließlich
echtem HTTPS über Cloudflare und Reverse Proxy:

* Anmeldung: Fehlermeldung und Antwortzeit für bekannte/unbekannte Adressen, Sperre pro E-Mail (11. Versuch) und pro IP
  (21. Versuch), erfundene `X-Forwarded-For`-Werte, 30 **gleichzeitige** Versuche (höchstens 10 erreichen die Prüfung).
* Sitzungen: Cookie-Attribute, nur Hash in der Datenbank, Beendigung anderer Sitzungen bei Passwortwechsel, Open Redirect.
* Einmal-Links: nur einmal nutzbar, nur als Hash gespeichert, Passwort-Regel, Mail-Flut begrenzt.
* Berechtigungen: gefälschte Formular-Posts (mit **Positivkontrolle**, dass derselbe Post als Berechtigter wirkt), CSRF mit fremdem Origin.
* Föderation in beide Richtungen: Ablauf, Wiedergabe der Bestätigung im selben und in einem fremden Browser, manipulierte
  Nutzlast/Signatur/Audience, nicht freigegebene App, unbekannter Anbieter, `email-taken`, bewusstes Verknüpfen.
* Docker-Build, Datenmigration gegen eine Kopie der Produktivdaten, Mailversand.

**Seating** hat als erstes Tool **automatisierte Playwright-Tests der Föderation** (`npm run test:e2e`): Test-Doppel zweier
anderer Tools (`tests/e2e/suite-server.ts` - beide als Anbieter, eines mit und eines ohne `autoProvision`, eines zugleich
als Empfänger von Seating-Anmeldungen) mit festen Ed25519-Test-Schlüsseln aus einem Seed, sodass Server und Testprozess
dieselben Schlüssel kennen, ohne sie auszutauschen. Das ist die empfohlene Vorlage für die Tests eines neuen Tools.

**Zeitplan** hat die automatisierten Föderationstests von Seating übernommen (Test-Doppel auf den Ports 2530/2531, damit
beide Testläufe gleichzeitig laufen können).

**Schichten** ebenso (Test-Doppel auf den Ports 2630/2631, dazu Doppel von rsvp-app und Zeitplan auf 2632/2633).

**Wichteln** ebenso (Test-Doppel auf den Ports 2730/2731, dazu ein Doppel von rsvp-app auf 2732).

## Gemeinsame Oberfläche

Alle Tools sehen gleich aus: gleiche Kopfzeile, gleiche Bausteine, gleicher Aufbau „Übersicht → Seite mit Reitern →
Einstellungen in Abschnitten“, fürs Handy gebaut. Die Regeln stehen in [docs/DESIGN.md](docs/DESIGN.md), der Code in
`ui/`:

* `suite-kit/ui` - React-Bausteine (Card, Badge, Knöpfe, Eingabefelder, Hinweise, Seitenkopf, Reiter, einklappbare
  Abschnitte, Kopf- und Fußzeile, Konto-Menü …). Jedes Tool re-exportiert sie in `app/ui/kit.tsx` und ergänzt dort
  eigene.
* `suite-kit/theme.css` - nach Tailwind in `app/globals.css` importiert: Darkmode nur am Bildschirm, Ränder,
  Hintergrund, Umbruch langer Wörter und die Anmeldung der Bausteine bei Tailwind.

Gestaltung ändert man hier und verteilt sie mit `node scripts/update-apps.mjs vX.Y.Z` an alle Tools (siehe
DESIGN.md). React und Next.js sind Peer-Abhängigkeiten - nur nötig, wer `suite-kit/ui` nutzt.

## Gemeinsame Helfer

Was jedes Tool braucht und überall gleich funktionieren muss, kommt aus suite-kit statt aus einer Kopie je Tool
(Regeln dazu in [docs/KONVENTIONEN.md](docs/KONVENTIONEN.md)):

* `suite-kit/web` (ohne Node-Abhängigkeiten, auch im Browser nutzbar):
  * `renderMail` (`mailHtml`, `mailText`) - die Mail-Vorlage aller Tools aus Bausteinen, HTML und Klartext,
    escapet selbst (Regeln in [docs/DESIGN.md](docs/DESIGN.md#mails)).
  * `escapeHtml` - für alles in HTML, was nicht wörtlich im Code steht (Mails bauen mit `renderMail`).
  * `singleLine` - Namen und andere einzeilige Angaben bei der Eingabe auf eine Zeile bringen (Zeilenumbrüche und
    Steuerzeichen werden ein Leerzeichen).
  * `isSingleEmail` - genau eine nackte E-Mail-Adresse (keine Anzeigenamen, Kommentare, Gruppen oder Listen, die
    nodemailer anders liest); `visitorOf(ip)` - Kennung für die Drosselung „pro IP“, IPv6 als /64 (seit v0.15.0).
  * `normalizeEmail(input)` und `clientIpFrom(forwardedFor, hops)` - die fertigen Funktionen dazu für `form.ts` und
    `throttle.ts` der Tools (seit v0.17.0), damit die Regel nicht je Tool nachgebaut wird.
  * `csvCell`, `toCsv`, `csvResponse` - CSV-Exporte mit Semikolon, CRLF, BOM und Formel-Schutz.
  * `readLimitedText(request, max)`, `readLimitedBytes(request, max)` - Body begrenzt einlesen (als Text bzw. Bytes,
    für Anfragen wie für Antworten), `null` heißt 413.
  * `validPushSubscription` - Push-Abo aus dem Browser prüfen, bevor es gespeichert wird (nur Push-Dienste der
    Browser-Hersteller, sonst SSRF).
  * Header-Bausteine für `next.config.ts`: `BASE_RULE`, `NO_FRAMING`, `NOT_STORED`, `PRIVATE_PAGE`, `EMBEDDABLE`,
    `NO_REFERRER`, `SECRET_URL_PAGE`, `SUITE_RULES` (Service Worker, Föderations-Endpunkte).
  * `solvePowChallenge`, `POW_FIELD`, `POW_MESSAGE`, `POW_ENDPOINT` - Bot-Schutz (Proof-of-Work), Teil für den Browser.
* `suite-kit` (Node):
  * `safeEqual` - Konstantzeitvergleich für Geheimnisse.
  * `createLoginCode`, `redeemLoginCode`, `formatLoginCode` (seit v0.23.0) - Anmeldung mit sechsstelligem Code per Mail
    (Idee Q18): gilt 10 Minuten, einmal, für 5 Versuche und nur im anfordernden Browser. In der Datenbank steht ein HMAC
    mit einem Geheimnis des Servers. `redeemLoginCode` zählt erst den Versuch und vergleicht dann; Speicher, Cookie, Mail und
    die Drosselung je Adresse und IP bringt das Tool mit (`LoginCodeStore`).
  * `signLinkMessage`, `verifyLinkMessage` - fachliche Nachrichten zwischen zwei Tools mit gemeinsamem Secret
    (`{ typ, aud, ...felder, iat, exp }`, HMAC-SHA256, höchstens eine Stunde gültig; Regeln in KONVENTIONEN.md).
  * `powChallengeResponse`, `powError`, `createPowChallenge`, `verifyPowSolution` - Bot-Schutz für öffentliche
    Formulare, Teil für den Server.
  * `signLinkedCreate`, `verifyLinkedCreate`, `readLinkedCreateResult`, `linkedCreateSlug` - rsvp-app lässt ein Tool
    ein verknüpftes Event anlegen (Idee Q1, `POST <Tool>/api/rsvp-create`, Regeln in KONVENTIONEN.md). Antworten
    `created`/`linked` mit dem Titel des Events im Tool (`title`, seit v0.16.0).
  * `signTickerEvent`, `verifyTickerEvent`, `sendTickerEvent`, `readTickerEventData`, `parseTickerAdminUrl` - eine
    Quelle meldet dem Live-Ticker ein Ereignis (Idee N16, `POST <Ticker>/api/sources/event`, Vertrag `ticker-event`,
    seit v0.18.0): Art und Daten statt Text, stabile `ref` je Ereignis (wiederholt = aktualisieren, `retract` =
    zurücknehmen), Versand höchstens 5 Sekunden ohne Wiederholung in `after()`. Arten aus dem Zeitplan
    (`agenda-started`, `agenda-ended`, `agenda-changed`, `announcement`) und seit v0.19.0 aus dem Abstimmungstool
    (`vote-opened`, `vote-closed` nur mit Summen je Option, `quorum`), seit v0.20.0 aus rsvp-app (`presence`: ein
    Wechsel bei „Kommen und Gehen“ mit Zahlen, Namen nur mit Freigabe am Termin).
  * `sendPush`, `encryptPushPayload`, `vapidAuthorization`, `vapidKeys` (seit v0.21.0) - Web Push ohne Zusatzpaket:
    VAPID-JWT (RFC 8292) und Verschlüsselung `aes128gcm` (RFC 8291), bis zu zehn Zustellungen gleichzeitig, je 5 s,
    erloschene Abos (404/410) an `onGone`. Ohne Datenbank: Abos speichert jedes Tool selbst, vorher mit
    `validPushSubscription` (suite-kit/web) prüfen. Konfiguration `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`,
    `VAPID_SUBJECT`. Gegenstück im Browser: `pushSupported`, `keyToBytes`, `pushRegistration` aus `suite-kit/ui`.
  * `askAi`, `aiSettings`, `aiConfigured` - KI-Aufrufe über die OpenAI Responses API (`store: false`, Antwort als
    JSON nach festem Schema, keine Weiterleitungen, Fehler ins Log nur mit Statuscode und Fehlerkennung).
    Eingerichtet über `OPENAI_API_KEY`, optional `OPENAI_MODEL` (Voreinstellung `gpt-6-luna`),
    `OPENAI_REASONING_EFFORT` (`none`) und `OPENAI_BASE_URL` (Attrappe in Tests). Regeln in KONVENTIONEN.md, „KI-Funktionen“.
* `suite-kit/web`: `buildCalendar(entries, { name, tool, refreshMinutes })` (seit v0.27.0) - Kalender zum Abonnieren oder
  Herunterladen (iCalendar), mit maskierten Texten und Umbruch nach Bytes; dazu `CALENDAR_CONTENT_TYPE`. Neue Kalender
  damit bauen, nicht mit einer weiteren eigenen Fassung.
* `suite-kit/ui`: `ProofOfWork` - ins Formular setzen, rechnet die Aufgabe im Hintergrund.
* `suite-kit/ui`: `EmbedHeight` - auf jeder einbettbaren Seite (Idee Q10): meldet eingebettet ihre Höhe per
  `postMessage` (`{ type: 'suite:height', height }`) an die einbettende Seite und hebt dafür `min-height` am `<body>`
  auf (`html[data-suite-embedded]` in theme.css). Gegenstück `readEmbedHeight(event, iframe)` für Einbettende: nimmt
  nur Nachrichten aus genau diesem iFrame und von dessen Origin an (genutzt von der Startseite).
* `suite-kit/ui` (seit v0.18.0, für Gästeansichten und Tafeln): `usePolledView(url, initial, etag, { intervalMs })` -
  Polling mit ETag, nur bei sichtbarem Tab, sofort beim Zurückkehren, letzter Stand ohne Netz (`connection`) und
  `reload(url)` für „Ältere laden“; `useNow(stepMs)` - Uhrzeit erst im Browser, in Schritten; `useWakeLock()` -
  Bildschirm einer Tafel bleibt an; `BoardClock` - Uhr einer Tafel in der Zeitzone des Anlasses.

**Bot-Schutz (Proof-of-Work):** Nach dem Muster von ALTCHA, ohne Drittanbieter. Der Server wählt eine Zufallszahl bis
50 000 und gibt nur `SHA-256(salt + zahl)` mit HMAC und Ablaufzeit heraus; der Browser probiert die Zahlen per
WebCrypto durch (im Schnitt 25 000 Hashes, je nach Gerät etwa 0,1-1 s, meist erledigt, bevor das Formular ausgefüllt
ist). Eine Lösung gilt einmal und höchstens 10 Minuten. Schlüssel und verbrauchte Lösungen liegen nur im Speicher
(auf `globalThis`, weil Next.js Route Handler und Server Actions getrennt laden kann): keine Variable, keine Cookies,
nach einem Neustart holt sich das Formular einfach eine neue Aufgabe. Das hält Bots ohne JavaScript und Massen-Spam ab;
wer die Aufgabe nachbaut, zahlt nur Rechenzeit - deshalb bleibt die Drosselung. Regeln für den Einsatz in
[docs/KONVENTIONEN.md](docs/KONVENTIONEN.md#öffentliche-formulare-bot-schutz).

## Gemeinsame Regeln als Tests

`suite-kit/rules` (seit v0.17.0) ist eine Sammlung von Prüfungen, die jedes Tool gegen seine **eigenen** Funktionen
laufen lässt (`tests/unit/suite-rules.test.ts`, Vorlage in [docs/KONVENTIONEN.md](docs/KONVENTIONEN.md#gemeinsame-regeln-suite-kitrules-seit-v0170)):
`suiteRules({ clientIp, normalizeEmail })` gibt Namen und Funktionen zurück, ohne Bindung an einen Test-Runner. Bisher:
IPv6-/64 als ein Besucher, nur der Eintrag des eigenen Proxys, genau eine nackte E-Mail-Adresse. Anlass: Dieselben Lücken
standen in mehreren Audits, weil jede Kopie für sich korrigiert werden musste. Kommt aus einem Audit eine Regel dazu,
ist sie nach `scripts/update-apps.mjs` in jedem Tool rot, das sie nicht erfüllt. Was sich nicht an einer Funktion prüfen
lässt, steht als Frage unter „Wiederkehrende Funde“ in den Konventionen.

## Entwicklung des Pakets

```bash
npm install
npm test        # baut mit tsc und führt die Tests aus (node:test, keine Zusatz-Abhängigkeiten)
```

Die Föderation (`suite-kit`) hat keine Laufzeit-Abhängigkeiten, nur `node:crypto` (und `fetch` für `askAi`); `suite-kit/web` nicht einmal
das; die Oberfläche (`suite-kit/ui`) braucht React und Next.js aus dem Tool. `dist/` wird nicht eingecheckt. Änderungen am Protokoll, am Token-Format oder an
der Gestaltung erhöhen die Version (Tag `vX.Y.Z`); die Tools pinnen ihre Version bewusst und ziehen sie mit
`scripts/update-apps.mjs` nach.
