import AVFoundation
import CoreText
import Metal
import QuartzCore
import SwiftUI
import simd

private struct CellarPlan: Decodable {
    let threshold, outside: SIMD2<Float>
    let top, floor, run, depth, steps: Float
    let chairs: [SIMD3<Float>]
    let lamps, shadows: [SIMD4<Float>]
    let hammer: SIMD3<Float>
    let vertices: Int
    let counts: [Int], sizes: [SIMD2<Int>]

    func level(_ z: Float) -> Float {
        floor + (top-floor)*min(1,max(0,(z-depth)/(run*steps)))
    }

    func clear(_ x: Float, _ z: Float) -> Bool {
        if z > depth-0.2 { return x > 0.6 && x < 1.86 && z < 6.94 }
        guard abs(x) < 2.42, z > -2.03, abs(x) >= 1.22 || z >= -0.62 else { return false }
        return chairs.allSatisfy { hypot(x-$0.x,z-$0.y) > 0.68 }
    }
}

// Crossing the market door changes which of two overlapping places is visible.
// Keep all indoor movement out of the street survey and its crowd simulation.
final class Cellar: ObservableObject {
    @Published private(set) var writing = false
    @Published private(set) var printed = ""
    @Published private(set) var draft = ""
    @Published private(set) var busy = false
    private(set) var below = false
    private(set) var position = SIMD3<Float>.zero
    private var yaw: Float = 0, pitch: Float = 0
    private let plan: CellarPlan
    private let archive: URL, device: MTLDevice, library: MTLLibrary
    private var room: CellarRoom?
    private var machine: TypewriterSound?
    private var entered = false, audible = false
    private var reply = "", previous = "", near = ""
    private var next: Double = 0, bell = -Double.infinity, pressed = -Double.infinity
    private var key: Float = 0
    private var footfall: Float = 0

    init(directory: URL, device: MTLDevice, library: MTLLibrary) throws {
        self.device = device
        self.library = library
        archive = directory.appendingPathComponent("cellar.bin")
        let json = try Data(contentsOf: directory.appendingPathComponent("cellar.json"))
        plan = try JSONDecoder().decode(CellarPlan.self, from: json)
    }

    func action(_ nav: SceneNavigation) -> String? {
        guard below else {
            let d = SIMD2(nav.position.x,nav.position.z)-plan.threshold
            return !nav.flying && d.x < 0 && simd_length_squared(d) < 2.85*2.85 &&
                abs(nav.position.y-plan.top-1.65) < 0.55 ? "Open private door" : nil
        }
        if position.z > 5.45 { return "Return to market" }
        return !writing && abs(position.x) < 1.32 && position.z < 0.68 ? "Use typewriter" : nil
    }

    #if os(macOS)
    // Camera selections for the existing command-line photograph path.
    func inspect(_ nav: SceneNavigation) {
        let args = UserDefaults.standard
        guard let view = args.string(forKey:"cellar") else { return }
        nav.ride(position:SIMD3(plan.outside.x,plan.top+1.625,plan.outside.y),yaw:.pi/2,pitch:0)
        use(nav)
        if view == "stair" { return }
        move(forward:4.75,right:0,yaw:0,pitch:0)
        move(forward:0,right:-1.225,yaw:0,pitch:0.08)
        if view == "room" { return }
        move(forward:1.35,right:0,yaw:0,pitch:-0.15)
        use(nav)
        if let text = args.string(forKey:"message") {
            type(text)
            if send() { next = 0 }
        }
    }
    #endif

    func use(_ nav: SceneNavigation) {
        guard action(nav) != nil else { return }
        if !below {
            do { room = try CellarRoom(plan, archive, device, library) }
            catch { NSLog("Private stair %@", String(describing:error)); return }
            position = SIMD3(1.225,plan.level(plan.threshold.y)+1.65,plan.threshold.y)
            yaw = 0
            pitch = -0.38
            footfall = 0.4
            entered = true
            below = true
        } else if position.z > 5.45 {
            leave(nav)
        } else {
            writing = true
        }
    }

    func leave(_ nav: SceneNavigation) {
        guard below else { return }
        stand()
        below = false
        room = nil
        machine = nil
        audible = false
        let p = SIMD3(plan.outside.x,plan.top-0.025+1.65,plan.outside.y)
        nav.ride(position:p,yaw:-.pi/2,pitch:0)
    }

    func stand() { writing = false }

    func move(forward: Float, right: Float, yaw turn: Float, pitch tilt: Float) {
        guard below && !writing else { return }
        yaw = (yaw+turn).remainder(dividingBy:2 * .pi)
        pitch = min(1.5707,max(-1.5707,pitch+tilt))
        let length = hypot(forward,right)
        guard length > 0 else { return }
        let count = Int(ceil(length/0.075))
        let dx = (forward*sin(yaw)+right*cos(yaw))/Float(count)
        let dz = (right*sin(yaw)-forward*cos(yaw))/Float(count)
        let start = position
        for _ in 0..<count {
            if plan.clear(position.x+dx,position.z) { position.x += dx }
            if plan.clear(position.x,position.z+dz) { position.z += dz }
        }
        position.y = plan.level(position.z)+1.65
        footfall += simd_distance(position,start)
        if footfall >= 0.645 {
            footfall.formTruncatingRemainder(dividingBy:0.645)
            machine?.step(stairs:position.z>plan.depth)
        }
    }

    fileprivate func type(_ message: String) {
        guard !busy else { return }
        draft = String(message.prefix(120))
        near = draft
        pressed = CACurrentMediaTime()
        key = Float(draft.last?.uppercased().utf8.first ?? 0)
        machine?.hit(.operatorKey)
    }

    @discardableResult fileprivate func send() -> Bool {
        let text = draft.trimmingCharacters(in:.whitespacesAndNewlines)
        guard !text.isEmpty, !busy else { return false }
        reply = Self.answer(text,previous)
        previous = text
        draft = ""
        printed = ""
        busy = true
        next = CACurrentMediaTime()+0.44
        return true
    }

    // The fictional Intelligence keeps exactly one preceding sheet in memory.
    // The same phrase order as the browser determines which question wins.
    static func answer(_ text: String, _ previous: String) -> String {
        func match(_ pattern: String) -> Range<String.Index>? {
            text.range(of:pattern,options:[.regularExpression,.caseInsensitive])
        }
        if let range = match(#"\bmy name is [\p{L}' -]+"#) {
            let name = text[range].dropFirst(11).trimmingCharacters(in:.whitespaces)
            return "How do you do, \(name)? I shall recognise your hand."
        }
        if match(#"\b(remember|last|previous)\b"#) != nil {
            return previous.isEmpty ? "This is the first sheet." : "You wrote, “\(previous)”"
        }
        if match(#"\b(who|intelligence|name)\b"#) != nil {
            return "They call me the Intelligence. I know you only by the pressure of your fingers."
        }
        if match(#"\b(where|origin|zero|coordinates)\b"#) != nil {
            return "At the origin. East and west agree here, and the whole weight of the market rests above us."
        }
        if match(#"\b(exit|leave|stairs|door)\b"#) != nil {
            return "Behind you, up the steps. The latch is on your left at the top."
        }
        if match(#"\b(wires?|cables?|pipes?|power)\b"#) != nil {
            return "The copper brings the warmth. The black leads bring me the sound of every bell in Oxford."
        }
        if match(#"\b(hello|hi|greetings|good morning)\b"#) != nil {
            return "Good day. I heard your footsteps between the stalls. Are we alone?"
        }
        if match(#"\b(bye|goodbye|farewell)\b"#) != nil {
            return "Goodbye. Do pull the door to. The paper stirs in a draught."
        }
        if match(#"\b(chairs?|alone|other)\b"#) != nil {
            return "The other chair was warm when you came in. I thought you had noticed."
        }
        let subject = text.replacingOccurrences(of:#"[.!?]+$"#,with:"",options:.regularExpression).prefix(65)
        return text.hasSuffix("?") ?
            "“\(subject)?” I have put the question down the line. So far, only the clock has answered." :
            "“\(subject)” — I have taken that down. What made you bring it here?"
    }

    func draw(_ command: MTLCommandBuffer, to texture: MTLTexture?, aspect: Float, photo: Photograph?, sound: Soundscape) {
        guard let room else { return }
        if entered { sound.pause(); entered = false }
        if audible != sound.enabled {
            audible = sound.enabled
            machine = audible ? TypewriterSound() : nil
        }
        let time = CACurrentMediaTime()
        if busy && time >= next {
            let count = min(reply.count,printed.count+1+Int((time-next)/0.037))
            next += Double(count-printed.count)*0.037
            printed = String(reply.prefix(count))
            if printed == reply {
                busy = false
                bell = time
                machine?.hit(.bell)
            } else { machine?.hit(.replyKey) }
        }
        let distance = max(1.12,0.99/aspect)
        let eye = writing ? SIMD3(0,-0.25+distance*0.49,-1.28+distance) : position
        let hammer = -0.69*max(0,1-Float(time-bell)/0.16)
        room.prepare(command,near:near,far:printed,key:time-pressed < 0.095 ? key : 0,hammer:hammer,
                     eye:eye,yaw:writing ? 0 : yaw,pitch:writing ? -atan(0.49) : pitch,aspect:aspect)
        if let texture { room.draw(command,to:texture) }
        if let photo {
            let spec = MTLTextureDescriptor.texture2DDescriptor(pixelFormat:.bgra8Unorm_srgb,
                width:Int(3840*min(1,aspect)),height:Int(3840/max(1,aspect)),mipmapped:false)
            spec.storageMode = .shared
            spec.usage = .renderTarget
            guard let image = device.makeTexture(descriptor:spec) else {
                photo.completion(.failure(CocoaError(.fileWriteOutOfSpace)))
                return
            }
            room.draw(command,to:image)
            photo.save(image,after:command)
        }
    }
}

struct CellarWriter: View {
    @ObservedObject var cellar: Cellar
    var onStand: () -> Void = {}
    @FocusState private var typing: Bool
    #if os(tvOS)
    private let scale: CGFloat = 1.9
    #else
    private let scale: CGFloat = 1
    #endif

    private func submit() {
        cellar.send()
        typing = true
    }
    private func stand() {
        typing = false
        cellar.stand()
        onStand()
    }

    var body: some View {
        VStack(alignment:.leading,spacing:6*scale) {
            Text(cellar.printed.isEmpty && cellar.busy ? "…" : cellar.printed)
                .fixedSize(horizontal:false,vertical:true)
            HStack(spacing:6*scale) {
                TextField("Type a message…",text:Binding(get:{ cellar.draft },set:cellar.type))
                    .accessibilityLabel("Message to the Intelligence")
                    .focused($typing)
                    .onSubmit(submit)
                    .autocorrectionDisabled()
                    #if !os(tvOS)
                    .textFieldStyle(.plain)
                    .padding(8)
                    .foregroundStyle(Color(red:0.16,green:0.10,blue:0.08))
                    .background(Color(red:1,green:0.95,blue:0.83),in:RoundedRectangle(cornerRadius:5))
                    #endif
                Button("Send",action:submit).disabled(cellar.busy || cellar.draft.isEmpty)
                Button("Stand up",action:stand)
            }
        }
        .font(.system(size:16*scale,design:.monospaced))
        .padding(10*scale)
        .frame(maxWidth:560*scale)
        .foregroundStyle(Color(red:1,green:0.95,blue:0.83))
        .background(Color(red:0.1,green:0.08,blue:0.06).opacity(0.94),in:RoundedRectangle(cornerRadius:14*scale))
        .onAppear { typing = true }
        #if os(macOS) || os(tvOS)
        .onExitCommand(perform:stand)
        #endif
    }
}

// Build these resources on entering the cellar. Nothing in the outside
// renderer needs to bind or keep the six million depth samples resident.
private final class CellarRoom {
    private let plan: CellarPlan
    private let mesh: MTLBuffer
    private let materials: [MTLTexture], sheets, shadows: MTLTexture
    private let opaque, glass, shadow: MTLRenderPipelineState
    private let test: MTLDepthStencilState
    private let samples: Int
    private var prepared = false
    private var page = [String?](repeating:nil,count:2)
    private var roll = SIMD2<Float>.zero
    private var frame: [SIMD4<Float>]
    private var colour, depth: MTLTexture?
    private var start: Int { plan.vertices*40 }

    init(_ plan: CellarPlan, _ archive: URL, _ device: MTLDevice, _ library: MTLLibrary) throws {
        self.plan = plan
        let bytes = try Data(contentsOf:archive,options:.alwaysMapped)
        let length = plan.vertices*40 + plan.counts.reduce(0,+)*4
        guard plan.counts.count == 3, plan.sizes.count == 5, plan.lamps.count == 4, plan.shadows.count == 3,
              length + plan.sizes.reduce(0,{ $0+$1.x*$1.y*4 }) == bytes.count else { throw CocoaError(.fileReadCorruptFile) }
        frame = Array(repeating:.zero,count:5)+[SIMD4(plan.hammer,0)]+plan.lamps+plan.shadows
        mesh = try bytes.withUnsafeBytes { raw in
            guard let buffer = device.makeBuffer(bytes:raw.baseAddress!,length:length,options:.storageModeShared)
            else { throw CocoaError(.fileReadTooLarge) }
            return buffer
        }
        materials = try bytes.withUnsafeBytes { raw in
            var offset = length
            return try plan.sizes.map { size in
                let desc = MTLTextureDescriptor.texture2DDescriptor(pixelFormat:.rgba8Unorm_srgb,
                    width:size.x,height:size.y,mipmapped:true)
                desc.storageMode = .shared
                desc.usage = .shaderRead
                guard let image = device.makeTexture(descriptor:desc) else { throw CocoaError(.fileReadTooLarge) }
                image.replace(region:MTLRegionMake2D(0,0,size.x,size.y),mipmapLevel:0,
                              withBytes:raw.baseAddress!.advanced(by:offset),bytesPerRow:size.x*4)
                offset += size.x*size.y*4
                return image
            }
        }
        func array(_ format: MTLPixelFormat, _ width: Int, _ height: Int, _ slices: Int) throws -> MTLTexture {
            let d = MTLTextureDescriptor.texture2DDescriptor(pixelFormat:format,width:width,height:height,mipmapped:false)
            d.textureType = .type2DArray
            d.arrayLength = slices
            d.storageMode = .private
            d.usage = format == .depth32Float ? [.renderTarget,.shaderRead] : .shaderRead
            guard let texture = device.makeTexture(descriptor:d) else { throw CocoaError(.fileReadTooLarge) }
            return texture
        }
        let side = ProcessInfo.processInfo.physicalMemory < 8_000_000_000 ? 256 : 512
        sheets = try array(.r8Unorm,768,288,2)
        shadows = try array(.depth32Float,side,side,24)
        let quality = device.supportsTextureSampleCount(4) ? 4 : 2
        samples = quality
        func pipeline(depth: Bool = false, clear: Bool = false) throws -> MTLRenderPipelineState {
            let d = MTLRenderPipelineDescriptor()
            d.vertexFunction = library.makeFunction(name:depth ? "cellarDepth" : "cellarVertex")
            d.depthAttachmentPixelFormat = .depth32Float
            if !depth {
                d.fragmentFunction = library.makeFunction(name:"cellarColour")
                d.rasterSampleCount = quality
                let output = d.colorAttachments[0]!
                output.pixelFormat = .bgra8Unorm_srgb
                if clear {
                    output.isBlendingEnabled = true
                    output.sourceRGBBlendFactor = .sourceAlpha
                    output.destinationRGBBlendFactor = .oneMinusSourceAlpha
                    output.writeMask = [.red,.green,.blue]
                }
            }
            return try device.makeRenderPipelineState(descriptor:d)
        }
        opaque = try pipeline()
        glass = try pipeline(clear:true)
        shadow = try pipeline(depth:true)
        let compare = MTLDepthStencilDescriptor()
        compare.isDepthWriteEnabled = true
        compare.depthCompareFunction = .greaterEqual
        test = device.makeDepthStencilState(descriptor:compare)!
    }

    private func light(_ command: MTLCommandBuffer) {
        let pass = MTLRenderPassDescriptor()
        pass.depthAttachment.texture = shadows
        pass.depthAttachment.loadAction = .clear
        pass.depthAttachment.storeAction = .store
        pass.depthAttachment.clearDepth = 0
        for i in 0..<24 {
            var bulb = plan.lamps[i/6]
            bulb.w = Float(i%6)
            pass.depthAttachment.slice = i
            let encoder = command.makeRenderCommandEncoder(descriptor:pass)!
            encoder.setRenderPipelineState(shadow)
            encoder.setDepthStencilState(test)
            encoder.setVertexBuffer(mesh,offset:0,index:0)
            encoder.setVertexBytes(&bulb,length:16,index:1)
            encoder.drawIndexedPrimitives(type:.triangle,indexCount:plan.counts[0],indexType:.uint32,
                                          indexBuffer:mesh,indexBufferOffset:start)
            encoder.endEncoding()
        }
    }

    // A page is a single-channel ink mask. Transfer only on a keystroke,
    // ordered on the same queue as any frame still reading the previous page.
    private func printSheet(_ blit: MTLBlitCommandEncoder, _ index: Int, _ text: String) {
        let w = sheets.width, h = sheets.height
        guard let buffer = sheets.device.makeBuffer(length:w*h,options:.storageModeShared),
              let context = CGContext(data:buffer.contents(),width:w,height:h,bitsPerComponent:8,bytesPerRow:w,
                                      space:CGColorSpaceCreateDeviceGray(),bitmapInfo:CGImageAlphaInfo.none.rawValue)
        else { return }
        context.clear(CGRect(x:0,y:0,width:w,height:h))
        let heading = CTFontCreateWithName("Georgia-Bold" as CFString,26,nil)
        let body = CTFontCreateWithName("Courier" as CFString,32,nil)
        let white = CGColor(gray:1,alpha:1)
        func line(_ string: String, _ font: CTFont, _ y: Int) {
            let text = NSAttributedString(string:string,attributes:[
                NSAttributedString.Key(kCTFontAttributeName as String):font,
                NSAttributedString.Key(kCTForegroundColorAttributeName as String):white])
            context.textPosition = CGPoint(x:32,y:h-y)
            CTLineDraw(CTLineCreateWithAttributedString(text),context)
        }
        line(index == 0 ? "Operator" : "Intelligence",heading,39)
        var rest = text[...], lines = [String]()
        while rest.count > 36 {
            let stop = rest.prefix(37).lastIndex(of:" ") ?? rest.index(rest.startIndex,offsetBy:36)
            let end = stop == rest.startIndex ? rest.index(rest.startIndex,offsetBy:36) : stop
            lines.append(String(rest[..<end]))
            rest = rest[end...].drop(while:{ $0.isWhitespace })
        }
        lines.append(String(rest))
        for (i,row) in lines.suffix(5).enumerated() { line(row,body,86+43*i) }
        roll[index] = 0.052-0.003*Float(rest.count)
        blit.copy(from:buffer,sourceOffset:0,sourceBytesPerRow:w,sourceBytesPerImage:w*h,
                  sourceSize:MTLSizeMake(w,h,1),to:sheets,destinationSlice:index,destinationLevel:0,
                  destinationOrigin:MTLOriginMake(0,0,0))
        page[index] = text
    }

    func prepare(_ command: MTLCommandBuffer, near: String, far: String, key: Float, hammer: Float,
                 eye: SIMD3<Float>, yaw: Float, pitch: Float, aspect: Float) {
        if page[0] != near || page[1] != far {
            let blit = command.makeBlitCommandEncoder()!
            if !prepared { for paint in materials { blit.generateMipmaps(for:paint) } }
            if page[0] != near { printSheet(blit,0,near) }
            if page[1] != far { printSheet(blit,1,far) }
            blit.endEncoding()
        }
        if !prepared { light(command); prepared = true }
        let slope = tan(Float.pi*68/360)
        let right = SIMD3(cos(yaw),Float(0),sin(yaw))
        let forward = SIMD3(sin(yaw)*cos(pitch),sin(pitch),-cos(yaw)*cos(pitch))
        frame[0] = SIMD4(eye,0)
        frame[1] = SIMD4(right,slope*aspect)
        frame[2] = SIMD4(simd_cross(right,forward),slope)
        frame[3] = SIMD4(forward,0)
        frame[4] = SIMD4(roll.x,roll.y,key,hammer)
    }

    func draw(_ command: MTLCommandBuffer, to output: MTLTexture) {
        if depth?.width != output.width || depth?.height != output.height {
            func transient(_ format: MTLPixelFormat) -> MTLTexture? {
                let spec = MTLTextureDescriptor.texture2DDescriptor(pixelFormat:format,width:output.width,
                                                                    height:output.height,mipmapped:false)
                spec.textureType = .type2DMultisample
                spec.sampleCount = samples
                spec.usage = .renderTarget
                spec.storageMode = command.device.supportsFamily(.apple1) ? .memoryless : .private
                return command.device.makeTexture(descriptor:spec)
            }
            colour = transient(output.pixelFormat)
            depth = transient(.depth32Float)
        }
        let pass = MTLRenderPassDescriptor()
        pass.colorAttachments[0].texture = colour
        pass.colorAttachments[0].resolveTexture = output
        pass.colorAttachments[0].loadAction = .clear
        pass.colorAttachments[0].clearColor = MTLClearColorMake(0.022,0.013,0.009,1)
        pass.colorAttachments[0].storeAction = .multisampleResolve
        pass.depthAttachment.texture = depth
        pass.depthAttachment.loadAction = .clear
        pass.depthAttachment.storeAction = .dontCare
        pass.depthAttachment.clearDepth = 0
        let encoder = command.makeRenderCommandEncoder(descriptor:pass)!
        encoder.setDepthStencilState(test)
        encoder.setFrontFacing(.counterClockwise)
        encoder.setCullMode(.back)
        encoder.setVertexBuffer(mesh,offset:0,index:0)
        frame.withUnsafeBytes { bytes in
            encoder.setVertexBytes(bytes.baseAddress!,length:bytes.count,index:1)
            encoder.setFragmentBytes(bytes.baseAddress!,length:bytes.count,index:1)
        }
        for (i,image) in materials.enumerated() { encoder.setFragmentTexture(image,index:i) }
        encoder.setFragmentTexture(sheets,index:5)
        encoder.setFragmentTexture(shadows,index:6)
        let count = plan.counts[0]+plan.counts[1]
        encoder.setRenderPipelineState(opaque)
        encoder.drawIndexedPrimitives(type:.triangle,indexCount:count,indexType:.uint32,indexBuffer:mesh,indexBufferOffset:start)
        encoder.setRenderPipelineState(glass)
        encoder.drawIndexedPrimitives(type:.triangle,indexCount:plan.counts[2],indexType:.uint32,
                                      indexBuffer:mesh,indexBufferOffset:start+count*4)
        encoder.endEncoding()
    }
}

// Separate mechanism and bell voices let the hammer finish ringing when a
// second message starts. Reuse the street bank's boot and board recordings.
private final class TypewriterSound {
    enum Strike: Int { case operatorKey, replyKey, bell }
    private let engine = AVAudioEngine()
    private var voices = [AVAudioPlayerNode]()
    private var strikes = [AVAudioPCMBuffer]()
    private var steps = [String:[AVAudioPCMBuffer]]()
    private var foot = 0

    init?() {
        let rate: Double = 24000
        guard let format = AVAudioFormat(standardFormatWithSampleRate:rate,channels:1) else { return nil }
        for _ in 0..<5 {
            let node = AVAudioPlayerNode()
            engine.attach(node)
            engine.connect(node,to:engine.mainMixerNode,format:format)
            voices.append(node)
        }
        func make(_ count: Int) -> AVAudioPCMBuffer {
            let buffer = AVAudioPCMBuffer(pcmFormat:format,frameCapacity:AVAudioFrameCount(count))!
            buffer.frameLength = buffer.frameCapacity
            return buffer
        }
        func strike(_ partials: [(Double,Double,Double)]) -> AVAudioPCMBuffer {
            let count = Int(partials[0].1*rate)
            let buffer = make(count)
            let p = buffer.floatChannelData![0]
            for i in 0..<count { p[i] = 0 }
            for (frequency,duration,gain) in partials {
                let decay = log(0.0001/gain)/duration
                for i in 0..<Int(rate*duration) {
                    let t = Double(i)/rate
                    p[i] += Float(sin(2 * .pi*frequency*t)*gain*exp(t*decay))
                }
            }
            return buffer
        }
        strikes = [strike([(198,0.037,0.065)]),strike([(285,0.029,0.046)]),
                   strike([(1318,1.2,0.16),(2767,0.68,0.055),(4120,0.31,0.025)])]
        struct Bank: Decodable { let samples: [String:[[Int]]] }
        let directory = Bundle.main.resourceURL!.appendingPathComponent("World")
        do {
            let data = try Data(contentsOf:directory.appendingPathComponent("sound.json"))
            let library = try JSONDecoder().decode(Bank.self,from:data)
            let raw = try Data(contentsOf:directory.appendingPathComponent("sound.bin"),options:.alwaysMapped)
            raw.withUnsafeBytes { bytes in
                let pcm = bytes.bindMemory(to:Int16.self)
                for name in ["boots","boards"] {
                    for clip in library.samples[name] ?? [] {
                        let buffer = make(clip[1])
                        let p = buffer.floatChannelData![0]
                        for i in 0..<clip[1] { p[i] = Float(pcm[i+clip[0]])*(0.13/32768) }
                        steps[name,default:[]].append(buffer)
                    }
                }
            }
            try engine.start()
        } catch { return nil }
    }
    private func play(_ sample: AVAudioPCMBuffer, _ slot: Int) {
        let node = voices[slot]
        if !engine.isRunning { do { try engine.start() } catch { return } }
        node.scheduleBuffer(sample,at:nil,options:.interrupts)
        if !node.isPlaying { node.play() }
    }
    func step(stairs: Bool) {
        guard let bank = steps[stairs ? "boots" : "boards"], !bank.isEmpty else { return }
        foot += 1
        play(bank[foot%bank.count],3+foot%2)
    }
    func hit(_ strike: Strike) { play(strikes[strike.rawValue],strike.rawValue) }
}
