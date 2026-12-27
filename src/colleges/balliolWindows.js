import {costs} from '../core/inspection.js'
import {archPath,section} from '../architecture/profiles.js'
import {constructionForm} from '../architecture/forms.js'
import {line,combine,regions,sample} from '../architecture/geometry/sketch.js'
import {mouldings} from '../architecture/nearby.js'
import {Color} from 'three'
import {loft,revolve} from '../architecture/geometry/surfaces.js'
import {leaf} from '../architecture/ornament/relief.js'
import {site} from '../core/site.js'
import {placed} from '../core/placement.js'
import {facingDepth} from '../core/facade.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {gothicOrder} from '../architecture/gothic/orders.js'
import {piercedTracery,roundel,cuspedHead} from '../architecture/gothic/tracery.js'

const stone='#ceb58e',trim='#e3cda7',edge='#a58b69',glass='#394750'
export const waterhouseOrder=f=>gothicOrder(f,{stone,trim,edge,style:'decorated'})
export const drip=[[0,-.09],[.078,-.09],[.107,-.04],[.165,-.032],[.165,.026],[.039,.09],[0,.09]]

// A pierced plate for the heads whose eyes don't lie in vertical fields.
// All contours are local to the sill, including the small open spandrels.
export function plate(order,f,spec,pattern){
  const {id,x,sill,width,height,rise,lights,bars=0,pitch=.23}=spec
  f.opening({id,x,y:sill+height/2,width,height,rise,lights,bars,kind:'tracery',trim,glass},(_,wall)=>{
    const draw=g=>{
      const {holes,spandrels=[]}=pattern?lace(g,spec,pattern):spec
      piercedTracery(g,{width,height,rise,spring:height-rise,
        holes:[...holes.map(mouth=>({mouth,maxBevel:.022})),...spandrels]},{stone,trim,glass,wall,pitch})
    }
    if(pattern)order.repeat(f,x,sill,0,['plate',width,height,rise,pitch,wall,pattern],draw)
    else draw(placed(f,x,0,0,sill))
  })
  order.label(f,{x,width:width+.26,spring:sill+height-rise,rise:rise+.122,drop:.14})
  f.box(x,sill-.048,.043,width+.37,.114,.258,trim)
}

// Turn the glazing bead back into its own reveal. A low outer fillet
// and a deeper inner roll let the small eyes read separately in shade.
function ring(f,x,y,r,scale=1){
  const points=roundel(x,y,r)
  const rows=[[0,.011],[.004,.063],[.014,.08],[.029,.076],[.036,.039],[.049,.015]]
  loft(f,new Color(trim),rows.map(([d,z])=>points.map(([u,v])=>
    [u+(u-x)*d*scale/r,v+(v-y)*d*scale/r,.012+(z-.012)*scale])),{range:260})
}

// Broad Street, Victorian Web 4f and Street View June 2022. Five circular
// petals touch the central ring. The shaft continues below a solid lintel,
// with a narrow collar halfway down. The centre grille is simplified.
export function flower(order,f,id,x){
  if(costs)f=costs.part(f,id)
  const holes=[roundel(0,2.82,.139)]
  for(let i=0;i<5;i++){
    const a=i*Math.PI*2/5
    const u=.372*Math.sin(a),v=.372*Math.cos(a)
    holes.push(roundel(u,2.82+v,.175))
    ring(f,x+u,3.96+v,.175,.65)
  }
  for(let i=0;i<5;i++){
    const a=(i+.5)*Math.PI*2/5
    holes.push([[-.135,.53],[0,.394],[.135,.53],[0,.55]].map(([u,v])=>
      [u*Math.cos(a)+v*Math.sin(a),2.82+v*Math.cos(a)-u*Math.sin(a)]))
  }
  for(const k of [-1,1]){
    holes.push([[.145,.12],[.145,2.108],[.843,2.108],[.843,.12]].map(([u,y])=>[k*u,y]))
    for(let i=1;i<9;i++)f.box(x+k*.495,1.26+i*.215,-.096,.663,.019,.019,'#292c2b')
    for(const u of [.32,.495,.67])f.box(x+k*u,2.25,-.099,.012,1.94,.014,'#282b2b')
    f.box(x+k*.495,3.348,.042,.692,.102,.116,edge)
    for(let i=0;i<5;i++){
      const u=x+k*(.219+i*.138)
      for(const t of [-1,1])leaf(f,{x:u,y:3.303,z:.096,size:.11,angle:t*.506,lobes:1,veins:false})
    }
  }
  plate(order,f,{id,x,sill:1.14,width:2.24,height:3.72,rise:1.47,lights:2,holes,pitch:0})
  ring(f,x,3.96,.139)
  ring(f,x,3.96,.562,1.42)
  revolve(f,new Color(trim),[[1.24,.163],[1.37,.163],[1.401,.132],[1.427,.145],[1.46,.108],
    [2.15,.102],[2.17,.134],[2.205,.147],[2.23,.121],[2.25,.102],[2.96,.102],
    [2.985,.134],[3.016,.13],[3.034,.107],[3.173,.181],[3.245,.218]],{x,z:.079,steps:16,creases:[4,9,13]})
  for(let i=-3;i<=3;i++){
    const a=i*.429
    leaf(f,{x:x+.112*Math.sin(a),y:3.012,z:.079+.112*Math.cos(a),size:.224,
      angle:-a*.48,width:.45,lobes:2,curl:.36,veins:false,colour:trim})
  }
  f.box(x,3.28,.086,.453,.077,.409,trim)
}

export function balliolFlower(part){
  const frame=site(0,0,364,46,-.216),width=19.73,wall=material('ashlar','#c6af88')
  const model=building(frame,{id:'balliol/waterhouse/west-range',width,depth:10.03,eaves:11.05,wall,period:1911,source:'Victorian Web 4f',inferred:'Profiles and leading'})
  frame.box(0,5,-.41,width,12,.5,wall)
  const f=model.elevation('front',frame,{skin:true,base:-1.72})
  const order=waterhouseOrder(f)
  flower(order,f,part,[-7.725,-3.645,.395][+part.split('-')[1]-1])
  order.finish()
  return facingDepth
}

function lace(g,spec,{lights,eyes,bar=0}){
  const {width,height,rise}=spec
  const draw=mouldings(g,345),colour=new Color(trim)
  const contours=constructionForm('colleges/balliolWindows#balliol-lace',[width,height,rise,lights,eyes,bar],
    ()=>laceContours(spec,lights,eyes,bar))
  for(const [u,w,y,h] of lights){
    const arc=archPath(u,y,w+.038,h+.041,true,10)
    section([[u-w-.038,.115],...arc,[u+w+.038,.115]],
      [[-.029,.012],[-.021,.051],[.008,.062],[.024,.013]],(...p)=>draw(colour,...p))
  }
  for(const [u,y,r] of eyes)ring(g,u,y,r+.013,1.13)
  return contours
}

// Cut the spandrels out of the space left between the outer faces of
// the subsidiary arches and the eyes. Their narrow tips are glass too.
function laceContours(spec,lights,eyes,bar){
  const {width,height,rise}=spec
  const path=loop=>loop.map((p,i)=>line(p,loop[(i+1)%loop.length]))
  const holes=[],spandrels=[],spring=height-rise
  const base=Math.min(...lights.map(l=>l[2]))-.08
  const r=width/2-.128
  let gaps=[path([[-r,base],...archPath(0,spring,r,rise-.164,true,18),[r,base]])]
  for(const [u,w,y,h,cusps] of lights){
    if(bar)holes.push([[u-w,.14],[u-w,bar-.067],[u+w,bar-.067],[u+w,.14]])
    const head=cusps?cuspedHead(u,y,w,h,cusps):archPath(u,y,w,h,true,10)
    holes.push([[u-w,bar?bar+.067:.14],...head,[u+w,bar?bar+.067:.14]])
    const edge=w+.119
    gaps=combine(gaps,[path([[u-edge,base-.1],...archPath(u,y,edge,h+.128,true,10),[u+edge,base-.1]])],'difference')
  }
  for(const [u,y,r,foils] of eyes){
    holes.push(roundel(u,y,r,foils))
    gaps=combine(gaps,[path(roundel(u,y,r+.118))],'difference')
  }
  for(const gap of regions(gaps)){
    if(gap.holes.length)throw Error('Detached eye at '+spec.id)
    const points=sample(gap.outline)
    const area=points.reduce((a,[x,y],i)=>a+x*points.at(i-1)[1]-y*points.at(i-1)[0],0)
    if(Math.abs(area)>.019){
      spandrels.push({mouth:points,maxBevel:0})
    }
  }
  return {holes,spandrels}
}

// POX0090299 (1911). The centre lancet rises between the two lower
// eyes. The paired circles above meet below the crown. Foils inferred.
export function chapelEast(order,f){
  const lights=[-2,-1,0,1,2].map(i=>[i*1.066,.46,i?4.84:5.82,.794,3])
  plate(order,f,{id:'east-window',x:0,sill:3.38,width:5.68,height:9.9,rise:4.95,pitch:.31,lights:5},
    {lights,eyes:[[0,8.407,.58,4],[-1.599,5.736,.384,3],[1.599,5.736,.384,3],[-.96,7.064,.862,6],[.96,7.064,.862,6]]})
}

export function chapelSide(order,f,{id,x,width,lights:n}){
  const pitch=(width-.14)/n
  const lights=Array.from({length:n},(_,i)=>[pitch*(i-(n-1)/2),pitch/2-.067,3.96,.614,3])
  const eyes=n===3?[[-.554,4.968,.414,3],[.554,4.968,.414,3],[0,5.781,.453,4]]:[[0,5.104,.492,5]]
  plate(order,f,{id,x,width,sill:2.92,height:6.52,rise:n===2?1.88:2.34,pitch:.284,lights:n},{lights,eyes})
}

// Landow 3f. The central spear and two lateral eyes stand above a
// single horizontal transom. The pointed lights themselves are plain.
export function hallWindow(order,f,x,id){
  const lights=[-1,0,1].map(i=>[i*1.019,.439,i?4.49:4.884,.726])
  plate(order,f,{id,x,sill:4.83,width:3.24,height:7.02,rise:2.28,pitch:.32,lights:3,bars:1},
    {lights,eyes:[[-.624,5.443,.299,0],[.624,5.443,.299,0],[0,6.012,.317,3]],bar:2.196})
}

export function hallEnd(order,f){
  plate(order,f,{id:'great-window',x:0,sill:5.805,width:6.03,height:8.86,rise:4.08,pitch:.33,lights:4},
    {lights:[-3,-1,1,3].map(i=>[i*.715,.637,4.16,.98,3]),eyes:[[0,6.903,.76,4],[-1.306,5.779,.764,5],[1.306,5.779,.764,5]]})
}
