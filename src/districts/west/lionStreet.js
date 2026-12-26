import {run,face,pitch,wall,stack,slate,iron,pi,sides,gradedSill,brickHead} from '../../architecture/range.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {jointedPassage} from '../../architecture/masonry/jointedPassage.js'
import {industrialRange} from '../../architecture/industrial.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {mitredRange} from '../../architecture/mitredRange.js'
import {roofField,roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {facingDepth} from '../../core/facade.js'
import {retain} from '../../core/placement.js'
import {door,light} from './lionWorks.js'

const source='OS 25-inch and POX0081074, valuation map 1910–12. Oxford Heritage Walks IV p.22. '
const period=1907,oak='#614730',tile='#8a523d',green='#354531'
const brick=material('brick','#9b573e'),paint=material('paint',green),cream=material('paint','#d7c5a3')
const rubble=material('rubble','#b19b7a')

// Marlborough Arms, 1896. Crawley POX0105608 (1968) shows two doors
// each to the right of a bar window, three gables (small one in the
// middle) and the two pairs of upper lights standing on a common sill.
function tap(){
  const f=run(-125.61,357.09,-134.2,359.65)
  const eaves=5.968,depth=8.894,w=f.w
  const {front:p,rear,ends}=streetRange({id:'lion-brewery/marlborough-arms',period,depth,eaves,
    roof:{rise:3.112,cover:tile},gableEnds:sides,wall:brick,
    source:source+'Crawley POX0105608, March 1968, surviving masonry and window positions.',
    inferred:'Original bar glazing, signboard lettering, rear rooms and eaves height.'},f,
    (s,{width,depth,eaves,rise})=>{
      const faces=[]
      for(const [x,a,r] of [[-w*.32,w*.36,1.481],[0,w*.28,1.151],[w*.32,w*.36,1.481]]){
        pike(s,x,a,eaves,r)
        for(const k of sides)faces.push(...roofField([[x+k*a/2,eaves,.178],[x+k*a/2,eaves,-2.562],
          [x,eaves+r,-2.562],[x,eaves+r,.178]]))
      }
      roofPlanes(s,{wings:[{y:eaves,z:-depth/2,width:width+.17,depth:depth+.23,rise}],faces,colour:tile,thickness:.087})
    })
  function pike(s,x,a,y,h){
    s.gable(x,y,.009,.214,h,a,'#d5bf9b',pi/2)
    for(const k of sides)s.beam(x+k*a/2,y,.177,x,y+h,.177,.135,green)
    for(const i of [-1,0,1]){
      const rise=i?h*.59:h
      s.box(x+a*i*.191,y+rise/2,.115,.126,rise,.091,green)
    }
  }
  for(const [i,x] of [-w*.32,0,w*.32].entries()){
    const count=i===1?2:3
    p.opening({id:'upper-'+i,x,y:4.962,width:count*.699,height:1.612,kind:'fixed',lights:count,rows:2,trim:paint})
    p.box(x,4.063,.06,count*.699+.32,.156,.257,'#b8a685')
    p.box(x,5.902,.052,count*.699+.32,.223,.207,brick)
  }
  for(const [i,x,a,lights,u] of [[0,-2.971,2.154,4,-.998],[1,1.268,2.736,5,3.547]]){
    p.opening({id:'bar-'+i,x,y:1.952,width:a,height:1.981,kind:'fixed',lights,rows:1,trim:paint})
    p.box(x,2.447,.021,a,.093,.133,green)
    p.door({id:'bar-door-'+i,x:u,width:1.096,height:2.19,sill:gradedSill(p,u,1.096,.139),
      kind:'panelled',fanlight:'square',fanHeight:.551,paint:green,trim:green})
  }
  p.box(0,3.327,.075,w-.45,.606,.199,oak)
  p.sign('THE   MARLBOROUGH   ARMS',0,3.327,.181,w-.69,.433,'#d9c9a6','#442f26')
  for(const y of [3.058,3.606])p.box(0,y,.153,w-.337,.094,.221,green)
  for(const k of sides){
    p.cyl(k*(w/2-.135),eaves/2,.123,.054,.054,eaves,iron,7)
    const side=ends[k]
    light(side,'attic',0,7.123,1.159,1.201,'sash',2,3,cream)
    light(rear,'room-'+k,k*1.947,4.705,1.197,1.607,'sash',2,3,cream)
    stack(f,k*(w/2-.44),8.684,-depth/2,2,brick)
  }
  light(rear,'bar-back',-1.574,1.657,1.429,1.436,'sash',2,3,cream)
  door(rear,'bar-yard',1.909,1.062,2.334)
  // Short return behind the tap. The hospital is east of the door
  // into this court, on the adjoining Quaking Bridge frontage.
  const wing=run(-120.9,369.1,-130.8,372.37)
  const {front:s,rear:r}=streetRange({id:'lion-brewery/tap-yard',period,depth:3.979,eaves:3.371,wall:brick,
    roof:{rise:1.251,cover:tile},source,inferred:'Subdivision of rear outhouses and stable doors.'},wing)
  light(s,'scullery',2.196,1.81,1.588,1.211,'fixed')
  door(s,'yard-entry',-2.767,2.269,2.317,true)
  light(r,'yard-light',2.417,1.807,1.447,1.153,'fixed')
  wall(-130.8,372.37,-131.717,368.187,1.966,'#925139')
  const panel=run(-125.61,357.09,-123.35,356.411)
  panel.box(0,1.197,0,panel.w,2.697,.144,green)
  panel.block(0,0,panel.w,.144,false)
  for(const k of sides)panel.box(k*(panel.w/2-.113),1.224,0,.169,2.791,.215,oak)
}

// The stables face south. The rubble wall on Bookbinders Court
// survives the later surveyor's office. Preserve the way straight
// back from the street, including the offset against the eastern stalls.
function stableCourt(){
  const s=run(-174.5,357.6,-158.6,357),eaves=4.773,depth=6.981
  const width=4.826,roof={rise:2.255,cover:slate}
  const b=building(s,{id:'lion-brewery/stables',width:s.w,depth,eaves,wall:rubble,period,roof,
    source:source+'Woolley p.79, stables 1889. OS town plan POX0582104 for the earlier yard.',
    inferred:'Arch curve, loft windows and covered depth interpreted within the retained roadside line.'})
  const throat=face(s,0,0)
  throat.w=width
  const [f,r]=jointedPassage({elevation:(id,p,spec)=>b.elevation(id,p,{...spec,width})},
    throat,{wall:rubble,width:3.64,spring:2.784,rise:1.099,depth,eaves,ring:{band:.329,depth:.535,count:15,rows:7}})
  for(const p of [f,r]){
    for(const k of sides){
      const stile=k*1.727
      const flaps=retain(face(p,stile,-1.782,-k*pi/2),'stable-leaves')
      flaps.box(0,1.279,0,3.416,2.654,.091,oak)
      for(const y of [.332,2.256])flaps.box(0,y,.061,3.397,.129,.063,iron)
      flaps.beam(-1.627,.33,.084,1.627,2.26,.084,.109,'#78583c')
      p.box(k*1.978,.337,.151,.357,.824,.321,'#887b68')
    }
  }
  for(const k of sides){
    const span=(s.w-width)/2,x=k*(span+width)/2
    s.box(x,(eaves-1.3)/2,-depth/2,span,eaves+1.3,depth-2*facingDepth,rubble)
    s.block(x,-depth/2,span,depth)
    for(const side of sides){
      const g=side>0?face(s,x,0):face(s,x,-depth,pi)
      const wing=b.elevation((k<0?'west':'east')+(side>0?'-street':'-yard'),g,{width:span,skin:true,base:-1.3})
      door(wing,'stable-door',k*.28,2.414,2.643,true)
      light(wing,'vent',k*.28,3.705,1.325,.712,'fixed',3,2)
    }
  }
  pitch(s,0,eaves,-depth/2,s.w,depth,roof.rise,slate,rubble)
  for(const z of [.094,-depth-.094])s.box(0,eaves-.096,z,s.w+.061,.156,.197,iron)
  const common={period,wall:brick,levels:1,graded:true,source,inferred:'The ranges follow the old plots. Stall divisions and roof heights inferred.'}
  industrialRange({...common,id:'lion-brewery/east-stalls',from:[-167.12,328.803],to:[-165.299,349.72],
    depth:4.263,bays:5,doors:[1,3],floor:3.474,rise:1.847,ends:[-1]})
  industrialRange({...common,id:'lion-brewery/west-stalls',from:[-174.62,348.346],to:[-176.331,326.346],
    depth:4.454,bays:6,doors:[1,4],floor:3.276,rise:1.567,segmental:true})
  industrialRange({...common,id:'lion-brewery/hay-loft',from:[-176.331,326.346],to:[-166.912,327.071],
    depth:4.143,bays:3,doors:[1],floor:3.63,rise:1.742,segmental:true})
  wall(-158.6,355.92,-146.3,354.5,1.712,'#944a37')
  wall(-158.6,357,-158.6,355.92,1.712,'#944a37')
  wall(-176.331,326.346,-177.84,317.638,1.925)
  wall(-166.46,313.66,-163.04,328.663,1.72)
}

// The bend beyond the two jettied gables (Taunt HT10577, September
// 1907). The plate runs out near the first whitewashed end. The plan
// shows long wings at the back and very little regularity of depth.
function tenements(){
  const row=[[-207.97,351.74],[-197.736,353.996],[-187.9,356.16],[-174.5,357.6]]
  const plots=[
    ['pair',2,8.831,5.484,2.54,material('render','#d7c8ac'),slate],
    ['workers',2,7.516,6.241,2.411,material('brick','#ae7150'),tile],
    ['east-row',3,9.758,5.942,2.847,material('brick','#92553f'),slate]
  ]
  for(const [i,[name,houses,depth,eaves,rise,wall,cover]] of plots.entries()){
    const {front:p,rear:r}=mitredRange({id:'lion-brewery/'+name,from:row[i],to:row[i+1],previous:row[i-1],next:row[i+2],
      period,depth,eaves,wall,roof:{rise,cover},source:source+'POX0105981 (1907), edge of plate.',
      inferred:'Party lines, number of houses, windows, roof pitch and joinery beyond the jettied pair.'})
    for(let j=0;j<houses;j++){
      const hand=j%2?-1:1,x=(j+.5-houses/2)*p.w/houses
      const u=x+hand*(p.w/houses/2-.959),v=x-hand*.791
      const sill=gradedSill(p,u,1.021,.126)
      p.door({id:'entry-'+j,x:u,sill,width:1.012,height:2.094,fanlight:i===1?'square':null,fanHeight:i===1?.283:0,
        paint:i===0?green:i===1?'#714434':'#3a4b4a',trim:'#d1bd96'})
      p.box(u,sill-.091,.081,1.284,.18,.477,'#a6997f')
      light(p,'room-'+j,v,1.538,1.494,1.54,'sash',3,4,cream)
      light(p,'upper-'+j,v,eaves-1.367,1.071,1.482,'sash',2,4,cream)
      if(i===1){
        p.opening({id:'landing-'+j,x:u,y:eaves-1.367,width:.907,height:1.482,kind:'sash',lights:2,rows:4,trim:cream})
        brickHead(p,u,eaves-.626,.907)
      }
      light(r,'yard-room-'+j,-v,1.627,1.018,1.222,'sash',2,3,cream)
      light(r,'loft-'+j,-v,eaves-1.484,1.053,1.294,'sash',2,3,cream)
      door(r,'back-'+j,-u,.926,2.163)
      if(!(j%2))stack(p,x+(j===houses-1?0:p.w/houses/2),eaves+rise-.14,-depth/2,4,brick)
    }
    p.course({y:.163,height:.523,depth:.091,material:'#7f6653'})
    if(i===1)p.course({y:3.113,height:.148,depth:.081,material:'#b58463'})
    for(const u of [-p.w/2+.14,p.w/2-.14])p.cyl(u,eaves/2,.152,.057,.057,eaves,iron,7)
  }
  const common={period,source,inferred:'Rear workshops scaled from the long narrow hatched blocks. Openings estimated.',graded:true}
  industrialRange({...common,id:'lion-brewery/workshop',from:[-185.6,339],to:[-181.6,317.44],
    depth:4.63,bays:5,levels:1,floor:3.623,rise:1.649,doors:[1,3],wall:brick})
  industrialRange({...common,id:'lion-brewery/back-shop',from:[-195.466,344.176],to:[-190.592,322.113],
    depth:3.536,bays:5,levels:1,floor:2.784,rise:1.256,doors:[3],wall:rubble})
  wall(-190.576,348.09,-186.68,339.047,1.413,'#895b42')
  wall(-201.7,343,-193.72,305,1.65)
  wall(-193.72,305,-166.46,313.66,1.65)
}

// The small west range straddles the service way on the city plan.
// Keep both approaches passable. Profile, loft and doors are inferred
// from the brewery openings on the other side of the narrow yard.
function serviceEntrance(){
  const gate=run(-195.24,364.067,-204.497,362.012)
  const width=gate.w,eaves=6.537,depth=5.334
  const b=building(gate,{id:'lion-brewery/service-gate',period,width,depth,eaves,wall:brick,
    roof:{rise:2.13,cover:slate},source,inferred:'Arch geometry, loft use, height and glazing.'})
  const [front,rear]=jointedPassage(b,gate,{wall:brick,width:3.755,spring:2.916,rise:.683,depth,eaves,
    ring:{band:.303,depth:.36,count:17,rows:7}})
  pitch(gate,0,eaves,-depth/2,width,depth,2.13,slate,brick)
  for(const p of [front,rear]){
    for(const x of [-3.024,0,3.024])light(p,'loft-'+x,x,5.171,1.63,1.616)
    p.box(0,eaves-.087,.077,width,.158,.237,iron)
    for(const k of sides){
      p.box(2.027*k,.544,.048,.38,1.43,.38,'#716357')
      p.cyl((width/2-.132)*k,3.127,.104,.061,.061,6.61,iron,7)
    }
  }
  // Solid kick plates at the foot of the doors. Both leaves opened
  // against the inner brickwork on St Thomas's Street.
  for(const k of sides){
    const leaf=face(gate,1.798*k,-1.018,-k*pi/2)
    leaf.box(0,1.251,0,1.813,2.502,.107,'#503832')
    leaf.box(0,.193,.068,1.814,.275,.041,iron)
    for(const y of [.586,2.248])leaf.box(0,y,.068,1.81,.112,.074,iron)
  }
  const a=gate.survey(width/2,-depth),beyond=[-214.459,383.438]
  const {front:lane,rear:yard}=streetRange({id:'lion-brewery/hamel-return',period,from:a,to:beyond,
    depth:4.256,eaves:4.288,wall:brick,roof:{rise:1.676,cover:tile},gableEnds:[1],source,
    inferred:'Hamel service return, yard doors, ventilators and depth of workshop.'})
  for(let j=-2;j<=2;j++){
    const x=j*lane.w/5
    light(lane,'high-'+j,x,2.93,1.597,1.172,'fixed',4,2)
    if(j%2)door(yard,'cart-'+j,x,2.336,2.755,true)
    else light(yard,'work-'+j,x,2.157,1.816,1.742)
  }
  wall(-214.459,383.438,-217.89,384.1,1.88,'#984d3a')
  wall(-203.574,383.966,-206.27,405.897,1.739,'#89513d')
  wall(-203.574,383.966,-209.974,385.678,1.739,'#89513d')
  wall(-206.27,405.897,-209.396,406.076,1.739,'#89513d')
}

export function lionStreet(){
  tap()
  stableCourt()
  tenements()
  serviceEntrance()
}
