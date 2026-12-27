// Survey pages are addressed relative to the same origin on disk and
// in the GPU's indirection texture.
export const directoryRows=276,columns=296,offsetX=210,offsetZ=114

// A WebGL layer holds sixteen full pages or 256 quarter-width pages.
// Transfer the overview in four horizontal bands per layer.
export const coverStack=16,overviewBands=4,overviewPages=16*coverStack/overviewBands
