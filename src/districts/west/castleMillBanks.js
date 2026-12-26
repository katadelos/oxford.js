import {BufferGeometry,Color,DoubleSide,Float32BufferAttribute,Mesh,MeshLambertMaterial} from 'three'
import {retain} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {mouldings} from '../../architecture/nearby.js'
import {heightAt} from '../../landscape/terrain.js'
import {setts} from '../../landscape/sett.js'
import {world} from '../../survey/southRoads.js'
import {margins,waterStairs,panels,doorstep} from './castleMillMargins.js'
import {water} from './castleMillPlan.js'

const iron=material('iron','#30332f'),oak=material('wood','#584431')
const limestone=material('rubble','#96836b'),brick=material('brick','#865440')
const coping=['#bdae94','#b4a489','#b9a88f','#c0ae99']
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2])
const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k)
const lift=([x,y,z],h)=>[x,y+h,z]
const ground=([x,,z])=>heightAt(...world(x,z))
const soil=new Color('#826d50'),grass=new Color('#747746'),stain=new Color('#564e3a')
const silt=new Color('#726950')

// POX0102516 (1901) shows a flat through the pointed ends, heavier
// standards and no upper handrail. The taller bridge rail ends at the lamp.
function fence(frame,a,b,close){
  const f=retain(frame,'fisher-iron')
  const length=distance(a,b),bays=Math.ceil(length/2.36),span=length/bays
  const count=Math.round(span/(close?.145:.178))
  for(const h of [.17,.91])f.beam(...lift(a,h),...lift(b,h),.042,iron)
  for(let i=0;i<=bays*count;i++){
    const [x,y,z]=mix(a,b,i/(bays*count))
    if(i%count){
      if(!close)continue
      f.box(x,y+.52,z,.029,1.02,.029,iron)
      f.cyl(x,y+1.063,z,.003,.027,.074,iron,5)
    }else{
      f.cyl(x,y+.561,z,.043,.049,1.08,iron,8)
      f.cyl(x,y+.12,z,.063,.08,.15,iron,8)
      f.ball(x,y+1.13,z,.059,.066,.059,'#3a3d36')
    }
  }
}

// Work from the water face towards land. The top is a little proud of
// the cobbled walk. Lower courses return below the water plane.
function quay(f,draw,a,b,side,{rail=false,close=false,red=false}={}){
  const length=distance(a,b),yaw=Math.atan2(a[2]-b[2],b[0]-a[0])
  const at=(k,d,h)=>{
    const [x,y,z]=mix(a,b,k)
    return [x+d*side*Math.sin(yaw),y+h,z+d*side*Math.cos(yaw)]
  }
  const slope=Math.atan2(b[1]-a[1],length)
  const n=Math.ceil(length/2.5)
  for(let j=0;j<n;j++){
    const [x,y,z]=at((j+.5)/n,.17,-.082)
    const base=water-.58
    f.box(x,(base+y)/2,z,length/n+.079,y-base,.48,red?brick:limestone,yaw,slope)
  }
  const count=Math.ceil(length/1.11)
  for(let j=0;j<count;j++){
    const p=at((j+.5)/count,.12,-.002)
    f.box(...p,length/Math.cos(slope)/count-.011,.142,.47,coping[(j+count)%4],yaw,slope)
  }
  const tide=(k,h)=>{const [x,,z]=at(k,-.081,0);return [x,water+h,z]}
  draw(stain,tide(0,-.2),tide(1,-.2),tide(1,.132),tide(0,.132))
  draw(silt,tide(0,.132),tide(1,.132),tide(1,.16),tide(0,.16))
  const [x,,z]=at(.5,.045,0)
  f.obstacle(x,z,length,.16,yaw)
  if(rail)fence(f,at(0,.074,.066),at(1,.074,.066),close)
}

// Recesses and exposed masonry in POX0102665. The tread count and
// the last landing for a boat below the opening in the rail are inferred.
function landingSteps(f,a,b,{x,z,yaw,s,c,width,count,run,step}){
  for(let j=0;j<count;j++){
    const h=step(j),d=.132+.264*j
    f.box(x-d*s,(h+water-.36)/2,z-d*c,width-.042,h-water+.276,.285,limestone,yaw)
    f.box(x-d*s,h-.037,z-d*c,width-.017,.076,.313,coping[j%4],yaw)
  }
  for(const [u,h,v] of [a,b]){
    const X=u-run*s,Z=v-run*c
    f.cyl(X,water+.38,Z,.082,.092,1.43,oak,8)
    f.cyl(X,water+1.017,Z,.094,.098,.081,iron,8)
    f.beam(u,h+.91,v,X,water+1.074,Z,.058,iron)
    f.obstacle((u+X)/2,(v+Z)/2,.081,run,yaw)
  }
  f.obstacle(x-(run+.25)*s,z-(run+.25)*c,width,.085,yaw)
}

// A gravel shelf broken by slipped stones and the steeper pitch under
// a private garden. The bottom row runs just beneath the ribbon.
function beach(f,draw,a,b,side){
  const len=distance(a,b),dx=side*(a[2]-b[2])/len,dz=side*(b[0]-a[0])/len
  const band=(k,d,h)=>{
    const [x,y,z]=mix(a,b,k)
    return [x+dx*d,h??y,z+dz*d]
  }
  const n=Math.ceil(len/1.35)
  for(let j=0;j<n;j++){
    const section=i=>[band(i/n,0),band(i/n,-.13,water+.29),band(i/n,-.56-.22*Math.sin(i*1.7),water+.061),
      band(i/n,-.92-.35*Math.sin(i*1.7),water-.087)]
    const A=section(j),B=section(j+1)
    for(const [l,col] of [grass,soil,silt].entries())draw(col,A[l],B[l],B[l+1],A[l+1])
    if(j%3!==1)f.ball(...band((j+.41)/n,-.61,water+.041),.24,.135,.18,'#847961')
  }
  const [x,,z]=mix(a,b,.5)
  f.obstacle(x,z,len,.15,Math.atan2(a[2]-b[2],b[0]-a[0]))
}

function paving(f){
  const vertices=[],uv=[],faces=[]
  return {
    panel(a,b,c){
      const i=vertices.length/3
      for(const p of [a,b,c]){
        vertices.push(...p)
        uv.push(p[0]/4,p[2]/4)
      }
      faces.push(i,i+1,i+2)
    },
    finish(){
      const g=new BufferGeometry()
      g.setAttribute('position',new Float32BufferAttribute(vertices,3))
      g.setAttribute('uv',new Float32BufferAttribute(uv,2))
      g.setIndex(faces)
      g.computeVertexNormals()
      const mesh=new Mesh(g,new MeshLambertMaterial({map:setts(),side:DoubleSide,color:'#e4d5bd'}))
      mesh.receiveShadow=true
      f.add(mesh)
    }
  }
}

export function castleMillBanks(f){
  const draw=mouldings(f,640),walk=paving(f)
  for(const {kind,rows} of margins){
    const publicWay=['upper','middle','lower','mill','lock'].includes(kind)
    const soft=['garden','orchard','island'].includes(kind)
    for(let i=1;i<rows.length;i++){
      const [a,b]=rows[i-1],[c,d]=rows[i]
      const side=Math.sign((a[2]-c[2])*(b[0]-a[0])+(c[0]-a[0])*(b[2]-a[2]))
      if(kind==='tread'){
        const stone=new Color('#b9ab92')
        draw(stone,a,b,d,c)
        draw(stone,a,b,lift(b,-.157),lift(a,-.157))
        draw(soil,b,d,lift(d,-1.55),lift(b,-1.55))
        draw(soil,a,c,lift(c,-1.55),lift(a,-1.55))
        const m=retain(f,'paceys-stair')
        for(const [p,q] of [[a,c],[b,d]]){
          m.beam(...lift(p,.764),...lift(q,.917),.059,iron)
          m.cyl(...lift(q,.454),.031,.035,.924,iron,7)
        }
        f.obstacle((a[0]+c[0])/2,(a[2]+c[2])/2,.12,.295,.317)
        continue
      }
      for(const tri of panels(a,b,c,d)){
        if(publicWay)walk.panel(...tri)
        else if(kind!=='island'||i!==3)draw(soft?grass:soil,...tri)
      }
      const heel=(p,q)=>{
        const point=mix(p,q,1+.86/distance(p,q))
        return [point[0],ground(point)-.09,point[2]]
      }
      if(kind!=='mill')draw(soft?grass:soil,b,d,heel(c,d),heel(a,b))
      if(kind==='mill'&&i>=2&&i<=6)continue
      if(kind==='mill'&&i===1){
        const [turn,head,jamb]=doorstep
        walk.panel(turn,head,jamb)
        walk.panel(turn,jamb,c)
        quay(f,draw,a,turn,side,{rail:true,close:true})
        quay(f,draw,turn,head,side,{rail:true,close:true})
        quay(f,draw,head,jamb,side,{rail:true,close:true})
        draw(stain,turn,c,lift(c,-.33),lift(turn,-.33))
        draw(stain,jamb,c,lift(c,-.33),lift(jamb,-.33))
      }else if(kind==='yard'&&rows.length===2){
        // Return into the south cheek of Lion's back stream. Its north
        // cheek runs to the main ribbon, the south one falls 2 m short.
        quay(f,draw,b,a,side,{red:true})
        quay(f,draw,a,c,side,{red:true})
      }else if(kind==='island'&&i===3){
        const edge=mix(a,c,.612),inner=mix(b,d,.612)
        draw(grass,a,b,inner,edge)
        // The grass behind the lasher meets the curved masonry on
        // its dry face. Leave the entire upstream pool open.
        const x=(c[0]-a[0])/distance(a,c),z=(c[2]-a[2])/distance(a,c)
        const fan=t=>{
          const k=.8025-.1905*Math.cos(t*Math.PI),p=mix(a,c,k),r=2.44*Math.sin(t*Math.PI)
          return [[p[0]+z*r,p[1],p[2]-x*r],mix(b,d,k)]
        }
        for(let j=0;j<24;j++){
          const [p,q]=fan(j/24),[u,v]=fan((j+1)/24)
          draw(grass,p,q,v,u)
        }
        draw(grass,mix(a,c,.993),mix(b,d,.993),d,c)
        quay(f,draw,a,edge,side,{red:true})
        quay(f,draw,mix(a,c,.993),c,side,{red:true})
      }else if(kind==='garden'||kind==='orchard'||kind==='island'&&i<3||kind==='malthouse'&&i>=3&&i<=5){
        beach(f,draw,a,c,side)
      }else if(waterStairs.some(row=>row.i===i&&row.kind===kind)){
        const stair=waterStairs.find(row=>row.i===i&&row.kind===kind)
        const first=mix(a,c,stair.from),last=mix(a,c,stair.to)
        quay(f,draw,a,first,side,{rail:true})
        quay(f,draw,last,c,side,{rail:true})
        landingSteps(f,first,last,stair)
      }else{
        const close=kind==='mill'||kind==='lower'&&i>=8||kind==='upper'
        quay(f,draw,a,c,side,{rail:publicWay,close,red:kind==='wharf'||kind==='yard'||kind==='island'})
      }
    }
  }
  walk.finish()
}
