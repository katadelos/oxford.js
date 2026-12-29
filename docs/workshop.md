# The modelling workshop

The `./oxford` CLI can run a component, a building or a group of builders in Chromium. It uses the same JavaScript as the city. [Inspection hooks](../src/core/inspection.js) associate geometry with the builder, elevation and opening that produced it. [Registered builders](../tools/oxregistry.py) describe which neighbours can be included without assembling the whole city.

## Start a modelling task

After installing [Node dependencies and Chromium](build.md#compile-the-viewer), set up the Python environment and Acorn parser from the repository root.

```sh
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -r tools/requirements.txt
npm install --prefix .cache/oxford/recipes --no-save --no-package-lock --ignore-scripts acorn@8.15.0
./oxford doctor
```

[The modelling guide](../MODELLING.md) covers construction techniques. [The research guide](../research_material/README.md) covers evidence and registration. To locate a model and follow the code that built it, try these queries.

```sh
./oxford packet st-johns/front/gate
./oxford work open st-johns/front/gate
./oxford recipe gothicOrder --limit 2
./oxford guide roofPlanes --limit 2
```

`packet` gives a compact site summary. `work open` adds measurements, neighbouring plots and saved sources from the latest survey.

Search `recipe` by symbol, caller, module, building or construction detail. For example, try `./oxford recipe quarry tiles`, `./oxford recipe chamberWindow` or `./oxford recipe shopfront --limit 2`. A `building` and `detail` beside a match point to a particular use worth inspecting with `check`. Related calls and plot records can explain a wrapper or the data it consumes. Check the receiver when methods share a name. Pass a returned `at` address to `./oxford recipe --example FILE:LINE:COLUMN` for the full source.

## Building workshop

`./oxford check ID` opens a touch sheet for a building. Add `--desktop` to compare geometry at the same scale. The default building sheet follows the elevation from the street down to a single joint. Each caption names the target. A terrace keeps the same close distances as one house.

| View | What to inspect |
| --- | --- |
| `elevation` | Overall spacing, roof and silhouette |
| `approach` | Obstructions and depth from eye height along the frontage |
| `assembly` | A whole entrance or a low opening in its host |
| `reveal` | Sill, jamb and return of a window, favouring exceptions to a repeated pattern |
| `underside` | Projection from below, or the meeting of head and wall |
| `joint` | Lock rail, springing or edge at hand scale. The caption gives the width at the target |

`scope.focused` lists the parts targeted by the close cameras. `otherMeasured` counts other measured openings and parts on the selected frontage and its child planes. `stockOpenings` counts replayable window cuts. `sameDimensions` identifies the largest repeated group by type, dimensions and recorded divisions. `unlabelledGroundSpan_m` gives the longest stretch of 3 m or more without a marked ground-level feature, measured from the centre of the elevation. Look for a blank wall, bespoke work or missing geometry there. A face without measurements uses its own edges. Automatic views can be obstructed. Check the image and use `--elevation` and `--part` to inspect anything missed.

```sh
./oxford workshop list --components
./oxford component exeter/chamber-window --variants --touch --session stone
./oxford check new-botley/alexandra-east --session row
./oxford sheet new-botley/alexandra-east --session row --touch --compare previous
./oxford sheet exeter/broad/west --part room-2-0 --views front,oblique,joint --touch --session stone
./oxford sheet turl-street/17-19 --context --views elevation,left,right --session corner
```

`check --part` isolates a registered component or a current surveyed stock opening where possible. [The catalogue](../tools/oxcomponents.json) specifies variants and [the component builders](../tools/oxcomponents.js) supply the mounting geometry. `sheet --part` keeps the building around the member and defaults to `front,oblique,joint`. A unique part can select its own elevation. Use `--context` to include registered neighbours and two wider approaches on a whole building. Use `--views` to select cameras. `--compare previous` holds their positions across an edit in the same session.

For a section through a projecting window, try `./oxford sheet manchester/gate --elevation street --part oriel --views section,vertical,transverse --cut-y 6 --cut-x 0 --cut-z .9 --touch`.

## Persistent street workshop

`street` stores a local scene, camera positions and routes under a name. Bounds use west, north, east and south in [survey metres](architecture.md#coordinates-and-ground). Each eye takes easting, southing, heading clockwise from north, pitch above horizontal and eye height above the surface.

```sh
./oxford street railway --bounds -410 195 -294 278 \
  --eye -340 250 59 8 1.7 --eye -314 247 295 7 1.65 \
  --path -340 250 -336 248 --size 540 330
```

After an edit, `./oxford street railway --compare previous` reuses the same views. `--physical` inspects contacts and `--detail-loss` compares the detail retained across profiles. A cropped view includes only the selected builders. [Area checks](survey.md#area-checks) can follow a path into the wider city.

## Measured frontages

`inspect` queries the city survey. `render` draws the city at a measured elevation or saved camera, including sites outside the workshop registry.

```sh
./oxford inspect --place balliol-college
./oxford inspect --building balliol/butterfield/chapel --full
./oxford render --building balliol/butterfield/chapel --elevation east --part east-window \
  --views elevation,detail --touch --compare HEAD -o /tmp/chapel.png
./oxford render --at 700 444 --heading 345 --pitch 9 --court --touch --size 360 270 --save-camera mob
./oxford render --camera mob --touch
```

For a photographic comparison, `--match` takes a [saved camera registration](references.md#street-view-references).

## Results and costs

The JSON response identifies a run. `completed` points to the image board when present. A view can be cached. `changedViews` and `pixels` help distinguish a changed image from a repeated request. Substitute the returned run and finding IDs below.

```sh
./oxford explain RUN list --new --limit 3
./oxford explain RUN FINDING
./oxford explain RUN --field /views/0/file --field /timing
```

`./oxford cost --building high-street/143 --touch --session drapers --compare previous --limit 4` compares source geometry across edits. Counts precede visibility selection and merging. Several parts can share a draw call. `area25m` projects every triangle face-on, including hidden surfaces. These measurements help locate work but cannot predict a device's frame time.

## Share a frozen scene

A scene pins local inputs while other edits continue in the checkout. A session keeps a browser and its comparison history warm. A scene can have several sessions.

```sh
./oxford scene create colleges
./oxford scene create lodge --from colleges
./oxford --scene lodge check st-johns/front/gate --session stone
./oxford scene sync lodge src/colleges/stJohns.js
./oxford --scene lodge check st-johns/front/gate --session stone
./oxford scene status lodge
./oxford --scene lodge stop --session stone
```

`scene sync` copies whole files from the checkout into the pin. Supply newly imported modules in the same call. `scene status` lists files that differ. A child scene can inherit a numeric survey taken before the fork.

## Renderer diagnostics and queues

`./oxford --scene lodge doctor --session stone` checks the local socket, imports, instrumentation and Chromium WebGL context. For a browser startup failure, check `CHROME` and `PLAYWRIGHT_BROWSERS_PATH`. `./oxford --scene lodge --queue render --camera mob --touch` shares a city rendering slot across participating sessions. The result separates preflight and queue time from rendering.
