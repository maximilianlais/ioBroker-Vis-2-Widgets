# ioBroker Lichtschalter

Ein VIS-2-Widget für einen Lichtschalter im Stil der relativen Standard-Widgets.

## Verwendung

1. Installiere den Adapter `iobroker-lichtschalter` in ioBroker und starte VIS 2 neu.
2. Ziehe das Widget **Relativer Lichtschalter** in dein VIS-2-Projekt.
3. Wähle eine schreibbare boolesche Datenpunkt-ID aus.
4. Passe Texte, Farben und die Positionen sowie Größen der Schaltfläche und beider Texte in den Widget-Eigenschaften an.

Die gesamte Schaltfläche leuchtet im eingeschalteten Zustand in der konfigurierten Farbe. Die Schaltfläche und die Texte lassen sich innerhalb des Widgets über Prozentwerte positionieren; Textgrößen werden in Pixeln angegeben. Schreibgeschützte Widgets zeigen den Zustand an, ohne ihn zu ändern.

## Entwicklung

- `npm test` führt die Tests für die Zustands- und Umschaltlogik aus.
- `npm run check` prüft die TypeScript-Dateien.
- `npm run build` erstellt das VIS-2-Widget unter `widgets/iobroker-lichtschalter/`.

Nach dem Build wird der Adapter wie üblich über ioBroker installiert oder veröffentlicht.
