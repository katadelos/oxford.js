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

### Pedestrian clearance

Use the pedestrian simulation to select walking links automatically. Include both approaches, crossings and bends in the bounds. In a [worker](../AGENTS.md#default-agent-workflow) run `street --numeric` with all affected builders together. Repeat it after editing, before running `simulate` or doorway lint on the same private revision.

```sh
./oxford --worker passage street lamp --numeric --bounds 570 210 585 238 --builder districts/radcliffe/marysPassage:passageLamp
```

A worker overlays local physical changes on its frozen network. Check [the selection and applied changes](workshop.md#check-pedestrian-links) for omissions. For the joined city, use either command with the [compiled generation](build.md#shared-builds) and `OXFORD_WORKER` unset.

```sh
./oxford street lamp --generation N --numeric --bounds 570 210 585 238
./oxford simulate --generation N --inspect --at 577.5 224 --span 32
```

Read `walking.pedestrians` for the rectangle or `pedestrians` for the square. `--span` is the full width in metres. Supply `--at` to include pedestrian clearance in an inspection.

- `links` counts resident links sampled inside the window. `samples` counts positions tested. Zero links means no coverage. Even a clear result leaves areas off the network untested, including some gates, deck edges and approaches.
- The [resident stride check](../sim/core/src/population/routing.rs) samples at intervals up to about 21 cm with a 23 cm clearance radius and a 31 cm step limit. `maxStepMm` covers successive successful samples.
- `blocked` counts failed links. Each entry in `issues` identifies a link and its first failure by `at` in survey metres and `reason` (`obstacle`, `level` or `no-ground`). `street` lists up to 20 failures. Use `simulate --inspect --at` with `--limit` to change the list length.

These checks leave the clock stopped. For actual journeys, waits and crowding, [advance the simulation](#simulate-street-movement) with `--measure`. Use `--plot` to see observed movement over the surveyed network.

### Registered entrances

Run `./oxford lint --generation N --kind doorway --bounds 570 210 585 238` for registered walk-through entrances. Check `tested` for coverage. Each probe walks 1.3 m either side of the sill, in and out along the centre and four parallel lines, with the player's shoulder clearance and step limits. `blocked` means no straight crossing worked both ways. `offsetOnly` means the centre failed but a line to one side worked. `missingGround` means no line worked and both centre probes reported missing ground. Check turns and nearby furniture at the reported point. These probes ignore passing people and vehicles.

Use `./oxford lint --generation N --kind doorway --building st-giles/49 --full` to include successful crossings at the Eagle and Child. For unnamed hinges, use `--at EAST SOUTH --radius METRES` or `--bounds WEST NORTH EAST SOUTH`.

### Ground finishes

Run the road painter directly, without opening the viewer or advancing the simulation. The surveyed lines, paved polygons and their order at crossings supply the expected finishes across the whole city. There is no separate list of sites to maintain.

```sh
./oxford lint --kind finish
./oxford lint --kind finish --bounds -325 244 -235 307
./oxford lint --kind finish --at -300 264 --radius 12
```

- `lines` and `planSamples` cover road and path centre lines at intervals of up to 2 m, including paths narrower than a pixel. `patchSamples` checks the interiors of aprons and cutouts even where no street line crosses them. `faces` and `samples` cover the resolved road polygons and the 0.5 m and 2 m texture grids. At a boundary, compare the exact `point.roadFinish` with the two pixel centres in `point.texture`.
- `count` totals the `issues`. Missing surfaces on surveyed lines and mismatched road texture channels stop the ground build. Gravel uses a separate land-cover atlas. When painting that atlas the compiler checks for missing paint along bare path strokes. At crossings another layer can supply the paint.
- `gapCount` totals the `gaps`. These are leads for review. The check looks 4 cm outside a wall for a continuous strip about 2 m long beside a paved apron within 2.25 m. It excludes traced pavements and occupied outlines. Check for an intentional setback, hand-laid flags or a planting bed before extending the apron. A completely unmapped yard can escape this check.

Use `--limit` to shorten each list or `--full` to see every finding. The checkout uses the latest compiled building outlines. Zero `outlines` means no wall comparison. Use `--generation N` for a matched build. In a worker, finish lint uses private survey edits with frozen outlines. To include changed walls, run the worker's `street --numeric` with all adjoining builders and read `walking.finishes`.

### Plot and paving contacts

[The paving plan](../src/survey/pavementPlan.js) fills the interval between kerbs and built plots. Use the source survey to inspect overlaps and registered street lines separately from resident clearance.

```sh
./oxford audit --district gloucester-green --streets --limit 3 -o /tmp/green.png
./oxford audit --bounds 315 270 407 363 --compare HEAD --limit 3
```

`--replay NAME` saves the audit setup for reuse. Add `--integrated` to refresh the source survey for that comparison. Use `./oxford explain RUN list --updated` to inspect changed findings.

For a citywide view, `make dev` serves [pavement review](http://127.0.0.1:8000/?lint=pavements#carfax). [Kerb alignment](http://127.0.0.1:8000/?alignment#carfax) accepts the output of `python3 tools/lint_alignment.py -o /tmp/alignment.json` and compares road centres against dashed lines on the map.

## Simulate street movement

After [baking a city](build.md#build-the-shared-simulation), `./oxford simulate` runs the [shared simulation](architecture.md#movement-and-street-life) offline. Each new day scenario starts at 07:00 with seed 1897 and 88,539 synthetic residents unless overridden. `--at` and `--person` select what to observe. The whole city advances regardless of the observation area.

```sh
./oxford simulate --at 333 323 --weather Rain --seconds 30 --measure
./oxford simulate --at 285.25 176.99 --span 12 --plot /tmp/cornmarket.png --seconds 120
./oxford simulate --scenario morning-rush --start 1634400 --ticks 7200 --profile
./oxford simulate --scenario crossing --until gate_closed --seconds 300
./oxford simulate --seed 1897 --seeds 4 --seconds 60 --limit 5
```

The clock advances at 60 ticks per city second. `--start` takes an absolute tick, with midnight at zero. Choose a duration in `--ticks`, `--seconds` or `--hours`. The default is 180 seconds. `--inspect` reports the starting state. `--until` ends a run at an event or the duration limit, with an optional `--target ID` to narrow the match. The result includes the stop reason, event counts, state and elapsed times. `--limit` bounds the event and pose lists. `--profile` adds tick times in microseconds.

`morning-rush` concentrates departures and defaults to 100,000 residents and 2,000 road vehicles. Tick 1,634,400 is 07:34. `crossing` starts at tick zero with the crossing movements and no general population by default. Use `--count` to set the population. `--seeds N` runs consecutive seeds and returns the results in seed order. Select one seed for a session, trace or plot.

`--span` is the full width of a north-up square in survey metres, centred on `--at EAST SOUTH`. The default width is 32 m. `--trace FILE.jsonl` writes a new file with sampled poses for the area or person. Positions and travel are in millimetres, speed in millimetres per second. `--sample-every` changes the sampling interval from six ticks. Observation spacing leaves the simulation clock unchanged.

`--measure` summarises the samples. Read `measurements.pedestrians` for the numbers seen, moving and held. A measured hold is 15 seconds without a metre of net progress in the observation window. This includes deliberate waits. `closePairSamples` counts pairs of walkers within 56 cm horizontally and less than 60 cm apart in height at a sample. The motion figures use the bodies' headings and displacement. `--plot FILE.png` includes measurements and draws the paths, doors, lamps and holds with [Pillow](../tools/requirements.txt). Walkers use teal and road traffic uses brown. The background shows surveyed route widths.

### Residents and patrols

`./oxford simulate --person 1 --inspect` shows the Blue Boar Street constable on the Carfax beat. For any resident, `profile` gives the home district, age group and companion, and `wardrobe` identifies the dress group. `summary.population` counts people out on patrol, pushing prams or walking dogs under `patrolling`, `prams` and `dogs`. Try `--start 1843200` for 08:32 during the school and college journeys.

The [population model](../sim/core/src/population/demography.rs) represents a term-time weekday around 1911. The default combines three estimates of who is present.

| Population | Basis |
| --- | --- |
| Oxford, 53,048 | The [1911 census](https://www.visionofbritain.org.uk/census/table/EW1911GEN_M9) counted 29,636 women and girls. The model divides St Giles's 13,243 between Jericho and North Oxford and uses St Thomas's 8,901 for the western district including Osney. The walking districts approximate parish boundaries. |
| Surrounding places, 32,049 | Parish weights include Headington 4,488, Cowley 2,510, Marston 716, Iffley 357 and Wolvercot 1,297. The survey also reaches other towns including Abingdon and Witney. Botley (450) and the remaining scattered villages (2,800 together) are estimates. Only catchments with reachable homes receive a share. |
| Students, 3,442 | The [1911 census fell in the vacation](https://oxfordhistory.org.uk/war/colleges/jesus.html). Adding the [1910–11 full-time enrolment](https://eprints.soton.ac.uk/485659/1/Mathematical_women_in_the_British_Isles_1878_1940_using_the_Davis_archive.pdf#page=5) of 3,114 men and 328 women may count some local students twice. Women’s starting places approximate the [four halls and Home-Students](https://www.firstwomenatoxford.ox.ac.uk/1910) using public approaches and lodgings. The walk from St Hilda’s starts at the Plain. |

Parish counts and sex ratios are adapted from Schürer and Wakelam’s [I-CeM population tables](https://www.repository.cam.ac.uk/items/bbf8511b-9e5a-4963-9fed-befaa486ada9), 1911 sheet. Age, occupation and birthplace estimates draw on Reid, Jaadla, Schürer and Garrett’s [Populations Past](https://www.repository.cam.ac.uk/items/e57b2d9e-a629-4e8f-a798-752ed3120e27), 1911 registration subdistricts. Both datasets are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The model groups places and rounds rates. For example, the Oxford subdistrict gives 26.2% under 14 and 5.8% aged 65 or over, against 25.5% and 10.1% around Burford. Each rate describes a wider area than a single street. Inspect `summary.population.districts` for the counts assigned in a particular run.

The [24% overseas figure](https://ndl.ethernet.edu.et/bitstream/123456789/69395/1/149.pdf.pdf#page=61) describes **new matriculations in 1910**. Intakes varied considerably even [within one college](https://www.exeter.ox.ac.uk/file/2026/05/Register-2017.pdf#page=29). The simulation uses two narrower returns in `summary.population.studentReturns`.

- [176 Rhodes scholars](https://archive.dartmouthalumnimagazine.com/article/1912/5/1/the-rhodes-scholarships) were in residence during 1910–11. The scholarship constituencies accounted for 89 from the United States, 77 from British colonies and 10 from Germany.
- The [Bureau of Education table](https://dspace.gipe.ac.in/xmlui/bitstream/handle/10973/28981/GIPE-018797.pdf?isAllowed=y&sequence=2#page=148) counts 56 Indian students in residence in June 1911. [Indian Rhodes scholarships](https://www.rhodeshouse.ox.ac.uk/scholarships/applications/india/) came later.

These are partial counts with different reference periods. The remaining students have unspecified origins. A birthplace overseas could also reflect [a British family in imperial service](https://web.prm.ox.ac.uk/tibet/tibet_Charles_Bell.html). The simulation makes no inference about ancestry, family profession, clothing or complexion from birthplace or student records. Colour frequencies are artistic estimates.

[Daily plans](../sim/core/src/population/plans.rs) favour local work and errands, with journeys to colleges, markets, railway approaches and households in service. The mix of jobs and clothing in [Osney](https://www.oxford.gov.uk/downloads/file/107/osney-town-conservation-area-appraisal#page=5) and [Jericho](https://www.oxford.gov.uk/directory-record/226/jericho) reflects their industrial and working households. The precise mix, individual addresses, school stops and daily times are inferred. Under-fives stay in the household count. An infant in a pram is part of the model of the pram.

The [patrol roster](../sim/core/src/population/patrol.rs) uses public walks outside the stations, including the [Blue Boar Street entrance](https://www.oxfordhistory.org.uk/streets/inscriptions/central/old_law_courts.html) and [James Street station](https://www.thamesvalley.police.uk/police-forces/thames-valley-police/areas/au/about-us/who-we-are/thames-valley-police-museum/world-war-one-centenary/ww1---oxford-city-police/). Officers work staggered shifts around 06:00, 14:00 and 22:00. They return to the station between rounds and alternate direction. The beats, reliefs and staffing are reconstructions. The station doubles as each officer’s off-duty address.

For [Henry Taunt’s circuit](../tools/sim-photographer.js), choose **Radcliffe Camera** at 07:00 in clear weather. Look for the tripod to the north. He visits the Sheldonian and Magdalen Bridge before returning. On wet days the camera stays packed. For cricket, choose **University Parks** and follow the ground north towards the pitch. [Outdoor activities](../sim/core/src/services/activities.rs) use an illustrative summer schedule. Photography runs from 07:00 to 19:00. All nine grounds have play at 14:00 in dry weather.

### Choose the time in a viewer

Drag **Simulation time** in Settings to preview a minute. Release to jump directly there and pause. An earlier time means tomorrow. Apple TV uses the remote to adjust the minute and **Jump to** to confirm. **Resume** starts playback at 1×.

A jump starts a new timeline. Save first to keep the current history for replay or branching. The city places residents, traffic and services using the seed and schedules at the chosen time. You keep your position and vehicle. A train passenger stays with the same service at its new position. To see intervening journeys and events, use continuous playback or **Wait**.

The runner accepts `--jump-minute` from 0 to 1439. It stops there unless you specify a duration to run after the jump. A jump commits pending input for the next tick and applies scheduled weather and lock mode changes through the target time. It skips other actions in the gap and keeps commands scheduled after the jump.

Use **Lighting preview** to see a different light immediately. Turn **Follow city light** back on to match the simulated clock. Neither choice changes a resident’s schedule. To inspect an earlier point in an existing session, use a saved session and the runner’s `--seek-tick`.

### Save, inspect and branch

```sh
./oxford simulate --seconds 120 --save /tmp/oxford.oxsession
./oxford simulate --load /tmp/oxford.oxsession --person 48271 --inspect
./oxford simulate --load /tmp/oxford.oxsession --jump-minute 1200 --save /tmp/evening.oxsession
./oxford simulate --load /tmp/oxford.oxsession --seek-tick 1515600 --inspect
printf '%s\n' '{"tick":1515601,"verb":"weather","value":1}' > /tmp/rain.jsonl
./oxford simulate --load /tmp/oxford.oxsession --fork-tick 1515600 --commands /tmp/rain.jsonl --seconds 60 --save /tmp/rain.oxsession
```

Open the same `.oxsession` in the browser's **City & time** controls, the Apple viewer or the native runner. Use matching simulation builds and the same physical city. Select a specific city with `--world FILE.oxcity`. A session supplies its seed, scenario and starting conditions.

Loading continues from the saved tick. Seeking replays to a recorded tick for inspection. Forking replays through the selected tick and discards the later commands on the new branch. Save it under a different name. `--commands` accepts one [command](../sim/core/src/lib.rs) per JSON line. The example starts rain on the tick after 07:01. Weather values 0, 1 and 2 select clear weather, rain and snow. Command coordinates use signed survey millimetres.

For a Victoria ride from Broad Street to Oxford station, give the caller a position, hail the team and book a destination. The command stream uses absolute ticks. Commands at one tick execute in input order. A wait stops at the first matching event or when the duration expires. A blocked approach, missing booking or manual lock can interrupt the wait.

```sh
cat > /tmp/victoria.jsonl <<'EOF'
{"tick":1512001,"verb":"relocate","x":356000,"z":57800}
{"tick":1512001,"verb":"hail","value":2}
{"tick":1512002,"verb":"book","x":-559906,"z":101095}
EOF
./oxford simulate --commands /tmp/victoria.jsonl --until cab_arrived --seconds 700 --save /tmp/station.oxsession
```

| Command | Input |
| --- | --- |
| `relocate` | Move the player to a valid position near `x,z`. Any vehicle stays in the world. |
| `walk` | Set velocity in mm/s along east and south. Walking uses 2600 mm/s, or 6500 mm/s with Shift. Send zeroes to stop. |
| `hail`, `book`, `cancel` | Request the nearest available team by road cost, give the destination, or cancel before boarding. The optional hail `value` selects a Hansom (1), Victoria (2), Brougham (3), Landau (4) or Wagonette (5). |
| `board`, `alight` | Use a train ID at an open platform doorway or a stopped horse tram ID within 9.8 m as `target`. Tram passengers climb the rear stair to a top-deck seat. `alight` starts the descent if the stop is long enough, otherwise it requests the next stop. Repeat to cancel a pending request. |
| `drive` | Use `value` 1–13 for a motor car or 14–20 for a horse team in the atlas order. Give a map pin in `x,z` to start beside a clear lane. A new selection replaces the player's previous vehicle. Zero boards the existing vehicle on foot within 5.5 m, initially the Renault on High Street. |
| `chauffeur`, `steer`, `brake` | After boarding, supply a destination in `x,z` or steer with `value` from −1000 to 1000. Positive steering turns right. Set `x` to the requested team pace in mm/s or motor throttle scaled to the vehicle's speed range. Zero lets a motor coast. Negative input brakes and then reverses in assisted mode. Use `brake` to stop or take over from the chauffeur, with optional steering in `value`. |
| `gear`, `crank`, `clutch` | At rest, `gear` value −3 selects manual mode with the engine off in neutral. Allow 48 ticks for `crank`. Disengage with `clutch` value 1, select `gear` −1 for reverse, 0 for neutral or a forward gear from 1, then engage with `clutch` value 0. The Ford can shift directly. Use positive `steer.x` for throttle in either direction. `gear` value −2 restores assistance. |
| `lamps`, `signal`, `horn`, `service` | Toggle the lamps. Signal left (−1), right (1) or cancel (0). Sound a motor horn or service a stopped motor. Parked engines cool and teams rest between drives. |
| `fly`, `land` | Board the aerial screw (initially in Merton Front Quad at 738, 409 m) or change course towards `x,z`. Request landing at a clear site within 80 m of the hover position. |
| `pilot` | After takeoff, supply east and south velocities in `x,z` and climb rate in `value`, all in mm/s. Demand persists until changed. Send zeroes to brake to a hover. |
| `lock_manual`, `lock`, `lock_auto` | Set `target` to the lock ID. The four `lock` values 0–3 toggle the head gate, toggle the tail gate, fill and empty. |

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
