# ioBroker.vis-2-widgets-thermostat

Round thermostat widget for ioBroker **vis-2**.

- **Widget**: shows actual temperature above target temperature. Font sizes and colors are configurable; bold can be enabled separately for the title, actual temperature and target temperature.
- **Title**: optional, with configurable font size, horizontal alignment and placement above or below the temperatures. It also appears in both popups.
- **Tap**: popup with a half-circle gauge (cold = min, hot = max). Minus on the left, plus on the right; the arc can also be dragged. Step size and popup width/height are configurable.
- **Long press** (duration configurable): opens an interactive trend of the actual temperature, with selectable periods, drag-to-pan, mouse-wheel zoom and values under the pointer. The chart is an independent implementation, not the VIS-2 standard component.

The trend reads the actual-temperature state from the SQL adapter. Enable SQL logging for that state in ioBroker. The widget automatically selects an enabled `sql.N` instance (preferring the system default if it is SQL), or you can enter one explicitly in **Trend → SQL instance**. No live-buffer or other history-adapter fallback is used. SQL errors and missing configuration are shown in the popup.

## Build

```
npm run npm     # install dependencies
npm run build   # creates widgets/vis-2-widgets-thermostat
```

Install the package as an ioBroker adapter (`vis-2` >= 2.20), then add the widget "Thermostat (round)" from the "Thermostat" widget set. When installing from GitHub, specify the adapter name because the repository name differs:

```
iobroker url 'https://github.com/maximilianlais/ioBroker_Thermostat_Widget' vis-2-widgets-thermostat
```
