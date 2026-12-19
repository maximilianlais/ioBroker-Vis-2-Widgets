# ioBroker Lichtschalter

Ein VIS-2-Widget für einen Lichtschalter im Stil der relativen Standard-Widgets.

## Installation

Installiere den Adapter mit explizitem Namen, damit ioBroker ihn trotz des
abweichenden Repository-Namens richtig erkennt:

```sh
iobroker url https://github.com/maximilianlais/iobroker-lichtschalter lichtschalter --host raspberrypi
```

Ersetze `raspberrypi` bei Bedarf durch den Namen deines ioBroker-Hosts.
Starte danach VIS 2 neu.

## Verwendung

1. Ziehe das Widget **Relativer Lichtschalter** in dein VIS-2-Projekt.
2. Wähle eine schreibbare boolesche Datenpunkt-ID aus.
3. Passe Texte, Farben und die Positionen sowie Größen der Schaltfläche und beider Texte in den Widget-Eigenschaften an.

Die gesamte Schaltfläche leuchtet im eingeschalteten Zustand in der konfigurierten Farbe. Die Schaltfläche und die Texte lassen sich innerhalb des Widgets über Prozentwerte positionieren; Textgrößen werden in Pixeln angegeben. Schreibgeschützte Widgets zeigen den Zustand an, ohne ihn zu ändern.

## Änderungen

### 0.1.1

- Gebautes Widget für die Installation über GitHub bereitgestellt.
- Installation mit explizitem Adapternamen dokumentiert.

### 0.1.0

- Erste Version des relativen Lichtschalter-Widgets für VIS 2.

## Entwicklung

- `npm test` führt die Tests für die Zustands- und Umschaltlogik aus.
- `npm run check` prüft die TypeScript-Dateien.
- `npm run build` erstellt das VIS-2-Widget unter `widgets/lichtschalter/`. Die erstellten Dateien müssen für die GitHub-Installation mit eingecheckt werden.

Bei jeder Veröffentlichung die Version in `package.json`, `package-lock.json` und
`io-package.json` gleich halten, die Änderungen oben dokumentieren und das Widget
neu bauen. `npm test` prüft auch die Übereinstimmung der Versionsangaben.
