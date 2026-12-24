# Konto – Konzept

Stand: 2026-12-24, Idee N20 aus [IDEEN.md](IDEEN.md). **Entschieden, Phase 0 umgesetzt.** Die Entscheidungen
stehen in Abschnitt 11. Sobald es das Repo `konto` gibt, zieht diese Datei dorthin um (`docs/KONZEPT.md`).

## 0. Ziel und Grundsätze

**Konto** ist ein kleines, optionales Tool: eine Anmeldung für die ganze Suite und eine Seite „Mein Konto“, die zeigt,
was die anderen Tools für die Person haben. Es übernimmt das, was heute nebenbei rsvp-app macht.

**Problem heute** (geprüft am 2026-12-24):

* Teilnehmendenkonten gibt es nur in rsvp-app. Wer nur eine Gruppenkasse oder eine Abstimmung nutzt, braucht ein Konto in
  einer Event-App, und ohne rsvp-app gibt es sie gar nicht.
* 7 von 10 Tools leiten die Verwaltungs-Anmeldung zu rsvp-app weiter. In Wichteln, Inventur und Haushaltsbuch haben die
  Konten kein eigenes Passwort: Fällt rsvp-app aus, kommt dort niemand neu hinein.
* Q18 (Code per Mail), Q19 (Kalender-Abo) und N17 (Android-App) würden rsvp-app noch weiter zur Zentrale machen.

**Grundsätze**

1. **Kein Tool setzt Konto voraus.** Ohne Eintrag in `SUITE_IDPS` verhält sich jedes Tool genau wie heute: lokale
   Verwaltungskonten, persönliche Links, in rsvp-app ein eigenes „Mein Konto“. Das wird in jedem Tool getestet.
2. **Gäste brauchen nie ein Konto.** Der persönliche Link reicht weiter für alles. Das Konto sammelt nur, was sonst in
   vielen Mails steckt. (Ausnahme wie heute: Termine und Abstimmungen, die ausdrücklich ein Konto verlangen.)
3. **Identität, keine Rechte.** Wer was darf, entscheidet weiter jedes Tool.
4. **Konto kennt keine Inhalte.** Es weiß, mit welchen Tools eine Person verbunden ist. Die Übersicht fragt es bei
   jedem Aufruf frisch ab und speichert sie nicht.
5. **Fällt Konto aus, laufen die Tools weiter:** Links und bestehende Sitzungen gelten, die Verwaltung kommt lokal hinein.

**Leitprinzip 2 ist geändert** (README, 2026-12-24). Bisher lautete es: „Konten gehören dem Tool. […] Es gibt keinen zentralen
Identitätsanbieter, der ausfallen oder kompromittiert werden könnte.“ In der Praxis war rsvp-app inzwischen genau das,
nur mit Gästelisten und Essenswünschen in derselben Datenbank. Neuer Wortlaut:

> **Konten gehören dem Tool.** Jedes Tool legt und verwaltet seine Konten selbst und bleibt ohne fremde Anmeldung voll
> nutzbar. Ein gemeinsames Konto ist ein Zusatz: Es beweist nur, wer jemand ist, und kein Tool darf davon abhängen.

**Geprüfte Alternativen**

| Weg | Warum nicht |
| --- | --- |
| Alles lassen | Funktioniert, aber jede neue Funktion für Gäste vertieft die Abhängigkeit von rsvp-app. |
| Gemeinsame Datenbank | Kein Tool liefe mehr allein. |
| Teilnehmendenkonten in jedem Tool | Unabhängig, aber noch mehr einzelne Konten - das Gegenteil des Ziels. |
| Fertiger Anbieter (Authentik, Keycloak) | Kann die Anmeldung, aber weder Übersicht noch „Eintrag hinzufügen“ (Abschnitt 4). Dafür müssten alle Tools zusätzlich OpenID Connect lernen, und „Mein Konto“ bräuchte trotzdem ein eigenes Tool. |

## 1. Was wohin gehört

| Bleibt im jeweiligen Tool | Zieht nach Konto |
| --- | --- |
| Rollen, Zugriffsrechte, Einladungen zu Reihen und Terminen | E-Mail-Adresse, Name und Anmeldung der Person |
| Zu- und Absagen, Telefon, Essenswünsche, Allergien (rsvp-app) | Freigaben je Tool mit paarweiser Kennung |
| Wunschzettel, Schichten, Buchungen, Kassenstände | Seite „Mein Konto“ mit der Übersicht |
| Push, Erinnerungen und Mails zu Inhalten | Sitzungen und Geräte, später App-Anmeldung |
| Client-API von rsvp-app und die 4 bestehenden Schlüssel | |

## 2. Anmeldung

**Mit Code (Standard, Idee Q18):** Adresse eingeben, sechsstelligen Code aus der Mail eintippen, fertig. Anmelden und
Registrieren sind derselbe Vorgang: Gibt es noch kein Konto, fragt Konto nach dem Code nur noch den Namen.

* Die Antwort ist immer dieselbe, denn der Code geht an jede eingegebene Adresse. So verrät das Formular nicht, wer ein
  Konto hat, und unbestätigte Konten entstehen gar nicht erst.
* Code statt Link, weil ein Link aus der Mail oft im falschen Browser oder außerhalb der installierten App landet.
* Der Code gilt 10 Minuten, einmal, höchstens 5 Versuche, und nur in dem Browser, der ihn angefordert hat (Cookie).
  Gespeichert wird er nur als HMAC - sechs Stellen wären als einfacher Hash sofort zurückgerechnet.
* Drosselung je Adresse und IP und Proof-of-Work vor dem Versand (beides gibt es in der Suite schon).

**Passwort:** freiwillig. **Passkeys (Idee Q9):** in Phase 3, für alle Konten.

**Konten mit Verwaltungszugang** brauchen für Anmeldungen in einer Verwaltung ein **Passwort oder einen Passkey**. Ein Code
aus der Mail reicht dafür nicht, sonst öffnete ein gekapertes Postfach alle Verwaltungen. Aus demselben Grund haben
Admins heute keinen Passwort-Reset per Mail. Die Sitzung merkt sich, womit sie entstanden ist; fehlt die stärkere
Anmeldung, fragt Konto sie nach.

**Sitzung:** 30 Tage wie heute in rsvp-app. Eine Liste der Geräte zeigt alle Sitzungen, einzeln beendbar.

## 3. Ein Konto statt zwei

Heute trennt rsvp-app Verwaltungs- und Teilnehmendenkonto, verknüpft über `linkedGuestUserId`. In Konto gibt es
**ein** Konto je Person. Getrennt bleiben die beiden **Bestätigungen**, mit denen es sich ausweist:

| | Teilnehmende (`suite-participant+v1`) | Verwaltung (`suite-login+v1`) |
| --- | --- | --- |
| Wer bekommt sie? | jedes Konto, nach Freigabe je Tool | nur Konten mit Schalter **„Verwaltungszugang“** |
| Kennung | paarweise, je Tool eine andere | Konto-ID |
| Enthält | Name, auf Wunsch des Tools die Adresse (Abschnitt 5) | E-Mail, Name, Rolle in Konto |
| Anmeldung | Code genügt | Passwort oder Passkey |

**Der Schalter ist sicherheitskritisch.** In Konto kann sich jede\*r registrieren, und viele Tools stehen auf
`autoProvision: true`: Eine Verwaltungs-Bestätigung legt dort sofort ein Konto als Creator an. Ohne den Schalter könnte also jede fremde Person
Events anlegen. Den Schalter setzt nur, wer in Konto Admin ist. Zusätzlich steht `autoProvision` für Konto in allen
Tools auf `false`: neue Verwaltungskonten entstehen durch Einladung im Tool und werden dann verknüpft.

`mapAdminRole` bleibt überall `false`. Admin in Konto zu sein gibt in keinem anderen Tool Rechte.

## 4. „Mein Konto“

**Aufbau:** oben „Als Nächstes“ (alles mit Zeitpunkt, nach Datum), darunter „Offen“ (etwas zu tun, etwa eine
unbeantwortete Einladung) und „Alles Weitere“ nach Tool. Dazu Einstellungen: Name, Adresse, Anmeldung, Geräte,
verbundene Tools, Daten herunterladen, Konto löschen.

**Woher die Einträge kommen:** über den vorhandenen Vertrag „Übersicht für Teilnehmende“. rsvp-app wird damit ein Tool
wie die anderen und liefert seine Termine selbst. Antwortet ein Tool nicht, fehlt nur sein Abschnitt, mit Hinweis.

**„Zu Mein Konto hinzufügen“:** Der allgemeine Weg für Einträge, die ohne Konto entstanden sind. Auf jeder persönlichen
Seite (Wichteln, Schichten, Buchung in Termine, Sitzplatz) steht der Knopf, wenn Konto eingerichtet ist:

1. Der persönliche Link beweist, dass die Person zu diesem Eintrag gehört.
2. Der Knopf meldet mit Konto an, das Tool speichert die paarweise Kennung am Eintrag.
3. Ab dann steht er in „Mein Konto“, und die Person kommt mit der Anmeldung statt mit dem Link hinein.

Das braucht **keinen Abgleich über E-Mail-Adressen**, funktioniert ohne rsvp-app und passt zu Q17: Verlorene Links
schickt das Tool zu, von dort sind sie einen Klick von „Mein Konto“ entfernt. Der Link gilt danach weiter. Der Eintrag
gibt nichts aus dem Konto an das Tool weiter außer Name und Kennung.

**Je Tool**

| Tool | Heute | Mit Konto |
| --- | --- | --- |
| rsvp-app | Anbieter, eigenes „Mein Konto“ | nimmt Konto an, liefert Termine mit Antwort und Tool-Knöpfen |
| Abstimmungstool | nimmt rsvp-app an | nimmt Konto an; später offene Abstimmungen |
| Haushaltsbuch | nimmt rsvp-app an, liefert Übersicht | nimmt Konto an, sonst unverändert |
| Schichten | nur Links | Hinzufügen, „Meine Schichten“ (L48) |
| Wichteln | Links, Sprung aus rsvp-app | Hinzufügen, eigene Wichtelrunden (ohne Namen der gezogenen Person) |
| Termine | nur Links | Hinzufügen, eigene Buchungen |
| Seating | Links, Sprung aus rsvp-app | Hinzufügen bei Buchungen ohne rsvp-app |
| Startseite, Ticker | Sprung aus rsvp-app bzw. offen | später: L49, L47 |
| Zeitplan, Inventur | nur Verwaltung | nur Verwaltungs-Anmeldung |

## 5. Änderungen an suite-kit

* **Baustein „Code per Mail“:** erzeugen, HMAC, prüfen, Versuche zählen. Speicherung bleibt im Tool. Auch einzeln
  nutzbar, etwa für „Mein Konto“ in einer allein laufenden rsvp-app.
* **Adresse auf Anfrage:** rsvp-app und Schichten verschicken Erinnerungen und brauchen eine bestätigte Adresse, die
  Teilnehmenden-Bestätigung trägt bewusst keine. Neu: Das Tool kann sie anfordern, Konto gibt sie nur an Tools aus
  `SUITE_PARTICIPANT_EMAIL_APPS`, und die Freigabeseite nennt sie ausdrücklich. Alle anderen Tools bekommen sie weiter
  nicht. Identität bleibt (`iss`, `sub`); die Adresse führt nie automatisch Konten zusammen.
* **Übersicht erweitern:** optional `at` (Zeitpunkt), `todo` (etwas zu tun) und bis zu 6 weitere Links je Eintrag, alle
  nur ins eigene Tool. `parseOverviewResponse` übergeht unbekannte Felder schon heute, alte und neue Versionen vertragen
  sich also.
* **Anmeldung beim Öffnen:** Links aus der Übersicht führen über `/api/suite/login?mode=participant&next=…`. Wer bei
  Konto angemeldet ist, landet ohne Zwischenschritt auf der richtigen Seite.
* **PROTOCOL.md:** „nur `GuestUser` in rsvp-app“ und die Regel „keine Ketten“ anpassen: Konto bestätigt nur Konten, die
  sich bei ihm selbst anmelden, und nimmt selbst keine fremden Anmeldungen an (`SUITE_IDPS` gibt es dort nicht).

## 6. Daten

| Modell | Inhalt |
| --- | --- |
| `Account` | E-Mail, Name, optional Passwort-Hash, Rolle (Person/Admin), Verwaltungszugang, letzter Login |
| `Session` | Token nur als Hash, Art der Anmeldung, Gerät (grob), Ablauf |
| `LoginCode` | Adresse, HMAC, Ablauf, Versuche, Browser-Bindung |
| `Passkey` | öffentlicher Schlüssel, Name, zuletzt benutzt (Phase 3) |
| `ToolConsent` | Tool, paarweise Kennung, mit/ohne Adresse, erteilt, entzogen |
| `LoginThrottle` | wie in den anderen Tools |

**Datenschutz:** eigene Datenschutzerklärung und Auskunft wie in jedem Tool; die von rsvp-app, Abstimmungstool und
Haushaltsbuch werden angepasst. Löschung nach 2 Jahren ohne Anmeldung, mit Mail vorher. Beim Löschen zeigt Konto die
verbundenen Tools mit Link, denn die Daten dort löscht es nicht mit (wie heute im Verbund).

**Technik:** Gerüst aus Wichteln (Next.js, Prisma, SQLite, Docker), Repo `~/konto`, `konto.ramonroeser.de`, Port 3019
(beides frei), Cron und Kuma nach [KONVENTIONEN.md](KONVENTIONEN.md). Bedienbar ohne Fachbegriffe: In der Oberfläche
heißt es „Mein Konto“, nie „Föderation“ oder „Anbieter“.

## 7. Umzug

**Bestand (2026-12-24):** 8 Gästekonten (alle bestätigt), 9 Teilnehmenden-Einträge daran, 2 Freigaben (Abstimmungstool,
Haushaltsbuch), 1 Verwaltungskonto mit Verknüpfungen in allen 10 Tools. Die drei anderen Verwaltungskonten in rsvp-app
sind mit keinem Tool verknüpft und bleiben, wie sie sind.

Ein Skript mit Probelauf (`--dry-run`) erledigt das, niemand muss sich neu registrieren:

1. **Konten:** Die 8 Gästekonten nach Konto kopieren (Adresse, Name, Hash, Bestätigung, letzter Login). rsvp-app nutzt
   bcrypt, die übrigen Tools scrypt: Konto liest beides und schreibt bei der nächsten Anmeldung mit Passwort scrypt.
2. **Verwaltungskonto:** mit dem schon verknüpften Gästekonto zu einem Konto zusammenführen, Verwaltungszugang an.
   Es gilt das Passwort des Verwaltungskontos.
3. **rsvp-app:** neue Tabelle für Kennungen am `GuestUser`; je Konto eine Zeile mit der Kennung aus Konto. Der
   `GuestUser` bleibt als Profil mit Reihen, Antworten, Push und API-Schlüsseln bestehen.
4. **Haushaltsbuch:** zusätzliche Zeile in `ExternalIdentity` mit Konto als Anbieter und **derselben** Kennung.
5. **Abstimmungstool:** die Zeile in `Participant` **umschreiben**, nicht ergänzen. „Eine Stimme pro Konto“ hängt an
   dieser Zeile. Nähme es beide Anbieter an, könnte dieselbe Person zweimal abstimmen. Deshalb Wechsel in einem Schritt
   und nur, wenn gerade keine Abstimmung mit Konto läuft.
6. **Verwaltung:** in allen 10 Tools eine zweite Verknüpfung zum selben lokalen Konto, danach `SUITE_LOGIN_REDIRECT`
   umstellen, ein Tool nach dem anderen.

Die beiden Freigaben ziehen mit: Betreiber, Empfänger und übertragene Daten bleiben gleich. Ausnahme ist rsvp-app
selbst, dort zeigt Konto die Freigabe einmal, weil die Adresse dazugehört. Vorher bekommen die 8 Personen eine kurze
Mail; deren Text geht vor dem Versand an den Nutzer.

**Rückweg:** Vor jedem Schritt Backup nach `~/backups-vor-deploy`. Die alten Verknüpfungen zu rsvp-app bleiben vier Wochen stehen, Zurück heißt
also: `.env` zurücksetzen, neu starten (im Abstimmungstool zusätzlich die Zeile zurückschreiben). Wer in dieser Zeit
nur in Konto neu dazukam, müsste sich nach einem Rückweg in rsvp-app über „Passwort vergessen“ ein Passwort setzen.

## 8. Ausfallsicherheit

* **Lokaler Zugang für die Verwaltung** (umgesetzt in Phase 0): Konten ohne Passwort konnten sich keines setzen
  (`changePassword` und der Reset verlangen ein vorhandenes, Admins haben gar keinen Reset). Jetzt lassen sie sich in
  allen Tools angemeldet unter „Mein Konto“ einen Link für ein erstes Passwort schicken (`requestFirstPassword`), danach
  hilft `/login?local=1` auch bei einem Ausfall. Das gilt auch ohne Konto.
* **Bestehende Sitzungen** in den Tools laufen weiter (Verwaltung wie bisher, Teilnehmende 24 Stunden).
* **Gäste** kommen über ihre Links hinein, verlorene schickt das Tool zu (Q17).
* **Schlüssel von Konto bekannt geworden:** Notfallablauf in PROTOCOL.md. Ein Angreifer könnte sich bis dahin als jede
  Person ausweisen - dasselbe Risiko wie heute bei rsvp-app, aber mit deutlich weniger Code und Daten auf dem Server.

## 9. Phasen

Jede Phase ist für sich nützlich und kann stehen bleiben.

| Phase | Inhalt | Aufwand |
| --- | --- | --- |
| 0 | **Umgesetzt (2026-12-24).** Ohne Konto nützlich: erstes Passwort festlegen (Abschnitt 8), „Meine Links zuschicken“ (Q17) | M |
| 1 | Tool Konto: Anmeldung mit Code, Freigaben, Übersicht, Einstellungen, Löschen; suite-kit dazu | L |
| 2 | rsvp-app, Haushaltsbuch und Abstimmungstool nehmen Konto an, Umzug der Gästekonten | M–L |
| 3 | Verwaltungszugang, Passkeys (Q9), Umstellung der 10 Tools | M |
| 4 | „Zu Mein Konto hinzufügen“ und Übersicht in Schichten (L48), Wichteln, Termine, Seating | M |
| 5 | Aufräumen: rsvp-app stellt keine Teilnehmenden-Bestätigungen mehr aus; danach Q19 (Kalender-Abo) und N17 (Android) auf Konto | M + eigene Ideen |

**Tests je Tool:** alle bisherigen E2E-Tests ohne Konto unverändert grün, dazu ein Durchlauf mit Test-Doppel, einer mit
nicht erreichbarem Konto und einer, der beweist, dass ein Konto ohne Verwaltungszugang nirgends in die Verwaltung kommt.

## 10. Risiken

| Risiko | Umgang |
| --- | --- |
| Installierte Apps (PWA): Der Wechsel zu `konto.…` verlässt die App und kann einen eingebetteten Browser öffnen. Wer alle 24 Stunden neu bestätigt wird, sähe das oft. | In Phase 1 auf echtem Android und iPhone testen, **vor** dem Umzug. Stört es, behält rsvp-app seine 30-Tage-Sitzung. |
| Mails mit Code kommen spät oder im Spam an | Passwort und später Passkey als zweiter Weg; Code gilt 10 Minuten |
| Ein Dienst mehr zu pflegen | Gerüst und Konventionen wie überall, kein eigener Stack |
| Eine Person nutzt verschiedene Adressen | „Hinzufügen“ hängt am Link, nicht an der Adresse |
| Fremde ordnen sich einen Eintrag über einen weitergeleiteten Link zu | Sie sehen nicht mehr als mit dem Link selbst; die Zuordnung steht auf der persönlichen Seite und lässt sich dort lösen |

## 11. Entscheidungen

| # | Frage | Empfehlung | Entscheidung |
| --- | --- | --- | --- |
| E1 | Leitprinzip 2 wie in Abschnitt 0 ändern? | ja, sonst passt das Tool nicht zur Suite | ja (2026-12-24) |
| E2 | Name und Adresse | „Konto“, `konto.ramonroeser.de` | ja (2026-12-24) |
| E3 | Darf sich jede\*r registrieren? | ja, wie heute bei „Mein Konto“; Rechte entstehen dadurch nirgends | ja (2026-12-24) |
| E4 | AStA-Instanzen anbinden? | nein, sie bleiben allein. Falls gewünscht, später ein eigenes Konto unter `campus-koblenz.app`, nie das private | vorerst nicht anbinden (2026-12-24) |
| E5 | Übersicht für die Verwaltung (Q13) auch in Konto? | später ja, dann hätte sie einen Ort mit Anmeldung | ja, später (2026-12-24) |
