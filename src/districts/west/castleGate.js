import {Color} from 'three'
import {retain} from '../../core/placement.js'
import {quadRange} from '../../architecture/masonry/quadRange.js'
import {roofPlanes,roofField} from '../../architecture/roofs/roofPlanes.js'
import {face,pi,sides,stack} from '../../architecture/range.js'
import {mouldings,profiledSupport} from '../../architecture/nearby.js'
import {section,archPath} from '../../architecture/profiles.js'
import {range,elbow,dress,pale,stone,iron,oak,hood,sash,grille,loop,entry,threshold} from './castleStone.js'

const survey='POX0582104, 1876, XXXIII.15.21. AHC/10019 fig 7, NHLE 1369492. Street View Jan 2021, court from 20.80 347.42.'
const uncertain='Police-side canted joints and depth of gate, fittings and rear openings inferred. Hotel openings omitted.'
const ash=new Color(dress.tint),light=new Color(pale.tint),dark=new Color('#736650')

function parapet(f,y,count,corbels=0,inset=0){
  const pitch=f.w/count
  f.box(0,y+.21,-.133,f.w,.45,.54,dress)
  f.box(0,y+.438,-.12,f.w+.085,.094,.63,pale)
  for(let i=0;i<count;i++){
    const x=(i-(count-1)/2)*pitch
    f.box(x,y+.677,-.13,.62*pitch,.415,.54,dress)
    f.box(x,y+.91,-.12,.62*pitch+.085,.1,.64,pale)
  }
  if(!corbels)return
  f.box(0,y-.114,.04,f.w+.062,.212,.37,dress)
  for(let i=0;i<corbels;i++){
    const x=(i-(corbels-1)/2)*(f.w-2*inset)/corbels
    const support=profiledSupport(f,(v,d,w)=>[[x-w,y+v,-.02],[x-w,y+v,d],[x+w,y+v,d],[x+w,y+v,-.02]])
    support(ash,[[-.71,.02,.08],[-.57,.09,.106],[-.475,.185,.106],[-.39,.195,.118],[-.34,.267,.132],[-.215,.267,.132]])
  }
}

// A shallow four-centred arch. Tangency at a common angle allows the
// hood, the chamfer and the oak boarding to follow the same inner edge.
function tudor(radius,spring){
  const r=radius*.41,t=1.14,l=radius-r*(1-Math.cos(t))
  const R=l/(Math.cos(t)-Math.cos(t+.275)),cx=R*Math.cos(t)-l,cy=spring+(r-R)*Math.sin(t)
  const half=[]
  for(let j=0;j<=7;j++){
    const a=j*t/7
    half.push([-radius+r-r*Math.cos(a),spring+r*Math.sin(a)])
  }
  for(let j=1;j<=7;j++){
    const a=t+.275*j/7
    half.push([cx-R*Math.cos(a),cy+R*Math.sin(a)])
  }
  half.at(-1)[0]=0
  return [...half,...half.slice(0,-1).reverse().map(([x,y])=>[-x,y])]
}

function gate(){
  const depth=4.67,r=1.962,spring=3.28
  const {s,front,rear,w,h}=range('gate',[28.53,359.97],[22.34,361.01],depth,7.42,0,survey,uncertain,{pass:r})
  const path=tudor(r,spring),height=path[(path.length-1)/2][1]
  for(const f of [front,rear]){
    f.aperture({x:0,width:r*2,top:height,part:'portal'})
    f.part('portal',{kind:'passage',width:2*r,height,spring,x:0,y:height*.5,z:-depth/2,depth})
    const quad=mouldings(f,640)
    section([[-r,-.8],...path,[r,-.8]],[[0,-.006],[.082,.08],[.147,.08],[.171,.101],[.255,.101],[.28,0]],(...p)=>quad(ash,...p))
    section(path,[[.24,0],[.24,.147],[.27,.188],[.306,.191],[.335,.238],[.407,.238],[.445,0]],(...p)=>quad(light,...p))
    for(let i=1;i<path.length;i++){
      const [a,y]=path[i-1],[b,v]=path[i]
      quad(ash,[a,y,0],[b,v,0],[b,height,0],[a,height,0])
    }
    for(const k of sides){
      f.box(k*(r+.337),spring-.152,.077,.185,.34,.21,dress)
      f.box(k*(r+.337),spring-.344,.112,.261,.105,.26,pale)
    }
    f.box(0,h-.09,0,w+.12,.215,.47,dress)
  }
  // The court can be entered freely. Stop at the locked inner pair,
  // leaving a real vault visible from both sides of the custody line.
  const quad=mouldings(s,640),z=-2.16,fittings=retain(s,'gate-ironwork')
  for(let i=1;i<path.length;i++){
    const [x,y]=path[i-1],[u,v]=path[i]
    quad(dark,[x,y,0],[x,y,-depth],[u,v,-depth],[u,v,0])
  }
  for(const k of sides){
    s.box(k*(r+.11),spring/2-.55,-depth/2,.22,spring+1.1,depth-.04,dress)
    s.box(k*(r+.24),.38,-depth/2,.17,2.76,depth-.17,stone)
    for(const side of sides)for(const y of [.52,2.74]){
      fittings.box(k*r*.5,y,z+side*.114,r-.074,.132,.068,iron)
      for(let i=1;i<10;i++)fittings.box(k*i*r/10,y,z+side*.154,.053,.053,.029,'#756b59',0,pi/4)
    }
    fittings.cyl(k*.18,1.15,z+.16,.056,.056,.149,iron,8,0,pi/2)
  }
  // Close the curved slivers above the last straight saw cuts.
  const backing=new Color('#423122')
  for(let i=1;i<path.length;i++){
    const [a,y]=path[i-1],[b,v]=path[i]
    quad(backing,[a,-.8,z],[b,-.8,z],[b,v,z],[a,y,z])
  }
  const top=x=>{
    let i=1
    while(i<path.length-1&&path[i][0]<x)i++
    const [u,a]=path[i-1],[v,b]=path[i]
    return a+(b-a)*(x-u)/(v-u)
  }
  for(let i=-12;i<12;i++){
    const a=i*r/12,b=a+r/12,tint=new Color(i%2?'#47372b':'#524031')
    for(const side of sides){
      const d=z+side*.086
      quad(tint,[a+.008,-.8,d],[b,-.8,d],[b,top(b),d],[a+.008,top(a),d])
      quad(dark,[a,-.8,d],[a+.008,-.8,d],[a+.008,top(a),d],[a,top(a),d])
    }
  }
  s.block(0,z,2*r,.18)
  s.box(0,(h+height)/2,-depth/2,2*r+.5,h-height,depth-.72,stone)
  for(const t of [-.46,-depth+.46])s.box(0,4.9,t,2*r+.08,.27,.39,oak)
}

function frontRange(){
  // The execution platform outlived the change of entrance. Two sashes
  // under one, twin loops and eight corbels between the two buttresses.
  const a=[13.14,355.02],b=[6.31,350.56]
  const {front:f,rear,s,w,h}=range('old-gate',a,b,6.31,10.89,0,survey,uncertain)
  for(const k of sides){
    const x=k*(w/2-.51)
    f.box(x,4.39,.362,1.01,12.98,.89,dress)
    for(const y of [.61,3.9,9.34,10.87])f.box(x,y,.372,1.104,.174,1.04,pale)
    f.box(x,11.19,.391,1.23,.64,1.13,dress)
    f.box(x,11.55,.392,1.31,.105,1.26,pale)
    sash(f,'former-entrance-'+k,1.37*k,2.02,1.43,1.93,true)
    hood(f,1.37*k,3.15,1.83)
    loop(f,'cross-'+k,k*1.71,8.52,1.31)
  }
  sash(f,'upper',0,5.92,1.61,2.15)
  hood(f,0,7.17,1.97)
  f.course({y:3.98,height:.22,depth:.35,material:dress})
  parapet(f,h,6,8,1.01)
  rear.box(0,h+.11,-.16,w,.28,.4,dress)
  for(const k of sides)face(s,k*w/2,-3.155,k*pi/2).box(0,h+.13,-.14,6.31,.34,.388,dress)
  for(const east of [true,false]){
    const g=range(east?'deputy':'office-wing',...(east?[[22.34,361.01],a]:[b,[-6.19,342.4]]),6.28,7.48,1.11,survey,uncertain)
    const stations=east?[-4.15,-2.25,.67,3.39]:[-5.54,-2.94,.45,3.86,5.79]
    stations.forEach((x,i)=>sash(g.front,'upper-'+i,x,5.49,1.13,1.83))
    if(east){
      for(const [i,x] of [-4.23,-2.4,-.48].entries())grille(g.front,'watch-'+i,x,1.88,i===1?1.16:.72,1.32,i===1?5:3)
      for(const k of sides)sash(g.front,'pair-'+k,3.29+k*.617,1.88,1.04,1.5)
    }else{
      for(const [i,x] of stations.entries()){
        if(i===4)entry(g.front,'staff',x,1.17,2.45,'panelled')
        else if(i===3)grille(g.front,'watch',x,1.98,1.02,1.44,4)
        else sash(g.front,'lower-'+i,x,1.93,1.19,1.63)
      }
    }
    for(const [i,x] of stations.entries()){
      if(i===1)entry(g.rear,'yard',x)
      else grille(g.rear,'grille-'+i,x,2.11,.99,1.28,4)
      sash(g.rear,'upper-'+i,x,5.36,1,1.5)
    }
    for(const p of [g.front,g.rear]){
      for(const y of [.56,2.94,4.45])p.course({y,height:.172,depth:.35,material:dress})
      p.box(0,7.59,-.12,p.w,.372,.4,stone)
      p.box(0,7.82,-.11,p.w+.1,.115,.54,dress)
    }
    if(!east)stack(g.s,2.18,8.3,-3.21,3)
  }
  gate()
  const lock=elbow('watch-return',[18.91,366.27],[23.11,365.62],[22.34,361.01],7.42,survey,uncertain)
  grille(lock,'watch',.56,2.173,1.425,.863,6,1)
  sash(lock,'upper',-.56,5.45,1.069,1.685)
}

export function castleGate(){
  frontRange()
  governor()
  countyPolice()
  newRoad()
}

const villaSource='NHLE 1047047, 1848 house. POX0582104. Court and garden returns in Street View Jan 2021 and Aug 2024.'
const villaEstimate='Entrance now obscured. Oriel section, carving, porch projection and basement levels interpreted.'

function lancets(f,id,x,y,n,h){
  const w=n*.58-.103
  f.opening({id,x,y,width:w,height:h,kind:'pointed',rise:.23,lights:n,rows:h>1.6?5:3,bars:1,trim:pale})
  hood(f,x,y+h/2+.152,w+.34,.25)
}

function porch(f){
  const y=threshold(f,0,1.67,.72),h=y+2.04
  f.door({id:'entrance',width:1.52,height:2.31,sill:y,paint:oak,trim:dress})
  const quad=mouldings(f),path=tudor(.755,h)
  section([[-.755,y],...path,[.755,y]],[[0,.046],[.053,.12],[.12,.12],[.166,.066],[.22,0]],(...p)=>quad(ash,...p))
  for(const k of sides){
    f.box(k*1.046,(h+y)/2,1.18,.163,h-y,.163,oak)
    f.box(k*1.046,h,.622,.173,.193,1.39,oak)
    f.beam(k*1.046,h-.64,1.18,k*1.046,h,.49,.123,oak)
    f.beam(k*1.046,h-.61,1.18,k*.43,h,1.18,.131,oak)
    f.box(k*.612,h+.591,.72,1.615,.102,1.67,'#484f56',0,-k*.635)
    f.beam(k*1.23,h+.089,1.451,0,h+.995,1.451,.168,oak)
  }
  f.box(0,h,1.18,2.3,.192,.18,oak)
  f.box(0,y-.089,.624,2.29,.19,1.28,dress)
  f.gable(0,h+.096,1.172,.176,.847,2.218,oak,pi/2)
  quad(light,[-.211,h+.62,1.31],[.211,h+.62,1.31],[.173,h+.292,1.31],[-.173,h+.292,1.31])
  quad(light,[-.173,h+.292,1.31],[.173,h+.292,1.31],[0,h+.147,1.31])
  f.part('porch',{kind:'porch',x:0,y:h*.5,width:2.46,height:h+1,projection:1.55})
  f.obstacle(0,.622,2.29,1.29)
}

function oriel(f){
  const y=4.51
  f.bay({id:'oriel',width:2.32,frontWidth:1.664,projection:.793,base:y,top:y+1.92,
    joinery:'pointed',lights:3,columns:3,returnLights:1,tiers:[{y:y+.934,height:1.432}],
    surround:dress,trim:pale,courses:[y+.065,y+1.804]})
  const foot=profiledSupport(f,(v,w,d)=>[[-w,y+v,0],[-w*.69,y+v,d],[w*.69,y+v,d],[w,y+v,0]])
  foot(ash,[[-.673,.209,.198],[-.571,.356,.325],[-.273,.981,.678],[-.218,1.109,.76],[-.151,1.165,.78],[-.095,1.173,.86],[0,1.173,.86]])
  f.box(0,y+1.958,.384,2.412,.114,.937,'#595958')
  // NHLE 1047047: carved head. Set the broad brow into the spring
  // of the corbel and let the two cheeks narrow into the chin.
  // Profile and surviving detail of the carving are conjectural.
  const head=profiledSupport(f,(v,w,d)=>[[-w,y+v,-.008],[-w,y+v,d*.75],
    [-w*.637,y+v,d*.944],[0,y+v,d],[w*.637,y+v,d*.944],[w,y+v,d*.75],[w,y+v,-.008]],185)
  head(ash,[[-.998,.016,.112],[-.976,.108,.29],[-.946,.163,.362],[-.872,.196,.386],
    [-.768,.207,.404],[-.711,.196,.375],[-.655,.213,.415],[-.564,.241,.391]])
  const nose=profiledSupport(f,(v,w,d)=>[[-w,y+v,.335],[-w,y+v,d-.021],[0,y+v,d],
    [w,y+v,d-.021],[w,y+v,.335]],185)
  nose(ash,[[-.869,.041,.383],[-.827,.059,.469],[-.773,.036,.451],[-.654,.029,.411]])
  const carving=retain(f,'oriel-carving')
  for(const k of sides){
    carving.ball(.209*k,y-.788,.149,.073,.188,.153,dress.tint)
    carving.beam(.041*k,y-.696,.398,.13*k,y-.716,.374,.027,dress)
    carving.beam(.017*k,y-.903,.387,.073*k,y-.909,.358,.016,dress)
  }
}

function governor(){
  const villa=(id,from,to,d,h)=>range('governor/'+id,from,to,d,h,0,villaSource,villaEstimate)
  // Front faces the enclosed drive along the garden. The much taller
  // return with two isolated lancets looks over the public court.
  const bay=villa('house',[4.57,335.91],[-.52,332.59],8.38,10.68)
  const stair=villa('entrance',[-1.36,333.88],[-4.57,331.79],7.61,10.16)
  const rooms=villa('garden',[-5.26,332.85],[-10.37,329.52],7.75,7.54)
  for(const wing of [bay,stair,rooms]){
    for(const f of [wing.front,wing.rear,wing.left,wing.right]){
      f.course({y:.67,height:.225,depth:.241,material:dress})
      if(wing===rooms){
        f.box(0,7.43,-.12,f.w,.39,.5,dress)
        f.box(0,7.712,-.13,f.w,.175,.612,pale)
      }else if(f===bay.left)parapet(f,wing.h,6,13)
      else parapet(f,wing.h,Math.round(f.w/1.27),wing===bay?Math.round(f.w/.643):0)
    }
  }
  oriel(bay.front)
  lancets(bay.front,'parlour',0,2.27,3,1.931)
  lancets(bay.front,'attic',0,8.38,2,1.426)
  for(const [i,x] of [-2.69,-1.14,1.42].entries())lancets(bay.left,'stair-'+i,x,6.24,i===1?2:1,1.61)
  for(const k of sides)lancets(bay.left,'return-'+k,2.63*k,2.67,1,1.57)
  for(const [i,x] of [-1.46,.92].entries())lancets(bay.rear,'rear-'+i,x,8.31,2,1.39)
  porch(stair.front)
  lancets(stair.front,'landing',0,5.64,2,1.737)
  loop(stair.front,'attic',0,8.14,1.23)
  for(const f of [rooms.front,rooms.right,rooms.rear]){
    lancets(f,'saloon',0,2.54,2,2.122)
    lancets(f,'chamber',0,5.75,2,1.527)
  }
  stack(rooms.s,1.17,7.97,-4.85,3)
  stack(bay.s,.96,10.94,-5.71,4)
}

function countyPolice(){
  // Splay the end against the canted gate. The rear wall must clear
  // the exit of the lock, and ends exactly on the County Hall division.
  const p=quadRange([[43.83,368.51],[28.53,359.97],[29.77,367.73],[39.46,374.43]],{
    id:'oxford-castle/county-police',period:'c.1907',wall:stone,base:-1.85,eaves:6.61,
    source:'AHC/10019 A3, fig A3.1 and plates 12–14. County Police, present by 1850.',
    inferred:'Barred lights on gaol wall retained. Stair, yard side and roof before the restaurant extension inferred.'})
  const [a,b,c,d]=p.plan.map(([x,z])=>[x,6.61,z]),l=[-5.03,8.43,-3.596],r=[3.21,8.43,-3.596]
  roofPlanes(p.s,{faces:[[a,b,r,l],[b,c,r],...roofField([c,d,l,r]),[d,a,l]],colour:'#565860',thickness:.121})
  // The stair turns immediately inside the east end.
  for(const [i,x] of [-6.8,-4.72,-2.64,1.32,4.37,6.87].entries()){
    sash(p.front,'floor-'+i,x,4.85,.989,1.58)
    if(i===4)entry(p.front,'police',x,1.32,2.47,'panelled')
    else sash(p.front,'office-'+i,x,1.85,1.042,1.54,i>=2)
  }
  for(const [i,x] of [-4.147,-1.915,.315].entries())grille(p.rear,'lock-up-'+i,x,2.034,1.19,.692,5,1,.128)
  for(const [i,x] of [-3.74,-.97,1.91,4.26].entries())sash(p.rear,'upper-'+i,x,4.84,.688,1.636)
  grille(p.left,'stair',.39,3.33,.717,1.79,3,2,.128)
  stack(p.s,2.567,8.1,-3.98,3)
  for(const f of [p.front,p.rear])f.course({y:.48,height:.205,depth:.328,material:dress})
}

function newRoad(){
  const source='OCC County Hall collection, New Road postcard c.1910. POX0582104, court garden and stable return.'
  const inferred='Low ridge, four flues and arched centre from postcard. End doors, stable fittings and window spacing estimated.'
  const {s,front:f,rear,w}=range('new-road',[31.44,306.46],[5.91,292.98],5.64,4.28,1.31,source,inferred)
  parapet(f,4.47,19,36)
  f.box(0,4.371,-.114,w,.25,.474,stone)
  f.course({y:.59,height:.226,depth:.346,material:dress})
  f.opening({id:'round-light',x:0,y:2.41,width:2.14,height:2.87,kind:'fan',lights:5,rows:4})
  const path=archPath(0,2.775,1.07,1.07,false),quad=mouldings(f)
  section([[-1.07,.921],...path,[1.07,.921]],[[0,-.03],[.066,.112],[.162,.112],[.19,.032],[.241,.046],[.252,.154],[.304,.154],[.368,-.012]],(...p)=>quad(ash,...p))
  for(const k of sides){
    for(const [i,x] of [3.57,6.8,10.26].entries()){
      grille(f,'slit-'+k+'-'+i,k*x,2.69,.398,1.54,2,0)
      if(i===1)entry(rear,'yard-'+k,k*x,1.253,2.28)
      else sash(rear,'sash-'+k+'-'+i,k*x,2.16,1.196,1.87)
    }
    for(const j of [0,1]){
      const x=k*(w/2-.48-j*9.56)
      s.box(x,5.41,-2.73,.664,4.04,.725,dress)
      for(const y of [6.62,7.35])s.box(x,y,-2.73,.838,.143,.868,pale)
      s.cyl(x,7.799,-2.73,.157,.224,.74,'#917865',8)
      s.flue(x,8.169,-2.73)
    }
    const x=k*(w/2-.37)
    f.box(x,2.093,.232,.782,6.462,.781,dress)
    for(const y of [.67,4.31,5.295])f.box(x,y,.208,.941,.176,.917,pale)
  }
  entry(rear,'coach',0,2.51,2.76)
  const stables=range('stables',[24.23,319.76],[28.74,311.41],5.622,4.29,1.35,source,inferred)
  for(const k of sides){
    entry(stables.front,'stall-'+k,k*2.093,2.656,2.742)
    grille(stables.rear,'vent-'+k,k*2.17,2.58,.875,.602,4)
  }
  sash(stables.left,'tack',0,2.18,1.26,1.64)
}
