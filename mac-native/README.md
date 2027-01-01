# Oxford on Apple devices

Use Xcode with the destination SDKs, Metal Toolchain and XcodeGen, plus the [viewer build dependencies](../docs/build.md). Install the Rust targets for the Apple framework with the pinned toolchain.

```sh
(cd sim && rustup target add aarch64-apple-darwin aarch64-apple-tvos aarch64-apple-tvos-sim)
make macos
```

Open `dist/apple/build/Build/Products/Release/Oxford.app`. The Mac build requires Apple silicon. Use `make tvos` to export the shared offline world, build the XCFramework and generate `mac-native/Oxford.xcodeproj` without compiling the Mac app. Choose the development team and destination in Xcode for device builds.

| Scheme | Destination |
| --- | --- |
| OxfordMac | Mac |
| Oxford | Apple TV |
| OxfordMobile | iPhone and iPad |
| OxfordVision | visionOS window |

The default XCFramework contains Mac and Apple TV slices. To include iOS and visionOS, add their Rust targets and pass `APPLE_ALL=1` when building the framework.

```sh
(cd sim && rustup target add aarch64-apple-ios aarch64-apple-ios-sim aarch64-apple-visionos aarch64-apple-visionos-sim)
make tvos APPLE_ALL=1
```

After a city change, run `make apple-world`. This runs `make world` and reads the compiled world in `dist/world` directly. The exporter writes Metal geometry, motion clips, survey sheets, light sources and sound into `dist/apple/World`. It reuses them while the world catalogue, exporter, artwork and output files are unchanged.

The native app bundles the same physical city as the web viewer from `dist/world/world.oxcity`. Rust advances the simulation, Swift handles input, playback and audio, and Metal draws the city. Changes to the simulation alone can reuse the exported artwork.

Use [`./oxford world --apple`](../docs/build.md#what-the-compiler-produces) to inspect the exported resources. The [street loader](Sources/City.swift) restores each page directly into its Metal layout. [Motion clips](Sources/Activity.swift) share topology and colours. Each pose can be read independently with at most one reference pose, so seeking never has to decode an entire gait. The viewer keeps nearby poses in memory and releases old ones under pressure. Texture arrays load a sheet at a time.

The [survey loader](Sources/Navigation.swift) expands compressed terrain tiles into a temporary mapping shared by navigation and Metal. Wallingford and the horizon stay resident. [Bank pages](../docs/architecture.md#rivers-and-retained-ground) store section measurements and surface samples. The native engine can sample heights before building the visible triangles, gravel and pitching. The Apple exporter uses the WebAssembly build of the same engine to size the buffers.

Run `make apple-project` after changing Rust code or adding native files. This rebuilds `dist/apple/OxfordSimulation.xcframework` and regenerates the project.

## Shared simulation sessions

The browser, native viewer and CLI exchange `.oxsession` files. Sessions require matching city data and simulation rules. On Mac, iPhone, iPad and visionOS, open the toolbar settings for **Save session**, **Open session**, **Play**, **Pause** and **Speed**. A file opened from the toolbar starts paused.

Drag **Simulation time** in Settings to choose a minute. Release to jump directly there and pause. On Apple TV, use the remote and select **Jump to**. An earlier time means tomorrow. A jump starts a [new timeline](../docs/survey.md#choose-the-time-in-a-viewer) and keeps your position or ride. Save first to keep the current history. Use **Speed** to follow journeys through the intervening time.

Choose **Lighting preview** to see a different sky without changing the simulation, or **Follow city light** to return to the city clock.

On Apple TV choose **Session → Save on Apple TV** or **Resume saved session**. The single slot holds `Oxford.oxsession` in the app cache. tvOS can clear it to reclaim space, so copy out sessions you want to keep.

For offline exchange, run the **Oxford** scheme on an Apple TV simulator. Set `tv` to its identifier from `xcrun simctl list devices booted`. To stage a session from the Mac, quit the simulator app and run the following commands from the directory containing the incoming file. This replaces the slot.

```sh
bundle=org.katadelos.oxford
data=$(xcrun simctl get_app_container "$tv" "$bundle" data)
slot="${data:?}/Library/Caches/Oxford.oxsession"
cp Oxford.oxsession "$slot.incoming" && mv "$slot.incoming" "$slot"
xcrun simctl launch "$tv" "$bundle" -resume YES
```

After saving in the app, run `cp "$slot" Oxford-from-TV.oxsession` on the Mac.

## Mac

Choose **Explore**, search the map and choose **Go on foot** or **View**. To drive, open **On foot**, choose one of the thirteen motor cars or seven horse-drawn vehicles, then select **Drive**. Return to the parked vehicle with **E**. While driving, open the map with **G** or **Chauffeur**, select a stop and choose **Drive here**. Brake to take over.

On foot, press **H** to hail a cab. Choose a carriage and press **Hail**, then choose a destination on the map. While piloting the aerial screw, press **G** and choose **Fly here** for a named destination or a point on the map.

| Action | Controls |
| --- | --- |
| Walk and look | WASD, Shift to hurry, drag to look |
| Orbit | Drag to rotate, WASD or arrow keys to pan relative to the view, right drag to pull the map, scroll to zoom, double-click to approach |
| Map, survey, photograph | G, M, P |
| Drive | W accelerates, A and D steer, Space brakes. S brakes and, in assisted driving, reverses |
| Signal | [ and ] signal left and right, L toggles lamps, H sounds a motor horn |
| Manual start | V while stopped, K to crank in neutral. J disengages the clutch, 1 selects first, hold W and press J to engage. V returns to assisted driving |
| Change gear | Disengage with J, select R, N or a numbered gear and engage with J. The Ford's low, high and reverse pedals work directly |
| Change view, interact or exit | C, E |
| Railway | T for Oxford station, E to board, H to whistle, N for the next stop, B to alight |
| Horse tram | B or E beside a stopped car to board upstairs, C to change view, B to alight or request the next stop. Press B again to cancel a pending request. |
| Flying machine | F to fly or switch between flight and orbit. W/S for forward and reverse, A/D to turn, Shift for speed, E/Q to climb or descend. C for pilot or outside view, G for a destination, Esc to take over, L to land. |
| Work a canal lock | L switches between manual and automatic, 1 and 2 operate gates, ↑ and ↓ fill and empty, N waits for a boat |

Open **Controls** while driving to adjust ride motion, check the team's effort and fatigue, or see engine temperature and wear. Stop before servicing a motor.

### Xbox controller

On the Mac map, choose the vehicle with LB and RB and press A to drive. Steer with the left stick, accelerate with RT, brake or reverse with LT and use A for the handbrake. Use X to change view, LB or Menu for the chauffeur map and B to take over or alight.

On foot, use the left stick to walk and the right stick to look. Hold RB to run. Menu opens the map. Use A at a motor, station, door or lock.

## Apple TV

Choose a viewpoint under **Place**. Select **Walk here** to move the traveller there, or **Follow traveller** to return to the traveller after looking around. Choose **Explore** to walk and turn with the Siri Remote or a game controller. Press Play/Pause to return to the controls. The **Travel** menu offers carriage, motor car, train, flight and canal lock controls. Use **Time** to set playback speed or wait for a service.

Under **Time → Simulation time**, press left or right to change minutes and up or down to change hours. Select to advance, or press Back to cancel.

## Launch options

Use web anchors such as `-place botanic-garden`, `-place isis-lock` or `-place oxford-station`. Other options include `-time Afternoon`, `-weather Rain`, `-start 1512000` (07:00 at 60 ticks per second), `-count 1000` and `-seed 1897`. On Mac, `-open map` opens the atlas, `-session /tmp/Oxford.oxsession` resumes a session and `-snapshot /tmp/oxford.png -delay 10` saves a photograph after ten seconds.

Use `-place cornmarket-tram -start 1946820` to catch the southbound horse tram at 09:00:47. For a close view of a pint being drawn, use `-place lamb-and-flag-beer-engine -start 4158420` to arrive at 19:15:07, about seven seconds before the first pull.

Use `-place high-street -vehicle "Morris Oxford"` to start at the wheel or `-place carfax -vehicle "Hansom"` for a cab.
