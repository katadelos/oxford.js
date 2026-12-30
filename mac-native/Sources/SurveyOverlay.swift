import Metal
import ImageIO
import CoreGraphics
import simd

// Draw on the surveyed terrain at output resolution. The survey is independent
// of the street depth, so a point on the map stays under its building at all
// angles, even when the camera can see the roof but not the ground.
final class SurveyOverlay {
    var opacity: Float = 0 {
        didSet {
            if opacity <= 0 {
                target = nil
                wanted.removeAll()
                sheets.removeAll()
                pending.removeAll()
                failed.removeAll()
                strokes = nil
                depth = nil
            }
        }
    }
    var contours = false
    var plots = false { didSet { if !plots { strokes = nil } } }
    var settled: Bool {
        opacity <= 0 || (target != nil && wanted.allSatisfy { sheets[$0] != nil || failed.contains($0) } &&
                         (!plots || strokes != nil))
    }

    private var atlas: SurveyAtlas!
    private var paths = [[CGPath]]()
    private var target: SIMD3<Float>?
    private var wanted = [Int]()
    private var sheets = [Int:MTLTexture]()
    private var pending = Set<Int>()
    private var failed = Set<Int>()
    private var loading = false, tracing = false
    private var strokes: SurveyLines?
    private var pipelines: SurveyPipelines?
    private var depth: MTLTexture?

    @MainActor func use(_ map: Map) {
        atlas = map.atlas
        paths = map.paths
    }

    func prepare(_ command: MTLCommandBuffer, eye: SIMD3<Float>, forward: SIMD3<Float>, focus: SIMD3<Float>?) {
        guard let atlas else { return }
        let aim = focus ?? eye+forward*max(12,max(0,eye.y)/max(0.35,-forward.y))
        let height = max(4,eye.y-(focus?.y ?? 0))
        let centre = atlas.grid(aim.x,aim.z)
        let point = SIMD3(centre.x,height,centre.y)
        if target == nil || simd_distance_squared(point,target!) > 25 {
            target = point
            let search = max(150,height)
            var candidates = [(Int,Float)]()
            for (i,sheet) in atlas.sheets.enumerated() {
                let x = Float(sheet.x), z = Float(sheet.y)
                let dx = max(0,x-centre.x,centre.x-x-Float(sheet.width))
                let dz = max(0,z-centre.y,centre.y-z-Float(sheet.height))
                let distance = hypot(dx,dz)
                if distance>search { continue }
                // Prefer the most local plate under the crosshair, keeping
                // the overview underneath at boundaries between insets.
                let size = max(Float(sheet.width),Float(sheet.height))
                let wide = sheet.key=="wide"
                if !wide && height>1800 && size<height*0.60 { continue }
                let priority: Float = wide ? -2 : distance - Float(i)*0.01
                candidates.append((i,priority))
            }
            candidates.sort { $0.1 < $1.1 }
            wanted = candidates.prefix(3).map(\.0)
            sheets = sheets.filter { wanted.contains($0.key) }
        }
        let device = command.device
        if pipelines == nil {
            do { pipelines = try SurveyPipelines(device) }
            catch { NSLog("Survey pipeline %@",String(describing:error)); opacity = 0; return }
        }
        if !pending.isEmpty, let blit = command.makeBlitCommandEncoder() {
            for i in pending {
                if let plate = sheets[i] { blit.generateMipmaps(for:plate) }
            }
            blit.endEncoding()
            pending.removeAll()
        }
        load(device)
        if plots && strokes == nil && !tracing {
            tracing = true
            DispatchQueue.global(qos:.userInitiated).async { [paths] in
                let lines = SurveyLines(device,atlas,paths)
                DispatchQueue.main.async { [weak self] in
                    guard let self else { return }
                    self.tracing = false
                    if self.plots && self.opacity > 0 { self.strokes = lines }
                }
            }
        }
    }

    // Bound in-flight decoding to one plate. A flight that leaves the
    // district before decoding finishes never publishes the old image.
    private func load(_ device: MTLDevice) {
        guard !loading, let i = wanted.first(where:{ sheets[$0] == nil && !failed.contains($0) }) else { return }
        loading = true
        let plate = atlas.sheets[i]
        DispatchQueue.global(qos:.userInitiated).async {
            let texture: MTLTexture? = autoreleasepool {
                let side = ProcessInfo.processInfo.physicalMemory < 8_000_000_000 ? 1856 : plate.key=="wide" ? 2048 : 4096
                guard let image = plate.image(maxSide:side) else { return nil }
                // ImageIO decodes these WebPs with a skipped first byte
                // and padded rows. Resolve both explicitly before upload.
                let w = image.width, h = image.height
                let layout = CGImageAlphaInfo.premultipliedLast.rawValue | CGBitmapInfo.byteOrder32Big.rawValue
                guard let bitmap = CGContext(data:nil,width:w,height:h,bitsPerComponent:8,bytesPerRow:w*4,
                              space:CGColorSpace(name:CGColorSpace.sRGB)!,bitmapInfo:layout) else { return nil }
                bitmap.draw(image,in:CGRect(x:0,y:0,width:w,height:h))
                let spec = MTLTextureDescriptor.texture2DDescriptor(pixelFormat:.rgba8Unorm_srgb,
                                   width:w,height:h,mipmapped:true)
                spec.storageMode = .shared
                spec.usage = .shaderRead
                guard let texture = device.makeTexture(descriptor:spec), let data = bitmap.data else { return nil }
                texture.replace(region:MTLRegionMake2D(0,0,w,h),mipmapLevel:0,withBytes:data,bytesPerRow:bitmap.bytesPerRow)
                return texture
            }
            DispatchQueue.main.async { [weak self] in
                guard let self else { return }
                self.loading = false
                if self.wanted.contains(i) {
                    if let texture { self.sheets[i] = texture; self.pending.insert(i) }
                    else { self.failed.insert(i); NSLog("Could not read OS plate %@",plate.key) }
                }
                self.load(device)
            }
        }
    }

    func draw(_ command: MTLCommandBuffer, to output: MTLTexture, state: inout ViewState,
                     heights: MTLBuffer, vapour: MTLTexture, stops: MTLBuffer) {
        guard let pipelines, let target, let atlas, let first = sheets.values.first else { return }
        if depth?.width != output.width || depth?.height != output.height {
            let spec = MTLTextureDescriptor.texture2DDescriptor(pixelFormat:.depth32Float,
                            width:output.width,height:output.height,mipmapped:false)
            spec.storageMode = command.device.supportsFamily(.apple1) ? .memoryless : .private
            spec.usage = .renderTarget
            depth = command.device.makeTexture(descriptor:spec)
        }
        guard let depth else { return }
        let pass = MTLRenderPassDescriptor()
        pass.colorAttachments[0].texture = output
        pass.colorAttachments[0].loadAction = .load
        pass.colorAttachments[0].storeAction = .store
        pass.depthAttachment.texture = depth
        pass.depthAttachment.clearDepth = 0
        pass.depthAttachment.loadAction = .clear
        pass.depthAttachment.storeAction = .dontCare
        guard let encoder = command.makeRenderCommandEncoder(descriptor:pass) else { return }
        defer { encoder.endEncoding() }
        encoder.label = "Ordnance Survey"
        let alpha = plots ? 1 : min(opacity,1)
        var pixel = SIMD2<Float>(2/Float(output.width),2/Float(output.height))
        encoder.setVertexBytes(&state,length:MemoryLayout<ViewState>.stride,index:0)
        encoder.setVertexBytes(&pixel,length:8,index:2)
        encoder.setVertexBuffer(heights,offset:0,index:3)
        // Establish the nearest slope before any translucent ink is laid.
        encoder.setDepthStencilState(pipelines.fill)
        encoder.setRenderPipelineState(pipelines.land)
        encoder.drawPrimitives(type:.triangle,vertexStart:0,vertexCount:6*320*320)
        encoder.setDepthStencilState(pipelines.visible)
        if alpha == 1 {
            encoder.setRenderPipelineState(pipelines.sky)
            encoder.setFragmentBytes(&state,length:MemoryLayout<ViewState>.stride,index:0)
            encoder.setFragmentBytes(&pixel,length:8,index:2)
            encoder.setFragmentBuffer(stops,offset:0,index:3)
            encoder.setFragmentTexture(vapour,index:4)
            encoder.drawPrimitives(type:.triangle,vertexStart:0,vertexCount:3)
        }
        encoder.setRenderPipelineState(pipelines.print)
        var data: [SIMD4<Float>] = [atlas.frame,SIMD4(alpha,contours ? 1 : 0,3,3),.zero,.zero,.zero]
        let order = sheets.keys.sorted()
        for slot in 0..<3 {
            if slot < order.count {
                let i = order[slot], plate = atlas.sheets[i]
                if plate.key=="cherwell" { data[1].z = Float(slot) }
                if plate.key=="wide" { data[1].w = Float(slot) }
                data[2+slot] = SIMD4(Float(plate.x),Float(plate.y),Float(plate.width),Float(plate.height))
                encoder.setFragmentTexture(sheets[i],index:slot)
            } else { encoder.setFragmentTexture(first,index:slot) }
        }
        data.withUnsafeBytes { encoder.setFragmentBytes($0.baseAddress!,length:$0.count,index:1) }
        encoder.drawPrimitives(type:.triangle,vertexStart:0,vertexCount:6*320*320)
        if plots, let strokes {
            encoder.setDepthStencilState(nil)
            encoder.setRenderPipelineState(pipelines.ink)
            strokes.draw(encoder,target)
        }
    }
}

private struct SurveyPipelines {
    let land, sky, print, ink: MTLRenderPipelineState
    let fill, visible: MTLDepthStencilState

    init(_ device: MTLDevice) throws {
        let library = try device.makeDefaultLibrary(bundle:.main)
        func pipeline(_ vertex: String, _ fragment: String?, blend: Bool = false) throws -> MTLRenderPipelineState {
            let desc = MTLRenderPipelineDescriptor()
            desc.vertexFunction = library.makeFunction(name:vertex)
            let output = desc.colorAttachments[0]!
            output.pixelFormat = .bgra8Unorm_srgb
            desc.depthAttachmentPixelFormat = .depth32Float
            if let fragment { desc.fragmentFunction = library.makeFunction(name:fragment) }
            else { output.writeMask = [] }
            if blend {
                output.isBlendingEnabled = true
                output.sourceRGBBlendFactor = .sourceAlpha
                output.destinationRGBBlendFactor = .oneMinusSourceAlpha
                output.writeMask = [.red,.green,.blue]
            }
            return try device.makeRenderPipelineState(descriptor:desc)
        }
        land = try pipeline("terrain",nil)
        sky = try pipeline("skyVertex","surveySky")
        print = try pipeline("terrain","surveyPrint",blend:true)
        ink = try pipeline("surveyStroke","surveyInk",blend:true)
        let state = MTLDepthStencilDescriptor()
        state.depthCompareFunction = .greater
        state.isDepthWriteEnabled = true
        fill = device.makeDepthStencilState(descriptor:state)!
        state.depthCompareFunction = .equal
        state.isDepthWriteEnabled = false
        visible = device.makeDepthStencilState(descriptor:state)!
    }
}

// Use the atlas paths, splitting each segment exactly at the survey grid
// and its diagonal. Keep groups local so a street view can reject towns.
private struct SurveyLines {
    struct Run {
        let bounds: CGRect
        let range: Range<Int>
        let ink: SIMD3<Float>
    }
    let buffer: MTLBuffer?
    private var runs = [Run]()

    init(_ device: MTLDevice, _ atlas: SurveyAtlas, _ paths: [[CGPath]]) {
        var pieces = [SIMD4<Float>]()
        var cuts = [Float]()
        func segment(_ a: SIMD2<Float>, _ b: SIMD2<Float>) {
            let d = b-a
            if simd_length_squared(d)<1e-8 { return }
            cuts.removeAll(keepingCapacity:true)
            func split(_ p: Float,_ q: Float) {
                var s = (floor(min(p,q)/4)+1)*4
                while s<max(p,q) {
                    cuts.append((s-p)/(q-p))
                    s += 4
                }
            }
            split(a.x,b.x)
            split(a.y,b.y)
            split(a.x+a.y,b.x+b.y)
            cuts.sort()
            var last = a
            for f in cuts {
                let v = a+f*d
                if simd_length_squared(v-last)>1e-8 { pieces.append(SIMD4(lowHalf:last,highHalf:v)) }
                last = v
            }
            if simd_length_squared(b-last)>1e-8 { pieces.append(SIMD4(lowHalf:last,highHalf:b)) }
        }
        for layer in [5,6,7,8,12,9,10] {
            // Linear values of the web survey's red plots, green kerbs and blue axes.
            let ink: SIMD3<Float> = layer==12 ? SIMD3(0,0.191,0.084) :
                                  layer<9 ? SIMD3(0.509,0.015,0.0086) : SIMD3(0.0021,0.102,0.305)
            for path in paths[layer] {
                let start = pieces.count
                var a = SIMD2<Float>.zero, first = a
                path.applyWithBlock { element in
                    let e = element.pointee
                    if e.type == .closeSubpath { segment(a,first); return }
                    let point = e.points[0]
                    let b = atlas.world(SIMD2(Float(point.x),Float(point.y)))
                    if e.type == .moveToPoint { first = b } else { segment(a,b) }
                    a = b
                }
                if pieces.count > start {
                    runs.append(Run(bounds:path.boundingBox,range:start..<pieces.count,ink:ink))
                }
            }
        }
        buffer = pieces.withUnsafeBytes { device.makeBuffer(bytes:$0.baseAddress!,length:$0.count,options:.storageModeShared) }
    }

    func draw(_ encoder: MTLRenderCommandEncoder, _ focus: SIMD3<Float>) {
        guard let buffer else { return }
        let r = CGFloat(max(640,focus.y*2.4))
        let area = CGRect(x:CGFloat(focus.x)-r,y:CGFloat(focus.z)-r,width:2*r,height:2*r)
        encoder.setVertexBuffer(buffer,offset:0,index:1)
        for run in runs where run.bounds.intersects(area) {
            var ink = run.ink
            encoder.setFragmentBytes(&ink,length:16,index:4)
            encoder.setVertexBufferOffset(run.range.lowerBound*16,index:1)
            encoder.drawPrimitives(type:.triangleStrip,vertexStart:0,vertexCount:4,instanceCount:run.range.count)
        }
    }
}
