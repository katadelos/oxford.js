# Modelling Oxford, 1897–1914

The test is whether someone could recognise the building from a period photograph, approach it along the pavement and still believe the construction when looking up from the door. A correct footprint establishes position. It tells you little about the view from the street.

For a specific repair, jump to [visible faults](#diagnose-the-visible-fault), [arches and tracery](#pointed-arches-and-tracery), [fan window clashes](#keep-structure-out-of-the-glass), [shopfronts and bays](#bays-doors-and-shopfronts) or [mobile cost](#control-mobile-cost).

## Field checklist

Work through these in order. Fix the first failed check before adding smaller details.

1. **Identify the site.** Establish the street side, neighbours, historic number, date and visible route through the plot. Find the owning module and existing building ID. [Resolve conflicting evidence](#read-the-site).
2. **Name the features that identify this frontage.** Pick two or three things you can point to in a source, such as an unequal pair of gables, a passage under the left bay and a shop that spans two houses. These are the first things to preserve in a refit.
3. **Measure the outline and the empty spaces.** Mark party walls, eaves, ridges, setbacks and passages. Count openings on each floor separately. Locate the door before dividing the shop windows. Check the whole street silhouette.
4. **Build one difficult section first.** Take a [baseline](#review-the-result). Use the [shared builders](#choose-the-builder). Take one bay from pavement to roof, including a corner or return. Inspect it front-on, obliquely and from underneath. Repair the defect before repeating the part.
5. **Complete the range.** Follow the source for differences between plots, rear wings, exposed ends, roof junctions and entrances. Preserve documented repetition. Random shifts, tints and ornaments cannot establish a building's identity.
6. **Check the assembled block.** Use the [review loop](#review-the-result). Check the neighbouring frontage and the mobile view. Correct visible gaps, blocked paths and avoidable costs before calling the model finished.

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

### Lay pavement around a corner

Use [`frontagePavement(street, side, from, to, pairs)`](src/survey/streetProfile.js) when the threshold and kerb follow different bends. Pick two existing stations on a `profiledStreet` and choose `'left'` or `'right'` looking along it. Supply `[threshold, kerb]` pairs in that order along the street, with each point in survey metres. The run replaces the automatic flags and walking line on that side.

Use `null` for an entire first or last pair to meet the street profile. Inside the run, `[null, kerb]` interpolates the threshold along a straight frontage and `[threshold, null]` keeps the kerb straight. At a junction, share one end pair between streets. [Carfax](src/survey/marketSurvey.js) takes its thresholds from the same points as the bank.

## Diagnose the visible fault

| Reject this result | Repair it here | Check it from |
| --- | --- | --- |
| A long box with a decorated front and flat ends | Split at actual party walls, changes of bearing, height or setback. Give visible returns, rear wings and courts their own depth. Preserve a genuinely continuous terrace. | Along the street from both ends and over the roofs. |
| Stepped blocks under a ridge, gables like thin signs, stacks floating on slate | Use pitched planes, close the triangular ends, cut [gable openings](src/architecture/gable.js) and seat stacks through the roof. Trace where roof planes meet, drain and end. | Roof and low oblique views. Look behind parapets. |
| A dark rectangle pasted onto masonry, a sill like a shelf, identical glass on every floor | Cut a reveal. Choose the joinery and pane layout from the source. Let the frame supply the sill unless a continuous sill replaces it. | Standing against the wall, looking along the reveals, then at night. |
| An arch made of straight sticks, bright cracks at the joints, bars ending in glass | [Build the head as one assembly](#pointed-arches-and-tracery). Check the spaces enclosed by the stonework. | Front-on at the head, then from below. |
| A window crossed by a coping, diagonal, pediment, band or roof | [Reserve the full opening](#keep-structure-out-of-the-glass) before placing the surrounding work. | Front, back of the parapet and both obliques. |
| A stack of glass boxes with pale floating shelves between floors | [Use one continuous bay](#bays-doors-and-shopfronts) with measured returns, a base, apron between tiers and a cap. | From the foot of the bay and down the pavement. |
| A shop that reads as a sign glued to a wall | Recess the entrance, turn the display into it, support the fascia and put goods behind the plate. | Both oblique entrance views. |
| Pristine flat plaster, wallpaper brick, a dark stripe repeating on every house | Assign [material roles](src/architecture/materials.js), carry the bond across cuts and check the shared finish. Use physical relief for projecting courses and dressings. | Across a party wall, in shade and in grazing light. |
| A passage painted black or an open arch with an invisible wall | Build the occupied cheeks, soffit and floor. Use [`passage`](src/architecture/range.js) or [`gateTower`](src/architecture/stoneRange.js) where the section fits. Split obstacles around the route. | Plan and a path probe through both thresholds. |

**The “Minecraft++” test.** Imagine the model in a single colour. Can you still tell a carved arch from a pitched roof, see where a sash slides, and follow the shop window back to its door? Boxes are useful for solid cores, straight rails and hidden backing. Spend geometry where it changes the silhouette, casts a shadow, reveals thickness or exposes a gap between parts. A plain wall in the photograph can stay plain.

### Pointed arches and tracery

**Reject the window if you can count a few straight lengths around the pointed head, see exposed ends where they meet, or follow a stone mullion up to an arbitrary stop in the dark glass.** A peaked horizontal bar with a rectangular grid below it leaves the head unresolved.

1. Mark the sill, both jambs, spring line where the curve begins, and apex. For `f.opening`, `x,y` centre the full aperture. `height` includes the head. `rise` is in metres. The spring is at `y + height/2 - rise`. Count the tall openings between stone mullions as `lights`. Count the horizontal stone divisions as `bars`. Set `bars:0` if absent.
2. Follow the actual curve. A two-centred pointed head leaves the jambs tangentially and meets at one apex. A deliberate point belongs there. Additional elbows along either side are defects. The inner arch edge, glass boundary, masonry above the curve and moulded surround must agree.
3. Use [`f.opening`](src/architecture/building.js) and the [shared frame](src/core/windowShapes.js). For a custom surround, sweep one profile along the jambs and head with [`section`](src/architecture/profiles.js). Adjacent sections share their mitres. Model visible stone joints across the profile without leaving daylight through it. The beam chain in `range.arch` cannot cut an opening.
4. Trace **the holes** in the photograph. Sketch the tall lights first, then their smaller heads, forks, roundels and lobes. Follow each stone branch from its support to the next rib, ring or inner arch. Preserve open glass between branches. Keep heavy stone, finer glazing bars and lead lines distinct. Leave a documented plain head plain.
5. For multi-light heads choose a matching [tracery pattern](src/architecture/tracery.js) from `y`, `intersecting`, `flowing`, `geometric` or `panel`. For a distinctive design, see `eastHead` in [Balliol](src/colleges/balliol.js). Its `paths` use x from −1 to 1 across the width and y from 0 at the mullion shoulders to 1 at the apex. A roundel is `[centreX, centreY, radiusX, radiusY, foils]`. Verify the joined shapes at the actual aspect ratio.

For a carved panel with distinctive cuts, use [stoneTrace](src/architecture/stoneTrace.js) as in [Exeter’s chamber window](src/colleges/exeterWindows.js). Supply closed lists of local metre pairs without repeating the first point. Triangulate the face once with holes for each opening. Connect matching vertices on successive contours at negative Z to form the angled reveal, step and rebate. Keep the winding and vertex counts consistent. Back a blind foil with stone. Let the glass continue behind open spandrels and check that the timber clears them. Preserve the exceptional attic head separately.

Use the same production function and mounting dimensions in the [component workshop](README.md#building-workshop). Register the address and variants in [oxcomponents.json](tools/oxcomponents.json) and supply the host through [oxcomponents.js](tools/oxcomponents.js). Use the front path for cusps, widths and small openings. The section measures the actual mesh at the marked height. Inspect an oblique for self-shadow, depth and open edges. The path export is centred on the aperture, so subtract its X and Y from elevation coordinates when comparing points.

Inspect this five-light example. Count the lights and the large and small roundels in the elevation. In the close-up, follow the outside moulding through the apex and check where every branch lands. Use the same checks on a touch view after simplifying geometry.

```sh
./oxford sheet balliol/butterfield/chapel --elevation east --part east-window \
  --session modelling-guide --touch --views elevation,entrance -o /tmp/ox-modelling-guide-chapel.png
```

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
- **Corbels and projecting stonework.** Use profiled extrusion as standard for corbels, brackets and moulded oriel bases. Trace the underside in section and sweep it around the plan and returns with [`profiledSupport`](src/architecture/nearby.js). Use [`quarterRoll`](src/architecture/profiles.js) for rounded sections. Keep normals smooth along each curve and split the strips at sharp fillets and mitres. Cap exposed soffits and preserve gaps between separate supports. Stacked boxes lose the curved silhouette. Compare the [paired feet at Meadow Gate](src/colleges/houseOriel.js) with the [divided Meadow oriel](src/colleges/meadowProjection.js). Check from below, obliquely and in section with `./oxford component christ-church/meadow-oriel --variant corbels --views below,oblique,section --touch --session gate`.
- **Read the exceptions.** At [Bocardo Chambers](src/colleges/frewinGate.js), Woodward has one projecting tier with flat windows above. Boswell has two tiers and blind returns. The office door and the public lane are different routes. Copying the first bay across all four gables loses all three distinctions.
- **Doors.** [`f.door`](src/architecture/door.js) measures leaf height up from `sill`. Add `fanHeight` separately. Choose `fanlight:'festoon'` for a rectangular light with radial bars, scallops and glazed corners as at Nos. 16–19 Turl Street. Check the fixed fanlight, hinge side, step and moving leaf. For a sash with a fan head, pass `kind:'fan'` to `f.opening` and include the head in the aperture. Avoid doubling the transom or drawing a second door over the shop entry.
- **Shops.** Use [`f.shop`](src/architecture/shopfront.js). Locate the entrance with `entry` (−1 left, 0 central, 1 right, `'both'` for a central showcase). Check for separate lodgings. Choose `return` from `square`, `splay` or `bow`. Follow the plinth, glass, transom and cornice round that turn. Verify the stock sits on shelves behind the glass.
- **Displays.** Cover the fascia in the close view. Can you distinguish a chemist from a bootmaker by the goods? Give the nearest objects a recognisable outline, such as a bottle shoulder and neck or a boot heel and toe. Group smaller goods into stacks. Use the shared [stock builder](src/architecture/shopStock.js) so the trade reads consistently on both streets.
- **Finish.** Match post thickness and joinery to the evidenced `style` (`paint`, `oak`, `iron` or `stone`). Record conjectural colours and stock. Keep lettering consistent across the same business. Override `font` where the source supports it. Use the [framed blind](src/architecture/shopBlind.js) for canvas. Check its fall, roller, supporting arms, rail, hem and clearance over walkers.

### Masonry and weathering

Use `material('render', tint)` for a stucco wall, `brick` for brickwork, `ashlar` for dressed stone and `rubble` for irregular masonry. Carry the same role through matching returns, gables and the infill above arches. Check for seams where a window cut divides the wall into panels.

Look across several courses. Mortar joints should retain their scale across a narrow pier and a broad wall. Model projecting bands, quoins and coping where shown. Let the [shared finish](src/lighting/masonry.js) supply surface relief and deposits. Check how grime relates to sills, eaves and projections before darkening a whole facade. Avoid a separate mesh per brick or an identical stain on every plot.

### Build from plans and sections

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

### Join the assemblies

Use [datums](src/architecture/geometry/datums.js) for common heights. Each entry is a height, a `[name, offset]` pair or a function of the level lookup. [Examination Schools](src/university/schoolsLevels.js) shares window heads, cornice, eaves, pitch, chimney and porch bearings. Keep independent observations separate, such as a chimney cap measured from the parapet.

| Workshop under `architecture/` | Construction |
| --- | --- |
| `junction`, `pier-stages` | Use `runMoulding` for a stopped return or a jamb and rake. Give `changingCourse` a section at each rail station. Use `matched` for corresponding vertices. A [compound pier](src/architecture/masonry/compoundPier.js) accepts successive plans and interpolates the rail for each course. Use `free` for a detached pier. |
| `window-registers` | [registerWindow](src/architecture/windows/registers.js) uses groups of lights, relative widths, absolute row heads and individual cell treatments. Give adjacent groups different transoms but a common head. Check pierced spandrels, opening casements, guards and shutter clearance in section. |
| `column`, `capital` | Shaft `profile` pairs are height fractions and relative radii. `trace` pairs are absolute heights and radii in metres. Use `sections`, `drums`, `engaged` and `cable` for compound shafts. Trace the bell and abacus independently. |
| `portico` | Set the column and return centres, risers, landing and overhead bearing. The arched variant shares [porchArch and porchSteps](src/architecture/classical/portico.js) with the Schools. Connect `approach.floor(x,z)` to the walking surface in the same local coordinates. |
| `roof-assembly`, `staged-lantern` | Pass the stack, dormer or tower plan to `roofPlanes` as an opening. Specify apron and upstand at the cut. Set a pair of hip insets for unequal ends. Give each [tower stage](src/architecture/roofs/tower.js) an absolute sill, top, radius to flats and open, blind or glazed faces. |
| `sunk-relief`, `materials` | Use successive contours with holes for undercuts and a depth grid for a continuous surface. Check overlapping leaves, the posed reader and book from the side. Rotate the material study return to check the nearby reflection. |
| `vault`, `ceiling` | Use `crossWidth`, `crossRise` and `crossZ` for intersecting barrels. Check pendentives or squinches at a square crossing. Inspect the reflected plan of rib and fan bays. Set out the hammerbeams, braces, ties and rafters by bay. |

Work in local metres. [Surface builders](src/architecture/geometry/surfaces.js) take rails and rings of `[x,y,z]` points. Omit the duplicate end of a closed ring. In `sweep`, `loop` closes the rail and `closed` closes the section. Keep mitres at plan corners, use `caps` for exposed ends and vary `scale` and `twist` along a rail. Use `loft` between measured rings with the same winding and starting corner. For a turned piece, `revolve` reads **[height, radius]** pairs and `creases` identifies sharp profile stations.

For a straight or returning course, trace **[projection, height]** in section, from bottom to top. [Profile](src/architecture/geometry/moulding.js) offsets are relative to the previous point. A course running left to right projects towards +z. For example, with a local frame and a stone colour,

```js
const lip = profile(-.06,0).projection(.22).drip(.04,.012)
  .fillet(.04).ovolo(.05,.05).weather(.31,.05)
course(f,stone,[[-1,2,-.24],[-1,2,0],[1,2,0],[1,2,-.24]],lip.points)
```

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
./oxford component christ-church/library-order --variant capital --views neutral,oblique,vertical --assembled-cost --touch
./oxford sheet christ-church/library --views elevation,distant --touch
```

Change `--cut-y` in metres above the host datum for horizontal cuts and `--cut-x` from the component centre for vertical cuts. Repeat at the shaft, neck and abacus. Construction, radial and reflected drawings export SVG and JSON with the original spatial coordinates. Compare those guides with sections through the finished mesh. The distant view keeps the framing and applies the 800 m visibility and shape choices. Close details can disappear entirely.

Use [repeatRelief](src/architecture/nearby.js) for repeated moulding geometry with one pattern per distance band. The [Christ Church Library](src/colleges/houseCourts.js) shares its order across eight placements with a reduced distant profile. Measure isolated and assembled costs separately. Only registered site components have a host for `--assembled-cost`.

## Review the result

Take a baseline **before editing**. Keep the same ID, elevation, part, views, size, profile and session for the next pass. Give each agent a distinct session. A component sheet includes the geometry count and issues. For example, inspect one sash before and after a change, check the variants together, then check the same aperture within the assembled range.

```sh
./oxford component exeter/chamber-window --session stone --touch
./oxford component exeter/chamber-window --session stone --touch --compare previous
./oxford component exeter/chamber-window --variants --session stone --touch
./oxford sheet exeter/broad/west --part room-0-0 --views front,oblique --session stone --touch
```

For a detail without a recipe, start with the focused building sheet. Use `cost --building ID` for numeric envelope review. Add `--context` for a change to a join. On layout edits use `iterate` on fixed bounds. Run the assembled camera costs once the group is ready.

For new sites, start with [survey and inspection](AGENTS.md#survey-and-iterate-with-the-agent-cli). The [workshop](tools/oxdevelop.js) covers registered builders. For a site outside it, use [city rendering](README.md#measured-frontages) and named camera costs. For a shared street, follow [the plot assignment rules](AGENTS.md#assign-and-build-complete-plots) and use the same reference and bounds throughout. Run [the area check](README.md#area-checks) once across the joined work. A footprint score cannot detect a window fault.

| View | Ask before moving on |
| --- | --- |
| Elevation beside the source | Do roof breaks, solid piers, sill levels, light counts and asymmetries match? Can you account for every entrance? |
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

### Control mobile cost

1. **Find the cause.** Compare `calls`, `triangles` and `single` per camera. Inspect `extraCalls` and `extraTriangles` at the worst view. A street-wide improvement can hide a regression at the door. Building `sharedCalls` may be counted by several buildings. Never sum them across plots.
2. **Remove hidden work first.** Check for the old facade behind a replacement, duplicate glass, buried sides of mouldings and overlapping roof cores. Preserve surfaces visible through entrances, from above or after a door opens. Keep the collision footprint even when an unseen face goes.
3. **Share repeated work.** Reuse window shapes, pane grids and material roles. For custom opaque relief, [`mouldings(f)`](src/architecture/nearby.js) batches nearby sweeps. Avoid unique materials, ranges and meshes per bar, tile or dentil. Keep the main silhouette when simplifying small bevels at distance.
4. **Repeat the comparison.** Recheck the worst view and a neighbour on touch and desktop. Report any remaining increase and its visible benefit. [Scene cost](README.md#estimate-scene-cost) estimates static submissions. Only device timings support a frame-rate claim.

## Example assignments

**Area work.** Give every plot owner the same claim name and date. The area owner shares the registered crop and the before measurements. Assign a named person to each junction, shared roof or road that crosses the boundary.

> Take the Blue Pig island in `greenFront.js`, including its court and the Gloucester Street returns. Use the `green` claim for 1900. Check the PH footprint in fig. 10 and Honey's description in Oxford Drinker 129, p. 24. Preserve the two west doors, dormer and stained-glass pig. Trace the opening between the pub and cottages before building the upper floors. Keep the route from (85, 69.6) to (89.6, 69.3) clear. If the street cuts the plot, send the conflict coordinates to the road owner. Check the first complete corner with `./oxford cost --claim green --building gloucester-green/blue-pig --touch --session island`. Return the changed IDs, your uncertain dimensions and the shared endpoints.

**Single-building repair.** Limit the evidence and checks to the affected parts and their neighbours.

> Refit the attic of `high-street/2-3` in `salterBank.js`. Check the 1909 model against the sources named there. Preserve the shopfronts, lower windows and street alignment. Resolve both fan window clashes and the breaks in the curved coping. Check the left and right openings close up, the roof from behind and the silhouette from Carfax. Compare touch costs with the starting revision. Leave unrelated work alone.

In the handoff, identify the building and chosen date, which sources and views you actually examined, what changed, what remains inferred, and the largest per-view cost change. Flag unresolved defects or checks you could not perform. Keep temporary views outside the repository.
