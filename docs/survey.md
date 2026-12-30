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

After [baking a city](build.md#build-the-shared-simulation), `./oxford simulate` runs the [shared simulation](architecture.md#movement-and-street-life) offline. Each new day scenario starts at 07:00 with seed 1897 and 53,048 synthetic residents unless overridden. `--at` and `--person` select what to observe. The whole city advances regardless of the observation area.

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

`--measure` summarises the samples. A measured hold is 15 seconds without a metre of net progress in the observation window. This includes deliberate waits. `closePairSamples` counts pairs of walkers within 56 cm horizontally and less than 60 cm apart in height at a sample. The motion figures use the bodies' headings and displacement. `--plot FILE.png` includes measurements and draws the paths, doors, lamps and holds with [Pillow](../tools/requirements.txt). Walkers use teal and road traffic uses brown. The background shows surveyed route widths.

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
| `walk` | Set velocity in mm/s along east and south. Send zeroes to stop. |
| `hail`, `book`, `cancel` | Request the nearest available team by road cost, give the destination, or cancel before boarding. The optional hail `value` selects a Hansom (1), Victoria (2), Brougham (3), Landau (4) or Wagonette (5). |
| `board`, `alight` | Use the train ID as `target` at an open platform doorway. Alight from a stopped vehicle. |
| `drive` | Use `value` 1–13 for a motor car or 14–20 for a horse team in the atlas order. Give a map pin in `x,z` to start beside a clear lane. A new selection replaces the player's previous vehicle. Zero boards the existing vehicle on foot within 5.5 m, initially the Renault on High Street. |
| `chauffeur`, `steer`, `brake` | After boarding, supply a destination in `x,z` or steer with `value` from −1000 to 1000 and requested speed `x` in mm/s. Positive steering turns right. Manual speed is limited to 12 m/s for cars and 5.35 m/s for teams. Brake takes over from the chauffeur. |
| `fly`, `land` | From the aerial screw near the Bodleian, fly towards `x,z` and request landing. |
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
