# Carving, galleries and interiors

[Modelling guide](../MODELLING.md) · [Workshop](workshop.md)

[Set out a shaft with different carving above and below a bed](#set-out-a-shaft-with-different-carving-above-and-below-a-bed) · [Fit a rectangular foot on a polygonal bearing](#fit-a-rectangular-foot-on-a-polygonal-bearing) · [Repeat glazing and joinery at the same distance](#repeat-glazing-and-joinery-at-the-same-distance) · [Carry painted ornament round a brace](#carry-painted-ornament-round-a-brace) · [Stop sheet rolls at hips, valleys and openings](#stop-sheet-rolls-at-hips-valleys-and-openings) · [Fit radial boards, a nosing and a winding stair](#fit-radial-boards-a-nosing-and-a-winding-stair) · [Inspect the three assemblies](#inspect-the-three-assemblies)

## Set out a shaft with different carving above and below a bed

Start with the level where one finish gives way to the next. The [Tower of Five Orders](../src/university/fiveOrdersColumns.js) has a diaper of sunken hexagons below sixteen stopped flutes. The Old Bodleian Conservation Plan (2013, p. 53) gives the Doric diaper two fifths of the shaft. The model uses an estimated 0.318 for the higher orders. Measure the fraction between the top of the base and the neck, excluding the plinth and capital.

In [shaft.js](../src/architecture/classical/shaft.js), the taper and entasis run through every section. Set the angular detail independently. Only the bed between sections has to match on both sides. A flute keeps its two edges there and dies back to the plain surface. The lower courses can use a much simpler ring.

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

For a bespoke loft, [patch](../src/architecture/nearby.js) accepts `draw(colour,rows,{stations,wrap})`. Supply one strictly increasing station list per row with the same start and end values for every list. Open rows need one station per vertex. A wrapped ring omits its duplicate last vertex and **keeps** the closing station. For example, an eight-point ring can use nine angles from 0 to 2π. Join unequal rows on a common parameter such as angle. Split the patch at a sharp fillet so the lighting normals break there.

### Check the runout in section and against the tower

```sh
./oxford component architecture/column --variant compound --views radial,section,raking --cut-y 3 --touch --session secam
./oxford street secdoric --session secam --builder university/fiveOrders:fiveOrders \
  --bounds 573 78 583 90 --eye 574.94 82.74 75.9 0 8.36 \
  --eye 577.72 81.82 104.9 5 8.01 --size 420 334 --paired
```

The compound specimen starts square, passes through a short transition and ends fluted. The radial drawing shows the taper. Read the actual hollows in the horizontal cut. The isolated specimen lacks the supporting die and reports `column missing support`. Check the assembled tower separately. The first eye shows the two shafts on their capstones. The second looks across the flute ends and the little facets of the diaper. Look for daylight along the bed and a highlight running across an arris that should break it. Repeat `./oxford street secdoric --session secam --paired --compare previous` after a change. The production builder runs through `oldSchools` so that the court, site datum and supporting masonry stay in place.

## Fit a rectangular foot on a polygonal bearing

Trace the flat top of the stone inside the bevel. Give [bearing](../src/architecture/geometry/bearings.js) a convex `plan` in place of `width` and `depth`. Use local `[x,z]` pairs in metres relative to the seat origin, in either winding, with no repeated endpoint. The seat's `x,y,z,yaw` position the plan in its host. The dimensions and turn of the next foot are relative to that seat.

```js
const plan = Array.from({length:8}, (_,i) =>
  [.199*Math.sin(i*Math.PI/4), .199*Math.cos(i*Math.PI/4)])
const seat = bearing({id:'bell', x:1, y:5.195, z:2, yaw:.3, plan})
const part = attach(seat, {
  id:'stone', width:.22, depth:.22, height:.14, yaw:.06, inset:.02
})
```

Here `part.clearance` is about 36.8 mm, measured to the nearest edge before deducting the requested 20 mm inset. A 300 mm square with zero relative turn and no inset exceeds a sloping edge by 14 mm, even though it fits inside the 398 mm bounding square. Check the phase of the octagon before changing the foot. A 22.5° turn exchanges corners and flats. `rebase` carries the plan into another frame. Both `attach` and `bedBlock` give a rectangular top for the next stone.

### Follow the load through a swept support

The [junction check](../tools/oxjoints.js) reads the actual sampled rings from [loft, revolve and sweep](../src/architecture/geometry/surfaces.js). A full revolution supplies one bed even where creases divide it into several strips. For a loft close the rings. For a sweep close the section and leave the rail open. A usable stack has horizontal rings, a rise or fall over 5 mm, a nonzero area at every ring and successive levels in one direction. Partial turns, tilted ends, returning hollow profiles and looped sweeps need separate inspection. A closed ring describes the filled bearing area. Model any hole explicitly and inspect the section.

The workshop checks the centre, four corners and four edge midpoints of the foot against the available seats. It allows 2 mm for a joint. A standing figure can touch its thin top slab and still need support below it. The check follows the centre down through thin turned stones, including their narrower bottom rings. The samples can miss a local notch or a gap between two separate stones. Inspect the soffit and the complete section before accepting a seat.

At [Divinity School](../src/university/divinityLightsImages.js), follow the two lower bells onto the octagonal shafts and the two upper bells onto the hoods below. The centre is different. A stone keyed into the backing reaches down to the point of the blind arch. A gap there produces `statue plinth missing support` even when the feet sit flush on the top slab.

```sh
./oxford street secniche --session secam --builder university/divinitySchool:divinitySchool \
  --bounds 513 94 525 107 --eye 522 99.4 256 25 1.65 \
  --eye 520.06 99.89 236 35 1.65 --size 420 334
```

The first view looks west down the hall. The oblique separates the narrow neck of the bell from the backing. Read `level`, `at`, `count` and any measured `mm` in the junction finding. A missing contact can have no measurable distance. Use the same assembly for both checks so that the supporting hood and the figure share a coordinate system.

## Repeat glazing and joinery at the same distance

Use [repeatRelief](../src/architecture/nearby.js) to draw one bay in local coordinates and place it many times. The [Radcliffe Camera drum](../src/districts/radcliffe/cameraExteriorDome.js) uses eight turns about the same centre. Each placement accepts `x,y,z,yaw` in the host frame, with metres and radians. Omitted values are zero. Keep collision, footprints and walkable surfaces in the site builder.

```js
const bays = samples(8, t => ({yaw:t*2*Math.PI}), true)
repeatRelief(m, bays, lower, f => lower(f,true))
```

Inside `lower`, the drum, buttress and courses use the same placement. The [Camera glass finish](../src/districts/radcliffe/cameraExteriorStone.js) builds a transmitting sheet with `maxRange=185`. In `drum`, open the pen with `nearby(f,'Camera lights',panes)`. Append each local point transformed by the returned `pose` to `vertices`. Start the indices for each sheet at its own first vertex. Use the same sash depth for the bars and the sheet. The upper and lower sheets meet at 21.66 m with a 72 mm step in depth.

| Output of one lower bay | What to keep together |
| --- | --- |
| Main stone and sash frames | The 6,400 m batch has a simpler distant shape. Both shapes contribute to the culling bounds. |
| Fine bars | Opaque 185 m mouldings share a draw across the eight placements. |
| Glass | A separate 185 m draw shares one pair of sheets across the same placements. The material transmits light, disables depth writes and casts no opaque shadow. |

Give each distinct finish a stable batch key. Include the range in the key if the same finish is needed at several distances. `mouldings`, `patch` and `profiledSupport` already share an opaque key per range. A distant recipe can omit the fine parts. For each output it retains, reuse the same key and range as the close recipe. The order of the batches may change. The matched geometry is expressed in the close batch's frame, keeps its material and has a maximum range of at least 1,600 m. An unmatched distant batch is an error. For the simpler case of a repeated order alone, see [Christ Church Library](../src/colleges/houseCourts.js).

### Check the bearing on the detailed model

In a repeated order the workshop measures loads and supporting beds from the close recipe alone. A simplified distant capstone can bridge an undercut in the silhouette. It cannot carry a column across a gap in the detailed model. Repeating the column base in both recipes still gives one foot per placement. If a support is missing, inspect the close bed and its actual contact level.

Use `street --full` to read `cost.bands` for the selected builders, including geometry outside the view. Each band's `bufferBytes` includes the stored geometry of both shapes, with shared buffers counted once per row. Its `triangles` counts the close geometry across its placements. Switching to the distant shape replaces that geometry on screen. Check the silhouette separately with `./oxford sheet christ-church/library --views elevation,distant --touch --session secam --size 420 280`.

### Inspect both sides of the meeting rail

```sh
./oxford street secdrum --session secam --builder districts/radcliffe/radcliffeCamera:radcliffeCamera \
  --bounds 586 155 601 175 --eye 592.65 169.51 346 1 21.62 \
  --eye 595.08 166.84 301 9 21 --eye 590.47 160.78 166 0 21.66 \
  --size 420 334 --paired
```

Look through the five panes across to the opposite window, across the return of the stone hood and back out to the balustrade. These high `--eye` positions frame the joinery from either side. They do not establish a walkable deck at the window. Use `--floor-eye` with a measured floor datum when checking a standing position. Eight glazed bays still submit eight copies of the triangles. Instancing saves vertex storage and allows the drum glass to be culled independently of the library windows below.

## Carry painted ornament round a brace

In [Duke Humfrey’s ceiling](../src/university/humfreyCeiling.js), follow the vine from one corbel to the crown. The chords near the crown are longer than those at the spring. Set the repeats by distance along the rail. Changing the number of chords should change the smoothness of the bow without changing the number of scrolls.

[atlasMoulding](../src/architecture/geometry/moulding.js) takes a local rail of `[x,y,z]` points, a section of `[projection,height]` pairs and a list of painted bands. The brace lies in the x–y plane, so its section uses `up:[0,0,1]`. In `painted(f,art,path,height,depth,count)` the path runs towards increasing local x. This keeps the two cheeks the right way up.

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
- Use the same pitch in the drawing and UV rectangle. [libraryPaint.scroll](../src/university/libraryAtlas.js) reads 316 pixels from x = 514 to 830. [The painter](../src/university/humfreyCeilingPaint.js) continues the adjoining curls into the two-pixel gutters. A 320-pixel motif inside that allocation breaks the fork in the vine at every join.

The return value is the section rows at the original stations. The sweep options for orientation, mitres, scale, twist, varying sections and loops apply. For a loop omit the repeated endpoint and use `count` to meet the starting motif. [sweepSections](../src/architecture/geometry/surfaces.js) exposes `distances` and `length` in metres along the sampled centreline. A loop includes the closing distance. The inside and outside arrises share the same phase.

## Stop sheet rolls at hips, valleys and openings

Give [roofPlanes](../src/architecture/roofs/roofPlanes.js) a `profiles` specification alongside the surveyed faces or wings. Read `rails` from the result. Each pair `[a,b]` contains local `[x,y,z]` endpoints on the finished pitch, ordered down the fall. Use them for a retained beam or as the path for a swept section. The caller chooses the material, section, lift and detail distance.

[Schools Quadrangle](../src/university/oldSchoolsRanges.js) uses one 790 mm spacing across each long range and its Catte Street return. In `roof(s,k)`, `L` is the garden eave, `z` is the long ridge and `k` reverses the set-out on the opposite range. Half a sheet either side of the axis centres the end sheet over the hip.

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

## Fit radial boards, a nosing and a winding stair

Start with the board joints, the centre of the well and the tread starts. [roundAperture](../src/architecture/geometry/aperture.js) intersects the circle with all the boards before subdividing the arcs. Make one cut for the whole set. Each joint and each tread start becomes a station on the same rim.

In [galleryDeck](../src/districts/radcliffe/cameraRoomGallery.js), the Camera's 30 boards run between radial lines. `cut` is the inferred 1.31 m stair radius. The boards meet the **outside** of the 66 mm lining. The timber nose projects 24 mm inside the stair radius.

```js
import {roundAperture} from '../../architecture/geometry/aperture.js'

const opening=roundAperture(boards,{
  centre:[0,south],radius:cut+lip,marks:spiral.map(t=>t.a)
})
```

Supply simple straight-sided polygons in one plane, each an ordered list of `[x,z]` points without a repeated end. This cutter takes one circle. Radius and chord tolerance are in metres. `tolerance` defaults to .003. Give `marks` in strictly increasing radians from +x towards +z within one turn. Omit the closing angle. The default `[0]` places a single seam at +x. The gallery boards use a different angular origin from the stair, so pass their **points** and the **stair** angles.

1. Draw every triangle of `opening.panels[i]` with board i’s finish. A board can disappear, divide into separate pieces or contain the entire hole. Use the same triangles for the underside. Each triangle contains three planar points. Insert the appropriate y when drawing.
2. Carry the section round `opening.rim` in order, joining the last station back to the first. The rim omits the duplicate end. Start each section exactly on the board edge, ease the nose, descend the well and return to the same edge at soffit level. In the Camera the soffit is 320 mm below the 11.30 m local gallery. The level guard stands on the lip. The rising rail stands on the stone steps.
3. Pass the layout to [galleryStair](../src/districts/radcliffe/cameraRoomStairs.js). `opening.spans[i]` lists angles from mark i through the next mark, both endpoints included. The last span closes with the first angle. Feed successive pairs to `winding` directly. Interpolating anew across that wrap can take a tread the long way round.
4. In [cameraRooms](../src/districts/radcliffe/cameraRooms.js), call `galleryStair` and `cameraGallery` with the same layout inside one `interior` call. The lining closes the upper treads and carries the level guard. These parts share the gallery’s 42 m distance switch centred at local y = 10 m. Keep the main oval stair, its handrail and landing in `cameraStairs` on the separate 58 m switch centred at y = 3 m. Fast mode halves both distances. Matching only the distances can still expose an open tread when the centres differ.

Here the board joints and 22 tread and landing spans produce 66 shared stations. A finer tolerance adds samples between fixed joints. Keep deck and clearance decisions in the floor model. The cutter emits geometry only.

## Inspect the three assemblies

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
