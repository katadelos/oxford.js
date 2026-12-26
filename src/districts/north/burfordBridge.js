import {Color} from 'three'
import {building} from '../../architecture/building.js'
import {stoneBridge} from '../../architecture/stoneBridge.js'
import {material} from '../../architecture/materials.js'
import {loft,samples} from '../../architecture/geometry/surfaces.js'
import {course} from '../../architecture/geometry/moulding.js'
import {burfordMill} from './burfordBridgeMill.js'
import {site} from '../../core/site.js'
import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'
import {path} from '../../landscape/cover.js'
import {face,sides,pi,groundLevel} from '../../architecture/range.js'

// OS SP2512, benchmark 339.8 ft on parapet. Oxon HER MOX7125 and
// Taunt HT00959 catalogue. Four unequal segmental arches and pointed
// cutwaters. Omit the post-war balustrade. Springing and ring sizes
// inferred. EA 1 m DSM gives the crown at 102.86 m OD.
const stone='#b6a482',ashlar='#cdbb9d',oak='#665038'
const bridges=[
  [-25822.4,-6010,-25815.6,-5975,5.51,38.86],
  [-25971.7,-5968,-25971.1,-5951,1.39,37.29],
  [-25785.8,-6007.5,-25784.1,-6020.6,1.56,37.14],
  [-25758.1,-6003.5,-25757.8,-5986.5,1.54,36.98],
  [-25719.6,-6030.1,-25726,-6035.9,1.38,36.98],
  [-25644,-5760.7,-25619,-5770.4,1.77,36.81]
].map(([a,b,A,B,w,top],i)=>{
  const length=Math.hypot(A-a,B-b),half=length/2
  const left=heightAt(...world(a,b))+.059,right=heightAt(...world(A,B))+.059
  // The leat joins the river obliquely at the mill F.B. The stone
  // landings must carry both ends clear of the water at the fork.
  const landing=i===4?1.62:0
  const bank=k=>heightAt(...world((a+A)/2+k*(half+landing)*(A-a)/length,
    (b+B)/2+k*(half+landing)*(B-b)/length))+.059
  const approach=landing&&bank(-1),exit=landing&&bank(1)
  function y(x){
    if(landing&&Math.abs(x)>half){
      const end=x<0?left:right
      return end+((x<0?approach:exit)-end)*(Math.abs(x)-half)/landing
    }
    const t=Math.abs(x)/half
    return top+((x<0?left:right)-top)*(i?Math.max(0,t*2-1):t**1.72)
  }
  return {a:(a+A)/2,b:(b+B)/2,c:(A-a)/length,s:(B-b)/length,half,y,w,landing}
})

export function burfordDeck(a,b){
  if(a< -25974||a> -25616||b< -6038||b> -5757)return null
  for(const p of bridges){
    const u=a-p.a,v=b-p.b,x=u*p.c+v*p.s
    if(Math.abs(x)<=p.half+p.landing&&Math.abs(v*p.c-u*p.s)<=p.w/2)return p.y(x)
  }
  return null
}

const spandrel=material('weatheredAshlar',stone),rubble=material('rubble','#ae9b7c')
const ring=['#b9a78d','#c8b493','#bcae92','#c2b192']
const cap=new Color(ashlar),slate=new Color('#9a876e')
const coping=[[-.252,0],[-.252,.099],[-.175,.17],[.168,.17],[.252,.099],[.252,0]]

// Three chamfered inner orders (MOX7125). Use the same chord stations
// as the outer voussoirs and continue each arris to the opposite bank.
function chamfer(f,{x,span,spring,rise,stones},width){
  const half=span/2,radius=(half*half+rise*rise)/(2*rise)
  const a=Math.atan2(half,radius-rise),y=spring+rise-radius
  const rings=samples(stones,t=>{
    const u=(2*t-1)*a
    return [[-width,.014],[-width,-.047],[.123-width,-.167],
      [width-.123,-.167],[width,-.047],[width,.014]].map(([z,d])=>
      [x+Math.sin(u)*(radius+d),y+Math.cos(u)*(radius+d),z])
  })
  loft(f,slate,rings,{closed:false,smooth:false,range:430})
}

// Enter the splay on the same tangent as the last stone of the deck.
// The western coping runs out onto both approaches. East of the north
// mouth leave the turn into the mill clear (POX0063331, POX0063341).
function approach(f,x,z,h,end,d){
  const foot=groundLevel(f,end,d),dx=end-x,dz=d-z,length=Math.hypot(dx,dz)
  const g=face(f,(x+end)/2,(z+d)/2,-Math.atan2(dz,dx))
  const n=5
  for(let i=0;i<n;i++){
    const t=(i+.5)/n,y=h+(foot-.26-h)*t
    g.box(length*(t-.5),y-.012,0,length/n+.016,2.067,.394,rubble,0,Math.atan((foot-.26-h)/length))
  }
  g.obstacle(0,0,length,.414)
  course(f,cap,[[x,h+1.014,z],[end,foot+.754,d]],coping,{range:620})
}

function windrushBridge(f,half,y,w){
  const width=w-.191,base=34.36-f.height,spring=36.02-f.height
  const upstream=face(f,0,w/2)
  const model=building(upstream,{id:'burford/bridge',period:'1913',
    source:'OS SP2512 BM 339.8, HER MOX7125, Taunt POX0117570 (1890), POX0063338',
    width:2*half,depth:w,base,eaves:y(0)+1.2,wall:spandrel})
  const arches=[[-8.76,4.24,1.058,17],[-3.15,5.12,1.39,21],[3.17,5.16,1.42,21],[8.86,4.08,1.03,17]]
    .map(([x,span,rise,stones])=>({x,span,spring,rise,stones}))
  stoneBridge(f,{length:2*half,width,base,bed:x=>y(x)-.18,
    wall:spandrel,arches,ringWidth:.262,dress:ring})
  for(const arch of arches.slice(0,3))chamfer(f,arch,width/2-.203)

  const stations=samples(36,t=>half*(2*t-1))
  for(const [j,x] of stations.slice(1).entries()){
    const u=stations[j],h=y(x),low=y(u)
    f.box((x+u)/2,(low+h)/2-.117,0,Math.hypot(x-u,h-low)+.004,.234,w,
      '#a5957c',0,Math.atan2(h-low,x-u))
  }
  for(const k of sides){
    const side=model.elevation(k>0?'upstream':'downstream',k>0?upstream:face(f,0,-w/2,pi))
    for(const [i,a] of arches.entries()){
      side.part('arch-'+(i+1),{kind:'arch',x:a.x*k,y:spring+a.rise/2,width:a.span,height:a.rise})
    }
    // Wrap the weathered cap round the heads of the breakwaters.
    // Five refuges as shown on SP2512. Stop the straight walls exactly
    // at the back arris rather than setting out in whole coping lengths.
    const z=k*(w/2-.184),points=[[-half,y(-half),z]]
    for(const x of [-11.92,-5.96,0,5.96,11.92]){
      const tip=z+k*1.016,h=y(x)
      const ring=(height,d)=>[[x-1.021-d,height,z],[x,height,tip+k*d],
        [x+1.021+d,height,z],[x,height,z-k]]
      loft(f,new Color(stone),[ring(base,0),ring(h-.21,0)],{smooth:false,range:1350})
      loft(f,cap,[ring(h-.223,0),ring(h-.154,.113),ring(h-.041,.113),ring(h-.014,.072)],
        {smooth:false,range:840,caps:true})
      points.push([x-1.018,y(x-1.018),z],[x,h,tip],[x+1.018,y(x+1.018),z])
    }
    points.push([half,y(half),z])
    const line=[]
    for(const [j,p] of points.entries()){
      if(j){
        const [a,h,b]=points[j-1]
        if(p[2]===b)for(const t of stations)if(t>a+.22&&t<p[0]-.22)line.push([t,y(t),z])
      }
      line.push(p)
    }
    course(f,new Color('#bba786'),line,[[-.194,-.198],[-.194,1.027],[.194,1.027],[.194,-.198]],
      {range:1550})
    course(f,cap,line.map(([x,h,z])=>[x,h+1.013,z]),coping,{range:1180})
    course(f,slate,line,[[-.228,-.253],[.242,-.253],[.281,-.178],[.281,-.086],[.209,-.031],[-.228,-.031]],
      {range:900})
    f.obstacle(0,z,2*half,.389)
    approach(f,half,z,y(half),half+5.136,k*4.253)
    if(k>0)approach(f,-half,z,y(-half),-half-8.113,3.642)
  }
}

// F.B. on SP2512. Planking, trestle spacing and strapped rails inferred.
// Align each board with the same three gradients that the walker uses.
function footbridge(f,half,y,w){
  const s=half/2
  for(const [a,b] of [[-half,-s],[-s,s],[s,half]]){
    const n=Math.ceil((b-a)/.235),dx=(b-a)/n,angle=Math.atan2(y(b)-y(a),b-a)
    for(let j=0;j<n;j++){
      const x=a+(j+.5)*dx
      f.box(x,y(x)-.066,0,dx/Math.cos(angle)-.008,.132,w,j%4?'#927a59':'#89765e',0,angle)
    }
  }
  for(const k of sides){
    const z=k*(w/2-.064)
    for(let i=-4;i<=4;i++){
      const x=i*half/4,X=x+half/4
      f.box(x,y(x)+.382,z,.111,1.381,.111,oak)
      if(i===4)continue
      for(const h of [-.221,.51,1.033])f.beam(x,y(x)+h,z,X,y(X)+h,z,h<0?.21:.079,oak)
    }
    for(const j of sides){
      const x=j*s*.78
      f.box(x,y(x)-1.45,z*.83,.227,2.61,.216,oak)
      for(const dir of sides)f.beam(x,y(x)-1.111,z*.83,x+dir*.911,y(x)-.203,z,.152,oak)
      f.box(x,y(x)-.438,z*.83,.24,.11,.234,'#403d35')
    }
    f.obstacle(0,z,2*half,.111)
  }
  for(const k of sides){
    const x=k*(half-.215)
    f.box(x,y(x)-.866,0,.62,1.423,w+.204,rubble)
    f.box(x,y(x)-.213,0,.636,.17,w+.25,ashlar)
  }
}

export function burfordBridges(){
  bridges.forEach(({a,b,c,s,half,y,w,landing},i)=>{
    const f=site(0,0,a,b,Math.atan2(s,c))
    const build=i?footbridge:windrushBridge
    build(f,half,x=>y(x)-f.height,w)
    if(landing)for(const k of sides){
      const x=k*(half+landing/2),dy=y(k*(half+landing))-y(k*half)
      f.box(x,y(x)-f.height-.076,0,Math.hypot(landing,dy),.152,w+.17,ashlar,0,k*Math.atan2(dy,landing))
      f.box(x,y(x)-f.height-.86,0,landing,1.49,w+.076,rubble)
    }
  })
  // Turn on the bank, clear of the first rail at each end.
  path([[-25822.4,-6010],[-25805,-6017.8],[-25798,-6018],[-25790,-6022],
    [-25783.94,-6021.9],[-25784.1,-6020.6]],1.31)
  path([[-25785.8,-6007.5],[-25785.95,-6006.3],[-25771,-6007.2],
    [-25758.14,-6004.9],[-25758.1,-6003.5]],1.34)
  path([[-25757.8,-5986.5],[-25761,-5966],[-25767,-5946]],1.28)
  path([[-25971.1,-5951],[-25974,-5921],[-25964,-5901]],1.39)
  burfordMill(bridges[4])
}
