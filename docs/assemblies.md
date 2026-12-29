# From sections to the complete building

[Modelling guide](../MODELLING.md) · [Workshop](workshop.md)

[Join the assemblies](#join-the-assemblies) · [Construction reference](#construction-reference)

## Join the assemblies

The examples below are excerpts for use inside a builder. `f` is the local frame, `stone` and `trim` are site materials, and dimensions are in metres. Use the linked modules for imports and the surrounding declarations.

Start with the part that carries the others. On a portico, the landing fixes the column feet, the soffit fixes the tops, and the wall and stair positions fix the depth. Derive the remaining coordinates from those measurements. Keep an independent measurement as a check, for example the photographed clearance between the outer plinth and the edge of the landing.

### Share levels and bay axes

Use [datums](../src/architecture/geometry/datums.js) for common heights. Each entry is a height, a `[name, offset]` pair or a function of the level lookup. [Examination Schools](../src/university/schoolsLevels.js) shares window heads, cornice, eaves, pitch, chimney and porch bearings. Keep independent observations separate, such as a chimney cap measured from the parapet.

Use [elevationGrid](../src/architecture/elevationGrid.js) to schedule rows across equal bays with `count` or measured bays with `widths`. Replace an individual cell with an emitter in `overrides` or omit it with `null`. Cell IDs such as `lower-5` count from one, looking at the outside. For a bow or a folding wall use [arcBays or bayRange](../src/architecture/masonry/bayRange.js) to share the corner bisectors between neighbouring panels.

### Join solid cores across ranges

Use [masonryAssembly](../src/architecture/geometry/assembly.js) for penetrating towers, stepped wings and shared walls. Give each core its original survey frame and one unique ID. The first contributor owns any coincident exterior. Use `cut` to remove a volume and supply the reveal finish, or `trim` to keep the intersection. All operations use the same argument order.

```js
const cores=masonryAssembly(range)
cores.add('range',range,block(0,-4,24,8,-1,10),wall)
cores.add('tower',tower,block(0,0,5,5,-1,19),wall)
cores.cut('passage',tower,block(0,0,2.8,12,-1.2,3.7),dress)
cores.finish()
```

[Solid constructors](../src/architecture/geometry/solids.js) accept an [x,z] plan with two levels, matching 3D rings or a swept section. Omit the repeated endpoint on closed rings. Keep sections simple and avoid self-intersections. `boundary` reports open edges, inconsistent winding and disconnected vertex fans. A point contact cannot carry a join. `finish()` checks the shell before emitting the surviving faces. Keep opening cuts, facing skins, walk obstacles and footprints explicit. See the [twin towers](../src/colleges/allSoulsTowers.js) and the common course around the [garden ranges](../src/colleges/allSoulsEast.js).

For a skew four-sided range, pass [quadRange](../src/architecture/masonry/quadRange.js) four survey corners clockwise, starting at the left of the principal elevation as seen from outside. The returned `front`, `right`, `rear` and `left` carry their own bearings. The `plan` is local to `s`. Give both wings the same `assembly` and mark the shared edges in `party` by zero-based index to omit their facing skins. Finish the assembly once. In [Hertford Old Quad](../src/colleges/radcliffeHertford.js) the street and court roofs drain towards a common valley between converging walls.

### Bridge an open lane

Set the origin of [galleryBridge](../src/architecture/masonry/galleryBridge.js) halfway between the two wall bearings. Local x runs along the crossing. Measure `span` between the bearings, `seat` beyond each bearing, `crown` above the datum and `rise` from the spring to the crown. The roof schedule runs from negative to positive x, including both seats. Set the level landing by its half-width and give the stair fall as drop per metre. Each light needs its own closed contour and glazing recipe. Keep the roadway free of ground footprints and collision boxes under the arch.

Compare [Hertford Bridge](../src/colleges/hertfordBridge.js) with both hosts using `./oxford sheet hertford/bridge --context --elevation west --views elevation,left,roof --touch`. Repeat on the east. Check the end lights against the receiving windows and the arch ring against the wall courses. Probe along the street under the soffit. Stair geometry inside a gallery does not establish a walking route upstairs.

### Carry an arch through the wall

On a measured skin, `f.aperture({x,width,top})` cuts down to the wall base. Supply `base` for a raised sill. The cut also stops courses. Set `part` to the ID of a profiled surround to use its outer contour as the stop. [Facade](../src/core/facade.js) snaps edges within 0.0000001 m of the boundary. A rejected cut leaves the wall intact. Inspect the requested dimensions and host bounds in `rejectedCuts` on the surveyed elevation.

- Give a [pointed portal](../src/architecture/portal.js) `cut:true` and the opposite elevation as `rear`. It cuts the two skins at opposite stations and returns the sampled head. Leave the full width clear in the structural core.
- For the [Muniment stair](../src/colleges/newCollegeWest.js), `continued:true` omits the exit surround. Pass the returned mouth to [vaultedStair](../src/architecture/masonry/vaultedStair.js). Measure rib distances and the back wall from the entrance plane, positive inwards. The rake begins behind the throat and levels at `count*going`. Check the treads and rib seats with `./oxford sheet new-college/muniment --elevation porch --part stair-vault --views vertical,transverse --cut-z -3.43`. Stairs inside a blocked host remain scenery.
- For a segmental or semicircular head use [jointedPassage](../src/architecture/masonry/jointedPassage.js). Set the clear width, spring and rise once. Give the courses, band and joint dimensions in `ring`. The lining uses the actual voussoir bed stations. Compare both [Woodstock](../src/colleges/somervilleEntrance.js) and [Walton](../src/colleges/somervilleWaltonGate.js).
- For a short link against existing cross walls, [abuttingPassage](../src/architecture/mitredRange.js) takes four successive ridge points. `from` and `to` are the two junctions. `previous` and `next` fix the end wall normals. Register its outline and use its paired skins in the same frame as the opening. Check both outside arrises in plan.

### Plan a vaulted walk

Use [cloister](../src/architecture/masonry/cloister.js) for a straight arcade against a wall. For a turn or crossing, give `vaultedWalk` increasing `xs` and `zs` at the clear bay boundaries. Each run joins two inclusive bay indices along one axis. A three-by-three grid with `runs:[{from:[0,1],to:[2,1]},{from:[1,0],to:[1,2]}]` gives five bays including one crossing. Rotate the host frame to the surveyed bearing.

Supply `spring` as a height or a function of x and z. Return `arcade`, `wall`, `threshold` or `open` from `edge({cell,k})`. Side zero faces positive z and side one positive x. A wall edge adds responds against existing masonry. The paving and threshold materials paint the terrain. Select a drain by corner and give its pipe path in pier coordinates. Check the springing from below and probe the actual route through both ends.

At a re-entrant turn the two arcades share one pier outside the clear bay. Each arch starts half a pier beyond the outer leaf. Read the returned `arcs` for actual clear limits `l,r` relative to each bay centre. [Corpus](../src/colleges/corpusChapel.js) projects the gallery jamb onto the adjoining walk to place the respond and carries one mitred course round the elbow.

### Seat a column or statue

A **bearing** is the flat surface available to carry the next piece. Measure the usable area inside the bevel. In [bearings.js](../src/architecture/geometry/bearings.js), use `bearing({id,x,y,z,width,depth,yaw})` for a rectangle or supply a convex `plan` in place of `width` and `depth`. Width runs along local x, depth along local z. Angles are in radians.

| Operation | What it does | Height to use next |
| --- | --- | --- |
| `attach(seat,spec)` | Checks the rotated footprint against every edge, including the requested `inset`. Draws nothing. | `part.y` is the foot. Use `part.y + part.height/2` for a box centre and `part.top` for the next bearing. |
| `bedBlock(f,seat,spec,material)` | Performs the same check and draws the block. | The return value is already the top bearing. |
| `rebase(seat,from,to)` | Expresses a bearing in another frame while preserving its survey position and orientation. | Use the returned bearing directly in `to`. |

In `spec`, `x`, `z` and `yaw` are **relative to the seat**. The result is in the host frame. `clearance` is the smallest remaining edge margin in metres. If the fit fails, check the measured axis, foot dimensions and available bed before changing the support.

The [Blenheim parapet](../src/districts/north/blenheimPalace.js) takes each seat from `stoneBalustrade`’s `pierFitting(f,seat,index)` callback. The example shows one pose on a cap wide enough for the socle. The socle is the small stone block beneath the figure.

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

Use [classicalOrder](../src/architecture/classical/completeOrder.js) for a group of columns sharing support and head levels. Use `columnRow` when the support is already built. Read the [north and south porticoes](../src/districts/north/blenheimOrder.js) alongside the [garden breakfront](../src/districts/north/blenheimGarden.js).

1. Give `ground`, `base` and `bearing` as **levels** in the same frame. The support occupies `ground` to `base`. The order, including plinth and capital, occupies `base` to `bearing`. At the north portico these levels are −0.29, 2.65 and 16.56 m.
2. Choose exactly one support. A `podium` spans from z = 0 to `podium.depth`, centred on x = 0. A `pedestal` gives each axis its own support. Use `margin` for the extra bed around the foot.
3. Group identical columns into `rows`. Each row has a `radius` and `places` of the form `{x,z}`. A place with `pair` produces two axes at `x ± pair/2`. Use `pilaster:true` for square members. Check the half-width of the square foot with `plinthRadius(radius)`, including at the back of the return.
4. Supply `entablature` to carry the architrave around the outer axes. For a different route give `entablature.plan` as ordered `[x,z]` stations. Check the soffit from below and the outermost plinth from the side.

### Carry a profile around a corner

For one face use `f.moulding`. For several, pass the **measured elevations** to [perimeter](../src/architecture/geometry/perimeter.js) in walking order, each read left to right from outside. It intersects consecutive wall planes and computes the mitre at each turn. A wall skin can stop short of that intersection.

The [central block](../src/districts/north/blenheimPalace.js) has two courses on the same four walls. Both follow the garden projections. Only the lower course turns around the north piers. Here `beams` and `around` are the respective lists of projecting parts. The [course helpers](../src/districts/north/blenheimOrder.js) supply the sections.

```js
const rear = {face:garden, around:beams}
cornice(perimeter([rear, east, court, west]), eaves)
ledge(perimeter([rear, east, {face:court, around}, west]), 15.991)
```

- Call `belt.moulding({y,profile,colour})` on the returned perimeter. Measure `y` from the **first** face’s datum. Supply `profile` as ordered `[projection,height]` offsets in metres. The same section passes through every turn.
- For a partial run use `perimeter(faces,{closed:false})`. Set `from` on the first entry and `to` on the last for measured free ends. Use the local x of each face.
- Use `around:['pier']` to follow a projection and `stopAt:['gate']` to interrupt the course. The names refer to parts on that face. Give a pier `x`, `width` and either `projection` or centre `z` and `depth`. Centre `y` and `height` restrict it to the courses it crosses. Openings, door leaves and passages already interrupt the run. `clearance:.02` adds 20 mm at each stop.
- `f.course` and `f.moulding` share `f.courseStops(bottom,top)`. For a bespoke surround give the part a `courseContour` of ordered `[x,y]` pairs, x relative to the part centre and y above the elevation datum. Include the outside arris of the jamb, impost and head. A projecting stage on a parallel elevation can stop the backing course with `f.abut(stage,{base,top})`, as on [Wadham Hall](../src/colleges/wadhamEast.js).
- [Junctions](../src/architecture/geometry/junctions.js) resolve after registration. Check the outer lip and the deepest recess at the corner. If a short return folds back on itself, compare its length with the projection of the section and the angles at both ends.

### Join hoods and consoles

Give each physical corner one owner. At the [Blenheim belfry](../src/districts/north/blenheimCourts.js), the bell stage and the narrower lantern each have their own perimeter. Use the [corner builders](../src/architecture/masonry/corners.js) as follows.

| Shape | Construction | What to inspect |
| --- | --- | --- |
| Quoin or projecting corner stone | Call `cornerBlock(joint,spec)` once per entry in `belt.corners`. `y` is the block centre. | Both faces meet on the same arris. |
| Sloping console | Call `cornerConsole(joint,spec)` with a `ramp` of `[distance,height]` pairs along the corner bisector, a `base`, `back`, `toe` and `width`. | From above, a single console reaches the upper stage. Two independent diagonal braces would cross. |
| Arched hoods meeting around a tower | Pass the whole closed belt to `intersectingHoods`. The section pairs are `[d,z]`. The callback `height(t,d,z)` returns the level at fraction `t` across a face, section offset `d` and projection `z`. | Follow the curved soffit and every moulding into the valley. Look for exposed caps from below. |

### Pose figures and place attributes

Use [posedStatue or seatedStatue](../src/architecture/ornament/figureRelief.js) for freestanding human figures. Use `figureRelief` for figures carved into a panel. Preserve the source’s stance, gaze and handedness. Mark uncertain attributes and hidden limbs as inferred.

- **Standing.** `y` is the foot level. `height` is the full stature in metres. Give both hand targets in the unscaled 1.73 m body frame. The returned `hands` are in the host frame. Start a staff or trident at its grip and check the other end against the stone.
- **Seated.** `y` is the underside of the pelvis. Keep `height` as standing stature. Supply two `legs` with `thigh` angles above horizontal and `shin` angles forward from vertical. The robe follows the knees and ankles. Inspect both feet and the hem in profile.
- **Headwear.** Use `onHead(point)` to follow head turn and nod. Use `onPanel(point)` for a point fixed to the body. At the [north pediment](../src/districts/north/blenheimArms.js), Britannia’s helmet follows her head and each seated figure takes its level from `rake(x)` on the upper fillet.

Use [armorialShield or cartouche](../src/architecture/ornament/heraldry.js) for a divided field, charges, mantling and crest. Keep bespoke charges in the site module. Mark inferred tinctures separately from observed outlines. For a robed figure, use `drapedStatue` with the stance, step, bend and twist of the pose. Place a crown, helmet or mitre with `headwear` on the returned head frame. Check the hem against the pedestal and the back of the headdress against the niche.

### Fit the roof inside the parapet

Look along the eaves from under the nearest bay. A slate has an exposed nose over an undercourse. The half-round trough must catch its drips. Follow an iron behind the fascia, then the fall pipe through its socket to the open shoe above the paving. The [eaves profiles](../src/architecture/roofs/cover.js) draw jointed strips and the [rainwater fittings](../src/architecture/roofs/eavesIron.js) take their levels from the lip and local ground.

For individually laid slates, use `reliefColour(tint,'cutSlate')` on the pieces. Keep `slate` for an uninterrupted roof field with procedural courses. A [canted bay](../src/architecture/roofs/bayEaves.js) uses `bayDeck` underneath. Pass the same `y`, `out` and `ridge` to `bayEaves` in the bay’s local frame. The two short pitches need stepped flashings at the wall. Check their outer edges from above. A constant fold angle along a sloping chase can disappear and reappear through each course.

For two unequal gables that share a continuous slope, pass `...roofField([frontLeft,frontRight,rearRight,rearLeft])` in the `faces` array of [roofPlanes](../src/architecture/roofs/roofPlanes.js). List the corners in perimeter order. The generator runs from corner 0 to 2, or from 1 to 3 with `{diagonal:1}`. The two facets belong to one field through clipping, so the internal diagonal receives no flashing. Use separate fields for a real change of pitch.

Inspect the [St Hugh’s cross-gables](../src/colleges/stHughsRoof.js) from above and along the street. Look for a continuous lead valley against the raised stair head and separate aprons returning around the stacks. The returned `joints` carry endpoints and a `kind` of `ridge`, `hip` or `valley`. A `seams(joint)` predicate can suppress a specific lead profile while preserving the joint in the result. The default draws all three.

Use [leadRoof](../src/architecture/roofs/leadRoof.js) when the parapet, drainage and roof share a wall head. Read [wingRoof](../src/districts/north/blenheimSides.js) for a flat deck and [hallRoof](../src/districts/north/blenheimHall.js) for pitched work.

1. Supply a clockwise convex `support` polygon in local `[x,z]` metres, without repeating the first point. `roofFootprint` supplies this order for a rectangle. Entry `edges[i]` runs from vertex `i` to the next vertex, including the closing edge.
2. Set `depth` for the parapet and `gutter` for the channel. `roofMargins` offsets the support by depth to get `inside`, then by gutter width to get `eaves`. Use `parapet(frame,{length,y,depth,index})` to build the actual stonework. A reserved strip alone leaves it empty.
3. For flat work, pass the cut returned by `ridgeLight(f,spec)` in `openings` alongside the chimney footprints. Set `deckThickness` where the underside or cut edge shows. Remove any uncut backing slab spanning the holes.
4. For pitched work, derive the roof planes from `eaves` inside `cover` and return `{wings,faces}`. A pitched light in `lights` names its `wing` and `facet` by index. Check the cut, upstand and flashing on that slope.
5. Inspect the narrowest gap in plan and in section. Measure to the chimney’s broad **foot**. At Blenheim the 391 mm gap between each stack foot and lantern curb allows for both aprons. This dimension belongs to these wings.

For a [gable dormer](../src/architecture/roofs/assembly.js) specify the number of `lights`, the `headRise` above the spring and the optional `transom` height above the dormer base. Hart Hall uses three lights with a flat head. Return the pentagonal fitting mask to the parent roof.

For an irregular roof, give [roofOnPlan](../src/architecture/roofs/planRoof.js) one clockwise simple perimeter in local [x,z]. Combine adjacent collinear segments first. Edge i begins at vertex i. Supply `pitch` as rise per metre of run, `Infinity` for a gable and `eaves` for a different starting level. Inspect `skeleton.arcs` and the vertical closures at unequal levels. Specify parapet depth, gutter width and outlet stations measured from the edge midpoint. Keep enough room for the inset eaves. Use convex fitting masks for `openings` and specify `clearance` in metres. Resolve a failing clearance against the evidence before moving a stack. Use `abutments` for cuts against standing masonry.

### Join terraces, stairs and turf

Set out each [groundSection](../src/architecture/circulation/groundSection.js) in the host’s local plan. Place `x,z` on the upper landing and give the signed `run` along Z, the tread `count` and a `halfWidth` in metres or a function of descent from 0 to 1. For a quarter-turn set `fan` to the radius of the upper landing and place the origin at the centre of the arc. The fan sweeps from −X towards +Z.

- A straight flight uses `masonry(frame,top,foot,{base,wall,stone})`. The top of each cap is the walking plane. Put the base below the foot. A fan uses `sweep(surface,stone,top,foot,segments)` for its treads, risers and retaining faces.
- Share `station(t)`, `edge(t)` and `at(x,z)` with the terrain bed, turf strips and coping. Sample the lower lawn after grading. `level(x,z,top,foot,margin)` uses the same tread fractions, returning `undefined` outside the flight. Use `first:1,last:4` for three intermediate treads between two landings.
- At [Worcester](../src/colleges/worcesterLevels.js) the Main Quad surface takes precedence over the coarse terrain. The hanging garden also has a passage **under** its lawn. The flight’s `obstacle(frame)` stops the lower route short of the masonry and leaves the first riser accessible. Carry the previous foot height across each step to distinguish the garden from its undercroft. Keep the layout available when a compiled district supplies the meshes.
- Probe from level ground, up the flight, over the lower route and back. Probe the passage separately. A clear centreline alone misses a step through a shoulder or a sudden drop at the edge of a bank.

### Build a walkable monumental stair

Share one [monumentalPlan](../src/architecture/circulation/approach.js) between [monumentalStair](../src/architecture/circulation/monumental.js) and the site’s walking surface. At the [north approach](../src/districts/north/blenheimPalace.js), the portico podium supplies the upper landing. Its depth is the distance from the wall at 12.15 m to the stair head at 6.10 m in the palace plan. The stair frame starts at the outer edge of that landing.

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

## Construction reference

| Workshop under `architecture/` | Construction |
| --- | --- |
| `junction`, `pier-stages` | Use `runMoulding` for a stopped return or a jamb and rake. Give `changingCourse` a section at each rail station. Use `matched` for corresponding vertices. A [compound pier](../src/architecture/masonry/compoundPier.js) accepts successive plans and interpolates the rail for each course. Use `free` for a detached pier. |
| `window-registers` | [registerWindow](../src/architecture/windows/registers.js) uses groups of lights, relative widths, absolute row heads and individual cell treatments. Give adjacent groups different transoms but a common head. Check pierced spandrels, opening casements, guards and shutter clearance in section. |
| `column`, `capital` | Shaft `profile` pairs are height fractions and relative radii. `trace` pairs are absolute heights and radii in metres. Use `sections`, `drums`, `engaged` and `cable` for compound shafts. Trace the bell and abacus independently. |
| `portico` | Set the column and return centres, risers, landing and overhead bearing. The arched variant shares [porchArch and porchSteps](../src/architecture/classical/portico.js) with the Schools. Connect `approach.floor(x,z)` to the walking surface in the same local coordinates. |
| `roof-assembly`, `staged-lantern` | Pass the stack, dormer or tower plan to `roofPlanes` as an opening. Specify apron and upstand at the cut. Set a pair of hip insets for unequal ends. Give each [tower stage](../src/architecture/roofs/tower.js) an absolute sill, top, radius to flats and open, blind or glazed faces. |
| `sunk-relief`, `materials` | Use successive contours with holes for undercuts and a depth grid for a continuous surface. Check overlapping leaves, the posed reader and book from the side. Rotate the material study return to check the nearby reflection. |
| `vault`, `ceiling` | Use `crossWidth`, `crossRise` and `crossZ` for intersecting barrels. Check pendentives or squinches at a square crossing. Inspect the reflected plan of rib and fan bays. Set out the hammerbeams, braces, ties and rafters by bay. |

### Draw a curved opening

Keep [sketch](../src/architecture/geometry/sketch.js) edges in local metres until the last cut. Import the planar `line`, `through` and `offset` from `sketch.js` here. The functions with those names in `settingOut.js` work on different objects. A path is a list of joined lines and circular arcs. Give `arc` a centre, radius, start angle and signed sweep in radians, or use `through(a,b,c)` for three picked points. A positive offset lies to the left of travel. For the [Blenheim fanlights](../src/districts/north/blenheimWindows.js), the diameter is the top of the sash.

```js
const head = arc([0,0], .75, 0, Math.PI)
const inner = offset(head, .435)
const ray = line(point(inner,.25), point(head,.25))
const fan = [head, line(head.b,head.a)]
const corners = [[-.75,0],[.75,0],[.75,.75],[-.75,.75]]
const frame = corners.map((p,i) => line(p,corners[(i+1)%4]))
const cheeks = combine([frame], [fan], 'difference')
for (const path of cheeks) trace.plane(stone, 0, sample(path,.001))
```

`point` and `trim(edge,from,to)` use fractions of travel. `intersections(a,b)` returns points on both finite edges. Use `tangencies(point,arc)` to set out a tangent or `fillet(first,second,radius)` to round two joined lines. Supply each operand of `combine` as a list of simple closed paths with even-odd fill. For `union`, `intersection` or `difference` with nested boundaries, use `regions(result)` to group each outline with its holes. Sample the reveal and glazing at the same split points and chord tolerance. For the fan above, split the head at the crown with `trim(head,0,.5)` and `trim(head,.5,1)`.

### Sweep, loft and turn a section

Match the error to the edge you are drawing. A 6 mm chord error can erase a 5 mm quirk. [arcSteps](../src/architecture/geometry/curves.js) takes radius, angle in radians and maximum chord error in metres. [archPath](../src/architecture/profiles.js) samples each half and includes the apex. Split at `(path.length - 1) / 2` before adding jambs. For two corresponding bevels, pass both the same half count, chosen on the larger arch. The apex must stay a shared point even when the tolerance changes.

For an ogee or cusp, use `cubicPath(start, [[control1, control2, end], …], tolerance)`. Split at each sharp re-entrant point. The [light at Exeter](../src/colleges/exeterWindows.js) samples one side of a master outline, mirrors it and reuses the same stations through the depth of the stone. Its tolerance uses coordinates of the master outline. Check the error at the largest final scale.

[Surface builders](../src/architecture/geometry/surfaces.js) take rails and rings of `[x,y,z]` points. Omit the duplicate end of a closed ring. In `sweep`, `loop` closes the rail and `closed` closes the section. Keep mitres at plan corners, use `caps` for exposed ends and vary `scale` and `twist` along a rail. Use `loft` between measured rings with the same winding and starting corner. For a turned piece, `revolve` reads **[height, radius]** pairs and `creases` identifies sharp profile stations.

For a straight or returning course, trace **[projection, height]** in section, from bottom to top. [Profile](../src/architecture/geometry/moulding.js) offsets are relative to the previous point. A course running left to right projects towards +z. This example turns a lip around two returns in the local frame.

```js
const lip = profile(-.06,0).projection(.22).drip(.04,.012)
  .fillet(.04).ovolo(.05,.05).weather(.31,.05)
course(f,stone,[[-1,2,-.24],[-1,2,0],[1,2,0],[1,2,-.24]],lip.points)
```

### Choose a specialist component

| Construction | Inputs to keep together |
| --- | --- |
| [Orders](../src/architecture/classical/orders.js) and [classical work](../src/architecture/classical/portico.js) | Fit the plinth, shaft trace or entasis, flutes, capital and abacus to the measured bed levels. Set out a portico by column centres and returns, then check the entablature, pediment, roof and coffer soffit together. Carry sills round the actual bay path. |
| [Vaults](../src/architecture/gothic/vaults.js) and [Gothic assemblies](../src/architecture/gothic/stonework.js) | Trace a reflected plan about the bay centre. Supply extra ribs as `paths` of [x,z] pairs and `bosses` at their intersections on a fan. Inspect the springing, pendant, corner transition, pier or buttress together. Check the back of each canopy and the void through a gateway. |
| [Curved walls](../src/architecture/masonry/curvedRange.js), [deep openings](../src/architecture/masonry/deepOpening.js) and [masonry](../src/architecture/masonry/jointedStone.js) | Use plan stations, inner face and crown for a tapering wall. Measure each opening contour at its own depth. Fit the glass, seat and shutters inside the reveal. Use coarse, medium or fine stone beds for mass, joints or chamfered arrises. |
| [Leaded glass](../src/architecture/craft/leaded.js) | Use `stoneTrace(glassFaces(f,range)).plane(tint,z,contour)` for reflective sheets and `leadedGlass(map)` for painted meshes with vertex tints. Keep the leadwork separate. Check the reflected sky and approximate opposite frontage from below and obliquely, then inspect the transmitted colours at night. |
| [Roof planes](../src/architecture/roofs/roofPlanes.js), [crowns](../src/architecture/roofs/crowns.js) and [rainwater](../src/architecture/roofs/rainwater.js) | Intersect pitched wings in plan, cut the turret opening and follow hips and valleys to the eaves. Check dome shells, drum and lantern in section. Follow the water from flashings and gutters to outlets and pipe offsets. |
| [Stairs and rails](../src/architecture/circulation/stairs.js) | Derive the soffit, landing, nosings and handrail from one flight. The returned walk polygons, edges and clearance query are local. Connect accessible flights to the site's walking surfaces and check clearance in the city. |
| [Timber](../src/architecture/craft/timber.js), [oak](../src/architecture/craft/oak.js) and [iron](../src/architecture/craft/wrought.js) | Set out the truss or jetty before the braces and stops. Check screens, panels, hinges and scrollwork from the reverse as well as the front. |
| [Relief](../src/architecture/ornament/relief.js) and [sculpture](../src/architecture/ornament/sculpture.js) | Measure the ground, highest projection and undercuts independently. Inspect leaves, masks, drapery and figures in raking light and silhouette. |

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

Use [repeatRelief](../src/architecture/nearby.js) for [repeated mouldings, glass and joinery](carving-and-interiors.md#repeat-glazing-and-joinery-at-the-same-distance). The [Christ Church Library](../src/colleges/houseCourts.js) shares its order across eight placements with a reduced distant profile.
