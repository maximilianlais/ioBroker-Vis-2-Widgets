# ioBroker.vis-2-widgets-thermostat

Round thermostat widget for ioBroker **vis-2**.

- **Widget**: shows target and actual temperature only (font size and color configurable).
- **Tap**: popup with a half-circle gauge (cold = min, hot = max). Minus on the left, plus on the right; the arc can also be dragged. Step size and popup width/height are configurable.
- **Long press** (duration configurable): popup with the trend of the actual temperature. Uses the history adapter if the state has history enabled, otherwise the values received since the page was loaded.

## Build

```
npm run npm     # install dependencies
npm run build   # creates widgets/vis-2-widgets-thermostat
```

Install the package as an ioBroker adapter (`vis-2` >= 2.20), then add the widget "Thermostat (round)" from the "Thermostat" widget set.
