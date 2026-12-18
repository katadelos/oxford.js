import {profiledStreet} from './streetProfile.js'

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
    [462.7,290.58],[484,285.46],[499,282.29],[523,277.03],[543,272.1]],11.8,true],
  // NLS OS 25-inch city plate, SP 514 063. Ship Street's northern
  // wall lies near the old line. Centre between the two frontages.
  // The split into carriageway and walks is inferred on Ship and Turl.
  profiledStreet([
    [270,148,4.8,1.4,1.4],[296,142.3,4.8,1.6,1.6],[331,132.2,4.6,1.5,1.6],
    [377,118.6,4.6,1.6,1.6],[406,110,4.1,1.2,1.2],[418.6,106.9,4.1,1.2,1.2]
  ],true),
  profiledStreet([
    [410,78,6.5,2.6,1.4],[418.6,106.9,6.4,2,1.6],[428.8,139,6.3,1.9,1.8],
    [438.1,169.2,5.9,1.9,1.6],[444,187,5.8,1.9,1.7],[447.7,199,5.6,1.6,1.7],
    [453.5,216,5.3,1.6,1.7],[457.4,228,5.4,1.6,1.8],[460.5,241,5.8,1.8,1.6],
    [461,251,5.6,2.5,1.3]
  ],true),
  // NLS city plate, Mitre return opposite All Saints. The 4.6 m neck
  // includes both footways. Continue over the High into Alfred Street.
  profiledStreet([
    [461,251,4.2,1.8,1.3],[460.6,255,3.4,1.1,1],[460.56,263,2.95,.9,.9],
    [460.47,270,2.9,.89,.85],[461.15,277,3.4,1.15,1],[461.95,282,3.65,1.25,1.05],
    [462.7,290.58,4.2,1.2,1.2],[462.1,299,4.1,1.1,1],[466,314,4.1,1.1,1]
  ],true),
  profiledStreet([
    [301,231,5.5,1.9,1.4],[318.7,224.3,5.8,2.1,1.5],[342.7,215.9,6.2,2.5,1.1],
    [366.7,207.3,6.2,2.1,1.2],[371.7,205.2,6,2.4,1.2],[391.4,191,6.1,2.1,1.1],
    [397.5,187.6,6.1,2.2,1.1],[413.6,179.2,6,2.4,1.2],[438.1,169.2,5.6,2,1.3]
  ],true),
  // The Golden Cross carriage entrance stops at its yard.
  [[[318.2,281.25],[327,278.5],[337,275.4],[359.5,268.45]],3.1,true],
  // Queen Street ends at the New Road and Castle Street fork.
  [[[333,323],[319,330],[299,339],[278,348],[257,353],[244,357],
    [221,364],[206,366],[198,367.4],[194,368],[171,371]],10.9,true],
  // St Ebbe's Street narrows sharply south of the Queen Street turn.
  profiledStreet([
    [194,368,5.5,1.5,1.4],[191.9,379,4.3,1.4,1.2],[192.8,385,3.9,1.2,1.1],
    [194.2,391,3.9,1.2,1.1],[200,410,4.1,1.3,1.2],[205.8,426,5.5,1.6,1.7],
    [211.2,439,5.3,1.7,1.3],[215.6,453,6,2.1,1.8],[218,461,6,2,1.8]
  ],false),
  [[[171,371],[152,377],[134,383],[121,390],[103,396],[96,400],[88,407],[76,420],[69,434],[59,452.5]],8.1,false],
  // Crown passage and yard, between 58 and 59 Cornmarket.
  [[[9.55,0],[0,0],[-16.5,0],[-28,-.28],[-43,-1.59],[-65,-3.98]].map(p=>crownGrid(...p)),2.31,true]
]
