# Neon Radar

![Neon Radar banner](docs/banner.svg)

Real streets from OpenStreetMap, drawn like the pause map of an open-world game.

Live at https://neonradar.vercel.app

![Munich with a route and the legend](docs/screenshots/map.jpg)

![Munich old town in 3D](docs/screenshots/3d.jpg)

Click a blip or right-click the map to set a waypoint and get a route. Search finds any address or
place. There is a day and a night map, 3D buildings, terrain shading, label language switching, and
an optional fog of war that clears where the player has been. The camera button turns the current
view into a share card.

Unofficial fan project, not affiliated with Rockstar Games.

## Data

- Map tiles: OpenFreeMap, built from OpenStreetMap
- Search: Photon
- Routes: FOSSGIS OSRM
- Terrain: Mapzen terrain tiles on AWS

Search text, route points and the map center go to these services. Settings, the player position
and explored areas stay in the browser's local storage.

## Run it

Needs Node 22 or later.

```bash
npm install
npm run dev
```

`npm run build` writes a static site to `dist/`, and `scripts/check` runs the type checker and
linters. Design notes are in `docs/design.md`.

## Limits

Blips show from street-level zoom and thin out in busy areas. Photon and FOSSGIS are free shared
servers meant for light use.
