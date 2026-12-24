import {Color} from 'three'
import {run,face,pi,sides,gradedSill,ash,trim,iron,lead,stone} from '../architecture/range.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {loft,revolve} from '../architecture/geometry/surfaces.js'
import {section,archPath} from '../architecture/profiles.js'
import {openingContour,glassFaces} from '../architecture/masonry/deepOpening.js'
import {facetedBay} from '../architecture/masonry/facetedBay.js'
import {arms,shield,gargoyle,inscription} from '../architecture/ornament/sculpture.js'
import {rosette,carving} from '../architecture/ornament/relief.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'

// Oxford History, Oriel Street, c.1905 carriage postcard. Street View
// 592.42/385.77 and 591.43/405.25 June 2022 for profiles and glazing.
// From 620.38/384.28 (Aug 2015) the inner bay carries a clock above
// quatrefoils. The larger turret rises only above the SE angle.
const source='Oriel Street c.1905, Oxford History. POX0105937, POX0150695. OS XXXIII.15.23. Street View June 2022, First Quad August 2015.'
const wall=material('ashlar',ash),cover=material('lead',lead)
const honey=new Color(ash),dress=new Color(trim),shade=new Color('#967f5e')
const pane=new Color('#637181'),paint=new Color('#d1c2a8')
const levels=[2.09,5.17,8.55],heights=[1.74,1.85,1.69],eaves=9.88
const label=[[0,-.014],[0,.064],[.041,.081],[.049,.118],[.081,.14],[.113,.136],[.147,-.011]]
const string=profile(-.018,0).projection(.105).ovolo(.065,.079).fillet(.047).weather(.16,.066).points

// Two recessed sash frames in separate shallow-headed stone lights.
// Return the section into each jamb and stop the top rail at the arch.
function casements(f,id,x,y,width,height,lights,small,hood){
  f.opening({id,x,y,width,height,lights,kind:'square',rows:small?4:2,bars:0},()=>{
    const draw=mouldings(f,680),trace=stoneTrace(draw),glass=stoneTrace(glassFaces(f,550))
    const w=width/2,h=height/2,t=y+h-.074,b=y-h+.061
    const pitch=(width-.086)/lights,r=pitch/2-.064,rise=Math.min(.224,r*.69),cuts=[]
    for(let i=0;i<lights;i++){
      const u=x+(i+.5-lights/2)*pitch
      const cut=d=>openingContour({x:u,width:2*(r-d),sill:b+d,head:t-d,rise:rise-.55*d,steps:6})
      const outer=cut(0),arris=cut(.037),inner=cut(.063)
      cuts.push(outer)
      trace.bevel(dress,outer,.038,arris,-.012)
      trace.bevel(shade,arris,-.012,arris,-.112)
      trace.bevel(paint,arris,-.112,inner,-.118)
      glass.plane(pane,-.121,inner)
      const rail=(l,a,R,B)=>draw(paint,[l,a,-.104],[R,a,-.104],[R,B,-.104],[l,B,-.104])
      const rows=small?4:2
      for(let j=1;j<rows;j++){
        const v=b+(t-b)*j/rows,dy=2*j===rows?.028:.011
        rail(u-r+.037,v-dy,u+r-.037,v+dy)
      }
      if(small)rail(u-.011,b+.028,u+.011,t-.041)
    }
    trace.plane(honey,.038,[[x-w,y-h],[x-w,y+h],[x+w,y+h],[x+w,y-h]],cuts)
    if(hood){
      const a=w+.074,Y=y+h+.041
      section([[x-a,Y-.356],[x-a,Y],[x+a,Y],[x+a,Y-.356]],label,draw.bind(null,dress))
      f.box(x,y-h-.053,.04,width+.175,.117,.218,trim)
    }
  })
}

// Joined profiles share the opening schedule of the host, including
// the square label ends beyond the clear cut.
const breaks=new WeakMap()
function stop(f,x,y,width,height){
  if(!breaks.has(f))breaks.set(f,[])
  breaks.get(f).push({x,y,width,height})
}

export function chamber(f,id,x,floor,width=1.53,lights=2){
  stop(f,x,levels[floor],width+.182,heights[floor])
  casements(f,id,x,levels[floor],width,heights[floor],lights,!floor,true)
}

// The horizontal strings step above the heads. Use the measured cuts to
// interrupt the low courses at doors, including the inter-quad passage.
export function bands(f,width){
  for(let j=0;j<3;j++){
    const y=levels[j]+heights[j]/2-.239
    f.course({y,height:.092,z:.047,depth:.136,material:trim})
  }
  for(const [y,height,depth,material] of [[.52,1.01,.22,wall],[.318,.108,.298,stone],
    [.962,.105,.349,stone],[1.058,.1,.442,trim],[1.134,.062,.339,stone]]){
    f.course({y,height,depth,z:depth/2-.07,material})
  }
  course(f,dress,[[-width/2,9.652,0],[width/2,9.652,0]],string)
}

function spire(f,x,y){
  f.box(x,y+.034,-.123,.374,.12,.398,trim)
  revolve(f,dress,[[y+.094,.134],[y+.164,.153],[y+.218,.093],[y+.291,.084],
    [y+.326,.105],[y+.396,.133],[y+.476,.105],[y+.541,.049],[y+.627,.013]],
    {x,z:-.12,steps:12,caps:true})
}

export function crest(f,id,x,width,tall=false){
  const g=face(f,x,0),draw=mouldings(g,760),trace=stoneTrace(draw)
  const r=width*.468,h=tall?1.97:1.807
  const side=[[1,0],[1,.084],[.92,.088],[.858,.108],[.803,.151],[.758,.216],
    [.727,.286],[.719,.37],[.586,.37],[.578,.46],[.561,.53],[.53,.604],[.474,.669],
    [.391,.729],[.235,.811],[.175,.864],[.135,.928],[.126,1]].map(([a,b])=>[a*r,eaves+h*b])
  const path=[...side.map(([u,y])=>[-u,y]),...side.reverse()]
  trace.plane(honey,0,path)
  trace.bevel(honey,path,0,path,-.329)
  trace.plane(honey,-.329,path)
  section(path,[[0,-.366],[0,.043],[.029,.114],[.081,.13],[.132,.072],[.132,-.368]],draw.bind(null,dress))
  spire(g,0,eaves+h+.134)
  f.part(id,{kind:'gable',x,y:eaves+h/2,width,height:h+.76})
}

export function stair(f,id,x,open=false){
  stop(f,x,1.51,1.69,3.65)
  const sill=open?-.3:gradedSill(f,x,1.16,.121)
  if(!open)f.door({id,x,width:1.18,height:2.215,sill,kind:'panelled',paint:'#623e2b',trim})
  const g=face(f,x,0),draw=mouldings(g,620),trace=stoneTrace(draw)
  const side=[[.962,2.562],[.962,2.693],[.811,2.693],[.781,2.882],[.708,3.055],
    [.556,3.205],[.334,3.351],[.246,3.471],[.219,3.641]]
  const path=[...side.map(([u,y])=>[-u,y]),...side.reverse()]
  trace.plane(honey,.11,path)
  trace.bevel(honey,path,.11,path,-.012)
  section(path,[[0,0],[0,.178],[.059,.23],[.126,.249],[.161,.185],[.213,.21],[.237,-.01]],draw.bind(null,dress))
  section([[-.665,sill],[-.665,2.384],[.665,2.384],[.665,sill]],label,draw.bind(null,dress))
  for(const k of sides){
    g.box(k*.829,1.316,.062,.259,2.538,.241,wall)
    g.box(k*.829,.297,.106,.362,.59,.324,stone)
    g.box(k*.829,2.492,.118,.427,.134,.334,trim)
    rosette(g,{x:k*.388,y:2.894,z:.147,size:.24,colour:trim})
  }
  g.box(0,3.878,.078,.784,.136,.432,trim)
  if(!open)g.box(0,sill-.062,.185,1.612,.126,.436,stone)
  // The close view from 625.10,373.57 shows a leaf spray and a
  // shallow arched soffit. The painted divisions are schematic.
  if(open){
    const rim=archPath(0,2.122,.665,.255,false,16)
    const outline=[[-.665,2.38],...rim,[.665,2.38]]
    trace.plane(honey,.02,outline)
    trace.bevel(honey,outline,.02,outline,-.151)
    section(rim,label,draw.bind(null,dress))
  }
  arms(g,{y:3.013,z:.129,size:.627,colour:trim,crest:null})
  shield(g,{y:3.013,z:.238,size:.511,colour:'#344465'})
  const device=carving(g,{y:3.013,z:.303,colour:open?'#bd4641':'#dfbf74'})
  device.slab([[-.198,.226],[-.092,.226],[.187,-.065],[.141,-.134]],0,.024,.004)
  for(const k of sides)rosette(g,{x:k*.108,y:3.06+k*.109,z:.308,size:.097,colour:trim,petals:5})
}

function frontage(a,b,A,B,d){
  // The OS construction lines in the survey pass along the ridges.
  const t=d/(2*Math.hypot(A-a,B-b)),dx=(b-B)*t,dz=(A-a)*t
  return run(a+dx,b+dz,A+dx,B+dz)
}

function pipe(f,x){
  f.cyl(x,4.89,.287,.059,.064,10.33,iron,10)
  for(const y of [.47,2.738,5.968,9.185])f.box(x,y,.184,.179,.122,.326,iron)
  for(const [y,w] of [[9.457,.242],[9.584,.324],[9.691,.392]])f.box(x,y,.21,w,.148,.36,iron)
}

function rooms(f,n,sign=0,mitres=[0,0]){
  const span=sign?(sign>0?11.86:10.43):f.w,step=span/n
  const x0=sign*(f.w-span)/2-span/2
  for(let i=0;i<n;i++){
    const x=x0+(i+.5)*step
    crest(f,'crest-'+i,x,step)
    for(let j=0;j<3;j++){
      if(!j&&sign&&i===(sign>0?3:0)){
        stair(f,'stair',x)
      }else{
        const width=j===2?1.407:1.522
        chamber(f,'bay-'+i+'-'+j,x,j,width)
      }
    }
  }
  if(n>3)pipe(f,x0+step*Math.ceil(n/2))
  if(mitres.some(Boolean))joinedBands(f,[],mitres)
  else bands(f,f.w)
}

export function joinedBands(f,extra,mitres){
  const stopAt=[...breaks.get(f)??[],...extra]
  for(let j=0;j<3;j++)f.moulding({y:levels[j]+heights[j]/2-.24,colour:trim,
    profile:[[-.01,-.057],[.096,-.057],[.123,-.019],[.123,.044],[-.01,.057]],stopAt,mitres})
  f.moulding({y:0,colour:stone,profile:[[-.01,-.51],[.142,-.51],[.142,.264],[.228,.264],
    [.228,.372],[.166,.413],[.166,.908],[.281,.923],[.364,.988],[.364,1.061],[.267,1.131],[-.01,1.16]],stopAt,mitres})
  f.moulding({y:9.652,colour:trim,profile:string,mitres})
}

function west(north){
  const d=north?7.83:7.79
  const s=north?frontage(598.79,361.03,598.43,383.62,d):frontage(598.21,391.62,597.66,411.23,d)
  const w=s.w,model=building(s,{id:north?'oriel/west-north':'oriel/west-south',
    period:1900,width:w,depth:d,wall,eaves,base:-1.42,source,
    inferred:'Stack positions, sash subdivisions and returns where obscured.',roof:{rise:2.05,cover}})
  s.block(0,-d/2,w,d)
  s.box(0,4.23,-d/2,w-.32,11.3,d-.32,wall)
  const street=model.elevation('street',s,{skin:true,wall:material('weatheredAshlar','#bda987')})
  const court=model.elevation('court',face(s,0,-d,pi),{skin:true})
  rooms(street,7,0,north?[0,0]:[0,1])
  rooms(court,4,north?-1:1,north?[0,0]:[1,0])
  for(const k of sides){
    const end=model.elevation(k<0?'north':'south',face(s,k*w/2,-d/2,k*pi/2),{width:d,skin:true})
    if(!north&&k===1)rooms(end,3,0,[1,1])
    end.gable(0,eaves-.18,-.09,.178,2.23,d,wall,pi/2)
  }
  roofPlanes(s,{wings:[{width:w,depth:d-.56,z:-d/2,y:eaves-.19,rise:2.24}],colour:cover,thickness:.126})
  s.box(0,eaves-.137,-d/2,w-.24,.179,d-.219,cover)
  for(const k of sides)s.box(0,eaves-.06,(k-1)*d/2-k*.13,w,.277,.268,wall)
  for(const x of north?[-6.31,3.118]:[-1.93,6.014]){
    s.box(x,11.791,-d/2,1.543,2.48,.793,wall)
    for(const y of [12.69,13.019])s.box(x,y,-d/2,1.695,.137,.913,stone)
    for(let i=-1;i<=1;i++)s.cyl(x+i*.462,13.091,-d/2,.146,.153,.104,iron,10)
    s.flue?.(x,13.18,-d/2)
  }
}

// The lower courses of the canted bay corbel out from the head of the
// arch. All three raised faces follow the same stations round the angles.
function oriel(model,f,inner){
  const name=inner?'clock-bay':'arms-bay'
  const plan=[[-2.021,.052],[-1.296,1.012],[1.296,1.012],[2.021,.052]]
  const bay=facetedBay(model,f,{id:name,plan:[[-2.021,-.153],...plan,[2.021,-.153]],
    front:2,base:5.996,top:8.997,wall})
  f.part(name,{kind:'bay',x:0,y:7.496,width:4.042,height:3.001,projection:1.012,lights:6})
  function ring(y,t){
    return plan.map(([x,z])=>[x*(.53+.47*t),y,z<.1?-.03:z*t])
  }
  const apron=[]
  for(let i=0;i<6;i++){
    const a=i/6,b=(i+1)/6,y=5.009+i*.166
    apron.push(ring(y,a),ring(y+.078,b),ring(y+.156,b))
  }
  loft(f,dress,apron,{smooth:false,caps:true})
  const roof=new Color('#717269')
  loft(f,roof,[ring(8.991,1.182),ring(9.098,1.182),ring(9.984,.051)],{smooth:false,caps:true})
  for(let i=1;i<=5;i++){
    const y=9.098+i*.137,t=1.182-i*.175
    loft(f,roof,[ring(y,t+.03),ring(y+.027,t+.026)],{smooth:false})
  }
  for(const y of [5.961,6.809,8.917])bay.band(y,dress,string)
  for(const g of bay.leaves.slice(1,4)){
    const n=g===bay.front?4:1
    casements(g,'light',0,7.954,n===4?2.448:.811,1.89,n,true,false)
    for(let j=0;j<n;j++){
      const x=(j-(n-1)/2)*.622,y=6.477
      const draw=mouldings(g,680),trace=stoneTrace(draw)
      const diamond=[[x-.304,y],[x,y+.304],[x+.304,y],[x,y-.304]]
      trace.plane(shade,.012,diamond)
      section([...diamond,diamond[0]],[[0,.023],[0,.116],[.024,.123],[.043,.02]],draw.bind(null,dress))
      if(!inner&&(j===0||j===n-1)){
        shield(g,{x,y,z:.041,size:.306,colour:'#29355e'})
        const device=carving(g,{x,y,z:.088,colour:trim})
        device.slab([[-.118,-.048],[0,.064],[.118,-.048],[.118,.013],[0,.119],[-.118,.013]],0,.021,.003)
      }else{
        const lobes=Array.from({length:48},(_,i)=>{
          const a=i*pi/24,r=.167+.042*Math.cos(4*a)
          return [x+r*Math.sin(a),y+r*Math.cos(a)]
        })
        trace.plane(new Color('#796850'),.027,lobes)
        section([...lobes,lobes[0]],[[0,.017],[0,.087],[.024,.093],[.039,.014]],draw.bind(null,dress))
        rosette(g,{x,y,z:.071,colour:trim,size:.214,petals:4})
      }
    }
    for(const k of sides)g.box(k*(g.w/2-.054),7.978,.064,.102,2.014,.162,trim)
  }
}

const radius=2.014,spring=3.057,rise=1.112,depth=8.03,top=4.319
const head=archPath(0,spring,radius,rise,true,24)
function gateArch(f,inner){
  const draw=mouldings(f,870)
  const path=[[-radius,-.35],...head,[radius,-.35]]
  section(path,[[0,-.027],[0,.082],[.047,.139],[.085,.144],[.116,.11],[.163,.098],
    [.199,.179],[.23,.187],[.288,.151],[.347,.084],[.401,.097],[.434,.139],[.473,-.01]],
    draw.bind(null,dress))
  for(const k of sides){
    f.box(k*2.267,.342,.096,.511,.771,.338,stone)
    f.box(k*3.268,.445,.059,1.449,1.128,.252,wall)
    for(const [y,h] of [[.318,.108],[.984,.14],[1.097,.092]])
      f.box(k*3.272,y,.106,1.459,h,.358,trim)
    f.box(k*3.283,2.718,.073,1.455,.119,.233,trim)
  }
  if(!inner){
    section([[-2.574,2.671],[-2.574,4.748],[2.574,4.748],[2.574,2.671]],label,draw.bind(null,dress))
    for(const k of sides){
      rosette(f,{x:k*1.91,y:4.288,z:.036,size:.439,colour:trim})
      for(let i=0;i<3;i++)rosette(f,{x:k*(2.221-i*.254),y:4.546,z:.042,size:.158,colour:trim})
    }
  }
}

function passage(model,s){
  const trace=stoneTrace(mouldings(s,940))
  for(const k of sides){
    const w=s.w/2-radius,x=k*(radius+w/2)
    s.box(x,top/2-.635,-depth/2,w,top+1.27,depth,wall)
    s.block(x,-depth/2,w,depth)
    const side=face(s,k*radius,-depth/2,-k*pi/2)
    side.box(0,spring-.061,.052,depth,.158,.143,trim)
    side.box(0,.286,.037,depth,.595,.101,stone)
    const leaf=face(side,k*(depth/2-1.374),.123)
    leaf.box(0,1.475,0,1.972,3.081,.111,'#593822')
    leaf.obstacle(0,0,1.972,.111)
    for(let i=-2;i<=2;i++)leaf.box(i*.467,1.509,.071,.092,3.011,.083,'#47301e')
    for(let i=0;i<=3;i++)leaf.box(0,i*.932+.127,.081,1.973,.112,.104,'#49301e')
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){
      const x=(i-1.5)*.467,y=j*.932+.593
      const lozenge=[[x-.171,y],[x,y+.352],[x+.171,y],[x,y-.352]]
      section([...lozenge,lozenge[0]],[[0,.054],[.024,.109],[.046,.056]],mouldings(leaf,160).bind(null,new Color('#745038')))
    }
    for(const y of [.214,2.847])leaf.box(0,y,.138,1.866,.07,.032,iron)
  }
  trace.plane(honey,0,[...head,[radius,top],[-radius,top]])
  trace.plane(honey,-depth,[...head,[radius,top],[-radius,top]])
  loft(s,honey,[0,-depth].map(z=>head.map(([x,y])=>[x,y,z])),{closed:false})
  for(const z of [-.453,-depth/2,-depth+.453])
    section(head,[[-.112,z-.078],[-.112,z+.078],[0,z+.122],[.013,z-.114],[-.112,z-.078]],mouldings(s,710).bind(null,dress))
  model.part('walk',{kind:'passage',x:0,y:(spring+rise)/2,width:radius*2,height:spring+rise,spring,rise,depth})
}

function battlements(f,w,h,n){
  const step=(w-.846)/(n-1)
  course(f,dress,[[-w/2,h-.206,0],[w/2,h-.206,0]],string)
  f.box(0,h+.414,-.184,w,.842,.369,wall)
  f.box(0,h+.85,-.184,w,.103,.456,trim)
  for(let i=0;i<n;i++){
    const x=step*(i-(n-1)/2)
    f.box(x,h+1.27,-.184,.846,.756,.369,wall)
    f.box(x,h+1.659,-.184,.948,.122,.465,trim)
  }
}

function clock(f,y){
  const brass='#dcbb74',trace=stoneTrace(mouldings(f,650))
  const ring=r=>Array.from({length:64},(_,i)=>[r*Math.sin(i*pi/32),y+r*Math.cos(i*pi/32)])
  trace.plane(new Color('#263447'),.133,ring(.947))
  for(const r of [.918,.856,.599])trace.plane(new Color(brass),.139,ring(r),[ring(r-.021)])
  const hours=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']
  for(const [i,text] of hours.entries()){
    const angle=-i*pi/6
    inscription(f,{text,x:-.639*Math.sin(angle),y:y+.639*Math.cos(angle),z:.155,
      height:.169,angle,advance:.65,colour:brass})
  }
  for(const [angle,length] of [[1.05,.53],[-.936,.804]]){
    const hand=carving(f,{y,z:.198,angle,colour:brass})
    hand.slab([[-.024,-.147],[.024,-.147],[.019,length-.143],[.058,length-.114],
      [0,length],[-.058,length-.114],[-.019,length-.143]],0,.029,.006)
  }
  f.ball(0,y,.223,.078,.078,.047,brass)
}

function gate(){
  const s=frontage(598.43,383.62,598.21,391.62,depth),h=13.003,w=s.w
  const model=building(s,{id:'oriel/gate',period:1900,width:w,depth,wall,eaves:h,source,
    inferred:'Devices and colours, folded gate leaves, soffit ribs and turret plan.'})
  passage(model,s)
  s.box(0,(top+h)/2,-depth/2,w-.32,h-top,depth-.32,wall)
  for(const k of sides){
    const inner=k>0
    const f=model.elevation(inner?'court':'street',inner?face(s,0,-depth,pi):s,{base:top,skin:true})
    gateArch(f,inner)
    oriel(model,f,inner)
    if(inner){
      f.box(0,11.376,.043,2.985,1.978,.145,'#494d54')
      clock(f,11.376)
      for(const sign of sides){
        for(const y of [10.647,12.091])rosette(f,{x:sign*1.208,y,z:.131,size:.312,colour:'#b69255'})
        f.box(sign*1.583,11.376,.064,.175,2.086,.177,trim)
      }
      for(const y of [10.318,12.424])f.box(0,y,.069,3.442,.128,.264,trim)
      casements(f,'stair-light',-2.884,11.317,.473,.925,1,false,true)
    }else casements(f,'top-window',0,11.357,2.815,1.991,4,true,true)
    if(inner)battlements(face(f,1.204,0),w-2.408,h,4)
    else battlements(f,w,h,5)
    for(let i=-2;i<=2;i++)gargoyle(f,{x:i*1.793,y:h-.167,z:.11,colour:stone,size:.43,length:.86})
    const side=model.elevation(k<0?'north':'south',face(s,k*w/2,-depth/2,k*pi/2),
      {base:top,skin:true,width:depth-.32})
    if(k>0)battlements(face(side,-1.02,0),depth-2.776,h,4)
    else battlements(side,depth-.736,h,5)
  }
  s.box(0,h,-depth/2,w-.4,.172,depth-.46,cover)
  const turret=face(s,w/2-1.204,-depth+1.204)
  turret.box(0,14.253,0,2.408,2.496,2.408,wall)
  for(let i=0;i<4;i++){
    const a=i*pi/2
    const g=face(turret,1.204*Math.sin(a),1.204*Math.cos(a),a)
    battlements(g,2.408,15.481,2)
  }
}

export function orielGate(){
  gate()
  west(true)
  west(false)
}
