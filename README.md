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

In the web viewer, open **Map** (**G**), search for a view by name and choose **Visit**. To set the clock, open **More controls** and adjust **Simulation time**. Changing the minute starts a new timeline and pauses it, so save first to keep your current run. Choose **Resume at 1×** to watch the action.

At **Cornmarket tram**, start at 09:00 and watch for the southbound car about 45 seconds later. Choose the boarding button or press **B** while it stands. Drag to look around from the top deck, press **C** for an outside view and **B** to get off or request the next stop.

For a close look at a pint being drawn, choose **Lamb and Flag beer engine** or **Eagle and Child beer engine**. Start the clock at 19:15. The first pull comes about 14 seconds later. The **bar** and **parlour** views show the handover and the company at the tables. On Cornmarket, choose **Roebuck beer engine** at 17:30, then look into the coffee room. The orders and timings are staged.

From **Eagle and Child entrance**, walk straight in from St Giles. At **Roebuck reception**, go through the open double doors, pass the desk and turn left around the partition for the bar. Follow a visitor outside after a quick drink or a longer evening. Some walk home a little unsteadily, others wait for a cab at the kerb.

To start playback directly, put the city time before the place in a link, as in [the Lamb at 19:15:07](http://127.0.0.1:8000/?at=19:15:07#lamb-and-flag-beer-engine) or [Cornmarket at 09:00:47](http://127.0.0.1:8000/?at=09:00:47#cornmarket-tram).

Choose **Rain**, **Thunderstorm** or **Snow** under **Weather**, or open [the Covered Market in rain](http://127.0.0.1:8000/?weather=Rain#covered-market). Click or tap to enable sound. Walk out from under the roof to hear the rain change from overhead taps to splashes on the street. For water, listen beside **Isis Lock** as the paddles open or at **Folly Bridge** for the slap of water on masonry.

To drive, choose a location in **City & time**, open **Travel**, select one of the thirteen motor cars or seven horse teams and choose **Drive here**. Steer with **A** and **D**, move off with **W** and brake with **Space**. In assisted driving, hold **S** to stop and back up. Use **C** to change view. Adjust **Ride motion** in **Travel**.

Open **Controls** to see the engine temperature and wear or the team's effort and fatigue. Use **L** for lamps, **[** and **]** for hand signals and **H** for a motor horn. A rested team pulls more readily. Allow extra stopping room in rain and snow.

For a manual start, stop, press **V** and crank with **K**. Wait for the engine to catch. Press **J** to disengage the clutch, select **1**, hold **W** and press **J** again to engage. Disengage before stopping to avoid stalling. **N** selects neutral and **R** selects reverse. The Ford's low, high and reverse pedals work directly. In manual mode **S** brakes. Press **V** again for assistance.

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
