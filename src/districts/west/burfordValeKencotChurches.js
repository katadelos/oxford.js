import {site} from '../../core/site.js'
import {building} from '../../architecture/building.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {face,arch,pi,sides,pitch,passage,gradedSill,oak,lead} from '../../architecture/range.js'
import {spire} from '../../architecture/roofs/crowns.js'
import {buttress} from '../../architecture/gothic/stonework.js'
import {lancet} from '../north/wolvercot.js'
import {rubble,dress,stoneSlates} from './standlakeFabric.js'
import {boundary} from './standlakeWalls.js'
import {path,lawn,parcel} from '../../landscape/cover.js'

// NLS OS 25-inch, SP2504 and SP2402, 1913. Tower centres and church
// axes from the plans. The list entries distinguish the surviving
// stages, light groups and roofing. All vertical dimensions estimated.
const inference='Heights, minor masonry, porch section, pre-restoration glazing and fittings'
const tiles='#936251'
function church(id,entry,a,b,bearing){
  const g=site(0,0,a,b,bearing)
  const fabric={period:1913,source:'OS 25-inch, NHLE '+entry,wall:rubble,inferred:inference}
  function arm(name,x,z,width,depth,eaves,rise,cover=stoneSlates,yaw=0){
    const p=face(g,x,z,yaw)
    p.w=width
    return streetRange({...fabric,id:id+'/'+name,depth,eaves,roof:{rise,cover},gableEnds:sides},p)
  }
  // One cut through each leaf for each individual louvre. The round
  // arches at Langford have a continuous spring band across the pair.
  function tower(w,h,base){
    const r=w/2,model=building(face(g,0,r),{...fabric,id:id+'/tower',depth:w,width:w,eaves:h})
    g.block(0,0,w,w)
    g.box(0,h/2-1,0,w-.65,h+2,w-.65,rubble)
    for(const y of [.55,base,h-.61])g.box(0,y,0,w+.23,.158,w+.23,dress)
    g.box(0,h,0,w+.31,.17,w+.31,dress)
    return Array.from({length:4},(_,i)=>{
      const f=model.elevation('stage-'+i,face(face(g,0,0,i*pi/2),0,r),{skin:true,base:-1.72})
      for(const k of sides){
        const y=base+.66,x=k*.565,sw=entry===1053385?.784:.847
        const shoulder=h-y-1.99,round=entry!==1199110
        f.opening({id:'belfry-'+k,x,y:y+shoulder/2,width:sw,height:shoulder,
          kind:round?'segmental':'pointed',rise:round?sw/2:sw*.68,lights:1,glass:'#252522',bars:0})
        for(let i=.12;i<shoulder-.52;i+=.176)f.box(x,y+i,-.005,sw-.055,.107,.105,oak,0,0,.44)
        if(round){
          const spring=y+shoulder-sw/2
          for(const j of sides)f.box(x+j*(sw/2+.054),y+(spring-y)/2,.075,.105,spring-y,.158,dress)
          arch(f,x,spring,sw/2+.054,sw/2+.054,.075,.107,dress)
        }
      }
      return f
    })
  }
  return {g,arm,tower}
}

function glass(f,x,n,sill,h,width,pattern='geometric'){
  f.opening({id:'window-'+x+'-'+sill,x,y:sill+h/2,width,height:h,
    kind:n===1?'pointed':'tracery',rise:width*.58,lights:n,pattern,bars:1})
}
function porch(f,x,d,roof=stoneSlates){
  const sill=gradedSill(f,x,1.36)
  f.door({id:'south-door',x,width:1.36,height:2.12,sill,kind:'boarded',paint:oak})
  const p=face(f,x,d)
  p.w=3.22
  passage(p,.45,3.17,1.01,1.88,.957,rubble)
  for(const k of sides){
    p.box(k*1.41,1.06,-d/2,.4,4.21,d,rubble)
    p.obstacle(k*1.41,-d/2,.4,d)
    p.box(k*1.03,.35,-d/2,.39,.194,d-1.17,dress)
    p.box(k*1.11,.04,-d/2,.22,.53,d-1.23,rubble)
    p.obstacle(k*1.03,-d/2,.39,d-1.17)
    for(let i=0;i<2;i++){
      const r=.784+i*.148
      f.cyl(x+k*r,1.06,.117+i*.066,.078,.091,2.12,dress,10)
      f.box(x+k*r,2.08,.14+i*.066,.185,.155,.294,dress)
      if(k===1)arch(f,x,2.14,r,r,.117+i*.066,.14,dress)
    }
  }
  pitch(face(p,0,-d/2,pi/2),0,3.17,0,d+.1,p.w,1.65,roof,rubble,[-1])
  path([p.survey(0,-d),p.survey(0,2.8)],1.44)
}

function yard(points){
  parcel(points,lawn)
  boundary(points,.97)
}
function graves(g,plots){
  for(const [x,z,w=.52,h=.84] of plots){
    g.box(x,.084,z,.14,.69,w+.066,dress)
    g.box(x,h*.5,z,.121,h,w,rubble)
    g.box(x,h,z,.156,.079,w+.033,dress)
    g.obstacle(x,z,.16,w)
  }
}

// Kencot. The two upper lights differ in height even though the
// string at the old eaves is level. The SE stair rises beside it.
export function stGeorge(){
  const {g,arm,tower}=church('kencot/st-george',1053501,-25573.1,1767.73,-.174)
  const nave=arm('nave',7.92,3.61,10.88,7.22,7.41,1.96)
  const chancel=arm('chancel',17.58,2.89,8.44,5.78,4.45,2.98)
  for(const f of [nave.front,nave.rear]){
    glass(f,2.42,2,1.51,3.13,1.78)
    f.box(0,7.3,.062,f.w,.21,.34,dress)
  }
  for(const k of sides){
    const x=k*2.49,h=k===1?1.15:1.52
    nave.front.opening({id:'clerestory-'+k,x,y:6.82-h/2,width:1.24,height:h,kind:'square',lights:2})
    nave.front.box(x,6.95,.103,1.65,.122,.234,dress)
    nave.front.box(k*5.21,5.13,.109,.46,.23,.35,dress)
    for(const f of [chancel.front,chancel.rear]){
      glass(f,k*1.94,2,1.34,2.45,1.38)
      buttress(face(f,k*3.68,0),{width:.54,depth:.56,height:3.29,stages:2})
    }
  }
  glass(chancel.ends[1],0,3,1.46,3.53,2.52)
  porch(nave.front,-2.44,3.01)
  const west=tower(4.96,15.72,10.71)[3]
  glass(west,0,2,1.48,3.69,1.66)
  glass(west,0,1,7.37,1.79,.71)
  g.box(1.61,4.19,3.21,1.74,10.96,1.46,rubble)
  g.block(1.61,3.21,1.74,1.46)
  g.box(1.61,9.59,3.21,1.98,.21,1.88,stoneSlates,0,0,.43)
  graves(g,[[9,8],[10.2,5.7],[13.5,6.3],[17,4.5],[17.6,7],[3.9,-7],[6.9,-7.4]])
  yard([[-25552,1783],[-25544,1774],[-25555,1754],[-25566,1751],[-25584,1755],
    [-25600,1768],[-25583,1800],[-25562,1793],[-25553,1789]])
}

// Broadwell. The low leaded north transept and chapel make one
// straight roof edge, opposite the tile gable. Gabled lucarnes stand
// forward of the spire with struts from the four angle pinnacles.
export function stPeter(){
  const {g,arm,tower}=church('broadwell/ss-peter-and-paul',1199110,-25793.2,2348.12,-.771)
  const nave=arm('nave',7.78,3.76,9.48,7.52,6.91,3.46,tiles)
  const crossing=arm('crossing',16.13,3.76,7.22,7.52,6.91,3.46,tiles)
  const chancel=arm('chancel',25,3.33,10.52,6.66,5.42,3.26,tiles)
  const transept=arm('transept',12.68,6.61,5.7,6.9,6.03,3.81,tiles,-pi/2)
  glass(nave.front,2,3,1.19,4.49,2.64,'panel')
  glass(nave.rear,-1.24,3,.94,5.19,2.87,'panel')
  porch(nave.front,-2.26,3.17,tiles)
  glass(transept.ends[1],0,3,1.64,4.23,2.81)
  for(const f of [crossing.front,crossing.rear])f.box(0,.51,.032,7.22,.15,.163,dress)
  const north=arm('north-chapel',19.55,-3.32,13.82,5.44,5.91,.25,lead)
  north.rear.box(0,6.03,0,14.04,.47,.41,dress)
  for(const k of sides){
    glass(north.rear,k*3.37,3,1.48,3.84,2.4,'panel')
    glass(chancel.front,k*2.23,2,1.56,2.98,1.77)
    buttress(face(chancel.front,k*4.89,0),{width:.58,depth:.74,height:4.52,stages:2})
  }
  glass(north.ends[1],0,3,1.44,3.17,2.28)
  glass(chancel.ends[1],0,3,1.38,4.06,2.56)
  // NHLE 1199125, Taunt CC57/00432 caption. The steps and broken
  // shaft occupy the grass triangle just west of the carriageway.
  // Use the OS cross symbol rather than the rounded listing point.
  const cross=site(0,0,-25765.6,2371.2,.27)
  cross.obstacle(0,0,4.08,4.08)
  cross.cyl(0,-.13,0,2.09,2.31,.81,dress,8)
  cross.cyl(0,.494,0,2.01,2.01,.49,rubble,8)
  cross.cyl(0,.773,0,2.1,2.1,.13,dress,8)
  for(let i=0;i<4;i++){
    const r=1.76-i*.301
    cross.cyl(0,.928+i*.186,0,r-.017,r,.187,dress,8)
  }
  cross.cyl(0,1.84,0,.53,.56,.542,rubble,8)
  cross.cyl(0,2.21,0,.26,.53,.215,dress,8)
  cross.cyl(0,3.04,0,.207,.237,1.5,dress,8)
  const faces=tower(6.08,17.56,11.74)
  spire(g,{y:17.58,height:18.98,radius:3.24})
  for(const [i,f] of faces.entries()){
    if(i!==1)glass(f,0,1,8.14,2.16,.68)
    for(const k of sides){
      f.box(k*2.55,5.02,.103,.63,13.25,.32,dress)
      lancet(f,k*.346,17.83,.281,1.21,true)
    }
    f.box(0,18.56,-.28,1.59,2.13,.61,dress)
    f.gable(0,19.58,-.34,.77,1,1.58,dress,pi/2)
    const pin=face(f,2.7,-.34)
    pin.box(0,18.96,0,.46,2.96,.46,dress)
    spire(pin,{y:20.44,height:1.7,radius:.336,sides:4,crockets:3})
    pin.beam(0,20.04,0,-.898,20.04,-.9,.172,dress)
  }
  graves(g,[[3.7,8],[12.5,10],[19.7,8.1],[6,-6],[8,-6.3],[16,-11],[23,-10]])
  yard([[-25765,2358],[-25785,2356],[-25804,2341],[-25742,2289],[-25735,2301],[-25754,2340],[-25758,2353]])
}

// Langford's central tower. The pilaster strips carry on past the
// roof lines and draw back at the bell level. The narrow west end
// has pinnacles more like stacks than the finials at Broadwell.
export function stMatthew(){
  const {g,arm,tower}=church('langford/st-matthew',1053385,-26089,3972,-.266)
  const nave=arm('nave',-10.56,3.66,14.66,7.32,6.42,4.04)
  const chancel=arm('chancel',8.33,3.37,10.2,6.74,5.89,3.69)
  const faces=tower(6.46,16.32,11.21)
  for(const [i,f] of faces.entries()){
    for(const k of sides){
      f.box(k*2.86,5.43,.12,.68,11.55,.35,dress)
      f.box(k*2.86,13.54,.065,.48,4.65,.29,dress)
      if(!i)glass(f,k*1.42,1,8.47,1.56,.316)
    }
    f.box(0,5.32,.084,.479,11.18,.291,dress)
    for(const y of [6.64,10.95,14.47])f.box(0,y,.155,6.51,.11,.246,dress)
    for(let j=-5;j<=5;j++)f.box(j*.545,15.43,.218,.252,.362,.29,dress)
  }
  g.box(2.4,5.04,-4.11,1.92,12.56,1.81,rubble)
  g.block(2.4,-4.11,1.92,1.81)
  for(const k of sides){
    const aisle=arm(k===1?'south-aisle':'north-aisle',-10.56,k===1?7.06:-3.66,14.66,3.4,4.5,.79)
    const side=k===1?aisle.front:aisle.rear
    glass(aisle.ends[-1],0,1,1.43,2.01,.78)
    side.opening({id:'west',kind:'square',x:k*-5.2,y:2.69,width:1.88,height:1.73,lights:3})
    glass(side,k*3.76,2,1.26,2.61,1.62)
    if(k===1)porch(side,-1.63,3.87)
    else for(const x of [-1.93,2.9]){
      side.box(x,1.32,1.97,.81,4.03,.89,rubble)
      side.obstacle(x,1.97,.81,.89)
      side.beam(x,3.19,2.06,x,4.41,0,.649,dress)
    }
    for(const q of sides)glass(k===1?chancel.front:chancel.rear,2.31*q,1,1.5,3.23,.74)
    const p=face(nave.ends[-1],k*3.41,0)
    p.box(0,3.38,.32,.536,8.96,.73,dress)
    p.box(0,7.81,.32,.726,.166,.83,dress)
  }
  glass(nave.ends[-1],0,3,2.04,4.47,2.36,'panel')
  glass(chancel.ends[1],0,3,1.564,4.36,2.35)
  // NHLE 1367772, beyond the east window. The top oversails
  // the sides of the chest. No inscription can be read from the path.
  const tomb=face(g,19.46,.4)
  tomb.obstacle(0,0,2.31,1.14)
  for(const [y,w,h,d] of [[-.22,2.25,.76,1.14],[.221,2.13,.127,1.01],
    [.532,1.99,.527,.867],[.822,2.08,.087,.943],[.907,2.15,.086,1.02],[1.004,2.22,.113,1.11]])
    tomb.box(0,y,0,w,h,d,dress)
  graves(g,[[-16,10],[-6,10],[-4,12],[5,7],[9,8.4],[18,6],[22,3],[29,-7]])
  yard([[-26032,3951],[-26045,3940],[-26098,3957],[-26124,3970],[-26109,4002],[-26054,3980],[-26029,3968]])
}
