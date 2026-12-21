# oxford.js

Reconstruct the place at any point from **1897 through 1914**, inclusive. Maps, photographs, directories and other sources from throughout this period are equally valid. An exact 1897 match is unnecessary. Where the evidence shows changes within the period, choose a coherent date for the site and note it alongside the model. A connected, walkable street establishes coverage. Historical and visual fidelity require evidence for each recognisable frontage.

For new buildings and refits, follow the [modelling guide](MODELLING.md). Start with the field checklist, choose the matching Architecture V2 builder and read the relevant detail section before editing. Inspect one representative example up close and from the side before repeating it down a street.

## Choose the smallest useful check

Start by naming the observable fault and the nearest example that must stay correct. Go straight to the corresponding row. Run the checks that answer that question.

| Change | Start here | Before handing over |
| --- | --- | --- |
| Tracery, joinery, fanlight, ornament | Isolated `component`, inspect a cut, front path and oblique | Same camera on the assembled building |
| Shared profile, material or detail distance | Representative variants including the narrowest and widest | Touch and desktop on distinct affected buildings, check near and far |
| Dormer, shop or bay | Isolated assembly where registered, otherwise a `sheet` focused on the part | Include the floor above, returns, roof, shadow and relevant night view |
| Elevations or refit | `work open`, check a source-backed opening schedule and matched sheet | Complete building and an adjoining view |
| Party wall, terrace or corner | `--context` and measured joins before decoration | Joined plan and both approaches, audit if bounds or collision changed |
| Gate, passage, paving or crossing | Assemble the actual opening and approach | Probe route, collision, shoulders and levels in the integrated city |
| New plots, grading or route decisions | Registered map, `fit`, `iterate` on fixed bounds | Area audit, routes, street view and named camera costs |
| Rendering or shared engine work | Smallest representative scene with the affected pass | Real city and representative devices for frame time |

Keep the modelling question separate from integration. A decorative edit to an upper window does not need a road survey, a repeated pavement lint, a city rebuild or a package. Advance to the next level when the question depends on its surroundings. Never infer pedestrian clearance from an isolated workshop, historical accuracy from a numeric score or frame rate from triangle counts.

## Find the existing work

Run `./oxford work open exeter/broad/west` with the actual ID. This reads the latest **local** survey, owner, evidence choices, opening IDs, neighbours, claims, session suggestion and workshop coverage. Use `--baseline --session west-detail` to add a touch sheet before changing a building. For a detail, take a component baseline instead. Use short distinct sessions per agent and keep them stable between edits. `open` does not claim a plot. Check `work list` and agree shared endpoints before dividing work.

- Find supported IDs with `./oxford workshop list exeter`, `./oxford workshop list --components` and `./oxford workshop coverage --district turl`. Check the actual owner. Street names can cross module boundaries.
- A local snapshot can predate current edits. Use the live builder for an edit. If an ID is missing, check its spelling and registration. Refresh a stale survey once when needed. Avoid repeated unsupported workshop launches or blind retries against a different district.
- Inspect existing source notes, measurements, selected photos and controls first. Existing verified research can answer a narrow repair. For a new or uncertain site use the full evidence and survey workflow below. Preserve unrelated edits and use the current worktree as the first baseline.

## Inspect components and assemblies

Use [the workshop](README.md#building-workshop) and [architectural construction guide](MODELLING.md). A front camera alone cannot show the rebate. Keep a difficult example with its true host, material, aperture, orientation and depth. Inspect an oblique or section before repeating it.

```sh
./oxford component exeter/chamber-window --session ex-detail --touch
./oxford component exeter/chamber-window --session ex-detail --touch --compare previous
./oxford component exeter/chamber-window --variants --touch --session ex-detail
./oxford component exeter/dormer --views front,below,oblique --touch --session ex-detail
./oxford sheet exeter/broad/west --part room-0-0 --views front,oblique --touch --session ex-detail
```

- The first two commands illustrate before and after a real edit. The default component views are front, path, oblique and section. Use `--building exeter/broad/west --elevation front --part room-2-0` in place of the named component to inspect an exact occurrence. For a stock window the recorded opening supplies dimensions and host, and the live shared builder supplies joinery. Refresh measurements after changing the host. Bespoke geometry needs a production recipe. A building sheet with `--part` changes the camera and still constructs the building.
- For tracing alone use `--views path`. Read `svg`, `paths` and `overlay` on that tile. Authored contours come from the untriangulated stone. A tile with `derived: true` is a projected silhouette and can miss fine details. Inspect the outer contour and **all** the holes, including small panes in the spandrels. Distinguish a blind trefoil from clear glazing. Use `--views section,profile` for the angled steps and rebate. Check for crossed contours, daylight, backing penetration, missed wall cuts and bars crossing the opening. Measure glass depth from the wall face. Check both a typical and an exceptional case such as the attic, then inspect the lit result.
- `--reference exeter/broad/west:window` puts a saved selection beside the sheet. For a registered photograph, check the saved name and plane first. For example, `./oxford component --building exeter/broad/west --part room-2-0 --registered room-2-0 --live --touch --session ex-detail` prints a loopback URL with the photograph under the front path. Zoom, pan and adjust the lines there. Edit the shared emitter. Keep the same editor open across saves. Omit `--live` for a sheet.
- A new distinctive component should call the same emitter from production and the workshop. Keep dimensions and placement in the production module, register addresses and variants in `tools/oxcomponents.json`, and supply the smallest faithful host in `tools/oxcomponents.js`. Attribute the complete emitter including deferred mouldings. Register independent range builders and required neighbour groups in `tools/oxregistry.py`. Keep workshop instrumentation and private reference images out of packaged assets.
- Read `issues`, dimensions, counts and cost deltas before requesting more pictures. A sheet already includes source costs. Use `--full` for attribution, or `cost --building` for a numeric-only pass including envelope review. Isolated source triangles exclude the measured host where reported. Shared submissions cannot be multiplied by the number of windows.
- Use `./oxford sheet turl-street/17-19 --context --views elevation,left,right --touch --session corner` for the joined result. Inspect `built`, `joins` and the local evidence. Only declared seams are measured. Respect surveyed bends, setback and gate projections. An empty join list proves nothing about a party line.

## Handle images and processes once

1. Specify the review size at capture. Open the returned PNG/JPEG directly. Prefer one labelled sheet and targeted full-resolution crops. Avoid shell resize loops, shared thumbnail names, repeatedly sending the same reference to the model or inspecting every tile separately.
2. Wait for process completion using its handle. If it is still running, resume that handle with a sensible wait. Do not inspect a redirected JSON file, glob temporary images, poll file sizes or relaunch the job while it runs. On failure, read the error. An old file at the requested destination is never evidence of a successful render.
3. Use only paths from the successful response. `completed` identifies the workshop board and each view names its tile. Read `boardChanged`, `changedViews`, the reference and comparison status, and new warnings. A tile can be cached and still differ from the last pass. Skip reviewing an identical board unless the question requires a closer look. Use `--compare previous` with the same target, session, device, view names, part and size. Keep a baseline outside the repository if comparing several passes against one fixed revision.
4. If a command is slow, separate queue, startup, load, geometry, drawing and output time. Keep the warm session. Count real edits separately from unchanged reads. Measure end-to-end time and confirm that changed geometry actually reached the view. Never report a cache hit as a geometry improvement.

## Start with the evidence

Select evidence once per area. Reuse the [private reference library](research_material/README.md#private-references), `heritage --sheet`, `archive --offline`, `dossier ID --selected` and saved `align` registrations. Share IDs, image roles and camera positions. Record which floors, details and corners each source supports. For a surviving range request related views together, for example:

```sh
./oxford streetview --building exeter/broad/west --part room-2-0 --views frontage,left,right,upper,roof,detail -o /tmp/exeter-study.png
```

Check the actual panorama, position, capture date and attribution. Different headings from one position cannot establish depth. Use an independent oblique and a check point outside the alignment controls. Keep period photographs authoritative where the frontage was replaced. Use `dossier --select` and `--crop` for named selections, `--expect` for counts by floor, and `--feature` for visual observations. Compare a registered view with the same part and plane. A four-point fit only checks the selected controls. `render --match` uses the saved camera for the assembled city and estimates eye height when unknown.


1. Read the [Oxford research guide](research_material/README.md) for dated maps, photo collections, directories, building records and worked examples. Search the place, street and neighbours in `src/` for existing survey points and source notes. Skip the generated `src/data/` and packed HTML when searching.
2. Locate the plot on the [1876 town plans](https://www.oxfordshirehistory.org.uk/public/maps/oxford_OS500_map.htm) and the viewer’s **OS map**. Compare revisions across and around the period. The bundled 25-inch mosaic includes later changes. Preserve street bends, width changes, offsets, entrances, courts and passages.
3. Search [Picture Oxon and other collections](research_material/README.md#search-oxfordshire-heritage) for the view you need. Try the subject, the opposite corner and an event that would put the building in the background. Search without dates as well as by period. Match the image to two fixed points, verify the numbering and check the occupier in a directory. Check modern alterations before measuring surviving fabric from Earth, Street View or LiDAR.
4. Put concise source references and material uncertainties beside the model. Give the sheet, plate, page or archive ID and the date where available. Report which sources and views you actually examined and what remains approximate. A comparison link alone does not establish that the image was inspected.

## Plan shared work

For parallel work designate one person to gather and register shared evidence, one owner per shared component, plot owners and one integration owner. Combine roles in small tasks. Share the baseline, intended date, coordinates, aperture IDs, references and uncertainties. Each editor uses an independent workshop session. The integration owner alone schedules shared city checks, packaging and preview refresh. Target independent verification at a specific risk.

- Before dividing a task, agree on one observable result, what must stay unchanged, the evidence and the cheapest check that could disprove the proposed approach. Give each agent a concrete case to get right and a nearby case to preserve. Give them the same baseline, including any existing uncommitted work.
- Assign responsibility through the whole change. For a gate that includes the opening, route, collision and adjoining pavement. For a moving passenger it includes the seat, pose, vehicle transform and update timing. Name one owner for shared code and one person to check the assembled result. Separate file ownership alone leaves gaps.
- Check the uncertain part first. If two agents work around the same constraint, bring their examples to the shared owner and check the assumption at its source. Reuse the relevant component or improve the existing tool before repeating a workaround. Report the observed result, its limits and any unresolved conflict.

## Assign and build complete plots

- **Decide the shared geometry first.** For a block, choose one date, a common registered plan and fixed bounds that include the opposite kerb and adjoining plots. Mark measured corners, party lines, courts, gates, routes and changes of level. Use at least two separated landmarks to check registration and a third to check drift. If several plots miss by the same amount, check the map and road alignment before moving individual buildings. Where the inset shows a later redevelopment, use the dated plate for those plots.
- **Divide by place.** Give each agent a complete plot or range from street to rear boundary, its neighbours, dated reference, shared endpoints in metres and owning functions. Include two or three distinctive features from the evidence, spaces to keep open and one representative difficult section. Name one owner for the road, shared builders and integration. Tell that owner about a conflict with coordinates before squeezing a plot to fit existing code. Keep working on independent parts.
- **Prove one section before repeating it.** Lay out the shell, roof breaks, openings and empty spaces first. Check a corner, return or passage in the workshop. Then add the remaining plots. Check the shared component when several buildings have the same fault. Keep an intentionally blank party or fire wall when the evidence supports it.
- **Integrate once per group.** Each agent uses the narrowest relevant check and returns changed IDs, evidence actually inspected, estimates, unresolved joins and cost changes. The area owner runs the joined audit and named camera costs. Check every newly exposed neighbour, including older buildings without measured elevations. Avoid parallel whole-city replays, packaging and interactive inspection.

## Survey and iterate with the agent CLI

Run `./oxford` from this checkout. Commands print JSON. Use `--limit 3` for a short first pass and `./oxford COMMAND --help` for options. On macOS or Linux use Python 3.12+, Node 22 and Playwright Chromium. If the dependencies are missing, install them locally.

```sh
python3 -m pip install -r tools/requirements.txt
npm install --prefix .cache/oxford --no-package-lock --no-save --ignore-scripts playwright@1.66.1
PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/oxford/browsers" .cache/oxford/node_modules/.bin/playwright install --only-shell chromium
```

For area work, use only the operations needed below.

1. Check `./oxford work list`. For shared work use `./oxford work claim botley-south --bounds -1150 310 -980 460 --modules west/botleySouth --note "south frontages"`, then `./oxford work neighbours botley-south`. Agree shared endpoints and file ownership with adjacent agents. Claims are advisory and local to the checkout. Use `./oxford work release botley-south` when finished.
2. Start with `./oxford survey --district new-botley --limit 3` for plots, streets, water, sheets, possible omissions, cached references and scores. The New Botley window is `--bounds -1200 80 -875 525` in west, north, east, south order. Use `--at -1100 345 --radius 40` for a square with 40 m half-width. `./oxford places botley` finds viewpoint names for `--place`.
3. Use `./oxford inspect --at -1100 345 --radius 20` to find outlines and source locations. Where `buildings` lists an authored ID, use it for [measured frontages](README.md#measured-frontages). For other outlines, pass the returned index to `./oxford inspect --building INDEX` for the construction stack. Indices can change after edits. Viewpoint names are matched heuristically. Check the polygon and owner before editing.
4. Check local leads with `./oxford evidence "Botley Road" --alias "New Botley"`. Repeat `--root PATH` for books or directories and use `--ocr` for scans. Search external catalogues with `./oxford discover "Botley Road" --alias "New Botley" --limit 3`. For a quick visual comparison use `./oxford heritage "Botley Road" --digitised --years 1897 1914 --limit 6 --sheet`. Retrieve promising POX numbers with `./oxford heritage POX0102768 --preview`. Share IDs and camera directions across plots. Open the saved files and verify what they show.
5. Run `./oxford fit --at -1100 345 --radius 60 --limit 3`. Check suggested polygons, rotations, divisions, wings and kerb candidates against the plate. Each suggested correction is evaluated separately. Verify roof sections with `./oxford measure --bounds -1104 333 -1096 363 --earth --views 0:90 90:30 -o /tmp/botley-roof`. Prefer a single outline or `--polygon` for irregular roofs. Use `--offline` to require cached data. Inspect the images for trees, neighbouring roofs and modern changes.
6. Run `./oxford audit --district new-botley --streets --limit 3 -o /tmp/botley.png` on fixed bounds before layout and after joining the plots. Add `--compare HEAD` for a revision comparison. In a dirty checkout keep the starting result in /tmp as well. Review the largest missing and excess areas on the plan, then the affected plots. Inspect a finding with `./oxford lint --module west/botleySouth`. Use `--changed` for localised edits and explicit bounds for shared builders.
7. For a private north-up hatched OS crop, give `work claim` the local `--scan FILE --scan-bounds W N E S` once. The bounds describe the entire image. Share the claim name with the team. Use `--claim NAME` on `audit`, `iterate`, `fit` and `cost --building ID`. Narrow the working window with `--at` or `--bounds`. See [area checks](README.md#area-checks) for examples and limits.

### Reading the OS reference

Use `./oxford fit --bounds -68 490 46 575 --limit 3` for the Paradise Square sheet join. The atlas, `survey`, `score`, `fit` and `iterate` share map-only polygons in `.cache/oxford/references`. Changes to map inputs or extraction code refresh that cache and reset the iteration comparison. No network access is needed for normal scoring.

Grey stipple and diagonal hatching have different detectors. Check amber areas in the atlas against the original sheet before adjusting a frontage. `unresolved_m2` is excluded from both sides of the score, and `comparable_m2` excludes the surrounding 1 m margin for missing and excess area. A low score can still indicate a sheet join, lettering, an untraced structure or a difference in date. Run `python3 tools/oxnative.py` to check the registered Paradise Square crop against six independent patches of the college inset. This measures relative alignment only.

### Fast edit loop for footprint changes

Use `./oxford iterate --district new-botley` for footprint edits. Keep the same bounds. Add `--fit --limit 3` for geometry suggestions. For an individual measured range use `./oxford cost --building high-street/22 --touch --session bassett` with your ID and session. Check geometry issues, exposed walls, map coverage and cost before extending the design.

- The first call opens a headless browser on demand. The `update` field reports `full`, `cached` or the source files rebuilt. Leave the browser running between edits. `./oxford status` lists registered builders in `parts`. Shared inputs and edits affecting central infill require a full replay.
- The delta compares against the previous successful pass for that window in this session. Use a separate `--session` for independent history. Changed polygons appear as removed and added shapes with source locations and OS coverage. An outline number belongs to its own survey. A road owner marked `scope: collection` identifies the declaring array.
- `iterate` measures footprints only. Use `audit` to check the assembled geometry, intersections and clearance after each group of edits. A changed route decision triggers a full rebuild. Rendered views load separately.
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
- Run `./oxford audit --district gloucester-green --streets --path 19 90.6 32 91.6` with your own area and route. Take the path from open ground to open ground through each changed gate, passage, threshold or cross-district join. Include bends and both edges of a tight approach. Check the centre, 23 cm shoulder margin and elevation changes. Inspect details with `./oxford lint --district gloucester-green --kind pavement --limit 50`. Check for contacts even if the total score improves.
- Review road gaps, water drops, bridge clearance and grade changes at both ends of a crossing. Compare the static route with the evidence before moving the frontage or kerb. A clear centreline alone says nothing about groups passing or moving vehicles.

## Check and package scene changes

Once the relevant components, buildings and joins pass, the integration owner checks the assembled work. Use the same device for related captures and costs. For instance `./oxford render --at 444.55 61 --heading 135 --pitch 9 --above 2.25 --touch --cost "Exeter on the Broad" --limit 3` shares one city page. The named cost camera can differ from the render pose. Combine multiple named costs in one call. Use a separate desktop pass when needed. Keep numeric surveys, device pages and production builds distinct. Central infill and route changes still require the integrated survey.

Use numeric checks and the plan overlay by default. Skip in-game walkthroughs. For a visual question that geometry cannot answer, use a focused `./oxford sheet` with the relevant views, or `./oxford render` for unregistered sites. Check materials, joinery, sightlines and silhouettes against the original source. Check mobile cost with `./oxford cost PLACE NEIGHBOUR --touch --compare HEAD --limit 3`. Report remaining costs and uncertainties.

Run `make build` for delivery, a LAN preview or a packaging change. Verify the matching assets in the requested output. Keep `dist/`, temporary outputs and private references out of version control. Regenerate survey data only when its inputs change, following the [README](README.md#optional-survey-preparation).
