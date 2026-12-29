import {material} from '../../architecture/materials.js'
import {facetedBay,cantedPlan} from '../../architecture/masonry/facetedBay.js'
import {mitredRange} from '../../architecture/mitredRange.js'
import {streetRange,projection,stoneLight} from '../../architecture/stoneRange.js'
import {throughPassage} from '../../architecture/passage.js'
import {portals} from '../../architecture/portal.js'
import {crossGable} from '../../architecture/gable.js'
import {archPath} from '../../architecture/profiles.js'
import {face,pi,pitch,sides,stack} from '../../architecture/range.js'
import {runMoulding} from '../../architecture/geometry/moulding.js'
import {revolve,samples} from '../../architecture/geometry/surfaces.js'
import {arms} from '../../architecture/ornament/sculpture.js'
import {carving,rosette} from '../../architecture/ornament/relief.js'
import {clock} from '../../architecture/clock.js'
import {gate,picket} from '../../architecture/craft/wrought.js'
import {band,bath,bone,chalk,entry,iron,lead,oak,plane,rag,red,sash,shopCase,slate,spout} from './aldatesDetail.js'

const granite=material('ashlar','#835448'),mull=material('wood','#76462b')
const chilmark=material('ashlar','#c6b394')
const order=[[0,-.021],[0,.056],[.017,.086],[.032,.086],[.038,.071],[.054,.071],
  [.06,.105],[.075,.118],[.091,.118],[.106,.102],[.111,.088],[.137,.088],[.148,.113],
  [.156,.113],[.156,.138],[.168,.154],[.197,.154],[.211,.144],[.211,-.022]]
function hood(f,x,y,r,h,scale=1,colour=bath){
  runMoulding(f,{plane:'elevation',colour,path:archPath(x,y,r,h,true).map(p=>[...p,0]),
    section:order.map(([u,v])=>[scale*u,v*scale])})
}

function shaft(f,x,z,b,t,r,colour){
  const roll=[[0,1.46],[.44,1.46],[.49,1.32],[.55,1.32],[.61,1.41],[.74,1.41],[.84,1.17],
    [.96,1.07],[1.03,1.15],[1.17,1.15],[1.22,1]]
  const section=[...roll.map(([y,a])=>[b+y*r,a*r]),[t-1.92*r,r],[t-1.86*r,1.11*r],
    [t-1.76*r,1.11*r],[t-1.72*r,r],[t-.41*r,1.51*r],[t-.32*r,1.68*r],[t,1.68*r]]
  revolve(f,colour,section,{x,z,steps:18,range:380,caps:true})
  for(const k of [-1,0,1]){
    const a=k*1.08
    rosette(f,{x:x+1.21*r*Math.sin(a),y:t-r,z:z+1.22*r*Math.cos(a),size:1.034*r,colour:bath,petals:5})
  }
}
function foil(f,x,y,w){
  const g=carving(f,{x,y,size:w,z:.018,colour:rag})
  g.block(0,0,-.052,.996,.996,.097,.019)
  const loop=samples(52,t=>{
    const a=2*pi*t,r=.347+.067*Math.cos(4*a)
    return [r*Math.cos(a),r*Math.sin(a),.074]
  },true)
  g.tube(loop,.047,{loop:true})
  g.child(0,0,0,1,0,.67).slab(loop.map(p=>p.slice(0,2)),.042,.012)
}

// Taunt/Minn POX0066232 and POX0109294 show the older hall. Use only
// Buckeridge's bay and the three storeys of shutters beyond Wyatt's.
// The splay of the survey line makes a right-angled rear run through
// the draper. Start parallel with its back and finish on Hare's gable.
export function savingsBank(s){
  const start=[348.541116,344.020404],joint=[352.55,347.077],end=[357.7,351]
  const source='POX0109294 and POX0066232, pre-Hare fabric. Carfax from Queen St POX0103584 (1907).'
  function plot(id,from,to,leftBoundary,rightBoundary,eaves,rise,wall){
    return mitredRange({id:'aldates/'+id,period:1907,from,to,depth:9.2,eaves,wall,source,
      inferred:'Survival of shutters, attic and oriel, positions within the kink and obscured rear elevations.',
      leftBoundary,rightBoundary,frontDepth:.87,roof:{kind:'pitched',cover:slate,rise}},plane(s,from,to))
  }
  const boundary=[361.71,343.93]
  const shop=plot('shutters',start,joint,[355.4,341.77],boundary,12.14,2.56,chalk)
  const f=shop.front
  shopCase(f,{head:2.893,tint:'#413835',entry:1,lights:2,trade:'cloth',shelves:2,stall:.49})
  for(const [i,n] of [3,3,2].entries()){
    const y=[4.915,7.863,10.642][i],h=[1.958,1.901,1.607][i],w=n===3?.796:1.026
    for(let j=0;j<n;j++){
      const x=(j-(n-1)/2)*(n===3?1.493:2.551)
      sash(f,'sash-'+i+'-'+j,x,y,w,h,2,2)
      band(f,x,y+h/2+.018,w+.239)
      for(const k of sides){
        const u=x+k*(w/2+.214)
        for(const d of sides)f.box(u+d*.158,y,.065,.054,h,.075,'#535449')
        for(const d of [-1,0,1])f.box(u,y+d*(h/2-.039),.069,.357,.077,.078,'#535449')
        for(let a=0;a<2;a++){
          const m=Math.floor((h/2-.078)/.061)
          for(let v=0;v<m;v++)f.box(u,y+(a-1)*h/2+.041+(v+.5)*(h/2-.078)/m,.063,
            .276,.021,.078,'#67675a',0,0,.79)
        }
      }
    }
    for(const k of sides)sash(shop.rear,'yard-'+i+'-'+k,k*1.127,y,1.03,1.61)
  }
  band(f,0,11.9,f.w,bath,0,true)
  const {front:g,rear,ridge}=plot('savings-bank',joint,end,boundary,[370.16,346.38],12.16,3.74,rag)
  const a=crossGable(g,'attic',{x:0,z:.028,width:g.w,depth:4.87,eaves:12.16,rise:3.74,wall:bath,cover:slate,coping:bath})
  for(const k of sides){
    a.opening({id:'lancet-'+k,kind:'pointed',x:k*.619,y:13.433,width:.645,height:1.87,lights:1,bars:0,rows:4})
    hood(a,k*.619,14.007,.323,.361,.74)
    for(const y of [2.48,6.53,10.34])sash(rear,'yard-'+y+'-'+k,k*1.39,y,1.24,2.06)
  }
  const bay=facetedBay(g,g,{id:'oriel',plan:cantedPlan({width:4.702,frontWidth:2.946,projection:1.05}),
    base:4.755,top:11.926,wall:bath,
    support:{strips:[[[4.024,.41,.04],[4.156,.556,.274],[4.202,.59,.302],[4.301,.59,.302],
      [4.342,.681,.493],[4.493,.811,.717],[4.544,.94,.887],[4.589,.94,.887],[4.689,1,1],[4.755,1,1]]]}})
  for(const [j,p] of bay.leaves.entries()){
    const n=j===1?3:1,w=j===1?.718:.835
    for(let i=0;i<n;i++){
      const u=(i-(n-1)/2)*.921
      for(const y of [6.512,10.256]){
        p.opening({id:'lancet-'+i+'-'+y,kind:'pointed',x:u,y,width:w,height:2.727,lights:1,bars:1,rows:5,trim:bath})
        hood(p,u,y+1.3635-.56*w,w/2,.56*w,.45)
      }
      foil(p,u,8.384,.482)
    }
  }
  for(const y of [4.777,7.932,8.666,11.771])bay.band(y,bath,
    [[-.006,0],[.051,0],[.082,.024],[.082,.041],[.069,.047],[.069,.059],[.104,.076],[.104,.105],[-.006,.138]])
  g.opening({id:'bank',x:-.732,y:2.302,width:2.733,height:3.374,kind:'pointed',lights:3,bars:1,
    rows:5,rise:1.051,trim:bath})
  hood(g,-.732,2.938,1.367,1.051,1.31)
  entry(g,'door',1.777,1.196,2.743,oak.tint,.397)
  band(g,1.777,3.284,1.651)
  for(const x of [-2.619,1.001,2.593])shaft(g,x,.086,.257,3.275,.139,bath)
  g.course({y:.481,height:.212,depth:.298,material:bath})
  stack(g,ridge[1]-1.009,15.84,-4.6,3,red)
}

// Rivers' opening is pointed even where each sash is square beneath
// the spring. The central and end shafts belong to the pier between
// the orders. Turn the abacus out under the common springing.
function arcade(f,x,n,pitch,base,spring,rise,r){
  const a=x-(n-1)*pitch/2
  for(let i=0;i<n;i++){
    const u=a+i*pitch
    f.opening({id:'arcade-'+i,x:u,kind:'pointed',width:2*r,height:spring-base+rise,
      y:(base+spring+rise)/2,rise,lights:1,bars:0,rows:3,trim:bone,sill:false})
    hood(f,u,spring,r,rise,Math.min(1.45,(pitch/2-r)/.211))
    for(const k of sides){
      const j=u+k*(r+.098)
      shaft(f,j,.106,base,spring,.064,bath)
      band(f,j,spring-.012,.222,rag,.061)
    }
    f.box(u,spring-.03,.022,r*2,.083,.149,bone)
    f.box(u,(base+spring)/2,.012,2*r,.059,.109,bone)
    for(const k of sides)f.box(u+k*(r-.034),(base+spring)/2,.019,.014,spring-base,.083,bone)
  }
  band(f,x,base-.139,n*pitch)
}
function frieze(f,x,y,width,n){
  band(f,x,y-.439,width,rag)
  band(f,x,y+.291,width)
  const step=(width-.548)/n
  for(let i=0;i<=n;i++){
    const u=x+(i-n/2)*step
    foil(f,u,y,.546)
    if(i===n)continue
    const v=u+step/2,w=step-.601
    const g=carving(f,{x:v,y,colour:rag})
    g.block(0,0,-.029,w,.556,.095,.01)
    for(const k of sides)g.block(0,k*.234,.038,w,.058,.056,.007)
    for(let j=0;j<4;j++)rosette(f,{x:v+w*((j+.5)/4-.5),y,z:.064,size:Math.min(.397,w/4),colour:bath,petals:6})
  }
}

function postalDoor(f){
  f.door({id:'oak',width:2.26,height:3.011,sill:.144,paint:oak.tint,trim:oak.tint,paired:true})
  f.box(0,.061,.105,2.93,.16,.596,rag)
  f.sign('POST OFFICE',0,3.311,.049,2.305,.276,bath.tint,'#655241')
  hood(f,0,3.152,1.261,1.562,2.21)
  // Carved achievement in the tympanum. Shield and crown schematic.
  arms(f,{y:3.914,z:.032,size:.749,colour:bath,charge:g=>{
    g.block(0,.032,-.014,.043,.935,.032,.004)
    g.block(0,.022,-.014,.924,.043,.032,.004)
    for(const k of sides)for(const j of [0,1,2]){
      const r=g.child(k*.216,-k*(.112+j*.106),0,.076)
      r.oval(0,0,0,1.168,.391,.485)
      r.oval(-1.12,.255,.049,.476,.473,.56)
      r.tube([[.93,0,0],[1.435,.27,0],[1.393,.683,0],[1.15,.7,0]],.118)
    }
  }})
  for(const k of sides){
    for(let i=0;i<3;i++){
      const u=k*(1.219+.154*i),z=.066+.128*i
      f.cyl(u,.497,z,.132,.159,.691,rag,12)
      shaft(f,u,z,.821,3.16,.084,granite)
    }
    foil(f,k*1.721,4.573,.454)
    f.beam(k*1.683,3.487,.053,0,5.43,.053,.107,bath)
  }
  rosette(f,{y:5.075,z:.041,colour:bath,size:.329})
  band(f,0,5.439,f.w)
}

function headOffice(f){
  const depth=4.59,h=17.913
  f.box(0,(13.54+h)/2,-depth/2,f.w,h-13.54,depth,chilmark)
  postalDoor(f)
  arcade(f,0,3,1.197,5.666,8.114,.736,.419)
  for(const k of sides){
    sash(f,'porter-'+k,k*.762,10.749,1.061,1.973,1,2)
    stoneLight(f,'top-'+k,k*.762,12.751,1.065,1.032,2,0)
    foil(f,k*.762,11.978,.39)
  }
  for(let i=-6;i<=6;i++)rosette(f,{x:i*.304,y:9.417,z:.034,size:.251,colour:bath})
  for(const y of [9.55,13.385])band(f,0,y,f.w,rag)
  // POX0106136 (1909) shows the open-looking belfry stage, later
  // dismantled. The blind lancets are read from POX0012016.
  for(let i=0;i<4;i++){
    const g=face(f,0,-depth/2,i*pi/2)
    const wall=face(g,0,depth/2)
    for(const k of sides){
      wall.box(k*1.992,15.813,.051,.517,4.594,.196,bath)
      wall.box(k*1.992,18.111,.044,.578,.112,.304,rag)
    }
    for(const x of [-1.07,0,1.07]){
      const drawn=carving(wall,{x,z:.007,colour:'#716853'})
      const path=[[-.382,14.998],[.382,14.998],...archPath(0,16.674,.382,.626,true).reverse()]
      drawn.slab(path,-.009,.021,.006)
      hood(wall,x,16.674,.385,.626,.722)
      for(const k of sides){
        shaft(wall,x+.437*k,.069,14.973,16.674,.051,bath)
        const u=x+k*.173
        hood(wall,u,16.506,.159,.241,.22)
        wall.box(u,15.767,.031,.286,1.422,.035,'#968671')
      }
      wall.box(x,15.754,.067,.049,1.577,.062,bath)
    }
    for(const y of [14.751,17.633])band(wall,0,y,depth,bath,0,true)
    for(let j=-7;j<=7;j++)wall.box(.236*j,14.652,.064,.094,.234,.178,rag)
  }
  f.box(0,h,-depth/2,depth,.118,depth,lead)
}

function postWindows(f){
  const w=f.w-4.59,centre=2.295,p=(w-.685)/5
  arcade(f,centre,5,p,6.232,8.61,1.067,.788)
  const cut=centre+p*.744
  const a=-f.w/2+4.59
  for(let i=0;i<3;i++){
    const step=(cut-a-.518)/3,x=a+.296+(i+.5)*step
    stoneLight(f,'office-'+i,x,3.198,step-.353,3.805,2,1,{trim:mull,rows:2})
    for(const k of sides)shaft(f,x+k*(step/2-.113),.068,1.261,3.859,.058,bath)
    band(f,x,5.128,step-.048)
    band(f,x,1.135,step)
  }
  for(let i=-2;i<=2;i++){
    const u=centre+p*i
    sash(f,'stores-'+i,u,11.655,1.196,1.847,1,2)
    band(f,u,12.596,1.375)
  }
  for(const y of [10.331,13.271])band(f,centre,y,w,bath,0,true)
  for(let j=0;j<47;j++){
    const x=centre+w*((j+.5)/47-.5)
    f.box(x,13.033,.067,.14,.241,.202,bath)
    f.box(x,12.952,.039,.168,.082,.134,rag)
  }
  const bay=f.w/2-cut,u=cut+bay/2
  const box=projection(f,'posting',face(f,u,1.09),{width:bay,base:-.74,top:5.831,depth:1.09,wall:chilmark})
  box.opening({id:'counter',kind:'pointed',x:0,y:2.673,width:2.642,height:3.582,lights:3,bars:1,
    rows:3,rise:1.294,trim:mull})
  hood(box,0,3.17,1.321,1.294,1.711)
  for(const k of sides)shaft(box,k*1.427,.111,.851,3.167,.106,bath)
  band(box,0,.75,3.183)
  band(box,0,3.118,bay)
  clock(box,3.787,.103,.343,{face:'#eee3c8',marks:iron.tint,rim:oak})
  for(let j=0;j<60;j++){
    const a=j*pi/30
    box.box(.316*Math.sin(a),3.787+.316*Math.cos(a),.249,.005,.021,.007,iron,0,-a)
  }
  for(const k of sides){
    box.box(k*.925,1.726,.063,.777,1.231,.123,oak)
    box.box(k*.925,1.924,.131,.657,.752,.024,bone)
    for(let j=0;j<9;j++)box.box(k*.925,1.656+j*.058,.147,.504,.008,.006,iron)
    box.box(k*.925,1.388,.139,.533,.086,.041,iron)
    box.box(k*.925,1.444,.159,.569,.028,.065,lead)
  }
  frieze(box,0,5.547,bay,2)
  frieze(f,(a+cut)/2,5.705,cut-a,3)
  band(f,centre,6.072,w)
  // The area rail turns into the flank of the clock bay. No freestanding
  // posting box in the fenced section (POX0012016).
  const length=cut-a
  const n=Math.ceil(length/.169)
  for(let i=0;i<=n;i++)picket(f,{x:a+i*length/n,y:.164,z:1.095,height:1.149,twisted:false,colour:iron})
  for(const y of [.228,.966])f.box((a+cut)/2,y,1.095,length,.041,.046,iron)
  f.box(centre,.017,.576,w,.259,1.153,rag)
  f.obstacle(centre,.574,w,1.153)
  spout(f,13.249,a+.158,true)
  spout(f,13.249,f.w/2-.172,true)
}

const portal=portals({stone:rag.tint,trim:bath.tint})
const postSource='Rivers, Building News 22 Aug 1879 and Jackson’s Oxford Journal (Oxford History, St Aldate’s Post Office). POX0106136, POX0012016. Street View July 2026, 374.16 421.93 and 371.32 413.64.'
function postal(id,depth,eaves,rise,wall){
  return {id:'aldates/'+id,period:1909,depth,eaves,wall,source:postSource,
    inferred:'Tower dimensions, carved detail, clock setting, finishes, rear windows and roof lanterns.',
    roof:{kind:'pitched',rise,cover:slate}}
}

export function postOffice(s){
  const g=plane(s,[366.5,435],[358.75,417.1])
  const {model,front:f,rear}=streetRange(postal('post-office',17,13.54,2.952,chilmark),g)
  const x=(4.59-f.w)/2
  const tower=projection(model,'entrance',face(f,x,1.269),{width:4.59,base:-.927,top:13.54,depth:1.269,wall:chilmark})
  tower.obstacle(0,-.631,4.59,1.272)
  headOffice(tower)
  postWindows(f)
  for(let i=-2;i<=2;i++)for(const y of [2.756,7.602,11.745])sash(rear,'office-'+y+'-'+i,i*3.711,y,1.621,2.243)
  // The southern carriage gates stand behind the opening in the 1910s
  // view. The left wicket has its own jamb and is not one of the leaves.
  const wing=plane(s,[368.1,439.3],[366.5,435])
  const {front, rear:exit}=throughPassage(wing,postal('post-shop',12,13.285,2.38,chilmark),
    {id:'sorting-entry',x:.517,width:2.711,height:4.567,clearance:3.35})
  pitch(wing,0,13.285,-6,wing.w,12,2.38,slate,chilmark)
  portal(front,{x:.517,width:2.711,height:4.567,depth:12,spring:3.35,rear:exit})
  gate(face(front,.517,-.338),{width:2.685,height:3.487,spacing:.156,colour:iron})
  front.obstacle(.517,-.338,2.711,.116)
  entry(front,'wicket',-1.647,.865,2.429,oak.tint)
  arcade(front,0,2,1.856,5.666,8.114,.891,.642)
  for(const k of sides){
    sash(front,'upper-'+k,k*.907,11.198,1.209,2.215,3,4)
    for(const y of [6.635,11.107])sash(exit,'work-'+k+'-'+y,k*1.081,y,1.21,2.201)
  }
  band(front,0,9.542,wing.w)
  band(front,0,13.032,wing.w,bath,0,true)

  const office=plane(s,[330.22,427.31],[336.53,441.24])
  const work=streetRange({...postal('sorting-office',16.15,10.68,2.87,red),gableEnds:sides},office)
  for(const p of [work.front,work.rear,...Object.values(work.ends)]){
    for(let j=0;j<4;j++){
      const u=p.w*((j+.5)/4-.5)
      for(const y of [2.24,5.687,9.021])sash(p,'sort-'+j+'-'+y,u,y,1.731,2.16,4,5)
    }
    band(p,0,6.987,p.w)
  }
  for(let j=-1;j<=1;j++){
    const u=4.28*j
    // Sit the lights on two raised timber kerbs following the pitch.
    for(const k of sides)office.box(u+k*1.457,12.127,-4.02,.074,.219,6.382,oak,0,0,.342)
    for(let k=-2;k<=2;k++){
      office.box(u+k*.622,12.238,-4.02,.607,.08,6.31,'#778183',0,0,.342)
      office.box(u+k*.622-.305,12.291,-4.02,.049,.09,6.382,lead,0,0,.342)
    }
  }
}
