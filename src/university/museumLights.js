import {facade} from '../core/facade.js'
import {material,reliefColour} from '../architecture/materials.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {glassFaces} from '../architecture/masonry/deepOpening.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {archPath,section} from '../architecture/profiles.js'
import {sides,pi} from '../architecture/range.js'
import {revolve} from '../architecture/geometry/surfaces.js'
import {cuspedHead,roundel} from '../architecture/gothic/tracery.js'
import {carving,blade,flower} from '../architecture/ornament/relief.js'

export const bath=material('ashlar','#d6be98'),trim=material('ashlar','#e1ceaa')
export const marl=material('ashlar','#94775c'),stone=material('ashlar','#c8aa81')
const rose=material('ashlar','#b27965'),grey=material('ashlar','#a9a295')
const glass=reliefColour('#384552'),oak=reliefColour('#453329','wood'),lead=reliefColour('#544b40','lead')
const rim=reliefColour('#b09570','ashlar'),range=1200

export function elevation(model,id,g,width,top,depth=.43,wall=bath){
  const f=model.elevation(id,g,{width,base:-1.2,top,wall})
  f.cut=facade(f,width,top,-1.2,wall,depth)
  return f
}

// Lay the coloured stones on the same stations as the soffit. Carry
// their joints *under* the order, around the step, then up the face.
export function voussoirs(f,path,profile,palette,steps=4){
  const draw=mouldings(f,range),count=profile.length-1
  let n=0
  section(path,profile,(...p)=>{
    const i=Math.floor(n++/count)
    const j=Math.floor(Math.abs(i+.5-(path.length-1)/2)/steps)
    draw(palette[j%palette.length],...p)
  })
}

// Aug 2024 west face. Continuous fillet and deep hollow behind the
// roll. The further of the two quirks disappears on the lesser order.
const hood=[[-.009,-.024],[-.009,.034],[.004,.047],[.012,.047],[.012,.041],[.019,.041],
  [.019,.05],[.042,.073],[.055,.078],[.068,.075],[.079,.066],[.084,.054],
  [.084,.038],[.107,.021],[.122,.018],[.135,.021],[.147,.031],[.151,.049],
  [.151,.064],[.158,.064],[.158,.059],[.164,.059],[.164,.064],[.185,.064],[.203,.032],[.203,-.009]]

// The panel's limits are also the exact dimensions of the rectangular
// cut. The inset bead follows the actual inside of each cusp.
function plate(f,r,h,holes,depth=.309){
  const draw=mouldings(f,range),trace=stoneTrace(draw),glaze=stoneTrace(glassFaces(f,range))
  trace.plane(bath,0,[[-r,0],[-r,h],[r,h],[r,0]],holes)
  for(const mouth of holes){
    const check=insetContour(mouth,.062)
    const path=t=>mouth.map(([x,y],i)=>[x+t*(check[i][0]-x),y+t*(check[i][1]-y)])
    let last=mouth,z=0
    for(const [t,d,c] of [[.47,-.032,trim],[.47,-.048,trim],[.38,-.055,stone],[.38,-.061,stone],
      [.76,-.09,bath],[.76,-depth+.04,stone],[.88,-depth+.027,oak],[.88,-depth+.015,oak],[1,-depth,lead]]){
      const next=path(t)
      trace.bevel(c,last,z,next,d)
      last=next
      z=d
    }
    glaze.plane(glass,z,last)
  }
}

function bar(f,p,width,z=-.307){
  const draw=mouldings(f,380),w=width/2
  section(p,[[-w,z],[-w,z+.019],[.005-w,z+.025],[w-.005,z+.025],[w,z+.019],[w,z]],
    (...pts)=>draw(oak,...pts))
}

function glazing(f,x,r,spring,rows){
  const top=spring-.125
  bar(f,[[x,.048],[x,top]],.043)
  for(let i=0;i<=rows;i++){
    const y=.079+(top-.079)*i/rows
    bar(f,[[x-r+.041,y],[x+r-.041,y]],i===rows||!i?.069:i*2===rows&&rows>4?.077:.019,-.303)
  }
}

function foil(f,y,r,n){
  const draw=mouldings(f,560),path=roundel(0,y,r)
  for(const [a,b] of [[.993,1.052],[1.052,1.105]]){
    const ring=t=>path.map(([x,v])=>[x*t,y+(v-y)*t])
    stoneTrace(draw).bevel(trim,ring(a),a<1?.002:.037,ring(b),b<1.1?.037:.001)
  }
  for(let j=0;j<n;j++){
    const a=2*pi*j/n
    bar(f,[[0,y],[-r*.91*Math.sin(a),y+r*.91*Math.cos(a)]],.028)
  }
}

// Four uncarved shafts on a pair at ground level. Above, one shared
// centre shaft and two outer ones of red stone. Rings turn into the
// neck of each capital. Carved and plain blocks survive side by side.
function support(g,x,y,spring,colour,scale=1){
  const z=-.012,k=scale
  const height=spring-y
  const piece=(rows,c,base=y)=>revolve(g,c,rows.map(([a,r])=>[base+a*k,r*k]),{x,z,steps:20,range:640})
  piece([[0,.121],[.062,.121],[.071,.11],[.074,.11],[.078,.121],[.094,.121],[.111,.099],
    [.118,.089],[.124,.096],[.133,.1],[.143,.097],[.154,.084],[.164,.084]],trim)
  piece([[.16,.082],[height/k-.235,.082]],colour)
  piece([[-.235,.083],[-.232,.09],[-.225,.094],[-.216,.094],[-.208,.088],
    [-.204,.088],[-.198,.098],[-.175,.098],[-.12,.121],[-.081,.145]],stone,spring)
  const cap=carving(g,{x,y:spring,z,size:k,colour:trim,range:640})
  cap.block(0,-.052,-.14,.317,.062,.286,.009)
  cap.block(0,-.014,-.155,.34,.026,.31,.005)
}

function foliage(f,x,y,size,count,angle=0){
  const g=carving(f,{x,y,z:.068,size,angle,colour:trim,range:230})
  for(let i=0;i<count;i++)blade(g.child((i-(count-1)/2)*.315,-.08,0,.69,.5*(1-i)),
    {width:.65,lobes:2,veins:false,curl:.22})
}

// O'Shea and Whelan. The surviving individual species and beasts are
// not repeated as identifications. Follow where the carving starts
// and where the stone was left square for a later hand.
export function carvedBand(f,path,width,n){
  const g=carving(f,{colour:trim,range:210}),last=path.length-1
  for(let i=0;i<n;i++){
    const u=(i+.5)/n*last,j=Math.floor(u)
    const [a,b]=path[j],[c,d]=path[j+1]
    const angle=Math.atan2(d-b,c-a),x=a+(c-a)*(u-j),y=b+(d-b)*(u-j)
    const s=g.child(x,y,.058,width,angle-pi/2)
    s.tube([[-.13,-.64,0],[.07,-.22,.075],[.12,.18,.066],[-.13,.64,0]],.067,{steps:5})
    blade(s.child(.074,-.41,.036,.86,i%2?.49:-.52),{width:.68,curl:.16,lobes:2,veins:false})
  }
}

function lancets(f,{r,spring,rise,offset,carved,shaft=grey,rows=3,cusps=true}){
  const heads=[],holes=[],rim=r+.052
  for(const x of offset?[-offset,offset]:[0]){
    const head=cusps?cuspedHead(x,spring,r,rise):archPath(x,spring,r,rise,true)
    holes.push([[x-r,.03],...head,[x+r,.03]])
    heads.push(archPath(x,spring,rim,rise+.071,true,18))
    glazing(f,x,r,spring,rows)
    for(const k of sides){
      const u=x+k*(r+.065)
      support(f,u,0,spring,shaft)
      if(carved){
        foliage(f,u,spring-.214,.176,3)
        const p=x*k<0&&offset?.033:.089
        carvedBand(f,[[u+k*p,.117],[u+k*p,spring-.154]],.128,Math.round((spring-.27)/.144))
      }
    }
  }
  plate(f,r+.106+offset,spring+rise+.098,holes)
  const draw=mouldings(f,range)
  for(const [j,p] of heads.entries()){
    const join=offset?hood.map(([d,z])=>[d*.928,z]):hood
    section(p,join,(...pts)=>draw(trim,...pts))
    if(carved){
      const x=offset?(j?offset:-offset):0
      const label=archPath(x,spring,r+.292,rise+.317,true)
      const half=offset?label.filter(([u])=>j?u>.053:u<-.053):label
      carvedBand(f,half,.139,16)
    }
  }
  if(offset){
    const g=carving(f,{colour:stone,range:560})
    g.block(0,spring/2,-.109,.124,spring,.197,.008)
    g.block(0,spring-.047,-.108,.518,.088,.239,.009)
  }
}

// Taller lights have no trefoil under the arch. Five lobes cut right
// through the plate between them, in both the pairs and tower triple.
function gallery(f,{r,offset,spring,rise,eye,outer,height,triple=false,carved,rows=3}){
  const [y,R]=eye,xs=triple?[-offset,0,offset]:[-offset,offset]
  const holes=xs.map(x=>[[x-r,.04],...archPath(x,spring,r,rise,true),[x+r,.04]])
  holes.push(roundel(0,y,R,5))
  plate(f,outer,height,holes)
  foil(f,y,R*1.03,5)
  const draw=mouldings(f,range)
  for(const x of xs){
    glazing(f,x,r,spring,rows)
    section(archPath(x,spring,r,rise,true),[[0,.001],[.021,.036],[.036,.036],[.042,.028],[.054,.022],[.064,-.002]],
      (...pts)=>draw(trim,...pts))
  }
  const arc=archPath(0,spring,outer,height-spring,true,44)
  section(arc,hood,(...p)=>draw(trim,...p))
  voussoirs(f,arc,[[.207,-.005],[.211,.006],[.392,.006],[.395,-.008]],[marl,bath])
  for(let i=0;i<=xs.length;i++){
    const u=i===0?xs[0]-r-.082:i===xs.length?xs.at(-1)+r+.082:(xs[i-1]+xs[i])/2
    support(f,u,0,spring,triple?grey:rose,1.18)
    if(carved||triple)foliage(f,u,spring-.237,.203,3)
  }
  if(carved){
    carvedBand(f,archPath(0,spring,outer+.106,height-spring+.123,true),.16,34)
    for(const k of sides)carvedBand(f,[[k*(outer+.126),.11],[k*(outer+.126),spring-.01]],.16,14)
  }
}

export const lower={r:.536,spring:2.303,rise:.763,offset:.793}
export const upper={r:.551,offset:.693,spring:2.232,rise:.705,eye:[3.219,.531],outer:1.442,height:4.411}
export function windows(f){
  const groups=new Map()
  function place(id,x,sill,spec){
    const {spring,rise,offset,r,outer,height}=spec
    const w=2*(outer??(r+.106+offset)),h=height??(spring+rise+.098)
    f.opening({id,x,y:sill+h/2,width:w,height:h,kind:outer?'tracery':'pointed',rise:h-spring,
      lights:spec.triple?3:offset?2:1,bars:0,rows:spec.rows??3},()=>{
      if(!groups.has(spec))groups.set(spec,[])
      groups.get(spec).push({x,y:sill})
    })
  }
  function finish(){
    for(const [spec,mounts] of groups)
      repeatRelief(f,mounts,g=>(spec.outer?gallery:lancets)(g,spec))
  }
  return {place,finish}
}

export function eyeLight(f,id,x,y,r,foils){
  f.opening({id,kind:'tracery',x,y,width:r*2.32,height:r*2.32,lights:1,bars:0,rise:r},()=>{
    repeatRelief(f,[{x,y:y-r*1.16}],g=>{
      plate(g,r*1.16,r*2.32,[roundel(0,r*1.16,r,foils)])
      foil(g,r*1.16,r*1.032,foils)
    })
  })
}

export function patera(f,x,y,r){
  const g=carving(f,{x,y,z:-.003,colour:rim,range:380})
  const shape=roundel(0,0,r,4,0)
  g.slab(shape,0,.078,.017)
  g.tint(trim).slab(insetContour(shape,.037),.074,.043,.009)
}

export function rosettes(f,path,width,count,z){
  const groups=[[],[]],last=path.length-1
  for(let i=0;i<count;i++){
    const u=(i+.5)/count*last,j=Math.floor(u)
    const [x,y]=path[j],[a,b]=path[j+1]
    groups[i%2].push({x:x+(a-x)*(u-j),y:y+(b-y)*(u-j),z})
  }
  groups.forEach((group,i)=>repeatRelief(f,group,
    g=>flower(carving(g,{colour:trim,range:220,size:width}),i?6:8)))
}
