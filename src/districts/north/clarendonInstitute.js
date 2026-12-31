// H W Moore's institute for the Clarendon Press. F J Hall POX0119044
// and POX0119045 (1890s), looking each way along Walton Street. Read
// the two outer gables behind the three bowed heads. The dark bands
// continue round the jambs and the courtyard gate is already open.
// Kelly's 1899, reproduced with the dated carving in Oxford Inscriptions
// (oxfordhistory.org.uk/streets/inscriptions/north/press_institute.html).
// The private entrance on the girls' side is probably the south wicket.
// Date of opening 1893, date on arms 1891. Approximate lettering layout,
// concealed stairs, rear lights, position of court and garden planting.
import {retain} from '../../core/placement.js'
import {facade} from '../../core/facade.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {run,face,pi,sides,groundLevel,gradedSill,pitch,arch,passage,stack} from '../../architecture/range.js'
import {doorcase,light} from '../../union/streetJoinery.js'
import {dress,stone,putty,iron,old,ledge,gutter} from '../../union/streetFabric.js'
import {section,archPath} from '../../architecture/profiles.js'
import {mouldings} from '../../architecture/nearby.js'
import {carving} from '../../architecture/ornament/relief.js'
import {inscription,coronet,arms} from '../../architecture/ornament/sculpture.js'
import {revolve,samples} from '../../architecture/geometry/surfaces.js'
import {fallPipe} from '../../architecture/roofs/eavesIron.js'
import {rail} from '../west/newRoadEdges.js'
import {wicket,border} from './beaumontBorders.js'
import {pavedApron} from '../../survey/pavedApron.js'
import {path,parcel,lawn,gravel} from '../../landscape/cover.js'
import {standard,shrub} from '../../landscape/trees.js'

const red=material('brick','#9b4e36'),dark=material('brick','#733d30'),slate=material('slate','#524f55')
const clay=material('tile','#8b4c39'),shade=material('ashlar','#8d7350')
const cap=[[-.023,0],[.073,0],[.085,.016],[.099,.028],[.111,.031],[.111,.063],[.146,.063],
  [.146,.077],[.168,.077],[.168,.128],[.145,.154],[.036,.173],[-.023,.173]]
const roll=[[-.038,-.021],[-.038,.042],[-.024,.068],[-.016,.076],[.012,.069],[.034,.049],
  [.089,.049],[.112,.087],[.136,.098],[.159,.098],[.176,.085],[.176,-.021]]

function head(f,h,w,main){
  const a=w/2
  const pts=main?[[a,0],[a,.204],
    ...samples(17,t=>[.483+(a-.601)*Math.cos(t*pi/2),.218+1.076*Math.sin(t*pi/2)]),
    [.487,1.437],[.308,1.469],[.182,1.892],[0,1.918]]:[[a,0],[0,1.183]]
  const contour=[...pts.slice(0,-1).map(([x,y])=>[-x,y]),...pts.slice().reverse()]
  const g=carving(f,{y:h,colour:red,range:640})
  g.slab(contour,-.436,.438)
  const draw=mouldings(f,640)
  section(contour.map(([x,y])=>[x,h+y]),roll,(...p)=>draw(reliefColour(main?clay:dress),...p))
  if(!main)return
  revolve(f,reliefColour(clay),[[1.744,.243],[1.89,.232],[1.966,.19],[2.008,.186],
    [2.036,.228],[2.083,.228],[2.107,.149],[2.164,.113],[2.218,.111],[2.311,.148],
    [2.366,.138],[2.422,.096],[2.464,.024]].map(([y,r])=>[y+h,r]),{z:-.154,steps:16,caps:true})
}

function windows(f,n,y,H,base=false){
  const pitch=base?.972:1.021,W=base?.817:.843
  for(let i=0;i<n;i++){
    const x=pitch*(i-(n-1)/2)
    if(base){
      f.opening({id:'cellar-'+i,kind:'segmental',x,y,width:W,height:H,lights:3,bars:2})
      arch(f,x,y+H/2-.226,W/2+.031,.25,.029,.107,dark)
    }else{
      light(f,'range-'+y+'-'+i,x,y,W,H,2,'sash',4,putty,{blind:i===n-1&&y>6?.139:0})
      if(i)f.box(x-pitch/2,y,.017,pitch-W,H,.139,stone)
    }
  }
  if(base)return
  const span=pitch*n+.353
  ledge(f,0,y-H/2-.179,span,cap,.012,dress)
  for(const k of sides){
    const x=k*n*pitch/2
    f.box(x,y,.013,.172,H,.134,stone)
    for(const q of [-.412,-.051,.326])f.box(x+k*.083,y+H*q,.036,.337,.207,.109,dress)
  }
  f.box(0,y+H/2+.093,.009,span,.188,.126,dress)
}

function cartouche(f){
  const g=carving(f,{y:5.657,z:.112,colour:stone,range:320})
  g.block(0,0,-.151,2.19,.984,.172,.023)
  g.block(0,0,.009,2.037,.875,.04,.009)
  arms(f,{y:5.711,z:.167,size:.644,colour:dress,crest:null,charge:g=>{
    coronet(g.child(-.222,.256,0,.287))
    coronet(g.child(.222,.256,0,.287))
    coronet(g.child(0,-.317,0,.265))
    for(const k of sides){
      g.slab([[0,-.146],[.316*k,-.119],[.316*k,.163],[0,.148]],0,.073,.016)
      for(let i=0;i<4;i++)g.block(k*.156,.092-.053*i,.074,.218,.013,.012)
    }
  }})
  for(const [text,x,y] of [['SUM',-.743,5.825],['VIA',.743,5.825],['VERITAS',.718,5.39],['VITA',-.731,5.39]])
    inscription(f,{text,x,y,z:.164,height:.091,advance:.783,colour:shade})
  inscription(f,{text:'1891',y:5.264,z:.181,height:.111,colour:shade})
  inscription(f,{text:'DOMINUS ILLUMINATIO MEA',y:5.628,z:.335,height:.027,advance:.817,colour:shade})
}

function porch(f){
  const spring=3.752,r=1.239,rise=1.133
  const sill=1.604
  // The flights are flanked by brick parapets. The lights and panels
  // of the double door are behind the deep alternating arch stones.
  doorcase(f,0,2.278,spring-sill,{id:'entrance',sill,fan:rise,round:true,paired:true,
    kind:'panelled',setback:1.069,wall:stone,paint:'#483423',trim:'#654735'})
  const step=retain(f,'entrance-steps')
  for(let i=0;i<9;i++){
    const y=sill-i*.167,d=.276+i*.241
    step.box(0,y-.096,d/2,2.976,.19,d,old)
    step.box(0,y-.023,d,2.993,.046,.043,dress)
  }
  step.obstacle(0,1.118,3.028,2.232)
  for(const k of sides){
    const x=k*1.691
    step.box(x,.857,.977,.407,2.481,2.271,red)
    step.box(x,2.132,.982,.462,.187,2.353,stone)
    rail(face(step,x,.984,pi/2),-.972,.972,2.221,0,.61,'porch-rail-'+k)
    for(let i=0;i<9;i++){
      const width=i%2?.419:.503
      f.box(k*(r+width/2),1.961+.209*i,.067,width,.206,.226,i%2?red:dress)
    }
    f.box(k*1.483,spring-.071,.086,.574,.103,.277,dress)
    for(let j=0;j<4;j++)f.box(k*(r+.041),2.739,.106+j*.021,.028,1.836,.071,dress)
  }
  const stonework=carving(f,{colour:dress,range:640}),brickwork=carving(f,{colour:red,range:640})
  for(let i=0;i<19;i++){
    const a=pi*(i+.008)/19,b=pi*(i+.992)/19,H=i%2?.381:.47
    const arc=(t,d)=>[(r+d)*Math.cos(t),spring+(rise+d)*Math.sin(t)]
    const arc1=Array.from({length:6},(_,j)=>arc(a+j*(b-a)/5,H))
    const arc2=Array.from({length:6},(_,j)=>arc(b+j*(a-b)/5,0))
    const voussoir=i%2?brickwork:stonework
    voussoir.slab([...arc1,...arc2],-.034,.223,.006)
  }
  const draw=mouldings(f,320)
  section(archPath(0,spring,r-.057,rise,false),
    [[0,-.039],[0,.167],[.013,.195],[.042,.205],[.055,.187],[.075,.148]],(...p)=>draw(reliefColour(stone),...p))
  cartouche(f)
}

function pavilion(model,f,x,width,main){
  const z=main?.736:.302,h=main?8.981:8.441
  const frame=face(f,x,z),thickness=x?z:1.78
  frame.cut=facade(frame,width,h,-1.416,red,x?Math.max(.407,thickness):thickness)
  const front=model.elevation(x===0?'entry':'bay-'+x,frame,{width,base:-1.416,top:h,wall:red})
  if(x===0)f.aperture({x:0,width,base:-1.416,top:8.421})
  else if(z<.407)f.aperture({x,width,base:-1.416,top:8.421})
  f.block(x,z/2,width,z,false)
  head(front,h,width,main)
  pitch(face(front,0,-2.031,pi/2),0,h-.018,0,4.076,width,main?1.435:1.173,slate,red)
  for(const y of [5.172,h-.142])ledge(front,0,y,width+.114,cap,.003,stone)
  if(x)ledge(front,0,1.847,width+.114,cap,.003,stone)
  if(x){
    windows(front,main?2:1,.919,1.426,true)
    windows(front,main?3:2,3.607,2.373)
  }else porch(front)
  if(!main){
    arch(front,0,4.872,1.009,.479,.028,.104,dark)
    for(const k of sides)front.box(k*1.062,4.904,.038,.134,.222,.129,stone)
  }
  windows(front,main?3:2,main?7.457:7.016,main?2.089:1.886)
}

// The arched side door is part of the lower garden wall. Return the
// leaves past the jambs. Keep the entire line through to the court.
function southPassage(s,f){
  const gate=face(f,14.726,2.827)
  gate.w=4.164
  passage(gate,.369,2.228,.803,1.748,.452,red)
  arch(gate,0,1.748,.868,.524,.111,.186,dress)
  const draw=mouldings(gate,320),tint=reliefColour(dress)
  section(archPath(0,1.748,.967,.631,false),[[0,.125],[0,.246],[.019,.265],[.039,.264],[.058,.233],[.058,.014]],(...p)=>draw(tint,...p))
  const leaves=face(gate,0,-.389)
  leaves.w=1.651
  wicket(leaves,-1,2.122)
  for(const k of sides){
    gate.box(k*1.461,2.253,-.131,1.243,.103,.502,stone)
    gate.box(k*1.461,2.289,-.14,1.244,.062,.451,dress)
  }
  const p=(u,v)=>f.survey(u,v)
  parcel([p(12.69,2.76),p(16.73,2.76),p(15.079,-17.213),p(12.69,-19.667)],gravel)
  path([p(14.726,3.689),p(14.726,.11),p(14.41,-9.7),p(13.827,-17.219),p(13.55,-20.179),p(9.71,-21.208)],1.38)
  pavedApron(f,14.035,-3.466,1.382,5.545,2,8,.058,.058)
  border(s,p(12.924,-1.009),p(12.924,-6.429),1,.841)
}

function grounds(s,f){
  const pt=(x,z)=>f.survey(x,z),base=-26.142
  parcel([pt(-14.388,-19.48),pt(14.531,-19.48),pt(13.579,-33.423),pt(-14.173,-33.508)],lawn)
  path([pt(-13.96,3.579),pt(-13.925,-9.272),pt(-13.24,-18.64),pt(-12.875,-20.88),pt(-10.55,-21.131)],1.14)
  path([pt(-13.4,-20.94),pt(13.64,-20.94)],1.054)
  pavedApron(f,-13.036,-21.396,26.078,.904,34,1,.028,.032)
  // Chalk singles lines and a slack cord net. The chalk follows the
  // slope of the yard rather than a horizontal slab across the grade.
  const chalk=(x,z,X,Z)=>{
    const length=Math.hypot(X-x,Z-z),count=Math.ceil(length/1.31)
    for(let j=0;j<count;j++){
      const t=j/count,u=(j+1)/count
      const a=x+(X-x)*t,b=z+(Z-z)*t,A=x+(X-x)*u,B=z+(Z-z)*u
      f.beam(a,groundLevel(f,a,b)+.024,b,A,groundLevel(f,A,B)+.024,B,.047,putty)
    }
  }
  for(const k of sides){
    for(const x of [6.4,11.885])chalk(k*x,base-4.115,k*x,base+4.115)
    chalk(-11.885,base+k*4.115,11.885,base+k*4.115)
    const z=base+4.812*k
    f.cyl(0,groundLevel(f,0,z)+.513,z,.048,.051,1.104,iron,12)
    f.obstacle(0,z,.099,.099)
  }
  chalk(-6.4,base,6.4,base)
  const net=retain(f,'tennis-net')
  for(let j=0;j<=96;j++){
    const q=j/48-1,z=base+4.812*q,y=groundLevel(f,0,z)
    const rise=.914+.15*q*q
    net.box(0,y+rise/2,z,.006,rise,.006,iron)
    if(j===0)continue
    const u=q-1/48,Z=base+4.812*u,Y=groundLevel(f,0,Z)
    for(let i=1;i<=9;i++){
      const t=i/9
      net.beam(0,y+t*rise,z,0,Y+t*(.914+.15*u*u),Z,i===9?.027:.006,i===9?putty:iron)
    }
  }
  f.obstacle(0,base,.058,9.625)
  for(const x of [-12.62,-7.54,3.07,9.434,12.297]){
    standard(s,...pt(x,-32.23),x<0?6.721:4.719,x<0?'maple':'orchard',{spread:.651})
    for(const k of sides)shrub(s,...pt(x+k*.698,-32.23),1.009+.14*k)
  }
  border(s,pt(-11.783,-19.694),pt(-3.366,-19.694),-1)
  border(s,pt(3.165,-19.694),pt(10.661,-19.694),-1)
}

function windowsAtRear(f,x,i){
  f.opening({id:'lower-'+i,kind:'segmental',x,y:1.086,width:1.204,height:1.439,lights:3,bars:2})
  arch(f,x,1.589,.629,.244,.032,.157,dark)
}

export function institute(s){
  const f=run(-47.2,-206.2,-45.4,-180.9)
  const d=19.48,w=f.w,h=8.421
  const {model,front,rear,ends}=streetRange({id:'clarendon-institute/main',depth:d,eaves:h,
    wall:red,period:'1909',frontDepth:1.091,rearDepth:.441,gableEnds:sides,endDepth:{'-1':.451,1:.451},
    roof:{rise:0,cover:slate},eavesTrim:false,
    source:'F J Hall POX0119044, POX0119045, Kelly’s 1899, Oxford Inscriptions',
    inferred:'Dating of inscription layout, gymnasium windows and garden arrangement'},f,()=>{
      pitch(f,0,h,-3.78,w,7.56,3.147,slate,red)
      pitch(f,0,h,-13.52,w,11.92,2.882,slate,red)
    })
  for(const y of [1.847,5.172])for(const k of sides)ledge(front,k*(w/4+1.042),y,w/2-2.084,cap)
  for(const x of [-8.47,-2.733,2.733,8.47]){
    light(front,'lobby-'+x,x,3.621,.658,2.122,2,'sash',4)
    front.cyl(x,6.831,.042,.544,.543,.177,stone,32,0,pi/2)
    front.cyl(x,6.831,.137,.405,.405,.017,'#354042',32,0,pi/2)
    front.box(x,6.831,.151,.821,.048,.075,putty)
    fallPipe(front,x+.517,h-.081,groundLevel(f,x)+.091)
  }
  for(const x of [-10.953,-5.564,0,5.564,10.953])pavilion(model,front,x,Math.abs(x)>10?3.444:4.226,Math.abs(x)<10)
  for(const k of sides){
    const side=ends[k]
    for(const x of [-6.09,-2.109,2.197,6.036]){
      if(k>0&&x===2.197){
        const sill=gradedSill(side,x,1.114,.179)
        doorcase(side,x,1.114,2.112,{id:'side-entry',sill,fan:.381,round:false,setback:.267,
          paint:'#344332',wall:stone,kind:'panelled',paired:false,trim:putty})
      }else light(side,'lower-'+x,x,3.211,1.819,2.229,4,'sash',4)
      light(side,'upper-'+x,x,6.599,1.819,2.142,4,'sash',4)
    }
    stack(f,k*9.274,11.781,-4.216,6,red)
    const left=k<0?-w/2:1.946,right=k<0?-1.946:w/2
    rail(f,left,right,.269,2.827,1.295,'iron-area-'+k)
    f.box((left+right)/2,.031,2.827,right-left,.476,.244,stone)
    f.obstacle((left+right)/2,2.827,right-left,.245)
    const g=face(f,k*1.935,1.396,k*pi/2)
    rail(g,-1.421,1.421,.29,0,1.368,'stair-return')
    g.box(0,.079,0,2.835,.426,.196,stone)
    g.obstacle(0,0,2.835,.197)
  }
  for(let i=-3;i<=3;i++){
    const x=i*3.466
    light(rear,'hall-'+i,x,4.313,1.965,3.217,4,'sash',6)
    ledge(rear,x,2.499,2.211,cap,.017)
    ledge(rear,x,5.937,2.241,cap,.023)
    if(i!==0)windowsAtRear(rear,x,i)
  }
  gutter(rear,h)
  southPassage(s,f)
  grounds(s,f)
}
