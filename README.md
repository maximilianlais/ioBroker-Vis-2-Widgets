# ioBroker VIS 2 Widgets

Ein gemeinsamer ioBroker-Adapter für mehrere VIS-2-Widgets:

- Rollladen
- Thermostat
- Messwert
- Lichtschalter

## Installation

Installiere den Adapter über GitHub:

```text
https://github.com/maximilianlais/ioBroker-Vis-2-Widgets
```

Nach der Installation VIS 2 neu laden. Die Widget-Sets stehen anschließend im VIS-2-Editor zur Verfügung.

## Enthaltene Widget-Sets

| Widget-Set | Widget | Datenpunkte |
| --- | --- | --- |
| `vis-2-widgets-shutter` | Rollladen | Auf, Stopp, Ab und Position |
| `vis-2-widgets-thermostat` | Thermostat | Soll-, Isttemperatur und optionaler SQL-Verlauf |
| `vis-2-widgets-messwert` | Messwert | Datenpunkt und optionaler SQL-Verlauf |
| `lichtschalter` | Relativer Lichtschalter | Schreibbarer boolescher Datenpunkt |

## Lokale Entwicklung

```sh
npm ci
npm run build
npm test
```

Der Build installiert die Abhängigkeiten jedes Widget-Projekts, baut alle vier Widget-Sets und legt die Ausgaben unter `widgets/` ab.
