import {doorway} from '../architecture/door.js'
import {section} from '../architecture/profiles.js'
import {retain} from '../core/placement.js'
import {parcel,surround} from '../landscape/cover.js'
import {Color} from 'three'
import {hoodMould} from '../architecture/hood.js'
import {run,face,wall,groundLevel,gradedSill,trim,stone,iron} from '../architecture/range.js'
import {streetRange,stoneLight} from '../architecture/stoneRange.js'
import {material,reliefColour} from '../architecture/materials.js'
import {openingContour,wallOpening,glassFaces} from '../architecture/masonry/deepOpening.js'
import {roofStack} from '../architecture/roofs/assembly.js'
import {eavesGutter,fallPipe} from '../architecture/roofs/eavesIron.js'
import {stackBearing,flashBreast} from '../architecture/roofs/chimney.js'
import {ivy} from '../landscape/shoots.js'

const rubble=material('rubble','#b39f82'),ashlar=material('weatheredAshlar','#bfaa8b')
const slate=material('slate','#605d5e')
const source='OS XXXIII.15.23 (1876), POX0582105. Oxford Archaeology Conservation Statement (Oriel Kitchen competition, 2013, pp.19–21), 1830 elevation, King 1848 plan and 1919 view.'
const inferred='Positions scaled from the OS preview. Roof pitches, fittings, sills and lights outside the documented elevations inferred.'
const oak=material('wood','#54402e'),dress=material('ashlar','#cab799')
const bars=material('iron',iron),buff=reliefColour(dress),shade=reliefColour('#96836b','ashlar')

// Paired arches over the north room of the brewhouse.
function brewerWindow(f,x){
  const y=3.827
  f.opening({id:'brewer',x,y,width:1.84,height:1.66,lights:2,kind:'square'},()=>{
    const g=face(f,x,0)
    for(const k of [-1,1]){
      const p=face(g,k*.46,0)
      const layers=[[0,.818],[.043,.736],[.079,.736],[.126,.656]].map(([depth,width])=>
        ({depth,cut:openingContour({sill:y-.782,head:y+.462+width*.38,width,rise:.28})}))
      const {draw,first,last}=wallOpening(p,{width:.92,base:y-.83,top:y+.83,depth:.126,layers,
        front:buff,lining:shade,back:buff})
      section(first.cut,[[0,0],[.01,.026],[.029,.026],[.045,0]],(...q)=>draw(buff,...q))
      glassFaces(p,460)(new Color('#586065'),...last.cut.map(([a,b])=>[a,b,-.132]))
      const grille=retain(p,'brewer-bars')
      for(const v of [-1,1])grille.box(v*.112,y-.065,-.098,.023,1.454,.036,bars)
      for(const v of [-1,0,1])grille.box(0,y-.072+v*.345,-.087,.683,.027,.042,bars)
    }
    g.box(0,y-.869,.051,2.01,.124,.247,dress)
    g.box(0,y+.891,.051,2.08,.131,.268,dress)
  })
}

// Strike the short haunch first, then the flatter arc through its
// tangent point and the crown. Mirror the two centres at the apex.
function ventContour(width,base){
  const x=-width/2,r=.16*width/2,a=Math.PI/3
  const rise=(width-1.44)*.55,u=x+r*(1-Math.cos(a)),v=r*Math.sin(a)
  const R=(u*u+(rise-v)**2)/(2*(-u*Math.cos(a)-(rise-v)*Math.sin(a)))
  const cx=u+R*Math.cos(a),cy=v-R*Math.sin(a),end=Math.acos(cx/R)
  const half=[[x,base]]
  for(let i=0;i<6;i++)half.push([x+r*(1-Math.cos(a*i/6)),3.77+r*Math.sin(a*i/6)])
  for(let i=0;i<8;i++){
    const t=a+(end-a)*i/8
    half.push([cx-R*Math.cos(t),3.77+cy+R*Math.sin(t)])
  }
  return [...half,[0,3.77+rise],...half.reverse().map(([x,y])=>[-x,y])]
}

// Broad four-centred vent over a door set within the west opening.
// The opposed lane opening has the same span, its sill and blades
// are conjectural. Keep the shadow line open between the tilted boards.
function brewArch(f,x,entry){
  const sill=gradedSill(f,x,2.7,.112),base=entry?sill:1.52
  const top=4.62
  f.opening({id:entry?'vat-door':'vent',x,y:(top+base)/2,width:2.91,height:top-base,lights:1,kind:'pointed',rise:.59},()=>{
    const p=face(f,x,0)
    const layers=[[0,2.65],[.07,2.51],[.126,2.51],[.17,2.43]].map(([depth,width])=>
      ({depth,cut:ventContour(width,base)}))
    const {draw,first,last}=wallOpening(p,{width:2.91,base,top,depth:.17,layers,front:buff,lining:shade,back:buff})
    section(first.cut,[[0,0],[.026,.048],[.039,.054],[.069,.025],[.082,0]],(...q)=>draw(buff,...q))
    p.box(0,base-.067,.046,2.981,.133,.452,dress)
    const rail=entry?base+2.174:base+.074
    if(entry){
      doorway(p,{x:0,z:-.155,width:1.19,height:2.105,sill:base,kind:'boarded',paint:'#493828',trim:oak.tint})
      for(const k of [-1,1]){
        p.box(k*.661,base+1.052,-.139,.121,2.105,.14,oak)
        for(let j=0;j<4;j++)p.box(k*(.785+j*.124),base+1.052,-.171,.12,2.105,.072,oak)
      }
    }
    p.box(0,rail,-.131,2.477,.143,.149,oak)
    const apex=last.cut[Math.floor(last.cut.length/2)][1]
    const half=last.cut.slice(1,Math.ceil(last.cut.length/2))
    for(let y=rail+.145;y<apex-.04;y+=.119){
      const i=half.findIndex(p=>p[1]>=y)
      const [a,h]=half[Math.max(0,i-1)],[b,H]=half[i]
      const span=-2*(i?a+(b-a)*(y-h)/(H-h):a)
      p.box(0,y,-.161,span,.032,.169,oak,0,0,.655)
    }
    p.box(0,(rail+apex)/2,-.073,.083,apex-rail,.079,oak)
  })
}

function rainwater(f,eaves){
  const x=-f.w/2+.28
  eavesGutter(f,f.w,eaves-.047)
  fallPipe(f,x,eaves-.047,groundLevel(f,x))
}

function ridgeFlue(s,x,depth,h,rise){
  flashBreast(s,x,h+rise,-depth/2,1.12)
  roofStack(s,{x,z:-depth/2,width:1.12,depth:.692,flues:2,
    base:h-.21,shoulder:h+rise-.27,sill:h+rise+.14,top:h+rise+1.26})
}

function yardDoor(f,id,x,width=.971){
  const sill=gradedSill(f,x,width,.113)
  f.door({id,x,sill,width,height:2.084,paint:'#4d4939',kind:'boarded',trim})
  f.box(x,sill-.108,.127,width+.246,.203,.407,dress)
}

// The four pairs in the present lane wall (June 2022, 662.53,
// 380.76) are treated as part of the later kitchens. Leave the yard
// open between the older ranges and Hall, before the 1928 infill.
function kitchenYard(){
  const north=[648.08,354.61],rooms=[653.22,373.84]
  const brew=[654.03,376.87],south=[656.46,386.64],corner=[657.92,390.89]
  function hip(id,from,to,depth,h,rise,flues){
    const s=run(...from,...to)
    const {front,rear}=streetRange({id:'oriel/'+id,source,inferred,period:1900,
      depth,eaves:h,wall:ashlar,roof:{kind:'hipped',rise,cover:slate},gableEnds:[-1,1],
      frontDepth:.29,rearDepth:.29},s)
    stackBearing(s,0,h+rise,-depth/2,s.w,depth,rise/(depth/2+.17))
    for(const x of flues)ridgeFlue(s,x,depth,h,rise)
    for(const f of [front,rear])rainwater(f,h)
    front.course({y:.061,z:.008,height:2.226,depth:.133,material:rubble})
    return {front,rear}
  }

  const quarters=hip('servants',rooms,north,3.17,3.26,1.31,[-4.61,4.88])
  const r=quarters.rear
  for(const [i,x] of [-8.45,-3.74,1.065,6.222].entries())yardDoor(r,'room-'+i,x)
  for(const [i,x] of [-6.324,-1.577,3.493].entries())
    r.opening({id:'sash-'+i,x,y:1.686,width:1.077,height:1.478,kind:'sash',lights:3,rows:4})
  stoneLight(quarters.front,'closet',-7.92,2.19,.688,.838,1,0)
  const house=hip('brewhouse',south,brew,4.49,5.42,1.837,[-1.41])
  brewArch(house.front,-1.942,false)
  brewArch(house.rear,1.942,true)
  yardDoor(house.rear,'scullery',-2.498)
  brewerWindow(house.rear,-2.498)
  wall(...rooms,...brew,2.531,rubble)
  wall(...south,...corner,2.433,rubble)
  // King's unroofed coal yard occupies the break between the ranges.
  // The small addition opposite, against the buttery, appears by 1876.
  const coal=r.survey(r.w/2,0),end=house.rear.survey(-house.rear.w/2,0)
  wall(...coal,649.95,375.74,1.66,rubble)
  wall(649.85,377.03,...end,1.66,rubble)
  const buttery=run(646.963,370.555,646.925,367.26)
  const recess=streetRange({id:'oriel/buttery',source,inferred,period:1900,
    depth:1.472,eaves:2.735,wall:rubble,roof:{rise:.687,cover:slate},gableEnds:[-1,1]},buttery)
  yardDoor(recess.front,'yard',-.722,.871)
  stoneLight(recess.front,'pantry',.724,1.684,.756,.84,1,0)
  rainwater(recess.front,2.735)
  // Low return against the north wall of the chapel. Westward
  // extension of 1876, leaving a walled coal bay at the stair end.
  const store=run(656.98,388.21,649.54,389.237)
  const {front}=streetRange({id:'oriel/wood-store',source,inferred,period:1900,
    depth:2.46,eaves:2.618,wall:rubble,roof:{rise:.963,cover:slate},gableEnds:[-1,1]},store)
  for(const [i,x] of [-2.68,-1.085,1.691].entries())yardDoor(front,'store-'+i,x,i===2?1.206:.845)
  rainwater(front,2.618)
  wall(649.58,389.28,649.86,391.98,1.63,rubble)
  wall(645.7,389.76,647.62,389.49,1.63,rubble)
  parcel([[645.44,364.37],[648.14,364.4],rooms,brew,south,corner,[645.75,392.44]],surround)
}

function service(id,from,to,depth,eaves,rise,n,door,flue){
  const s=run(...from,...to),tall=eaves>6
  const {front,rear,ends}=streetRange({id:'oriel/'+id,source,inferred,period:1900,
    depth,eaves,wall:tall?ashlar:rubble,roof:{rise,cover:slate},gableEnds:[-1,1]},s)
  for(const [j,f] of [front,rear].entries()){
    for(let i=0;i<n;i++){
      const x=f.w*((i+.5)/n-.5),w=Math.min(f.w/n*.5,1.398)
      if(!j&&i===door)yardDoor(f,'yard',x,1.09)
      else stoneLight(f,'lower-'+i,x,tall?2.08:1.959,w,tall?1.73:1.152,2,0)
      if(tall)for(const [level,h] of [4.771,7.304].entries())
        stoneLight(f,'upper-'+level+'-'+i,x,h,w,1.428,2,0)
    }
    rainwater(f,eaves)
  }
  if(tall)for(const k of [-1,1])stoneLight(ends[k],'attic',0,eaves+.21,1.07,1.176,2,0)
  if(flue!=null)ridgeFlue(s,flue,depth,eaves,rise)
}

// East of the library, August 2015 panorama at 613.22,348.09.
// Retain the round-headed opening into the narrow court behind the
// library. No opening through the St Mary Hall range is assumed.
function courtArch(){
  const s=run(630.88,325.12,636.31,324.81),x=-1.135
  const g=face(s,x,0),width=2.34
  for(const [l,r] of [[-s.w/2,x-width/2],[x+width/2,s.w/2]]){
    s.box((l+r)/2,1.054,-.248,r-l,4.108,.496,ashlar)
    s.block((l+r)/2,-.248,r-l,.496)
  }
  const layers=[[0,1.91],[.067,1.762],[.131,1.762],[.169,1.632],[.496,1.632]]
    .map(([depth,w])=>({depth,cut:openingContour({width:w,sill:-1,head:1.672+w/2,rise:w/2})}))
  wallOpening(g,{width,top:3.108,base:-1,depth:.496,layers,back:new Color(stone)})
  for(const k of [-1,1])g.block(k*.993,-.248,.354,.496)
  hoodMould(g,{spring:1.672,radius:.98,rise:.98,drop:1.81,thickness:.139})
  s.box(0,3.132,-.245,s.w,.183,.72,trim)
  s.box(0,3.262,-.245,s.w,.108,.615,stone)
  ivy(s,[[1.72,1.226,.18,.51,1.27],[1.31,2.59,.155,1.38,.36]])
}

export function orielService(){
  courtArch()
  kitchenYard()
  service('wing',[630.94,341.37],[637.6,341.13],3.08,8.85,2.15,2,0,-1.11)
  service('garden',[643.58,335.87],[641.13,324.31],5.76,4.12,1.52,3,1)
  // North of the Library the plot abuts the separately built St Mary Hall.
  service('lodge',[599.86,312.28],[600.08,317.42],4.37,8.26,2.25,2,0,1.66)
  service('yard',[630.88,313.89],[637.46,313.14],9.18,8.27,2.49,2,0)
  for(const [a,b,A,B,h] of [
    [600.31,317.42,598.13,334.71,2.68],
    [637.14,312.71,639.81,324.57,2.62],[643.45,336.33,648.08,354.61,2.21],
  ]){
    const g=wall(a,b,A,B,h,rubble)
    if(g.w>12)ivy(g,[[-g.w*.33,1.01,.256,.51,1.24],[-g.w*.238,2.07,.26,2.66,.37]])
  }
}
