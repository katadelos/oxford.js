import * as T from 'three'
import {site} from '../../core/site.js'
import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'
import {path} from '../../landscape/cover.js'
import {face,arch,sides,trim,pi} from '../central/highSouthStone.js'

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
  function y(x){
    const t=Math.abs(x)/half
    return top+((x<0?left:right)-top)*(i?Math.max(0,t*2-1):t**1.72)
  }
  return {a:(a+A)/2,b:(b+B)/2,c:(A-a)/length,s:(B-b)/length,half,y,w}
})

export function burfordDeck(a,b){
  if(a< -25974||a> -25616||b< -6038||b> -5757)return null
  for(const p of bridges){
    const u=a-p.a,v=b-p.b,x=u*p.c+v*p.s
    if(Math.abs(x)<=p.half&&Math.abs(v*p.c-u*p.s)<=p.w/2)return p.y(x)
  }
  return null
}

function windrushBridge(f,half,y,w){
  // Extrude the four intrados together. Carry the masonry over
  // the dry abutments but leave air under each vaulted span.
  const body=new T.Shape(),low=34.36-f.height,spring=36.17-f.height
  body.moveTo(-half,low)
  for(const [x,r,rise] of [[-8.76,2.12,1.05],[-3.15,2.56,1.48],[3.17,2.58,1.46],[8.86,2.04,1.11]]){
    body.lineTo(x-r,low)
    for(let j=0;j<=18;j++){
      const t=j*pi/18
      body.lineTo(x-r*Math.cos(t),spring+rise*Math.sin(t))
    }
    body.lineTo(x+r,low)
    for(const k of sides){
      const side=face(f,x,k*w/2,k>0?0:pi)
      arch(side,0,spring,r,rise,-.052,.24,ashlar)
      side.box(0,spring+rise,.018,.38,.44,.24,trim)
    }
  }
  body.lineTo(half,low)
  for(let i=18;i>=-18;i--){
    const x=i*half/18
    body.lineTo(x,y(x)-.18)
  }
  body.closePath()
  const mass=new T.Mesh(new T.ExtrudeGeometry(body,{depth:w-.22,bevelEnabled:false}),new T.MeshLambertMaterial({color:stone}))
  mass.position.z=.11-w/2
  mass.castShadow=mass.receiveShadow=true
  f.add(mass)
  const dx=half/18
  for(let j=-18;j<18;j++){
    const x=(j+.5)*dx,h=y(x),slope=Math.atan((y(x+dx/2)-y(x-dx/2))/dx)
    const width=dx/Math.cos(slope)+.008
    f.box(x,h-.125,0,width,.25,w,'#a5957c',0,slope)
    for(const k of sides){
      f.box(x,h-.176,k*(w/2-.114),width,.183,.486,ashlar,0,slope)
      if(Math.abs(x)>12.1||Math.abs(x-Math.round(x/6)*6)>.89){
        f.box(x,h+.498,k*(w/2-.18),width,1.21,.39,ashlar,0,slope)
        f.box(x,h+1.129,k*(w/2-.18),width,.173,.48,trim,0,slope)
      }
    }
  }
  for(const k of sides){
    f.obstacle(0,k*(w/2-.18),2*half-.2,.39)
    for(const x of [-11.92,-5.96,0,5.96,11.92]){
      const h=y(x)
      f.cyl(x,(h+low)/2,k*(w/2-.29),1.31,1.31,h-low,stone,4)
      f.cyl(x,h-.12,k*(w/2-.29),1.4,1.4,.239,ashlar,4)
      for(const j of sides){
        const angle=k*j*pi/4,z=k*(w/2+.33)
        f.box(x+j*.56,h+.51,z,1.69,1.19,.386,ashlar,angle)
        f.box(x+j*.56,h+1.137,z,1.82,.184,.51,trim,angle)
      }
    }
  }
}

// Small spans are marked F.B. on the same plate. Timber decking,
// rails and ramp gradients are inferred from the EA bank levels.
function footbridge(f,half,y,w){
  const n=Math.ceil(2*half/.24)
  for(let i=0;i<n;i++){
    const x=half*((2*i+1)/n-1)
    f.box(x,y(x)-.064,0,2*half/n-.01,.128,w,i%4?'#927a59':'#89765e')
  }
  for(const k of sides){
    const z=k*(w/2-.065)
    for(let i=-4;i<=4;i++){
      const x=i*half/4,X=x+half/4
      f.box(x,y(x)+.38,z,.106,1.38,.106,oak)
      if(i===4)continue
      for(const h of [-.213,.56,1.02])f.beam(x,y(x)+h,z,X,y(X)+h,z,h<0?.21:.077,oak)
    }
    f.obstacle(0,z,2*half-.17,.096)
  }
}

export function burfordBridges(){
  bridges.forEach(({a,b,c,s,half,y,w},i)=>{
    const f=site(0,0,a,b,Math.atan2(s,c))
    const build=i?footbridge:windrushBridge
    build(f,half,x=>y(x)-f.height,w)
  })
  path([[-25822.4,-6010],[-25805,-6017],[-25798,-6017],[-25784.1,-6020.6]],1.31)
  path([[-25785.8,-6007.5],[-25771,-6007.2],[-25758.1,-6003.5]],1.34)
  path([[-25757.8,-5986.5],[-25761,-5966],[-25767,-5946]],1.28)
  path([[-25971.1,-5951],[-25974,-5921],[-25964,-5901]],1.39)
}
