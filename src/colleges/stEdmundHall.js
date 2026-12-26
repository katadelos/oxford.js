import {ivy} from '../landscape/shoots.js'
import {placed,retain} from '../core/placement.js'
import {panel} from '../architecture/craft/oak.js'
import {Color} from 'three'
import {site} from '../core/site.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {face,run,sides,pi,gradedSill,trim,stone,iron} from '../architecture/range.js'
import {section,archPath} from '../architecture/profiles.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {openingContour,glassFaces} from '../architecture/masonry/deepOpening.js'
import {mouldings} from '../architecture/nearby.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {dormer,roofStack} from '../architecture/roofs/assembly.js'
import {gutter,downpipe} from '../architecture/roofs/rainwater.js'
import {classicalOrder} from '../architecture/classical/completeOrder.js'

// Julian Munby, Oxford Archaeology, The Hall and Chapel (2016), §§2–4
// and appended RCHME inventory. Before the 1931 extension and organ:
// the two northern dummy windows belong to a screen open to the sky.
const source='OA, The Hall and Chapel (2016), §§2–4 and RCHME appendix. OS inset.'
const wall=material('ashlar','#bfad8d'),slates='#5c5954'
const dress=new Color(trim),warm=new Color('#cbb697'),shade=new Color('#9c8568')
const glass=new Color('#54615e')
function profile(f,path,points,colour=dress){
  const draw=mouldings(f,800)
  section(path,points,(...p)=>draw(colour,...p))
}
function rim(f,path){
  profile(f,path,[[0,0],[0,.046],[.048,.068],[.069,.042],[.084,.107],[.132,.107],[.16,0]])
}
function rectangle(x,y,w,h){
  return [[x-w/2,y],[x-w/2,y+h],[x+w/2,y+h],[x+w/2,y]]
}

// Separate lights pierced through a single stone plate. The diagonal
// reveals end in a short parallel rebate before the leaded glass.
function lights(f,id,x,sill,width,height,holes,tints=[],spandrels=[]){
  f.opening({id,x,y:sill+height/2,width,height,kind:'tracery',lights:holes.length,bars:0},()=>{
    const draw=stoneTrace(mouldings(f,1600)),glaze=stoneTrace(glassFaces(f,640))
    const edge=rectangle(x,sill,width,height)
    draw.plane(warm,0,edge,holes)
    holes.forEach((cut,i)=>{
      let bevel
      if(spandrels.includes(i)){
        const x=cut.reduce((a,p)=>a+p[0],0)/cut.length,y=cut.reduce((a,p)=>a+p[1],0)/cut.length
        bevel=cut.map(([u,v])=>[x+.87*(u-x),y+.87*(v-y)])
      }else bevel=insetContour(cut,.034)
      draw.bevel(dress,cut,0,bevel,-.046)
      draw.bevel(shade,bevel,-.046,bevel,-.124)
      glaze.plane(tints[i]??glass,-.118,bevel)
    })
  })
  f.box(x,sill-.044,.024,width+.2,.097,.231,trim)
}
function hallLight(host,x,id){
  const f=retain(host,id)
  const sill=2.12,head=5.75
  const cuts=sides.map(k=>openingContour({x:x+k*.358,width:.607,sill:sill+.045,head,rise:.323,pointed:true}))
  lights(f,id,x,sill,1.49,3.79,cuts)
  for(const k of sides){
    const u=x+k*.358
    f.box(u,3.53,-.029,.618,.106,.164,trim)
    f.box(u,3.96,-.097,.022,3.53,.022,iron)
    for(let i=1;i<=9;i++)f.box(u,sill+.341*i,-.098,.546,.017,.021,iron)
  }
  rim(f,openingContour({x,width:1.46,sill,head:5.93,rise:.31,pointed:true}))
}
function belt(f,y,h,depth,mitres){
  const d=depth/2+.033
  f.moulding({y,mitres,colour:'#d8c49f',profile:[
    [-.01,-h/2],[d-.042,-h/2],[d,-h/2+.025],[d,h/2-.038],[d-.037,h/2],[-.01,h/2]]})
}

function oldHall(datum){
  const s=face(datum,6.95-Math.hypot(31.84,7.94)/2,0),w=13.9,d=7.73,e=10.35
  const b=building(s,{id:'st-edmund-hall/old-hall',period:1914,width:w,depth:d,eaves:e,wall,base:-1,
    source:source+' Taunt POX0096069 (Aug 1907), Commons St Edmund Hall Front Quad in June 2021, geograph St Edmund Hall in Queens Lane.',
    inferred:'Cellar still lit on lane. Gallery position, flue rake and attic heights inferred.'})
  s.block(0,-d/2,w,d)
  s.box(.08,(e-1)/2,-d/2,w-.16,e+1,d-.32,wall)
  const lane=b.elevation('front',s,{skin:true})
  const court=b.elevation('court',face(s,0,-d,pi),{skin:true})
  const north=b.elevation('churchyard',face(s,-w/2,-d/2,-pi/2),{width:d,skin:true})
  const upper=(f,x,id,n=2,y=8.21,height=1.72)=>{
    // RCHME describes elliptical heads to the individual lights.
    const width=n*.54+.12,step=width/n
    for(let j=0;j<n;j++){
      f.opening({id:id+'-'+j,kind:'segmental',x:x+step*(j-(n-1)/2),y,width:step-.042,
        height,lights:1,rise:.157,bars:0,rows:Math.round(height/.34)})
    }
    if(y<7){
      const g=retain(f,id+'-hood'),top=y+height/2+.134
      g.box(x,top,.063,width+.38,.103,.204,trim)
      for(const k of sides)g.box(x+k*(width/2+.14),top-.125,.067,.1,.29,.17,trim)
    }
  }
  for(const [i,x] of [-5.54,-2.96,.11,2.87,5.86].entries())
    upper(lane,x,'chamber-'+i,i%2?2:3)
  for(const [i,x] of [-5.54,-2.96].entries()){
    upper(lane,x,'lower-'+i,i?2:3,4.38,1.8)
    upper(lane,x,'cellar-'+i,2,1.68,1.4)
  }
  upper(north,.48,'buttery',2,4.28,1.65)
  upper(north,.48,'hearne',2)
  for(const [i,x] of [-5.83,-3.31,-1.23].entries()){
    hallLight(court,x,i===1?'middle':'table-'+i)
    upper(court,x,'vault-'+i,2,1.08,.94)
  }
  for(const [i,x] of [-6.12,-4.56,-2.97,-1.36,.72].entries())
    upper(court,x,'chamber-'+i,i===4?1:2)
  upper(court,.71,'over-door',2,4.83,1.23)
  doors(court,.71,false)
  for(const f of [lane,court,north]){
    for(const [y,height,depth] of [[.38,.31,.16],[.57,.1,.24],[6.16,.18,.22],[9.22,.18,.22],[10.18,.19,.22]])
      belt(f,y,height,depth,[f===court?0:1,f===lane?0:1])
    if(f===north)continue
    gutter(f,{path:[[-w/2,e-.04,.093],[w/2,e-.04,.093]]})
    const x=f===lane?-1.89:-.258
    downpipe(retain(f,'hall-outlet'),{path:[[x,e-.38,.143],[x,.33,.143],[x,.15,.3]]})
  }
  const masks=[]
  const reverse=m=>m.plan=m.plan.map(([x,z])=>[-x,-d-z])
  for(const [f,x,width] of [[lane,-4.15,3],[lane,1.83,3.22],[lane,-1.19,1.25],[court,.12,2.58],[court,-5.94,1.45]]){
    const large=width>2
    const m=dormer(f,{x,y:e,pitch:3.23/(d/2),opening:width,lift:large?1.57:1.23,rise:large?1.36:.63,
      lights:large?3:2,headRise:large?.16:0,colour:large?warm:shade})
    if(f===court)reverse(m)
    masks.push(m)
  }
  // The Hall flue climbs the pier then inclines towards the high table.
  court.box(-4.56,3,.03,.47,6.26,.311,wall)
  court.beam(-4.56,6,.026,-5.31,7.19,.026,.34,wall)
  masks.push(roofStack(retain(court,'hall-flue'),{x:-3.74,z:-1.87,width:1.22,depth:.75,base:10.18,shoulder:12.69,sill:13.1,top:14.55,flues:3}))
  reverse(masks.at(-1))
  roofPlanes(s,{wings:[{width:w,depth:d,rise:3.23,y:e,z:-d/2}],colour:slates,thickness:.092,openings:masks})
  s.gable(-w/2+.1,e,-d/2,.2,3.23,d,wall)
  for(const k of sides)north.beam(0,e+3.28,.024,k*d/2,e,.024,.156,trim)
}

function doors(host,x,chapel){
  const f=retain(host,'panelled-door')
  const sill=gradedSill(f,x,1.85,.165),r=chapel?.786:.569,rise=chapel?.513:.267
  const head=sill+(chapel?2.91:2.39),spring=head-rise
  const edge=openingContour({x,sill,width:2*r,head,rise,pointed:!chapel})
  const plate=rectangle(x,sill-.02,2*r+.142,head-sill+.124)
  const id=chapel?'antechapel':'screens'
  f.aperture({x,width:2*r+.142,base:sill-.02,top:head+.104,part:id})
  f.part(id,{kind:'entrance',x,y:(head+sill)/2,width:2*r,height:head-sill,sill})
  const trace=stoneTrace(mouldings(f,1600))
  trace.plane(warm,0,plate,[edge])
  trace.bevel(dress,edge,0,edge,-.121)
  trace.plane(new Color('#39281f'),-.121,edge)
  rim(f,edge)
  f.box(x,sill-.14,.132,r*2+.39,.28,.42,stone)
  for(const k of sides){
    const u=x+k*(r+.096)
    f.box(u,spring,.063,.275,.117,.282,trim)
    const h=(spring-sill-.08)/3
    for(let i=0;i<3;i++)panel(placed(f,x+k*r/2,-.086,0,sill+.04+i*h),{width:r-.049,height:h,colour:'#453125'})
    f.ball(x+k*.092,sill+1.08,.016,.042,.042,.051,'#956d3d')
  }
  f.box(x,head+.136,.067,r*2+.54,.14,.203,stone)
  f.box(x,head+.02,.132,.243,.272,.134,trim)
}

export function hall(ground){
  oldHall(site(0,0,840.01,196.06,Math.atan2(31.84,-7.94)))
  library(face(run(883.27,187.79,880.99,207.45),7.25-Math.hypot(2.28,19.66)/2,0))
}

// St Edmund Hall, An Introduction to the College Chapel, whole Morris
// window. Three round heads, the broader middle light, three roundels
// and the four small clearances between them. Exterior tints inferred.
// The narratives in the glass are not represented.
function morris(f){
  const sill=1.97,head=7.42
  const holes=[openingContour({sill:2.04,width:1.08,head:5.84,rise:.44})]
  const circle=(x,y,r)=>Array.from({length:36},(_,i)=>[x+r*Math.sin(i*pi/18),y+r*Math.cos(i*pi/18)])
  const spandrel=(k,points)=>points.flatMap(([x,y],i)=>{
    const [u,v]=points[(i+1)%points.length]
    return Array.from({length:6},(_,j)=>{
      const t=j/6,bow=.28*t*(1-t)
      return [k*(x+t*(u-x)-bow*(v-y)),y+t*(v-y)+bow*(u-x)]
    })
  })
  holes.push(circle(0,6.623,.697))
  for(const k of sides){
    holes.push(openingContour({x:k*1.176,sill:2.04,width:.91,head:5.71,rise:.402}))
    holes.push(circle(k*1.197,6.251,.399))
    holes.push(spandrel(k,[[.437,5.913],[.647,5.771],[.88,5.885],[.702,6.071]]))
    holes.push(spandrel(k,[[.766,6.739],[1.007,6.714],[1.277,6.778],[.872,7.008]]))
  }
  const palette=['#465654','#a08f74','#695a52','#938576','#653c34','#928566','#51605a','#907e66','#683a34','#837e67']
  lights(f,'morris',0,sill,3.57,head-sill,holes,palette.map(c=>new Color(c)),[4,5,8,9])
  rim(f,openingContour({sill,width:3.53,head,rise:1.7,steps:24}))
  const g=retain(f,'morris-saddle-bars')
  for(let i=-1;i<=1;i++){
    const h=6.623+.291*i,a=Math.sqrt(.676**2-(.291*i)**2)
    g.box(0,h,-.099,2*a,.024,.039,iron)
    g.box(i*.315,6.623,-.099,.017,2*Math.sqrt(.676**2-(i*.315)**2),.039,iron)
  }
  for(const k of [-1,0,1]){
    for(let i=1;i<7;i++)g.box(k*1.176,2.03+i*.51,-.098,k?.876:1.037,.028,.024,iron)
    g.box(k*1.176,k?3.875:3.958,-.099,.021,k?3.59:3.79,.02,iron)
  }
}

function cross(f,x,id,sill,height,bars,blind=false){
  const width=1.34
  const spec={id,kind:'square',x,y:sill+height/2,width,height,lights:2,rows:bars===2?11:8,bars}
  if(blind)f.opening(spec,()=>{
    f.box(x,sill+height/2,-.128,width,height,.038,material('paint','#625c50'))
    f.box(x,sill+height/2,-.031,.11,height,.161,trim)
    for(let j=1;j<=bars;j++)f.box(x,sill+j*height/(bars+1),-.031,width,.12,.162,trim)
  })
  else f.opening(spec)
  rim(f,rectangle(x,sill,width,height))
  f.box(x,sill-.067,.04,width+.36,.104,.243,trim)
}

function chapelRange(f){
  const w=7.57,d=11.7,e=8.21
  const b=building(f,{id:'st-edmund-hall/chapel',width:w,depth:d,base:-1,eaves:e,period:1914,wall,
    source:source+' SEH, An Introduction to the College Chapel, Morris east window and New Loggan (1917).',
    inferred:'Eaves, gable pitch, side stations and glazing tints. Side apertures retained before 1931 organ.'})
  f.block(0,-d/2,w,d)
  f.box(0,(e-1)/2,-(d+.16)/2,w-.32,e+1,d-.16,wall)
  const end=b.elevation('east',f,{skin:true})
  morris(end)
  f.gable(0,e,-.106,.212,2.49,w,wall,pi/2)
  roofPlanes(f,{wings:[{width:d,depth:w,y:e,z:-d/2,rise:2.49,yaw:pi/2}],colour:slates,thickness:.1})
  for(const k of sides){
    end.beam(0,10.737,.006,k*w/2,e+.04,.006,.18,trim)
    const side=b.elevation(k>0?'north':'south',face(f,k*w/2,-d/2,k*pi/2),{width:d,skin:true})
    for(const x of [-2.22,2.22]){
      cross(side,x,x>0?'right':'left',3.37,3.51,1)
      side.box(x,2.83,.037,1.47,.86,.088,wall)
    }
    gutter(side,{path:[[-d/2,e,.03],[d/2,e,.03]]})
    downpipe(retain(side,'chapel-outlet'),{path:[[k*(-d/2+.4),e-.34,.127],[k*(-d/2+.4),.32,.127],[k*(-d/2+.4),.16,.27]]})
    for(const g of [side,...(k===1?[end]:[])]){
      for(const [y,height,depth] of [[.48,.25,.18],[2.32,.146,.204],[7.89,.163,.24],[8.061,.18,.373]])
        belt(g,y,height,depth,g===end?[1,1]:k===1?[1,0]:[0,1])
    }
  }
}

// The book piles are part of the structure under the segmental hood,
// above the elliptical door. SEH carving detail in Jonathan Yates's
// An Introduction to the College Chapel, and the RCHME transcription.
function dedication(host){
  const f=retain(host,'library-books')
  const spring=3.49
  for(const k of sides){
    for(let i=0;i<5;i++){
      const x=k*.822+(i%2)*.025,y=spring+.057+i*.111
      f.box(x,y,.103,.406,.105,.22,stone)
      f.box(x,y,.215,.357,.075,.027,'#b29b79')
      f.cyl(x+k*.189,y,.205,.054,.054,.103,trim,10,0,pi/2)
    }
  }
  f.box(0,3.774,.087,1.216,.56,.208,'#b18962')
  const text=['DEO OPT. MAX.','Capellam hanc sumtu','Suo, et Amicorum, posuit','STEPHANUS PENTON S.T.B.','Istius Aulae Principalis','Anno Domini','MDCLXXXII']
  for(const [i,t] of text.entries())f.sign(t,0,3.988-.066*i,.197,t.length*.041,.064,'#b18962','#604736')
  f.box(0,4.084,.113,2.17,.109,.253,trim)
  const hood=archPath(0,4.107,1.047,.606,false,18)
  stoneTrace(mouldings(f,800)).plane(warm,.119,hood)
  profile(f,hood,[[0,.085],[0,.221],[.041,.255],[.08,.247],[.135,.323],[.176,.323],[.2,0]])
  const g=retain(host,'martlet-shield')
  g.ball(0,3.364,.281,.247,.277,.096,'#68543f')
  g.ball(0,3.364,.339,.178,.214,.063,'#bb9352')
  g.box(0,3.364,.404,.031,.296,.034,'#883431')
  g.box(0,3.371,.404,.253,.034,.034,'#883431')
  for(const k of sides){
    for(const j of sides){
      g.ball(.081*k,3.37+.073*j,.398,.028,.021,.013,iron)
      g.beam(.072*k,3.37+.073*j,.4,.103*k,3.41+.073*j,.4,.018,iron)
    }
    for(const j of sides)g.ball(k*.176,3.365+j*.182,.324,.061,.059,.05,trim)
  }
}

function library(s){
  const w=14.5,d=5.67,e=9.74,screen=2.95
  const b=building(s,{id:'st-edmund-hall/old-library',width:w,depth:d,base:-1,eaves:e,wall,period:1914,
    outline:[[-7.25,0],[7.25,0],[7.25,-d],[-4.3,-d],[-4.3,-.53],[-7.25,-.53]].map(p=>s.survey(...p)),
    source:source+' SEH New Loggan sketch (1917), Commons St Edmund Hall E range (2016), geograph 1943402.',
    inferred:'Blind window lining, roof pitch and inaccessible rear detail inferred. Bell niche left empty.'})
  s.block(0,-.265,w,.53)
  s.block(screen/2,-(d+.53)/2,w-screen,d-.53)
  s.box(0,(e-1)/2,-.345,w,e+1,.37,wall)
  s.box(screen/2,(e-1)/2,-(d+.37)/2,w-screen,e+1,d-.69,wall)
  // Before Dodd's stair alterations. The tower-side light and sill level
  // are inferred from OA §6.1, not the post-war memorial glazing.
  const back=b.elevation('stairs',face(s,screen/2,-d,pi),{width:w-screen,skin:true})
  cross(back,-4.21,'stair-light',3.31,2.06,1)
  const f=b.elevation('front',s,{skin:true})
  for(const [i,x] of [-5.7,-2.977,0,2.977,5.7].entries()){
    cross(f,x,'library-'+i,5.474,2.962,2,i===0)
    if(!x)continue
    cross(f,x,'ante-'+i,1.565,2.123,1,i===0)
    f.box(x,3.824,.103,2.029,.112,.252,trim)
    f.gable(x,3.88,.062,.15,.559,2.024,wall,pi/2)
    for(const k of sides)f.beam(x,4.49,.166,x+k*1.059,3.868,.166,.132,trim)
  }
  doors(f,0,true)
  dedication(f)
  // The New Loggan creeper reaches the cornice on the north side.
  ivy(f,[[-4.39,4.48,.037,.366,4.19],[-5.33,8.663,.088,1.319,.268],
    [-4.902,4.911,.072,.793,.295],[-6.88,3.22,.037,.17,2.941],
    [4.383,3.72,.046,.289,3.471],[4.88,4.966,.067,.815,.221]])
  for(const [y,height,depth] of [[.416,.35,.16],[.651,.119,.273],[1.405,.123,.205],[5.274,.117,.205],[8.67,.116,.26]])
    f.course({y,height,depth,material:stone})
  classicalOrder(f,{id:'penton',order:'composite',ground:-.67,base:1.006,bearing:8.735,
    rows:[{radius:.365,engaged:.16,places:sides.map(k=>({x:k*1.731,z:.167}))}],
    pedestal:{back:0,margin:.036},entablature:{depth:.221,height:.874,
      plan:[[-7.25,-.13],[-2.054,-.13],[-2.054,.415],[2.054,.415],[2.054,-.13],[7.25,-.13]]}})
  f.box(0,10.604,-.283,w,2.01,.532,wall)
  for(let i=-6;i<=6;i++){
    f.box(i*1.086,10.594,.003,.919,.953,.071,stone)
    f.box(i*1.086,10.594,.041,.801,.827,.054,wall)
  }
  f.box(0,11.553,-.237,w+.093,.149,.687,trim)
  const trace=stoneTrace(mouldings(f,1600)),outline=[[-2.46,9.562],[0,11.308],[2.46,9.562]]
  const niche=openingContour({sill:9.737,width:.505,head:10.535,rise:.254})
  trace.plane(warm,.608,outline,[niche])
  trace.bevel(warm,outline,.608,outline,-.017)
  trace.bevel(dress,niche,.608,niche,.176)
  trace.plane(new Color('#3b3229'),.176,niche)
  profile(f,outline,[[0,.515],[0,.712],[.083,.774],[.121,.728],[.174,.874],[.238,.874],[.261,.298]])
  trace.plane(warm,-.017,outline)
  const pitch=1.81
  roofPlanes(s,{wings:[{width:w-screen,depth:d-.53,y:e,x:screen/2,z:-(d+.53)/2,rise:pitch}],colour:slates,thickness:.098})
  for(const k of sides){
    const x=screen/2+k*(w-screen-.18)/2
    s.gable(x,e,-(d+.53)/2,.18,pitch,d-.53,wall)
    for(const j of sides)s.beam(x,e+pitch+.074,-(d+.53)/2,x,e+.074,-(d+.53)/2+j*(d-.53)/2,.183,trim)
  }
  gutter(face(s,screen/2,-d,pi),{path:[[-5.775,e,.025],[5.775,e,.025]]})
  chapelRange(face(s,.392,-16.973,pi-.055))
}
