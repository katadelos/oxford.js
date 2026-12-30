import ImageIO
import Metal
import UniformTypeIdentifiers

enum Graphics: Int, CaseIterable {
    case fast, performance, high, ultra
    var name: String { ["Performance (fast)","Performance","High","Ultra"][rawValue] }
    var pixels: CGFloat { [850000,2073600,3686400,8294400][rawValue] }
    var motionScale: CGFloat { [0.67,0.75,0.85,1][rawValue] }
}

struct Photograph {
    let file: URL
    let completion: (Result<URL,Error>) -> Void

    func save(_ texture: MTLTexture, after command: MTLCommandBuffer) {
        command.addCompletedHandler { buffer in
            DispatchQueue.global(qos:.userInitiated).async {
                let result = Result { () throws -> URL in
                    if let error = buffer.error { throw error }
                    let w = texture.width, h = texture.height
                    var bytes = Data(count:w*h*4)
                    bytes.withUnsafeMutableBytes { raw in
                        texture.getBytes(raw.baseAddress!,bytesPerRow:w*4,from:MTLRegionMake2D(0,0,w,h),mipmapLevel:0)
                    }
                    let info = CGBitmapInfo.byteOrder32Little.union(CGBitmapInfo(rawValue:CGImageAlphaInfo.noneSkipFirst.rawValue))
                    guard let source = CGDataProvider(data:bytes as CFData),
                          let image = CGImage(width:w,height:h,bitsPerComponent:8,bitsPerPixel:32,bytesPerRow:w*4,
                                              space:CGColorSpace(name:CGColorSpace.sRGB)!,bitmapInfo:info,provider:source,
                                              decode:nil,shouldInterpolate:false,intent:.defaultIntent),
                          let output = CGImageDestinationCreateWithURL(file as CFURL,UTType.png.identifier as CFString,1,nil)
                    else { throw CocoaError(.fileWriteUnknown) }
                    CGImageDestinationAddImage(output,image,nil)
                    guard CGImageDestinationFinalize(output) else { throw CocoaError(.fileWriteUnknown) }
                    return file
                }
                DispatchQueue.main.async { completion(result) }
            }
        }
    }
}
