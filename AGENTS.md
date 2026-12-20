# oxford.js

Reconstruct the place at any point from **1897 through 1914**, inclusive. Maps, photographs, directories and other sources from throughout this period are equally valid. An exact 1897 match is unnecessary. Where the evidence shows changes within the period, choose a coherent date for the site and note it alongside the model. A connected, walkable street establishes coverage. Historical and visual fidelity require evidence for each recognisable frontage.

## Start with the evidence

1. Read the [Oxford research guide](research_material/README.md) for dated maps, photo collections, directories, building records and worked examples. Search the place, street and neighbours in `src/` for existing survey points and source notes. Skip the generated `src/data/` and packed HTML when searching.
2. Locate the plot on the [1876 town plans](https://www.oxfordshirehistory.org.uk/public/maps/oxford_OS500_map.htm) and the viewer’s **OS map**. Compare revisions across and around the period. The bundled 25-inch mosaic includes later changes. Preserve street bends, width changes, offsets, entrances, courts and passages.
3. Match a dated image to a sightline, verify the street numbering and check the occupier against a directory. Use Earth, Street View and Environment Agency LiDAR to measure surviving fabric. Check for later alterations before carrying any modern detail into the model.
4. Put concise source references and material uncertainties beside the model. Give the sheet, plate, page or archive ID and the date where available. Report which sources and views you actually examined and what remains approximate. A comparison link alone does not establish that the image was inspected.

## Survey and iterate with the agent CLI

Run `./oxford` from this checkout. Commands print JSON. Use `--limit 3` for a short first pass and `./oxford COMMAND --help` for options. On macOS or Linux use Python 3.12+, Node 22 and Playwright Chromium. If the dependencies are missing, install them locally.

```sh
python3 -m pip install -r tools/requirements.txt
npm install --prefix .cache/oxford --no-package-lock --no-save --ignore-scripts playwright@1.66.1
PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/oxford/browsers" .cache/oxford/node_modules/.bin/playwright install --only-shell chromium
```

1. Check `./oxford work list`. For shared work use `./oxford work claim botley-south --bounds -1150 310 -980 460 --modules west/botleySouth --note "south frontages"`, then `./oxford work neighbours botley-south`. Agree shared endpoints and file ownership with adjacent agents. Claims are advisory and local to the checkout. Use `./oxford work release botley-south` when finished.
2. Start with `./oxford survey --district new-botley --limit 3` for plots, streets, water, sheets, possible omissions, cached references and scores. The New Botley window is `--bounds -1200 80 -875 525` in west, north, east, south order. Use `--at -1100 345 --radius 40` for a square with 40 m half-width. `./oxford places botley` finds viewpoint names for `--place`.
3. Use `./oxford inspect --at -1100 345 --radius 20` to find outlines and source locations. Where `buildings` lists an authored ID, use it for [measured frontages](README.md#measured-frontages). For other outlines, pass the returned index to `./oxford inspect --building INDEX` for the construction stack. Indices can change after edits. Viewpoint names are matched heuristically. Check the polygon and owner before editing.
4. Search `./oxford evidence "Botley Road" --alias "New Botley" --years 1897 1914`. The index covers source notes and research material. Repeat `--root PATH` for additional local books or directories. PDF text uses pdftotext. Add `--ocr` for scans with pdftoppm and Tesseract. Years filter mentions in excerpts. Open the original page and verify its date and sightline.
5. Run `./oxford fit --at -1100 345 --radius 60 --limit 3`. Check suggested polygons, rotations, divisions, wings and kerb candidates against the plate. Each suggested correction is evaluated separately. Verify roof sections with `./oxford measure --bounds -1104 333 -1096 363 --earth --views 0:90 90:30 -o /tmp/botley-roof`. Prefer a single outline or `--polygon` for irregular roofs. Use `--offline` to require cached data. Inspect the images for trees, neighbouring roofs and modern changes.
6. Compare `./oxford score --district new-botley --compare HEAD` and `./oxford lint --district new-botley --regressions --compare HEAD`. Use the same bounds before and after. Dice measures overlap with detected OS building ink. Missing and excess areas allow 1 m tolerance. Inspect outstanding issues with `./oxford lint --module west/botleySouth` or `./oxford lint --changed`. The latter scopes to the bounding box of changed geometry against HEAD or the supplied local revision, falling back to traced modules for unchanged geometry. Use explicit bounds for shared builders or widely separated edits. Check road gaps, water drops and bridge clearance in context, especially at gates, locks and weirs.
7. Capture matching cameras with `./oxford render --place new-botley --views street,reverse,plan,oblique,os,plots --span 120 --compare HEAD -o /tmp/botley.png`. Use `--compare earth` for plan and oblique references. Keep outputs outside the repository. Complete the interactive checks below.

### Reading the OS reference

Use `./oxford fit --bounds -68 490 46 575 --limit 3` for the Paradise Square sheet join. The atlas, `survey`, `score`, `fit` and `iterate` share map-only polygons in `.cache/oxford/references`. Changes to map inputs or extraction code refresh that cache and reset the iteration comparison. No network access is needed for normal scoring.

Grey stipple and diagonal hatching have different detectors. Check amber areas in the atlas against the original sheet before adjusting a frontage. `unresolved_m2` is excluded from both sides of the score, and `comparable_m2` excludes the surrounding 1 m margin for missing and excess area. A low score can still indicate a sheet join, lettering, an untraced structure or a difference in date. Run `python3 tools/oxnative.py` to check the registered Paradise Square crop against six independent patches of the college inset. This measures relative alignment only.

### Fast edit loop

Run `./oxford iterate --district new-botley` before the first edit and after each save. Use `--at -1100 345 --radius 60` for a smaller window. Add `--fit --limit 3` to request geometry suggestions in the same pass. Keep bounds fixed for comparable deltas. `--module west/botleySouth` follows the module's footprint extent and starts a new comparison when the extent changes.

- The first call opens a headless browser on demand. The `update` field reports `full`, `cached` or the source files rebuilt. Leave the browser running between edits. `./oxford status` lists registered builders in `parts`. Shared inputs and edits affecting central infill require a full replay.
- The delta compares against the previous successful pass for that window in this checkout, shared by all agents. Changed polygons appear as removed and added shapes with source locations and OS coverage. An outline number belongs to its own survey. A road owner marked `scope: collection` identifies the declaring array.
- `iterate` measures footprints only. Check heights, fittings, intersections and walking clearance with `score` and `lint` after each group of edits. They refresh the survey automatically. A changed route decision triggers a full rebuild. Rendered views load separately.
- Use `./oxford reload west/botleySouth` to force a builder refresh and physical checks. Use `./oxford reload` for a clean survey and `./oxford stop` when other agents are finished. Numeric queries reuse snapshots in `.cache/oxford`. Compare only trusted local revisions because the browser executes their scene code.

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
- For a street frontage, `run` in `src/architecture/range.js` takes endpoints left to right as seen from outside. The front is local z = 0 and the rear is at negative z. Use pitched planes and triangular gable ends. Omit hidden stacks of boxes beneath roofs.
- Model the evidenced silhouette, bay spacing, materials, windows, inscriptions and shop use. Generic rows, repeated trades and distant massing remain provisional. Mark conjecture and avoid invented tenants.
- Register roads through `src/survey/plan.js`. Trace footprints so `src/survey/plotscape.js` can exclude infill. Check `free` and `elevation` in `src/app.js` for walking, bridge decks and boundaries. Keep gateways passable. Follow the nearest viewpoint list and its conversion in `places` before adding a view.

## Pavements and pedestrian clearance

- For new work and alterations, trace both dotted kerbs on the OS sheet independently of the building fronts. Check where each line continues through bends and junctions. On Broad Street the carriageway widens while the pavements follow the frontages. Keep open forecourts, private setbacks and carriageway distinct. Note inferred edges where lettering or later revisions obscure them.
- Use `profiledStreet` in `src/survey/streetProfile.js` for changing widths. Each row gives easting, southing, carriageway width between kerbs, then left and right footway widths including the 0.19 m kerb, looking along the line. Share junction coordinates with side streets. Let the profile drive paving and walking routes. Register hand-laid flags with `recordFlag` and keep their walking lines aligned.
- Check walls, gates, bays, shop displays and railings at body height against the footprints and collision geometry. Correct the frontage, kerb or both according to the evidence. Check walkers in both directions, including groups passing at pinch points and spreading across wider flags.
- Run `./oxford lint --district new-botley --kind pavement --limit 50` before and after changes, substituting your area and including adjacent junctions. For the full city use `node tools/lint-pavements.cjs > /tmp/oxford-pavements.json` (see README for setup). Review the affected stretch and adjacent junctions in `?lint=pavements` by survey coordinates. Scores prioritise inspection. Check centre contacts and the 23 cm shoulder clearance even when a score drops.

## Check and package scene changes

Run `make dev` and open [Carfax](http://127.0.0.1:8000/#carfax) or the relevant viewpoint in a WebGL 2 browser.

1. Press **M** and select **Top view**. Blend the OS sheet into the scene, then inspect at 100% with the model hidden. **Plot outlines** shows red footprints, blue road and path centres, and green kerbs for profiled streets. Toggle it off to restore the blend. **Contours** marks five-metre intervals.
2. Match the reference views from above and at pedestrian height. Inspect light, material scale, shop display depth, street furniture and sightlines. Select **Walk**, drag to look and use WASD to cross joins into adjacent districts. Check thresholds, collisions and changes of grade.
3. Run `make build` and open `dist/index.html` directly to check the changed area offline. Check the GitHub Pages build at [dist/pages/](http://127.0.0.1:8000/dist/pages/) with `make dev` running. Both builds use the root `index.html` and source modules. Keep `dist/` out of version control. Regenerate survey data only when its inputs change, following the [README](README.md#optional-survey-preparation). Keep temporary outputs outside the project.
