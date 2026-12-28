// The native baker and both shaders address a 32 × 32 sheet of 9 × 9
// probe blocks. Only the download unit changes with the strip count.
export const grid=512,layers=10,width=32*9
export const strips=16,height=width/strips,slotsPerStrip=32*32/strips
