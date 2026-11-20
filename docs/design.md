# Design notes

## Look

The palette is measured from the IGN GTA 6 interactive map (ign.com/maps/gta-6/leonida, 2026-11-20): natural
land in teal green, built-up areas in blue grey, deep teal water with a lighter band along the shore, pale
sand, and thin flat light roads without casings. Labels are sparse: uppercase city and district names,
road names only from zoom 17. The night palette darkens the same hues. The first version used bright
colors, white cased roads and dense labels, which read as a modern phone map rather than a game map.

The shore band is a blurred `line` on the water polygons, offset inward, because the tiles carry no depth
data. The route fades out near the player and the player arrow sits in a thin circle, as in the GTA VI
trailers. Icons, fonts and logos are original; the project uses no game assets.

## Blip mapping

`src/blips.ts` maps blips to OpenMapTiles `poi` values. The values were taken from decoded zoom 14 tiles
over Berlin, Munich, Cologne and Hamburg on 2026-11-20, not from raw OSM tags: the tiles store
`fitness_centre` rarely, so the gym blip also matches `sports_centre`; `station` is shared with
`aerialway`, so the train blip also checks `class=railway`. Busy types (restaurants, cafes, bakeries, ice
cream, ATMs, EV charging, doctors, bike rental, hotels) are marked `dense` and start hidden, because
they outnumber everything else and hide the rarer blips. Kiosks and convenience stores are not mapped.

Blips start at zoom 14 with an `icon-padding` that shrinks as the map zooms in, and `symbol-sort-key`
uses the tile `rank` so more important places win collisions.

## MapLibre setup

- MapLibre 6 loads its worker from a path next to its main module. Vite moves the main module into its
  dependency cache, so `src/main.tsx` passes the worker file URL with `setWorkerUrl`.
- `maplibre-gl.css` sets `position: relative` on the map element without a cascade layer, which beats
  Tailwind utilities. The map element sits inside an absolutely positioned wrapper for that reason.
- Theme changes reapply paint properties from `buildStyle` instead of calling `setStyle`, so the route,
  player and waypoint sources and the blip images stay in place.

## Fog of war

Explored areas are stored as grid cells of 0.003 degrees (about 330 m) in local storage. Each reveal adds
the cells within 450 m of the position. The fog is one `MultiPolygon`: the world rectangle minus the union
of 400 m circles around the cell centers, computed with `polygon-clipping`. A blurred line on the same
source softens the edge. The fog sits under the route, player and blips, so a waypoint in unexplored
land stays visible.

## Textures and terrain

Land and water textures are 256 px tileable value-noise images generated in `src/textures.ts` in the
palette colors. MapLibre does not ask the missing-image resolver for `background-pattern`, so all four
patterns are added on `load`; the resolver covers fill patterns requested earlier. Hillshade uses the
Terrarium tiles at a low exaggeration with shadow and highlight colors from the palette. Buildings are
`fill-extrusion` from `render_height`, so they rise when the map is tilted and look flat from above.

## Services

OpenFreeMap, Photon and FOSSGIS OSRM all send `access-control-allow-origin: *` (checked 2026-11-20), so
the page calls them directly with no server of its own. Nominatim was not used because its usage policy
forbids autocomplete queries.
