import {registerPlan,registerSheets} from '../architecture/geometry/planRegister.js'

// 52/02279/A_H, Hall's 67/C/6/2, 2370 × 1718 scan. Compare the
// surviving range against independent clicks, keeping the 1952 work
// in red out of the controls. Positive image u runs into the building.
const hall={
  origin:[1105,1250],at:[0,0],axis:[0,-886],bearing:[-1,0],
  scale:{pixels:886,metres:22.15},
  checks:[
    {name:'tap return',pixel:[1305,1204],point:[-1.18,-6.45]},
    {name:'lounge centre',pixel:[1185,893],point:[-8.91,-2.54]},
    {name:'club centre',pixel:[1190,582],point:[-16.675,-2.84]},
    {name:'club rear',pixel:[1334,616],point:[-15.8,-7.4]}
  ]
}
// The second fit describes the adopted site constraint. It cannot
// establish whether the scan or the reconstructed depth is at fault.
export function hallPlan(){
  const correction={stretch:[40/31,1],reason:'Fit across the plot to the measured frontage and yard returns'}
  return {uniform:registerPlan(hall),constrained:registerPlan({...hall,correction})}
}

// Left and middle drawings, document 812464 p.3. Register on the north
// return of the beer store. No section through the cellar survives here.
// The depth and the setting out of the winder are a reconstruction.
export const cellarBed=-2.35
const ground=hallPlan().constrained
export const hallSheets=registerSheets([
  {name:'ground',datum:0,fit:ground},
  {name:'stores',datum:cellarBed,fit:registerPlan({...hall,origin:[420,1008],
    at:ground.point(1184,1008),checks:[],correction:{stretch:[40/31,1],reason:'Common scale with adjacent ground plan'}}),
    traces:[
      {id:'beer',phase:'existing',pixels:[[420,1008],[506,1008],[550,986],[550,771],[420,771]]},
      {id:'wine',phase:'existing',pixels:[[480,771],[562,771],[562,695],[480,695]]},
      {id:'drop',phase:'existing',pixels:[[420,861],[360,861],[360,813],[420,813]]}
    ]}
])
