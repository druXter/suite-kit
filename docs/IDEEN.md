# Ideen für die Suite

Sammlung von Lücken, Feature-Ideen und möglichen neuen Tools, entstanden aus einer Bestandsaufnahme der vier Tools
(rsvp-app, abstimmungstool, seating, zeitplan) im Oktober 2026. Am 2026-10-07 wurden alle Ideen ein erstes Mal
bewertet (anstehend: eine Hochzeit und ein Ball mit Eintritt). Die Begründung steht jeweils am Anfang des Abschnitts.

**Reihenfolge der angenommenen Ideen:** die Quick Wins Q5, Q3, L5 und L10 sind umgesetzt (2026-10-07), für den Ball
L4 und L1 (2026-10-10, Konzept in `rsvp-app/docs/KONZEPT-TICKETS.md`), L2 und L3 für die Hochzeit (2026-10-10, Konzept in `rsvp-app/docs/KONZEPT-EINLADUNGEN.md`), am 2026-10-11 deren Nachzügler (Einlass und Alkohol pro Person, Küchenliste pro Tisch, Einladungen für Reihen) und N4 (Wunschliste, `rsvp-app/docs/KONZEPT-WUNSCHLISTE.md`). Am 2026-10-12 umgesetzt: N1 (Dienste/Schichten) als neues Tool „Schichten“ für den Winterball, Konzept in `schichten/docs/KONZEPT.md`, angebunden an rsvp-app und Zeitplan. Am 2026-10-13 kamen für den Zeitplan L15–L25 dazu, alle angenommen, ebenso die bisher zurückgestellten L6, L7, L11 und L12; am selben Tag umgesetzt: L15, L20, L24, danach L22, L18, L21 und L16. Am 2026-10-14 umgesetzt: L11, L19 und L17 im Zeitplan. Am 2026-10-15 umgesetzt: L8 Teil 2, die Vorlage aus L5 und L7 (Sitzungsmodus über alle drei Tools). Am 2026-10-17 nach einer Probesitzung zu L7 nachgezogen: Sitzungsleitung in einem Tab, Ein- und Auschecken ohne Scan und selbst, Tafel mit Ergebnissen. Am 2026-10-22 umgesetzt: L12 (Erinnerungen für Gäste per Push) im Zeitplan; am selben Tag L6 und L23 zurückgestellt, L25 verworfen. Am 2026-10-24 umgesetzt: Q6 (Bot-Schutz als eigener Proof-of-Work, suite-kit v0.8.0) und Q1 für Zeitplan und Schichten (suite-kit v0.9.0). Am 2026-10-25 umgesetzt: N6 (Wichteln) als neues Tool. Am 2026-10-29 umgesetzt: N9 (Inventur) als neues Tool, dazu L28 als offene Idee. Am 2026-10-30 kamen L29–L38, N10–N13 und Q8–Q13 als neue Ideen dazu (Bestandsaufnahme aller neun Tools); am selben Tag auf Wunsch des Nutzers umgesetzt: L29 (rsvp-app), L33 (nur Mehrheiten), Q8, Q10 (suite-kit v0.10.0) und Q11 (suite-kit v0.10.1). Am 2026-10-31 auf Wunsch des Nutzers umgesetzt: L30 und L31 (rsvp-app), danach L35 und L36 (Inventur), L37 (Wichteln) und L38 (Startseite und rsvp-app). Am 2026-11-02 auf Wunsch des Nutzers aufgenommen und umgesetzt: L39 (Bilderkennung per Foto in der Inventur), danach L40 (KI-Zusammenfassung im Abstimmungstool, gemeinsamer KI-Helfer `askAi` in suite-kit v0.11.0); L41–L43 aus derselben Durchsicht („Wo hilft KI in der Suite?“) als offene Ideen aufgenommen. Am 2026-12-10 auf Wunsch des Nutzers aufgenommen und Phasen 1 und 2 umgesetzt: N16 (Live-Ticker) als neues Tool „Ticker“, Konzept in `ticker/docs/KONZEPT.md`, mit dem Zeitplan als erster Quelle (suite-kit v0.18.0); am 2026-12-11 Phase 3 (Abstimmungstool als Quelle, suite-kit v0.19.0) Phase 4 (rsvp-app: Kommen und Gehen, „Im Ticker anlegen“, suite-kit v0.20.0) und Phase 5 (Mitteilungen bei wichtigen Beiträgen mit Web Push aus suite-kit v0.21.0, Atom-Feed, Block der Startseite) - damit ist N16 vollständig umgesetzt; am selben Tag auf Wunsch des Nutzers L44 (Standort-Knopf im Ticker) umgesetzt und L45 (Live-Standort) als offene Idee aufgenommen. Am 2026-12-22 auf Wunsch des Nutzers aus der Frage, wo Gästekonten (Q14) noch helfen, aufgenommen: L47–L49 als offene Ideen, L50 zurückgestellt; am selben Tag L51 (spontane Fragerunden im Abstimmungstool) aufgenommen und umgesetzt. Am 2026-12-24 die am 2026-12-14 und 2026-12-19 besprochenen Android-Ideen nachgetragen: N17–N19 und Q16. Am selben Tag Q17–Q19 aufgenommen (einfacherer Zugang für normale Nutzende). Dazu N20 (Konto) mit Konzept; am selben Tag dessen Phase 0 umgesetzt (erstes Passwort in allen zehn Tools, Q17). Am 2026-12-26 auf Wunsch des Nutzers aufgenommen und umgesetzt: Q20 (rsvp-app). Am 2026-12-29 auf Wunsch des Nutzers N17 (Android-App für Gästekonten) begonnen. Zurückgestellte Ideen werden neu bewertet, sobald ein Anlass sie braucht.

**Status:** `offen` (noch nicht bewertet) · `angenommen` · `in Arbeit` · `umgesetzt` · `zurückgestellt` · `verworfen`
(verworfene Ideen bleiben mit Begründung stehen, damit sie nicht wieder auftauchen).

**Aufwand** ist eine erste grobe Schätzung: **S** = ein paar Stunden bis ein Tag, **M** = mehrere Tage, **L** = eine
Phase wie bei Seating/Zeitplan (Konzept, mehrere Schritte, eigene Tests).

## Übersicht

| ID | Idee | Betrifft | Aufwand | Status |
| --- | --- | --- | --- | --- |
| [P1](#p1-suite-paket) | Suite-Paket: gemeinsames Deployment der Einzel-Apps | neu (Deploy-Repo) | L | zurückgestellt |
| [P2](#p2-pwas-und-gemeinsame-startseite) | PWAs und gemeinsame Startseite | Paket, alle Tools | M | zurückgestellt |
| [L1](#l1-geld-preise-bezahlstatus-kasse) | Geld: Preise, Bezahlstatus, GiroCode, Abendkasse | rsvp-app | L | umgesetzt |
| [L2](#l2-einladungen-pro-haushalt-mehrere-begleitungen) | Einladungen pro Haushalt, mehrere Begleitungen | rsvp-app (+ seating) | L | umgesetzt |
| [L3](#l3-angaben-pro-person-und-menüwahl) | Essen/Allergien pro Person, Menüwahl pro Gang | rsvp-app | M | umgesetzt |
| [L4](#l4-ticketkategorien-und-kontingente) | Ticketkategorien und Kontingente | rsvp-app | M | umgesetzt |
| [L5](#l5-mitbringliste-mit-slots) | Mitbringliste mit Slots zum Beanspruchen | rsvp-app | S–M | umgesetzt |
| [L6](#l6-session-anmeldung-mit-kapazität) | Session-Anmeldung mit Kapazität pro Programmpunkt | zeitplan (+ rsvp-app) | M–L | zurückgestellt |
| [L7](#l7-sitzungsmodus-für-versammlungen) | Sitzungsmodus für Versammlungen | abstimmungstool, rsvp-app, zeitplan | L | umgesetzt |
| [L8](#l8-fragebogen--feedback-nach-dem-event) | Fragebogen / Feedback nach dem Event | abstimmungstool (+ rsvp-app) | M | umgesetzt |
| [L9](#l9-teams-bei-der-anmeldung) | Teams bei der Anmeldung (Teamname, Teamgröße) | rsvp-app / seating | S–M | zurückgestellt |
| [L10](#l10-öffentliche-sitzordnung-mit-namen) | Öffentliche Sitzordnung mit Namen („Wo sitze ich?“) | seating | S–M | umgesetzt |
| [L11](#l11-kürzbare-programmpunkte) | Kürzbare Programmpunkte mit Mindestdauer | zeitplan | M | umgesetzt |
| [L12](#l12-benachrichtigungen-an-gäste-im-zeitplan) | Benachrichtigungen an Gäste im Zeitplan (Push/Mail) | zeitplan | M | umgesetzt |
| [L13](#l13-echtzeit-per-sse-im-zeitplan) | Echtzeit per SSE statt Polling im Zeitplan | zeitplan | S–M | verworfen |
| [L14](#l14-online-zahlung-paypal) | Online-Zahlung per PayPal neben der Überweisung | rsvp-app | M | zurückgestellt |
| [L15](#l15-durchsagen-im-zeitplan) | Durchsagen an Gäste und Tafel | zeitplan | S | umgesetzt |
| [L16](#l16-zuständigkeiten-pro-programmpunkt) | Zuständigkeiten pro Programmpunkt, „Meine Punkte“ | zeitplan | S–M | umgesetzt |
| [L17](#l17-vorwarnung-fürs-team) | Vorwarnung fürs Team (Push vor eigenen Punkten) | zeitplan | M | umgesetzt |
| [L18](#l18-lesezugang-für-dienstleister) | Lesezugang ohne Konto für Dienstleister | zeitplan | S | umgesetzt |
| [L19](#l19-was-wäre-wenn-vorschau) | „Was wäre wenn“-Vorschau in der Planung | zeitplan | M | umgesetzt |
| [L20](#l20-block-verschieben) | Block verschieben (Punkt und alle folgenden) | zeitplan | S | umgesetzt |
| [L21](#l21-regieplan-und-programmheft-zum-drucken) | Regieplan und Programmheft zum Drucken | zeitplan | S | umgesetzt |
| [L22](#l22-orte-mit-adresse-und-kartenlink) | Orte mit Adresse und Kartenlink | zeitplan | S | umgesetzt |
| [L23](#l23-weitere-vorlagen-im-zeitplan) | Weitere Vorlagen im Zeitplan (Winterball, Pubquiz, Versammlung) | zeitplan | S je Vorlage | zurückgestellt |
| [L24](#l24-rückblick-plan-gegen-ist) | Rückblick: Plan gegen Ist, auch als Sitzungsdokumentation | zeitplan | S–M | umgesetzt |
| [L25](#l25-kalender-export-ics) | Kalender-Export (ICS) | zeitplan | S | verworfen |
| [L26](#l26-antwort-vielleicht) | Antwort „Vielleicht“ mit Erinnerung und automatischer Absage | rsvp-app | M | umgesetzt |
| [L27](#l27-gäste-von-hand-eintragen) | Gäste von Hand eintragen (Zusage, Vielleicht, Absage, Adresse) | rsvp-app | S | umgesetzt |
| [L28](#l28-mitbringliste-und-inventur-verknüpfen) | Mitbringliste (rsvp-app) mit einer Inventurliste verknüpfen | rsvp-app, inventur | M | offen |
| [L29](#l29-nachricht-an-gäste) | Nachricht an Gäste (Mail und Push, gefiltert) | rsvp-app (+ schichten) | S–M | umgesetzt (rsvp-app) |
| [L30](#l30-rückbestätigung-vor-dem-termin) | Rückbestätigung vor dem Termin („Kommst du noch?“) | rsvp-app | M | umgesetzt |
| [L31](#l31-auswertung-für-reihen) | Auswertung für Reihen (Teilnahme, Nicht-Erschienene) | rsvp-app | S–M | umgesetzt |
| [L32](#l32-sitzwünsche-und-vorschlag-für-die-sitzordnung) | Sitzwünsche der Gäste und Vorschlag für die Sitzordnung | rsvp-app, seating | M–L | offen |
| [L33](#l33-mehrheiten-und-wahlgänge-in-sitzungen) | Mehrheiten, Personenwahl und Stichwahl in Sitzungen | abstimmungstool | M | umgesetzt (nur Mehrheiten) |
| [L34](#l34-schichtwünsche-mit-automatischer-verteilung) | Schichtwünsche mit automatischer Verteilung | schichten | M–L | offen |
| [L35](#l35-ausleihe-und-mindestbestand-in-der-inventur) | Ausleihe mit Rückgabedatum und Mindestbestand | inventur | M | umgesetzt |
| [L36](#l36-fundsachen) | Fundsachen als Vorlage mit öffentlicher Liste | inventur | S–M | umgesetzt |
| [L37](#l37-anonyme-rückfrage-beim-wichteln) | Anonyme Rückfrage an die beschenkte Person | wichteln | S–M | umgesetzt |
| [L38](#l38-seiten-nur-für-gäste) | Seiten nur für Gäste (Zugang über rsvp-app oder Code) | startseite (+ rsvp-app) | M | umgesetzt |
| [L39](#l39-bilderkennung-per-foto-in-der-inventur) | Bilderkennung per Foto (finden, Vorschlag beim Anlegen) | inventur | S–M | umgesetzt |
| [L40](#l40-ki-zusammenfassung-von-freitext-antworten) | KI-Zusammenfassung von Freitext-Antworten in Fragebögen | abstimmungstool (+ suite-kit) | S–M | umgesetzt |
| [L41](#l41-ablauf-aus-text-übernehmen) | Ablauf aus Text oder Foto übernehmen (KI-Vorschlag) | zeitplan | M | offen |
| [L42](#l42-alt-texte-für-bilder-vorschlagen) | Alt-Texte für hochgeladene Bilder vorschlagen (KI) | startseite | S | offen |
| [L43](#l43-allergene-als-auswahl) | Allergene als Auswahl statt Freitext (Küchenübersicht ohne KI) | rsvp-app | S–M | offen |
| [L44](#l44-standort-knopf-im-ticker) | Knopf „📍 Standort“ in der Eingabe des Tickers (Ortsname über OpenStreetMap) | ticker | S | umgesetzt |
| [L45](#l45-live-standort-im-ticker) | Live-Standort im Ticker (Kasten mit letzter Position, z.B. per OwnTracks) | ticker | M | offen |
| [L46](#l46-mehrere-kalender-in-termine) | Mehrere Kalenderverbindungen in Termine, auch SOGo (Uni) und andere CalDAV-Server | termine | M | umgesetzt |
| [L47](#l47-ticker-nur-für-gäste-mit-zusage) | Ticker nur für Gäste mit Zusage (Sprung aus rsvp-app, z.B. interne Ticker) | ticker, rsvp-app | S–M | offen |
| [L48](#l48-mein-konto-in-schichten) | „Mein Konto“ in Schichten: „Meine Schichten“ in der Übersicht, Eintragen ohne Mail-Bestätigung | schichten, konto | M | umgesetzt |
| [L49](#l49-startseite-für-bestimmte-konten) | Startseite für bestimmte Konten freigeben, unabhängig von einer Zusage | startseite (+ rsvp-app) | M | offen |
| [L50](#l50-interne-buchungen-in-termine) | Interne Buchungen in Termine nur für bestimmte Konten | termine (+ rsvp-app) | M | zurückgestellt |
| [L51](#l51-spontane-fragerunden) | Spontane Fragerunden: Runde duplizieren, Fragen aus Text und von der KI, Ton, Team-Modus | abstimmungstool | M | umgesetzt |
| [N1](#n1-dienste--schichten) | Neues Tool: Dienste/Schichten | neu (schichten) | L | umgesetzt |
| [N2](#n2-wertung--scoreboard) | Neues Tool: Wertung/Scoreboard (Quiz, Turniere) | neu | L | zurückgestellt |
| [N3](#n3-kasse--abrechnung) | Neues Tool: Kasse/Abrechnung (Kostenteilung) | neu | M–L | verworfen |
| [N4](#n4-wunschliste--geschenke) | Wunschliste/Geschenke (als Teil von rsvp-app) | rsvp-app | M | umgesetzt |
| [N5](#n5-mitfahrgelegenheiten) | Mitfahrgelegenheiten (eigenes Tool oder Teil von rsvp-app) | neu / rsvp-app | M | zurückgestellt |
| [N6](#n6-wichteln) | Neues Tool: Wichteln (Secret Santa) | neu (wichteln) | L | umgesetzt |
| [N7](#n7-termine) | Neues Tool: Termine (Terminbuchung mit Nextcloud-Kalender und Talk) | neu (termine) | L | umgesetzt |
| [N8](#n8-startseite) | Neues Tool: Startseite (eigene Seiten aus Blöcken, startseite.ramonroeser.de) | neu (startseite) | M | umgesetzt |
| [N9](#n9-inventur) | Neues Tool: Inventur (Bestände in Listen, QR-Codes, offline, inventur.ramonroeser.de) | neu (inventur) | L | umgesetzt |
| [N10](#n10-verleih) | Verleih: Gegenstände und Räume buchen lassen | inventur, termine oder neu | M–L | offen |
| [N11](#n11-vorbereitung-mit-fristen) | Vorbereitung: Aufgaben mit Fristen relativ zum Termin | neu (oder Nextcloud Deck) | M–L | offen |
| [N12](#n12-grußwand) | Grußwand / Gästebuch mit Tafel und Druck | neu oder zeitplan | M | offen |
| [N13](#n13-rundbrief) | Rundbrief mit An- und Abmeldung (Fachschaft, Verein) | neu (oder listmonk) | M | offen |
| [N14](#n14-haushaltsbuch) | Neues Tool: Haushaltsbuch (Buchungen offline, Kontoauszug-Abgleich, Forderungen mit GiroCode, Depot, haushaltsbuch.ramonroeser.de) | neu (haushaltsbuch) | L | umgesetzt |
| [N15](#n15-fints-im-haushaltsbuch) | FinTS-Abruf im Haushaltsbuch (Umsätze direkt von der Bank) | haushaltsbuch | M–L | offen (wartet auf Registrierung) |
| [N16](#n16-live-ticker) | Neues Tool: Live-Ticker (Team schreibt, Zeitplan, Abstimmungstool und rsvp-app melden automatisch) | neu (ticker) + zeitplan, abstimmungstool, rsvp-app | L | umgesetzt (Phasen 1–5: Quellen Zeitplan, Abstimmungstool, rsvp-app; Push, Feed, Startseite-Block) |
| [N17](#n17-android-app-für-gästekonten) | Android-App für Gästekonten („Mein Konto“ mit allen genutzten Tools) | neu (konto-android) + konto | L | in Arbeit (Version 1.6.1 fertig) |
| [N18](#n18-android-app-für-den-live-ticker) | Android-App für den Live-Ticker (Mitlesen, Mitteilungen, Widget; später Redaktion) | neu (Android) + ticker | M | offen |
| [N19](#n19-android-app-für-die-inventur) | Android-App für die Inventur (Scanner, offline erfassen) | neu (Android) + inventur | L | offen |
| [N20](#n20-konto) | Neues Tool: Konto (eine Anmeldung und „Mein Konto“ für alle Tools, löst rsvp-app als Zentrale ab) | neu (konto), suite-kit, alle Tools | L | in Arbeit (Phasen 0 bis 3 fertig) |
| [Q1](#q1-einmal-anlegen-überall-verknüpfen) | Einmal anlegen, überall verknüpfen | rsvp-app, zeitplan, schichten (seating später) | M je Paar | umgesetzt (ohne Seating) |
| [Q2](#q2-mehrsprachigkeit) | Mehrsprachigkeit (mindestens Deutsch/Englisch) | alle Tools | L | zurückgestellt |
| [Q3](#q3-fotos-der-gäste-über-immich) | Fotos der Gäste über Immich statt eigener App | rsvp-app / zeitplan | S | umgesetzt |
| [Q4](#q4-vorlagen-pro-event-typ-über-alle-tools) | Vorlagen pro Event-Typ über alle Tools | alle Tools | M–L | zurückgestellt |
| [Q5](#q5-direkt-weiter-zum-einzigen-anbieter) | Login: direkt weiter zum einzigen Anbieter | suite-kit, alle Tools | S | umgesetzt |
| [Q6](#q6-bot-schutz-für-öffentliche-formulare) | Bot-Schutz für öffentliche Formulare (eigener Proof-of-Work) | rsvp-app, seating, schichten, abstimmungstool | S je Tool | umgesetzt |
| [Q7](#q7-verwaltungs--und-teilnehmendenkonto-verknüpfen) | Verwaltungs- und Teilnehmendenkonto verknüpfen statt zusammenlegen | rsvp-app | S | umgesetzt |
| [Q8](#q8-auskunft-und-löschung-über-alle-tools) | Auskunft und Löschung zu einer Adresse über alle Tools | alle Tools, scripts | S je Tool | umgesetzt |
| [Q9](#q9-passkeys-für-verwaltungskonten) | Passkeys für Verwaltungskonten | konto | M | umgesetzt (in Konto) |
| [Q10](#q10-automatische-höhe-eingebetteter-seiten) | Automatische Höhe eingebetteter Suite-Seiten | suite-kit, einbettbare Seiten, startseite | S | umgesetzt |
| [Q11](#q11-barrierefreiheit-in-den-tests) | Barrierefreiheit automatisch in den E2E-Tests prüfen | alle Tools | S je Tool | umgesetzt |
| [Q12](#q12-chat-anbindung-für-reihen) | Chat-Anbindung für Reihen (Discord, Signal) | rsvp-app (+ mittwoch-bot) | M | offen |
| [Q13](#q13-was-steht-an) | Übersicht „Was steht an?“ über alle Tools | startseite (+ alle Tools) | M–L | offen |
| [Q14](#q14-ein-konto-für-gäste-in-allen-tools) | Ein Konto für Gäste in allen Tools: „Mein Konto“ aus rsvp-app auch in Wichteln und Gruppenkassen | rsvp-app, wichteln, haushaltsbuch | M–L | umgesetzt |
| [Q15](#q15-mein-konto-als-übersicht-für-gäste) | „Mein Konto“ als Übersicht für Gäste (Termine mit allen verknüpften Tools, Gruppenkassen mit Stand) | rsvp-app (+ suite-kit, haushaltsbuch) | M | umgesetzt |
| [Q16](#q16-anmeldung-für-apps) | Anmeldung für eigene Apps mit Verwaltungskonto (Token statt Cookie) | suite-kit, alle Tools | M | offen (in Konto für die Übersicht umgesetzt) |
| [Q17](#q17-meine-links-zuschicken) | „Meine Links zuschicken“: alle eigenen Links eines Tools per Mail | rsvp-app, Wichteln, Schichten, Termine, Seating | S–M | umgesetzt (2026-12-24) |
| [Q18](#q18-anmelden-mit-code-per-mail) | Anmelden mit Code per Mail statt Passwort (Gästekonten) | konto, suite-kit | M | umgesetzt (in Konto) |
| [Q19](#q19-kalender-abo) | Kalender-Abo für eigene Termine und Schichten | konto | S–M | umgesetzt |
| [Q20](#q20-antwort-ohne-anmeldung-in-mein-konto-speichern) | Antwort ohne Anmeldung nachträglich in „Mein Konto“ speichern | rsvp-app | S | umgesetzt |
| [Q21](#q21-offene-abstimmungen-in-mein-konto) | Offene Abstimmungen in „Mein Konto“ und der App | rsvp-app, abstimmungstool | S | umgesetzt |

### Wo die Ideen ansetzen

Die Suite deckt den Kern **anmelden → entscheiden → platzieren → Ablauf steuern** ab. Die Lücken liegen **davor**
(einladen, Geld, Helfer\*innen), **daneben** (Teams, Wertung, Sessions) und **danach** (Feedback, Fotos, Abrechnung).

| Szenario | Wichtigste Ideen |
| --- | --- |
| Regelmäßige Freundesrunde | L5, N3, L31, Q12 |
| Pubquiz in der Studikneipe | L1 (Startgeld), L9, N2, N1 |
| Winterball | L1, L3, L4, N1, L23, L29, L30, L34, L36 |
| Hochzeit | L2, L3, N4, N5, Q3, L15, L16, L18, L22, L32, L38, N11, N12 |
| Workshops, Ersti-Woche, Barcamp, Tag der offenen Tür | L6 (+ abstimmungstool für Session-Vorschläge) |
| Mitgliederversammlung, Fachschaft, StuPa | L7, L24, L33, L40, N16 |
| Freizeiten, Ersti-Fahrt, Vereinsausflug | N5, N3, Zimmerverteilung über seating `ASSIGNED` (schon möglich) |
| Turniere, Spieleabend, Sportfest | N2, N16 |
| Internationales Publikum | Q2 |
| Equipment und Räume (AStA, Fachschaft, Verein) | L35, L39, N10 |
| Alltag einer Fachschaft oder eines Vereins | L29, N13, Q12, Q13 |

---

## Suite-Paket

### P1: Suite-Paket

**Bewertung (2026-10-07): zurückgestellt.** Heute betreibt nur eine Person alle Tools auf einem Server; lohnt sich erst, wenn andere die Suite installieren wollen.

**Ziel:** Wer mehrere Tools betreiben will, installiert sie mit einem Paket, ohne dass die Tools selbst einen
„Suite-Modus“ bekommen. Mögliche Betreiber\*innen:

| Wer | Was |
| --- | --- |
| alles | Paket mit allen Profilen |
| nur rsvp-app | Einzel-Repo wie heute, oder das Paket mit einem Profil |
| zwei Tools getrennt | Einzel-Repos, Verdrahtung von Hand nach README (heutiger Weg) |
| drei von vier gebündelt | Paket mit drei Profilen; das Skript verdrahtet nur, was da ist |

**Inhalt (kein App-Code):**

1. `docker-compose.yml` mit **Profilen** pro Tool (`--profile rsvp --profile zeitplan …`). Neue Tools (N1, N2, …)
   kommen als weiteres Profil dazu.
2. **Reverse Proxy mit Subdomains** (Vorschlag: Caddy mit automatischem HTTPS): `rsvp.example.de`,
   `zeitplan.example.de`, … Jedes Tool behält seinen eigenen Origin.
3. **Setup-Skript**, das den eigentlichen Mehrwert liefert: fragt Domain, SMTP und Impressum **einmal** ab und erzeugt
   für die gewählten Tools die `.env`-Dateien:
   * je ein eigenes Ed25519-Schlüsselpaar (`suite-keygen`),
   * `SUITE_IDPS`/`SUITE_TRUSTED_APPS` über Kreuz, mit `autoProvision: false` als Voreinstellung,
   * die Kopplungs-Secrets **paarweise verschieden** (`SEATING_SECRET`/`RSVP_SEATING_SECRET`,
     `TIMELINE_SECRET`/`RSVP_TIMELINE_SECRET`, `POLL_VERIFICATION_SECRET`/`RSVP_VERIFICATION_SECRET`), sodass ein
     Secret nie in zwei Anbindungen landet,
   * `BASE_URL`, `*_BASE_URL`, `CRON_SECRET` und `TRUST_PROXY_HOPS` passend zum mitgelieferten Proxy,
   * danach das erste Konto mit Admin-Rolle je Tool per `create-user.js --invite`.
4. **Gemeinsamer Betrieb:** ein Cron-Container für alle `/api/cron/*`-Endpunkte, ein Backup-Skript für alle
   SQLite-Dateien (Container kurz anhalten), ein Update-Befehl.
5. Optional die **Startseite** auf der Hauptdomain, siehe P2.

**Leitlinie:** Das Paket erzeugt nur Konfiguration, die man auch von Hand schreiben könnte. Dadurch funktionieren
gemischte Setups automatisch (gebündeltes rsvp-app + separat gehostetes Seating).

**Bewusst nicht:** kein zentraler Login, keine gemeinsame Nutzerverwaltung (Leitprinzip 2). Das Bequemlichkeitsproblem
„einmal pro Tool anmelden“ geht Q5 an.

**Offene Fragen:** Eigenes Repo oder Ordner `deploy/` in suite-kit? Images aus einer Registry (GHCR) oder lokal bauen?
DNS: Wildcard-Eintrag empfehlen? Wie aktualisiert man einzelne Tools, die eine neuere suite-kit-Version brauchen?

**Verworfen: eine zusammengelegte Suite-App** (alle Tools in einer Next.js-App). Gründe, am Code geprüft:

* Die Föderation identifiziert Tools am **Origin** (`normalizeOrigin`, `src/config.ts`, `src/discovery.ts`). Tools
  unter Pfaden derselben Domain wären für das Protokoll ein einziges Tool.
* Alle Tools nutzen `__Host-session` und `__Host-suite-state`. `__Host-`-Cookies gelten zwingend für den ganzen Host,
  Sitzungen würden sich gegenseitig überschreiben.
* Routen kollidieren: Catch-alls `/[slug]` bzw. `/[pollId]` in jedem Tool, dazu `/admin`, `/api/cron/cleanup`,
  `/impressum`, `/datenschutz`, `/rsvp`, `/login` mehrfach.
* Zwei Produkte statt eins: jedes Feature in Einzel- und Suite-Variante testen, vier Prisma-Schemas und
  Header-Regeln in einem Build, Upgrades im Gleichschritt (Next steht schon heute auf `16.3.5` bzw. `^16.3.8`).
* Einziger Vorteil wäre weniger RAM (ein Node-Prozess statt vier). Wieder aufgreifen nur, falls die Suite auf sehr
  kleiner Hardware laufen muss.

### P2: PWAs und gemeinsame Startseite

**Bewertung (2026-10-07): zurückgestellt.** Hängt an P1 (Startseite) und an Tests auf echten Geräten; im Alltag kein Engpass.

**Ausgangslage:** Jedes Tool ist eine eigene PWA (`app/manifest.ts`, `public/sw.js`, Offline-Seite außer rsvp-app),
alle mit `scope: '/'`. rsvp-app startet auf der neutralen Startseite (Admin und Gäste), Seating und Zeitplan starten in
`/admin`, das Abstimmungstool auf `/`. Push gibt es in rsvp-app (Admin und Gäste) und im Abstimmungstool, jeweils mit
eigenen VAPID-Schlüsseln.

**Grundregel:** Eine PWA umfasst genau einen Origin. Mit Subdomains (P1) bleibt **jedes Tool seine eigene PWA**, und
das ist auch richtig so: eigener Push, eigener Datenschutz, eigenes Offline-Verhalten, unabhängig installierbar.

**Rolle der Startseite:** **Startrampe und Installationshilfe, kein Container.**

* Kacheln der installierten Tools mit Name, Icon (`/icon.svg` des Tools), einem Satz Beschreibung und je einem Link
  „Öffnen“ sowie „Als App installieren“ (Anleitung pro Plattform; ein Installieren-Knopf geht nur auf dem Origin des
  Tools selbst).
* Die Liste kommt **statisch aus dem Setup-Skript** (P1), nicht aus Discovery: `/.well-known/suite-identity` liefert
  zwar `name`, antwortet aber ohne Signierschlüssel mit 404, und nicht jedes Tool muss Anbieter sein.
* Kein Konto, keine Sitzung, keine Daten: eine statische Seite, die der Proxy ausliefert.
* Hinweis auf der Startseite, welche Tools Push können und dass Push auf iOS nur in der **installierten** PWA des
  jeweiligen Tools ankommt.

**Optional: die Startseite selbst als kleine PWA** („Suite“-Symbol auf dem Startbildschirm). Einschränkung: Links in
andere Origins öffnen aus einer installierten PWA heraus nicht nahtlos, sondern je nach Plattform in einem
eingebetteten Browser mit Hinweisleiste. Erst auf echten Geräten testen (Android/Chrome, iOS/Safari), dann entscheiden.

**Kleine Änderungen in den Tools** (jeweils optional, ohne Konfiguration unsichtbar, also „eigenständig zuerst“):

* `SUITE_HOME_URL`: Link „Weitere Apps“ zurück zur Startseite, z. B. in der Kopfzeile oder unter „Mein Konto“.
* **Tool-Umschalter** (aus dem Abstimmungstool-TODO D3 hierher verschoben, 2026-10-04): ein gemeinsames Menü, um
  zwischen den verbundenen Tools zu wechseln. Am einfachsten über diese Startseite bzw. `SUITE_HOME_URL`; ein Menü in
  jedem Tool bräuchte die Liste der Tools in jedem Tool (Discovery liefert sie nicht vollständig, siehe oben).
* Anpassbarer Anzeigename (heute fest: `APP_NAME` in Seating/Zeitplan, `'RSVP'` in rsvp-app), damit die Symbole auf
  dem Startbildschirm zusammengehörig benannt werden können.
* Unterscheidbare Symbole: Alle Tools nutzen dieselbe `theme_color` (`#2563eb`). Auf dem Startbildschirm unterscheiden
  sie sich nur am Motiv, eine gemeinsame Bildsprache mit je eigener Farbe würde helfen.

**Verworfen:**

* *Startseite bettet Tools per iFrame ein:* Verwaltung, Login und Konto senden absichtlich `frame-ancestors 'none'`
  (Clickjacking-Schutz), Push-Berechtigungen gehen in fremden iFrames nicht, und auf iOS wäre es unzuverlässig.
* *Manifest-Shortcuts auf andere Tools:* Shortcuts außerhalb des eigenen Scopes ignorieren die Browser.
* *Eine PWA über mehrere Origins (`scope_extensions`):* experimentell und nur in Chromium, darauf baut man nichts.

**Zu beachten:** Auf iOS hat eine installierte PWA einen eigenen Cookie-Speicher, getrennt von Safari. Nach dem
Installieren meldet man sich in der App also neu an. Die Föderation hilft dabei nur, wenn man im Anbieter-Tool
innerhalb desselben Kontexts angemeldet ist. Vor einer Entscheidung auf echtem Gerät prüfen.

---

## Lücken in bestehenden Tools

### L1: Geld: Preise, Bezahlstatus, Kasse

**Bewertung (2026-10-07): angenommen.** Für den anstehenden Ball (Eintritt). Zusammen mit L4 planen.

**Umgesetzt (2026-10-10) in rsvp-app** zusammen mit L4, Konzept in `rsvp-app/docs/KONZEPT-TICKETS.md`. Entscheidungen zu
den offenen Fragen: Die Zahlfrist wird **nur angezeigt**, überfällige Zusagen storniert die Verwaltung per Klick (kein
automatischer Verfall). Moderator\*innen dürfen den Bezahlstatus setzen (Abendkasse). Die Sitzplatzwahl in Seating
lässt sich pro Termin bis zur Zahlung sperren (Vertrag mit Seating unverändert, nur die Regel „zählt bei Seating“).
Rückerstattung nur als Status („Erstattung offen“ → „erstattet“). Ebenfalls am 2026-10-10 nachgezogen:
**Kontoauszug-Import** (beliebiges Bank-CSV oder CAMT.053, Abgleich über den Verwendungszweck, Vorschau mit
Betragsprüfung, Datei wird nicht gespeichert) und **Zahlungserinnerung** (automatisch X Tage vor Fristende per Mail und
Push, oder per Knopf).

**Problem:** Kein Tool kennt Preise, Eintritt oder Bezahlstatus. Winterball (Tickets), Pubquiz (Startgeld) und
Freizeiten (Beitrag) brauchen das.

**Idee (rsvp-app):** kein Zahlungsanbieter, sondern Überweisung mit **GiroCode (EPC-QR)** und eindeutigem
Verwendungszweck in Bestätigungsmail und Erfolgsseite. Status „offen / bezahlt“ pro Zusage, optional „bezahlt bis …“
mit automatischem Verfall (Platz geht an die Warteliste). Abgleich manuell („als bezahlt markieren“) oder per CSV-Import
eines Kontoauszugs (Verwendungszweck → Zusage). Abendkasse beim Check-in (bar bezahlt markieren). Bezahlstatus im
CSV-Export und beim Einlass.

**Abhängigkeiten:** L4 (Preise je Kategorie). Datenschutzerklärung (Zahlungsdaten, Kontoauszüge).

**Offene Fragen:** Rückerstattung bei Absage? Wer sieht den Bezahlstatus (Moderator\*innen)? Gilt die Sitzplatz-Buchung
in Seating erst nach Zahlung?

### L2: Einladungen pro Haushalt, mehrere Begleitungen

**Bewertung (2026-10-07): angenommen.** Für die anstehende Hochzeit. Zusammen mit L3 planen, Vertrag mit Seating mitdenken.

**Stand (2026-10-10): umgesetzt** (zusammen mit L3), Konzept in `rsvp-app/docs/KONZEPT-EINLADUNGEN.md`. Entschieden:
mehrere Begleitungen auch bei offener Anmeldung („bis zu N“, ersetzt „+1“), Einladungslinks per Mail und als Druckliste
mit QR-Codes, Zusatzpersonen pro Einladung freigebbar, optionale Antwortfrist pro Termin (danach nur noch die
Verwaltung, mit Erinnerung an Haushalte ohne Antwort). Umgesetzt in vier Schritten: Begleitungen mit Altersgruppe,
Essen und Allergien pro Person (Plätze zählen Personen, Kleinkinder nicht); Menü mit Küchenübersicht (L3);
Einladungsmodus mit Antwort pro Person; Antwortfrist. Der Vertrag mit Seating blieb unverändert (`companions` war schon
eine Liste), Zeitplan und Abstimmungstool sind nicht betroffen. Nachgezogen am 2026-10-11: Einlass und Alkohol pro
Person, Küchenliste pro Tisch (Seating meldet Tisch und Platz pro Person, `placements[].persons`) und der
Einladungsmodus für Reihen (eine Einladungsliste pro Reihe, ein Link pro Haushalt für alle oder ausgewählte Termine).

**Problem:** rsvp-app ist offene Anmeldung (ggf. mit PIN). Bei Hochzeiten lädt man aber gezielt Haushalte ein.
Außerdem erlaubt `companions` höchstens **eine** Begleitung, Familien mit Kindern passen nicht hinein.

**Idee:** Einladungsliste je Event mit persönlichem Link pro Haushalt und vorgegebenen Namen („Ihr seid zu viert
eingeladen“). Zu- und Absage **pro Person**, Altersgruppe (Erwachsene/Kind) für Menü und Zählung. Wer nicht eingeladen
ist, kommt nicht hinein (Modus pro Event, offene Anmeldung bleibt Standard).

**Abhängigkeiten:** Vertrag mit Seating (`companions` wird eine echte Liste, Seating kennt dann alle Namen pro Platz)
und mit Zeitplan (unverändert, dort zählt nur die Zusage). L3.

### L3: Angaben pro Person und Menüwahl

**Bewertung (2026-10-07): angenommen.** Für Hochzeit und Ball (Menüwahl, Allergien pro Person). Zusammen mit L2.

**Stand (2026-10-10): umgesetzt** mit L2: Essen und Allergien pro Person, Menü als Gänge mit Optionen (Textfeld
`Hauptgang: Fisch; Fleisch; Vegetarisch`), Wahl pro Person Pflicht bei Zusage (Kleinkinder ohne), auch für den Ball mit
Ticketkategorien nutzbar. Küchenübersicht mit Zählung nach Erwachsenen und Kindern, Allergien, Personenliste nach
Sitzplatz, Druck und CSV.

**Problem:** Essenswunsch und Allergien hängen an der Antwort, nicht an jeder Person (die Begleitung hat keine eigenen).
Für Ball und Hochzeit fehlt eine Menüwahl pro Gang.

**Idee:** Angaben pro Person (Gast und jede Begleitung). Menü als frei definierbare Gänge mit Auswahl (z. B. Hauptgang
Fisch/Fleisch/vegetarisch), Auswertung für die Küche (Anzahl je Option, Liste pro Tisch zusammen mit Seating).

### L4: Ticketkategorien und Kontingente

**Bewertung (2026-10-07): angenommen.** Für den anstehenden Ball (Kategorien, Kontingente). Grundlage für Preise in L1.

**Umgesetzt (2026-10-10) in rsvp-app** wie beschrieben, mit eigener Warteliste je Kategorie (eine volle Kategorie
blockiert die anderen nicht; die Nachrück-Regel liegt jetzt an einer Stelle). Bei Terminen mit Kategorien gibt es
bis L2 keine Begleitung, jede Person meldet sich selbst an.

**Problem:** Eine Kapazität pro Event reicht beim Ball nicht (Studi/Gast/Ermäßigt, „Ball mit Dinner“ vs. „nur Ball“).

**Idee:** Kategorien pro Event mit eigenem Kontingent, eigenem Preis (L1) und eigener Warteliste; Gesamtkapazität
bleibt als Obergrenze. Kategorie im Einlass sichtbar.

### L5: Mitbringliste mit Slots

**Bewertung (2026-10-07): angenommen.** Quick Win: echtes Alltagsproblem der Freundesrunde, überschaubarer Umfang.

**Umgesetzt (2026-10-07) in rsvp-app:** Einträge mit Anzahl pro Termin (`2x Salat`), Ankreuzen beim Zusagen, volle
Einträge gesperrt (atomare SQL-Anweisung, auch bei gleichzeitigen Zusagen), Absage und Warteliste geben frei. Anzeige in
Gästeliste, Verwaltung und CSV.

**Vorlage für Reihen umgesetzt (2026-10-15):** Die Reihe hat eine Mitbringliste als Vorlage; neue Termine übernehmen
sie und lassen sich danach einzeln ändern. Auf Wunsch übernehmen auch kommende Termine ohne eigene Liste die Vorlage
(bestehende Listen bleiben unangetastet), und ein Termin kann seine Liste als neue Vorlage speichern.

**Problem:** „Mitbringsel“ ist Freitext, dadurch bringen fünf Leute Nudelsalat.

**Idee:** Liste mit Einträgen und Anzahl („Salat 2/2, Getränke 1/3, Nachtisch 0/2“), Gäste beanspruchen einen Slot
beim Zusagen oder später über ihren persönlichen Link. Optional als Vorlage für Reihen (Freundesrunde).

### L6: Session-Anmeldung mit Kapazität

**Neu bewertet (2026-10-22): zurückgestellt**, bis es einen konkreten Anlass gibt. Vergleich mit einer Reihe in rsvp-app (ein Termin pro Session): Kapazität, Warteliste und einmalige Abfrage der Kontaktdaten kann die Reihe schon. Es fehlen nur der Schutz vor Überschneidungen paralleler Sessions, ein gemeinsamer Plan mit dem Zeitplan (Zeiten nicht doppelt pflegen, Verspätungen und Erinnerungen) und spontane Sessions beim Barcamp. Bei einer Neubewertung zuerst prüfen, ob eine Reihe reicht; kleinster Schritt wären Zeitfenster in Reihen (höchstens eine Zusage pro Fenster) in rsvp-app.

**Neu bewertet (2026-10-13): angenommen.** Mit den Zeitplan-Ideen L15–L25 auf die Liste; Reihenfolge offen.

**Bewertung (2026-10-07): zurückgestellt.** Kein Workshop- oder Barcamp-Event in Sicht; offene Grundsatzfrage (Zeitplan oder rsvp-app).

**Szenario:** Workshops, Ersti-Woche, Barcamp, Tag der offenen Tür: parallele Slots, Gäste wählen Sessions.

**Idee:** Programmpunkte in Zeitplan bekommen optional eine Kapazität. Gäste mit Zugang melden sich pro Punkt an
(Überschneidungen werden verhindert), Warteliste je Punkt. Barcamp-Kette: Session-Vorschläge und Voting im
Abstimmungstool (`allowVoterOptions`), Gewinner landen als Punkte im Zeitplan.

**Offene Fragen:** Gehört das in Zeitplan (Ablauf) oder in rsvp-app (Anmeldung)? Zeitplan kennt heute bewusst keine
Namen von Gästen.

### L7: Sitzungsmodus für Versammlungen

**Umgesetzt (2026-10-15).** Konzept in `abstimmungstool/docs/KONZEPT-SITZUNG.md`. Grundsatz: jede Funktion einzeln
schaltbar, kein Gesamtpaket. Umgesetzt:

- **rsvp-app – Kommen und Gehen:** Option „Kommen und Gehen protokollieren“ (mit QR-Einlass). Auschecken heißt „geht“,
  Wiederkommen per Scan oder Klick, jeder Wechsel mit Uhrzeit, dazu der Reiter „Anwesenheit“ mit Druck und CSV.
  Fehlscans lassen sich zurücknehmen. Dazu kommt die Vorlage „Sitzung oder Versammlung“.
- **Abstimmungstool – Sitzung:** Mitglieder über einen Termin in rsvp-app („🗳️ Zur Sitzung“) und schnelle Abstimmungen
  (Ja/Nein/Enthaltung oder Wahl), geheim oder namentlich. Optional abstimmen nur für Anwesende: Die Anwesenheit wird bei
  jeder Stimme frisch aus rsvp-app geholt, ohne Antwort darf niemand abstimmen. Optional auch die Beschlussfähigkeit live,
  die bei jedem Beschluss festgehalten wird, und eine Rednerliste mit GO-Anträgen. Die Beschlüsse gibt es als CSV.

- **Zeitplan – Protokoll im Rückblick:** Kommen, Gehen und Beschlüsse stehen beim Tagesordnungspunkt, der zu der Zeit
  lief, der Rest unter „Außerhalb der Punkte“, dazu eine Spalte in der CSV. Beides gibt der Termin in rsvp-app mit je
  einem eigenen Häkchen frei. rsvp-app holt die Beschlüsse beim Abstimmungstool ab. Der Zeitplan lädt die Namen nur zum
  Anzeigen und speichert sie nicht (neue Einstellung `RSVP_APP_BASE_URL`). Die Termin-id aus rsvp-app lässt sich im
  Zeitplan jetzt auch ohne den Zugang „nur mit Zusage“ eintragen.

**Nachgezogen nach einer Probesitzung (2026-10-17)**, Konzept `abstimmungstool/docs/KONZEPT-SITZUNG.md` Abschnitte 6–8:

- **Muss – andere ein- und auschecken ohne Scan:** Die Sitzungsleitung im Abstimmungstool zeigt alle Zusagen mit
  Namen, Suche und Filter und je einem Knopf (neue Nachrichten `assembly-attendance` und `assembly-presence` an
  rsvp-app, wirken wie der Knopf in der Gästeliste samt „Kommen und Gehen“). Protokoll und Beisitz bekommen die Sitzung
  über „Gemeinsam leiten“.
- **Muss – Ergebnisse auf Tafel/Gästemonitor:** Tafel `/sitzung/<id>/tafel?k=…` ohne Anmeldung: Tagesordnung aus dem
  Zeitplan, Beschlussfähigkeit, laufende Abstimmung (nur Zahl der Stimmen), Ergebnis mit Balken und bei namentlichen
  Abstimmungen mit Namen, frühere Ergebnisse, Rednerliste. Taugt auch als Ansicht für Gäste ohne Stimmrecht.
- **Muss – selbst ein- und auschecken:** Schalter pro Sitzung, Knopf in der Mitgliederansicht neben Abstimmungen und
  Rednerliste. Die Mitgliederansicht zeigt außerdem die Tagesordnung mit dem laufenden Punkt.
- **Soll – ein Tab für Leitung, Protokoll, Beisitz:** Die Verwaltung der Sitzung ist jetzt eine Arbeitsfläche:
  Tagesordnung mit der eingebetteten Live-Steuerung des Zeitplans (neue Einstellung `LIVE_EMBED_ORIGINS` im Zeitplan,
  `ZEITPLAN_BASE_URL` im Abstimmungstool), Anwesenheit, Abstimmungen, Rednerliste, Ergebnisse; die Einrichtung
  eingeklappt darunter. Bewusst keine eigene Steuer-Schnittstelle zum Zeitplan (zweites Secret, zweite Rechteprüfung).

**Neu bewertet (2026-10-13): angenommen.** Mit den Zeitplan-Ideen L15–L25 auf die Liste; Reihenfolge offen.

**Bewertung (2026-10-07): zurückgestellt.** Kein konkreter Anlass; großer Umbau über drei Tools.

**Szenario:** Mitgliederversammlung, Fachschaftsrat, StuPa.

**Idee:** Die Bausteine verbinden: Tagesordnung (Zeitplan), Anwesenheit über den Check-in (rsvp-app),
**„nur Eingecheckte dürfen abstimmen“** (Check-in → Stimmlinks, auch geheim), viele kurze Abstimmungen hintereinander
mit wenig Klicks, Beschlussfähigkeit live (Quorum gibt es schon), Rednerliste. Später: Protokoll-Export (ein erster Baustein ist L24: Tagesordnung als Programmpunkte, Ist-Zeiten und
Protokollnotizen aus dem Zeitplan).

**Abhängigkeiten:** neuer Vertrag rsvp-app → abstimmungstool (Liste der Eingecheckten bzw. Token beim Check-in).

### L8: Fragebogen / Feedback nach dem Event

**Bewertung (2026-10-07): zurückgestellt.** Kein konkreter Anlass; Freitext gibt es inzwischen in den Live-Runden als möglichen Baustein.

**Neu bewertet (2026-10-14): angenommen, in Arbeit.** Anlass: Feedback-Fragebogen per iFrame in der Campus-App (statt
Nextcloud Forms), später in weiteren Apps unter `*.ramonroeser.de`. Erster Teil: Fragebogen als eigenes Modell im
Abstimmungstool (Einfach-/Mehrfachauswahl, Freitext, lineare Skala), anonym oder einmal pro Gerät, einbettbar nur über
eine eigene Route mit erlaubten Domains. Der Versand über rsvp-app (Identität `RSVP`) bleibt der zweite Teil. Konzept in
`abstimmungstool/docs/KONZEPT-FRAGEBOGEN.md`.

**Teil 1 umgesetzt (2026-10-14):** Fragebögen im Abstimmungstool mit Einfach-/Mehrfachauswahl (auch mit Textfeld,
z.B. "Sonstiges"), Freitext, linearer Skala, Raster, Skalen-Raster (Gegensatzpaare, UEQ-S-Vorlage, Ausweich-Antwort) und
Überschrift/Text-Blöcken; anonym oder einmal pro Gerät; Oberfläche auf Deutsch und Englisch; einbettbar nur auf
freigegebenen Seiten; gegen Skripte und Manipulation gehärtet (Einmal-Token, zweistufige IP-Drosselung, Angriffstests).
Die Campus-App bettet ihren Feedback-Fragebogen seitdem von dort ein statt aus Nextcloud Forms.

**Teil 2 umgesetzt (2026-10-15):** Fragebögen im Abstimmungstool mit „Gäste aus rsvp-app“ (`RSVP`): Antworten nur über
einen signierten Link aus rsvp-app, eine Antwort pro Zusage (Pseudonym, kein Name, keine E-Mail), änderbar. rsvp-app
verknüpft den Fragebogen pro Termin, zeigt Gästen mit Zusage (mit QR-Einlass nur Eingecheckten) ab dem Ende „Feedback
geben“ und verschickt den Link einstellbar 0–48 Stunden nach dem Ende einmal per Mail und Push (Erinnerungs-Cron).

**Problem:** Eine Abstimmung hat genau eine Frage, Freitext gibt es nicht.

**Idee:** Abstimmungsart „Fragebogen“ mit mehreren Fragen (Auswahl, Skala, Freitext) im Abstimmungstool. rsvp-app
schickt nach dem Event automatisch den Link an alle Eingecheckten (bzw. alle Zusagen), Identität über den bestehenden
`RSVP`-Modus.

### L9: Teams bei der Anmeldung

**Bewertung (2026-10-07): zurückgestellt.** Erst mit N2 oder einem konkreten Turnier sinnvoll.

**Szenario:** Pubquiz, Turniere.

**Idee:** Anmeldung als Team mit Teamname und Teamgröße. Eine Tischbuchung in Seating (`TABLE`) deckt den Teamtisch
schon ab; es fehlen Teamname und die Übergabe an N2.

### L10: Öffentliche Sitzordnung mit Namen

**Bewertung (2026-10-07): angenommen.** Quick Win: Daten gibt es schon (Druck, Export); wichtig für die anstehende Hochzeit.

**Umgesetzt (2026-10-07) in engerer Form:** Seating kennt keinen Zugangscode, öffentliche Seiten sind für alle mit dem
Link offen. Deshalb sehen die Namen nur Gäste mit Zusage, die über „Sitzplatz“ aus rsvp-app kommen (signierter Link),
mit Schalter pro Event (`guestSeatingVisible`, nur Modus ASSIGNED, nur veröffentlichte Events). Gezeigt werden nur Namen
und Plätze, der eigene Platz hervorgehoben. Die öffentliche Eventseite zeigt weiterhin nie Namen.

*Aus dem Konzept von Seating übernommen (2026-10-07), dort in Phase 6 bewusst zurückgestellt.*

**Problem:** Die öffentliche Plan-Ansicht zeigt nur „belegt“, nie Namen. Bei einer Hochzeit mit Sitzordnung wollen Gäste
aber wissen, wo sie sitzen; heute gibt es das nur im Druck (Tischkarten, Tischliste) und im Export.

**Idee:** Schalter pro Event (aus als Voreinstellung): Die Gästeansicht zeigt die Sitzordnung mit Namen, dazu eine Suche
„Wo sitze ich?“. Nur für Events mit Zugangsschutz (Code oder `RSVP`), nicht für offene Pläne. Datenschutzerklärung und
Hinweis beim Einschalten ergänzen.

### L11: Kürzbare Programmpunkte

**Umgesetzt (2026-10-14):** Feld „kürzbar bis“ (Mindestdauer) je Punkt. Die Prognose kürzt einen verspäteten Punkt höchstens um seine Verspätung und nur so weit, dass der nächste Punkt (bzw. Punkte, die auf ihn warten) zur Planzeit beginnen kann – Puffer schlucken zuerst, eine Meldung „läuft länger“ hebt das Kürzen auf. Team-Ansicht und Live-Steuerung zeigen „gekürzt um X Min“, Gäste nur die Zeiten. Export/Import, Vorlage „Hochzeit“ (Kaffee, Reden). Regeln in `zeitplan/docs/KONZEPT.md` Abschnitt 2 und „Entschieden“.

**Neu bewertet (2026-10-13): angenommen.** Mit den Zeitplan-Ideen L15–L25 auf die Liste; Reihenfolge offen.

**Bewertung (2026-10-07): zurückgestellt.** Der Konfliktanzeige fürs Team reicht bisher; nach dem ersten echten Einsatz neu bewerten.

*Aus dem Konzept von Zeitplan übernommen (2026-10-07), Abschnitt „Später“.*

**Problem:** Bei Verspätung schiebt Zeitplan alle folgenden Punkte nach hinten, bis zum nächsten Anker. Dass sich
manche Punkte (Kaffee, Reden) kürzen lassen, um die Verspätung aufzuholen, weiß das Tool nicht; heute zeigt es nur den
Konflikt fürs Team an („kürzen?“).

**Idee:** Optionale Mindestdauer pro Punkt. Die Prognose kürzt kürzbare Punkte bis zur Mindestdauer, bevor sie
Folgepunkte verschiebt, und zeigt dem Team, wo gekürzt wurde.

### L12: Benachrichtigungen an Gäste im Zeitplan

**Umgesetzt (2026-10-22), als Push:** Planende schalten Erinnerungen je Event ein, entweder für **alle Punkte für Gäste** oder **nur markierte Punkte** (Häkchen „🔔 Gäste erinnern“ am Punkt), 5 bis 30 Minuten vorher. Gäste schalten sie in der Gästeansicht auf ihrem Gerät ein; markierte Punkte tragen dort eine 🔔. Optional kommt live eine Mitteilung „Neue Zeit“, wenn sich ein Punkt mit Erinnerung um 15 bis 60 Minuten verschiebt. Inhalt und Zeitpunkt kommen nur aus der Gästeansicht (`toGuestView`), also ohne TEAM- oder SECRET-Punkte und ohne Notizen. Das Abo ist ohne Namen gespeichert, bei geschützten Events an den Zugang gebunden und wird einen Tag nach dem Event gelöscht. Versand über die Push-Strecke und den minütlichen Cron aus L17. Mails an Gäste bleiben bei rsvp-app (nicht umgesetzt). Regeln in `zeitplan/docs/KONZEPT.md` unter „Entschieden“.

**Neu bewertet (2026-10-13): angenommen.** Mit den Zeitplan-Ideen L15–L25 auf die Liste; Reihenfolge offen.

**Bewertung (2026-10-07): zurückgestellt.** Für einen Eventtag fraglicher Nutzen; nach dem ersten echten Einsatz neu bewerten.

*Aus dem Konzept von Zeitplan übernommen (2026-10-07), Abschnitt „Später“.*

**Problem:** Gäste sehen Änderungen nur, wenn sie die Gästeansicht offen haben. Zeitplan verschickt weder Push noch Mails
an Gäste und kennt bewusst keine Namen oder Adressen.

**Idee:** Push in der installierten PWA (wie in rsvp-app und dem Abstimmungstool) für ausgewählte Punkte („Gleich geht's
los: Trauung in 10 Minuten“) und bei größeren Verschiebungen. Mails nur über rsvp-app, das die Adressen kennt.

**Offene Fragen:** Lohnt sich Push für einen einzigen Eventtag? Auf iOS nur in der installierten PWA (siehe P2). Für
das Team, das die PWA ohnehin installiert hat, siehe L17.

### L13: Echtzeit per SSE im Zeitplan

**Bewertung (2026-10-07): verworfen.** Polling reicht laut Lasttest (200 Gäste). Falls es schneller werden muss, Long-Polling wie bei den Live-Runden des Abstimmungstools statt SSE (Cloudflare puffert SSE teils).

*Aus dem Konzept von Zeitplan übernommen (2026-10-07), Abschnitt „Später“.*

**Problem:** Gästeansicht und Tafel fragen per Polling nach (bis zu 30 Sekunden Verzögerung, sofort beim Zurückkehren in
den Tab). Bewusst so gewählt, weil es hinter Cloudflare und bei schlechtem Empfang robuster ist.

**Idee:** Server-Sent Events als Zusatz für Tafel und Live-Steuerung, Polling bleibt als Rückfall. Das Abstimmungstool
löst dasselbe für Live-Runden mit Long-Polling ohne Zusatzdienst, das wäre die naheliegende Vorlage.

### L14: Online-Zahlung (PayPal)

*Aufgenommen 2026-10-10 als Erweiterung von L1.* **Bewertung (2026-10-12): zurückgestellt.** Der AStA hat noch kein PayPal-Konto; neu bewerten, sobald es eins gibt.

**Idee:** Neben Überweisung/GiroCode optional „Mit PayPal bezahlen“, mit derselben Funktionalität: Betrag pro Zusage,
Zuordnung, Status „bezahlt“ (Zahlart PayPal), Erstattung.

**Varianten:**

* **PayPal.Me-Link** (Aufwand S): Knopf `paypal.me/<name>/25EUR` neben dem GiroCode. Den Verwendungszweck muss die
  zahlende Person selbst als Notiz eintippen (lässt sich nicht vorbelegen), der Abgleich liefe über den PayPal-Export
  im Kontoauszug-Import. Nachteile: vergessene Notizen, für Ticketverkauf nur als „Waren und Dienstleistungen“
  zulässig (Gebühren für die Empfänger\*in), kein automatischer Status.
* **PayPal Checkout (Orders API v2)** (Aufwand M, etwa 2–3 Tage mit Tests): Server legt eine Bestellung mit Betrag und
  Verwendungszweck an, Gast bestätigt bei PayPal, Server bucht ab; ein signierter Webhook (Prüfung über PayPals API)
  markiert automatisch „bezahlt“, Erstattungen über die API möglich. Braucht ein PayPal-Geschäftskonto, Client-ID,
  Secret und Webhook-ID in der `.env`, eine Ausnahme in der CSP für das PayPal-Skript auf den (einbettbaren)
  Event-Seiten, einen Schein-PayPal-Server für die E2E-Tests und einen Abschnitt in der Datenschutzerklärung (PayPal als
  eigene Verantwortliche). Gebühren pro Zahlung trägt die Veranstaltung.

**Offene Fragen:** Gibt es ein PayPal-Geschäftskonto der empfangenden Stelle (Fachschaft/Verein)? Gebühren auf den
Ticketpreis umlegen?

### L15: Durchsagen im Zeitplan

**Stand (2026-10-13): umgesetzt** in `zeitplan` (Live-Steuerung, Gästeansicht, Tafel, Offline-Seite; eine Durchsage zur Zeit, 15–120 Min oder ohne Ablauf, im Verlauf).

**Problem:** Das Team kann Gästen nur über Programmpunkte etwas mitteilen. Kurzfristige Hinweise („Bitte zum
Gruppenfoto in den Garten“, „Bus fährt 23:30 ab Haupteingang“) haben keinen Platz.

**Idee:** Kurze Durchsage aus der Live-Steuerung, als Banner oben in Gästeansicht und auf der Tafel, mit Ablaufzeit oder
von Hand entfernt. Läuft über das bestehende Polling (ETag), kein Push nötig.

### L16: Zuständigkeiten pro Programmpunkt

**Stand (2026-10-13): umgesetzt** in `zeitplan` (Zuständige im Punkt-Formular, bei geheimen Punkten nur aus „Geheim für“; „Meine Punkte“ oben in der Team-Ansicht mit erwarteter Zeit, Filter `?meine=1`; auch im Regieplan und im Team-Link).

**Problem:** Wer für einen Punkt zuständig ist („Ansprechperson“), steht heute als Freitext in der internen Notiz.

**Idee:** Pro Punkt zuständige Konten (Auswahl aus den Konten mit Zugriff). Jedes Konto sieht „Meine Punkte“ mit
Prognose („Deine Rede: ca. 21:40, in 25 Min“). Grundlage für L17.

### L17: Vorwarnung fürs Team

**Umgesetzt (2026-10-14):** Web Push wie im Abstimmungstool (VAPID, Ende-zu-Ende verschlüsselt, Abo an der Sitzung). Jedes Konto stellt in der Team-Ansicht je Event ein: „meine Punkte“ (Zuständige aus L16) oder „alle Punkte“, 5–30 Minuten vorher – nach der Prognose. Einmal je Punkt, neu, wenn der Punkt danach um mehr als den Vorlauf rutscht; geheime Punkte nur für Eingetragene. Zeitgeber: minütlicher Aufruf von `/api/cron/alerts` (crontab). L12 (Push an Gäste) bleibt offen.

**Bewertung (2026-10-13): angenommen.** Variante von L12 für das Team statt für Gäste.

**Problem:** Wer gleich dran ist, rechnet die Prognose im Trubel selbst nach.

**Idee:** Push in der installierten PWA an Moderator\*innen und Zuständige (L16) eine einstellbare Zeit vor dem
erwarteten Beginn („In 10 Min: Eröffnungstanz, Musik bereit?“), nach der Prognose statt nach der Planzeit. Das Team
hat die PWA ohnehin installiert, damit entfällt der iOS-Einwand aus L12 weitgehend.

### L18: Lesezugang für Dienstleister

**Stand (2026-10-13): umgesetzt** in `zeitplan` (Team-Link `/<adresse>/team?k=…`, standardmäßig aus, per HMAC aus `DISPLAY_LINK_SECRET` mit eigener Version; geheime Punkte als Platzhalter, Zuständige nur mit Namen).

**Problem:** DJ, Fotograf\*in oder Catering brauchen die Team-Sicht (Team-Punkte, interne Notizen), heute aber dafür
ein Konto mit Freigabe.

**Idee:** Ein per HMAC abgeleiteter, neu erzeugbarer Link wie bei der Tafel bzw. dem Leitstand in Schichten: Team-Ansicht
nur lesend, ohne geheime Punkte.

### L19: „Was wäre wenn“-Vorschau

**Umgesetzt (2026-10-14):** Seite „Was wäre wenn?“ (aus Eventseite, Planung und Live-Steuerung): Punkt wählen, „+20“ – zeigt Verschiebungen, wo Puffer und kürzbare Punkte (L11) die Verspätung schlucken, neue Konflikte mit Ankern und das Ende je Spur. Rechnet vom aktuellen Stand wie der Live-Knopf „+X“, speichert nichts (reine Funktion `whatIf` im Prognose-Kern).

**Bewertung (2026-10-13): angenommen.**

**Idee:** In der Planung eine Verspätung simulieren („Trauung +20“) und sehen, welche Puffer sie schlucken und wo
Konflikte mit Ankern entstehen – ohne etwas zu speichern. Der Prognose-Kern ist eine reine Funktion, das macht es
billig. Eine Art Generalprobe für die Puffer.

### L20: Block verschieben

**Stand (2026-10-13): umgesetzt** in `zeitplan` (Seite eines Punkts; bis vor den nächsten Anker oder bis zum Ende der Spur, `shiftBlock` im Kern).

**Problem:** Verschiebt sich ein Teil des Ablaufs (Trauung eine halbe Stunde später), ändert man heute jede Uhrzeit
einzeln oder tauscht mit Nachbarn.

**Idee:** In der Planung „diesen und alle folgenden Punkte der Spur um X Minuten verschieben“.

### L21: Regieplan und Programmheft zum Drucken

**Stand (2026-10-13): umgesetzt** in `zeitplan` (`/admin/events/<id>/druck`: Regieplan pro Spur, zusammen oder eine Spur; Programmheft mit QR-Code zur Gästeansicht).

**Idee:** Ablauf als A4-Druck fürs Team (Uhrzeiten, Orte, interne Notizen, Zuständige, pro Spur) als Rückfall bei
ausgefallenem Netz oder leerem Akku, optional als Programmheft für Gäste (nur öffentliche Punkte).

### L22: Orte mit Adresse und Kartenlink

**Stand (2026-10-13): umgesetzt** in `zeitplan` (Orte je Event in der Planung, Zuordnung über den Namen im Feld „Ort“; „Route öffnen“ zu Google Maps oder eigenem Link; in Export und Duplizieren).

**Idee:** Orte als eigene Einträge mit Adresse; in der Gästeansicht „Route öffnen“ am Punkt. Vor allem für Reihen und
Events an mehreren Orten (Kirche → Location).

### L23: Weitere Vorlagen im Zeitplan

**Neu bewertet (2026-10-22): zurückgestellt**, bis es einen konkreten Anlass gibt (dann die Vorlage für genau diesen Anlass).

**Bewertung (2026-10-13): angenommen.** Vorstufe zu Q4.

**Idee:** Neben „Hochzeit“ Vorlagen für „Winterball“ (passend zur Anbindung an Schichten), „Pubquiz“ und
„Mitgliederversammlung“ (Tagesordnung, siehe L24).

### L24: Rückblick: Plan gegen Ist

**Stand (2026-10-13): umgesetzt** in `zeitplan` (`/admin/events/<id>/rueckblick`: Plan gegen Ist, Zusammenfassung, Verlauf, Druck, CSV; Protokollnotiz je Punkt im Rückblick und live beim laufenden Punkt).

**Problem:** Ursprungsplan, tatsächliche Zeiten und der Verlauf liegen vor, werden nach dem Event aber nicht ausgewertet.

**Idee:** Pro Punkt geplanter und tatsächlicher Beginn, geplante und tatsächliche Dauer, Abweichung, Ausfälle und
Einschübe, mit CSV-Export. Hilft beim nächsten Event der Reihe und beim Einschätzen der Puffer. Zugleich eine
**Dokumentation für Sitzungen**: Tagesordnungspunkte als Programmpunkte, der Rückblick hält fest, wann welcher Punkt
behandelt wurde – zusammen mit einer Protokollnotiz pro Punkt ein erster Baustein für L7.

### L25: Kalender-Export (ICS)

**Neu bewertet (2026-10-22): verworfen.**

**Bewertung (2026-10-13): angenommen.**

**Idee:** Ablauf als ICS zu Planzeiten, für Gäste nur öffentliche Punkte, fürs Team alle (ohne geheime). Aktualisiert
sich nicht live, also eher zur Vorbereitung, z. B. bei mehrtägigen Reihen.

### L26: Antwort „Vielleicht“

**Bewertung (2026-10-25): angenommen** auf Wunsch des Nutzers, Konzept in `rsvp-app/docs/KONZEPT-VIELLEICHT.md`.

**Stand (2026-10-25): umgesetzt** in rsvp-app: Schalter pro Einzel-Event bzw. Reihe (braucht die E-Mail-Abfrage),
„vielleicht“ als Absage gespeichert (`isMaybe`, im Einladungsmodus pro Person), Double-Opt-In außer für Konten,
Erinnerung per Mail und Push, automatische Absage am Stichtag (Cron), Anpassung beim Vorverlegen, Absage aller beim
Abschalten. Die anderen Tools brauchten keine Änderung.

**Problem:** Gäste, die sich noch nicht festlegen können, sagen ab oder gar nicht, und die Verwaltung erfährt nicht,
wer noch überlegt.

**Idee:** Pro Termin bzw. Reihe zuschaltbar „Vielleicht“ mit bestätigter Adresse und selbst gewähltem
Erinnerungszeitpunkt (spätestens 24 h vor dem Stichtag: Antwortfrist bzw. Beginn − 12 h). Am Stichtag wird ein
verbliebenes „Vielleicht“ zur Absage. Für alle verknüpften Tools zählt „Vielleicht“ wie eine Absage, nur die
Gästelisten zeigen es.

### L27: Gäste von Hand eintragen

**Bewertung (2026-10-28): angenommen** auf Wunsch des Nutzers.

**Stand (2026-10-28): umgesetzt** in rsvp-app: „+ Gast eintragen“ im Reiter „Gäste“ (auch für Moderator\*innen, nicht
im Einladungsmodus) mit Name, Zusage/Vielleicht/Absage, optional Adresse und Ticketkategorie. Die Adresse gilt nur mit
Haken als bestätigt, eine Mail (Bestätigung mit Kalenderdatei und QR-Code bzw. Bitte um Bestätigung) nur mit Haken;
eine Zusage ist ein fester Platz wie „Zulassen“, Vielleicht nur, wenn der Termin es erlaubt. Beim Bearbeiten ist eine
geänderte Adresse unbestätigt, außer mit Haken. Nachgereicht am selben Tag: interne Notiz pro Antwort ("telefonisch
zugesagt") beim Eintragen und Bearbeiten, in Gästeliste, Suche und CSV, nie für Gäste. Die anderen Tools brauchten keine Änderung (Zusagen gehen wie sonst an verknüpfte Tools).

**Problem:** Antworten, die persönlich oder am Telefon kommen, ließen sich nicht eintragen - nur Gäste selbst konnten
antworten.

**Idee:** Die Verwaltung trägt die Antwort selbst ein. Eine Adresse, die sie nicht selbst geprüft hat, bleibt
unbestätigt wie bei einem Gast, der den Link noch nicht geklickt hat.

### L28: Mitbringliste und Inventur verknüpfen

**Stand (2026-10-29): offen.** Beim Bau der Inventur (N9) vom Nutzer ausdrücklich zurückgestellt („erstmal nicht“).

**Idee:** Für die Hochzeit: Beanspruchte Slots der Mitbringliste (L5) erscheinen in der verknüpften Inventurliste als
Bestand bei der Person („bringt mit“), umgekehrt sieht die Mitbringliste, was schon am Zielort angekommen ist.
Vertrag über `signLinkMessage` wie die anderen Anbindungen, Verknüpfung über Q1. Heute ersetzt durch Orte der Art
„Person“ und das Feld „Zuständig“ in der Inventur.

### L29: Nachricht an Gäste

*Aufgenommen 2026-10-30.* **Bewertung (2026-10-30): angenommen** auf Wunsch des Nutzers.

**Umgesetzt (2026-10-30) in rsvp-app:** Reiter „Nachrichten“ je Termin, nur für Owner und Admins (wie die Erinnerung;
Moderator\*innen sehen ihn nicht). Auswahl nach Zusagen, Warteliste, Vielleicht, Ticketkategorie, offener Zahlung und
Einlass, mit Live-Zählung und Rückfrage. Empfänger\*innen wie bei der Änderungs-Mail (bestätigte Adressen, Vielleicht nur
bestätigt), Mail in Fünfergruppen plus Push, höchstens 10 Nachrichten je Termin in 24 Stunden, Verlauf ohne
Empfängerliste (`GuestMessage`). Text als Absätze statt Markdown, nicht auf der Gästeseite. **Offen:** dasselbe als
Rundmail in Schichten.

**Problem:** rsvp-app schreibt Gäste nur automatisch an (Bestätigung, Erinnerung, Änderung von Zeit oder Ort über
`notifyAttendeesOfChange`). Für freie Hinweise („Bitte Ausweis mitbringen“, „Parkplatz gesperrt, nehmt den
Hintereingang“, „Dresscode“) bleibt nur der Umweg über das eigene Postfach, mit allen Adressen im Feld An oder BCC.
Schichten führt die Rundmail ausdrücklich unter „Später“, Seating hat schon eine.

**Idee:** „Nachricht an Gäste“ pro Termin bzw. Reihe: Betreff und Text (Markdown wie in der Startseite), Empfänger
gefiltert nach Zusage, Warteliste, Vielleicht, Ticketkategorie, Bezahlstatus („noch offen“) oder eingecheckt. Versand
per Mail (`renderMail`) und Push an Gäste mit Abo, Vorschau mit Zahl der Empfänger\*innen, Verlauf der gesendeten
Nachrichten pro Termin, gedrosselt wie die anderen Massenmails. Moderator\*innen nur mit eigener Freigabe. Dasselbe
Muster danach für die Rundmail in Schichten (Filter: Schicht, Ort, ohne Schicht).

**Offene Fragen:** Nachricht auch auf der Seite des Gasts anzeigen (dann sieht sie auch, wer keine Mail liest)? Wie
viele Mails verträgt das Strato-Konto pro Stunde?

### L30: Rückbestätigung vor dem Termin

*Aufgenommen 2026-10-30.* **Bewertung (2026-10-31): angenommen** auf Wunsch des Nutzers.

**Umgesetzt (2026-10-31) in rsvp-app:** Schalter „Rückbestätigung“ pro Termin (Abschnitt „Erinnerung und Einlass“),
2–30 Tage vorher, Frist 24 Stunden vor Beginn. Der Erinnerungs-Cron fragt jede feste Zusage einmal per Mail und Push;
die Knöpfe „Ja, ich komme“ / „Nein, ich kann nicht“ stehen auf der Gästeseite (nur POST), eine Absage gibt den Platz
sofort an die Warteliste, eigenes Speichern der Zusage im Zeitraum gilt als Bestätigung. Gästeliste mit Stand je
Zusage, Filter „Unbestätigt“ und CSV-Spalte. Zweite Stufe „automatisch absagen“: nur wer mindestens 24 Stunden Zeit
zum Antworten hatte, nie Zusagen mit Ticketpreis, Helfer\*innen aus Schichten oder Eingecheckte. **Entschieden:**
nicht im Einladungsmodus (dort gelten Antwortfrist und Erinnerung) statt Einladungen nur zu markieren; Verschiebung des
Termins fragt Unbestätigte erneut.

**Problem:** Bei kostenlosen, vollen Terminen mit Warteliste (Ersti-Events, Kneipenabende, Workshops) erscheinen
erfahrungsgemäß 10–30 % der Zusagen nicht. Die Plätze bleiben leer, obwohl die Warteliste lang ist.

**Idee:** Schalter pro Termin: X Tage vorher fragt eine Mail (und Push) „Kommst du noch?“ mit zwei Knöpfen. Wer
bestätigt, behält den Platz sicher; wer absagt, gibt ihn sofort an die Warteliste. Ohne Antwort bis zur Frist entweder
nur markiert („unbestätigt“ in der Gästeliste) oder – zweite Stufe des Schalters – automatisch abgesagt mit Mail.
Bestätigen nur per POST wie überall (Regel „Links lösen beim Aufruf nichts aus“). Bezahlte Zusagen (L1) und
Einladungen (L2) nie automatisch absagen.

**Abgrenzung zu L26:** „Vielleicht“ ist eine offene Antwort, die am Stichtag verfällt; hier geht es um feste Zusagen,
die sich bestätigen sollen.

### L31: Auswertung für Reihen

*Aufgenommen 2026-10-30.* **Bewertung (2026-10-31): angenommen** auf Wunsch des Nutzers.

**Umgesetzt (2026-10-31) in rsvp-app:** Reiter „Auswertung“ an der Reihe für alle mit Zugriff auf die Reihe:
Kennzahlen, Verlauf pro Termin (mit Balken, inklusive verfallener Zusagen aus L30), Personen über alle vergangenen
Termine mit Zusagen, Erschienen, Gefehlt, Absagen und Stammgast (mindestens die Hälfte der Termine, mindestens 2), beide
Tabellen als CSV. **Entschieden zu den offenen Fragen:** Zusammenführen über Teilnehmendenkonto, sonst bestätigte
Adresse, sonst persönlichen Link der Reihe - ohne Hash, weil nichts gespeichert, sondern bei jedem Aufruf aus den
Antworten berechnet wird (unbestätigte Adressen führen nichts zusammen). Die Datenschutzerklärung nennt die Auswertung
pro Person (Punkt 13, berechtigtes Interesse).

**Problem:** Bei Reihen (Freundesrunde, Stammtisch, Fachschaftssitzung) sieht die Verwaltung jeden Termin einzeln,
aber nicht, wie sich die Teilnahme entwickelt, wer regelmäßig kommt oder wer oft zusagt und dann fehlt.

**Idee:** Reiter „Auswertung“ an der Reihe: Zusagen, Absagen und (mit QR-Einlass) Erschienene pro Termin als
Verlauf, Quote „zugesagt und erschienen“, Stammgäste (z. B. bei mindestens der Hälfte der Termine), CSV. Personen nur
für die Verwaltung, nur über Teilnehmendenkonten oder bestätigte Adressen zuordenbar, und nur so lange, wie die
Löschfristen die Antworten ohnehin aufheben – kein eigenes Gedächtnis über die Fristen hinaus.

**Offene Fragen:** Gäste ohne Konto über die Adresse zusammenführen (Hash) oder nur Konten zählen? Hinweis in der
Datenschutzerklärung nötig (Auswertung pro Person)?

### L32: Sitzwünsche und Vorschlag für die Sitzordnung

*Aufgenommen 2026-10-30.* **Stand: offen.**

**Problem:** Die Sitzordnung einer Hochzeit (Seating, Modus `ASSIGNED`) entsteht heute ganz von Hand. Wer neben wem
sitzen möchte, erfährt das Paar per Zuruf; Gruppen lassen sich nur „zusammen setzen“.

**Idee:** Zwei Bausteine, einzeln schaltbar:

1. **Wünsche (rsvp-app):** Im Einladungsmodus optional „Mit wem möchtet ihr gern an einem Tisch sitzen?“ – Auswahl
   aus den anderen Haushalten (nur Namen der Eingeladenen, nie Adressen) oder Freitext. Kommt in der Gästeliste an
   Seating als Kennungen mit (Vertrag erweitern, feste Prüfnachrichten).
2. **Vorschlag (Seating):** „Sitzordnung vorschlagen“ verteilt alle ohne Platz auf Tische: Haushalte zusammen,
   Wünsche möglichst erfüllt, von der Verwaltung gesetzte „nicht an einen Tisch“-Paare und feste Plätze (Brauttisch)
   eingehalten. Ergebnis nur als Vorschau mit „übernehmen“, danach wie gewohnt per Ziehen korrigieren. Als reine
   Funktion mit Unit-Tests (Heuristik reicht, kein Optimierer nötig).

**Offene Fragen:** Wünsche für Gäste sichtbar machen („Familie Müller wünscht sich euch“) oder nur für das Paar?

### L33: Mehrheiten und Wahlgänge in Sitzungen

*Aufgenommen 2026-10-30.* **Bewertung (2026-10-30): angenommen, nur Mehrheiten** (Entscheidung des Nutzers: keine
Personenwahl, damit auch keine Stichwahl).

**Umgesetzt (2026-10-30) im Abstimmungstool** (Konzept `abstimmungstool/docs/KONZEPT-SITZUNG.md` Abschnitt 9): Regel
pro Ja/Nein/Enthaltung-Abstimmung mit Vorauswahl je Sitzung - einfache Mehrheit, absolute Mehrheit oder zwei Drittel
der abgegebenen Stimmen, der Anwesenden oder der Mitglieder (Zahl aus den Einstellungen, sonst die Zusagen), zwei
Drittel auch der Ja- und Nein-Stimmen. Bezugsgrößen beim Schließen festgehalten. Ergebnis „angenommen“/„abgelehnt“ mit
Rechnung, „kein Beschluss“ ohne Beschlussfähigkeit, „nicht bestimmbar“ ohne Bezugsgröße - in Leitung,
Mitgliederansicht, Tafel, CSV und (über rsvp-app) im Protokoll des Zeitplan-Rückblicks.

**Problem:** Der Sitzungsmodus (L7) zählt Stimmen und hält die Beschlussfähigkeit fest, entscheidet aber nicht, ob
ein Antrag angenommen ist. Satzungen verlangen unterschiedliche Mehrheiten (einfach, absolut, zwei Drittel der
abgegebenen Stimmen oder der Mitglieder), und Personenwahlen laufen oft in Wahlgängen mit Stichwahl.

**Idee (abstimmungstool):**

* **Mehrheitsregel pro Abstimmung** (Vorgabe pro Sitzung): einfach, absolut, ⅔ – bezogen auf abgegebene Stimmen,
  Anwesende oder Mitglieder; Enthaltungen zählen mit oder nicht. Ergebnis „angenommen/abgelehnt“ in Leitung, Tafel
  und CSV der Beschlüsse.
* **Personenwahl:** pro Kandidat\*in Ja/Nein/Enthaltung (auch bei nur einer Person) oder Wahl zwischen mehreren mit
  „Stichwahl zwischen den beiden Ersten“ als Knopf, der die nächste Abstimmung mit den richtigen Optionen anlegt.
* **Ergebnis bei Gleichstand** nach Regel (Los, Leitung entscheidet, abgelehnt) – im Protokoll festgehalten.

**Abgrenzung:** keine Software-Satzungsprüfung; die Leitung wählt die Regel, das Tool rechnet nur.

### L34: Schichtwünsche mit automatischer Verteilung

*Aus dem Konzept von Schichten übernommen (2026-10-30), dort unter „Später“.* **Stand: offen.**

**Problem:** Beim Eintragen gilt „wer zuerst kommt“. Beliebte Schichten sind sofort voll, unbeliebte (Abbau,
Garderobe um 3 Uhr) bleiben leer, und die Verwaltung verteilt am Ende von Hand um.

**Idee:** Pro Event wahlweise eine Wunschphase statt sofortiger Eintragung: Helfer\*innen geben Wünsche (gern / geht /
lieber nicht) und eine Zahl gewünschter Schichten an. Zum Stichtag verteilt eine reine Funktion fair (Regeln pro
Person wie heute, keine Überschneidungen, unbeliebte Schichten reihum), Vorschau für die Verwaltung, danach Mails
mit dem Ergebnis; ab dann gelten Tauschbörse und normales Eintragen.

### L35: Ausleihe und Mindestbestand in der Inventur

*Aus dem Konzept von Inventur übernommen (2026-10-30), dort unter „Später denkbar“.* **Bewertung (2026-10-31):
angenommen** auf Wunsch des Nutzers.

**Umgesetzt (2026-10-31) in der Inventur** (Konzept Abschnitt 3a): Funktion „Ausleihe“ mit Reiter: verleihen an ein
Konto der Liste oder Name mit optionaler Adresse, Rückgabedatum, Notiz zum Zustand; gebucht als „Verliehen“/„Zurück“
(nicht rückgängig zu machen), Übersicht verliehen/heute fällig/überfällig, in der Arbeitsansicht nach dem Scannen
sichtbar (Link-Nutzer*innen ohne Namen). Mails an die ausleihende Person (Bestätigung, Tag davor, überfällig) über den
neuen täglichen Cron `reminders`, Push ans Team bei Überfälligkeit. Mindestbestand zählt Bestand plus Verliehenes,
einmal Push beim Unterschreiten, Einkaufsliste zum Abhaken (auch für den Link „Mengen ändern“). Web-Push neu in der
Inventur (aus Wichteln übernommen, je Gerät und Sitzung unter „Mein Konto“). **Entschieden:** „zurück per QR-Scan“ als
Anzeige in der Arbeitsansicht mit Weg zur Ausleihe (Zurückbuchen braucht Netz); die Adresse wird bei der Rückgabe
gelöscht.

**Problem:** AStA-Equipment (Beamer, Kabeltrommeln, Pavillons) wird verliehen. Heute ginge das nur als Buchung auf
einen Ort der Art „Person“ – ohne Rückgabedatum, ohne Erinnerung, ohne Übersicht „was ist gerade draußen“.

**Idee:**

* **Ausleihe:** „Verleihen“ an eine Person (Konto, Ort „Person“ oder nur Name und Adresse) mit Rückgabedatum und
  Notiz zum Zustand; Übersicht „verliehen / überfällig“, Erinnerung per Mail am Tag vor der Rückgabe und bei
  Überfälligkeit (Cron mit Push an Kuma), „zurück“ per QR-Scan.
* **Mindestbestand:** pro Artikel optional; fällt der Bestand darunter, Push an die Liste und eine Einkaufsliste zum
  Abhaken (Vorräte in Gläsern, Getränke für die Fachschaft).

Grundlage für N10.

### L36: Fundsachen

*Aufgenommen 2026-10-30.* **Bewertung (2026-10-31): angenommen** auf Wunsch des Nutzers.

**Umgesetzt (2026-10-31) in der Inventur** (Konzept Abschnitt 3b): Vorlage „Fundsachen“, Funddatum und Fundort am
Artikel, Reiter „Fundsachen“ mit Aufbewahrungsfrist (Standard 90 Tage), „Abgeholt/Gespendet/Entsorgt“ (trägt aus),
Löschen 30 Tage nach dem Erledigen, Push bei abgelaufener Frist. Öffentliche Liste `/fundsachen/<id>` (aus als
Voreinstellung, einbettbar mit automatischer Höhe) ohne Fotos und Beschreibung. In rsvp-app pro Termin ein
Fundsachen-Link (wie der Foto-Link aus Q3), sichtbar für Zusagen ab dem Ende des Termins.

**Problem:** Nach Ball oder Party bleiben Jacken, Schlüssel und Handys liegen. Gesucht wird per Rundmail oder Story,
die Sachen liegen in einer Kiste im AStA.

**Idee:** Neue Vorlage „Fundsachen“ in der Inventur: Fundstück mit Foto, Fundort und Datum, Behälter mit QR-Code wie
gewohnt. Dazu eine **öffentliche Liste** pro Inventurliste (Schalter, aus als Voreinstellung) mit grober Beschreibung
und ohne Fotos von Merkmalen, an denen man das Eigentum erkennt („schwarzer Schlüsselbund“ – die Farbe des Anhängers
fragt man bei der Abholung ab). „Abgeholt“ als Buchung; nach einer Frist zur Spende oder Entsorgung markiert und
gelöscht. Optional verlinkt aus rsvp-app nach dem Termin (wie der Foto-Link aus Q3).

### L37: Anonyme Rückfrage beim Wichteln

*Aufgenommen 2026-10-30.* **Bewertung (2026-10-31): angenommen** auf Wunsch des Nutzers.

**Umgesetzt (2026-10-31) in Wichteln:** Schalter „Anonyme Rückfragen“ (aus als Voreinstellung). Nach der
Veröffentlichung fragt der Wichtel auf seiner Seite (höchstens 2 offen, 5 je Paar), die beschenkte Person antwortet
einmal auf ihrer Seite; Mails ohne Text und ohne Namen. **Entschieden zu den offenen Fragen:** kein „Danke“ zurück
(wäre ein zweiter Kanal), Meldeknopf an die Verwaltung - sie sieht gemeldete Fragen im Wortlaut ohne Namen und löscht
sie oder gibt sie frei, sonst nur die Zahl. Fragen gehören zum Paar und verschwinden mit einer neuen Zuordnung, beim
Austreten und mit den Wunschzetteln 30 Tage nach der Bescherung.

**Problem:** Der Wunschzettel lässt oft Fragen offen (Kleidergröße, „Buch – welches hast du schon?“). Fragen geht nur,
indem man sich verrät oder über die Verwaltung, die dann die Zuordnung kennt.

**Idee:** Nach dem Veröffentlichen kann der Wichtel über die eigene Seite eine kurze Frage an die beschenkte Person
stellen, die Antwort erscheint nur dort. Die Mail an die beschenkte Person nennt keinen Namen; Verwaltung sieht nur,
dass es Fragen gab. Grenzen: nur Text, kurze Länge, wenige Fragen pro Paar, Löschung mit der Auslosung.

**Offene Fragen:** Rückweg auch umgekehrt („Danke!“ nach dem Auspacken)? Missbrauchsrisiko (anonyme Nachrichten) in
kleinen, bekannten Gruppen gering, aber Meldeknopf an die Verwaltung?

### L38: Seiten nur für Gäste

*Aus N8 übernommen (2026-10-30), dort unter „Später denkbar“.* **Bewertung (2026-10-31): angenommen** auf Wunsch des
Nutzers.

**Umgesetzt (2026-10-31) in Startseite und rsvp-app:** Gäste-Bereich je Seite (aus, Zugangscode, Zusage in rsvp-app)
mit Haken „Nur für Gäste“ je Block - **entschieden:** Schutz je Block statt ganzer Seiten (Datum und Anmeldung bleiben
öffentlich), neue Blöcke sind mit Gäste-Bereich zuerst geschützt. rsvp-app bindet die Startseite als weiteres
verknüpftes Tool an (`infopage`, eigenes Secret, Vertrag wie beim Zeitplan): „Infos für Gäste“ für Zusagen, die
zählen, mit frischem signiertem Link; eine Absage beendet die Gast-Sitzung per Webhook. Code nur als HMAC, Eingabe
gedrosselt.

**Problem:** Die geplante Hochzeitsseite in der Startseite soll Dinge zeigen, die nicht öffentlich gehören: Adresse
der Location, Hotelkontingent, Dresscode, WLAN, Ansprechperson mit Handynummer.

**Idee:** Sichtbarkeit pro Seite: öffentlich (heute), mit Code, oder **nur mit Zusage** über einen signierten Link aus
rsvp-app (Muster `timeline-link` wie beim Zeitplan, eigenes Secret, Gast-Sitzung pro Seite, Absage beendet sie).
Alternativ einzelne Blöcke statt der ganzen Seite schützen („öffentlich: Datum und Anmeldung, nur Gäste: Adresse“).
In rsvp-app ein Feld „Infoseite“ pro Termin wie der Foto-Link.

---

### L39: Bilderkennung per Foto in der Inventur

*Aufgenommen 2026-11-02 auf Frage des Nutzers („Objekterkennung per KI, z.B. über die OpenAI API?“).* **Bewertung
(2026-11-02): angenommen** auf Wunsch des Nutzers, ausdrücklich ohne Zählen und ohne genaue Typangaben (Seriennummern,
Größen).

**Umgesetzt (2026-11-02) in der Inventur** (Konzept Abschnitt 3c): Funktion „Bilderkennung“ je Liste (aus als
Voreinstellung, nur mit `OPENAI_API_KEY`). Knopf „Foto“ in der Arbeitsansicht findet bis zu drei passende Artikel, auch
über Links ohne Konto; passt keiner, legt das Team ihn mit dem Vorschlag an. Beim Anlegen „Aus Foto vorschlagen“ (Name,
Kategorie, Beschreibung in leere Felder, Foto wird übernommen, Hinweis auf ähnliche vorhandene Artikel). OpenAI
Responses API mit `store: false`, Foto verkleinert und ohne Metadaten, nicht gespeichert; gedrosselt je IP und Liste.
Datenschutzerklärung um OpenAI als Auftragsverarbeiter ergänzt.

**Problem:** Gegenstände ohne QR-Etikett muss man in der Liste suchen; beim Erfassen eines Lagers tippt man jeden
Namen selbst.

**Idee:** Ein Foto genügt: Ein Bildmodell vergleicht es mit den Artikeln der Liste (Name, Kategorie, Beschreibung) und
schlägt für neue einen Namen vor. Nur als Vorschlag, den man bestätigt.

**Grenzen:** Zählen ist bei vielen kleinen oder gestapelten Dingen unzuverlässig (bewusst weggelassen), feine
Varianten unterscheidet es nur, wenn sie auf dem Foto lesbar sind. Braucht Netz, kostet je Foto einen Bruchteil eines
Cents.

### L40: KI-Zusammenfassung von Freitext-Antworten

*Aufgenommen 2026-11-02 auf Frage des Nutzers („Welche Apps könnten noch von KI profitieren?“).* **Bewertung
(2026-11-02): angenommen** auf Wunsch des Nutzers, zusammen mit einem gemeinsamen KI-Helfer in suite-kit.

**Umgesetzt (2026-11-02) im Abstimmungstool** (README „Fragebögen“, `docs/KONZEPT-FRAGEBOGEN.md`): Häkchen je
Fragebogen (aus als Voreinstellung, nur mit `OPENAI_API_KEY`), Hinweis im Formular auf Deutsch und Englisch, an OpenAI
nur Antworten seit dem Einschalten. Unter jeder Freitext-Frage „Mit KI zusammenfassen“: Überblick und bis zu 8 Themen,
die KI nennt je Thema nur Antwortnummern, Anzahl und Zitate kommen aus der Datenbank. Gespeichert je Frage, fällt beim
Löschen von Abgaben weg; gedrosselt je Konto und Fragebogen. Dazu suite-kit v0.11.0: `askAi`, `aiSettings`,
`aiConfigured` (OpenAI Responses API, `store: false`, JSON-Schema) und die Regeln „KI-Funktionen“ in KONVENTIONEN.md;
die Bilderkennung der Inventur (L39) nutzt ihn ebenfalls.

**Problem:** Bei 80 Feedbackbögen mit „Was sollen wir besser machen?“ liest niemand alle Antworten.

**Idee:** Ein Knopf fasst die Antworten zu Themen mit Häufigkeit und Beispielen zusammen.

**Grenzen:** Die Zahlen sind die Zuordnung der KI, keine Auszählung; Themen können fehlen oder zu grob sein. Freitexte
können persönliche Angaben enthalten - deshalb nur mit Hinweis vorab und nur für neue Antworten.

### L41: Ablauf aus Text übernehmen

*Aufgenommen 2026-11-02 (Durchsicht „Wo hilft KI in der Suite?“).* **Stand: offen.**

**Problem:** Der Ablaufplan einer Hochzeit oder eines Balls existiert meist schon - als Mail, Word-Dokument oder Zettel.
Ihn im Zeitplan Punkt für Punkt neu einzutippen (Uhrzeit, Dauer, Ort, Zuständige) ist die mühsamste Stelle beim Anlegen.

**Idee:** „Aus Text übernehmen“ beim Anlegen oder in der Planung: Text einfügen oder ein Foto des Zettels hochladen,
die KI (`askAi`) schlägt Programmpunkte mit Beginn, Dauer und Ort vor - Orte möglichst aus den vorhandenen, Zuständige
nur als Text, nie als Konto. Vorschau als Tabelle zum Korrigieren, erst „Übernehmen“ legt an (wie der Foto-Vorschlag
in der Inventur). Funktion je Zeitplan einschaltbar, Text und Foto werden nicht gespeichert.

**Offene Fragen:** Namen von Zuständigen und Dienstleistern stehen oft im Ablaufplan - vorher entfernen lassen oder
in Kauf nehmen (es lädt ja die Verwaltung selbst hoch)? Nur Text oder auch Foto/PDF?

### L42: Alt-Texte für Bilder vorschlagen

*Aufgenommen 2026-11-02 (Durchsicht „Wo hilft KI in der Suite?“).* **Stand: offen.**

**Problem:** Auf selbstgebauten Seiten fehlen fast immer Bildbeschreibungen - der häufigste Mangel an
Barrierefreiheit (Q11), und axe meldet ihn nur, wenn das Feld ganz fehlt.

**Idee:** Beim Hochladen eines Bilds in der Startseite schlägt die KI eine kurze Beschreibung vor (Bild verkleinert,
ohne Metadaten, wie in der Inventur); sie landet im Feld für den Alt-Text und lässt sich ändern. Nur in leere Felder,
nie automatisch beim Anzeigen. Funktion je Seite oder für die ganze Installation über `OPENAI_API_KEY`.

**Offene Fragen:** Personen auf Fotos - beschreiben lassen („zwei Personen vor einem Brautbogen“) oder nur Motive?

### L43: Allergene als Auswahl

*Aufgenommen 2026-11-02 (Durchsicht „Wo hilft KI in der Suite?“, bewusst ohne KI).* **Stand: offen.**

**Problem:** Allergien kommen in rsvp-app als Freitext an. Für die Küche braucht es eine Zählung („3× Nüsse, 2×
Laktose“), die heute jemand von Hand macht. Eine KI-Zusammenfassung schied aus: Allergien sind Gesundheitsdaten (Art. 9
DSGVO) und sollen das Tool nicht verlassen (KONVENTIONEN.md, „Datenschutz“).

**Idee:** Statt Freitext eine Auswahl der 14 kennzeichnungspflichtigen Allergene (LMIV) plus „Sonstiges: ___“. Die
Küchenliste zählt je Allergen und Tisch selbst; Freitext bleibt nur für „Sonstiges“.

**Offene Fragen:** Bestehende Freitexte übernehmen (von Hand zuordnen) oder nur für neue Events?

### L44: Standort-Knopf im Ticker

*Aufgenommen und umgesetzt 2026-12-11 auf Wunsch des Nutzers.* **Stand: umgesetzt** (Konzept in
`ticker/docs/KONZEPT.md` Abschnitt 18).

**Problem:** Der Ticker taugt auch für persönliche Updates an Freunde („wo bin ich gerade, wann bin ich bei euch“).
Den Ort von Hand zu tippen ist am Handy mühsam.

**Umsetzung:** Je Ticker einzuschalten (Einstellungen, „Eingabe“): aus, ungefähr (Stadtteil und Ort, auf etwa 500 m
gerundet) oder genau (Name, Straße und Ort). Ein Tipp auf „📍 Standort“ fragt den Browser, der Server rundet, schlägt
den Ortsnamen bei Nominatim (OpenStreetMap) nach und fügt `📍 Altstadt, Koblenz ([Karte](…))` an der Schreibstelle ein.
Nur ein Link zur Karte, keine eingebettete Karte (sonst gingen die IP-Adressen aller Leser\*innen an OSM). Gespeichert
wird nichts außer dem Beitrag selbst.

### L45: Live-Standort im Ticker

*Aufgenommen 2026-12-11 auf Wunsch des Nutzers, zusammen mit L44.* **Stand: offen.**

**Idee:** Ein Kasten oben im Ticker mit der letzten Position („📍 Live: Koblenz-Lützel, vor 2 Min.“ mit Link zur Karte),
keine Beiträge. Nur die letzte Position, kein Verlauf, endet von selbst nach einer gewählten Dauer; nur für Ticker mit
Zugangscode oder „nur das Team“.

**Offene Fragen:** Quelle der Position - im Browser (`watchPosition`, nur solange die Seite offen und das Handy
entsperrt ist; iOS stoppt sofort) oder per App wie OwnTracks (sendet im Hintergrund an eine geheime Adresse des
Tickers)? Nur Letzteres taugt unterwegs. Ankunftszeit bräuchte einen Routing-Dienst - eher ein Textbaustein.

### L46: Mehrere Kalender in Termine

*Aufgenommen und umgesetzt 2026-12-11 auf Wunsch des Nutzers.* **Stand: umgesetzt** (termine `b77f0e1`).

Ein Konto in Termine verbindet bis zu zehn Kalender: Nextcloud (mit Talk) und andere CalDAV-Server wie den
SOGo-Kalender der Uni (`sogo.uni-koblenz.de`, Adresse über `/.well-known/caldav`). Ziel- und Konfliktkalender einer
Buchungsseite kommen aus beliebigen Verbindungen, z.B. Termine in die Nextcloud, Vorlesungen aus SOGo blockieren.
SOGo hat keine App-Passwörter; der Nutzer hat entschieden, dass dann das normale Passwort verschlüsselt gespeichert
wird. Am selben Tag: Termine und Startseite nehmen Anmeldungen von rsvp-app an (`autoProvision: false`, Verknüpfen
unter „Mein Konto“).

### L47: Ticker nur für Gäste mit Zusage

*Aufgenommen 2026-12-22 auf Wunsch des Nutzers* (Frage „Ticker: auch Nutzerkonten, etwa für interne Ticker?“).
**Stand: offen.**

**Idee:** Neben „öffentlich“, „mit Zugangscode“ und „nur das Team“ ein vierter Zugang **„Gäste mit Zusage“**: Der
Ticker hängt an einem Termin in rsvp-app, wer zugesagt hat, kommt über einen signierten Sprung „📰 Zum Ticker“ (wie
„Infos für Gäste“ der Startseite, L38) hinein - auf der Seite des Termins und in „Mein Konto“. Eigene Konten für
Lesende braucht der Ticker dafür nicht; der Sprung setzt ein Cookie für diesen Ticker.

**Abgrenzung:** Eine bloße Anmeldung mit „Mein Konto“ reicht nicht (jede\*r kann sich eines anlegen) - es zählt die
Zusage. Interne Ticker für ein festes Team gibt es schon („nur das Team“). Die AStA-Instanz (ticker-asta) bleibt ohne
„Mein Konto“.

### L48: „Mein Konto“ in Schichten

*Aufgenommen 2026-12-22 auf Wunsch des Nutzers.* **Stand: umgesetzt** (2026-12-29).

**Umgesetzt:** Anbieter ist das Tool Konto statt rsvp-app. Eintragen ohne Bestätigungsmail, bestehende Eintragungen werden über den
persönlichen Link verbunden (nie über die Adresse), jede Schicht steht einzeln mit Zeit und Ort in „Mein Konto“ und in der
Android-App. Zur offenen Frage: Konto gibt die bestätigte Adresse mit Zustimmung weiter (`SUITE_PARTICIPANT_EMAIL_APPS`).
Einzelheiten im README von Schichten.

**Ausgangslage:** Helfer\*innen kommen heute nur über den Link der Schichtplanung (Name, E-Mail, Bestätigung per
Mail) und verwalten ihre Schichten über einen persönlichen Link aus der Mail.

**Idee:** „Mit Mein Konto eintragen“ wie bei Wichteln und Gruppenkassen (Q14): Teilnehmenden-Bestätigung aus rsvp-app
statt Mail-Bestätigung, die Schichten hängen an der paarweisen Kennung. Dazu die Übersicht aus Q15: „Meine Schichten“
mit Zeit und Ort in „Mein Konto“ (`/api/suite/overview` in Schichten). Ohne Konto bleibt alles wie heute.

**Offene Frage:** Die E-Mail-Adresse brauchen Schichten für Erinnerungen und Änderungen - die Bestätigung trägt keine.
Entweder bleibt sie ein Pflichtfeld beim ersten Eintragen, oder Schichten erinnert über „Mein Konto“ (bräuchte Push
oder Mail über rsvp-app).

### L49: Startseite für bestimmte Konten

*Aufgenommen 2026-12-22 auf Wunsch des Nutzers* (Beispiel: eine Infoseite für Silvester ohne Termin in rsvp-app).
**Stand: offen.**

**Ausgangslage:** Seiten nur für Gäste gibt es über den Sprung aus rsvp-app (L38, braucht eine Zusage) oder mit
Zugangscode - der reicht für eine Silvesterseite schon heute.

**Idee:** Eine Seite für eine **Liste von E-Mail-Adressen** freigeben, wie die Einladungen einer Gruppenkasse im
Haushaltsbuch: Die Startseite verschickt einen Einladungslink, der die Adresse belegt; wer ihn mit „Mein Konto“ öffnet,
wird mit der paarweisen Kennung auf die Liste gesetzt und kommt danach mit „Mein Konto“ wieder hinein. Die Seite
erscheint in der Übersicht (Q15).

**Abgrenzung:** Eine Anmeldung mit „Mein Konto“ allein öffnet keine Seite (siehe Q14) - erst der Eintrag auf der
Liste. Lohnt sich erst, wenn ein Zugangscode nicht reicht (z.B. Seite mit Adresse oder Telefonnummern).

### L50: Interne Buchungen in Termine

*Aufgenommen 2026-12-22 auf Wunsch des Nutzers.* **Bewertung: zurückgestellt** - kein Anlass und kein Szenario in
Sicht.

**Idee:** Buchungsseiten in Termine, die nur bestimmte Konten sehen und buchen dürfen (etwa interne Sprechstunden
oder Raumbuchungen für ein Team), angemeldet mit „Mein Konto“ aus rsvp-app und einer Liste freigegebener Adressen wie
in L49. Neu bewerten, sobald es einen konkreten Fall gibt.

### L51: Spontane Fragerunden

*Aufgenommen und umgesetzt 2026-12-22 auf Wunsch des Nutzers.* **Stand: umgesetzt**

**Problem:** Eine spontane Runde wie bei Kahoot auf einem Laptop ging, das Anlegen dauerte aber zu lange (jede Frage
von Hand), ohne Ton fehlte die Stimmung, und wer kein eigenes Handy nutzen wollte, war außen vor.

**Umsetzung** (abstimmungstool, README „Live-Runden“):

* **Duplizieren:** neue Runde mit denselben Fragen und Bildern, ohne Teilnehmende und Antworten.
* **Fragen aus Text:** eine Frage pro Zeile oder Listen aus Notiz, Chat oder Tabelle, richtige Antwort markiert oder
  an erster Stelle.
* **Fragen von der KI:** Thema, Anzahl, Schwierigkeit (`askAi`); landen nur im Formular. Braucht `OPENAI_API_KEY` in der
  `.env` des Abstimmungstools, bis dahin gesperrt.
* **Ton:** Musik und Klänge auf Leinwand und Bildschirm, im Browser erzeugt, anfangs aus, je Gerät gemerkt.
* **Team-Modus:** ein Handy pro Team, Teamname statt Spitzname, freiwillig „Wer spielt mit?“.

## Mögliche neue Tools

Alle nach dem Muster von Seating und Zeitplan: eigenständig zuerst, eigene Datenbank und Konten, Föderation über
suite-kit, optionale Anbindung an rsvp-app mit eigenem Secret.

### N1: Dienste / Schichten

**Stand (2026-10-12): umgesetzt** als eigenes Tool „Schichten“ (`schichten.ramonroeser.de`, Repo `schichten`) für den Winterball, Konzept in `schichten/docs/KONZEPT.md`; Anbindung an Zeitplan als Abruf durch Schichten (die Prognose ändert sich auch ohne Klick). Nachgereicht am selben Tag: Mitverwaltung als zweite Freigabe, Schichtleitungen einzelner Schichten, Ansicht und CSV nach Schicht, optionale Namen für Helfer\*innen, Bildschirm-Link ohne Konto (Leitstand). Später (Konzept „Später“): Rundmail, Reihen, Push, Wünsche mit automatischer Verteilung. Entschieden: Eintragen per Link mit optionalem Code (ohne Konto, Adresse per Mail bestätigt), Tauschbörse, Abhaken vor Ort, Regeln pro Person, Anbindung an Zeitplan (Schicht folgt Programmpunkt) und an rsvp-app (Helfer\*innen bekommen automatisch eine Zusage, Ticketkategorie nach Stufen „ab N Schichten“).

*Bewertung (2026-10-07): zurückgestellt.* Größte Lücke für große Events, aber kein solches Event in Sicht.

**Problem:** Mittlere und große Events (Bar, Einlass, Garderobe, Aufbau, Abbau) brauchen Helfer\*innen. Zeitplan hat
Team-Spuren, aber niemand kann sich in einen Dienst eintragen. Das ist die größte fehlende Funktion für mittlere und
große Events.

**Idee:** Schichten mit Slots (Ort, Zeit, Anzahl, Anforderungen), Selbst-Eintragen per Link (ohne Konto, wie
Buchungen in Seating), Tauschbörse, Erinnerungen per Mail/Push, Übersicht „wer ist gerade wo“, Druckansicht.

**Anbindungen:** Zeitplan (Schicht hängt an Programmpunkt oder Spur, Verspätungen verschieben Schichten mit), rsvp-app
(Helfer\*innen bekommen automatisch eine Zusage bzw. freien Eintritt).

### N2: Wertung / Scoreboard

**Bewertung (2026-10-07): zurückgestellt.** Überschneidet sich teilweise mit den Live-Runden im Abstimmungstool; erst bei einem konkreten Turnier oder Papier-Quiz.

**Szenario:** Pubquiz, Turniere, Spieleabend, Sportfest.

**Idee:** Teams, Runden, Punkteeingabe am Handy (mehrere Moderator\*innen gleichzeitig, wie die Live-Steuerung in
Zeitplan), Rangliste auf einer Anzeigetafel (Tafel und Polling aus Zeitplan wiederverwenden). Später Turnierformen:
K.-o.-Baum, Gruppenphase, Schweizer System.

**Anbindungen:** Teams aus L9 bzw. Tischbuchungen in Seating.

### N3: Kasse / Abrechnung

**Bewertung (2026-10-07): verworfen.** Gute selbst gehostete Tools gibt es (z. B. Spliit, IHateMoney). Einziger Suite-Mehrwert wäre die Übernahme der Teilnehmenden, das rechtfertigt kein eigenes Tool.

**Szenario:** Freundesrunde, Freizeiten, WG-Abend; eventuell Budget und Belege für Veranstalter\*innen (Fachschaftsgeld,
Hochzeitsbudget).

**Idee:** Ausgaben erfassen (wer hat was für wen bezahlt), Salden und minimale Ausgleichszahlungen, GiroCode für die
Überweisung. Teilnehmende aus einer rsvp-app-Reihe übernehmen.

**Abgrenzung zu L1:** L1 kassiert vom Gast an den Veranstalter, N3 verteilt Kosten innerhalb einer Gruppe. Beides
zusammen nur, wenn es wirklich gebraucht wird.

### N4: Wunschliste / Geschenke

**Bewertung (2026-10-07): zurückgestellt.** Für die Hochzeit nicht zwingend; L2/L3 gehen vor.

**Stand (2026-10-11): umgesetzt** als Teil von rsvp-app statt als eigenes Tool (Gäste, Links und Einladungen gibt es
dort schon), Konzept in `rsvp-app/docs/KONZEPT-WUNSCHLISTE.md`: pro Termin Geschenke mit Anzahl oder Geldwünsche mit
Zielbetrag und Teilbeträgen, Reservieren über den persönlichen Link (nach Antwort bzw. mit Einladung), Stückzahl
atomar begrenzt, „Überraschung“ (Standard) verbirgt die Namen auch vor der Verwaltung. Später: eine Liste für eine
ganze Reihe, Kontoverbindung/GiroCode für Geldwünsche.

**Szenario:** Hochzeit, Geburtstag.

**Idee:** Liste von Wünschen (auch Teilbeträge, z. B. für die Hochzeitsreise), Gäste reservieren, ohne dass die
Beschenkten sehen, wer was nimmt. Zugang über rsvp-app-Zusage oder Link mit Code.

### N5: Mitfahrgelegenheiten

**Bewertung (2026-10-07): zurückgestellt.** Kein konkreter Anlass.

**Szenario:** Hochzeit auf dem Land, Freizeiten, Ausflüge.

**Idee:** Angebote („3 Plätze ab Leipzig, Rückfahrt 2 Uhr“) und Gesuche, Kontakt erst nach Zustimmung beider Seiten.
Klein genug, um als Teil von rsvp-app zu beginnen.

### N6: Wichteln

**Stand (2026-10-25): umgesetzt** auf Wunsch des Nutzers als eigenes Tool „Wichteln“ (`wichteln.ramonroeser.de`, Port
3010, Repo `wichteln`), Konzept in `wichteln/docs/KONZEPT.md`. Teilnehmende ohne Konto (Beitreten über den Link mit
Bestätigung oder per Einladung), optional Wunschzettel und Adresse (die nur der eigene Wichtel sieht), Auslosen im Kreis,
in gegenseitigen Paaren oder frei zufällig mit Ausschlüssen, Zuordnung von Hand, Veröffentlichen mit Mails,
Benachrichtigung der Verwaltung bei Beitritten per Mail und Push. Anbindung an rsvp-app: Alle Zusagen eines Termins
werden eingeladen (Gästeliste auf Abruf, `rsvp-change` als Anstoß), Anlegen aus rsvp-app über Q1.

### N7: Termine

**Stand: umgesetzt** (nachgetragen 2026-12-24), angenommen 2026-10-26 auf Wunsch des Nutzers als eigenes Tool „Termine“ (`termine.ramonroeser.de`, Port
3011, Repo `termine`), Konzept in `termine/docs/KONZEPT.md`. Ersatz für die Nextcloud-App „Appointments“ (Fehler, die
der Entwickler nicht behebt): Buchungsseiten mit wöchentlicher Vorlage, Konfliktprüfung und Termine im
Nextcloud-Kalender per CalDAV, Mail-Bestätigung mit automatischer Absage, Erinnerungen, Absagen und Verschieben über
den persönlichen Link, Talk-Räume für Online-Termine. Geprüfte fertige Lösungen (Cal.diy, Easy!Appointments, calrs)
deckten Bestätigung, Erinnerungen und Talk nicht zusammen ab. Keine Anbindung an rsvp-app geplant.

### N8: Startseite

**Stand (2026-10-27): umgesetzt** auf Wunsch des Nutzers als eigenes Tool „Startseite“ (`startseite.ramonroeser.de`,
Port 3012, Repo `startseite`), Konzept in `startseite/docs/KONZEPT.md`. Seiten aus Blöcken wie bei LinkTree
(Link-Knöpfe, Überschriften, Markdown-Text, Bilder ohne Metadaten, Trennlinien, Einbettungen), Spalte oder Raster und
Hintergrund pro Seite, jede Seite öffentlich unter `/<adresse>` wie die Event-Seiten in rsvp-app; `ramonroeser.de`
leitet in Cloudflare auf eine davon weiter. Erste Nutzung: persönliche Startseite mit Link auf die Buchungsseite in Termine;
geplant eine Hochzeitsseite mit eingebetteter Anmeldung (rsvp-app), OpenStreetMap-Karte und Programm (Zeitplan).
Technisch Teil der Suite, fachlich ohne Anbindung: Suite-Apps nur über ihre öffentlichen, einbettbaren Seiten, die
direkt laden; fremde Einbettungen erst nach Klick. Später denkbar: nicht-öffentliche Seiten, weitere Blöcke (Suchfeld,
Uhr, Wetter, Uptime-Kuma-Status), automatische Höhe eingebetteter Suite-Seiten per `postMessage`.

### N9: Inventur

**Stand (2026-10-29): umgesetzt** auf Wunsch des Nutzers als eigenes Tool „Inventur“ (`inventur.ramonroeser.de`,
Port 3013, Repo `inventur`), Konzept in `inventur/docs/KONZEPT.md`. Bestände in getrennten Listen (wie Events in
rsvp-app): Orte verschachtelt (Ort, Behälter, Person), Artikel mit Fotos und Varianten (Farbe × Größe), Bestände je
Ort in Tausendsteln (Gramm), Buchungen mit Verlauf und Rückgängig. Vorlagen statt fester Modi (Behälter mit
QR-Codes, Lager, Planung, einfache Liste). QR-Etiketten, auch leer vorab, Scanner in der App. PWA, die ohne Netz
weiterläuft (Stand im Browser, Warteschlange mit `opId`). Team mit Konto und Links ohne Konto (ansehen bzw. Mengen
ändern). Export CSV/JSON/ZIP, CSV-Import mit Vorschau. Anlässe: Vorräte in Gläsern, AStA-Equipment, Uni-Merch,
Hochzeit. Entscheidungen des Nutzers: offline lesen und später senden, Konten und Links, keine fachliche Anbindung
(dafür L28). Später denkbar: Mindestbestand per Push, Ausleihe mit Rückgabedatum, Barcodes, eigene Felder je Liste.
Ausleihe und Mindestbestand stehen seit 2026-10-30 als L35 in dieser Liste.

### N10: Verleih

*Aufgenommen 2026-10-30.* **Stand: offen.** Erst nach L35 bewerten.

**Szenario:** AStA oder Fachschaft verleiht Equipment (Beamer, Lastenrad, Zelt, Musikanlage) oder Räume an
Studierende und Initiativen. Heute per Mail und geteilter Tabelle, Doppelbuchungen inklusive.

**Idee:** Öffentliche Seite mit den verleihbaren Gegenständen (Foto, Beschreibung, Kaution), Kalender der Belegung,
Anfrage für einen Zeitraum ohne Konto (Adresse per Mail bestätigt, Bot-Schutz Q6), Freigabe durch die Verwaltung,
Abholung und Rückgabe mit Zustand und QR-Scan, Erinnerungen, Sperre bei überfälliger Rückgabe.

**Wohin damit?** Drei Wege, kleinster zuerst prüfen:

1. **Inventur mit L35** und einer öffentlichen Anfrageseite pro Liste – Bestand, QR-Codes und Fotos gibt es dort
   schon, es fehlen Zeiträume und Konfliktprüfung.
2. **Termine**: „Ressourcen“ statt Personen als Kalender (Zeitfenster, Konfliktprüfung, Bestätigung, Erinnerungen
   gibt es dort) – aber Termine denkt in Stunden, Verleih in Tagen, und die Verfügbarkeit kommt aus Nextcloud.
3. **Eigenes Tool** „Verleih“ nach dem Muster von Seating (Buchung ohne Konto, Warteliste), angebunden an Inventur.

### N11: Vorbereitung mit Fristen

*Aufgenommen 2026-10-30.* **Stand: offen.**

**Problem:** Die Suite deckt den Tag selbst und die Anmeldung ab, nicht aber die Wochen davor: „Location buchen“,
„Einladungen raus“, „Menü an Caterer“, „Schichtplan veröffentlichen“. Das steht heute in Notizen oder Nextcloud Deck,
ohne Bezug zum Datum des Events.

**Idee:** Aufgabenliste pro Event mit Fristen **relativ zum Termin** („8 Wochen vorher“), Zuständigen und
Erinnerungen; verschiebt sich das Datum, wandern die Fristen mit. Vorlagen pro Event-Typ (Hochzeit, Ball,
Mitgliederversammlung mit Ladungsfrist) – ein Baustein für Q4. Der eigentliche Suite-Mehrwert: Aufgaben haken sich
selbst ab, wenn ein verknüpftes Tool den Schritt meldet (Einladungen verschickt, Schichtplan veröffentlicht, Auslosung
im Wichteln erfolgt), Verknüpfung über Q1.

**Abgrenzung:** Nextcloud Deck läuft schon. Ohne relative Fristen und Haken aus den Tools lohnt kein eigenes Tool;
dann reicht eine Deck-Vorlage. Als Teil des Zeitplans (Spur „Vorbereitung“) passt es nicht, der denkt in Minuten eines
Tages.

### N12: Grußwand

*Aufgenommen 2026-10-30.* **Stand: offen.**

**Szenario:** Hochzeit, runder Geburtstag, Abschied, Jubiläum.

**Idee:** Gäste schreiben einen Gruß (Text, optional ein Foto ohne Metadaten wie in der Startseite), die Verwaltung
gibt frei, die Grüße laufen am Abend auf einer Tafel durch (Muster der Tafel aus Zeitplan und Sitzung) und gibt es
danach als Druckansicht bzw. PDF-Buch für die Gefeierten. Zugang über rsvp-app (signierter Link, nur Zusagen) oder Link
mit Code; der Name des Gasts kommt aus der Zusage.

**Wohin damit?** Als eigener Baustein im Zeitplan (Tafel, Gästeansicht und Zugang über rsvp-app gibt es dort, aber
Zeitplan speichert bewusst keine Namen) oder als kleines eigenes Tool. Fotos der Gäste bleiben bei Immich (Q3); die
Grußwand nimmt höchstens ein Bild pro Gruß.

### N13: Rundbrief

*Aufgenommen 2026-10-30.* **Stand: offen.**

**Szenario:** Fachschaft, Verein, Freundeskreis: regelmäßige Infos an alle, die das wollen – nicht nur an Gäste eines
Termins (dafür L29).

**Idee:** Verteiler mit Anmeldung per Double-Opt-In, Abmelden per Link und `List-Unsubscribe`-Header, Ausgaben mit
Markdown in der Gestaltung von `renderMail`, öffentliches Archiv (auch als Block auf der Startseite), Teilnehmendenkonten
aus rsvp-app als Abonnierende nur nach eigener Zustimmung. Versand gedrosselt im Hintergrund.

**Abgrenzung:** Wie bei N3 zuerst prüfen, ob ein fertiges selbst gehostetes Tool reicht (listmonk). Begrenzung durch
das Strato-Postfach (Versandlimit pro Stunde) und die Zustellbarkeit; ab einigen hundert Empfänger\*innen eher nicht
selbst versenden.

### N14: Haushaltsbuch

**Stand (2026-11-05): umgesetzt** auf Wunsch des Nutzers als eigenes Tool „Haushaltsbuch“
(`haushaltsbuch.ramonroeser.de`, Port 3014, Repo `haushaltsbuch`), Konzept in `haushaltsbuch/docs/KONZEPT.md`. Vorbild
für den Umfang war eine Android-Haushaltsbuch-App mit Premium-Funktionen (Budgets, Split-Buchungen, Buchungspläne,
Depot, Kontoabgleich, Belegscan, Analysen, QIF/CSV, Sync). Bücher wie Listen der Inventur mit Team („mitbuchen“,
„ansehen“), Buch-App offline mit Warteschlange. Kontoauszug-Import (ING CSV/PDF, CAMT, MT940, CSV anderer Banken) und
Abgleich nach dem Skript `abgleich.py` des Nutzers mit Differenzsuche. Forderungen mit RF-Referenz und GiroCode,
Zahlungen werden beim Import erkannt. Pläne mit ICS-Abo, Budgets mit Push, Depot mit Kursen von Yahoo/CoinGecko,
EZB-Wechselkurse, Belegscan über `askAi`, WebDAV-Sicherung. Entscheidungen des Nutzers: teilbare Bücher, erst Dateien
(FinTS später, N15), alle vier Dienste je Buch einschaltbar. Abweichung von der Suite: Admins sehen fremde Bücher nicht.

**Abgrenzung zu N3** (verworfen): N3 verteilt Kosten in einer Gruppe; N14 ist die eigene Buchführung. Forderungen an
Einzelne sind enthalten, Gruppen-Abrechnung bleibt draußen.

### N15: FinTS im Haushaltsbuch

*Aufgenommen 2026-11-05.* **Stand: offen**, wartet auf eine Produktregistrierung bei der Deutschen Kreditwirtschaft
(kostenlos, Antrag durch den Nutzer).

**Idee:** Knopf „Umsätze abrufen“ statt Datei-Import: FinTS 3.0 mit PIN/TAN (ING: `https://fints.ing.de/fints/`,
Freigabe in der Banking-App), Ergebnis geht durch denselben Import und Abgleich. Zugangsdaten werden nie gespeichert,
die PIN nur für den einen Abruf eingegeben.

### N16: Live-Ticker

*Aufgenommen 2026-12-10 auf Wunsch des Nutzers.* **Stand: umgesetzt (Phase 1–5)** (Repo `ticker`: 2026-12-10
Ticker allein mit Team, Spielen, Tafel, Einbettung und allen vier Zugängen, danach der Zeitplan als Quelle; 2026-12-11
das Abstimmungstool mit Abstimmungen, Ergebnissen und Beschlussfähigkeit, danach rsvp-app mit Kommen und Gehen als
Sammelbeitrag, Namen mit doppelter Freigabe und „Im Ticker anlegen“, zuletzt Phase 5 mit Mitteilungen bei wichtigen
Beiträgen, Atom-Feed und dem Ticker als Block der Startseite).
Konzept in `ticker/docs/KONZEPT.md` (bis zum Anlegen des Repos hier als `KONZEPT-TICKER.md`). Entscheidungen des Nutzers vom selben Tag in Abschnitt 12: AStA-Instanz,
Kürzel als Vorgabe, Kommen und Gehen auch mit Namen, Sport mit mehreren Spielen (Bierpong-Turniere) schon in Phase 1,
keine Kommentare, dazu ein Zugang nur eingebettet für hochschulöffentliche Sitzungen im Uni-CMS.

**Szenario:** Sitzungen (StuPa, Mitgliederversammlung), Feiern, Sportereignisse - ein Team berichtet live, das
Publikum liest ohne Anmeldung, ein Beamer zeigt die Tafel.

**Idee:** Eigenes Tool, das allein vollständig ist: Beiträge von Moderator\*innen und Verwaltungskonten, am Beitrag
optional Kürzel oder voller Name, Tafel mit Schlüssel (aus der Sitzungs-Tafel übernommen), Einbettung, Export.
Andere Tools melden **Ereignisse, keine Texte** über einen neuen Vertrag `ticker-event` in suite-kit: Zeitplan
(TOP beginnt/endet, Durchsagen), Abstimmungstool (Abstimmung läuft, Ergebnis, Beschlussfähigkeit), rsvp-app (Kommen
und Gehen als Sammelbeitrag, Namen nur mit Freigabe auf beiden Seiten). Je Quelle und Art sofort oder als Vorschlag.

**Abgrenzung:** Nicht als Reiter im Zeitplan, weil ein Ticker ohne Ablauf auskommen muss (Sport). Die Turnierformen
bleiben N2.

---

### N17: Android-App für Gästekonten

*Besprochen 2026-12-19 (der Nutzer wünscht sie sich „bald“), aufgenommen 2026-12-24.* **Stand (2026-12-29): in Arbeit, Version 1.3 fertig**, Repo `konto-android`, Versionen 1.0 und 1.1 vom Nutzer
auf dem eigenen Handy geprüft (Anmeldung, Übersicht, Widget, Mitteilungen). Baut auf Konto (N20) statt auf rsvp-app: Anmeldung im System-Browser mit PKCE, Token je Gerät für
Übersicht und, mit Zustimmung, Antworten (`konto/README.md`, Abschnitt „Android-App“). Enthalten sind Übersicht mit Tool-Knöpfen (auch ohne Netz), Widget und
Mitteilungen aus regelmäßigem Abruf ohne Google-Dienste. Seit 1.1 beantwortet man Termine direkt in der App: rsvp-app beschreibt das
Formular als Daten (`docs/PROTOCOL.md`, „Antworten für Teilnehmende“), im Browser bleiben der Einladungsmodus und das Bezahlen. Der ursprüngliche Plan:

**Idee:** Eine App (Kotlin, Jetpack Compose) für Freund\*innen mit „Mein Konto“ aus rsvp-app: kommende Termine, Zu- und
Absage, die verknüpften Tools je Termin und „Aus anderen Tools“ (Q15), dazu Mitteilungen und ein Widget „nächster
Termin“. Die Tools selbst öffnen sich im Browser.

**Vorhanden:** Client-API in rsvp-app (`/api/v1/me`, `/api/v1/termine`, Antworten mit `GuestApiToken`), Übersicht aus Q15.

**Fehlt:** Anmeldung aus der App (heute erzeugt man das Token von Hand auf der Webseite), Termine außerhalb von Reihen,
Tool-Knöpfe und Übersicht über die API, Mitteilungen an die App (heute Web Push).

**Version 1.2 (2026-12-29):** Seite je Termin mit Einlass-Code (auch ohne Netz), Karte, Kalender und eigener Antwort. Einzelheiten kommen
über `more` im Übersichts-Protokoll (suite-kit v0.26.0), bisher nur aus rsvp-app. Links in den Browser melden dort per Einmal-Link an.

**Version 1.3 (2026-12-29):** Download-Seite in Konto (`/app`), Hinweis auf neue Versionen in der App, Mitteilungen nach Art und Vorlauf
wählbar. Offen: Google verlangt für Apps außerhalb des Play Store künftig eine Registrierung des Entwicklerkontos, in Europa
voraussichtlich ab 2027. Vorher klären, ob das kostenlose Konto für bis zu 20 Geräte reicht.

**Version 1.6 (2026-12-30):** Gästeliste auf der Terminseite, wo die Veranstaltung sie ihren Gästen zeigt: Zusagen, Vielleicht, Warteliste,
Absagen mit Grund. Eigene Anfrage zwischen Konto und Tool (suite-kit v0.28.0, `suite-guests-request`), weil dort andere Personen stehen
und die Übersicht auf dem Gerät liegt. rsvp-app sagt im Formular und in der Datenschutzerklärung jetzt auch, dass Absagen und Gründe sichtbar sind.

### N18: Android-App für den Live-Ticker

*Vorgeschlagen 2026-12-14 als erstes Android-Projekt, aufgenommen 2026-12-24.* **Stand: offen.**

**Idee:** Öffentliche Ticker mitlesen, Mitteilungen bei wichtigen Beiträgen (WorkManager), Widget mit letztem Beitrag oder
Spielstand (Jetpack Glance), Ticker-Links öffnen die App. Braucht keine Anmeldung und nutzt die vorhandene Abfrage der
Ansicht (`/api/view/<slug>`) bzw. den Atom-Feed - deshalb der kleinste Einstieg.

**Später:** Redaktion mit Kamera, Standort und „Teilen“ aus der Galerie. Braucht Q16.

### N19: Android-App für die Inventur

*Vorgeschlagen 2026-12-14, aufgenommen 2026-12-24.* **Stand: offen.** Braucht Q16.

**Idee:** Barcodes und QR-Codes direkt auf dem Gerät erkennen (CameraX, ML Kit), Gegenstände ohne Netz erfassen und später
abgleichen. Hier ist eine native App der PWA am deutlichsten überlegen.

### N20: Konto

*Aufgenommen 2026-12-24* nach der Frage des Nutzers, ob die Konten zu sehr an rsvp-app hängen. **Stand: entschieden
(2026-12-24), Phasen 0 und 1 umgesetzt** (das Tool selbst, Port 3019), Konzept in `konto/docs/KONZEPT.md`. Dann
Phase 2: rsvp-app, Haushaltsbuch und Abstimmungstool nehmen Konto an, die Gästekonten ziehen um. Umgesetzt und in
Betrieb seit 2026-12-25 (suite-kit v0.24.0, `konto/scripts/umzug-rsvp.mjs`). Phase 3 ebenfalls seit 2026-12-25:
Verwaltungszugang je Konto, Passkeys (Q9), alle elf Tools nehmen Konto als Anbieter für Verwaltungskonten an, und die
Tools mit `SUITE_LOGIN_REDIRECT` leiten dorthin statt zu rsvp-app (`konto/scripts/verwaltung-verknuepfen.mjs`). Als
Nächstes Phase 4 („Zu Mein Konto hinzufügen“), Aufräumen (Phase 5) ab 2027-01-22.

**Problem:** Teilnehmendenkonten gibt es nur in rsvp-app, und die meisten Tools leiten ihre Anmeldung dorthin.

**Idee:** Ein kleines, optionales Tool für Anmeldung, Freigaben und „Mein Konto“. rsvp-app wird ein Tool wie jedes
andere. Ohne Konto läuft jedes Tool wie bisher. Q18, Q19 und N17 bauen darauf auf, Q17 geht unabhängig davon.

## Querschnitt

### Q1: Einmal anlegen, überall verknüpfen

**Bewertung (2026-10-07): zurückgestellt.** Nützlich, aber bei wenigen Events pro Jahr ist das Verknüpfen von Hand verkraftbar; nach L1–L4 neu bewerten.

**Umgesetzt (2026-10-24) für Zeitplan und Schichten** (suite-kit v0.9.0, `src/linked-create.ts`): In rsvp-app unter
„Verknüpfungen“ „Im Zeitplan anlegen“ bzw. „In Schichten anlegen“. Das Tool legt einen Entwurf mit Titel und Datum an,
schon verknüpft, für das per Verbund verknüpfte Konto; ohne Verknüpfung ein Anmelde-Link statt des Knopfs (kein
automatisches Konto, Entscheidung des Nutzers). **Seating bewusst später:** braucht Raumplan, Modus (Tische, Plätze,
feste Sitzordnung) und Ende, die rsvp-app nicht kennt - Vorschlag für später: Auswahl der Raumpläne aus Seating in
rsvp-app, Dauer 5 Stunden als Vorgabe. Q4 (Vorlagen über alle Tools) baut darauf auf.

**Problem:** Für eine Hochzeit legt man heute vier Events in vier Tools an und verknüpft sie über IDs auf beiden Seiten.

**Idee:** Das Muster der Terminabstimmung übertragen (das Abstimmungstool legt ein rsvp-app-Event an, wenn das Konto
per Föderation verknüpft ist): In rsvp-app „Sitzplan anlegen“ bzw. „Zeitplan anlegen“, die verknüpfte Instanz
entsteht dort mit Titel, Datum und Zugang `RSVP`.

### Q2: Mehrsprachigkeit

**Bewertung (2026-10-07): zurückgestellt.** Großer Aufwand in allen Tools; erst bei konkretem internationalem Publikum.

**Problem:** Alle Tools sind nur deutsch (Erasmus-Studierende in der Kneipe, Hochzeit mit Familie im Ausland).

**Idee:** Einmal ein Muster festlegen (mindestens Gästeseiten und Mails in Deutsch/Englisch, Verwaltung zunächst nur
Deutsch) und es in allen Tools gleich umsetzen. Sprache pro Event oder aus dem Browser.

### Q3: Fotos der Gäste über Immich

**Bewertung (2026-10-07): angenommen.** Quick Win: Immich läuft schon auf dem Server, im Kern ein Feld und ein Datenschutzhinweis.

**Umgesetzt (2026-10-07) in rsvp-app:** Feld „Foto-Link“ pro Event/Termin (nur http(s)). Sichtbar nur für Gäste mit
Zusage (nicht Warteliste) und erst ab dem Ende des Termins, damit ein offener Upload-Link nicht vorher herumliegt.
Zeitplan bekommt keinen eigenen Link: Gäste erreichen die Fotos über ihre rsvp-app-Seite.

**Idee:** Keine eigene App: ein geteiltes Immich-Album mit Upload-Link pro Event, den rsvp-app oder Zeitplan nach dem
Event anzeigen (Feld „Foto-Link“, ab Eventende sichtbar). Datenschutzhinweis ergänzen.

### Q4: Vorlagen pro Event-Typ über alle Tools

**Bewertung (2026-10-07): zurückgestellt.** Setzt Q1 voraus.

**Idee:** „Pubquiz“ ergibt Teamanmeldung, Tischplan, Ablauf mit Runden und Scoreboard; „Hochzeit“ ergibt Einladungen,
Sitzordnung und Ablauf. Setzt Q1 voraus.

### Q5: Direkt weiter zum einzigen Anbieter

**Bewertung (2026-10-07): angenommen.** Quick Win: spart in jedem Tool einen Klick, kleine Änderung in suite-kit plus Schalter je Tool.

**Umgesetzt (2026-10-07), verallgemeinert:** In der eigenen Installation hat jedes Tool alle drei anderen als Anbieter
eingetragen, „genau ein Anbieter“ hätte also nie gegriffen. Stattdessen nennt `SUITE_LOGIN_REDIRECT` einen
**bevorzugten** Anbieter aus `SUITE_IDPS` (der Fall mit einem Anbieter ist darin enthalten). Umgesetzt in allen vier
Tools, nicht in suite-kit selbst (wenige Zeilen je Tool, keine neue Paketversion nötig); Regeln im README unter „Ein
weiteres Tool anbinden“, Schritt 4. E2E-Tests je Tool mit einer zweiten Instanz (`login-redirect.spec.ts`).

**Problem:** Auch mit Föderation klickt man in jedem Tool „Mit … anmelden“.

**Idee:** Optionale Einstellung je Tool: Ist genau ein Anbieter eingetragen und die Person nicht angemeldet, leitet die
Login-Seite direkt dorthin weiter (lokaler Login bleibt über einen Link erreichbar). Kein zentraler
Identitätsanbieter, nur weniger Klicks.

### Q6: Bot-Schutz für öffentliche Formulare

**Bewertung (2026-10-07): zurückgestellt.** Drosselung pro IP und E-Mail reicht bisher; erst bei beobachtetem Missbrauch (Drittanbieter, Datenschutz).

**Umgesetzt (2026-10-24)** - ohne Drittanbieter: statt Turnstile ein eigener Proof-of-Work in suite-kit v0.8.0
(`ProofOfWork`, `powError`, `/api/suite/pow`; Entscheidung des Nutzers, damit kein Dienst Dritter in die
Datenschutzerklärung muss). Keine Variable, keine Cookies. Geschützt: rsvp-app neue Antworten ohne Konto und
Registrierung, Seating Reservieren und Warteliste, Schichten Eintragen und Link anfordern, Abstimmungstool
Bestätigungslink. Abstimmen selbst bleibt bewusst ohne JavaScript und damit ohne Bot-Schutz. Regeln in
[KONVENTIONEN.md](KONVENTIONEN.md#öffentliche-formulare-bot-schutz).

*Aus dem README von Seating übernommen (2026-10-07): „Später evtl.: `TURNSTILE_*`“.*

**Problem:** Öffentliche Formulare ohne Konto (Buchung in Seating, Zusage in rsvp-app, Mail-Bestätigung im
Abstimmungstool) sind heute nur gedrosselt (pro IP und pro E-Mail). Gegen verteilte Bots hilft das wenig.

**Idee:** Optionales Cloudflare Turnstile (oder ein anderer datensparsamer Dienst), nur aktiv, wenn `TURNSTILE_*` gesetzt
ist. Einmal als Muster festlegen und in allen Tools gleich umsetzen. Datenschutzerklärung ergänzen (Drittanbieter).

### Q7: Verwaltungs- und Teilnehmendenkonto verknüpfen

**Bewertung (2026-10-24): angenommen, als Verknüpfung statt Zusammenlegung.** Am Code geprüft: Ein gemeinsames Konto
(ein Modell mit optionaler Rolle) hätte jede Rechteprüfung in rsvp-app berührt und Regeln aufgeweicht, die heute
schon durch die Trennung gelten: öffentliche Registrierung nur für Teilnehmende, kein Passwort-Reset per Mail für Konten
mit Admin-Rolle, unterschiedliche Löschfristen, getrennte Bestätigungen im Konten-Verbund. Betroffen waren zwei Personen.

**Umgesetzt (2026-10-24) in rsvp-app:** `User.linkedGuestUserId`. Verknüpft wird unter „Konto-Einstellungen“ der
Verwaltung mit E-Mail und Passwort des Teilnehmendenkontos. Danach öffnet jeder Verwaltungs-Login (auch über den
Verbund) zusätzlich „Mein Konto“, Abmelden beendet beide Sitzungen. **Nur in diese Richtung:** Ein Gast-Login öffnet nie
die Verwaltung, weil sich das Passwort eines Teilnehmendenkontos per Mail zurücksetzen lässt. Lösen geht auf beiden
Seiten. Die anderen Tools haben keine Teilnehmendenkonten und sind nicht betroffen.

**Problem:** Wer verwaltet und selbst teilnimmt, musste sich zweimal anmelden.

### Q8: Auskunft und Löschung über alle Tools

*Aufgenommen 2026-10-30.* **Bewertung (2026-10-30): angenommen** auf Wunsch des Nutzers.

**Umgesetzt (2026-10-30):** `auskunft.js` in allen neun Tools (ein Skript statt zwei: `--loeschen` zeigt, `--loeschen
--ja` löscht) und `scripts/auskunft.sh` in suite-kit für alle auf einmal; Regeln in KONVENTIONEN.md („Datenschutz“).
Verwaltungskonten werden nie gelöscht; wo Zeilen Plätze, Schichten, Stimmen oder eine Auslosung tragen, wird
anonymisiert statt gelöscht. rsvp-app löscht wie „Meine Daten löschen“, meldet verknüpften Tools aber nichts (Hinweis).

**Problem:** Fragt jemand nach Art. 15 DSGVO, welche Daten gespeichert sind, oder will alles gelöscht haben, sucht der
Betreiber heute in neun Datenbanken von Hand. Jedes Tool kennt die Person nur über die Adresse (oder gar nicht, Zeitplan).

**Idee:** In jedem Tool ein Skript wie `create-user.js`, z. B. `auskunft.js <adresse>` bzw. `loeschen.js <adresse>`,
das im Container läuft und alles zu dieser Adresse als JSON ausgibt (Antworten, Buchungen, Schichten, Wichteln,
Konten, Push-Abos ohne Endpunkt) bzw. löscht – mit denselben Regeln wie die automatische Löschung. Ein Skript in
`~/scripts` ruft alle Tools auf und legt eine Datei zum Verschicken an. Kein Endpunkt im Netz, nur auf dem Server.
Muster einmal in KONVENTIONEN.md festlegen.

### Q9: Passkeys für Verwaltungskonten

*Aufgenommen 2026-10-30.* **Stand: umgesetzt am 2026-12-25** im Tool Konto (N20, Phase 3) statt in jedem Tool einzeln:
Wer sich dort mit Passkey anmeldet, kommt über den Konten-Verbund in jede verknüpfte Verwaltung. Ohne Konto bleibt es
in den Tools beim Passwort.

**Problem:** Verwaltungskonten melden sich mit Passwort an; Konten mit Admin-Rolle haben bewusst keinen Reset per
Mail. Ein abgegriffenes Passwort reicht für den Zugang, ein vergessenes sperrt aus.

**Idee:** Passkeys (WebAuthn) als zweiter Weg neben dem Passwort, einmal als Baustein in suite-kit (Registrierung,
Prüfung, Speicherung pro Konto), dann in jedem Tool unter „Konto-Einstellungen“. Optional „nur noch Passkey“ für Konten
mit Admin-Rolle. Passt zum Konten-Verbund: Es reicht, sich beim bevorzugten Anbieter (Q5) per Passkey anzumelden.

**Offene Fragen:** Bibliothek (`@simplewebauthn/server`) oder selbst gebaut wie der Proof-of-Work? Wiederherstellung,
wenn das einzige Gerät weg ist (zweiter Passkey Pflicht?).

### Q10: Automatische Höhe eingebetteter Seiten

*Aus N8 übernommen (2026-10-30), dort unter „Später denkbar“.* **Bewertung (2026-10-30): angenommen** auf Wunsch des
Nutzers.

**Umgesetzt (2026-10-30, suite-kit v0.10.0):** `EmbedHeight` (meldet `{ type: 'suite:height', height }`, hebt
eingebettet `min-height` am `<body>` auf) und `readEmbedHeight` (nur aus genau diesem iFrame und von dessen Origin).
Eingebunden auf den einbettbaren Seiten von rsvp-app, Seating und Zeitplan; der eingebettete Fragebogen des
Abstimmungstools meldet zusätzlich zum eigenen Format auch dieses. Die Startseite übernimmt die Höhe bei Suite-Apps mit
fester Höhe (100–2000 Pixel) und lädt das iFrame erst, wenn sie zuhört. Die Campus-App nutzt weiter das Format des
Fragebogens.

**Problem:** Einbettbare Seiten (Anmeldung in rsvp-app, Fragebögen im Abstimmungstool, Programm im Zeitplan) stehen in
der Startseite und der Campus-App in iFrames mit fester Höhe: zu klein mit Scrollbalken, zu groß mit Leerraum,
und nach dem Absenden ändert sich die Höhe.

**Idee:** Ein kleines Skript in suite-kit, das jede einbettbare Seite einbindet: Es meldet seine Höhe per
`postMessage` an den Elternrahmen, nur an Origins aus der Liste der erlaubten Einbettungen. Gegenstück für
Einbettende (Startseite, Campus-App) prüft Absender-Origin und Format. Ohne Einbettung passiert nichts.

### Q11: Barrierefreiheit in den Tests

*Aufgenommen 2026-10-30.* **Bewertung (2026-10-30): angenommen** auf Wunsch des Nutzers.

**Umgesetzt (2026-10-30):** `tests/e2e/a11y.spec.ts` in allen neun Tools (`@axe-core/playwright` 4.14.0, WCAG 2.1 A/AA,
hell und dunkel). Gefunden und behoben: Namen von Markenlink, Kontomenü und Fortschrittsbalken in suite-kit (v0.10.1,
dazu `linkClass`), Links nur an der Farbe erkennbar und zu dunkel im Darkmode (rsvp-app), zu blasses Grau (rsvp-app,
Abstimmungstool, Wichteln, Termine), Raumplan als Bild mit Links darin (Seating). Regeln in DESIGN.md und
KONVENTIONEN.md.

**Problem:** Barrierefreiheit wird heute beim Bauen mitgedacht (Seating ohne Ziehen bedienbar, Abstimmen ohne
JavaScript), aber nicht geprüft. Rückschritte fallen erst auf, wenn jemand sie bemerkt.

**Idee:** `@axe-core/playwright` in den E2E-Tests aller Tools für die Seiten der Gäste (Anmeldung, Abstimmen,
Buchen, Eintragen, Wunschzettel, Buchungsseite, Startseiten) und die wichtigsten Seiten der Verwaltung; Regel und
erlaubte Ausnahmen in KONVENTIONEN.md, Farben einmal in `theme.css` prüfen (Kontrast im Darkmode).

### Q12: Chat-Anbindung für Reihen

*Aufgenommen 2026-10-30.* **Stand: offen.**

**Problem:** Für die Mittwochsrunde gibt es einen eigenen Discord-Bot mit Zu- und Absage, abseits der Suite
(`~/mittwoch-bot`). Andere Gruppen sprechen sich in Signal ab. Zusagen leben damit an zwei Orten, und rsvp-app erreicht die
Gruppe nur per Mail und Push.

**Idee:** Optionaler Vertrag zwischen einer Reihe in rsvp-app und einem Bot: rsvp-app meldet neue Termine und
Änderungen (signiert, eigenes Secret), der Bot postet sie in den Kanal; Knöpfe im Chat schreiben die Antwort über
einen signierten Aufruf als Zusage in rsvp-app (Zuordnung Chat-Konto ↔ Teilnehmendenkonto einmalig über einen Link).
Für Signal ginge nur die Richtung rsvp-app → Gruppe (signal-cli läuft schon auf dem Server), Antworten über den Link.

**Abgrenzung:** Der Mittwoch-Bot ist bewusst eigenständig. Erst bewerten, wenn eine zweite Gruppe dasselbe will oder
die doppelte Pflege stört.

### Q13: Was steht an?

*Aufgenommen 2026-10-30.* **Stand: offen.** Hängt an L38 (Seiten nicht öffentlich) bzw. einer eigenen Anmeldung in der
Startseite.

**Problem:** Wer mehrere Tools verwaltet, öffnet jedes einzeln, um zu sehen, was ansteht: offene Zahlungen, leere
Schichten, unbeantwortete Einladungen, Buchungen der Woche, überfällige Ausleihen.

**Idee:** Jedes Tool bietet einen signierten Abruf „Übersicht“ für ein verknüpftes Konto (nur Zahlen und Titel, keine
Personen), die Startseite zeigt sie als private Seite bzw. Block mit Links in die Tools. Konto-Zuordnung über den
Konten-Verbund, nicht über die Adresse (Leitprinzip „Identität = Anbieter und Konto-ID“).

**Abgrenzung:** Kein zentrales Dashboard mit Schreibrechten und keine gemeinsame Datenbank (Leitprinzipien 1 und 2);
nur eine Lesesicht, die ohne die anderen Tools einfach leer bleibt.

### Q14: Ein Konto für Gäste in allen Tools

*Aufgenommen 2026-12-19* auf Wunsch des Nutzers. **Bewertung: angenommen, umgesetzt am 2026-12-19** (Wichteln:
Sprung `wichtel-open`; Haushaltsbuch: Beitreten mit „Mein Konto“, KONZEPT.md Abschnitt 15 dort; rsvp-app gibt das
Haushaltsbuch in `SUITE_PARTICIPANT_APPS` frei). Anlass: Biernachten (RSVP und Wichteln)
und Silvester (Quiz und Gruppenkasse ohne RSVP) mit großteils denselben Freund\*innen - jedes Tool hat einen eigenen
Zugang, nichts ist an einem Ort.

**Vorab umgesetzt (2026-12-19):** Haushaltsbuch: Konto direkt aus der Einladung in eine Gruppenkasse (Link aus der
Mail belegt die Adresse) - vorher kamen Freund\*innen ohne Konto nur zur Anmeldung von rsvp-app und dort nicht weiter.
Wichteln: Am Termin in rsvp-app „Häkchen gilt als Zusage“ (für neue Verknüpfungen an) - wer anhakt, ist direkt dabei,
ohne zweite Bestätigung in der Mail von Wichteln.

**Idee:** Das Teilnehmendenkonto aus rsvp-app („Mein Konto“, `GuestUser`) wird das Konto der Gäste für die ganze
Suite. Die Technik gibt es seit v0.2.0 (Teilnehmenden-Bestätigung mit paarweiser Kennung und Zustimmung je Tool),
genutzt bisher nur im Abstimmungstool.

* **Wichteln:** keine eigene Anmeldung nötig. rsvp-app kennt die Zusage, Wichteln kennt sie über `rsvpId` - ein
  signierter Sprung „🎁 Zum Wichteln“ (wie „Sitzplatz wählen“ und „Infos für Gäste“) öffnet die eigene Seite dort. Geht
  auch ohne Konto über den persönlichen Link der Zusage.
* **Haushaltsbuch (Gruppenkasse):** „Mit Mein Konto aus rsvp-app beitreten“ auf der Einladung. Das Konto entsteht nur
  zusammen mit einer Einladung (die eingeladene Adresse wird die des Kontos, die Bestätigung trägt keine), als
  Moderator\*in mit der Teilnehmenden-Kennung; danach meldet man sich darüber an. **Abweichung von PROTOCOL.md** („nie
  auf ein Verwaltungskonto abbilden“): Das Haushaltsbuch hat keine Gäste-Stufe, Schreiben braucht ein Konto. Deshalb
  bleibt so ein Konto Moderator\*in (keine eigenen Bücher, keine Rollenänderung), und die Sitzung dauert wie bei
  Teilnehmenden 24 Stunden.
* **Startseite:** Seiten nur für Gäste gibt es schon über den Sprung aus rsvp-app (L38). Eine Anmeldung mit dem Konto
  allein hilft dort nicht (jede\*r kann sich ein „Mein Konto“ anlegen) - erst mit einer Mitgliederliste je Seite.
* **Abstimmungstool:** schon angebunden (Zugang „mit Konto“).
* **Eigenständig bleibt jedes Tool:** Alles hängt an `SUITE_IDPS` (`participants: true`), `SUITE_PARTICIPANT_APPS`
  bzw. den Secrets der Verknüpfungen. Ohne sie ändert sich nichts.

### Q15: „Mein Konto“ als Übersicht für Gäste

*Aufgenommen 2026-12-19* auf Wunsch des Nutzers. **Bewertung: angenommen, umgesetzt am 2026-12-19** (suite-kit
v0.22.0; rsvp-app `app/lib/account-tools.ts` und `app/lib/tool-overview.ts`; Haushaltsbuch `/api/suite/overview`).
Weitere Tools können die Übersicht später anbieten (etwa das Abstimmungstool: offene Abstimmungen). Grundlage für eine spätere Android-App mit
Gästekonto und Zugriff auf alle genutzten Tools.

**Idee:** „Mein Konto“ in rsvp-app zeigt alles an einem Ort:

* **Termine mit ihren Tools:** Bei jedem kommenden Termin mit Zusage die Knöpfe der verknüpften Tools (Zeitplan,
  Sitzplatz, Wichteln, Infos, Ticker) - dieselben signierten Sprünge wie auf der Seite des Termins.
* **Aus anderen Tools:** Ein neuer Vertrag in suite-kit, „Übersicht für Teilnehmende“: rsvp-app fragt jedes Tool, dem
  die Person zugestimmt hat, mit einer Ed25519-signierten Anfrage (eigener `typ`, `sub` = die paarweise Kennung dieses
  Tools, kurz gültig, mit dem Schlüssel aus der Discovery geprüft - kein neues Secret). Das Tool antwortet mit einer
  kurzen Liste (Titel, Link, Stand), etwa „Silvester-Hütte: du bekommst 23,40 €“. Nur lesen, nur Titel und Zahlen,
  keine Personen. Ohne Antwort bleibt der Abschnitt leer.
* **Abgrenzung:** keine gemeinsame Datenbank, kein Schreiben über die Übersicht (Leitprinzipien 1 und 2), nur Tools mit
  Zustimmung der Person. Q13 („Was steht an?“ für die Verwaltung) kann denselben Vertrag später nutzen.

### Q16: Anmeldung für Apps

*Besprochen 2026-12-14, aufgenommen 2026-12-24.* **Stand: offen.** Voraussetzung für N19 und die Redaktion in N18.
Das Muster gibt es seit 2026-12-29 in Konto für die App N17 (`konto/app/lib/app-login.ts`), aber nur zum Lesen der Übersicht.

**Problem:** Verwaltungskonten der Tools kennen nur Cookie-Sitzungen im Browser, eine native App kann sich nicht anmelden.

**Idee:** Baustein in suite-kit: Anmeldung im System-Browser, die App bekommt danach ein eigenes, widerrufbares Token je
Gerät (nur als Hash gespeichert, wie `GuestApiToken` in rsvp-app). Danach möglich: Widgets für andere Tools (nächster
Programmpunkt, nächste Buchung, Rest-Budget).

### Q17: Meine Links zuschicken

*Aufgenommen 2026-12-24.* **Stand: umgesetzt am 2026-12-24** in rsvp-app, Wichteln, Schichten, Termine
und Seating.

**Problem:** Gäste ohne Konto kommen nur über den persönlichen Link aus einer Mail zurück und finden ihn oft nicht mehr.
Wichteln und Schichten schicken ihn auf Anfrage noch einmal, aber nur je Veranstaltung.

**Idee:** Auf der Startseite jedes Tools mit persönlichen Links: E-Mail-Adresse eingeben, eine Mail mit allen eigenen,
noch aktuellen Links dieses Tools bekommen. Funktioniert in jedem Tool allein.

**Regeln:** Immer dieselbe Antwort, egal ob es die Adresse gibt; Bot-Schutz und Begrenzung je Adresse und IP.

**Umsetzung:** Formular `my-links-form` auf der Startseite (rsvp-app auch unter „Mein Konto“ vor der Anmeldung), nur
sichtbar mit SMTP und Link-Schlüssel. Gesucht und verschickt wird erst nach der Antwort (`after()`), Links werden nicht
erneuert, Unbestätigtes fehlt. Zeitplan, Startseite, Inventur, Haushaltsbuch und Ticker haben keine persönlichen
Gästelinks per Mail. Im Abstimmungstool geht es nicht: Von Stimmlinks liegt nur der Hash vor, ein neuer Link würde den
alten ungültig machen; ihn stellt weiterhin die Verwaltung der Abstimmung aus.

### Q18: Anmelden mit Code per Mail

*Aufgenommen 2026-12-24.* **Stand: umgesetzt am 2026-12-24** im neuen Tool Konto (N20), Baustein in suite-kit v0.23.0.
Für Gästekonten in rsvp-app wirkt es mit dem Umzug (N20, Phase 2).

**Problem:** „Mein Konto“ verlangt ein eigenes Passwort und eine Bestätigung per Mail, bevor es etwas nützt.

**Idee:** Sechsstelliger, kurz gültiger Code per Mail statt Passwort; das Passwort bleibt freiwillig. Der Code belegt
zugleich die Adresse, ein Konto kann so nebenbei bei der ersten Zusage entstehen. Prüfung als Baustein in suite-kit,
damit andere Tools ihn auch allein nutzen können. Löst einen Teil der Anmeldung für N17; Passkeys (Q9) passen dazu.

**Regeln:** Code nur als Hash speichern, wenige Versuche, einmal verwendbar.

### Q19: Kalender-Abo

*Aufgenommen 2026-12-24.* **Stand: umgesetzt am 2026-12-30** in Konto, einrichten geht auch in der Android-App (ab 1.5).

**Umgesetzt:** Ein Link in Konto für alle verbundenen Tools statt je Tool einer, weil Konto die Einträge ohnehin abfragt. Wer kein
Konto hat, bekommt weiter die einzelnen Kalenderdateien. Einzelheiten im README von Konto, Erzeuger in `suite-kit/web`
(`buildCalendar`, v0.27.0).

**Problem:** Kalenderdateien gibt es nur einzeln, spätere Änderungen kommen nicht im eigenen Kalender an.

**Idee:** Geheime, widerrufbare Abo-Adresse mit allen eigenen Terminen (rsvp-app) bzw. Schichten, die der Kalender
selbst regelmäßig abruft. Je Tool für sich nutzbar.

### Q20: Antwort ohne Anmeldung in „Mein Konto“ speichern

*Aufgenommen 2026-12-26.* **Stand: umgesetzt am 2026-12-26** in rsvp-app.

**Problem:** Wer erst antwortet und sich danach anmeldet, findet die Antwort nicht in „Mein Konto“.

**Umsetzung:** Knopf zum Speichern auf der Seite des Termins (persönlicher Link, die Erfolgsseite führt hin) und unter
„Mein Konto“ für Antworten mit der bestätigten Adresse des Kontos; in Konto ein Hinweis in der Übersicht.

**Regeln:** Nie von selbst nach Adresse zuordnen (AUDIT-2026-11, R-01): Wer eine fremde Adresse eintippt, behielte
seinen Link und läse das Profil. Nach dem Speichern gelten die Adresse des Kontos und ein neuer Link.

### Q21: Offene Abstimmungen in „Mein Konto“

*Aufgenommen 2026-12-30.* **Stand: umgesetzt am 2026-12-30** in rsvp-app und im Abstimmungstool.

**Problem:** Abstimmungen zu einem Termin standen nur auf dessen Seite, die Übersicht in Konto und der App zeigte sie nicht.

**Umsetzung:** rsvp-app fragt für zugesagte Termine beim Abstimmungstool nach, ob noch abgestimmt werden kann und ob die Person
schon hat (`poll-status`), und zeigt eine offene Aufgabe und einen Knopf am Termin. Konto und App blieben unverändert.

**Bewusst nicht:** eine eigene Übersicht des Abstimmungstools. Es wüsste nur von Abstimmungen „nur mit Konto“, an denen jemand
schon teilgenommen hat, nicht, wer noch fehlt.
