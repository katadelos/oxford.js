import {frontagePavement,profiledStreet} from './streetProfile.js'
import {wykeham} from './eastSurvey.js'

// January 1914. North and east OS insets, Taunt POX0122901 (1907)
// and POX0109651 from the tower. The west end has raised flags on
// both sides. Follow the kerb round Jackson's quadrant as far as the
// gate. POX0120009 (1915) checks the mouth after the bridge went up.
const flush=p=>[p,p]
const northPier=[[587.67,34.62],[586.27,36.53]]
const southPier=[[600.7,48.7],[598.63,49.04]]
const gate=wykeham(-4.21,-23.44),turn=wykeham(-16.155,-23.44)
const lane=profiledStreet([
  [582.4,38.5,8,0,0],[602.5,40.3,7.13,1.94,2.04],[610,40.1,5.93,1.93,1.81],
  [621,40.55,5.95,1.83,1.8],[628,41.27,5.4,1.68,1.83],[644.9,42.98,4.64,1.58,1.78],
  [650.93,50.2,7.76,0,0],[649.96,65.02,6.36,0,0],[653.09,67.61,5.96,0,0],
  [672.44,70.65,6.48,0,0],[...turn,6.81,0,0],[...gate,3.72,0,0]
],'centre-setts')
const [west,,,,,,elbow,,,,,east]=lane[0]

// The sloping forecourt fences, not the set-back house fronts, mark
// the back of the flags. Keep a level entry to the passage at No 5.
// The exact end of each flagged run under the OS lettering is inferred.
frontagePavement(lane,'left',west,elbow,[
  northPier,[[590.16,34.68],[589.73,36.68]],[[602.4,34.97],[602.35,36.92]],
  [[612.68,35.22],[612.59,37.11]],[[613.96,35.21],[613.8,37.11]],
  [[620.17,35.75],[620.01,37.61]],[[621.96,35.9],[621.8,37.76]],
  [[621.95,36.42],[622.02,38.08]],[[629.42,37.16],[629.25,38.82]],
  [[635.27,37.77],[635.1,39.44]],[[636.64,37.91],[636.46,39.59]],
  [[642.29,38.54],[642.1,40.17]],[[643.79,38.71],[643.61,40.34]],
  [[647.75,39.23],[646.91,40.93]],[[650.13,42.22],[648.98,43.23]],
  [[652.96,45.78],[652.19,46.43]],flush([655.08,48.45]),flush([654.5,50.7])
])
const quadrant=Array.from({length:9},(_,i)=>{
  const angle=.16+i*Math.PI/16
  return [2.04,4.14].map(r=>[602.714-r*Math.cos(angle),48.379-r*Math.sin(angle)])
})
frontagePavement(lane,'right',west,elbow,[
  southPier,...quadrant.slice(1),[[609.3,45.25],[609,43.36]],
  [[612.04,44.8],[611.94,42.99]],[[631.61,45.66],[631.77,43.81]],
  [[644.34,46.86],[644.52,45.05]],[[647.18,47.13],[647.82,45.43]],
  [[647.15,48.16],[648.24,47.99]],flush([647.09,50.13])
])

// Appraisal zone 4 records mixed setts and cobbles. OS east gives
// neither a broken kerb nor space for paired walks through Bird's
// arch. Run the pitched surface to the walls and splay out again on
// the garden side. Exact finish and extent of the sett band inferred.
function bed(street,from,to,left,right){
  frontagePavement(street,'left',from,to,left.map(flush))
  frontagePavement(street,'right',from,to,right.map(flush))
}
bed(lane,elbow,east,[
  [654.5,50.7],[652.53,64.74],[703.58,71.92],[704.04,73.32]
],[
  [647.09,50.13],[646.93,56.16],[646.3,69.66],[647.29,69.82],
  wykeham(-19.95,-20),wykeham(-12.36,-20),[702.56,78.46],[703.52,77]
])
const queens=profiledStreet([
  [...turn,5.6,0,0],[...wykeham(-16.155,-20),5.62,0,0],
  [...wykeham(-16.155,-16.98),5.62,0,0],[692.74,86.31,8.12,0,0],
  [694.95,94.18,8.11,0,0],[697.46,106.92,8.54,0,0],[701.2,108.45,7.96,0,0]
],'cobbles')
bed(queens,turn,queens[0].at(-1),[
  wykeham(-13.345,-23.44),wykeham(-13.345,-20),wykeham(-13.345,-16.98),
  [695.12,80.47],[697.68,92.3],[701.54,104.72],[702.22,104.83]
],[
  wykeham(-18.965,-23.44),wykeham(-18.965,-20),wykeham(-18.965,-16.98),
  [687.61,79.41],[686.72,84.49],[693.14,110.54],[700.31,113.64]
])

export function newCollegeStreets(catte){
  const [,,,north,mouth,,,south]=catte[0]
  frontagePavement(catte,'left',north,mouth,[
    [[581.26,22.975],[579.136,24.532]],[[583.17,24.21],[580.88,25.2]],northPier
  ])
  // Jackson's two octagonal bows break the line of the wall. The
  // clear walk swings outwards ahead of each, returning at the gate.
  frontagePavement(catte,'left',mouth,south,[
    southPier,[[603.72,67.52],[600.35,67.14]],
    [[603.34,67.75],[600.39,67.79]],[[602.25,69.31],[600.5,69.51]],
    [[602.58,71.18],[600.81,71.42]],[[604.13,72.27],[601.24,72.93]],
    [[605.57,78.11],[602.71,78.61]],[[605.86,80.95],[603.19,81.4]],
    [[605.69,81.38],[603.26,81.85]],[[605.87,82.49],[603.42,82.89]],
    [[606.27,82.61],[603.47,83.09]],
    [[606.69,86.91],[603.71,87.23]],[[605.59,88.47],[603.87,88.79]],
    [[605.92,90.34],[604.16,90.62]],[[607.48,91.43],[604.62,92.22]],
    [[607.68,91.75],[604.89,92.86]],
    [[607.57,92.29],[604.97,93.19]],[[607.95,94.41],[605.34,94.96]],
    [[611.4,111.5],[608.65,111.97]],
    [[610.33,111.75],[607.54,112.58]],flush([604.56,112.72])
  ])
  return {lane,queens}
}
