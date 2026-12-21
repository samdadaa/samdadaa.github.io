# Samer Dadah — Portfolio

Persönliche Entwicklermarke und Produktportfolio: **Business Central. Business Processes. Thoughtful Software.**
TypeScript, SVG und CSS ohne Framework und ohne externe Abhängigkeiten zur Laufzeit.

## Was die Seite enthält

- `/` Startseite mit Prozessband und interaktiver Produktbühne (Animation je Produkt)
- `/business-central` und `/business-central/<produkt>`: Lesewerk, Projektwerk, WorkHub, BC Scenario Factory, AL Agentura, OPOS Match, Stammdaten Import Framework, Rolewerk, Startwerk, Prozesswerk – jeweils mit Logo, Slogan, Problem, Lösung, Mehrwert, Prozessanimation und Screenshots
- Produktseiten können einen Button zur Web-App haben (`app` in `src/products.ts`): Prozesswerk startet unter `https://samdadaa.github.io/Prozesswerk/`. Die App liegt in einem eigenen Repository mit eigenem Pages-Deployment und wird hier nur verlinkt (kein iFrame, kein Quellcode-Duplikat).
- `/projects` und `/projects/<slug>`: weitere Projekte (Berufsalltag, eigene SaaS-Produkte)
- `/expertise`, `/about`, `/contact`
- Hell-/Dunkelmodus (System-Voreinstellung, speicherbar, Screenshots mit Dunkelvariante wo vorhanden)

## Redesign (Dezember 2026)

- **Design:** offene Abschnitte, Haarlinien statt Karten, Fluent-nahe Neutraltöne mit Business-Central-Teal, Systemschriften plus Serif-Akzent.
- **Business Flow Motion** (`src/flow.ts`): gemeinsame Animationssprache – ein Raster, eine Prozessschiene mit vier Schritten, gezeichnete Linien, Datenpunkte mit konstanter Geschwindigkeit, Quadrate für Objekte, Rauten für Prüfungen, eine Akzentfarbe je Produkt. 16 Szenen (9 Produkte, 7 weitere Projekte). Szenen laufen nur im sichtbaren Bereich; mit `prefers-reduced-motion` zeigen sie ihren fertigen Endzustand.
- **Inhalte:** Produktdaten in `src/products.ts` (aus den Produkt-READMEs, ohne technische Interna und ohne Leistungsversprechen); Projekte in `src/content.ts`.
- **SEO:** je Route eigene statische HTML-Datei mit Titel, Beschreibung, Canonical und Open Graph; `sitemap.xml`, `robots.txt`, JSON-LD (Person).
- **Medien:** Logos und Screenshots liegen optimiert unter `public/assets/products/`. Aufgenommen wurden nur Aufnahmen mit synthetischen Daten. Für AL Agentura liegt eine animierte Anleitung (APNG) vor: die Webview-Oberfläche der Version 2.2.0 mit Beispieldaten, in Chrome gerendert.
- Entfernt: externes Icon-CDN, Kartenraster, Projektfilter, alte Projekt-Illustrationen (`project-motion.ts`).

## Technik

GitHub Pages kann TypeScript nicht direkt im Browser ausführen. Deshalb wird der Quellcode aus `src/*.ts` beim Build zu JavaScript kompiliert. Eine minimale HTML-Shell bleibt technisch notwendig, enthält aber keine Portfolio-Inhalte oder Bootstrap-Markup.

```bash
npm install
npm run dev
```

Build:

```bash
npm run build
```

Das fertige statische Ergebnis liegt danach in `dist/`.

## Deployment auf `samdadaa.github.io`

1. Inhalt dieses Projekts in das Repository `samdadaa/samdadaa.github.io` übernehmen.
2. Commit + Push auf `main`.
3. In GitHub unter **Settings → Pages → Build and deployment** als Source **GitHub Actions** auswählen.
4. Der Workflow `.github/workflows/deploy.yml` baut und veröffentlicht die Seite automatisch.

Da es sich um ein User-Pages-Repository handelt, verwendet die Seite absolute Pfade ab `/`.

## Inhalte ändern

Die zentralen Projektdaten, Skill-Gruppen, Berufserfahrung und Links liegen in:

- `src/content.ts`
- `src/main.ts` für Seitenaufbau und Interaktionen
- `src/styles.css` für das Design, `src/dayra.css` für die FloDay/Dayra-Animation
- `src/products.ts` und `src/flow.ts` für Produkte und Animationen

Profilbild und PDF liegen unter `public/`.

## Kontaktformular

GitHub Pages stellt keinen eigenen Mail-Server bereit. Das Formular verarbeitet daher keine Daten auf einem Backend, sondern öffnet beim Absenden einen vorbefüllten E-Mail-Entwurf an `samdadada8@gmail.com`. Zusätzlich gibt es eine Copy-to-Clipboard-Funktion. So funktioniert die Kontaktaufnahme ohne API-Key, Datenbank oder Server.

Falls später ein echtes serverloses Formular gewünscht ist, kann ein Dienst wie Formspree/Web3Forms oder eine eigene Serverless Function ergänzt werden.

## Brand-Icons

Die Marken-Icons werden zur Laufzeit von `cdn.simpleicons.org` geladen. Falls ein Icon oder die CDN-Verbindung nicht verfügbar ist, zeigt die Seite automatisch einen textbasierten Fallback.

## FloDay / Dayra

Die Projektkarten und `/projects/floday-dayra` verwenden eine CSS-Animation, adaptiert aus `DayraLiveStage.tsx` und den zugehörigen Styles der FloDay-Website. Das Markup liegt in `src/dayra.ts`, die Styles in `src/styles.css`. Die Darstellung benötigt keine zusätzlichen Pakete oder Medien und respektiert `prefers-reduced-motion`.

Alle weiteren Projekte besitzen eigene animierte SVG-Prozessillustrationen in `src/project-motion.ts`: Wasserwirtschaft, CRM/ERP-Synchronisation, Belegabläufe, Zeiterfassung, Datenmapping, Commerce und API-Validierung. Sie erscheinen in den Projektkarten (auch auf der Homepage für ausgewählte Projekte) und groß auf der jeweiligen Detailseite. Die Illustrationen zeigen abstrakte Abläufe ohne Kunden- oder Live-Daten und unterstützen reduzierte Bewegung.

## Designsystem „Fluent Geometry · Intelligent Motion“

- **Tokens**: `src/styles.css` (Abschnitt 1) – Farben, Typografie (Segoe UI Variable bzw. Systemschrift), Abstände, Glas-, Licht- und Schattenmaterial, getrennte Hell-/Dunkelwerte.
- **Fluent Business Motion**: `src/flow.ts` – freistehende SVG-Szenen aus isometrischen Glasobjekten und Lichtimpulsen (SMIL, ein 12-s-Zyklus). Keine Container oder Flächen; pausiert außerhalb des Sichtbereichs; bei `prefers-reduced-motion` wird der Ergebniszustand statisch gezeigt. Neue Szene = Eintrag in `sce`.
- **Hero**: Porträt mit Produktlinsen (`orbit()` in `src/main.ts`), Lichtbahnen aus `orbitLines()`.
- **Screenshots** sind vergrößerbar (`<dialog>`-Lightbox) und einheitlich gerahmt.
- Frühere Dayra-Animation bleibt in `src/dayra.ts` / `src/dayra.css` erhalten und wird auf der FloDay-Seite verwendet.
