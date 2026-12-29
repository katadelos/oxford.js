# How Oxford fits together

Oxford has one set of buildings, streets and landscapes. The development viewer runs their JavaScript builders in the browser. The production build runs those builders ahead of time and streams the resulting streets. Both paths meet in [`src/app.js`](../src/app.js), which connects the world to the simulation, camera and renderer.

```text
survey coordinates + terrain + building recipes
                     │
              world construction
               ┌─────┴─────┐
          live scene    city compiler → street archives
               │                              │
               │                      district loader
               └─────────────┬────────────────┘
                      scene + physical data
                        │             │
                lighting, detail   simulation ← input
                        │             │
                        └── renderer ─┘
```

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

## Loading and rendering

In [`app.js`](../src/app.js), `import.meta.prebuilt` selects the compiled path. The source path runs [district builders](../src/city.js) and `resolveStreets` directly. Both call `populate()` once the local ground can answer queries.

The compiled [district loader](../src/core/districts.js) prioritises a destination and then nearby streets. [`cityArchive`](../src/core/cityArchive.js) coordinates downloads and [`stream`](../src/core/stream.js) decodes packets in a worker. `installDistrict` adds lighting, detail groups and doors. `retireDistrict` releases visual resources and door registrations. [Physical pages](../src/world/physical.js) retain visited collision data for journeys that continue off camera.

[Rendering](rendering.md) explains how the WebGPU and WebGL backends use that scene. Device capacity controls memory budgets, graphics settings control image quality, and [touch controls](../src/viewer/touch.js) adapt input to the screen. These decisions are independent.

## Movement and street life

The browser connects [controls and camera modes](../src/viewer/) to the world in `app.js`. A camera can follow a person, train, cab or aircraft. The simulation owns the underlying movement.

| Question | Where to look |
| --- | --- |
| Can the player step here? | [`walker`](../src/engine/simulation/walking.js) checks local floor functions, crossings, traffic and street clearance. A floor height selects a deck, `null` blocks a step and `undefined` leaves the decision to the street. [The Radcliffe Camera](../src/districts/radcliffe/cameraFloorWalk.js) illustrates overlapping floors. |
| Why did someone stop or cross? | [`life`](../src/activity/life.js) supplies footways, doors and carts to [pedestrians](../src/engine/simulation/pedestrians.js). [Steering](../src/activity/steering.js) and [right of way](../src/activity/rightOfWay.js) govern local encounters. [Street figures](../src/viewer/streetFigures.js) turn poses into visible bodies. |
| Which way will a cab turn? | [Traffic](../src/engine/simulation/traffic.js) owns routes and vehicle poses. [Cab roads](../src/activity/cabRoads.js) and [cabs](../src/activity/cabs.js) handle journeys. [Carriage](../src/viewer/carriage.js) handles the passenger view. |
| What moves on the tracks or canal? | [Shuttle](../src/rail/shuttle.js) connects the rail [network](../src/rail/network.js), [timetable](../src/rail/timetable.js) and rolling stock. [Working boats](../src/water/workingBoats.js) use [canal routes](../src/water/canalRoutes.js) and [lock traffic](../src/water/lockTraffic.js). |
| Where do weather and sound enter? | [Environment](../src/lighting/environment.js) supplies light and atmospheric state. [Soundscape](../src/activity/sound.js) uses camera position and local activity. Trains have their own [sound sources](../src/rail/sound.js). |

[`streetClock`](../src/activity/streetClock.js) advances pedestrians and carts at 30 Hz. `renderFrame` in `app.js` updates the camera and uses the clock's interpolation fraction to draw between steps. For a person who takes the wrong route, inspect the simulation. For feet that slide on the correct route, follow [street poses](../src/activity/streetPoses.js) through the figure drawing code.

[Build and cache layout](build.md) · [Rendering](rendering.md) · [Workshop](workshop.md) · [Survey and movement tools](survey.md)
