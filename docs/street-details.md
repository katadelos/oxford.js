# Street details in section

[Modelling guide](../MODELLING.md) · [Workshop](workshop.md)

[Covered ways and recessed doors](#covered-ways-and-recessed-doors) · [Give each wall its own depth](#give-each-wall-its-own-depth) · [Meet a sloping party wall](#meet-a-sloping-party-wall) · [Turn a recessed shop around a corner](#turn-a-recessed-shop-around-a-corner) · [Carry brick and stone round a canted bay](#carry-brick-and-stone-round-a-canted-bay) · [Meet a two-storey bay ridge with the main pitch](#meet-a-two-storey-bay-ridge-with-the-main-pitch) · [Step paired rear wings on rising ground](#step-paired-rear-wings-on-rising-ground)

## Covered ways and recessed doors

Follow the route on the dated plan before cutting the house. A yard behind a range may be reached from a different street. Check the view back towards the street for the second lintel, the roof over the way and any door in the side wall. Keep inferred cover, clear width and chamber heights beside the plot.

| Section in the source | Builder | What to place afterwards |
| --- | --- | --- |
| Straight covered way with rooms above and continuous elevations | [throughPassage](../src/architecture/passage.js) | Windows, external dressings, exposed beams, roof and paving |
| Independently set out ground-floor tenancies below a common upper floor | [throughRange](../src/architecture/passage.js) | Openings on `upper` and the two local `flanks` on each end |
| Arched lining | [jointedPassage](../src/architecture/masonry/jointedPassage.js) for circular work, or a measured profile such as [Penson's](../src/districts/west/churchSouthFabric.js) | Check the spring, soffit, arch ring and clear width at shoulder height |
| Door at the back of a recess | [recessedEntrance](../src/architecture/entrance.js) on a cut elevation | Any external canopy, steps or railings |

### Set out an occupied passage

Use one surveyed frame. Local `x` increases to the right looking at the street face, and the court is at `z = -depth`. `throughPassage(s,spec,way)` builds the house core. Give it the frame from `run` or the district's own measured range, with `s.w` set. Do not add a second shell or a block across the plot.

At [St Ebbe’s](../src/districts/west/churchSouthPlots.js), the house over the court entrance stands on two unequal lengths of wall. Here is the flat section of [throughHouse](../src/districts/west/churchSouthFabric.js) expanded with the yard plot's dimensions. The materials and source names are local to those modules.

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
- `clearance` gives the lowest applied head level in the same datum and defaults to `height`. Use the underside of the lowest lintel or joist. Inspect the grade, braces, wheel guards and other projections in section.
- The result contains `model`, `front`, `rear` and `section`. Use `frontName:'street',rearName:'court'` to name both workshop elevations. The defaults are `front` and `rear`. `section.from` and `section.to` are the two lane centres in survey metres. Extend the inspection bounds beyond them. `section.cheeks` gives each `side` (−1 left, +1 right), centre `x`, inner `edge` and `width` in the street frame.
- For a divided frontage, `throughRange(s,spec,{id,x,width,height,lintel})` returns `{model,ends,section}`. Read `ends` in street, court order. `flanks[-1]` belongs to the street-left room at **both** ends. Each flank has a local origin. See [No. 82 St Aldate’s](../src/districts/central/aldatesApproach.js) for an applied portal under the shared upper wall.

The paired parts describe the same volume. Each elevation measures `z:-depth/2` from its own mouth. With the reversed rear station the two centres must coincide in survey metres, halfway between `section.from` and `section.to`. A section through the part shows the full run. For an oblique looking in, place a `street` eye outside the mouth. An oblique centred halfway down the lane can look straight at the cheek.

Three ways of setting the head illustrate the distinction between structure and clear height.

- [New Street and Trinity Buildings](../src/districts/west/ebbesCourts.js) use `entryRange` on the level of each row. The opening is 1.32 m across. Subtract the 30 mm lining from the 2.25 m chamber datum to obtain `height:2.22`. Give the lining its own `soffit`. Check `st-ebbes/row-34-640.9-0` and `st-ebbes/row-96-668.4-0` with `--part passage`.
- [Bath Square](../src/districts/east/stClementsJeuneBath.js) has a 2.82 m lane under two rows. Set `x:(left-right)/2` to hold the same line under the unequal Boulter frontage and the centred western arm. Leave `height` at 2.544 m. The 137 mm joists are centred 46 mm below it, so `clearance` is 2.4295 m. Keep the wheel guards in the assembly for the side checks.
- [Pembroke](../src/districts/east/stClementsCrossPembroke.js) uses `cheekWall:red` for the 168 mm bearings and `wall:clay` for the chamber. The optional `cheekWall` colours the full supporting cores, reveals and lower facing panels. It defaults to `spec.wall`. The 182 mm lining is centred on the 2.763 m floor datum, giving a 2.672 m underside. Inspect `st-clements/pembroke/court-entry` with `--elevation court --part through`.

### Put a door inside the way

In [Holywell's Park Passage](../src/districts/central/holywellStreet.js), the door stands 2.14 m into the right cheek. The shop hides it from one side of the street. Set the door out from the mouth, independent of the length of the chamber. These are the `way` options for the surveyed 8.978 m deep bay.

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

Give each cut cheek one named elevation and its list of doors. `side` is read looking in from the street, even on a reversed survey bearing. `at` is positive inwards from the front plane on **either** cheek. The reveal stops at both outer skins. Leave room for a 160 mm cut facing, solid backing, the stock step ends and the fanlight. `step` is the rise above the highest ground sample at the door. Use `sill` for a known absolute level relative to the building datum.

At Park Passage the cheek remains solid behind the door. In [`throughPassage`](../src/architecture/passage.js), a reveal with a `room` and at least one `walkThrough` door keeps the full footprint and splits the obstacle at those doors. Include [registered entrance checks](survey.md#registered-entrances) for these thresholds.

### Reserve the backing of a porch

On [Southfield Road](../src/districts/east/cowleyEastAvenue.js) in Cowley the door sits 450 mm behind the brick front. Import `entranceDepth` and `recessedEntrance` from [entrance.js](../src/architecture/entrance.js). Set `frontDepth:entranceDepth(.45)` on the `streetRange` specification before building. This reserves 610 mm. Use the largest setback on that face. Each door can have its own shallower setback because its back wall fills the remaining depth to the core.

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
- `threshold.level` defaults to the door sill. `thickness` extends down and `projection` extends out from the outer face. A lower threshold can carry steps. Use the returned `back` elevation to set treads outwards from the door. [Holywell Nos 10–11 and 2](../src/districts/central/holywellStreet.js) use 215 mm and 650 mm setbacks with three and five rises respectively.
- The parent part uses the lobby ID. The backing normally has a child elevation ID, such as `front-house-1-lobby`. Pass `model` for a building-level name such as `porch-0`. The result also gives the threshold underside `base` and the clear `top`. A deep host can admit a swinging leaf through automatic joinery. The collision behind the step remains solid. Use a through way for a public route.

### Inspect the openings and the route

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

At Park Passage the opposite cheek fills a close front view of the inner door. Read the oblique and section together. Check the view from the yard. Extend the bounds out to the [kerb lamp](../src/survey/streetLamps.js) beside the shops west of the passage. An inspection confined to the arch misses the turn from the pavement.

Use the [simulation’s pedestrian links](workshop.md#check-pedestrian-links) for walking checks. For a private edit, replace `NAME` with your worker and choose the example covering your builders. Save the eyes with the numeric check, then draw the same selection.

```sh
./oxford --worker NAME street ent-lane --numeric --bounds 782 -29 802 -8 \
  --eye 790.80 -10.08 9.38 7 1.68 --eye 789.08 -11.91 26 5 1.63 \
  --eye 793.49 -26.36 189.38 7 1.65 --size 402 314
./oxford --worker NAME street ent-lane
./oxford --worker NAME street alma --numeric --builder districts/east/plainCourts:williamAndAlma \
  --bounds 1517 545 1540 560 --eye 1522.75 552.79 84.67 8 1.6 \
  --eye 1524.62 548.34 125 8 1.6 --eye 1538.37 551.33 264.67 6 1.6 \
  --size 380 270
./oxford --worker NAME street alma
```

At [Alma Place](../src/districts/east/plainCourts.js) in St Clement’s the four joists sit above the bottoms of the two lintels. The 2.610 m soffit and 2.3915 m lintel underside are local levels. Subtract the finished paving level beneath each lintel to find headroom on the rising approach. The simulation checks ground and obstacle clearance. Inspect the overhead structure separately.

For the joined Park Passage check, unset `OXFORD_WORKER` and replace `N` with the integrated generation number. Inspect `walking.pedestrians.links`, `blocked` and `issues`. Confirm that the network actually covers the passage. A clear link along the kerb alone says nothing about the turn into the yard. Use a generation with the viewer for the street image.

```sh
./oxford street ent-lane --generation N --numeric --bounds 782 -29 802 -8
./oxford render --generation N --at 790.68 -9.4 --heading 9.38 --pitch 4 --above 1.63 --touch --size 640 470
```

For a narrow foot passage and a longer line through **both** Bath Square rows, use the following local views. Look back from the last eye to check where the second opening falls within the first.

```sh
./oxford street erev-west2 --builder districts/west/ebbesCourts:ebbesCourts \
  --bounds 74 667 98 694 --eye 80.9 670.6 156.46 8 1.65 \
  --eye 83.58 671.3 192 8 1.65 --eye 86.92 684.44 336.46 8 1.65 \
  --session ent-review --size 270 243 --full
./oxford street erev-bath --builder districts/east/stClementsJeuneBath:bathHouses \
  --bounds 1471 330 1498 353 --eye 1475.15 347.59 56.04 8 1.65 \
  --eye 1474.95 345.25 77 8 1.65 --eye 1494.13 334.81 236.04 8 1.65 \
  --session ent-review --size 270 243 --full
```

For the integrated pedestrian check, use the same bounds with `./oxford street erev-bath --generation N --numeric --bounds 1471 330 1498 353` for Bath Square. Look at both ends of each joist in section. A level joist over sloping ground leaves different headroom at each edge.

## Give each wall its own depth

Start with the entrance in section. At [Lathbury Road](../src/districts/north/summertownSouthVillas.js) the door sits 340 mm behind the front. The wall reserves 560 mm, leaving the upper sashes on their ordinary line. A single building can have a deep street wall, a shallow rear wall and two cut returns.

Use [`streetRange`](../src/architecture/stoneRange.js) for a rectangular plan. Supply `from` and `to` as survey points, left to right from the pavement, or pass an existing frame as the second argument. In the latter case give the frame a width `w`, place the origin halfway along the front and point local +z out into the street. The builders work in metres. This is the wall and roof setup in `southVilla`, expanded from its local `houseWalls` defaults. `f` is the measured frame. The site supplies the ID, evidence, dimensions and materials.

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

For brick dressings spanning a reserved corner, follow [No. 12 The Croft](../src/districts/south/wallingfordCroft.js). Its south stripes and quoins use `brickPanel` with `surface:true` over the continuous backing. Keep inset panels between the reservations. Check the bond from both approaches with `./oxford sheet wallingford/croft-12 --views elevation,left,right --touch`.

For a standalone [`gableFace`](../src/architecture/gable.js), use `thickness` in metres (default 0.16). Keep the outer face at local z = 0 and reserve the same thickness behind it, down to z = −`thickness`. A building’s `depth` can be the entire distance between its gables, as at [Jesus College Library](../src/colleges/jesusRear.js).

[Kingston’s Southmoor pair](../src/districts/north/kingstonTerraces.js) has its entrances on the outer flanks. Inspect one from along the drive. At Oriel look through both panes where the horizontal board meets the attic jambs. A vertical section 605 mm from the window centre passes through the jamb, 70 mm outside the opening. Follow the inner face across the spring. A step there means the upper and lower walls have different thicknesses. Cut horizontally at 9.12 m to see both reveals above the 8.85 m eaves. For a deep unpierced triangle, cut Walton Street at 7.25 m and measure the 830 mm wall against the scale.

```sh
./oxford sheet summertown/lathbury/w256.3-n1950.1 --elevation right --views elevation,right,section --touch --session walls
./oxford sheet kingston/southmoor/5455-9861 --elevation left --part entrance --views front,oblique,section --touch --session walls
./oxford sheet oriel/wing --elevation right-gable --part attic --views front,oblique,vertical,section --cut-x .605 --cut-y 9.12 --touch --session walls
./oxford sheet walton-street/68-72 --elevation right --part first-1 --views front,oblique,section --cut-y 7.25 --touch --session walls
```

## Meet a sloping party wall

Use [`mitredRange`](../src/architecture/mitredRange.js) when the rear remains parallel to the front but the ends follow different bearings. For a rear on its own bearing use [`quadRange`](../src/architecture/masonry/quadRange.js). Choose how to locate each party line independently.

| Evidence | Left end | Right end |
| --- | --- | --- |
| Only the next segment of the street is known. Bisect the turn. | `previous` is the far end of the preceding segment | `next` is the far end of the following segment |
| A measured point fixes the party wall through the front corner. | `leftBoundary` | `rightBoundary` |
| A district plan already gives the line in the local frame. | `leftSlope` | `rightSlope` |

Points in the first two rows are **survey** coordinates, even when passing a frame. A slope is the signed change in **local x** per metre behind the street. Positive goes right on both sides. An explicit slope takes precedence over a boundary point, which takes precedence over a street turn. Zero closes a square party gable. Leave a side unspecified for a square cuttable gable. Use `leftReturn:true` or `rightReturn:true` to open a cuttable return under a hip on the chosen line. Set `endDepth` perpendicular to the return. The builder reserves both corners and the triangular pieces alongside an oblique cut. Read `ends[k].facing` before laying out its openings.

On [Western Road](../src/districts/west/grandpontWestern.js) the next terrace already has a square end. Continue that end as the common party wall. Use the **whole** turn for the slope. Here `s` is the district frame, the front line is `[a,b,A,B]`, `next` is the next terrace’s far endpoint and `spec` supplies the course heights, wall, evidence and pitched roof. The separate ground frame keeps garden paths on the district datum.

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

## Turn a recessed shop around a corner

At [No. 72 Walton Street](../src/districts/west/jerichoWaltonShops.js) the front case finishes 44 mm from the corner. The draper’s second display runs along Juxon Street. Its far jamb fixes the layout. The near jamb must clear the **back** of the Walton wall, including the lining behind the goods.

Give the front and return their own thicknesses. Pass [`recessedShop`](../src/architecture/shopfront.js) the complete interval on each outer face. Its intersection with the cuttable span fixes the two jambs. When a corner takes part of the interval, the other jamb stays put. This extract uses the measured frame `p` for Nos. 68–72, the row’s `site` and the green cloth case at No. 72.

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

## Carry brick and stone round a canted bay

Follow the two narrow stone edges across the brickwork on [North Street, Nos 2–4](../src/districts/west/osneyNorthTerraces.js). The upper sash starts at 4.19 m. The brick stops at 4.01 m. The 180 mm in between belongs to the stone frame. Keep both heights when you set out the tiers.

Use one [`front.bay`](../src/architecture/bay.js) on the measured street elevation. In this extract from `windowBay`, `x` is the bay centre on that elevation, `red` and `dress` are brick and ashlar from [`material`](../src/architecture/materials.js), and `id` is the house ID. The full example also uses `compose(bay)` for the footprint and eaves blocks and places the obstacle separately.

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
- The three facets share one plan and aperture widths through all tiers. Use [`projection`](../src/architecture/masonry/facetedBay.js) directly when a storey changes plan or needs individually placed openings. A bay still needs its own footprint and collision decision.

Inspect the aperture centres at ±0.414 m, both weatherings bordering the brick apron, and the narrow return sash next to the recessed entrance. A return can lose most of its visible width in the straight elevation. Use the oblique view to follow the corner and both approaches to check the repeated bays against the roof.

```sh
./oxford sheet osney/north/2-4 --part no-2-bay --views front,oblique --size 380 520 --session bynw
./oxford sheet osney/north/2-4 --views elevation,left,right --size 600 390 --touch --session bynw
./oxford stop --session bynw
```

## Meet a two-storey bay ridge with the main pitch

Look along [Windmill Road](../src/districts/east/newHeadingtonWindmill.js) in POX0118912, looking north-west in 1906. The bay on the right has brick between the lower sashes, a brick band turning the corner and a pale frame above. The bargeboards belong to the gable over both storeys. The photograph supports the type. Its assignment to individual pairs on the 1912 plan is inferred. The lower frames in the later Lime Walk view, POX0027659 (1916), read pale. Keep the local choice of piers in the street data.

Give [`front.bay`](../src/architecture/bay.js) one stack of tiers and a `gable`. Pass the same site object to [`streetRange`](../src/architecture/stoneRange.js) and `gable.host`. In an existing range, use the returned elevation directly. This extract sets out the first bay at Nos 109–111. It uses the brick, ashlar, slate and paint in [Headington's plot builder](../src/districts/east/newHeadingtonPlots.js) and `trim` from [range.js](../src/architecture/range.js).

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
- **At the slate.** [`gabledRoof`](../src/architecture/gabledBay.js) fits the standard centred `pitch` on the front of a straight range. The main roof is a 154 mm slab centred on its pitch line. Each bay slope ends at the top surface of that slab. Lead folds onto both slopes and the raised ridge roll carries slightly further up the main roof. At Nos 109–111 the slate ridge ends 2.021 m behind the wall and the roll crown 2.093 m behind it. The valley feet meet the main eaves about 81 mm **in front** of the wall. The part's `gable.ridge`, `gable.crown` and `gable.valleys` give these intersections as local `[x,y,z]` points relative to the bay axis at the backing wall.
- **Limits.** Choose one of `gable` and `roof`. The gable owns its masonry end, roof, flashings and trim. Leave out the flat cap and any additional roof boxes. A missed pitch at the ridge or overhanging eave means the rise, overhang or bearing needs attention. Check the lateral distance to the host ends and nearby stacks separately. For a hip, skew junction or roof pierced by the bay, supply the actual faces to [`roofPlanes`](../src/architecture/roofs/roofPlanes.js). The standard gable leaves the parent slope intact beneath the junction.

```sh
./oxford sheet windmill/109-111 --touch --part house-1-bay --views front,oblique,roof,below --size 475 445 --session bywm
./oxford sheet windmill/133-135 --session bywm --views elevation,left,roof,night --size 505 390 --physical --detail-loss
./oxford stop --session bywm
```

Read the full gable and the upright in the front view. Follow the lower pier round the corner from the oblique view. In the roof view, trace both valleys back to the ridge and check the gap to the stack. Use the left approach at the lower pair for the underside of the rakes. The pavement can obscure the upward view from below a bay that starts underground.

## Step paired rear wings on rising ground

Use [`pairedTerrace`](../src/architecture/terrace.js) for houses under one straight street roof. Use its `rearWings` method for a row with one addition per house on the door side. The wings can step between pairs without breaking the main roof. Retain distinct surveyed ranges where the frontage itself changes level or bearing. [Argyle and Warwick](../src/districts/east/iffleyNurseryStreets.js) keep those breaks, the taper of the gardens against Meadow Lane and the unpaired end at Warwick.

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
- **Sill clearance.** The roof check and the [standard window](../src/core/scene.js) use the same [`sillHorn(kind,width)`](../src/core/sash.js) beyond the uphill jamb. The bearing is 4.6% of the aperture width, capped at 26 mm for casements and fixed lights, 37 mm for sashes and fanlights, and 53 mm otherwise. The check stops at the party ridge. With `sill:false` it uses the jamb itself. The vertical `roofGap` (default 0.14 m) runs from the slate at that station to the bottom of the aperture. Allow for the actual bed below the cut.
- **Returns.** Cut the wash-house window on `w.end` and its yard door on `w.flank`. Both use the wing's own zero. Sample the doorway on that face with `gradedSill(flank,x,1,.12)` from [range.js](../src/architecture/range.js). The end facing occupies the last 0.16 m of the depth. The flank spans the remainder. Use `w.frame` for gutters, paths and walls on the rear plan with the same shifted datum. Check foundation cover at the garden corners, particularly on a cross slope.

```sh
./oxford sheet iffley-fields/argyle-east-bank --elevation rear --touch --session byif --views elevation,left,roof --size 430 304
./oxford sheet iffley-fields/argyle-east-upper --elevation rear --part house-4-stair --touch --session byif --views front,oblique --size 370 330
./oxford sheet iffley-fields/warwick-west-stock --elevation rear-house-3-scullery-end --session byif --views elevation,left,right --size 390 320
./oxford stop --session byif
```

Look along the rear slope at Argyle. The 720 mm stair sash has a 33.12 mm bearing at each jamb. On the 0.142 radian slope the slate rises about 4.7 mm across that bearing. The brick-wall sash bed is 56 mm deep and starts 3 mm above the cut. A 140 mm gap at the uphill corner therefore leaves 87 mm under the stone before flashing. Inspect the gap in the oblique view. At Warwick follow the third wing's high wall from garden end to house and check the gap beyond it.
