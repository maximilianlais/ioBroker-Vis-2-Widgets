# Messwert-Widget für ioBroker vis-2

Das Widget zeigt einen aktuellen Datenpunkt ohne Trend im Hintergrund. Ein Klick bzw. Enter oder Leertaste öffnet den Verlauf aus einer ausgewählten SQL-Instanz.

## Installation

Voraussetzungen: Node.js 22 oder neuer, vis-2 und ein installierter SQL-Adapter. In ioBroker unter **Adapter → Installation aus eigener URL** die GitHub-URL `https://github.com/maximilianlais/ioBroker.vis-2-widgets-messwert` auswählen. Danach vis-2 neu laden.

Im vis-2-Editor das Widget **Messwert** hinzufügen. Datenpunkt und SQL-Instanz auswählen; die Aufzeichnung des Datenpunkts muss in dieser SQL-Instanz aktiviert sein. Die Zugriffsrechte des vis-Benutzers müssen das Lesen des Datenpunkts und des Verlaufs erlauben.

Titel, Schriftgröße, Schriftart, Farbe und Schriftstil lassen sich getrennt für Titel und Wert einstellen. Die Wertposition wird relativ zur Widgetgröße in Prozent angegeben. Optional können Einheit und Nachkommastellen festgelegt werden. Die allgemeinen vis-2-Stile steuern den Hintergrund und Rahmen des Widgets.

Breite und Höhe des Popups sind im Editor einstellbar. Das Verlaufspopup folgt dem aktiven vis-2-Theme und bietet Zeitspannen von 1, 6, 12 und 24 Stunden sowie 3, 7 und 30 Tagen. Mit dem Mausrad lässt sich der Zeitraum zoomen; durch Ziehen im Diagramm kann der sichtbare Zeitraum verschoben werden. Beim Bewegen über das Diagramm wird der nächste Messpunkt mit Zeit und Wert hervorgehoben. Fehlende Daten und Ladefehler werden im Popup angezeigt.

## Entwicklung

`npm ci` installiert die Abhängigkeiten und erstellt das Widget-Paket; `npm run build` baut es erneut, `npm test` prüft die Verlaufsberechnung. Das Paket wird nach `widgets/vis-2-widgets-messwert` gebaut.