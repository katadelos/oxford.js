import {placed,retain} from '../core/placement.js'
import {material} from '../architecture/materials.js'
import {archPath,section} from '../architecture/profiles.js'
import {mouldings} from '../architecture/nearby.js'
import {profile} from '../architecture/geometry/moulding.js'
import {stockSection,stockLoft} from '../architecture/geometry/stock.js'
import {cap,loft} from '../architecture/geometry/surfaces.js'
import {airBrick} from '../architecture/masonry/terraceMasonry.js'
import {brickArch,porch,porchRoof} from './stHughsVillaPorch.js'

// Wright & Wright, 17 Norham Gardens, pp.25–26 (street photographs and
// Codd's plans), pp.31–32 (north elevation, levels relative to 59.98 m).
// The four horizontal panes in the two tall lights are replacements.
// Take the old single division from p26. The service glazing, colours
// and the sections through the stonework are estimates.
const sides=[-1,1]
const cream=material('paint','#e5decb'),iron=material('iron','#413f3b')
const lintel=stockSection('norham-window-head',[
  [-.5,-.5],[.16,-.5],[.327,-.306],[.396,-.306],[.408,-.348],[.481,-.348],
  [.5,-.321],[.5,.41],[.467,.454],[.119,.5],[-.5,.5]
])
// A pitched return at the opening, a 4 mm quirk inside the outer face.
// Carry the bed back to the full depth of the wall cut. The short jamb
// stones in the 1894 range have a narrower tail than the villa stones.
function jamb(k,name,w){
  const corners=[[0,-.16],[0,-.023],[.032,.013],[.047,.013],[.05,.009],[.054,.009],
    [.057,.014],[.057,.033],[.062,.038],[w-.005,.038],[w,.033],[w,-.16]]
  return stockLoft('norham-'+name+'-'+k,[-.5,.5].map(y=>corners.map(([x,z])=>[
    k*(x/w-.5),y,(z+.061)/.198])))
}
const stones=sides.map(k=>[.142,.218,.18].map((w,i)=>({w,paint:jamb(k,'quoin-'+i,w)})))
const shoulders=sides.map(k=>stockLoft('norham-splayed-head-'+k,[-.5,.37,.5].map(z=>{
  const d=z===.5?.065:0
  return [[-.5,.5],[.5,.5],[.5,.242+d],[.012-d,-.5],[-.5,-.5]].map(([x,y])=>[-k*x,y,z])
}))(cream))
function dress(f,stone,x,base,head,width,count,short=false){
  const h=(head-base)/count,p=retain(f,'stone-reveals',380)
  f.abut(f,{x,width:width+.284,base:base-.087,top:head+.117})
  for(const [j,k] of sides.entries()){
    // Leave a strip of the bed visible between successive stones.
    const edge=x+k*width/2
    f.cut(edge+k*.021,(head+base)/2,.042,head-base)
    p.box(edge+k*.061,(head+base)/2,-.094,.12,head-base,.132,stone)
    for(let i=0;i<count;i++){
      const {w,paint}=stones[j][i%2?0:short?2:1]
      p.box(edge+k*w/2,head-(i+.5)*h,-.061,w,h-.006,.198,paint(stone))
    }
    // Shoulder where the outer lining runs into the head.
    p.box(edge-k*.038,head-.12,-.041,.074,.19,.038,shoulders[j])
  }
}

function light(f,stone,id,x,y,width,height,count,{lights=1,short=false,flat=false,use}={}){
  const head=y+height/2,h=flat?.117:.184
  f.opening({id,x,y,width,height,kind:'sash',lights,rows:2,sill:stone,trim:cream,
    chamber:use&&{station:f.survey(x,0),use}})
  f.box(x,head+h/2,-.049,width+(flat?.27:.366),h,.208,lintel(stone))
  if(count)dress(f,stone,x,y-height/2,head,width,count,short)
}

// Small lancet beside the service entrance. The older stair light
// retains its segmental brick head above the later square infill on p32.
// Restore the full height here. The division of the two surviving
// lower panes suggests a narrow bar running up to the curved head.
function arched(f,{red,stone,band},id,x,base,width,head,rise,pointed){
  const spring=head-rise,y=(head+base)/2,r=width/2
  f.opening({id,x,y,width,height:head-base,kind:pointed?'pointed':'segmental',
    rise,lights:1,bars:0,rows:2,trim:stone,sill:stone,
    chamber:{station:f.survey(x,0),use:'landing'}})
  const draw=mouldings(f,640)
  const curve=archPath(x,spring,r,rise,pointed)
  f.abut(f,{x,width:width+.28,base,top:head+.14})
  if(pointed){
    const facing=[[.038,-.013],[.049,.018],[.064,.021],[.07,.028],[.132,.028],[.14,.018],[.14,0]]
    section(curve,facing,(...v)=>draw(stone,...v),v=>cap(draw,stone,v))
    // The string crosses the lancet just below its apex. Scribe
    // the last brick on each side to the sloping face of the stone.
    const left=[]
    section(curve,facing.slice(-3,-1),a=>{if(a[0]<x)left.push(a)})
    for(const k of sides){
      const row=band.stockShape.rings[0].map(([,v,d])=>[x+k*(r+.14),2.52+v*.115,-.004+d*.08])
      const end=row.map(([,y,z])=>{
        const i=left.findIndex(([,v])=>v>=y)
        const [u,b]=left[i-1],[U,B]=left[i]
        return [x+k*(x-u-(U-u)*(y-b)/(B-b)),y,Math.min(.027,z)]
      })
      loft(f,red,[row,end],{smooth:false})
    }
  }else brickArch(draw,curve,.034,.211,.025,red)
  const jambs=[[x-r,base],...curve,[x+r,base]]
  section(jambs,[[-.099,-.127],[-.09,-.109],[-.09,-.096],[-.087,-.092],
    [-.067,-.092],[-.063,-.095],[-.059,-.109]],(...v)=>draw(cream,...v))
  const p=retain(f,'arched-light',380)
  for(const k of sides){
    const n=pointed?5:7,h=(spring-base)/n,u=x+k*r
    for(let i=0;i<n;i++){
      const w=i%2?.123:.17
      p.box(u+k*(w+.043)/2,base+(i+.5)*h,.003,w-.043,h-.005,.046,stone)
    }
  }
  const rail=pointed?1.814:3.856
  p.box(x,rail,-.094,width-.14,.055,.049,cream)
  p.box(x,rail-.021,-.065,width-.146,.014,.022,cream)
  if(!pointed){
    p.box(x,base+(head-base)/2,-.11,.031,head-base-.144,.043,cream)
    for(const k of sides)p.box(x+k*.019,y,-.118,.008,head-base-.164,.013,cream)
  }
}

function bands(f,band,levels,height){
  for(const y of levels)f.course({y,z:-.004,height,depth:.08,material:band})
}

// The p32 stone cornice and six corbels are confined to the broad
// gable. Resolve the underside before turning the throat at either end.
const bracket=stockSection('norham-cornice-bracket',[
  [-.5,-.5],[-.014,-.5],[.025,-.475],[.025,-.399],[-.004,-.38],[.016,-.35],
  [.102,-.294],[.18,-.233],[.231,-.145],[.268,-.037],[.374,.04],[.405,.04],
  [.405,.134],[.46,.18],[.50,.193],[.50,.5],[-.5,.5]
])
function cornice(f,stone){
  const p=retain(f,'cornice',380)
  // Leave the narrow passage between the return and the valley pipe.
  for(const side of sides)for(const u of [.742,1.28,1.8])
    p.box(1.92+side*u,6.259,.106,.125,.348,.321,bracket(stone))
  const bed=profile(-.026,-.178).projection(.157).fillet(.042).cavetto(.086,.071)
    .projection(.029).fillet(.021).projection(.02).drip(.018,.012).projection(.029)
    .line(.006,.006).fillet(.104).weather(.248,.046).points
  f.moulding({y:6.609,from:-.247,to:4.087,profile:bed,returns:[.324,.324],colour:stone})
}

const brace=stockSection('norham-service-brace',[
  [-.5,-.5],[-.071,-.5],[-.012,-.45],[.009,-.21],[.055,-.033],[.119,.104],
  [.211,.214],[.318,.284],[.453,.328],[.5,.392],[.5,.5],[-.5,.5]
])
const post=stockLoft('norham-canopy-post',[-.5,-.396,-.38,.354,.37,.5].map(y=>{
  const d=y===-.38||y===.354?.119:.019
  return sides.flatMap(k=>[[k*.5,y,k*(.5-d)],[k*(.5-d),y,k*.5],
    [-k*(.5-d),y,k*.5],[-k*.5,y,k*(.5-d)]])
}))
const step=stockSection('norham-service-slab',[
  [-.5,-.5],[.377,-.5],[.39,-.407],[.415,-.407],[.425,-.5],
  [.48,-.5],[.5,-.424],[.5,.336],[.483,.403],[-.28,.5],[-.5,.5]
])
function service(f,detail){
  const {stone}=detail,x=-2.45
  f.door({id:'service',x,width:1.13,sill:.12,height:1.97,trim:cream.tint,paint:'#4e4437'})
  const p=placed(f,x,0,0,0),oak=material('paint','#756956')
  p.box(0,.044,.24,2.035,.142,.487,step(stone))
  p.box(0,-.219,.224,1.987,.393,.446,stone)
  // The north elevation shows the paired responds. Braced timber and
  // a boarded soffit are choices for the indistinct work under the roof.
  const support=retain(p,'canopy',380)
  for(const k of sides){
    const u=k*.796
    support.box(u,1.211,.074,.168,2.018,.193,post(oak))
    support.box(u,.202,.089,.21,.183,.218,step(stone))
    support.box(u,2.206,.385,.158,.128,.77,oak)
    support.box(u,1.877,.322,.106,.529,.624,brace(oak))
    support.cyl(u,.346,.178,.013,.017,.023,iron,8,0,Math.PI/2)
    for(const [y,z] of [[1.714,.1],[2.203,.53]])
      support.cyl(u+k*.08,y,z,.013,.017,.023,iron,8,Math.PI/2)
    const angle=Math.atan2(1.12,1.04)
    for(let i=0;i<10;i++){
      const t=(i+.5)/10
      support.box(k*(1.04*t-.059),3.26-1.12*t-.056,.407,.151,.021,.814,oak,0,-k*angle)
    }
  }
  support.box(0,2.207,.704,1.632,.113,.131,oak)
  porchRoof(placed(p,0,.741,0,0),2.08,.741,2.14,1.12,detail,true)
  // The 2.52 m string dies into the *slope* of the canopy.
  f.abut(p,{width:1.302,base:0,top:3.26})
}

export function villaFront(p,villa,extension,detail){
  const {stone,band}=detail
  const f=villa.elevation('front',placed(p,-5.9,-5.9,Math.PI,0),{width:16.8,top:9.43,skin:true})
  // P25 plan, read from the street. The upper pair fit under one
  // short eaves run. The larger room windows rise into their own gables.
  // Codd fixes the room uses. Contents and use by the college in 1903 inferred.
  for(const [id,x,base,use] of [['study',-6.21,7.30,'college'],['morning',5.06,7.43,'sitting']]){
    light(f,stone,id+'-cellar',x,1.22,1,1.58,0,{lights:2,flat:true})
    light(f,stone,id,x,4.395,1.23,2.75,9,{use})
    light(f,stone,id+'-bedroom',x,(base+9.43)/2,1.04,9.43-base,7,{use:'chamber'})
  }
  light(f,stone,'hall-cellar',-1.16,1.30,.83,1.62,0,{lights:2,flat:true})
  light(f,stone,'wc',-3.05,4.835,.79,1.91,7)
  light(f,stone,'stair',-1.29,5.375,.79,1.59,5,{use:'landing'})
  light(f,stone,'upper-wc',-3.05,8.495,.79,1.77,5,{flat:true})
  light(f,stone,'landing',-1.67,8.495,.79,1.77,5,{flat:true,use:'landing'})
  airBrick(f,-3.475,.317)
  porch(villa,f,detail)
  bands(f,band,[2.52,6.64],.134)

  const e=extension.elevation('twins',placed(p,9.88,-5.9,Math.PI,0),{width:8.84,top:10.30,skin:true})
  for(const [id,x] of [['east',-2.45],['west',1.92]]){
    light(e,stone,id+'-lower',x,4.885,.94,2.29,7,{short:true})
    light(e,stone,id+'-upper',x,8.325,.94,2.15,7,{short:true})
  }
  service(e,detail)
  light(e,stone,'scullery',2.99,1.65,1,1.83,5,{short:true,use:'kitchen'})
  arched(e,detail,'service-lancet',.92,.70,.72,2.55,.384,true)
  cornice(e,stone)
  // 1876 stair, 1883 alteration. Staggered landing sills beneath
  // the short, level pair immediately under the raised gutter.
  const link=extension.elevation('front',placed(p,3.98,-5.9,Math.PI,0),{width:2.96,top:10.99,skin:true})
  light(link,stone,'stair-base',.72,1.145,.85,1.31,5,{lights:2,short:true,use:'landing'})
  arched(link,detail,'stair-arch',.72,2.98,.94,5.69,.296,false)
  light(link,stone,'half-landing',-.72,6.735,.96,1.85,0,{flat:true,use:'landing'})
  light(link,stone,'stair-upper',.72,7.655,.94,1.85,0,{flat:true,use:'landing'})
  for(const [id,x] of [['east',-.72],['west',.72]])light(link,stone,'attic-'+id,x,10.20,.73,1.34,5,{short:true,flat:true})
  for(const face of [e,link])bands(face,band,[2.52,6.64,9.92],.115)
}
