# Browser rendering

Both renderers consume a Three.js scene graph. [`src/simulation.js`](../src/simulation.js) owns the scene, camera and frame order in the viewer. [`src/app.js`](../src/app.js) runs the workshop.
[`createRenderer`](../src/renderers/index.js) loads one backend, schedules animation frames and releases the device on page exit.
The backend owns drawing buffer dimensions, submission, shadows and the passes that produce the image.

## How a page chooses a renderer

The source [`index.html`](../index.html) imports the app directly. The source viewer and [workshop](../tools/oxviews.js) use WebGL.
For a published page, [`build.py`](../tools/build.py) inserts [`loadViewer`](../tools/loader.js) and a directory of release assets.
The loader chooses WebGPU when `navigator.gpu` is present. The `native` query parameter selects a specific bundle on reload.

| Published URL | Bundle | Backend |
| --- | --- | --- |
| `?native=1` | `webgpu.bin` | [WebGPU](../src/renderers/webgpu/viewer.js) requests an adapter and device, configures the canvas and builds native pipelines. |
| `?native=0` | `viewer.bin` | [WebGL](../src/renderers/webgl/viewer.js) gives Three’s `WebGLRenderer` an offscreen canvas. |

[`build-city.cjs`](../tools/build-city.cjs) bundles the app twice, setting `import.meta.prebuilt` for both and `import.meta.webgpu` for the native build.
WebGPU imports Three core for scene data and math. Its `backend.renderer` is the native city object and has no GL context.
In the app, use `backend.viewport` for pixel dimensions and `backend.setSize` for allocation.

## From a district to a frame

The illustrated [atlas](../src/viewer/atlas.js) opens from `places.bin`. Choosing a pin selects the first neighbourhood and starts on foot unless the visitor picked a vehicle. The destination screen shows the remaining work. The atlas can reopen to change the pin before the first frame.

The loader imports the decompressed viewer module once the script, `catalogue.bin` and `actors.bin` are ready. The street directory, `streets.bin`, loads in parallel and uses the same records as the [compiled world](build.md#what-the-compiler-produces).
The `#terrain` element carries asset lookup, the horizon and the promises for the street directory and shared geometry.

The [simulation worker](../src/engine/simulation/bridgeWorker.js) inflates the `city-*.bin` pages in parallel into disjoint ranges of one WebAssembly allocation. It hands the complete allocation to the solver. The [web format](../sim/core/src/city/web.rs) preserves the native city identity for saves. Flight, chauffeur commands and session restore also require `roofs.bin`, the collision survey. Visible roofs and their shadows travel with their buildings.

The viewer uses the compiled WebAssembly module and the catalogue’s vehicle and service records to assemble the street while the solver starts. The [carriage worker](../src/activity/coachBuilder.js) transfers the coach and horse geometry to the viewer for lighting and animation. Walking starts with the live simulation. The [sound mixer](../src/activity/sound.js) loads short effects together and requests continuous recordings such as rain or lock water when they become audible.

[`districts`](../src/core/districts.js) prioritises the landing area while `backend.prepare(air)` runs.
[`cityArchive`](../src/core/cityArchive.js) reconstructs meshes, shared shapes and instances from [worker](../src/core/stream.js) pages.
The [mesh decoder](../src/world/meshPage.js) reconstructs [vertex normals](../src/core/normalField.js) from the principal triangles and applies exact corrections for seams and authored shading before upload.
In the source viewer, [construction](../src/world/construction.js) calls the builders directly.

Follow `install` in [the viewer](../src/simulation.js) for a streamed street. The group stays hidden while [`daylight`](../src/lighting/daylight.js)
applies material flags and seasonal visibility, the backend prepares programs and [`sceneDetail`](../src/core/detail.js)
indexes the meshes. `retire` removes those references before releasing the district’s buffers.

For a normal outdoor frame, follow `backend.animate` and `draw` in the viewer.

1. `beginFrame` can defer a frame while earlier work is in flight. The app advances motion, updates the camera and requests nearby districts.
2. [`environment`](../src/lighting/environment.js) updates weather, light and shadow projections. A dirty sun map gets a separate detail selection that includes offscreen casters.
3. The camera selection chooses visible geometry and detail levels. Nearby surfaces update [shelter](../src/lighting/masonry.js) and [reflections](../src/lighting/reflections.js). The app poses people and other moving objects.
4. [`graphics`](../src/lighting/quality.js) checks whether camera or weather changes invalidate frame history, then calls the active drawing pass.
5. Spare frame time goes to construction, skyline preparation and shader warmup. `endFrame` records completion work for the backend.

## Where the passes live

**WebGPU.** [`nativeCity`](../src/renderers/webgpu/native.js) assembles WGSL modules, bind groups and pipelines.
[`packets.js`](../src/renderers/webgpu/packets.js) translates material flags and instance data into draws.
[`visibility.js`](../src/renderers/webgpu/visibility.js) culls building clusters on the GPU.
The main pass uses reversed floating-point depth. [`film.wgsl`](../src/renderers/webgpu/film.wgsl) meters the HDR image.
Temporal modes use motion vectors, [history and depth](../src/renderers/webgpu/attachments.wgsl) and bloom before presentation.

**WebGL.** [`materials.js`](../src/renderers/webgl/materials.js) modifies Three’s GLSL and prepares depth variants.
[`frame.js`](../src/renderers/webgl/frame.js) handles program warmup, reflections, temporal resolve and exposure.
Compact Performance modes can use [`surfaces.js`](../src/renderers/webgl/surfaces.js) to shade the nearest surface per pixel.
[`lampPools.js`](../src/lighting/lampPools.js) selects nearby lights for both backends. WebGL also draws [lamp shadow maps](../src/renderers/webgl/lampShadows.js).

**Separate views.** [The OS map](../src/viewer/map.js) isolates terrain at 100% opacity by switching camera layers and disabling sun shadows.
WebGPU [overlays the sheets](../src/renderers/webgpu/map.js) using terrain depth after postprocessing. WebGL samples them in the [ground shader](../src/lighting/surveyShader.js).
At full map opacity, [`graphics`](../src/lighting/quality.js) uses the WebGPU pass with zero temporal samples or a direct Three render through WebGL’s `backend.auxiliary`.

## Isolating a rendering problem

- **Missing detail.** Hold the camera and quality setting fixed. [Capacity](../src/engine/capacity.js) selects `compact` or `full` at startup.
  Compare `?native=1&capacity=compact` with `?native=1&capacity=full`. Reselect the same quality preset after each reload. Check [profile](../src/engine/profile.js) residency limits, then the viewer’s `detail` calls for visibility and distance selection.
- **Soft image or trails.** The live quality setting controls range, shadow sizes, pixel limits and temporal samples.
  Inspect `display.adaptResolution` for changing buffer dimensions and `display.reset` for stale history after a camera cut.
- **One material differs.** Keep capacity, quality, weather and view fixed while switching backends.
  Trace the mesh’s `material.defines` through `daylight`, then compare the WebGL shader variant with the kind chosen in `packets.js` and its [WGSL shading](../src/renderers/webgpu/materials.wgsl).
