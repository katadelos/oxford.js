import {timber} from './eatonWoods.js'
import {parcel,path,gravel,lawn} from '../../landscape/cover.js'
import {run,pitch,oak,iron,sides,pi,slate} from '../../architecture/range.js'
import {fieldHedges} from '../../landscape/v2/fieldHedges.js'
import {boatEdges} from '../../survey/eatonCloses.js'

const green='#264539',gold='#f2d091',cream='#e2d9bb'

// Keep the existing sill datum and put the fascia between the bay
// roofs and the upper sashes. Lettering, colours and fittings inferred.
function tavern(){
  const f=run(144,-3334,144,-3321)
  f.box(0,3.45,.147,5.24,.5,.315,green)
  f.sign('CHERWELL TAVERN',0,3.45,.318,4.97,.41,green,gold)
  f.beam(-6.13,4.82,0,-6.13,4.82,2.47,.092,iron)
  f.beam(-6.13,4,.04,-6.13,4.82,.91,.07,iron)
  for(const z of [1.27,2.1])f.box(-6.13,4.63,z,.04,.43,.04,iron)
  f.box(-6.13,3.86,1.68,.12,1.26,1.42,green)
  for(const k of sides){
    for(const [name,y] of [['CHERWELL',4.08],['TAVERN',3.66]])
      f.sign(name,-6.13+.071*k,y,1.68,1.34,.34,green,gold,k*pi/2)
  }
  parcel([[154,-3338],[171,-3338],[170,-3321],[154,-3321]],lawn)
  path([[157,-3337],[161,-3332],[162,-3326],[158,-3324]],1.46,gravel)
  for(const b of [-3333,-3327]){
    const table=run(164,b,166.3,b)
    for(const k of sides){
      table.box(0,.47,k*.79,2.23,.084,.32,oak)
      for(const x of [-.8,.8]){
        table.box(x,.15,k*.79,.11,.61,.13,green)
        table.beam(x,.03,k*.51,x,.78,-k*.21,.094,green)
      }
    }
    for(let j=-1;j<=1;j++)table.box(0,.81,j*.26,2.31,.089,.25,'#906544')
  }
}

// Ridge along the boat. The footprint constrains the span. Weatherboard
// walls, a raised plank floor and the open gable towards the slip are
// interpretations, as are the landing stages and the moored punt.
function shed(a,b,A,B,width,colour){
  const f=run(a,b,A,B),l=f.w/2,d=width/2,h=2.49
  const deck=Math.max(.21,-7.94-f.height+.41)
  f.block(0,0,f.w,width)
  f.box(0,deck-.09,0,f.w,.18,width,oak)
  for(const k of sides){
    for(const x of [-l+.08,0,l-.08])f.box(x,deck+.04,k*(d-.09),.18,4.82,.18,oak)
    for(let j=0;j<12;j++)f.box(0,deck+.11+j*.204,k*d,f.w,.208,.094,j%3?colour:'#505447')
    for(const x of [-l+.08,l-.08])f.box(x,deck+h/2,k*(d+.04),.14,h,.115,cream)
    f.box(0,deck+h,k*d,f.w+.34,.143,.21,cream)
    f.beam(l+.19,deck+h,k*(d+.14),l+.19,deck+h+d*.6+.12,0,.137,cream)
  }
  f.box(-l,deck+h/2,0,.17,h,width,colour)
  f.box(l,deck+h-.14,0,.2,.29,width,oak)
  pitch(f,0,deck+h,0,f.w+.18,width+.26,d*.6,slate,colour)
  for(let j=0;j<9;j++)f.box(l+.1+j*.166,deck-.045-j*.035,d-.43,.163,.105,.84,'#866449')
  f.box(l+1.3,deck-.55,d-.78,.145,1.61,.145,oak)
}

function punt(){
  const f=run(176,-3225,177.7,-3218.9),y=-7.94-f.height
  f.box(0,y+.025,0,f.w,.086,.97,'#865234')
  for(const k of sides){
    f.box(0,y+.15,k*.48,f.w,.28,.064,green)
    f.box(0,y+.31,k*.48,f.w+.08,.067,.081,'#ab7741')
    f.box(k*3.12,y+.14,0,.082,.29,.97,oak)
    f.box(k*1.13,y+.23,0,.32,.085,.95,'#ae7340')
  }
  f.box(2.6,y+.29,0,1.11,.068,.97,'#865234')
  f.beam(-2.88,y+.35,.33,2.32,y+.35,.24,.046,'#bc9663')
}

export function cherwellBoats(s){
  tavern()
  shed(182.6,-3382.3,182.9,-3376.7,2.78,'#424e44')
  shed(163.7,-3225.2,171,-3227,5.22,'#665344')
  shed(177.5,-3162.5,179,-3157,3.38,'#485847')
  punt()
  parcel([[143,-3370],[181,-3379],[171,-3341],[143,-3339]],lawn)
  parcel([[142,-3319],[170,-3319],[169,-3235],[143,-3239]],lawn)
  parcel([[144,-3226],[161,-3230],[174,-3209],[179,-3166],[146,-3159]],lawn)
  fieldHedges(s,boatEdges)
  timber(s,[
    ['orchard',149,-3354,4.6],['orchard',155,-3356,4.2],['orchard',164,-3358,5.1],
    ['maple',168,-3323,4.8],['orchard',153,-3292,5.6],['orchard',160,-3293,4.6],
    ['orchard',159,-3270,5.1],['maple',148,-3255,7.4],['orchard',169,-3201,5.2],
    ['orchard',161,-3191,5.6],['orchard',149,-3171,5.7],['orchard',164,-3167,5.2],
    ['alder',154,-3128,6.2],['willow',173,-3086,8.2],['alder',169,-3053,7.1],
    ['willow',187,-3018,8.3]
  ])
}
