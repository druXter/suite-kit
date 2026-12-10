# Live-Ticker – Konzept (Entwurf)

Stand: 2026-12-10, Idee [N16](IDEEN.md#n16-live-ticker) aus `IDEEN.md`. Noch kein Repo - beim Anlegen wandert diese
Datei als `docs/KONZEPT.md` ins neue Repo `ticker`. Entscheidungen des Nutzers und noch Offenes stehen in Abschnitt 12.

## 0. Ziel und Grundsätze

Ein **Ticker** begleitet einen Anlass live mit kurzen Beiträgen, der neueste oben. Ein Team schreibt ihn, ohne Anmeldung
liest ihn, wer den Link hat. Andere Tools der Suite können Beiträge **automatisch** beisteuern.

| Anlass | Was das Team schreibt | Was automatisch kommt |
| --- | --- | --- |
| Sitzung (StuPa, Mitgliederversammlung, Fachschaftsrat) | Wortbeiträge, Anträge, Stimmung | TOP beginnt/endet (Zeitplan), Abstimmung läuft/Ergebnis, Beschlussfähigkeit (Abstimmungstool), Kommen und Gehen (rsvp-app) |
| Feier (Hochzeit, Winterball, Sommerfest) | Fotos, Grüße, Hinweise | Programmpunkte und Durchsagen (Zeitplan) |
| Sport (Bierpong-Turnier, Sportfest, Spiel) | Spielstände, Spielminute, Tore, Karten | - (Spielstände über Schnellknöpfe im Ticker) |

**Grundsätze**

1. **Eigenständig vollständig.** Ohne jede Anbindung ist es ein normaler Ticker mit Team, Tafel und Export.
2. **Jede Anbindung einzeln schaltbar** (wie beim Sitzungsmodus L7): pro Ticker, pro Quelle, pro Ereignisart.
   Ohne Verknüpfung auf beiden Seiten schreibt kein anderes Tool in einen Ticker.
3. **Quellen schicken Ereignisse, keine Texte.** Ein anderes Tool meldet „Abstimmung 7 geschlossen, 24/3/2,
   angenommen“, den Satz formuliert der Ticker selbst. Kein HTML, kein Freitext von außen außer Titeln (einzeilig,
   begrenzt).
4. **Öffentlich wird nur, was die Quelle ohnehin öffentlich zeigt.** Namen von Gästen nur mit Freigabe auf beiden
   Seiten. Namen bei namentlichen Abstimmungen gibt es nie.
5. **Wiederverwenden statt neu bauen:** das Gerüst aus Zeitplan (Moderator\*innen, Polling mit ETag, Tafel), die
   Tafel-Schlüssel aus dem Abstimmungstool, Markdown und Bilder aus der Startseite.

**Warum ein eigenes Tool und nicht ein Reiter im Zeitplan?** Der Zeitplan hat schon Durchsagen (L15),
Moderator\*innen, Tafel und Live-Steuerung - als „Durchsagen mit Verlauf“ läge er nahe (wie N4 in rsvp-app). Aber der
Zeitplan dreht sich um Programmpunkte und Prognose. Ein Ticker für ein Fußballspiel hat keinen Ablauf, ein Ticker
braucht Beiträge mit Autor, Bild, Bearbeitungsverlauf und Quellen aus drei Tools. Der Zeitplan wird stattdessen die
**erste Quelle** und die **Vorlage für den Code**.

## 1. Begriffe

| Begriff | Bedeutung |
| --- | --- |
| Ticker | ein Anlass mit Titel, Adresse `/<slug>`, Zugang, Team und Einstellungen |
| Beitrag | ein Eintrag im Ticker: Text, Bild, Spielstand oder automatisch |
| Quelle | ein verknüpftes Objekt in einem anderen Tool: Zeitplan-Event, Sitzung im Abstimmungstool, Termin in rsvp-app |
| Ereignis | was eine Quelle meldet (`kind` mit Daten), daraus entsteht ein Beitrag oder ein Vorschlag |
| Vorschlag | automatischer Beitrag, der erst nach Freigabe durch das Team erscheint |
| Sammelbeitrag | ein Beitrag, der mehrere Ereignisse kurz hintereinander zusammenfasst (Kommen und Gehen) |
| Kürzel | 2–5 Zeichen je Konto für die Anzeige am Beitrag (Vorgabe: Initialen) |
| Tafel | Ansicht für Beamer und Bildschirme ohne Anmeldung, mit eigenem Schlüssel |

## 2. Beiträge

**Arten**

* **Text:** Markdown wie in der Startseite (`startseite/app/lib/markdown.ts`: fett, kursiv, Links, Listen; kein HTML),
  höchstens 2000 Zeichen.
* **Bild:** ein Bild je Beitrag mit Pflicht-Alt-Text, verkleinert und ohne Metadaten
  (`startseite/app/lib/images.ts`, sharp). Optional, pro Ticker abschaltbar.
* **Spielstand** (Sport, ab Phase 1): Ein Ticker hat **beliebig viele Spiele**, damit auch ein Turnier passt, bei dem
  mehrere Spiele gleichzeitig laufen (Bierpong an vier Tischen). Ein Spiel hat zwei Seiten mit Namen, einen Stand, einen
  Zustand (angesetzt, läuft, beendet) und optional einen Ort („Tisch 3“) und einen Abschnitt („2. Halbzeit“). Ein
  einzelnes Fußballspiel ist ein Ticker mit einem Spiel. Schnellknöpfe je Spiel („+1 links“, „+1 rechts“, „Start“,
  „Ende“; bei Fußball zusätzlich „Karte“, „Wechsel“) legen einen Beitrag an und ändern den Stand. Eine Spielminute
  („67'“) steht am Beitrag, wenn das Spiel eine Uhr hat. Ein Punkt zurücknehmen ist ein eigener Beitrag, nichts
  verschwindet still. Der Kopf des Tickers zeigt die laufenden Spiele, darunter die Ergebnisse der beendeten.
  **Nicht enthalten** sind Turnierbäume, Gruppentabellen und Auslosung. Die bleiben N2, die Paarungen trägt das Team
  von Hand ein.
* **Automatisch:** aus einem Ereignis einer Quelle (Abschnitt 6). Zeigt statt des Autors die Quelle („🗳️ Abstimmung“,
  „🕒 Tagesordnung“, „👥 Anwesenheit“).

**Eigenschaften**

* **Zeit** ist die Serverzeit beim Absenden. „Nachtragen“ setzt eine frühere Uhrzeit, der Beitrag zeigt dann
  „nachgetragen“. Bei automatischen Beiträgen gilt die Zeit des Ereignisses in der Quelle, nicht die des Eingangs.
* **Wichtig:** hervorgehoben in Liste und Tafel. **Angeheftet:** höchstens einer, steht über allen.
* **Bearbeiten** zeigt „bearbeitet 18:42“. Der Verlauf mit alten Fassungen, Konto und Zeit ist nur fürs Team sichtbar.
* **Löschen** entfernt den Beitrag aus allen Ansichten. Im Verlauf des Teams bleibt „gelöscht von … um …“ ohne Inhalt.
* **Textbausteine** je Ticker („Pause bis …“, „Antrag zurückgezogen“) für die Eingabe am Handy.

**Autor am Beitrag**, Einstellung je Ticker: *nicht anzeigen* · *Kürzel* · *voller Name*. Vorgabe: Kürzel. Der Name
kommt aus dem Konto bzw. aus dem Konten-Verbund, das Kürzel stellt jede Person selbst ein. Wer in ein Team eingeladen
wird, sieht vorher, ob und wie der eigene Name öffentlich erscheint.

**Eingabe:** Das Eingabefeld steht oben in der Redaktion, Absenden mit einem Knopf, für die Bedienung mit einer Hand
am Handy (große Knöpfe wie in der Live-Steuerung des Zeitplans). Bilder gehen direkt aus der Kamera.

## 3. Konten und Rollen

Wie im Zeitplan (Abschnitt 7 dort), eigenständige Konten mit Konten-Verbund (Login über rsvp-app):

| Rolle | Darf |
| --- | --- |
| ADMIN | alles |
| CREATOR | eigene Ticker anlegen, einstellen, Team einladen, Quellen verknüpfen |
| MODERATOR | nur freigegebene Ticker: Beiträge schreiben, eigene bearbeiten und löschen |

**Freigabe pro Ticker:**

* **Mitverwaltung:** alles außer löschen und weiter teilen, wie „Gemeinsam leiten“ im Abstimmungstool.
* **Moderator\*innen:** zwei Schalter, beide aus: „alle Beiträge bearbeiten und löschen“ und „Vorschläge freigeben“.

Der Server prüft jede Aktion selbst (Anmeldung, Zugriff auf genau diesen Ticker bzw. Beitrag, Schalter). Ohne Zugriff
kommt 404. Einladung per Einmal-Link wie in Seating und Zeitplan.

## 4. Ansichten

| Ansicht | Für | Inhalt |
| --- | --- | --- |
| Ticker `/<slug>` | Publikum | Kopf (Titel, ggf. Spielstand oder laufender TOP), angehefteter Beitrag, Beiträge neueste oben, „Ältere laden“ |
| Tafel `/<slug>/tafel?k=…` | Beamer, Saal-Bildschirm | große Schrift, Uhr, die neuesten 4–6 Beiträge, Wichtiges als Banner, kein Scrollen (Abschnitt 5) |
| Einbettung | Startseite, andere Seiten | der Ticker als `EMBEDDABLE` mit `EmbedHeight` (suite-kit), ohne Kopf- und Fußzeile |
| Feed `/<slug>/feed.xml` | Feed-Reader | Atom, nur bei Zugang `PUBLIC` |
| Redaktion `/admin/ticker/<id>` | Team | Eingabe, Vorschläge zum Freigeben, Beiträge mit Bearbeiten/Löschen/Anheften, Stand der Quellen |
| Einstellungen | Creator, Mitverwaltung | Zugang, Autor-Anzeige, Sport-Kopf, Quellen, Tafel-Schlüssel, Team |
| Verlauf | Team | jede Aktion mit Konto, Zeit, Vorher/Nachher |
| Export | Team | Druckansicht (als Bericht oder Protokoll-Anhang), Markdown, CSV |

**Aktualisierung:** Polling auf `/api/view/<slug>?seit=<cursor>` mit `ETag` wie die Gästeansicht des Zeitplans,
alle 10 Sekunden (Tafel 5 Sekunden), sofort beim Zurückkehren in den Tab. Neue Beiträge rutschen oben hinein. Wer nach
unten gescrollt hat, sieht „3 neue Beiträge“ statt eines Sprungs. Der letzte Stand bleibt bei schlechtem Empfang im
Browser stehen („Stand 18:42, keine Verbindung“). Long-Polling wie bei den Live-Runden des Abstimmungstools erst, wenn
10 Sekunden nicht reichen (Begründung L13: Cloudflare puffert SSE teils).

**Last:** Unverändert heißt `304`, ohne Datenbankabfrage über einen Zähler je Ticker im Speicher. 300 Zuschauende
mit Polling alle 10 Sekunden sind 30 Anfragen pro Sekunde, fast alle `304`. Für öffentliche Ticker könnte der
Endpunkt zusätzlich `Cache-Control: public, max-age=5` senden. Dann beantwortet Cloudflare die meisten Anfragen, aber
nur mit einer passenden Cache-Regel. Das ist vorerst nicht geplant (Abschnitt 12, „Cloudflare-Cache“), für `CODE`, `EMBED` und
`ACCOUNT` kommt es nie in Frage.

**Zugang** pro Ticker:

| Zugang | Bedeutung |
| --- | --- |
| `PUBLIC` | jede\*r mit Link |
| `CODE` | Zugangscode, gedrosselt wie Login, danach Gast-Cookie wie im Zeitplan |
| `EMBED` | **nur eingebettet auf freigegebenen Seiten**, z. B. einer Seite im Uni-CMS hinter dem Uni-Login (Abschnitt 4.1) |
| `ACCOUNT` | nur das Team, für interne Ticker |

Der Zugang „nur mit Zusage“ über rsvp-app wie im Zeitplan kommt später.

### 4.1 Zugang nur eingebettet (`EMBED`)

**Anlass:** Sitzungen sind oft nur hochschulöffentlich. Der Ticker soll in einer Seite im Uni-CMS stehen, die nur nach
dem Uni-Login erreichbar ist. Die Uni-Anmeldung übernimmt also das CMS, der Ticker kennt sie nicht.

**Einstellungen:** Liste der erlaubten Seiten als Origins (z. B. `https://www.uni-koblenz.de`, nur `https`) und ein
**Einbett-Schlüssel**. Er entsteht auf Klick, lässt sich neu erzeugen (der alte gilt sofort nicht mehr) und abschalten,
wie der Tafel-Schlüssel. Die Einstellungen zeigen den fertigen Code zum Einfügen ins CMS:
`<iframe src="https://ticker.campus-koblenz.app/<slug>/embed?k=…" title="Live-Ticker …">`.

**Drei Prüfungen bei jedem Aufruf von Seite und Polling-Endpunkt:**

1. **Schlüssel** in der Adresse. Ohne oder mit falschem Schlüssel: 404, wie ein unbekannter Ticker.
2. **Nur im Rahmen:** Der Browser meldet bei jedem Aufruf `Sec-Fetch-Dest`. Die Seite liefert Inhalt nur bei `iframe`,
   der Polling-Endpunkt nur bei `Sec-Fetch-Site: same-origin`. Wer die Adresse direkt im Browser öffnet, sieht „Dieser
   Ticker ist nur auf der Seite der Veranstaltenden zu sehen“, ohne Beiträge.
3. **Nur auf den erlaubten Seiten:** `Content-Security-Policy: frame-ancestors <erlaubte Origins>`. Bettet eine andere
   Seite den Ticker ein, zeigt der Browser ihn nicht an.

**Was das schützt und was nicht:** Den Schlüssel sieht nur, wer die CMS-Seite öffnen kann, also wer an der Uni
angemeldet ist. Gegen Mitlesen über Suchmaschinen, weitergeleitete Links und fremde Seiten reicht das. Wer den
Schlüssel aus dem Quelltext der CMS-Seite kopiert, kann die Beiträge aber mit einem Skript abrufen: Die Prüfungen 2
und 3 setzt der Browser durch, ein Skript sendet beliebige Header. Wird so ein Leck bekannt, hilft ein neuer
Schlüssel (dann im CMS den neuen Code einsetzen). Mehr Schutz gäbe nur eine eigene Anmeldung über das Uni-SSO
(Shibboleth). Das bräuchte eine Registrierung bei der Uni-IT und kommt nur, wenn es wirklich nötig wird. Für
„hochschulöffentlich“ ist der Schlüssel angemessen. Die Einstellungen sagen das an Ort und Stelle.

**Außerdem in diesem Modus:**
* Kein Feed, kein Cloudflare-Cache, Header `NOT_STORED` und `Referrer-Policy: no-referrer`, damit der Schlüssel nicht
  über Links abfließt.
* Die Tafel bleibt mit ihrem eigenen Schlüssel möglich, für den Beamer im Sitzungssaal.
* Kein Cookie nötig: Der Schlüssel steht in der Adresse des iFrames und wird beim Polling mitgeschickt. Das ist
  wichtig, weil Browser Cookies in fremden iFrames sperren.
* Ältere Browser ohne `Sec-Fetch-Dest` (Safari vor 16.4) sehen nur den Hinweis statt der Beiträge. Lieber das als
  eine Lücke.
* **Vorher mit dem CMS klären:** Erlaubt das Uni-CMS iFrames von `ticker.campus-koblenz.app`? Manche Systeme lassen
  nur freigegebene Domains zu (eigene `frame-src`-Regel des CMS).

## 5. Tafel: aus der Monitor-Ansicht übernommen

Die Tafel ist die dritte nach der Zeitplan-Tafel und der Sitzungs-Tafel im Abstimmungstool. Übernommen wird:

* **Schlüssel** wie `Assembly.boardKey` im Abstimmungstool (Konzept Sitzung, Abschnitt 7): zufällig, entsteht erst auf
  Klick, lässt sich neu erzeugen (der alte gilt sofort nicht mehr) und abschalten. Header `SECRET_URL_PAGE`.
* **Aufbau** der Zeitplan-Tafel: große Schrift, Uhr, kein Scrollen, lädt selbst nach. Neu dazu: Der Bildschirm bleibt
  an (Screen Wake Lock, wo der Browser es kann). Das fehlt heute in allen Tafeln und käme mit nach suite-kit.
* **Kopfleiste für Sitzungen:** Ist ein Zeitplan-Event verknüpft, zeigt die Tafel oben den laufenden und den nächsten
  TOP. Die Daten kommen aus dem öffentlichen Endpunkt des Zeitplans (`/api/view/<slug>?k=…`), genau wie in der
  Sitzungs-Tafel des Abstimmungstools: kein Secret, nichts gespeichert, 5 Sekunden zwischengespeichert. Die
  Beschlussfähigkeit zeigt die Kopfleiste aus dem letzten Ereignis `quorum` (Abschnitt 6.3), ohne neuen Endpunkt im
  Abstimmungstool.
* **Sport:** Die laufenden Spiele mit Stand und Ort ersetzen die Kopfleiste, bei vielen Spielen in zwei Spalten.

**In die Gegenrichtung:** Die Sitzungs-Tafel im Abstimmungstool bekommt optional eine Spalte „Ticker“ mit den
neuesten drei Beiträgen. Sie liest den öffentlichen Endpunkt des Tickers auf dieselbe Weise wie den Zeitplan. So
braucht ein Saal nur einen Bildschirm.

**Nach suite-kit** (Regel „was ein drittes Tool braucht“): die Uhr der Tafel und der Polling-Hook mit ETag
(Intervall, `visibilitychange`, letzter Stand ohne Netz; heute `zeitplan/app/[slug]/use-guest-view.ts`) als
`suite-kit/ui`. Zeitplan und Abstimmungstool stellen beim nächsten Update um.

## 6. Anbindungen

### 6.1 Verknüpfen

Wie Seating und Zeitplan: **Beide Seiten tragen die jeweils andere Kennung ein**, erst dann gilt die Verknüpfung.

* Im Ticker unter „Quellen“: Zeitplan-Event, Sitzung im Abstimmungstool oder Termin in rsvp-app hinzufügen (Link
  einfügen, der Ticker liest die Kennung daraus).
* In der Quelle: neues Feld „Live-Ticker“ mit der Ticker-Kennung. In rsvp-app ist das ein neuer Typ `ticker` in der
  allgemeinen Liste verknüpfter Tools (`app/lib/linked-tools.ts`), dazu später „Im Ticker anlegen“ über den Vertrag aus
  Q1 (`verifyLinkedCreate`, Ticker als Entwurf).
* Eine Quelle kann mehrere Ticker beliefern (deutsch/englisch, intern/öffentlich), ein Ticker hat mehrere Quellen.

**Secrets** je Tool-Paar nach der Tabelle in `KONVENTIONEN.md` (das später angebundene Tool hängt seinen Namen an):

| Paar | in der Quelle | im Ticker |
| --- | --- | --- |
| rsvp-app ↔ Ticker | `TICKER_SECRET`, `TICKER_BASE_URL` | `RSVP_TICKER_SECRET`, `RSVP_APP_BASE_URL` |
| Zeitplan ↔ Ticker | `TICKER_SECRET`, `TICKER_BASE_URL` | `TIMELINE_TICKER_SECRET`, `TIMELINE_BASE_URL` |
| Abstimmungstool ↔ Ticker | `TICKER_SECRET`, `TICKER_BASE_URL` | `ABSTIMMUNGSTOOL_TICKER_SECRET`, `ABSTIMMUNGSTOOL_BASE_URL` |

Fehlt ein Paar, gibt es diese Art Quelle nicht. Beide Tools laufen sonst unverändert.

### 6.2 Vertrag `ticker-event` (in suite-kit)

**Push von der Quelle zum Ticker**, nach dem Muster von `rsvp-change`: Die Quelle meldet nach ihrer Aktion über
`after()`, mit 5 Sekunden Timeout und ohne Wiederholung. Ein langsamer oder fehlender Ticker verzögert nie die
Abstimmung, den Check-in oder den Knopf „Weiter“.

```
POST <TICKER_BASE_URL>/api/sources/event
base64url(JSON).base64url(HMAC-SHA256)
{ typ: "ticker-event", aud: <Origin des Tickers>, tickerId, source: { type: "timeline" | "assembly" | "rsvp", id },
  ref: <stabile Kennung des Ereignisses>, at: <ISO, Serverzeit der Quelle>, kind, data, iat, exp }
```

Der Ticker prüft:

* `typ`, `aud`, Ablauf (höchstens 10 Minuten) und Signatur mit dem Secret genau dieses Paars.
* Die Verknüpfung muss bestätigt sein: `tickerId` + `source.type` + `source.id`, auf beiden Seiten eingetragen. Sonst
  404.
* `data` je `kind` nach festem Schema (zod). Titel laufen durch `singleLine` und sind höchstens 200 Zeichen lang.
  Unbekannte `kind` werden mit 409 abgelehnt.
* Einmal je `(tickerId, source.type, ref)`. Kommt dieselbe `ref` noch einmal, wird der Beitrag aktualisiert, zum
  Beispiel bei einem korrigierten Ergebnis. Doppelt erscheint nichts.
* Body höchstens 16 KB (`readLimitedText`), Drosselung je Quelle (120 pro Minute). Antworten 401/404/409 mit
  `no-store`.

Der Vertrag steht einmal in suite-kit (`src/ticker-event.ts` mit `signTickerEvent`/`verifyTickerEvent`, den Arten und
ihren Schemas, feste Prüfnachricht im Test), wie `linked-create`. Er kommt mit **suite-kit v0.18.0**.

**Warum Push und nicht Abholen?** Beim Abholen bräuchte jeder Ticker einen Abrufer je Quelle. Übergänge würde er nur
durch Vergleich zweier Stände erkennen, die Uhrzeiten wären so ungenau wie der Takt. Kommen und Gehen hat in rsvp-app
keinen öffentlichen Endpunkt. Abgeholt wird nur, was ohnehin öffentlich ist und nur angezeigt wird (TOPs in der
Kopfleiste, Abschnitt 5).

**Ist der Ticker nicht erreichbar,** fehlt das Ereignis. Die Redaktion zeigt je Quelle „zuletzt gemeldet: 18:42“,
damit eine Lücke auffällt, und das Team trägt nach. Bewusst keine Warteschlange mit Wiederholung in den Quellen: Sie
bräuchte in drei Tools eine Tabelle und einen Cron für einen seltenen Fall.

### 6.3 Was jede Quelle meldet

| Quelle | `kind` | Daten | Beitrag (Beispiel) | Vorgabe |
| --- | --- | --- | --- | --- |
| Zeitplan | `agenda-started` | Punkt-ID, Titel | „▶️ TOP 4: Haushalt 2027“ | an |
| Zeitplan | `agenda-ended` | Punkt-ID, Titel, Plan- und Ist-Dauer | „⏹ TOP 4 beendet (34 statt 20 Min)“ | aus |
| Zeitplan | `agenda-changed` | Punkt-ID, Titel, `cancelled`/`deferred`/`inserted`, Grund | „TOP 6 entfällt: Antrag zurückgezogen“ | an |
| Zeitplan | `announcement` | Text der Durchsage (L15) | „📣 Pause bis 19:30“ | an |
| Abstimmungstool | `vote-opened` | Abstimmungs-ID, Titel | „🗳️ Abstimmung läuft: Antrag 3“ | an |
| Abstimmungstool | `vote-closed` | Titel, Zahlen je Option, Enthaltungen, Regel, Ergebnis, beschlussfähig | „✅ Antrag 3 angenommen: 24 Ja · 3 Nein · 2 Enth. (einfache Mehrheit)“ | an |
| Abstimmungstool | `quorum` | anwesend, nötig, beschlussfähig | „Beschlussfähig: 31 von 25 nötig“ (nur bei Wechsel) | an |
| rsvp-app | `presence` | jetzt da, gekommen, gegangen, optional Namen | „👥 Seit 18:00 kamen 12, ging 1, jetzt 31 da“ | aus |

* **Zeitplan** meldet nur Punkte, die Gäste sehen. Team-Punkte und geheime Punkte verlassen den Zeitplan nie.
  Verspätungen meldet er nicht: Bei jeder Prognose-Änderung käme ein Beitrag, und die Kopfleiste zeigt sie ohnehin.
* **Abstimmungstool** meldet nur Abstimmungen einer Sitzung, die mit dem Ticker verknüpft ist. Auch bei namentlichen
  Abstimmungen gehen **nur Summen** an den Ticker. Die Namen stehen auf der Sitzungs-Tafel, aber ein Ticker ist
  dauerhaft, öffentlich und archiviert. Später denkbar: Ergebnisse von Live-Runden für Feiern („Kostüm des Abends“).
* **rsvp-app** meldet nur für Termine mit „Kommen und Gehen“ und schickt bei jedem Wechsel den aktuellen Stand.
  **Namen nur, wenn beide Seiten sie freigeben:** am Termin in rsvp-app „Namen an den Ticker“ und im Ticker
  „Namen zeigen“, beide ab Werk aus. Der Ticker fasst Wechsel in einem Fenster von 5 Minuten zu einem
  **Sammelbeitrag** zusammen, der sich bis zum Ende des Fensters fortschreibt. So werden 40 Check-ins zu Beginn ein
  Beitrag statt 40.

### 6.4 Sofort veröffentlichen oder vorschlagen

Pro Quelle und Art: **sofort** oder **als Vorschlag**. Vorschläge erscheinen in der Redaktion mit „Freigeben“,
„Bearbeiten und freigeben“ und „Verwerfen“. Vorgabe: Zeitplan und Abstimmungstool sofort, Anwesenheit als Vorschlag.
Bearbeitet das Team einen automatischen Beitrag, zeigt er „bearbeitet“. Die Daten des Ereignisses bleiben für den
Export erhalten.

### 6.5 Lesen in die andere Richtung

* Die Sitzungs-Tafel im Abstimmungstool zeigt eine Spalte „Ticker“ (Abschnitt 5).
* Die Startseite bettet den Ticker als Block ein (gibt es schon für Suite-Seiten).
* In der Gästeansicht von rsvp-app und Zeitplan steht ein Knopf „Live-Ticker“ (nur ein Link, keine Daten).

## 7. Datenmodell (Entwurf)

```prisma
model Account {            // Suite-Standard (Sitzungen, Einladungen, ExternalIdentity) plus:
  shortName   String?      // Kürzel, 2–5 Zeichen
}

model Ticker {
  id            String   @id @default(cuid())
  slug          String   @unique
  title         String
  description   String?
  ownerId       String
  status        String   @default("DRAFT")     // DRAFT | LIVE | ENDED
  access        String   @default("PUBLIC")    // PUBLIC | CODE | EMBED | ACCOUNT
  codeHash      String?
  boardKey      String?                        // Tafel-Schlüssel (Abschnitt 5)
  embedKey      String?                        // Einbett-Schlüssel (Abschnitt 4.1)
  embedOrigins  Json     @default("[]")        // erlaubte Seiten für EMBED, z. B. ["https://www.uni-koblenz.de"]
  authorDisplay String   @default("SHORT")     // NONE | SHORT | FULL
  allowImages   Boolean  @default(true)
  showNames     Boolean  @default(false)       // Namen aus rsvp-app (Abschnitt 6.3)
  startsAt      DateTime?
  endsAt        DateTime?
  version       Int      @default(0)           // steigt bei jeder Änderung -> ETag
}

model Match {              // Sport: ein Spiel (Abschnitt 2)
  id String; tickerId String; left String; right String; leftScore Int; rightScore Int
  state String /* PLANNED | LIVE | DONE */; place String?; period String?; clockStartedAt DateTime?; position Int
}

model TickerMember { tickerId String; accountId String; role String /* CO_OWNER | MODERATOR */; canEditAll Boolean; canApprove Boolean }

model Post {
  id          String   @id @default(cuid())
  tickerId    String
  kind        String                         // TEXT | IMAGE | SCORE | AUTO
  status      String   @default("PUBLISHED") // PUBLISHED | PROPOSED | REJECTED
  body        String?                        // Markdown, max. 2000
  imageId     String?
  imageAlt    String?
  matchId     String?                        // Sport: zu welchem Spiel
  minute      String?                        // Sport: "67'", "90'+2"
  authorId    String?                        // null bei AUTO
  sourceId    String?
  sourceRef   String?                        // @@unique([tickerId, sourceId, sourceRef])
  data        Json?                          // Daten des Ereignisses
  occurredAt  DateTime                       // angezeigte Zeit
  backdated   Boolean  @default(false)
  important   Boolean  @default(false)
  pinned      Boolean  @default(false)
  editedAt    DateTime?
  deletedAt   DateTime?
}

model PostRevision { id String; postId String; accountId String?; body String?; createdAt DateTime } // Verlauf
model Source { id String; tickerId String; type String; remoteId String; settings Json; lastEventAt DateTime? }
model Image  { id String; tickerId String; bytes Bytes; mime String; width Int; height Int }
```

## 8. Sicherheit

Alles aus `KONVENTIONEN.md` gilt (Sitzungen, Rechte je Aktion, 404, Header, Drosselung, Anbindungen, Ausgaben). Für
den Ticker im Besonderen:

* **Öffentlich schreibt nur das Team.** Es gibt kein öffentliches Formular, darum ist kein Bot-Schutz nötig.
  Kommentare von Zuschauenden gibt es bewusst nicht (entschieden, Abschnitt 12).
* **Markdown** nur über den Renderer der Startseite: kein HTML, Links nur `http(s)`/`mailto`, `rel="nofollow ugc"`.
  Kein `dangerouslySetInnerHTML`.
* **Bilder:** Größe begrenzen, Format über den Inhalt prüfen, mit sharp neu kodieren und dabei die Metadaten entfernen
  (GPS!). Ausgeliefert mit `Content-Type` aus der Datenbank und `nosniff`.
* **Quellen** schreiben nur strukturierte Ereignisse in Ticker, die genau mit ihrem Objekt verknüpft sind. Selbst ein
  verratenes Secret erlaubt nur solche Ereignisse in solche Ticker, keinen freien Text. Titel sind einzeilig und
  begrenzt.
* **Header:** Ticker und Einbettung `EMBEDDABLE`, Redaktion und Einstellungen `PRIVATE_PAGE`, Tafel `SECRET_URL_PAGE`,
  `/api/sources/*` `no-store`. Bei Zugang `CODE` oder `ACCOUNT` sind Ticker und Feed `NOT_STORED`, der Feed gar nicht
  verfügbar. Bei `EMBED` statt `EMBEDDABLE` nur `frame-ancestors` mit den erlaubten Seiten, dazu `NOT_STORED` und
  `no-referrer` (Abschnitt 4.1). Der E2E-Test der Header prüft alle vier Zugänge.
* **`EMBED` testen** mit Positivkontrolle: Mit Schlüssel und `Sec-Fetch-Dest: iframe` kommen Beiträge. Ohne
  Schlüssel, mit altem Schlüssel, mit `document` oder ohne den Header kommen keine. Der Polling-Endpunkt lehnt
  `cross-site` ab.
* **Drosselung** auch fürs Team: 30 Beiträge pro Minute und Konto, gegen hängende Knöpfe und doppelte Bilder.

## 9. Datenschutz

* **Öffentlich** sind die Beiträge und, je nach Einstellung, Kürzel oder Name des Autors. Wer eingeladen wird, erfährt
  das vor dem Annehmen.
* **Namen aus rsvp-app** nur mit beiden Freigaben (Abschnitt 6.3). rsvp-app nennt den Ticker in seiner
  Datenschutzerklärung als Empfänger. Der Hinweis am Termin sagt den Gäst\*innen, dass ihr Kommen und Gehen namentlich
  im Ticker steht. Ohne Freigabe gehen nur Zahlen raus.
* **Keine Namen aus namentlichen Abstimmungen**, keine Gesundheitsdaten, keine Adressen. Nichts davon kommt in einem
  Ereignis vor.
* **Kein Tracking.** Es gibt keine Zuschauerzahl, denn dafür müsste der Ticker Besuche zählen.
* **Löschfrist** wie überall: 18 Monate nach Ende (Cron `cleanup`), Konten nach 2 Jahren ohne Anmeldung. Ein Schalter
  „nach Ende offline nehmen“ macht den Ticker früher unsichtbar.
* **Auskunft** (`auskunft.js`): Konto, Beiträge eines Kontos, Mitgliedschaften. Namen in Anwesenheits-Beiträgen hängen
  an keiner Adresse. Die Auskunft gibt dazu einen Hinweis (Suche nach Namen von Hand).
* **Cloudflare** als Empfänger wie in jedem Tool.

## 10. Betrieb

* Repo `ticker`, Adresse `ticker.ramonroeser.de`, **Port 3017**: 3015 und 3016 belegen die AStA-Instanzen von
  Wichteln und Schichten. In `TOOLS` von `scripts/auskunft.sh` und `scripts/update-apps.mjs` eintragen.
* **AStA-Instanz** `~/ticker-asta` unter `ticker.campus-koblenz.app`, **Port 3018**, wie `wichteln-asta` und
  `schichten-asta`: derselbe Code, eigene `.env` (Impressum AStA, SMTP der Uni), eigene Datenbank. Für die
  hochschulöffentlichen Sitzungen mit Zugang `EMBED` im Uni-CMS. Anbindungen dort nur, wenn es auch die anderen Tools
  als AStA-Instanz gibt (heute nur Schichten und Wichteln, die beide nichts melden).
* Docker wie alle Tools (`node:22-alpine`, `USER node`, `127.0.0.1:3017:3000`, `proxy_net`), Kuma-Monitore für
  Erreichbarkeit, `cleanup` und Backup.
* `.env`: Grundlage, Impressum, Mail (Einladungen), optional Push und die Paare aus Abschnitt 6.1.
* Gerüst vom Zeitplan kopieren (Konten, Einladungen, Moderator\*innen, Polling, Tafel), nicht von Seating.

## 11. Phasen

| Phase | Inhalt | Aufwand |
| --- | --- | --- |
| 1 | Ticker allein: Konten, Team mit Rollen, Text- und Bild-Beiträge, Autor-Anzeige, Ansicht mit Polling, Tafel, Einbettung, Export, Verlauf, alle vier Zugänge inklusive `EMBED`, **Spiele mit Spielständen**, `cleanup`, `auskunft.js`, Datenschutz, Tests; AStA-Instanz | L |
| 2 | suite-kit v0.18.0 (Vertrag `ticker-event`, Uhr und Polling-Hook in `suite-kit/ui`); **Zeitplan** als erste Quelle (TOPs, Durchsagen), Kopfleiste auf der Tafel | M |
| 3 | **Abstimmungstool**: Abstimmungen, Ergebnisse, Beschlussfähigkeit; Ticker-Spalte auf der Sitzungs-Tafel | M |
| 4 | **rsvp-app**: Kommen und Gehen als Sammelbeitrag, Namen mit doppelter Freigabe, Typ `ticker` in den verknüpften Tools, „Im Ticker anlegen“ (Q1) | M |
| 5 | Push bei wichtigen Beiträgen, Atom-Feed, Startseite-Block | S–M |

Bewusst **später oder nie:** KI-Entwurf eines Berichts oder Protokolls aus dem Ticker (`askAi`, je Ticker
einschaltbar, ohne Namen), Weitergabe an Discord (Q12), Kommentare und Fragen von Zuschauenden, Turnierbäume (das
bleibt N2).

## 12. Entscheidungen

**Entschieden vom Nutzer (2026-12-10):**

1. **Name und Adresse:** „Ticker“ unter `ticker.ramonroeser.de`, dazu eine AStA-Instanz unter
   `ticker.campus-koblenz.app` (Abschnitt 10).
2. **Autor-Anzeige:** Vorgabe Kürzel, je Ticker umstellbar.
3. **Automatische Beiträge:** Sitzungs-Ereignisse aus Zeitplan und Abstimmungstool erscheinen sofort, Kommen und Gehen
   als Vorschlag (Abschnitt 6.4).
4. **Kommen und Gehen auch mit Namen** anbieten, mit Freigabe auf beiden Seiten, ab Werk aus (Abschnitt 6.3).
5. **Sport schon in Phase 1**, mit mehreren Spielen gleichzeitig für Turniere wie Bierpong (Abschnitt 2).
6. **Keine Kommentare** von Zuschauenden.
7. **Neu: Zugang nur eingebettet** (`EMBED`) für hochschulöffentliche Sitzungen im Uni-CMS (Abschnitt 4.1).

**Noch offen:**

* **Cloudflare-Cache** für öffentliche Ticker. Empfehlung: vorerst nicht. Der eigene Server beantwortet unveränderte
   Stände mit `304` ohne Datenbankabfrage, das reicht für einige hundert Mitlesende. Einrichten erst, wenn ein großer
   öffentlicher Anlass ansteht.
* **Uni-CMS:** Erlaubt es iFrames von `ticker.campus-koblenz.app`, und unter welchem Origin laufen die Seiten
   (für `frame-ancestors`)? Das klärt der Nutzer mit der Redaktion bzw. IT der Uni.
