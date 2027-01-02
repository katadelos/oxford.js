import {profiledStreet,frontagePavement} from './streetProfile.js'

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

// One-foot quarry tiles fall to a pair of side channels. Leave the
// last three metres before the passages at the sill datum. Falls
// and the worn rise to the High are inferred from the two floor levels.
export const tileLevel=.025,channelOffset=1.78,highMouth=51.6
export const firstGrille=u=>north(u)+2.5,grillePitch=5.4,grilleEnd=30.76
export function tileTop(u,v){
  let d=Infinity
  for(const x of aisles)d=Math.min(d,Math.abs(Math.abs(u-x)-channelOffset))
  const fall=Math.max(0,1-d/1.66)*.011+Math.max(0,1-d/.096)*.009
  return tileLevel-fall*Math.min(1,Math.max(0,32-v))
}
export function passageTop(v){
  return tileLevel+.095*Math.max(0,1-(highMouth-v)/2.24)
}
// Intersect each of the four 3.43 m gate reveals with the back edge
// of marketRoads[6] (station 371.7 to 413.6). Depth at centre and
// change per metre along the skew frontage. Sill stones inferred.
const stretch=Math.hypot(1,.35)
export const northSills=aisles.map((axis,i)=>{
  const depth=[.574,.684,.413,.395][i],slope=i<2?.00766:-.001405
  return {axis,half:1.715,rise:i?.104:.09,depth:x=>depth+slope*x,
    point:(x,d)=>[axis+(x-.35*d)/stretch,north(axis)-(.35*x+d)/stretch]}
})
// Heritage Statement, figs. 12–13. The western carriage entrance:
// allow a cart across the footway on the axis of the first aisle.
// Only the kerb and its paving are lowered. Extent of the fall inferred.
export const cartEntrance=[[-2.8,0].map(d=>marketGrid(aisles[0],north(aisles[0])+d)),3.2]
export function marketPaving(a,b,h){
  const c=Math.cos(marketAngle),s=Math.sin(marketAngle)
  const u=c*(a-411.35)+s*(b-276.5),v=35-s*(a-411.35)+c*(b-276.5)
  if(Math.abs(u)>edge||v>highMouth)return
  if(v<north(u)){
    const d=(north(u)-v)/stretch
    for(const sill of northSills){
      const x=(u-sill.axis)*stretch+.35*d
      if(Math.abs(x)<=sill.half&&d<=sill.depth(x)){
        const y=tileTop(...sill.point(x,0))
        return h+y+(sill.rise-y)*d/sill.depth(x)
      }
    }
    return
  }
  if(v<=35){
    for(const x of aisles){
      const channel=x+Math.sign(u-x)*channelOffset
      if(Math.abs(u-channel)>.076)continue
      const start=firstGrille(channel)
      const z=start+Math.max(0,Math.round((v-start)/grillePitch))*grillePitch
      if(z<grilleEnd&&Math.abs(z-v)<.228)return h+.022
    }
    return h+tileTop(u,v)
  }
  for(const x of portals)if(Math.abs(u-x)<1.8)return h+passageTop(v)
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
  // OS city plate. Follow the shop thresholds and allow the west flags
  // to spread under the Clarendon canopy. The Plough projects at the turn.
  // Taunt POX0103780 (Sept 1907), POX0098004 (1900), POX0104141
  // (1909). The transverse pitching ends a few stones outside each
  // rail. Infer bound metal under the much smoother side traffic.
  profiledStreet([
    [255,96,9.8,4.1,3.27],[258.65,105.5,9.26,2.9,3.7],[261,114,8.4,3,3.88],
    [265.4,132,8.2,2.06,2.92],[270,148,8.1,3.05,2.48],[279,174,8.6,3.16,2.52],
    [284.47,189,9.44,2.69,2.68],[292.84,210,9.53,2.5,3.92],
    [298.5,225,11,2.22,3.46],[301,231,10.9,3.02,3.76],
    [309,254,10.6,3.52,3.61],[315,273,10.6,3.93,2.66],[322.67,293,10.47,3,3],
    [327,305,10.42,2.16,3.61],[333,323,10.6,2.2,2.2]
  ],'tram-setts'),
  [[[333,323],[336,326]],9.2,true],
  // NLS OS city plate. Flags narrow below All Saints' and the south
  // kerb draws in by King Edward Street. Infer the gap under the labels.
  profiledStreet([
    [333,323,11.8,2.43,2.43],[352,317,11.8,2.43,2.43],[373,312,11.8,2.43,2.43],
    // Project the left joints to Salter's building line, then to
    // marketGrid(u,51.6). Keep the flags across the three shop returns
    // and the open market thresholds without shifting the tram kerb.
    [390,308,11.8,2.69,2.43],[414,303,11.8,3.95,2.43],[431,299,11.8,3.71,2.43],
    [462.7,290.58,11.6,2.11,2.43],[484,285.46,11.4,2.39,2.12],
    [499,282.29,10.65,2.62,2.07],[523,277.03,10.66,2.54,1.98],[543,272.1,11.8,2.43,2.43]
  ],'centre-setts'),
  // NLS OS 25-inch city plate, SP 514 063. Ship Street's northern
  // wall lies near the old line. Centre between the two frontages.
  // On Ship, Turl and Market the private Jesus apron meets the public
  // edge of the profile. See thresholdFlags in colleges/jesus.js.
  // Narrow between the railings and Harvey's return. The width under
  // the OS lettering and the division of the flags are inferred.
  profiledStreet([
    [270,148,4.8,1.4,1.4],[279.1,146.05,3.94,1.5,1.35],[284.6,144.62,3.36,1.27,1.16],
    [287.8,143.4,3.14,1.17,1.25],[296,141.55,3.97,1.22,1.36],
    [306.8,138.61,4.04,1.14,1.2],[311.5,137.33,4.16,1.17,1.21],
    [331,131.65,4.27,1.28,1.33],[353,125.4,4.18,1.26,1.34],
    [377,118.45,4.25,1.37,1.28],[406,108.8,3.7,1.3,1.1],[418.6,105.4,3.6,1.2,1.1]
  ],true,x=>x>=353?{right:'profile'}:undefined),
  // Turl narrows past the two projections on Lincoln’s west front.
  profiledStreet([
    [410,78,6.5,2.6,1.4],[414.25,89,5.25,1.68,1.31],[416.58,96,4.9,1.49,1.35],[418.6,105.4,4.6,1.35,1.45],[428.25,139,4.4,1.25,1.3],
    [437.8,169.2,3.8,1.2,1.3],[439.1,174,3.63,1.19,1.35],[443.7,187,4.25,1.25,1.3],
    [447.55,199,3.73,1.18,1.1],[448.88,203.5,3.48,1.12,1.13],
    [453.5,216,4,1.2,1.1],[457.4,228,4.4,1.3,1.3],[460.5,241,4.4,1.4,1.2],
    [461,251,4.2,1.8,1.1]
  ],true,(_,z)=>z>=105.4&&z<169.2?{right:'profile'}:undefined),
  // NLS city plate, Mitre return opposite All Saints. The 4.6 m neck
  // includes both footways. Continue over the High into Alfred Street.
  profiledStreet([
    [461,251,4.2,1.8,1.3],[460.6,255,3.4,1.1,1],[460.56,263,2.95,.9,.9],
    [460.47,270,2.9,.89,.85],[461.15,277,3.4,1.15,1],[461.95,282,3.65,1.25,1.05],
    [462.7,290.58,4.2,1.2,1.2],[462.1,299,4.1,1.1,1],[466,314,4.1,1.1,1]
  ],true),
  profiledStreet([
    [301,231,5.5,1.9,1.4],[309,228.17,5.21,1.7,1.39],[318.7,224.3,5.67,1.68,1.75],
    [342.7,215.9,5.59,1.64,1.75],[351.1,212.96,5.54,1.6,1.78],[366.7,207.3,5.9,1.84,1.77],
    [371.7,204.1,4.8,2,1.15],[391.4,191,6.1,2.1,1.1],
    [397.5,187.6,6.1,2.2,1.1],[413.6,179.1,3.8,1.25,1.05],[437.8,169.2,3.75,1.2,1.05]
  ],true,x=>x>=371.7?{left:'profile'}:undefined),
  // The Golden Cross carriage entrance stops at its yard.
  [[[318.2,281.25],[327,278.5],[337,275.4],[359.5,268.45]],3.1,true],
  // OS city, Queen Street. Keep the three beds against Carfax tower’s
  // forecourt. The two dotted lines begin to part well before Morris,
  // then swing round the Wilberforce and straighten at the brewery.
  // Taunt POX0105750 (1907): narrow pitching, smooth wheelways.
  // Interpolate under QUEEN and through the staggered lane mouths.
  profiledStreet([
    [333,323,10.9,2.26,2.26],[319,330,9,1.7,2],[313,333.3,7.5,1.55,1.7],
    [306,339.1,5.9,1.98,2.35],[299,342,6.41,2.37,2.63],[290,345.5,7.22,2.33,2.54],
    [282,348.29,8.34,2.24,2.48],[275,350.42,9.38,2.23,2.47],[267,352.37,9.96,2.16,2.48],
    [257,354.56,10.57,2.09,3.11],[244,357.36,10.73,2.09,2.84],
    [232,360.08,10.94,2.15,2.61],[221,362.51,10.85,2.07,2.16],
    [213,364.07,10.43,2.13,2.18],[206,365.18,10.14,1.95,2.73],
    [198,367.4,10.1,1.92,1.98],[194,368,9.61,1.85,2.02],
    [186,369.13,9.29,1.96,2.71],[179,370.01,8.88,1.91,3.88],[171,371,7.6,1.4,2]
  ],'tram-setts',{left:'frontage',right:'frontage'}),
  // St Ebbe's Street narrows sharply south of the Queen Street turn.
  profiledStreet([
    [194,368,5.5,1.5,1.4],[191.9,379,4.3,1.4,1.2],[192.8,385,3.9,1.2,1.1],
    [194.2,391,3.9,1.2,1.1],[200,410,4.1,1.3,1.2],[205.8,426,5.5,1.6,1.7],
    [211.2,439,5.3,1.7,1.3],[215.6,453,6,2.1,1.8],[218,461,6,2,1.8]
  ],false),
  // Castle Street, OS city inset. Follow the shop line round the
  // Citadel. Leave the triangular open ground east of the lower bend.
  profiledStreet([
    [171,371,7.6,1.4,2],[152,377.39,6.4,1.34,1.36],[134,383.73,6.38,1.28,1.39],
    [121,387.97,6.53,1.33,1.38],[105,393.75,6.69,1.53,1.51],[97,397.68,6.63,1.46,1.37],
    [88,406.05,5.74,1.33,1.29],[77.12,417.55,4.66,1.14,1.13],[71.57,425.37,4.11,1.11,1.1],
    [66.66,435.36,4.37,1.14,1.09],[60,450,6.1,1.32,1.19]
  ],false),
  // Crown passage and yard, between 58 and 59 Cornmarket.
  // Beyond the Crown the lane turns between the two long workshops.
  [[[9.55,0],[0,0],[-16.5,0],[-28,-.28],[-43,-1.59],[-52.4,-1.647],[-65,-2.937]].map(p=>crownGrid(...p)),2.31,true]
]

// Continue from the mitre at the barber's in castleSurvey. At the drug
// company the footway contracts again against the face of the shop.
frontagePavement(marketRoads[0],'left',[255,96],[261,114],[
  [[264.49,94.59],[260.13,94.3]],[[265.53,99.27],[261.89,98.86]],
  [[267.06,105.95],[263.43,104.18]],null
])

// Margetts, c.1908. Carry the closing joint from the intersection
// of the two kerbs to the middle of the splayed case. Each walk then
// meets its own tangent of the bend in cornmarketEastMarket.
const margetts=[[311.762,232.36],[306.995,231.699]]
frontagePavement(marketRoads[0],'left',[301,231],[309,254],[
  margetts,[[311.467,232.984],[307.702,233.77]],[[311.565,233.578],[308.073,234.86]],
  [[313.07,237.78],[309.536,239.07]],[[314.8,242.6],[311.168,243.935]],
  [[317.859,251.05],[314.031,252.331]]
])
frontagePavement(marketRoads[6],'right',[301,231],[318.7,224.3],[
  margetts,[[312.057,231.736],[309.917,230.609]],[[312.578,231.435],[311.909,229.865]],null
])

// 1909. Salter's shop thresholds use the retained eastern party line of
// the High. OS city plate dotted kerbs, interpolated across the lettering
// and rounded at the tram junction as in the Oxford History postcard.
export const salterLine=[[-.119,-17.56],[0,-11.96],[1.38,-5.23],[4.02,-2.55],[10.66,-.45],[20.24,0]]
const [east,south]=marketGrid(portals[0]-2,51.6)
export const salterBearing=Math.atan2(south-311.2,east-340.1)
const front=salterLine.map(([x,z])=>{
  const c=Math.cos(salterBearing),t=Math.sin(salterBearing)
  return [340.1+(x-3.1)*c-z*t,311.2+(x-3.1)*t+z*c]
})
const corner=[front[2],[333.66,308.46]]
frontagePavement(marketRoads[0],'left',[322.67,293],[333,323],[
  null,[front[0],[328.03,296.24]],[front[1],[330.97,302.02]],corner
])
frontagePavement(marketRoads[2],'left',[333,323],[373,312],[
  corner,[null,[335.23,311.27]],[front[3],[337.68,312.94]],
  [null,[341.02,313.21]],[front[4],[347.97,312.01]],[front[5],[357.29,309.64]],null
])

// OS city plate and Taunt POX0102028, 1911. The south flags broaden
// towards Kingerlee's pair. Keep the tram kerb on its surveyed offsets,
// meeting the pitching between the two projecting granite jambs.
// The eastern return into Alfred Street is interpolated.
frontagePavement(marketRoads[2],'right',[390,308],[462.7,290.58],[
  null,[[398.764,316.52567],null],[[406.154,315.294],null],[[408.11,314.968],null],
  [[412.55,314.228],null],[[416.37,313.379],[415.277542,308.760524]],
  [[425.14,311.43],null],[[427.30,310.95],null],[[433.54,309.563],[432.433263,304.723883]],
  [[439,308.35],null],[[458.65,301.4],null],null
])

// Look west. The left (south) kerb has a much gentler bow than the
// opposite one. Carry the back course straight across Victoria Place,
// retaining the little triangular splay by Nos 2–3. Stop short of
// St Ebbe's and New Inn Hall Street so each can cut its own opening.
const queen=marketRoads[8]
export const boffinCorner=[[329,333],[330.54,330.68]]
export const drapersCorner=[[344.6,332],[342.26,328.91]]
// POX0561796 and POX0103584. Small circular refuge on the tower
// side of both tram lines. Position and rise estimated from the views.
export const refuge={east:328.33,south:320.96,radius:1.024,rise:.156}
frontagePavement(marketRoads[2],'right',[333,323],[352,317],[
  drapersCorner,[[345.76,331.62],[342.63,327.65]],
  [[347.18,331.15],[344.07,326.49]],null
])
frontagePavement(queen,'left',[333,323],[206,365.18],[
  boffinCorner,[[323.34,336.09],[324.41,333.84]],[[318,339],[319.1,336.31]],
  [[314.92,340.48],[315.85,337.85]],[[312.08,342.45],[312.69,339.28]],
  [[303.48,346.38],[302.81,343.87]],[[291.15,351.81],[290.64,349.45]],
  [[279.28,356.87],[278.64,354.42]],[[273.9,358.66],[273.35,356.28]],
  [[268.05,359.94],[267.51,357.68]],[[254.65,362.55],[254.09,360.59]],
  [[240.7,365.8],[240.16,363.77]],[[220.8,370.2],[220.45,368.48]],
  [[212.27,371.76],[211.97,369.71]],null
])
// OBI p.94 (JOJ, 12 October 1878) and OS city plate. The two carriage
// entrances cross the north flags. Leave the pedestrian entries level.
export const queenEntries=[
  [[[294.9,344],[292.72,337.87],[288.7,326.56],[286.88,321.02]],1.85,true],
  [[[231.65,357],[230.32,352.22],[227.58,341.6],[228.24,339.59],[225.36,328.52]],2.36,'coach-setts']
]
frontagePavement(queen,'right',[306,339.1],[206,365.18],[
  null,[[298.7,335.72],[299.48,337.86]],[[291.3,338.38],[292.03,340.57]],
  [[280.65,341.7],[281.26,343.72]],[[274,343.3],[274.46,345.49]],
  [[264.15,344.94],[264.55,347.24]],[[259.4,345.46],[259.88,348.11]],
  [[248.4,347.93],[248.96,350.36]],[[231.95,351.8],[232.57,354.23]],
  [[220.65,354.72],[221.09,357.1]],[[214.4,356.28],[214.79,358.77]],null
],queenEntries)
