# How Oxford fits together

Oxford has one set of buildings, streets and landscapes. The workshop runs JavaScript builders directly. The viewer streams compiled streets. The [workshop entry point](../src/app.js) connects construction, inspection, camera and rendering. The [shared simulation viewer](../src/simulation.js) combines compiled district artwork with the physical city used by the native hosts.

```text
survey coordinates + terrain + building recipes
                     │
              world construction ── live workshop
                     │
            compiled world directory
             ┌───────┴──────────┐
    artwork and surveys     physical city
        ┌────┴────┐             │
    web packets   Metal     Rust simulation ── offline runner
        │         │             │
        └─────────┴──── shared motion and cameras
```

The [world directory](build.md#what-the-compiler-produces) is the handoff between authoring and delivery. Web and Apple packaging can run independently. A headless simulation uses the same physical city and has no rendering dependency.

## Follow a building through the code

Take the Oxford Union debating chamber. A doorway there has a location on the survey, a shape in the model and a gap a person can pass through. Those three descriptions live at different levels.

1. **Location.** [West Oxford](../src/districts/west.js) calls [`union(s)`](../src/union/union.js), which assembles the frontage, library, chamber and courts. [`unionChamber`](../src/union/unionChamber.js) sets the origin, rotation and level once with [`placed`](../src/core/placement.js). The eight faces use local frames, so the builder can draw an oblique end as a straight elevation.
2. **Fabric.** [`building`](../src/architecture/building.js) records the model ID, dimensions, sources, elevations and parts. The chamber supplies the outline and bay arrangement. Its [masonry and windows](../src/union/chamberFabric.js) and [porch and doors](../src/union/chamberPorch.js) use shared [architectural primitives](../src/architecture/). A change to the chamber's bay spacing belongs in the chamber. A change to how every swept moulding turns a corner belongs in [geometry](../src/architecture/geometry/).
3. **Physical space.** The chamber registers a footprint and splits the garden wall around a 2.46 m opening. The door assembly and the gap share that face. [Street resolution](../src/world/construction.js) traces plots and collects fittings. [Walking ground](../src/survey/walkingGround.js) combines the resulting obstacles with pavement elevations and site boundaries.
4. **Delivery.** [The scene builder](../src/core/scene.js) collects repeated geometry and placements. The live viewer can inspect these directly. The [compiler](../tools/compile-city.js) also produces the geometry, door records and physical data that a compiled visit needs. The [workshop](workshop.md) can inspect the chamber alone, while an [area audit](survey.md#area-checks) includes nearby walls, steps and paths.

## Coordinates and ground

[Survey plans](../src/survey/) use metres east and **south** of British National Grid E451000 N206500. Carfax at `(333, 323)` is E451333 N206177. [`world(a, b)` and `grid(x, z)`](../src/survey/southRoads.js) convert between the survey and the rotated horizontal axes of the scene. World `y = 0` is 64 m above datum. [`heightAt(x, z)`](../src/landscape/terrain.js) samples the terrain. A pavement, bridge deck or indoor floor can sit above it.

| Subsystem | What it owns | Entry points |
| --- | --- | --- |
| Street plan | Road alignments, kerbs and variable footway widths | [plan](../src/survey/plan.js), [street profiles](../src/survey/streetProfile.js) |
| Plots | Building outlines, infill exclusions and spatial queries | [plotscape](../src/survey/plotscape.js), [plot index](../src/survey/plotIndex.js) |
| Street surfaces | Carriageways, paving, surface materials and contact heights | [roads](../src/landscape/roads.js), [cover](../src/landscape/cover.js), [surface lookup](../src/world/surfaces.js) |
| Landscape | Grading, parcel boundaries, planting, fields and growing conditions | [fields](../src/landscape/fields.js), [trees](../src/landscape/trees.js), [habitat](../src/landscape/v2/habitat.js) |
| Water | Channel levels, banks and the visible water surface | [waterways](../src/water/waterways.js), [canal levels](../src/water/canalLevels.js), [surface](../src/water/surface.js) |

The [Botanic Garden](../src/survey/botanicLandscape.js) is a small example of the landscape pipeline. Parcels describe land use, paths cut through it and individual trees carry position, species and height. The [landscape compiler](../tools/landscape/compile.mjs) combines those records with terrain. [Stand generation](../src/landscape/v2/stand.js) accounts for neighbouring crowns. The [specimen builder](../src/landscape/v2/specimen.js) supplies close branches and shoots.

### Rivers and retained ground

The [upper Windrush survey](../src/survey/windrush.js) sets out each reach downstream. Name a node at every split, return or change of grade. Its reference level fixes the bed and banks. Controls assign flow in cubic metres per second to the next length. A covered passage carries flow across an obstruction without cutting an open channel. The [network compiler](../src/landscape/riverNetwork.js) checks the direction of fall and balances each node. A node stage override changes the water surface independently of the reference level. A survey row can supply measured left and right offsets and a bed ordinate in its fourth field.

For a lawn behind a wall, a wharf or a level towpath, add a line to [retained banks](../src/survey/retainedBanks.js). Reuse the masonry centreline and thickness in the builder. Looking along the line, `side: 1` retains land on the left and `side: -1` on the right. Set `water` and the finished ground `crest` in world metres. Measure `flat` from the centreline, then allow `blend` metres to meet the inland survey. Choose `turf`, `gravel` or `earth` for the finish. The [ground section](../src/landscape/retainedGround.js) holds that width through bends, shortens the inland blend at tight returns and tapers the ends. Split acute returns where there is insufficient space for the flat strip. The masonry builder owns the visible face, coping and obstacles.

[Surface pages](../src/landscape/surfacePages.js) carry cross-sections for surveyed banks and sparse samples for irregular margins. The [Rust surface builder](../sim/core/src/landscape.rs) makes triangles and stone deposits on demand in WebAssembly and Metal. The physical city indexes the surveyed sections for contacts without loading any visible meshes. Ordinary margins use the coarser terrain in the offline simulation.

## Loading and rendering

The [workshop](../src/app.js) runs [district builders](../src/city.js) and `resolveStreets` directly. The [viewer](../src/simulation.js) opens a session and loads the surrounding artwork concurrently.

The compiled [district loader](../src/core/districts.js) prioritises a destination and then nearby streets. [`cityArchive`](../src/core/cityArchive.js) coordinates downloads and [`stream`](../src/core/stream.js) decodes packets in a worker. Installing and retiring districts changes visual resources. Physical routes, doors and collision surfaces belong to the compiled city and remain available wherever the camera goes.

[Rendering](rendering.md) explains how the WebGPU and WebGL backends use that scene. The [capacity profile](../src/engine/profile.js) sets memory budgets, pixel and shadow limits, and the initial graphics preset. Compact starts on Performance and full starts on High. You can change the preset while playing. [Touch controls](../src/viewer/touch.js) adapt input to the screen independently.

## Movement and street life

The [Rust simulation](../sim/core/) runs as WebAssembly in a dedicated [browser worker](../src/engine/simulation/bridgeWorker.js), as a native library on Apple and in the [offline runner](../sim/cli/). The [bridge](../sim/bridge/) exposes commands, events, checkpoints and nearby poses. The camera can return to any part of the city without spawning new traffic.

Both viewers feed committed rows to the [Rust presentation sampler](../sim/bridge/src/presentation.rs). It matches identities across frames and supplies interpolated poses, gait cycles, steering, chassis angles and axle travel. The [mounted camera](../sim/bridge/src/camera.rs) uses the same chassis angles and the vehicle's measured seat. The [rig functions](../sim/bridge/src/rig.rs) use wheel contacts, vehicle measurements and boarding state to turn the wheels, pivot the shafts and cab doors, fit passengers and attach harness pieces. Each viewer handles input, terrain probes, skinning and drawing. The browser reuses the worker's compiled module in a separate display instance. The offline runner needs no presentation state, and saves contain only the simulation.

The [city baker](../tools/sim-world.js) reads the compiled physical survey. Doors, walking and road graphs, crossings, service routes, obstacles and roof data enter the immutable [city](../sim/core/src/city.rs). The [simulation](../sim/core/src/lib.rs) advances it at 60 ticks per second. Commands, weather, schedules, positions and queues determine what happens next. Changing the camera or the lighting preview leaves city time and the residents' plans alone.

| Question | Where to look |
| --- | --- |
| Why is a person here? | [Population estimates](survey.md#residents-and-patrols) weight each district. [Daily plans](../sim/core/src/population/plans.rs) choose connected homes, schools, workplaces and errands. A walk node without a door represents an inferred address. Each [police beat](../sim/core/src/population/patrol.rs) follows a continuous circuit back to its station. |
| Why did someone stop or cross? | [Routing](../sim/core/src/population/routing.rs) accounts for exposure and path width. [Movement](../sim/core/src/population/movement.rs) predicts encounters and reserves each stride, including extra space for a dog or pram. [Street interactions](../sim/core/src/population/street.rs) use the vehicle’s wheels, shafts and horses for clearance and estimate how much road the driver has to stop. [Population](../sim/core/src/population.rs) wakes residents as departures and reserved movements come due. |
| Can the player step here? | [Player movement](../sim/core/src/traffic/player.rs) checks the [physical survey](../sim/core/src/space.rs), vehicles and other walkers. Relocation acts on the player. |
| Which way will a cab turn? | [Traffic](../sim/core/src/traffic.rs) owns drivers and fares. [Road search](../sim/core/src/traffic/road.rs) finds a path to the pickup or destination. |
| Where is a station horse? | [Taylor’s stables](../sim/core/src/traffic/yard.rs) tracks seven horses, three hansoms and their crews between New Inn Yard and the station. The [yard display](../src/viewer/stableDisplay.js) uses the horse’s identity and distance travelled through each change of harness. Inspect `summary.traffic.yard` in an offline run for the rank queue, duty stages and rest times. |
| Where are the working teams going? | [Duties](../sim/core/src/traffic/duties.rs) choose synthetic errands. [Fleet assignments](../sim/core/src/traffic/work.rs) reserve space to stop. [Dispatch](../sim/core/src/traffic/dispatch.rs) chooses left-hand routes, accounting for narrow approaches and the cost of turns. |
| How does driving work? | The [garage](../sim/core/src/traffic/garage.rs) checks the boarding space and approaching traffic. [Driving](../sim/core/src/traffic/motor.rs) follows four wheel contacts over the [surveyed ground](../sim/core/src/space.rs). The viewers animate the wheels, teams and occupants from travel, steering and body attitude. |
| What moves on the tracks or canal? | [Services](../sim/core/src/services.rs) coordinate trains and boats with [crossings](../sim/core/src/crossing.rs) and [canal locks](../sim/core/src/services/canal.rs). |

The [offline runner](../sim/cli/src/main.rs) calls the Rust library directly. The [browser worker](../src/engine/simulation/bridgeWorker.js) and [Apple client](../mac-native/Sources/SimulationClient.swift) use the [bridge](../sim/bridge/src/lib.rs). To investigate someone's route, [inspect the person by ID](survey.md#simulate-street-movement). For a misplaced figure on the correct path, check the [sampled motion](../sim/bridge/src/presentation.rs) and follow it through [street display](../src/viewer/sharedStreet.js) or the [Apple renderer](../mac-native/Sources/SimulationDisplay.swift).

The [building workshop](workshop.md) uses the source viewer and its local floor and clearance functions. [The Radcliffe Camera](../src/districts/radcliffe/cameraFloorWalk.js) illustrates overlapping floors. A local workshop view establishes the model and its immediate clearance. Check a complete journey with the same baked city as the simulation viewer.

[Build and cache layout](build.md) · [Rendering](rendering.md) · [Workshop](workshop.md) · [Survey and movement tools](survey.md)
