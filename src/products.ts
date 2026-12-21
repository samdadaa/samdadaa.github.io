// Business-Central-Produkte. Inhalte stammen aus den Produktdokumentationen;
// bewusst ohne technische Implementierungsdetails und ohne Leistungsversprechen.

export type Shot = {
  src: string
  /** Optionale Variante für den dunklen Modus. */
  srcDark?: string
  alt: string
  caption: string
  w: number
  h: number
}

export type Product = {
  slug: string
  name: string
  /** Einzeiler: Was ist das? */
  tagline: string
  slogan: string
  logo: string
  /** Logo-Variante für den dunklen Modus (falls das Original dunkle Schrift hat). */
  logoDark?: string
  /** Hintergrund der Logo-Fläche; Standard ist helles Papier. */
  logoPlate?: 'dark'
  problem: string
  solution: string
  value: Array<{ title: string; text: string }>
  steps: Array<{ title: string; text: string }>
  audience: string
  status: string
  facts: Array<[string, string]>
  shots: Shot[]
  /** Direkter Zugang zur Web-App (gut sichtbarer Button im Kopf der Produktseite). */
  app?: { label: string; url: string }
  link?: { label: string; url: string }
  store?: { label: string; url: string }
  /** Kurzer Satz für Übersichten. */
  teaser: string
  description: string
}

const base = '/assets/products'

export const products: Product[] = [
  {
    slug: 'lesewerk',
    name: 'Lesewerk',
    tagline: 'Eingangsrechnungen für Business Central',
    slogan: 'Die Rechnung liest sich selbst. Sie entscheiden.',
    logo: `${base}/lesewerk/logo.png`,
    teaser: 'Belege erkennen, zuordnen und als Einkaufsbeleg vorbereiten – ohne Vorlagen und ohne automatische Buchung.',
    description: 'Lesewerk erkennt Eingangsrechnungen vorlagenfrei, ordnet Kreditor und Positionen zu und bereitet Einkaufsbelege in Business Central vor – gebucht wird nie automatisch.',
    problem: 'Eingangsrechnungen kommen als PDF, Scan, Foto oder XML. Jede einzelne muss zu einem Einkaufsbeleg werden: Kreditor finden, Positionen Artikeln oder Sachkonten zuordnen, Beträge und Steuern prüfen, Bestellung und Wareneingang abgleichen. Das ist Handarbeit, die sich täglich wiederholt – und bei jedem Lieferanten mit neuem Layout von vorn beginnt.',
    solution: 'Lesewerk übernimmt die Vorarbeit direkt in Business Central. Es erkennt Belege ohne lieferantenspezifische Vorlagen, schlägt Kreditor, Positionen und Beträge vor und lernt aus jeder Zuordnung, die Sie bestätigen. Am Ende steht ein regulärer Einkaufsbeleg. Gebucht wird nie automatisch.',
    value: [
      { title: 'Keine Vorlagen pflegen', text: 'Die Erkennung arbeitet vorlagenfrei und kommt auch mit unbekannten Layouts zurecht. Feld-Mappings oder Erkennungsregeln müssen nicht eingerichtet werden.' },
      { title: 'Das System lernt mit', text: 'Bestätigte Zuordnungen werden gemerkt und beim nächsten Beleg wiederverwendet – kreditorenübergreifend und positionsbezogen.' },
      { title: 'Standard bleibt Standard', text: 'Ergebnis ist ein regulärer Einkaufsbeleg. Validierung und Buchung laufen über die Business-Central-Standardprozesse.' },
      { title: 'KI nur, wenn Sie wollen', text: 'Der gesamte Weg vom Beleg zum Einkaufsbeleg funktioniert auch mit ausgeschalteter KI. Die Texterkennung läuft lokal im Browser, externe OCR-Dienste gibt es nicht.' },
      { title: 'E-Rechnung inklusive', text: 'ZUGFeRD, Factur-X und XRechnung werden gelesen. Widersprechen sich XML und PDF, landet der Beleg zur Prüfung bei Ihnen.' },
    ],
    steps: [
      { title: 'Eingang', text: 'Belege per Upload oder Drag-and-drop als PDF, Scan, Bild oder XML in den Belegpool legen.' },
      { title: 'Erkennung', text: 'Die lokale Texterkennung liest Kopf, Positionen, Steuern und Zahlungsdaten.' },
      { title: 'Zuordnung', text: 'Kreditor und Positionen werden zugeordnet, Unsicheres wird markiert.' },
      { title: 'Prüfen', text: 'Sie prüfen im selben Arbeitsbereich und erstellen den Einkaufsbeleg.' },
    ],
    audience: 'Kreditorenbuchhaltung und Einkauf',
    status: 'Version 1.0.0.61 · Zielplattform Business Central 29.1 · Deutsch und Englisch',
    facts: [['Plattform', 'Business Central 29.1'], ['Sprachen', 'Deutsch, Englisch'], ['Buchung', 'nie automatisch'], ['KI', 'optional']],
    shots: [
      { src: `${base}/lesewerk/pool.jpg`, srcDark: `${base}/lesewerk/pool-dark.jpg`, alt: 'Belegpool in Business Central mit Statusfilter, Fortschrittsanzeige und Dokumentvorschau', caption: 'Der Belegpool: Status, Fortschritt über alle Stufen und die Vorschau neben der Liste.', w: 1600, h: 904 },
      { src: `${base}/lesewerk/abgleich.jpg`, alt: 'Belegeditor mit erkanntem Kreditor, Bestellung, Beträgen und der Rechnung als Vorschau', caption: 'Erkannte Werte links, Originalrechnung rechts. Gezeigt wird ein synthetischer Testbeleg.', w: 1600, h: 904 },
    ],
  },
  {
    slug: 'projektwerk',
    name: 'Projektwerk',
    tagline: 'Projektarbeitsplatz für Business Central',
    slogan: 'Projekte führen, ohne Business Central zu verlassen.',
    logo: `${base}/projektwerk/logo.png`,
    teaser: 'Portfolio, Zeitplan, Aufgaben und Finanzen eines Projekts in einer Oberfläche – auf den Daten des Standards.',
    description: 'Projektwerk ist ein integrierter Projektarbeitsplatz für Business Central: Portfolio, Pipeline, Zeitplan, Aufgaben, Ressourcen und Finanzen in einer Oberfläche.',
    problem: 'Projektdaten verteilen sich auf Aufgabenlisten, Tabellen und Postenlisten. Wer wissen will, ob ein Projekt bei Terminen und Budget im Plan liegt, trägt die Antwort aus mehreren Stellen zusammen. Und Projektleiter arbeiten oft in Werkzeugen neben dem ERP.',
    solution: 'Projektwerk ist ein integrierter Arbeitsplatz für Projekte in Business Central. Portfolio, Pipeline, Zeitplan, Aufgaben, Ressourcen und Finanzen laufen in einer Oberfläche zusammen. Business Central bleibt das führende System: Kosten, Erlöse, Einkauf, Verkauf und Zeiten kommen aus dem Standard, eine zweite Datenhaltung entsteht nicht.',
    value: [
      { title: 'Ein Cockpit pro Projekt', text: 'Fortschritt, Budgetverbrauch, Fakturierung und Handlungsbedarf auf einen Blick – mit nachvollziehbaren Warnungen statt Bauchgefühl.' },
      { title: 'Viele Sichten, ein Datenbestand', text: 'Portfolio, Kanban-Pipeline, Liste, Gantt, Kalender, Aufgabenboard und Ressourcenansicht arbeiten auf denselben Projektdaten.' },
      { title: 'Direkt am Beleg', text: 'Kosten, Erlöse, Einkauf, Verkauf und Zeiten basieren auf dem Standard. Von der Projektansicht führt der Weg zum Originalbeleg.' },
      { title: 'Für den Alltag gebaut', text: 'Hell und Dunkel, Vollbild, Projektfarben, Filter, Exporte und eine integrierte Hilfe. Keine externen Dienste, keine KI-Pflicht.' },
    ],
    steps: [
      { title: 'Planen', text: 'Projekte, Phasen und Meilensteine in Portfolio und Pipeline anlegen.' },
      { title: 'Aufgaben', text: 'Aufgaben, Checklisten und Beteiligte den Projekten zuordnen.' },
      { title: 'Zeitplan', text: 'Gantt, Roadmap und Kalender zeigen Abhängigkeiten und Termine.' },
      { title: 'Fortschritt', text: 'Budget, Fakturierung und Warnungen zeigen, wo ein Projekt Aufmerksamkeit braucht.' },
    ],
    audience: 'Projektleitung, Controlling und Geschäftsführung',
    status: 'In Entwicklung · Funktionsumfang umgesetzt, die Abnahme der neuesten Funktionen in Business Central steht noch aus',
    facts: [['Plattform', 'Business Central'], ['Datenhaltung', 'Standard, keine zweite'], ['Darstellung', 'Hell und Dunkel'], ['KI', 'keine Pflicht']],
    shots: [
      { src: `${base}/projektwerk/portfolio.jpg`, srcDark: `${base}/projektwerk/portfolio-dark.jpg`, alt: 'Portfolio-Übersicht in Projektwerk mit Projektzustand, Handlungsbedarf und Kosten- und Erlösdiagramm', caption: 'Das Portfolio: Zustand aller Projekte und der Handlungsbedarf zuerst. Beispieldaten.', w: 1600, h: 1000 },
      { src: `${base}/projektwerk/uebersicht.jpg`, alt: 'Projektcockpit mit Fortschritt, Budgetverbrauch, Fakturierung und Handlungsbedarf', caption: 'Das Projektcockpit: Zeit, Aufgaben, Budget und Fakturierung nebeneinander. Beispieldaten.', w: 1600, h: 1000 },
    ],
  },
  {
    slug: 'workhub',
    name: 'WorkHub',
    tagline: 'Kundenarbeitsplatz für Business Central',
    slogan: 'Wie steht es um diesen Kunden? Eine Antwort statt fünf Seiten.',
    logo: `${base}/workhub/logo.png`,
    teaser: 'Belege, Forderungen und Lieferstatus eines Kunden in einem Arbeitsbereich – nur lesend, mit Weg zum Originalbeleg.',
    description: 'WorkHub zeigt Kunden, Belege, Forderungen und Lieferstatus in einem Arbeitsbereich in Business Central – nur lesend, mit direktem Weg zum Originalbeleg.',
    problem: 'Wer wissen will, was mit einem Kunden los ist, öffnet Debitorenkarte, Postenliste, Verkaufsaufträge, Lieferungen und Analysen – und setzt das Bild im Kopf zusammen. Überfälliges, verspätete Aufträge und offene Genehmigungen fallen erst auf, wenn jemand gezielt danach filtert.',
    solution: 'WorkHub liest die vorhandenen Business-Central-Daten und ordnet sie nach dem, was jetzt Handlung braucht. Die Übersicht priorisiert Überfälliges, Verspätetes und offene Genehmigungen. Kunde 360 zeigt Belege, Saldo und Kreditauslastung in einem Arbeitsbereich – mit einem Klick zum Originalbeleg.',
    value: [
      { title: 'Handlungsbedarf zuerst', text: 'Überfällige Rechnungen, verspätete Aufträge und offene Genehmigungen erscheinen als Arbeitsliste, ohne dass jemand danach filtern muss.' },
      { title: 'Jede Zahl führt zur Liste', text: 'Kennzahlen und Diagramme öffnen genau die Posten, aus denen sie berechnet werden. Gerechnet wird serverseitig in Business Central.' },
      { title: 'Verändert nichts', text: 'WorkHub ändert keinen Standardbeleg, bucht nichts, gleicht nichts aus und gibt nichts frei. Es gelten die Berechtigungen des jeweiligen Benutzers.' },
      { title: 'Belegfluss sichtbar', text: 'Von Angebot über Auftrag, Lieferung und Rechnung bis zur Zahlung – nur mit belegbaren Referenzen, Lücken werden transparent markiert.' },
      { title: 'Persönlich einstellbar', text: 'Dashboard- oder Arbeitsmodus, Spalten, Favoriten, Hell und Dunkel, Deutsch und Englisch – pro Benutzer gespeichert.' },
    ],
    steps: [
      { title: 'Kunde', text: 'Ein Kunde wird gewählt, ein Arbeitsbereich öffnet sich.' },
      { title: 'Belege', text: 'Angebote, Aufträge, Lieferungen, Rechnungen, Zahlungen und Mahnungen erscheinen zusammen.' },
      { title: 'Bedarf', text: 'Saldo, Überfälliges und Kreditauslastung zeigen, wo etwas offen ist.' },
      { title: 'Original', text: 'Ein Klick führt zum Originalbeleg in Business Central.' },
    ],
    audience: 'Vertriebsinnendienst, Debitorenbuchhaltung, Logistik und Geschäftsführung',
    status: 'Funktionen umgesetzt · Prüfung mit realen Datenmengen in einer Sandbox steht noch aus',
    facts: [['Plattform', 'Business Central 28.0'], ['Zugriff', 'nur lesend'], ['Sprachen', 'Deutsch, Englisch'], ['Externe Dienste', 'keine']],
    shots: [
      { src: `${base}/workhub/overview.jpg`, alt: 'WorkHub-Übersicht mit Kennzahlen, Umsatzverlauf, Forderungsstruktur und priorisierter Arbeitsliste', caption: 'Die Übersicht: Kennzahlen oben, darunter die Arbeitsliste nach Dringlichkeit. Beispieldaten.', w: 1600, h: 859 },
      { src: `${base}/workhub/kunde360.jpg`, alt: 'Kunde 360 mit Kundenliste und den zugehörigen Belegen', caption: 'Kunde 360: Kundenliste oben, die zugehörigen Belege direkt darunter.', w: 1600, h: 859 },
      { src: `${base}/workhub/forderungen.jpg`, alt: 'Forderungsansicht mit Fälligkeitsstruktur und Risikodebitoren', caption: 'Forderungen: Fälligkeitsstruktur, Risikodebitoren und kommende Fälligkeiten.', w: 1600, h: 859 },
    ],
  },
  {
    slug: 'bc-scenario-factory',
    name: 'BC Scenario Factory',
    tagline: 'Zusammenhängende Testdaten für Business Central',
    slogan: 'Demodaten, die zusammenpassen.',
    logo: `${base}/bcsf/logo.png`,
    teaser: 'Partner, Artikel, Belege und Zahlungen, die fachlich aufeinander aufbauen – gebucht über die Standardbuchung, nur in der Sandbox.',
    description: 'BC Scenario Factory erzeugt in einer Sandbox-Firma zusammenhängende Stammdaten und Geschäftsvorgänge für Demo, Schulung und Test – gebucht über die Standardbuchung.',
    problem: 'Demo-, Schulungs- und Testumgebungen brauchen mehr als viele gleichförmige Datensätze. Wenn Kunden, Artikel, Belege und Zahlungen fachlich nicht zusammenhängen, taugt die Umgebung weder zum Vorführen noch zum Testen.',
    solution: 'BC Scenario Factory erzeugt in einer Sandbox-Firma zusammenhängende Partner, Artikel, Einkaufs- und Verkaufsbelege samt Folgeprozessen. Ein geführter Assistent führt vom Kontenplan über Branche und Größe bis zur Prozessstufe. Gebucht wird ausschließlich über die Standardbuchung von Business Central.',
    value: [
      { title: 'Zusammenhängend statt zufällig', text: 'Einkauf und Verkauf nutzen Partner und Artikel aus demselben Lauf; gebuchte Verkäufe stehen auf Wareneingängen.' },
      { title: 'Vier Prozessstufen', text: 'Stammdaten, ungebuchte Belege, gebuchte Belege und Zahlungen inklusive Teilzahlungen und offener Posten – Sie bestimmen, wie weit die Umgebung gefüllt wird.' },
      { title: 'Reproduzierbar', text: 'Seed, Zielmengen, Zeiträume und Vorlagen machen es möglich, dieselbe Umgebung erneut zu erzeugen.' },
      { title: 'Sicher im Betrieb', text: 'Umgebungs- und Mandantenprüfung, ausdrückliche Freigabe der Generierung und eine getrennte Buchungsfreigabe. Ausschließlich für Sandbox und Testbetrieb.' },
      { title: 'Läufe im Blick', text: 'Hintergrundläufe mit Pause, Wiederaufnahme und Schutz vor Doppelbuchung. Ein Dashboard zeigt den Fortschritt und führt zu den Standardlisten.' },
    ],
    steps: [
      { title: 'Stammdaten', text: 'Debitoren, Kreditoren und Artikel entstehen als gemeinsame Grundlage.' },
      { title: 'Belege', text: 'Bestellungen, Angebote und Aufträge beziehen sich auf diese Stammdaten.' },
      { title: 'Buchung', text: 'Die Standardbuchung von Business Central erzeugt gebuchte Belege.' },
      { title: 'Zahlung', text: 'Zahlungen gleichen Rechnungen aus – auch als Teilzahlung oder offener Posten.' },
    ],
    audience: 'Berater, Entwickler, Schulung und Test',
    status: 'Aktuell ist das Großhandelspaket freigegeben; weitere Branchen sind bewusst gesperrt',
    facts: [['Plattform', 'Business Central 28.0'], ['Umgebung', 'nur Sandbox'], ['Branchenpaket', 'Großhandel'], ['Lizenz', 'MIT']],
    shots: [
      { src: `${base}/bcsf/generierung.jpg`, alt: 'Dashboard der Generierung mit Gesamtfortschritt und Modulkarten', caption: 'Die Generierung: Gesamtfortschritt in einer Zeile, darunter Soll und Ist je Modul.', w: 1573, h: 810 },
      { src: `${base}/bcsf/mandanten.jpg`, alt: 'Dashboard Mandantendaten mit Kennzahlen zum Datenbestand der Firma', caption: 'Mandantendaten: der Datenbestand der Firma, jede Kennzahl öffnet die Standardliste.', w: 1573, h: 810 },
    ],
  },
  {
    slug: 'al-agentura',
    name: 'AL Agentura',
    tagline: 'Vom Ticket zum geprüften AL-Code',
    slogan: 'Ordnung, bevor der Agent anfängt.',
    logo: `${base}/agentura/logo.png`,
    teaser: 'Eine VS-Code-Erweiterung für AL-Projekte mit Coding-Agenten: Projektstruktur, Tickets, passender Kontext, Übergabe an Codex, GitHub Copilot oder Claude Code und Quality Gates – ohne eigene KI.',
    description: 'AL Agentura führt in VS Code vom Ticket zum geprüften AL-Code: Projektstruktur, Ticketverwaltung, gezielter Kontext, Übergabe an den Coding-Agenten und Quality Gates.',
    problem: 'Ein Coding-Agent arbeitet nur dann gut, wenn das Projekt ihm sagt, wohin etwas gehört, welche Regeln gelten, was die Aufgabe ist und wie das Ergebnis geprüft wird. Ohne das erklärt man in jeder Sitzung dasselbe, der Agent liest weit mehr als nötig, und es bleibt unklar, was wirklich geprüft wurde.',
    solution: 'AL Agentura legt diese Vorbereitung in Ihr AL-Projekt: Ordner, AL-Standards, Agent-Anweisungen, Ticketdatei und automatische Prüfungen – nach einer Vorschau und ohne vorhandene Dateien zu überschreiben. Tickets verwalten Sie in VS Code, AL Agentura stellt zu jedem ein passendes Kontextpaket zusammen und übergibt es an eine neue Agent-Sitzung. Danach prüfen Quality Gates die Änderung, und Sie nehmen das Ergebnis ab.',
    value: [
      { title: 'Tickets an den Agenten senden', text: 'Ticket ankreuzen und „Send to Agent“ wählen: Codex und GitHub Copilot starten selbst, bei Claude Code wird die Eingabe vorausgefüllt. Abhängigkeiten bestimmen die Reihenfolge.' },
      { title: 'Kontext passend zur Aufgabe', text: 'Das Kontextpaket nennt nur die Regeln, Dokumente, Objekte und Einstiegspunkte, die zum Ticket gehören. Mit AL Language findet es auch Aufrufer, Event-Subscriber und Tests.' },
      { title: 'Tickets in einer Markdown-Datei', text: 'Anlegen, suchen, filtern und den Fortschritt sehen – mit Checklisten für Tests und Abnahme. Widersprüche werden angezeigt, nichts wird still überschrieben.' },
      { title: 'Prüfungen, die zur Änderung passen', text: 'Quality Gates bewerten, was das Ticket geändert hat, und halten den Nachweis fest. Was nicht geprüft wurde, gilt nie als bestanden.' },
      { title: 'Sicher in Bestandsprojekten', text: 'Vorschau vor jedem Schreiben, vorhandene Dateien bleiben unverändert. Keine eigene KI, kein Konto, keine Telemetrie, Analyse lokal.' },
    ],
    steps: [
      { title: 'Projekt vorbereiten', text: 'Struktur, AL-Regeln, Agent-Anweisungen und Prüfungen werden nach einer Vorschau ergänzt.' },
      { title: 'Ticket und Kontext', text: 'Titel und Anforderungen genügen. Zum Ticket entsteht ein Kontextpaket, das Sie vorab lesen können.' },
      { title: 'An den Agenten', text: 'Codex, GitHub Copilot oder Claude Code setzt Code, Tests und Dokumentation in einer neuen Sitzung um.' },
      { title: 'Prüfen und abnehmen', text: 'Quality Gates prüfen die Änderung; den Status „Erledigt“ setzen Sie nach Ihrer Abnahme.' },
    ],
    audience: 'AL-Entwickler und Teams, die mit Coding-Agenten arbeiten',
    status: 'Version 2.2.0 · VS Code ab 1.90 · Deutsch und Englisch · MIT-Lizenz',
    facts: [['Plattform', 'VS Code ab 1.90'], ['Agenten', 'Codex, Copilot, Claude Code'], ['Telemetrie', 'keine'], ['Lizenz', 'MIT']],
    shots: [
      { src: `${base}/agentura/anleitung.png`, alt: 'Animierte Anleitung: Ticket anlegen, Tickets an den Agenten senden, Kontextpaket, Quality Gates und Abnahme in AL Agentura', caption: 'Die Oberfläche von Version 2.2.0 mit Beispieldaten: vom neuen Ticket über die Übergabe an den Agenten bis zu den Quality Gates.', w: 1200, h: 800 },
    ],
    store: { label: 'Im VS Code Marketplace installieren', url: 'https://marketplace.visualstudio.com/items?itemName=SamerDadah.al-agentura' },
    link: { label: 'Quellcode und Issues auf GitHub', url: 'https://github.com/samdadaa/al-agentura' },
  },
  {
    slug: 'opos-match',
    name: 'OPOS Match',
    tagline: 'Offene Posten ausgleichen in Business Central',
    slogan: 'Zahlung und Rechnung finden sich. Sie bestätigen.',
    logo: `${base}/opos/logo.png`,
    teaser: 'Fertige, begründete Ausgleichsvorschläge für Debitoren und Kreditoren – gebucht wird nur, was Sie auswählen.',
    description: 'OPOS Match macht begründete Ausgleichsvorschläge für offene Debitoren- und Kreditorenposten in Business Central – gebucht wird nur, was Sie bestätigen.',
    problem: 'Der Ausgleich offener Posten ist Handarbeit: Zahlung öffnen, passende Rechnung suchen, Beträge prüfen, ausgleichen – hundertfach, jeden Monat. Sammelzahlungen, Teilzahlungen und Skonto machen es mühsam und fehleranfällig.',
    solution: 'OPOS Match übernimmt das Suchen und Vergleichen. Die Analyse erzeugt für alle offenen Posten eines Kontos fertige Vorschläge – mit Begründung, Qualitätspunkten und möglichen Konflikten. Sie wählen aus und gleichen mit einem Klick aus. Gebucht wird mit dem Standardausgleich von Business Central.',
    value: [
      { title: 'Vorschläge mit Begründung', text: 'Jeder Vorschlag zeigt Methode, Qualitätspunkte und Begründung. Mehrdeutige Fälle bleiben bei „Zu prüfen“, statt geraten zu werden.' },
      { title: 'Auch komplizierte Fälle', text: 'Teilzahlungen, Skonto, Toleranzen sowie mehrere Zahlungen auf eine Rechnung und umgekehrt – für Debitoren und Kreditoren.' },
      { title: 'Nichts passiert automatisch', text: 'Vorauswahl und Buchung sind getrennt. Vor jedem Ausgleich werden Restbeträge und Sperren erneut geprüft; veraltete Vorschläge werden markiert.' },
      { title: 'Läuft im Hintergrund', text: 'Die Analyse läuft über die Jobwarteschlange mit Live-Fortschritt, währenddessen kann weitergearbeitet werden.' },
      { title: 'KI optional', text: 'Die Regeln funktionieren sofort, ohne Einrichtung und ohne externe Dienste. Für schwierige Fälle lässt sich optional ein KI-Anbieter einbinden – datensparsam und mit Kostenbegrenzung.' },
    ],
    steps: [
      { title: 'Posten', text: 'Offene Posten und Zahlungen eines Debitoren- oder Kreditorenkontos werden eingelesen.' },
      { title: 'Analyse', text: 'Referenz, Betrag, Datum und Skonto werden bewertet.' },
      { title: 'Vorschlag', text: 'Exakte Treffer, Teil- und Sammelzahlungen erscheinen mit Begründung.' },
      { title: 'Ausgleich', text: 'Sie bestätigen die Auswahl, der Standardausgleich bucht.' },
    ],
    audience: 'Debitoren- und Kreditorenbuchhaltung',
    status: 'In einer Sandbox veröffentlicht und getestet · Funktionsumfang abgenommen',
    facts: [['Plattform', 'Business Central ab 26'], ['Konten', 'Debitoren und Kreditoren'], ['Buchung', 'Standardausgleich'], ['KI', 'optional']],
    shots: [
      { src: `${base}/opos/arbeitsplatz.jpg`, alt: 'OPOS-Match-Arbeitsplatz mit Kennzahlen, Filtern und Liste der Ausgleichsvorschläge', caption: 'Der Arbeitsplatz: Kennzahlen, Filter und alle Vorschläge, unten Auswahl und Ausgleichsbetrag. Beispieldaten.', w: 1600, h: 886 },
      { src: `${base}/opos/sammelzahlung.jpg`, alt: 'Detailansicht einer Sammelzahlung mit Forderungen und Zahlungen nebeneinander', caption: 'Jeder Vorschlag ist begründet: Forderungen und Zahlungen nebeneinander, dazu Rest und Qualitätspunkte.', w: 1600, h: 886 },
    ],
  },
  {
    slug: 'stammdaten-import-framework',
    name: 'Stammdaten Import Framework',
    tagline: 'Stammdatenimport für Business Central',
    slogan: 'Aus Importchaos wird ein geführter Ablauf.',
    logo: `${base}/sif/logo.png`,
    logoDark: `${base}/sif/logo-light.png`,
    teaser: 'CSV hochladen, Spalten live zuordnen, per Probelauf prüfen, importieren – mit Rollback und Fehlerliste zum Korrigieren.',
    description: 'Das Stammdaten Import Framework führt Datenmigrationen in Business Central durch Upload, Spaltenzuordnung, Probelauf und Import – mit Rollback und korrigierbarer Fehlerliste.',
    problem: 'Eine Migration beginnt selten mit einer perfekten Datei. Spalten heißen anders, die Reihenfolge stimmt nicht, ein Datum ist falsch formatiert – und nach 20 Minuten Import kommt die Meldung „Fehler in Zeile 4.812“.',
    solution: 'Das Stammdaten Import Framework führt in fünf Schritten durch den Import: Datei hochladen, Zieltabelle bestätigen, Spalten live zuordnen, per Probelauf prüfen, ausführen. Fehler werden vor dem Schreiben gefunden, nicht danach – und eine Fehlerliste enthält Ihre Originalzeilen mit Erklärung und Lösungshinweis zum Korrigieren.',
    value: [
      { title: 'Keine starre Vorlage', text: 'Beliebige CSV- oder Excel-Dateien hochladen. SIF schlägt die Zuordnung vor, Sie bestätigen per Klick oder ignorieren Spalten.' },
      { title: 'Erst prüfen, dann schreiben', text: 'Der Probelauf nutzt denselben Importer wie der echte Import und zeigt Fehler, Dubletten und „neu / aktualisieren / überspringen“. Danach wird alles zurückgesetzt.' },
      { title: 'Alles oder nichts', text: 'Ein Fehler setzt den Direktimport vollständig zurück. Große Dateien laufen als Hintergrundjob mit Fortschritt, Checkpoints und Fortsetzen.' },
      { title: 'Wiederverwendbar', text: 'Bewährte Zuordnungen lassen sich als Profil speichern und beim nächsten Upload vorschlagen.' },
      { title: 'Ehrlich begrenzt', text: 'Kein Import in gebuchte Posten und kein Ersatz für Konfigurationspakete bei kleinen Einrichtungstabellen. Leistungswerte werden gemessen statt versprochen.' },
    ],
    steps: [
      { title: 'Upload', text: 'CSV- oder Excel-Datei hochladen, die Zieltabelle wird vorgeschlagen.' },
      { title: 'Mapping', text: 'Spalten live zuordnen oder ignorieren.' },
      { title: 'Probelauf', text: 'Fehler und Dubletten erkennen, ohne Daten zu ändern.' },
      { title: 'Import', text: 'Direkt oder als Hintergrundjob übernehmen.' },
    ],
    audience: 'Berater und Projektteams in Migrationsprojekten',
    status: 'In einer Sandbox getestet · Zieltabellen: Debitoren, Kreditoren, Artikel und Fibu-Buchblattzeilen',
    facts: [['Plattform', 'Business Central 28.0'], ['Formate', 'CSV und Excel'], ['Import', 'alles oder nichts'], ['Lizenz', 'MIT']],
    shots: [
      { src: `${base}/sif/import.jpg`, alt: 'Import-Pool mit Schrittanzeige von Upload bis Ausführen', caption: 'Der Import in fünf Schritten: Upload, Zieltabelle, Live-Mapping, Vorschau, Ausführen.', w: 1600, h: 748 },
      { src: `${base}/sif/uebersicht.jpg`, alt: 'Dashboard-Übersicht des Stammdaten Import Frameworks', caption: 'Die Übersicht: Stand der Importe, Jobs und Fehler auf einen Blick.', w: 1600, h: 748 },
    ],
  },
  {
    slug: 'rolewerk',
    name: 'Rolewerk',
    tagline: 'Geschäftsrollen für Business Central',
    slogan: 'Eine Rolle wählen. Rechte und Arbeitsplatz folgen.',
    logo: `${base}/rolewerk/logo.png`,
    teaser: 'Fachliche Rollen einmal festlegen und Benutzern je Mandant zuweisen – daraus entstehen native Berechtigungen und ein Arbeitsplatz für alle Rollen.',
    description: 'Rolewerk verbindet Berechtigungen und Arbeitsplatz in Business Central über Geschäftsrollen: Rolle zuweisen, native Berechtigungssätze vergeben, alle Rollen in einem Arbeitsplatz sehen.',
    problem: 'Die Berechtigung eines Mitarbeiters entsteht in Business Central aus einzelnen Berechtigungssätzen, das Rollencenter aus einem Profil. Wer mehrere Aufgaben hat, etwa Einkauf und Lager, braucht passende Sätze je Mandant und bekommt trotzdem nur ein Rollencenter, das zu einer der Aufgaben passt.',
    solution: 'Rolewerk verbindet beides über die Geschäftsrolle. Eine Rolle bündelt Fachmodule und deren Zugriffsstufe. Wird sie zugewiesen, vergibt Rolewerk die passenden nativen Berechtigungssätze und zeigt dem Benutzer einen Arbeitsplatz, in dem alle seine Rollen untereinander stehen. Business Central bleibt führend: keine eigene Rechteprüfung, keine zweite Benutzerverwaltung.',
    value: [
      { title: 'Eine Rolle statt vieler Sätze', text: 'Administratoren arbeiten in fachlicher Sprache. Mitgeliefert ist ein Katalog mit 65 Berufsrollen aus 25 Fachmodulen, eigene Rollen lassen sich anlegen oder kopieren.' },
      { title: 'Sichtbar und nachvollziehbar', text: 'Alle Zuweisungen stehen wie gewohnt auf der Benutzerkarte. Manuell vergebene Rechte bleiben erhalten – entfernt wird nur, was Rolewerk selbst angelegt hat.' },
      { title: 'Ein Arbeitsplatz für alle Rollen', text: 'Kennzahlen, Diagramme, offene Aufgaben und Schnellzugriff je Rolle. Der Arbeitsplatz liest nur und führt in die Standardseiten.' },
      { title: 'Kein Überraschungseffekt', text: 'Änderungen an einer benutzten Rolle wirken erst nach Vorschau und Bestätigung. In Produktion schaltet ein SUPER-Benutzer die Rechtevergabe bewusst frei.' },
      { title: 'Ehrlich begrenzt', text: 'Berechtigungen in Business Central sind additiv: Rolewerk kann Rechte geben, aber keine aus anderen Sätzen wegnehmen.' },
    ],
    steps: [
      { title: 'Rolle', text: 'Eine Standardrolle wählen oder kopieren und Module mit Zugriffsstufe festlegen.' },
      { title: 'Zuweisung', text: 'Benutzer je Mandant zuordnen, auf der Rollenkarte oder der Benutzerkarte.' },
      { title: 'Rechte', text: 'Die passenden nativen Berechtigungssätze werden vergeben.' },
      { title: 'Arbeitsplatz', text: 'Nach der Anmeldung steht für jede Rolle ein eigener Abschnitt bereit.' },
    ],
    audience: 'Administratoren, Berater und Anwender mit mehreren Aufgaben',
    status: 'Version 1.2.0.1 · ab Business Central 28.0 · Deutsch · Release und AppSource-Vorbereitung noch offen',
    facts: [['Plattform', 'Business Central ab 28.0'], ['Rechte', 'native Sätze'], ['Arbeitsplatz', 'nur lesend'], ['Externe Dienste', 'keine']],
    shots: [
      { src: `${base}/rolewerk/arbeitsplatz.jpg`, srcDark: `${base}/rolewerk/arbeitsplatz-dark.jpg`, alt: 'Rolewerk-Arbeitsplatz mit Rollen-Tabs, Kennzahlen, Umsatzverlauf, Aufträgen nach Status und offenen Aufgaben', caption: 'Der Arbeitsplatz: Rollen als Tabs, darunter Kennzahlen, Diagramme und Aufgaben. Beispieldaten.', w: 1600, h: 950 },
      { src: `${base}/rolewerk/weitere-rolle.jpg`, alt: 'Abschnitt Einkäufer mit Einkaufsvolumen, offenen Bestellungen und Bestand je Lagerort', caption: 'Jede weitere Rolle hat einen eigenen Abschnitt mit eigenen Inhalten. Beispieldaten.', w: 1600, h: 700 },
      { src: `${base}/rolewerk/rollensuche.jpg`, alt: 'Rollensuche mit Liste aller zugewiesenen Rollen', caption: 'Die Rollensuche führt direkt zur gewünschten Rolle. Beispieldaten.', w: 1600, h: 525 },
    ],
  },
  {
    slug: 'startwerk',
    name: 'Startwerk',
    tagline: 'Mandantenprüfung und Go-live-Cockpit',
    slogan: 'Vor dem Go-live wissen, was noch fehlt.',
    logo: `${base}/startwerk/logo.png`,
    teaser: 'Den Mandanten gegen Projektumfang und Stichtag prüfen, Blocker verstehen und direkt zur passenden Seite in Business Central springen.',
    description: 'Startwerk prüft einen Business-Central-Mandanten vor dem Go-live gegen Projektumfang und Stichtag, zeigt Blocker und führt zur passenden Standardseite – Standarddaten werden nur gelesen.',
    problem: 'Ob ein Mandant startklar ist, verteilt sich in Business Central auf viele Stellen: Einrichtungsseiten, Buchungsmatrizen, Nummernserien, Stammdaten, Posten, Berechtigungen und Aufgabenwarteschlange. Fehlt etwas, fällt es oft erst beim ersten Beleg auf.',
    solution: 'Startwerk prüft diese Stellen in einem Lauf und sagt, was den Start blockiert. Man wählt den Projektumfang und den Stichtag, startet die Gesamtprüfung und arbeitet die Befunde ab. Jeder Befund führt auf die Standardseite von Business Central. Startwerk selbst ändert, bucht und repariert dort nichts.',
    value: [
      { title: 'Blocker zuerst', text: 'Kritische und ungeprüfte Pflichtprüfungen verhindern „startklar“, egal wie hoch die Quote ist.' },
      { title: 'Kein falsches Grün', text: 'Fehlen Rechte, Vergleichswerte oder Prüfungen, steht dort „Ungeprüft“ oder „Nicht prüfbar“.' },
      { title: 'Nur, was zum Projekt gehört', text: '72 registrierte Prüfungen in 16 Modulen. Nicht gewählte Module und Prozesse zählen nicht.' },
      { title: 'Migration abstimmen', text: 'Anzahlen und Beträge zum Stichtag werden gegen Sollwerte geprüft, die per CSV importiert werden.' },
      { title: 'Ehrlich begrenzt', text: '„Startklar“ ist keine Abnahme. Es gilt nur für den gewählten Umfang, den Stichtag und den geprüften Datenstand.' },
    ],
    steps: [
      { title: 'Umfang', text: 'Module, Prozessvarianten und Stichtag festlegen.' },
      { title: 'Prüflauf', text: 'Die Regeln lesen den Mandanten mit den Rechten des Benutzers.' },
      { title: 'Befunde', text: 'Blocker und Warnungen führen direkt zum betroffenen Datensatz.' },
      { title: 'Startklar', text: 'In Business Central korrigieren und erneut prüfen.' },
    ],
    audience: 'Berater und technische Umsetzer',
    status: 'Version 1.0.0.0 · ab Business Central 28.0 · Deutsch · finale Produktabnahme steht noch aus',
    facts: [['Plattform', 'Business Central ab 28.0'], ['Standarddaten', 'nur lesend'], ['Bereitstellung', 'Per-Tenant-Extension'], ['Externe Dienste', 'keine']],
    shots: [
      { src: `${base}/startwerk/uebersicht.jpg`, srcDark: `${base}/startwerk/uebersicht-dark.jpg`, alt: 'Startwerk-Übersicht mit Gesamtstatus, Zählern, Handlungsbedarf und Modulkacheln', caption: 'Die Übersicht: Gesamtstatus, offene Befunde und Module. Beispieldaten.', w: 1600, h: 777 },
      { src: `${base}/startwerk/ablauf.jpg`, alt: 'Modul Finanzen mit Prozessablauf, Prüfungen des gewählten Schritts, Gesundheitsring und Datenbestand', caption: 'Der Prozess je Modul zeigt, an welchem Schritt es hängt. Beispieldaten.', w: 1600, h: 689 },
      { src: `${base}/startwerk/befund.jpg`, alt: 'Aufgeklappter Befund mit betroffenen Datensätzen und Sprung nach Business Central', caption: 'Ein Befund: Ursache, betroffene Datensätze und der Sprung nach Business Central. Beispieldaten.', w: 1600, h: 1000 },
      { src: `${base}/startwerk/abstimmung.jpg`, alt: 'Abstimmung der Beträge je Kennzahl mit CSV-Vorlage und Import', caption: 'Die Abstimmung: Beträge gegen das Altsystem. Beispieldaten.', w: 1600, h: 777 },
    ],
  },
  {
    slug: 'prozesswerk',
    name: 'Prozesswerk',
    app: { label: 'App starten', url: 'https://samdadaa.github.io/prozesswerk/' },
    tagline: 'Interaktive Prozesslandkarte für Business Central',
    slogan: 'Prozesse sehen, durchspielen, verstehen.',
    logo: `${base}/prozesswerk/logo.png`,
    teaser: 'Geschäftsprozesse als animiertes Diagramm abspielen, Entscheidungen wählen und zu jedem Schritt Beleg, Rolle und Hintergrund nachlesen.',
    description: 'Prozesswerk zeigt 52 Business-Central-Prozesse in 16 Modulen als interaktive, animierte Prozesslandkarte mit Wissensbereich zu jedem Schritt – ohne Zugriff auf Geschäftsdaten, direkt in Business Central oder im Browser.',
    problem: 'Ein Geschäftsvorfall wie „Angebot bis Zahlung“ zieht sich in Business Central über viele Seiten, Belege und Posten. Handbücher beschreiben ihn als Text, Schulungsfolien als Momentaufnahme. Wie die Schritte zusammenhängen, wo sich der Ablauf verzweigt und was ein Schritt bewirkt, bleibt abstrakt.',
    solution: 'Prozesswerk macht den Ablauf sichtbar. Jeder Prozess ist ein Diagramm aus illustrierten Schritten, das man abspielt oder anklickt. An Entscheidungen wählt man den Pfad und liest zu jedem Schritt, wer ihn ausführt, welche Seite und welcher Beleg dazugehört und was gebucht wird. Ein Wissensbereich ergänzt Hintergrund, Entscheidungshilfe, typische Fehler und Quellen. Prozesswerk liest keine Geschäftsdaten aus Business Central und schreibt nichts hinein.',
    value: [
      { title: 'Ablauf statt Textwüste', text: 'Belege und Daten wandern animiert von Schritt zu Schritt. Verzweigungen wie „getrennt oder gemeinsam fakturieren“ lassen sich wählen, die Folgen werden sofort sichtbar.' },
      { title: 'Jederzeit selbst bestimmen', text: 'Jeder Schritt ist von Anfang an anklickbar. Die Wiedergabe pausiert, der Schritt erscheint sofort; Tastaturbedienung, Hell und Dunkel sowie reduzierte Bewegung sind eingebaut.' },
      { title: 'Wissen dort, wo man es braucht', text: 'Zu jedem der 329 Schritte gibt es einen Artikel mit Hintergrund, Entscheidungshilfe, Fehlerbildern, Buchungsbeispielen und Quellen.' },
      { title: 'Inhalte sind Daten', text: 'Prozesse sind versionierte JSON-Dateien. Ein neuer Prozess braucht keine Änderung an der Oberfläche.' },
      { title: 'Ruhig im Betrieb', text: 'Kein Backend, keine Anmeldung, kein CDN, keine Telemetrie und keine KI-Laufzeitkosten. Läuft als Webseite, als Offline-Datei oder als Control Add-in in Business Central.' },
    ],
    steps: [
      { title: 'Prozess wählen', text: '52 Prozesse in 16 Modulen mit Suche und Modulfilter.' },
      { title: 'Abspielen', text: 'Der Ablauf läuft Schritt für Schritt; Pause, Zurück und Geschwindigkeit sind jederzeit möglich.' },
      { title: 'Entscheiden', text: 'An Verzweigungen den Pfad wählen und seine Folgen sehen.' },
      { title: 'Verstehen', text: 'Rolle, Seite, Beleg und Wissensartikel zum gewählten Schritt lesen.' },
    ],
    audience: 'Berater, Anwender und Trainer, die Business Central lernen oder erklären',
    status: 'Version 0.1.0 · Web-Anwendung für GitHub Pages, Offline-Datei und Business Central · Test in einer BC-Sandbox steht noch aus',
    facts: [['Prozesse', '52 in 16 Modulen'], ['BC-Daten', 'nur lesend'], ['Betrieb', 'ohne Backend und CDN'], ['Design', 'Hell und Dunkel']],
    shots: [
      { src: `${base}/prozesswerk/workflow.jpg`, srcDark: `${base}/prozesswerk/workflow-dark.jpg`, alt: 'Prozess „Angebot bis Zahlung“ mit ausgewähltem Schritt, Wiedergabesteuerung und Schrittinformationen', caption: 'Der Prozess „Angebot bis Zahlung“: Diagramm, Wiedergabe und Informationen zum gewählten Schritt.', w: 1600, h: 955 },
      { src: `${base}/prozesswerk/wissen.jpg`, srcDark: `${base}/prozesswerk/wissen-dark.jpg`, alt: 'Workflow mit geöffnetem Wissensbereich zum Schritt „Auftrag erstellen“', caption: 'Der Wissensbereich begleitet den gewählten Schritt, seine Breite ist verstellbar.', w: 1600, h: 955 },
      { src: `${base}/prozesswerk/uebersicht.jpg`, alt: 'Prozessübersicht mit Suche, Modulfilter und der Liste der Prozesse', caption: 'Die Übersicht: Suche, Modulfilter und alle Prozesse auf einen Blick.', w: 1600, h: 955 },
    ],
  },
]

export function productBySlug(slug: string): Product | undefined {
  return products.find((product) => product.slug === slug)
}
