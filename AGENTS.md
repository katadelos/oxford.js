# oxford.js

Reconstruct the place at any point from **1897 through 1914**, inclusive. Maps, photographs, directories and other sources from throughout this period are equally valid. An exact 1897 match is unnecessary. Where the evidence shows changes within the period, choose a coherent date for the site and note it alongside the model. A connected, walkable street establishes coverage. Historical and visual fidelity require evidence for each recognisable frontage.

## Start with the evidence

1. Read the [Oxford research guide](research_material/README.md) for dated maps, photo collections, directories, building records and worked examples. Search the place, street and neighbours in `src/` for existing survey points and source notes. Skip the generated `src/data/` and packed HTML when searching.
2. Locate the plot on the [1876 town plans](https://www.oxfordshirehistory.org.uk/public/maps/oxford_OS500_map.htm) and the viewer’s **OS map**. Compare revisions across and around the period. The bundled 25-inch mosaic includes later changes. Preserve street bends, width changes, offsets, entrances, courts and passages.
3. Match a dated image to a sightline, verify the street numbering and check the occupier against a directory. Use Earth, Street View and Environment Agency LiDAR to measure surviving fabric. Check for later alterations before carrying any modern detail into the model.
4. Put concise source references and material uncertainties beside the model. Give the sheet, plate, page or archive ID and the date where available. Report which sources and views you actually examined and what remains approximate. A comparison link alone does not establish that the image was inspected.

## Measure with the Earth tile extractor

Run from the project root. See [setup and dependencies](README.md#earth-references). The extractor fetches live 3D tiles and renders a labelled orthographic image. Keep reference images outside the project.

```sh
python3 tools/earth.py --help
python3 tools/earth.py --at 333 323 --span 100 --level 20 --views 0:90 90:30 270:30 -o /tmp/carfax.png
python3 tools/earth.py "Radcliffe Camera" --span 80 --above 15 --level 21 --views 0:90 90:30 -o /tmp/radcliffe.png
```

- Aim at the building. `--at a b` takes **metres east and south** from E451000 N206500. Carfax at `333 323` is E451333 N206177. Use the survey grid before rotation into Three.js. Named targets are listed in `--help`.
- Each `heading:pitch` looks clockwise from north with pitch measured above the horizontal. `0:90` is north-up, `90:30` looks east from the west. Request up to eight views together to share downloads. Inspect the resulting image.
- `--span` is the width in metres. Use the plan for widths and setbacks. Ticks in an oblique measure the image plane, so confirm heights against LiDAR. `--above` raises the aim point above local ground. `--size W H` sets pixels per view.
- Start at level 20 for a block. Narrow the span before trying 21–22 for a frontage. If the tile limit is exceeded, lower `--level` or reduce the span or number of views. A larger output image alone cannot reveal finer geometry.

## Edit the scene

- Follow `src/app.js` to the owning district, college, university or Union module. Check the south and west assemblers in `src/districts/`. Use relative static imports ending in `.js` and the bare name `three`.
- Convert survey `(a,b)` to world `(x,z)` with `world` in `src/survey/southRoads.js`. Use `grid` for the inverse. Sample `heightAt(x,z)` in `src/landscape/terrain.js` for ground. World height zero corresponds to 64 m elevation.
- Give each straight range a surveyed origin, bearing and level. Use `site` or `placed` in `src/core/` for one rigid transform across the shell, ornaments, signs, footprints, collisions and shadows. Never warp masonry to a displacement field. Split at bends and grade foundations and paths where they meet.
- For a street frontage, `run` in `src/districts/central/highSouthStone.js` takes endpoints left to right as seen from outside. The front is local z = 0 and the rear is at negative z. Use pitched planes and triangular gable ends. Omit hidden stacks of boxes beneath roofs.
- Model the evidenced silhouette, bay spacing, materials, windows, inscriptions and shop use. Generic rows, repeated trades and distant massing remain provisional. Mark conjecture and avoid invented tenants.
- Register roads through `src/survey/plan.js`. Trace footprints so `src/survey/plotscape.js` can exclude infill. Check `free` and `elevation` in `src/app.js` for walking, bridge decks and boundaries. Keep gateways passable. Follow the nearest viewpoint list and its conversion in `places` before adding a view.

## Pavements and pedestrian clearance

- For new work and alterations, trace both dotted kerbs on the OS sheet independently of the building fronts. Check where each line continues through bends and junctions. On Broad Street the carriageway widens while the pavements follow the frontages. Keep open forecourts, private setbacks and carriageway distinct. Note inferred edges where lettering or later revisions obscure them.
- Use `profiledStreet` in `src/survey/streetProfile.js` for changing widths. Each row gives easting, southing, carriageway width between kerbs, then left and right footway widths including the 0.19 m kerb, looking along the line. Share junction coordinates with side streets. Let the profile drive paving and walking routes. Register hand-laid flags with `recordFlag` and keep their walking lines aligned.
- Check walls, gates, bays, shop displays and railings at body height against the footprints and collision geometry. Correct the frontage, kerb or both according to the evidence. Check walkers in both directions, including groups passing at pinch points and spreading across wider flags.
- Run `node tools/lint-pavements.cjs > /tmp/oxford-pavements.json` before and after changes (see README for setup). Review the affected stretch and adjacent junctions in `?lint=pavements` by survey coordinates. Scores prioritise inspection. Check centre contacts and the 23 cm shoulder clearance even when a score drops.

## Check and package scene changes

Run `make dev` and open [Carfax](http://127.0.0.1:8000/#carfax) or the relevant viewpoint in a WebGL 2 browser.

1. Press **M** and select **Top view**. Blend the OS sheet into the scene, then inspect at 100% with the model hidden. **Plot outlines** shows red footprints, blue road and path centres, and green kerbs for profiled streets. Toggle it off to restore the blend. **Contours** marks five-metre intervals.
2. Match the reference views from above and at pedestrian height. Inspect light, material scale, shop display depth, street furniture and sightlines. Select **Walk**, drag to look and use WASD to cross joins into adjacent districts. Check thresholds, collisions and changes of grade.
3. Run `make build` and open `dist/index.html` directly to check the changed area offline. Check the GitHub Pages build at [dist/pages/](http://127.0.0.1:8000/dist/pages/) with `make dev` running. Both builds use the root `index.html` and source modules. Keep `dist/` out of version control. Regenerate survey data only when its inputs change, following the [README](README.md#optional-survey-preparation). Keep temporary outputs outside the project.
