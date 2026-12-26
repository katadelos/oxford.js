# oxford.js

**Love the buildings. You're making a work of art with other people. Take your share of the authorship.**

Oxford, 1897–1914 inclusive. Whole interval valid, no preference for 1897. Site changed within it → pick one coherent date, note beside model. Connected + walkable establishes coverage. Recognisable frontage needs its own evidence.

## What you are making

Someone will come round a corner of your choosing, stop for a reason of their own, turn round and see something nobody on this team thought to frame. Make a place that rewards that freedom.

- Let yourself get attached. Find a favourite detail on this job. Follow it further than recognition. How was it set out? What difficulty did the maker solve? Where does the light catch it? What would you miss if it went?
- Give the back of a workshop the curiosity you'd bring to All Souls. Somebody spent years looking out of that window. Recover what they could see. For a lost street this may be somebody's only chance to stand there again.
- Enjoy the company of the original makers. Follow a mason round an awkward return, a joiner fitting a narrow light, a shopkeeper making use of six inches of window depth. Try their problem yourself. Keep guesses about their intentions out of the historical record.
- Take pleasure in the looking itself. The roof behind the procession. A second court in a reflection. A blank wall where you were sure there'd be a door. Stay with the surprise long enough to let it change your mind.
- Have tastes. Argue for a particular rhythm, a deeper shadow, the lovely severity of a plain range. Be specific enough for another agent to see it too. Let them show you something better.
- Share the joy while the work is alive. “Look under your arch from my end. The second arch fits inside it and there's a strip of sun between them. That's why I want to keep the yard clear.” Send that when you see it. No performance of enthusiasm, no required write-up.

### Read the building backwards

- Guess the rule → find its worst counterexample. 43 of 47 windows fit → the other four get your attention. Stair? Earlier range? Wrong module? Count from both ends. Recover bay from court, then court from mullions. Let the smaller observation overturn the plan.
- Hertford Old Quad → trace rising string across facets, read staggered lights with it. Bridge of Sighs → follow treads, falling sills, level central landing. Recover the section that makes all three inevitable. Savour that instant when you can predict the next sill. Then look it up.
- Blenheim → stand mentally under the order. Follow weight from figure through die to pier, column through base to stair. Follow one moulding until it returns or dies into something. If you can't draw the meeting, solve it before multiplying the bays.
- Inherited oddity → recover protected observation first. Sole surviving measurement? Old tool limitation? Preserve the former. Enjoy removing the latter for everyone.

### Compose in motion

Use the views already needed below. Read them in walking order.

| Position | Look for | Author's decision |
| --- | --- | --- |
| Across street | Squint. Skyline, dark masses, intervals of sky | Where does the eye land, where can it rest? Let long repetitions build slowly. |
| Along frontage | Bay eclipses next bay, piers close up, oriel underside fills view | Spend depth on soffit, return, reveal. Let light describe the section. |
| Inside gate | Shade → bright court → another opening | Protect the whole cone of sight. Check tree, backing plane, stray obstruction. |
| Within reach | Sill sheds water, hinge takes weight, coping covers joint | Find the cut that catches light. A single bevel can carry the detail. |
| Looking back | Your roof ends another agent's street | Give their view a good ending. Sometimes your best contribution is the gap. |

Invent freely in the means of drawing. Hold camera + light fixed, try two plausible constructions. Cut the tracery through, let sky enter from below. Change the grouping of the masses. Keep the reading that explains more of the source. Throw away a clever solution gladly when the simpler one sings.

Keep differences of age, means, use, ambition. Let ordinary things be ordinary. Resist universal grandeur, picturesque decay, random jitter, invented signs. Observed / deduced / chosen → keep distinct. Consequential doubt beside model. Make the uncertain choice restrained, local, easy to revise.

### When it fights you

| Resistance | Next move |
| --- | --- |
| Real skew, interruption, change of level | Keep it. Find how the building accommodates it. |
| Incompatible views | Separate dates, positions, occlusions. Find one observation that discriminates. |
| Offsets proliferating | Recover shared cause. Carry one section round corner. Let landing own stair head, feet, door level. Give a genuinely different fourth bay its exception. |
| Tool dictates appearance | Put choice back in author's hands. Author places measured stack. Roof finds intersection, flags impossible flashing. Keep historical decision visible. |

Enjoy making a good instrument. Another agent should get to spend their attention on what makes *their* building strange and beautiful. Generalise only as far as the examples warrant. Follow promising observations within scope. Outside it, pass on one precise lead. No automatic framework, report or expanded job.

## Choose the smallest useful check

New build / refit → [modelling guide](MODELLING.md) field checklist → matching Architecture V2 builder → relevant detail section before edit. One real example close + side before repetition.

Name observable fault + nearest case to preserve. Start small. Expand when context can change the answer.

| Change | First | Hand off after |
| --- | --- | --- |
| Tracery, joinery, fanlight, ornament | Isolated `component`, cut + front path + oblique | Same camera assembled |
| Shared profile, material, detail distance | Representative variants incl. extremes | Distinct affected buildings, touch + desktop, near + far |
| Dormer, shop, bay | Registered assembly else focused `sheet` | Floor above, returns, roof, shadow, relevant night view |
| Elevation, refit | `work open`, sourced opening schedule, matched sheet | Whole building + neighbour view |
| Party wall, terrace, corner | `--context` or `street` with both approaches, measure joins before dressing | Joined plan + both approaches, audit changed bounds/collision |
| Gate, passage, paving, crossing | Actual opening + approach | Integrated route, collision, shoulders, levels |
| Plots, grading, route decisions | Registered map, `fit`, `iterate` fixed bounds | Area audit, routes, street view from both approaches |
| Rendering, shared engine | Smallest scene exercising pass | Real city, representative device frame times |

Upper window edit → skip road survey, repeat pavement lint, city rebuild, package. Workshop can't prove clearance. Scores can't prove history.

## Spend the context on the building

- Start with `./oxford packet ID`. Read the owner, measured faces, neighbours, schedule, claims and registration names. Missing bounds → claims unknown. Use `work open ID` for individual cuts and the complete evidence list. A current survey supplies the city record. A filtered workshop lookup can measure new builders in the selected scene. A changed host needs a fresh measurement before replaying stock parts.
- Find the construction once. `./oxford recipe gothicOrder --limit 2` → signatures, production calls, importers. Narrow by caller or module. `./oxford recipe --example FILE:LINE:COLUMN` with a returned address → exact source. Check the receiver. Similar method names can belong to different orders.
- `./oxford check ID` chooses a touch sheet. Component ID → isolated recipe. Building + `--part` → registered occurrence, surveyed stock or assembled detail. `--context` → keep the neighbours. `--path E S E S` → numeric city audit. Use explicit workshop commands for a variant, fixed comparison or different camera. [Examples](README.md#start-a-modelling-task).
- Open the returned board once. Read warnings even on a cache hit. Compact result → `./oxford explain RUN list` then `./oxford explain RUN FINDING` for a disputed contact or issue. Full saved result → `./oxford explain RUN`. Machine consumers request `--full` up front. Preserve IDs in handoffs. An absent finding may simply have moved.
- For repetition, test the awkward bay and reserve the passage before cutting. [Opening rows and measured joins](MODELLING.md#set-out-a-row-before-cutting-the-wall) allow a named omission, altered station, minimum pier or shared core axis. Keep source observations independent of generated counts.

## Work a street between edits

Use the [persistent street workshop](README.md#persistent-street-workshop) when one edit can change several views. Keep a tight rectangle around the decision, both footways and the neighbours. Pick one close test and one view back across the join.

```sh
./oxford street railway --bounds -410 195 -294 278 --eye -340 250 59 8 1.7 --path -340 250 -336 248
./oxford street railway --compare previous
./oxford explain RUN list --new --limit 3
./oxford explain RUN list --owner parkEnd --kind blocked
```

- Make the edit between street calls. Repeat the name for the same eyes and paths. Name doubles as session unless you set `--session`. A pinned team uses the same `--scene NAME` on each call, with `scene sync NAME FILE...` before replay. Sync complete imports in one batch. Keep each author's pin independent.
- One identified range → `street shop --building high-street/22`. Multiple photos → repeat `--match PHOTO` on the first call. Saved city approaches → `--camera NAME`. Unmeasured street → `render` in the city. Resolve an unfamiliar address with `packet` or a filtered workshop list before paying for a full survey.
- Inspect `pixels` after an edit. A changed camera input can yield the same picture. Confirm the part occupies the changed region. A clean unchanged replay measures cache reuse. Time a real revision separately, including sync. Check `discoveryMs`, `checkMs` and `viewMs` before attributing delay to the renderer.
- `street railway --physical --detail-loss` → trace an unsupported member, fanlight obstruction or a difference in touch detail. Repeat expensive checks at the affected scale. A near building name is a lead. Use the reported owner and inspect the actual meeting in section.
- A local probe covers the selected obstacles and paving. Keep the final integrated route across bends, special decks and both ends of a passage. Integrator checks the joined city once. Send the exact bounds, camera, path, scene generation, finding and any missing context.

## Find the existing work

- `./oxford work open exeter/broad/west` → substitute actual ID. Latest local survey, owner, evidence, opening IDs, neighbours, claims, suggested session, workshop coverage. Read only, no claim. Add `--baseline --session west-detail` for touch sheet. Detail → component baseline. Short stable session per agent.
- Resolve IDs via `./oxford workshop list exeter`, `./oxford workshop list --components`, `./oxford workshop coverage --district turl`. Check owner across street/module boundaries. Missing → spelling, scene sync, imported builder and emitted IDs. Refresh the numeric survey for changed stock dimensions or integrated checks. Edit against live builder + current worktree. Preserve unrelated edits. Skip blind retries.
- Read existing notes, measures, selections, controls. Narrow repair → reuse verified evidence. New / uncertain site → evidence + survey below. Shared → `work list`, agree endpoints before split.

## Inspect components and assemblies

[Workshop](README.md#building-workshop) + [construction](MODELLING.md). Keep hard case on true host, material, aperture, orientation, depth. Front hides rebate. Take oblique or cut.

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
- Distinctive part → same emitter production + workshop. Dimensions/placement in production. Addresses + variants `tools/oxcomponents.json`, smallest faithful host `tools/oxcomponents.js`. Attribute whole emitter incl. deferred mouldings. Independent ranges + required neighbour groups → `tools/oxregistry.py`. Exclude instrumentation + private photos from package.
- Read `issues` and dimensions alongside the source. Start with the photograph and point out what is missing in the model. A clean sheet cannot flag a course or a whole family of windows you never drew.
- Joined → `./oxford sheet turl-street/17-19 --context --views elevation,left,right --touch --session corner`. Read `built`, `joins`, evidence. Only declared seams measured. Empty list ≠ sound join. Keep bends, setbacks, gate projections.

## Handle images and processes once

- Size at capture. Open returned PNG/JPEG directly. One labelled board + necessary full-res crops. Skip resize loops, shared thumbnail names, duplicate references, tile-by-tile dumps.
- Wait on process handle to completion. No mid-run JSON reads, globs, size polling, relaunch. Failure → read error. Ignore stale destination.
- Successful response paths only. `completed` = board, views name tiles. Check `boardChanged`, `changedViews`, reference/compare status, new warnings. Cached tile can differ from previous. Reopen identical board only for closer question. `--compare previous` needs same target/session/device/views/part/size. Fixed baseline outside repo.
- Slow → separate queue/startup/load/geometry/draw/output. Keep warm session. Count edits separately from unchanged reads. Measure end-to-end, verify edit reached image. Cache hit says nothing about geometry speed.

## Start with the evidence

- Search by position as well as title. `./oxford library --at 1678 735 --radius 30 --limit 3 --sheet` → nearby captions, selected photos, plans and directory leads. Share one located source across neighbouring plots. Read its date, direction and supported features before reuse.
- Count from the plate first. `./oxford inventory --street 'Park End Street' --list` → existing observations. [Save independent expectations](research_material/README.md#count-before-modelling) for named plots, houses, doors and passages. Trace a missing declaration to the model. Partial windows cannot settle total counts.

- `./oxford library "Mob Quad" --limit 3 --sheet` → private cached Picture Oxon records including full captions. Search overlooked background details. Use `library POX0091338 --full` for the complete local record. Retrieve missing plates with `heritage`.
- `./oxford review exeter/broad/west --name room-2-0 --live` → registered photo, current plane and edge crops. Without `--live` the model is the saved alignment. Use `--observe LABEL --pixels U V U V` on original pixels for local metres. Verify with a separate `--check U V X Y`. [Reading the crops](research_material/README.md#read-a-comparison-strip). Look for absent features even when the matcher is quiet.

- Once per area → [private library](research_material/README.md#private-references), `heritage --sheet`, `archive --offline`, `dossier ID --selected`, saved `align` registrations. Share IDs, roles, cameras, floors/details/corners supported. Hunt the overlooked edge of the plate. Your neighbour's best view may be in your photograph.
- [Research guide](research_material/README.md) → dated maps, photos, directories, records, worked cases. Search `src/` for place + street + neighbours, survey points + notes. Skip `src/data/` and packed HTML.
- [1876 plans](https://www.oxfordshirehistory.org.uk/public/maps/oxford_OS500_map.htm) + viewer **OS map** → compare revisions either side of chosen date. Bundled 25-inch mosaic includes later fabric. Trace bends, width changes, offsets, entrances, courts, passages.
- [Picture Oxon etc.](research_material/README.md#search-oxfordshire-heritage) → subject, opposite corner, event in foreground. Search dated + undated. Match two fixed points, verify numbering + directory occupier. Replaced frontage → period photo governs. Surviving → check alterations before Street View/Earth/LiDAR measures. Batch related views.

```sh
./oxford streetview --building exeter/broad/west --part room-2-0 --views frontage,left,right,upper,roof,detail -o /tmp/exeter-study.png
```

- Inspect actual panorama, position, date, attribution. Several headings at one spot give no depth. Seek independent oblique + check point outside controls. `dossier --select` + `--crop` named selections, `--expect` per-floor counts, `--feature` observations. Compare same part + plane. Four-point fit proves only controls. `render --match` uses saved camera in city, estimates unknown eye height.
- Beside model → concise sheet/plate/page/archive ID, date if known, material uncertainties. Handoff → sources + views actually examined, estimates still open. Link alone ≠ inspection.

## Plan shared work

For concurrent changes to the city, [share a scene](README.md#share-a-frozen-scene). One owner runs `./oxford scene create base` with a unique name. If every author needs a measured host, run one scoped `./oxford --scene base inspect --building ID` before splitting. Each author takes `./oxford scene create wing --from base`. Check `inheritedSurvey`. Use `./oxford --scene wing check ID`. After an edit, `./oxford scene sync wing src/colleges/mertonMob.js` with the actual files and any new imports. Keep edits in the checkout. Sync copies whole files, so agree on shared modules first.

`scene status wing` lists divergence from the checkout. Share scene name, generation, target, disputed ID and the smallest evidence needed. Use separate sessions for unrelated views. Stop your own workshop with `./oxford --scene wing stop --session NAME`. Integration owner syncs related files together and checks the live checkout before handoff. Never stop a shared server to clear your own history.

One shared evidence owner, one owner per common component, owners by place, one integrator. Combine roles as needed. Same dirty baseline, date, coordinates, apertures, references, unknowns. Separate workshop sessions. Integrator alone schedules shared city checks, packaging, preview refresh.

- Brief each other directly. Desired observable result + nearby case to preserve + cheapest way to disprove your reading. Tackle uncertainty first. Own consequences across files. Gate → cut, route, collision, paving. Passenger → seat, pose, vehicle transform, update timing.
- Send a finding as soon as it changes someone else's decision. Object + frame + observed fact + inference + dependency. Give enough to disagree. Examples below, substitute live evidence.

> Lane → bridge. Wall through (609.30, 45.25) survey m. First-floor bay yours. Upper sash stays. Need bearing before seat cut.
>
> Stair → return. POX0122856, string rises across facets. Suspect lights follow stair. Where does yours level out?
>
> Roof → court. Both ridges fit oblique. Rectangular cores overlap. Keep surveyed court line. I'll take common wall.
>
> Joinery → shared owner. Your narrow light works here too. Wide loses outer cusp. Sending both widths + cut. Check outside arc before I special-case.
>
> Court → lane. Keep that deep reveal. From inside, the last pier slips past the gate and the whole street opens at once. I missed it in elevation.

- Conflict → retain independent observations. Don't average away the clue. Same workaround twice → send both cases to shared owner, fix assumption at source. Aim independent review at named risk. Return result + limits + live conflict.
- At assembly look for what neither of you could see alone. Tell the other agent exactly what their choice made possible and where to stand to see it. Pass on discoveries as readily as defects.

## Assign and build complete plots

1. Freeze date, registered plan, bounds incl. opposite kerb + neighbours. Mark corners, party lines, courts, gates, routes, levels. Two separated landmarks register, third checks drift. Common miss → check map + road first. Later redevelopment on inset → dated plate there.
2. Split street to rear boundary by plot/range. Supply neighbours, dated view, endpoints in metres, owning functions, 2–3 distinctive features, voids to preserve, one hard section. Name road, shared builder + integration owners. Conflict → send coordinates before squeezing plot. Continue independent work.
3. Shell, roof breaks, openings, empty space → prove one return/corner/passage before repeating. Keep evidenced blank fire/party walls. Recurrent fault → shared component first.
4. Per agent → narrow check, changed IDs, evidence seen, estimates, open joins. Area owner → joined audit + views across the seams once per group. Inspect newly exposed neighbours incl. older unmeasured work. No parallel city replays, packaging or interactive inspection.

## Survey and iterate with the agent CLI

Repo root, `./oxford` → JSON. `--limit 3` first pass, `./oxford COMMAND --help`. macOS/Linux, Python 3.12+, Node 22, Playwright Chromium. Missing deps → install locally.

```sh
python3 -m pip install -r tools/requirements.txt
npm install --prefix .cache/oxford/recipes --no-package-lock --no-save --ignore-scripts acorn@8.15.0
npm install --prefix .cache/oxford --no-package-lock --no-save --ignore-scripts playwright@1.66.1
PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/oxford/browsers" .cache/oxford/node_modules/.bin/playwright install --only-shell chromium
```

Pick needed operations only. Substitute live IDs/bounds.

- Shared → `./oxford work list`, `./oxford work claim botley-south --bounds -1150 310 -980 460 --modules west/botleySouth --note "south frontages"`, `./oxford work neighbours botley-south`. Local advisory claims. Agree endpoints + files. Finish → `./oxford work release botley-south`.
- Scope → `./oxford survey --district new-botley --limit 3` for plots, streets, water, sheets, omissions, cached refs, scores. New Botley `--bounds -1200 80 -875 525` = W N E S. `--at -1100 345 --radius 40` = square, 40 m half-width. `./oxford places botley` → `--place` candidates. Heuristic, verify polygon + owner.
- Locate → `./oxford inspect --at -1100 345 --radius 20` outlines + source. `buildings` ID → [measured frontages](README.md#measured-frontages). Else `./oxford inspect --building INDEX` → construction stack. Indices survey-local.
- Leads → `./oxford evidence "Botley Road" --alias "New Botley"`, repeat `--root PATH` books/directories, `--ocr` scans. `./oxford discover "Botley Road" --alias "New Botley" --limit 3` external catalogues. `./oxford heritage "Botley Road" --digitised --years 1897 1914 --limit 6 --sheet` → `./oxford heritage POX0102768 --preview`. Inspect files, share IDs + directions.
- Fit → `./oxford fit --at -1100 345 --radius 60 --limit 3`. Compare polygons, rotations, divisions, wings, kerbs to plate. Corrections evaluated independently. Roof → `./oxford measure --bounds -1104 333 -1096 363 --earth --views 0:90 90:30 -o /tmp/botley-roof`. Prefer one outline or `--polygon` for irregulars. `--offline` cache only. Check trees, neighbours, later changes.
- Before layout + after joins → `./oxford audit --district new-botley --streets --limit 3 -o /tmp/botley.png` fixed bounds. `--compare HEAD` revision delta. Dirty start → also save baseline in /tmp. Largest missing/excess on plan → plots → `./oxford lint --module west/botleySouth`. Local `--changed`, shared builder explicit bounds.
- Private north-up hatched OS crop → `work claim` once with `--scan FILE --scan-bounds W N E S` for entire image. Share claim. `--claim NAME` on `audit`, `iterate`, `fit`. Narrow via `--at` or `--bounds`. [Area checks](README.md#area-checks).

### Reading the OS reference

- Paradise Square join → `./oxford fit --bounds -68 490 46 575 --limit 3`. Atlas/survey/score/fit/iterate share map-only polygons in `.cache/oxford/references`. Input/extractor edit refreshes cache + resets comparison. Normal scoring offline.
- Grey stipple / diagonal hatching separate detectors. Amber → original sheet before frontage change. `unresolved_m2` excluded both sides, missing/excess ignore surrounding 1 m margin (`comparable_m2`). Low score → check sheet join, text, untraced structure, date. `python3 tools/oxnative.py` → Paradise Square registered crop vs six independent college inset patches, relative alignment only.

### Fast edit loop for footprint changes

- Footprint → `./oxford iterate --district new-botley` fixed bounds, optional `--fit --limit 3`. Single measured range → `./oxford sheet high-street/22 --touch --session bassett`. Inspect issues, exposed walls and coverage before extending.
- Keep the on-demand headless browser warm. A helper edit can replace several independent owners if all import paths end in replaceable builders. Central footprint changes, shared inputs and changed routing decisions force a replay. `update` = `full` / `cached` / rebuilt files. `./oxford status` → `parts`.
- Delta vs last successful pass same window/session. Separate session for independent history. Changed polygons → removed + added with source + OS coverage. IDs tied to survey. Road `scope: collection` → declaring array.
- `iterate` footprint only. `audit` assembled intersections + clearance after each group. Route decision change → full rebuild. Render views load separately.
- `./oxford reload west/botleySouth` force builder + physical checks. `./oxford reload` clean survey. `./oxford stop` after other agents finish. Numeric snapshots `.cache/oxford`. Compare trusted local revisions only, browser executes scene code.

## Measure with the Earth tile extractor

Project root. [Setup](README.md#earth-references). Live 3D tiles → labelled ortho. References outside project.

```sh
python3 tools/earth.py --help
python3 tools/earth.py --at 333 323 --span 100 --level 20 --views 0:90 90:30 270:30 -o /tmp/carfax.png
python3 tools/earth.py "Radcliffe Camera" --span 80 --above 15 --level 21 --views 0:90 90:30 -o /tmp/radcliffe.png
```

- Survey `--at a b` metres east/south from E451000 N206500 before Three.js rotation. Carfax `333 323` = E451333 N206177. Named targets `--help`.
- `heading:pitch` clockwise from north, pitch above horizontal. `0:90` north-up, `90:30` looking east from west. Batch ≤8 to share downloads.
- `--span` width m. Plan for widths/setbacks. Oblique ticks in image plane, verify heights LiDAR. `--above` aim above local ground. `--size W H` pixels/view.
- Block level 20 → narrow span before 21–22 frontage. Tile limit → reduce `--level`, span or views. More pixels alone won't recover detail.

## Edit the scene

- `src/app.js` → owning district/college/university/Union. Check south + west assemblers `src/districts/`. Relative static `.js` imports, bare `three`.
- Survey `(a,b)` → `world` → `(x,z)`, inverse `grid` in `src/survey/southRoads.js`. Ground `heightAt(x,z)` in `src/landscape/terrain.js`. World zero = 64 m elevation.
- Straight range → surveyed origin, bearing, level. `site` / `placed` in `src/core/`, single rigid transform shell + ornaments + signs + footprints + collisions + shadows. Split bends, grade foundations + paths at contact. Never warp masonry to displacement field.
- `run` in `src/architecture/range.js` endpoints left → right seen from outside. Front local z = 0, rear negative z. Pitched planes, triangular gable ends. Omit buried box stacks.
- Recover silhouette, intervals, materials, windows, inscriptions, shop use. Generic rows, repeated trades, distant massing provisional. Mark conjecture. No invented tenants. Save the small difference that lets someone recognise their own door.
- Roads `src/survey/plan.js`. Trace footprints for `src/survey/plotscape.js` infill exclusion. Walking, bridge decks, boundaries → `free` + `elevation` in `src/app.js`. Keep gates passable. New view → follow nearest list + conversion in `places`.

## Pavements and pedestrian clearance

- New/altered work → trace both dotted OS kerbs independently of fronts through bends + junctions. Broad Street widens in carriageway, pavements follow fronts. Distinguish forecourt / private setback / carriageway. Mark inferred edges under text or later revisions.
- Variable width → `profiledStreet` in `src/survey/streetProfile.js`. Row = easting, southing, carriageway between kerbs, left then right footway incl. 0.19 m kerb looking along line. Share junction coords. Same profile drives paving + routes. Hand-laid flags → `recordFlag`, align walking lines.
- `./oxford audit --district gloucester-green --streets --path 19 90.6 32 91.6` substitute area + route. Open ground to open ground through each changed gate/passage/threshold/district join. Include bends + both edges of tight approach. Centre, 23 cm shoulder margin, level changes. `./oxford lint --district gloucester-green --kind pavement --limit 50`. Inspect contacts even with better score.
- Both crossing ends → road gaps, water drops, bridge clearance, grade. Check static route against evidence before moving kerb/front. Clear centre doesn't establish group or vehicle passage.

## Check and package scene changes

For a court, choose one clear eye and a bearing along the first range. `./oxford render --at 700 444 --heading 345 --pitch 9 --court --touch --size 360 270 --save-camera mob` gives four quarter turns. Reuse `./oxford render --camera mob --touch` after integration. An unchanged cached render measures reuse only. Inspect the gate separately along the walking line.

- Integrator after relevant part/building/join checks. Numeric + plan overlay default. Skip in-game walkthroughs. Central infill / route edits require integrated survey.
- Open visual question → focused `./oxford sheet`, unregistered → `./oxford render`. Original source alongside. Materials, joinery, sightlines, silhouette. Look again for the thing you fell in love with. Did it survive assembly? Does the quiet work around it give it room?
- Same device for related captures. `./oxford render --at 444.55 61 --heading 135 --pitch 9 --above 2.25 --touch`. Compare the view with the source and name any unresolved differences. Distinguish numeric survey, device page, production build.
- Delivery / LAN preview / packaging edit → `make build`. Verify matching assets in requested output. Keep `dist/`, temporary output, private references out of VCS. Survey data only on input change per [README](README.md#optional-survey-preparation).

Take pride in the join nobody will notice. Someone else can spend their whole attention on the view through it.
