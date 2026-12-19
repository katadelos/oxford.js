import {grid} from '../../survey/southRoads.js'
import {gradeTerrain} from '../../landscape/terrain.js'
import {aston,hardwick} from './aston.js'
import {newbridge} from './newbridge.js'
import {belt,house,stone,outbuilding} from '../east/oldHeadingtonFabric.js'
import {path} from '../../landscape/cover.js'
import {tree} from '../../landscape/trees.js'
export {valeDeck} from './newbridge.js'

export const valeViews=[
  ['Aston',-16918,3481,265,5],
  ['St James, Aston',-16788,3463,13,15],
  ['Hardwick',-13088,456,93,4],
  ['Newbridge',-10639.5,5131,7,3],
  ['Newbridge from the May Bush',-10667,5133,38,2],
  ['Newbridge Mill',-10777,4675,326,9],
  ['Newbridge from above',-10713,5184,42,-32,79]
]

// OS SU 40 99. The woods on Kingston Hill close in at the bend, then
// open out into arable land above the road to Longworth. Farm elevations
// and tree species are conjectural.
function kingstonHill(s){
  belt(s,[[-10765,5515],[-10757,5664],[-10734,5820],[-10699,5927],[-10678,6024]],13,12)
  belt(s,[[-10786,5646],[-10755,5878],[-10715,6010]],11,14)
  belt(s,[[-10503,5966],[-10498,6090],[-10494,6260],[-10486,6374]],12,14)
  belt(s,[[-10485,5964],[-10357,5920],[-10377,6103],[-10463,6326]],14,15)
  for(let i=0;i<119;i++){
    const v=i*.618034%1,u=i*.13713%1
    tree(s,-10480+u*(133-104*v),5975+v*350,9+4*Math.cos(i*8))
  }
  path([[-10423,6614],[-10259,6541],[-10233,6491]],3.6)
  house(-10234,6465,-10214,6458,7.3,5.16,2.69)
  outbuilding(-10225,6473,-10242,6477,6.22,3.91)
  outbuilding(-10209,6478,-10209,6458,7.74,4.06)
  belt(s,[[-10277,6474],[-10252,6450],[-10194,6432],[-10176,6461]],10)
  path([[-10360,7216],[-10395,7238],[-10403,7240]],3.3)
  house(-10379,7217,-10393,7221,6.5,5.15,2.3,stone)
  outbuilding(-10419,7247,-10422,7234,6.05)
  outbuilding(-10423,7223,-10403,7219,6.71)
  belt(s,[[-10446,7241],[-10448,7221],[-10381,7201]],11)
}

export function vale(s){
  hardwick(s)
  aston(s)
  newbridge(s)
  kingstonHill(s)
}

// Restore the pre-bypass lane at Southmoor between surviving EA DTM
// sections. Newbridge has interpolated ground beneath the removed decks.
// Bring the banks up to the ends of the ramps without filling the channels.
export function gradeVale(){
  gradeTerrain(-12394,8588,-12319,8688,(x,z,h)=>{
    const [a,b]=grid(x,z),t=(b-8588)/100
    const w=Math.min(1,(35-Math.abs(a+12359-5*t))/20,t*7,(1-t)*7)
    return h+Math.max(0,w)*(24.5-.8*t-h)
  })
  const shoulders=[
    [-10648,5060,.5,-10635,5075,1.69],
    [-10639,5127,1.23,-10640,5139,.84],
    [-10640,5188,1.1,-10643,5208,.58],
    [-10878,4682,.73,-10864,4700,1.14],
    [-10838,4712,1.06,-10816,4720,1.04],
    [-10791,4730,1.02,-10768,4740,.53]
  ]
  for(const [a,b,y,A,B,Y] of shoulders){
    const u=A-a,v=B-b
    gradeTerrain(Math.min(a,A)-10,b-10,Math.max(a,A)+10,B+10,(x,z,h)=>{
      const [p,q]=grid(x,z),t=Math.max(0,Math.min(1,((p-a)*u+(q-b)*v)/(u*u+v*v)))
      const d=Math.hypot(p-a-t*u,q-b-t*v)
      return h+Math.max(0,Math.min(1,(7-d)/4))*Math.max(0,y+t*(Y-y)-h)
    })
  }
}
