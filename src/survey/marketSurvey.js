// Malcolm Graham, Oxoniensia XLIV (1979), p.83, and Environment Agency
// 1 m surface profiles at SP 514 062. The older west pair steps south at
// the central crossing. The High passages are offset from the long ridges.
export const marketAngle=-.217
export const aisles=[-17.8,-4.25,9.4,21.4]
export const portals=[-19.9,-5.6,9.3,21.6]
export const edge=25.5
export const north=u=>-48-.35*u
export function marketGrid(u,v){
  const c=Math.cos(marketAngle),t=Math.sin(marketAngle)
  return [411.35+c*u-t*(v-35),276.5+t*u+c*(v-35)]
}

// Chainages from the Crown passage, x east across the frontage line,
// z south along it. The rear boundaries skew away from this alignment.
export function crownGrid(x,z){
  const c=Math.cos(.34),s=Math.sin(.34)
  return [309.37+c*x+s*z,282.47-s*x+c*z]
}

// British National Grid metres east and south of E451000 N206500.
// Traced in the target grid. Width is the carriageway between footways.
// The runs share vertices at junctions even where a street changes width.
export const marketRoads=[
  // Cornmarket, St Aldate's and the High
  [[[255,96],[262,114],[266,132],[270,148],[279,174],[285,189],
    [301,231],[309,254],[315,273],[327,305],[333,323]],10.6,true],
  [[[333,323],[336,326]],9.2,true],
  [[[333,323],[352,317],[373,312],[390,308],[414,303],[431,299],
    [461,291],[484,285.46],[499,282.29],[523,277.03],[543,272.1]],11.8,true],
  // Ship, Turl and Market streets. The last stretch of Turl is a narrow lane.
  [[[270,148],[296,141],[331,130],[377,117],[406,109],[418,106]],5.2,true],
  [[[410,78],[418,106],[428,139],[437,170],[443,187],[447.7,199],[453.8,216],[457.4,228],[460,241],[461,251]],7.2,true],
  [[[461,251],[461,267],[461,291],[466,314]],4.2,true],
  [[[301,231],[319,225],[343,217],[367,208],[372,206],[392,192],[398,188.5],[414,180.25],[437,170]],5.8,true],
  // The Golden Cross carriage entrance stops at its yard.
  [[[318.2,281.25],[327,278.5],[337,275.4],[359.5,268.45]],3.1,true],
  // Queen Street ends at the New Road and Castle Street fork.
  [[[333,323],[319,330],[299,339],[278,348],[257,353],[244,357],
    [221,364],[206,366],[194,368],[171,371]],10.9,true],
  [[[149,246],[162,280],[173,310],[178,324],[185,344],[194,368]],7.2,false],
  [[[194,368],[191,379],[192,385],[193.5,391],[200.57,410],[205.96,426],
    [210.65,439],[215.38,453],[218,461]],6.15,false],
  [[[171,371],[152,377],[134,383],[121,390],[103,396],[96,400],[88,407],[76,420],[69,434],[59,452.5]],8.1,false],
  // Crown passage and yard, between 58 and 59 Cornmarket.
  [[[9.55,0],[0,0],[-16.5,0],[-28,-.28],[-43,-1.59],[-65,-3.98]].map(p=>crownGrid(...p)),2.31,true]
]
