# 🚲 Bohnen-Bike 3D (Cartoon Edition)

Ein physikbasiertes **Third-Person-3D-Browserspiel** im knalligen **Cartoon-/Toon-Shading-Stil** (Three.js & Vanilla JavaScript) — inklusive der klassischen **2D-Retrostil-Version**!

🎮 **Direkt spielen (GitHub Pages):**
* **3D-Version (Standard):** `index.html` → [andrenewtown74-ui.github.io/beans-bike](https://andrenewtown74-ui.github.io/beans-bike/)
* **Klassische 2D-Version:** `index2d.html` → direkt im Hauptmenü umschaltbar

---

## 🌟 Spielbeschreibung
Steuere die kleine weiße **Bohne** mit buntem Schulranzen, rundem Wackel-Popo und überlangen **Schlapper-Armen** auf einem gestreckten Kult-Fahrrad durch **10 verrückte 3D-Welten**:

1. **Wald** — Grüne Wiesen, Häuser, Autos, Wespen, Vögel & Rampen
2. **Schnee** — Hügelige Winterpiste, Schneefall, Eisblöcke & Pistenraupen
3. **Mond** — Niedrige Schwerkraft, Sternenhimmel mit Erde, Mond-Rover & schräg einschlagende Feuer-Meteoriten, die glühende Krater sprengen
4. **Dschungel** — Tropischer Regen, Lianenbrücken, Affen & Safari-Jeeps
5. **Höhle** — Dunkler Felstunnel mit Scheinwerfer-Kegel, Schlamm, Fledermäusen, Tunnelbohrern & Lava-Abgründen
6. **Paris** — Sonnenuntergang mit Eiffelturm, Kopfsteinpflaster, Pariser Taxis, Ubers, Radlern, E-Rollern & rutschigem Taubendreck
7. **Strand** — Wellige Dünen, Palmen, bunte Sonnenschirme, Sandburgen, Rettungstürme, Leuchtturm & Segelboote, Strand-Buggys, Eiswagen, Riesen-Krabben, Wasserbälle, Pelikane & Hai-Lagunen mit Holz-Rampen
8. **Stadion** — Flutlicht-Fußballstadion mit jubelnden Tribünen-Fans, Fußbällen, Stürmern, Torwarten & befahrbaren Toren
9. **Vulkan-Insel** — Ausbrechende Vulkane, glühende Lava-Gräben, Monster-Trucks, Feuerbälle, Stunt-Rampen & Vulkan-Phönixe (*Soundtrack: Overtime Rush*)
10. **Regenbogen-Wolkenstraße (Finale)** — Schwebende 6-Farben-Regenbogen-Piste hoch über Wolkeninseln, riesige 3D-Regenbogenbögen, UFOs, goldene Bonus-Ringe & Sternschnuppen!

---

## 🔥 Kernmechaniken (3D Cartoon Edition)
* **Cartoon-/Toon-Shading mit Comic-Konturen:** Abgestufte Cel-Shading-Materialien, schwarze Outlines, dynamisches Licht & echter 3D-Fahrradscheinwerfer für Mond und Höhle.
* **Kult-Fahrrad & Schlapper-Arme:** Überlanges Fahrrad mit gelben Pedalen direkt unter dem Sattel, buntem breitem Schulranzen, rhythmischem Popo-Wackeln und 10-Segment-Gummi-Armen, die beim Lenken, Springen, Jubeln und beim Sturz wild durch die Luft fliegen.
* **Dynamische Kamera (4 Perspektiven) & Matrix Bullet-Time:** Beim Beschleunigen zieht die Bohne von der Kamera weg, beim Bremsen rückt sie maximal nah heran. Per `C` umschaltbar zwischen **Verfolger**, **Schräg-Seite (3/4-Ansicht)**, **Übersicht** und **Action**. Bei besonders spektakulären Stunts (Dach-Supersprung, Mega-Rampe, Flug-Tor/Ring-Stunt oder Luft-Kombo) schwenkt die Kamera in geschmeidiger **Matrix-Zeitlupe** samt Kino-Balken und Bass-Whoosh im Bogen um die schwebende Bohne!
* **Lebendiger Einbahnstraßen-Verkehr & gleiche Physikgesetze für alle:**
  * Fahrzeuge rasen überwiegend **von hinten** heran (mit blinkender Rückspiegel-Spurwarnung am unteren Rand & Hupe), geben plötzlich Gas oder bremsen mit aufleuchtenden Bremslichtern und wechseln mit Blinker abrupt die Spur.
  * Vereinzelte **Geisterfahrer** brettern in die falsche Richtung!
  * **Dach-Supersprung:** Ein geschickter Sprung auf das gelbe Dach eines Fahrzeugs lässt das Fahrrad heile und katapultiert dich mit `+100` Punkten hoch in die Luft.
  * **Zerstörung mit 3D-Fetzen & Überschlag:** Krachen Fahrzeuge ineinander oder in Hindernisse/Krater/Lava — oder rasen zu schnell über eine Rampe mit **Überschlag** — zerlegt es sie in fliegende 3D-Karosserie-Fetzen und hüpfende Räder.
* **Tiere fangen & Kombos:** Berührte Tiere verwandeln sich in aufsteigende 3D-Seifenblasen mit Kombo-Bonuspunkten.
* **Audio, Highscore & Lightning Arcade:** Individueller Soundtrack pro Level, Web-Audio-Synthese, globale **Top-20-Bestenliste** via Google Firebase Cloud Firestore sowie optionale **Lightning Arcade** (Pott & Spenden in Sats).

---

## 🎮 Steuerung

### Desktop (Tastatur — 3D-Version)
* **`A` / `D`** oder **`←` / `→`**: Lenken
* **`W` / `S`** oder **`↑` / `↓`**: Beschleunigen / Bremsen
* **`Leertaste`** (oder **`N` / `M`**): Springen
* **`2× Leertaste`** (Doppel-Space) oder **`Shift`**: **Stunt-Wheelie** (Vorderrad hoch + Tempo- & Punkte-Bonus!)
* **`C`**: Kamera wechseln (`Verfolger` / `Schräg-Seite` / `Übersicht` / `Action`)
* **`L`**: Scheinwerfer an/aus · **`P`**: Pause
* **`1` bis `9` / `0`**: Entwickler-Levelsprung direkt ins gewünschte Level (`0` = Level 10 Regenbogen)

### Smartphone & Tablet (Direkt-Touch auf dem Display)
Das Spiel erkennt Touch-Geräte automatisch (inkl. Hochformat-Weitwinkel und kompaktem Handy-HUD — ganz ohne überladene Buttons):
* **Linke / Rechte Displayhälfte halten:** Nach links bzw. rechts lenken.
* **Weiter oben halten (obere Displayhälfte):** Schnell fahren / Gas (links oben = schnell + links, rechts oben = schnell + rechts, Mitte oben = Vollgas geradeaus).
* **Unten Mitte halten:** Bremsen.
* **Linke + Rechte Seite gleichzeitig antippen/halten:** **Stunt-Wheelie** (Vorderrad hoch!)
* **Kurzes Tippen:** **Springen!**
* **Vollbild auf dem iPhone:** Seite in Safari öffnen → **Teilen (`□↑`)** → **„Zum Home-Bildschirm“** → über das App-Icon randlos im Vollbild starten.

### Klassische 2D-Version (`index2d.html`)
* **Alle 10 Welten** (inkl. aufgewertetem Dschungel, Kristall-Höhle, Beach-Party-Strand, Vulkan-Insel & Regenbogen-Wolkenstraße!).
* **Tastatur:** `A`/`D` oder Pfeiltasten (Bremsen/Gas), `N` (Hinterrad springen), `M` (Vorderrad springen), `1`–`9` & `0` (Level-Sprung 1–10).
* **Touch:** Direkt auf Vorder-/Hinterrad tippen und ziehen.

---

## 💻 Lokal starten / Projektstruktur
Das Projekt benötigt **keinen Build-Step** und läuft direkt statisch auf GitHub Pages oder lokal im Browser:
* **3D-Dateien:** `index.html`, `style3d.css`, `engine3d.js`, `models3d.js`, `levels3d.js`, `game3d.js`, `manifest.json`
* **2D-Dateien:** `index2d.html`, `style.css`, `config.js`, `physics.js`, `render.js`, `game.js`
* **Gemeinsame Module & Assets:** `audio.js`, `lightning.js`, `level1.json`–`level8.json`, `design_level_1.json`–`design_level_8.json`, `*.mp3`, `werbung.png`

---

## 👥 Credits
* **Bohne:** kiwilu
* **Spielidee:** newtown
* **Musik:** newtown → Gemini
* **Code (2D & 3D Cartoon Edition):** newtown → Gemini
* **Datenbank:** Google Firebase Firestore
