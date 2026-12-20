# Finding evidence for Oxford in 1897

Start with the street, the side of the street and the two nearest junctions. Trace the plot, date the building, then identify the occupier. Each step answers a different question.

## Private references

Use `./oxford archive URL [URL ...]` for individual public pages, images and PDFs. It reuses existing copies in `../oxford-reference` beside the checkout. Each directory holds the original and a `source.json` with the URL and retrieval date. For HTML, it also holds `text.txt` and lists linked pages and images in the metadata. Only the requested URLs are fetched. Use `--offline` to locate saved files and `--refresh` to replace them.

`./oxford evidence "Colin Lunn"` searches the library with the project notes and returns source links. Use `--ocr` for scanned material. Keep originals, extracts and images outside the repository and both viewer builds.

`./oxford dossier high-street/22` collects the last surveyed model, code location, neighbours, OS crop, cached LiDAR section and likely Oxford History entries in `../oxford-reference/dossiers/high-street/22/`. Verify suggested entries against the dated source. Use `--refresh` to update the survey or `--lidar` to fetch missing surface tiles. The options `--source`, `--division`, `--occupier`, `--measurement`, `--note` and `--camera` append local research.

`align` registers a single wall in an archived image or local photograph. Each `--point U V X Y` links a pixel measured from the top left to elevation metres measured right from the centre and up from the datum. For example, the following approximate controls use the pavement and cornice in a 2018 photograph of No. 22.

```sh
photo=https://www.oxfordhistory.org.uk/images/images_high/buildings_north/022_in_2018.jpg
./oxford archive "$photo"
./oxford align high-street/22 --image "$photo" --caption 'Oxford History, 2018. Replacement shopfront.' \
  --point 184 1062 -2.59756 0 --point 589 1065 2.59756 0 \
  --point 189 316 -2.59756 10.05 --point 579 315 2.59756 10.05
```

Repeat `./oxford align high-street/22` after edits to reuse the fixed controls and compare elevations. Use `--name` for another photograph. Opening corners supplied by `--anchor` resolve to metres on registration. Four points determine a fit by construction. Use additional points to check residuals. Projecting roofs, signs and later alterations can produce unmatched edges.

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

Use the [Earth extractor](../AGENTS.md#measure-with-the-earth-tile-extractor) for roof plans and opposite obliques. In the viewer, **Street View** and **Earth** follow the selected viewpoint. **OS map → KML** exports the current camera. Inspect modern alterations and occlusion before measuring.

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
