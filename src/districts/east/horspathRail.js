import * as T from 'three'
import {site} from '../../core/site.js'
import {gradeTerrain} from '../../landscape/terrain.js'
import {grid} from '../../survey/southRoads.js'
import {path,gravel} from '../../landscape/cover.js'
import {arch,face,iron,run,sides,trim,pi} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {horspathLine as line,horspathHalts,horspathRailHead} from '../../survey/horspath.js'

const garsington={a:4504,b:2922,turn:-.586,bed:7.63,road:1.86,r:4.3}
const accommodation={a:5796,b:2089,turn:-.514,bed:20.04,road:13.99,r:3.45}
const horsepath={a:6270,b:1816,turn:-.715,bed:26.56,road:19.49,r:4.28}
const butts={a:6460,b:1609,turn:.663,bed:36.64,road:29.94,r:4.1}
const bridges=[garsington,accommodation,horsepath,butts]
const brick='#90533e',blue='#635551',ballast='#847969',wood='#574533',paint='#344a3b',cream='#ebdfc5'
const clamp=t=>Math.max(0,Math.min(1,t))

function local(p,a,b){
  const c=Math.cos(p.turn),s=Math.sin(p.turn)
  return [(a-p.a)*c+(b-p.b)*s,(b-p.b)*c-(a-p.a)*s]
}

export function gradeHorspathRail(){
  for(let i=1;i<line.length;i++){
    const [x,z,y]=line[i-1],[X,Z,Y]=line[i],u=X-x,v=Z-z
    gradeTerrain(x-18,Z-18,X+18,z+18,(U,V,h)=>{
      const [a,b]=grid(U,V),t=clamp(((a-x)*u+(b-z)*v)/(u*u+v*v))
      const d=Math.hypot(a-x-t*u,b-z-t*v)
      return h+clamp((17-d)/11)*(y+(Y-y)*t-h)
    })
  }
  // The three underpasses need the *lower* road surface in the terrain.
  // On Butts Road the cutting continues under a separate walking deck.
  for(const p of bridges){
    gradeTerrain(p.a-64,p.b-64,p.a+64,p.b+64,(U,V,h)=>{
      const [x,z]=local(p,...grid(U,V))
      if(p===butts){
        const w=clamp((12-Math.abs(z))/7)*clamp((46-Math.abs(x))/23)
        const crown=p.bed-Math.max(0,Math.abs(x)-19)*(x<0?.079:.064)
        return h+w*(p.road+clamp((Math.abs(x)-6)/10)*(crown-p.road)-h)
      }
      const stair=p!==accommodation&&x<0?clamp((-z-14)/6)*9:0
      const width=clamp((17+stair-Math.abs(x))/8)
      const shoulder=p===garsington?clamp((54-Math.abs(z))/16):clamp((32-Math.abs(z))/10)
      const approach=p===garsington?Math.max(0,Math.abs(z)-15)*.093:0
      return h+width*shoulder*(p.road+approach-h)
    })
  }
}

// Both timber halts are on the Oxford side. Steps rise outside the
// north-west abutments. The running lines do not span a public path.
const platformTop=(p,x)=>p.bed+1.04+(x+19)*.013
export function horspathDeck(a,b){
  if(a<4420||a>6490||b>3010||b<1579)return null
  if(Math.abs(a-butts.a)<22){
    const [x,z]=local(butts,a,b)
    if(Math.abs(z)<3.55&&Math.abs(x)<18)return butts.bed
  }
  for(const p of [horsepath,garsington]){
    if(Math.abs(a-p.a)>80||Math.abs(b-p.b)>80)continue
    const [x,z]=local(p,a,b)
    if(x>=-66&&x<=-12&&z>=-5.55&&z<=-1.74)return platformTop(p,x)
    if(Math.abs(x+14)<1.08&&z< -5.55&&z>=-23.55)
      return p.road+(platformTop(p,-14)-p.road)*(z+23.55)/18
  }
  return null
}

// Brick skew crossings. The arch at Cuddesdon Road survives (Geograph
// 662137). The smaller accommodation arch and heights are inferred from
// the hachures and BMs 221.57, 256.58, 274.48 and 330.76.
function bridge(p){
  const f=site(0,0,p.a,p.b,p.turn),y=p.bed-f.height,r=p.r,depth=p===butts?6.74:6.01
  const spring=y-3.23,rise=2.41
  const shape=new T.Shape()
  shape.moveTo(-r,y-.12)
  for(let j=0;j<=22;j++){
    const a=j*pi/22
    shape.lineTo(-r*Math.cos(a),spring+rise*Math.sin(a))
  }
  shape.lineTo(r,y-.12)
  const vault=new T.Mesh(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}),
    new T.MeshLambertMaterial({color:brick}))
  vault.position.z=-depth/2
  vault.receiveShadow=vault.castShadow=true
  f.add(vault)
  f.box(0,y-.13,0,36,.26,depth,p===butts?'#a7987a':ballast)
  for(const k of sides){
    masonry(f,k*(18+r)/2,y-4.33,0,18-r,8.4,depth,brick,0,'brick')
    const edge=face(f,0,k*depth/2,k===1?0:pi)
    arch(edge,0,spring,r+.13,rise+.13,.081,.245,blue)
    arch(edge,0,spring,r+.35,rise+.35,.061,.186,brick)
    for(const j of sides){
      edge.box(j*(r+.23),spring-2.46,.04,.46,4.92,.16,blue)
      edge.box(j*(r+.78),spring,.07,1.59,.19,.29,trim)
      edge.box(j*9.56,y-3.09,.19,1.29,8.19,.54,brick)
      edge.box(j*9.56,y+1.09,.19,1.46,.23,.76,trim)
    }
    edge.box(0,y-.31,0,24,.19,.31,blue)
    masonry(edge,0,y+.43,-.21,24,1.08,.43,brick,0,'brick')
    edge.box(0,y+1.03,-.21,24.27,.16,.58,blue)
    if(p===butts)edge.obstacle(0,-.21,24,.43)
    else f.obstacle(k*(18+r)/2,0,18-r,depth)
  }
}

function formation(){
  for(let i=1;i<line.length;i++){
    const [x,z,y]=line[i-1],[X,Z,Y]=line[i],f=run(x,z,X,Z)
    const low=y-f.height,mid=low+(Y-y)/2,slope=Math.atan2(Y-y,f.w)
    f.box(0,mid-.13,0,f.w+.16,.41,3.31,ballast,0,slope)
    for(const k of sides){
      f.box(0,mid+.207,k*.752,f.w+.095,.141,.084,'#584f49',0,slope)
      f.box(0,mid+horspathRailHead-.01,k*.752,f.w+.095,.021,.086,'#aaa698',0,slope)
    }
    const n=Math.ceil(f.w/.867)
    for(let j=0;j<n;j++){
      const t=(j+.5)/n
      f.box((t-.5)*f.w,low+(Y-y)*t+.11,0,.251,.116,2.59,wood,0,slope)
    }
    if(x<4370||x>4600&&x<5650||x>5850&&x<6200||x>6300&&x<6400||x>6500)
      path([[x,z],[X,Z]],4.2,{...gravel,colour:ballast})
  }
}

// Culham Ticket Office, Oxford towards Thame, both 1908 halts. Restore
// the original open-fronted corrugated shelters, before the 1933 halt
// and Morris Cowley station. Dimensions, board and rail colours inferred.
function halt(p,label){
  const f=site(0,0,p.a,p.b,p.turn),y=x=>platformTop(p,x)-f.height
  const bottom=p.road-f.height
  for(let j=0;j<18;j++){
    const x=-64.5+j*3
    f.box(x,y(x)-.12,-3.64,3.04,.24,3.81,wood,0,.013)
    f.box(x,y(x)-.05,-1.86,3.01,.16,.27,cream,0,.013)
    for(const z of [-2,-5.26])f.box(x,y(x)-2.86,z,.225,5.35,.22,wood)
    if(x< -16)f.box(x,y(x)+.52,-5.42,.129,1.19,.128,paint)
  }
  for(const h of [.48,1.02])f.box(-40.5,y(-40.5)+h,-5.42,50,.084,.104,paint,0,.013)
  const top=y(-14),n=40,step=(top-bottom)/n
  for(let j=0;j<n;j++){
    const z=-23.55+(j+.5)*18/n
    f.box(-14,bottom+(j+.5)*step,z,2.18,step+.01,18/n+.001,wood)
    if(j%4===0)for(const k of sides){
      f.box(-14+1.06*k,bottom+j*step+.46,z,.124,1.14,.123,paint)
      if(j%8===0)f.box(-14+k*.95,bottom+j*step/2-.21,z,.17,j*step+.44,.18,wood)
    }
  }
  for(const k of sides)for(const h of [-.22,1.05])
    f.beam(-14+k*1.06,bottom+h,-23.55,-14+k*1.06,top+h,-5.55,.135,h<0?wood:paint)
  path([f.point(-14,-23.55),f.point(-10,-24),f.point(-6,-22)],2.23)

  const roof='#707878',u=y(-41)
  f.box(-41,u+1.15,-5.16,5.17,2.36,.16,roof)
  for(const k of sides){
    f.box(-41+2.51*k,u+1.21,-4.11,.16,2.43,2.16,roof)
    f.box(-41+2.51*k,u+1.21,-3.03,.16,2.57,.16,cream)
    f.box(-41+1.67*k,u+.25,-4.58,.118,.54,.35,wood)
  }
  f.box(-41,u+.49,-4.58,4.87,.097,.43,wood)
  f.box(-41,u+2.41,-4.11,5.47,.17,2.84,roof,0,0,-.12)
  for(let j=0;j<54;j++)f.box(-43.62+j*.099,u+2.49,-4.11,.041,.058,2.84,roof,0,0,-.12)
  f.box(-41,u+2.51,-2.71,5.45,.17,.12,cream)
  f.obstacle(-41,-5.15,5.17,.16)
  for(const k of sides){
    f.obstacle(-41+k*2.51,-4.11,.16,2.16)
    f.box(-27+k*2.15,y(-27)+1.23,-5,.136,2.44,.151,cream)
  }
  f.box(-27,y(-27)+1.99,-5,5.23,.86,.18,cream)
  for(const k of sides)f.sign(label,-27,y(-27)+1.99,-5+.11*k,5.09,.72,paint,cream,k>0?0:pi)
  for(const x of [-59,-21]){
    f.cyl(x,y(x)+1.69,-5.05,.049,.09,3.44,iron,8)
    f.cyl(x,y(x)+3.52,-5.05,.268,.137,.48,'#ebdfb7',4)
    f.cyl(x,y(x)+3.84,-5.05,.04,.36,.164,iron,4)
  }
}

// Roy Cripps 153, Horspath Railway Archives, c.1950, looking north-east.
// Recessed dark mouth at the south portal, no underground extension.
function portal(){
  const f=site(0,0,6623,1481,1.048),y=32.91-f.height
  masonry(f,0,y+2.99,-.85,22,10.21,1.7,brick,0,'brick')
  f.box(0,y+8.1,-.85,22.44,.34,1.94,blue)
  f.box(0,y+2,.04,6.26,4.1,.13,'#151617')
  f.cyl(0,y+3.35,.044,3.12,3.12,.139,'#151617',40,0,pi/2)
  arch(f,0,y+3.35,3.34,3.34,.162,.43,blue)
  for(const k of sides){
    f.box(k*3.34,y+1.66,.1,.43,3.39,.35,blue)
    f.box(k*5.18,y+3.62,.25,1.18,8.35,.59,brick)
    f.box(k*5.18,y+7.83,.25,1.42,.24,.86,blue)
  }
  f.obstacle(0,-.85,22,1.7)
}

export function horspathRail(){
  formation()
  for(const p of bridges)bridge(p)
  halt(garsington,horspathHalts[0][0].toUpperCase())
  halt(horsepath,horspathHalts[1][0].toUpperCase())
  portal()
}
