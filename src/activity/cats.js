import {contactShadows} from './figures.js'
import * as T from 'three'

const {sin,cos,atan2,hypot}=Math
const {damp,smoothstep}=T.MathUtils
const cream=0xffebce,ink=0x1f1b1b
// Coat, bib and markings. Street populations and litters are illustrative.
const coats=[
  [0xd78138,cream,0x92431e],[0x29272c,cream,ink],[0x9f856c,0xdcc7a5,0x483930],
  [0x777984,0xa2a1a7,0x464954],[cream,cream,0xbd7441],[0x262429,0x262429,ink],
  [0xebe2d3,cream,0x38343c],[0xa25832,0xe3b886,0x63331f]
]

function models(scene){
  const material=new T.MeshLambertMaterial()
  function batch(geometry,n){
    const mesh=new T.InstancedMesh(geometry,material,n)
    mesh.name='Street cats'
    mesh.frustumCulled=false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.count=0
    mesh.visible=false
    scene.add(mesh)
    return mesh
  }
  const fur=batch(new T.SphereGeometry(1,9,6),1024),ears=batch(new T.ConeGeometry(1,1,5),80)
  const shadows=contactShadows(40)
  scene.add(shadows)
  const root=new T.Matrix4(),head=new T.Matrix4(),local=new T.Matrix4()
  const scale=new T.Vector3(),colour=new T.Color(),bounds=new T.Sphere(new T.Vector3(),.65)
  function part(parent,c,x,y,z,w,h,d,pitch=0,mesh=fur){
    const i=mesh.count++
    local.makeRotationX(pitch).scale(scale.set(w,h,d)).setPosition(x,y,z)
    mesh.setMatrixAt(i,local.premultiply(parent))
    mesh.setColorAt(i,colour.setHex(c))
  }
  function draw(cat,time,view,eye){
    const {x,y,z,size,yaw,step,speed,seed,kitten,coat,stalk}=cat
    bounds.center.set(x,y+.2,z)
    if(fur.count+50>fur.instanceMatrix.count||ears.count+4>ears.instanceMatrix.count||!view.intersectsSphere(bounds))return
    const near=eye.distanceToSquared(bounds.center)<15**2
    const [base,bib,mark]=coat
    const walk=Math.min(1,speed*2),run=smoothstep(speed,1,3)
    const beat=time*2.3+seed
    const bob=.009*walk*sin(step*2)+.026*run*(1-cos(step))
    const back=.215+bob-.052*stalk
    root.makeRotationY(yaw).scale(scale.setScalar(size)).setPosition(x,y,z)
    local.makeScale(.24,1,.43).setPosition(0,.024,0)
    shadows.setMatrixAt(shadows.count++,local.premultiply(root))
    part(root,base,0,back,0,.084,.092,.217)
    part(root,base,0,back+.012,-.132,.082,.09,.092)
    part(root,bib,0,back+.015,.143,.074,.09,.077)
    // Turn the head independently while listening. Kittens have broader
    // heads and relatively larger eyes.
    const look=(1-walk)*(1-stalk)*.58*sin(beat*.52)
    head.makeRotationY(look).scale(scale.setScalar(kitten?1.22:1))
      .setPosition(0,back+.068+.007*sin(beat),.185).premultiply(root)
    part(head,base,0,0,0,.078,.07,.073)
    for(const side of [-1,1]){
      part(head,base,side*.05,.068,-.01,.034,.085,.031,0,ears)
      if(near){
        part(head,0xbc8171,side*.05,.072,.002,.018,.056,.021,0,ears)
        part(head,bib,side*.016,-.024,.061,.026,.021,.023)
        part(head,0xd3bc62,side*.032,.009,.065,.013,.012,.009)
        part(head,ink,side*.032,.009,.073,kitten?.008:.005,.011,.004)
        for(let i=0;i<3;i++)part(root,mark,side*.064,back+.036,i*.075-.096,.016,.053,.014,-.24)
      }
      for(const fore of [-1,1]){
        // Diagonal pairs walk together, the forefeet lead in a bound.
        const phase=step+(side*fore<0?Math.PI:0)*(1-run)+(fore<0?2.4*run:0)
        const stride=walk*(.054+.055*run)*sin(phase)
        const paw=.021+walk*(.035+.033*run)*Math.max(0,cos(phase))
        const leg=back-paw,hip=.139*fore
        part(root,base,.049*side,paw+leg*.5,hip+stride*.5,.029,hypot(leg,stride)*.6,.035,-atan2(stride,leg))
        part(root,bib,.049*side,paw,hip+stride+.009,.026,.022,.039)
      }
    }
    if(near)part(head,0x78483e,0,-.011,.083,.011,.008,.008)
    // Lift the curled tail on a stroll and stream it behind in pursuit.
    let tx=0,ty=back+.04,tz=-.175
    for(let i=0;i<7;i++){
      const a=(1-run)*(1-stalk)*(.69+.17*i)+.12*sin(beat+i*.52)
      const dx=.021*sin(beat*.74-i*.36),dy=.052*sin(a),dz=-.052*cos(a)
      part(root,i>=5?mark:base,tx+dx*.5,ty+dy*.5,tz+dz*.5,.023,.023,.039,a)
      tx+=dx;ty+=dy;tz+=dz
    }
  }
  function finish(){
    shadows.visible=shadows.count>0
    if(shadows.visible)shadows.instanceMatrix.needsUpdate=true
    for(const mesh of [fur,ears]){
      mesh.visible=mesh.count>0
      if(!mesh.visible)continue
      for(const attribute of [mesh.instanceMatrix,mesh.instanceColor]){
        attribute.clearUpdateRanges()
        attribute.addUpdateRange(0,mesh.count*attribute.itemSize)
        attribute.needsUpdate=true
      }
    }
  }
  return {draw,finish,reset(){fur.count=ears.count=shadows.count=0}}
}

export function cats(scene,elevation,free){
  const model=models(scene),families=new Map()
  function pet(site,kitten){
    const {x,z,dx,dz,width,seed}=site
    const offset=(cos(seed)>0?-1:1)*(width*.5-(kitten?.8:.38))
    const homeX=x+dz*offset-dx*(kitten?1.32:.82)
    const homeZ=z-dx*offset-dz*(kitten?1.32:.82)
    const phase=seed+(kitten?4:0),size=(kitten?.57:1)+sin(phase*5)*.1
    const coat=coats[(Math.floor(Math.abs(seed*13))+(kitten?3:0))%coats.length]
    return {homeX,homeZ,x:homeX,z:homeZ,y:elevation(homeX,homeZ),yaw:atan2(dx,dz),
      coat,size,kitten,seed:phase,speed:0,step:0,stalk:0}
  }
  // Only target an actual feeding pigeon. Use the previous frame's
  // perch state so a passing cab or pedestrian can spoil a stalk.
  function target(site,cat,groups,states,time){
    let nearest=11,choice
    for(let i=site.first;i<site.first+site.size;i++){
      const pair=groups[i],bird=states.get(pair.seed)
      if(!bird||bird.depart<time+2)continue
      const point=bird.back?pair.b:pair.a
      const d=hypot(point.x-cat.x,point.z-cat.z)
      if(d<2.5||d>=nearest||Math.abs(point.y-cat.y)>.55)continue
      nearest=d
      choice={point,bird,launch:time+1.4}
    }
    return choice
  }
  function move(cat,x,z,pace,dt){
    const dx=x-cat.x,dz=z-cat.z,d=hypot(dx,dz)
    const turn=atan2(dx,dz)-cat.yaw
    if(d>.03)cat.yaw+=atan2(sin(turn),cos(turn))*(1-Math.exp(-dt*11))
    const travel=Math.min(d,dt*pace*Math.max(0,cos(turn)))
    if(travel>0){
      const u=cat.x+dx*travel/d,v=cat.z+dz*travel/d
      if(free(u,v)){
        cat.x=u;cat.z=v;cat.y=elevation(u,v)
        cat.step+=travel*12/cat.size
      }else{
        cat.chase=null
        cat.speed=0
        return
      }
    }
    cat.speed=damp(cat.speed,travel/(dt||1),12,dt)
  }
  let frame=0
  function update(dt,time,eye,view,streets,states){
    frame++
    model.reset()
    if(streets)for(const site of streets.sites){
      const {seed,x,z,dx,dz,length}=site
      if((eye.x-x)**2+(eye.z-z)**2>40**2)continue
      let cat=families.get(seed)
      if(!cat){
        cat=pet(site,false)
        if(!free(cat.x,cat.z))continue
        if(sin(seed*7)>.5){
          const kitten=pet(site,true)
          if(free(kitten.x,kitten.z))cat.kittenAtHeel=kitten
        }
        cat.next=time+4+2*sin(seed)
        families.set(seed,cat)
      }
      cat.frame=frame
      if(states&&time>=cat.next){
        cat.chase=target(site,cat,streets.groups,states,time)
        cat.next=time+(cat.chase?32+12*cos(seed+time):3)
      }
      const chase=cat.chase
      if(chase&&(!states||time>chase.launch+2.7||time<chase.launch&&time>=chase.bird.depart))cat.chase=null
      const crouch=cat.chase&&time<chase.launch
      cat.stalk=damp(cat.stalk,crouch?1:0,6,dt)
      if(cat.chase){
        const p=chase.point
        move(cat,p.x,p.z,crouch?.27:4.2,dt)
        if(hypot(cat.x-p.x,cat.z-p.z)<.12)cat.chase=null
      }else{
        const u=Math.min(4,length*.27)*T.MathUtils.clamp(1.6*sin(.16*time+seed),-1,1)
        move(cat,cat.homeX+u*dx,cat.homeZ+u*dz,.8,dt)
      }
      model.draw(cat,time,view,eye)
      const kitten=cat.kittenAtHeel
      if(kitten){
        const gap=hypot(kitten.x-cat.x,kitten.z-cat.z)
        if(gap>.52)move(kitten,cat.x,cat.z,Math.min(2.2,(gap-.52)*3),dt)
        else kitten.speed=0
        model.draw(kitten,time,view,eye)
      }
    }
    for(const [seed,cat] of families)if(cat.frame!==frame)families.delete(seed)
    model.finish()
  }
  function startles(point){
    for(const cat of families.values()){
      const radius=cat.speed>1?2.25:1.1
      if(Math.abs(cat.y-point.y)<.55&&(cat.x-point.x)**2+(cat.z-point.z)**2<radius**2)return true
    }
    return false
  }
  return {update,startles}
}
