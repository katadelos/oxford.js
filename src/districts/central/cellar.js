import * as T from 'three'
import {marketGrid,aisles} from '../../survey/marketSurvey.js'
import {world} from '../../survey/southRoads.js'
import {stairDoor} from './hall.js'

export const threshold=world(...marketGrid(aisles[1]+2.34,stairDoor))
export const outside=world(...marketGrid(aisles[1],stairDoor))
const floor=-1.4,run=.3,steps=11,depth=2.25
const sides=[-1,1],pi=Math.PI
const chairs=[[-1.57,.43,.86],[1.63,-.33,-.94]]

export function clearCellar(x,z){
  if(z>depth-.2)return x>.6&&x<1.86&&z<6.94
  return Math.abs(x)<2.42&&z>-2.03&&!(Math.abs(x)<1.22&&z<-.62)
    &&chairs.every(([u,v])=>Math.hypot(x-u,z-v)>.68)
}

function texture(w,h,paint,u=1,v=1){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  paint(c.getContext('2d'))
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.set(u,v)
  map.anisotropy=4
  return map
}
function flower(g,x,y,r,c){
  g.save();g.translate(x,y)
  g.fillStyle=c
  for(let i=0;i<8;i++){
    g.rotate(pi/4)
    g.beginPath();g.ellipse(0,r*.58,r*.19,r*.42,0,0,2*pi);g.fill()
  }
  g.fillStyle='#f8cd81';g.fillRect(-r*.16,-r*.16,r*.32,r*.32)
  g.restore()
}
function wallpaper(g){
  g.fillStyle='#235341';g.fillRect(0,0,128,192)
  g.strokeStyle='#64805a';g.lineWidth=3
  for(const d of sides){
    g.beginPath();g.moveTo(64,0);g.bezierCurveTo(64,57,64+d*112,82,64,192);g.stroke()
    for(let i=0;i<4;i++){
      g.fillStyle='#8c9a66';g.beginPath()
      g.ellipse(64+d*(12+i*7),139-i*16,5,13,d*.64,0,2*pi);g.fill()
    }
  }
  flower(g,64,72,27,'#bdad69')
}
function carpet(g){
  const colours=['#372030','#ddad66','#822c29','#192f38','#ce8d54','#932e29']
  for(const [i,m] of [0,9,16,26,78,85].entries()){
    g.fillStyle=colours[i];g.fillRect(m,m,900-2*m,640-2*m)
  }
  for(let x=50;x<900;x+=50)for(let y=50;y<640;y+=45){
    const border=x===50||x===850||y===50||y===590
    const r=Math.abs(x-450)/340+Math.abs(y-320)/210
    flower(g,x,y,border?21:r<1?17:11,border?'#db9556':r<1?'#162e3b':'#cc7443')
  }
  for(const [i,r] of [184,170,154,115].entries()){
    g.fillStyle=colours[i];g.beginPath()
    for(let j=0;j<16;j++){
      const a=j*pi/8,b=j%2?r*.66:r
      g.lineTo(450+1.32*b*Math.cos(a),320+b*Math.sin(a))
    }
    g.fill()
  }
  flower(g,450,320,84,'#dc9755')
}

// Fictional cutaway. The two surveyed levels overlap at the origin, so
// only the interior is drawn once the visitor closes the market door.
export function cellar(top){
  const scene=new T.Scene(),rise=(top-floor)/steps
  const level=z=>floor+rise*T.MathUtils.clamp((z-depth)/run,0,steps)
  const brass=new T.MeshStandardMaterial({color:0xe7ac54,metalness:.42,roughness:.25})
  const dark='#241619',wood='#60321d',oak='#91502e',iron='#161b20',copper='#bc6338'
  const materials=new Map()
  function mesh(parent,shape,x,y,z,c){
    if(!materials.has(c))materials.set(c,c.isMaterial?c:new T.MeshStandardMaterial(c.isTexture?{map:c}:{color:c}))
    const m=new T.Mesh(shape,materials.get(c))
    parent.add(m);m.position.set(x,y,z)
    return m
  }
  const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,24,16)
  function box(x,y,z,w,h,d,c,parent=scene){
    const m=mesh(parent,cube,x,y,z,c);m.scale.set(w,h,d);return m
  }
  function oval(x,y,z,w,h,d,c,parent=scene){
    const m=mesh(parent,sphere,x,y,z,c);m.scale.set(w,h,d);return m
  }
  function cyl(x,y,z,r,h,c,parent=scene){
    return mesh(parent,new T.CylinderGeometry(r,r,h,24),x,y,z,c)
  }
  function pipe(points,r,c){
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
    mesh(scene,new T.TubeGeometry(curve,48,r,10),0,0,0,c)
  }
  const glow=new T.MeshBasicMaterial({color:'#ffedbb'})
  function lamp(x,y,z,power){
    const light=new T.PointLight(0xffda94,power,6)
    scene.add(light);light.position.set(x,y,z)
    oval(x,y,z,.116,.145,.116,glow)
    cyl(x,y+.15,z,.085,.06,brass)
  }
  scene.add(new T.HemisphereLight(0xffefd9,0xffc5a2,.85))
  lamp(0,.91,.28,6)
  cyl(0,1.25,.28,.017,.36,brass)
  mesh(scene,new T.CylinderGeometry(.12,.34,.17,32),0,1.075,.28,brass)
  const paper=texture(128,192,wallpaper,10,4)
  box(0,1.46,0,5.6,.12,4.7,'#e0c298')
  for(let i=0;i<25;i++)box(0,floor-.05,-2.16+i*.18,5.3,.1,.178,[wood,oak,'#753d21'][i%3])
  function wall(x,z,length,yaw){
    const group=new T.Group()
    scene.add(group);group.position.set(x,0,z);group.rotation.y=yaw
    box(0,0,-.05,length,2.8,.1,paper,group)
    box(0,-.95,0,length,.9,.04,wood,group)
    for(let u=.1;u<length;u+=.48)box(u-length/2,-.94,.035,.055,.82,.04,oak,group)
    for(const y of [-1.33,-.53,1.3])box(0,y,.04,length,.1,.09,oak,group)
    for(const y of [-.46,1.235])box(0,y,.06,length,.02,.05,brass,group)
  }
  wall(0,-depth,5.3,0)
  for(const d of sides)wall(2.65*d,0,4.5,-d*pi/2)
  wall(-1.15,depth,3,pi);wall(2.375,depth,.55,pi)
  box(0,floor+.012,.35,3.56,.018,2.54,texture(900,640,carpet))
  const shade=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:texture(128,128,g=>{
    const falloff=g.createRadialGradient(64,64,0,64,64,63)
    falloff.addColorStop(0,'#140806dc');falloff.addColorStop(1,'#14080600')
    g.fillStyle=falloff;g.fillRect(0,0,128,128)
  })})
  for(const [x,z,w,d] of [[0,-1.25,3.4,1.9],...chairs.map(([x,z])=>[x,z,1.7,1.65])]){
    mesh(scene,new T.PlaneGeometry(w,d),x,floor+.023,z,shade).rotation.x=-pi/2
  }
  for(const d of sides)for(let i=0;i<80;i++)box(d*1.82,floor+.01,-.9+i*.0315,.095,.009,.014,'#cda877')

  // Stone stair with a quarter turn at the street door.
  const stair=1.225,end=depth+steps*run
  const brick=texture(256,128,g=>{
    g.fillStyle='#aa9173';g.fillRect(0,0,256,128)
    for(let i=0;i<4;i++)for(let j=-1;j<4;j++){
      g.fillStyle=['#814332','#683828','#934d37'][(i+j+3)%3]
      g.fillRect(j*64+i%2*32,i*32,61,29)
    }
  },4,7)
  for(let i=0;i<steps;i++){
    const z=depth+(i+.5)*run,y=level(z)
    box(stair,y-rise/2,z,1.76,rise,run,'#9b8065')
    box(stair,y,z-.14,1.76,.018,.035,brass)
  }
  box(stair,top-.06,6.35,1.75,.12,1.6,oak)
  box(stair,top,7.2,1.9,5,.1,brick)
  box(stair,top+2.45,4.7,1.9,.12,5,wood)
  box(stair,(top+3.85)/2,2.3,1.75,top+1.05,.1,wood)
  for(const d of sides){
    box(stair+d*.925,top-.3,4.7,.1,5.6,5,brick)
    for(const h of [.85,1.13]){
      const x=stair+d*.74
      pipe([[x+d*.15,floor+h,depth+.02],[x,floor+h,depth+.05],
        [x,level(3)+h,3],[x,level(5)+h,5],[x,top+h,end],[x+d*.15,top+h,end+.06]],.032,h===.85?brass:iron)
    }
  }
  box(.385,top+1.14,6.37,.08,2.28,1.29,'#234338')
  oval(.48,top+1,5.92,.06,.06,.06,brass)
  lamp(1.89,top+1.8,5.8,5)
  lamp(.57,.89,3.1,3)
  cyl(.46,1.04,3.1,.025,.24,brass).rotation.z=pi/2
  cyl(1.99,top+1.95,5.8,.025,.23,brass).rotation.z=pi/2

  for(const [x,z,angle] of chairs){
    const chair=new T.Group(),velvet='#923736'
    scene.add(chair);chair.position.set(x,floor,z);chair.rotation.y=angle
    for(const d of sides){
      for(const k of sides)cyl(d*.32,.18,k*.29,.048,.35,wood,chair)
      oval(d*.392,.55,0,.12,.2,.447,velvet,chair)
      oval(d*.39,.63,.35,.112,.11,.11,'#af5140',chair)
      for(let j=0;j<6;j++)oval(d*.39,.49+j*.035,.449,.011,.011,.011,brass,chair)
    }
    box(0,.29,0,.84,.19,.76,wood,chair)
    oval(0,.43,.055,.418,.141,.398,'#b34d40',chair)
    oval(0,.75,-.309,.48,.55,.173,velvet,chair).rotation.x=-.14
    for(let j=-1;j<=1;j++)oval(j*.18,.87,-.166-j*j*.014,.026,.025,.025,wood,chair)
  }
  // Flanged copper feeds and braided leads terminate behind the machine.
  for(const d of sides)for(let i=0;i<3;i++){
    const x=d*(1.83+i*.21),y=.65-i*.25,z=-2.11+i*.1
    cyl(x,y,-2.24,.092,.08,brass).rotation.x=pi/2
    pipe([[x,y,-2.27],[x,y,z],[x-d*.17,y,z],[d*.74,y,z],[d*(.46-i*.08),y-.14,z],
      [d*(.39-i*.08),-.38,-1.8],[d*.27,-.51,-1.5]],i?.023:.043,i===1?iron:copper)
    for(const k of [.91,1.53])cyl(d*k,y,z,.059-i*.009,.05,brass).rotation.z=pi/2
  }
  const desk=new T.Group()
  desk.position.set(0,floor+.79,-1.28);scene.add(desk)
  box(0,-.055,0,2.03,.11,.97,oak,desk)
  box(0,-.099,0,2.06,.021,1,brass,desk)
  box(0,-.025,0,1.85,.055,.87,'#173834',desk)
  for(const d of sides){
    box(.75*d,-.44,0,.42,.67,.8,wood,desk)
    for(let i=0;i<3;i++){
      box(.75*d,-.23-i*.215,.407,.38,.18,.042,oak,desk)
      oval(.75*d,-.23-i*.215,.45,.058,.022,.024,brass,desk)
    }
  }
  lamp(-.74,-.11,-1.41,1.65)
  cyl(-.74,-.41,-1.41,.024,.41,brass)
  cyl(-.74,-.58,-1.41,.135,.05,brass)
  mesh(scene,new T.CylinderGeometry(.102,.21,.21,32),-.74,-.05,-1.41,'#236046')
  const walnut=new T.MeshStandardMaterial({roughness:.23,map:texture(512,128,g=>{
    g.fillStyle='#743219';g.fillRect(0,0,512,128)
    for(let y=0;y<145;y++){
      g.strokeStyle=y%5?'#cd7d433b':'#290f0a99'
      g.beginPath()
      for(let x=0;x<=512;x+=4)g.lineTo(x,y-9+Math.sin(x*.026+y*.03)*6+Math.cos(x*.063)*2)
      g.stroke()
    }
  })})
  box(0,.062,0,1.01,.119,.76,walnut,desk)
  box(0,.035,0,1.02,.012,.77,brass,desk)
  box(0,.154,.196,.91,.07,.34,iron,desk).rotation.x=.17
  box(0,.196,-.16,.96,.27,.36,walnut,desk)
  for(const d of sides)box(.47*d,.149,.191,.06,.113,.359,walnut,desk).rotation.x=.17
  const keys=new Map()
  for(const [i,row] of ['1234567890','QWERTYUIOP','ASDFGHJKL','ZXCVBNM'].entries()){
    for(const [j,key] of [...row].entries()){
      const x=(j-(row.length-1)/2)*.081,y=.247-i*.013,z=.081+i*.07
      const cap=cyl(x,y,z,.031,.039,brass,desk)
      keys.set(key,cap)
      const label=texture(64,64,g=>{
        g.fillStyle='#201a19';g.fillRect(0,0,64,64)
        g.fillStyle='#ffedbb';g.textAlign='center';g.font='bold 41px Georgia';g.fillText(key,32,46)
      })
      mesh(cap,new T.CircleGeometry(.027,24),0,.02,0,new T.MeshBasicMaterial({map:label})).rotation.x=-pi/2
      oval(0,.021,0,.027,.009,.027,new T.MeshPhongMaterial({transparent:true,opacity:.21,shininess:80}),cap)
    }
  }
  box(0,.18,.353,.41,.04,.046,brass,desk)
  const rolls=['Operator','Intelligence'].map((name,i)=>{
    const roll=new T.Group()
    desk.add(roll);roll.position.set(0,.32+i*.25,.025-i*.26)
    cyl(0,0,0,.066,.808,iron,roll).rotation.z=pi/2
    for(const d of sides){
      cyl(d*.41,0,0,.045,.12,brass,roll).rotation.z=pi/2
      cyl(d*.48,0,0,.071,.055,walnut,roll).rotation.z=pi/2
      box(d*.36,-.127,0,.055,.26,.075,brass,roll)
    }
    const sheet=texture(768,288,()=>{})
    const page=mesh(roll,new T.PlaneGeometry(.645,.242),0,.137,.064,new T.MeshBasicMaterial({map:sheet}))
    page.rotation.x=-.29
    let last
    return text=>{
      if(last===text)return
      last=text
      const g=sheet.image.getContext('2d')
      g.fillStyle='#f8e9c6';g.fillRect(0,0,768,288)
      g.fillStyle='#86331d';g.font='bold 26px Georgia';g.fillText(name,32,39)
      g.fillStyle='#241917';g.font='32px monospace'
      const lines=[]
      let rest=text
      while(rest.length>36){
        const split=rest.lastIndexOf(' ',36)
        const count=split>0?split:36
        lines.push(rest.slice(0,count))
        rest=rest.slice(count).trimStart()
      }
      lines.push(rest)
      lines.slice(-5).forEach((line,j)=>g.fillText(line,32,86+j*43))
      roll.position.x=-.003*lines.at(-1).length+.052
      sheet.needsUpdate=true
    }
  })
  cyl(.71,.025,.21,.104,.05,iron,desk)
  oval(.71,.079,.21,.092,.073,.092,brass,desk)
  const hammer=new T.Group()
  desk.add(hammer);hammer.position.set(.54,.055,.21)
  box(0,.042,0,.014,.11,.014,iron,hammer)
  oval(0,.099,0,.023,.023,.023,brass,hammer)
  cyl(.71,.157,.21,.023,.034,brass,desk)
  return {scene,level,rolls,keys,hammer}
}
