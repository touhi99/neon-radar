# Neon Radar

A real-world street map in the style of an open-world game pause map. Places from OpenStreetMap
show as colored blips, search jumps to any address or place, and a waypoint draws a fading pink
route from the player arrow. Fog of war covers the map until the player has been there; terrain
shading, 3D buildings and English or local labels work worldwide. The camera button makes a
1080×1350 share card of the current view. Installable from a phone browser via Add to Home Screen. Unofficial fan project, not affiliated with Rockstar Games.

## How it works

| Part | Source |
| --- | --- |
| Map tiles | OpenFreeMap vector tiles (OpenMapTiles schema), drawn by MapLibre GL with a custom day and night style |
| Blips | The `poi` and `aerodrome_label` layers of the same tiles, matched by `class` and `subclass` |
| Search | Photon (`photon.komoot.io`), biased to the map center |
| Routes | FOSSGIS OSRM (`routing.openstreetmap.de`), car, bike and foot profiles |
| Terrain shading | Mapzen terrain tiles on AWS (`elevation-tiles-prod`, Terrarium encoding) |

Blip icons are drawn in `src/blips.ts`. The map style is generated in `src/style.ts`.
Reasons behind the setup are in `docs/design.md`.

## What it reads and sends

Map tiles and fonts come from OpenFreeMap; elevation tiles come from AWS. Search text, the map center and, for a share card, the center point (reverse lookup of the
district name) go to Photon. Route start and
end points go to the FOSSGIS routing server. Theme, legend filters, player position and the last view
are kept in the browser's local storage. On first open, and from the location button, the page asks
the browser for the device position and uses it to place the player arrow. While the page is open
with location allowed, it keeps reading the position to clear fog; explored areas are stored in local
storage as a list of grid cells.

## Requirements

- Node 22 or later

## Usage

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # static files in dist/; vercel.json holds the headers and content policy
scripts/check      # tsc, oxlint, docs and comment lint
```

| Action | How |
| --- | --- |
| Set a waypoint | Click or tap a blip; right-click or long-press anywhere |
| Share card | Camera button; Save image, or Share on phones |
| Move the player | Pick a place, then Start here; or the location button |
| Day or night map | Sun and moon button; the first visit picks by local time |
| Hide blip types | Toggles in the legend |
| 3D buildings | 3D button; right-drag rotates and tilts |
| Fog of war | Cloud button, off by default; areas within about 500 m of each position the player reaches are cleared, and tracking continues while it is off |
| Label language | LOC or EN button; EN uses `name:en`, then `name:latin` |

## Limits

Blips appear from zoom 14 and are thinned by collision, so dense areas show a subset. The public
Photon and FOSSGIS services are shared community servers meant for light use.
