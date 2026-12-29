# Finding evidence for Oxford in 1897–1914

Start with the street, the side of the street and the two nearest junctions. Trace the plot, date the building, then identify the occupier. Each step answers a different question.

## Start with the shared evidence

Pick the missing observation before you look for a view. A shop on a cut corner might need a roof count from across the street, a door on the splay, and the end of its fascia seen down the return. A wide shot can settle the first question and leave the other two open. Keep the questions and their sources separate.

1. Search the work area and adjacent streets in the local library. Check the **source inventory** before opening the builder. It can name an entire plot that has no model.
2. Open the plate. Identify the camera side, two fixed points and a feature outside them. Compare the directory in street order against the plan before putting a name on a shop.
3. Record the evidence that could falsify the proposed layout. Count from both ends, including blank bays, yard entries, ranges behind gaps and shared premises. Give each expectation a retrievable source and keep uncertainty explicit.
4. Build one awkward junction. Look along the edge and through the opening. Revisit the same source after checking the whole run. A matched count leaves the proportions, materials, visibility and route to verify.

### Search by subject and position

```sh
./oxford library --at 1678 735 --radius 30 --limit 3 --sheet
./oxford library --bounds -375 241 -352 278 --years 1897 1914 --full
./oxford library --building park-end/cooper --radius 24
./oxford library 'Cowley Rd' Lipton --alias 'Marston Street'
./oxford library --street 'Park End St' --alias 'Victoria Buildings' --sheet
./oxford inventory --bounds -375 241 -352 278 --list
```

All these lookups work offline. Coordinates use survey metres east and south from E451000 N206500. A radius is the half-width of the search square or margin around a surveyed footprint. `--building` needs a completed survey. A named scene uses its own survey and the same private sources as other teams.

Read `location` on each result. A direct link can identify the subject, an OS grid cell, a nearby building which cites the plate or the camera of a pinned panorama. A camera position alone does not locate the object depicted. A `nearby name` is a textual lead suggested by a street, viewpoint or inventory in the area. It can be anywhere along that street. OS references retain their cell extent. An area without indexed records can still have evidence. Repeat by name with the location filter removed.

The library combines deposited Picture Oxon captions with cached Heritage Search result pages, named private views, selection files and locally indexed directory pages. A `lead` has catalogue metadata only. Use `./oxford heritage POX0147141 --preview` for a missing image and inspect the original. `--sheet` uses only images available on the requested result page. `--full` exposes the locators, dates, rights information when available, stored paths and underlying fields.

- Search terms are combined. Each `--alias` supplies another way to match the whole query. Apostrophes, case, punctuation and common forms of Street, Road and Lane are normalised. `--street` focuses on the subject. An unrestricted query also searches credits, so a photographer's Park End Street address can bring up a view of Beckley.
- Records dated within or overlapping 1897–1914 receive priority among otherwise similar hits. `--years` requires an overlapping numeric date. Run a second pass without it for undated plates, older plans and later photographs of surviving details.
- Use `--offset` to continue. Search the cross street or an event's route. POX0102983 is catalogued under Gloucester Street, yet the small shops in the distance face George Street. POX0106012 names Cooper's in the title and Park End Street in the longer description.

### Share one located source

Use a small bounding rectangle for the fabric the plate supports. The position from which the photograph was taken can be quite different. Use an explicit role and a stable name. Multiple `--add` entries share the bounds and street.

```sh
./oxford library --bounds 1655 718 1687 751 --street 'Cowley Road' \
  --add cowley-marston 'Lipton’s corner and low adjoining range, 1900–10' POX0147141
./oxford library --at 1678 735 --limit 1 --full
./oxford dossier cowley-road/118-126 \
  --select corner 'Splayed corner and roof continuing over the shops' POX0147141
```

For a catalogue ID the link points to the shared record, including a subsequently downloaded preview. A local photograph, an existing `building:name`, or a completed `IMAGE.json#view` from Street View is pinned privately. Retrieve it as `local:NAME` in `--select`, `--reference` and `align --image`. A repeated name updates that association. Use distinct names when a plate supports several locations. A selection retains its own recorded role. Keep specific decisions beside the model with a stable source locator, especially where the private image is unavailable to another researcher.

### Count before modelling

A street inventory is independent of the survey and of a single building dossier. It is useful when a range crosses modules or has not been built yet. Start with `--list` to read or prepare observations without a browser. A check reads the last completed survey unless invoked by a workshop using its live model. Check the scene, survey timestamp and declared IDs before interpreting a discrepancy.

```sh
./oxford inventory --street 'Park End Street' --list
./oxford inventory --street 'Park End Street' --bounds -373 251 -351 277 \
  --source 'POX0106012, Taunt, 1906' \
  --expect park-end/cooper @building cart-way 1 'Carriage entry' \
  --expect park-end/cooper east 'light-*' 3 'Eastern three lights' \
  --expect park-end/cooper west 'light-*' 3 'Western three lights' --full
./oxford inventory --street 'Little Clarendon Street' \
  --source 'Kelly’s Oxfordshire, 1911, printed p.243, north side' \
  --plot little-clarendon/1-2 'Huggins, 1 and 2' \
  --plot little-clarendon/3 'Panting, 3' --list
```

New rows are provisional until the command includes `--save`. Use `--save --list` to record observations before a survey. This merges by **label** within the named street under `../oxford-reference/inventories/`. Reuse a label to correct one observation. Give independent or conflicting readings different labels and cite each. Supply `--confidence observed`, `deduced` or `chosen` for the new batch. Include the town, side or date in the street name when needed to distinguish two inventories. Add bounds for spatial lookup and area checks. Bounds describe the source group. A full survey compares every row in intersecting groups. In a street workshop, a partial view can only check declarations on buildings it has assembled. Include the whole inventory rectangle to check missing buildings and aggregate counts. Give each side or short run its own bounds for local editing.

| Observation | Declaration to compare |
| --- | --- |
| One separate building, including an absent one | `--plot ID LABEL` requires exactly one model with that ID |
| House divisions in a terrace | `--houses ID COUNT LABEL` counts model parts of kind `house` or the explicit `houses` total when individual house parts are absent |
| A door per dwelling, a blind return, a set of attic windows | `--expect ID ELEVATION PART_GLOB COUNT LABEL` counts named openings and parts across matching elevations. An expected zero still requires the elevation. |
| A passage or other whole-building feature | Use `@building` in place of the elevation for a model-level part |
| A run of individual building IDs | `--expect '*' @street 'beaumont/ne-?' 4 'North-east run'` counts distinct matching IDs in the survey. Anchor the pattern to the plot group. A wildcard can match slashes. |

For example, `./oxford inventory --street 'Osney Bridge Street' --full` separates the four front doors at Nos. 23–26 from the gate to the side entry. The plan and oblique establish the break. A terrace with three door declarations fails the door count even if its wall reaches both endpoints. A gate drawn with raw boxes can look correct and have no declared part. Inspect it, record the part at its real position and check the collision separately. A private gate can close an open strip. A public passage needs clear shoulders and a continuous surface.

Use `./oxford inventory BUILDING` for local expectations, or omit the ID to include street totals and missing plots. A missing elevation, a missing building, an unknown house count and a count discrepancy are separate findings. `no rows` and `no inventory` mean there is nothing to compare. An unlisted plot is invisible to these checks. A renamed ID can produce an apparent omission. Never copy emitted counts back into a source inventory to clear an issue.

For a full street read, prepare one private JSON file in the same form as an object in `inventory --list` under `inventories`. `./oxford inventory --file /tmp/park-end.json --full` compares the supplied group in isolation. Add `--save` to merge it into the private street record. A minimal example follows.

```json
{
  "street": "Park End Street",
  "bounds": [-373, 251, -351, 277],
  "rows": [
    {"building": "park-end/cooper", "kind": "item", "elevation": "@building",
     "match": "cart-way", "expected": 1, "label": "Carriage entry",
     "source": "POX0106012, Taunt, 1906", "confidence": "observed"}
  ]
}
```

## Private references

Use `./oxford archive URL [URL ...]` for individual public pages, images and PDFs. It reuses existing copies in `../oxford-reference` beside the checkout. Each directory holds the original and a `source.json` with the URL and retrieval date. For HTML, it also holds `text.txt` and lists linked pages and images in the metadata. Only the requested URLs are fetched. Use `--offline` to locate saved files and `--refresh` to replace them.

`./oxford evidence "Colin Lunn"` searches the library with the project notes and returns source links. Use `--ocr` for scanned material. Keep originals, extracts and images outside the repository and both viewer builds.

`./oxford dossier high-street/22` collects the last surveyed model, code location, neighbours, OS crop, cached LiDAR section and likely Oxford History entries in `../oxford-reference/dossiers/high-street/22/`. Verify suggested entries against the dated source. Use `--refresh` to update the survey or `--lidar` to fetch missing surface tiles. The options `--source`, `--division`, `--occupier`, `--measurement`, `--note` and `--camera` append local research.

### Select evidence once

Search the local library first. Use `heritage --thumbnail --sheet` to choose records, then `heritage POX… --preview` for detail. `pull --sheet` also accepts a mixture of catalogue IDs. Keep the original, date, credit and permanent URL. For each selected image, describe what it establishes. At Broad Street and Turl Street, modern views can show the sash divisions at Nos. 23–25. Nos. 26–27 were lost in 1964, so use adjacent surviving buildings to locate that corner and dated photographs for the fronts.

For surviving fabric, capture related [Street View references](../docs/references.md#street-view-references) together. This example takes the target and window position from the last completed survey. Use `dossier ID --refresh` once if the survey is missing or geometry has moved.

```sh
./oxford streetview --building exeter/broad/west --part room-2-0 \
  --views frontage,left,right,upper,roof,detail --size 920 640 -o /tmp/west.jpg
./oxford streetview --batch /tmp/west.jpg.json --plan
```

Inspect the returned sheet and open only the necessary originals. `shared_positions` identifies projections made from the same camera. Check that the obliques use different panoramas before inferring reveal depth. The roof view looks up from the street. Check ridge positions using the Earth and LiDAR tools. If framing misses, use `--pano ID` and repeat `--view NAME HEADING PITCH HFOV` to adjust the angles.

Each batch writes the full metadata beside the image as `IMAGE.json`. Standard output gives a summary unless you request `--full`. Use `--batch` with one or more full metadata files or a JSON list of views, each with a unique `name`, one of `pano`, `at` or `latlon`, and optional `heading`, `pitch`, `fov`, `size`, `above` and `zoom`. Views at the same panorama and zoom share tiles in memory for that job. A plan made with completed capture metadata uses no network.

Pin useful views by name and role. Select an archived image URL, a local file, a Street View output's `IMAGE.json#name`, or an existing `building:name` from another dossier. A single capture uses `IMAGE.json` without a view name. Selection preserves local images in the private library before temporary output paths are reused.

```sh
./oxford dossier exeter/broad/west \
  --select west 'Surviving frontage and stair bays' /tmp/west.jpg.json#frontage \
  --select chamber 'Surviving stone reveal and sash' /tmp/west.jpg.json#detail \
  --feature front ground 'Blind trefoil between cusped lights' chamber observed \
  --expect front ground 'room-*-0' 4 west --expect 'front-attic-*' attic pair 4 west --sheet
./oxford dossier exeter/broad/west --selected
./oxford component --building exeter/broad/west --part room-2-0 --views front,oblique \
  --reference exeter/broad/west:chamber --touch
```

Use `--crop NAME X Y W H` for a detail in original pixels from the top left after EXIF orientation. The original remains available. Selecting the same name again replaces that choice. Share `building:name` across agents. `--selected` reads local selections without starting a browser or survey. `--check` counts openings and parts in the last survey, or add `--refresh` for a fresh survey. `--expect` accepts wildcards in elevation and item IDs. The level is a label. The item pattern must identify the intended storey. A count alone cannot verify spacing, depth or design.

At integration use `./oxford render --match exeter/broad/west:west --match exeter/broad/west:chamber --touch` for paired street views. Read `files.matched` for the single comparison sheet. Each row uses the original uncropped photograph and its own lens and aspect ratio at the requested width. Matching uses the actual panorama position projected to the local grid and converts horizontal field of view to vertical at the original aspect ratio. Camera height defaults to an estimated 2.5 m above model ground. Set `--above` at capture when better evidence exists. Check the resulting alignment at two fixed points. A shift can come from the modern panorama, the surveyed plan or a changed façade.

### Register one plane

`align` registers a single wall in an archived image or local photograph. Each `--point U V X Y` links a pixel measured from the top left to elevation metres measured right from the centre and up from the datum. For example, the following approximate controls use the pavement and cornice in a 2018 photograph of No. 22.

```sh
photo=https://www.oxfordhistory.org.uk/images/images_high/buildings_north/022_in_2018.jpg
./oxford archive "$photo"
./oxford align high-street/22 --image "$photo" --caption 'Oxford History, 2018. Replacement shopfront.' \
  --point 184 1062 -2.59756 0 --point 589 1065 2.59756 0 \
  --point 189 316 -2.59756 10.05 --point 579 315 2.59756 10.05
```

Repeat `./oxford align high-street/22` after edits to reuse the fixed controls and compare elevations. Use `--name` for another photograph. Opening corners supplied by `--anchor` resolve to metres on registration. Four points determine a fit by construction. Use additional points to check residuals. Projecting roofs, signs and later alterations can produce unmatched edges.

`align --image` accepts the same private references as `--select`. To register a component without rendering again, use the orthographic `front` tile's `--model FILE --span METRES` and `--part ID` on the same elevation. The last completed survey supplies the centre. For an explicitly framed crop, use `--above Y --offset X` in elevation metres instead of `--part`. Compare only images in the command's returned `images` list. A repeated identical view has no history panel.

Use `--registered NAME` in the workshop to project that saved photograph into the orthographic frame. For example, after registering `room-2-0` from the west wing, use `./oxford component --building exeter/broad/west --part room-2-0 --views front,path,oblique --registered room-2-0`. The projection reuses the registration and original pixels for the chosen framing. The path tile overlays the front trace directly on this projection. Replace `--views front,path,oblique` with `--live` to zoom into the trace and adjust line opacity. Re-register if the photograph, crop or elevation changes. Use the oblique for depth because registration describes a single plane.

### Find a plate by something in the background

```sh
./oxford library "Mob Quad" --limit 4 --sheet
./oxford library Merton scaffolding --full
./oxford library POX0091338 --full
```

`library` indexes locally archived Picture Oxon records. It reads the title, date, identifier and catalogue fields, including **Further information**. Each term must occur somewhere in the record. A quoted phrase stays together. Case is ignored. A brief title can hide a precise description of the background or the viewpoint. Try the court, the opposite building and the name of an event. Inspect the date of the image separately from publication. For instance, POX0050304 describes a drawing of the southeast corner of Mob Quad in a 1915 publication. Establish the date of the fabric independently before using it for the model.

The index refreshes changed metadata on demand and is shared across scenes. It sends no network requests. `--sheet` includes available local previews on that page. `--full` returns the catalogue fields and local files. `--offset` skips already reviewed matches. For an uncached record use [the catalogue search](#search-oxfordshire-heritage). Check the whole frame and attribution before selecting a crop. Keep named crops in the private dossier so other authors can recover the observation at original resolution.

### Read measurements back from a registered plane

Use `align` to register a photograph first. Identify the camera side and choose one physical wall plane. Keep an independent check point out of the fit. The following commands use the private Exeter registration when available.

```sh
./oxford packet exeter/broad/west
./oxford review exeter/broad/west --name room-2-0 --limit 2
./oxford review exeter/broad/west --name room-2-0 --live --limit 2
```

The default compares the registered photograph with the model saved by `align`. `--live` asks the workshop for the current elevation on the same centre, span and pixel grid. It leaves the stored comparison alone. The original image and its modification time must still match. Refresh the alignment if the photograph, crop or plane has changed. Recheck the controls if the underlying model datum moves.

- Give `--observe LABEL --pixels U V U V` the two ends of a visible feature. Supply one pair for a point or more pairs for a polyline. Pixel coordinates start at the top left of the original orientation-corrected image. They are independent of the dimensions of the contact sheet and comparison strips.
- The inverse projective transform returns `xy` in elevation metres, positive right and up. Subtract the two y values to measure a rise. Perspective correction applies to the chosen plane only. A projecting sill can appear to move in an oblique photograph.
- Use `--confidence observed`, `deduced` or `chosen` to describe the interpretation. Repeating a label updates that observation. Notes are private local cache data tied to the image stamp and transform. `packet` lists labels. Record consequential decisions beside the model.
- Give `--check U V X Y` a separately measured point. Repeat for other corners. Read `residual_m` in input order. A four-point fit may reproduce all its own controls perfectly while drifting badly elsewhere. Look for an error that grows with distance or changes across a projecting bay.

### Read a comparison strip

Each crop shows the registered source, model and edge comparison from left to right. Orange marks a photographic edge, blue a model edge and pale grey a nearby match. The matcher smooths the two images, detects edges, excludes a border around the valid photograph and accepts displacement within roughly 5 cm or two pixels, whichever is larger. It groups nearby unmatched fragments and favours sustained runs. Nearby duplicates are suppressed.

`edge` names the side that prompted review. `xy` locates a point on that run. Follow a horizontal line back to its jamb, then check whether the same line occurs in the adjacent bay. A reflection, shadow, plant or later repair can rank highly. A missing feature with little tonal contrast can be invisible to the detector. Examine the full plate, the opposite angle and the observed opening schedule before accepting a façade.

## Search other catalogues

Use `discover` to search seven catalogues in parallel without a browser. Try an adjoining street, a former name or a landmark in the background with `--alias`. Add Oxford to ambiguous names such as Botley Road. Repeat `--source` to narrow the search. The default is three results per catalogue. `matched` shows which searches found each ID.

```sh
./oxford discover "Gloucester Green" --alias "Friars Entry" --limit 3
./oxford discover "Magdalen College" --years 1897 1914 --source heritage --source wellcome --limit 10
./oxford pull heritage:POX0064480 wellcome:gewspm5r wellcome:dqd4pzut --sheet
./oxford discover "Cornmarket Street Oxford" --source national --years 1897 1914
```

| Source | Useful material | Retrieval |
| --- | --- | --- |
| `heritage` | [Picture Oxon](#search-oxfordshire-heritage) photographs across county collections | Public preview where offered. Choose `--asset thumbnail` for a smaller view or `--asset record` for catalogue details. |
| `commons` | Wikimedia Commons photographs and photochroms. Try `intitle:Oxford photochrom` or `pageid:11160061`. | Original image or `--asset preview`. Check the date of the depicted scene. |
| `wellcome` | Wellcome Collection prints and drawings, including [Magdalen in 1902](https://wellcomecollection.org/works/gewspm5r) | Open image or `--asset preview`. |
| `bodleian` | [Digital Bodleian](https://digital.bodleian.ox.ac.uk/developer/data/) plans, ephemera and illustrated volumes | First scan or `--page N` in IIIF sequence order, up to 4,000 pixels on the long side. Check the shelfmark and leaf label. |
| `books` | Internet Archive books by title, creator or subject | Public OCR text by default. Select `--asset pdf` or a single scan with `--page N`. |
| `national` | [The National Archives](https://www.nationalarchives.gov.uk/terms-and-conditions/discovery-for-developers-about-the-application-programming-interface-api/) including Historic England negatives and measured drawings | Live links only. Search a negative number in saved county records with `./oxford evidence "CC49/00536" --source heritage`. |
| `vam` | [V&A](https://www.vam.ac.uk/info/va-websites-terms-conditions/) architectural drawings, prints and paintings | Live links to records and available previews. |

Search with and without `--years`. Dates can describe a whole collection. A search samples the first page of each catalogue and may miss undated material. Check `sources` and `errors` before concluding that nothing matches. Use `--offline` to repeat a cached query or reopen a saved file, and `--refresh` to renew it. Live-only sources are skipped offline.

`pull` accepts the selected `SOURCE:ID` values and saves files in `../oxford-reference`. Check the returned dimensions and inspect the file at full size. `--sheet` compares whole frames. Use the top-level `url` with `dossier --source` or `align --image`, and cite the permanent `catalogue.url`, date, reference and page. Keep the credit and check rights before reuse. Downloads are limited to 128 MiB per asset.

### Find an advert in a book

```sh
./oxford discover "Alden’s Oxford guide" --source books --years 1903 1903
./oxford pull books:aldensoxfordguid00alde --asset pdf
./oxford evidence "Colin Lunn" --source books:aldensoxfordguid00alde
./oxford pull books:aldensoxfordguid00alde --page 23
```

The [1903 guide, scan 23](https://archive.org/details/aldensoxfordguid00alde/page/n22/mode/1up) contains an advert for Colin Lunn at 23 High Street. Both `evidence` PDF pages and `pull --page` count from one. Check that the scan matches the PDF, since covers and inserts can shift the numbering. Use `--source books` to search all saved editions or `--root PATH` for a local book. A `catalogue` hit comes from the description or reference fields. A `pdf`, `text` or `ocr` hit comes from the document.

## Search Oxfordshire Heritage

`./oxford heritage` reads the county's public JSON catalogue directly. It runs without a browser, a survey or a login. Search across [Picture Oxon](https://heritagesearch.oxfordshire.gov.uk/image_collections) before narrowing to one photographer. A copied Heritage Search results URL in relevance order also works, including its collection, dates and page.

```sh
./oxford heritage "Gloucester Green" --collections
./oxford heritage "Gloucester Green" --collection Taunt --sheet
./oxford heritage "Gloucester Green" --years 1897 1914 --digitised --sheet
./oxford heritage POX0116262 POX0102768 --preview
./oxford heritage POX0087580 --offline
./oxford heritage "Friars Entry" --years 1897 1914 --digitised --sheet
./oxford heritage "Gloucester Green" --kind records --years 1897 1914 --limit 3 --details
```

- **Search.** Use `--collections` alone for catalogue labels, or with a query for counts. The default matches all words. Try `--match phrase` or `--match any`. Use `--offset` with the returned `next_offset`. The default limit is 20, maximum 100. Change `--kind` to `records` for archives, `gisitems` for historic environment records, `books`, `objects`, `snippets` for index entries or `avrecords` for audiovisual material.
- **Inspect.** A search returns short titles and links. Some fields, including the photographer and collection, require `--details` or an individual number or record URL. Try a small `--limit` first. `--sheet` labels whole frames with their POX numbers and dates. Both `--sheet` and `--preview` request the largest available public viewer image and try to upgrade smaller saved copies. Use `--thumbnail` for a quick first pass or `--offline` to reuse saved images. Check `rendition`, dimensions and any `warning` before reading lettering. Check `errors` and `without_preview` for missing images.
- **Reuse.** Searches are cached privately. Record lookups, `--details` and image selections save citations for `evidence` and `dossier --source` under the permanent record URL. Use the returned `file` for local inspection or `align --image`. Use `--offline` for cached material and `--refresh` to renew it. Keep all images, sheets and crops in `../oxford-reference`. Cite the record number and link, never the temporary image address.

### Find the missing elevation

| Missing evidence | Next search | What to check |
| --- | --- | --- |
| A side street or return | Search the junction, the business opposite, adjoining lane and each historic name separately. Try “from west” and “looking east”. | Match the narrowing street, corner and chimney line. A street in the title may be the camera position. |
| The back of a range | Identify a sightline across a yard on the plan. Search for the neighbouring school, railway, inn, market, tower view or auction particulars. | Match the number of roof ridges and passage exits to the plan. Check the date of each extension. |
| Buildings with few named views | Try fairs, processions, floods, fire brigade demonstrations, elections, demolitions, road works and transport photographs. Search local newspapers, postcards, lantern slides and architectural journals. | Inspect both edges and the background. Use a second date to separate booths and hoardings from permanent buildings. |
| A caption without a date | Search the internal reference, negative number and creator in the holding archive. Compare a directory, dated plan and independently dated view. | Two prints from one negative give one sightline. Distinguish exposure, print, publication and digitisation dates. |

**Gloucester Green.** The [May 1908 fair](https://heritagesearch.oxfordshire.gov.uk/images/POX0116262) shows buildings beyond the booths. Compare the [1900 east view](https://heritagesearch.oxfordshire.gov.uk/images/POX0102986) and [Friars Entry in June 1913](https://heritagesearch.oxfordshire.gov.uk/images/POX0102768) for the edge of the market and the passage. Searching the lane by name also finds [the reverse view in 1911](https://heritagesearch.oxfordshire.gov.uk/images/POX0102767) and [building work seen from Red Lion Square](https://heritagesearch.oxfordshire.gov.uk/images/POX0102771).

The [general cattle market view](https://heritagesearch.oxfordshire.gov.uk/images/POX0087580) has no indexed date and a production range of 1860–1922. A period filter misses it. Its internal reference `NMR:CC51/00466` connects it to Historic England. Compare the positions of the cattle and people in the [second Taunt print](https://heritagesearch.oxfordshire.gov.uk/images/POX0116265) before counting independent views. The archive tab lists [plan 17003](https://heritagesearch.oxfordshire.gov.uk/records/61959950-f546-408e-af15-2a56991f406a) and an [August 1908 reconstruction proposal](https://heritagesearch.oxfordshire.gov.uk/records/369973c0-653d-47bf-9579-7f5df673eb86). The entries describe drawings. Check a dated photograph before assuming anyone built the proposal.

## Maps and plot boundaries

| Source | How to use it |
| --- | --- |
| [Oxford town plans, 1876, 1:500](https://www.oxfordshirehistory.org.uk/public/maps/oxford_OS500_map.htm) | Click the graphical index to open a sheet in Picture Oxon. Zoom in on steps, covered entries, yard walls, outbuildings and kerbs. Record the sheet reference from the series COS:995.238.1–37. Check adjacent sheets at joins. |
| [National Library of Scotland, OS 25-inch at Carfax](https://maps.nls.uk/geo/explore/#zoom=18&lat=51.7519475&lon=-1.2577598&layers=168&b=ESRIWorld&o=100) | In the viewer, **OS map → NLS map** opens the current camera location. Use the mosaic for alignment, then check the survey and revision dates of individual sheets. Publication can be later than fieldwork. |
| [Oxfordshire Heritage Search mapping](https://heritagesearch.oxfordshire.gov.uk/mapping) | Compare County Series editions, switch on mapped photographs and inspect the 1910–15 valuation survey for later plot divisions. Look for the first evidence of a new street or wing. |

The 1876 plan predates the scene by 21 years. If a range appears only on a later sheet, look for a dated opening, demolition notice, photograph or directory entry. Leave the date unresolved when the interval still spans 1897.

**Trace a point locally.** [The viewer’s plate table](../src/survey/plates.js) gives each north-up [map image](../assets/maps/) as `[name, west, north, width, depth]` in survey metres. For pixel distances `u,v` from the top left of the full image, use `a = west + u × width / imageWidth` and `b = north + v × depth / imageHeight`. On `city.webp` this is `a = -425 + u/3`, `b = 75 + v/3`. Use each image’s own scale. Check against two fixed corners before measuring smaller offsets.

## Photographs, postcards and shop details

- Search [Picture Oxon](https://heritagesearch.oxfordshire.gov.uk/image_collections) for the street, former street name, parish, college, inn or landmark at the far end. Try the [Henry Taunt collection](https://heritagesearch.oxfordshire.gov.uk/image_collections/major/taunt) for street and river views. Use the map when the catalogue title names a neighbouring property.
- Search [Historic England’s photographs and drawings](https://historicengland.org.uk/images-books/photos/) and [Old Oxford](https://www.oxfordhistory.org.uk/old_oxford/) for another angle. Open the largest available image. Orient it using towers, junctions and party walls. Check the exposure date separately from the print date, postmark and catalogue date.
- Try the Bodleian’s [John Johnson Collection](https://www.bodleian.ox.ac.uk/collections-and-resources/special-collections/catalogues/johnson/finding-aids/images/) for trade cards, advertisements and lettering. A billhead can document a business name. A photograph is stronger evidence for the fascia actually fitted.

**Broad Street example.** [Oxford History’s postcard sequence](https://www.oxfordhistory.org.uk/broad/history/old_views.html) dates Frith 40021 to 1897 despite its 1904 postmark. Compare the eastward view with the next photograph, dated around 1905, for the cabstand and Turl corner. Check which details are visible in the earlier exposure before using the later one.

## Occupiers, historic addresses and trades

Search the local directory pages alongside the plates early. Check both faces of the street and locate the named cross streets before drawing party walls.

```sh
./oxford library --street 'Little Clarendon Street' --years 1911 1911 --full --limit 1
```

Kelly’s Directory of Oxfordshire for 1911 lists Huggins at 1 and 2 and Argyle at 11 and 12. One business can occupy two address numbers. A missing number between entries does not establish a gap in the terrace. Compare the plan and photograph before assigning doors. Leicester item [p16445coll4/51948](https://specialcollections.le.ac.uk/digital/collection/p16445coll4/id/51948) is titled Page 244. The printed page is 243. Cite the edition and printed number, keeping the item ID to recover the scan.

For a local Leicester Historical Directories item JSON from collection `p16445coll4`, supply the printed page separately. Use the original item metadata with `dmrecord`, `title` and `fulla` OCR. Keep the date and rights information. The command stores a searchable copy in the private location index. Use several `--directory PAGE_JSON PRINTED_PAGE` pairs for contiguous pages.

```sh
./oxford library --street 'Little Clarendon Street' --bounds -80 -460 115 -320 \
  --directory /tmp/lcs-kelly-51948.json 243
```

Read the original scan before transcribing a doubtful name. The OCR on that page reads 10 as `ro` and splits 11 into `I 1`. Directory excerpts are leads. Only a separate inventory records the decision about how many plots or occupants belong to the range.

1. Check [How to research an Oxford street](https://www.oxfordhistory.org.uk/streets/xtra/street_research/index.html) for name changes, numbering and parish boundaries. Search a suburb under its former village name and check the directory’s neighbourhood section. Houses may appear under a terrace or villa name.
2. Search [Leicester Historical Directories](https://leicester.contentdm.oclc.org/digital/collection/p16445coll4) for [Kelly’s Directory of Oxfordshire, 1895](https://specialcollections.le.ac.uk/cdm/compoundobject/collection/p16445coll4/id/278562/rec/3). Oxford History suggests starting around scan 229 of 458 for the city streets. Follow the street in printed order, checking cross streets on each side. Cite the printed page and edition. OCR can scramble columns and shop names.
3. Look for a closer edition, dated advert or notice in [Oxfordshire Heritage Search](https://heritagesearch.oxfordshire.gov.uk/) under the business and proprietor names. Search for a move, partnership change or closure. If only a trade is evidenced, leave the proprietor unnamed.

**George Street example.** [The 1895/6 and 1896/7 comparison](https://www.oxfordhistory.org.uk/george_street/shops_1895.html) shows a change from consecutive numbers around the street to odd and even sides. Establish the side and direction from the junctions before placing a shop. See [the north frontage](../src/districts/george/georgeNorth.js).

## Building phases and lost elevations

- Search [Historic England’s list](https://historicengland.org.uk/listing/the-list) by address and map for materials, architectural features and phases. Compare the description with photographs and dated plans. Check whether an extension, shop window or roof belongs to a later alteration.
- Use [Oxford City Council’s character zone appraisals](https://www.oxford.gov.uk/downloads/download/26/downloads-for-central-city-and-university-conservation-area) for street development. Search the [planning register](https://www.oxford.gov.uk/planningapplications) by address for heritage statements, measured elevations and historic plates. Try `"building name" Oxford "heritage statement" filetype:pdf`. Inspect the plates and their credits, including the distinction between existing and proposed works.
- For colleges, search the institution’s archive by quadrangle, architect and donor. Check contemporary tenders and auction particulars for dimensions, materials and vanished rear wings.

**St Giles example.** [St John’s North Quadrangle](https://www.oxfordhistory.org.uk/stgiles/tour/east/05_08_stjohns_new.html) dates the gate tower to the first phase in 1880. Houses 7 and 8 survived until 1899. The page transcribes an 1878 sale notice useful for reconstructing those houses. See [the college model](../src/colleges/stJohns.js).

**Walton Street example.** Compare the [1833 and 1836 engravings](https://www.oxfordhistory.org.uk/old_oxford/walton_street/oup.html) with [Historic England entry 1052359](https://historicengland.org.uk/listing/the-list/list-entry/1052359) and the later street plan. The early views help establish the Press façade. Use later evidence for the surrounding development in Jericho.

## Measure surviving fabric

Use the [Earth extractor](../AGENTS.md#measure-with-the-earth-tile-extractor) for roof plans and opposite obliques. For a modern street photograph, run [`./oxford streetview --place Carfax -o /tmp/carfax.jpg`](../docs/references.md#street-view-references). Check the returned capture date and camera position. In the viewer, **Street View** and **Earth** follow the selected viewpoint. **OS map → KML** exports the current camera. Inspect modern alterations and occlusion before measuring.

For heights, [tools/lidar.py](../tools/lidar.py) requests Environment Agency composite rasters in British National Grid metres. Use the same west, north, width and height for both surfaces. This example reads a 100 m square around Carfax without regenerating the scene.

```sh
PYTHONPATH=tools python3 - <<'PY'
from pathlib import Path
from lidar import lidar

area = (451283, 206227, 100, 100)
folder = Path('.cache/carfax-100m')
ground = lidar(folder, 'dtm', *area)
surface = lidar(folder, 'dsm', *area)
height = surface - ground
print(height[50, :])  # west to east across the middle of the square
PY
```

Use a distinct folder for each extent. The raster filename ending in `dsm` selects the surface model. At 1 m spacing, column zero is at west + 0.5 m and row zero at north − 0.5 m. Sample several profiles perpendicular to the ridge. Reject trees, chimneys and missing data. Compare with the plan so a modern extension cannot set the historic roof height. The viewer’s smoothed terrain serves a different purpose from the raw survey.

Keep source IDs, dates and the inference they support near the relevant model. Distinguish measurements, documentary evidence and conjecture. Keep downloaded images, scans and working crops out of the repository.
