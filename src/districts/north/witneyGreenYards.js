import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {brickHead,gradedSill,stack,sides,oak,iron} from '../../architecture/range.js'
import {path,gravel,parcel} from '../../landscape/cover.js'
import {eavesLine} from './witneyDressings.js'

// NLS 25-inch SP3509S. Work from the gates into each strip, with
// the cross walls and offsets as roof breaks. The hatching gives
// ranges, not trades. Assignments of stable, service room or loft,
// windows, stacks and yard surfaces are conjectural. Leave party
// walls blank. Short returns keep their own gable-end light.
const rubble=material('rubble','#b9ab90'),brick=material('brick','#9e654e')
const render=material('render','#cec1a7')
const green='#46503f',pale='#d5c7ac',tile='#806953',slate='#585b5c'
function range(id,from,to,depth,eaves,rise,wall=rubble,cover=tile,ends=[]){
  const group=streetRange({id,from,to,depth,eaves,period:1905,wall,roof:{rise,cover},
    source:'OS 25-inch SP3509S, Church Green, Witney',
    inferred:'Yard use, roof sections, joinery and bay positions inferred from the plot.',
    gableEnds:ends})
  eavesLine(group.front,eaves,[-1])
  return group
}
function light(f,x,y=1.637,w=1.071,h=1.147,n=2,paint=pale){
  f.opening({id:'casement-'+x+'-'+y,x,y,width:w,height:h,kind:'casement',lights:n,
    rows:h>1.25?3:2,trim:paint,bars:0})
  f.box(x,y+h/2+.071,.024,w+.295,.136,.159,oak)
}
function entry(f,x,w=1.026,h=2.047,paint=green,sill=gradedSill(f,x,w)){
  const wide=w>1.34
  f.door({id:(sill>1?'loft-':'door-')+x,x,width:w,height:h,sill,paired:wide,kind:'boarded',
    paint,trim:oak})
  f.box(x,sill+h+.121,.052,w+.443,.178,.231,oak)
  if(sill>1){
    f.box(x,sill-.06,.162,w+.167,.118,.437,oak)
    for(const k of sides)f.beam(x+k*w*.39,sill-.44,.018,x+k*w*.39,sill-.12,.281,.091,oak)
    return
  }
  f.box(x,(sill-.37)/2,.127,w+.184,sill+.37,.338,'#9e907b')
  if(wide)for(const k of sides)for(const h0 of [.31,h-.39])
    f.box(x+k*w*.351,sill+h0,.028,w*.311,.054,.03,{ornament:iron})
}
function vent(f,x,y){
  f.opening({id:'vent-'+x,x,y,width:.82,height:.717,kind:'fixed',lights:1,rows:1,trim:oak})
  for(let i=-2;i<=2;i++)f.box(x,y+i*.113,.021,.737,.074,.121,green,0,0,.48)
}

export function westYards(){
  const plot=(id,...a)=>range('witney/church-green-yard-'+id,...a)
  // The Bull. The outside lane turns behind the inn, between the
  // two short stores. Do not continue the Corn Street roofs across it.
  const inn=plot('bull',[-15457.17,-3030.36],[-15435.51,-3031.12],5.43,4.86,2.31,rubble,tile,[-1])
  entry(inn.front,-6.51,2.68,2.416,oak)
  entry(inn.front,3.29)
  for(const x of [-2.07,6.23])light(inn.front,x)
  entry(inn.front,-6.51,1.39,1.598,oak,2.969)
  for(const x of [-2.07,2.37,6.23])light(inn.front,x,3.815,.973,.987)
  vent(inn.ends[-1],0,5.479)
  stack(inn.front,8.81,6.796,-2.72,2,brick)
  const lean=plot('bull-store',[-15445.48,-3025.69],[-15465.63,-3025.16],6.41,3.31,1.83,brick,slate,[1])
  for(const x of [-6.7,-3.08,5.79])entry(lean.front,x,2.36,2.253,oak)
  light(lean.front,1.22,1.766,1.474,1.23,3)
  parcel([[-15465,-3029],[-15435,-3030],[-15435,-3022],[-15465,-3020]],gravel)
  path([[-15423,-3021.57],[-15442,-3021.44],[-15457,-3020.74]],1.881)

  const pair=plot('pair',[-15465.72,-3010.82],[-15445.41,-3011.34],7.34,4.29,2.814,rubble,tile,[1])
  entry(pair.front,-6.5)
  entry(pair.front,2.42,2.22,2.374,oak)
  light(pair.front,-3.17)
  light(pair.front,6.38)
  for(const x of [-5.69,1.11,6.38])vent(pair.front,x,3.56)
  light(pair.ends[1],-.82,2.071,1.11,1.28)
  stack(pair.front,-8.62,6.956,-3.74,2,brick)
  const wash=plot('2-4',[-15433.01,-3005.53],[-15444.87,-3004.95],4.97,3.337,1.86,brick,slate,[1])
  entry(wash.front,.95)
  for(const x of [-3.89,3.59]){
    light(wash.front,x,1.528,1.323,1.178,3,green)
    brickHead(wash.front,x,2.211,1.391)
  }
  stack(wash.front,4.81,4.87,-2.48,1,brick)

  // A narrow carriage entry at No.10, adjacent to the canted bay.
  // The lane passes the short end of the L before the yard widens.
  const oriel=plot('10',[-15454.62,-2974.26],[-15432.91,-2974.92],5.928,4.63,2.13,rubble,tile,[-1])
  entry(oriel.front,7.58)
  for(const x of [-8.28,-4.21,.089,4.09])light(oriel.front,x,1.516,1.272,1.382,2)
  for(const x of [-8.28,.089,6.411])light(oriel.front,x,3.72,1.11,1.061)
  stack(oriel.front,9.537,6.541,-2.96,2,brick)
  light(oriel.ends[-1],0,2.056,1.44,1.472,3)
  const garden=plot('12',[-15433.96,-2965.68],[-15440.12,-2965.58],6.43,3.482,2.19,rubble,tile,[1])
  entry(garden.front,.32,3.13,2.64)
  vent(garden.ends[1],0,3.791)
  parcel([[-15456,-2974.23],[-15432,-2974.74],[-15432,-2966],[-15455,-2964.69]],gravel)
  path([[-15434,-2970.17],[-15444,-2969.64],[-15456,-2968.94]],2.26)
  const kitchen=plot('16',[-15440.49,-2954.18],[-15431.23,-2954.45],5.226,4.294,1.957,render,slate)
  light(kitchen.front,-2.65)
  entry(kitchen.front,1.53)
  light(kitchen.front,1.83,3.471,.863,.793)
  stack(kitchen.front,-3.75,5.912,-2.613,2,brick)
  const lodge=plot('18',[-15431.34,-2944.05],[-15450.62,-2943.78],4.172,2.83,1.78,rubble,slate,[1])
  entry(lodge.front,-6.901,1.75,2.11,oak)
  for(const x of [-3.99,-.36,3.75,7.191])light(lodge.front,x,1.347,1.075,.864)
  // Separate long return on the Masonic Hall's southern boundary.
  const gardenWing=plot('20',[-15439.98,-2919.82],[-15440.74,-2936.94],6.198,5.263,2.597,rubble,tile,[1])
  entry(gardenWing.front,5.61,1.25)
  entry(gardenWing.front,-2.63,2.73,2.472,oak)
  for(const x of [-6.362,.897])light(gardenWing.front,x)
  for(const x of [-5.46,-1.183,3.67])light(gardenWing.front,x,3.98,1.254,1.337)
  stack(gardenWing.front,7.14,7.823,-3.098,2,brick)
  const rear=plot('22',[-15429.41,-2907.86],[-15449.86,-2907.08],3.167,3.194,1.674,brick,tile)
  for(const x of [-7.01,1.45,7.313])entry(rear.front,x,1.442)
  for(const x of [-3.38,4.419])light(rear.front,x,1.66,1.27,.923)
  const double=plot('24',[-15434.41,-2895.82],[-15444.52,-2895.3],6.216,5.366,2.623)
  for(const y of [1.679,4.053])for(const x of [-2.81,2.81])light(double.front,x,y,1.121,1.42)
  entry(double.front,0)
  stack(double.front,-4.21,7.593,-3.109,2,brick)
  const clinch=plot('26',[-15446.83,-2879.33],[-15434.79,-2879.78],6.15,4.48,2.48,render,slate,[-1])
  entry(clinch.front,-2.43,2.76,2.371)
  entry(clinch.front,3.94)
  entry(clinch.front,-2.43,1.59,1.286,green,2.866)
  light(clinch.front,1.58,1.611,.944,.966)
  vent(clinch.ends[-1],0,4.964)
  // The six cottages have a single detached strip against the far
  // boundary of the little court, short of the avenue to the school.
  const strip=plot('28-38',[-15440.85,-2842.27],[-15441.71,-2863.07],3.74,2.616,1.173,rubble,slate)
  for(const x of [-8.51,-4.92,-1.55,1.77,5.12,8.31])entry(strip.front,x,.886,1.871,oak)
  const police=plot('police',[-15458.08,-2805.16],[-15430.48,-2806.44],6.41,4.42,2.03,rubble,slate,[-1])
  for(const x of [-10.86,-6.45,-2.039])entry(police.front,x,2.727,2.263,green)
  for(const x of [1.88,6.42,10.72])light(police.front,x,1.81,1.385,1.171,3)
  entry(police.front,6.42,1.231,1.16,green,2.987)
  vent(police.ends[-1],0,4.727)
}

export function eastYards(){
  const plot=(id,...a)=>range('witney-east/yard-'+id,...a)
  // POX0170261, the gap beside the Crown. OS SP3509S gives the two
  // wings and an open yard to the east. The Picture Theatre in the
  // later survey opened 11 Jan 1913 (Oxford Journal Illustrated index,
  // p.170). Earlier surface unknown. Leave its footprint open in 1905.
  const crown=plot('crown',[-15363.863,-3066.71],[-15337.98,-3069.34],6.43,5.17,2.619,render,slate,[1])
  entry(crown.front,-8.214)
  entry(crown.front,-.79,1.283,2.134,oak)
  entry(crown.front,8.011,2.87,2.51)
  for(const x of [-4.517,2.67])light(crown.front,x,1.653,1.221,1.347)
  for(const x of [-10.263,-5.078,.328,4.91,9.88])light(crown.front,x,3.956,1.115,1.462)
  vent(crown.ends[1],0,5.68)
  stack(crown.front,-9.666,7.583,-3.18,2,brick)
  const stable=plot('crown-store',[-15340.33,-3063.79],[-15360.88,-3061.03],4.67,3.08,1.704,rubble,tile,[-1])
  entry(stable.front,-6.662,2.606,2.263,oak)
  entry(stable.front,1.286)
  for(const x of [-2.545,4.83,8.19])light(stable.front,x,1.658,1.221,.876,2,green)
  parcel([[-15376,-3064],[-15338,-3069],[-15328,-3067],[-15334,-3056],[-15373,-3057]],gravel)
  path([[-15376,-3060.58],[-15362,-3063.622],[-15336,-3066.421]],2.78)
  const back=plot('market-south',[-15358.77,-3043.57],[-15340.37,-3046.17],5.547,4.43,2.17,rubble,slate,[1])
  entry(back.front,-6.123)
  entry(back.front,3.57,2.617,2.416,oak)
  light(back.front,-2.13)
  vent(back.front,3.57,3.731)
  light(back.ends[1],0,3.091,1.295,1.31)
  const gable=plot('corner',[-15336.068,-3031.81],[-15359.36,-3027.93],5.48,3.77,2.19,brick,slate,[-1])
  entry(gable.front,-6.47,1.68)
  entry(gable.front,6.73)
  for(const x of [-2.154,2.494]){
    light(gable.front,x,1.74,1.681,1.284,3,green)
    brickHead(gable.front,x,2.475,1.784)
  }
  vent(gable.ends[-1],0,4.206)
  stack(gable.front,9.565,5.747,-2.764,1,brick)
  // No.1. The track skirts the sheds behind the street range,
  // opening into the second court. Nothing projects into the bend.
  path([[-15356.3,-3021.48],[-15348.5,-3022.55],[-15333.1,-3025.62],[-15325.85,-3020]],2.638)
  const one=plot('1',[-15341.33,-3020.33],[-15354.12,-3017.69],5.791,4.796,2.592,rubble,tile,[-1])
  entry(one.front,-3.482,2.265,2.33,oak)
  light(one.front,.138)
  entry(one.front,4.11)
  for(const x of [-3.482,2.8])light(one.front,x,3.846,1.073,.902)
  light(one.ends[-1],0,4.521,1.28,1.212)
  const court=plot('1-return',[-15316.89,-3004.93],[-15319.62,-3020.38],4.608,3.34,2.01)
  entry(court.front,-4.735,2.661,2.413,green)
  entry(court.front,1.329,1.068)
  light(court.front,5.71)
  const wing=plot('hermitage',[-15352.197,-2998.53],[-15336.592,-3001.44],5.48,4.925,2.641,rubble,tile,[1])
  entry(wing.front,-5.774)
  for(const x of [-1.987,2.01,5.942])light(wing.front,x,1.52,1.23,1.303)
  for(const x of [-4.027,.25,4.88])light(wing.front,x,3.806,1.112,1.156)
  stack(wing.front,6.68,7.145,-2.779,2,brick)
  const seven=plot('7',[-15335.49,-2984.19],[-15349.07,-2981.89],5.896,3.182,1.975)
  entry(seven.front,.165)
  for(const x of [-4.559,4.389])light(seven.front,x,1.484,1.377,1.21,3)
  // Fleece. The tight outlet of the carriageway widens before
  // turning south into the yard between the two stables.
  const north=plot('fleece-north',[-15343.55,-2959.969],[-15322.47,-2964.194],5.63,5.047,2.354,rubble,tile,[1])
  for(const x of [-8.517,-4.934])entry(north.front,x,2.788,2.517,green)
  for(const x of [-.863,6.428])entry(north.front,x,1.378,2.14,oak)
  for(const x of [2.641,9.245])light(north.front,x,1.759,1.283,.934,2,green)
  entry(north.front,-4.934,1.71,1.577,oak,3.05)
  for(const x of [-8.517,.274,6.428])vent(north.front,x,4.113)
  light(north.ends[1],0,4.246,1.16,1.32)
  const south=plot('fleece-south',[-15326.94,-2952.19],[-15341.62,-2949.27],5.397,3.371,1.919,render,slate,[-1])
  entry(south.front,-3.64,2.62,2.431)
  entry(south.front,3.47)
  light(south.front,.179,1.72,1.339,1.246)
  stack(south.front,6.292,4.93,-2.707,2,brick)
  parcel([[-15345.05,-2959.26],[-15322.18,-2963.8],[-15320,-2954],[-15343,-2948.97]],gravel)
  path([[-15345.038,-2954.313],[-15335.48,-2956.798],[-15325.13,-2958.67]],2.77)
  const last=plot('fleece-garden',[-15324.68,-2944.65],[-15339.79,-2941.687],4.634,3.736,2.021,brick,tile)
  light(last.front,4.676)
  light(last.front,-3.857)
  entry(last.front,.454)
  const old=plot('old-place',[-15305.381,-2897.3],[-15329.265,-2893.02],4.377,4.312,2.331,rubble,tile,[-1])
  entry(old.front,7.23)
  entry(old.front,-3.68,2.415,2.37,oak)
  for(const x of [-7.68,.7,4.02])light(old.front,x)
  for(const x of [-3.68,4.02])vent(old.front,x,3.528)
  const place=plot('wychwood',[-15302.78,-2885.63],[-15326.93,-2881.11],4.533,3.171,2.138,rubble,slate,[-1])
  for(const x of [-8.63,-1.891,7.63])entry(place.front,x,1.628,2.17,oak)
  for(const x of [-5.14,3.61])light(place.front,x,1.582,1.326,1.09)
  const lane=plot('lane',[-15319.17,-2844.58],[-15311.86,-2845.11],8.147,4.263,2.52,rubble,tile,[1])
  entry(lane.front,1.59,2.76,2.44)
  light(lane.front,-1.472)
  vent(lane.ends[1],0,4.647)
}
