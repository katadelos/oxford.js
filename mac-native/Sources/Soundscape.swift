import AVFoundation
import OxfordSimulation
import simd
#if os(tvOS)
import os
#endif
#if !os(macOS)
import UIKit
#endif

private struct SoundBank: Decodable {
    let rate: Double
    let samples: [String: [[Int]]]
}

// Effects are decoded once, with a bounded set of voices. The motion clock
// drives impacts and the audio clock keeps long sounds running between frames.
final class Soundscape {
    private var graph: Graph?
    private var preparing = false
    private var generation = 0
    private let format: AVAudioFormat
    private var observers: [NSObjectProtocol] = []
    private var nextStart: TimeInterval = 0
    private var interrupted = false
    private var active = false
    private var suspended = false
    #if os(tvOS)
    private var checkOutputAt: TimeInterval = 0
    private var lastSample: AVAudioFramePosition?
    // Monitor the final stereo bus wired straight to the output node.
    // The observer only reads PCM, publishing one scalar without blocking.
    private let peak = OSAllocatedUnfairLock(initialState:Float(-1))
    var outputStatus: String {
        let session = AVAudioSession.sharedInstance()
        let ports = session.currentRoute.outputs.map { $0.portType.rawValue }.joined(separator:"+")
        let state = !enabled ? "off" : interrupted ? "interrupted" : graph?.engine.isRunning == true ? "running" : "stopped"
        let playback = session.category == .playback ? "playback" : session.category.rawValue
        let output = active ? graph?.engine.outputNode : nil
        let hardware = output?.outputFormat(forBus:0)
        let clock = output?.lastRenderTime?.sampleTime ?? -1
        let gain = active ? graph?.mixer.outputVolume ?? 0 : 0
        let value = peak.withLock { high in
            let result = high
            high = -1
            return result
        }
        let level = value < 0 ? "waiting" : value == 0 ? "silent" : String(format:"%.1f dBFS",20*log10(value))
        return String(format:"Audio %@ %@ · %@ %.0f Hz %d ch · vol %.2f gain %.2f · out %@ frame %lld",
                      state,playback,ports.isEmpty ? "no route" : ports,hardware?.sampleRate ?? session.sampleRate,
                      Int(hardware?.channelCount ?? 0),session.outputVolume,gain,level,clock)
    }
    #endif
    private var grid = SIMD2<Float>.zero
    private var surface: UInt32 = 0
    private var clockVoice = 0, horseVoice = 0
    private var pending = [(at:Float, note:OxfordSound)]()
    private var samples: [String: [AVAudioPCMBuffer]] = [:]
    private final class Loop {
        let node: AVAudioPlayerNode
        let pitch: AVAudioUnitVarispeed?
        var volume: Float = 0, pan: Float = 0
        init(_ node: AVAudioPlayerNode, pitch: AVAudioUnitVarispeed? = nil) {
            self.node = node
            self.pitch = pitch
        }
    }
    private let exhaust = ["drive","passing","oncoming"]
    var motorStatus: String {
        guard active, let graph, graph.engine.isRunning else { return "motor audio off" }
        let gain = graph.loops["drive"]?.node.volume ?? 0
        let frame = graph.loops["drive"]?.node.lastRenderTime?.sampleTime ?? -1
        return String(format:"motor audio %.3f × %.2f frame %lld",gain,graph.rates[0].rate,frame)
    }
    private var models = [-1,-1,-1]
    private var distances: [Float] = [0,0,0]
    private var lastTake: [String: Int] = [:]
    private var voice = 0
    private var score: AVAudioPlayer?
    private var eye = SIMD3<Float>.zero, east = SIMD3<Float>.zero
    private var streetTime: Float = 0, actorInterval: Float = 0
    private var nearLeft: Float = 0, nearRight: Float = 0
    private var wheels: Float = 0, side: Float = 0
    private var foot: Float = 1
    private var dt: Float = 0, previous: Float = -1, blend: Float = 0
    private var bird: Float = 0, bolt: Float = -10
    private var boom: Float = .infinity
    private var previousTrain: RailSound?
    private var signalUntil: Float = 0
    private var railTails = [(time:Float,name:String,level:Float,pan:Float)]()
    var roof = SoundRoof()
    var rain: Float = 0, wind: Float = 0, night: Float = 0, thunder: Float = 0, snow: Float = 0
    private var lastSpoke = 0
    private var flyerSample: (time:Float,eye:SIMD3<Float>,source:SIMD3<Float>)?
    private var flyerShift: Float = 1
    var trainSounds = true
    var enabled = true {
        didSet {
            guard enabled != oldValue else { return }
            if !enabled { pause() }
            else { nextStart = 0 }
        }
    }
    var music: String? {
        didSet {
            guard music != oldValue else { return }
            score?.stop()
            score = nil
            if enabled && active { playScore() }
        }
    }

    private func playScore() {
        guard let name = music else { return }
        if score == nil {
            guard let url = Bundle.main.url(forResource:name,withExtension:"mp3",subdirectory:"music") else { return }
            do { score = try AVAudioPlayer(contentsOf:url) }
            catch { NSLog("Oxford music %@",String(describing:error)); return }
            score?.numberOfLoops = -1
            score?.volume = 0.16
        }
        score?.play()
    }

    init(directory: URL) throws {
        guard let format = AVAudioFormat(standardFormatWithSampleRate:24000,channels:1) else {
            throw CocoaError(.fileReadCorruptFile)
        }
        self.format = format
        for name in ["sound","street-fx"] {
            let data = try Data(contentsOf: directory.appendingPathComponent(name+".json"))
            let info = try JSONDecoder().decode(SoundBank.self, from: data)
            let pcm = try Data(contentsOf: directory.appendingPathComponent(name+".bin"))
            guard info.rate == format.sampleRate else { throw CocoaError(.fileReadCorruptFile) }
            try pcm.withUnsafeBytes { raw in
                let values = raw.bindMemory(to: Int16.self)
                for (key, clips) in info.samples {
                    samples[key] = try clips.map { clip in
                        guard clip.count == 2, clip[0] >= 0, clip[1] > 0, clip[0] <= values.count - clip[1],
                              let buffer = AVAudioPCMBuffer(pcmFormat: format, frameCapacity: AVAudioFrameCount(clip[1])),
                              let destination = buffer.floatChannelData?[0]
                        else { throw CocoaError(.fileReadCorruptFile) }
                        buffer.frameLength = buffer.frameCapacity
                        for i in 0..<clip[1] { destination[i] = Float(values[clip[0]+i]) / 32768 }
                        return buffer
                    }
                }
            }
        }
        samples["handcart"] = samples["wheels"]
        for name in Self.beds + Self.rolling + Self.flightLoops + ["bearing"] where samples[name]?.first == nil {
            throw CocoaError(.fileReadCorruptFile)
        }
        guard let engine = samples["drive"] else { throw CocoaError(.fileReadCorruptFile) }
        for key in exhaust { samples[key] = engine }
        watchOutput()
    }

    private static let flightLoops = ["wind","canvas","hub"]
    private static let beds = ["rainStreet","rainRoof","rainSquall","snowDrift","wheels","crowd","hiss","rolling"]
    private static let rolling = ["tramRoll","cycleChain","tavern","bridgeLap","lockRush","streamFlow",
                                  "motorPull","motorTyres","gearMesh","wetWheels","roadGrit","copperBoil","boilerFire","handcart",
                                  "brewBelt","brewGrain","brewRunoff"]

    // The worker owns the whole unpublished effects graph. It never opens
    // the output device or activates a session while a menu is on screen.
    private final class Graph {
        let engine = AVAudioEngine()
        let mixer = AVAudioMixerNode()
        let room = AVAudioMixerNode()
        let echo = AVAudioUnitDelay()
        let snowFilter = AVAudioUnitEQ(numberOfBands:1)
        static let bells = 6, horses = 4
        var pitches: [AVAudioUnitVarispeed] = []
        var loops: [String:Loop] = [:]
        var rates: [AVAudioUnitVarispeed] = []
        var voices: [AVAudioPlayerNode] = []
        var connectedRate: Double = 0

        init(format: AVAudioFormat, exhaust: [String]) {
            engine.attach(mixer)
            mixer.outputVolume = 0.89
            // A short return on contacts and voices heard inside a gate
            // or between stalls. Keep weather and rail beds outside it.
            let stereo = AVAudioFormat(standardFormatWithSampleRate:format.sampleRate,channels:2)!
            engine.attach(room)
            engine.attach(snowFilter)
            engine.attach(echo)
            engine.connect(room,to:snowFilter,format:stereo)
            engine.connect(snowFilter,to:echo,format:stereo)
            engine.connect(echo,to:mixer,format:stereo)
            let band = snowFilter.bands[0]
            band.filterType = .lowPass
            band.frequency = 11000
            band.bypass = true
            echo.delayTime = 0.033
            echo.lowPassCutoff = 5900
            echo.feedback = 22
            echo.wetDryMix = 0
            func makeVoice(_ bus: AVAudioMixerNode, pitch: AVAudioUnitVarispeed? = nil) -> AVAudioPlayerNode {
                let player = AVAudioPlayerNode()
                engine.attach(player)
                if let pitch {
                    engine.attach(pitch)
                    engine.connect(player,to:pitch,format:format)
                    engine.connect(pitch,to:bus,format:format)
                } else {
                    engine.connect(player,to:bus,format:format)
                }
                player.volume = 0
                return player
            }
            for name in Soundscape.beds { loops[name] = Loop(makeVoice(mixer)) }
            for name in Soundscape.flightLoops {
                let pitch = AVAudioUnitVarispeed()
                loops[name] = Loop(makeVoice(room,pitch:pitch),pitch:pitch)
            }
            for key in exhaust + Soundscape.rolling {
                let pitch = AVAudioUnitVarispeed()
                rates.append(pitch)
                loops[key] = Loop(makeVoice(mixer,pitch:pitch))
            }
            // Keep the short bearing tick off the bell and horse voices.
            for _ in 0..<(Self.bells+Self.horses+1) {
                let pitch = AVAudioUnitVarispeed()
                pitches.append(pitch)
                voices.append(makeVoice(room,pitch:pitch))
            }
            voices += (0..<22).map { _ in makeVoice(room) }
        }
    }

    func prepare() {
        guard enabled, graph == nil, !preparing else { return }
        preparing = true
        DispatchQueue.global(qos:.userInitiated).async { [weak self, format, exhaust, generation] in
            let ready = Graph(format:format,exhaust:exhaust)
            DispatchQueue.main.async { [weak self] in
                guard let self, generation == self.generation else { return }
                self.graph = ready
                self.preparing = false
            }
        }
    }

    private func connect(_ graph: Graph, rate: Double) {
        let engine = graph.engine
        // Pan mono sources in stereo even on a multichannel HDMI route.
        let stereo = AVAudioFormat(standardFormatWithSampleRate:rate,channels:2)!
        #if os(tvOS)
        // Keep just one mix stage. Rebind at the negotiated hardware rate
        // if switching HDMI mode or reconnecting headphones changes it.
        let meter = UserDefaults.standard.bool(forKey:"timings")
        if graph.connectedRate > 0 {
            engine.stop()
            if meter { graph.mixer.removeTap(onBus:0) }
            engine.disconnectNodeOutput(graph.mixer)
        }
        engine.connect(graph.mixer,to:engine.outputNode,fromBus:0,toBus:0,format:stereo)
        if meter {
            peak.withLock { $0 = -1 }
            let window = AVAudioFrameCount(ceil(rate * 0.1))
            graph.mixer.installTap(onBus:0,bufferSize:window,format:nil) { [peak] buffer, _ in
                guard let channels = buffer.floatChannelData else { return }
                var highest: Float = 0
                for channel in 0..<min(2,Int(buffer.format.channelCount)) {
                    let samples = channels[channel]
                    for i in 0..<min(1024,Int(buffer.frameLength)) {
                        highest = max(highest,abs(samples[i]))
                    }
                }
                let amplitude = highest
                _ = peak.withLockIfAvailable { $0 = max($0,amplitude) }
            }
        }
        #else
        engine.connect(graph.mixer,to:engine.mainMixerNode,format:stereo)
        #endif
        graph.connectedRate = rate
    }

    func pause() {
        pauseEffects()
        score?.pause()
    }

    private func pauseEffects() {
        active = false
        if let graph, graph.engine.isRunning {
            // The map freezes the scene, including the loop timelines.
            // Don't carry a hoofbeat or an old location's mix out of it.
            graph.engine.pause()
            suspended = true
            for node in graph.voices { node.volume = 0 }
            for loop in graph.loops.values {
                loop.node.volume = 0
                loop.volume = 0
            }
        }
        previous = -1
        pending.removeAll(keepingCapacity:true)
        previousTrain = nil
        flyerSample = nil
        signalUntil = 0
        railTails.removeAll(keepingCapacity:true)
        nextStart = 0
    }

    private func resetOutput() {
        pause()
        suspended = false
    }

    deinit {
        for token in observers { NotificationCenter.default.removeObserver(token) }
    }

    private func watchOutput() {
        let centre = NotificationCenter.default
        // Never tear down an engine on Core Audio's configuration callback.
        // Resume on a drawing frame so the map and background stay quiet.
        observers.append(centre.addObserver(forName:.AVAudioEngineConfigurationChange,object:nil,queue:nil) {
            [weak self] notice in
            guard let source = notice.object as? AVAudioEngine else { return }
            DispatchQueue.main.async { [weak self] in
                guard let self, self.graph?.engine === source, !source.isRunning else { return }
                self.resetOutput()
            }
        })
        #if os(tvOS)
        observers.append(centre.addObserver(forName:AVAudioSession.routeChangeNotification,object:nil,queue:.main) {
            [weak self] notice in
            guard let self, self.active || self.suspended, let graph = self.graph else { return }
            let hardware = graph.engine.outputNode.outputFormat(forBus:0)
            let old = notice.userInfo?[AVAudioSessionRouteChangePreviousRouteKey] as? AVAudioSessionRouteDescription
            let changed = old.map { $0.outputs.map(\.uid) != AVAudioSession.sharedInstance().currentRoute.outputs.map(\.uid) } ?? false
            if changed || hardware.channelCount == 0 || hardware.sampleRate != graph.connectedRate {
                self.resetOutput()
            }
        })
        #endif
        #if !os(macOS)
        observers.append(centre.addObserver(forName:AVAudioSession.interruptionNotification,object:nil,queue:.main) {
            [weak self] notice in
            guard let self, let type = notice.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt else { return }
            self.interrupted = type == AVAudioSession.InterruptionType.began.rawValue
            self.resetOutput()
        })
        observers.append(centre.addObserver(forName:UIApplication.didBecomeActiveNotification,object:nil,queue:.main) {
            [weak self] _ in
            self?.interrupted = false
            self?.nextStart = 0
        })
        observers.append(centre.addObserver(forName:AVAudioSession.mediaServicesWereResetNotification,object:nil,queue:.main) {
            [weak self] _ in
            guard let self else { return }
            self.resetOutput()
            self.generation += 1
            self.preparing = false
            self.graph = nil
            self.score = nil
            self.interrupted = false
        })
        #endif
    }

    private func start() -> Bool {
        guard let graph else { prepare(); return false }
        let engine = graph.engine
        if active && engine.isRunning {
            #if os(tvOS)
            // An HDMI mode change can leave the engine marked running
            // with no render callbacks. Check the output clock, not the
            // amplitude: a quiet scene must never restart the mixer.
            let now = ProcessInfo.processInfo.systemUptime
            if now < checkOutputAt { return true }
            checkOutputAt = now+1
            let time = engine.outputNode.lastRenderTime
            if let time, time.isSampleTimeValid, time.sampleTime != lastSample {
                lastSample = time.sampleTime
                return true
            }
            resetOutput()
            engine.stop()
            #else
            return true
            #endif
        }
        active = false
        let now = ProcessInfo.processInfo.systemUptime
        guard !interrupted, now >= nextStart else { return false }
        do {
            #if !os(macOS)
            let session = AVAudioSession.sharedInstance()
            if session.category != .playback { try session.setCategory(.playback, mode:.default) }
            #if os(tvOS)
            // Prefer the video clock on HDMI. Always use the actual rate
            // negotiated by tvOS, including 44.1 kHz and wireless outputs.
            if graph.connectedRate == 0 { try? session.setPreferredSampleRate(48000) }
            #endif
            try session.setActive(true)
            #endif
            let output = engine.outputNode.outputFormat(forBus:0)
            guard output.sampleRate > 0, output.channelCount > 0 else {
                nextStart = now+0.5
                return false
            }
            let resume = suspended && graph.connectedRate == output.sampleRate
            suspended = false
            if !resume {
                if graph.connectedRate != output.sampleRate { connect(graph,rate:output.sampleRate) }
                for node in graph.voices { node.stop() }
                for (name,loop) in graph.loops {
                    loop.node.stop()
                    loop.node.volume = 0
                    loop.volume = 0
                    loop.node.scheduleBuffer(samples[name]![0],at:nil,options:.loops)
                }
                engine.prepare()
            }
            try engine.start()
            if !resume {
                // Start on one future hardware clock edge. Calling play()
                // when a sound enters earshot can wait an entire HDMI I/O
                // cycle on the display thread. Keep all players clocked.
                #if os(macOS)
                let lead = 0.04
                #else
                let lead = max(0.02,2*session.ioBufferDuration)
                #endif
                let time = AVAudioTime(hostTime:mach_absolute_time() &+ AVAudioTime.hostTime(forSeconds:lead))
                for loop in graph.loops.values { loop.node.play(at:time) }
                for node in graph.voices { node.play(at:time) }
            }
            #if os(tvOS)
            checkOutputAt = now+2
            lastSample = nil
            #endif
            active = true
            nextStart = 0
            playScore()
            return true
        } catch {
            // A route may still be negotiating its HDMI format. Do not
            // overwrite the viewer's sound setting on an activation error.
            if nextStart == 0 { NSLog("Oxford audio %@",String(describing:error)) }
            nextStart = now+1
            return false
        }
    }

    private func ease(_ value: Float, _ low: Float, _ high: Float) -> Float {
        let t = min(1, max(0, (value-low)/(high-low)))
        return t*t*(3-2*t)
    }

    private func pan(_ delta: SIMD3<Float>, _ distance: Float) -> Float {
        min(0.88, max(-0.88, simd_dot(delta, east) / max(2, distance)))
    }

    private func mix(_ name: String, _ volume: Float, _ pan: Float = 0, pitch: Float = 1) {
        guard active, let loop = graph?.loops[name] else { return }
        let target = volume < 0.0001 ? 0 : volume
        if target > 0, let unit = loop.pitch {
            unit.rate += (pitch-unit.rate)*(loop.volume == 0 ? 1 : blend)
        }
        if target != loop.volume {
            let delta = target-loop.volume
            loop.volume = abs(delta) < 0.0001 ? target : loop.volume+delta*blend
            loop.node.volume = loop.volume
        }
        if loop.volume > 0 && abs(pan-loop.pan) > 0.001 {
            loop.pan += (pan-loop.pan)*blend
            loop.node.pan = loop.pan
        }
    }

    private func play(_ name: String, _ volume: Float, _ pan: Float, pitch: Float? = nil, horse: Bool = false, offset: Float = 0) {
        guard active, volume > 0.001, let bank = samples[name], !bank.isEmpty, let graph, graph.engine.isRunning else { return }
        var index = Int.random(in: bank.indices)
        if lastTake[name] == index { index = (index+1) % bank.count }
        lastTake[name] = index
        var sound = bank[index]
        // On a jump into a peal, omit the portion that reached this ear
        // before the new clock time. Normal playback reuses the full clip.
        if offset > 0 {
            let skip = Int(offset*Float(format.sampleRate))
            let frames = Int(sound.frameLength)-skip
            guard frames > 0, let tail = AVAudioPCMBuffer(pcmFormat:format,frameCapacity:AVAudioFrameCount(frames))
            else { return }
            tail.frameLength = tail.frameCapacity
            let data = tail.floatChannelData![0]
            data.update(from:sound.floatChannelData![0]+skip,count:frames)
            for i in 0..<min(192,frames) { data[i] *= Float(i)/192 }
            sound = tail
        }
        let slot: Int
        let n = graph.pitches.count
        if let pitch {
            if name == "bearing" { slot = Graph.bells+Graph.horses }
            else if horse {
                // Leave a long neigh free to decay through other breaths.
                if name == "whinny" { slot = Graph.bells }
                else {
                    slot = Graph.bells+1+horseVoice
                    horseVoice = (horseVoice+1) % (Graph.horses-1)
                }
            } else {
                slot = clockVoice
                clockVoice = (clockVoice+1) % Graph.bells
            }
            graph.pitches[slot].rate = pitch
        } else if name == "thunder" { slot = n }
        else if name == "whistle" { slot = n+1 }
        else {
            slot = n+2+voice
            voice = (voice+1) % (graph.voices.count-n-2)
        }
        let node = graph.voices[slot]
        node.volume = pitch == nil ? volume * Float.random(in: 0.88...1) : volume
        node.pan = pan
        node.scheduleBuffer(sound, at: nil, options: .interrupts)
    }

    private func transmission(_ point: SIMD3<Float>) -> Float {
        let p = SIMD2<Float>(StreetGround.grid(Double(point.x),Double(point.z)))
        return ox_sound_path(grid.x,grid.y,eye.y,p.x,p.y,point.y)
    }

    private func street(_ nav: SceneNavigation) {
        guard let graph else { return }
        let theta = surveyNorth
        grid = SIMD2<Float>(StreetGround.grid(Double(eye.x),Double(eye.z)))
        surface = ox_sound_floor(grid.x,grid.y,eye.y)
        let wet: Float = surface == 3 ? 23 : surface == 0 ? 0 : 16
        let echo = graph.echo
        if abs(wet-echo.wetDryMix) > 0.05 { echo.wetDryMix += (wet-echo.wetDryMix)*blend }
        let count = ox_present_sounds(nav.presentation,grid.x,grid.y,eye.y,
            east.x*cos(theta)+east.z*sin(theta),east.z*cos(theta)-east.x*sin(theta))
        var audible = 0
        for note in UnsafeBufferPointer(start:ox_sound_rows(nav.presentation),count:Int(count)) {
            switch note.kind {
            case 3:
                pending.removeAll(keepingCapacity:true)
                for node in graph.voices { node.volume = 0 }
            case 2:
                let key = String(cString:note.name)
                guard let index = Self.rolling.firstIndex(of:key) else { continue }
                let rate = graph.rates[exhaust.count+index]
                rate.rate += (note.pitch-rate.rate)*blend
                let road: Float = key == "motorTyres" ? (1+0.48*rain)*(1-0.52*snow) : 1
                mix(key,note.level*road,note.pan)
                audible |= 1 << index
            default:
                // Only the static sample name pointer is borrowed by value.
                pending.append((previous+note.delay,note))
            }
        }
        for (i,name) in Self.rolling.enumerated() where audible & (1 << i) == 0 { mix(name,0) }
        for i in pending.indices.reversed() where pending[i].at <= previous + dt*0.5 {
            let note = pending.remove(at:i).note
            let name = String(cString:note.name)
            if name == "hooves" || name == "hoofShift" {
                let soft = name == "hooves" && (snow > 0.35 || note.level < 0.04)
                play(soft ? "hoovesFar" : name,note.level*(1-0.62*snow),note.pan)
                if snow > 0 { play("snowFar",note.level*0.41*snow,note.pan) }
            } else {
                let pitched = note.kind == 1 || note.kind == 4
                play(name,note.level,note.pan,pitch:pitched ? note.pitch : nil,horse:note.kind == 4,
                     offset:-note.delay*note.pitch)
            }
        }
    }

    private func step(_ shoe: String, at floor: UInt32, head: SIMD3<Float>, volume: Float, pan: Float, distant: Bool = false) {
        if floor == 2 {
            play(shoe+"Far",volume*0.42,pan)
            play("grassFar",volume*0.37,pan)
            return
        }
        let exposed = floor == 0 && (snow > 0 || rain > 0) && !roof.covered(head)
        let depth = exposed ? ease(snow,0,0.72) : 0
        if depth > 0 { play(distant ? "snowFar" : "snow",volume*depth*1.16,pan) }
        let damp = exposed && rain > 0
        let contact = floor == 4 ? "boards" : shoe
        play(distant || damp ? contact+"Far" : contact,volume*(1-0.91*depth),pan)
        if damp && !distant { play("wet",Float.random(in:0.38...0.62)*volume*rain,pan) }
    }

    // As in activity/samples.js, reject camera cuts and measure listener
    // and source motion along the same ray over several audio quanta.
    private func flight(_ rotor: SceneNavigation.Rotor?, time: Float) {
        guard let rotor, rotor.spin > 0.001 else {
            mix("canvas",0)
            mix("hub",0)
            flyerSample = nil
            lastSpoke = 0
            return
        }
        let delta = rotor.source-eye
        let range = simd_length(delta)
        let side = pan(delta,range)
        let elapsed = time-(flyerSample?.time ?? -1)
        if elapsed >= 0.035 || elapsed < 0 {
            flyerShift = 1
            if let last = flyerSample, elapsed > 0, elapsed < 0.35 {
                let ray = delta/(elapsed*max(0.5,range))
                let listener = simd_dot(eye-last.eye,ray)
                let source = simd_dot(rotor.source-last.source,ray)
                if abs(listener) < 90 && abs(source) < 90 { flyerShift = (343+listener)/(343+source) }
            }
            flyerSample = (time,eye,rotor.source)
        }
        let spin = rotor.spin, phase = rotor.phase
        let load = min(1.42,spin/2.3)*(rotor.piloted ? 1 : 0.73)
        let level = 0.16*load/(1+range*range/256)
        let sweep = 0.72+0.28*cos(phase)+0.23*cos(phase*12)
        mix("canvas",0.27*level*sweep,side,pitch:(0.54+spin*0.18)*flyerShift)
        mix("hub",0.16*level*(0.84+0.29*cos(phase*6)),side,pitch:(0.48+spin*0.22)*flyerShift)
        let spoke = Int(phase*3 / .pi)
        if load > 0.1 && spoke != lastSpoke {
            play("bearing",0.12*level,side,pitch:flyerShift*Float.random(in:0.82...1.05))
        }
        lastSpoke = spoke
    }

    // Match activity/sound.js. The open side of a doorway carries the
    // street wash. Above the opposite shoulder the roof takes the drops.
    private func weather(_ nav: SceneNavigation, time: Float, altitude: Float) {
        let ground = 1-altitude
        var cover: Float = surface > 0 || nav.coveredSeat ? 1 : 0
        var edge: Float = 0
        if cover == 0 && (snow > 0 || rain > 0) && ground > 0 {
            func dry(_ x: Float, _ z: Float) -> Float { roof.covered(eye + SIMD3(x,0,z)) ? 1 : 0 }
            let xp = dry(1.5,0), xm = dry(-1.5,0), zp = dry(0,1.5), zm = dry(0,-1.5)
            cover = 0.72*dry(0,0)+0.07*(xp+xm+zp+zm)
            edge = 0.43*((xp-xm)*east.x+(zp-zm)*east.z)
        }
        let gust: Float = 0.5+0.3*sin(time*0.61)+0.2*sin(time*1.19)
        let open = 1-cover*(surface == 3 ? 0.58 : 0.84)
        let taps: Float = surface == 3 ? 0.035 : (surface > 0 || nav.coveredSeat) ? 0.145 : 0.105
        let shower = ground*rain
        mix("rainStreet",shower*open*(0.139+0.025*gust),-edge)
        mix("rainRoof",shower*cover*taps*(1+0.35*wind),edge)
        mix("rainSquall",ground*wind*open*(0.14+0.09*gust),-edge+0.16*sin(0.41*time))
        mix("snowDrift",ground*snow*open*(0.048+0.036*gust),-edge+0.21*sin(0.26*time))
        let travel = nav.rotor?.travel ?? 0
        let breeze = 0.031*(1-0.72*snow)+0.062*wind+0.038*altitude
        mix("wind",open*(breeze+0.098*min(1,travel/32)),pitch:0.81+min(0.5,travel/62))
        if let band = graph?.snowFilter.bands.first {
            let cutoff = nav.coveredSeat ? 3600 : 11000-6900*snow*open
            if abs(band.frequency-cutoff) > 1 { band.frequency += (cutoff-band.frequency)*blend }
            let bypass = snow == 0 && band.frequency > 10990
            if band.bypass != bypass { band.bypass = bypass }
        }
        // The camera can turn between a flash and its thunder. Project
        // Weather.h's stormBearing onto the listener's right at arrival.
        if wind == 0 { boom = .infinity }
        if thunder > 0 && time-bolt > 3 {
            bolt = time
            boom = time + Float.random(in:365...840)/343
        }
        if time >= boom {
            let azimuth = 0.8 + floor((bolt+6)/10.4)*2.39996
            let stereo = east.x*sin(azimuth)-east.z*cos(azimuth)
            let level = (0.5+0.34*open)*wind/(1+(boom-bolt)*343/820)
            play("thunder",level,simd_clamp(stereo,-0.88,0.88))
            boom = .infinity
        }
    }

    func begin(_ nav: SceneNavigation, time: Float, eye observer: SIMD3<Float>, right: SIMD3<Float>, riding: Bool) {
        // Paused and maximum-speed views have no real-time street clock.
        // Leave the score running and the first strike after a seek unread.
        guard nav.playbackRate > 0 else {
            if active { pauseEffects() }
            return
        }
        guard enabled, start() else { return }
        dt = previous >= 0 ? max(0, min(time-previous, 0.1)) : 0
        previous = time
        blend = 1-exp(-max(0.001,dt)/0.09)
        nearLeft = 0
        nearRight = 0
        wheels = 0
        side = 0
        eye = observer
        east = right
        street(nav)
        actorInterval = max(0,min(0.1, nav.presentationTime-streetTime))
        streetTime = nav.presentationTime
        if nav.follow && !riding && nav.player?.parent == 0 && nav.walk.strike_age >= 0 {
            foot = -foot
            step("boots",at:surface,head:eye,volume:0.20+0.055*nav.walk.run,pan:foot*0.095)
        }
        let altitude = ease(eye.y, 12, 76)
        flight(nav.rotor,time:time)
        weather(nav,time:time,altitude:altitude)
        if time >= bird {
            bird = time + Float.random(in: 6...19)
            if surface == 0 && rain == 0 && snow == 0 && night == 0 && altitude < 0.3 {
                play("bird", Float.random(in: 0.009...0.023), Float.random(in: -0.85...0.85))
            }
        }
    }

    func pedestrian(at point: SIMD3<Float>, speed: Float, cycles: Float, stride: Float, speaking: Bool) {
        guard active, previous >= 0 else { return }
        let delta = point-eye, d = simd_length(delta)
        guard d < 42 else { return }
        let stereo = pan(delta,d)
        let prior = cycles - actorInterval*speed/max(0.01,stride)
        let through = transmission(point)
        let weight = through*(speaking ? Float(2.2) : 0.46)*(1-ease(d,4,31))
        nearLeft += weight*(1-stereo)
        nearRight += weight*(1+stereo)
        if d < 13 && floor(2*prior) < floor(2*cycles) {
            let volume = 0.115*(1-ease(d,7,13))/(1+pow(d/2.55,1.85))
            let p = SIMD2<Float>(StreetGround.grid(Double(point.x),Double(point.z)))
            step("shoes",at:ox_sound_floor(p.x,p.y,point.y),head:point+SIMD3(0,1.65,0),
                 volume:through*volume,pan:stereo,distant:d > 5)
        }
    }

    func cart(at point: SIMD3<Float>, gait: HorseGait) {
        guard active, previous >= 0, !gait.standing else { return }
        let delta = point-eye, d = simd_length(delta)
        guard d < 42 else { return }
        let stereo = pan(delta,d), strength = transmission(point)*min(1,abs(gait.pace)/1.7)
        let rumble = (0.087-0.055*snow)*strength/(1+pow(d/8,1.8))
        wheels += rumble
        side += rumble*stereo
    }

    struct ExhaustNote {
        let id: Int
        let point: SIMD3<Float>
        let gain, pitch: Float
    }
    func motors(_ engines: [ExhaustNote]) {
        guard active, let graph else { return }
        typealias Car = (id:Int, distance:Float, volume:Float, pan:Float, pitch:Float)
        let silent: Car = (-1,56,0,0,1)
        var own = silent, first = silent, second = silent
        for note in engines {
            let (id,point,gain,pitch) = (note.id,note.point,note.gain,note.pitch)
            if id == 0 { own = (0,0,gain,0,pitch); continue }
            let delta = point-eye, d = simd_length(delta)
            guard d < second.distance else { continue }
            let volume = transmission(point)*gain*(1-ease(d,32,56))/(1+pow(d/8,1.85))
            second = (id,d,volume,pan(delta,d),pitch)
            if d < first.distance { swap(&first,&second) }
        }
        func apply(_ car: Car, _ slot: Int) {
            if car.id >= 0 {
                let same = models[slot] == car.id
                let velocity = same && dt > 0 ? (car.distance-distances[slot])/dt : 0
                let shift = abs(velocity) < 90 ? 343/(343+velocity) : 1
                let pitch = min(4,max(0.25,car.pitch*shift))
                let unit = graph.rates[slot]
                unit.rate += (pitch-unit.rate)*(same ? blend : 1)
                distances[slot] = car.distance
            }
            models[slot] = car.id
            mix(exhaust[slot],car.volume,car.pan)
        }
        if first.id == models[2] || (second.id >= 0 && second.id == models[1]) { swap(&first,&second) }
        apply(own,0)
        apply(first,1)
        apply(second,2)
    }

    // Schedule the second gong, communication bells and the mechanical
    // follow-through of a fitting against the playback clock.
    private func railEffects(_ effects: [RailSound.Effect], engine: Float, coach: Float, stereo: Float) {
        func later(_ name: String, _ level: Float, _ pan: Float, _ delay: Float) {
            railTails.append((previous+delay,name,level,pan))
        }
        for i in railTails.indices.reversed() where railTails[i].time <= previous {
            let tail = railTails.remove(at:i)
            play(tail.name,tail.level,tail.pan)
        }
        for effect in effects {
            switch effect {
            case let .signal(gong,short):
                guard previous >= signalUntil else { continue }
                signalUntil = previous+(short ? 0.63 : 1.48)
                if gong {
                    play("gong",0.42*engine,stereo)
                    if !short { later("gong",0.35*engine,stereo,0.43) }
                } else { play(short ? "crow" : "whistle",0.51*engine,stereo) }
            case .bell(let count):
                play("cabBell",0.19*engine,stereo)
                for i in 1..<count { later("cabBell",0.19*engine,stereo,Float(i)*0.235) }
            case .release: play("release",0.25*engine,stereo)
            case .buffer: play("buffer",0.47*engine,stereo)
            case .doors(let open): play(open ? "rod" : "slam",(open ? 0.19 : 0.29)*coach,stereo)
            case .seat:
                play("spring",0.24,0)
                later("rod",0.18,0,0.41)
            case .latch:
                play("rod",0.24,0)
                later("spring",0.1,0,0.09)
            case .close: later("slam",0.25,0,0.5)
            }
        }
    }

    // Four exhaust strokes per turn of a driving wheel. The coach axles
    // cross the web timetable's illustrative forty-foot rail joints.
    func rail(_ source: RailSound?,riding: Bool,stride: Float) {
        guard active else { return }
        guard trainSounds, let train = source else {
            previousTrain = nil
            railTails.removeAll(keepingCapacity:true)
            mix("hiss", 0)
            mix("rolling", 0)
            return
        }
        let delta = train.position-eye, d = simd_length(delta)
        let stereo = pan(delta,d), track = train.distance
        let cabin: Float = train.inside ? 0.53 : 0.92
        let engine = cabin*(1-ease(d,100,360))/(1+pow(d/(riding ? 100 : 36),1.55))
        let coach = cabin*(1-ease(d,100,360))/(1+pow(d/(riding ? 100 : 12),1.55))
        let running = sqrt(min(1,abs(train.speed)/21))
        mix("hiss", engine*(0.105-0.055*running), stereo)
        mix("rolling", coach*0.22*running, stereo)
        railEffects(train.effects,engine:engine,coach:coach,stereo:stereo)
        defer { previousTrain = train }
        guard stride > 0, let last = previousTrain, last.source == train.source,
              abs(last.distance-track) < 6, track != last.distance else { return }
        let a = Int(floor(last.distance/stride)), b = Int(floor(track/stride))
        for beat in min(a,b)..<max(a,b) {
            let accent: Float = [1,0.69,0.86,0.69][abs(beat)%4]
            play(train.motor ? "light" : "heavy", engine*accent*(0.62-0.29*running), stereo)
        }
        // A detached tank can be moving while the rake is stationary.
        guard last.coachPosition != train.coachPosition else { return }
        let pivot = train.pivot, axle: Float = train.motor ? 1.2192 : 1.295
        for offset in [-pivot-1.295,-pivot+1.295,pivot-axle,pivot+axle] {
            let position = train.datum+offset
            if floor((last.coachPosition+position)/12.192) != floor((train.coachPosition+position)/12.192) {
                play("clack", coach*0.27*running, stereo)
            }
        }
    }

    func finish() {
        guard active else { return }
        let density = nearLeft+nearRight
        mix("crowd",0.114*density/(density+12),0.72*(nearRight-nearLeft)/(density+0.1))
        mix("wheels", min(0.22,wheels), side/max(0.001,wheels))
    }
}
