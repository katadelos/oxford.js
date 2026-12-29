import {retain} from '../../core/placement.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {historicDoor} from '../../architecture/craft/historicDoor.js'
import {face,pi,gradedSill} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {sweep} from '../../architecture/geometry/surfaces.js'
import {frontage,light as glaze,gutter,ledge,ridge,fillet,cornice} from '../../union/streetFabric.js'

// The original school and yard ranges on the 25-inch plan, before
// St Peter's interwar courts. Roof heights follow the surviving ridges.
const source='OS 25-inch town plan, Bulwarks Lane and the yards west of St Peter-le-Bailey. EA roof ridges.'
const inferred='Transoms, opening sizes, yard entrances and material of the sashes.'
const brick=material('brick','#9d5e45'),tile=material('tile','#70453b'),lead=material('lead','#555762')
const pale=material('ashlar','#d1ba92'),ash=material('weatheredAshlar','#af9779'),cream=material('ashlar','#e3d2ac')
const oak=material('wood','#583e2e'),frame=material('paint','#5b5442')
const mullion=[[-.058,-.146],[-.058,-.015],[-.032,.033],[.032,.033],[.058,-.015],[.058,-.146]]
const D=[-1,1]

function light(p,u,y,w,h,n,rear=false){
  const f=rear?p.rear:p.front,x=rear?u:-u
  const t=y+h/2,b=y-h/2
  // Each central mullion receives its own pair of iron casements. The
  // transom beds into its side rather than running through its nose.
  const bar=(a,b)=>sweep(f,cream,[a,b],mullion,{up:[0,0,1],closed:true,caps:true,range:380})
  for(let i=0;i<n;i++){
    const a=x-w/2+i*w/n
    glaze(f,'quarry-'+u+'-'+y+'-'+i,a+w/(2*n),y,w/n-.046,h,2,'casement',h>2.4?6:4,frame)
    if(i)bar([a,b,0],[a,t,0])
    if(h>2.4)bar([a+.049,b+h*2/3,0],[a+w/n-.049,b+h*2/3,0])
  }
  ledge(f,x,t,w+.263,fillet,.014,pale,.098)
  ledge(f,x,b-.227,w+.217,fillet,.025,ash,.122)
}
function door(p,u,w,h,rear=false){
  const f=rear?p.rear:p.front,x=rear?u:-u,sill=gradedSill(f,x,w,.133)
  historicDoor(f,{id:'entry-'+u,x,width:w,height:h,sill,head:h>3?'round':'segmental',
    kind:'boarded',paint:oak,trim:pale,hardware:h>3?'scroll':'strap',paired:w>1.5,z:-.22})
  ledge(f,x,h+sill+.183,w+.611,fillet,.138,cream,.181)
  f.box(x,sill-.146,-.017,w+.491,.292,.615,ash)
}
function stack(p,u,v,h,count=3){ridge(p.front,-u,h,-v,count)}

export function innBacks(s){
  // The yard survey reads north to south along the long building.
  // Turn round on the same centre to draw its east-facing elevation.
  function shell(id,A,B,depth,eaves,rise,wall,cover){
    const p=frontage(s,A,B),f=face(p,0,0,pi)
    f.w=p.w
    const {front,rear,ends}=streetRange({id:'bulwarks/'+id,source,inferred,period:1909,
      depth,eaves,wall,roof:{rise,cover},frontDepth:.46,rearDepth:.46,
      gableEnds:id==='hall'?D:[],endDepth:{1:.415,'-1':.415}},f)
    Object.assign(p,{front,rear,ends})
    if(id!=='hall')gutter(front,eaves)
    gutter(rear,eaves)
    return [p,p.w]
  }
  // The long 1897 range behind Hannington Hall. Its courtyard elevation
  // is inferred from the masonry and transoms of the adjoining hall.
  const [hall,width]=shell('hall',[97.2,253.3],[120.5,296.8],9.87,10.41,3.67,pale,lead)
  for(const x of [-22.94,-9.51,9.51,22.94]){
    hall.box(x,5.29,-.14,.71,10.71,.34,cream)
    for(const y of [.69,9.94])hall.box(x,y,-.224,.93,.42,.55,cream)
  }
  hall.box(0,10.74,.064,width,.93,.51,pale)
  const teeth=retain(hall,'dentils')
  for(let j=.25;j<width;j+=.41)teeth.box(j-width/2,10.092,-.251,.18,.25,.23,ash)
  for(const x of [-20.61,-16.27,-12.04,-6.49,-3.23,0,3.23,6.49,12.04,16.27,20.61]){
    light(hall,x,7.42,2.12,3.35,3)
    if(x===0||Math.abs(x)===16.27)door(hall,x,1.83,3.43)
    else light(hall,x,2.93,2.13,2.93,3)
    for(const y of [2.61,7.14])light(hall,x,y,1.62,2.24,2,true)
  }
  for(const y of [.81,5.15,9.83,10.32,11.125])
    hall.front.moulding({y,z:y>10?.292:.06,profile:y===11.125?cornice:fillet,colour:cream,
      stopAt:['entry-0','entry--16.27','entry-16.27'],clearance:.107})
  for(const k of D){
    const end={front:hall.ends[-k]}
    for(const u of [-2.23,2.23])for(const y of [2.78,7.19])light(end,u,y,2.09,2.86,3)
    light(end,0,11.38,1.15,1.33,2)
    for(const u of [8.66,21.34])stack(hall,k*u,4.91,13.44)
  }
  // L-shaped ranges on the inside bend of Bulwarks Lane. Keep the
  // north side of the long playground wall clear for the High School.
  const [school,L]=shell('school',[52.09,230.15],[65.3,244.61],8.19,10.27,4.29,brick,tile)
  for(let i=-2;i<=2;i++){
    const x=i*3.67
    for(const y of [3.18,7.66])light(school,x,y,2.27,3.42,3)
    if(i===0)door(school,x,1.56,2.68,true)
    else light(school,x,3.31,2.14,3.19,3,true)
    light(school,x,7.65,2.14,3.22,3,true)
    school.box(x-1.71,4.91,-.162,.44,9.79,.51,ash)
    school.box(x-1.71,9.83,-.24,.53,.26,.63,cream)
  }
  for(const y of [1.21,5.29,9.95])school.box(0,y,-.13,L,.21,.35,pale)
  stack(school,6.84,4.08,14.91)
  const [returnWing]=shell('return-wing',[52.2,229.34],[65.61,222.12],8.98,10.15,4.13,brick,tile)
  for(const x of [-5.31,-1.81,1.81,5.31])for(const y of [2.86,7.46])light(returnWing,x,y,2.19,3.24,3)
  stack(returnWing,-5.83,4.51,14.51)
  const [wing]=shell('wing',[71.41,229.29],[92.57,220.09],12.03,9.78,3.95,brick,lead)
  for(let j=-2;j<=2;j++){
    for(const y of [2.56,7.23]){
      if(y===2.56&&!j)door(wing,0,2.22,3.24,true)
      else light(wing,j*4.08,y,2.61,3.23,3,true)
      light(wing,j*4.08,y,2.18,2.87,3)
    }
  }
  stack(wing,8.08,6.02,13.68)
  const [annex]=shell('annex',[77.67,205.3],[90.83,199.46],12.82,6.65,2.59,ash,lead)
  for(const u of [-5.33,-1.89,1.86,5.31]){
    light(annex,u,4.66,1.69,2.16,2)
    if(u===1.86)door(annex,u,1.42,2.6)
    else light(annex,u,1.71,1.53,1.82,2)
  }
  const [shed]=shell('shed',[67.24,219.7],[73.73,216.96],3.91,2.64,1.47,brick,tile)
  door(shed,-1.66,1.87,2.17,true)
  light(shed,1.28,1.62,1.43,1.01,2,true)
  const [store]=shell('store',[79.47,221.25],[89.88,216.78],2.57,3.15,.93,brick,lead)
  for(const u of [-3.68,-.94,1.79,3.86])light(store,u,2.07,1.21,1.26,2)
  function wall(A,B,h){
    const f=frontage(s,A,B),w=f.w
    f.box(0,h/2-.53,0,w,h+1.06,.41,brick)
    ledge(f,0,h-.042,w+.11,fillet,.189,pale,.443)
    f.block(0,0,w,.41)
    const n=Math.ceil(w/5.21)
    for(let j=0;j<=n;j++){
      const u=w*(j/n-.5)
      f.box(u,h/2-.33,0,.55,h+.78,.62,brick)
      f.box(u,h+.08,0,.72,.19,.76,ash)
    }
  }
  wall([43.59,233.9],[52.13,223.45],1.83)
  wall([52.13,223.45],[77.14,205.98],1.83)
  wall([44.5,244.1],[54.86,248.18],1.44)
  wall([65.62,245.15],[80.51,237.54],1.17)
  // West side of the lane opposite the Cramer range.
  const [shop]=shell('shop',[80.38,267.98],[93.12,281.78],6.84,6.71,2.24,brick,lead)
  for(const x of [-7.35,-3.68,0,3.68,7.35]){
    if(x===0)door(shop,x,2.32,2.97)
    else light(shop,x,1.89,1.68,1.83,2)
    light(shop,x,4.91,1.55,1.88,2)
  }
  stack(shop,-7.41,3.41,8.88,2)
}
