# Four sections to inspect

[Modelling guide](../MODELLING.md) · [Workshop cameras](workshop.md#building-workshop) · [Source references](../research_material/README.md)

These are starting points for examining particular joints. Look for the next unresolved edge in each. The sketches show relationships in section or plan. Use the builder and the source for measurements.

## Alexandra Road · enter under the lintel

[Terrace](../src/districts/west/botleyRoadTerraces.js) · [Dressed brick and stone](../src/architecture/masonry/terraceMasonry.js) · [Doorcase](../src/architecture/doorcase.js) · [Moving leaf](../src/architecture/doorLeaf.js)

```text
             section through the transom     street →
 glass        │╲ putty
              │ ╰┐
          ┌───┴──┴──╮
          │ transom ╰╮
          └─────┬───╯
            ║   │ stop
            ║   ╵
            ║ leaf
```

`./oxford check new-botley/alexandra-east`

Read one entrance from the fanlight down to the step. Look along the joint where the curved support enters the lintel. The flat light over the door leaves the transom in silhouette. Keep the glass behind the bead and the stop on the fixed case. On the moving leaf the rose, neck and grip have different radii. Check the reflection under the letter flap and the shadow behind the weather board.

## Cowley Road · turn the sill

[109 and its neighbours](../src/districts/east/cowleyNorth.js) · [Bay plan](../src/architecture/masonry/facetedBay.js) · [Bay roof](../src/architecture/roofs/bayEaves.js)

```text
 plan         house wall
 ─────────┐                ┌─────────
           ╲    room      ╱
         ╲  ╲____________╱  ╱  cheek and front share an arris
          ╲________________╱   projected edge
                 street
```

`./oxford check cowley-road/109`

Look obliquely across the nose of the bay. Find the end of the cut brick at the angle. Project the sill from each wall and intersect the offsets. Repeat for the fascia and gutter at their own projections. The eaves edge sets the cut at the hip of every course of slate. Follow the water to the shoe and down to the paving. Look back through the narrow passage as well.

## High Street and Cornmarket · look behind the plate

[High Street](../src/districts/central/highShops.js) · [Cornmarket](../src/districts/central/cornmarketEastMarket.js) · [Building a recessed shop](street-details.md#turn-a-recessed-shop-around-a-corner)

```text
 plan         inner door
           ┌─────┴─────┐
   stock   │           │   goods visible through return
       ╲   │   lobby   │   ╱
 ───────╲──┘           └──╱───────   outer plate
                 street
```

`./oxford check high-street/143` · `./oxford check high-street/140` · `./oxford check cornmarket/12`

Trace Wyatt & Jackson’s return in POX0103584. Decide which face actually admits a customer. From beside the jamb the blind, its supports, the plate and the first length of cloth should move past one another at different rates. In POX0103621 compare the upper floors above the chemist and its neighbour. At Margetts look for the turn into the lobby in POX0103780. Compare the shop type with the fascia hidden. Keep the observed display arrangement distinct from inferred stock.

## Exeter Broad · cut the cusp through to the sash

[Stone trace](../src/colleges/exeterWindows.js) · [Joinery sections](../src/core/windowShapes.js) · [Assembled range](../src/colleges/exeterBroad.js)

```text
 plan through the paired lights                     room
    ┌────── lower sash ──────┐ ┌────── lower sash ──────┐
    └────────────────────────┘ └────────────────────────┘
     ╲                     ╱   ╲                     ╱
      ╲                   ╱     ╲                   ╱
      └╲                  mullion                 ╱┘
 ───────╲                                        ╱───────
                                                   street
```

```sh
./oxford component exeter/chamber-window --views front,oblique,section --touch
./oxford sheet exeter/broad/west --part room-2-0 --views front,oblique --touch
./oxford check exeter/broad/west
```

At the head, two **glazed** shoulders flank a **blind** central foil. Count the separate openings in the front stone plane. Look through each corner and check that glass continues behind the cusp. Cut through the middle of the pair to see both inner stiles behind the stone. Trace the shadow under the label and how it turns at the stops. A straight-on view hides the splay.

Use `./oxford review exeter/broad/west --name room-2-0 --live` with the [private registration](../research_material/README.md#read-a-comparison-strip). The photograph supports the form of the stops better than their individual carvings.
