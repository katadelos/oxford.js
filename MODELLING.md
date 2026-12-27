# Modelling Oxford, 1897–1914

The test is whether someone could recognise the building from a period photograph, approach it along the pavement and still believe the construction when looking up from the door. A correct footprint establishes position. It tells you little about the view from the street.

- **New building** — [Field checklist](#field-checklist) · [Evidence](#read-the-site) · [Choose the builder](#choose-the-builder) · [Set out the building](#set-out-the-building)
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

### Set out the building

- [`run(a,b,A,B)`](src/architecture/range.js) goes left to right **as seen from the street**. Its origin is the frontage centre. Work in metres. Local x runs right, y up from the datum, z out towards the street. The rear is at `-depth`. Split at bends and changes of level. Reuse exact shared endpoints.
- Keep one rigid frame for the roof, signs, openings, obstacles and footprint. Use `face` for returns. Grade foundations and steps to the pavement. Check both ends on a slope.
- `building` records a description. The shell supplies mass and collision. For a custom wall using `skin:true`, reserve [`facingDepth`](src/core/facade.js) in front of the core. A normal `streetRange` already supplies cut front and rear faces. A second facing fills the reveals or flickers.
- Use a stable building ID and unique elevation IDs. Give openings and parts distinct IDs within each elevation. Preserve IDs through refits so inspection, comparisons and dossiers keep working.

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

Use the same production function and mounting dimensions in the [component workshop](README.md#building-workshop). Register the address and variants in [oxcomponents.json](tools/oxcomponents.json) and supply the host through [oxcomponents.js](tools/oxcomponents.js). Use the front path for cusps, widths and small openings. The section measures the actual mesh at the marked height. Inspect an oblique for self-shadow, depth and open edges. The path export is centred on the aperture, so subtract its X and Y from elevation coordinates when comparing points.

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

A **bearing** is the rectangular top surface available to carry the next piece. Measure the usable flat area inside the bevel. In [bearings.js](src/architecture/geometry/bearings.js), `bearing({id,x,y,z,width,depth,yaw})` records its centre and orientation in the host frame. Width runs along local x, depth along local z. Angles are in radians.

| Operation | What it does | Height to use next |
| --- | --- | --- |
| `attach(seat,spec)` | Checks the rotated footprint against all four edges, including the requested `inset`. Draws nothing. | `part.y` is the foot. Use `part.y + part.height/2` for a box centre and `part.top` for the next bearing. |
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
| `column overhang` or `column missing support` | Check the full square foot, the return axis and the top level of the supporting box. |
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

Use `--detail-loss` when the same building reads differently across devices. It builds both workshop profiles from one generation. The requested profile supplies the board. The other supplies geometry without another image pass. Combine with `--physical` to ask whether a retained fitting still has a support on the requested profile.

```sh
./oxford component exeter/chamber-window --detail-loss --touch --views front,oblique --session lights
./oxford sheet merton/mob --part east-desk --views front,oblique --detail-loss --touch --session desks
./oxford sheet merton/mob --part east-desk --views front,oblique --session desks
```

The two Merton sheets show the same library dormer on touch and desktop. Follow each return light and the rounded stones above it. Compare the full silhouette against the photograph. A parent range can shed small fittings while the oriel retains every light.

The [geometry walker](tools/oxmembers.js) reads original, unlit instance buffers and slices of merged relief. It restores the measured joinery offsets and transforms triangle vertices into survey metres. The [comparison](tools/oxdetail.py) matches occurrences, including repeated copies, by owner, profile and positioned geometry rounded to millimetres. Batches may have different names, packing and order. The display distance belongs to the individual instance's band.

- **No matching geometry on touch** means no exact occurrence or unique, geometrically similar alternative survived. Compare the largest examples first. A different construction or a change of part ID can still yield both a missing member and a `touchOnly` occurrence.
- **Shorter touch range** means the member survives nearby. Read `desktopRange_m` and `touchRange_m` against the viewing distance. Null means no finite cutoff. Changes still visible at 800 m or more go to `detailLoss.variations` and `summary.distantRange`. They cannot explain a missing latch at arm's length.
- **Simplified on touch** in `variations` means fewer triangles at the same address, as at the Corpus cloister vault or Worcester chapel columns. A denser equivalent counts as `retessellated`. For custom meshes with at least 16 triangles, different triangle counts and the same profile, check centre and spans within 2 mm, area within 3%, summed unsigned projection differences within 4% of surface area, and surface centroid within 3 mm or 0.5% of each span, whichever is greater. This estimate can miss local cuts. Inspect the opening itself.
- `summary.matched` includes these equivalents and members with changed ranges. `matched + missing` counts desktop occurrences. `matched + touchOnly` counts touch occurrences. Each finding groups repeated occurrences by address, profile and ranges. `count`, `triangles` and `touchTriangles` cover the group. `at`, `level` and `span_mm` describe a large example. Check both ends of a repeated run.
- Prefer a tagged part. `inferred` means the centre fitted just one range envelope with a 0.6 m margin. `inferredPart` means it fell within a single declared fitting on that elevation. Resolve ambiguities against the named source and view. Unassigned members can still affect contacts and occlusion but cannot reliably be charged to one building.

#### Keep a small support with its assembly

Use [retain](src/core/placement.js) on the smallest frame containing the connected solids. At [Old Hall](src/colleges/ladyMargaretOldHall.js), the shaft, necking, capital and abacus must meet below the porch arch. At [St Hugh’s](src/colleges/stHughsGarden.js) the handrail needs the slender bars socketed in the steps. Preserve the observed sections and materials.

```js
import {retain} from '../core/placement.js'

const guard=retain(f,'stone-flight')
rail(guard,left,.08,left,1.45,landing)
rail(guard,left,1.45,head,1.45,landing)
```

Use the registered part ID where available. A name alone tags the geometry without registering a camera. The derived frame keeps `box`, `beam`, `ball`, `cyl` and `gable` members through touch trimming, including primitives in nested faces. Their minimum distance defaults to 185 m. A longer existing band survives. For a longer sightline pass the required band in metres as the third argument (380, 800, 1600, 3200 or 6400). This keeps the small pieces out of the compiler’s fine stream without a draw per assembly. Leave incidental detail on the ordinary frame.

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

Use [repeatRelief](src/architecture/nearby.js) for repeated moulding geometry with one pattern per distance band. The [Christ Church Library](src/colleges/houseCourts.js) shares its order across eight placements with a reduced distant profile.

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

For new sites, start with [survey and inspection](AGENTS.md#survey-and-iterate-with-the-agent-cli). The [workshop](tools/oxdevelop.js) covers registered builders. For a site outside it, use [city rendering](README.md#measured-frontages). For a shared street, follow [the plot assignment rules](AGENTS.md#assign-and-build-complete-plots) and use the same reference and bounds throughout. Run [the area check](README.md#area-checks) once across the joined work. A footprint score cannot detect a window fault.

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
