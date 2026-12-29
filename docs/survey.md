# Survey tools

[The workshop](workshop.md#start-a-modelling-task) runs local builders. The city survey records what those builders produce together, including plots, pavement edges, obstacles, walking levels and routes. All commands below run from the repository root and use [survey metres](architecture.md#coordinates-and-ground).

## Survey one block

```sh
./oxford survey --district new-botley --limit 3
./oxford inspect --at -1100 345 --radius 20
./oxford library --at -1100 345 --radius 60 --limit 3
./oxford fit --at -1100 345 --radius 60 --limit 3
./oxford iterate --district new-botley --fit --limit 3
```

`survey` identifies plots, streets, coverage and map sheets. `inspect` connects a location to its owners and [building IDs](workshop.md#measured-frontages). `library` searches local references. `fit` compares outlines with the OS sheets. `iterate` reuses a fixed area to measure footprint changes after edits.

For a private, north-up OS crop, `audit` accepts `--scan FILE --scan-bounds W N E S`. Supply the bounds of the entire image, including margins. A [local research collection](../research_material/README.md#private-references) can hold multiple dated plans of the same area.

## Area checks

[The paving plan](../src/survey/pavementPlan.js) fills the interval between kerbs and built plots. An audit can check that interval and specific walking lines at the same time.

```sh
./oxford audit --district gloucester-green --streets --limit 3 -o /tmp/green.png
./oxford audit --path 19 90.6 32 91.6 --path 19 81.4 33 82.5
./oxford audit --bounds 315 270 407 363 --compare HEAD --limit 3
```

A path is a sequence of east/south pairs. A centre contact puts the walking line inside a solid. A shoulder contact leaves less than 23 cm. A paving overlap can lie outside both. The sample position `at` locates the contact more precisely than the nearest named view.

`--replay NAME` saves the bounds and paths for repeated audits. Repeating the name reuses the setup. Add `--integrated` to rebuild the city for that comparison. Use `./oxford explain RUN list --updated` to inspect changed findings.

For a citywide view, `make dev` serves [pavement review](http://127.0.0.1:8000/?lint=pavements#carfax). [Kerb alignment](http://127.0.0.1:8000/?alignment#carfax) accepts the output of `python3 tools/lint_alignment.py -o /tmp/alignment.json` and compares road centres against dashed lines on the map.

## Simulate street movement

`simulate` places a stationary observer in the [street simulation](architecture.md#movement-and-street-life). Each run starts a new simulation. The session keeps the browser available across calls.

```sh
./oxford simulate --at 333 323 --time Afternoon --weather Rain --step .05 --session streets
./oxford simulate --at 285.25 176.99 --span 12 --plot /tmp/cornmarket.png --seconds 120 --session streets
```

The plot traces steps on a north-up plan. Blue tracks run mainly north or east, red south or west. Dark areas include obstacle margins. `held` counts actors without a metre of progress for at least 15 seconds, which can include waiting. `offPavementPct` includes crossings. `roadWalkPct` isolates voluntary road walking.

## Modelling atlas

With the [compiler dependencies](build.md#compile-the-viewer), [Python packages](../tools/requirements.txt) and a C++17 compiler available as `c++`, run `make survey`. It produces `dist/heatmap.html` and `dist/oxford-city.json` from the same static scene. Open the HTML directly. The [manual modelling workflow](../.github/workflows/modelling.yml) produces the same pair as a downloadable artifact.

Click a 25 m square to inspect the underlying geometry. The complexity layer measures piece density and variety. The footprint layer compares plan overlap at 0.5 m sampling intervals. **Differences beyond 1 m** shows possible omissions in red and overhangs in blue. Amber indicates unresolved map ink excluded from the comparison. Inspect the original plate for lettering, narrow yards and different survey dates. The 3D wireframe helps distinguish a projecting roof from a displaced wall.

## Optional survey preparation

The repository includes generated maps, terrain and plots. To replace them from upstream data, install [the Python packages](../tools/requirements.txt) and PROJ's `cs2cs`. These commands download missing rasters into `.cache` and overwrite generated project files.

```sh
python3 tools/prepare_map.py .cache
python3 tools/prepare_college.py .cache
python3 tools/prepare_outskirts.py .cache
python3 tools/prepare_wide.py .cache
python3 tools/prepare_terrain.py .cache
python3 tools/prepare_buildings.py .cache
```

The Ordnance Survey 25-inch sheets supplied by the National Library of Scotland include later revisions. Elevation and land cover use Environment Agency LiDAR composite data under the Open Government Licence v3.0.

The Paradise Square inset uses a greyscale crop of [OS Oxfordshire XXXIX.3](https://maps.nls.uk/view/106017510), 1:2,500, revised 1898 and published 1900. Reproduced with the permission of the National Library of Scotland under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). `python3 tools/oxnative.py` measures alignment against the college inset. `--prepare` rebuilds the crop from IIIF tiles.
