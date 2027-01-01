import {Color,Shape,ExtrudeGeometry} from 'three'
import {run,face,arch,groundLevel,gradedSill,stack,slate,iron,pi,sides,wall} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {hippedRange} from '../../architecture/hipped.js'
import {industrialRange,industrialFlue} from '../../architecture/industrial.js'
import {material} from '../../architecture/materials.js'
import {building} from '../../architecture/building.js'
import {facingDepth} from '../../core/facade.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {gableFace,wallInfill} from '../../architecture/gable.js'
import {mouldings} from '../../architecture/nearby.js'
import {ridgeLight} from '../../architecture/roofs/leadRoof.js'
import {yardGate} from '../../architecture/yardGate.js'
import {retain} from '../../core/placement.js'
import {eagleStables,maltFloor,bottling,towerStores,yardCorner} from '../../survey/breweryCourts.js'
import {castEaves} from '../../architecture/industrialCourt.js'

const red=material('brick','#914734'),brown=material('brick','#854736'),dress=material('ashlar','#ceb997')
const period=1907
const source='Woolley pp.79–81, CEDBP 1020 OS, 9 June 1885. Curthoys figs 10–11, POX0081074, OS city sheet.'
const inferred='Positions of the 1885 ranges inside the 1914 yard outline, slate, colours and service lights inferred.'

// Inferred ironwork. Keep the shoe and its trapped gully tucked
// against the pier, out of the sweep of the paired loading doors.
function yardRain(f,x,eaves){
  const h=groundLevel(f,x,.263),g=retain(f,'gully')
  castEaves(f,x,eaves-.018,f.w,h+.039)
  g.box(x,h+.011,.265,.315,.048,.341,'#2e2926')
  for(const k of sides){
    g.box(x+k*.149,h+.038,.265,.021,.025,.341,iron)
    g.box(x,h+.038,.265+k*.16,.283,.025,.021,iron)
    for(const j of sides)g.cyl(x+k*.149,h+.052,.265+j*.128,.006,.008,.004,iron,6)
  }
  for(let i=-3;i<=3;i++)g.box(x+i*.04,h+.041,.265,.016,.017,.309,iron)
}

// Lay the two wheel tracks and their margins separately on the yard fall.
// The road's raised flags continue across the mouth.
export function cartTrack(f,x,start,end,width){
  const draw=mouldings(f,380),n=Math.ceil((end-start)/1.25)
  const ground=new Color('#938571'),stone=new Color('#82796a'),axle=Math.min(.79,width/4)
  const lines=[-width/2,-axle-.172,-axle+.172,axle-.172,axle+.172,width/2]
  const row=i=>{
    const z=-start-(end-start)*i/n
    return lines.map(u=>[x+u,groundLevel(f,x+u,z)+.052,z])
  }
  let a=row(0)
  for(let i=1;i<=n;i++){
    const b=row(i)
    for(let j=0;j<5;j++)draw(j%2?stone:ground,a[j],a[j+1],b[j+1],b[j])
    a=b
  }
}

// Woolley describes a cast eagle over the gateway and gaslights on
// both piers. Wing attitude and the open leaves are interpretations.
function gate(){
  const f=run(-278.81,252,-287.65,252.58)
  yardGate(f,{clear:6.34,pier:.86,height:2.47,postHeight:3.52,wall:red,cap:dress})
  const metal=retain(f,'eagle-crown')
  for(const k of sides){
    const x=3.6*k
    f.cyl(x,4.18,0,.405,.226,.87,{gas:'#f9d393'},6)
    metal.cyl(x,4.81,0,.056,.477,.383,iron,6)
    metal.ball(x,5.061,0,.083,.127,.083,iron)
    for(let i=0;i<6;i++){
      const t=i*pi/3,a=Math.sin(t),b=Math.cos(t)
      metal.beam(x+.227*a,3.728,.227*b,x+.403*a,4.624,.403*b,.043,iron)
    }
    metal.box(x,3.07,0,.927,.132,.929,dress)
    metal.beam(x,3.13,0,x,3.72,0,.132,iron)
    metal.beam(x,3.28,0,k*2.31,4.33,0,.092,iron)
    // Lift the primary feathers clear of the scroll of the arch.
    metal.beam(0,5.14,0,k*.51,5.48,-.051,.222,iron)
    metal.beam(k*.51,5.48,-.051,k*1.37,5.79,-.12,.158,iron)
    for(let i=0;i<7;i++){
      const u=.29+i*.15
      metal.beam(k*u,5.39+i*.053,-.066,k*(u+.27),4.914+i*.083,.011,.127,iron)
    }
    metal.beam(.082*k,4.85,0,.167*k,5.084,0,.083,iron)
  }
  arch(metal,0,3.47,3.61,1.27,.029,.157,iron)
  arch(metal,0,3.39,3.61,1.11,.029,.064,iron)
  metal.box(0,4.77,0,.818,.172,.356,iron)
  metal.ball(0,5.24,0,.249,.419,.21,iron)
  metal.ball(.118,5.628,.112,.172,.168,.162,iron)
  metal.beam(.208,5.656,.175,.391,5.59,.193,.092,iron)
}

function eye(f,x,y){
  const r=.768,w=r*2
  f.aperture({x,base:y-r,width:w,top:y+r,part:'wheel'})
  f.part('wheel',{kind:'rose',x,y,width:w,height:w})
  // Four solid spandrels close the square wall cut around the wheel.
  const {pose,vertices}=wallInfill(f,red)
  for(const i of [0,1,2,3]){
    const path=new Shape()
    path.moveTo(r,r)
    path.lineTo(0,r)
    path.absarc(0,0,r,pi/2,0,true)
    path.closePath()
    const g=new ExtrudeGeometry(path,{bevelEnabled:false,depth:.16,curveSegments:5})
    g.rotateZ(i*pi/2).translate(x,y,-.16).applyMatrix4(pose)
    vertices.push(...g.attributes.position.array)
  }
  f.cyl(x,y,-.137,r,r,.037,{inset:'#3c4644'},32,0,pi/2)
  const sash=retain(f,'wheel')
  for(const k of sides)arch(sash,x,y,.857,k*.857,.032,.214,dress)
  for(let j=0;j<4;j++)sash.box(x,y,-.051,.052,w,.065,iron,0,j*pi/4)
  sash.cyl(x,y,-.049,.129,.129,.089,dress,10,0,pi/2)
}

function light(f,id,x,y,width,height,lights=3){
  f.opening({id,x,y,width,height,kind:'segmental',lights,rows:4,bars:0,rise:width*.106,trim:material('iron','#484038')})
}

function brewhouse(){
  // The low and middle two-bay rooms step up to the tower. The glazed
  // wheel is between the first-floor light and the round hoist door,
  // not level with the lower windows. Three terminal urns, not two.
  const f=run(-282.04,271,-290.67,271.47)
  const depth=20.7,eaves=16.9
  const {front,rear,left,right}=hippedRange({id:'park-end/eagle-tower',period,depth,eaves,wall:red,
    roof:{kind:'hipped',rise:1.14,cover:slate},source,inferred},f)
  const shaft=-1.71
  for(const y of [3.15,8.75,14.46,16.81])front.course({y,z:.056,height:.181,depth:.316,material:dress})
  for(const x of [-3.891,.688,3.897]){
    front.box(x,8.52,.109,.423,17.04,.348,red)
    for(const y of [3.15,8.75,14.46,16.81])front.box(x,y,.138,.563,.196,.424,dress)
    front.box(x,17.04,.108,.766,.268,.653,dress)
    front.cyl(x,17.314,.108,.324,.189,.314,dress,10)
    front.ball(x,17.665,.108,.302,.324,.302,dress)
  }
  front.door({id:'store',x:shaft,sill:gradedSill(front,shaft,2.53),width:2.53,height:2.65,
    kind:'boarded',paired:true,paint:'#473830'})
  light(front,'store-light',shaft,4.78,1.92,1.74)
  eye(front,shaft,7.116)
  front.door({id:'hoist',x:shaft,sill:8.86,width:2.24,height:2.67,kind:'boarded',
    fanlight:'round',fanHeight:1.12,paired:true,paint:'#524033'})
  arch(front,shaft,11.53,1.324,1.324,.07,.23,dress)
  front.box(shaft,13.24,1.03,.207,.259,2.71,iron)
  front.beam(shaft,14.31,.12,shaft,13.29,2.19,.107,iron)
  retain(front,'hoist').cyl(shaft,13.01,2.17,.164,.164,.179,iron,10,pi/2)
  front.box(shaft,11.89,2.305,.039,2.412,.045,iron)
  front.opening({kind:'fixed',id:'attic',x:shaft,y:15.64,width:1.38,height:.886,lights:2,rows:2})
  for(const [i,y] of [1.78,4.67,7.16,10.48,15.64].entries()){
    const h=[1.62,1.57,1.97,2.71,.893][i],w=i===4?.717:i===2?1.81:1.19
    light(front,'side-light-'+i,2.22,y,w,h,i===2?3:2)
    if(i===3)for(let j=-5;j<=5;j++)front.box(2.22,y+j*.208,-.051,1.086,.142,.103,'#825543',0,0,.42)
  }
  for(let j=-2;j<=2;j++){
    light(right,'cooler-'+j,j*3.88,12.33,1.85,2.06)
    light(right,'hall-'+j,j*3.88,7.1,2.13,2.01)
    light(left,'cooler-'+j,j*3.88,13.68,1.62,1.43)
  }
  for(const k of sides)for(const y of [6.96,11.93])light(rear,'store-'+k+'-'+y,k*2.1,y,1.74,2.15)
  // The chimney bears on its own base beside the brew tower.
  const chimney=face(f,5.89,-16.72)
  chimney.box(0,1.63,0,2.82,4.66,2.82,brown)
  chimney.block(0,0,2.82,2.82,false)
  chimney.cyl(0,13.74,0,.685,1.38,20.44,brown,16)
  for(const [y,r,h] of [[3.87,1.514,.35],[22.94,.775,.163],[23.71,.812,.229],[24.02,.874,.154]])
    chimney.cyl(0,y,0,r,r,h,iron,16)
  industrialFlue(chimney,24.123,.572,16)
  for(const [i,[u,d,h]] of [[-4.83,21.16,10.84],[-13.04,20.43,7.61]].entries()){
    const room=face(f,u-f.w/2,0)
    room.w=i?6.76:9.66
    const {front,rear}=streetRange({id:'park-end/eagle-'+(i?'cleansing':'tun'),period,depth:d,eaves:h,
      wall:brown,roof:{kind:'pitched',rise:2.57,cover:slate},source,inferred},room)
    for(const k of sides){
      const x=room.w/4*k
      if(k<0)front.door({id:'cart',x,sill:gradedSill(front,x,2.56),width:2.56,height:2.66,kind:'boarded',paired:true})
      else light(front,'hall',x,1.85,2.493,2.04,4)
      for(let j=1;j<(i?2:3);j++)light(front,'brew-'+j+'-'+k,x,2.036+3.24*j,room.w*.34,2.17,4)
      light(rear,'yard-'+k,-x,h-1.89,1.87,1.91)
    }
    front.box(0,3.362,.082,room.w,.173,.285,dress)
    yardRain(front,room.w/2-.199,h)
  }
}

function grain(){
  // Curthoys fig 11. The windows diminish into two rows of low vents.
  // The flanking elevations are separate from Tollit's yard elevation.
  const f=run(-261.93,250.62,-278.81,252),depth=13.92,eaves=14.17,w=f.w
  const model=building(f,{id:'park-end/eagle-granary',period,depth,eaves,width:w,base:-1.3,
    roof:{kind:'cross-gables',rise:3.864,cover:slate},source,inferred,wall:brown})
  f.box(-facingDepth/2,(eaves-1.3)/2,-depth/2,w-facingDepth,eaves+1.3,depth-2*facingDepth,brown)
  f.block(0,-depth/2,w,depth)
  const front=model.elevation('front',f,{skin:true})
  const rear=model.elevation('rear',face(f,0,-depth,pi),{skin:true})
  const right=model.elevation('yard',face(f,w/2,-depth/2,pi/2),{skin:true,width:depth})
  // The four eastern lights lie below a steep gable. The western
  // pair continue round under the lower hip into the dray yard.
  const offset=-2.48,rise=3.864
  roofPlanes(f,{wings:[{width:w+.2,depth:depth+.24,z:-depth/2,y:eaves,rise:2.127,hip:6.22},
    {x:offset,y:eaves,z:-depth/2,width:depth+.24,depth:10.58,rise,yaw:pi/2,hip:[0,6.178]}],colour:slate,thickness:.113})
  const bay=front.w/6
  for(let i=0;i<6;i++){
    const x=(i-2.5)*bay
    if(i===4||i===5)front.door({id:'loading-'+i,x,sill:gradedSill(front,x,2.314),width:2.314,height:2.84,
      paired:true,kind:'boarded',paint:'#46342a'})
    else light(front,'ground-'+i,x,1.84,1.61,2.03)
    for(const [j,y] of [5.346,8.33,10.681,12.794].entries()){
      const w=j<2?1.458:.892,h=j===0?1.94:j===1?1.47:.836
      light(front,'grain-'+i+'-'+j,x,y,w,h,j<2?3:2)
      if(j<2)light(rear,'rear-'+i+'-'+j,-x,y,w,h,2)
    }
  }
  for(const y of [3.604,7.091,11.693,13.65,14.073])front.box(0,y,.038,front.w,.162,.264,red)
  for(const k of sides){
    front.box(k*(front.w/2-.191),7.05,.063,.345,14.1,.273,red)
    front.cyl(k*(front.w/2-.427),6.98,.179,.065,.065,14,iron,7)
  }
  for(const x of [-4.48,0,4.48])for(const y of [5.42,9.37,12.68])light(right,'yard-'+x+'-'+y,x,y,1.47,1.693)
  right.door({id:'store',sill:gradedSill(right,0,2.549),width:2.549,height:2.747,paired:true,kind:'boarded'})
  yardRain(right,-depth/2+.238,eaves)
  yardRain(rear,-w/2+.259,eaves)
  const peak=face(front,offset,0)
  gableFace(peak,{width:10.44,eaves,base:eaves,rise,wall:brown})
  const end=model.elevation('granary-gable',peak,{width:10.44,base:eaves,top:eaves+rise})
  for(const k of sides)end.beam(0,eaves+rise+.057,.048,k*5.29,eaves,.048,.174,'#714138')
  end.opening({id:'loft',kind:'segmental',x:0,y:15.641,width:1.323,height:1.617,lights:2,rows:2,trim:material('iron','#4c3b30')})
  for(let j=-3;j<=3;j++)end.box(0,15.636+j*.177,-.021,1.204,.127,.13,'#7c513e',0,0,.56)
}

export function eagle(){
  gate()
  grain()
  brewhouse()
  // The long malt floor faces Park End Place on the east. No 1911
  // bottle-washing glass roof or later cask store on the southern range.
  const malt=industrialRange({id:'park-end/eagle-malting',period,...maltFloor,
    levels:3,floor:3.09,bays:9,doors:[1,7],rearDoors:[4],ends:[1],hoist:5,segmental:true,graded:true,
    windowWidth:1.64,wall:brown,rise:3.39,source,inferred})
  for(let j=-4;j<=4;j++)malt.front.box(j*malt.front.w/9,9.29,.039,2.86,.219,.164,red)
  industrialRange({id:'park-end/eagle-bottling',period,...bottling,
    levels:1,floor:3.9,depth:6.68,bays:9,doors:[1,5],ends:[-1],segmental:true,graded:true,
    wall:red,rise:2.2,source,inferred})
  const stable=industrialRange({id:'park-end/eagle-stables',period,...eagleStables,
    levels:1,floor:3.37,bays:6,doors:[0,1,2,5],rearDoors:[3],ends:sides,segmental:true,graded:true,
    wall:brown,rise:2.51,source,inferred})
  for(let i=0;i<6;i++){
    const x=(i-2.5)*stable.front.w/6
    stable.front.box(x,3.201,.035,1.343,.362,.14,iron)
    for(const y of [3.125,3.277])stable.front.box(x,y,.137,1.371,.076,.134,'#7c5541',0,0,.48)
  }
  wall(...yardCorner,...eagleStables.to,2.09,red)
  wall(-316.18,295.55,...bottling.to,1.94,red)
}

// The Tower Brewery occupied the wharf beside the Back Stream. Curthoys
// p.142 quotes the 1885 description including the glass-covered yard.
// Keep the ridge clear over the cart road. The high gabled roofs behind
// the cottages in POX0102665 are a skyline clue, not a measured elevation.
export function towerBrewery(){
  const f=run(-186.91,245.47,-204.29,246.68),d=24.84,clear=4.67,w=(f.w-clear)/2
  const source='Curthoys p.142, Woolley pp.79,82, POX0102665, POX0081074, OS 25-inch.'
  const inferred='Yard set between the two ranges. Gable arrangement, height, openings and glazing bars deduced from use and distant roofs.'
  for(const k of sides){
    const east=k<0,h=east?11.93:9.27
    // Both long facades face into the yard with their own bearing.
    const g=face(f,k*clear/2,-d/2,-k*pi/2)
    g.w=d
    const {front,rear,ends}=streetRange({id:'park-end/tower-'+(east?'brewhouse':'office'),period,depth:w,eaves:h,
      wall:east?red:brown,roof:{kind:'pitched',rise:2.674,cover:slate},gableEnds:sides,source,inferred},g)
    const street=ends[k],back=ends[-k]
    for(const j of sides){
      if(east||j===-1)light(street,'bar-'+j,1.412*j,1.906,1.694,2.12)
      else street.door({id:'entry',x:1.412,sill:gradedSill(street,1.412,1.18),width:1.18,height:2.251,
        fanHeight:.58,fanlight:'round',paint:'#40382d'})
      for(const y of east?[5.216,8.22,10.839]:[4.69,7.787])
        light(street,'room-'+j+'-'+y,j*1.412,y,1.34,y>10?1.273:1.749)
      light(back,'upper-'+j,1.391*j,h-1.529,1.517,1.81)
      const pole=j*(w/2-.17)
      street.beam(0,h+2.764,.057,j*(w/2+.066),h+.063,.057,.212,dress)
      street.box(pole,h/2,.077,.281,h,.239,red)
      street.box(pole,h+.068,.106,.464,.197,.36,dress)
    }
    street.opening({id:'loft',x:0,y:h+.823,width:1.098,height:1.281,kind:'segmental',rise:.526,lights:2,bars:0,rows:3})
    for(const y of [3.321,h-.108])street.box(0,y,.053,w+.104,.159,.31,dress)
    for(let i=0;i<6;i++){
      const x=(i-2.5)*d/6
      if(i===1||i===4)front.door({id:'store-'+i,x,sill:gradedSill(front,x,2.241),width:2.241,
        height:2.639,paired:true,kind:'boarded',paint:'#4f3a2d'})
      else light(front,'ground-'+i,x,1.847,1.637,1.93)
      for(const y of east?[5.411,9.776]:[5.288,7.891])light(front,'floor-'+i+'-'+y,x,y,1.572,1.61)
      if(east||i>2)light(rear,'back-'+i,-x,h-1.862,1.474,1.74)
    }
    front.box(0,3.86,.064,d,.141,.241,iron)
    front.box(0,h-.06,.098,d,.164,.298,iron)
    if(!east)stack(front,-4.61,h+2.434,-w/2,3,brown)
  }
  // Tie bars at truss stations. Intermediate glazing bars bear on the
  // same iron rails as the exposed triangulated truss over the gateway.
  const cover=retain(face(f,0,-d/2,pi/2),'tower-yard')
  ridgeLight(cover,{x:0,z:0,y:3.798,width:d,depth:clear,rise:.996,upstand:.102,bars:30,colour:iron,glass:'#667579'})
  for(let i=0;i<=6;i++){
    const u=(i/6-.5)*d
    cover.box(u,3.784,0,.088,.13,clear+.117,iron)
    cover.box(u,4.326,0,.071,1.141,.071,iron)
    for(const k of sides)cover.beam(u,3.791,0,u,4.399,k*clear/4,.081,iron)
  }
  industrialRange({id:'park-end/tower-stores',period,...towerStores,depth:9.57,
    levels:1,bays:4,floor:4.107,rise:2.496,wall:brown,segmental:true,doors:[1,2],ends:[-1],graded:true,source,inferred})
}
