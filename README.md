# oxford.js

oxford.js is a Three.js street viewer of Oxford, England as it might have appeared between 1897 and 1914.

It is a test case to explore the geospatial capabilities of modern frontier LLMs.

The viewer is entirely AI generated with no human intervention other than steering.

See the [research guide](research_material/README.md) for historical maps, photographs, directories and building records. [AGENTS.md](AGENTS.md) covers survey coordinates, modelling and visual checks.

## Build and run

Edit the root `index.html` and its source modules. Run `make dev` to work locally. For the [hosted site or single-file download](#build-the-pages-site-or-the-download), use Make, Python 3.12+, a stable Rust compiler, libdeflate with pkg-config, Node.js 22.12+ and Playwright Chromium. Install the compression library with `brew install libdeflate pkgconf` on macOS or `sudo apt install libdeflate-dev pkg-config` on Ubuntu. Install local dependencies from the project root. Git ignores `dist/`.

```sh
npm install --prefix .cache/oxford --no-package-lock --no-save --ignore-scripts playwright@1.66.1 esbuild@0.25.12 meshoptimizer@1.0.1
PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/oxford/browsers" .cache/oxford/node_modules/.bin/playwright install --only-shell chromium
```

### Build the Pages site or the download

Run from the project root after installing the compiler dependencies above. Use a current stable Rust toolchain. The same Node, Playwright Chromium, esbuild and meshoptimizer installation serves both targets.

| Command | Files to open or serve |
| --- | --- |
| `make dev` | Serve the [source viewer](http://127.0.0.1:8000/) on localhost. Reload after editing. |
| `make pages` | Serve `dist/pages/` over HTTP. Touch and desktop share one street archive in WebGL and WebGPU. Equivalent to `python3 tools/build.py --pages-only`. |
| `make build` | The same hosted site plus `dist/index.html`, a self-contained WebGL viewer that opens directly from disk. |
| `python3 tools/build.py --windrush` | Serve `dist/windrush/` for a separate western-valley build. Its default start is Horseshoe Willow. |
| `make survey` | Generate the modelling atlas and numeric city record together. See [Modelling atlas](#modelling-atlas) for survey dependencies. |
| `make clean` | Remove the normal Pages, download and survey outputs and their manifests. Keep the city cache, map sheets and separate Windrush preview. |

For a hosted preview, run these commands and open [Carfax](http://127.0.0.1:8080/#carfax).

```sh
make pages
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist/pages
```

Stop the server with Ctrl-C. To prepare the same streets for offline use, run `make build`. With unchanged inputs the compiler builds just the missing offline module and assembles the download. A Pages-only build leaves an existing download alone, so run the full command before sharing that file. The hidden files in `dist/` belong to the local build. Distribute the whole `dist/pages/` directory or the single `dist/index.html`.

#### What a change costs

- The driver checks input and output paths, sizes and modification times. An unchanged target prints `Oxford viewer is up to date`. A missing output triggers a rebuild even when the source has stayed the same. The compiler records imported scripts per target. A JavaScript helper imported under `tools/` enters the input list on the first build that uses it.
- Changing the loading screen, `tools/loader.js` or a map sheet can reuse the shared street archive and the existing JavaScript bundles. The compiler separately tracks the terrain link, painting sources and ground-cover markup used by the scene.
- Each viewer and asset bundle records its own imports in `bundle_inputs` in `dist/.viewer.json`. Editing `tools/webgpu/viewer.wgsl` rebuilds just `webgpu.bin`. A wardrobe edit affects `people.bin` and the standalone download, which embeds the figures. Both hosted viewers fetch the figures from the same file. The build prints the names of the bundles it reuses.
- The [Eagle and Child board](src/districts/north/eagle.pixels.js) and [shop lettering](src/core/sign.pixels.js) draw on first sight. Editing those drawings rebuilds the viewers while keeping the street archive. Changing the board dimensions or a tint shared with the shop door also affects construction.
- After a full `make build`, edit an address in the [High Street shop schedule](src/districts/central/highShops.js) and run `make build` again. For example, changing Wyatt & Jackson’s paint prints `Independent construction: high-street/143`. The compiler compares [resolved plans](src/districts/central/highPlans.js) before opening a site. It calls the [premises builder](src/districts/central/highPremises.js) once per affected address in each survey and drawing pass. Chromium and the other building constructors stay idle. The hosted viewer uses updated shell, detail, door and lighting packets. The download embeds the edited schedule alongside the reusable program.
- `District modules` counts individual source files compiled or reused across the districts, colleges, university and Union. The survey and the download share the [parallel module cache](tools/district-modules.cjs). Both resolve imports at link time, so a shared helper can change without recompiling each of its callers.
- `Independent streets` reports direct paint edits and the tiles that contain them. For example, edit the sleeper colour at [Witney Station](src/districts/north/witneyStation.js) and repeat `make build`. The compiler records where a six-digit colour literal or a local paint constant lands in the street. Rust repacks the affected instance columns. A tile shared by several authors retains their other edits. The standalone viewer reads the same paints beside the shop schedule. Changes to glazing, reflected light, surface classification, shared drawing inputs or geometry can require a new survey.
- Independent construction also covers the 37 premises in that schedule, the [Eagle and Child](src/districts/north/eagle.js) and the [surveyed district drawings](MODELLING.md#reuse-a-surveyed-district). A complete survey supplies their ground samples, surface finishes, door approaches and neighbouring light sources. The compiler compares footprints, obstacles, openings, placements and fixtures before reusing these measurements. A change in reflected colour can update a neighbouring light page. An altered party line, entrance position or set of receiving surfaces requires a fresh survey. `Building inputs require a fresh city survey` means the build continues through that wider pass.
- Changes to shared construction code, street geometry and terrain can replay the survey and drawing passes. The compiler checks each packet's input geometry, transforms, materials and instance data before calculating visibility, distant shapes or packed columns. It can reuse a street even when its tile number changes. The `reused before packing` count refers to shared street tiles. On parallel builds the compiler transfers groups of streets to its workers, keeping a separate cache key for each street.
- `Shape libraries` counts shared geometry and texture pages reused before welding vertices and simplifying carvings. A library can be reused when its inputs and dictionary slots match. A street can change its use of a carving without changing the carving itself. A changed section or texture rebuilds its library. The archive, lamp, lighting and surface counts measure separate work.
- The world compiler grades the initial survey once for both layouts. Windrush can use the same surface. Local railway cuts and foundations still run in district order. A window width edit can reuse the graded terrain and the painted streets. The terrain comparison covers all three height arrays and their layout. The road pass also compares the projected street profiles, building outlines and painting code. Moving a footprint can invalidate paint without changing any heights. Reusing a painted sheet requires its directory, planting mask and every occupied page.
- Both layouts can read the last city's tree library. The compiler keeps the grown branches, crown clusters and foliage images by species, seed and form. It tracks the imports of field trees and specimen stands independently. Changing the branch selection in one family regrows that family. Editing a shared growth rule affects both. A bark texture change can reuse the existing growth. Moving a stand still resolves spacing, competition and placement at its new coordinates.
- `District plans` counts saved drawings reused by a city survey. Up to three workers draw the misses while the western survey runs. Both layouts consume each drawing as it becomes available. The shared survey resolves openings and fittings in street order. The drawing pass packs each district into local groups of shell and detail tiles. For a batch of independent edits, up to three Node workers join the main thread and start the largest drawings first. Door records and tiles retain their original order.
- For a paint edit in [New Inn Hall Street](src/districts/central/innEast.js), `make build` prints `Independent construction: district/central/innEast`. Node rebuilds the affected district from its saved ground, checks the shared survey inputs including planting, and updates the hosted tiles and lighting. The download also rebuilds its embedded source program. Changing imports, the surrounding street or the physical measurements calls for the full survey.
- Both layouts share a saved library of [local house plans](MODELLING.md#reuse-a-local-house-plan). The log counts placed buildings and distinct plans reused from the last build. A change to a villa's ridge selects a different plan. Moving the same villa can reuse its local members while placing the walls and collision body on the new site. Changing the drawing or its imports invalidates the family's plans. Final batches, neighbouring wall cuts and street clearances still use the assembled district.
- `Opening cells` counts [automatic opening fits](src/world/openings.js) reused from earlier builds. `from other target` counts fits borrowed between the full city and Windrush. The shared count includes matching desktop and touch jobs solved during this build. A paint change that leaves the glazing classification intact can keep a fit. Moving a wall, including a blank return, makes the compiler check the affected cells again. The [96 m cells](tools/opening-cells.js) include panes reaching across an edge and the possible hosts of those panes. The street still draws each member once in workshop order.
- Classical columns, Keble spandrels, Balliol tracery and selected Gothic windows reuse [local shapes](MODELLING.md#reuse-a-local-house-plan) within each layout. The compiler follows each drawing module's imports. Editing Balliol lace leaves the Keble spandrels available. Editing a shared profile invalidates the drawings that import it. The compiler still sets out the row, cuts the host wall and places each member. For columns, `repeatColumn` takes surveyed positions and one specification. Set `horizon: false` for a near-only order. The workshop draws directly from source.
- The compiler resolves five physical plans for a full city. Central infill supplies the accepted plots. Oxford and the western valley each have a paving plan and a planting plan. The touch pass owns the walking survey. It releases each plan to the desktop pass as soon as it has checked the saved measurements or written a replacement. The drawing pass supplies one set of meshes, colours, finishes and placements for both devices. Each pass produces its own road paint and lamp lists. A regional build needs only the western pair.
- A [field plan](tools/field-plan.js) stores placements first, followed by the survey points where a tree, bank or hedge was admitted or refused. If obstacles, plot mask, crossings and terrain match, the compiler reads only the placements. Moving a wall makes the survey check the saved points against the new site. A change to the grade also rechecks the heights sampled by the planting rules. Changed decisions, corridors or planting rules trigger a new plan. Desktop receives only the checked placements. A clipped boundary keeps its brush direction and gates. The current ground still determines root levels and bank profiles.
- Central infill records one decision per candidate in survey order and a half-metre occupancy mask. Reuse requires the same street centre lines, widths, sections, outlines, candidate list and exclusion rules. Accepted plots still draw at the current ground level. Two proposals at the same centre keep separate decisions.
- Street clearance reads the placement columns of each box and cylinder against current ground and deck heights. A beam over a slope is checked along its span. The walking survey keeps one bit per candidate to record whether it survives containment. Reuse requires the same ordered centres, axes, extents and raised flags. A raised shop case can limit shoulder room while leaving space for a kerb beneath it.
- A [pavement plan](src/survey/pavementArchive.js) stores the start, end, width at each end and kerb drop of every fitted panel. Both drawings use the same stone beds. Only the walking survey indexes clear widths and route anchors. Reuse requires the same outlines, narrow projections, fittings, ordered street sections, trace identities and deck rules. A window edit above the pavement can skip the spatial cuts. A source workshop runs the cutter directly.
- The cover pass compares page order, layer geometry, materials, colour and growth masks, and the surveyed tree and boundary records used to shade the soil. Custom brushes record their path commands, transforms and stroke settings for each pass. A painter that needs to read canvas state or use a `Path2D` must supply an explicit recipe describing its inputs. A missing page invalidates the group before its overview is accepted.
- The base field grid depends on the original colour sheet, the browser and the sampling code for each layout. Replaying a street uses the stored grid. An edit to the sheet resamples it.
- Walking graph reuse depends on the projected roads, crossing identities, deck levels, terrain, pedestrian obstacles, street fittings and laid surfaces. The [plot index](src/survey/plotIndex.js) defines the same half-metre grid for infill construction, local workshop checks and archived walking. The route compiler reads the accepted cells and physical columns. A different way of drawing the wall can reuse the route graph. Enclosing an alley can affect the graph even if the facade is unchanged.
- The native compiler builds lamps, architectural surfaces and indirect lighting in one executable. Each pass checks its own source, shared dispatcher and measurements. The browser sends a compact key for each measured column first. It uploads geometry only for a job that needs recalculation. A change to probe placement can reuse the stonework. The host checks lighting strips together. A missing strip or a different input sends the measurements to the native compiler, which can still reuse individual pages. Oxford and the western settlements keep separate lamp records.
- The standalone build records the byte ranges of embedded assets. When the previous complete output and the source asset still match, the writer copies that encoded range directly into the new HTML. A changed picture or sound is encoded from its source. A Pages-only build has no embedded ranges.
- Layout times are cumulative milliseconds from the compiler page opening. Subtract adjacent readings to time one phase. From `source`, the western run records `westernBuildings`, `westernStreets`, `westernFields` and `valley` (survey capture and ground pass). The full city continues through `grade`, `buildings`, `streets`, `fields` and `city` (Oxford survey capture). The survey reports `bakes` after the atlas. The drawing pass reports `bakes` after surface treatment, atlas and spatial layout, `libraries` after shared geometry and `tiles` after packet lookup and packing. Publication takes additional time. Use the workshop for repeated geometry edits, then package the joined scene.
- The compiler overlaps the native Rust build with the western survey. On machines with at least 14 GiB of memory and four available processors, the survey and drawing passes can run together. Larger machines can simplify relief in up to six workers. One Rust process packs and compresses streets across up to eight threads. The workers handle only changed geometry and the archive writer preserves survey order.

#### Where a street is resolved

`src/world/construction.js` owns grading order and the transition from placed architecture to traced plots, street fittings and paving. The compiler and source viewer consume that same pass. `src/districts/windrush.js` lists the western builders in survey order. Both the regional entry point and the Oxford outskirts use that list and the survey frame in `src/districts/district.js`. Add a western builder to the list once so the workshop also discovers the correct frame.

`src/world/placements.js` owns the typed placement columns. Interactive workshops bind the columns to live meshes. During packaging, each workshop writes its static batches to a [placement list](tools/placement-list.js) in a single district frame. Fittings, weathering, lighting and the street packer read those same columns. A detail switch keeps the whole set of records beneath it. The drawing pass retains the full architectural detail and divides short-range fittings into smaller cells so a phone can retire them independently.

The [opening solver](src/world/openings.js) matches doors and panes to wall faces, then joins backing boards, sills and bars to the panes. The source workshop solves the requested scene directly. In production the first layout to request a new set of measurements supplies its solution to the [compiler host](tools/opening-jobs.cjs). The other layout can reuse the relationships when the ordered measurements agree. [Reveal construction](src/core/reveals.js) applies the current materials, hinge operation and wall cuts in both cases. Keep all positions in the original rigid frame until the measurements are complete.

`tools/compile-city.js` coordinates construction, lighting and door records. `tools/ground-archive.js` owns elevation tiles, road painting and soil pages. `tools/walk-archive.js` resolves pedestrian routes against the assembled ground. Static architectural placements use twelve floats per transform. The archive keeps full colour precision. The touch worker writes affine instance colours directly to normalised RGB bytes and accounts for that smaller allocation in the street budget.

`tools/street-layout.js` groups objects by location and viewing distance before `tools/pack-city.js` assigns shared shapes and encodes each street. A painted window can travel with its own texture. Plain leaded lights travel with their neighbourhood. Wide objects and skyline groups have a limit on the spread of their centres as well as a size budget. A single large object stays intact. Changing the spatial cuts lets the packer reuse packets with unchanged contents.

[Compiler jobs](tools/compile-jobs.js) process the shape libraries first and the streets second. The packer reserves dictionary slots in survey order, including slots for cached files. A street that needs a new distant frontage can request the welded faces of a shared carving even when its library was reused. Worker completion order does not affect the slots or street numbers.

The compiler groups more lookups together after a run of cache hits and returns to smaller groups when it finds changed geometry. `tools/city-packets.js` groups small files for local transfer to the compiler host. The [Rust street writer](tools/tiles.rs) encodes vertex deltas, normals, indices, affine transforms and colour dictionaries, then writes the final page offsets. Each street has its own gzip stream so a visitor can fetch just the streets in view.

Hosted builds exclude `src/world/construction.js` before traversing the districts. A live reference to that pass fails the bundle. Source and standalone builds run it directly. Keep named views and deck profiles in survey or plan modules that can be imported independently. For example, [the west catalogue](src/survey/westPlaces.js) assembles village views, while [the Camera room plan](src/districts/radcliffe/cameraRoomPlan.js) supplies both the bookcases and their walking clearances.

For a texture drawn on first sight, keep the recipe beside the building. [The Eagle and Child recipe](src/districts/north/eaglePaint.js) creates the texture and sets its colour space during construction. Export the function returned by `lazyTexture`. Give it a distinct name and pass only serializable arguments after the mesh. Import the recipe in both the building and [the archive reader](src/core/cityArchive.js), where it belongs in the `textureReader` list.

Put canvas drawing in a sibling `*.pixels.js` module and attach the draw callback inside `if(!import.meta.worldCompiler)`. The compiler excludes these imports and rejects a surviving reference. Keep shared measurements in an ordinary module. At Duke Humfrey’s, [the binding widths](src/university/humfreyBindings.js) set both the [painted strips](src/university/library.pixels.js) and the [fold of the projecting book](src/university/humfreyStalls.js). The [atlas layout](src/university/libraryAtlas.js) owns the UVs. Only the drawing needs to know the colour of the leather.

#### Walking surfaces and clearance

[Obstacles](src/world/obstacles.js) supply clearance from surveyed rectangles. [Crossings](src/survey/crossings.js) and [local floors](src/survey/levels.js) share one [surface index](src/world/surfaces.js). Each walker, axle and fitting looks up one 128 m cell. Register the full ramp and shoulders in survey metres, with detached stairs or platforms in separate bounds. The sampler checks the exact shape and returns metres above world zero, or `null` or `undefined` outside it. Within a stage, the first matching surface wins.

| Registration | Use | Example |
| --- | --- | --- |
| `deck(sample,bounds)` | Absolute floor before any ground or flags | Mill floor, station platform |
| `grade(sample,bounds)` | Replace or adjust the bed under the paving | Tom Quad |
| `landing(sample,bounds)` | Take the graded height and replace the paving | Canal wharf steps |
| `paved(sample,bounds)` | Meet or replace the finished pavement | Broad Street stairs, station ramps |

Use `[west,north,east,south]` for the bounds. Use `.inside` when the neighbouring ground owns the boundary itself. Mark a water crossing explicitly, for example `deck(hardwickDeck,[-14017,-355,-13998,-344],true)`. The same sampler must find a surface at that point for the route to cross water. Floor height alone cannot open a passage through a collision body. Map outlines are a separate product.

Keep the measured section with the survey. For example, [Witney station levels](src/districts/north/witneyStationLevels.js) supply bridge crowns, crossing boards and the platform datum to both the [station builder](src/districts/north/witneyStation.js) and the walking index. If construction measures a landing after grading, keep those measurements in one array and register it in [levelState.js](src/survey/levelState.js) under its region. Restore the existing array so the original approaches keep their references. The canal bridges use this path for their ramp ends.

Roads and route choices belong in the street survey. [Osney](src/districts/west/osneyStreets.js) supplies the same lines to the street plan, plots and pedestrian trips. The [mill survey](src/survey/millLevels.js) combines floors, stairs, machine footprints and operator positions. It can answer a clearance query without creating a worker or a loom. Keep drawing and animation imports in the corresponding builder.

#### Archive, workshop and simulation

The archive worker restores positions from differences between successive coordinate bit patterns, rejoins physical columns and expands ground colours before handing the arrays to the viewer. These steps preserve the original numerical precision.

The compiler caches whole tree forms by species and growth seed. A street requests the forms it uses. The [tree drawing code](src/landscape/v2/treeShapes.js) takes the fitted centre line, radii and number of sides of each branch, plus the centres and spread of leaf clusters. The viewer draws each shared shape once from these double-precision controls. The compiler accounts for the expanded vertices and indices in the street's memory budget. The archive contains no instructions to regrow a tree or settle competition between neighbours.

For a large painted surface confined to one site, mark the texture with `map.userData.local=true`. The [street layout](tools/street-layout.js) groups its uses under their own bounds. The [Covered Market](src/districts/central/hall.js) shares the sawdust texture between the meat aisles across two street cells. The clay floor has separate bounds. Use the normal street grouping for a texture repeated across different sites, since a single envelope around all its uses could span the city.

`src/core/inspection.js` is the source workshop's entry point for placement attribution, measured work and spatial queries. Pass a custom perimeter through `s.footprintPolygon(points)`. The workshop follows the original polygon through projection, including a footprint attached to a placed group. Keep calls to the observer optional. The packaged viewer imports no inspection tools.

The street clock advances traffic and pedestrians in fixed steps. `src/activity/life.js` publishes poses for each step. `src/viewer/streetPeople.js` schedules presentation and `src/viewer/streetFigures.js` selects the visible people, riders and shadows, then fills the instance buffers.

The [figure surfaces](src/activity/people/figure.js) supply both posed stone figures and moving people. Keep hats, aprons, bags and umbrellas in the [pedestrian wardrobe](src/activity/people/wardrobe.js). The mill yard and moving dray likewise share [wheels and blanket bales](src/architecture/freight.js). The [industrial range](src/architecture/industrial.js) belongs to construction. A change to a mill window leaves the dray’s code alone.

The [railway](src/rail/railway.js) owns service times, train positions, run-rounds and crossing protection. The [shuttle](src/rail/shuttle.js) selects visible consists and keeps nearby trains available for boarding and sound. A jump to departure advances every service. On the water, [canal traffic](src/water/canalRoutes.js) retains routes and lock reservations while distant hulls are out of sight. [Punt journeys](src/water/puntRoutes.js) use elapsed time so a boat can reappear in the right place without replaying missed frames.

Survey and workshop instrumentation share the Acorn import graph. For an isolated sheet with an explicit builder, the workshop checks the saved routing, layout and builder inputs before reusing its measurements. Changing an import or deleting a dependency invalidates the saved selection. Use `--context` when neighbouring buildings affect the decision.

#### Reuse and recovery

The hosted and full builds share one previous city in `.cache/oxford/city/`. A Pages build keeps the original graded relief needed by the download. Unchanged packets share storage through hard links. Keep the build cache and `dist/` on the same filesystem. Treat generated packets as read-only. The compiler stores each distinct compressed packet once in `objects/` and replaces `city.json` after both layouts finish. It checks the inode, size and modification time on reuse. A change to that stamp triggers a byte check. Missing or damaged packets are regenerated. The packer reads immutable binary inputs directly from the object directory. During publication it keeps unchanged public filenames in place and moves only new or displaced files through the same rollback journal as the HTML. The native Rust executable in `.cache/oxford/world-compiler` packs elevation tiles, encodes road and land cover palettes, filters ground overviews and checks street fitting containment. It uses libdeflate to compress each new street and shape library as an independent gzip stream. Each street has one file address across devices.

`make clean` followed by `make pages` can restore a complete matching city from cache. For a cold comparison, stop all builds, run `make clean`, move `.cache/oxford/city/` outside the checkout and run the same target again. Keep the installed compiler and browser in place. If an external sync tool preserves both file size and timestamp when changing content, touch the affected input or clean the outputs before building.

A build stages its outputs under `dist/`. If a source changes during compilation, the driver stops before replacing the previous site. Wait for the edit to finish and repeat the command. A failed publication rolls back the displaced files. Local build commands share a lock to limit peak memory, so a second package can wait for another checkout. Push and pull-request jobs build Pages. The manual workflow also produces the standalone download.

### Open a compiled street

With the server above running, try these starting points.

* Open [Carfax](http://127.0.0.1:8080/#carfax) and press **Enter** as soon as it appears. You can do this while the streets are arriving. The button also gives the browser a user gesture for audio. The loading screen closes when the viewer draws the first scene.
* Open [Witney](http://127.0.0.1:8080/#witney) in a fresh tab to start with the western survey. Select **Carfax** in the place list to bring in Oxford's walking routes, lighting and streets. A visit from a loaded city and a direct link have different download costs.
* Open [Bodleian](http://127.0.0.1:8080/#bodleian) for the grounded aerial screw. Choose **Walk** to continue on foot. During a flight the viewer keeps the landing streets ready while releasing distant districts.
* Pages uses WebGPU by default when the browser exposes it on localhost or HTTPS. Open [Carfax](http://127.0.0.1:8080/#carfax) or [Carfax with WebGL](http://127.0.0.1:8080/?native=0#carfax). **More controls → Dev tools → WebGPU** reloads the same view with the selected renderer. Choose **Use WebGL** if the adapter cannot start.

For offline use, open `dist/index.html` directly. This single file contains the WebGL viewer, graded terrain, pictures, music and OS sheets. It constructs streets on your device. Selecting a place beyond the initial area gives the pending construction more time between animation frames. Walking and flying continue to use the background construction budget. The module starts before the browser finishes parsing the embedded map sheets. Opening **OS map** (**M**) very early can leave the map loading until those sheets arrive. Keep the file intact. Opening the much smaller `dist/pages/index.html` directly from disk prevents the hosted viewer from fetching its files over HTTP.

#### What arrives before a visit

The browser requests the selected viewer, 20 m horizon, rig, field grid, compressed release catalogue and two shared directory files. `tiles.bin` groups streets by common drawing properties and stores the coordinates, sizes and library references in street order. `packets.bin` holds the 12-byte file addresses in that order. A shop repaint can replace the affected packets and their address list while the street directory and survey catalogue keep their URLs. The HTML pins both files to the same build.

The two renderers use the same survey. The shared shape and material dictionary reserves slots for groups of geometry and texture pixels. A street requests only its declared libraries, and its meshes wait for their slots to fill. A worker decodes the walking survey, terrain and indirect light while another handles street geometry. The camera can enter once the local ground, lighting, collision data, shared shapes and nearby streets are ready. A cold graphics driver can spend additional time compiling shaders. With sound enabled, pressing **Enter** starts the selected music and requests the foot and hoof recordings. Plot outlines and field boundaries load on demand for the map or a flight.

| Data | What stays available | What follows the visit |
| --- | --- | --- |
| Walking | Resolved routes, level tables and central plot mask | Yard and building obstacles, exposed fittings and pavement panels in 512 m cells, subdivided down to 64 m in dense streets. Each square with more than 2,400 records splits independently until that minimum size. The western valley uses one packet. Full projected bounds govern admission. Visited surveys remain available for pedestrians. |
| Door leaves | Occupied hinges keep their state | A 192 m group shares its physical door poses and approach nodes across layouts. Retiring a group releases its drawing and visit targets. |
| Terrain | Horizon and the terrain directory | Pregraded 4 m relief in 1,024 m tiles, with 48 reusable slots on touch and 64 on desktop. Wallingford uses one detached grid for all its destinations. |
| Ground cover | Field grid, town mask, page directory and seasonal tags | Full-resolution 128 m pages travel in groups of up to eight by eight. WebGL requests filtered layers out to the visible horizon. WebGPU uses its local window directly. |
| Road paint | A two-bit planting mask and the bounds of painted pages | Each visit reserves the paint around the destination. Walking and flying bring in neighbouring pages. |
| Street lamps and windows | Fixture positions and prism flags | Sunset, Twilight or Night requests the region's lighting lists once. The sky and street change together when the lists arrive. |
| Detailed soil | Survey bounds for the Botanic Garden and Crawley | Within 260 m of a survey, the viewer requests its stem list and 64 m soil pages together. A direct visit waits for that survey. Each stays available for a return visit. |
| Planting | A directory of local stands | An eight by eight group of 192 m cells carries tree crowns, hedge widths and walk margins. Draw batches use separate 512 m cells for compact groves and broad stands. Dense groves split into 256 m quarters. |
| Indirect light | The 128 m probe directory and uploaded volumes | Each download covers two rows of 32 probe blocks across seven layers. The compiler visits nearby pages together along a Hilbert curve and keeps each refined page inside a single strip. |
| Buildings | Shared shapes and paint definitions | Individual streets, groups of door leaves, detailed mouldings and local shape libraries. A delayed street can finish after other ready streets. |

The [walking network](src/activity/walks.js) keeps a single numbering for journeys across neighbourhoods. The compiler checks the line from each door to a connected walking node against the complete survey. It also checks both shoulders at each porter’s position. This lets a distant door load before its street without changing its approach. When a [physical page](src/world/physical.js) arrives, its fittings enter the local clipping index in their original survey order. Full projected bounds include the ends of skew rails and returns across page edges.

The street planner searches a 128 m grid for short-range details and a 512 m grid for longer views. The compiler projects static instance boxes through their world transforms for the street directory. The renderer keeps its wider culling spheres. The eye, any distant orbit pivot and the destination contribute candidates. The planner keeps resident streets and pending reads in consideration until their exact bounds, draw distance and memory cost have been checked. Ties follow the street directory order.

The [physical survey](src/world/physical.js) reserves the active crowd radius plus 48 m on arrival. Each 24 m of travel refreshes that margin and adds five seconds of movement, up to a total radius of 640 m. A jump reserves the destination separately.

For a desktop orbit within 14 m of the pivot at street level, the planner reserves the nearby streets around the whole circle. During turns faster than 90 degrees per second, distant packets keep their priorities until the turn slows for 80 ms or the eye leaves that circle. A destination, lens change or retry can still trigger a plan. Visibility and detail follow the actual camera every frame.

WebGPU tracks the [area of each sunlight projection](tools/webgpu/shadow.js) covered by a streamed group. Arrivals add depth. When a group leaves, the renderer clears its rectangle and redraws the overlapping casters. Moving the projection refreshes the whole map.

The masonry volume advances in two-metre strips. WebGL and WebGPU use the same tightly packed bytes. The WebGL [volume uploader](src/core/volume.js) expects unflipped R8 or RGBA8 data and uses the renderer’s texture binding cache.

WebGL reserves the filtered ground around a landing before showing the street. Each layer covers up to 256 neighbouring pages at quarter width and height. Four independently addressed bands of 64 pages let a nearby field arrive without the rest of the layer. The four-by-four filter averages premultiplied colour and keeps the crop tag from the centre sample. The camera angle, elevation and fog determine which further bands to request. Received bands stay available for return journeys and context restoration. `?world=full` reserves the complete overview.

Hosted elevation grids encode differences between successive rows of slopes. The 20 m horizon groups prediction errors by the roughness of the preceding row. The worker reconstructs unsigned 16-bit heights before a grid reaches the terrain texture or walking queries. The offline file separates high and low bytes of slope differences within each row. The worker restores both grids in place, then integrates the continuous series of heights across the two resolutions.

The compiler paints each road sheet continuously, including wall shadows and drainage. It then cuts the sheet into 256-pixel squares, omits empty squares and trims bare margins. The [road reader](src/landscape/roadPages.js) keeps the downloaded runs for return visits. WebGL places them on one texture and filters across page boundaries. It rebuilds that texture from the retained runs after graphics context loss. WebGPU reads the same runs into a moving 1,024-pixel window.

The [lamp atlas](src/lighting/lightArchive.js) stores each distinct lamp and window source once. Cell addresses are differences in list order. A zero reference takes the next source, and a positive reference counts back in groups of four values. Both renderers receive the original contiguous lists with the same subdivisions, ceiling heights and source order. Choosing daylight while the lists load cancels the pending evening change. Leaving Windrush at night keeps the valley lit until the larger survey is ready. `?world=full` includes the lighting lists at startup.

The hosted viewer waits for Wallingford's grid when starting there or preparing a visit. A distant view can also request the grid as the terrain comes into sight. The town stays resident for the rest of the session. Full-world and inspection loads include the detached grid from the start.

For each layout the compiler samples the field sheet at its working resolution. `fields.bin` carries the town mask and runs of identical crop tones and bearings. The viewer applies the day's palette, local parcel overrides and lanes. Source and standalone viewers sample the same sheet in the viewing browser.

A jump reserves its own approach while the current street is visible. Walking waits for the destination's physical survey. At a junction the original panel order determines which kerb wins, regardless of download order. The OS map keeps an overview and up to two local insets.

If a background request for a street, terrain tile or light volume fails, the viewer retries it up to three times at increasing intervals while it remains in range. The camera can stay still. An explicit visit can request the area immediately.

On both hosted profiles the nearest building uses the authored geometry. At distance the viewer selects relief by projected error. Compatible mouldings can share a mesh and architectural fittings can arrive separately. Where a building has a specially modelled distant silhouette it takes precedence over automatic relief simplification.

#### Serving and diagnosing a visit

Serve the entire `dist/pages/` tree. The HTML names the initial downloads, including a compressed catalogue of terrain, surveys and libraries. The browser fetches that catalogue alongside the viewer and unpacks it before starting the module. An interface edit can reuse the cached catalogue. Each street directory refers to its specific packets and shared geometry under `world/`. Tile numbers are local to that directory. Identical bytes keep the same URL across releases, even if the tile number changes. Revalidate the HTML and cache the content-addressed files as immutable. Open tabs still use their original catalogue, so keep previous objects available if those visits must survive deployment. Serve the compressed `.bin` files as binary data. The viewer itself decompresses the payload. A server that labels the stored gzip bytes as HTTP `Content-Encoding: gzip` can strip a compression layer before the worker sees it.

If startup fails, **Retry** reopens the page. A transient network or server failure on a streamed archive gets one retry before decoding begins. An unavailable street during travel leaves the existing scene in place. Try another destination, then revisit the affected one. For persistent missing files, check the failing URL against the catalogue and street directory loaded by that tab. A missing street and an unavailable shared survey affect different parts of the journey.

To compare load times, use the same direct link, renderer, viewport, touch capability and graphics setting. Press **Enter** at the same point. Measure until you see the street and can turn or walk. The progress bar, document load event and last request can all finish at different times. Separate first visits from repeat visits, and check that bandwidth limits apply to worker requests too. `?world=full#witney` explicitly requests all street geometry up front. It needs much more memory and bandwidth than a normal visit. The development server and the standalone download also do local construction work that Pages avoids.

### Controls and graphics

On mobile, tap **Fast** above the left stick to speed up while walking or flying manually. Tap it again to return to normal speed. Changing modes turns it off.

Tap the down chevron to collapse the bottom toolbar. The map stays in the bottom-right corner. Tap the up chevron to restore the toolbar. Where the browser supports fullscreen, choose **More controls → Fullscreen** or use the fullscreen button beside the map in the compact view.

Choose **More controls → Graphics** to change rendering quality. **High** is the desktop default, with anti-aliasing, contact shading, extended shadows and more detail at a distance. **Ultra** keeps a fixed resolution up to 4K on desktop and draws finer detail farther away. High and both Performance modes adjust resolution to frame times.

High and Ultra combine subpixel samples across frames. Both renderers check the previous depth when a surface comes into view. WebGPU also tracks the previous poses of pedestrians and the individual parts of street carriages and their horses. A newly visible part starts with the current frame.

Phones and tablets start in **Performance**, with longer views, individual lamp shadows and denser snowfall. From a central street, you can explore while the outer districts finish loading. **Performance (fast)** keeps lamp glow on the snow, shortens the street-level view and skips individual lamp shadows. All mobile modes use smaller maps, omit the finest architectural fittings and limit the resolution of the scene and shadows to reduce memory use.

The viewer starts with **Northern Lights** and **Snow**. Look toward the northern skyline for the brightest curtains, or choose **Clear** for an unobstructed sky. Choosing another time of day turns the lights off. Re-enable **More controls → Northern Lights** to return to night while keeping the selected weather.

Choose **More controls → Weather → Thunderstorm** for driving rain, stronger gusts and forked lightning. Thunder follows each flash with a delay that depends on distance. The storm clouds obscure the Northern Lights. The viewer softens flashes when your device requests reduced motion.

### Compare touch layouts

Run `make dev` and open [the mobile controls preview](http://127.0.0.1:8000/tools/mobile/). Switch between **Dock**, **Pocket**, **Guidebook** and **Current** inside the same loaded scene. On a wide desktop window choose **Rotate** to inspect the opposite orientation. Use a place fragment to start elsewhere, for example [Pocket at Carfax](http://127.0.0.1:8000/tools/mobile/?layout=pocket#carfax).

When checking the sticks, drag beyond the pad, switch tabs with a gesture held, and try the next movement immediately after returning. Each stick should release independently and the speed control should reset when the page hides. Test the delivered controls on a touch device as well. The preview is local to the source server and excluded from the Pages bundle.

## Illustrated map

Open **Map** (**G**) to explore Oxford. Drag to pan and pinch or scroll to zoom. Zoom in for smaller places or search for any viewpoint. The blue dot marks your position or orbit target. Select a place and choose **Visit** or, aboard the aerial screw, **Fly here**. Closing the map resumes the scene.

For the historic survey overlay, choose **More controls → OS map** (**M**).

## Pavement review

The [paving plan](src/survey/pavementPlan.js) sets the flags between surveyed kerbs and street-facing edges of the built plots. It follows skew walls, joins nearby jambs across short entrances and cuts around plinths. Flags continue under a projecting sill, but the covered part gives a walker no extra room. On open ground the survey supplies the width, estimated at 1.92 m where unrecorded. Use [pavement boundaries](MODELLING.md#lay-pavement-around-a-corner) to distinguish a wide public apron from a garden or to trace a corner. The same panels supply the walking surface, kerb height and pavement review.

Run `make dev` and open [Pavement review](http://127.0.0.1:8000/?lint=pavements#carfax) in a desktop browser. The source viewer scans the full model before drawing. Filter by **Centre** to start with walkers inside solids. **Shoulder** means less than 23 cm from the walking line to a solid. Search by nearby viewpoint or enter survey metres such as [443, 198](http://127.0.0.1:8000/?lint=pavements&at=443,198#carfax) for sites within 50 m. Choose **Show site** for a daylight view. Use **M**, **Top view** and **Plot outlines** to compare against the OS map.

The review queue and JSON are sorted by priority out of 100. [Start with scores of 90 or more](http://127.0.0.1:8000/?lint=pavements&min=90#carfax) or use the minimum score filter. Coordinate searches show the nearest match first. The score estimates the impact of a collision. Historical accuracy still needs review.

| Contact | Base | Penetration | Width | Length | Score range |
| --- | ---: | ---: | ---: | ---: | ---: |
| Centre | 70 | 0–15 | 0–10 | 0–5 | 70–100 |
| Shoulder | 40 | 0–14 | 0–10 | 0–5 | 40–69 |
| Paving only | 0 | 0 | 0–25 | 0–14 | 0–39 |

Each component in `points` is rounded to whole points and added to give `score`. Penetration scales with the distance inside a solid for centre contacts, or the shortfall from 23 cm clearance for shoulder contacts, capped at 23 cm. Width scales with the largest fraction of a flag’s width reached by an obstruction (`widthFraction`). Length scales with the sampled length of affected paving (`affectedLength` in metres), capped at 6 m. Ties favour smaller walker gaps, then deeper paving intrusions.

| Review | What to check first |
| --- | --- |
| Building | Projecting display, bay, wall, street furniture or missing footprint |
| Pavement | Width or bearing where flags extend into the solid footprint |
| Both | Footprint overlap with less than 46 cm left or an additional projection over 25 cm |
| Route | Walking line and collision boundary where the pavement has little or no measured overlap |

These are review suggestions. Verify the frontage and kerb against period evidence before editing. The lint samples clipped survey flags and registered hand-laid strips every 16 cm along and 8 cm across, reporting intrusions from 12 cm. It ignores isolated narrow fittings outside footprints unless a walker makes contact. It samples every link in the pedestrian network and each railway crossing route at up to 15 cm intervals against upright instanced boxes and cylinders at body height. A walker contact includes the obstacle dimensions and its bottom and top above the walking surface. Custom meshes, small details, crowd avoidance and unscripted detours can escape detection. Tapered posts and intentional thresholds can produce false positives.

**Save JSON** exports the full list. For an unattended scan, use Node with the `playwright` package and its Chromium browser, or set `CHROME` to a local Chromium executable. No running server is needed.

```sh
node tools/lint-pavements.cjs > /tmp/oxford-pavements.json
```

The command prints counts to stderr and returns a nonzero status on scan failure. Each entry groups nearby hits over up to 12 m. `at` locates the worst walker contact or deepest intrusion in survey metres. `from` and `to` locate the first and last samples. `depth` and `footprintDepth` are maximum measured reaches into the paving, overall and within traced footprints respectively. Negative `walkerGap` means penetration. `streetIndex` refers to `streets` in `src/survey/plan.js`. The `routeIndex` sequence starts with railway crossing routes, followed by public walking links in node order. `along` gives metres along that route. Indices can change when the model changes.

## Terrain and building review

Run all three checks against the finished static scene with the Playwright setup above.

```sh
node tools/lint-pavements.cjs --city > /tmp/oxford-city.json
```

The command prints coverage and leading sites to stderr. The JSON contains `coverage`, `findings` grouped by check and `shells` with plan polygons. Survey coordinates are metres east and south of E451000 N206500. The nearest viewpoint can be some distance from the finding. Use `at` for the exact sample. Scores out of 100 rank inspection priority. Each site retains the strongest hit within 12 m for terrain or 6 m for buildings.

- **Terrain** compares the middle walking elevation to the mean of two flanking samples on roads, paths, cross-sections, flags and walking routes. It requires at least 23 cm deviation and 12% grade. Deviation contributes 55 points, grade 30 and the smaller change on either side 15. Compare `groundDeviation` with `deviation` to identify deck or surface effects. Cross-sections and flag probes can extend beyond a bridge edge and receive a penalty when the surface diverges from the terrain.
- **Grounding** samples exposed rigid shell perimeters at intervals of at most 50 cm. It flags apparent unsupported gaps from 15 cm and ground rising at least 80 cm above the median exposed perimeter level. Peak discrepancy contributes 60 points, affected length 25 and footprint evidence up to 15. Inspect cellars, arches, piers and adjoining levels before changing foundations.
- **Intersections** clips oriented rectangles and tests common above-ground height. Shared area contributes 30 points, penetration 20, fraction of the smaller plan 20, common height 15 and footprint evidence up to 15. Nested, perpendicular and shared-level joins receive lower priority. Separate boxes can represent parts of the same structure.

Building checks use upright instanced boxes at least 2 m across both axes, 10 m² in plan and 2.6 m tall near ground level. Thin wall assemblies, roofs, curved and custom meshes may be missed. Invalid box transforms and footprints are counted separately. Shell and footprint indices refer to this run only.

## OS kerb alignment

Use the same Playwright setup as the pavement scan, plus Python with NumPy and OpenCV. Run from the project root.

```sh
python3 tools/lint_alignment.py -o /tmp/oxford-alignment.json
```

Open [alignment review](http://127.0.0.1:8000/?alignment#carfax) with `make dev`, press **M** and load the JSON. Select a ranked site. Blue shows the model centre, green the model kerbs, orange the inferred OS kerbs and magenta their midpoint. Toggle **Plot outlines** to check the underlying dashes. The label is the closest viewpoint. `shift` is the median in metres towards the right looking along the registered line. Check `shiftRange` for changes of direction. `kerbFraction` measures how often the model centre is within 1.25 m of either detected kerb.

The scan samples 20 m windows every 8 m on reasonably straight runs at least 16 m long and 3 m wide. It needs paired dashed lines in at least three consecutive windows on detailed sheets. Check `coverage` for confirmed samples. Gaps in evidence remain unassessed. Keble Road illustrates a centre following a kerb. Broad Street checks that varying carriageway widths and setbacks can coexist with a centred road.

Priority combines discrepancy (45 points), dash strength (20), length (20) and proximity of the centre to a kerb (15). Where a solid boundary persists, the scan compares the intervening strip with actual paving and nearby footprints. Misplaced paving indicates flags beside the model road but absent from the inferred strip. Walls, field boundaries, lettering and map registration can mislead the detector. Review the evidence before moving a road, pavement or frontage.

## Street life and sound

Try **St Giles** at midday to see carriages spread out across the avenue and pedestrians cut diagonally between the two pavements. Local drivers choose new turns around Oxford, favouring quieter streets between the regular through routes. Pedestrians walk alone, in pairs and in threes. They make room to pass, step out along the road and wait for gaps between teams. Fewer people and vehicles are out at night. Many walkers carry umbrellas in rain. The delivery rounds and crowd patterns are illustrative.

Walkers choose destinations at the start of each journey. Distance, likely use of a doorway, weather, the time of day and demand for a narrow passage influence the choice. A party can fall into single file and re-form beyond a pinch point. Pedestrians and drivers anticipate the horse, shafts and wheel tracks through a turn. After a prolonged wait, a driver can take a turn between groups of people crossing. Shop visits and journeys continue out of sight. Door uses and journeys are illustrative.

In the source viewer, open the [pedestrian inspector](http://127.0.0.1:8000/?inspect=walkers#carfax) and select someone in the street or on the 20 m plan. Blue follows the chosen route, red shows the next proposed steps and gold marks kerbs. The readout includes the destination, speed, available width, passing choice and carriage response.

Choose **Cricket at Balliol** for a view from beside the wicket. Matches also take place at Merton, New College, Worcester, Christ Church, Brasenose and University Parks. Play runs from **Morning** through **Afternoon** in **Clear**, **Scattered** or **Overcast** weather.

Choose **Punts on the Cherwell** to look upstream from Magdalen Bridge. Watch the punters plant their poles, push off and lift them clear of the water. Other punts pass **Cherwell bank** and the college barges below **Folly Bridge**.

At **Midday**, walk towards the pigeons feeding on the cobbles at **Carfax**. Look for cats on the kerbs, sometimes with a kitten following. A cat may crouch and rush at a feeding pigeon. Nearby people, horses, carriages and the flyer can also startle birds into flight. Watch for magpies and jackdaws on college ledges. Over town they fly alone or in pairs. Look for flocks of rooks over **Marston pasture**, kestrels over the meadows and grey herons along **Cherwell bank**. Barn owls fly at twilight and at night. Bird numbers and flight paths are illustrative. The red kites are a deliberate modern addition to the period scene. Watch cattle graze at **Marston pasture**.

A click, tap or keypress starts the sound. Footsteps, hoofbeats, wheels and crowd murmur follow nearby activity, including people behind you. Listen for water by the banks, occasional birds in daylight and a bell near Carfax. In rain, step inside the **Covered Market** to hear drops pattering on the roof. The flyer's sail and hub follow its rotation, with more wind as you pick up speed.

Choose **More controls → Music** to loop one of five original ambient pieces. **Off** leaves the street sounds playing. **More controls → Sound** mutes everything. The illustrated map pauses playback. Music and sound effects work offline.

## Hailing a carriage

In **Walk**, approach a road on the carriage network. Within three metres of the kerb or on the road, select **Hail a carriage** (**H**). Choose a **Hansom**, **Victoria**, **Brougham** or **First cab at hand**, then use the button below the list to summon it. A passing driver can pull up, or a cab will drive in from farther along the street. The distance shown counts down as the cab approaches. A soft gold light pulses under your cab until you board. You can give directions while you wait.

Choose **Broad Street cab rank**, **St Giles cab rank** or **Station cab rank** and enter **Walk** to find standing cabs. Select **Hire a waiting cab** and look for **Awaiting hire at the rank**. The driver waits while you choose a journey.

Use **Give directions** to search for a place or tap the map. Check the route and choose **Drive here**. For places away from a road the map shows the approximate distance from the drop-off point. **Take a drive** takes a passing carriage around its regular circuit, or a dispatched cab across town to another rank. Drag to look around, use **C** for the outside view and choose **Alight** or press **Esc** at any time. The cab returns to its rank or rejoins its round.

Drivers generally keep left, spreading out where the kerbs widen. They steer around trees and cab stands and can pass on either side when there is room to pull back in. They take queues into account when choosing a route and can divert during a journey. In **Walk**, leave space for horses and carriages. Drivers stop if you step into their path.

The carriage designs draw on [High Street in 1905](https://www.oxfordhistory.org.uk/high/history/transport_1905.html) and the [National Trust Carriage Museum guide](https://www.devonmuseums.net/includes/documents/The%20National%20Trust%20Carriage%20Museum%20Guide.pdf). The stands follow accounts of the [Broad Street cabmen’s shelter](https://www.oxfordhistory.org.uk/broad/history/cabmen_shelter.html) and [Jesse Barguss’s cabs in St Giles and at the station](https://www.oxfordhistory.org.uk/stsepulchre/burials/barguss_jesse_eliza.html). Exact stopping positions, routes and availability of private carriages for hire are illustrative.

## Working the Oxford Canal locks

Choose **Isis Lock**, **Wolvercot Lock**, **Duke's Lock**, **Duke's Cut Lock**, **Kidlington Green Lock** or **Roundham Lock**. Narrowboats travel and work the locks automatically. In Walk or Orbit near a chamber, press **L** or choose **Work lock** to take over. The boatman continues to steer.

Use **1** for the upper gate, **2** for the lower gate, **↑** to fill and **↓** to empty. **Space** carries out the highlighted action. Match the water level to the arriving boat, open its gate and wait for the boat to enter. Close the gate, change the level, then open the far gate. The controls prevent moving a gate against a head of water or across a passing boat. When the lock is idle, **N** advances canal traffic to the next arrival. **L**, **Esc** or moving away returns control to the keeper.

The reconstruction follows the OS 25-inch plans and the [Oxford Canal Conservation Area Appraisal](https://modgov.cherwell.gov.uk/documents/s14045/Appendix%201%20-%20Oxford%20Canal%20Conservation%20Area%20Appraisal.pdf). Traffic, cargo and mooring positions are illustrative. The lock cycle is accelerated and the river level at Duke's Cut is fixed.

## Riding the Great Western Railway

Choose **Train** (**T**) to go to Oxford. The service selector shows the destination and train number. The line beneath the departure time lists the intermediate stops. **Next train** takes you to the correct platform and skips the wait. Use the place menu or the atlas to start at any of the stations.

| From Oxford to | Intermediate stops | Train |
| --- | --- | --- |
| Blenheim & Woodstock | Wolvercot Platform, Kidlington | Steam railmotor 93 |
| Handborough | Yarnton | Small Prairie 2161 with a corridor third, composite and brake third |
| Witney | Yarnton, Eynsham, South Leigh | 517 class tank 1475 with a composite and brake third |
| Horsepath Halt | Hinksey Halt, Abingdon Road Halt, Iffley Halt, Littlemore, Garsington Bridge Halt | Gloucester railmotor 76 |
| Radley | Hinksey Halt, Abingdon Road Halt | Steam railmotor 94 |

For Abingdon, take **Radley for Abingdon** from Oxford. At Radley choose **Change for Abingdon** and board short railmotor 82 in the bay. It runs directly to Abingdon. On the return trip choose **Change for Oxford** at Radley. The [Abingdon branch history](https://culhamticketoffice.co.uk/about/history2.html) records a short railmotor trial. Its date, the cars used and the connection times here are illustrative.

Walk through an open door or choose **Board train** (**B**). Trains leave automatically. **Depart** skips the rest of a stop and **Next stop** skips the running time. Both advance all services together. Open **Map** (**G**) on the platform or aboard to see your route. Choose **Alight** (**B**) while the doors are open to explore or change trains. Stay aboard for the return journey. At the ends of the service the tank engines uncouple and run round their coaches, while the railmotors change driving ends.

Use **WASD** or the touch stick to walk and drag to look around. **E** performs the first action shown, **R** the second. Sit down, visit the cab, explore the corridor carriages or follow the engine as it runs round. In a railmotor, stand beside a reversible seat and face it to use **Reverse seat**. Walk through the luggage space to reach the vertical boiler or visit the driving desk at the other end. **C** takes you outside beside the engine and back inside. Drag to orbit, use **W/S** for distance and **A/D** to move along the vehicle. **R** follows the next vehicle or section of the railmotor. **E** switches between the close view and the whole train. **Orbit** leaves the train camera. **H** sounds the whistle or the gong from the railmotor’s trailing cab. **More controls → Train sounds** mutes the railway separately.

Choose **Oxford shunting** to watch the station pilot divide a goods train. At **Oxford points**, the platelayers work beside the crossover. A second engine shunts wagons between the roads by **Cripley engine shed**. **Cripley turntable** and **Becket Street goods yard** give views of the bridge and the dock cranes. The shunting duties and engine allocations are illustrative.

Choose **Kidlington Crossing** or **Eynsham Crossing** from the place menu and select **Watch next train** to advance the railway clock to the next approach. At a warning, wait outside the gates. If you’re already between them, keep walking to the other side. The gates swing shut once everyone is clear and reopen after the last vehicle on the train passes. Walkers, delivery carts and hired carriages wait on both approaches. The footpaths at West Mead and Minnis Farm have warning and waiting behaviour without road gates.

The summer 1912 interpretation draws on the [GWR Magazine account of Oxford district motor services](https://www.culhamticketoffice.co.uk/bits/lost.html), [preserved railmotor 93](https://didcotrailwaycentre.org.uk/article.php/84/93-steam-railmotor), OS 25-inch plans and Environment Agency terrain profiles. Train allocations, stopping patterns, running times, semaphore releases and run-round moves are illustrative. Services turn at the limits of the passenger simulation. Historic gradients, lost buildings, pointwork and some interior fittings are estimates.

## Flying over Oxford

Choose **HMA No. 1 Mayfly** to visit the airship moored on Christ Church Meadow. **Board Mayfly** puts you in the forward gondola. **Imagined flight** takes a circuit over Oxford and returns to the mooring. Drag to look around, press **C** to switch views and choose **Alight** or press **Esc** to return to the meadow.

The model follows [Mayfly at Cavendish Dock](https://www.sankeyphotoarchive.uk/collection/view/?id=8839) in 1911. [The real airship](https://airshipsonline.com/airships/hma-1/) never flew. The Oxford mooring and flight are fictional.

The viewer opens on a snowy night aboard Leonardo’s aerial screw in the Bodleian’s Old Schools Quadrangle. Press **Home** to return to this viewpoint. From other locations, choose **Fly** or press **F** to board at street level. If the sail would hit a roof or tree, the viewer looks for open ground within 80 metres. The fictional pilot, **The Patron**, also travels with you as your character in hired carriages, on trains and aboard Mayfly.

On foot, you may occasionally spot The Patron circling a nearby building, rising and dipping to inspect it. Every district is in range, from college courts to residential back streets. On clear stretches of road the machine sometimes races past at 36 m/s, about six metres above the street.

On a touchscreen, move the left stick up or down to lift off or descend and sideways to turn. The right stick flies forward, backward or sideways. Drag the scene to look around and tap the camera to switch between pilot and chase views. Open **More controls** for Orbit, the OS map, time of day and weather.

On a keyboard, hold **E** or **Space** to lift off. Use **W/S** for forward and reverse, **A/D** to turn, **Shift** for extra speed and **Q** to descend. Release the controls to hover. Press **C** to switch cameras and **Escape** to return to orbit.

Choose a destination while aboard to fly there on autopilot. To fly from Witney to Oxford, choose **Fly**, open **Map**, search for **Carfax** and choose **Fly here**. Select **Witney** for the return trip. Long flights speed up during cruise. The aircraft lands on nearby open ground or hovers at an aerial viewpoint. Choose **Land** or press **L** for an assisted landing near your current position. Once grounded, choose **Walk** to step out or take off again.

During automatic flight, the right stick looks around for as long as you like. Hold the left stick off centre for five continuous seconds to take control. Returning it to centre resets the countdown. **Cancel** or a flight key takes control immediately.

## Countryside

Choose **Vale from above** to see the patchwork west of Oxford, or **Marston pasture** and **North Hinksey fields** to see grazing cattle. **Marston cornfield** starts among the cereal rows. Select **Midday** and **Clear** under **More controls** to see the field colours.

The field shapes come from the National Library of Scotland’s OS 25-inch mosaic across a 16 km square. Automated tracing can merge adjoining plots or follow a path or sheet join. Neighbouring fields meet along their mapped divisions. Hedgerows, trees and occasional gaps interpret those lines. Individual crops, furrow directions and cattle placements are illustrative. Close to the ground the cereal rows have stalks, leaves and ears. From higher up the same rows are shaded into the ground. Low ground favours hay and pasture, with more cereals, stubble and turned soil on higher ground.

### Landscape V2

Use the full city build for the Botanic Garden. Serve `dist/pages` on localhost and open [the grass aisle](http://127.0.0.1:8000/?native=1&day=180#botanic-order-beds), [the fountain walk](http://127.0.0.1:8000/?native=1&day=180#botanic-garden-walk) or [the winter collection](http://127.0.0.1:8000/?native=1&day=14#botanic-order-beds). The [garden survey](src/survey/botanicLandscape.js) uses the Danby Gate axis, with the upper fountain at the origin. Each bed controls the soil section, planting divisions, labels and grass exclusion. Family locations and individual specimens are interpretations of the garden around 1901.

- **Terrain** combines the elevation field, channel sections and drainage. [Habitat](src/landscape/v2/habitat.js) reads 64 m pages at a sample spacing of 0.5 m in the garden and 2 m on the Windrush. The hosted viewer reads `botanic.bin` and `crawley.bin` independently. While approaching overland, unsurveyed patches inside a pending site wait for its soil. Arrival refreshes the nearby grasses, litter and ground flora even when the camera has stopped. The source and standalone viewers have both surveys locally. Moisture, drainage, organic matter, compaction, fertility, acidity and exposure are relative estimates. The flood pass routes runoff through depressions without raising the terrain mesh.
- **Land use** takes [cut lines](src/landscape/v2/landUse.js) from the survey in metres. The same boundaries guide grass clearance and the WebGPU surface pages. Use a bed for cultivated soil, a walk for metalling and a boundary with openings for a fence, hedge or ditch. Hedge management accepts `laid`, `trimmed`, `overgrown` or `formal`. For an eastbound hedge, `brush:1` puts the rough side to the south. Break the line at a change of treatment.
- **Vegetation** uses the [stand](src/landscape/v2/stand.js) to derive competition for light, crown shape and litter distribution. The [specimen builders](src/landscape/v2/specimen.js) supply close trees and the branches and shoots used for distant crowns. [Collections](src/landscape/v2/collections.js) group herbaceous plants by family. Flowering, foliage, grain and leaf fall follow the selected day. Rain, snow and wind come from the viewer weather.

The build runs [the landscape compiler](tools/landscape/compile.mjs) for each changed survey. For source previews after survey edits run `node tools/landscape/compile.mjs`. Pass `--force` to rebuild both surveys. Keep the garden's planted list explicit. The Crawley survey also recruits trees from suitable habitat.

#### Planting trees

Use the [district builders](src/landscape/trees.js) in the same frame as the surrounding buildings. Give the foot of the trunk and height in metres. Each workshop registers trunks immediately and grows the crowns together before batching. A raised or rotated yard supplies its own transform.

```js
standard(s,x,z,16,'chestnut')
standard(s,x,z,6,'orchard',{spread:.7})
willow(s,x,z,9)
```

- Use `standard` for a known [species or habit](src/landscape/v2/stand.js). `willow` is a cut pollard. Use `standard(s,x,z,h,'willow')` for an uncut tree. `spread` scales the open crown before competition. Reserve `tint` for a known colour such as copper beech.
- If only the position and height survive, use `tree` for mixed planting, `broadleaf` for a deciduous tree or `gardenTree` for a smaller garden crown. Keep shrubs, clipped hedges and osier stools separate. The collision width is a fraction of height, normally 0.051 for a district tree and 0.117 for a pollard. Set `diameter` to zero on a standard where an existing obstacle already covers the trunk.
- For an important individual seen close up, use [`landmarkTree(s,east,south,h,species)`](src/landscape/v2/trees.js). For a curated group, pass records with `a`, `b`, `height`, `species` and a stable `seed` to `plantStand`. Both take survey coordinates. Set `worldSpace` to true for a world scene. Plant each tree once.
- For a surveyed wood or orchard, [`fieldTrees`](src/landscape/v2/fieldTrees.js) takes the same survey records with open crown `width` in metres. Its output defaults to world space. Supply neighbouring records separately to shade the boundary. The field owner handles ground clearance and collision.

When adjusting the tree drawing itself, follow the stage that owns the detail. [Field forms](src/landscape/v2/fieldForm.js) select the forks and divide the crown for three distances. [Stand forms](src/landscape/v2/standForm.js) group the terminal shoots for the middle and far views of a specimen. Keep these drawings in tree coordinates so the same seed can grow in several places. [Tree materials](src/landscape/v2/treeMaterials.js) supply the shared bark grain and the cutout settings for field foliage and hedges. A change to either should leave the branch positions alone.

#### Windrush valley

Build just the valley around Crawley and New Mill with Node, Rust and the [viewer dependencies](AGENTS.md#survey-and-iterate-with-the-agent-cli).

```sh
python3 tools/build.py --windrush
python3 -m http.server 8798 --bind 127.0.0.1 --directory dist/windrush
```

The regional build checks its own source and output records in `dist/.windrush.json`. It can reuse matching trees, streets, painted ground and mesh packets from a full build. Each target keeps its own catalogue and column pairings. The local compiler keeps an object while either catalogue references it. Repeating the command with unchanged inputs and outputs skips both browser layouts.

Open [Horseshoe willow](http://127.0.0.1:8798/?native=1&day=180#horseshoe-willow) in WebGPU. Try [the laid hedge](http://127.0.0.1:8798/?native=1&day=180#windrush-hedge), [the orchard in autumn](http://127.0.0.1:8798/?native=1&day=293#new-mill-orchard) and [the field oak in winter](http://127.0.0.1:8798/?native=1&day=14#crawley-field-oak). The `day` parameter sets the day of the year from 1 to 366 for planting across Oxford and the valley. Weather and time of day have separate controls.

Edit [the Crawley survey](src/survey/crawleyLandscape.js) in metres east and south. Parcels carry land use. Each boundary follows one line with gaps given by distance along the line and opening width, both in metres. Give a tree its own position, species and height in `standards` where the planting needs to be explicit. [River sections](src/landscape/v2/channel.js) follow [surveyed channels](src/survey/windrush.js). Field uses, management and individual trees are interpretations of the mapped landscape around 1900.

### Ground surfaces

Register flat ground in [cover.js](src/landscape/cover.js) during district construction. Use survey metres for `parcel(points, material)`, `path(points, width, material)` and `oval(x, z, radiusX, radiusZ, angle, material)`. For a rectangular lawn or walk, `bed(frame, x, z, width, depth, material)` takes a frame whose `point` returns survey coordinates. For more intricate markings, [the cricket pitch](src/landscape/pitches.js) demonstrates clipping and stripes. The drawing callback runs once for colour and once for planting, so keep it deterministic and leave paint styles to the material.

A material supplies a CSS `colour`, a plant `height` in metres (zero for bare ground) and an optional `priority`. Higher priorities cover lower ones, with registration order breaking ties. A gravel path can cut through a lawn. Surveyed streets take precedence over both. The terrain carries the colour and fine texture at every distance. Nearby grass and cereal plants follow its slope. Use geometry for features with a physical profile such as steps, retaining walls and raised banks.

## GitHub Pages

Select **GitHub Actions** under **Settings → Pages → Build and deployment → Source** in the repository. See [GitHub’s Pages workflow guide](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

The [oxford.js workflow](.github/workflows/build.yml) builds only the hosted viewer on pushes and pull requests. Run it manually for the **oxford.js** artifact containing the standalone `index.html`. Pushes and manual runs on the default branch deploy the viewer from `dist/pages/`.

## Development

- `src/app.js` assembles the scene and starts the render loop.
- `src/architecture/` contains measured ranges, materials, windows, doors, portals, shopfronts and terraces.
- `src/colleges/`, `src/university/` and `src/union/` contain the college models, university buildings and gardens, and Oxford Union.
- `src/districts/` groups streets, neighbourhoods and landmarks by area. The south and west modules assemble their respective areas.
- `src/landscape/`, `src/water/` and `src/activity/` contain terrain, planting, surfaces, waterways, people and traffic.
- `src/rail/` contains the railway routes, timetable, signals, rolling stock, passenger controls and branch earthworks. `src/districts/west/railStation.js` builds Oxford station and lays the tracks between the district stations.
- `src/core/`, `src/lighting/` and `src/viewer/` contain scene construction, rendering, lighting, controls and map comparison.
- `src/survey/` holds registered geometry and street plans. `src/data/` holds generated plots, terrain metadata and the losslessly compressed terrain grids in `terrain.bin`. `assets/maps/` holds the map plates and ground cover.
- `lib/` contains Three.js and its MIT licence.

Use relative module imports for project code and `three` for Three.js. The packer follows static imports from the entry point.

### Start a modelling task

Use the smallest command that can answer the question. These examples use the [workshop](#building-workshop), a local browser running the production builders. Follow [Build and run](#build-and-run) for Chromium and Node dependencies, then install the Python requirements and the JavaScript parser.

```sh
python3 -m pip install -r tools/requirements.txt
npm install --prefix .cache/oxford/recipes --no-save --no-package-lock --ignore-scripts acorn@8.15.0
./oxford doctor
./oxford packet st-johns/front/gate
./oxford recipe gothicOrder --limit 2
./oxford check st-johns/front/gate --session lodge
```

`packet` reads the last numeric survey, workshop registry, nearby claims and private selections. Each entry in `faces` gives opening and part counts, in that order. `near` lists registered neighbouring builders. A null claim list means the plot lacks surveyed bounds. Without a current survey, the scene registry can measure the requested builder directly. `surveyCurrent` indicates whether the last numeric survey matches the current input timestamps and sizes. Use `work open ID` for individual opening IDs, neighbouring plots and reference paths. Neither command acquires ownership.

`recipe` parses production JavaScript with Acorn. Search by symbol, enclosing function or module path, with spaces between terms. The result includes abbreviated signatures, production calls and the importers of the displayed definitions. Paste an exact `at` value into `./oxford recipe --example FILE:LINE:COLUMN` for the whole expression. Rerun the search after moving code. The local index reparses changed files. `affectedModules` includes the defining modules and transitive static importers. Matching a method name can find unrelated receivers. Confirm the import and inspect the caller before adopting a detail.

| Question | Command | What runs |
| --- | --- | --- |
| How is the member cut? | `./oxford check exeter/chamber-window` | First registered variant, including tracing and section |
| Which treatment does this bay use? | `./oxford check exeter/broad/west --elevation front --part room-2-0` | Registered occurrence, otherwise a current surveyed stock cut when available, otherwise front and oblique in the building |
| Does the façade read from the side? | `./oxford check st-giles/east/11` | Elevation and left approach |
| Does the bridge meet the island? | `./oxford check folly-bridge/isis --context` | Registered group, elevation and both approaches |
| Does a changed shop affect a sightline? | `./oxford street shop --building high-street/22` | [Persistent street workshop](#persistent-street-workshop) with nearby plots and local paving |
| Can a walker cross the gate? | `./oxford check merton/mob --path 706.41 451.8 709.64 464.04` | Survey, clipped street checks and explicit route |

The workshop starts on the touch profile. Add `--desktop` for desktop geometry. `--context --part` keeps a detail in its assembly. Read `built` to see which builders contributed. A zero join count leaves physical contact unmeasured. For routes, provide survey metres in walking order and repeat `--path` for distinct approaches. Use `audit --bounds` for a wider area or a site without a measured range.

### Find one construction detail

Use `guide` for instructions and `recipe` for executable examples. Search the local modelling, research, project and agent guides by heading, tool name or builder. All words must occur in one section. Results favour matching headings and lines that use the terms together. Read the short excerpt, then pass its `at` value to `--section` for the body up to the next heading. The line number belongs to the current checkout, even when selecting a pinned scene.

```sh
./oxford guide "field checklist" --limit 1
./oxford guide roofPlanes
./oxford guide --section MODELLING.md:10
./oxford recipe roofPlanes --limit 2
```

For a roof meeting a parapet, look up the roof operation, inspect one returned production call with `recipe --example FILE:LINE:COLUMN`, then check the actual corner in section. Repeating a whole source listing adds little when the unanswered question is where the lead terminates. Use the section address from a fresh search after editing a guide.

### Check the local renderer before joining a queue

```sh
./oxford doctor
./oxford --scene lodge doctor --session stone
./oxford --scene lodge --queue render --at 700 444 --heading 345 --pitch 9 --touch
```

`doctor` binds and connects a disposable Unix socket in the intended session directory, checks JavaScript imports and exports, checks the instrumented workshop modules, parses the transformed survey, simulation and render entry points, and launches a disposable Chromium page with WebGL 2. It leaves the city's server and its last board alone. A successful check establishes those prerequisites only. It does not render the city or measure neighbourhood coverage.

A socket permission error belongs to the launcher. Use the same local execution permissions for the check and the actual command. A missing import in a pin needs a complete `scene sync` batch including the newly imported modules. For a browser failure check the [local installation](#build-and-run), `CHROME` and `PLAYWRIGHT_BROWSERS_PATH`. For a missing hook check where the selected scene initialises population and where the current server injects its survey.

For concurrent teams, agree to use `--queue` on expensive city commands. It runs the check **before** waiting for the shared slot under `.cache/oxford`. All participating pins in one checkout share that slot. The flag precedes the command and applies to `audit`, `render`, `iterate`, `simulate`, `cost`, `start`, `reload`, `inspect`, `survey` and `lint`. Use it directly instead of nesting the request inside a shell lock. Commands without the flag remain independent. Leave workshop checks and evidence lookup off the queue.

Read `cityQueue.preflightMs` and `cityQueue.waitMs` separately from the session's `lockMs`, `startupMs` and `queueMs`. A preflight starts its own short-lived browser, so use the shared slot only where contention warrants it. Time a real source edit including scene sync. Compare cached repeats separately.

### Share a frozen scene

One person captures the current checkout, including uncommitted model inputs. Each author can borrow that exact starting point. Keep edits in the normal checkout. Copy only the inputs you want to evaluate into your scene.

```sh
./oxford scene create colleges
./oxford scene create lodge --from colleges
./oxford --scene lodge packet st-johns/front/gate
./oxford --scene lodge check st-johns/front/gate --session stone
./oxford scene sync lodge src/colleges/stJohns.js
./oxford --scene lodge check st-johns/front/gate --session stone
./oxford scene status lodge
./oxford --scene lodge stop --session stone
```

A scene freezes `src/`, `lib/`, `assets/`, the viewer entry page, browser workshop modules, component catalogue, route declarations and coarse search regions. Python, Node server code, private references and advisory claims remain shared. Install Acorn as described above before creating a scene. Use short scene names. `--scene` comes before the command. `--session` chooses a workshop history within that scene. Omit `--scene` to work directly against the checkout.

`./oxford --scene lodge workshop list st-johns` uses the current city survey when available. With a missing or stale survey the workshop builds candidates from this scene and records the IDs they actually emit, including generated rows. A filtered list limits the work. The first unfiltered list can build every registered range. `packet` reports the measured owner, openings and plots within three metres by outline bounds. Local workshop measurements leave `surveyCurrent` false.

Add plots inside a registered builder or export a standalone district function with no arguments or a workshop argument named `s` or `ground`. Keep the ID or its literal prefix inside that function for discovery. Register custom calling conventions in `tools/oxregistry.py` before creating the pin. `tools/oxregions.json` gives coarse search areas for local frames. Refresh these with `python3 tools/oxregister.py` after measuring the live checkout. Street selection checks emitted plot bounds and includes synced builders even when an edit moves them beyond their old search area.

- Run a scoped `./oxford --scene colleges inspect --building st-johns/front/gate` before forking when several authors need measured openings. A fork links the current numeric snapshot if its inputs still match. Check `inheritedSurvey`. A child that needs new route probes starts its own browser.
- Forking links frozen files and available parsed source indexes locally. The child checks the source and parser stamps before reusing entries. Sync replaces whole files in the child. Never edit the files under `.cache/oxford/scenes` directly. A parent sync leaves existing children alone.
- Give `sync` all dependent files in one call, including new imports. It also accepts paths deleted from the checkout. Source syntax, relative imports and registered exports are checked before publication. Separate sessions may read concurrently. Sync takes an exclusive lock. The next CLI reader completes any interrupted publication before reading.
- When the shared Node hooks change, `./oxford scene sync lodge --tools` refreshes the pinned browser inspection modules, component catalogue, regions and workshop registrations together. It leaves model inputs frozen. Include any required model files explicitly in the same call. For example, a change to the swept support check may require `./oxford scene sync lodge src/architecture/geometry/bearings.js --tools`. Keep overlays separate. Repeating the command with no changes preserves the generation. Check `routingChanged` if a previously unknown builder has acquired a registration.
- To try one local variant, use `./oxford scene sync lodge --overlay /tmp/variant src/colleges/stJohns.js`. Each named path must be a regular file under the overlay directory. Only those files enter the scene. Repeat the sync without `--overlay` to restore the checkout versions.
- `scene status NAME` compares the pin with the checkout. It lists up to eight divergent paths by default. Use `--limit N` or `--full` to see more. An unchanged sync returns an empty `refreshed` list and preserves the generation. Edited modules and their validated source index publish together. `--scene NAME status` describes the running survey. The scene generation records the last published sync. The last survey may predate it. Run a scoped `inspect` after a host layout change before using stock dimensions.
- `--changed` uses Git and requires the live checkout. Bring each owner's files into the integration scene, then verify the integrated checkout before delivery. Scene sync never writes back to source. Stop only your own named session or your own pinned survey.

For a local design alternative, keep the same relative paths under a private directory. For example, `./oxford scene sync lodge --overlay /tmp/lodge-study src/colleges/stJohns.js` reads `/tmp/lodge-study/src/colleges/stJohns.js`. Restore from the checkout by omitting `--overlay`. A missing overlay file is an error. Import and export checks run before the generation advances. A valid import graph can still contain a runtime error, so always open the affected assembly.

### What an edit invalidates

The warm city survey records static imports while loading builders. When an input changes, it follows the dependent modules back to registered survey parts. If every consumer can be rebuilt independently, it replaces the affected workshops, footprints, owner records and collision data. It invalidates nearby pavement calculations when collision rectangles change and checks saved routing decisions before returning a result. A changed central footprint, a shared dependency outside that set or a changed routing answer requires full construction. Use `status` for the registered parts and `iterate` for the update actually performed. An isolated sheet has its own builder cache. Full city rendering has a separate page.

```sh
./oxford --scene colleges iterate --bounds 680 401 740 458
./oxford scene sync colleges src/architecture/openingRow.js src/colleges/mertonMob.js
./oxford --scene colleges iterate --bounds 680 401 740 458
```

An unchanged footprint can coexist with a changed opening, collision or façade. Use a sheet for the surface and a route probe for a passage. The map comparison alone covers neither.

### Read a result once

`street`, `audit`, `lint`, `survey`, `inspect`, `sheet`, `component`, `render`, `heritage` searches and `align` normally print a compact result with a local `run` ID. The detailed JSON stays under `.cache/oxford/results`. Use real IDs from the output in place of the capitalised words.

```sh
./oxford explain RUN
./oxford explain RUN list
./oxford explain RUN list --new --limit 3
./oxford explain RUN list --owner parkEnd --kind blocked
./oxford explain RUN FINDING
```

Use `--full` on the original command when a script needs the detailed schema immediately. This bypasses the compact result history. Normal command limits still apply. Compact audit and lint runs retain the full finding set for drill-down. A result ID is local to the checkout and may refer to private file paths.

Filter `list` by a building, source file or builder substring with `--owner`, or by exact `--kind`. These filters read the saved findings locally. Use `--new` after a matching earlier pass. A first pass has no comparison.

For comparable scopes, `delta` lists counts and the first few added, updated or absent finding IDs. An updated finding retains its identity but its recorded details changed, for example the depth at the same contact. The comparison uses the command options, including scene, selection and device. Finding IDs use the reason, location and available part or route identifiers. Moving a defect can make one ID disappear and another appear. Inspect both sides before interpreting a reduction. Scores alone do not establish a clear route.

For images, open `completed` first. `tiles` lists changed views, including the variant name in `changedViews` where applicable. Use `explain RUN` for all views, vector paths, cameras, timings, joins and costs. Check schedule mismatches and geometric intersections against the source and the assembled building.

Use `--field` to read a precise part of a saved result or finding. Each argument is a JSON Pointer. Fields start with a slash, array indices start at zero and a literal slash in a key is written as `~1` (a tilde as `~0`). The returned object is keyed by the requested pointers. Missing fields report the failing step. For a selected array, `--offset` and `--limit` slice the array. For a findings list they page through the filtered rows.

```sh
./oxford explain RUN --field /views/0/file --field /timing
./oxford explain RUN --field /paths --offset 2 --limit 1
./oxford explain RUN list --updated --limit 3
./oxford explain RUN list --removed --kind blocked
./oxford explain RUN FINDING --field /at
```

Choose one of `--new`, `--updated` and `--removed`. Removed rows come from the previous matching run. To inspect one in full, pass `delta.previous` as the run ID. When a contact moves, compare the position and owner of the new and missing findings before deciding whether the fault is fixed. For a named audit, read `/changes/contacts/examples` or `/changes/steps/examples` for the affected measurements. A new window or route selection establishes a fresh baseline.

### Read workshop costs

Workshop counts have no pass or fail threshold. Use them to locate the source of a measured performance problem. For a saved building sheet, read `./oxford explain RUN --field /cost`. To compare edits without drawing, repeat this command in the same session before and after the change.

```sh
./oxford cost --building high-street/143 --touch --session drapers --compare previous --limit 4
```

- `delta` compares against the previous building cost run on that profile. The first run establishes the baseline. `--limit` controls the number of rows shown. The comparison includes every geometry kind.
- `triangles`, `bufferBytes` and `calls` describe workshop geometry before visibility and stream merging. `sharedCalls` can appear against several owners. Inspect `components[].splits` to see how geometry, materials, streams and spatial cells divide submissions.
- `area25m` adds up the area of every triangle in square pixels as if each faced the camera at 25 m, with a 1080 px image height and 60° vertical field of view. Hidden walls count too. `subpixel25m` counts individual triangles below one square pixel under those assumptions. Neither tells you which features a pedestrian can see.

Use `./oxford cost PLACE` for an estimate at a named camera. Measure frame time in the viewer on the affected device and route before changing detail. Compare the same views afterwards, including the approach from the side.

### Repeat a city view

```sh
./oxford render --at 700 444 --heading 345 --pitch 9 --court --touch --size 360 270 --save-camera mob
./oxford render --camera mob --touch
./oxford render --camera mob --touch --compare HEAD
```

`--court` turns clockwise through four quarter turns at one location, starting at the requested heading. With the default two columns read across, then down. Move the eye for a separate view through an arch. `--save-camera` also works on ordinary city views. It stores pose, weather, lighting, pixel dimensions and columns under `.cache/oxford/cameras`. Saving the same name replaces the set. Reuse across scenes with `--camera` and specify the device profile on every call. Registered photographs use `--match` separately.

The render server caches its last complete exposure per profile. Read `stages.current.cached` and separate startup, queue, page load, drawing and writing. Compare a cold run, an unchanged repeat and an actual edit separately. A warm cache can avoid drawing altogether.

### Measured frontages

The [modelling guide](MODELLING.md) covers period evidence, builder selection, construction details and common visual faults.

`./oxford inspect --place balliol-college` lists nearby building IDs. An ID selects the same range across edits. Its `--full` description includes source notes, dimensions, elevations, openings and fittings. Use the elevation and part IDs to frame a detail. Comparison views use the same camera on both revisions.

```sh
./oxford inspect --building high-street/104 --full
./oxford lint --building jericho/cranham-terrace/north --kind architecture
./oxford render --building balliol/butterfield/chapel --elevation east --part east-window \
  --views elevation,detail --touch --compare HEAD -o /tmp/chapel.png
./oxford render --building broad-street/balliol-cab-stand --elevation east --part entry \
  --views street,detail -o /tmp/cab-stand.png
```

Use `building(frame, spec)` for a surveyed range. Give it a stable ID, date, source and any inferred details. Each `elevation` uses its own outward-facing frame in metres. Positive x runs right as seen from outside, positive z faces the street. Set `skin: true` where the elevation supplies the wall facing. Use `opening` for the full aperture including its head, `door` for a leaf measured from its sill with an optional fixed fanlight, and `course` for bands that stop at openings. Assign fabric with `material(role, tint)`.

See `src/colleges/balliol.js` for tracery and vaulted passages, `src/districts/central/orielFronts.js` for shops and lodging entrances, `src/districts/west/jerichoCourts.js` for paired houses, and `src/districts/broad/balliolCabStand.js` for a small structure with canted corners.

### Persistent street workshop

Use `street` for a repeated decision involving more than one building. Choose a name for the inspection, then supply a survey rectangle and one or more eyes. The north coordinate is the smaller southing. Each eye takes east, south, heading clockwise from north, pitch above horizontal and eye height above the surface. The path below checks the first few metres towards the Railway Hotel from the camera.

```sh
./oxford library --bounds -410 195 -294 278 --limit 3
./oxford inventory --bounds -410 195 -294 278 --list
./oxford street railway --bounds -410 195 -294 278 \
  --eye -340 250 59 8 1.7 --eye -314 247 295 7 1.65 \
  --path -340 250 -336 248 --size 540 330
./oxford street railway --compare previous
./oxford street railway --physical --detail-loss
./oxford audit --bounds -410 195 -294 278 --streets --path -340 250 -336 248
```

The first call saves the framing and paths after a successful render. Edit a builder between the first two street calls. On a [frozen scene](#share-a-frozen-scene), sync the changed source first and use the same `--scene NAME` prefix each time. Repeat the inspection name to replay. Define it again with bounds or a building to replace the selection. Use `--session NAME` on every call if several inspections share one browser. The session defaults to the inspection name. Scene, session and inspection separate histories. Keep the active inspection warm while working a join. Switching neighbourhoods can replace the ground and lighting.

| Camera choice | Behaviour |
| --- | --- |
| `./oxford street shop --building high-street/22` | Uses the measured outline with 32 m around it. The first frame looks towards the frontage. Check the camera for obstructions. |
| `--bounds W N E S` alone | Opposing views from the centre along the longer axis. Supply eyes when the centre lands in a building. |
| `--camera NAME` | Replays a saved perspective set from [render](#repeat-a-city-view). The first set supplies the size unless overridden. |
| `--match /tmp/shop.jpg.json#east` | Takes the recorded bearing, lens and aspect from a photographic selection. Keeps the source beside the model. Preserve the private source file. |
| `--desktop` | Selects desktop geometry. The default is touch. Repeat the flag for subsequent desktop passes. |

Repeat cameras, eyes or matches for several views. Order within a category is preserved. The board groups saved sets, eyes, then matches. Keep each side within 500 m and each eye and path within the rectangle. Use up to 20 views and 16 megapixels of rendered frames. For separate stretches, save two inspections. A large intervening area adds unrelated plots and paving.

#### Choosing a window

These are starting windows in survey metres. Narrow each one after inspecting the opposite frontage. Reuse the team's recorded eyes or photograph selections where available.

| Area | West north east south | Decision to make |
| --- | --- | --- |
| George Street | `-60 76 247 191` | Compare the long approaches with obliques at the cross streets. Check which roofs disappear behind the next bay. |
| Little Clarendon Street | `-80 -460 128 -320` | Look west from `--eye 103 -439 295 17 1.7`. Follow the shop thresholds through the turn. |
| Divinity Road and Cowley Road | `2160 554 2590 929` and `1580 633 1780 822` | Use independent inspections for the two slopes and the shop returns. Compare repeated sashes at the same distance. |
| Beaumont Street and St John Street | `-10 -167 155 32` | Take the return from both streets. Check the side passages against an independent door count. |
| Park End Street and St Thomas Street | `-442 190 -159 373` | Look back from the station and through the yards. Probe both sides of the tight approach. |
| Earl Street and Osney | `-1460 273 -1350 421` and `-883 357 -680 566` | Use four directions at the junction and independent views of the side entry and bridge frontage. |

#### Reading a revision

- `models` counts measured IDs in the search window with a 12 m neighbour margin. A builder can also construct connected fabric farther away. `built` and `update` collapse long lists to counts. Read `explain RUN` for exact addresses, owners, routes and per-stage timings. An owner can be rebuilt during discovery before drawing begins.
- `changedViews` identifies changed inputs. `reused` counts tiles served from cache. A tile previously seen in another inspection can still differ from the last frame here. With `--compare previous`, `pixels` counts locations where at least one RGB channel changed. The saved `pixelChanges` includes bounding rectangles in tile pixels. Look closely if the intended view has no pixel changes. A repaint elsewhere or a moving shadow can change many pixels.
- `flags` counts paving samples by section centre. `paths` includes individual street segments clipped to the rectangle and your explicit paths. A probe samples at most 10 cm apart and reports contiguous blocked, centre and 23 cm shoulder contacts plus its largest level step. `contacts` counts route contacts. Paving penetrations appear separately as findings. A contact’s `owner` comes from the unrounded sample at the deepest penetration. Read `masks` for builders blocking the walking test and `solid` for the closest tested geometry. A projecting fitting can belong to a different builder from the wall. `nearBuilding` is the closest model origin in the primary builder when it has named models. Check the actual fitting before moving a wall.
- `checksCached` refers to geometry, routes and poses. [Independent inventories](research_material/README.md#count-before-modelling) and selected opening schedules are checked again on replay. A partial window checks present plots. Missing plots and street totals require the whole inventory extent. Use [the construction guide](MODELLING.md) for support and device checks.
- `discoveryMs` includes locating edited builders. `checkMs` covers local paving and routes. `viewMs` covers camera work and drawing. Measure the shell command for end-to-end time, including sync separately when pinned. Compare the first call, an unchanged replay and a visible source edit independently.

#### Check who owns the ground beside a gate

`street` and `sheet --context` include older builders with no named building. The [neighbour search](tools/oxneighbours.py) follows construction frames in the last local survey and the workshop calls in the city source. A fresh scene can use source coordinates alone. It replays candidates and compares their current footprints and obstacle bounds in survey metres, including separate outbuildings and garden walls. An inspection by `--bounds` can have zero measured IDs.

For example, look towards Somerville from Woodstock Road. The first line heads into the houses on the south, the second through the arch. Check who owns the contact before changing the gate.

```sh
./oxford street woodstock-entry --bounds 55 -559 89 -522 --eye 81 -548 285 4 1.65 \
  --path 77 -544.7 69.31 -541.12 61.74 -538.54 \
  --path 80.4 -546.5 74.46 -546.15 70.65 -544.91 63.45 -542.58 59.72 -541.36 --full
./oxford sheet somerville/gate --context --views elevation,left,right --touch
```

- Look for `waltonManor` in `coverage.builders`. These are additional city builders selected outside the named workshop list. See `built` for the whole selection.
- `coverage.survey` can be `current`, `stale` or `absent`. `outlines` counts survey outlines in the search window. `unresolved` counts those whose source could not be associated with a selected builder. `infill` counts secondary plots selected from that survey. The workshop rebuilds their solids and half-metre walking cells from the plot source. Refresh the city after moving a boundary that controls which plots fit. A stale or missing survey or any unresolved owner produces a context issue even if the routes show no contacts.
- The search can miss procedural locations, distant shadow casters, special decks and traffic. A resolved owner establishes that a builder was selected. Individual pieces still need inspection. Verify each changed crossing, gate and level in the assembled [area checks](#area-checks), then reuse the saved camera in the city for the final sightline.

### Preview an assembled building

Use `street` when a question spans several elevations, floors or buildings. A named inspection keeps its bounds, source calls, cameras, lighting and routes. A named session keeps the local browser and measured builders warm. A scene pins the inputs other authors are editing. The first call below looks towards the Five Orders from the court and back towards Selden End from inside Duke Humfrey’s Library.

```sh
./oxford scene create schools
./oxford --scene schools street orders --bounds 490 45 624 132 \
  --builder university/fiveOrders:fiveOrders \
  --builder university/oldSchoolsCourt:schoolWalks \
  --eye 561.5 89.5 76 34 1.65 \
  --floor-eye 518.6284 100.2458 255.9 8 8.46 1.65 \
  --floor-path 8.46 518.6284 100.2458 530.2089 97.3381 539.6557 94.9661 \
  --size 400 300 --paired
# After editing the columns
./oxford scene sync schools src/university/fiveOrdersColumns.js
./oxford --scene schools street orders --paired --compare previous --full
```

Open `completed`. The two columns are touch and desktop. A comparison adds the previous image beside each changed profile. Within each profile, read `changedViews` for changed inputs and `pixelChanges` for the count and bounding rectangle of actual RGB changes. Coordinates start at the top left of each camera image, excluding the labels. A changed key with no corresponding pixel change can mean the edit was behind another wall. Check the oblique too. To inspect the gate from the street, replace the first eye with `--eye 611 79 255 19 1.65`.

Repeat `--paired`, `--desktop`, `--physical`, `--detail-loss`, `--compare previous` and `--full` on the passes that need them. Default geometry is touch. Put `--session NAME` on every call if sharing a browser between inspections. Each inspection otherwise uses its own name as the session. Finish with `./oxford --scene schools stop --session orders`. For work in the live checkout, omit creation, sync and the `--scene` prefix. An older pin can take the current workshop and routing through `./oxford scene sync schools --tools`. Include newly required source files in the same sync.

#### Select a production call

`--builder MODULE:EXPORT` requires `--bounds W N E S` in survey metres. Both `university/oldSchools:oldSchools` and `src/university/oldSchools.js:oldSchools` are valid. Repeat the option for independently owned neighbours. Choose the city entry point that owns the placement. An emitter expecting a face, callbacks or an unfinished parent cannot be run on a bare workshop.

| Requested export | Assembly drawn |
| --- | --- |
| `university/fiveOrders:fiveOrders`, `university/divinitySchool:divinitySchool`, `university/dukeHumfrey:dukeHumfrey` | `oldSchools` with its gate faces, changing datum, reading rooms and stairs. Several requests for that assembly produce one copy. |
| `university/oldSchoolsCourt:schoolWalks` | The hand-laid court paving. Useful with an isolated Old Schools inspection. |
| `districts/radcliffe/cameraRooms:cameraRooms` or `districts/radcliffe/radcliffeCamera:radcliffeCamera` | Complete Camera generator, using the centre and yaw from the scene’s Radcliffe survey. |

For other synchronous exports, check `builders` in the full result for the inferred frame and arguments. The workshop finishes synchronous generators. `--frame survey` passes a workshop in east/south coordinates. `world` passes the unrotated world workshop, `ground` a fixed-height world workshop and `none` omits the workshop argument. The override applies to every listed export. `--builder-args '[…]'` appends literal JSON arguments after the workshop, or supplies the whole list with `none`. Give one array per requested builder in order, including `[]` where none are needed. Different argument lists for the same export require separate inspections. A moved Camera no longer agrees with the production walking decks. Use its surveyed placement for route checks.

`registered` lists measured child IDs. Check the complete builder even when this list is empty. The Camera, for example, can supply a large mesh and collision geometry without any named elevations. Junction findings can aggregate several supports at a single worst location. Read `count`, `mm`, `at` and `owner` with `./oxford explain RUN FINDING` or request `--full`. An empty `joins` list means no declared pair was measured. A single range also works directly, e.g. `./oxford --scene schools sheet old-schools/north --session orders --touch --views elevation,left --size 320 220`.

#### Keep the approaches and the court

Explicit builders alone give an isolated inspection with local terrain and paving. Use `--context` to discover adjoining builders, infill and obstructions. A plain `--bounds` or `--building` inspection already uses the neighbourhood. Include both footways and the next corner. The bounds choose the neighbourhood and route samples. Whole selected builders may extend beyond them.

```sh
./oxford --scene schools street gate --session orders --bounds 545 66 600 110 \
  --builder university/oldSchools:oldSchools --context \
  --eye 564.339 88.768 76 28 1.65 --eye 598.55 76.49 242 20 1.65 \
  --path 564.339 88.768 596 80.8 --size 340 250 --full
```

Look past the last arch in both directions. This window includes the court flags, approaches and enclosing walls. Check `coverage.survey` and `coverage.unresolved` before trusting the distant end of the passage. A current numeric survey locates neighbouring owners and central infill. An absent or stale one leaves the workshop dependent on source locations and locally measured candidates. Unresolved outlines, missed private calls or a builder moved outside its old bounds can leave gaps. `pavingFlags` counts recorded flags whose centres are inside the rectangle. Zero can also mean an unpaved yard. Terrain uses the height field on a cropped mesh with the market and North Oxford grading. Check other local earthworks in the city. Distant skyline, vegetation, actors and special walking surfaces outside the selected builders can differ from the city. Check the finished route and long sightlines in the assembled city.

#### Inspect the stair in section as you walk it

`--floor-eye EAST SOUTH HEADING PITCH DATUM ABOVE` puts the eye at `DATUM + ABOVE`. The datum is a standing height in world metres relative to 64 m elevation. `--floor-path FEET E S E S …` starts at that **standing** height, then carries the reached deck forward. Use a single continuous polyline through bends. Repeating the starting point in plan can end a flight on a different floor. Use `--path` for an ordinary ground route.

The compact result counts the requested lines in `routes`. Read `approaches` for contacts, maximum step, clearance and available headroom on the first three. The `paths` count includes automatic street checks too. Read a precise section with `./oxford explain RUN --field /paths --offset 1 --limit 2`. In a paired run, use `/desktop/paths` for the second profile.

These additional paths fit inside the first Schools window. Add them when defining the inspection.

```sh
--floor-path 8.46 517.2996 102.6941 513.8128 103.5696 515.9605 112.1643 \
--floor-path 0.30 555.0383 103.0948 551.2460 104.0470 551.8768 106.5590 555.6691 105.6068 555.0383 103.0948
```

The first climbs from the Selden End to the 11.68 m gallery. Look at the shoulder near (513.94, 104.08). The second traces one circuit of the south stair, back over its own starting point at about 2.81 m. Compare `start_feet_m`, `end_feet_m`, `max_step_m`, `step_at`, `min_headroom_m`, `headroom_at` and `contacts` in the numbered `paths`. A null end height indicates a blocked endpoint. Null headroom means no overhead hit was measured on clear samples.

The next pair deliberately tests the same line at two heights. It crosses the Camera reading floor and then the open centre of the gallery. Expect the second path to report a missing deck.

```sh
./oxford --scene schools street reading --session orders --bounds 560 120 619 184 \
  --builder districts/radcliffe/cameraRooms:cameraRooms \
  --eye 581.8 126.1 166 13 1.65 \
  --floor-eye 588.1320 151.4284 168 14 7.41905 1.65 \
  --floor-eye 597.4163 155.0032 258 -9 11.09905 1.65 \
  --floor-path 7.41905 588.1320 151.4284 589.7765 158.0060 \
  --floor-path 11.09905 588.1320 151.4284 589.7765 158.0060 \
  --time Afternoon --weather Clear --size 360 246 --paired --full
```

Floor checks use the library and Camera walking functions and the selected, unculled geometry. They sample at most 7.5 cm apart. An upward ray starts 22 cm above the feet to clear a riser. The 23 cm shoulder test uses faces between 45 cm and 1.78 m above the feet so adjacent narrow treads can pass below the knee. Inspect anomalous samples in section. A single ray can miss a low projection to one side. Other buildings’ upper floors need their own deck logic.

#### Read a replay

Keep the camera and light fixed. `--camera NAME` accepts saved perspective views, including a fixed datum, lens and pitch. `--time` and `--weather` override every eye when defining the inspection. Numeric hours in a saved city camera use the city’s daypart presets. `--match` retains the photograph’s aspect. Saved elevated lenses need no walkable floor. Use `--floor-eye` to assert one explicitly.

- `--paired` runs separate touch and desktop pages against the same scene generation. The full result contains touch details at the top level, the other profile under `desktop` and two summaries under `paired`. `--detail-loss` compares authored detail inventories. The paired board shows what survived actual distance, visibility, lighting and occlusion.
- `cost.bands` groups authored geometry by its maximum range in metres. A null range is unlimited. Cumulative instance prefixes are split into disjoint contributions, capped by the enclosing room’s LOD. Triangles and instances sum across bands. Shared meshes and buffers count once per row and once overall, so their rows need not sum. Horizon variants contribute storage. These totals cover the selected builders before culling and exclude the generated ground and extra passes.
- On a newly drawn tile, `views[].colour` gives actual colour-pass calls and triangles. `drawMs` measures submission and `pngMs` includes readback and encoding. Cached tiles have no fresh draw measurement. The workshop expands compact touch transforms for Three.js, runs the city’s shadow and colour selection at range 1 and keeps the workshop’s fixed inspection shading. These are local inspection times, independent of phone frame rates.
- `discoveryCached` records reuse of a pinned owner selection. Syncing an input, replacing the numeric survey or changing the selection invalidates it. The live checkout rechecks discovery each time.
- `invalidated` lists changed modules and their importers. `update` tracks changed or removed builders. `checksCached` covers the same roots, window, poses and paths. Visible geometry, shadow casters, lighting, ground or renderer changes can invalidate a tile. A reused tile can still differ from the preceding board when an edit is undone.
- Separate `discoveryMs` (including local registration), `timing.lockMs`, `startupMs`, `queueMs`, `pageMs`, `buildMs`, `groundMs`, `checkMs`, `lightingMs`, `viewMs` and `outputMs`. `keyMs` and `lookupMs` are inside `viewMs`. `totalMs` covers both profiles and board assembly. Measure scene sync separately. A clean replay measures reuse. Time an actual edit as well.

### Building workshop

Source modules import optional observers from [inspection.js](src/core/inspection.js). The city survey supplies `recorder` and `queries` for ownership and dependencies. The cropped workshop supplies `recorder`, `costs` and `profiles`. Its `preview` flag selects the cropped ground, independent plot builders and reproducible precipitation. Both production layouts leave these exports null.

For a new component, [carry its ID through the cut](MODELLING.md#carry-the-opening-id-through-the-cut). A material change can affect a hundred openings in one batch. A member attributed to the wrong opening can also make a section look empty. Check an individual occurrence and its assembled host.

Choose the scope that answers the question. `work open` reads the last local survey, owner, nearby plots, component recipes and [private references](research_material/README.md#private-references). It makes no claim. Add `--baseline --session west` to capture a building sheet. `workshop coverage` reports which surveyed IDs can be routed to a builder. The district filter matches IDs. Coverage does not measure historical accuracy.

```sh
./oxford work open exeter/broad/west
./oxford workshop list --components
./oxford workshop coverage --district turl
./oxford component exeter/chamber-window --touch --session stone
./oxford component exeter/chamber-window --touch --session stone --compare previous
./oxford component exeter/chamber-window --variants --touch --session stone
./oxford component --building exeter/broad/west --part room-2-0 --live --session stone
```

**A component** calls the production detail with a cut wall or the smallest supporting assembly. The default sheet shows the front, tracing paths, oblique view and horizontal section. Use `--views path` for the drawing alone, or choose among `front,path,oblique,below,night,section,profile`. Diagrams need no WebGL draw. A named `--variant` selects one example. `--variants` compares the family at a common scale, front only by default. For a standard V2 opening use `--building ID --elevation FACE --part ID`. Its dimensions, pose and wall thickness come from the last survey, with current joinery code. Refresh that survey if the host changes. Custom callbacks require a [registered recipe](tools/oxcomponents.json).

**Tracing** uses the stone outlines before triangulation. The path tile provides an SVG, transparent overlay and point lists in metres relative to the aperture centre, with Y up. A derived silhouette only shows the projected frame. It cannot recover authored paths or shader detail. Use `--reference BUILDING:SELECTION` for a picture beside a sheet or `--registered NAME` for an [aligned front photograph](research_material/README.md#private-references) beneath the paths. `--live` prints a loopback URL. Edit the production emitter and inspect its live result. In Path, hover for X and Y in millimetres from the aperture centre. Scroll to zoom, drag to pan, adjust line opacity, hide the photograph or save the SVG. A single photograph cannot establish bevel depth.

```sh
./oxford sheet exeter/broad/west --part room-2-0 --views front,oblique --touch --session stone
./oxford sheet turl-street/17-19 --context --views elevation,left,right --session corner
./oxford develop high-street/22 --session bassett
./oxford develop --session bassett --stop
```

**A building** uses its registered builder or group. `sheet` defaults to elevation and left. `--part` focuses detail cameras within that building. Add `--context` to construct [nearby owners](#check-who-owns-the-ground-beside-a-gate) and check declared joins. Inspect `built` and `joins` for the actual scope. `develop` prints the interactive URL and keeps the camera across edits. Stop only your own session.

**Cut the assembly** with `sheet`. An elevation, its named part or a building-level part supplies the frame. It slices the actual host, backing and any unlabelled fittings. Manchester’s gate, chapel, library, west range and grounds share a datum and can be inspected independently. Add `--context` to include adjacent builders. No component recipe is required.

```sh
./oxford sheet manchester/gate --elevation street --part oriel --cut-y 6 --cut-x 0 --cut-z .9 --touch
./oxford sheet manchester/gate --elevation street --part oriel --views oblique,section --cut-y 9.2 --touch
./oxford sheet new-college/muniment --elevation porch --part stair-vault --cut-x 0 --cut-z -3.43
./oxford sheet worcester-college/hanging-garden --part garden-stair --cut-x 0
```

| View | Plane in local metres | Reading |
| --- | --- | --- |
| `section` | `--cut-y` above the elevation datum | Plan with the street towards the bottom |
| `vertical` | `--cut-x` relative to the part or elevation centre | Profile with the street on the right |
| `transverse` | `--cut-z` from the face, positive outwards | Looking squarely into the elevation |

A cut position selects its view unless you supply `--views`. For an explicit list include the corresponding view. Omit the position to cut through the centre. A building-level part uses its building frame. The tile labels give the resulting plane coordinate and a scale bar. Blue marks glazing. Orange dashes show the plan limits of walker blocks including shoulder clearance. These limits can extend below an upper storey. Use a route probe to check actual passage and level changes.

`sections` gives the planes and intersected buildings. An empty centreline can pass exactly between two stones. Move the plane a few millimetres to check a bearing. At Manchester, cut the splays on each floor and look for the room through the throat, then check where the underside carries the front. A solid line through the throat can be a continuous wall behind a convincing façade.

Use the same session, target, size, profile and views on both sides of an edit. `--compare previous` reuses cameras from the last successful pass. Read `completed` for the private sheet, `changedViews` and `boardChanged` for review, and `reused` for tile cache hits. `-o /tmp/review.png` exports a copy. Sessions have independent history and share immutable tiles. Use `--full` for camera and contribution details. `totalMs` reports workshop elapsed time, including queueing. Measure shell wall time for complete command comparisons.

Check the assembled survey for party walls, routes and collision. See [the editing workflow](AGENTS.md#choose-the-smallest-useful-check) for the relevant integration checks.

### Area checks

#### Survey one block

- Scope → `./oxford survey --district new-botley --limit 3` for plots, streets, water, sheets, omissions, cached refs, scores. New Botley `--bounds -1200 80 -875 525` = W N E S. `--at -1100 345 --radius 40` = square, 40 m half-width. `./oxford places botley` → `--place` candidates. Heuristic, verify polygon + owner.
- Locate → `./oxford inspect --at -1100 345 --radius 20` outlines + source. `buildings` ID → [measured frontages](README.md#measured-frontages). Else `./oxford inspect --building INDEX` → construction stack. Indices survey-local.
- Leads → `./oxford evidence "Botley Road" --alias "New Botley"`, repeat `--root PATH` books/directories, `--ocr` scans. `./oxford discover "Botley Road" --alias "New Botley" --limit 3` external catalogues. `./oxford heritage "Botley Road" --digitised --years 1897 1914 --limit 6 --sheet` → `./oxford heritage POX0102768 --preview`. Inspect files, share IDs + directions.
- Fit → `./oxford fit --at -1100 345 --radius 60 --limit 3`. Compare polygons, rotations, divisions, wings, kerbs to plate. Corrections evaluated independently. Roof → `./oxford measure --bounds -1104 333 -1096 363 --earth --views 0:90 90:30 -o /tmp/botley-roof`. Prefer one outline or `--polygon` for irregulars. `--offline` cache only. Check trees, neighbours, later changes.
- Before layout + after joins → `./oxford audit --district new-botley --streets --limit 3 -o /tmp/botley.png` fixed bounds. `--compare HEAD` revision delta. Dirty start → also save baseline in /tmp. Largest missing/excess on plan → plots → `./oxford lint --module west/botleySouth`. Local `--changed`, shared builder explicit bounds.
- Private north-up hatched OS crop → `work claim` once with `--scan FILE --scan-bounds W N E S` for entire image. Share claim. `--claim NAME` on `audit`, `iterate`, `fit`. Narrow via `--at` or `--bounds`. [Area checks](README.md#area-checks).

#### Read an area audit

```sh
./oxford audit --district gloucester-green --streets --limit 3 -o /tmp/green.png
./oxford audit --path 19 90.6 32 91.6 --path 19 81.4 33 82.5
./oxford audit --bounds 315 270 407 363 --compare HEAD --limit 3
```

`audit` uses one numeric survey. The optional PNG shows model outlines in teal, missing OS areas in orange, excess in blue, exposed walls to examine in red, paths in green and contacts in magenta. The area lists give coordinates and bounds in metres. Missing and excess allow a metre at the boundary. Compare the same bounds, reference and coverage. Lettering, thin walls and sheet joins can mislead the ink detector.

`--streets` clips registered centrelines to the window. Add `--path EAST SOUTH EAST SOUTH ...` for each route through a yard, gate or arcade. Without a window these paths select their surroundings. At intervals of at most 10 cm, the probe checks the static walking collision mask, nearby upright boxes and posts at body height, and changes in ground or deck level. A blocked point can have no visible fitting nearby. A shoulder contact means less than 23 cm of clearance. Review these alongside pavement and walker findings. The probe excludes moving traffic.

Wall candidates are exposed runs of at least 3 m without a recorded opening or entrance. The check uses the four sides of each V2 range, including split elevations on the same plane. A documented `blindWalls: {rear: '…'}` on a range explains a deliberately unpierced side in local front, right, rear or left order. Check the original source before adding windows. Upper walls above low neighbours, custom meshes and internal courtyards need separate inspection. `outside_v2` locates footprints beyond the measured envelopes. Repeated front opening layouts are prompts to check terrace evidence.

For a shared dated plan, register a private **north-up, diagonally hatched** OS crop at 4–50 pixels per metre. Give the full image bounds in survey metres. The example assumes a crop covering the stated coordinates. Keep the image outside the checkout.

```sh
./oxford work claim green --district gloucester-green --scan /tmp/green-1900-crop.png \
  --scan-bounds -67.3 27.54 123.78 153.07 --note "1900 OS, Worcester Street, fig. 10"
./oxford iterate --claim green --fit --limit 3
./oxford audit --claim green --streets -o /tmp/green-check.png
./oxford work release green
```

The local claim stores a path and registration. `audit`, `iterate` and `fit` use its bounds unless given a narrower scope. `audit` also accepts the scan arguments directly. The same reference applies to both revisions of an audit. Areas outside the crop are unscored. Without a scan these commands use the mixed-date bundled OS mosaic.

### Replay an integrated clearance audit

Use a named audit when an edit can change a passage, a neighbouring wall or the route around a corner. It checks the assembled city before clipping results to your window. A single live survey can serve several named windows. An independent session pays for a separate city, so share a session across your own windows or use the agreed city slot with `./oxford --queue ...`.

For a private pin, start with the cemetery chapel, its approach and the surrounding streets. The first path runs along the chapel and the second deliberately crosses the wall. Keep that second line as a positive control. A clear result there would need investigation.

```sh
./oxford scene create audlift
./oxford --scene audlift audit --session audlift --replay cemetery \
  --bounds -598 -766 -313 -579 --streets \
  --path -479.18 -698.31 -472.3 -702.39 \
  --path -474 -702 -474 -691 \
  --path -479 -690 -474 -695 -470 -692 --limit 1
```

Edit the builder in the checkout. Sync all changed imports together. Repeat just the name in the same scene and session. An unpinned checkout uses the same commands without `--scene audlift` or the sync.

```sh
./oxford scene sync audlift src/districts/west/sepulchre.js
./oxford --scene audlift audit --session audlift --replay cemetery --limit 1
./oxford --scene audlift audit --session audlift --replay cemetery --integrated --limit 1
./oxford --scene audlift stop --session audlift
```

Use `--integrated` for the final pass. It discards the warm survey, rebuilds the complete city and runs every physical check before returning the same area and paths. Run it on unchanged inputs immediately after an edited replay to compare measurements. `--full` controls JSON detail independently. A named audit writes its own successful comparison state under the session's `audits/` directory. It leaves the ordinary survey snapshot alone. Run the normal area audit when you need a Git revision comparison, a survey for another command or a dynamic building, place or module selection.

#### Choose what to compare

- Start with `--bounds W N E S`, `--at E S --radius M`, a fixed district such as `--district new-botley`, or a path. A path on its own sets a 3 m border around all requested paths. Include both old and proposed sites, adjoining structures and both footways in the window. A path can extend outside it.
- Repeat `--path` for separate lines. Each takes survey metre pairs in walking order. Follow bends, both shoulders and both thresholds. Explicit paths run in full. `--streets` adds the registered centrelines clipped to the window. Disconnected visits by the same street stay separate. A centreline can miss a garden gate or a rear access.
- The name is local to scene and session. Omit the selection to repeat it. Supplying bounds, a district, a point or paths defines the complete selection again, including `--streets` and any private scan. A different selection starts a new baseline. Changing only `--limit`, output path or detail does not. Replay names take 1–24 letters, digits, hyphens or underscores. Keep a private scan available at its original path. A changed reference suppresses the score comparison.
- Inspect `clearance` for the combined route totals, including clean streets. The top-level path totals in compact output cover explicit lines. Samples are at most 10 cm apart. `blocked` reports the walking mask or an inaccessible floor. `centre` reports contact with measured standing geometry. `shoulder` reports a gap below 23 cm. A blocked point can have no matching visible solid. Its contact gap is then null. The minimum geometric gap is capped at 0.23 m, so this number cannot establish the full width of a clear passage. Negative gaps mean penetration. `max_step_m` is the largest absolute difference between consecutive foot levels on the route.
- `changes` compares every measured finding, contact run, route maximum step and minimum gap with the previous successful pass. A moved contact can appear as a removal and an addition. Changes to shell numbers or code line numbers alone do not count as physical changes. Read `./oxford explain RUN --field /changes/contacts/examples --field /changes/steps/examples` for paired measurements, using the compact run ID. Increase `--limit` on the measuring call for more examples. Counts use all rows before limiting. The general `delta` uses inspection IDs and can also flag changes in attribution.
- `replay.update` gives `cached`, a list of rebuilt owners, or `full`. `replay.rebuild` gives the reason for a fresh page. `invalidated` names inputs seen changing by that server. `changed` compares owners and their old and new bounds across the named measurements. Bounds are conservative, include collision and standing geometry for registered builders, and may be identical for an internal change. Other sources use attributed footprints. An owner envelope cannot prove that work outside the window is clear.
- `sceneGeneration` identifies the pin. `replay.generation` identifies the assembled survey, including its server lifetime. A generation change between the area and its route checks rejects the result. Repeat after inputs settle. Read `replay.timing` for lock, startup, server queue, load, checks and the separate path request. `totalMs` measures the named audit through saving the comparison. Time sync and CLI launch separately. An unchanged replay measures reuse.

#### What can stay warm

`./oxford --scene audlift status --session audlift` lists the replaceable builders loaded in this scene. Eligible roots include St Sepulchre's, the Botley north and south ranges and parade, Jericho Wharf and Walton, Windmill Road houses, Iffley Nursery streets, Osney North Terraces and Merton Mob Quad. Kingston and Summertown combine construction with exported streets and views. Grandpont Western has separate entry points called by two assemblers. Changes there use the full city. A private helper can replace several roots in construction order. For example, changing `botleyRoadTerraces.js` can rebuild both Botley South and the parade. The named comparison checks transitive source stamps even when an earlier `iterate` consumed that edit. Changing imports, shared code or a module outside the registered set rebuilds the city. The same applies to changed central infill, affected paving queries, walking mesh tiles, exposed street fittings and changes to recorded route choices. These tests operate across the city, even for a path outside the displayed window.

An admitted edit retires the old collision and shell entries and inserts their replacements in scene order. The survey checks both extents, including neighbours whose support or clearances can change. It recomputes shell associations and intersection pairs in city order, retains unaffected perimeter and paving samples, and merges route contacts before grouping nearby findings. An intervening `iterate` can already have loaded the builder. In that case `update` can say `cached` while the named audit still reports changed physical measurements. A restarted or idle session needs a fresh city but keeps the previous comparison on disk. Use `scene sync NAME --tools` to update an older pin's inspection modules together when the checkout tools change.

For a nonlocal check, keep these three walking lines through Twenty Pound Meadow when changing Osney's plot rows.

```sh
./oxford --scene audlift audit --session audlift --replay meadow \
  --bounds -858 -36 -745 275 \
  --path -837.52 271.74 -851.35 -22.44 \
  --path -804.6 269.27 -816.78 -26.55 \
  --path -790.82 268.65 -797 86 --limit 1
./oxford --scene audlift audit --session audlift --replay meadow --limit 1
```

Bridge Street rear plots and the inferred allotment sheds consume the same seeded sequence in `osney.js`. A change to one row can move distant obstacles that have no traced footprint. A local plate score can remain identical while the walking lines change. Keep these paths separate from public through routes. A contact with an allotment shed can be entirely appropriate. The audit measures static geometry and levels. Check the historical opening and street views separately, especially structures outside the sampled box and cylinder geometry, multilevel interiors and moving traffic.

### Simulate street movement

```sh
./oxford simulate --at -441 250 --seconds 300 --session streets
./oxford simulate --at 333 323 --time Afternoon --weather Rain --step .05 --session streets
./oxford simulate --at 285.25 176.99 --span 12 --plot /tmp/cornmarket.png --seconds 120 --session streets
./oxford simulate --at -441 250 --seconds 1200 --step .15 --open-roads --session streets
```

Use survey metres to centre a stationary observer. Each run starts fresh at midday in clear weather. Select a lighting preset with `--time` and clear, rainy or snowy conditions with `--weather Clear|Rain|Snow`. Carriages circulate citywide while nearby pedestrians walk, pass, visit doors and yield. Both sets of results cover the reported radius. The simulation advances the railway timetable and gates and samples walking strides. It omits train bodies, the player, rendering and skeletal animation. Use `--traffic-only` to omit walkers or `--open-roads` to isolate carriage routing without walkers, paving, walls or gate closures.

`--plot FILE.png` traces actual steps on a north-up plan. `--span` sets the square's width in metres (4–56, default 32). Blue tracks run mainly north or east and red tracks south or west. Arrows show the direction of travel. Dark areas include the collision margin around obstacles. Yellow marks a lantern over a post base. Open ground includes crossings and unpaved paths.

`flow.lamps` counts distinct walkers within 1.5 m of each post inside the plot. `nearest` measures centre-to-centre distance in metres. `sharpTurnPct` and `offPavementPct` give shares of moving time there (speed at least 0.5 m/s). A road crossing also counts as time off the pavement. Plotting adds sampling and drawing time to the simulation.

`moving` counts actors observed travelling at least a metre. `held` counts actors staying within a metre of their last progress point for 15 seconds or longer. `peakHeld` is the largest simultaneous count anywhere in the radius. Check `longest` for locations, start times and durations before treating separate stops as a queue. `yieldTicks` counts walker updates spent yielding to traffic.

The `network` section counts public links, connected entrances and the starting population. Link lengths include alternative crossings, approaches and opposite sides of the same street. `overlapTicks` counts pedestrian samples inside a horse or carriage clearance envelope, including standing cabs. `flipFlops` counts quick returns to the previous decision about the same team within 0.65 seconds. Inspect the positions in `contacts` and `pedestrians.changes` to distinguish a new hazard from indecision.

`pedestrians.motion` samples nearby walkers within 40 m. It reports the percentages of moving time spent travelling sideways faster than 0.45 m/s and turning faster than 2.8 radians/s, the fraction of planted foot samples beyond the animation correction limit, contacts within 56 cm and companion separation beyond 3 m. Activity counts cover the full reported radius. Greetings and conversations count participants. `roadWalkers` counts people covering at least five uninterrupted metres on a voluntary road walk.

`roadWalkPct` measures the share of moving time spent off the flags on a voluntary road walk. Ordinary crossings and brief passing manoeuvres are separate. `crowdedPavementPct` measures the share of all observed time spent on flags within 1.3 m of another pedestrian on the flags outside the walker's own party. It includes ordinary encounters as well as queues. Compare with `held` and the flow plot to locate bottlenecks.

Reuse the session to keep the city loaded across movement edits. `update` lists reloaded modules or reports a cached or full scene. `timing` separates loading, population and simulation in milliseconds. `walkingMs` is the portion spent advancing the local crowd and negotiating with vehicles. The default step is 0.1 seconds. Check close encounters with a shorter step such as `--step .05`.

## Street View references

`./oxford streetview` looks up a present-day Google panorama through the internal Street View endpoints used by Earth Pro. It needs network access. No API key or running Earth installation is required. The protocol is undocumented and may change.

```sh
./oxford streetview --at 333 323
./oxford streetview --place Carfax -o /tmp/carfax.jpg
./oxford streetview --latlon 51.75191548 -1.25767364 --heading 285 --pitch 22 --fov 65 -o /tmp/tower.png
./oxford streetview --pano eTzmsp8xLbZ-De_QBZOW0Q --panorama --zoom 2 -o /tmp/queen-street.jpg
```

For an authored frontage, `./oxford streetview --building exeter/broad/west --part room-2-0 --views frontage,left,right,upper,roof,detail -o /tmp/exeter.png` shares source tiles across related frames. Keep the returned batch manifest and [save a selection](research_material/README.md#private-references) for reuse. `./oxford render --match exeter/broad/west:frontage --touch` uses a selection named `frontage` with a saved camera. Repeat `--match` to compare several cameras in one pass. Each photograph retains its aspect ratio at the requested width. Verify actual panorama positions and the estimated camera height before attributing a mismatch to the model.

Without `-o` the command requests metadata only. Check `date`, `latlon` and `distance_m` before using a view. Google chooses a panorama within `--radius` (50 m by default) and nearby streets can have newer coverage. `--pano` selects a specific result. IDs can change. The JSON includes a Google Maps link, attribution, native orientation (heading, tilt, roll in degrees) and the available image sizes by zoom level starting at zero.

`--at` takes survey metres east and south of E451000 N206500. It and `--place` use PROJ's `cs2cs`. Named viewpoints use the local survey and its camera angles. Coordinate searches aim back at the requested point. Override the view with `--heading` clockwise from north, `--pitch` up from horizontal and `--fov` for horizontal field of view, all in degrees.

Image output uses the packages in `tools/requirements.txt`. A perspective view fetches just the tiles it needs. `--size W H` sets output pixels (default 1024 × 640) and `--zoom` sets the source level (default 3). `--panorama` fetches the whole level at its native dimensions and tilt. Keep images outside the repository. Tiles are held in memory for one command.

## Earth references

`tools/earth.py` renders present-day Oxford from live Google Earth tiles. It uses the included terrain for aim height. It needs network access, Python 3.10+, Pillow 10.1+, PROJ (`cs2cs`), a C++17 compiler (`c++`) and `pkg-config` with development files for libcurl and libjpeg-turbo 3. On macOS with Command Line Tools, install the native dependencies with `brew install proj pkg-config jpeg-turbo`.

```sh
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -r tools/requirements.txt
pkg-config --modversion libturbojpeg libcurl
python3 tools/earth.py Carfax --span 100 --level 20 --views 0:90 90:30 -o /tmp/carfax.png
```

For a level elevation, use zero pitch. For example, `--views 188:0 188:90 --foreground 12` pairs the elevation with a plan and hides surfaces more than 12 m towards each camera from the target. Set `--above` near the centre of the feature so the plan retains its roof.

The first render builds `.cache/earth-viewer` from the included C++ sources. Tiles stay in memory for that render only. The command prints the image path. The offline viewer runs independently of this tool. Keep the reference images outside the project.

```sh
python3 tools/earth.py --help
python3 tools/earth.py --at 333 323 --span 100 --level 20 --views 0:90 90:30 270:30 -o /tmp/carfax.png
python3 tools/earth.py "Radcliffe Camera" --span 80 --above 15 --level 21 --views 0:90 90:30 -o /tmp/radcliffe.png
```

- Survey `--at a b` metres east/south from E451000 N206500 before Three.js rotation. Carfax `333 323` = E451333 N206177. Named targets `--help`.
- `heading:pitch` clockwise from north, pitch above horizontal. `0:90` north-up, `90:30` looking east from west. Batch ≤8 to share downloads.
- `--span` width m. Plan for widths/setbacks. Oblique ticks in image plane, verify heights LiDAR. `--above` aim above local ground. `--size W H` pixels/view.
- Block level 20 → narrow span before 21–22 frontage. Tile limit → reduce `--level`, span or views. More pixels alone won't recover detail.

## Optional survey preparation

The generated files are included. To regenerate them, use Python 3.10 or later with the packages in `tools/requirements.txt` and PROJ's `cs2cs` on PATH. The tools download missing map tiles and elevation rasters into the supplied cache and replace project data files. Run the following from the project root.

```sh
python3 tools/prepare_map.py .cache
python3 tools/prepare_college.py .cache
python3 tools/prepare_outskirts.py .cache
python3 tools/prepare_wide.py .cache
python3 tools/prepare_terrain.py .cache
python3 tools/prepare_buildings.py .cache
make build
```

Survey coordinates use British National Grid metres east and south of E451000 N206500. The Ordnance Survey 25-inch sheets supplied by the National Library of Scotland include revisions after 1897. Elevation and land cover use Environment Agency LiDAR composite data under the Open Government Licence v3.0.

## Modelling atlas

Run [Modelling atlas and city lints](https://github.com/katadelos/oxford.js/actions/workflows/modelling.yml) manually and download the **oxford-modelling** artifact for the standalone atlas and city checks. These files stay off GitHub Pages.

Use the [viewer build dependencies](#build-and-run), Python 3.12 or later and a C++17 compiler available as `c++`. Run `python3 -m pip install -r tools/requirements.txt`, then `make survey`. The first run compiles the tile comparison code and prepares the OS sheets in `.cache/oxford/`. The atlas and city checks use a single static scene.

Open `dist/heatmap.html` directly in a browser. The standalone file embeds the detailed OS sheets and scores. To generate the atlas alone, run `python3 tools/heatmap.py`. Use `-o` for another output path. For repeated analysis, save `node tools/lint-pavements.cjs --atlas > /tmp/atlas.json` with the Playwright environment and pass `--geometry /tmp/atlas.json` to the generator.

Choose a viewpoint or pan and zoom. Click a 25 m square for its scores and area measurements. Complexity adds one point per static piece, three per distinct combination of geometry and dimensions, and one per twelve retained custom mesh edges. Piece centres and edge midpoints determine cell membership. The colour ramp uses unequal intervals to distinguish sparse districts and the most elaborate towers without clipping scores. The score measures density and variety. Repeated details, street furniture and the modelling technique affect it.

Use **Differences beyond 1 m** to highlight potential omissions in red and model overhangs in blue. The search crosses grid lines and excludes uncertain sheet margins. **Next** steps through visible scored squares by disagreement area, with separate filters for either direction. The view score pools footprint areas across scored squares with visible centres. **Measure** gives the ground distance and survey coordinates of two clicks, including in tilted views. Link directly to a viewpoint with a fragment such as `heatmap.html#new-botley`.

Enable **3D wireframe** to project structural elements, roofs and custom mesh edges above the map. Shift-drag to rotate and tilt, or use the sliders. Zoom in for more detail. The model uses local ground heights above a flat map and omits small fittings. Overlay opacity, wire opacity and score visibility are independent. Scores remain anchored to the ground grid.

OS footprint match measures spatial overlap at 0.5 m resolution using the Dice coefficient. Scored 25 m cells require full sheet coverage, at least 80% resolved area and 10 m² of footprint on either side. Amber marks unresolved ink. Both sides of the comparison exclude these pixels. The 1 m difference check also excludes their immediate surroundings. Inspect the original map with the opacity slider. Lettering, narrow yards, small outbuildings and changes between revisions can still affect a match.

The atlas and agent CLI share cached OS polygons extracted independently of the model. The detector distinguishes grey stipple from repeated diagonal strokes and follows the printed outlines separating hatched buildings from open ground. Sparse line patterns and low-resolution plates retain the stipple detector. The half-metre grid is a sampling interval, not a guarantee of positional accuracy.

Paradise Square (`heatmap.html#paradise-square`) uses the college inset together with a greyscale crop of [OS Oxfordshire XXXIX.3](https://maps.nls.uk/view/106017510), 1:2,500, revised 1898 and published 1900. Reproduced with the permission of the National Library of Scotland under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The crop is resampled at 6 pixels per metre. Run `python3 tools/oxnative.py` to measure its alignment against the georeferenced inset. Use `python3 tools/oxnative.py --prepare` to rebuild it from the original IIIF tiles. Seven control patches determine one affine transform. Six other patches check it before saving. The viewer and atlas build use local assets.
