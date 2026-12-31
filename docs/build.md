# Build and run

## Work from source

After installing the dependencies below, run `make dev` from the repository root. It builds the viewer and serves [Oxford](http://127.0.0.1:8000/) from `dist/pages`. Use `make dev PORT=8081` to change the port. Run `make build` in another terminal after an edit, then reload. Use the [workshop](workshop.md) for live source edits and isolated model views.

For changes to the Botanic Garden or Crawley habitat surveys, `node tools/landscape/compile.mjs` regenerates the affected data in `src/data/` for source previews. The production build runs this step automatically.

## Compile the viewer

Use Python 3.12+, Node.js 22.12+ with npm, Rust with rustup, libdeflate, pkg-config and cwebp. On macOS run `brew install libdeflate pkgconf webp`. On Ubuntu use `sudo apt install libdeflate-dev pkg-config webp`.

Install the compiler dependencies and Chromium in the project cache. These versions match the [build workflow](../.github/workflows/build.yml).

```sh
(cd sim && rustup target add wasm32-unknown-unknown)
npm install --prefix .cache/oxford --no-package-lock --no-save --ignore-scripts playwright@1.66.1 esbuild@0.25.12 meshoptimizer@1.0.1
PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/oxford/browsers" .cache/oxford/node_modules/.bin/playwright install --only-shell chromium
```

```sh
make build
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist/pages
```

Compare [WebGPU](http://127.0.0.1:8080/?native=1#carfax) and [WebGL](http://127.0.0.1:8080/?native=0#carfax) at the same location. WebGPU needs localhost or HTTPS. Both load the same compiled world. See [browser rendering](rendering.md) for bundle selection and frame passes.

For a phone on the same trusted Wi-Fi network, run `make lan` with Python 3.14+ and OpenSSL 3+. It serves `dist/pages` over HTTPS on port 8443. The address defaults to the Mac's en0 interface. Set `LAN_IP` to choose another IPv4 address. The self-signed certificate in `.cache/oxford/https` lasts 30 days and is replaced when the address changes. Safari may show a certificate warning. Check the address against the terminal before accepting it. The viewer selects WebGPU when the browser exposes it.

Leave the LAN server running. After an edit, run `make build` in another terminal and reload the same URL. The browser revalidates the entry page and can reuse cached packets and bundles whose contents match. The Pages size printed by the build includes all districts, including those the phone never requests.

## Build the shared simulation

The [Rust workspace](../sim/Cargo.toml) pins its compiler in [rust-toolchain.toml](../sim/rust-toolchain.toml). `make build` compiles the native runner, the browser worker and its WebAssembly module. It bakes the physical survey for all three hosts. To run without a renderer, use the same checkout and city.

```sh
./oxford simulate --seconds 30 --person 48271
```

`make world` compiles the city and builds the native simulation tools without packaging a viewer. `make sim-world` uses the same target. The [baker](../tools/sim-world.cjs) uses Chromium during compilation. Once the city is baked, [offline runs](survey.md#simulate-street-movement) need only Python, the native executable and `dist/world/world.oxcity`. After a change confined to the simulation code, use `make sim-native` to rebuild `oxford-run` and `oxford-bake` under `.cache/oxford/cargo-target/release/`. Recompile the physical survey after a change to routes, geometry or the city format.

The [simulation protocol](../sim/protocol.json) defines pose and motion layouts, entity ranges, commands, events, flag fields and step lengths. After editing it, run `make sim-protocol` to regenerate Rust, C/Swift and browser bindings. Cargo checks the bindings when it builds the simulation. Rebuild both viewers before exchanging sessions after a rules change.

For a [pinned scene](workshop.md#share-a-frozen-scene), use `make sim-world SCENE=NAME` followed by `./oxford --scene NAME simulate --inspect`. This compiles the pin in isolation with the local toolchain. Each scene generation has its own `world.oxcity`. Bake the new generation after a sync.

The browser simulation needs the WebAssembly target for the same compiler. If using an isolated rustup installation at `.cache/oxford/rust`, set `CARGO_HOME="$PWD/.cache/oxford/rust/cargo"` and `RUSTUP_HOME="$PWD/.cache/oxford/rust/rustup"` in the environment and put `$CARGO_HOME/bin` first on `PATH`. [The Cargo wrapper](../tools/sim-cargo) selects this installation when present. Both browser renderers use the same simulation assets. For a module-only compile, run `make sim-wasm`. Run `make build` to update the browser package.

Use **City & time** to look around, move the player, wait for a service or open a saved session. **Look here** moves the camera. **Walk here** relocates the player. Choosing a light setting disables **Follow city light** until you reselect it. Add `?scenario=crossing` or `?scenario=morning-rush` to start a specific scene.

For Apple devices, install the [native build dependencies](../mac-native/README.md) and run `make macos` for a Mac Release build or `make tvos` to generate `mac-native/Oxford.xcodeproj` for all four platforms. Use the Release configuration to measure frame times. See [shared simulation sessions](../mac-native/README.md#shared-simulation-sessions) for file transfer and the tvOS cache slot.

## What the compiler produces

[`tools/build.py`](../tools/build.py) runs the [city compiler](../tools/compile-city.js) once for all consumers. A survey pass resolves placements, openings, surfaces and routes. The drawing pass records the [flight clearance survey](../tools/roof-survey.js) directly from the same placements that produce the street meshes. [Packing](../tools/pack-city.js) separates shared resources from local streets so a visit can start with one district.

| Path | Role |
| --- | --- |
| `dist/world/manifest.json` | Versioned directory of named resources and street, independent building and door records |
| `dist/world/objects/` | Immutable geometry, surface, terrain, light and survey packets |
| `dist/world/world.oxcity` | Complete physical city for the offline runner and both viewers |
| `dist/pages/` | Website built by `make build`, with compressed simulation, viewer bundles and a linked subset of world objects |
| `dist/apple/World/` | Metal buffers, animation clips and other resources projected by `make apple-world` |
| `dist/.world.json`, `dist/.viewer.json` | Local inputs, dependencies and outputs for the world and site respectively |
| `.cache/oxford/city/` | Intermediate plans and packets reused across builds |

Use `./oxford world` to see stored bytes by layer and the largest packets. Select a survey location to see the streets whose bounds intersect a radius in metres. Local totals exclude shared libraries and the simulation. The coordinates in `boundsXZ` use [world axes](architecture.md#coordinates-and-ground).

```sh
make world
./oxford world --limit 3
./oxford world --at 333 323 --radius 35 --kind ornament --limit 3
```

A result such as `unit/1` addresses `streets.unit[1]` in the manifest. Its `packet` names the file under `objects/`, `bytes` is the decoded budget, and `libraries` refers to shared resources by number. For example, library 12 resolves through `files["shapes-12.bin"]`. Use [openWorld](../tools/compiled-world.cjs) from Node or [open_world](../tools/build_assets.py) from Python to read the directory.

After `make apple-world`, use `./oxford world --apple` for the files in `dist/apple/World`. This excludes the separate physical city and app executable. Metal pages report their offset in `streets.bin`, compressed size and decoded buffer size. A page shared by several draw distances counts once. To inspect the banks at New Mill weir, run `./oxford world --apple --kind bank --at -16794 -4533 --radius 50`.

## Incremental builds

Keep `dist/world`, `dist/pages` and `.cache/oxford/city` between edits. The compiler reuses compressed plan pages and keeps unchanged object links in place when it swaps catalogues. The physical survey streams directly into the baker. Identical city bytes keep the previous file and its compressed web bundle.

Keep `dist/apple/World` and `dist/apple/projection.json` together. On a projection change, the exporter compares existing Metal pages and preserves matching ranges. The `Apple packets` line counts bytes sent to the output files, excluding filesystem metadata and build tools. An export to an empty directory writes the whole projection.

`make build`, `make world` and `make apple-project` prune local app copies in `dist/apple/releases/<build>/`. They keep the highest build number separately for Apple TV (`Oxford.app`) and Mac (`Mac/Oxford.app`). Run `make prune-releases` after copying apps there to free space immediately. Store any releases you want to archive outside `dist`.

Rerun the target you need after an edit. Each viewer consumes the same compiled directory. The Apple exporter can reuse its projection when its artwork, code and the world directory match. The driver tracks files used by each bundle, so a WGSL change can rebuild the WebGPU bundle independently of the city. For individual properties with [surveyed plans](../src/districts/central/highPlans.js), the [unit compiler](../tools/unit-compiler.js) can redraw a [shop](../src/districts/central/highPremises.js) against existing measurements. Moving a party wall, entrance or lighting surface can invalidate those measurements and cause a wider survey.

`make clean` removes the compiled world, website, survey outputs and their local build manifests. It leaves the dependency cache, city cache and map sheets in place. [`make survey`](survey.md#modelling-atlas) builds the analysis outputs separately.

## Hosting

Serve the entire `dist/pages/` directory over HTTP. The viewer decompresses the stored binary packets itself. Applying `Content-Encoding: gzip` to those stored bytes can strip a layer before the worker reads them. Revalidate HTML and cache content-addressed files as immutable. An open tab keeps its original catalogue, so it can still request objects from a previous release.

The [GitHub Actions workflow](../.github/workflows/build.yml) builds on pushes, pull requests and manual runs. Pushes and manual runs on the default branch deploy `dist/pages/` to Pages.
