# Measuring surviving buildings

Modern images can settle the depth of a return or the height of a ridge. [Period maps and photographs](../research_material/README.md) help establish which parts stood in 1897–1914. Both tools below use the network. Their output can live in the [private reference collection](../research_material/README.md#private-references).

## Street View references

[`./oxford streetview`](../tools/oxstreetview.py) looks up a Google panorama. Without `-o` it returns metadata only. Named locations and [survey coordinates](architecture.md#coordinates-and-ground) use PROJ's `cs2cs`. Images use the [Python packages](../tools/requirements.txt). The service uses undocumented endpoints and may change.

```sh
./oxford streetview --at 333 323
./oxford streetview --place Carfax -o /tmp/carfax.jpg
./oxford streetview --building exeter/broad/west --part room-2-0 \
  --views frontage,left,right,upper,roof,detail -o /tmp/exeter.png
```

The response gives the panorama date, position, attribution and distance from the target. `--pano` selects an individual result. `--heading` runs clockwise from north, `--pitch` rises from horizontal and `--fov` sets the horizontal field of view, all in degrees.

A batch shares tiles across views. Two headings from one panorama share a camera position, so depth measurements need a second position. After saving a selection named `frontage` with its camera, `./oxford render --match exeter/broad/west:frontage --touch` draws the corresponding model view.

## Earth references

[`tools/earth.py`](../tools/earth.py) renders plans and obliques from live Google Earth tiles. It aims relative to the local terrain. In addition to the Python packages and PROJ, it uses a C++17 compiler, pkg-config, libcurl and libjpeg-turbo 3 development files. On macOS with Command Line Tools, `brew install proj pkg-config jpeg-turbo` supplies the extra dependencies.

```sh
pkg-config --modversion libturbojpeg libcurl
python3 tools/earth.py --at 333 323 --span 100 --level 20 --views 0:90 90:30 270:30 -o /tmp/carfax.png
python3 tools/earth.py "Radcliffe Camera" --span 80 --above 15 --level 21 --views 0:90 90:30 -o /tmp/radcliffe.png
```

The first render compiles `.cache/earth-viewer`. A batch shares downloads across up to eight views. `--span` gives the width in metres and `--above` the target height above ground. Each `heading:pitch` pair sets a view. `0:90` gives a north-up plan and `90:30` looks east from the west.

For a level elevation and matching plan, try `--views 188:0 188:90 --foreground 12`. This hides surfaces more than 12 m towards each camera from the target. Oblique ticks measure distances in the image plane. LiDAR supplies an independent height check.
