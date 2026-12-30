import {samples} from '../architecture/geometry/surfaces.js'
import {building} from '../architecture/building.js'
import {site} from '../core/site.js'
import {placed} from '../core/placement.js'
import {repeatRelief} from '../architecture/nearby.js'
import {carving,ornamentBand} from '../architecture/ornament/relief.js'
import {inscription} from '../architecture/ornament/sculpture.js'
import {centre,bearing,datum,rectangle,resetTheatreDecks} from './sheldonianPlan.js'
import {sheldonianHall} from './sheldonianHall.js'
import {both,pi} from './sheldonianFabric.js'
import {plinth,arcade,casement,upperLight,courses,baluster,balustrade,vase,
  box,field,pilaster,pale,stone,honey,grey,spring,radius,horizontal,casing,wall} from './sheldonianStone.js'
import {doors,lunette,lights} from './sheldonianJoinery.js'
import {hood,royalPortal,lantern} from './sheldonianEntrance.js'
import {mask,tablet} from './sheldonianSculpture.js'
import {schools} from './sheldonianSchools.js'
import {roof} from './sheldonianRoof.js'

// Sheldonian Theatre c.1905. OS north plate and 1876 XXXIII.15.17,
// ORI sections (sheldonianPlan), EA DTM/DSM, Earth 346°, 166°, 76°.
// Minn POX0101367 c.1900 and POX0591116 before 1912. The former fixes
// the pierced parapet against the lead and the deep-seated lantern.
// Street View yqqqGB3ohQJOOswgjjPjMA (Apr 2026) confirms seven
// balusters in a full interval. Use the sections of the surviving
// masonry as an estimate through the 1910 and 1959–60 repairs.
const R=12.1,front=14.96,pitch=.321
const tangent=Math.tan(pitch/2),corner=Math.tan((pi/2-4*pitch)/2)
const stop=-R*corner
const words=['CAROLUS II','D • G • MAG • BRI','','FRAN • ET HIB','REX FI • DEF']
const sides=[stop,1.59,5.43,9.26,12.98]

function fan(){
  const faces=[]
  for(let j=-4;j<=4;j++){
    const yaw=pi+j*pitch,left=j===-4?corner:tangent,right=j===4?corner:tangent
    faces.push({x:R*Math.sin(yaw),z:R*Math.cos(yaw),yaw,
      l:-R*left,r:R*right,left,right,royal:!j,words:words[j+2],index:j})
  }
  for(const k of both){
    for(let i=0;i<4;i++){
      const z=i?(sides[i]+sides[i+1])/2:.03
      const a=z-sides[i],b=sides[i+1]-z
      faces.push({x:k*R,z,yaw:k*pi/2,l:k>0?-b:-a,r:k>0?a:b,
        left:k<0&&!i?corner:0,right:k>0&&!i?corner:0,
        side:k,entry:!i,stair:i===3,index:-k*(5+i)})
    }
  }
  return faces
}
function offset(face,x,z=0,y=0){
  const {yaw}=face,c=Math.cos(yaw),s=Math.sin(yaw)
  return {x:face.x+c*x+s*z,z:face.z+c*z-s*x,y,yaw}
}

function narrow(f,b,t,w){
  for(const k of both)box(f,k*(radius+w/2)/2,.255,spring,-.725,-.133,radius-w/2)
  if(b>.255)box(f,0,.255,b,-.725,-.133,w)
  box(f,0,t,spring,-.725,-.133,w)
}
function lower(f,face){
  const {l,r,entry,stair,royal}=face
  plinth(f,face,royal?1.045:entry?.985:stair?.839:.419,entry||royal||stair)
  arcade(f,face,royal)
  if(stair){
    // The low stair door has its own short light below the lunette.
    for(const k of both)box(f,k*(radius+.839)/2,.255,spring,-.725,-.133,radius-.839)
    for(const k of both)box(f,k*.635,2.821,4.243,-.712,-.133,.408)
    box(f,0,2.322,2.821,-.723,-.133,1.678)
    box(f,0,4.243,spring,-.723,-.133,1.678)
    // The stair light is rectangular even in the round-headed recess
    // (hatxDuFMBXyB8YJltMZT0g, May 2014).
    const cap=carving(f,{range:800,colour:honey})
    cap.slab([...samples(32,t=>[radius*Math.cos(t*pi),spring+radius*Math.sin(t*pi)]),
      [-.5955,spring],[-.5955,spring+.866],[.5955,spring+.866],[.5955,spring]],-.742,.542)
    doors(f,1.678,2.322,-.411)
    horizontal(f,honey,-.925,.925,0,0,[[-.761,-.812],[.543,-.812],[.543,-.173],[.351,-.171],
      [.351,-.026],[.344,-.015],[.006,0]])
    lantern(f,0,2.364,-.058,.7)
    const stonework=carving(f,{colour:pale,range:800})
    for(let i=-3;i<=3;i++)stonework.slab([[i-.5,0],[i+.5,0],[i+.5,1],[i-.5,1]]
      .map(([u,v])=>[u*(.249+.072*v),2.322+v*(.354-.042*Math.abs(i))]),-.155,.079,.006)
  }else if(entry||royal){
    const w=royal?2.09:1.97
    if(royal){
      for(const k of both)box(f,k*(radius+w/2)/2,.255,spring,-.725,-.133,radius-w/2)
      royalPortal(f)
    }else narrow(f,.255,3.167,w)
    hood(f,royal)
    doors(f,w,3.167,-.205,{open:true,eye:true})
    casing(f,honey,w/2,0,3.167,-.131,[[0,-.164],[0,.043],[.02,.069],[.066,.069],
      [.076,.082],[.14,.082],[.155,.111],[.198,.111],[.198,-.043]])
  }else narrow(f,.501,3.246,.91)
  box(f,(r+l)/2,6.904,8.534,-.834,.001,r-l)
}
function upper(f,face){
  const {l,r,stair}=face,w=stair?1.06:2.49
  for(const [a,b] of [[l,-w/2],[w/2,r]])box(f,(a+b)/2,8.534,11.943,-1.046,0,b-a)
  if(stair){
    box(f,0,8.534,8.712,-1.046,0,w)
    box(f,0,10.816,11.943,-1.046,0,w)
  }
  box(f,(r+l)/2,11.943,13.23,-1.046,0,r-l)
  courses(f,face)
  balustrade(f,face)
  // Oxford History, Oxford Inscriptions, Sheldonian Theatre.
  if(face.words)inscription(f,{text:face.words,height:.217,y:7.179,z:.194,
    advance:3.531/(face.words.length*.217),glyphs:{'•':[[[2.9,4],[3.3,4]]]},colour:'#615040'})
}

// One full pier at a turn, never two half piers fighting across the
// arris. The front is normal to the bisector at the meeting of the bays.
function bays(t,model,faces){
  const posts=[],spindles=[],normal=[],quarries=[],roundels=[],stairLights=[],eggs=[]
  for(const face of faces){
    const {x,z,yaw,l,r,left,right,side,stair}=face
    const plane=side?(side>0?'east-':'west-')+(Math.abs(face.index)-4):'broad-'+(face.index+5)
    const f=model.elevation(plane,placed(t,x,z,yaw,0),{width:r-l})
    if(!side){
      f.footprint((l+r)/2,-R/2,r-l,R)
      if(face.royal){
        for(const k of both)f.obstacle(k*(r+1.045)/2,-R/2,r-1.045,R)
      }else f.obstacle((l+r)/2,-R/2,r-l,R)
    }
    lower(f,face)
    upper(f,face)
    if(stair){
      f.opening({id:plane+'-head',kind:'square',x:0,y:spring+.433,width:1.191,
        height:.866,lights:1,bars:0,rows:4},()=>lights(f,1.191,spring,spring+.866,-.421,6,4,0))
    }else f.opening({id:plane+'-lunette',kind:'fixed',x:0,y:spring+(radius-.042)/2,width:2*radius,
      height:radius+.042,rise:radius,lights:1,bars:0,rows:6},()=>roundels.push(face))
    const opening=(id,w,b,t,lights,rows,emit)=>f.opening({id:plane+'-'+id,kind:'square',
      x:0,y:(b+t)/2,width:w,height:t-b,lights,bars:1,rows},emit)
    if(stair){
      opening('landing',.862,2.821,4.243,1,6,()=>casement(f,.862,2.821,4.243))
      opening('stair',1.06,8.712,10.816,1,6,()=>stairLights.push(face))
    }else{
      opening('gallery',2.49,8.534,11.943,2,12,()=>normal.push(face))
      if(!face.royal&&!face.entry)opening('lower',.91,.501,3.246,1,12,()=>quarries.push(face))
    }
    if(face.royal||face.entry||stair)f.part(plane+'-door',{kind:'door',x:0,
      y:stair?1.161:1.5835,width:stair?1.678:face.royal?2.09:1.97,height:stair?2.322:3.167,z:-.205})
    if(face.royal)f.part('charles',{kind:'statue',x:0,y:4.739,z:.079,width:.846,height:1.516})
    for(const [a,b] of [[l,-radius],[radius,r]]){
      const count=Math.round((b-a)/.124)
      for(let i=0;i<count;i++)eggs.push(offset(face,a+(i+.5)*(b-a)/count,.216,spring-.103))
    }
    const joint=(u,d)=>posts.push({...offset(face,u),yaw:yaw+Math.atan(d)})
    if(!side||side<0)joint(r,right)
    if(side>0||!side&&left===corner)joint(l,-left)
    const n=r-l>3.5?7:6
    for(let i=0;i<n;i++)spindles.push(offset(face,l+.37+(i+.5)*(r-l-.74)/n,.063,13.382))
  }
  const badges=['CR','book','GS','rose','pall','GS','book','pall','GS']
  for(const badge of new Set(badges))
    repeatRelief(t,faces.filter(p=>badges[Math.abs(p.index)]===badge),g=>tablet(g,badge))
  for(let i=0;i<3;i++)repeatRelief(t,faces.filter(a=>Math.abs(a.index)%3===i),g=>mask(g,i))
  repeatRelief(t,normal,g=>upperLight(g,2.49,8.534,11.943))
  repeatRelief(t,quarries,g=>casement(g,.91,.501,3.246))
  repeatRelief(t,stairLights,g=>casement(placed(g,0,.175,0,0),1.06,8.712,10.816))
  repeatRelief(t,roundels,g=>lunette(g,radius,spring,-.23))
  repeatRelief(t,eggs,g=>ornamentBand(g,{width:.12,count:1,height:.092,depth:.033,colour:stone}))
  repeatRelief(t,spindles,baluster)
  repeatRelief(t,faces.filter(a=>!a.side&&Math.abs(a.index)<4),g=>
    ornamentBand(g,{y:7.035,z:.223,width:2*R*tangent,count:27,height:.118,depth:.041,colour:pale}))
  repeatRelief(t,posts.map(p=>({...p,y:14.298})),vase)
  repeatRelief(t,posts,g=>{
    pilaster(g,.71)
    const stonework=carving(g,{colour:pale,range:1600})
    stonework.block(0,13.651,-.284,.691,1.119,.634,.012)
    stonework.tint(honey).block(0,14.176,-.341,.786,.117,.751,.012)
    stonework.block(0,14.262,-.35,.817,.073,.775,.011)
  })
  for(const k of both){
    const start=sides.at(-1),w=front-start
    const f=placed(t,k*R,(start+front)/2,k*pi/2,0)
    const cut={l:-w/2,r:w/2,left:k>0?1:0,right:k>0?0:1}
    plinth(f,cut)
    box(f,0,.255,13.218,-1.046,-.001,w)
    courses(f,cut)
    for(let j=0;j<11;j++){
      const g=carving(f,{colour:stone,range:800})
      g.block(0,.255+(j+.5)*.405,-.025,w,.405,.155,.021)
    }
    field(f,w-.751,8.512,11.964,.001)
    balustrade(f,cut)
    repeatRelief(f,[-.29,0,.29].map(x=>({x,y:13.382,z:.063})),baluster)
    const g=carving(f,{colour:stone,range:1600})
    g.block(-k*(w/2-.275),13.635,-.331,.645,1.201,.715,.012)
  }
}

function steps(t){
  // The datum, nosing and walking surface use the same rising section.
  for(const [x,z,a] of [[R,.03,pi/2],[-R,.03,-pi/2],[0,-R,pi],[0,front,0]]){
    const south=z>1,f=placed(t,x,z,a,0),going=south?.43:.34
    horizontal(f,honey,-1,1,0,0,[[-.88,-.154],[.019,-.154],[.019,0]])
    for(let j=0;j<(south?2:4);j++){
      const h=-j*(south?.137:.15),v=j*going,w=(south?2.67:2.49)+j*(south?.28:.146)
      const plan=carving(f,{colour:j?grey:honey,range:800})
      plan.block(0,h-.421,v,w,.561,going,.006)
      const n=j%2?2:3
      for(let i=0;i<n;i++){
        const centre=w*((i+.5)/n-.5)
        const frame=placed(f,centre,0,0,0)
        horizontal(frame,j%2?honey:stone,-w/(2*n)+.002,w/(2*n)-.002,h,v,
          [[0,-.15],[going-.011,-.15],[going-.011,-.079],[going-.003,-.07],[going+.009,-.066],
            [going+.014,-.058],[going+.014,-.014],[going+.007,-.004],[0,0]])
      }
      if(z<0)rectangle(-1,z-v-going,1,z-v,h)
      else if(south)rectangle(-1,z+v,1,z+v+going,h)
      else rectangle(x+Math.sign(x)*v,-.8,x+Math.sign(x)*(v+going),.8,h)
    }
  }
}

export function sheldonianExterior(){
  const m=site(0,0,...centre,-bearing),t=placed(m,0,0,0,datum-m.height)
  const faces=fan()
  const plan=[[-R,front],[R,front],...faces.slice(0,9).map(face=>{
    const {x,z}=offset(face,face.l)
    return [x,z]
  }),[-R,stop]]
  const model=building(placed(t,0,front,0,0),{id:'university/sheldonian',period:1905,
    width:2*R,depth:R+front,base:-1.61,eaves:13.23,outline:plan.map(p=>t.survey(...p)),wall,
    roof:{kind:'pitched',rise:5.54,cover:{role:'slate',tint:'#74767a'}},source:'OS XXXIII.15.17, ORI sections, EA DSM, Minn POX0101367, POX0591116. RCHME Oxford, Sheldonian Theatre. Street View 2014, 2024 and 2026.',
    inferred:'Sections before refacing, sculpture poses and smaller charges, colours, lanterns and iron fittings estimated.'})
  t.block(0,front/2,2*R,front)
  bays(t,model,faces)
  steps(t)
  schools(t,R,front,model)
  roof(t,front)
  return t
}
export function sheldonian(){
  resetTheatreDecks()
  sheldonianHall(sheldonianExterior())
}
