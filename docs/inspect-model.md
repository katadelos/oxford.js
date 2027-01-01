# Inspect construction and diagnose faults

[Modelling guide](../MODELLING.md) · [Workshop](workshop.md)

[Diagnose the visible fault](#diagnose-the-visible-fault) · [Review the result](#review-the-result)

## Diagnose the visible fault

| Reject this result | Repair it here | Check it from |
| --- | --- | --- |
| A column foot overhangs its base | [Set out the order](assemblies.md#set-out-a-classical-order) from the full plinth width and the usable bed. | Under the projecting edge and across the rear corners. |
| A statue floats, balances on a rail or loses its staff | [Use the pier cap as the seat](assemblies.md#seat-a-column-or-statue) and [place attributes from the pose](assemblies.md#pose-figures-and-place-attributes). | Along the parapet and in silhouette from the side. |
| A cornice stops at the corner or a drip runs into a pier | [Carry the full section around the perimeter](assemblies.md#carry-a-profile-around-a-corner). | Below the return, with both faces visible. |
| Two diagonal braces cross or arched hoods leave a hole | [Construct the shared corner](assemblies.md#join-hoods-and-consoles) on the bisector. | Plan, soffit and an oblique across the junction. |
| A rooflight clips a chimney or sits on uncut lead | [Cut the deck](assemblies.md#fit-the-roof-inside-the-parapet) and [declare solid clearances](#declare-solid-clearances). | Plan at the stack foot and a section through the light. |
| Stairs flicker or the walker rises beside the steps | [Share one stair plan](assemblies.md#build-a-walkable-monumental-stair) and remove duplicate horizontal faces. | Moving towards the first riser, across the landing and along each cheek. |
| A long box with a decorated front and flat ends | Split at actual party walls, changes of bearing, height or setback. Give visible returns, rear wings and courts their own depth. Preserve a genuinely continuous terrace. | Along the street from both ends and over the roofs. |
| Stepped blocks under a ridge, gables like thin signs, stacks floating on slate | Use pitched planes, close the triangular ends, cut [gable openings](../src/architecture/gable.js) and seat stacks through the roof. Trace where roof planes meet, drain and end. | Roof and low oblique views. Look behind parapets. |
| A dark rectangle pasted onto masonry, a sill like a shelf, identical glass on every floor | Cut a reveal. Choose the joinery and pane layout from the source. Let the frame supply the sill unless a continuous sill replaces it. | Standing against the wall, looking along the reveals, then at night. |
| An arch made of straight sticks, bright cracks at the joints, bars ending in glass | [Build the head as one assembly](openings.md#pointed-arches-and-tracery). Check the spaces enclosed by the stonework. | Front-on at the head, then from below. |
| A window crossed by a coping, diagonal, pediment, band or roof | [Reserve the full opening](openings.md#keep-structure-out-of-the-glass) before placing the surrounding work. | Front, back of the parapet and both obliques. |
| A stack of glass boxes with pale floating shelves between floors | [Use one continuous bay](openings.md#bays-doors-and-shopfronts) with measured returns, a base, apron between tiers and a cap. | From the foot of the bay and down the pavement. |
| A shop that reads as a sign glued to a wall | Recess the entrance, turn the display into it, support the fascia and put goods behind the plate. | Both oblique entrance views. |
| Pristine flat plaster, wallpaper brick, a dark stripe repeating on every house | Assign [material roles](../src/architecture/materials.js), carry the bond across cuts and check the shared finish. Use physical relief for projecting courses and dressings. | Across a party wall, in shade and in grazing light. |
| A passage painted black or an open arch with an invisible wall | Build the occupied cheeks, soffit and floor. Use [`passage`](../src/architecture/range.js) or [`gateTower`](../src/architecture/stoneRange.js) where the section fits. Split obstacles around the route. | Plan, vertical section and [pedestrian links](workshop.md#check-pedestrian-links) covering both thresholds. |

**Check the silhouette.** Imagine the model in a single colour. Can you still tell a carved arch from a pitched roof, see where a sash slides, and follow the shop window back to its door? Boxes are useful for solid cores, straight rails and hidden backing. Spend geometry where it changes the silhouette, casts a shadow, reveals thickness or exposes a gap between parts. A plain wall in the photograph can stay plain.

### Read junction findings

Run `sheet` for the affected assembly. In `issues`, find `kind: "junction"`. Read `building`, `elevation` when available, `reason` and `count`. For a repeated measured fault, `mm` records the worst discrepancy, `at` its survey position and `level` its height. Some findings have no measured distance.

| Finding from the [workshop](../tools/oxjoints.js) | First thing to check |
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

**Read the seat from the underside.** The [attachment check](../tools/oxphysical.js) follows contacts between boxes, gables, cylinders, balls and the emitted pieces of the shared stack builders. It includes the lofted shoulders of [roofStack](../src/architecture/roofs/assembly.js). Bounding boxes narrow the search. The contact test compares oriented boxes and transformed triangles within 2 mm. A chain reaching the building datum within 20 mm, or touching a custom surface such as a roof plane, has a possible seat. Terrain-following builders use the local ground under each vertex. Their deformed triangles also supply the survey heights in the device comparison. A separate set of nine vertical probes measures the gap under a detached chain where the probes hit its underside.

For a floating chimney, locate the lowest course, the cut through the slope and the adjacent uncut roof plane. Check the correct frame, yaw, depth and ridge height. Derive the foot and flashing from that roof section. Keep the surveyed chimney axis and pot height unless the evidence changes them. At a shared wall, include the adjoining roof before lowering the breast. For a projecting fitting, find the bracket or fixing. A rail touching its own end caps can still lack a bearing at either end.

Contact in this check means geometric contact. A collision, a light bracket touching glazing or a single touching corner can connect the whole assembly. Custom surfaces outside tagged stacks can act as hosts without a check of their own support. Detached ornaments, intentionally separate stock and unloaded neighbours need interpretation. Use [declared clearances](#declare-solid-clearances) for interference, [junction findings](#read-junction-findings) for required bearings and the [simulation’s pedestrian network](workshop.md#check-pedestrian-links) for walking space.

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

The [geometry walker](../tools/oxmembers.js) reads original, unlit instance buffers and slices of merged relief. It restores the measured joinery offsets and transforms triangle vertices into survey metres. The [comparison](../tools/oxdetail.py) matches occurrences, including repeated copies, by owner, profile and positioned geometry rounded to millimetres. Batches may have different names, packing and order. The display distance belongs to the individual instance's band.

- **No matching geometry on touch** means no exact occurrence or unique, geometrically similar alternative survived. Compare the largest examples first. A different construction or a change of part ID can still yield both a missing member and a `touchOnly` occurrence.
- **Shorter touch range** means the member survives nearby. Read `desktopRange_m` and `touchRange_m` against the viewing distance. Null means no finite cutoff. Changes still visible at 800 m or more go to `detailLoss.variations` and `summary.distantRange`. They cannot explain a missing latch at arm's length.
- **Simplified on touch** in `variations` means fewer triangles at the same address. A denser equivalent counts as `retessellated`. For custom meshes with at least 16 triangles, different triangle counts and the same profile, check centre and spans within 2 mm, area within 3%, summed unsigned projection differences within 4% of surface area, and surface centroid within 3 mm or 0.5% of each span, whichever is greater. This estimate can miss local cuts. Inspect the opening itself.
- `summary.matched` includes these equivalents and members with changed ranges. `matched + missing` counts desktop occurrences. `matched + touchOnly` counts touch occurrences. Each finding groups repeated occurrences by address, profile and ranges. `count`, `triangles` and `touchTriangles` cover the group. `at`, `level` and `span_mm` describe a large example. Check both ends of a repeated run.
- Prefer a tagged part. `inferred` means the centre fitted just one range envelope with a 0.6 m margin. `inferredPart` means it fell within a single declared fitting on that elevation. Resolve ambiguities against the named source and view. Unassigned members can still affect contacts and occlusion but cannot reliably be charged to one building.

#### Keep a small support with its assembly

At [2–3 High Street](../src/districts/central/salterBank.js), look along the rail below the banking hall window. Fifteen balusters carry it. Each has a slender shaft and a swelling foot. Use `retain(s,'hall-balustrade')` to give all thirty short pieces the viewing distance of their rails. Compare the gaps, the bearings and their shadows from the side.

```sh
./oxford sheet high-street/2-3 --elevation front --part hall --views front,oblique --session bank-hall --touch --detail-loss
./oxford sheet high-street/2-3 --elevation front --part hall --views front,oblique --session bank-hall
```

Use [retain](../src/core/placement.js) on the smallest frame containing the connected solids. At [Old Hall](../src/colleges/ladyMargaretOldHall.js), the shaft, necking, capital and abacus must meet below the porch arch. At [St Hugh’s](../src/colleges/stHughsGarden.js) the handrail needs the slender bars socketed in the steps. Preserve the observed sections and materials.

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

Give a clipped course an `assembly` name to retain the short lengths between its openings. At [St Hilda’s](../src/colleges/stHildasNorth.js), `assembly:'porch-bands'` carries each dark brick band through the narrow piers between the attic lights. Each fragment shares the same minimum range.

Read `detailLoss.summary.retainedMissing` first. It includes whole named assemblies absent on touch. In `physical.assemblies` check the surviving rigid members for `detached` and `belowMinimum`. The sheet frames the part and checks the host, so other elevations can contribute to the totals. Contact can run through a neighbouring member. Inspect each bearing from the side. Geometry comparisons cannot measure the effect of lighting, material loss, atmospheric contrast or runtime streaming.

### Declare solid clearances

Use the [solid checker](../tools/oxsolids.js) for parts that must stay clear even when they belong to different elevations. Declare both in the same workshop build. Derive the volumes from the same dimensions used to draw them. For example, inside the wing roof loop, `group` identifies the wing and `i` identifies the pair.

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

For new sites, start with [survey and inspection](../AGENTS.md#survey-and-iterate-with-the-agent-cli). The [workshop](../tools/oxdevelop.js) covers registered builders. For a site outside it, use [city rendering](workshop.md#measured-frontages). For a shared street, follow [the plot assignment rules](../AGENTS.md#assign-and-build-complete-plots) and use the same reference and bounds throughout. Run [the area check](survey.md#area-checks) once across the joined work. A footprint score cannot detect a window fault.

| View | Ask before moving on |
| --- | --- |
| Elevation beside the source | Do roof breaks, solid piers, sill levels, light counts and asymmetries match? Can you account for every entrance? |
| Window head beside a close photograph | Trace each opening through the stone, including the spaces between the main lights. Which cusps frame glass, which are blind, and where do the branches meet the mullions? Compare the narrow and wide versions before repeating either. |
| Across adjacent bays | Follow one course from end to end in the photograph and then in the model. At [Balliol](../src/colleges/balliolOriels.js), the same moulding stays level over single lights, rises over selected pairs and returns around the oriel cheeks. |
| Looking up from the pavement | Trace the shadow under the cornice, the junction of dormer and roof slope, and the outline of the ridge. What is visible between the gables? |
| Left, right and directly underneath | Can you see wall thickness and returns? Are there bright seams, missing soffits, floating signs or trim crossing glass? |
| Entrance and night | Does the step meet the paving? Does the door clear its case? Does lit glass leak beyond the frame or through the wall? |
| Roof and context | Is a chimney buried, a roof cut off, a neighbour covered, or a side wall exposed without a finish? |
| Near and far views along the street | Does the silhouette survive changes of detail? Look for holes, missing glazing and isolated ornaments. Include projecting displays and passage mouths in the bounds of the pedestrian check. |

Use the [scene checks](../AGENTS.md#check-and-package-scene-changes) for the finished change. Lint catches invalid dimensions, missing cuts and overlapping declared apertures. Use a close view for bespoke geometry such as mouldings and tracery.

### Check the block before detailing

| Early sign | Check before adding more geometry |
| --- | --- |
| The same edge of several buildings misses the map | Recheck the plate date, scale, rotation and a third control point. Look for a whole street or plot boundary that moved. |
| A road, pen, gateway or adjoining plot occupies the proposed shell | Share the two conflicting lines in metres with the area owner. Resolve where the road and the boundary belong together. Confirm that a resident link crosses the gap and inspect `walking.pedestrians.blocked`. |
| A single rectangle fits the outer perimeter | Trace each court, light well and passage. Split the footprint and obstacles around open ground. For a covered walk, trace the surveyed cover and block only the room and posts. |
| Similar houses differ only in tint or signage | Compare bay counts, storeys, door handing, party stacks and rear outriggers. Preserve an evidenced common rhythm. Leave unsupported distinctions conjectural. |
| The street looks complete but the back is blank | Identify what faces a yard, another wall or a public view. Check the whole rear elevation and the upper wall above a lower neighbour. Give service doors a destination. Keep blind walls where justified. |
| A tool reports no wall candidates | Check the measured range count and the footprint area outside V2. Inspect older geometry and inset wings separately. Check upper levels even where a shared wall hides the ground floor. |
