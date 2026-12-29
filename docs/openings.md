# Windows, doors, shopfronts and masonry

[Modelling guide](../MODELLING.md) · [Workshop](workshop.md)

[Pointed arches and tracery](#pointed-arches-and-tracery) · [Set out a Gothic order](#set-out-a-gothic-order) · [Keep structure out of the glass](#keep-structure-out-of-the-glass) · [Bays, doors and shopfronts](#bays-doors-and-shopfronts) · [Masonry and weathering](#masonry-and-weathering)

## Pointed arches and tracery

**Reject the window if you can count a few straight lengths around the pointed head, see exposed ends where they meet, or follow a stone mullion up to an arbitrary stop in the dark glass.** A peaked horizontal bar with a rectangular grid below it leaves the head unresolved.

1. Mark the sill, both jambs, spring line where the curve begins, and apex. For `f.opening`, `x,y` centre the full aperture. `height` includes the head. `rise` is in metres. The spring is at `y + height/2 - rise`. Count the tall openings between stone mullions as `lights`. Count the horizontal stone divisions as `bars`. Set `bars:0` if absent.
2. Follow the actual curve. A two-centred pointed head leaves the jambs tangentially and meets at one apex. A deliberate point belongs there. Additional elbows along either side are defects. The inner arch edge, glass boundary, masonry above the curve and moulded surround must agree.
3. Use [`f.opening`](../src/architecture/building.js) and the [shared frame](../src/core/windowShapes.js). For a custom surround, sweep one profile along the jambs and head with [`section`](../src/architecture/profiles.js). Adjacent sections share their mitres. Model visible stone joints across the profile without leaving daylight through it. The beam chain in `range.arch` cannot cut an opening.
4. Trace **the holes** in the photograph. Sketch the tall lights first, then their smaller heads, forks, roundels and lobes. Follow each stone branch from its support to the next rib, ring or inner arch. Preserve open glass between branches. Keep heavy stone, finer glazing bars and lead lines distinct. Leave a documented plain head plain.
5. For multi-light heads choose a matching [tracery pattern](../src/architecture/tracery.js) from `y`, `intersecting`, `flowing`, `geometric` or `panel`. For a distinctive design, see `eastHead` in [Balliol](../src/colleges/balliol.js). Its `paths` use x from −1 to 1 across the width and y from 0 at the mullion shoulders to 1 at the apex. A roundel is `[centreX, centreY, radiusX, radiusY, foils]`. Verify the joined shapes at the actual aspect ratio.

For a carved panel with distinctive cuts, use [stoneTrace](../src/architecture/stoneTrace.js) as in [Exeter’s chamber window](../src/colleges/exeterWindows.js). Supply closed lists of local metre pairs without repeating the first point. Triangulate the face once with holes for each opening. Connect matching vertices on successive contours at negative Z to form the angled reveal, step and rebate. Keep the winding and vertex counts consistent. Back a blind foil with stone. Let the glass continue behind open spandrels and check that the timber clears them. Preserve the exceptional attic head separately.

Use the same production function and mounting dimensions in the [component workshop](workshop.md#building-workshop). Register the address and variants in [oxcomponents.json](../tools/oxcomponents.json) and supply the host through [oxcomponents.js](../tools/oxcomponents.js). Use the front path for cusps, widths and small openings. The section measures the actual mesh at the marked height. Inspect an oblique for self-shadow, depth and open edges. The path export is centred on the aperture, so subtract its X and Y from elevation coordinates when comparing points.

Inspect this five-light example. Count the lights and the large and small roundels in the elevation. In the close-up, follow the outside moulding through the apex and check where every branch lands. Repeat the comparison on a touch view.

```sh
./oxford sheet balliol/butterfield/chapel --elevation east --part east-window \
  --session modelling-guide --touch --views elevation,entrance -o /tmp/ox-modelling-guide-chapel.png
```

## Set out a Gothic order

Create one [gothicOrder](../src/architecture/gothic/orders.js) per group of related elevations. Choose `earlyEnglish`, `decorated` or `perpendicular` for the label section, or pass a measured `profile` to `order.label`. Give `order.buttresses` a list of axes and stages. Each stage ends at its `top`, including the weathering that carries the next stage. Use `sides:8` for a broached pinnacle. Specify battlement beds as two [x,y] points. Use `panelled:true` for a blind level parapet or `pierced:true` for through openings. Call `order.finish()` after the last face to emit the repeated carving.

For a large window, work in [fields](../src/architecture/gothic/traceryLayout.js) relative to the sill. Each field takes one division. Use `lights` with relative weights across the field or `tiers` from bottom to top. A tier's `head` is the transom height and `arch` is its rise. The final tier inherits the parent curve. Divide a child again or specify `rise` and `cusps` on a terminal light. Use `ribs` for intersecting arches or `roundel` for a foiled eye. Set `blind:true` where the field is stone.

```js
const order=gothicOrder(f,{stone,trim,style:'perpendicular'})
const light={tiers:[{head:2.1,rise:.36,cusps:3},{rise:.46,cusps:3}]}
order.window(f,{id:'west',x:0,sill:1.24,width:2.8,height:5.7,rise:1.3,
  design:{lights:[light,light,light],mullion:.14}})
order.finish()
```

Check `traceryLayout(...).holes` against the photograph before adding leading. [All Souls Chapel](../src/colleges/allSoulsChapel.js) subdivides the middle lights again above the second transom. Each mouth supplies its own reveal and glazing contour.

## Keep structure out of the glass

**Worked failure at [2–3 High Street](../src/districts/central/salterBank.js).** In `crown`, the parapet slopes and the attic windows were laid out separately. A thick diagonal enters each fan and turns across its spokes. The two windows can pass an aperture overlap check while both are visibly obstructed.

```sh
./oxford sheet high-street/2-3 --elevation attic --part left \
  --session modelling-guide --touch --views elevation,entrance -o /tmp/ox-modelling-guide-fan.png
```

The left opening is centred at `(-2.16, 12.01)`, 2.22 m wide and 1.78 m high. Its semicircular fan has radius 1.11 m and springs at 11.79 m. The parapet joint at `(-2.63, 12.03)` is only 0.53 m from the fan centre. It lies well inside the glass in elevation. The close-up confirms the depth clash. These numbers describe this example only.

- Lay out each clear opening, its outer frame and the surrounding solid wall together. Include the **full thickness** of coping, sills, buttresses, roof edges and decorative profiles. A clear centreline can still leave half a moulding in the glass.
- For a semicircular fan, test points above the spring against `(x - centreX)² + (y - spring)² < radius²`. Check the span between endpoints too. For other heads, use the actual curve. Compare depths in the same frame, including offsets of child elevations.
- Follow the reference to move the slope into solid wall, form a proper return or correct the aperture dimensions. Use `f.course` for straight bands that stop at cuts. It cannot trim independent beams, roofs, statues or custom meshes. Recheck the mirrored side and any smaller variant.
- Reject fixes that pull the glass forward, hide a collision under a darker material, or shrink a documented window to accommodate an invented ornament. Sight along the wall to check the recess is still there.

## Bays, doors and shopfronts

[Four close sections](close-work.md) show where to look. In [doorway](../src/architecture/door.js), set the sill from the finished step. `height` measures the moving leaf. `fanHeight` adds the transom and fixed light. Use `fanlight:'plain'` for one undivided rectangular pane, `'square'` for three lights or draw the measured pattern. Leave the entrance clear of the plinth and weather bars. Read along the frame from the hinge side. At a cut entrance the planted stop and transom must still be visible inside the reveal.

A box sash has two depth planes. Locate the parting slip between them before placing the check rail. Run stiles through, take the rails into them and scribe the putty at crossings. [windowShapes](../src/core/windowShapes.js) keeps measured timber sections in metres across different spans. A new measured pattern must have corresponding vertices in both sample sizes. Change its count through the pattern key. Verify the narrowest case at the glass and both ends of the sill.

For the [High Street shop schedule](../src/districts/central/highShops.js), keep the address stable and the dimensions, lettering and colours serialisable. [Resolved rows](../src/districts/central/highPlans.js) set out the party lines, market offsets and Alfred Street exceptions. A weight adjusts the widths of the whole row. Change the shop’s own `tint` for its painted woodwork. Give an opaque backboard or square return an explicit `material('paint', tint)` so blue-grey paint cannot open a light in the wall.

The workshop and the [independent compiler](build.md#incremental-builds) draw the same [premises](../src/districts/central/highPremises.js). Keep a plot’s deferred joinery inside its own workshop. Use its surveyed frame for the return sign, awning and doorway. Put shared passage walls and street grading with the surrounding district.

- **Upper windows.** For a sash, check two offset leaves, meeting rail, box lining, slender glazing bars and a single weathered sill. In a flat sash `lights:3, rows:4` gives three columns and four rows overall, six panes per leaf. Choose `casement` or `fixed` when the construction differs. Use the shared sheet glazing upstairs. Reserve broad [display plate](../src/architecture/plateGlass.js) for the shop case.
- **Bays.** In [`f.bay`](../src/architecture/bay.js), `width` spans the wall abutments, `frontWidth` spans the outer corners and `projection` is depth out from the wall. Equal widths give a square bay. For sash bays, `lights` counts separate sash boxes and `columns` divides each one. Set `returnLights:0` for blind sides. Give one continuous stack a single `tiers` array, lowest first. Carry courses round the corners. Inspect the underside, mitres and top flashing.
- **Irregular plans and different storeys.** [`projection(f,plan,front)`](../src/architecture/masonry/facetedBay.js) takes local `[x,z]` corners from left abutment to right, with the front facet numbered from zero. Call `bay.storey(model,{id,base,top,wall,faces})` for each section, then cut windows and doors on the returned `front` and `leaves`. Override a facet’s `id`, `base`, `top` or `skin` in `faces`. Use `bay.facets[i].plane` for an open arcade and `bay.deck(y,colour,true)` for the soffit above it. Keep the space behind the cheeks clear. For one capped section use `facetedBay(model,f,{plan,front,id,base,top,wall})`.
- **Follow the arris.** `bay.rail(y,out)` returns mitred points at a true perpendicular offset, clipped to each abutment’s z. Use `bay.band(y,colour,section)` for a moulding and `bay.weather({y,out,rise,thickness,colour})` for a hood rising from an outer drip at y. [St Hilda’s river front](../src/colleges/stHildasRiver.js) uses `f.bay` with `openBase:true`, `weatherings` and `compose(bay)` to set the landing and balcony out on the sash perimeter.
- **Bearing and roof.** On `f.bay` and `facetedBay`, `support` replaces the flat soffit and `roof` replaces the default cap. Give `support.strips` ascending lists of `[height,widthScale,depthScale]` around an optional `centre:[x,z]`. Depth defaults to the width scale. A new strip continues at the preceding station with a sharp crease. End at full size at the bay base. Give `roof` a colour, eaves `y`, overhang `out` and `ridge` of one or two local `[x,y,z]` points. [Somerville West](../src/colleges/somervilleWest.js) sizes the hip rolls independently. For a gable put the near ridge end over the front, the far end at the junction, and pass adjacent roof `faces` as in [St Hilda’s porch](../src/colleges/stHildasNorth.js).
- **Corbels and projecting stonework.** Use profiled extrusion as standard for corbels, brackets and moulded oriel bases. Trace the underside in section and sweep it around the plan and returns with [`profiledSupport`](../src/architecture/nearby.js). Use [`quarterRoll`](../src/architecture/profiles.js) for rounded sections. Keep normals smooth along each curve and split the strips at sharp fillets and mitres. Cap exposed soffits and preserve gaps between separate supports. Stacked boxes lose the curved silhouette. Compare the [paired feet at Meadow Gate](../src/colleges/houseOriel.js) with the [divided Meadow oriel](../src/colleges/meadowProjection.js). Check from below, obliquely and in section with `./oxford component christ-church/meadow-oriel --variant corbels --views below,oblique,section --touch --session gate`.
- **Read the exceptions.** At [Bocardo Chambers](../src/colleges/frewinGate.js), Woodward has one projecting tier with flat windows above. Boswell has two tiers and blind returns. The office door and the public lane are different routes. Copying the first bay across all four gables loses all three distinctions.
- **Doors.** [`f.door`](../src/architecture/door.js) measures leaf height up from `sill`. Add `fanHeight` separately. Choose `fanlight:'festoon'` for a rectangular light with radial bars, scallops and glazed corners as at Nos. 16–19 Turl Street. Check the fixed fanlight, hinge side, step and moving leaf. For a sash with a fan head, pass `kind:'fan'` to `f.opening` and include the head in the aperture. Avoid doubling the transom or drawing a second door over the shop entry.
- **Shops.** Use [`f.shop`](../src/architecture/shopfront.js). Locate the entrance with `entry` (−1 left, 0 central, 1 right, `'both'` for a central showcase). Check for separate lodgings. Choose `return` from `square`, `splay` or `bow`. Follow the plinth, glass, transom and cornice round that turn. Verify the stock sits on shelves behind the glass.
- **Displays.** Cover the fascia in the close view. Can you distinguish a chemist from a bootmaker by the goods? Give the nearest objects a recognisable outline, such as a bottle shoulder and neck or a boot heel and toe. Group smaller goods into stacks. Use the shared [stock builder](../src/architecture/shopStock.js) so the trade reads consistently on both streets.
- **Finish.** Match post thickness and joinery to the evidenced `style` (`paint`, `oak`, `iron` or `stone`). Record conjectural colours and stock. Keep lettering consistent across the same business. Override `font` where the source supports it. Use the [framed blind](../src/architecture/shopBlind.js) for canvas. Check its fall, roller, supporting arms, rail, hem and clearance over walkers.

### Display windows on a return

Use `f.shop({displayOnly:true,recessed:true,...})` for an existing wall that carries a display without an entrance, as at [Wyatt & Jackson](../src/districts/central/carfaxShops.js). On a curve, cut to the actual chord. [Margetts](../src/districts/central/cornmarketEastMarket.js) uses `displayOnly` in the `shop` options of `recessedShop` for the small secondary window. Check it with `./oxford sheet cornmarket/12 --elevation bend-1-turn --part shop --views front,oblique --touch`.

Give [shopBlind](../src/architecture/shopBlind.js) a `stripePitch` in metres. For a corner, use `corner:{id:'corner-blind',radius:r,side:k,cheekAngle:turn}` to seat the irons against the masonry cheeks. Trace the stripe across the fall, the roller and the lower edge. Look up from behind a bearing and see where it takes the load.

## Masonry and weathering

Use `material('render', tint)` for a stucco wall, `brick` for brickwork, `ashlar` for dressed stone and `rubble` for irregular masonry. Carry the same role through matching returns, gables and the infill above arches. Check for seams where a window cut divides the wall into panels.

Pass the same [material](../src/architecture/materials.js) to a sweep, loft, course, patch or moulding. A carved piece takes the stone’s bedding and tooling without a second grid of mortar joints. Use `reliefColour(stone).multiplyScalar(.92)` to shade a return while keeping its finish. Use `wood` for bare boards, `paint` for painted joinery and `iron`, `brass` or `lead` for fittings. Board grain follows the longer face dimension of each box. Use [roofSheet or roofPatch](../src/architecture/roofs/cover.js) for a field of slates, tiles or lead bays and a plain lead sweep for an individual roll.

Look across several courses. Mortar joints should retain their scale across a narrow pier and a broad wall. Model projecting bands, quoins and coping where shown. Let the [shared finish](../src/lighting/masonry.js) supply surface relief and deposits. Check how grime relates to sills, eaves and projections before darkening a whole facade. Avoid a separate mesh per brick or an identical stain on every plot.

For a coloured diaper, call [`bondRun`](../src/architecture/masonry/brickwork.js) **after** declaring the openings. Walk the faces in order, left to right as seen from outside. Limit a run with `{f,left,right}` in metres. The pattern reads upwards, lowercase for a header and uppercase for a stretcher. Each row spans the same number of header widths. A physical offset `phase` in metres carries a cut brick through a corner. Whole repeats share geometry, including repeats on different faces.

```js
bondRun([{f:left},{f:front},{f:right}],{
  palette:{r:red,c:cream},pattern:['RR','crcr','RR'],beds:[4.24,5.81],
  header:.114,course:.076,phase:.057,reveal:.065
})
```

`beds` gives the bottom of each repeat on the first face’s datum. A rectangular band replaces the facing and mitres its mortar bed into the return. Keep it within the cuttable wall and set `reveal` short of the joinery. For an existing triangular gable give `rake:[leftSpring,apex,rightSpring]` in local `[x,y]` points. Each brick clips against both pitches over the existing bed. Compare the [Pusey clock and dormer](../src/colleges/kebleBond.js), then inspect both approaches and the corner at the transom.
