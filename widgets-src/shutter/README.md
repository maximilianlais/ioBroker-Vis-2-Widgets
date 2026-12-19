# Rollladen-Widget für ioBroker VIS 2

Das Widget stellt die Tasten **Auf** und **Ab** sowie eine vertikale
Positionsanzeige als Prozentwert und Füllstand bereit. Die Anzeige ist bei 0 %
vollständig gefüllt und bei 100 % oben leer. Ein kurzer Druck auf eine Taste sendet den
jeweiligen Befehl. Ein Langdruck auf das Widget öffnet ein Detailfenster mit
einer Rollladen-Visualisierung, der Position und den Tasten **Auf**, **Stopp**
und **Ab**. Die Visualisierung lässt sich antippen oder ziehen, um eine
Zielposition einzustellen – ein separater Schieberegler ist nicht nötig.

## 1. Voraussetzungen

- ioBroker VIS 2 ab Version 2.20
- Für den lokalen Build: Node.js ab Version 22.19
- Für die Auf-, Stopp- und Ab-Befehle: Datenpunkte, die den Wert `true`
  akzeptieren
- Für die Positionsanzeige: ein numerischer Positions- oder
  Rückmeldedatenpunkt

Prüfe in der Dokumentation deines Rollladen-Adapters, welche Datenpunkte für
die Befehle und die Position vorgesehen sind.

## 2. Widget in ioBroker installieren

1. Öffne **ioBroker Admin** und gehe zu **Adapter**.
2. Öffne die Installation eines benutzerdefinierten Adapters über eine
   GitHub-URL.
3. Gib `https://github.com/maximilianlais/Iobroker-widget` ein und installiere
   den Adapter.
4. Starte VIS 2 neu und lade den VIS-2-Editor erneut.
5. Öffne eine VIS-2-Ansicht und füge aus dem Widget-Set **Shutter** das Widget
   **Shutter** hinzu.

Beim Installieren wird das Widget gebaut und als VIS-2-Widget-Set bereitgestellt.

## 3. Widget und Datenpunkte konfigurieren

Wähle das Widget im Editor aus und öffne seine Einstellungen:

| Einstellung | Zweck |
| --- | --- |
| **Name** | Eigener Titel. Ist das Feld leer, erscheint der übersetzte Standardname. |
| **Breite des Namens**, **Höhe des Namens** | Optionale Maße des Titelbereichs, zum Beispiel `120px` oder `80%`. |
| **Schriftgröße des Namens** | Optionale Schriftgröße des Titels, zum Beispiel `18px`. |
| **Breite der Auf-Taste**, **Höhe der Auf-Taste** | Optionale Maße der Auf-Taste auf dem Widget, zum Beispiel `60px` und `40px`. |
| **Breite der Ab-Taste**, **Höhe der Ab-Taste** | Optionale Maße der Ab-Taste auf dem Widget, unabhängig von der Auf-Taste. |
| **Breite der Positionsanzeige**, **Höhe der Positionsanzeige** | Optionale Maße der Anzeige auf dem Widget, zum Beispiel `80px` und `40px`. |
| **Datenpunkt für Auf** | Schreibbarer Befehlsdatenpunkt zum Öffnen. |
| **Datenpunkt für Stopp** | Optionaler schreibbarer Befehlsdatenpunkt zum Anhalten. |
| **Datenpunkt für Ab** | Schreibbarer Befehlsdatenpunkt zum Schließen. |
| **Datenpunkt für Position** | Schreibbarer numerischer Zielpositionswert. Tippen oder Ziehen auf die Rollladen-Visualisierung schreibt die gewünschte Position hierhin. |
| **Datenpunkt für Positionsrückmeldung** | Optionaler Messwert des Rollladens. Wenn gesetzt, wird dieser für die Anzeige statt des Positionsdatenpunkts verwendet. |
| **Minimale Position**, **Maximale Position** | Wertebereich des numerischen Positionsdatenpunkts. Standard: 0 bis 100. |
| **Positionsskala umkehren** | Aktivieren, wenn die Zahlenrichtung deines Geräts umgekehrt ist. |
| **Langdruckdauer (ms)** | Wie lange eine Kachel gedrückt werden muss, um die Details zu öffnen. Standard: 700 ms. |
| **Breite des Detailfensters**, **Höhe des Detailfensters** | Maße des Detailfensters, zum Beispiel `560px` oder `80%`. |

Die drei Befehlstasten sind deaktiviert, solange ihr jeweiliger Datenpunkt fehlt.
Die Befehle senden `true`. Das Widget wandelt die Auf-/Stopp-/Ab-Befehle nicht in
Positionswerte um; Geräte mit anderen Befehlsformaten benötigen passende
Datenpunkte oder eine Adapter-Konfiguration.

Die Positionsanzeige zeigt den Öffnungsgrad an und erwartet einen Zahlenwert
innerhalb des konfigurierten Bereichs. Ohne gültigen Positions- oder Rückmeldewert wird `--`
angezeigt. Eine Zielposition kann per Tippen/Ziehen auf der Visualisierung oder
per Tastatur (Pfeiltasten, Pos1/Ende) eingestellt werden. Dafür muss ein
schreibbarer **Datenpunkt für Position** konfiguriert sein; bei abweichender
Skalierung werden Minimum, Maximum und die umgekehrte Skala berücksichtigt.

## 4. Bedienung testen

1. Speichere die VIS-2-Ansicht und öffne sie im Laufzeitmodus.
2. Tippe kurz auf **Auf** oder **Ab** und prüfe, ob der passende Befehl
   ausgelöst wird. Prüfe **Stopp** im Detailfenster.
3. Halte eine konfigurierte Taste länger als die eingestellte Dauer gedrückt.
   Das Detailfenster sollte erscheinen, ohne dabei den kurzen Befehl auszulösen.
4. Prüfe, ob Lamellenbild und Prozentwert der Position deines Rollladens
   entsprechen. Korrigiere bei Bedarf Minimum, Maximum oder die umgekehrte
   Skala.
5. Schließe das Fenster mit **×**, durch Drücken von **Escape** oder durch einen
   Klick auf den abgedunkelten Hintergrund.

Teste die Bedienung zunächst mit einem unkritischen Rollladen und stelle sicher,
dass die ausgewählten Datenpunkte tatsächlich die gewünschten Befehle ausführen.

## Lokale Entwicklung

Im Verzeichnis des Repositorys:

```sh
npm ci
npm run build
```

`npm ci` installiert die festgelegten Abhängigkeiten; das Paket baut das Widget
beim Installieren automatisch. `npm run build` startet den Build erneut. Die
generierten Dateien liegen unter
`widgets/vis-2-widgets-shutter/` und werden nicht eingecheckt.

Der Haupteinstieg des Widgets ist
[`src/ShutterWidget.js`](src/ShutterWidget.js). Dort befinden sich
Widget-Einstellungen, Druck-/Langdruckbehandlung und Detailfenster.
[`src/translations.js`](src/translations.js) enthält die deutschen und
englischen Beschriftungen.
