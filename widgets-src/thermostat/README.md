# ioBroker.vis-2-widgets-thermostat

Rundes Thermostat-Widget für ioBroker **vis-2**.

- **Widget**: Zeigt die Isttemperatur über der Solltemperatur an. Die zugehörigen ioBroker-Datenpunkte, Einheit und Nachkommastellen sind auswählbar. Schriftgrößen und Farben sind einstellbar; Fettschrift lässt sich für Titel, Ist- und Solltemperatur getrennt aktivieren.
- **Titel**: Optional, mit einstellbarer Schriftgröße, horizontaler Ausrichtung und Position ober- oder unterhalb der Temperaturen. Der Titel erscheint auch in beiden Popups.
- **Antippen**: Öffnet ein Popup mit halbkreisförmiger Anzeige (kalt = Minimum, heiß = Maximum). Das linke bzw. rechte Drittel senkt bzw. erhöht die Temperatur; der Halbkreis dient nur zur Anzeige. Minimum, Maximum, Schrittweite, Farben des Halbkreises, Popup-Breite und -Höhe sowie Schriftfarbe sind einstellbar. Plus und Minus lassen sich innerhalb ihrer jeweiligen Touchfläche waagerecht und senkrecht positionieren; die Touchflächen bleiben unverändert. Ohne eigene Popup-Schriftfarbe verwenden die Temperaturwerte die Farben des Widgets.
- **Langes Drücken** (Dauer einstellbar): Öffnet einen interaktiven Verlauf der Isttemperatur mit wählbaren Zeiträumen, Verschieben durch Ziehen, Zoom per Mausrad und Werten unter dem Mauszeiger. Breite, Höhe, Schriftgröße und Schriftfarbe des Verlaufspopups sind unabhängig vom Temperatur-Popup einstellbar. Das Diagramm ist eine eigenständige Umsetzung und nicht die VIS-2-Standardkomponente.

Das Verlaufspopup ist an das [Messwert-Widget](https://github.com/maximilianlais/ioBroker.vis-2-widgets-messwert) angeglichen (MIT-Lizenz, Copyright 2026 maximilianlais).

Der Verlauf liest den Datenpunkt der Isttemperatur aus dem SQL-Adapter. Aktiviere dafür die SQL-Protokollierung für diesen Datenpunkt in ioBroker. Das Widget wählt automatisch eine aktivierte `sql.N`-Instanz aus und bevorzugt die Standard-Verlaufsinstanz des Systems, falls diese eine SQL-Instanz ist. Alternativ kann eine Instanz unter **Trend → SQL-Instanz** eingetragen werden. Es gibt keinen Rückgriff auf einen Live-Puffer oder andere Verlaufsadapter. SQL-Fehler und fehlende Konfiguration werden im Popup angezeigt.

## Erstellen

```
npm run npm     # Abhängigkeiten installieren
npm run build   # erstellt widgets/vis-2-widgets-thermostat
```

Das Paket als ioBroker-Adapter installieren (`vis-2` ab Version 2.20) und anschließend das Widget „Thermostat (rund)“ aus dem Widget-Set „Thermostat“ hinzufügen. Bei der Installation von GitHub muss der Adaptername angegeben werden, da der Repository-Name abweicht:

```
iobroker url 'https://github.com/maximilianlais/ioBroker_Thermostat_Widget' vis-2-widgets-thermostat
```
