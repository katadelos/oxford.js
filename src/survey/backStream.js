// OS 25-inch Jericho (sluice), city (Hythe, Pacey's, Back Stream and
// the F.B.) and college sheets (the tongue of ground below Swan). The
// 1910–12 valuation POX0081074 governs the brewery side. Width between
// revetments and heights interpolated. Covered reaches under streets
// and works connect their visible ends. Survey metres, width, coping.
export const backStream=[
  [-279.13,60.14,2.13,-6.49],[-280.24,68.34,2.13,-6.47],
  [-284.66,74.31,4.37,-6.49],[-287,82.2,4.37,-6.51],
  [-284.8,91.4,4.37,-6.39],[-275.73,98.58,4.37,-6.38],
  [-259.6,108.68,4.37,-6.43],[-246.44,119.91,4.37,-6.41],
  [-227.56,137.76,4.37,-6.27],[-216.43,151.77,4.37,-6.16],
  [-211.35,161.32,4.37,-5.97],[-205.26,175.69,4.78,-6.04],
  [-198.16,187,4.78,-6.28],[-186.36,201.72,4.78,-6.42],
  [-181.9,210,4.78,-6.49],[-178.17,217.42,4.78,-6.34],
  [-177.41,226.56,4.78,-6.09],[-177.13,242.88,4.78,-6.04],
  [-177.42,249.53,4.78,-6.26],[-177,270,4.78,-6.35],
  [-181.41,282,5.11,-6.41],[-181.92,291,5.61,-6.45],
  [-179.6,298,5.57,-6.43],[-174.38,304.4,5.11,-6.48],
  [-164,311,4.86,-6.49],[-153,324,4.86,-6.44],
  [-142.18,353.08,4.86,-6.33],[-139.7,361.08,4.86,-6.33],
  [-130,393,4.86,-6.37],[-121,427,4.86,-6.36],
  [-117.99,438.66,4.86,-6.47],[-116.86,443,4.86,-6.47],
  [-111,458,5.12,-6.53],[-103,473,5.94,-6.56],
  [-94.19,490.7,6.12,-6.57],[-87.1,500.9,6.28,-6.64],
  [-78.63,505.14,6.21,-6.68],[-73.5,505.5,6.19,-6.72]
]
export const streamLevel=z=>-7.112-2.028*Math.max(0,z-495)/360

// Look downstream along local -X. +Z points out from the wheelhouse
// through the two bearings. Shaft line shared by the shop, the divider,
// and both animated castings on web and Metal. Woolley pl.8 gives the
// arrangement. Diameter, immersion and station along this reach inferred.
const [[a,b],[u,v]]=backStream.slice(28,30)
const z=408.8,yaw=Math.atan2(v-b,a-u)
const radius=1.918,dip=.26
export const lionWheel={
  x:a+(u-a)*(z-b)/(v-b)-1.16/Math.sin(yaw),z,yaw,
  y:streamLevel(z)+radius-dip,radius,width:1.323,floats:24
}

// Two ends of the F.B. share the slope of the banks at the crossing.
export function bridgePoint(u,v){
  const k=Math.hypot(4.34,1.13)
  return [-117.425+(4.34*u+1.13*v)/k,440.83+(4.34*v-1.13*u)/k]
}
