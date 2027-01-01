# Model a street at walking distance

A person can cross Broad Street, stand against the wall and look straight up. Give them something true to see on the way in. The return of a chamfer into a brick joint on a small terrace deserves as much attention as the tracery at Exeter.

## Field checklist

1. **Locate the plot.** Run `./oxford packet exeter/broad/west` with the actual ID. Find the owner, neighbours, entrances and existing work. [Read the site](docs/setting-out.md#read-the-site). Choose a coherent date in 1897–1914. Record what the evidence fixes, what you deduced and what remains uncertain beside the model.
2. **Read in both directions.** Trace party walls, skyline, floors and passages. Then count panes, follow joints, find which way the door opens. If the last bay cannot fit, use that observation to revisit the plan. Keep a separate count from the photograph.
3. **Build a hard section.** Use [a measured frame](docs/setting-out.md#choose-the-builder). Carry one bay from the pavement through the roof and round a corner. Cut the wall, fit its lining, seat the joinery, close the returns. Look under the projecting parts. Solve the awkward meeting before multiplying it.
4. **Walk towards it.** Run `./oxford check ID`. Open the board. Find the same small feature in the original and the model. Look across its depth. If the closest frame misses it, [aim a part, street eye or cut](docs/workshop.md#building-workshop). Inspect each side of the opening where the materials meet.
5. **Finish the range.** Follow the exceptions in the sources, including the shop next door, the back of the parapet, party walls exposed by a lower roof and yards seen through gates. Check one ordinary bay and the most different one in context. Give each yard its finish on the survey plan. Share edges with the adjoining walls and [check the resulting ground textures](docs/survey.md#ground-finishes). For changed access, [check the pedestrian network across the affected area](docs/survey.md#area-checks).
6. **[Connect every new interior to the city](#connect-an-interior-to-the-city).** Follow someone in from a street you know and back out at the end of their day.

A narrow repair can stay narrow. Keep the original view for comparison. Ask what a change to this part reveals behind it.

## Shopfronts

Model the actual shopfront for the address and date. Never substitute a stock shopfront. Start with a dated view and trace the whole frontage between the party walls. Locate the entrance, measure the stallboard and fascia, count the panes and follow the glazing around the lobby and corner returns. Check the lettering, blind fittings and display depth against the source. Compare surviving work in Street View with the period evidence before carrying it back in time.

Reuse the construction of individual parts where it fits. Set out their sizes, sections and positions for this shop. Record missing evidence beside the model and keep uncertain details provisional. A directory entry identifies a trader, but cannot tell you how the window was built.

## What should resolve as you approach?

| Eye position | Read the construction | Try to disprove it |
| --- | --- | --- |
| Across the district, about 100 m | Roof pitches, setbacks, stacks and gaps identify the block | Look back from the other approach. A hidden wing may dominate there. |
| Across the street, about 15 m | Openings have depths, heads have bearings, bays have supports and the eaves turn | Follow one line past the corner. Find the exceptions on the source before counting the model. |
| On the footway, about 2 m | Glass sits behind putty, sashes pass one another, thresholds meet the step and the rainwater has a way out | Look along the face. Check which edges hide the next bay and where daylight comes through. |
| Within reach, 30–60 cm | Beads, rebates, clips, joints, weathering and tool cuts have a section of their own | Lower the eye below the sill. Follow the drip back towards the wall. Can water run back under it? |

These distances describe questions. Use the actual viewing positions available on site. At arm’s length **5–20 mm is ordinary construction**. A 150 mm frame may have a 12 mm stop, a 4 mm quirk and a thin bed of putty. Follow a still finer edge when it changes the light, the joint or the opening. Use metres, so 6 mm is `.006`. There is no minimum feature size, detail quota or per-building geometry budget.

A severe plain wall can be exactly right. A photograph that cannot resolve the maker’s mark still tells you where the sill sheds water. Infer necessary construction from a dated local analogue, keep that choice explicit and leave unsupported decoration out. A footprint alone supports provisional massing. It cannot identify an occupier or establish a finished frontage.

## Connect an interior to the city

Plan the journeys while setting out the rooms. Where does a worker live? Which gate does a delivery use? Where can the next caller wait while a cart goes by?

- Give staff real homes and jobs in the Oxford population. Route residents and visitors on the city's walking network. Carry the same identity and appearance through the entrance, across landings and up the stairs to the right desk, bench or seat. Keep one body per person, including while they wait at the threshold.
- Let arrival govern attendance. Show the start and end of work, including clocking in and out where appropriate, reliefs and journeys to meals. Follow departures home or on to other commitments. Use the city clock and keep identity, location and duties consistent across camera changes, saved sessions and time jumps.
- Trace supplies and finished goods through actual openings. Give a parcel to one pair of hands at a time. Fit each reach, load and tool to the work and let the contact make the sound. Listen through the door and from the floor above. Keep inferred staffing, hours and equipment distinct from the evidence.
- Use the [automatic pedestrian check](docs/survey.md#area-checks) on the approach and doorway lint at registered thresholds. Check coverage around furniture, waiting space and changes of level. In the [compiled simulation](docs/survey.md#simulate-street-movement), follow one resident ID on the street, at the activity and on the return trip. Inspect the same room outside its busy hours.

At Cooper’s, follow [the resident’s shift](sim/core/src/population/cooper.rs) through [the passage and stairs](sim/core/src/services/town/cooper/routes.rs) to [the work itself](sim/core/src/services/town/cooper.rs). In **City & time**, select the factory time clock and wait for a clock-in or clock-out. For a particular worker, take an ID from `summary.population.cooper.roster` in `./oxford simulate --inspect` and use `--person ID`. The post stays with the works. The resident ID travels home.

For [a collection](sim/core/src/population/cooper/orders.rs), follow `summary.population.cooper.nextOrder.id` from home to the counter. Use that ID with `--person` and `--target` for both `--until order_collected` and `--until order_home`. Save at the handover and resume the same session for the return. Check which pair of hands holds the parcel on either side of the exchange and where the parcel leaves the street.

## Choose a construction

| Problem | Start with |
| --- | --- |
| Plot, paired houses, changes of level, returns, opening schedule or saved drawings | [Setting out](docs/setting-out.md) |
| Doors, masonry, windows, tracery, shop joinery and stock | [Openings](docs/openings.md) |
| Arches, classical orders, stairs, roofs, mouldings, sweeps and lofts | [Assemblies and geometry](docs/assemblies.md) |
| A difficult close view | [Four sections to inspect](docs/close-work.md) |
| Alley, wall depth, shop return, canted bay, party wall or stepped wing | [Street details](docs/street-details.md) |
| Runout, carved supports, glazing, paint, leadwork or spiral stairs | [Carving and interiors](docs/carving-and-interiors.md) |
| Missing member, obstruction, bad contact, lost detail or misplaced opening | [Inspect and diagnose](docs/inspect-model.md) |

`./oxford guide roofPlanes --limit 2` finds the relevant passages. `./oxford recipe roofPlanes --limit 2` finds implementations and callers. A builder supplies construction. Its defaults cannot determine the correct elevation of another house.

## Repetition and distance

- Give every visible change of section a reason. A projecting edge needs a soffit, a moulding needs an end and a glazed cut needs a view behind it. Use geometry for silhouettes, shadows, occlusion and parallax. Use the material for surface grain, small colour changes and reflection.
- Share identical profiles, leaves and assemblies. Vary the dimensions that actually vary. Preserve the unusual spacing of the last light, the blind stair window and the join with the older house. [Saved drawings](docs/setting-out.md#reuse-a-local-house-plan) can carry custom relief.
- Use [curves and sections](docs/assemblies.md#sweep-loft-and-turn-a-section) in metres. Keep the springing, cusp, tangent and termination exact. Set intermediate samples from the chord error. Use corresponding samples through a splay.
- Compare a representative close view on both device profiles when changing shared geometry. If a rail survives without its supports, [keep the assembly together](docs/inspect-model.md#keep-a-small-support-with-its-assembly). A clean physical check cannot detect the missing feature nobody modelled.
