# Protokoll und Sicherheitsregeln der Konto-Föderation

Technische Referenz zum Paket `suite-kit` (Übersicht der ganzen Suite: [README](../README.md)).

## Leitidee

* **Jedes Tool hat eigene, lokale Konten** (E-Mail, Passwort, Rolle, Session) und ist
  damit vollständig allein nutzbar. Diese Bibliothek berührt Konten, Passwörter und
  Sessions nicht - das bleibt Sache der jeweiligen App.
* **Optional** lassen sich Tools verbinden: Wer in Tool A ein Konto hat, kann sich
  damit auch in Tool B anmelden. Jedes Tool kann gleichzeitig *Anbieter* (stellt
  Login-Bestätigungen aus) und *Empfänger* (nimmt sie an) sein. Ohne Konfiguration
  ist die Föderation komplett inaktiv, es erscheint nicht einmal ein Login-Button.
* **Kein Secret-Austausch:** Bestätigungen sind mit Ed25519 signiert. Ein Tool kennt
  von den anderen nur die öffentliche Adresse, den öffentlichen Schlüssel holt es sich
  selbst. Ein kompromittiertes Tool kann dadurch keine Logins im Namen eines anderen
  fälschen (anders als bei einem gemeinsamen HMAC-Secret).

Nicht Teil dieses Pakets: die Gäste-Verifizierung per HMAC-Token
(`RSVP_VERIFICATION_SECRET`, siehe README des abstimmungstool). Sie ist ein anderer
Vertrag für einen anderen Zweck und bleibt unverändert.

## Ablauf

```
Browser          Empfänger (vote.example.de)            Anbieter (rsvp.example.de)
   │  "Mit rsvp-app anmelden"                                   │
   │ ──────────────► state erzeugen, als Cookie speichern       │
   │ ◄── Redirect: /api/suite/authorize?app=…&state=… ─────────►│
   │                                       lokal eingeloggt? sonst normaler Login
   │ ◄── Redirect: vote…/api/suite/callback?assertion=…&state=… ─│
   │ ──────────────► Signatur, aud, nonce == Cookie-state prüfen,
   │                 Cookie löschen, eigene Session anlegen
```

Ist man im Anbieter bereits eingeloggt, geht der Rücksprung ohne Rückfrage - für die
Nutzenden fühlt sich das wie Single Sign-On an.

## Login-Bestätigung

Kompaktes JWS `header.payload.signature` (base64url), ausschließlich Ed25519:

* Header: `{"alg":"EdDSA","typ":"suite-login+v1","kid":"<Schlüssel-ID>"}`
* Payload: `iss` (Origin des Anbieters), `aud` (Origin des Empfängers), `sub`
  (Konto-ID beim Anbieter, **nicht** die E-Mail - die kann sich ändern), `email`,
  optional `name`/`role`, `nonce` (= `state`), `iat`, `exp` (Standard 60 s, höchstens 120 s)
* Alles andere als genau dieses `alg`/`typ` wird abgelehnt (keine Algorithmus-Aushandlung).

Die Bestätigung trägt **nur Identität, keine Rechte**. `role` ist die Rolle beim
Anbieter; welche Rechte das Konto beim Empfänger bekommt, entscheidet allein der
Empfänger (siehe `mapAdminRole`).

## Teilnehmenden-Bestätigung (ab v0.2.0)

Für **Teilnehmendenkonten** (Gäste, Abstimmende, ohne jede Verwaltungsrolle - `GuestUser` in
rsvp-app und alle Konten im optionalen Tool Konto) gibt es eine eigene Bestätigung, angefordert mit
`/api/suite/authorize?app=…&state=…&kind=participant`:

* Header: `{"alg":"EdDSA","typ":"suite-participant+v1","kid":"…"}` - **eigener `typ`, kein
  Zusatzfeld** in der Login-Bestätigung. Ein Empfänger mit älterer Version würde ein unbekanntes
  Feld ignorieren und die Person als Verwaltungskonto anlegen (bei `autoProvision` sogar als
  Creator); einen unbekannten `typ` lehnt dagegen jede Version ab. Umgekehrt ignoriert ein
  älterer Anbieter `kind` und schickt eine Login-Bestätigung - der Empfänger lehnt sie als
  falschen Typ ab. Beide Richtungen scheitern also sicher.
* Payload: `iss`, `aud`, `sub`, `name`, `nonce`, `iat`, `exp` - **nie eine Rolle, normalerweise keine E-Mail**.
* **Adresse auf Anfrage (ab v0.23.0):** Tools, die Erinnerungen verschicken, brauchen eine bestätigte Adresse. Steht das
  Tool beim Anbieter zusätzlich in `SUITE_PARTICIPANT_EMAIL_APPS`, enthält die Bestätigung `email` (klein geschrieben),
  und die Zustimmungsseite nennt die Adresse ausdrücklich. Kommt ein Tool später auf die Liste, fragt der Anbieter neu.
  Empfänger vor v0.23.0 lehnen eine Bestätigung mit `email` ab (`bad-claims`): erst den Empfänger aktualisieren, dann
  eintragen. Die Adresse ist eine Angabe, keine Identität (Sicherheitsregel 1).
* `sub` ist eine **paarweise Kennung**: für jeden Empfänger eine andere, sodass Empfänger
  Personen nicht untereinander verknüpfen können. Wie der Anbieter sie bildet, ist seine Sache
  (rsvp-app: zufällig, gespeichert zusammen mit der Zustimmung).
* Der Anbieter stellt sie nur aus, wenn der Empfänger in `SUITE_PARTICIPANT_APPS` steht (getrennt
  von `SUITE_TRUSTED_APPS`), nur für bestätigte Konten und erst nach einer einmaligen Zustimmung
  der Person pro Empfänger.
* Der Empfänger nimmt sie nur von Anbietern mit `"participants": true` in `SUITE_IDPS` an und
  bildet sie **nie** auf ein Verwaltungskonto ab: eigene Tabelle, eigene Sitzung (kurz, z.B.
  24 Stunden - so kommt ein beim Anbieter gelöschtes Konto bald nicht mehr durch). Wird
  `participants` abgeschaltet, gelten bestehende Teilnehmenden-Sitzungen sofort nicht mehr.
* **Ausnahme rsvp-app als Empfänger:** Dort ist das Teilnehmendenkonto ein vollwertiges eigenes Konto mit Antworten,
  Push und optionalem Passwort. Es behält deshalb seine 30-Tage-Sitzung, auch wenn die Anmeldung über Konto kam und
  nachdem die Verbindung dort getrennt wurde.

API: `issueParticipantAssertion`, `verifyParticipantAssertion`, `buildAuthorizeRequestUrl(…, { kind: 'participant' })`,
`parseAuthorizeRequest(url, trustedApps, participantApps)` (liefert `request.kind`).

## Übersicht für Teilnehmende (ab v0.22.0)

Der Anbieter der Teilnehmendenkonten zeigt unter „Mein Konto“, was andere Tools für die Person gerade haben (Idee Q15,
etwa der Stand in einer Gruppenkasse). Dafür fragt er jedes Tool, dem die Person zugestimmt hat:

* `POST <Tool>/api/suite/overview`, Body: Anfrage mit Header `{"alg":"EdDSA","typ":"suite-overview-request+v1","kid":"…"}`,
  Payload `iss`, `aud`, `sub` (die paarweise Kennung genau dieses Tools), `nonce: "overview"`, `iat`, `exp` (höchstens
  60 Sekunden) - **kein Name, keine E-Mail**. Signiert mit dem Schlüssel des Anbieters; das Tool prüft mit den
  Schlüsseln aus dessen Discovery (kein eigenes Secret je Paar) und nimmt sie nur von Anbietern mit `participants: true`.
* Antwort: JSON `{ "version": 1, "items": [{ "title", "url", "detail"?, "badge"?, "tone"?, "at"?, "todo"?, "links"?, "answer"?, "guests"? }] }`, höchstens 20 Einträge,
  `tone` `positive`, `negative` oder `neutral`. Nur Titel, kurze Angaben und Links **ins Tool** (der Anbieter verwirft
  Links auf andere Origins). Kennt das Tool die Kennung nicht: leere Liste, kein Fehler.
* Seit v0.23.0, alle optional: `at` (Zeitpunkt, ISO 8601 **mit Zeitzone**), `todo: true` (die Person muss noch etwas tun)
  und `links` (bis zu 6 weitere Knöpfe `{ "label", "url" }`, ebenfalls nur ins Tool). Ältere Anbieter übergehen die
  Felder. Ungültige Werte lassen nur das Feld wegfallen, nicht den Eintrag.
* **Einzelheiten (ab v0.26.0):** Steht in der Anfrage `details: true`, legt das Tool je Eintrag `more` dazu, alles optional: `end`
  (Ende, wie `at`), `place` (Ort als Text), `about` (Beschreibung, höchstens 1500 Zeichen), `facts` (bis zu 10 eigene Angaben
  `{ "label", "value" }`) und `pass` (`{ "code", "hint"? }`, Inhalt des QR-Codes für den Einlass). Der Anbieter fragt nur danach,
  wo er es zeigt (Terminseite der Android-App), und speichert es nicht. In `facts` stehen **keine anderen Personen und keine
  Gesundheitsdaten** wie Allergien, denn die App legt die Übersicht auf dem Gerät ab. Ältere Tools übergehen den Wunsch.
* Nur lesen. Die Anfrage ändert nichts, deshalb der feste `nonce`; sie geht nur von Server zu Server.

API: `issueOverviewRequest`, `verifyOverviewRequest`, `buildOverviewResponse`, `parseOverviewResponse`, `fetchOverview`
(POST ohne Weiterleitungen, 3 s Timeout, Antwort höchstens 300 kB, `null` bei jedem Fehler). Die Übersicht ist
freiwillig: Ein Tool ohne diese Route antwortet mit 404, das gilt ab v0.24.1 als leere Liste und nicht als Ausfall.

**Links öffnen:** Ein Tool für Teilnehmende nimmt unter `/api/suite/login?mode=participant&idp=<Anbieter>&next=<Pfad>` jeden Pfad im
eigenen Tool an und meldet die Person auf dem Weg dorthin an. Darauf verlässt sich Konto, wenn seine App einen Link im Browser öffnet.

## Antworten für Teilnehmende (ab v0.25.0)

Der Anbieter kann einen Eintrag der Übersicht auch beantworten, etwa die Zusage zu einem Termin aus der Android-App (Idee
N17). Das Tool beschreibt sein Formular selbst, Anbieter und App kennen nur die Feldarten. Ein Tool, das mitmacht, setzt in
der Übersicht `answer` (Kennung des Eintrags, `[A-Za-z0-9_-]`, höchstens 64 Zeichen) und bietet `POST <Tool>/api/suite/answer`:

* Anfrage: Header `{"alg":"EdDSA","typ":"suite-answer-request+v1","kid":"…"}`, Payload wie bei der Übersicht mit
  `nonce: "answer"`, dazu `item`, `action` (`form` oder `submit`) und bei `submit` die Angaben in `values`, mit signiert.
  Kein Name, keine E-Mail, höchstens 60 Sekunden gültig und 60 kB lang.
* `form` liefert `{ "version": 1, "title", "detail"?, "at"?, "url", "submitLabel", "fields": […] }`, `submit` liefert
  `{ "version": 1, "ok": true, "title", "detail"?, "link"? }` oder `{ "version": 1, "ok": false, "error" }`, wenn die Person
  etwas ändern muss. Unbekannte Person oder Eintrag: 404.
* **Feldarten:** `info` (nur Text), `text`, `choice` (eins), `checks` (mehrere), `datetime` (Ortszeit in Berlin) und `group`
  (Zeilen mit eigenen Feldern, etwa Begleitungen, nicht verschachtelt). `when` macht ein Feld von einer anderen Auswahl
  derselben Ebene abhängig. `required`, `maxLength`, `disabled` wie in HTML.
* Der Anbieter nimmt ein Formular **ganz oder gar nicht**: Eine unbekannte Feldart macht es ungültig, sonst fehlte unbemerkt
  eine Frage. Neue Feldarten deshalb erst in Anbieter und App ausliefern, dann im Tool nutzen.
* **Das Tool prüft alles selbst und jedes Mal neu:** ob die Person den Eintrag sehen und beantworten darf, und die Angaben mit
  `checkAnswer` gegen das aktuelle Formular. Auf den Anbieter verlässt es sich nur dafür, wer fragt.
* Der Anbieter speichert und protokolliert Formulare und Angaben nicht. Sie können Gesundheitsdaten enthalten (Allergien).
* Wiederholung: Der `nonce` ist fest. Dieselbe Antwort ließe sich binnen 60 Sekunden noch einmal setzen, eine andere nicht.

API: `issueAnswerRequest`, `verifyAnswerRequest`, `checkAnswer`, `parseAnswerForm`, `parseAnswerResult`, `fetchAnswerForm` (5 s),
`submitAnswer` (20 s, das Tool verschickt vorher oft Mails). Bei `failed` nach `submit` kann die Antwort angekommen sein.

## Gästeliste für Teilnehmende (ab v0.28.0)

Zeigt ein Tool auf seiner Seite, wer noch dabei ist (rsvp-app: „Gästeliste sichtbar“), kann der Anbieter die Liste für die Terminseite
der Android-App holen. Ein Tool, das mitmacht, setzt in der Übersicht `guests` (Kennung des Eintrags wie bei `answer`) und
bietet `POST <Tool>/api/suite/guests`:

* Anfrage: Header `{"alg":"EdDSA","typ":"suite-guests-request+v1","kid":"…"}`, Payload wie bei der Übersicht mit `nonce: "guests"`,
  dazu `item`. Nur lesen, höchstens 60 Sekunden gültig.
* Antwort: `{ "version": 1, "guests": [{ "name", "state", "count"?, "with"?, "brings"?, "note"? }] }`, höchstens 500. `state` ist `yes`,
  `maybe`, `waitlist` oder `no`, `count` die Zahl der Personen ab zwei, `with` die Begleitungen, `note` etwa der Grund einer Absage.
  Unbekannte Person oder Eintrag, keine sichtbare Liste: 404.
* **Eine eigene Anfrage, weil hier andere Personen stehen:** Die Übersicht legt die App auf dem Gerät ab, die Gästeliste nicht. Weder
  Anbieter noch App speichern oder protokollieren sie.
* Das Tool liefert **nur, was die Person auf seiner Seite auch sieht**, prüft das jedes Mal neu und nennt nie Adressen, Telefonnummern
  oder Allergien. Seine Formulare müssen den Gästen sagen, was davon sichtbar wird, auch bei Absagen.

API: `issueGuestsRequest`, `verifyGuestsRequest`, `buildGuestList`, `parseGuestList`, `fetchGuestList` (5 s).

## Discovery

Jeder Anbieter liefert `GET /.well-known/suite-identity`:

```json
{ "version": 1, "issuer": "https://rsvp.example.de", "name": "rsvp-app",
  "authorizeUrl": "https://rsvp.example.de/api/suite/authorize",
  "keys": [{ "kid": "…", "alg": "EdDSA", "publicKey": "<SPKI-DER, base64url>" }] }
```

Mehrere Schlüssel = Rotation: `SUITE_SIGNING_KEY_PREVIOUS` bleibt so lange veröffentlicht,
bis alle ausgestellten Bestätigungen abgelaufen sind (2 Minuten reichen).

## Schlüsselwechsel

**Geplant** (z.B. jährlich oder wenn jemand mit Zugriff auf die `.env` ausscheidet) - ohne dass
eine Anmeldung fehlschlägt, die Empfänger müssen nichts tun:

1. Neuen Schlüssel erzeugen (`node node_modules/suite-kit/bin/suite-keygen.js`).
2. Im **Anbieter**: `SUITE_SIGNING_KEY=<neu>`, `SUITE_SIGNING_KEY_PREVIOUS=<bisher>`, neu starten. Ab
   jetzt wird mit dem neuen Schlüssel signiert, beide stehen im Discovery-Dokument. Ein Empfänger
   mit altem Dokument im Cache sieht eine unbekannte `kid`, lädt einmal neu (Sicherheitsregel 6)
   und kennt dann beide.
3. Nach mindestens **5 Minuten** (Cache der Empfänger; Bestätigungen leben höchstens 2 Minuten)
   `SUITE_SIGNING_KEY_PREVIOUS` entfernen und den Anbieter erneut starten.

`SUITE_SIGNING_KEY_PREVIOUS` ohne `SUITE_SIGNING_KEY` (leer, Name vertippt) ist ein Fehler, das Tool startet dann
nicht als Anbieter (seit v0.13.0) - sonst signierte es still mit dem abgelösten Schlüssel weiter.

**Notfall** (Schlüssel ist bekannt geworden): `SUITE_SIGNING_KEY=<neu>` **ohne**
`SUITE_SIGNING_KEY_PREVIOUS`, Anbieter neu starten - und danach **alle Empfänger neu starten**.
Sonst nehmen sie den alten Schlüssel bis zu 5 Minuten aus ihrem Cache weiter an. Anschließend die
Server-Logs auf Anmeldungen seit dem vermuteten Zeitpunkt prüfen.

Hinweise: Ein Empfänger lädt wegen unbekannter `kid` höchstens einmal pro Minute und Anbieter neu
(Schutz gegen erzwungene Abrufe; seit suite-kit v0.12.0 in `fetchDiscovery` selbst, das außerdem Fehlschläge 30 s
merkt und gleichzeitige Abrufe zusammenlegt) - eine Anmeldung in dieser Minute kann einmal fehlschlagen und
klappt beim nächsten Versuch. Den Ablauf prüfen `test/rotation.test.ts` (hier) und der Test
"Schlüsselwechsel beim Anbieter" im Abstimmungstool (`tests/e2e/suite.spec.ts`, über Login und Callback).

## Konfiguration (Env)

| Variable | Rolle | Bedeutung |
| --- | --- | --- |
| `SUITE_SIGNING_KEY` | Anbieter | Privater Ed25519-Schlüssel dieses Tools (`npx suite-keygen`). Ohne: Tool stellt keine Logins aus. |
| `SUITE_SIGNING_KEY_PREVIOUS` | Anbieter | Optional, nur während einer Schlüsselrotation. |
| `SUITE_TRUSTED_APPS` | Anbieter | Kommagetrennte Origins der Tools, die Bestätigungen empfangen dürfen. |
| `SUITE_PARTICIPANT_APPS` | Anbieter | Ab v0.2.0: Origins der Tools, die Teilnehmenden-Bestätigungen bekommen. Leer = keine. |
| `SUITE_PARTICIPANT_EMAIL_APPS` | Anbieter | Ab v0.23.0: Tools aus `SUITE_PARTICIPANT_APPS`, die dabei auch die bestätigte E-Mail-Adresse bekommen. Leer = keine. |
| `SUITE_IDPS` | Empfänger | Anbieter, deren Logins akzeptiert werden: Origins kommagetrennt oder JSON `[{"issuer","label","autoProvision","mapAdminRole","participants","staff"}]`. |

`autoProvision` (Standard `true`): erster Login legt automatisch ein lokales Konto
ohne Passwort an. `mapAdminRole` (Standard `false`): Admins des Anbieters werden auch
hier Admin, sonst Creator. `participants` (Standard `false`, ab v0.2.0): Teilnehmendenkonten
dieses Anbieters annehmen. `staff` (Standard `true`, ab v0.24.0): Verwaltungskonten dieses Anbieters annehmen. Mit
`"staff": false` gilt ein Anbieter nur für Teilnehmende: kein Knopf und keine Verknüpfung in der Verwaltung, und der
Empfänger lehnt `mode=login`/`mode=link` und Login-Bestätigungen von ihm ab, auch wenn der Anbieter falsch konfiguriert
wäre. Bei einem Anbieter, bei dem sich jede\*r registrieren kann (Tool Konto), gehört entweder das dazu oder, wenn auch
Verwaltungskonten darüber gehen sollen, `"autoProvision": false` und `"mapAdminRole": false`: Dann kommt nur hinein, wer
hier schon ein Konto hat und es verknüpft hat. Konto selbst bestätigt Verwaltungs-Logins nur für Konten mit
Verwaltungszugang, angemeldet mit Passwort oder Passkey. Alle vier nur als JSON-Boolean (seit v0.13.0): `"false"`, `0` oder `null`
gelten mit Warnung im Log als `false`, nie als „an“.

## Sicherheitsregeln, die jede App einhalten muss

1. **Identität = (`iss`, `sub`)**, nie die E-Mail. Kein automatisches Zusammenführen mit
   einem bestehenden lokalen Konto über die E-Mail - Verknüpfung nur bewusst aus einer
   bestehenden Sitzung heraus. Trifft ein neuer föderierter Login auf eine bereits
   vergebene lokale E-Mail, wird er mit Hinweis abgelehnt.
2. **Keine Ketten:** Ein Tool stellt Bestätigungen nur für Konten aus, die sich bei ihm selbst
   anmelden (Passwort oder Code per Mail), nie für Konten, die selbst föderiert sind. Das Tool Konto
   nimmt deshalb gar keine fremden Anmeldungen an: `SUITE_IDPS` gibt es dort nicht.
3. **`state`-Cookie** ist einmalig (nach dem Callback löschen), `HttpOnly`, `Secure`,
   `SameSite=Lax`, kurze Lebensdauer (≈ 10 min).
   Lädt ein Browser die Callback-Adresse zweimal, fehlt das Cookie beim zweiten Mal: Ist die Person dann schon
   angemeldet, auf die Startseite leiten statt eine Fehlermeldung zu zeigen - ohne eine Sitzung anzulegen. Im Log
   fehlendes Cookie und abweichenden `state` unterscheiden.
4. **Session-Cookies** mit `__Host-`-Präfix (ohne `Domain`): Die Tools laufen auf
   Subdomains derselben Domain, so kann kein Tool einem anderen ein Cookie unterschieben.
5. Fehlerseiten zeigen dem Nutzer nur "Anmeldung fehlgeschlagen" - der `reason` aus
   `verifyLoginAssertion` gehört ins Server-Log.
6. Bei `unknown-key` das Discovery-Dokument **einmal** mit `force: true` neu laden und
   erneut prüfen (Rotation), nicht in einer Schleife. `fetchDiscovery` bremst `force` auf einmal pro Minute und
   Anbieter (seit v0.12.0); eine eigene Bremse im Tool ist nicht mehr nötig.
7. Der Callback-Endpunkt antwortet mit `Referrer-Policy: no-referrer` und
   `Cache-Control: no-store`.

## Bewusst nicht enthalten

* **Kein gemeinsames Abmelden (Single Logout):** Jedes Tool hat seine eigene Sitzung. Wer sich in
  einem Tool abmeldet, bleibt in den anderen angemeldet - das bräuchte Rückkanäle zwischen allen Tools
  bei kleinem Nutzen. Auf geteilten Geräten in jedem genutzten Tool abmelden.
* **Keine Weitergabe von Löschungen oder Sperren:** Wird ein Konto beim Anbieter gelöscht, bleibt das
  verknüpfte Konto beim Empfänger bestehen, kann sich aber nicht mehr über den Anbieter anmelden. Es
  verfällt dort nach der suite-weiten Löschfrist (2 Jahre ohne Anmeldung). Teilnehmenden-Sitzungen
  sind deshalb kurz (24 Stunden), danach geht die Anmeldung wieder über den Anbieter.

## API-Überblick

```ts
import {
  loadSignersFromEnv, issueLoginAssertion, verifyLoginAssertion,
  buildDiscoveryDocument, fetchDiscovery,
  randomState, buildAuthorizeRequestUrl, parseAuthorizeRequest, buildAuthorizeResponseUrl,
  sanitizeNextPath, parseTrustedApps, parseIdpConfig
} from 'suite-kit'
```

Anbieter: `parseAuthorizeRequest` → (eingeloggt?) → `issueLoginAssertion` →
`buildAuthorizeResponseUrl`. Empfänger: `randomState` → `fetchDiscovery` →
`buildAuthorizeRequestUrl` … `verifyLoginAssertion` (mit `keys` aus der Discovery).

## Entwicklung

```bash
npm install
npm test        # baut mit tsc und führt die Tests aus (node:test, keine Zusatz-Abhängigkeiten)
```

Ohne Laufzeit-Abhängigkeiten, nur `node:crypto`. `dist/` wird nicht eingecheckt,
sondern beim Installieren als Git-Abhängigkeit per `prepare`-Skript gebaut.
