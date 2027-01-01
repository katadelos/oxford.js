# Survey and set out a building

[Modelling guide](../MODELLING.md) · [Workshop](workshop.md)

[Read the site](#read-the-site) · [Choose the builder](#choose-the-builder) · [Set out a row before cutting the wall](#set-out-a-row-before-cutting-the-wall) · [Build from plans and sections](#build-from-plans-and-sections)

## Read the site

Follow the [research guide](../research_material/README.md). Give each source a specific job.

If the front is well covered but the return is missing, search from the next street looking back. For a rear wall, locate a public yard, railway, tower or fairground that faced it. Use a [contact sheet](../research_material/README.md#search-oxfordshire-heritage) to find useful backgrounds, then open the individual photograph. Trace the roof breaks and the ends of party walls across both views before assigning windows to a plot.

| Question | Evidence to use | Frequent mistake |
| --- | --- | --- |
| Where does it stand? | Dated OS plans, two fixed corners, adjacent plots, gates and kerbs. Compare revisions. | Straightening a bend or filling an alley because the later map has a continuous outline. |
| Which version existed? | Date the exposure, check the sightline and bracket rebuilds with directories, notices or plans. Pick a year in the project period. | Combining a pre-demolition shop, its replacement roof and a later tenant. |
| What is the shape? | Count structural bays, window lights, chimney stacks and roof breaks in a matched view. Use another angle for depth. | Measuring a projecting bay and the wall behind it as though they occupied the same plane. |
| Which dimensions survive? | Check modern photographs, Earth and LiDAR against dated fabric. Measure ground, eaves and ridge separately. | Using the top of a chimney, a tree or a modern extension as the old ridge. |
| What did the business display? | Check the number and trade against a directory. Read lettering and display layout from a photograph or advert of that shop. | Treating a directory listing as a transcription of the fascia, or guessing paint from a monochrome print. |

Record `period`, `source` and `inferred` beside the model. Give a date and a retrievable page, sheet, plate, archive ID or image title. Say which feature each supports. A search hit, generated dossier or unvisited link is a lead. Open the original. Keep private copies in `../oxford-reference` using [archive and dossier](../research_material/README.md#private-references).

**When evidence runs out**, keep measured constraints, use the closest dated local analogue for necessary construction and name the inference. Leave an unknown tenant unnamed. If only a footprint survives, describe the massing as provisional. Do not invent carved detail to make the work look complete.

**Example.** Read [19–26 High Street](../src/districts/central/highBrasenose.js). The model selects 1901, uses the view before the 1908 demolition, carries Shepperd across separate rooflines and records uncertainty about the shop paint and stock. A shared business name is no reason to merge two buildings.

## Choose the builder

Architecture V2 is the measured building and elevation system in [src/architecture](../src/architecture). Search for the plot ID in `src/`, excluding `src/data/`. Start at its declaration. Follow the shared builder to understand what it already supplies.

| What the evidence shows | Start here | Example to read |
| --- | --- | --- |
| Regular upper storeys, with shops, lodgings or a street return | [`streetHouse`](../src/architecture/streetHouse.js). Set `from`, `to`, `bays`, `storeys` from first floor upwards, `roof` and ground uses. | [Oriel frontages](../src/districts/central/orielFronts.js) |
| Paired houses sharing one straight roof | [`pairedTerrace`](../src/architecture/terrace.js). Check the handed doors, shared stack positions and reversed rear coordinates. | [Jericho courts](../src/districts/west/jerichoCourts.js) |
| Irregular openings on a pitched range | [`streetRange`](../src/architecture/stoneRange.js) returns `model`, `front` and `rear`. Place measured openings individually. Use `gableEnds` for exposed cut gables. | [South High Street](../src/districts/central/highSouth.js) |
| College, gate, polygonal end or unusual small structure | [`building(frame, spec)`](../src/architecture/building.js) with an explicit shell and one `model.elevation` per face. | [Balliol](../src/colleges/balliol.js) and the [cab stand](../src/districts/broad/balliolCabStand.js) |

**Where to fix a defect.** Check the declaration and one other instance of the same component. Wrong dimensions, count or placement belong in the site data. A joint that breaks across valid sizes belongs in the shared component. If the site still draws its own version, migrate it and remove the superseded geometry and collision boxes. After a shared change, inspect both the difficult case and a previously good one.

### Choose by section

Draw one cut through the difficult part first. In a covered lane follow the weight down both cheeks and the walking line between them. In a projecting bay follow the brick apron round the splay and up into the roof. A successful front elevation can hide a wall behind a passage, a buried sill or two cases occupying the same corner.

| Observed construction | Starting point in production | Check before repeating |
| --- | --- | --- |
| A room bridges a lane | `throughPassage` at [Alma Place](../src/districts/east/plainCourts.js), [Holywell](../src/districts/central/holywellStreet.js) and [St Ebbe’s](../src/districts/west/churchSouthFabric.js) | Look back from the yard. Inspect both bearings, the head and the darkest reveal. Include the bends in the pedestrian check. |
| A doorway sits behind the street wall | `recessedEntrance` on [Southfield Road](../src/districts/east/cowleyEastAvenue.js) | Locate the back plane, hinge side, fanlight, threshold and first paving joint in one section. |
| A thick front turns into a thinner flank | `streetRange` and `recessedShop` on [Walton Street](../src/districts/west/jerichoWaltonShops.js), [North Oxford houses](../src/districts/north/summertownSouthVillas.js) | View a shop corner through the glass from both streets. Stop the second case at the back of the first. |
| A skew party wall runs through a deep entrance | `mitredRange` on [Western Road](../src/districts/west/grandpontWestern.js) | Retain the measured site frame. Check the return from the opposite pavement and the roof from behind. |
| A brick apron changes to ashlar on a splay | `cantedBay` on [North Street](../src/districts/west/osneyNorthTerraces.js) | Inspect each tier from the flank and verify the light and stone widths at the angled joints. |
| A two-storey bay carries its own gable | [Windmill Road and Highfield](../src/districts/east/newHeadingtonPlots.js) | Follow the ridge to its meeting with the main pitch. Inspect the complete crown, intermediate floor and valleys. |
| Kitchens and sculleries step down the back of a pair | `pairedTerrace` on [Argyle and Warwick](../src/districts/east/iffleyNurseryStreets.js) | Take ground readings at the outer corners of the additions. Look along the backs at sill height. |
| Copper rolls terminate against a valley | `roofPlanes` at [Schools Quadrangle](../src/university/oldSchoolsRanges.js) | Trace the spacing across both slopes and check where each roll dies into the flashing. |
| A decorative band follows a curved brace | `atlasMoulding` at [Duke Humfrey’s](../src/university/humfreyCeiling.js) | Check foreshortening, bevels and the phase of the repeat at the joint. |
| A statue rests on a many-sided base | [Divinity School figures](../src/university/divinityLightsImages.js) and [bearing geometry](../src/architecture/geometry/bearings.js) | Inspect the real plan of the contact. An enclosing box can miss a cut corner or a hollow. |
| Ornament changes resolution partway up a shaft | `shaft` at the [Tower of Five Orders](../src/university/fiveOrdersColumns.js) | Keep the division at its evidenced height. Inspect the ring transition from below in raking light. |
| Iron, stone and transmitting panes repeat together | `repeatRelief` on the [Camera drum](../src/districts/radcliffe/cameraExteriorDome.js) | Check a lit opening at close range and the silhouette on both sides of the distance switch. |
| Radial boards terminate at a spiral stair | `roundAperture` on the [Camera gallery](../src/districts/radcliffe/cameraRoomGallery.js) | Match board and nosing stations, look up from the stair and traverse both directions at the correct floor level. |

Use `./oxford guide NAME` for the relevant construction guidance and `./oxford recipe NAME --limit 2` for the current implementation. A workshop cut establishes how two members meet. The [simulation checks pedestrian links](workshop.md#check-pedestrian-links) for obstacles, changes of level and missing ground.

### Set out the building

- [`run(a,b,A,B)`](../src/architecture/range.js) goes left to right **as seen from the street**. Its origin is the frontage centre. Work in metres. Local x runs right, y up from the datum, z out towards the street. The rear is at `-depth`. Split at bends and changes of level. Reuse exact shared endpoints.
- Keep one rigid frame for the roof, signs, openings, obstacles and footprint. Use `face` for returns. Grade foundations and steps to the pavement. Check both ends on a slope.
- `building` records a description. The shell supplies mass and collision. For a custom wall using `skin:true`, reserve [`facingDepth`](../src/core/facade.js) in front of the core. A normal `streetRange` already supplies cut front and rear faces. A second facing fills the reveals or flickers.
- Use a stable building ID and unique elevation IDs. Give openings and parts distinct IDs within each elevation. Preserve IDs through refits so inspection, comparisons and dossiers keep working.

#### Reuse a surveyed district

Use [districtPlan](../src/architecture/districtPlan.js) when every member can be set out from the survey before the city exists. The [Randolph](../src/districts/north/randolph.js) has several frames with different bearings and ground levels. Its entrance, sign and returns all belong to the same drawing.

```js
import {districtPlan} from '../../architecture/districtPlan.js'

export function randolph(s){
  districtPlan(s,'north/randolph',drawDistrict)
}

export function drawDistrict(s){
  hotel(s)
  returns(s)
}
```

- Import the helper directly. Use the path under `src/districts/` without `.js` as the key. Export one `drawDistrict(s)` per module. The source viewer and workshop call it directly. The production compiler follows its module imports and draws it once for both layouts on a cache miss.
- Use `placed(s.level(x,z),x,z,yaw,0)` for each rigid foundation. The worker records the level's survey position. The assembled city supplies its height. Draw the same local members as a house plan, including signs and deferred wall panels. Call `tree`, `standard` or `shrub` on the root builder with plain arguments. Planting happens in order when the city places the drawing.
- Leave anything that reads heights, neighbours, random state or device settings outside the drawing. Place ground-dependent cuts on the live site. Draw local relief in the saved plan with its host. [Jericho](../src/districts/west/jericho.js) places the saved terrace rows, builds the courts, then closes the separate yard walls. A row whose sills follow a rising footway needs live set-out. Use local house plans for the independent parts.
- An edit to one member redraws its district. Choose a small coherent group with a common owner. Keep a shared house drawing separate when other streets use it. The build log reports district drawings and local house plans separately.

#### Reuse a local house plan

Use [housePlan](../src/architecture/housePlan.js) for a family drawn entirely from local dimensions and finishes. The [Bradmore villa](../src/districts/north/bradmore.js) includes its porch, roof, window cuts, flues and collision body. Its driveway follows a measured street, so the caller lays it out separately.

```js
housePlan(f,'districts/north/bradmore#villa',[w,d,ridge,c,gable,bays,entry],drawVilla)
```

The name before `#` is the importing module's path under `src/` without `.js`. Give each drawing in that file its own suffix. The compiler follows the module's imports. Keep lists of surveyed houses in a separate caller when individual edits should preserve the other plans.

- Place the frame first. Pass every local choice as plain data, including colours and any variation chosen from the position. The drawing receives the frame followed by those arguments. Set its width inside the drawing when using `shell`.
- Draw local solids, cut openings, polygonal footprints, obstacles and flues. Use [stock sections](../src/architecture/geometry/stock.js) for identical lengths of moulding, [sweeps and lofts](../src/architecture/geometry/surfaces.js) for changing sections and [mouldings](../src/architecture/nearby.js) for relief. Complete all cuts inside the drawing. The compiler defers the facing panels until the district fills its walls. Leave the caller independent of any state the drawing sets on its frame.
- Resolve slopes, neighbours and random choices outside the drawing. The compiler records a local frame with zero yaw and datum. It saves untextured static meshes (including instances, vertex colours and detail variants) through [add](../tools/plan-mesh.js), then places them with the cut walls. Keep scene graphs, animated objects and texture-dependent materials on the live site. See the hipped [Headington houses](../src/districts/east/oldHeadingtonFabric.js). Workshop sheets run the original drawing on the placed frame.

One site can have several independent drawings. At the [University Press](../src/university/press.js) the quadrangle, stores and St Paul's each receive a surveyed datum. A yard or a gate spanning two ranges stays with the site. For a family used in several streets, keep the dimensions with each caller, as in [Woodstock Road](../src/districts/north/woodstock.js).

For a single read-only shape, import `constructionForm` directly from [forms.js](../src/architecture/forms.js). Use the same module and suffix convention. In [Balliol's lace](../src/colleges/balliolWindows.js) the cut depends on the openings and bar as well as the outer arch.

```js
const contours=constructionForm('colleges/balliolWindows#balliol-lace',
  [width,height,rise,lights,eyes,bar],()=>laceContours(spec,lights,eyes,bar))
```

Keep all the drawing's inputs explicit. A callback reading a changing neighbour, a random stream or another module's private state belongs outside the saved shape. For instanced relief, [Gothic orders](../src/architecture/gothic/orders.js) use `reliefForm` to include linear paint values and the choice of distant geometry. Each layout keeps its own forms. The compiler counts an enclosing plate once, including the spandrels drawn inside it.

#### Set out related planes and openings

Use [settingOut](../src/architecture/geometry/settingOut.js) when several parts depend on a measured axis or face. The [Blenheim service courts](../src/districts/north/blenheimCourts.js) locate the two gateways where the same carriage drive meets their wall planes. Work in one local frame. A point is `[x,z]` in plan, `[x,y]` in elevation or `[x,y,z]` in space.

```js
const frame=settingOut({
  face:plane([0,0,0],[0,0,1]),
  rear:['face',-14],
  drive:line([-2,0,4],[3,0,-16]),
  entrance:get=>intersect(get('drive'),get('face')),
  exit:get=>intersect(get('drive'),get('rear'))
},{},{'passage too short':s=>s.entrance[2]-s.exit[2]>=12})
```

The second argument overrides named measurements. The third checks the resolved layout. References may point forward, but cycles and parallel intersections fail. `[name,offset]` moves a plane or planar line along its unit normal. Supply a vector to translate a point or spatial line. `through(a,b,c)` defines a plane from three bearings. Intersecting two planes returns their common line.

Use `project(point,reference)` for a perpendicular foot and `mirror(point,reference)` for its reflection. A numeric mirror axis reflects the first coordinate. `divide(a,b,n)` gives both endpoints and all intermediate stations for equal divisions. For an unequal rhythm, `bays(widths,centre)` returns the left, centre and right coordinates of each bay.

### Lay pavement around a corner

Trace both kerbs on the OS plan. In `profiledStreet(rows, stone, boundary)` each row gives easting, southing, carriageway width, left and right footway widths including the kerb. Look along the street in survey order. The widths set the open-ground edge. Nearby street-facing walls set the back of the flags along built plots.

Where the map resolves a setback, give the affected side in `boundary`. Use `{right:'profile'}` to keep a verge, garden or separate private paving beyond the right footway. Use `{left:'frontage'}` where public flags extend to a more distant building line. The [King Edward Street survey](../src/survey/southRoads.js) uses both frontages. For part of a street, supply a function of easting and southing. Its result applies from that station to the next. Leave a side unspecified for the ordinary fit.

Use [`frontagePavement(street, side, from, to, pairs)`](../src/survey/streetProfile.js) when the threshold and kerb follow different bends. Pick two existing stations on a `profiledStreet` and choose `'left'` or `'right'` looking along it. Supply `[threshold, kerb]` pairs in that order along the street, with each point in survey metres. The run replaces the automatic flags and walking line on that side.

Use `null` for an entire first or last pair to meet the street profile. Inside the run, `[null, kerb]` interpolates the threshold along a straight frontage and `[threshold, null]` keeps the kerb straight. At a junction, share one end pair between streets. [Carfax](../src/survey/marketSurvey.js) takes its thresholds from the same points as the bank.

## Set out a row before cutting the wall

Read the extreme bays first. On the court face of Merton's south reading room the first centre sits at −9.72 m. Eleven lights at 1.684 m centres put the last centre at +7.12 m. The other side of the same range has fourteen. The passage sits beneath the run. Its position constrains the masonry below without imposing a new rhythm upstairs.

Find both the shared emitter and the caller that sets the dimensions.

```sh
./oxford recipe openingRow
./oxford recipe lancets mertonMob
./oxford packet merton/mob
./oxford check merton/mob --part library-0 --elevation front
```

Use [openingRow](../src/architecture/openingRow.js) with a measured elevation. The callback takes the host and one window specification. [Mob Quad](../src/colleges/mertonMob.js) uses the same Gothic window emitter as its individually set lights. The production call for the south range expands to the following dimensions.

```js
openingRow(f,{
  id:'library',start:-9.72,count:11,step:1.684,pier:.68,end:.25,
  clear:[{id:'arch',x:-4.31,width:2.42,bottom:-1.46,top:2.99}],
  window:{sill:4.29,width:.721,height:2.324,rise:.47,
    jamb:.079,pitch:.183,design:{rise:.348,cusps:3}}
},order.window)
```

All distances are local metres. Set `start` to the first centre and `step` to the positive distance between stations. `sill` is the bottom height. Include the head in `height`. A callback wrapping a centre-based opening must convert sill to centre and supply its glazing type. `pier` is the minimum masonry between aperture edges. `end` is the minimum return to either end of the elevation. Set both from construction needs. The numerical minima in this example are design checks, separate from the observed window count.

For an irregular row, `except:{2:null,5:{width:1.12,sill:3.86}}` leaves station 2 empty and changes station 5 only. Indices begin at zero. Later IDs and centres stay fixed. An explicit `x` overrides the centre. The whole row is checked for indices, dimensions, pier widths, end margins and conflicts with the supplied rectangular clearances before the first call to the emitter. Order adjacent stations from left to right. Use separate rows for staggered levels.

Keep the actual wall cut, arch and collision tied to the same dimensions. A clearance rectangle checks the proposed apertures against a reserved area. It cannot detect an independent corbel, iron gate or paving step. Inspect the narrowest section under the arch. Include both thresholds and the approaches in the [pedestrian check](street-details.md#inspect-the-openings-and-the-route). Use the [private schedule](../research_material/README.md#private-references) to compare against a count made from the photograph. Counting the output of the same loop would miss a wrong count in the design.

### Measure a return in the workshop

A measured range can declare `joins:[{to:'merton/mob-east',axis:true}]` in its `building` specification. The current front's right endpoint meets the next front's left endpoint. By default the measurement follows the face. `axis:true` moves each endpoint back by half its own range depth. The Treasury and the east side of Mob Quad share that setting-out point at (712.04, 432.03) while their front faces change direction. Use this only for ranges actually set out on a common axis.

`step` gives the expected outward offset in the first face's frame. `straight:true` also requires equal bearings. A displacement over 1 mm or a required bearing difference of at least 0.0001 radians raises a finding. Include the other builder in the workshop neighbour group. A missing declared neighbour is itself a finding in context.

```sh
./oxford check merton/mob --context
./oxford street mob --generation N --numeric --bounds 692 425 723 472
./oxford render --at 700 444 --court --heading 345 --pitch 9 --touch --save-camera mob
```

Read the first command’s detailed `joins` array through `explain`. The signed gap runs along the first façade. The offset runs along its outward normal. A matching centreline leaves the wall thickness, corner bond, roof intersection and sill returns to inspect. At a skewed corner the outer rectangular shells may intersect even where the inside wall reads correctly. Inspect the plan before moving either surveyed axis.

Run the last two commands outside the worker. Replace `N` with the integrated city generation and read `walking.pedestrians` for the links around the return. The last command saves four views in the checkout. For a visual comparison in the same generation, add `--generation N` if it includes the viewer.

### Inspect an opening in its host

Keep a fixed session for one detail. First compare its outline and cut against the source. After a change, inspect the same member on its host from the walking line. For a dormer look up from below to catch a floating cheek or an unsupported sill.

```sh
./oxford component exeter/chamber-window --session ex-detail --touch
./oxford component exeter/chamber-window --session ex-detail --touch --compare previous
./oxford component exeter/chamber-window --variants --touch --session ex-detail
./oxford component exeter/dormer --views front,below,oblique --touch --session ex-detail
./oxford sheet exeter/broad/west --part room-0-0 --views front,oblique --touch --session ex-detail
```

- First pair → edit between calls. Defaults front, path, oblique, section. Exact occurrence → replace component ID with `--building exeter/broad/west --elevation front --part room-2-0`. Stock = recorded opening dimensions + host, live shared joinery. Host edit → refresh measurements. Bespoke → production recipe. `sheet --part` frames part, builds whole.
- Trace → `--views path`, read `svg`, `paths`, `overlay`. Authored = stone before triangulation. `derived: true` = projected silhouette, fine detail can vanish. Follow perimeter + every hole incl. spandrel panes. Blind trefoil or clear? `--views section,profile` → steps, rebate, glass depth from wall face. Catch crossed contours, daylight leaks, backing penetration, missed cuts, bars across void. Typical + exception (attic), then lit.
- Saved comparison → `--reference exeter/broad/west:window`. Registered → confirm name + plane, `./oxford component --building exeter/broad/west --part room-2-0 --registered room-2-0 --live --touch --session ex-detail`. Loopback editor, photo under front path. Zoom/pan/adjust lines, edit shared emitter, keep editor across saves. Drop `--live` for sheet.

#### Carry the opening ID through the cut

For a bespoke light, put the part name on the frame before emitting the first stone. The sill and label stops can fall outside the glazing callback. See [Exeter](../src/colleges/exeterWindows.js) for two lights with different settings.

```js
import {costs} from '../core/inspection.js'

function chamberLight(f,id,x,y){
  if(costs)f=costs.part(f,id)
  // Pass this frame to the sill, tracery and glazing builders.
}
```

- For a shared mesh, call `costs?.slice(batch,f,material)` before appending the first index or vertex for each contribution. Call `costs?.merged(mesh,batch)` once when the mesh exists. [St Mary’s glass](../src/districts/radcliffe/maryGlass.js) shows how unindexed painted strips keep separate owners.
- For a deferred emitter, retain the frame until drawing. Where only numeric rows survive, capture `costs.active` at collection and use `costs.emit(owner,draw,...args)` on replay. Guard both operations with `if(costs)`. [Wall cuts](../src/core/reveals.js) follow this pattern.
- Use the existing profile builders to inspect the authored path. A new contour primitive can use `profiles` from the same inspection module before triangulation. Keep temporary contour arrays inside the observer guard.

## Build from plans and sections

Use `./oxford workshop list --components architecture` for construction specimens. Each entry in the [catalogue](../tools/oxcomponents.json) gives the emitter and its arguments. The dimensions illustrate the construction. Use the site's own plan, elevations, profile and material observations when placing it. Keep several independent measurements, especially at returns, springers and the backs of openings.

### Measure and correct a range

```sh
./oxford develop high-street/77-82/entrance --survey --earth --foreground 15 --lidar --session schools
./oxford component architecture/junction --variant pier --live --session pier
./oxford component architecture/sunk-relief --variant depth --live --session shell
```

In **Survey**, add photographs in the browser or pass repeated `--photo FILE` and `--registered NAME` arguments to `develop`. Use **Align** on a single plane, set its bounds in metres and match the corners. Check detected lines before fitting directions. Use **New plane** for a second depth such as the face of a porch. Use a second camera position to check the return. Compare guides against named model levels and export the measured offsets. Apply supported corrections in the site module. The survey does not write geometry.

In plan, select separate clear areas of slate with **Slope A** and **Slope B**. Avoid chimneys, trees and dormers. Shift-click for a section and check the ridge and both eaves against the sampled surface. Compare the two end elevations before changing pitch. Registration errors can move the apparent intersection along a range. Use the 1 m EA samples for massing and the photographs for fine silhouettes.

For catalogue samples open **Edit component**. Drag a profile or plan station, change dimensions, or paint a relief grid. Shift-click samples a grid value. The tab retains the edited arguments. Use **Undo**, **Restore defaults** or export the arguments for the site builder. The original specimen frame stays fixed for comparisons. In a live 3D component view double-click a junction to centre and magnify it. Shift-click two surfaces for distance, rise and plan span. **Inspect junction** adjusts the cut plane, raking light, weathering and glass. A cut of 100% passes through the orbit centre. Use a lit view for materials. The nearby walls slider isolates the local reflection of upright masses within about 25 m. It approximates colour and openings and omits fine ornament, moving objects and pitched roof silhouettes.
