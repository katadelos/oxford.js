# Modelling Oxford, 1897–1914

The test is whether someone could recognise the building from a period photograph, approach it along the pavement and still believe the construction when looking up from the door. A correct footprint establishes position. It tells you little about the view from the street.

- **New building** — [Field checklist](#field-checklist) · [Evidence](#read-the-site) · [Choose the builder](#choose-the-builder) · [Choose by section](#choose-by-section) · [Worked examples](#construction-examples-from-oxford-streets-and-interiors) · [Set out the building](#set-out-the-building)
- **Repair** — [Diagnose the visible fault](#diagnose-the-visible-fault) · [Read junction findings](#read-junction-findings) · [Check attachments](#check-attachments-and-clear-glass) · [Find lost detail](#find-detail-lost-on-touch) · [Review the result](#review-the-result)
- **Detailed work** — [Tracery](#pointed-arches-and-tracery) · [Glazing clearance](#keep-structure-out-of-the-glass) · [Shopfronts](#bays-doors-and-shopfronts) · [Join the assemblies](#join-the-assemblies) · [Construction reference](#construction-reference)
- **Blenheim examples** — [Orders](#set-out-a-classical-order) · [Corners](#carry-a-profile-around-a-corner) · [Sculpture](#pose-figures-and-place-attributes) · [Roofs](#fit-the-roof-inside-the-parapet) · [Stairs](#build-a-walkable-monumental-stair) · [Workshop commands](#check-a-blenheim-junction)

## Field checklist

For an existing plot, start with `./oxford packet exeter/broad/west`, substituting the actual building ID. If you only know the street, use `./oxford workshop list exeter` with the district name. Check the owner, evidence and neighbouring plots before editing.

Work through these in order. Fix the first failed check before adding smaller details.

1. **Identify the site.** Establish the street side, neighbours, historic number, date and visible route through the plot. Find the owning module and existing building ID. [Resolve conflicting evidence](#read-the-site).
2. **Name the features that identify this frontage.** Start with landmarks you can point to in a source, such as an unequal pair of gables, a passage under the left bay and a shop that spans two houses. Then follow the less conspicuous lines between them. Where does a string course rise, turn a corner or stop?
3. **Measure the outline and the empty spaces.** Mark party walls, eaves, ridges, setbacks and passages. Count openings on each floor separately. Locate the door before dividing the shop windows. Check the whole street silhouette and [resolve conflicts on the block](#check-the-block-before-detailing).
4. **Build one difficult section first.** Take a [baseline](#review-the-result). Use the [shared builders](#choose-the-builder). Take one bay from pavement to ridge, including a corner or return. Compare it with the bay that differs most. For an oriel, [trace the supporting profile](#bays-doors-and-shopfronts) from below before repeating its lights. Inspect it front-on, obliquely and from underneath. Repair the defect before repeating the part.
5. **Complete the range.** Follow the source for differences between plots, rear wings, exposed ends, roof junctions and entrances. Preserve documented repetition. Random shifts, tints and ornaments cannot establish a building's identity.
6. **Check the assembled block.** Use the [review loop](#review-the-result). Check the neighbouring frontage and the mobile view. Read the photograph back against the model, floor by floor, including the roof. Correct omissions, visible gaps and blocked paths.

For a narrow refit, preserve the working parts. A window repair may only need steps 1, 4 and 6. Keep the existing survey frame, IDs, occupants and routes unless evidence calls for a change.

**Let the source set the complexity.** [Workshop counts](docs/workshop.md#results-and-costs) impose no ceiling on a building or component. At [Wyatt & Jackson](src/districts/central/highShops.js), look along the blind to see the bracket beneath it, then through the glass to the cloth behind it. A triangle occupying less than one pixel at 25 m can describe a joint at arm’s length. Even across the street, many such pieces can form a continuous shadow. Preserve both readings when changing how the viewer draws them.

## Read the site

Follow the [research guide](research_material/README.md). Give each source a specific job.

If the front is well covered but the return is missing, search from the next street looking back. For a rear wall, locate a public yard, railway, tower or fairground that faced it. Use a [contact sheet](research_material/README.md#search-oxfordshire-heritage) to find useful backgrounds, then open the individual photograph. Trace the roof breaks and the ends of party walls across both views before assigning windows to a plot.

| Question | Evidence to use | Frequent mistake |
| --- | --- | --- |
| Where does it stand? | Dated OS plans, two fixed corners, adjacent plots, gates and kerbs. Compare revisions. | Straightening a bend or filling an alley because the later map has a continuous outline. |
| Which version existed? | Date the exposure, check the sightline and bracket rebuilds with directories, notices or plans. Pick a year in the project period. | Combining a pre-demolition shop, its replacement roof and a later tenant. |
| What is the shape? | Count structural bays, window lights, chimney stacks and roof breaks in a matched view. Use another angle for depth. | Measuring a projecting bay and the wall behind it as though they occupied the same plane. |
| Which dimensions survive? | Check modern photographs, Earth and LiDAR against dated fabric. Measure ground, eaves and ridge separately. | Using the top of a chimney, a tree or a modern extension as the old ridge. |
| What did the business display? | Check the number and trade against a directory. Read lettering and display layout from a photograph or advert of that shop. | Treating a directory listing as a transcription of the fascia, or guessing paint from a monochrome print. |

Record `period`, `source` and `inferred` beside the model. Give a date and a retrievable page, sheet, plate, archive ID or image title. Say which feature each supports. A search hit, generated dossier or unvisited link is a lead. Open the original. Keep private copies in `../oxford-reference` using [archive and dossier](research_material/README.md#private-references).

**When evidence runs out**, keep measured constraints, use the closest dated local analogue for necessary construction and name the inference. Leave an unknown tenant unnamed. If only a footprint survives, describe the massing as provisional. Do not invent carved detail to make the work look complete.

**Example.** Read [19–26 High Street](src/districts/central/highBrasenose.js). The model selects 1901, uses the view before the 1908 demolition, carries Shepperd across separate rooflines and records uncertainty about the shop paint and stock. A shared business name is no reason to merge two buildings.

## Choose the builder

Architecture V2 is the measured building and elevation system in [src/architecture](src/architecture/). Search for the plot ID in `src/`, excluding `src/data/`. Start at its declaration. Follow the shared builder to understand what it already supplies.

| What the evidence shows | Start here | Example to read |
| --- | --- | --- |
| Regular upper storeys, with shops, lodgings or a street return | [`streetHouse`](src/architecture/streetHouse.js). Set `from`, `to`, `bays`, `storeys` from first floor upwards, `roof` and ground uses. | [Oriel frontages](src/districts/central/orielFronts.js) |
| Paired houses sharing one straight roof | [`pairedTerrace`](src/architecture/terrace.js). Check the handed doors, shared stack positions and reversed rear coordinates. | [Jericho courts](src/districts/west/jerichoCourts.js) |
| Irregular openings on a pitched range | [`streetRange`](src/architecture/stoneRange.js) returns `model`, `front` and `rear`. Place measured openings individually. Use `gableEnds` for exposed cut gables. | [South High Street](src/districts/central/highSouth.js) |
| College, gate, polygonal end or unusual small structure | [`building(frame, spec)`](src/architecture/building.js) with an explicit shell and one `model.elevation` per face. | [Balliol](src/colleges/balliol.js) and the [cab stand](src/districts/broad/balliolCabStand.js) |

**Where to fix a defect.** Check the declaration and one other instance of the same component. Wrong dimensions, count or placement belong in the site data. A joint that breaks across valid sizes belongs in the shared component. If the site still draws its own version, migrate it and remove the superseded geometry and collision boxes. After a shared change, inspect both the difficult case and a previously good one.

### Choose by section

Draw one cut through the difficult part first. In a covered lane follow the weight down both cheeks and the walking line between them. In a projecting bay follow the brick apron round the splay and up into the roof. A successful front elevation can hide a wall behind a passage, a buried sill or two cases occupying the same corner.

| Observed construction | Starting point in production | Check before repeating |
| --- | --- | --- |
| A room bridges a lane | `throughPassage` at [Alma Place](src/districts/east/plainCourts.js), [Holywell](src/districts/central/holywellStreet.js) and [St Ebbe’s](src/districts/west/churchSouthFabric.js) | Look back from the yard. Inspect both bearings, the head and the darkest reveal. Follow both shoulders through the bends. |
| A doorway sits behind the street wall | `recessedEntrance` on [Southfield Road](src/districts/east/cowleyEastAvenue.js) | Locate the back plane, hinge side, fanlight, threshold and first paving joint in one section. |
| A thick front turns into a thinner flank | `streetRange` and `recessedShop` on [Walton Street](src/districts/west/jerichoWaltonShops.js), [North Oxford houses](src/districts/north/summertownSouthVillas.js) | View a shop corner through the glass from both streets. Stop the second case at the back of the first. |
| A skew party wall runs through a deep entrance | `mitredRange` on [Western Road](src/districts/west/grandpontWestern.js) | Retain the measured site frame. Check the return from the opposite pavement and the roof from behind. |
| A brick apron changes to ashlar on a splay | `cantedBay` on [North Street](src/districts/west/osneyNorthTerraces.js) | Inspect each tier from the flank and verify the light and stone widths at the angled joints. |
| A two-storey bay carries its own gable | [Windmill Road and Highfield](src/districts/east/newHeadingtonPlots.js) | Follow the ridge to its meeting with the main pitch. Inspect the complete crown, intermediate floor and valleys. |
| Kitchens and sculleries step down the back of a pair | `pairedTerrace` on [Argyle and Warwick](src/districts/east/iffleyNurseryStreets.js) | Take ground readings at the outer corners of the additions. Look along the backs at sill height. |
| Copper rolls terminate against a valley | `roofPlanes` at [Schools Quadrangle](src/university/oldSchoolsRanges.js) | Trace the spacing across both slopes and check where each roll dies into the flashing. |
| A decorative band follows a curved brace | `atlasMoulding` at [Duke Humfrey’s](src/university/humfreyCeiling.js) | Check foreshortening, bevels and the phase of the repeat at the joint. |
| A statue rests on a many-sided base | [Divinity School figures](src/university/divinityLightsImages.js) and [bearing geometry](src/architecture/geometry/bearings.js) | Inspect the real plan of the contact. An enclosing box can miss a cut corner or a hollow. |
| Ornament changes resolution partway up a shaft | `shaft` at the [Tower of Five Orders](src/university/fiveOrdersColumns.js) | Keep the division at its evidenced height. Inspect the ring transition from below in raking light. |
| Iron, stone and transmitting panes repeat together | `repeatRelief` on the [Camera drum](src/districts/radcliffe/cameraExteriorDome.js) | Check a lit opening at close range and the silhouette on both sides of the distance switch. |
| Radial boards terminate at a spiral stair | `roundAperture` on the [Camera gallery](src/districts/radcliffe/cameraRoomGallery.js) | Match board and nosing stations, look up from the stair and traverse both directions at the correct floor level. |

Use `./oxford guide NAME` for the relevant construction guidance and `./oxford recipe NAME --limit 2` for the current implementation. A workshop cut establishes how two members meet. The [area audit](docs/survey.md#area-checks) checks whether a person can reach them.

### Set out the building

- [`run(a,b,A,B)`](src/architecture/range.js) goes left to right **as seen from the street**. Its origin is the frontage centre. Work in metres. Local x runs right, y up from the datum, z out towards the street. The rear is at `-depth`. Split at bends and changes of level. Reuse exact shared endpoints.
- Keep one rigid frame for the roof, signs, openings, obstacles and footprint. Use `face` for returns. Grade foundations and steps to the pavement. Check both ends on a slope.
- `building` records a description. The shell supplies mass and collision. For a custom wall using `skin:true`, reserve [`facingDepth`](src/core/facade.js) in front of the core. A normal `streetRange` already supplies cut front and rear faces. A second facing fills the reveals or flickers.
- Use a stable building ID and unique elevation IDs. Give openings and parts distinct IDs within each elevation. Preserve IDs through refits so inspection, comparisons and dossiers keep working.

#### Reuse a surveyed district

Use [districtPlan](src/architecture/districtPlan.js) when every member can be set out from the survey before the city exists. The [Randolph](src/districts/north/randolph.js) has several frames with different bearings and ground levels. Its entrance, sign and returns all belong to the same drawing.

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
- Leave anything that reads heights, neighbours, random state or device settings outside the drawing. Keep custom meshes and live ground cuts in their original order. [Jericho](src/districts/west/jericho.js) places the saved terrace rows, builds the courts, then closes the separate yard walls. A row whose sills follow a rising footway needs live set-out. Use local house plans for the independent parts.
- An edit to one member redraws its district. Choose a small coherent group with a common owner. Keep a shared house drawing separate when other streets use it. The build log reports district drawings and local house plans separately.

#### Reuse a local house plan

Use [housePlan](src/architecture/housePlan.js) for a family drawn entirely from local dimensions and finishes. The [Bradmore villa](src/districts/north/bradmore.js) includes its porch, roof, window cuts, flues and collision body. Its driveway follows a measured street, so the caller lays it out separately.

```js
housePlan(f,'districts/north/bradmore#villa',[w,d,ridge,c,gable,bays,entry],drawVilla)
```

The name before `#` is the importing module's path under `src/` without `.js`. Give each drawing in that file its own suffix. The compiler follows the module's imports. Keep lists of surveyed houses in a separate caller when individual edits should preserve the other plans.

- Place the frame first. Pass every local choice as plain data, including colours and any variation chosen from the position. The drawing receives the frame followed by those arguments. Set its width inside the drawing when using `shell`.
- Draw with the frame's boxes, gables, cylinders, balls, beams, openings, obstacles, footprints and flues. Complete all cuts inside the drawing. The compiler defers the facing panels until the district fills its walls. Leave the caller independent of any state the drawing sets on its frame.
- Resolve slopes, neighbours and random choices outside the drawing. Keep custom meshes on a live frame, as in the hipped [Headington houses](src/districts/east/oldHeadingtonFabric.js). Workshop sheets run the original drawing on the placed frame.

One site can have several independent drawings. At the [University Press](src/university/press.js) the quadrangle, stores and St Paul's each receive a surveyed datum. A yard or a gate spanning two ranges stays with the site. For a family used in several streets, keep the dimensions with each caller, as in [Woodstock Road](src/districts/north/woodstock.js).

For a single read-only shape, import `constructionForm` directly from [forms.js](src/architecture/forms.js). Use the same module and suffix convention. In [Balliol's lace](src/colleges/balliolWindows.js) the cut depends on the openings and bar as well as the outer arch.

```js
const contours=constructionForm('colleges/balliolWindows#balliol-lace',
  [width,height,rise,lights,eyes,bar],()=>laceContours(spec,lights,eyes,bar))
```

Keep all the drawing's inputs explicit. A callback reading a changing neighbour, a random stream or another module's private state belongs outside the saved shape. For instanced relief, [Gothic orders](src/architecture/gothic/orders.js) use `reliefForm` to include linear paint values and the choice of distant geometry. Each layout keeps its own forms. The compiler counts an enclosing plate once, including the spandrels drawn inside it.

#### Set out related planes and openings

Use [settingOut](src/architecture/geometry/settingOut.js) when several parts depend on a measured axis or face. The [Blenheim service courts](src/districts/north/blenheimCourts.js) locate the two gateways where the same carriage drive meets their wall planes. Work in one local frame. A point is `[x,z]` in plan, `[x,y]` in elevation or `[x,y,z]` in space.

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

Where the map resolves a setback, give the affected side in `boundary`. Use `{right:'profile'}` to keep a verge, garden or separate private paving beyond the right footway. Use `{left:'frontage'}` where public flags extend to a more distant building line. The [King Edward Street survey](src/survey/southRoads.js) uses both frontages. For part of a street, supply a function of easting and southing. Its result applies from that station to the next. Leave a side unspecified for the ordinary fit.

Use [`frontagePavement(street, side, from, to, pairs)`](src/survey/streetProfile.js) when the threshold and kerb follow different bends. Pick two existing stations on a `profiledStreet` and choose `'left'` or `'right'` looking along it. Supply `[threshold, kerb]` pairs in that order along the street, with each point in survey metres. The run replaces the automatic flags and walking line on that side.

Use `null` for an entire first or last pair to meet the street profile. Inside the run, `[null, kerb]` interpolates the threshold along a straight frontage and `[threshold, null]` keeps the kerb straight. At a junction, share one end pair between streets. [Carfax](src/survey/marketSurvey.js) takes its thresholds from the same points as the bank.

## Set out a row before cutting the wall

Read the extreme bays first. On the court face of Merton's south reading room the first centre sits at −9.72 m. Eleven lights at 1.684 m centres put the last centre at +7.12 m. The other side of the same range has fourteen. The passage sits beneath the run. Its position constrains the masonry below without imposing a new rhythm upstairs.

Find both the shared emitter and the caller that sets the dimensions.

```sh
./oxford recipe openingRow
./oxford recipe lancets mertonMob
./oxford packet merton/mob
./oxford check merton/mob --part library-0 --elevation front
```

Use [openingRow](src/architecture/openingRow.js) with a measured elevation. The callback takes the host and one window specification. [Mob Quad](src/colleges/mertonMob.js) uses the same Gothic window emitter as its individually set lights. The production call for the south range expands to the following dimensions.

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

Keep the actual wall cut, arch and collision tied to the same dimensions. A clearance rectangle checks the proposed apertures against a reserved area. It cannot detect an independent corbel, iron gate or paving step. Look under the arch, check the assembled path and trace the shoulders through its narrowest point. Use the [private schedule](research_material/README.md#private-references) to compare against a count made from the photograph. Counting the output of the same loop would miss a wrong count in the design.

### Measure a return in the workshop

A measured range can declare `joins:[{to:'merton/mob-east',axis:true}]` in its `building` specification. The current front's right endpoint meets the next front's left endpoint. By default the measurement follows the face. `axis:true` moves each endpoint back by half its own range depth. The Treasury and the east side of Mob Quad share that setting-out point at (712.04, 432.03) while their front faces change direction. Use this only for ranges actually set out on a common axis.

`step` gives the expected outward offset in the first face's frame. `straight:true` also requires equal bearings. A displacement over 1 mm or a required bearing difference of at least 0.0001 radians raises a finding. Include the other builder in the workshop neighbour group. A missing declared neighbour is itself a finding in context.

```sh
./oxford check merton/mob --context
./oxford check merton/mob --path 706.41 451.8 709.64 464.04
./oxford render --at 700 444 --court --heading 345 --pitch 9 --touch --save-camera mob
```

Read the detailed `joins` array through `explain`. The signed gap runs along the first façade. The offset runs along its outward normal. A matching centreline leaves the wall thickness, corner bond, roof intersection and sill returns to inspect. At a skewed corner the outer rectangular shells may intersect even where the inside wall reads correctly. Inspect the plan before moving either surveyed axis.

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

For a bespoke light, put the part name on the frame before emitting the first stone. The sill and label stops can fall outside the glazing callback. See [Exeter](src/colleges/exeterWindows.js) for two lights with different settings.

```js
import {costs} from '../core/inspection.js'

function chamberLight(f,id,x,y){
  if(costs)f=costs.part(f,id)
  // Pass this frame to the sill, tracery and glazing builders.
}
```

- For a shared mesh, call `costs?.slice(batch,f,material)` before appending the first index or vertex for each contribution. Call `costs?.merged(mesh,batch)` once when the mesh exists. [St Mary’s glass](src/districts/radcliffe/maryGlass.js) shows how unindexed painted strips keep separate owners.
- For a deferred emitter, retain the frame until drawing. Where only numeric rows survive, capture `costs.active` at collection and use `costs.emit(owner,draw,...args)` on replay. Guard both operations with `if(costs)`. [Wall cuts](src/core/reveals.js) follow this pattern.
- Use the existing profile builders to inspect the authored path. A new contour primitive can use `profiles` from the same inspection module before triangulation. Keep temporary contour arrays inside the observer guard.

## Diagnose the visible fault

| Reject this result | Repair it here | Check it from |
| --- | --- | --- |
| A column foot overhangs its base | [Set out the order](#set-out-a-classical-order) from the full plinth width and the usable bed. | Under the projecting edge and across the rear corners. |
| A statue floats, balances on a rail or loses its staff | [Use the pier cap as the seat](#seat-a-column-or-statue) and [place attributes from the pose](#pose-figures-and-place-attributes). | Along the parapet and in silhouette from the side. |
| A cornice stops at the corner or a drip runs into a pier | [Carry the full section around the perimeter](#carry-a-profile-around-a-corner). | Below the return, with both faces visible. |
| Two diagonal braces cross or arched hoods leave a hole | [Construct the shared corner](#join-hoods-and-consoles) on the bisector. | Plan, soffit and an oblique across the junction. |
| A rooflight clips a chimney or sits on uncut lead | [Cut the deck](#fit-the-roof-inside-the-parapet) and [declare solid clearances](#declare-solid-clearances). | Plan at the stack foot and a section through the light. |
| Stairs flicker or the walker rises beside the steps | [Share one stair plan](#build-a-walkable-monumental-stair) and remove duplicate horizontal faces. | Moving towards the first riser, across the landing and along each cheek. |
| A long box with a decorated front and flat ends | Split at actual party walls, changes of bearing, height or setback. Give visible returns, rear wings and courts their own depth. Preserve a genuinely continuous terrace. | Along the street from both ends and over the roofs. |
| Stepped blocks under a ridge, gables like thin signs, stacks floating on slate | Use pitched planes, close the triangular ends, cut [gable openings](src/architecture/gable.js) and seat stacks through the roof. Trace where roof planes meet, drain and end. | Roof and low oblique views. Look behind parapets. |
| A dark rectangle pasted onto masonry, a sill like a shelf, identical glass on every floor | Cut a reveal. Choose the joinery and pane layout from the source. Let the frame supply the sill unless a continuous sill replaces it. | Standing against the wall, looking along the reveals, then at night. |
| An arch made of straight sticks, bright cracks at the joints, bars ending in glass | [Build the head as one assembly](#pointed-arches-and-tracery). Check the spaces enclosed by the stonework. | Front-on at the head, then from below. |
| A window crossed by a coping, diagonal, pediment, band or roof | [Reserve the full opening](#keep-structure-out-of-the-glass) before placing the surrounding work. | Front, back of the parapet and both obliques. |
| A stack of glass boxes with pale floating shelves between floors | [Use one continuous bay](#bays-doors-and-shopfronts) with measured returns, a base, apron between tiers and a cap. | From the foot of the bay and down the pavement. |
| A shop that reads as a sign glued to a wall | Recess the entrance, turn the display into it, support the fascia and put goods behind the plate. | Both oblique entrance views. |
| Pristine flat plaster, wallpaper brick, a dark stripe repeating on every house | Assign [material roles](src/architecture/materials.js), carry the bond across cuts and check the shared finish. Use physical relief for projecting courses and dressings. | Across a party wall, in shade and in grazing light. |
| A passage painted black or an open arch with an invisible wall | Build the occupied cheeks, soffit and floor. Use [`passage`](src/architecture/range.js) or [`gateTower`](src/architecture/stoneRange.js) where the section fits. Split obstacles around the route. | Plan and a path probe through both thresholds. |

**Check the silhouette.** Imagine the model in a single colour. Can you still tell a carved arch from a pitched roof, see where a sash slides, and follow the shop window back to its door? Boxes are useful for solid cores, straight rails and hidden backing. Spend geometry where it changes the silhouette, casts a shadow, reveals thickness or exposes a gap between parts. A plain wall in the photograph can stay plain.

### Pointed arches and tracery

**Reject the window if you can count a few straight lengths around the pointed head, see exposed ends where they meet, or follow a stone mullion up to an arbitrary stop in the dark glass.** A peaked horizontal bar with a rectangular grid below it leaves the head unresolved.

1. Mark the sill, both jambs, spring line where the curve begins, and apex. For `f.opening`, `x,y` centre the full aperture. `height` includes the head. `rise` is in metres. The spring is at `y + height/2 - rise`. Count the tall openings between stone mullions as `lights`. Count the horizontal stone divisions as `bars`. Set `bars:0` if absent.
2. Follow the actual curve. A two-centred pointed head leaves the jambs tangentially and meets at one apex. A deliberate point belongs there. Additional elbows along either side are defects. The inner arch edge, glass boundary, masonry above the curve and moulded surround must agree.
3. Use [`f.opening`](src/architecture/building.js) and the [shared frame](src/core/windowShapes.js). For a custom surround, sweep one profile along the jambs and head with [`section`](src/architecture/profiles.js). Adjacent sections share their mitres. Model visible stone joints across the profile without leaving daylight through it. The beam chain in `range.arch` cannot cut an opening.
4. Trace **the holes** in the photograph. Sketch the tall lights first, then their smaller heads, forks, roundels and lobes. Follow each stone branch from its support to the next rib, ring or inner arch. Preserve open glass between branches. Keep heavy stone, finer glazing bars and lead lines distinct. Leave a documented plain head plain.
5. For multi-light heads choose a matching [tracery pattern](src/architecture/tracery.js) from `y`, `intersecting`, `flowing`, `geometric` or `panel`. For a distinctive design, see `eastHead` in [Balliol](src/colleges/balliol.js). Its `paths` use x from −1 to 1 across the width and y from 0 at the mullion shoulders to 1 at the apex. A roundel is `[centreX, centreY, radiusX, radiusY, foils]`. Verify the joined shapes at the actual aspect ratio.

For a carved panel with distinctive cuts, use [stoneTrace](src/architecture/stoneTrace.js) as in [Exeter’s chamber window](src/colleges/exeterWindows.js). Supply closed lists of local metre pairs without repeating the first point. Triangulate the face once with holes for each opening. Connect matching vertices on successive contours at negative Z to form the angled reveal, step and rebate. Keep the winding and vertex counts consistent. Back a blind foil with stone. Let the glass continue behind open spandrels and check that the timber clears them. Preserve the exceptional attic head separately.

Use the same production function and mounting dimensions in the [component workshop](docs/workshop.md#building-workshop). Register the address and variants in [oxcomponents.json](tools/oxcomponents.json) and supply the host through [oxcomponents.js](tools/oxcomponents.js). Use the front path for cusps, widths and small openings. The section measures the actual mesh at the marked height. Inspect an oblique for self-shadow, depth and open edges. The path export is centred on the aperture, so subtract its X and Y from elevation coordinates when comparing points.

Inspect this five-light example. Count the lights and the large and small roundels in the elevation. In the close-up, follow the outside moulding through the apex and check where every branch lands. Repeat the comparison on a touch view.

```sh
./oxford sheet balliol/butterfield/chapel --elevation east --part east-window \
  --session modelling-guide --touch --views elevation,entrance -o /tmp/ox-modelling-guide-chapel.png
```

### Set out a Gothic order

Create one [gothicOrder](src/architecture/gothic/orders.js) per group of related elevations. Choose `earlyEnglish`, `decorated` or `perpendicular` for the label section, or pass a measured `profile` to `order.label`. Give `order.buttresses` a list of axes and stages. Each stage ends at its `top`, including the weathering that carries the next stage. Use `sides:8` for a broached pinnacle. Specify battlement beds as two [x,y] points. Use `panelled:true` for a blind level parapet or `pierced:true` for through openings. Call `order.finish()` after the last face to emit the repeated carving.

For a large window, work in [fields](src/architecture/gothic/traceryLayout.js) relative to the sill. Each field takes one division. Use `lights` with relative weights across the field or `tiers` from bottom to top. A tier's `head` is the transom height and `arch` is its rise. The final tier inherits the parent curve. Divide a child again or specify `rise` and `cusps` on a terminal light. Use `ribs` for intersecting arches or `roundel` for a foiled eye. Set `blind:true` where the field is stone.

```js
const order=gothicOrder(f,{stone,trim,style:'perpendicular'})
const light={tiers:[{head:2.1,rise:.36,cusps:3},{rise:.46,cusps:3}]}
order.window(f,{id:'west',x:0,sill:1.24,width:2.8,height:5.7,rise:1.3,
  design:{lights:[light,light,light],mullion:.14}})
order.finish()
```

Check `traceryLayout(...).holes` against the photograph before adding leading. [All Souls Chapel](src/colleges/allSoulsChapel.js) subdivides the middle lights again above the second transom. Each mouth supplies its own reveal and glazing contour.

### Keep structure out of the glass

**Worked failure at [2–3 High Street](src/districts/central/salterBank.js).** In `crown`, the parapet slopes and the attic windows were laid out separately. A thick diagonal enters each fan and turns across its spokes. The two windows can pass an aperture overlap check while both are visibly obstructed.

```sh
./oxford sheet high-street/2-3 --elevation attic --part left \
  --session modelling-guide --touch --views elevation,entrance -o /tmp/ox-modelling-guide-fan.png
```

The left opening is centred at `(-2.16, 12.01)`, 2.22 m wide and 1.78 m high. Its semicircular fan has radius 1.11 m and springs at 11.79 m. The parapet joint at `(-2.63, 12.03)` is only 0.53 m from the fan centre. It lies well inside the glass in elevation. The close-up confirms the depth clash. These numbers describe this example only.

- Lay out each clear opening, its outer frame and the surrounding solid wall together. Include the **full thickness** of coping, sills, buttresses, roof edges and decorative profiles. A clear centreline can still leave half a moulding in the glass.
- For a semicircular fan, test points above the spring against `(x - centreX)² + (y - spring)² < radius²`. Check the span between endpoints too. For other heads, use the actual curve. Compare depths in the same frame, including offsets of child elevations.
- Follow the reference to move the slope into solid wall, form a proper return or correct the aperture dimensions. Use `f.course` for straight bands that stop at cuts. It cannot trim independent beams, roofs, statues or custom meshes. Recheck the mirrored side and any smaller variant.
- Reject fixes that pull the glass forward, hide a collision under a darker material, or shrink a documented window to accommodate an invented ornament. Sight along the wall to check the recess is still there.

### Bays, doors and shopfronts

For the [High Street shop schedule](src/districts/central/highShops.js), keep the address stable and the dimensions, lettering and colours serialisable. [Resolved rows](src/districts/central/highPlans.js) set out the party lines, market offsets and Alfred Street exceptions. A weight adjusts the widths of the whole row. Change the shop’s own `tint` for its painted woodwork. Give an opaque backboard or square return an explicit `material('paint', tint)` so blue-grey paint cannot open a light in the wall.

The workshop and the [independent compiler](docs/build.md#incremental-builds) draw the same [premises](src/districts/central/highPremises.js). Keep a plot’s deferred joinery inside its own workshop. Use its surveyed frame for the return sign, awning and doorway. Put shared passage walls and street grading with the surrounding district.

- **Upper windows.** For a sash, check two offset leaves, meeting rail, box lining, slender glazing bars and a single weathered sill. In a flat sash `lights:3, rows:4` gives three columns and four rows overall, six panes per leaf. Choose `casement` or `fixed` when the construction differs. Use the shared sheet glazing upstairs. Reserve broad [display plate](src/architecture/plateGlass.js) for the shop case.
- **Bays.** In [`f.bay`](src/architecture/bay.js), `width` spans the wall abutments, `frontWidth` spans the outer corners and `projection` is depth out from the wall. Equal widths give a square bay. For sash bays, `lights` counts separate sash boxes and `columns` divides each one. Set `returnLights:0` for blind sides. Give one continuous stack a single `tiers` array, lowest first. Carry courses round the corners. Inspect the underside, mitres and top flashing.
- **Irregular plans and different storeys.** [`projection(f,plan,front)`](src/architecture/masonry/facetedBay.js) takes local `[x,z]` corners from left abutment to right, with the front facet numbered from zero. Call `bay.storey(model,{id,base,top,wall,faces})` for each section, then cut windows and doors on the returned `front` and `leaves`. Override a facet’s `id`, `base`, `top` or `skin` in `faces`. Use `bay.facets[i].plane` for an open arcade and `bay.deck(y,colour,true)` for the soffit above it. Keep the space behind the cheeks clear. For one capped section use `facetedBay(model,f,{plan,front,id,base,top,wall})`.
- **Follow the arris.** `bay.rail(y,out)` returns mitred points at a true perpendicular offset, clipped to each abutment’s z. Use `bay.band(y,colour,section)` for a moulding and `bay.weather({y,out,rise,thickness,colour})` for a hood rising from an outer drip at y. [St Hilda’s river front](src/colleges/stHildasRiver.js) uses `f.bay` with `openBase:true`, `weatherings` and `compose(bay)` to set the landing and balcony out on the sash perimeter.
- **Bearing and roof.** On `f.bay` and `facetedBay`, `support` replaces the flat soffit and `roof` replaces the default cap. Give `support.strips` ascending lists of `[height,widthScale,depthScale]` around an optional `centre:[x,z]`. Depth defaults to the width scale. A new strip continues at the preceding station with a sharp crease. End at full size at the bay base. Give `roof` a colour, eaves `y`, overhang `out` and `ridge` of one or two local `[x,y,z]` points. [Somerville West](src/colleges/somervilleWest.js) sizes the hip rolls independently. For a gable put the near ridge end over the front, the far end at the junction, and pass adjacent roof `faces` as in [St Hilda’s porch](src/colleges/stHildasNorth.js).
- **Corbels and projecting stonework.** Use profiled extrusion as standard for corbels, brackets and moulded oriel bases. Trace the underside in section and sweep it around the plan and returns with [`profiledSupport`](src/architecture/nearby.js). Use [`quarterRoll`](src/architecture/profiles.js) for rounded sections. Keep normals smooth along each curve and split the strips at sharp fillets and mitres. Cap exposed soffits and preserve gaps between separate supports. Stacked boxes lose the curved silhouette. Compare the [paired feet at Meadow Gate](src/colleges/houseOriel.js) with the [divided Meadow oriel](src/colleges/meadowProjection.js). Check from below, obliquely and in section with `./oxford component christ-church/meadow-oriel --variant corbels --views below,oblique,section --touch --session gate`.
- **Read the exceptions.** At [Bocardo Chambers](src/colleges/frewinGate.js), Woodward has one projecting tier with flat windows above. Boswell has two tiers and blind returns. The office door and the public lane are different routes. Copying the first bay across all four gables loses all three distinctions.
- **Doors.** [`f.door`](src/architecture/door.js) measures leaf height up from `sill`. Add `fanHeight` separately. Choose `fanlight:'festoon'` for a rectangular light with radial bars, scallops and glazed corners as at Nos. 16–19 Turl Street. Check the fixed fanlight, hinge side, step and moving leaf. For a sash with a fan head, pass `kind:'fan'` to `f.opening` and include the head in the aperture. Avoid doubling the transom or drawing a second door over the shop entry.
- **Shops.** Use [`f.shop`](src/architecture/shopfront.js). Locate the entrance with `entry` (−1 left, 0 central, 1 right, `'both'` for a central showcase). Check for separate lodgings. Choose `return` from `square`, `splay` or `bow`. Follow the plinth, glass, transom and cornice round that turn. Verify the stock sits on shelves behind the glass.
- **Displays.** Cover the fascia in the close view. Can you distinguish a chemist from a bootmaker by the goods? Give the nearest objects a recognisable outline, such as a bottle shoulder and neck or a boot heel and toe. Group smaller goods into stacks. Use the shared [stock builder](src/architecture/shopStock.js) so the trade reads consistently on both streets.
- **Finish.** Match post thickness and joinery to the evidenced `style` (`paint`, `oak`, `iron` or `stone`). Record conjectural colours and stock. Keep lettering consistent across the same business. Override `font` where the source supports it. Use the [framed blind](src/architecture/shopBlind.js) for canvas. Check its fall, roller, supporting arms, rail, hem and clearance over walkers.

### Masonry and weathering

Use `material('render', tint)` for a stucco wall, `brick` for brickwork, `ashlar` for dressed stone and `rubble` for irregular masonry. Carry the same role through matching returns, gables and the infill above arches. Check for seams where a window cut divides the wall into panels.

Pass the same [material](src/architecture/materials.js) to a sweep, loft, course, patch or moulding. A carved piece takes the stone’s bedding and tooling without a second grid of mortar joints. Use `reliefColour(stone).multiplyScalar(.92)` to shade a return while keeping its finish. Use `wood` for bare boards, `paint` for painted joinery and `iron`, `brass` or `lead` for fittings. Board grain follows the longer face dimension of each box. Use [roofSheet or roofPatch](src/architecture/roofs/cover.js) for a field of slates, tiles or lead bays and a plain lead sweep for an individual roll.

Look across several courses. Mortar joints should retain their scale across a narrow pier and a broad wall. Model projecting bands, quoins and coping where shown. Let the [shared finish](src/lighting/masonry.js) supply surface relief and deposits. Check how grime relates to sills, eaves and projections before darkening a whole facade. Avoid a separate mesh per brick or an identical stain on every plot.

For a coloured diaper, call [`bondRun`](src/architecture/masonry/brickwork.js) **after** declaring the openings. Walk the faces in order, left to right as seen from outside. Limit a run with `{f,left,right}` in metres. The pattern reads upwards, lowercase for a header and uppercase for a stretcher. Each row spans the same number of header widths. A physical offset `phase` in metres carries a cut brick through a corner. Whole repeats share geometry, including repeats on different faces.

```js
bondRun([{f:left},{f:front},{f:right}],{
  palette:{r:red,c:cream},pattern:['RR','crcr','RR'],beds:[4.24,5.81],
  header:.114,course:.076,phase:.057,reveal:.065
})
```

`beds` gives the bottom of each repeat on the first face’s datum. A rectangular band replaces the facing and mitres its mortar bed into the return. Keep it within the cuttable wall and set `reveal` short of the joinery. For an existing triangular gable give `rake:[leftSpring,apex,rightSpring]` in local `[x,y]` points. Each brick clips against both pitches over the existing bed. Compare the [Pusey clock and dormer](src/colleges/kebleBond.js), then inspect both approaches and the corner at the transom.

## Build from plans and sections

Use `./oxford workshop list --components architecture` for construction specimens. Each entry in the [catalogue](tools/oxcomponents.json) gives the emitter and its arguments. The dimensions illustrate the construction. Use the site's own plan, elevations, profile and material observations when placing it. Keep several independent measurements, especially at returns, springers and the backs of openings.

### Measure and correct a range

```sh
./oxford develop high-street/77-82/entrance --survey --earth --foreground 15 --lidar --session schools
./oxford component architecture/junction --variant pier --live --session pier
./oxford component architecture/sunk-relief --variant depth --live --session shell
```

In **Survey**, add photographs in the browser or pass repeated `--photo FILE` and `--registered NAME` arguments to `develop`. Use **Align** on a single plane, set its bounds in metres and match the corners. Check detected lines before fitting directions. Use **New plane** for a second depth such as the face of a porch. Use a second camera position to check the return. Compare guides against named model levels and export the measured offsets. Apply supported corrections in the site module. The survey does not write geometry.

In plan, select separate clear areas of slate with **Slope A** and **Slope B**. Avoid chimneys, trees and dormers. Shift-click for a section and check the ridge and both eaves against the sampled surface. Compare the two end elevations before changing pitch. Registration errors can move the apparent intersection along a range. Use the 1 m EA samples for massing and the photographs for fine silhouettes.

For catalogue samples open **Edit component**. Drag a profile or plan station, change dimensions, or paint a relief grid. Shift-click samples a grid value. The tab retains the edited arguments. Use **Undo**, **Restore defaults** or export the arguments for the site builder. The original specimen frame stays fixed for comparisons. In a live 3D component view double-click a junction to centre and magnify it. Shift-click two surfaces for distance, rise and plan span. **Inspect junction** adjusts the cut plane, raking light, weathering and glass. A cut of 100% passes through the orbit centre. Use a lit view for materials. The nearby walls slider isolates the local reflection of upright masses within about 25 m. It approximates colour and openings and omits fine ornament, moving objects and pitched roof silhouettes.

## Join the assemblies

The examples below are excerpts for use inside a builder. `f` is the local frame, `stone` and `trim` are site materials, and dimensions are in metres. Use the linked modules for imports and the surrounding declarations.

Start with the part that carries the others. On a portico, the landing fixes the column feet, the soffit fixes the tops, and the wall and stair positions fix the depth. Derive the remaining coordinates from those measurements. Keep an independent measurement as a check, for example the photographed clearance between the outer plinth and the edge of the landing.

### Share levels and bay axes

Use [datums](src/architecture/geometry/datums.js) for common heights. Each entry is a height, a `[name, offset]` pair or a function of the level lookup. [Examination Schools](src/university/schoolsLevels.js) shares window heads, cornice, eaves, pitch, chimney and porch bearings. Keep independent observations separate, such as a chimney cap measured from the parapet.

Use [elevationGrid](src/architecture/elevationGrid.js) to schedule rows across equal bays with `count` or measured bays with `widths`. Replace an individual cell with an emitter in `overrides` or omit it with `null`. Cell IDs such as `lower-5` count from one, looking at the outside. For a bow or a folding wall use [arcBays or bayRange](src/architecture/masonry/bayRange.js) to share the corner bisectors between neighbouring panels.

### Join solid cores across ranges

Use [masonryAssembly](src/architecture/geometry/assembly.js) for penetrating towers, stepped wings and shared walls. Give each core its original survey frame and one unique ID. The first contributor owns any coincident exterior. Use `cut` to remove a volume and supply the reveal finish, or `trim` to keep the intersection. All operations use the same argument order.

```js
const cores=masonryAssembly(range)
cores.add('range',range,block(0,-4,24,8,-1,10),wall)
cores.add('tower',tower,block(0,0,5,5,-1,19),wall)
cores.cut('passage',tower,block(0,0,2.8,12,-1.2,3.7),dress)
cores.finish()
```

[Solid constructors](src/architecture/geometry/solids.js) accept an [x,z] plan with two levels, matching 3D rings or a swept section. Omit the repeated endpoint on closed rings. Keep sections simple and avoid self-intersections. `boundary` reports open edges, inconsistent winding and disconnected vertex fans. A point contact cannot carry a join. `finish()` checks the shell before emitting the surviving faces. Keep opening cuts, facing skins, walk obstacles and footprints explicit. See the [twin towers](src/colleges/allSoulsTowers.js) and the common course around the [garden ranges](src/colleges/allSoulsEast.js).

For a skew four-sided range, pass [quadRange](src/architecture/masonry/quadRange.js) four survey corners clockwise, starting at the left of the principal elevation as seen from outside. The returned `front`, `right`, `rear` and `left` carry their own bearings. The `plan` is local to `s`. Give both wings the same `assembly` and mark the shared edges in `party` by zero-based index to omit their facing skins. Finish the assembly once. In [Hertford Old Quad](src/colleges/radcliffeHertford.js) the street and court roofs drain towards a common valley between converging walls.

### Bridge an open lane

Set the origin of [galleryBridge](src/architecture/masonry/galleryBridge.js) halfway between the two wall bearings. Local x runs along the crossing. Measure `span` between the bearings, `seat` beyond each bearing, `crown` above the datum and `rise` from the spring to the crown. The roof schedule runs from negative to positive x, including both seats. Set the level landing by its half-width and give the stair fall as drop per metre. Each light needs its own closed contour and glazing recipe. Keep the roadway free of ground footprints and collision boxes under the arch.

Compare [Hertford Bridge](src/colleges/hertfordBridge.js) with both hosts using `./oxford sheet hertford/bridge --context --elevation west --views elevation,left,roof --touch`. Repeat on the east. Check the end lights against the receiving windows and the arch ring against the wall courses. Probe along the street under the soffit. Stair geometry inside a gallery does not establish a walking route upstairs.

### Carry an arch through the wall

On a measured skin, `f.aperture({x,width,top})` cuts down to the wall base. Supply `base` for a raised sill. The cut also stops courses. Set `part` to the ID of a profiled surround to use its outer contour as the stop. [Facade](src/core/facade.js) snaps edges within 0.0000001 m of the boundary. A rejected cut leaves the wall intact. Inspect the requested dimensions and host bounds in `rejectedCuts` on the surveyed elevation.

- Give a [pointed portal](src/architecture/portal.js) `cut:true` and the opposite elevation as `rear`. It cuts the two skins at opposite stations and returns the sampled head. Leave the full width clear in the structural core.
- For the [Muniment stair](src/colleges/newCollegeWest.js), `continued:true` omits the exit surround. Pass the returned mouth to [vaultedStair](src/architecture/masonry/vaultedStair.js). Measure rib distances and the back wall from the entrance plane, positive inwards. The rake begins behind the throat and levels at `count*going`. Check the treads and rib seats with `./oxford sheet new-college/muniment --elevation porch --part stair-vault --views vertical,transverse --cut-z -3.43`. Stairs inside a blocked host remain scenery.
- For a segmental or semicircular head use [jointedPassage](src/architecture/masonry/jointedPassage.js). Set the clear width, spring and rise once. Give the courses, band and joint dimensions in `ring`. The lining uses the actual voussoir bed stations. Compare both [Woodstock](src/colleges/somervilleEntrance.js) and [Walton](src/colleges/somervilleWaltonGate.js).
- For a short link against existing cross walls, [abuttingPassage](src/architecture/mitredRange.js) takes four successive ridge points. `from` and `to` are the two junctions. `previous` and `next` fix the end wall normals. Register its outline and use its paired skins in the same frame as the opening. Check both outside arrises in plan.

### Plan a vaulted walk

Use [cloister](src/architecture/masonry/cloister.js) for a straight arcade against a wall. For a turn or crossing, give `vaultedWalk` increasing `xs` and `zs` at the clear bay boundaries. Each run joins two inclusive bay indices along one axis. A three-by-three grid with `runs:[{from:[0,1],to:[2,1]},{from:[1,0],to:[1,2]}]` gives five bays including one crossing. Rotate the host frame to the surveyed bearing.

Supply `spring` as a height or a function of x and z. Return `arcade`, `wall`, `threshold` or `open` from `edge({cell,k})`. Side zero faces positive z and side one positive x. A wall edge adds responds against existing masonry. The paving and threshold materials paint the terrain. Select a drain by corner and give its pipe path in pier coordinates. Check the springing from below and probe the actual route through both ends.

At a re-entrant turn the two arcades share one pier outside the clear bay. Each arch starts half a pier beyond the outer leaf. Read the returned `arcs` for actual clear limits `l,r` relative to each bay centre. [Corpus](src/colleges/corpusChapel.js) projects the gallery jamb onto the adjoining walk to place the respond and carries one mitred course round the elbow.

### Seat a column or statue

A **bearing** is the flat surface available to carry the next piece. Measure the usable area inside the bevel. In [bearings.js](src/architecture/geometry/bearings.js), use `bearing({id,x,y,z,width,depth,yaw})` for a rectangle or supply a convex `plan` in place of `width` and `depth`. Width runs along local x, depth along local z. Angles are in radians.

| Operation | What it does | Height to use next |
| --- | --- | --- |
| `attach(seat,spec)` | Checks the rotated footprint against every edge, including the requested `inset`. Draws nothing. | `part.y` is the foot. Use `part.y + part.height/2` for a box centre and `part.top` for the next bearing. |
| `bedBlock(f,seat,spec,material)` | Performs the same check and draws the block. | The return value is already the top bearing. |
| `rebase(seat,from,to)` | Expresses a bearing in another frame while preserving its survey position and orientation. | Use the returned bearing directly in `to`. |

In `spec`, `x`, `z` and `yaw` are **relative to the seat**. The result is in the host frame. `clearance` is the smallest remaining edge margin in metres. If the fit fails, check the measured axis, foot dimensions and available bed before changing the support.

The [Blenheim parapet](src/districts/north/blenheimPalace.js) takes each seat from `stoneBalustrade`’s `pierFitting(f,seat,index)` callback. The example shows one pose on a cap wide enough for the socle. The socle is the small stone block beneath the figure.

```js
const cap = bedBlock(f, seat, {id:'socle', width:1.08, depth:1.08, height:.24}, trim)
const foot = attach(cap, {
  id:'figure', width:.68, depth:.56, height:2.18, yaw:.17, inset:.03
})
const figure = posedStatue(f, {
  x:foot.x, y:foot.y, z:foot.z, yaw:foot.yaw, height:foot.height,
  hands:[[-.35,1.15,.26],[.13,1.27,.23]], colour:trim
})
```

Look along the rail. Verify the pier supports the socle and the socle supports the feet. A figure can touch its own base while the base floats above the rail.

### Set out a classical order

Use [classicalOrder](src/architecture/classical/completeOrder.js) for a group of columns sharing support and head levels. Use `columnRow` when the support is already built. Read the [north and south porticoes](src/districts/north/blenheimOrder.js) alongside the [garden breakfront](src/districts/north/blenheimGarden.js).

1. Give `ground`, `base` and `bearing` as **levels** in the same frame. The support occupies `ground` to `base`. The order, including plinth and capital, occupies `base` to `bearing`. At the north portico these levels are −0.29, 2.65 and 16.56 m.
2. Choose exactly one support. A `podium` spans from z = 0 to `podium.depth`, centred on x = 0. A `pedestal` gives each axis its own support. Use `margin` for the extra bed around the foot.
3. Group identical columns into `rows`. Each row has a `radius` and `places` of the form `{x,z}`. A place with `pair` produces two axes at `x ± pair/2`. Use `pilaster:true` for square members. Check the half-width of the square foot with `plinthRadius(radius)`, including at the back of the return.
4. Supply `entablature` to carry the architrave around the outer axes. For a different route give `entablature.plan` as ordered `[x,z]` stations. Check the soffit from below and the outermost plinth from the side.

### Carry a profile around a corner

For one face use `f.moulding`. For several, pass the **measured elevations** to [perimeter](src/architecture/geometry/perimeter.js) in walking order, each read left to right from outside. It intersects consecutive wall planes and computes the mitre at each turn. A wall skin can stop short of that intersection.

The [central block](src/districts/north/blenheimPalace.js) has two courses on the same four walls. Both follow the garden projections. Only the lower course turns around the north piers. Here `beams` and `around` are the respective lists of projecting parts. The [course helpers](src/districts/north/blenheimOrder.js) supply the sections.

```js
const rear = {face:garden, around:beams}
cornice(perimeter([rear, east, court, west]), eaves)
ledge(perimeter([rear, east, {face:court, around}, west]), 15.991)
```

- Call `belt.moulding({y,profile,colour})` on the returned perimeter. Measure `y` from the **first** face’s datum. Supply `profile` as ordered `[projection,height]` offsets in metres. The same section passes through every turn.
- For a partial run use `perimeter(faces,{closed:false})`. Set `from` on the first entry and `to` on the last for measured free ends. Use the local x of each face.
- Use `around:['pier']` to follow a projection and `stopAt:['gate']` to interrupt the course. The names refer to parts on that face. Give a pier `x`, `width` and either `projection` or centre `z` and `depth`. Centre `y` and `height` restrict it to the courses it crosses. Openings, door leaves and passages already interrupt the run. `clearance:.02` adds 20 mm at each stop.
- `f.course` and `f.moulding` share `f.courseStops(bottom,top)`. For a bespoke surround give the part a `courseContour` of ordered `[x,y]` pairs, x relative to the part centre and y above the elevation datum. Include the outside arris of the jamb, impost and head. A projecting stage on a parallel elevation can stop the backing course with `f.abut(stage,{base,top})`, as on [Wadham Hall](src/colleges/wadhamEast.js).
- [Junctions](src/architecture/geometry/junctions.js) resolve after registration. Check the outer lip and the deepest recess at the corner. If a short return folds back on itself, compare its length with the projection of the section and the angles at both ends.

### Join hoods and consoles

Give each physical corner one owner. At the [Blenheim belfry](src/districts/north/blenheimCourts.js), the bell stage and the narrower lantern each have their own perimeter. Use the [corner builders](src/architecture/masonry/corners.js) as follows.

| Shape | Construction | What to inspect |
| --- | --- | --- |
| Quoin or projecting corner stone | Call `cornerBlock(joint,spec)` once per entry in `belt.corners`. `y` is the block centre. | Both faces meet on the same arris. |
| Sloping console | Call `cornerConsole(joint,spec)` with a `ramp` of `[distance,height]` pairs along the corner bisector, a `base`, `back`, `toe` and `width`. | From above, a single console reaches the upper stage. Two independent diagonal braces would cross. |
| Arched hoods meeting around a tower | Pass the whole closed belt to `intersectingHoods`. The section pairs are `[d,z]`. The callback `height(t,d,z)` returns the level at fraction `t` across a face, section offset `d` and projection `z`. | Follow the curved soffit and every moulding into the valley. Look for exposed caps from below. |

### Pose figures and place attributes

Use [posedStatue or seatedStatue](src/architecture/ornament/figureRelief.js) for freestanding human figures. Use `figureRelief` for figures carved into a panel. Preserve the source’s stance, gaze and handedness. Mark uncertain attributes and hidden limbs as inferred.

- **Standing.** `y` is the foot level. `height` is the full stature in metres. Give both hand targets in the unscaled 1.73 m body frame. The returned `hands` are in the host frame. Start a staff or trident at its grip and check the other end against the stone.
- **Seated.** `y` is the underside of the pelvis. Keep `height` as standing stature. Supply two `legs` with `thigh` angles above horizontal and `shin` angles forward from vertical. The robe follows the knees and ankles. Inspect both feet and the hem in profile.
- **Headwear.** Use `onHead(point)` to follow head turn and nod. Use `onPanel(point)` for a point fixed to the body. At the [north pediment](src/districts/north/blenheimArms.js), Britannia’s helmet follows her head and each seated figure takes its level from `rake(x)` on the upper fillet.

Use [armorialShield or cartouche](src/architecture/ornament/heraldry.js) for a divided field, charges, mantling and crest. Keep bespoke charges in the site module. Mark inferred tinctures separately from observed outlines. For a robed figure, use `drapedStatue` with the stance, step, bend and twist of the pose. Place a crown, helmet or mitre with `headwear` on the returned head frame. Check the hem against the pedestal and the back of the headdress against the niche.

### Fit the roof inside the parapet

For two unequal gables that share a continuous slope, pass `...roofField([frontLeft,frontRight,rearRight,rearLeft])` in the `faces` array of [roofPlanes](src/architecture/roofs/roofPlanes.js). List the corners in perimeter order. The generator runs from corner 0 to 2, or from 1 to 3 with `{diagonal:1}`. The two facets belong to one field through clipping, so the internal diagonal receives no flashing. Use separate fields for a real change of pitch.

Inspect the [St Hugh’s cross-gables](src/colleges/stHughsRoof.js) from above and along the street. Look for a continuous lead valley against the raised stair head and separate aprons returning around the stacks. The returned `joints` carry endpoints and a `kind` of `ridge`, `hip` or `valley`. A `seams(joint)` predicate can suppress a specific lead profile while preserving the joint in the result. The default draws all three.

Use [leadRoof](src/architecture/roofs/leadRoof.js) when the parapet, drainage and roof share a wall head. Read [wingRoof](src/districts/north/blenheimSides.js) for a flat deck and [hallRoof](src/districts/north/blenheimHall.js) for pitched work.

1. Supply a clockwise convex `support` polygon in local `[x,z]` metres, without repeating the first point. `roofFootprint` supplies this order for a rectangle. Entry `edges[i]` runs from vertex `i` to the next vertex, including the closing edge.
2. Set `depth` for the parapet and `gutter` for the channel. `roofMargins` offsets the support by depth to get `inside`, then by gutter width to get `eaves`. Use `parapet(frame,{length,y,depth,index})` to build the actual stonework. A reserved strip alone leaves it empty.
3. For flat work, pass the cut returned by `ridgeLight(f,spec)` in `openings` alongside the chimney footprints. Set `deckThickness` where the underside or cut edge shows. Remove any uncut backing slab spanning the holes.
4. For pitched work, derive the roof planes from `eaves` inside `cover` and return `{wings,faces}`. A pitched light in `lights` names its `wing` and `facet` by index. Check the cut, upstand and flashing on that slope.
5. Inspect the narrowest gap in plan and in section. Measure to the chimney’s broad **foot**. At Blenheim the 391 mm gap between each stack foot and lantern curb allows for both aprons. This dimension belongs to these wings.

For a [gable dormer](src/architecture/roofs/assembly.js) specify the number of `lights`, the `headRise` above the spring and the optional `transom` height above the dormer base. Hart Hall uses three lights with a flat head. Return the pentagonal fitting mask to the parent roof.

For an irregular roof, give [roofOnPlan](src/architecture/roofs/planRoof.js) one clockwise simple perimeter in local [x,z]. Combine adjacent collinear segments first. Edge i begins at vertex i. Supply `pitch` as rise per metre of run, `Infinity` for a gable and `eaves` for a different starting level. Inspect `skeleton.arcs` and the vertical closures at unequal levels. Specify parapet depth, gutter width and outlet stations measured from the edge midpoint. Keep enough room for the inset eaves. Use convex fitting masks for `openings` and specify `clearance` in metres. Resolve a failing clearance against the evidence before moving a stack. Use `abutments` for cuts against standing masonry.

### Join terraces, stairs and turf

Set out each [groundSection](src/architecture/circulation/groundSection.js) in the host’s local plan. Place `x,z` on the upper landing and give the signed `run` along Z, the tread `count` and a `halfWidth` in metres or a function of descent from 0 to 1. For a quarter-turn set `fan` to the radius of the upper landing and place the origin at the centre of the arc. The fan sweeps from −X towards +Z.

- A straight flight uses `masonry(frame,top,foot,{base,wall,stone})`. The top of each cap is the walking plane. Put the base below the foot. A fan uses `sweep(surface,stone,top,foot,segments)` for its treads, risers and retaining faces.
- Share `station(t)`, `edge(t)` and `at(x,z)` with the terrain bed, turf strips and coping. Sample the lower lawn after grading. `level(x,z,top,foot,margin)` uses the same tread fractions, returning `undefined` outside the flight. Use `first:1,last:4` for three intermediate treads between two landings.
- At [Worcester](src/colleges/worcesterLevels.js) the Main Quad surface takes precedence over the coarse terrain. The hanging garden also has a passage **under** its lawn. The flight’s `obstacle(frame)` stops the lower route short of the masonry and leaves the first riser accessible. Carry the previous foot height across each step to distinguish the garden from its undercroft. Keep the layout available when a compiled district supplies the meshes.
- Probe from level ground, up the flight, over the lower route and back. Probe the passage separately. A clear centreline alone misses a step through a shoulder or a sudden drop at the edge of a bank.

### Build a walkable monumental stair

Share one [monumentalPlan](src/architecture/circulation/approach.js) between [monumentalStair](src/architecture/circulation/monumental.js) and the site’s walking surface. At the [north approach](src/districts/north/blenheimPalace.js), the portico podium supplies the upper landing. Its depth is the distance from the wall at 12.15 m to the stair head at 6.10 m in the palace plan. The stair frame starts at the outer edge of that landing.

```js
const plan = monumentalPlan({
  width:15.6, rise:2.65, landing:6.05,
  flights:[{length:5.95, steps:16}]
})
monumentalStair(f, plan, {id:'court', stone, trim,
  pedestal:{width:1.81, depth:1.83, height:2.345}})
```

- The wall is at `z = -landing`, the top of the flight at `z = 0` and the foot towards positive z. `landing` is a horizontal length. `rise` is the total vertical climb.
- List flights downhill. Each `length` excludes its optional lower `terrace`. Every step rises by `rise / totalSteps`. A signed `bend` in radians turns the full run. Check that the inner radius leaves room for the cheek walls.
- Convert a survey point into the same local frame before calling `plan.floor(x,z)`. Preserve `null` outside the approach. Add the local datum once for a valid height, including zero. The walking height interpolates across steps. Inspect the rendered treads separately.
- Keep one exposed surface at each level. If the landing flickers as the camera moves, find the second slab or finish occupying that plane. Remove or trim it. Check the first riser, top nosing and threshold from below, then probe the assembled route including both shoulders.

### Read junction findings

Run `sheet` for the affected assembly. In `issues`, find `kind: "junction"`. Read `building`, `elevation` when available, `reason` and `count`. For a repeated measured fault, `mm` records the worst discrepancy, `at` its survey position and `level` its height. Some findings have no measured distance.

| Finding from the [workshop](tools/oxjoints.js) | First thing to check |
| --- | --- |
| `column overhang` or `column missing support` | Check the full square foot, the return axis and the level and perimeter of the supporting bed. |
| `statue missing support` or `statue plinth missing support` | Check both contacts. The workshop samples the standing figure’s central bearing and looks under a thin plinth. Inspect carved and sloping seats visually. |
| `profile misses …` or `unmatched … mitre` | Include both faces in the same build. Compare section points and levels, then projected ends. Unmatched mitres are checked on complete assemblies. |
| `crossing braces at corner` | Inspect the plan for two sloping members drawn from separate faces. |
| `coplanar cap and backing` | Look for broad overlapping horizontal box tops. A shared plane can flicker with zero penetration. |
| `interference in …` | Locate the two named volumes. Compare their measured overlap against the intended joint and inspect the actual surfaces. |

### Check attachments and clear glass

Use `--physical` when the question concerns real contact. A stack can look seated in elevation while its foot floats over the slope. A fanlight can fit inside its own cut and still disappear behind a fascia. Ask for the smallest scene containing the two surfaces. Keep the same device for a comparison after an edit.

```sh
./oxford sheet mansfield/lodgings --physical --views roof,left --session seats
./oxford sheet high-street/22 --part shop-22-door --views front,oblique --physical --touch --session bassett
./oxford sheet high-street/2-3 --elevation attic --part oculus --views front,oblique --physical --session salter
```

A building sheet checks the requested building against the geometry present, including the neighbours you request with `--context`. `--part` frames the camera. It leaves the rest of the building available to support or obstruct the detail. A `component` checks the isolated specimen on its workshop host. A `street` checks members and lights centred within the inspection bounds. It retains loaded neighbours outside those bounds as potential supports and obstructions. A single image can therefore have findings behind the camera.

Read the compact result first. Substitute the returned run ID in `./oxford explain RUN list`, then request `./oxford explain RUN FINDING` for a particular joint. `./oxford explain RUN` gives the full `physical.summary` and `physical.findings` alongside the views. Each component variant has its own report. Repeated detached fittings of the same size on one named part share an entry. Read `count` and `others` for the remaining positions. Use `--full` directly for scripts.

| Question | Where to look |
| --- | --- |
| Which piece is loose? | `kind: attachment`, `building`, `elevation`, `part`, `profile` and `owner.frames`. The source frames follow the emitter back to its caller. A generated `stack@x,z` or `roofStack@x,z` uses the call's local axis in metres. Use the building ID for the sheet. The generated label need not be a registered camera target. |
| Where is the contact? | `at` gives the representative member's survey easting and southing, `level` its height above world zero. `bottom` gives the lowest level of the detached assembly. `span_mm` runs east, up, south. `members` counts connected pieces, so several pots may belong to one finding. |
| How far above the roof? | `gap_mm` gives the shortest **sampled vertical** gap. `probe` locates its upper endpoint in survey east, world height, survey south. `below` identifies the geometry found beneath it. A missing distance means the probes did not find a surface within four metres. Check the oblique and a section. |
| Why is a fan dark? | `kind: clearance` identifies the aperture. `blocker` identifies the member covering the most samples, which may be a long moulding centred elsewhere. `affected_m` brackets the affected rows above the elevation datum. `nearest_mm` is the smallest sampled projection of the foremost obstruction beyond the glass. |
| How broad is the problem? | `summary.rigid` counts tested members, `stacks` counts tagged calls and `detached` counts detached members. `lights` counts measurable fans. Check `unmeasured` for fans without usable glazing samples and `unassigned` for geometry without an unambiguous host in the loaded units, subject to the street bounds. |

**Read the seat from the underside.** The [attachment check](tools/oxphysical.js) follows contacts between boxes, gables, cylinders, balls and the emitted pieces of the shared stack builders. It includes the lofted shoulders of [roofStack](src/architecture/roofs/assembly.js). Bounding boxes narrow the search. The contact test compares oriented boxes and transformed triangles within 2 mm. A chain reaching the building datum within 20 mm, or touching a custom surface such as a roof plane, has a possible seat. Terrain-following builders use the local ground under each vertex. Their deformed triangles also supply the survey heights in the device comparison. A separate set of nine vertical probes measures the gap under a detached chain where the probes hit its underside.

For a floating chimney, locate the lowest course, the cut through the slope and the adjacent uncut roof plane. Check the correct frame, yaw, depth and ridge height. Derive the foot and flashing from that roof section. Keep the surveyed chimney axis and pot height unless the evidence changes them. At a shared wall, include the adjoining roof before lowering the breast. For a projecting fitting, find the bracket or fixing. A rail touching its own end caps can still lack a bearing at either end.

Contact in this check means geometric contact. A collision, a light bracket touching glazing or a single touching corner can connect the whole assembly. Custom surfaces outside tagged stacks can act as hosts without a check of their own support. Detached ornaments, intentionally separate stock and unloaded neighbours need interpretation. Use [declared clearances](#declare-solid-clearances) for interference, [junction findings](#read-junction-findings) for required bearings and a route check for pedestrian space.

**Read the fan from the glass outwards.** The workshop projects the actual triangles of a declared door fanlight or `kind:'fan'` opening onto a 41 × 29 grid aligned with its face. It masks the aperture's own frame, spokes and opaque spandrels. It reports other geometry covering at least 4% of the remaining samples, looking straight out up to 1.05 m in front of the aperture plane. `covered / total` describes the clear samples and `percent` gives their blocked fraction. Fine wires, unregistered glazing, transparent finishes and oblique occlusion need visual inspection.

At a shop, trace the lower arris of the fascia, the applied rules and the blind independently. Inspect both the recessed door and the projecting case. A blind farther out may shade a correctly made fan. For an attic compare the two heads on the same gable, including the glass between the spokes. After moving the offending member inspect both openings again.

### Find detail lost on touch

Touch and desktop are paired workshop settings. They use compact and full storage respectively. Draw each opening and carving once. Use `--detail-loss` when the same building reads differently across profiles. It builds both workshop profiles from one generation. The requested profile supplies the board. The other supplies geometry without another image pass. Combine with `--physical` to ask whether a retained fitting still has a support on the requested profile.

```sh
./oxford component exeter/chamber-window --detail-loss --touch --views front,oblique --session lights
./oxford sheet merton/mob --part east-desk --views front,oblique --detail-loss --touch --session desks
./oxford sheet merton/mob --part east-desk --views front,oblique --session desks
```

The two Merton sheets show the same library dormer on touch and desktop. Follow each return light and the rounded stones above it. Compare the full silhouette against the photograph. A parent range can shed small fittings while the oriel retains every light.

The [geometry walker](tools/oxmembers.js) reads original, unlit instance buffers and slices of merged relief. It restores the measured joinery offsets and transforms triangle vertices into survey metres. The [comparison](tools/oxdetail.py) matches occurrences, including repeated copies, by owner, profile and positioned geometry rounded to millimetres. Batches may have different names, packing and order. The display distance belongs to the individual instance's band.

- **No matching geometry on touch** means no exact occurrence or unique, geometrically similar alternative survived. Compare the largest examples first. A different construction or a change of part ID can still yield both a missing member and a `touchOnly` occurrence.
- **Shorter touch range** means the member survives nearby. Read `desktopRange_m` and `touchRange_m` against the viewing distance. Null means no finite cutoff. Changes still visible at 800 m or more go to `detailLoss.variations` and `summary.distantRange`. They cannot explain a missing latch at arm's length.
- **Simplified on touch** in `variations` means fewer triangles at the same address. A denser equivalent counts as `retessellated`. For custom meshes with at least 16 triangles, different triangle counts and the same profile, check centre and spans within 2 mm, area within 3%, summed unsigned projection differences within 4% of surface area, and surface centroid within 3 mm or 0.5% of each span, whichever is greater. This estimate can miss local cuts. Inspect the opening itself.
- `summary.matched` includes these equivalents and members with changed ranges. `matched + missing` counts desktop occurrences. `matched + touchOnly` counts touch occurrences. Each finding groups repeated occurrences by address, profile and ranges. `count`, `triangles` and `touchTriangles` cover the group. `at`, `level` and `span_mm` describe a large example. Check both ends of a repeated run.
- Prefer a tagged part. `inferred` means the centre fitted just one range envelope with a 0.6 m margin. `inferredPart` means it fell within a single declared fitting on that elevation. Resolve ambiguities against the named source and view. Unassigned members can still affect contacts and occlusion but cannot reliably be charged to one building.

#### Keep a small support with its assembly

At [2–3 High Street](src/districts/central/salterBank.js), look along the rail below the banking hall window. Fifteen balusters carry it. Each has a slender shaft and a swelling foot. Use `retain(s,'hall-balustrade')` to give all thirty short pieces the viewing distance of their rails. Compare the gaps, the bearings and their shadows from the side.

```sh
./oxford sheet high-street/2-3 --elevation front --part hall --views front,oblique --session bank-hall --touch --detail-loss
./oxford sheet high-street/2-3 --elevation front --part hall --views front,oblique --session bank-hall
```

Use [retain](src/core/placement.js) on the smallest frame containing the connected solids. At [Old Hall](src/colleges/ladyMargaretOldHall.js), the shaft, necking, capital and abacus must meet below the porch arch. At [St Hugh’s](src/colleges/stHughsGarden.js) the handrail needs the slender bars socketed in the steps. Preserve the observed sections and materials.

```js
import {retain} from '../core/placement.js'

const guard=retain(f,'stone-flight')
rail(guard,left,.08,left,1.45,landing)
rail(guard,left,1.45,head,1.45,landing)
```

Use the registered part ID where available. A name alone tags the geometry without registering a camera. The derived frame keeps `box`, `beam`, `ball`, `cyl` and `gable` members together across distance bands, including primitives in nested faces. Their minimum distance defaults to 185 m. A longer existing band survives. For a longer sightline pass the required band in metres as the third argument (380, 800, 1600, 3200 or 6400). This keeps the small pieces out of the compiler’s fine stream without a draw per assembly. Leave incidental detail on the ordinary frame.

Retained boxes are solids. Use the original frame for walls needing automatic cuts, glazing, doors and window recipes. Merged relief and custom meshes keep their own draw distances. Set their ranges explicitly where they meet the solids.

```sh
./oxford sheet lady-margaret/old-hall --elevation approach --part porch --views front,oblique,below --touch --physical --detail-loss --full --session porch
./oxford sheet st-hughs/villa --elevation garden --part stone-flight --views front,oblique --touch --physical --detail-loss --full --session rails
```

Give a clipped course an `assembly` name to retain the short lengths between its openings. At [St Hilda’s](src/colleges/stHildasNorth.js), `assembly:'porch-bands'` carries each dark brick band through the narrow piers between the attic lights. Each fragment shares the same minimum range.

Read `detailLoss.summary.retainedMissing` first. It includes whole named assemblies absent on touch. In `physical.assemblies` check the surviving rigid members for `detached` and `belowMinimum`. The sheet frames the part and checks the host, so other elevations can contribute to the totals. Contact can run through a neighbouring member. Inspect each bearing from the side. Geometry comparisons cannot measure the effect of lighting, material loss, atmospheric contrast or runtime streaming.

### Declare solid clearances

Use the [solid checker](tools/oxsolids.js) for parts that must stay clear even when they belong to different elevations. Declare both in the same workshop build. Derive the volumes from the same dimensions used to draw them. For example, inside the wing roof loop, `group` identifies the wing and `i` identifies the pair.

```js
p.solid?.('stack-'+i, {
  group, x, y:(base+top)/2, z, width:foot, depth:bed, height:top-base
})
const height = light.rise + light.upstand
p.solid?.('light-'+i, {
  group, x:light.x, y:y+height/2, z:light.z,
  width:light.width, depth:light.depth, height
})
```

Use box centres and full dimensions. For a convex polyhedron supply local `vertices` and indexed `faces` forming a closed solid. Split a concave member into convex pieces sharing one ID. The checker compares **different IDs within one group** in survey space. It reports penetration over 2 mm. It cannot establish a positive gap such as room for flashing unless the declared volumes include that allowance.

A clean result covers the declared solids and the specific joint checks above. Bespoke meshes, unsupported edges between sample points and geometry omitted from the build still need a section or an oblique view.

## Construction reference

| Workshop under `architecture/` | Construction |
| --- | --- |
| `junction`, `pier-stages` | Use `runMoulding` for a stopped return or a jamb and rake. Give `changingCourse` a section at each rail station. Use `matched` for corresponding vertices. A [compound pier](src/architecture/masonry/compoundPier.js) accepts successive plans and interpolates the rail for each course. Use `free` for a detached pier. |
| `window-registers` | [registerWindow](src/architecture/windows/registers.js) uses groups of lights, relative widths, absolute row heads and individual cell treatments. Give adjacent groups different transoms but a common head. Check pierced spandrels, opening casements, guards and shutter clearance in section. |
| `column`, `capital` | Shaft `profile` pairs are height fractions and relative radii. `trace` pairs are absolute heights and radii in metres. Use `sections`, `drums`, `engaged` and `cable` for compound shafts. Trace the bell and abacus independently. |
| `portico` | Set the column and return centres, risers, landing and overhead bearing. The arched variant shares [porchArch and porchSteps](src/architecture/classical/portico.js) with the Schools. Connect `approach.floor(x,z)` to the walking surface in the same local coordinates. |
| `roof-assembly`, `staged-lantern` | Pass the stack, dormer or tower plan to `roofPlanes` as an opening. Specify apron and upstand at the cut. Set a pair of hip insets for unequal ends. Give each [tower stage](src/architecture/roofs/tower.js) an absolute sill, top, radius to flats and open, blind or glazed faces. |
| `sunk-relief`, `materials` | Use successive contours with holes for undercuts and a depth grid for a continuous surface. Check overlapping leaves, the posed reader and book from the side. Rotate the material study return to check the nearby reflection. |
| `vault`, `ceiling` | Use `crossWidth`, `crossRise` and `crossZ` for intersecting barrels. Check pendentives or squinches at a square crossing. Inspect the reflected plan of rib and fan bays. Set out the hammerbeams, braces, ties and rafters by bay. |

### Draw a curved opening

Keep [sketch](src/architecture/geometry/sketch.js) edges in local metres until the last cut. Import the planar `line`, `through` and `offset` from `sketch.js` here. The functions with those names in `settingOut.js` work on different objects. A path is a list of joined lines and circular arcs. Give `arc` a centre, radius, start angle and signed sweep in radians, or use `through(a,b,c)` for three picked points. A positive offset lies to the left of travel. For the [Blenheim fanlights](src/districts/north/blenheimWindows.js), the diameter is the top of the sash.

```js
const head = arc([0,0], .75, 0, Math.PI)
const inner = offset(head, .435)
const ray = line(point(inner,.25), point(head,.25))
const fan = [head, line(head.b,head.a)]
const corners = [[-.75,0],[.75,0],[.75,.75],[-.75,.75]]
const frame = corners.map((p,i) => line(p,corners[(i+1)%4]))
const cheeks = combine([frame], [fan], 'difference')
for (const path of cheeks) trace.plane(stone, 0, sample(path,.006))
```

`point` and `trim(edge,from,to)` use fractions of travel. `intersections(a,b)` returns points on both finite edges. Use `tangencies(point,arc)` to set out a tangent or `fillet(first,second,radius)` to round two joined lines. Supply each operand of `combine` as a list of simple closed paths with even-odd fill. For `union`, `intersection` or `difference` with nested boundaries, use `regions(result)` to group each outline with its holes. Sample the reveal and glazing at the same split points and chord tolerance. For the fan above, split the head at the crown with `trim(head,0,.5)` and `trim(head,.5,1)`.

### Sweep, loft and turn a section

[Surface builders](src/architecture/geometry/surfaces.js) take rails and rings of `[x,y,z]` points. Omit the duplicate end of a closed ring. In `sweep`, `loop` closes the rail and `closed` closes the section. Keep mitres at plan corners, use `caps` for exposed ends and vary `scale` and `twist` along a rail. Use `loft` between measured rings with the same winding and starting corner. For a turned piece, `revolve` reads **[height, radius]** pairs and `creases` identifies sharp profile stations.

For a straight or returning course, trace **[projection, height]** in section, from bottom to top. [Profile](src/architecture/geometry/moulding.js) offsets are relative to the previous point. A course running left to right projects towards +z. This example turns a lip around two returns in the local frame.

```js
const lip = profile(-.06,0).projection(.22).drip(.04,.012)
  .fillet(.04).ovolo(.05,.05).weather(.31,.05)
course(f,stone,[[-1,2,-.24],[-1,2,0],[1,2,0],[1,2,-.24]],lip.points)
```

### Choose a specialist component

| Construction | Inputs to keep together |
| --- | --- |
| [Orders](src/architecture/classical/orders.js) and [classical work](src/architecture/classical/portico.js) | Fit the plinth, shaft trace or entasis, flutes, capital and abacus to the measured bed levels. Set out a portico by column centres and returns, then check the entablature, pediment, roof and coffer soffit together. Carry sills round the actual bay path. |
| [Vaults](src/architecture/gothic/vaults.js) and [Gothic assemblies](src/architecture/gothic/stonework.js) | Trace a reflected plan about the bay centre. Supply extra ribs as `paths` of [x,z] pairs and `bosses` at their intersections on a fan. Inspect the springing, pendant, corner transition, pier or buttress together. Check the back of each canopy and the void through a gateway. |
| [Curved walls](src/architecture/masonry/curvedRange.js), [deep openings](src/architecture/masonry/deepOpening.js) and [masonry](src/architecture/masonry/jointedStone.js) | Use plan stations, inner face and crown for a tapering wall. Measure each opening contour at its own depth. Fit the glass, seat and shutters inside the reveal. Use coarse, medium or fine stone beds for mass, joints or chamfered arrises. |
| [Leaded glass](src/architecture/craft/leaded.js) | Use `stoneTrace(glassFaces(f,range)).plane(tint,z,contour)` for reflective sheets and `leadedGlass(map)` for painted meshes with vertex tints. Keep the leadwork separate. Check the reflected sky and approximate opposite frontage from below and obliquely, then inspect the transmitted colours at night. |
| [Roof planes](src/architecture/roofs/roofPlanes.js), [crowns](src/architecture/roofs/crowns.js) and [rainwater](src/architecture/roofs/rainwater.js) | Intersect pitched wings in plan, cut the turret opening and follow hips and valleys to the eaves. Check dome shells, drum and lantern in section. Follow the water from flashings and gutters to outlets and pipe offsets. |
| [Stairs and rails](src/architecture/circulation/stairs.js) | Derive the soffit, landing, nosings and handrail from one flight. The returned walk polygons, edges and clearance query are local. Connect accessible flights to the site's walking surfaces and check clearance in the city. |
| [Timber](src/architecture/craft/timber.js), [oak](src/architecture/craft/oak.js) and [iron](src/architecture/craft/wrought.js) | Set out the truss or jetty before the braces and stops. Check screens, panels, hinges and scrollwork from the reverse as well as the front. |
| [Relief](src/architecture/ornament/relief.js) and [sculpture](src/architecture/ornament/sculpture.js) | Measure the ground, highest projection and undercuts independently. Inspect leaves, masks, drapery and figures in raking light and silhouette. |

```sh
./oxford component architecture/column --variant fluted --views radial,section,raking --cut-y 3
./oxford component architecture/portico --views plan,soffit,vertical --cut-y 7.6 --cut-x 1.5
./oxford component architecture/vault --variant pendant --views reflected,below,construction
./oxford component architecture/relief --variant plaster --views soffit-raking,below
./oxford component architecture/deep-opening --variant tracery --views front,rear,section
./oxford component christ-church/library-order --variant capital --views neutral,oblique,vertical --touch
./oxford sheet christ-church/library --views elevation,distant --touch
```

Change `--cut-y` in metres above the host datum for horizontal cuts and `--cut-x` from the component centre for vertical cuts. Repeat at the shaft, neck and abacus. Construction, radial and reflected drawings export SVG and JSON with the original spatial coordinates. Compare those guides with sections through the finished mesh. The distant view keeps the framing and applies the 800 m visibility and shape choices. Close details can disappear entirely.

Use [repeatRelief](src/architecture/nearby.js) for [repeated mouldings, glass and joinery](#repeat-glazing-and-joinery-at-the-same-distance). The [Christ Church Library](src/colleges/houseCourts.js) shares its order across eight placements with a reduced distant profile.

## Construction examples from Oxford streets and interiors

Use these measured examples when a standard elevation leaves a joint unresolved. Run the workshop commands from the project root. Use separate sessions for independent comparisons and keep all sides of a joint in the same scene.

- [Covered ways and recessed doors](#covered-ways-and-recessed-doors)
- [Give each wall its own depth](#give-each-wall-its-own-depth)
- [Meet a sloping party wall](#meet-a-sloping-party-wall)
- [Turn a recessed shop around a corner](#turn-a-recessed-shop-around-a-corner)
- [Carry brick and stone round a canted bay](#carry-brick-and-stone-round-a-canted-bay)
- [Meet a two-storey bay ridge with the main pitch](#meet-a-two-storey-bay-ridge-with-the-main-pitch)
- [Step paired rear wings on rising ground](#step-paired-rear-wings-on-rising-ground)
- [Set out a shaft with different carving above and below a bed](#set-out-a-shaft-with-different-carving-above-and-below-a-bed)
- [Fit a rectangular foot on a polygonal bearing](#fit-a-rectangular-foot-on-a-polygonal-bearing)
- [Repeat glazing and joinery at the same distance](#repeat-glazing-and-joinery-at-the-same-distance)
- [Carry painted ornament round a brace](#carry-painted-ornament-round-a-brace)
- [Stop sheet rolls at hips, valleys and openings](#stop-sheet-rolls-at-hips-valleys-and-openings)
- [Fit radial boards, a nosing and a winding stair](#fit-radial-boards-a-nosing-and-a-winding-stair)
- [Inspect the three assemblies](#inspect-the-three-assemblies)

### Covered ways and recessed doors

Follow the route on the dated plan before cutting the house. A yard behind a range may be reached from a different street. Check the view back towards the street for the second lintel, the roof over the way and any door in the side wall. Keep inferred cover, clear width and chamber heights beside the plot.

| Section in the source | Builder | What to place afterwards |
| --- | --- | --- |
| Straight covered way with rooms above and continuous elevations | [throughPassage](src/architecture/passage.js) | Windows, external dressings, exposed beams, roof and paving |
| Independently set out ground-floor tenancies below a common upper floor | [throughRange](src/architecture/passage.js) | Openings on `upper` and the two local `flanks` on each end |
| Arched lining | [jointedPassage](src/architecture/masonry/jointedPassage.js) for circular work, or a measured profile such as [Penson's](src/districts/west/churchSouthFabric.js) | Check the spring, soffit, arch ring and clear width at shoulder height |
| Door at the back of a recess | [recessedEntrance](src/architecture/entrance.js) on a cut elevation | Any external canopy, steps or railings |

#### Set out an occupied passage

Use one surveyed frame. Local `x` increases to the right looking at the street face, and the court is at `z = -depth`. `throughPassage(s,spec,way)` builds the house core. Give it the frame from `run` or the district's own measured range, with `s.w` set. Do not add a second shell or a block across the plot.

At [St Ebbe’s](src/districts/west/churchSouthPlots.js), the house over the court entrance stands on two unequal lengths of wall. Here is the flat section of [throughHouse](src/districts/west/churchSouthFabric.js) expanded with the yard plot's dimensions. The materials and source names are local to those modules.

```js
const p=run(134.86,472.04,125.05,470.87)
const {front,rear,section}=throughPassage(p,{
  id:'church-south/yard-entry',period:1907,source,
  inferred:'Height of covered way and casements at crossed plot',
  depth:5.37,eaves:5.68,wall:ochre,roof:{rise:2.06,cover:tile}
},{id:'passage',x:-.274,width:2.15,height:2.54,soffit:{material:umber,thickness:.02}})
for(const [f,x] of [[front,section.x],[rear,-section.x]]){
  f.box(x,section.height+.123,.012,section.width+.42,.24,.16,umber)
  light(f,'over',x,4.06,1.37,1.11,'casement',3,3)
}
pitch(p,0,5.68,-5.37/2,p.w,5.37,2.06,tile,ochre)
```

Both facings have a cut and a named `passage` part. The helper reverses the rear station for the cut. Reverse it yourself for a light directly above. The 3.591 m and 4.139 m cheeks continue from foundation to eaves. Only the 2.15 m gap carries a bridging core. Each cheek has a full-depth obstacle. A separate footprint reserves the covered strip against infill and leaves the route open. Lay the flags to the ground fall and connect both thresholds.

- `spec.base` defaults to −1.42 m. `frontDepth` and `rearDepth` default to 0.16 m each. Their sum must leave a positive core depth. The roof specification records the roof. Call its builder separately.
- `way.x` defaults to zero. `width` is between masonry faces. `height` is the underside of the soffit above the building datum. An optional `soffit` lining extends upwards to `section.head`. Without a lining the underside of the chamber is exposed. Both jambs need positive bearing.
- `clearance` gives the lowest applied head level in the same datum and defaults to `height`. Use the underside of the lowest lintel or joist. Check the actual route for grade, braces, wheel guards and other local projections.
- The result contains `model`, `front`, `rear` and `section`. Use `frontName:'street',rearName:'court'` to name both workshop elevations. The defaults are `front` and `rear`. `section.from` and `section.to` are the two lane centres in survey metres. Extend the route beyond them. `section.cheeks` gives each `side` (−1 left, +1 right), centre `x`, inner `edge` and `width` in the street frame.
- For a divided frontage, `throughRange(s,spec,{id,x,width,height,lintel})` returns `{model,ends,section}`. Read `ends` in street, court order. `flanks[-1]` belongs to the street-left room at **both** ends. Each flank has a local origin. See [No. 82 St Aldate’s](src/districts/central/aldatesApproach.js) for an applied portal under the shared upper wall.

The paired parts describe the same volume. Each elevation measures `z:-depth/2` from its own mouth. With the reversed rear station the two centres must coincide in survey metres, halfway between `section.from` and `section.to`. A section through the part shows the full run. For an oblique looking in, place a `street` eye outside the mouth. An oblique centred halfway down the lane can look straight at the cheek.

Three ways of setting the head illustrate the distinction between structure and clear height.

- [New Street and Trinity Buildings](src/districts/west/ebbesCourts.js) use `entryRange` on the level of each row. The opening is 1.32 m across. Subtract the 30 mm lining from the 2.25 m chamber datum to obtain `height:2.22`. Give the lining its own `soffit`. Check `st-ebbes/row-34-640.9-0` and `st-ebbes/row-96-668.4-0` with `--part passage`.
- [Bath Square](src/districts/east/stClementsJeuneBath.js) has a 2.82 m lane under two rows. Set `x:(left-right)/2` to hold the same line under the unequal Boulter frontage and the centred western arm. Leave `height` at 2.544 m. The 137 mm joists are centred 46 mm below it, so `clearance` is 2.4295 m. Keep the wheel guards in the assembly for the side checks.
- [Pembroke](src/districts/east/stClementsCrossPembroke.js) uses `cheekWall:red` for the 168 mm bearings and `wall:clay` for the chamber. The optional `cheekWall` colours the full supporting cores, reveals and lower facing panels. It defaults to `spec.wall`. The 182 mm lining is centred on the 2.763 m floor datum, giving a 2.672 m underside. Inspect `st-clements/pembroke/court-entry` with `--elevation court --part through`.

#### Put a door inside the way

In [Holywell's Park Passage](src/districts/central/holywellStreet.js), the door stands 2.14 m into the right cheek. The shop hides it from one side of the street. Set the door out from the mouth, independent of the length of the chamber. These are the `way` options for the surveyed 8.978 m deep bay.

```js
const way={
  id:'drive',width:s.w-2*.265,height:3.039,clearance:2.9475,
  soffit:{thickness:.031,material:umber},
  reveals:[{id:'inner',side:1,doors:[
    {id:'door',at:2.14,step:.133,width:1.01,height:2.08,
      fanHeight:.27,fanlight:'square',paint:umber,trim:white}
  ]}]
}
```

Give each cut cheek one named elevation and its list of doors. `side` is read looking in from the street, even on a reversed survey bearing. `at` is positive inwards from the front plane on **either** cheek. The reveal stops at both outer skins. Leave room for a 160 mm cut facing, solid backing, the stock step ends and the fanlight. `step` is the rise above the highest ground sample at the door. Use `sill` for a known absolute level relative to the building datum. The cheek remains a collision boundary. The passage itself stays open.

#### Reserve the backing of a porch

On [Southfield Road](src/districts/east/cowleyEastAvenue.js) in Cowley the door sits 450 mm behind the brick front. Import `entranceDepth` and `recessedEntrance` from [entrance.js](src/architecture/entrance.js). Set `frontDepth:entranceDepth(.45)` on the `streetRange` specification before building. This reserves 610 mm. Use the largest setback on that face. Each door can have its own shallower setback because its back wall fills the remaining depth to the core.

```js
recessedEntrance(f,{
  id:key+'-lobby',x:door,width:1.265,top:sill+2.473,setback:.45,wall,
  door:{id:key+'-door',width:1.01,height:2.025,sill,
    fanlight:'round',fanHeight:.433,paint,trim},
  threshold:{level:sill-.012,thickness:.126,material:stone},
  head:{height:.188,bearing:.065,projection:.115,material:contrast}
})
```

- `width` spans the clear recess. `top` is the underside of the head, defaulting to sill plus leaf and fanlight heights. `door.x` is an offset on the back wall. Leave at least 98 mm beyond each jamb for the stock step. Supply a cut face with `f.facing`. The full lintel, including both bearings, must fit between the reserved corners.
- The optional `head` has a separate wall cut. Its depth includes the whole facing and its outward projection. Omit it for a plain soffit. Use `f.course` for horizontal bands that must stop at the recess. A continuous box can cross the glass even when the door itself fits.
- `threshold.level` defaults to the door sill. `thickness` extends down and `projection` extends out from the outer face. A lower threshold can carry steps. Use the returned `back` elevation to set treads outwards from the door. [Holywell Nos 10–11 and 2](src/districts/central/holywellStreet.js) use 215 mm and 650 mm setbacks with three and five rises respectively.
- The parent part uses the lobby ID. The backing normally has a child elevation ID, such as `front-house-1-lobby`. Pass `model` for a building-level name such as `porch-0`. The result also gives the threshold underside `base` and the clear `top`. A deep host can admit a swinging leaf through automatic joinery. The collision behind the step remains solid. Use a through way for a public route.

#### Inspect the openings and the route

```sh
./oxford sheet church-south/yard-entry --part passage --views front,section,vertical \
  --touch --cut-y 1.35 --size 306 300 --physical --session ent-lane
./oxford sheet holywell/14/park-passage --elevation inner --part door \
  --views front,oblique,section,vertical --cut-y 1.2 --size 376 330 --physical --touch --session ent-lane
./oxford sheet holywell/10-11 --part porch--3.758 --views front,oblique,vertical \
  --size 359 330 --physical --touch --session ent-lane
./oxford sheet southfield-road/west-foot --part house-1-lobby \
  --views front,oblique,section,vertical --cut-y 1.4 --size 320 322 --physical --touch --session ent-porch
./oxford sheet southfield-rise/west-turn-1 --elevation front-house-1-lobby --part house-1-door \
  --views front,oblique,vertical --size 350 395 --physical --touch --session ent-porch
```

At Park Passage the opposite cheek fills a close front view of the inner door. Read the oblique and section together. Check the view from the yard, then probe the centre and each side. `--path` checks ground collision. `--floor-path` takes starting feet in **world metres**, then survey easting and southing pairs. Read `paths` in the full response for sampled headroom and contacts.

```sh
./oxford street ent-lane --session ent-lane --bounds 782 -29 802 -8 \
  --eye 790.80 -10.08 9.38 7 1.68 --eye 789.08 -11.91 26 5 1.63 \
  --eye 793.49 -26.36 189.38 7 1.65 --size 402 314 \
  --path 791.04 -11.61 793.57 -26.86 \
  --floor-path -2.21 791.04 -11.61 793.57 -26.86 \
  --floor-path -2.21 789.83 -11.81 792.36 -27.06 \
  --floor-path -2.21 792.25 -11.41 794.78 -26.66 --full
./oxford street alma --builder districts/east/plainCourts:williamAndAlma \
  --bounds 1517 545 1540 560 --eye 1522.75 552.79 84.67 8 1.6 \
  --eye 1524.62 548.34 125 8 1.6 --eye 1538.37 551.33 264.67 6 1.6 \
  --path 1524.22 552.65 1537.73 551.39 \
  --floor-path -2.28 1524.22 552.65 1537.73 551.39 --size 380 270 --full
```

At [Alma Place](src/districts/east/plainCourts.js) in St Clement’s the four joists sit above the bottoms of the two lintels. The 2.610 m soffit and 2.3915 m lintel underside are local levels. The yard rises, leaving about 2.38 m at the tightest sampled point. Inspect coverage before trusting any route. An isolated builder includes only its own geometry. A stale neighbourhood survey can omit an adjoining range. Use the integrated audit for the final approach from street to yard.

At Park Passage the [kerb lamp](src/activity/cart.js) belongs to the street. Stand in the carriageway to see the post against the shop just west of the mouth. Include the kerb in the probe. A test starting at the timber lintel misses the lamp entirely.

```sh
./oxford --queue audit --replay park --bounds 782 -29 802 -8 --streets \
  --path 791.04 -11.61 793.57 -26.86 \
  --path 789.83 -11.81 792.36 -27.06 \
  --path 792.25 -11.41 794.78 -26.66
./oxford --queue render --at 790.68 -9.4 --heading 9.38 --pitch 4 --above 1.63 --touch --size 640 470
```

For a narrow foot passage and a longer line through **both** Bath Square rows, use the following local views. Look back from the last eye to check where the second opening falls within the first.

```sh
./oxford street erev-west2 --builder districts/west/ebbesCourts:ebbesCourts \
  --bounds 74 667 98 694 --eye 80.9 670.6 156.46 8 1.65 \
  --eye 83.58 671.3 192 8 1.65 --eye 86.92 684.44 336.46 8 1.65 \
  --path 81.42 671.8 89.43 690.19 --floor-path -6.95 81.42 671.8 89.43 690.19 \
  --session ent-review --size 270 243 --full
./oxford street erev-bath --builder districts/east/stClementsJeuneBath:bathHouses \
  --bounds 1471 330 1498 353 --eye 1475.15 347.59 56.04 8 1.65 \
  --eye 1474.95 345.25 77 8 1.65 --eye 1494.13 334.81 236.04 8 1.65 \
  --path 1476 347.02 1493.58 335.18 --floor-path -7.355 1476 347.02 1493.58 335.18 \
  --session ent-review --size 270 243 --full
```

The centre lines give about 2.18 m and 2.43 m minimum headroom respectively. Repeat parallel to each line, 0.25 m either side at Trinity Buildings and 0.80 m either side at Bath Square. The lower Bath Square reading is about 2.40 m. A level joist over sloping ground leaves different room at each edge.

### Give each wall its own depth

Start with the entrance in section. At [Lathbury Road](src/districts/north/summertownSouthVillas.js) the door sits 340 mm behind the front. The wall reserves 560 mm, leaving the upper sashes on their ordinary line. A single building can have a deep street wall, a shallow rear wall and two cut returns.

Use [`streetRange`](src/architecture/stoneRange.js) for a rectangular plan. Supply `from` and `to` as survey points, left to right from the pavement, or pass an existing frame as the second argument. In the latter case give the frame a width `w`, place the origin halfway along the front and point local +z out into the street. The builders work in metres. This is the wall and roof setup in `southVilla`, expanded from its local `houseWalls` defaults. `f` is the measured frame. The site supplies the ID, evidence, dimensions and materials.

```js
const {front,rear,ends}=streetRange({
  id,period:1914,source,inferred,depth:d,eaves:h,wall,
  from:f.survey(-f.w/2,0),to:f.survey(f.w/2,0),
  frontDepth:.56,rearDepth:.16,gableEnds:[-1,1],
  endIds:{'-1':'left',1:'right'},eavesTrim:false,
  roof:{kind:hip?'hipped':'pitched',rise,cover}
},f)
```

- `frontDepth`, `rearDepth` and each exposed `endDepth[k]` default to 0.16 m. Leave positive core width and depth. The core moves by half the difference between opposing wall thicknesses. Keep every station on the original survey axis.
- `gableEnds:[1]` exposes only the right end, `[-1]` the left, and `[-1,1]` both. Omit `gableEnds` for closed ends. The result always contains `model`, `front` and `rear`. With `gableEnds`, place openings on `ends[-1]` or `ends[1]`. Default IDs are `left-gable` and `right-gable`. Use `endIds` to keep measured names attached to their existing planes.
- `roof.kind:'hipped'` carries rectangular returns to eaves and pitches the roof over them. On a pitched return the same `endDepth[k]` runs from the base to the ridge, including the jambs of any attic opening. The triangle spans the full rake above the corner reservations. A window can cross the spring if both its upper corners fit under the rakes. The shared eaves board stops at the edges of a cut return light. Set `eavesTrim:false` for a site that supplies its own eaves. A third argument `buildRoof(frame, dimensions)` takes precedence over the standard roof. Match its rakes to the gable.
- The long walls take the corners. On each elevation `f.facing.depth` is the wall thickness. `f.facing.left` and `.right` are the widths reserved at its two edges, as seen **from outside that face**. Below the eaves the cuttable interval runs from `-f.w/2+left` to `f.w/2-right`. Keep the full elevation width for centring. On the right return of a 10.70 m Lathbury house the usable stations run from −4.79 to +5.19 m. On the left they run from −5.19 to +4.79 m. Check the full opening, including any wider head.

For brick dressings spanning a reserved corner, follow [No. 12 The Croft](src/districts/south/wallingfordCroft.js). Its south stripes and quoins use `brickPanel` with `surface:true` over the continuous backing. Keep inset panels between the reservations. Check the bond from both approaches with `./oxford sheet wallingford/croft-12 --views elevation,left,right --touch`.

For a standalone [`gableFace`](src/architecture/gable.js), use `thickness` in metres (default 0.16). Keep the outer face at local z = 0 and reserve the same thickness behind it, down to z = −`thickness`. A building’s `depth` can be the entire distance between its gables, as at [Jesus College Library](src/colleges/jesusRear.js).

[Kingston’s Southmoor pair](src/districts/north/kingstonTerraces.js) has its entrances on the outer flanks. Inspect one from along the drive. At Oriel look through both panes where the horizontal board meets the attic jambs. A vertical section 605 mm from the window centre passes through the jamb, 70 mm outside the opening. Follow the inner face across the spring. A step there means the upper and lower walls have different thicknesses. Cut horizontally at 9.12 m to see both reveals above the 8.85 m eaves. For a deep unpierced triangle, cut Walton Street at 7.25 m and measure the 830 mm wall against the scale.

```sh
./oxford sheet summertown/lathbury/w256.3-n1950.1 --elevation right --views elevation,right,section --touch --session walls
./oxford sheet kingston/southmoor/5455-9861 --elevation left --part entrance --views front,oblique,section --touch --session walls
./oxford sheet oriel/wing --elevation right-gable --part attic --views front,oblique,vertical,section --cut-x .605 --cut-y 9.12 --touch --session walls
./oxford sheet walton-street/68-72 --elevation right --part first-1 --views front,oblique,section --cut-y 7.25 --touch --session walls
```

### Meet a sloping party wall

Use [`mitredRange`](src/architecture/mitredRange.js) when the rear remains parallel to the front but the ends follow different bearings. For a rear on its own bearing use [`quadRange`](src/architecture/masonry/quadRange.js). Choose how to locate each party line independently.

| Evidence | Left end | Right end |
| --- | --- | --- |
| Only the next segment of the street is known. Bisect the turn. | `previous` is the far end of the preceding segment | `next` is the far end of the following segment |
| A measured point fixes the party wall through the front corner. | `leftBoundary` | `rightBoundary` |
| A district plan already gives the line in the local frame. | `leftSlope` | `rightSlope` |

Points in the first two rows are **survey** coordinates, even when passing a frame. A slope is the signed change in **local x** per metre behind the street. Positive goes right on both sides. An explicit slope takes precedence over a boundary point, which takes precedence over a street turn. Zero closes a square party gable. Leave a side unspecified for a square cuttable gable. Use `leftReturn:true` or `rightReturn:true` to open a cuttable return under a hip on the chosen line. Set `endDepth` perpendicular to the return. The builder reserves both corners and the triangular pieces alongside an oblique cut. Read `ends[k].facing` before laying out its openings.

On [Western Road](src/districts/west/grandpontWestern.js) the next terrace already has a square end. Continue that end as the common party wall. Use the **whole** turn for the slope. Here `s` is the district frame, the front line is `[a,b,A,B]`, `next` is the next terrace’s far endpoint and `spec` supplies the course heights, wall, evidence and pitched roof. The separate ground frame keeps garden paths on the district datum.

```js
const x=(a+A)/2,z=(b+B)/2,yaw=Math.atan2(b-B,A-a)
const p=face(s.level(x,z),x,z,yaw)
p.w=Math.hypot(A-a,B-b)
const rightSlope=Math.tan(Math.atan2(next[1]-B,next[0]-A)-Math.atan2(B-b,A-a))
const range=mitredRange({...spec,id:'grandpont/'+id,frontDepth:.86,
  leftSlope:0,rightSlope,
  roof:{...spec.roof,frontFascia:false,rearFascia:false,
    ridgeCap:{height:.163,depth:.162}}},p)
range.ground=face(s,x,z,yaw)
```

At `grandpont/western-344` the line runs from (344, 1100.31) to (366, 1096), then to (393.2, 1091.5). The right end advances 0.02951 m per metre. At 8.2 m depth the rear centre shifts 0.121 m right. Use `range.shift-x` for the rear station opposite a front station `x`. Recalculate the centres and widths of the end plots before placing their sculleries. On the opposite row at `grandpont/western-400` the shift is −0.336 m.

The two entries of `range.ridge` are local x positions above `z=-depth/2`. A ridge cap takes its colour from the roof. Each 90 mm fascia can be omitted separately. At a bend check the two pitches, the visible gable and the end of the cap from both approaches. A correct footprint alone cannot show a reversed gable.

The builder supplies solid backing, cut faces, one surveyed footprint and collision rectangles against the same party lines. Do not add a second rectangular block across a taper. The collision bands approximate the occupied plan with at most 220 mm of lateral change per band and a continuous thin obstacle along a slope. A parallel party line, a collapsed rear or an excessive number of bands warrants checking the points and slope signs. Check routes against the assembled street separately.

```sh
./oxford sheet grandpont/western-344 --views elevation,left,right,roof --touch --session bend
./oxford sheet grandpont/western-344 --part house-6-entry --views front,oblique,section --cut-y 1.3 --touch --session bend
./oxford sheet grandpont/western-400 --views elevation,left,right,roof --touch --session bend
./oxford sheet walton-back/cranham-corner --views elevation,left,right,roof --touch --session bend
./oxford sheet woodstock-road/1 --elevation left --views elevation,left,right,roof --touch --session bend
```

### Turn a recessed shop around a corner

At [No. 72 Walton Street](src/districts/west/jerichoWaltonShops.js) the front case finishes 44 mm from the corner. The draper’s second display runs along Juxon Street. Its far jamb fixes the layout. The near jamb must clear the **back** of the Walton wall, including the lining behind the goods.

Give the front and return their own thicknesses. Pass [`recessedShop`](src/architecture/shopfront.js) the complete interval on each outer face. Its intersection with the cuttable span fixes the two jambs. When a corner takes part of the interval, the other jamb stays put. This extract uses the measured frame `p` for Nos. 68–72, the row’s `site` and the green cloth case at No. 72.

```js
const {front,ends}=streetRange({...site,frontDepth:.83,gableEnds:[1],
  endDepth:{1:.83},endIds:{1:'right'},eavesTrim:false},p)
const shop={id:'case',trade:'cloth',entry:-1,tint:'#364840',return:'splay'}
const unit=p.w/5
recessedShop(front,{id:'no-72',x:2*unit,width:unit-.088,setback:.654,shop})
const side=ends[1],jamb=6.365
const draper=recessedShop(side,{id:'draper',x:(jamb-side.w)/2,
  width:jamb,setback:.654,shop})
```

- The return is 10.60 m long. The requested interval starts at −5.30 m and ends at +1.065 m. Its clear start is −4.47 m. The case is **5.535 m** wide. On the opposite hand the front reservation comes off the right edge.
- Each `setback` measures from the outer wall to the plane carrying the shop. The standard plate lies 609 mm in front of that plane. At a 654 mm setback the glass is 45 mm behind the wall. Here 176 mm remains for the backing. Leave at least 160 mm behind each inset plane. The wall depth and setback may differ between faces.
- Supply a unique outer `id` for each recess and a `shop` specification including `tint`. Use ordinary shop options such as `entry`, `trade`, `return`, `lights`, `shelves` and `awning`. The cut controls the shop centre and width. The head is at `shopHeight` (3.724 m above the datum), the base defaults to −1.42 m. Set `base` explicitly on a higher host. This recipe fits a ground-floor shop with a level datum.
- The returned elevation carries the cut backing, door, fittings and stock. Use its local centre for additional displays. Keep a single door per evidenced entrance. An interval outside the host, insufficient backing or a case too narrow for the doors fails at construction. Check the actual remaining plate beside each door, particularly with lodgings.
- The physical workshop compares the occupied recesses in survey space. This check covers the reserved volumes through the wall. Inspect any projecting blind, step, pilaster and loose display stock separately. A recessed shop still occupies the building footprint.

Keep a change in depth local to the plot. For example, increasing just the draper’s front wall to 930 mm shortens the Juxon case to 5.435 m. Its far jamb stays at +1.065 m. Applying that change at No. 36 would leave the last ground-floor light on the left return 38 mm beyond the usable wall. Look for both the rejected cut and the opening ID in the sheet findings. The fault can be in a neighbour built by the same caller.

Inspect the whole turn, then the **nested** elevation `right-draper` and its part `case`. At 1.54 m the section cuts through the two plates and the corner pier. In the oblique view look for the splayed glass turning back to the door. At night check that the case and its backing still agree.

```sh
./oxford sheet walton-street/68-72 --elevation right --views elevation,left,right,roof --session draper --touch
./oxford sheet walton-street/68-72 --elevation right-draper --part case --views front,oblique,section --cut-y 1.54 --physical --session draper --touch
./oxford sheet walton-street/68-72 --elevation right-draper --part case --views front,oblique,below,section,night --session draper
```

### Carry brick and stone round a canted bay

Follow the two narrow stone edges across the brickwork on [North Street, Nos 2–4](src/districts/west/osneyNorthTerraces.js). The upper sash starts at 4.19 m. The brick stops at 4.01 m. The 180 mm in between belongs to the stone frame. Keep both heights when you set out the tiers.

Use one [`front.bay`](src/architecture/bay.js) on the measured street elevation. In this extract from `windowBay`, `x` is the bay centre on that elevation, `red` and `dress` are brick and ashlar from [`material`](src/architecture/materials.js), and `id` is the house ID. The full example also uses `compose(bay)` for the footprint and eaves blocks and places the obstacle separately.

```js
front.bay({
  id:id+'-bay',x,width:3.26,frontWidth:1.97,projection:1.06,
  base:-.62,top:6.09,openBase:true,surround:dress,moulded:false,
  lights:2,aperture:.69,mullion:.138,returnAperture:.716,bars:0,
  tiers:[
    {y:1.89,height:1.76,apron:{top:.87,wall:red}},
    {y:4.99,height:1.6,apron:{base:3.11,top:4.01,wall:red}}
  ],
  weatherings:[.87,3.11,4.01].map(y=>({y,out:.069,rise:.04,thickness:.087,colour:dress})),
  roof:{y:6.21,out:.19,ridge:[[0,7.54,-1.64]],colour:slate,lining:iron,hip:{width:.072,material:slate}}
})
```

- A tier's `apron` fills the solid wall **below** its windows. Its `base` and `top` are absolute heights in the host frame. Omit them to run from the preceding head or the bay base to the underside of this sill. The stock profile reserves 110 mm below the aperture and 122 mm above. A custom head uses its declared height. Keep each apron edge clear of the full 85 mm either side of a string course's centre.
- `tier.surround` sets the piers and mullions beside those openings. `tier.apron.wall` sets the solid band. The overall `surround` still dresses the sill, head and intervening margins. Supply `material('brick',tint)` to retain the bond on a flat pier or apron. Profiled strips use the tint.
- Override individual facets by name, looking from the pavement. For example, `faces:{right:red}` on a tier changes only the right return's piers. Inside `apron:{wall:red,faces:{right:dress}}` the same key gives that return a stone apron. These are independent choices. North Street carries each finish round both splays.
- `moulded:false` gives the whole bay plain, full-depth cut facings. Supply measured `weatherings` separately for the stone drips. A weathering's `y` is its outer edge. `openBase:true` omits the underside here because the base lies below ground. For an exposed oriel, provide the soffit or its support.
- The three facets share one plan and aperture widths through all tiers. Use [`projection`](src/architecture/masonry/facetedBay.js) directly when a storey changes plan or needs individually placed openings. A bay still needs its own footprint and collision decision.

Inspect the aperture centres at ±0.414 m, both weatherings bordering the brick apron, and the narrow return sash next to the recessed entrance. A return can lose most of its visible width in the straight elevation. Use the oblique view to follow the corner and both approaches to check the repeated bays against the roof.

```sh
./oxford sheet osney/north/2-4 --part no-2-bay --views front,oblique --size 380 520 --session bynw
./oxford sheet osney/north/2-4 --views elevation,left,right --size 600 390 --touch --session bynw
./oxford stop --session bynw
```

### Meet a two-storey bay ridge with the main pitch

Look along [Windmill Road](src/districts/east/newHeadingtonWindmill.js) in POX0118912, looking north-west in 1906. The bay on the right has brick between the lower sashes, a brick band turning the corner and a pale frame above. The bargeboards belong to the gable over both storeys. The photograph supports the type. Its assignment to individual pairs on the 1912 plan is inferred. The lower frames in the later Lime Walk view, POX0027659 (1916), read pale. Keep the local choice of piers in the street data.

Give [`front.bay`](src/architecture/bay.js) one stack of tiers and a `gable`. Pass the same site object to [`streetRange`](src/architecture/stoneRange.js) and `gable.host`. In an existing range, use the returned elevation directly. This extract sets out the first bay at Nos 109–111. It uses the brick, ashlar, slate and paint in [Headington's plot builder](src/districts/east/newHeadingtonPlots.js) and `trim` from [range.js](src/architecture/range.js).

```js
const depth=8.02,eaves=5.73
const host={id:'windmill/109-111',period:1912,storeys:2,
  from:[3768.5,-182],to:[3773.28,-172.22],depth,eaves,frontDepth:.56,
  wall:red,roof:{kind:'pitched',rise:depth*.343,cover}}
const {front}=streetRange(host)
const span=front.w/2,x=-span/2-.176*span,width=Math.min(2.61,span*.543)
const y=eaves-1.12,height=1.61,projection=.79
front.bay({
  id:'house-1-bay',x,width,projection,base:-.47,surround:dress,trim:paint,
  courses:[2.75],tiers:[
    {y:1.586,height:1.59,surround:red,apron:{wall:red}},
    {y,height,apron:{wall:red,base:2.858,top:Math.min(3.47,y-height/2-.11)}}
  ],
  gable:{host,rise:width*.523,barge:{width:.108,material:trim},post:.081}
})
front.obstacle(x,projection/2,width,projection)
```

- **At the sill.** Keep the visible brick band below the upper sill bed. At Nos 133–135, 5.44 m eaves put the upper aperture bottom at 3.515 m and its sill bed at 3.405 m. Carrying the 3.47 m brick line straight through would bury 65 mm of the sill. At Nos 70–72 the allowance changes again. Use the sash dimensions and the local eaves to set the limit.
- **At the gable.** `rise` is the vertical rise of the masonry above the bay top, which defaults to the host eaves. The gable bears across the full abutment width. Over a splayed plan its square end exposes a small soffit at each corner. The bay inherits the host's `wall` and roof `cover` unless overridden inside `gable`. Optional `barge` gives both rakes one board section. `post` is the square width of the central upright in the same finish. The front overhang `verge` must take both. The defaults for `verge`, lateral overhang `out` and vertical roof `thickness` are 137, 74 and 115 mm respectively.
- **At the slate.** [`gabledRoof`](src/architecture/gabledBay.js) fits the standard centred `pitch` on the front of a straight range. The main roof is a 154 mm slab centred on its pitch line. Each bay slope ends at the top surface of that slab. Lead folds onto both slopes and the raised ridge roll carries slightly further up the main roof. At Nos 109–111 the slate ridge ends 2.021 m behind the wall and the roll crown 2.093 m behind it. The valley feet meet the main eaves about 81 mm **in front** of the wall. The part's `gable.ridge`, `gable.crown` and `gable.valleys` give these intersections as local `[x,y,z]` points relative to the bay axis at the backing wall.
- **Limits.** Choose one of `gable` and `roof`. The gable owns its masonry end, roof, flashings and trim. Leave out the flat cap and any additional roof boxes. A missed pitch at the ridge or overhanging eave means the rise, overhang or bearing needs attention. Check the lateral distance to the host ends and nearby stacks separately. For a hip, skew junction or roof pierced by the bay, supply the actual faces to [`roofPlanes`](src/architecture/roofs/roofPlanes.js). The standard gable leaves the parent slope intact beneath the junction.

```sh
./oxford sheet windmill/109-111 --touch --part house-1-bay --views front,oblique,roof,below --size 475 445 --session bywm
./oxford sheet windmill/133-135 --session bywm --views elevation,left,roof,night --size 505 390 --physical --detail-loss
./oxford stop --session bywm
```

Read the full gable and the upright in the front view. Follow the lower pier round the corner from the oblique view. In the roof view, trace both valleys back to the ridge and check the gap to the stack. Use the left approach at the lower pair for the underside of the rakes. The pavement can obscure the upward view from below a bay that starts underground.

### Step paired rear wings on rising ground

Use [`pairedTerrace`](src/architecture/terrace.js) for houses under one straight street roof. Use its `rearWings` method for a row with one addition per house on the door side. The wings can step between pairs without breaking the main roof. Retain distinct surveyed ranges where the frontage itself changes level or bearing. [Argyle and Warwick](src/districts/east/iffleyNurseryStreets.js) keep those breaks, the taper of the gardens against Meadow Lane and the unpaired end at Warwick.

Call `rearWings` once on the returned terrace. This excerpt uses the Iffley builder's main terrace specification, garden lengths, sash finish, red brick and slate. Here `y` is the front door level and `h` the main eaves, both in local metres.

```js
const {plots,rear,rearWings}=pairedTerrace(s,spec)
const garden=p=>Array.isArray(length)?length[p.index]:length
const width=plots[0].width*.48,angle=.142,thickness=.124
const rise=width*Math.tan(angle)
const wings=rearWings({
  id:'scullery',width,depth:p=>Math.min(4.35,garden(p)-1.85),
  base:-1.2,groundInset:.93,eaves:2.89-rise/2-thickness/(2*Math.cos(angle)),
  wall:red,roof:{rise,cover:slates,thickness,out:.105}
})
for(const p of plots){
  const w=wings[p.index],bed=h-1.32
  w.rearOpening({...sash,id:p.id+'-kitchen',x:-p.window,width:1.07,height:1.42,
    level:y+.71,clearance:.568,at:.15,headLimit:bed-.71-.14})
  rear.opening({...sash,id:p.id+'-bed',x:-p.window,y:bed,width:1.07,height:1.42})
  w.rearOpening({...sash,id:p.id+'-stair',x:-p.door,width:.72,height:1.15,
    level:h-2.245,roofGap:.14})
}
```

- **Plan.** The wings follow street plot order. Use `-p.window` and `-p.door` on the rear elevation. Width is per house. All wings in one call share a width and pitch. Depth runs into the garden from the back wall and accepts a number or a function of the plot. A pair shares one high edge. A lone wing retains its half pitch and a closed cheek. Each wing supplies its own footprint and obstacle.
- **Section.** Measure `groundInset` towards the house from the shorter wing's garden end on the party line. This one terrain height sets both wings' local zero. Set foundation `base` and low wall `eaves` against that zero. Give the wall a `material(role,tint)`. Roof `rise` spans one wing, thickness is normal to the slope and `out` projects beyond the side and garden end. Keep width plus projection inside the plot. The example retains the same mid-slope height on narrower plots.
- **Openings.** `w.rearOpening` cuts the **main rear wall**. Give `level` as the lowest allowed aperture bottom in the main range's datum. Keep `sill` for the material. Supply `clearance` to raise the opening above the highest terrain sample at the jambs and centre, taken `at` metres out from the wall (default 0.11). The opening keeps its full height and fails if it crosses the plot edge, main eaves or chosen `headLimit`. Reserve masonry under the bedroom sill explicitly.
- **Sill clearance.** The roof check automatically includes the 73.5 mm of [standard sill](src/core/scene.js) beyond the uphill jamb. Even where the jamb misses the roof, the stone can reach over the eaves. The check stops at the party ridge. With `sill:false` it uses the jamb itself. The vertical `roofGap` (default 0.14 m) runs from the slate at that station to the bottom of the aperture. Allow for the stone’s 70 mm drop when choosing this gap.
- **Returns.** Cut the wash-house window on `w.end` and its yard door on `w.flank`. Both use the wing's own zero. Sample the doorway on that face with `gradedSill(flank,x,1,.12)` from [range.js](src/architecture/range.js). The end facing occupies the last 0.16 m of the depth. The flank spans the remainder. Use `w.frame` for gutters, paths and walls on the rear plan with the same shifted datum. Check foundation cover at the garden corners, particularly on a cross slope.

```sh
./oxford sheet iffley-fields/argyle-east-bank --elevation rear --touch --session byif --views elevation,left,roof --size 430 304
./oxford sheet iffley-fields/argyle-east-upper --elevation rear --part house-4-stair --touch --session byif --views front,oblique --size 370 330
./oxford sheet iffley-fields/warwick-west-stock --elevation rear-house-3-scullery-end --session byif --views elevation,left,right --size 390 320
./oxford stop --session byif
```

Look along the rear slope at Argyle. A front view can hide a sill cutting the slates. At houses 3 and 4 on `argyle-east-upper`, the slate rises 10.5 mm between the jamb and the uphill corner of the sill. Measuring the 140 mm gap at the corner leaves 70 mm clear under the stone. Inspect the gap in the oblique view. At Warwick follow the third wing's high wall from garden end to house and check the gap beyond it.

### Set out a shaft with different carving above and below a bed

Start with the level where one finish gives way to the next. The [Tower of Five Orders](src/university/fiveOrdersColumns.js) has a diaper of sunken hexagons below sixteen stopped flutes. The Old Bodleian Conservation Plan (2013, p. 53) gives the Doric diaper two fifths of the shaft. The model uses an estimated 0.318 for the higher orders. Measure the fraction between the top of the base and the neck, excluding the plinth and capital.

In [shaft.js](src/architecture/classical/shaft.js), the taper and entasis run through every section. Set the angular detail independently. Only the bed between sections has to match on both sides. A flute keeps its two edges there and dies back to the plain surface. The lower courses can use a much simpler ring.

```js
// Doric pair in fiveOrdersColumns.js, in the column's local frame.
const radius = shaft(f, {
  bottom, top:neck, radius:r, ratio:.862, colour:honey, fillet:.22,
  sections:[
    {to:.4, steps:32, levels:[.2]},
    {to:1, flutes:16, steps:mobile ? 3 : 4, levels:[.66],
      cutDepth:r*.078, stopLength:r*.148, stops:[1]}
  ]
})
```

For applied carving at fraction `t`, use `bottom + (neck-bottom)*t` for its level and `radius(t)` for the uncut radius in metres. Apply the relief depth along the radius. The function gives the surveyed or interpolated surface before cuts for drum joints and flutes. On this tower the diaper and flutes follow the same taper all the way to the capital.

| Section field | How to measure it |
| --- | --- |
| `to` | End fraction of the whole shaft. Start at zero, increase strictly and finish at 1. `shape:'square'` sets the end shape. A change to `'round'` blends through that section. |
| `steps` | On a plain section, intervals around the visible arc, at least 3. On a fluted section, intervals across **each hollow**, at least 2. A land separates adjoining hollows. The builder keeps square arrises and clips the plan to the exposed part of an engaged shaft. |
| `levels` | Optional increasing height fractions of the **whole shaft**, strictly inside this section. They replace the automatic interpolation samples. Survey points, section ends, drum beds and flute stops still contribute rows. |
| `cutDepth` | Optional depth in metres for a cutter of constant depth along the taper. Without it, the shaft's `fluteDepth` is a fraction of the local radius. The cut must be shallower than the stone's radius. |
| `stopLength` and `stops` | Length in metres for the runout at each end, positive and at most half the section height. Samples are increasing fractions of that runout, ending at 1. Zero is implicit. The default is `[.34,.68,1]`. Use `[1]` for the short, straight runout on the tower. |

For a bespoke loft, [patch](src/architecture/nearby.js) accepts `draw(colour,rows,{stations,wrap})`. Supply one strictly increasing station list per row with the same start and end values for every list. Open rows need one station per vertex. A wrapped ring omits its duplicate last vertex and **keeps** the closing station. For example, an eight-point ring can use nine angles from 0 to 2π. Join unequal rows on a common parameter such as angle. Split the patch at a sharp fillet so the lighting normals break there.

#### Check the runout in section and against the tower

```sh
./oxford component architecture/column --variant compound --views radial,section,raking --cut-y 3 --touch --session secam
./oxford street secdoric --session secam --builder university/fiveOrders:fiveOrders \
  --bounds 573 78 583 90 --eye 574.94 82.74 75.9 0 8.36 \
  --eye 577.72 81.82 104.9 5 8.01 --size 420 334 --paired
```

The compound specimen starts square, passes through a short transition and ends fluted. The radial drawing shows the taper. Read the actual hollows in the horizontal cut. The isolated specimen lacks the supporting die and reports `column missing support`. Check the assembled tower separately. The first eye shows the two shafts on their capstones. The second looks across the flute ends and the little facets of the diaper. Look for daylight along the bed and a highlight running across an arris that should break it. Repeat `./oxford street secdoric --session secam --paired --compare previous` after a change. The production builder runs through `oldSchools` so that the court, site datum and supporting masonry stay in place.

### Fit a rectangular foot on a polygonal bearing

Trace the flat top of the stone inside the bevel. Give [bearing](src/architecture/geometry/bearings.js) a convex `plan` in place of `width` and `depth`. Use local `[x,z]` pairs in metres relative to the seat origin, in either winding, with no repeated endpoint. The seat's `x,y,z,yaw` position the plan in its host. The dimensions and turn of the next foot are relative to that seat.

```js
const plan = Array.from({length:8}, (_,i) =>
  [.199*Math.sin(i*Math.PI/4), .199*Math.cos(i*Math.PI/4)])
const seat = bearing({id:'bell', x:1, y:5.195, z:2, yaw:.3, plan})
const part = attach(seat, {
  id:'stone', width:.22, depth:.22, height:.14, yaw:.06, inset:.02
})
```

Here `part.clearance` is about 36.8 mm, measured to the nearest edge before deducting the requested 20 mm inset. A 300 mm square with zero relative turn and no inset exceeds a sloping edge by 14 mm, even though it fits inside the 398 mm bounding square. Check the phase of the octagon before changing the foot. A 22.5° turn exchanges corners and flats. `rebase` carries the plan into another frame. Both `attach` and `bedBlock` give a rectangular top for the next stone.

#### Follow the load through a swept support

The [junction check](tools/oxjoints.js) reads the actual sampled rings from [loft, revolve and sweep](src/architecture/geometry/surfaces.js). A full revolution supplies one bed even where creases divide it into several strips. For a loft close the rings. For a sweep close the section and leave the rail open. A usable stack has horizontal rings, a rise or fall over 5 mm, a nonzero area at every ring and successive levels in one direction. Partial turns, tilted ends, returning hollow profiles and looped sweeps need separate inspection. A closed ring describes the filled bearing area. Model any hole explicitly and inspect the section.

The workshop checks the centre, four corners and four edge midpoints of the foot against the available seats. It allows 2 mm for a joint. A standing figure can touch its thin top slab and still need support below it. The check follows the centre down through thin turned stones, including their narrower bottom rings. The samples can miss a local notch or a gap between two separate stones. Inspect the soffit and the complete section before accepting a seat.

At [Divinity School](src/university/divinityLightsImages.js), follow the two lower bells onto the octagonal shafts and the two upper bells onto the hoods below. The centre is different. A stone keyed into the backing reaches down to the point of the blind arch. A gap there produces `statue plinth missing support` even when the feet sit flush on the top slab.

```sh
./oxford street secniche --session secam --builder university/divinitySchool:divinitySchool \
  --bounds 513 94 525 107 --eye 522 99.4 256 25 1.65 \
  --eye 520.06 99.89 236 35 1.65 --size 420 334
```

The first view looks west down the hall. The oblique separates the narrow neck of the bell from the backing. Read `level`, `at`, `count` and any measured `mm` in the junction finding. A missing contact can have no measurable distance. Use the same assembly for both checks so that the supporting hood and the figure share a coordinate system.

### Repeat glazing and joinery at the same distance

Use [repeatRelief](src/architecture/nearby.js) to draw one bay in local coordinates and place it many times. The [Radcliffe Camera drum](src/districts/radcliffe/cameraExteriorDome.js) uses eight turns about the same centre. Each placement accepts `x,y,z,yaw` in the host frame, with metres and radians. Omitted values are zero. Keep collision, footprints and walkable surfaces in the site builder.

```js
const bays = samples(8, t => ({yaw:t*2*Math.PI}), true)
repeatRelief(m, bays, lower, f => lower(f,true))
```

Inside `lower`, the drum, buttress and courses use the same placement. The [Camera glass finish](src/districts/radcliffe/cameraExteriorStone.js) builds a transmitting sheet with `maxRange=185`. In `drum`, open the pen with `nearby(f,'Camera lights',panes)`. Append each local point transformed by the returned `pose` to `vertices`. Start the indices for each sheet at its own first vertex. Use the same sash depth for the bars and the sheet. The upper and lower sheets meet at 21.66 m with a 72 mm step in depth.

| Output of one lower bay | What to keep together |
| --- | --- |
| Main stone and sash frames | The 6,400 m batch has a simpler distant shape. Both shapes contribute to the culling bounds. |
| Fine bars | Opaque 185 m mouldings share a draw across the eight placements. |
| Glass | A separate 185 m draw shares one pair of sheets across the same placements. The material transmits light, disables depth writes and casts no opaque shadow. |

Give each distinct finish a stable batch key. Include the range in the key if the same finish is needed at several distances. `mouldings`, `patch` and `profiledSupport` already share an opaque key per range. A distant recipe can omit the fine parts. For each output it retains, reuse the same key and range as the close recipe. The order of the batches may change. The matched geometry is expressed in the close batch's frame, keeps its material and has a maximum range of at least 1,600 m. An unmatched distant batch is an error. For the simpler case of a repeated order alone, see [Christ Church Library](src/colleges/houseCourts.js).

#### Check the bearing on the detailed model

In a repeated order the workshop measures loads and supporting beds from the close recipe alone. A simplified distant capstone can bridge an undercut in the silhouette. It cannot carry a column across a gap in the detailed model. Repeating the column base in both recipes still gives one foot per placement. If a support is missing, inspect the close bed and its actual contact level.

Use `street --full` to read `cost.bands` for the selected builders, including geometry outside the view. Each band's `bufferBytes` includes the stored geometry of both shapes, with shared buffers counted once per row. Its `triangles` counts the close geometry across its placements. Switching to the distant shape replaces that geometry on screen. Check the silhouette separately with `./oxford sheet christ-church/library --views elevation,distant --touch --session secam --size 420 280`.

#### Inspect both sides of the meeting rail

```sh
./oxford street secdrum --session secam --builder districts/radcliffe/radcliffeCamera:radcliffeCamera \
  --bounds 586 155 601 175 --eye 592.65 169.51 346 1 21.62 \
  --eye 595.08 166.84 301 9 21 --eye 590.47 160.78 166 0 21.66 \
  --size 420 334 --paired
```

Look through the five panes across to the opposite window, across the return of the stone hood and back out to the balustrade. These high `--eye` positions frame the joinery from either side. They do not establish a walkable deck at the window. Use `--floor-eye` with a measured floor datum when checking a standing position. Eight glazed bays still submit eight copies of the triangles. Instancing saves vertex storage and allows the drum glass to be culled independently of the library windows below.

### Carry painted ornament round a brace

In [Duke Humfrey’s ceiling](src/university/humfreyCeiling.js), follow the vine from one corbel to the crown. The chords near the crown are longer than those at the spring. Set the repeats by distance along the rail. Changing the number of chords should change the smoothness of the bow without changing the number of scrolls.

[atlasMoulding](src/architecture/geometry/moulding.js) takes a local rail of `[x,y,z]` points, a section of `[projection,height]` pairs and a list of painted bands. The brace lies in the x–y plane, so its section uses `up:[0,0,1]`. In `painted(f,art,path,height,depth,count)` the path runs towards increasing local x. This keeps the two cheeks the right way up.

```js
import {atlasMoulding} from '../architecture/geometry/moulding.js'

const h=height/2,d=depth/2,c=.032
const oak=(edges,lip=false)=>({edges,paint:(f,quad)=>art.wood(f,quad,lip)})
atlasMoulding(f,{path,up:[0,0,1],
  section:[[-h,-d],[h-c,-d],[h,-d+c],[h,d-c],[h-c,d],[-h,d]],
  bands:[{edges:[[1,0],[4,5]],paint:art.scroll,count},
    oak([[1,2],[3,4]],true),oak([[2,3],[5,0]])]})
```

- Each directed pair `[j,k]` names adjacent section points from the bottom to the top of the strip. Include the closing edge explicitly if visible. Unlisted edges and end caps stay open. The ends of these braces enter the posts and ties.
- Give a band a positive integer `count` for complete repeats over the rail, or a `spacing` in metres for a fixed pitch with a partial last tile. Omit both to use the whole strip on each chord. The main bow carries four repeats, the shorter intermediate braces three. A straight tie needs just its two endpoints even with eight painted repeats.
- `paint(f,quad,u0,u1)` receives `[left[j],right[j],right[k],left[k]]` and horizontal fractions within one tile, from 0 to 1. Only that band's quads split at repeats. The painter owns UV packing, face winding, material and batching. Wrap a painter such as `art.wood` if its third argument has another meaning.
- Use the same pitch in the drawing and UV rectangle. [libraryPaint.scroll](src/university/libraryAtlas.js) reads 316 pixels from x = 514 to 830. [The painter](src/university/humfreyCeilingPaint.js) continues the adjoining curls into the two-pixel gutters. A 320-pixel motif inside that allocation breaks the fork in the vine at every join.

The return value is the section rows at the original stations. The sweep options for orientation, mitres, scale, twist, varying sections and loops apply. For a loop omit the repeated endpoint and use `count` to meet the starting motif. [sweepSections](src/architecture/geometry/surfaces.js) exposes `distances` and `length` in metres along the sampled centreline. A loop includes the closing distance. The inside and outside arrises share the same phase.

### Stop sheet rolls at hips, valleys and openings

Give [roofPlanes](src/architecture/roofs/roofPlanes.js) a `profiles` specification alongside the surveyed faces or wings. Read `rails` from the result. Each pair `[a,b]` contains local `[x,y,z]` endpoints on the finished pitch, ordered down the fall. Use them for a retained beam or as the path for a swept section. The caller chooses the material, section, lift and detail distance.

[Schools Quadrangle](src/university/oldSchoolsRanges.js) uses one 790 mm spacing across each long range and its Catte Street return. In `roof(s,k)`, `L` is the garden eave, `z` is the long ridge and `k` reverses the set-out on the opposite range. Half a sheet either side of the axis centres the end sheet over the hip.

```js
const spacing=.79
const {rails}=roofPlanes(s,{faces,colour:metal,flashing:'#8f9e8c',thickness:.12,
  profiles:{spacing,origin:[L[0],z+k*spacing/2],clearance:.024,minLength:.064}})
const rolls=retain(s,'copper-rolls')
for(const [a,b] of rails)rolls.beam(a[0],a[1]+.009,a[2],b[0],b[1]+.009,b[2],.032,'#83998a')
```

- `origin` is a point on the station grid in local `[x,z]` metres, default `[0,0]`. The same grid serves every fragment of a pitch. `spacing` is required, measured in plan perpendicular to the fall. For flat decks give `across` in radians from +x towards +z. With `across:0`, stations advance along x and rails run along z.
- The edge of a drawn flashing or opening apron sets the stop. `clearance` adds the plan allowance for the profile itself. Allow for the full projection of the section, including any overhang on a steep pitch. In the Schools example, the axes stop 146 mm from a ridge or hip and 208 mm from a valley. This leaves 24 mm beyond the metal in each case. A suppressed seam reserves only the requested clearance.
- An opening can split a rail into several pieces. The spacing survives the cut. A rail parallel to the edge can still meet its apron. Internal cuts between scraps of a plane leave the rail continuous. A `roofField` diagonal takes no flashing or clearance. Each facet follows its own fall, so a change in slope can change direction across that diagonal.
- `minLength` discards short remnants after clipping, measured in plan metres. Both `minLength` and `clearance` default to zero. Inspect the last short piece near the tip of the hip. The Schools omit pieces shorter than two roll widths.

### Fit radial boards, a nosing and a winding stair

Start with the board joints, the centre of the well and the tread starts. [roundAperture](src/architecture/geometry/aperture.js) intersects the circle with all the boards before subdividing the arcs. Make one cut for the whole set. Each joint and each tread start becomes a station on the same rim.

In [galleryDeck](src/districts/radcliffe/cameraRoomGallery.js), the Camera's 30 boards run between radial lines. `cut` is the inferred 1.31 m stair radius. The boards meet the **outside** of the 66 mm lining. The timber nose projects 24 mm inside the stair radius.

```js
import {roundAperture} from '../../architecture/geometry/aperture.js'

const opening=roundAperture(boards,{
  centre:[0,south],radius:cut+lip,marks:spiral.map(t=>t.a)
})
```

Supply simple straight-sided polygons in one plane, each an ordered list of `[x,z]` points without a repeated end. This cutter takes one circle. Radius and chord tolerance are in metres. `tolerance` defaults to .003. Give `marks` in strictly increasing radians from +x towards +z within one turn. Omit the closing angle. The default `[0]` places a single seam at +x. The gallery boards use a different angular origin from the stair, so pass their **points** and the **stair** angles.

1. Draw every triangle of `opening.panels[i]` with board i’s finish. A board can disappear, divide into separate pieces or contain the entire hole. Use the same triangles for the underside. Each triangle contains three planar points. Insert the appropriate y when drawing.
2. Carry the section round `opening.rim` in order, joining the last station back to the first. The rim omits the duplicate end. Start each section exactly on the board edge, ease the nose, descend the well and return to the same edge at soffit level. In the Camera the soffit is 320 mm below the 11.30 m local gallery. The level guard stands on the lip. The rising rail stands on the stone steps.
3. Pass the layout to [galleryStair](src/districts/radcliffe/cameraRoomStairs.js). `opening.spans[i]` lists angles from mark i through the next mark, both endpoints included. The last span closes with the first angle. Feed successive pairs to `winding` directly. Interpolating anew across that wrap can take a tread the long way round.
4. In [cameraRooms](src/districts/radcliffe/cameraRooms.js), call `galleryStair` and `cameraGallery` with the same layout inside one `interior` call. The lining closes the upper treads and carries the level guard. These parts share the gallery’s 42 m distance switch centred at local y = 10 m. Keep the main oval stair, its handrail and landing in `cameraStairs` on the separate 58 m switch centred at y = 3 m. Fast mode halves both distances. Matching only the distances can still expose an open tread when the centres differ.

Here the board joints and 22 tread and landing spans produce 66 shared stations. A finer tolerance adds samples between fixed joints. Keep deck and clearance decisions in the floor model. The cutter emits geometry only.

### Inspect the three assemblies

Use the production hosts in the street workshop. The following commands show both device profiles. The roof views look over the valley from the court and back across the hip from Catte Street. Check the unbroken strip of lead between the roll ends.

```sh
./oxford street crhip --bounds 575 94 598 109 \
  --builder university/oldSchools:oldSchools \
  --eye 578.357 99.632 104 -36 23.6 --eye 596.156 104.081 265.21 -51 22.8 \
  --paired --size 540 370
```

In the library, read the whole bow from the aisle, then follow the painted cheeks obliquely. The last eye looks across the straight tie. Only the first eye is at standing height.

```sh
./oxford street cvbow --bounds 516 78 553 112 \
  --builder university/dukeHumfrey:dukeHumfrey \
  --floor-eye 521.71 99.47 75.91 38 8.46 1.67 \
  --floor-eye 526.17 98.87 189 4.9 8.46 4.88 \
  --floor-eye 528.7 97.15 321.82 23.42 8.46 4.7 \
  --floor-eye 543.94 93.70 -14.09 18 8.46 5.80 --paired --size 432 278
```

In the Camera, look down through the opening, across the landing, up under the soffit and back at the feet of the guard. The penultimate number of each `--floor-eye` is the floor datum in world metres. Use the actual tread level when looking out of the well.

```sh
./oxford street crrim --bounds 572 139 607 175 \
  --builder districts/radcliffe/cameraRooms:cameraRooms \
  --floor-eye 592.588 167.106 255.963 -80.293 11.099 3.020 \
  --floor-eye 594.106 166.871 265.971 -36.509 11.099 1.120 \
  --floor-eye 594.021 166.820 279.098 25.867 7.571 2.678 \
  --floor-eye 591.904 166.761 314.302 14.324 10.427 0.292 --size 480 360 --paired
```

After an edit, repeat the chosen name with `--paired --compare previous`. Keep the same session and scene. These views isolate the listed production builders. Check adjacent plots and integrated routes separately if the change affects them.

## Review the result

Take a baseline **before editing**. Keep the same ID, elevation, part, views, size, profile and session for the next pass. Give each agent a distinct session. For example, inspect one sash before and after a change, check the variants together, then check the same aperture within the assembled range.

```sh
./oxford component exeter/chamber-window --session stone --touch
./oxford component exeter/chamber-window --session stone --touch --compare previous
./oxford component exeter/chamber-window --variants --session stone --touch
./oxford sheet exeter/broad/west --part room-0-0 --views front,oblique --session stone --touch
```

### Check a Blenheim junction

Choose the smallest command that includes both sides of the joint. The component isolates the pediment and its figures. The building sheet includes the portico and its neighbours on the north face.

```sh
./oxford component blenheim/portico --variant pediment --views front,oblique,below --touch --session crest
./oxford sheet blenheim/palace --elevation north --views elevation,left,roof --touch --session court
```

For the Great Hall gable above the portico use `--variant gable`. For the two orders use `--variant north` and `--variant south`. Repeat the same component or sheet command with `--compare previous` after editing. Read `issues` and inspect the changed views. A clean isolated pediment cannot tell you whether the cornice reaches the next wall.

### Check the assembled building

For a detail without a recipe, start with the focused building sheet. Use `--part` to move the camera while retaining the host assembly. Add `--context` for a change to a join. On layout edits use `iterate` on fixed bounds.

For new sites, start with [survey and inspection](AGENTS.md#survey-and-iterate-with-the-agent-cli). The [workshop](tools/oxdevelop.js) covers registered builders. For a site outside it, use [city rendering](docs/workshop.md#measured-frontages). For a shared street, follow [the plot assignment rules](AGENTS.md#assign-and-build-complete-plots) and use the same reference and bounds throughout. Run [the area check](docs/survey.md#area-checks) once across the joined work. A footprint score cannot detect a window fault.

| View | Ask before moving on |
| --- | --- |
| Elevation beside the source | Do roof breaks, solid piers, sill levels, light counts and asymmetries match? Can you account for every entrance? |
| Window head beside a close photograph | Trace each opening through the stone, including the spaces between the main lights. Which cusps frame glass, which are blind, and where do the branches meet the mullions? Compare the narrow and wide versions before repeating either. |
| Across adjacent bays | Follow one course from end to end in the photograph and then in the model. At [Balliol](src/colleges/balliolOriels.js), the same moulding stays level over single lights, rises over selected pairs and returns around the oriel cheeks. |
| Looking up from the pavement | Trace the shadow under the cornice, the junction of dormer and roof slope, and the outline of the ridge. What is visible between the gables? |
| Left, right and directly underneath | Can you see wall thickness and returns? Are there bright seams, missing soffits, floating signs or trim crossing glass? |
| Entrance and night | Does the step meet the paving? Does the door clear its case? Does lit glass leak beyond the frame or through the wall? |
| Roof and context | Is a chimney buried, a roof cut off, a neighbour covered, or a side wall exposed without a finish? |
| Near and far views along the street | Does the silhouette survive changes of detail? Look for holes, missing glazing and isolated ornaments. Check displays and passages with a route probe. |

Use the [scene checks](AGENTS.md#check-and-package-scene-changes) for the finished change. Lint catches invalid dimensions, missing cuts and overlapping declared apertures. Use a close view for bespoke geometry such as mouldings and tracery.

### Check the block before detailing

| Early sign | Check before adding more geometry |
| --- | --- |
| The same edge of several buildings misses the map | Recheck the plate date, scale, rotation and a third control point. Look for a whole street or plot boundary that moved. |
| A road, pen, gateway or adjoining plot occupies the proposed shell | Share the two conflicting lines in metres with the area owner. Resolve where the road and the boundary belong together. Check the route through the gap. |
| A single rectangle fits the outer perimeter | Trace each court, light well and passage. Split the footprint and obstacles around open ground. For a covered walk, trace the surveyed cover and block only the room and posts. |
| Similar houses differ only in tint or signage | Compare bay counts, storeys, door handing, party stacks and rear outriggers. Preserve an evidenced common rhythm. Leave unsupported distinctions conjectural. |
| The street looks complete but the back is blank | Identify what faces a yard, another wall or a public view. Check the whole rear elevation and the upper wall above a lower neighbour. Give service doors a destination. Keep blind walls where justified. |
| A tool reports no wall candidates | Check the measured range count and the footprint area outside V2. Inspect older geometry and inset wings separately. Check upper levels even where a shared wall hides the ground floor. |

## Example assignments

**Area work.** Give every plot owner the same claim name and date. The area owner shares the registered crop and the before measurements. Assign a named person to each junction, shared roof or road that crosses the boundary.

> Take the Blue Pig island in `greenFront.js`, including its court and the Gloucester Street returns. Use the `green` claim for 1900. Check the PH footprint in fig. 10 and Honey's description in Oxford Drinker 129, p. 24. Preserve the two west doors, dormer and stained-glass pig. Trace the opening between the pub and cottages before building the upper floors. Keep the route from (85, 69.6) to (89.6, 69.3) clear. If the street cuts the plot, send the conflict coordinates to the road owner. Check the first complete corner with `./oxford sheet gloucester-green/blue-pig --context --touch --session island`. Return the changed IDs, your uncertain dimensions and the shared endpoints.

**Single-building repair.** Limit the evidence and checks to the affected parts and their neighbours.

> Refit the attic of `high-street/2-3` in `salterBank.js`. Check the 1909 model against the sources named there. Preserve the shopfronts, lower windows and street alignment. Resolve both fan window clashes and the breaks in the curved coping. Check the left and right openings close up, the roof from behind and the silhouette from Carfax. Leave unrelated work alone.

In the handoff, identify the building and chosen date, which sources and views you actually examined, what changed and what remains inferred. Flag unresolved defects or checks you could not perform. Keep temporary views outside the repository.
