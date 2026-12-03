# Nadiyah & Ildaris — Wedding Card

A simple, elegant one-page wedding invitation (งานวะลีมะฮฺ, 9 January 2027).

- **Envelope open animation**: tap the wax seal → the flap opens → the card slides out and settles in the center, with falling petals
- **Details on scroll**: date and live countdown, families, venue with QR and Google Maps, theme colours
- **Add to calendar** (.ics), mobile-first, respects `prefers-reduced-motion`

## Run locally
```bash
python3 -m http.server 5173
```
Then open http://localhost:5173

## Files
- `index.html`, `style.css`, `script.js`: static site, no build step
- `assets/card.jpg`: the card artwork, exported from the original PDF
- `assets/qr.png`: the map QR code
