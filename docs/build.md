# Build and run

## Work from source

From the repository root, `make dev` serves [index.html](../index.html) at [127.0.0.1:8000](http://127.0.0.1:8000/). Use `make dev PORT=8081` to change the port. This path needs Make and Python 3. Three.js lives in [lib](../lib/). The browser imports the source modules and runs the city builders on reload.

For changes to the Botanic Garden or Crawley habitat surveys, `node tools/landscape/compile.mjs` regenerates the affected data in `src/data/` for source previews. The production build runs this step automatically.

## Compile the viewer

Use Python 3.12+, Node.js 22.12+ with npm, stable Rust, libdeflate and pkg-config. On macOS the native libraries are available with `brew install libdeflate pkgconf`. On Ubuntu use `sudo apt install libdeflate-dev pkg-config`.

Install the compiler dependencies and Chromium in the project cache. These versions match the [build workflow](../.github/workflows/build.yml).

```sh
npm install --prefix .cache/oxford --no-package-lock --no-save --ignore-scripts playwright@1.66.1 esbuild@0.25.12 meshoptimizer@1.0.1
PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/oxford/browsers" .cache/oxford/node_modules/.bin/playwright install --only-shell chromium
```

```sh
make build
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist/pages
```

Compare [WebGPU](http://127.0.0.1:8080/?native=1#carfax) and [WebGL](http://127.0.0.1:8080/?native=0#carfax) at the same location. WebGPU needs localhost or HTTPS. Both load the same compiled world. See [browser rendering](rendering.md) for bundle selection and frame passes.

## What the compiler produces

[`tools/build.py`](../tools/build.py) coordinates the build. [`build-city.cjs`](../tools/build-city.cjs) bundles the browser modules and runs the [city compiler](../tools/compile-city.js). A survey pass resolves placements, openings, surfaces and routes. The drawing pass turns the measured city into geometry and instance data. [Packing](../tools/pack-city.js) separates shared resources from the local street packets so a visit can start with one district.

| Path | Role |
| --- | --- |
| `dist/pages/index.html` | Entry point with the [loader](../tools/loader.js) and addresses of the initial resources |
| `dist/pages/world-manifest.json` | Logical names and published addresses for the compiled resources |
| `dist/pages/world/` | Content-addressed world data. The street directory locates individual packets. |
| `dist/.viewer.json` | Local build inputs, bundle dependencies and output inventory |
| `.cache/oxford/city/` | Intermediate city data reused across builds |

## Incremental builds

Rerun `make build` after an edit. The driver tracks files used by each bundle, so a WGSL change can rebuild the WebGPU bundle independently of the city. For individual properties with [surveyed plans](../src/districts/central/highPlans.js), the [unit compiler](../tools/unit-compiler.js) can redraw a [shop](../src/districts/central/highPremises.js) against existing measurements. Moving a party wall, entrance or lighting surface can invalidate those measurements and cause a wider survey.

`make clean` removes the compiled viewer, survey outputs and local build manifests. It leaves the dependency cache, city cache and map sheets in place. [`make survey`](survey.md#modelling-atlas) builds the analysis outputs separately.

## Hosting

Serve the entire `dist/pages/` directory over HTTP. The viewer decompresses the stored binary packets itself. Applying `Content-Encoding: gzip` to those stored bytes can strip a layer before the worker reads them. Revalidate HTML and cache content-addressed files as immutable. An open tab keeps its original catalogue, so it can still request objects from a previous release.

The [GitHub Actions workflow](../.github/workflows/build.yml) builds on pushes, pull requests and manual runs. Pushes and manual runs on the default branch deploy `dist/pages/` to Pages.
