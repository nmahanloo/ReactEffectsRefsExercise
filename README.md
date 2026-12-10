# React Effects and Refs Exercise

Install with `npm install`, then run `npm run dev`. Open the local URL printed by Vite.

Draw card draws once. Start drawing draws every second; Stop drawing clears the interval. Shuffle deck restores the existing deck and clears the displayed cards. An already-started draw may finish after Stop is pressed. The API requires internet access.

The manual draw button remains available at zero cards so an attempted draw displays the required alert. Automatic drawing stops and alerts on the next tick after the final card. Requests are serialized to avoid overlapping draws and shuffles.
