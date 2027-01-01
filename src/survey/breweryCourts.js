// Working surfaces, not carriageway widths. POX0081074 and OS city
// sheet, using the same wall intersections as the 1907 ranges. HT181
// and HT13706 show the pitching in the Morrell's gateway. Extent
// behind the buildings and the paving of the other yards are inferred.
const lion=[
  // Between gate leaves, around the projecting desk and under the
  // gallery. The near return of the tun house is on the skew.
  [[-157.14,363.42],[-150.92,363.42],[-148.12,377.46],[-150.91,377.78],
    [-149.1,384.95],[-146.61,384.68],[-145.04,392.18],[-142.14,400.6],
    [-157.38,400.6],[-157.82,375.74]],
  // Across the boiler doors to the west loading range. Follow both
  // crank lines of the racking room, then the cask rails and smithy.
  [[-183,365.71],[-181.75,377.16],[-177.94,400.39],[-167.28,400.51],
    [-157.38,400.6],[-142.14,400.6],[-138.475,411.27],[-194.57,411.27],
    [-194.57,405.37],[-186.88,405.37],[-187.69,365.06]],
  // The Hamel entrance passes beneath the loft into the chimney yard.
  [[-204.497,362.012],[-195.24,364.067],[-194.78,364.82],[-193.99,405.37],
    [-194.57,405.37],[-194.57,411.27],[-199.43,415.91],[-217.86,417.84],
    [-219.21,412.07],[-209.396,406.076],[-206.27,405.897],[-203.574,383.966],
    [-209.974,385.678],[-209.91,384.09],[-202.84,367.36]],
  // Stable gate, tack room on the west and feed room on the east.
  [[-168.964,357.4],[-164.14,357.21],[-164.4,350.23],[-165.299,349.72],
    [-167.12,328.803],[-166.912,327.071],[-176.331,326.346],
    [-174.62,348.346],[-174.75,350.62],[-169.23,350.42]]
]
// Use the building section to find the back wall. The gate cheek
// stops at this corner, two metres before the grain store opposite.
export const hollybush={from:[-287.65,252.58],to:[-327.97,255.42],depth:10.22}
export const eagleStables={from:[-291.83,284.55],to:[-316.95,286.47],depth:9.14}
export const maltFloor={from:[-246,291.68],to:[-248.75,249.62],depth:12.64}
export const bottling={from:[-244.42,292.46],to:[-290.59,295.27]}
export const towerStores={from:[-190.66,275.64],to:[-206.52,277.3]}
function rear({from:[x,z],to:[u,v],depth}){
  const d=depth/Math.hypot(u-x,v-z)
  return [x+(v-z)*d,z-(u-x)*d]
}
const slope=(hollybush.to[1]-hollybush.from[1])/(hollybush.to[0]-hollybush.from[0])
const houseCorner=rear(hollybush)
export const yardCorner=[-317.35,houseCorner[1]+(-317.35-houseCorner[0])*slope]
const [mx,mz]=rear(maltFloor)
const maltX=z=>mx+(z-mz)*(maltFloor.to[0]-maltFloor.from[0])/(maltFloor.to[1]-maltFloor.from[1])
const eagle=[
  // Iron eagle to the brewhouse, round behind the grain store and
  // along the south side of the Park End houses to the stable doors.
  [hollybush.from,[-278.81,252],[-277.68,265.87],[maltX(264.45),264.45],
    [mx,mz],[maltX(293.35),293.35],bottling.to,[-291.13,295.28],
    rear(eagleStables),eagleStables.from,eagleStables.to,
    yardCorner,houseCorner]
]
// Tower Brewery, shared covered passage and open return before the stores.
const tower=[[[-197.93,246.24],[-193.27,245.91],[-191.54,270.69],
  [-185.18,270.25],[-184.85,275.07],towerStores.from,towerStores.to,[-206.92,271.77],[-196.2,271.02]]]
export const breweryCourts={
  'lion/dray':lion[0],'lion/casks':lion[1],'lion/chimney':lion[2],'lion/stables':lion[3],
  eagle:eagle[0],tower:tower[0]
}

// Axes of the clear approaches between the stable doors, cask rails
// and drain runs. Give the walk survey and yard falls the same turns.
export const yardApproaches=[
  [[[-166.5,362.19],[-166.57,357.3],[-166.94,350.04],[-170.38,346.53],[-171.37,330.14]],3.42,
    [-7.051,-7.04,-7.037,-7.054,-7.082]],
  [[[-185.2,362.08],[-185.1,368.24],[-184.25,378],[-182.89,398],[-181,406.13]],3.37,
    [-7.112,-7.102,-7.095,-7.068,-7.064]],
  [[[-198.42,407.5],[-181,406.13],[-158,405.78],[-146,405.18]],5.73,
    [-7.035,-7.064,-7.153,-7.216]],
  [[[-283.19,242.82],[-283.23,252.3],[-282.74,260.19],[-282.3,267.67]],5.4,
    [-6.54,-6.515,-6.477,-6.452]],
  [[[-312.7,276],[-301.25,274.51],[-293,269.74],[-282.3,267.67],[-264.96,266.82],[-262.49,288.16]],3.14,
    [-6.638,-6.558,-6.5,-6.452,-6.47,-6.529]],
  [[[-195.9,236],[-195.58,246.12],[-193.82,270.67],[-193.6,273.69]],3.84,
    [-6.224,-6.196,-6.281,-6.317]]
]
