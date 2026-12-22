import {Color} from 'three'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {section} from '../architecture/profiles.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {openingContour,glassFaces} from '../architecture/masonry/deepOpening.js'
import {roofStack} from '../architecture/roofs/assembly.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {downpipe} from '../architecture/roofs/rainwater.js'
import {facingDepth} from '../core/facade.js'
import {placed} from '../core/placement.js'

const width=46.03,depth=12.64,walkDepth=3.08,pitch=width/14
const stone=new Color('#c6b394'),dress=new Color('#dccbaa'),joint=new Color('#998367')
const wall=material('ashlar','#c6b394'),rustic=material('ashlar','#b5a184')
const oak=material('paint','#59483b'),iron='#514d45',lead=new Color('#757471')
const both=[-1,1],half=width/2
const crown=profile(-.04,0,.004).projection(.175).astragal(.019).fillet(.048)
  .ovolo(.087,.082).fillet(.032).projection(.115).drip(.055,.029)
  .fillet(.108).line(-.045,.008).cymaRecta(.102,.099).fillet(.054).weather(.362,.061)
const string=profile(-.036,0,.004).projection(.161).fillet(.039)
  .cavetto(.06,.071).projection(.041).fillet(.123).weather(.215,.056)

// Each key reaches the string. The radial beds stop on the horizontal
// courses either side. A continuous reveal follows the intrados to the walk.
const spring=3.98,pier=1.13,r=(pitch-pier)/2
function arch(f){
  const draw=mouldings(f,900),trace=stoneTrace(draw)
  const pt=(t,d=0)=>[Math.sin(t)*(r+d),spring+Math.cos(t)*(r+d)]
  const step=Math.PI/13,arc=Array.from({length:27},(_,i)=>pt((i-13)*step/2))
  const outline=[...arc,[pitch/2,spring],[pitch/2,6.05],[-pitch/2,6.05],[-pitch/2,spring]]
  trace.plane(joint,0,outline)
  trace.plane(stone,-.91,outline)
  section(arc,[[0,-.91],[0,-.83],[.021,-.809],[.021,-.043],[0,-.022],[0,.007]],
    (...p)=>draw(stone,...p))
  for(let i=-6;i<=6;i++){
    const a=(i-.5)*step+.006,b=(i+.5)*step-.006
    const key=i===0,z=key?.156:.054
    const end=t=>key?[(6-spring)*Math.tan(t),6]:pt(t,.397)
    const path=[pt(a),pt(i*step),pt(b),end(b),end(a)]
    trace.plane(key?dress:stone,z,path)
    trace.bevel(stone,path,z,path,-.003)
  }
  // The spandrels share an outboard planar face. Stop the backing at
  // the extrados so the wedge joints retain their shadow.
  const edge=Array.from({length:14},(_,i)=>pt((i-6.5)*step,.397))
  trace.plane(stone,.013,[...edge,[pitch/2,spring],[pitch/2,6.05],[-pitch/2,6.05],[-pitch/2,spring]])
}

function arcade(f,walk,k){
  const centres=[]
  for(let i=0;i<14;i++){
    const x=(i-6.5)*pitch
    centres.push({x})
    f.part('arch-'+(i+1),{kind:'arch',x,y:(spring+r)/2,width:2*r,height:spring+r,spring,rise:r,depth:.91})
    if([2,6,10].includes(k>0?13-i:i))
      walk.door({id:'stair-'+i,x,width:1.48,height:2.89,fanHeight:.56,fanlight:'square',sill:.09})
    else walk.opening({id:'room-'+(i+1),x,y:3.11,width:1.38,height:2.64,kind:'sash',lights:4,rows:6,trim:oak})
  }
  repeatRelief(f,centres,arch)
  for(let i=0;i<=14;i++){
    const end=i===0||i===14,a=end?pier/2:pier
    const x=(i-7)*pitch-(end?Math.sign(i-7)*pier/4:0)
    f.block(x,-.455,a+.11,1.04,false)
    f.box(x,1.49,-.455,a,4.98,.894,rustic)
    f.box(x,-.17,-.455,a+.11,1.78,1.04,wall)
    for(let j=0;j<7;j++)f.box(x,.929+j*.42,-.455,a+.038,.389,.988,wall)
    f.box(x,3.775,-.455,a+.058,.41,.998,wall)
    const rail=[[-a/2,-.91],[-a/2,0],[a/2,0],[a/2,-.91]]
    course(f,dress,rail.map(([u,z])=>[x+u,3.775,z]),
      [[-.025,0],[.051,0],[.102,.067],[.122,.067],[.122,.18],[.063,.205]],{range:640})
  }
  // Longitudinal soffit and inner bed mould, clear of the return walk.
  f.box(0,5.992,-2, width,.112,2.18,'#c3b69e')
  for(const z of [-.91,-walkDepth])f.box(0,5.87,z,width,.137,.237,wall)
}

export function sashPair(f,id,x,w,lights,first=8.46,second=12.29){
  for(const [j,y] of [first,second].entries()){
    f.opening({id:'sash-'+j+'-'+id,x,y,width:w,height:2.87,kind:'sash',lights,rows:8,trim:oak})
    const a=w/2+.005
    const path=[[x-a,y-1.435],[x-a,y+1.435],[x+a,y+1.435],[x+a,y-1.435]]
    const draw=mouldings(f,125)
    section(path,[[0,-.03],[0,.023],[.024,.041],[.059,.041],[.074,.015],[.101,.015],[.101,-.004]],
      (...p)=>draw(stone,...p))
  }
  const seat=first+1.435
  f.box(x,seat+.47,.013,w+.23,.91,.043,rustic)
  f.box(x,seat+.49,.048,w-.16,.49,.052,wall)
  f.box(x,seat+.49,.083,w-.35,.327,.037,rustic)
  f.box(x,seat+.132,.073,w+.22,.143,.212,wall)
  // Projecting tapered key with a small stepped bed under the upper sash.
  const trace=stoneTrace(mouldings(f,640))
  const key=[[-.121,.021],[.121,.021],[.206,.536],[-.206,.536]].map(([u,v])=>[x+u,seat+v])
  trace.plane(dress,.199,key)
  trace.bevel(stone,key,.199,key,.021)
  course(f,dress,[[x-w/2-.111,second-1.47,0],[x+w/2+.111,second-1.47,0]],
    [[-.01,-.18],[.087,-.18],[.142,-.114],[.196,-.114],[.196,-.036],[0,0]],{range:640})
}

function pairedRange(f){
  // A continuous 15 cm rebate runs past both box frames and the apron.
  // The sashes slide on separate planes inside the cut stone skin.
  const bay=2.035
  f.box(0,6.585,.075,width,.73,.15,wall)
  f.box(0,14.106,.075,width,.638,.15,wall)
  for(let i=0;i<=14;i++){
    const edge=i===0||i===14,a=(pitch-bay)/(edge?2:1)
    const x=(i-7)*pitch-(edge?Math.sign(i-7)*a/2:0)
    f.box(x,10.37,.075,a,6.84,.15,wall)
    if(i<14)sashPair(f,i+1,(i-6.5)*pitch,1.791,4)
  }
}

// Queen's Lane, looking south from 837.98,182.86 (Street View July
// 2022). Twelve square-headed windows with guards, behind the two
// round-headed blind recesses at the projecting High Street end.
function blindArch(f,x,i){
  const cut=(w,b)=>openingContour({x,width:w,sill:b,head:4.54+w/2,rise:w/2,steps:9})
  const outer=cut(2.28,1.36),inside=cut(1.52,3.02)
  f.opening({id:'round-'+i,x,y:3.52,width:2.28,height:4.32,kind:'segmental',blind:true,rise:1.14},()=>{
    const trace=stoneTrace(mouldings(f,900))
    trace.plane(stone,0,[...outer.slice(1,11),[x-1.14,5.68]])
    trace.plane(stone,0,[...outer.slice(10,-1),[x+1.14,5.68]])
    trace.bevel(joint,outer,0,outer,-.053)
    trace.plane(stone,-.053,outer,[inside])
    trace.bevel(joint,inside,-.053,inside,-.14)
    if(i===1)trace.plane(joint,-.14,inside)
    else{
      const fan=inside.slice(1,-1)
      trace.plane(stone,-.127,[inside[0],fan[0],fan.at(-1),inside.at(-1)])
      stoneTrace(glassFaces(f,640)).plane(new Color('#879795'),-.138,fan)
      const draw=mouldings(f,640),bar=new Color(iron)
      for(const j of [5,9,13])
        section([[x,4.54],fan[j]],[[-.023,-.125],[-.023,-.074],[.023,-.074],[.023,-.125]],
          (...p)=>draw(bar,...p))
      f.box(x,4.54,-.103,1.52,.076,.08,oak)
    }
  })
  f.box(x,2.956,.013,1.616,.128,.221,wall)
}

function guards(f){
  const draw=mouldings(f,130),paint=new Color(iron)
  for(let i=-2;i<=2;i++){
    const x=i*.167
    draw(paint,[x-.017,1.87,.035],[x+.017,1.87,.035],[x+.017,3.37,.035],[x-.017,3.37,.035])
    draw(paint,[x-.017,1.87,.035],[x-.017,1.87,.004],[x-.017,3.37,.004],[x-.017,3.37,.035])
    draw(paint,[x-.042,3.37,.035],[x,3.495,.035],[x+.042,3.37,.035])
  }
  draw(paint,[-.617,3.24,.047],[.617,3.24,.047],[.617,3.289,.047],[-.617,3.289,.047])
}

function outside(m,s,k){
  const east=k>0,end=east?40.12:width,step=east?8.77:12.47,n=east?12:13
  const offset=east?.315:0
  const pavilion=m.elevation('pavilion',placed(s,k*(step/2-half),0,0,0),{width:step,skin:true})
  const bays=east?2:5
  if(east){
    for(let i=0;i<8;i++)
      pavilion.box(-step/2+.325,1.684+i*.563,.051,.65,.529,.121,wall)
  }
  for(let i=0;i<bays;i++){
    const x=k*((i+.5)*step/bays-step/2)
    if(east)blindArch(pavilion,x,i+1)
    else pavilion.opening({id:'room-'+i,x,y:3.27,width:1.17,height:2.58,kind:'sash',lights:4,rows:6,trim:oak})
    sashPair(pavilion,i+1,x,east?1.81:1.39,4,8.61,12.39)
    const b=east?2.05:1.62,a=step/bays
    for(const j of both)pavilion.box(x+j*(a+b)/4,10.32,.08,(a-b)/2,8.12,.16,wall)
  }
  for(const [y,h] of [[6.68,.78],[14.21,.54]])pavilion.box(0,y,.08,step,h,.16,wall)
  const lane=placed(s,k*((step+end)/2-half),-offset,0,0),length=end-step
  const f=m.elevation('lane',lane,{width:length,skin:true}),grilles=[]
  for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*length/n
    for(const [j,y] of [3.285,8.62,12.36].entries()){
      f.opening({id:'sash-'+j+'-'+(i+1),x,y,width:j===0?1.17:1.27,
        height:j===0?2.83:j===1?2.84:2.45,kind:'sash',lights:4,rows:6,trim:oak})
    }
    grilles.push({x})
  }
  repeatRelief(f,grilles,guards)
  if(east)for(const i of [0,3,7]){
    const x=(i-(n-1)/2)*length/n
    f.opening({id:'cellar-'+i,x,y:.693,width:.667,height:.735,kind:'fixed',lights:2,rows:2,trim:oak})
  }
  for(const x of [-length/2+.47,length/2-.47])
    downpipe(f,{path:[[x,13.68,.092],[x,6.53,.092],[x,6.39,.325],[x,5.92,.325],
      [x,5.74,.092],[x,1.66,.092],[x,1.46,.249],[x,.22,.249],[x,.126,.37]]})
  for(const [p,w] of [[f,length],[pavilion,step]]){
    p.course({y:.162,z:.052,height:2.32,depth:.104,material:rustic})
    p.box(0,1.361,.078,w,.115,.197,wall)
    course(p,dress,[[-w/2,6.011,0],[w/2,6.011,0]],string.points)
  }
  if(east){
    const a=width-end
    const link=m.elevation('chapel-link',placed(s,half-a/2,-offset,0,0),{width:a,top:6.24,skin:true})
    for(const x of [-1.19,1.19])
      link.opening({id:x<0?'south':'north',x,y:4.57,width:1.24,height:1.82,kind:'sash',lights:3,rows:4,trim:oak})
    link.opening({id:'lower',x:-1.19,y:1.86,width:1.24,height:2.42,kind:'sash',lights:3,rows:6,trim:oak})
    link.door({id:'chapel',x:1.19,width:1.37,height:2.68,sill:.25})
    link.box(0,6.26,0,a,.14,.42,wall)
    link.box(0,6.21,-3,a,.12,6,lead)
  }
  // The lane wall turns in above the two-storey link to the apse.
  const h=9.56-facingDepth,corner=east?5.38:0
  for(const [a,b,z,top] of [[facingDepth,step,0,14.51],[step,end,offset,14.51],[end,width,offset,6.24]]){
    if(a===b)continue
    s.box(k*((a+b)/2-half),(top-1.005)/2,-(h+z+facingDepth)/2,b-a,top+1.005,h-z-facingDepth,wall)
  }
  if(east)s.box(half-(width-end)/2,10.375,-(h+corner)/2,width-end,8.27,h-corner,wall)
  s.block(0,-(9.56+offset)/2,width,9.56-offset)
  if(east)s.obstacle(-half+step/2,-offset/2,step,offset)
  const x=k*(step-half),a=k*(end-half)
  const path=east?[[-half,0],[x,0],[x,-offset],[a,-offset],[a,-corner],[half,-corner]]:[[-half,0],[half,0]]
  if(east){
    // Short return under the projecting High Street coping.
    course(s,dress,[[-half,14.845,0],[x,14.845,0],[x,14.845,-offset]],
      profile(-.03,0).ovolo(.074,.063).fillet(.038).projection(.146)
        .fillet(.105).cymaRecta(.067,.093).fillet(.038).points,{range:1600})
    s.box(-half+step/2,14.743,-.12,step,.474,.431,wall)
  }
  course(s,dress,path.map(([u,z])=>[u,14.27,z+.082]),crown.points,{range:1600})
  return {end,corner}
}

// The pediment is a circular segment over three lights. Its crown is
// shallower than a half ellipse. Carry the tympanum back to the roof.
function attic(m,court,k){
  const centre=-k*pitch/2,g=placed(court,centre,.14,0,0),a=1.52*pitch
  const front=m.elevation('attic',g,{skin:true,width:2*a,base:14.716,top:16.68})
  front.box(0,15.693,-1.295,2*a,1.954,2.27,wall)
  for(let i=-1;i<=1;i++){
    const x=i*pitch
    front.opening({id:'sash-'+(i+2),x,y:15.62,width:1.42,height:1.41,kind:'sash',lights:3,rows:4,trim:oak})
    front.box(x,16.43,.041,1.662,.143,.186,wall)
  }
  const trace=stoneTrace(mouldings(g,1600)),rise=1.712,R=(a*a+rise*rise)/(2*rise)
  const arc=Array.from({length:23},(_,i)=>{
    const x=a*(i-11)/11
    return [x,16.68+rise-R+Math.sqrt(R*R-x*x)]
  })
  trace.plane(stone,0,arc)
  trace.bevel(stone,arc,0,arc,-3.38)
  trace.plane(stone,-3.38,arc)
  course(g,dress,[[-a,16.52,0],[a,16.52,0]],string.points,{range:1600})
  course(g,dress,arc.map(([x,y])=>[x,y,0]),crown.points.map(([d,h])=>[d,h*.72]),{range:1600})
  course(g,lead,arc.map(([x,y])=>[x,y+.37,0]),[[-3.45,0],[.48,0],[.48,.056],[-3.45,.056]],{range:1600})
}

// The slate apron breaks into a shallow lead upper slope. Each cheek
// ends on the same plane as the cut in the apron.
export function roofSide(m,s,id,x0,x1,positions){
  const bottom=14.59,rise=2.14,run=2.13,width=1.366
  const masks=[],draw=mouldings(s,1600)
  for(const [i,x] of positions.entries()){
    const y=14.93,z=-(y-bottom)*run/rise,top=16.252,rear=-(top-bottom)*run/rise
    const g=placed(s,x,z,0,0),a=width/2
    const face=m.elevation(id+'-'+(i+1),g,{width,base:y,top,skin:true,wall:material('paint','#837a6d')})
    face.opening({id:'sash',x:0,y:15.592,width:1.11,height:1.062,kind:'sash',lights:3,rows:4,trim:oak})
    masks.push([[x-a,z],[x+a,z],[x+a,rear],[x-a,rear]])
    for(const u of [x-a,x+a])draw(lead,[u,y,z],[u,top,z],[u,top,rear])
    face.box(0,top+.038,(rear-z)/2,width+.15,.083,z-rear+.227,lead)
    face.box(0,y+.034,.026,width+.079,.09,.182,wall)
  }
  s.box((x0+x1)/2,14.52,-.19,x1-x0,.18,.38,wall)
  const slope=[[x0,bottom,0],[x1,bottom,0],[x1,bottom+rise,-run],[x0,bottom+rise,-run]]
  roofPlanes(s,{faces:[slope],openings:masks,colour:'#605b59',seams:false})
  for(const x of [x0,x1])draw(lead,[x,bottom,0],[x,bottom,-run],[x,bottom+rise,-run])
}

function roof(m,s,court,k,{end,corner}){
  const east=k>0,n=east?15:18
  roofSide(m,s,'dormer',-half,end-half,Array.from({length:n},(_,i)=>(i+.5)*end/n-half))
  const centres=Array.from({length:14},(_,i)=>-k*((i+.5)*pitch-half))
  roofSide(m,court,'court-dormer',-half,half,centres.filter((_,i)=>i<6||i>8))
  const a=end-half,run=2.13
  const positions=east?[.13,.34,.66,.96]:[.12,.325,.584,.812]
  const openings=positions.map((t,i)=>{
    const x=t*end-half,z=i%2?-4.46:-6.45
    for(let j=0;j<4;j++)s.box(x,18.281,z+(j-1.5)*.465,.397,.025,.282,'#393633')
    return roofStack(s,{x,z,yaw:Math.PI/2,
      base:16.3,shoulder:16.857,sill:17.166,top:17.982,width:1.863,depth:.744,flues:4,colour:stone,pots:false})
  })
  roofPlanes(s,{faces:[[[ -half,16.73,-run],[a,16.73,-run],[a,16.73,run-depth],[-half,16.73,run-depth]]],
    openings,colour:'#858583',thickness:.12})
  for(let x=-half+.67;x<a;x+=.83)s.box(x,16.752,-depth/2,.037,.053,depth-2*run,lead)
  if(east){
    const span=width-end
    s.box(a+span/2,15.61,-(corner+depth-run)/2,span,2.22,depth-run-corner,wall)
    s.box(a+span/2,16.73,-(corner+depth-run)/2,span,.107,depth-run-corner,lead)
    s.box(a,15.61,-depth/2,.17,2.22,depth-2*run,wall)
  }
  for(const x of [-half,half]){
    const reach=x>0&&east?corner:run
    s.box(x-Math.sign(x)*.093,15.61,-(reach+depth-run)/2,.186,2.22,depth-run-reach,wall)
  }
  attic(m,court,k)
}

export function wing(root,k){
  const s=placed(root,k*32.58,-half,k*Math.PI/2,0),court=placed(s,0,-depth,Math.PI,0)
  const m=building(court,{id:'queens/wing-'+(k<0?'west':'east'),period:1910,width,depth,eaves:14.51,base:-1.005,wall,
    source:'OS 25-inch, EA DSM. Picture Oxon POX0076044 (1820–30) paired recesses, Vernon POX0554178 (1964) rustication. Earth L21 769,199 and 815,204: 14 pairs, segmental attic, roofs. Street View July 2022 832.46,222.96 and 837.98,182.86: lane returns.',
    inferred:'Profiles, glazing colours, cloister doors, rear of west range, lead slopes and flue positions. Surviving lane arrangement assumed c.1910.'})
  const f=m.elevation('front',court,{skin:true,base:6.05})
  const walk=m.elevation('walk',placed(court,0,-walkDepth,0,0),{skin:true,top:6.05})
  f.box(-k*facingDepth/2,10.28,-(walkDepth+2*facingDepth)/2,width-facingDepth,8.46,walkDepth,wall)
  f.footprint(0,-walkDepth/2,width,walkDepth)
  arcade(f,walk,k)
  pairedRange(f)
  for(const [y,p] of [[6.01,string],[14.27,crown]]){
    const z=y>10?.147:.053
    course(f,dress,[[-half,y,-.35],[-half,y,z],[half,y,z],[half,y,-.35]],p.points,{range:1600})
  }
  const plan=outside(m,s,k)
  roof(m,s,court,k,plan)
}
