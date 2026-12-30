# oxford.js

[oxford.js](https://katadelos.github.io/oxford.js/) is a 3D reconstruction of Oxford, England, as it might have looked between 1897 and 1914.

How much of a city can a language model reconstruct from maps, photographs and street directories? To explore that question, AI agents created the models and the Three.js viewer under human direction.

## Run from source

Install the [build dependencies](docs/build.md#compile-the-viewer), then run this from the repository root.

```sh
make dev
```

Open [localhost:8000](http://127.0.0.1:8000/) and run `make build` before reloading after an edit.

For the native viewer on Mac, iPhone, iPad, Apple TV and Vision Pro, see the [Apple build guide](mac-native/README.md).

## Find your way around the code

The **[architecture guide](docs/architecture.md)** traces how the city is built, simulated and drawn. [`src/simulation.js`](src/simulation.js) brings these systems together in the browser.

| Subsystem | Start here |
| --- | --- |
| World construction | [`src/world/construction.js`](src/world/construction.js) connects terrain, building footprints and the street plan. |
| Buildings | [`src/districts/`](src/districts/) contains local models. [`src/architecture/`](src/architecture/) contains shared building components. |
| Simulation | The [Rust engine](sim/core/) runs in a [browser worker](src/engine/simulation/bridgeWorker.js), the Apple apps and the [offline runner](docs/survey.md#simulate-street-movement). |
| Rendering | [`src/renderers/index.js`](src/renderers/index.js) selects the WebGPU or WebGL renderer. |

For work on a building, start with the [historical sources](research_material/README.md), [modelling guide](MODELLING.md) and [workshop tools](docs/workshop.md).

[All documentation](docs/README.md)
