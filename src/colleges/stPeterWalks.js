// OS 25-inch east plate, 1910. POX0096080 and POX0096091 show
// the two gravel approaches. Widths, vestry spur and northern bends
// inferred. Keep the same vertices for the surfacing and walking network.
const fork=[840.33,176.5],porch=[849.47,153.51],crossing=[864.65,151.44]
const stair=[870.49,147.67],vestry=[864.79,124.9]
export const stPeterWalks=[
  [[[833.83,178.95],[836.57,177.84],[837.9,177.84],[839.3,177.84],fork,
    [843.86,169.43],[846.65,160.32],porch,[848.75,150.755]],1.61,false],
  [[fork,[850.5,166.35],crossing,stair,[869.306,143.125]],1.28,false],
  [[[839.38,154.37],[842.71,154.63],porch,[856.5,152.56],crossing],1.42,false],
  [[stair,[875.32,143.12],[875.14,139.62],[873.89,129.23],[871.76,124.61],
    [866.96,123.82],vestry,[860.81,124.87],[851.97,127.09],[844.94,129.33],
    [843.77,133.51]],1.28,false],
  [[vestry,[866.07,129.852]],1.12,false]
]
