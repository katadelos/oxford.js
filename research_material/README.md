# Finding evidence for Oxford in 1897–1914

Start with the street, the side of the street and the two nearest junctions. Trace the plot, date the building, then identify the occupier. Each step answers a different question.

## Private references

Use `./oxford archive URL [URL ...]` for individual public pages, images and PDFs. It reuses existing copies in `../oxford-reference` beside the checkout. Each directory holds the original and a `source.json` with the URL and retrieval date. For HTML, it also holds `text.txt` and lists linked pages and images in the metadata. Only the requested URLs are fetched. Use `--offline` to locate saved files and `--refresh` to replace them.

`./oxford evidence "Colin Lunn"` searches the library with the project notes and returns source links. Use `--ocr` for scanned material. Keep originals, extracts and images outside the repository and both viewer builds.

`./oxford dossier high-street/22` collects the last surveyed model, code location, neighbours, OS crop, cached LiDAR section and likely Oxford History entries in `../oxford-reference/dossiers/high-street/22/`. Verify suggested entries against the dated source. Use `--refresh` to update the survey or `--lidar` to fetch missing surface tiles. The options `--source`, `--division`, `--occupier`, `--measurement`, `--note` and `--camera` append local research.

### Select evidence once

Search the local library first. Use `heritage --thumbnail --sheet` to choose records, then `heritage POX… --preview` for detail. `pull --sheet` also accepts a mixture of catalogue IDs. Keep the original, date, credit and permanent URL. For each selected image, describe what it establishes. At Broad Street and Turl Street, modern views can show the sash divisions at Nos. 23–25. Nos. 26–27 were lost in 1964, so use adjacent surviving buildings to locate that corner and dated photographs for the fronts.

For surviving fabric, capture related [Street View references](../README.md#street-view-references) together. This example takes the target and window position from the last completed survey. Use `dossier ID --refresh` once if the survey is missing or geometry has moved.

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

**Trace a point locally.** [The viewer’s plate table](../src/viewer/map.js) gives each north-up [map image](../assets/maps/) as `[name, west, north, width, depth]` in survey metres. For pixel distances `u,v` from the top left of the full image, use `a = west + u × width / imageWidth` and `b = north + v × depth / imageHeight`. On `city.webp` this is `a = -425 + u/3`, `b = 75 + v/3`. Use each image’s own scale. Check against two fixed corners before measuring smaller offsets.

## Photographs, postcards and shop details

- Search [Picture Oxon](https://heritagesearch.oxfordshire.gov.uk/image_collections) for the street, former street name, parish, college, inn or landmark at the far end. Try the [Henry Taunt collection](https://heritagesearch.oxfordshire.gov.uk/image_collections/major/taunt) for street and river views. Use the map when the catalogue title names a neighbouring property.
- Search [Historic England’s photographs and drawings](https://historicengland.org.uk/images-books/photos/) and [Old Oxford](https://www.oxfordhistory.org.uk/old_oxford/) for another angle. Open the largest available image. Orient it using towers, junctions and party walls. Check the exposure date separately from the print date, postmark and catalogue date.
- Try the Bodleian’s [John Johnson Collection](https://www.bodleian.ox.ac.uk/collections-and-resources/special-collections/catalogues/johnson/finding-aids/images/) for trade cards, advertisements and lettering. A billhead can document a business name. A photograph is stronger evidence for the fascia actually fitted.

**Broad Street example.** [Oxford History’s postcard sequence](https://www.oxfordhistory.org.uk/broad/history/old_views.html) dates Frith 40021 to 1897 despite its 1904 postmark. Compare the eastward view with the next photograph, dated around 1905, for the cabstand and Turl corner. Check which details are visible in the earlier exposure before using the later one.

## Occupiers, historic addresses and trades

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

Use the [Earth extractor](../AGENTS.md#measure-with-the-earth-tile-extractor) for roof plans and opposite obliques. For a modern street photograph, run [`./oxford streetview --place Carfax -o /tmp/carfax.jpg`](../README.md#street-view-references). Check the returned capture date and camera position. In the viewer, **Street View** and **Earth** follow the selected viewpoint. **OS map → KML** exports the current camera. Inspect modern alterations and occlusion before measuring.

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
