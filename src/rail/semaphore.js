import * as T from 'three'
import {metalwork} from './metalwork.js'

const black='#222322',iron='#3a3936',grey='#655e53',bolt='#827769',timber='#6e5740',
  white='#e6dfc9',red='#b63220',sides=[-1,1],pi=Math.PI
const angle=pi/4,spindle=-.201,throwArm=.194,miniature=.341
const lampX=-.319,lampY=-.018
// The second glass must turn into the *same* aperture in the lamp.
const glasses=[[lampX,lampY],[(lampX-lampY)*Math.SQRT1_2,(lampX+lampY)*Math.SQRT1_2]]

// A separate mesh for each rigid assembly. Reuse the castings from
// post to post. Only the arm, balance lever and vertical rod move.
function casting(build){
  const group=new T.Group(),m=metalwork(group)
  function rod(x,y,z,r,length,paint,axis='y',n=10){
    const end=length/2
    m.turn(x,y,z,[[0,-end],[r,-end],[r,end],[0,end]],paint,axis,n)
  }
  function face(points,z,depth,paint){
    const n=points.length
    const x=points.reduce((u,p)=>u+p[0],0)/n,y=points.reduce((u,p)=>u+p[1],0)/n
    m.surface(5,n,paint,(i,j)=>{
      const [a,b]=points[j%n],w=[0,.985,1,1,.985,0][i]
      return [x+(a-x)*w,y+(b-y)*w,z+[-.5,-.5,-.405,.405,.5,.5][i]*depth,
        [1,1,.78,.72,.93,.96][i]]
    })
  }
  function box(x,y,z,w,h,d,paint){
    face([[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]],z,d,paint)
  }
  function bar(x,y,X,Y,z,w,d,paint){
    const a=w/(2*Math.hypot(X-x,Y-y)),u=a*(Y-y),v=a*(x-X)
    face([[x+u,y+v],[X+u,Y+v],[X-u,Y-v],[x-u,y-v]],z,d,paint)
  }
  function nut(x,y,z,r=.013){
    rod(x,y,z,.012+r,.007,black,'z')
    rod(x,y,z-.008,r,.018,grey,'z',6)
    rod(x,y,z-.019,r*.49,.007,bolt,'z')
  }
  build({m,rod,face,box,bar,nut})
  m.finish()
  return group.children[0]
}

// Timber masts 6 in at the cap, taper 1 in 60. Rungs 1/2 in round on
// 10 1/4 in centres. Tim Venton, gwr.org.uk/no-semaphoresigs.html,
// Mells Road, Newbury bay starter, Winchcombe lamp, Dyffryn balance.
function timberPost({m,rod,box,nut},x,bottom,top,cap=true){
  const section=[[-1,-.89],[-.89,-1],[.89,-1],[1,-.89],[1,.89],[.89,1],[-.89,1],[-1,.89],[-1,-.89]]
  const radius=y=>.0762+(top-y)/120
  const paint=(a,b,c)=>m.surface(2,8,c,(i,j)=>{
    const y=[a,a+.07,b][i],r=radius(y),[u,v]=section[j]
    return [x+u*r,y,v*r,[.7,.94,1][i]]
  })
  if(bottom<=0)paint(bottom,1.12,iron)
  paint(bottom<=0?1.12:bottom,top,white)
  if(bottom<=0){
    for(const y of [.14,.93]){
      const d=2*radius(y)+.018
      box(x,y,0,d,.053,d,black)
      nut(x,y,-d/2)
    }
    box(x,.018,0,.45,.157,.432,'#686055')
  }
  if(!cap)return
  box(x,top-.024,0,.177,.052,.177,black)
  rod(x,top+.015,0,.053,.071,white)
  // Ventilated cast ball and a separate, pale spike.
  m.turn(x,top,0,[[.041,.041],[.075,.064],[.099,.101],[.105,.154],
    [.092,.198],[.048,.228],[.026,.237]],'#562e22','y',20)
  for(let j=0;j<9;j++){
    const a=j*2*pi/9
    rod(x+.099*Math.cos(a),top+.145,.099*Math.sin(a),.009,.081,black,'y',6)
  }
  m.turn(x,top,0,[[.054,.221],[.045,.273],[.009,.521],[.001,.53]],white,'y',12)
}

function ladder({m,box,rod},height){
  const front=.359,pitch=.26035,slope=.126
  const depth=y=>front+(height-y)*slope
  const length=height*Math.hypot(1,slope)
  for(const k of sides){
    const x=k*.135
    m.surface(1,4,iron,(i,j)=>{
      const y=i*height,[u,v]=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]][j]
      return [x+u*.009,y,depth(y)+v*.026]
    })
    box(x,.061,depth(0),.075,.122,.092,black)
    for(let y=1.54;y<height;y+=1.963){
      box(x*.87,y,depth(y)/2,.035,.042,depth(y)+.046,iron)
      rod(x,y,depth(y),.014,.039,bolt,'x',6)
    }
  }
  const spacing=pitch*height/length
  for(let y=height-.159;y>.09;y-=spacing)rod(0,y,depth(y),.00635,.31,grey,'x',8)
  m.pipe([[.135,height-.028,front],[.135,height+.329,front],[.132,height+.476,.229],
    [.097,height+.493,.068]],.014,iron)
  box(-.135,height,.203,.062,.041,.36,iron)
}

function stage({m,box,bar,rod,nut},x,y,span){
  const left=x-span/2,right=x+span/2
  for(const z of [.161,.52]){
    box(x,y-.06,z,span+.02,.091,.048,iron)
    for(const u of [left+.06,right-.06]){
      bar(.046,y-.56,u,y-.076,z,.047,.039,iron)
      nut(u,y-.049,z-.034)
    }
  }
  for(let i=0;i<4;i++)box(x,y+.012,.147+.121*i,span,.043,.115,i%2?timber:'#826b53')
  for(const u of [left+.021,right-.021]){
    for(const z of [.136,.579]){
      rod(u,y+.458,z,.014,.974,iron)
      rod(u,y+.058,z,.023,.063,black)
    }
  }
  for(const h of [.47,.926])m.pipe([[left+.021,y+h,.124],[left+.021,y+h,.55],
    [left+.069,y+h,.579],[right-.069,y+h,.579],[right-.021,y+h,.55],
    [right-.021,y+h,.124]],.012,iron)
}

function lantern({m,box,rod,face,nut},x,y){
  x+=lampX
  y+=lampY
  box(x+.112,y-.17,.001,.405,.032,.211,black)
  face([[x+.295,y-.156],[x+.295,y-.34],[x+.251,y-.226],[x+.085,y-.156]],.002,.036,iron)
  nut(x+.271,y-.231,-.02,.011)
  m.turn(x,y,0,[[.093,-.158],[.126,-.148],[.126,-.127],[.113,-.122],
    [.113,.132],[.121,.137],[.121,.148],[.087,.166],[.071,.18],[.071,.243],
    [.092,.254],[.092,.27],[.049,.278],[.04,.301],[0,.301]],black,'y',22)
  for(let i=0;i<9;i++){
    const a=2*pi*i/9
    rod(x+.07*Math.cos(a),y+.21,.07*Math.sin(a),.009,.044,grey,'y',6)
  }
  m.turn(x,y,0,[[.081,-.06],[.1,-.112],[.099,-.138],[.092,-.145],
    [.084,-.144],[.08,-.13],[.069,-.151],[0,-.161]],iron,'z',24)
  rod(x,y,.093,.055,.065,iron,'z')
  rod(x,y,.128,.035,.011,'#c6b98b','z')
  box(x-.107,y,.031,.02,.19,.026,grey)
  m.pipe([[x-.117,y+.058,.032],[x-.141,y+.199,.033],[x-.119,y+.298,.033],
    [x,y+.327,.033],[x+.119,y+.298,.033],[x+.141,y+.199,.033],[x+.117,y+.058,.032]],.0075,iron)
}

function bearing(f,x,h){
  const {box,rod,nut}=f
  lantern(f,x,h)
  box(x,h,-.118,.204,.279,.062,black)
  for(const i of sides)for(const j of sides)nut(x+i*.07,h+j*.107,-.151,.012)
  rod(x,h,0,.053,.36,iron,'z',16)
  rod(x,h,.17,.074,.044,grey,'z',16)
}

function pulley({m,box,nut,rod},x,y){
  box(x-.125,y,.031,.281,.089,.208,iron)
  nut(x-.089,y,-.087)
  m.turn(x,y,.232,[[.073,-.019],[.075,-.012],[.068,0],[.075,.012],
    [.073,.019],[.051,.019],[.051,-.019],[.073,-.019]],iron,'x',18)
  rod(x,y,.232,.018,.074,grey,'x')
  for(let i=0;i<4;i++){
    const a=pi*i/2
    m.pipe([[x,y,.232],[x,y+.059*Math.cos(a),.232+.059*Math.sin(a)]],.007,iron)
  }
  // The short chain turns around the pulley into a pull wire.
  m.pipe([[x,y+.086,.302],[x,y,.302],[x,y-.054,.281],[x,y-.071,.233],
    [x,y-.071,-.115],[x,y-.071,-1.77]],.004,iron)
  box(x,-.01,-1.672,.048,.571,.055,timber)
  rod(x,.241,-1.677,.024,.036,iron,'x')
}

// McKenzie & Holland's power gear at Yarnton. The Engineer, 27 Aug
// 1909 pp. 214–15. The motor drives the rod through a clutch. Enclosure
// dimensions and the mount under the second doll are inferred.
function powerCase({box,rod,nut},x,y){
  box(x,y,.128,.324,.504,.272,black)
  box(x,y,.252,.322,.452,.072,grey)
  box(x,y,.291,.29,.395,.029,iron)
  for(const j of sides)for(const k of sides)rod(x+j*.123,y+.164*k,.312,.014,.016,bolt,'z',6)
  box(x,y+.255,.117,.345,.041,.343,grey)
  rod(x+.145,y-.034,.109,.112,.241,iron,'x',16)
  rod(x+.268,y-.034,.109,.086,.014,grey,'x',14)
  rod(x+.185,y+.191,.192,.038,.148,black)
  for(const k of sides)nut(x+.087*k,y-.184,-.09)
}

function mast(f,type,h){
  const {box,rod,nut,m,bar}=f
  const electric=type==='electric'||type==='junction'
  if(type==='shunt'){
    const head=h-.124
    box(0,(head-.127)/2,0,.192,head+.127,.222,black)
    box(0,.161,0,.354,.082,.312,iron)
    box(0,head-.016,0,.212,.035,.245,grey)
    box(0,h-.06,0,.068,.168,.061,black)
    box(0,head-.182,-.112,.148,.221,.023,iron)
    for(const k of sides){
      rod(.145*k,.208,0,.017,.037,grey,'y',6)
      nut(.049*k,head-.099,-.121,.008)
      nut(.049*k,head-.264,-.121,.008)
    }
    rod(0,head-.181,-.133,.016,.024,grey,'z',6)
    return
  }
  if(type!=='existing'){
    timberPost(f,0,-.41,h+.249)
    ladder(f,type==='junction'?4.58:h-.83)
  }
  if(type==='junction'){
    stage(f,.844,4.58,2.438)
    for(const z of [-.079,.083]){
      bar(.045,3.16,1.814,4.525,z,.079,.045,white)
      box(.88,4.48,z,2.046,.146,.043,white)
      for(let i=0;i<5;i++){
        const x=.084+.353*i
        bar(x,3.217+i*.263,x+.337,4.433,z,.037,.051,iron)
        nut(x+.337,4.421,z-.027)
      }
    }
    timberPost(f,1.795,4.394,5.942)
    powerCase(f,1.795,4.142)
    rod(1.85,4.323,.203,.019,.414,iron)
    m.pipe([[.12,1.34,.11],[.154,2.915,.136],[.277,3.398,.136],[1.677,4.41,.136],
      [1.742,4.118,.136]],.012,black)
    bearing(f,1.795,5.702)
  }else if(type!=='existing')stage(f,-.174,h-.948,.798)
  bearing(f,0,h)
  if(type==='distant')return
  if(electric){
    powerCase(f,0,1.566)
    m.pipe([[.098,.012,.11],[.117,.235,.172],[.114,1.069,.177],[.1,1.358,.175]],.017,black)
  }else{
    box(0,.866,.139,.218,.246,.064,black)
    rod(0,.866,.192,.05,.119,grey,'z')
    pulley(f,.304,.314)
  }
}

// Face towards the approaching driver (-Z). The post's left hand as
// seen from the footplate is positive X. A red fishtail with a white
// chevron belongs to the period before the change to yellow distants.
// RailSigns §4.35–4.48: miniature arm without the later disc, white
// "on" light after 1904. Paint and inner faces of castings inferred.
function blade({face,rod,nut,box,m,bar},kind){
  const long=kind==='tall',shunt=kind==='shunt',distant=kind==='distant'
  const tip=long?1.524:1.2192,r=long?.157:.139
  for(const j of sides){
    const paint=j<0?red:white,stripe=j<0?white:black
    const z=spindle+j*.012
    if(distant){
      for(const k of sides){
        face([[0,0],[tip-.14,0],[tip,r*k],[0,r*k]],z,.024,paint)
        face([[tip-.674,0],[tip-.477,0],[tip-.337,r*k],[tip-.534,r*k]],
          z+j*.013,.004,stripe)
      }
    }else{
      box(tip/2,0,z,tip,r*2,.024,paint)
      if(!shunt)box(tip*.648,0,z+j*.014,.213,2*r,.004,stripe)
    }
  }
  box(.054,0,spindle-.028,.218,.247,.019,iron)
  for(const k of sides){
    bar(.034,0,.154,.099*k,spindle-.045,.041,.019,black)
    nut(.142,.088*k,spindle-.061)
    nut(.035,.085*k,spindle-.05,.01)
  }
  face([[.048,.103],[-.246,.088],[-.138,-.267],[.057,-.12]],spindle,.042,black)
  for(const [x,y] of glasses){
    m.turn(x,y,spindle,[[.091,-.043],[.097,-.052],[.109,-.052],[.122,-.036],
      [.128,-.023],[.128,.011],[.118,.023],[.098,.027],[.093,.021],[.091,-.043]],iron,'z',24)
    m.turn(x,y,spindle,[[.091,.017],[.092,-.031],[.082,-.04],[.014,-.045],[0,-.045]],
      x===lampX?(shunt?'#9b9183':'#5a1c17'):'#173e40','z',18)
    for(const a of [-.41,2.74])nut(x+.11*Math.cos(a),y+.11*Math.sin(a),spindle-.053,.008)
  }
  m.turn(0,0,spindle,[[.067,.01],[.073,-.046],[.066,-.059],[.053,-.066],
    [.04,-.066],[.032,-.083],[0,-.083]],iron,'z',18)
  nut(0,0,spindle-.084,.019)
  // Blinder covers the small white window at the back of the lamp
  // when the arm is off. Both cranks are keyed to the same spindle.
  const [x,y]=glasses[1]
  bar(0,0,x,y,.179,.034,.017,iron)
  rod(x,y,.179,.071,.016,black,'z',18)
  if(!distant&&!shunt){
    const a=throwArm*Math.cos(angle/2),b=throwArm*Math.sin(angle/2)
    bar(0,0,a,b,.202,.052,.021,iron)
    rod(a,b,.221,.024,.072,grey,'z')
  }
}

function balance({rod,bar,nut}){
  const c=Math.cos(angle/2),s=Math.sin(angle/2)
  bar(-.435*c,-.435*s,.332*c,.332*s,.217,.0635,.015875,iron)
  rod(-.411*c,-.411*s,.22,.09525,.0635,iron,'z',20)
  rod(-.411*c,-.411*s,.253,.067,.009,black,'z',16)
  rod(-.411*c,-.411*s,.265,.025,.024,grey,'z',6)
  rod(0,0,.246,.04,.039,grey,'z',12)
  nut(0,0,.206,.021)
  rod(throwArm*c,throwArm*s,.23,.019,.047,grey,'z',6)
  rod(.321*c,.321*s,.262,.017,.094,grey,'z')
}

function downrod({rod,box},length){
  rod(0,-length/2,.237,.009,length,iron)
  for(const d of [-.058,.058-length]){
    box(0,d,.235,.034,.109,.026,iron)
    rod(0,d,.25,.012,.024,grey,'z',6)
  }
  for(const y of [-.25,-length+.27])rod(0,y,.237,.019,.064,grey,'y',6)
}

function glow(){
  const g=new T.RingGeometry(.059,.245,24,6),values=[]
  const p=g.attributes.position
  for(let i=0;i<p.count;i++){
    const d=Math.hypot(p.getX(i),p.getY(i))
    const value=.34*Math.exp(-Math.max(0,d-.088)*29)
    values.push(value,value,value)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(values,3))
  return g
}

export function semaphoreShop(){
  const stock=new Map()
  function copy(parent,key,build){
    if(!stock.has(key))stock.set(key,casting(build))
    const mesh=stock.get(key).clone()
    parent.add(mesh)
    return mesh
  }
  const circle=new T.CircleGeometry(.091,24),halo=glow()
  const optics=[['#7c1a10','#ff3017'],['#154653','#6bfda2'],['#b7b49e','#fff3b2']].map(([a,b])=>({
    day:new T.Color(a),night:new T.Color(b),
    glass:new T.MeshBasicMaterial({color:a}),
    flare:new T.MeshBasicMaterial({color:b,transparent:true,depthWrite:false,
      blending:T.AdditiveBlending,vertexColors:true})
  }))
  function light(dusk){
    for(const {day,night,glass,flare} of optics){
      glass.color.lerpColors(day,night,dusk)
      flare.opacity=dusk
    }
  }
  function mount(group,type,height){
    copy(group,type+'-'+height,f=>mast(f,type,height))
    if(type==='shunt'){
      const head=copy(group,'miniature',f=>bearing(f,0,0))
      head.position.y=height
      head.scale.setScalar(miniature)
    }
  }
  function fit(parent,type,height,branch){
    const electric=type==='electric'||type==='junction'
    const fixed=type==='distant',shunt=type==='shunt'
    const h=branch?5.702:height,x=branch?1.795:0
    const kind=fixed||shunt?type:h>7.925?'tall':'home'
    const arm=copy(parent,'blade-'+kind,f=>blade(f,kind))
    arm.position.set(x,h,0)
    if(shunt)arm.scale.setScalar(miniature)
    const bottom=branch?4.366:electric?1.821:.866
    const pull=!(fixed||shunt)
    const crank=pull&&!electric&&copy(parent,'weight',balance)
    if(crank)crank.position.y=bottom
    const link=pull&&copy(parent,'pull-'+(h-bottom),f=>downrod(f,h-bottom))
    const chain=crank&&copy(parent,'chain',({rod})=>rod(0,-.5,0,.006,1,black))
    const lights=glasses.map(([u,v],i)=>{
      const j=i===0&&shunt?2:i
      const lens=new T.Mesh(circle,optics[j].glass)
      lens.rotation.y=pi
      lens.position.set(u,v,spindle-.049)
      arm.add(lens)
      const beam=new T.Mesh(halo,optics[j].flare)
      beam.position.set(u,v,spindle-.066)
      beam.rotation.y=pi
      arm.add(beam)
      return {lens,beam}
    })
    let travel=0
    return (clear,dt,night)=>{
      const target=clear?1:0
      const speed=clear?(electric?1.24:1.66):2.08
      travel=dt?travel+T.MathUtils.clamp(target-travel,-speed*dt,speed*dt):target
      const t=travel*travel*(3-2*travel)
      const a=-angle*t,c=Math.cos(a+angle/2),s=Math.sin(a+angle/2)
      arm.rotation.z=a
      if(link)link.position.set(x+throwArm*c,h+throwArm*s,0)
      if(crank){
        crank.rotation.z=a
        chain.position.set(.321*c,.866+.321*s,.302)
        chain.scale.y=chain.position.y-.323
        chain.rotation.z=Math.atan2(.304-chain.position.x,chain.scale.y)
      }
      // Only the glass which has arrived at the aperture is lit.
      for(let i=0;i<2;i++){
        const on=Math.abs(i-t)<.32
        const {lens,beam}=lights[i]
        lens.visible=on
        beam.visible=on&&night>.045
      }
    }
  }
  return {mount,fit,light}
}
