import {eyeShape,hairs,noseShape,pinna,skull,sleeves,whiskers} from './catCoat.js'
import * as T from 'three'
import {contactShadows,nextInstance} from './figures.js'

const {sin,cos,atan2,hypot,PI}=Math
const {smoothstep,lerp}=T.MathUtils
const ink=0x211a1c,sides=[-1,1]

// Top views in Neko Chan 22424 and Nekobu 403919. The spine sweeps
// from the near haunch round the outside of the folded legs. Each row
// corresponds to a standing torso section, in local metres.
const curledBack=[
  [.095,.065,-.071,0,0],[.079,.072,-.088,.054,.055],
  [.047,.079,-.104,.075,.074],[.003,.083,-.106,.082,.083],
  [-.047,.084,-.09,.081,.081],[-.085,.083,-.054,.079,.08],
  [-.101,.081,-.004,.078,.078],[-.092,.077,.045,.075,.076],
  [-.061,.074,.085,.071,.073],[-.02,.072,.106,.068,.066],
  [.021,.07,.112,.059,.06],[.048,.068,.109,.053,.052],[.071,.067,.094,0,0]
]
function tuck(points,targets,amount){
  if(amount>0)for(let i=0;i<points.length;i++){
    for(let k=0;k<targets[i].length;k++)points[i][k]=lerp(points[i][k],targets[i][k],amount)
  }
  return points
}

// Sections along the pelvis-to-shoulder axis. Tuck the belly up behind
// the ribs. Narrow rings colour the coat without floating above it.
function torso(){
  const vertices=[],indices=[],colours=[]
  for(const [z,y,w,h,stripe] of [
    [-.211,0,0,0],[-.187,.006,.057,.063],[-.139,0,.078,.086],
    [-.104,0,.075,.084],[-.092,.001,.073,.082,1],[-.08,.002,.071,.08],
    [-.039,.005,.065,.074],[-.025,.004,.065,.075,1],[-.012,.002,.066,.077],
    [.025,-.004,.069,.085],[.039,-.006,.071,.088,1],[.052,-.007,.072,.09],
    [.104,-.009,.075,.094],[.148,0,.067,.085],[.183,.007,.046,.063],[.201,.01,0,0]
  ]){
    const start=vertices.length/3
    for(let j=0;j<12;j++){
      const a=j*PI/6,b=start+j,c=start+(j+1)%12
      vertices.push(w*cos(a),y+h*sin(a),z)
      const value=stripe?1-.65*smoothstep(sin(a),-.65,.3):1
      colours.push(value,value,value)
      if(start)indices.push(b-12,c-12,b,c-12,c,b)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colours,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

export function catRig(scene,shadeActor){
  const material=new T.MeshLambertMaterial()
  function batch(geometry,n,mat=material){
    const mesh=new T.InstancedMesh(geometry,mat,n)
    mesh.name='Street cats'
    mesh.userData.animal=true
    mesh.userData.level=true
    mesh.receiveShadow=true
    mesh.frustumCulled=false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.count=0
    mesh.visible=false
    scene.add(mesh)
    return mesh
  }
  const body=batch(torso(),16,new T.MeshLambertMaterial({vertexColors:true}))
  const plain=batch(body.geometry,16)
  const pelage=new T.MeshLambertMaterial({map:hairs(),vertexColors:true})
  const faces=new Map()
  function glossy(geometry,slot,count){
    const binding=new T.Uint8BufferAttribute(new Uint8Array(geometry.attributes.position.count*4),4)
    for(let i=0;i<binding.count;i++)binding.setW(i,slot)
    geometry.setAttribute('binding',binding)
    const material=new T.MeshLambertMaterial({vertexColors:true})
    material.defines={ACTOR:1,SADDLERY:1}
    const mesh=batch(geometry,count,material)
    shadeActor(mesh)
    return mesh
  }
  const iris=glossy(eyeShape(),34,24),noses=glossy(noseShape(),35,12)
  const vibrissae=batch(whiskers(),12,new T.MeshLambertMaterial({side:T.DoubleSide}))
  const coats=[]
  let skin,used=0
  const ear=batch(pinna(),16,pelage)
  const soft=batch(new T.SphereGeometry(1,18,12),256,new T.MeshLambertMaterial({map:pelage.map}))
  const tail=batch(new T.CapsuleGeometry(1,2,2,8),128)
  const fur=batch(new T.SphereGeometry(1,10,7),512)
  const small=batch(new T.SphereGeometry(1,6,4),512)
  const ears=batch(new T.ConeGeometry(1,1,4).rotateY(PI/4),64)
  const batches=[body,plain,tail,fur,small,ears,iris,noses,vibrissae,ear,soft],shadows=contactShadows(16)
  scene.add(shadows)
  const root=new T.Matrix4(),head=new T.Matrix4(),local=new T.Matrix4()
  const scale=new T.Vector3(),colour=new T.Color(),bounds=new T.Sphere(new T.Vector3(),.72)
  const axis=new T.Vector3(0,1,0),dir=new T.Vector3(),q=new T.Quaternion(),rot=new T.Euler()
  function emit(parent,mesh,c){
    const i=nextInstance(mesh)
    mesh.setMatrixAt(i,local.premultiply(parent))
    mesh.setColorAt(i,colour.setHex(c))
  }
  function emitShape(parent,mesh,c){
    local.identity()
    emit(parent,mesh,c)
  }
  function part(parent,c,x,y,z,w,h,d,pitch=0,mesh=fur,roll=0){
    local.makeRotationFromEuler(rot.set(pitch,0,roll)).scale(scale.set(w,h,d)).setPosition(x,y,z)
    emit(parent,mesh,c)
  }
  function link(parent,c,x,y,z,u,v,t,r,depth=r,mesh=small){
    const length=dir.set(u-x,v-y,t-z).length()
    q.setFromUnitVectors(axis,dir.normalize())
    local.makeRotationFromQuaternion(q).scale(scale.set(r,mesh===tail?(length+2*r)*.25:length*.5+r*.67,depth))
      .setPosition((x+u)/2,(y+v)/2,(z+t)/2)
    emit(parent,mesh,c)
  }

  // Stance moves backwards by the distance travelled. Swing returns the
  // paw over the ground. The walk has four beats, the bound leads on one side.
  function leg(cat,side,fore,y,z,track,walk,run,near){
    const [base,bib]=cat.coat
    const phase=cat.step+(side>0?.5-.41*run:0)+(fore?.24+.25*run:0)
    const t=phase%1,stance=.62-.34*run,swing=Math.max(0,(t-stance)/(1-stance))
    const reach=walk*cat.stride*stance
    const offset=reach*(t<stance?.5-t/stance:smoothstep(swing,0,1)-.5)
    const lift=walk*sin(PI*swing)*(.038+.046*run)
    const {sit,sleep}=cat
    const x=side*(fore?.035:.036),wash=fore&&side===1?cat.groom:0
    // The spine contracts in a bound. Move the shoulder over the planted
    // paw without pulling the toe along with it.
    const footZ=track+offset+(fore?.003+.024*sit+.064*sleep:.021+.094*sit+.075*sleep)-.033*wash
    const footY=.016+lift+.182*wash
    // The scapula glides with the stride. A loaded foreleg straightens
    // and the wrist folds back under the elbow during recovery.
    const shoulder=z+offset*(fore?.36:.14)
    const ankleZ=footZ-(fore?.009+.048*sleep+.019*walk*sin(PI*swing):.031+.065*sit+.49*offset)
    const ankleY=footY+(fore?.024+.011*walk*sin(PI*swing):.074-.062*sit-.017*walk*sin(PI*swing))*(1-.85*sleep)
    const dy=y-ankleY,dz=ankleZ-shoulder,d=Math.max(.001,hypot(dy,dz))
    const bend=(fore?-1:1)*Math.sqrt(Math.max(.00006,(fore?.087:.091)**2-d*d*.25))
    const jointZ=(shoulder+ankleZ)/2+dy*bend/d-(fore?0:.016+.012*sit)
    const jointY=(y+ankleY)/2+dz*bend/d+(fore?0:.024*sit)
    if(near){
      // Full haunch over the stifle, narrow point of hock, long
      // metatarsal. Only the toes and the pad touch on a standing cat.
      const w=fore?.035:.047,h=fore?.046:.063
      const kneeY=lerp(y,jointY,.57),kneeZ=lerp(shoulder,jointZ,.57)
      const limb=[
        [x*.55,y+.066,shoulder-.023,0,0],
        [x*.61,y+.04,shoulder-.013,w*.67,h*.75],
        [x*.81,y,shoulder-(fore?.006:.015),w*.94,h],
        [x,kneeY,kneeZ-(fore?0:.022),w*.96,h],
        [x,jointY,jointZ,w*.81,h*.78],
        [x,lerp(jointY,ankleY,.25),lerp(jointZ,ankleZ,.25),fore?.025:.034,fore?.029:.049],
        [x,lerp(jointY,ankleY,.72),lerp(jointZ,ankleZ,.72),.018,fore?.02:.026],
        [x,ankleY,ankleZ,.016,.018],
        [x,lerp(ankleY,footY,.62),lerp(ankleZ,footZ,.62),.015,.015],
        [x,footY,footZ,.017,.015],[x,footY,footZ+.015,.019,.016],
        [x,footY-.003,footZ+.029,.016,.012],[x,footY-.004,footZ+.034,0,0]
      ]
      if(sleep>.01){
        const h=side>0?.079:.064
        const folded=fore?[
          [-.073,h,.057],[-.064,h,.052],[-.05,h,.045],[-.031,h,.037],
          [-.015,h,.026],[.003,h,.019],[.014,h,.018],[.024,h,.02],
          [.032,h,.026],[.039,h,.033],[.044,h,.041],[.047,h,.05],[.048,h,.058]
        ]:[
          [-.008,h,-.097],[.015,h,-.092,.053,.059],[.048,h,-.076,.064,.063],
          [.082,h,-.051,.062,.062],[.095,h,-.018,.053,.053],
          [.086,h,.003,.044,.041],[.064,h,.012,.028,.027],[.044,h,.005,.023,.022],
          [.018,h,-.017],[-.001,h,-.028],[-.015,h,-.035],[-.023,h,-.039],[-.031,h,-.042]
        ]
        tuck(limb,folded,sleep)
      }
      skin.chain(limb)
    }else if(sleep<.6){
      link(root,base,x,y,shoulder,x,jointY,jointZ,fore?.03:.041,fore?.036:.053)
      link(root,base,x,jointY,jointZ,x,ankleY,ankleZ,.019,.022)
      link(root,bib,x,ankleY,ankleZ,x,footY,footZ,.016)
      part(root,bib,x,footY,footZ+.009,.02,.016,.027,0,small)
    }
    if(sleep>.4)return
    if(near&&footY<.046){
      const weight=1-smoothstep(footY,.019,.046)
      local.makeScale(.057*weight,1,.082*weight).setPosition(x,.012,footZ+.013)
      shadows.setMatrixAt(nextInstance(shadows),local.premultiply(root))
    }
    if(near)for(let i=-1;i<=1;i++)part(root,bib,x+.008*i,footY-.004,footZ+.024-.003*i*i,.008,.01,.011,0,soft)
  }

  function face(cat,time,near,beat){
    const [base]=cat.coat
    const blink=1-.97*Math.max(cat.sleep,smoothstep(cos(time*1.42+cat.seed),.988,1))
    if(near){
      let face=faces.get(cat.coat)
      if(!face){
        face=batch(skull(cat.coat),4,pelage)
        faces.set(cat.coat,face)
        batches.push(face)
      }
      emitShape(head,face,0xffffff)
    }else part(head,base,0,0,0,.067,.058,.063)
    for(const s of sides){
      const flick=.32*Math.max(0,sin(beat*.73+s)-.91)*10
      const tilt=-s*(.34+flick+.49*cat.alarm)
      if(!near){
        part(head,base,s*.045,.057,-.009,.043,.072,.027,-.17,ears,tilt)
        continue
      }
      local.makeRotationFromEuler(rot.set(-.1,s*.37,tilt,'YXZ')).setPosition(s*.037,.026,-.007)
      emit(head,ear,base)
      const r=cat.kitten?.0135:.012
      local.makeRotationFromEuler(rot.set(0,s*.4,s*.21,'YXZ'))
        .scale(scale.set(r,.0096*blink,1)).setPosition(s*.026,.006,.046)
      emit(head,iris,blink<.18?ink:cat.iris)
      if(blink>.18){
        part(head,ink,s*.026,.006,.05,r*(cat.kitten?.48:.26+.26*cat.stalk),.0079*blink,.0017,0,fur)
        part(head,0xfffceb,s*.026-.0016,.009,.052,.0014,.0014,.0007,0,small)
      }
      for(let i=-2;i<=2;i++){
        part(head,0x785540,s*(.016+.003*(i&1)),-.032+i*.003,.071,.0009,.0008,.0009,0,small)
      }
      part(head,0x633427,s*.006,-.023,.077,.002,.001,.001,0,small,s*.36)
    }
    if(near){
      part(head,0xc4806c,0,-.022,.074,1,1,1,0,noses)
      emitShape(head,vibrissae,0xb8aa99)
    }
  }

  function draw(cat,time,view,eye){
    const {x,y,z,size,yaw,step,speed,seed,kitten,coat,stalk,sit,sniff,groom,sleep}=cat
    bounds.center.set(x,y+.2,z)
    if(!view.intersectsSphere(bounds))return
    const near=eye.distanceToSquared(bounds.center)<8**2
    if(near){
      skin=coats[used]??=sleeves(scene,pelage)
      used++
    }
    const [base,bib,mark,tabby]=coat
    const walk=Math.min(1,speed*4),run=smoothstep(speed,1,3)
    const beat=time*2.3+seed,cycle=step*2*PI
    const bob=.006*walk*sin(cycle*2)+.023*run*sin(cycle)
    const hip=.222+bob-.122*sit-.04*stalk-.127*sleep
    const chest=.214+bob+.013*sit-.106*sleep-.071*stalk-.031*sniff+.003*sin(beat)-.027*run*sin(cycle)
    const hindTrack=-.132+.037*sit+.063*sleep,foreTrack=.117-.041*sleep-.044*sit
    const rear=hindTrack+.031*run*cos(cycle),front=foreTrack-.03*run*cos(cycle)
    root.makeRotationY(yaw).scale(scale.setScalar(size)).setPosition(x,y,z)
    local.makeScale(.23+.08*sleep,1,.4-.08*sleep).setPosition(0,.018,0)
    shadows.setMatrixAt(nextInstance(shadows),local.premultiply(root))
    if(!near&&sleep>.55){
      for(let i=2;i<11;i+=2){
        const [x,y,z,w,h]=curledBack[i]
        part(root,base,x,y,z,w,y,h+.016)
      }
    }else if(!near)part(root,base,0,(hip+chest)/2,(rear+front)/2,1,1,hypot(front-rear,chest-hip)/.26,
      -atan2(chest-hip,front-rear),tabby?body:plain)
    for(const s of sides){
      leg(cat,s,false,hip,rear,hindTrack,walk,run,near)
      leg(cat,s,true,chest,front,foreTrack,walk,run,near)
    }
    const lick=groom*(.82+.18*sin(beat*3))
    // Walking profiles (Depositphotos 546525040, 440409592 seated).
    // The mobile shoulder passes under the head. Keep the nose level
    // as the withers rise and fall, with a higher carriage at rest.
    const walkOut=walk*(1-sit)*(1-sleep)
    const hy=chest+.089-.022*walkOut+.008*sit-.166*sniff-.085*lick-.048*stalk-.108*sleep-.45*bob
    const hz=front+.099+.054*walkOut-.004*sit+.035*sniff-.01*sleep-.023*lick
    const turn=cat.look*(1-groom)*(1-sleep)+1.12*lick+3.46*sleep
    const hx=lerp(.041*sin(turn)+.012*lick,.065,sleep)
    const headZ=lerp(hz+.038*(cos(turn)-1),.087,sleep)
    if(near){
      // Continuous dorsal line, belly, breast and nape. Bend the
      // last rings towards the atlas behind the ears, not the chin.
      const pelvis=rear-.012,mid=(rear+front)/2
      skin.chain(tuck([
        [0,hip,pelvis-.078,0,0],[0,hip,pelvis-.066,.054,.063],
        [0,hip+.018*sit,pelvis-.033,.073,.084+.015*sit],[0,hip+.047*sit,pelvis,.077,.092+.017*sit],
        [0,hip-.002+.075*sit,lerp(pelvis,mid,.48),.072,.091+.011*sit],
        [0,(hip+chest)/2-.002+.009*run+.044*sit,mid,.068,.09],
        [0,lerp(hip,chest,.8)-.007+.021*sit,lerp(mid,front,.47),.072,.092],
        [0,chest-.005,front-.026,.072,.092],
        [0,chest+.006,front+.008,.069,.09],
        [hx*.24,lerp(chest,hy,.36),lerp(front,headZ,.39),.062,.07],
        [hx*.63,lerp(chest,hy,.71),lerp(front,headZ,.68),.056,.058],
        [hx*.9,lerp(chest,hy,.94),lerp(front,headZ,.86),.049,.049],
        [hx,hy,headZ,0,0]
      ],curledBack,sleep),sleep)
    }else if(sleep<.55){
      link(root,base,0,chest,front,hx,hy,headZ,.06,.063,fur)
      link(root,bib,0,chest-.04,front+.032,hx,hy-.034,headZ+.016,.039,.035,fur)
    }
    head.makeRotationFromEuler(rot.set(cat.nod+.58*sniff+.8*lick+.078*stalk+.18*sleep,turn,.26*lick+.7*sleep,'YXZ'))
      .scale(scale.setScalar(kitten?1.24:1)).setPosition(hx,hy,headZ).premultiply(root)
    face(cat,time,near,beat)
    let tx=.034*sleep,ty=lerp(hip+.034,.058,sleep),tz=lerp(rear-.04,-.149,sleep)
    const plume=near?[[0,ty,tz+.026,0,0],[tx,ty,tz,.023,.023]]:null
    for(let i=0;i<11;i++){
      const lift=(1-run)*(1-stalk)*(.25+.16*i+.52*cat.friendly-.58*walk)+.09*sin(beat-i*.48)
      const a=lerp(lift,i<5?-.72:0,sit+sleep)
      const curl=lerp(.25*sin(beat*.72-i*.35)-.34*cat.look,.33*i,sit+sleep)
      const arc=.4+.193*i
      const u=lerp(tx+.031*sin(curl)*cos(a),.15*sin(arc),sleep)
      const v=lerp(Math.max(.021,ty+.031*sin(a)),.029+.013*cos(arc),sleep)
      const w=lerp(tz-.031*cos(curl)*cos(a),-.15*cos(arc),sleep)
      const r=.022-.00086*i
      if(near)plume.push([u,v,w,r,r])
      else link(root,i>=9||i===6||i===3?mark:base,tx,ty,tz,u,v,w,r,r,tail)
      tx=u;ty=v;tz=w
    }
    if(near){
      const prev=plume.at(-2)
      plume.push([tx+.39*(tx-prev[0]),ty+.39*(ty-prev[1]),tz+.39*(tz-prev[2]),0,0])
      skin.chain(plume)
      skin.finish(root,coat)
    }
  }
  function finish(){
    shadows.visible=shadows.count>0
    if(shadows.visible)shadows.instanceMatrix.needsUpdate=true
    for(const mesh of batches){
      mesh.visible=mesh.count>0
      if(!mesh.visible)continue
      for(const attribute of [mesh.instanceMatrix,mesh.instanceColor]){
        attribute.clearUpdateRanges()
        attribute.addUpdateRange(0,mesh.count*attribute.itemSize)
        attribute.needsUpdate=true
      }
    }
  }
  return {draw,finish,reset(){
    for(let i=0;i<used;i++)coats[i].mesh.visible=false
    used=0
    shadows.count=0
    for(const mesh of batches)mesh.count=0
  }}
}
