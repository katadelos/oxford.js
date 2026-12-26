import {BufferGeometry,Float32BufferAttribute,Mesh,MeshLambertMaterial,Color} from 'three'
import {angle,world} from '../../survey/southRoads.js'
import {layFlag} from '../../survey/streetProfile.js'
import {setts} from '../../landscape/sett.js'
import {retain} from '../../core/placement.js'
import {pairedTerrace} from '../../architecture/terrace.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {dormer} from '../../architecture/roofs/assembly.js'
import {industrialRange} from '../../architecture/industrial.js'
import {site} from '../../core/site.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {face,run,pitch,stack,groundLevel,wall,pi,sides,slate,iron,brick,cream} from '../../architecture/range.js'
import {roofField,roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {archPath,section} from '../../architecture/profiles.js'
import {mouldings} from '../../architecture/nearby.js'
import {perimeter} from '../../architecture/geometry/perimeter.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'

const red=material('brick','#974e37'),yellow=material('brick','#cca565'),dress='#c4ae89'
const hamelSource='POX0081074, POX0103151 July 1913, POX0065569. Oxford Heritage Walks IV pp.4,24. Surviving masonry on Osney Lane and The Hamel, Street View July 2023.'
const floor=3.14,base=-1.18,eaves=9.48

function bands(faces,n){
  const belt=perimeter(faces)
  for(let j=0;j<n;j++){
    for(const [offset,h] of [[.79,.174],[2.7,.193],[2.96,.085]])
      belt.moulding({y:j*floor+offset,colour:yellow.tint,profile:[[0,-h/2],[.03,-h/2],[.03,h/2],[0,h/2]]})
    if(j)belt.moulding({y:j*floor,colour:'#714332',profile:[[0,-.04],[.07,-.04],[.07,.016],[0,.048]]})
  }
  for(const f of faces)f.box(0,n*floor+.027,.086,f.w,.13,.19,iron)
}

// Bruton's landings. The straight lintel gives way first to a segment
// and then a pointed arch. The deeper top springers leave room for two
// blind roundels, visible even on the July 1913 oblique.
function staircase(f,x,hand,bay,n=3){
  const topStorey=n*floor+.06,extra=(n-3)*floor
  const width=2.24,r=width/2
  const g=face(f,x,0),draw=mouldings(g,380),trace=stoneTrace(draw)
  const buff=new Color(yellow.tint),stone=new Color(dress),redBrick=new Color(red.tint)
  const plaster='#b9aa95',tread='#7c7062'
  f.part('stair-'+bay,{kind:'passage',x,width,y:floor*n/2,height:floor*n,depth:4.72})
  const rail=retain(g,'landing')
  const entry=hand*.49
  f.aperture({x:x+entry,width:1.26,top:2.52})
  f.opening({id:'stair-light-'+bay,kind:'fixed',x:x-entry*1.31,y:1.87,width:.55,height:.94,lights:1,rows:2})
  g.box(-hand*.63,1.04,-.31,.98,2.96,.3,red)
  g.box(0,2.56,.039,width+.16,.187,.4,dress)
  for(const k of sides){
    g.box(k*(r+.086),4.32+extra/2,-2.46,.172,10+extra,4.62,plaster)
    g.obstacle(k*(r+.092),-2.43,.19,4.83)
    g.box(k*(r+.122),5.47+extra/2,.036,.24,5.92+extra,.15,red)
    for(const y of [2.54,5.91,7.67])g.box(k*(r+.122),y,.107,.37,.152,.23,dress)
    rail.cyl(k*.86,8.81+extra,.018,.23,.23,.075,'#73523c',16,0,pi/2)
    const circle=Array.from({length:23},(_,i)=>[k*.86+.239*Math.cos(i*pi/11),8.81+extra+.239*Math.sin(i*pi/11)])
    section(circle,[[0,.072],[.012,.106],[.09,.106],[.102,.012]],(...p)=>draw(buff,...p))
  }
  g.box(0,4.46+extra/2,-4.76,width,10.08+extra,.17,plaster)
  g.obstacle(0,-4.76,width,.17)
  g.box(0,topStorey-.14,-2.38,width,.21,4.7,plaster)
  for(let j=1;j<n;j++){
    const y=j*floor-.45,spring=y+(j<n-1?2.03:1.78),rise=j<n-1?.61:1.28,top=spring+rise
    f.aperture({x,width,base:y-.08,top})
    const arch=archPath(0,spring,r,rise,j===n-1)
    for(const k of sides){
      const half=arch.filter(([u])=>u*k>=0)
      trace.plane(redBrick,0,[...half,[k*r,top]])
    }
    section(arch,[[0,-.33],[0,.048],[.16,.048],[.16,0]],(...p)=>draw(buff,...p))
    if(j===n-1)trace.plane(stone,.07,[[-.11,top-.055],[-.24,top+.22],[.24,top+.22],[.11,top-.055]])
    g.box(0,y-.063,-.673,width+.18,.163,1.6,tread)
    for(let i=-7;i<=7;i++)rail.box(i*.147,y+.48,-.037,.026,.95,.035,iron)
    for(const v of [.075,.961])rail.box(0,y+v,-.037,width,.051,.067,iron)
    // Two flights change direction on the common half landing.
    const low=j===1?.05:y-floor,step=(y-low)/16
    g.box(0,low+step*8-.086,-4.1,width,.172,1.23,tread)
    for(const k of sides){
      const u=k*hand*.545,from=low+(k===1?0:step*8)
      for(let i=0;i<8;i++)g.box(u,from+step*(i+1)-.135,-2.48+k*(3.5-i)*.264,1.08,.27,.277,tread)
      rail.beam(u*.113,from+.91,-2.48+k*1.06,u*.113,from+step*8+.91,-2.48-k*1.06,.056,iron)
      for(const end of sides)rail.box(u*.113,from+(1-end)*4*step+.43,-2.48+k*end*1.04,.05,1.04,.05,iron)
    }
    if(j===1)g.obstacle(0,-2.96,width,3.32)
  }
}

export function oldBuildings(){
  // Three sides of a drying ground, open on Woodbine Place. The later
  // western infill (Staircase 5, 1998) does not belong on this plan.
  // Carry both oblique Osney lines into the straight Hamel return.
  const outline=[[-259,419],[-227.43,413.1],[-227,385.2],[-264,392.24],
    [-262.49,400.18],[-235.35,395.01],[-235.51,406.34],[-260.49,411.03]]
  const s=site(0,0,-244,401),ground=face(s,244,-401)
  const b=building(s,{id:'st-thomas/old-buildings',period:1907,source:hamelSource,
    inferred:'North elevation, landings behind parapets, colours, pitch and service doors. Four open stairs before the later extension.',
    width:37,depth:28,base,eaves,storeys:3,wall:red,roof:{type:'hipped',rise:2.51,cover:slate},outline})
  ground.footprintPolygon(outline)
  const names=['osney','hamel','north','north-end','drying-north','drying-east','drying-south','south-end']
  // Count from the plain gable. Two sashes, stair, four bays, stair,
  // then the last pair before the turn (POX0065569 and surviving run).
  const rows=[[10,[2,7]],[9,[4]],[11,[5]],[0,[]],[8,[]],[3,[]],[7,[]],[0,[]]]
  const elevations=outline.map(([a,z],i)=>{
    const [A,Z]=outline[(i+1)%8],w=Math.hypot(A-a,Z-z),yaw=Math.atan2(z-Z,A-a)
    const f=b.elevation(names[i],face(ground,(a+A)/2,(z+Z)/2,yaw),{width:w,skin:true})
    const [n,stairs]=rows[i],span=n?w/n:0
    let left=-w/2
    function solid(right){
      const u=(left+right)/2
      f.box(u,(base+eaves)/2,-.389,right-left,eaves-base,.458,red)
      f.obstacle(u,-.3,right-left,.6)
    }
    for(let j=0;j<n;j++){
      const x=(j+.5-n/2)*span
      if(stairs.includes(j)){
        solid(x-1.12)
        staircase(f,x,j===7?-1:1,j)
        left=x+1.12
      }else{
        for(let k=0;k<3;k++){
          const y=k*floor
          if(!k&&((!i&&j===4)||(i>=4&&j===1)))
            f.door({id:'entry-'+j,x,width:.98,height:2.06,fanHeight:.29,fanlight:'square',kind:'boarded'})
          else f.opening({id:'room-'+j+'-'+k,kind:'sash',x,y:y+1.71,width:1.01,height:1.65,lights:2,rows:4})
          f.box(x,y+2.605,.044,1.25,.168,.196,dress)
        }
      }
      if(j%2===1&&!stairs.includes(j))f.cyl(x+span/2-.1,eaves/2,.13,.047,.053,eaves,iron,7)
    }
    solid(w/2)
    if(i<3)for(let j=1;j<n;j+=3)stack(f,(j-n/2)*span,eaves+2.74,-4.03,3,brick)
    return f
  })
  bands(elevations,3)
  // Four shared ridge ends, including the two re-entrant valleys.
  const bed=outline.map(([x,z])=>[x,eaves,z])
  const top=[[-255.78,11.99,414.27],[-231.44,11.99,409.73],[-231.17,11.99,390.08],[-259.31,11.99,395.47]]
  const faces=[]
  for(let j=0;j<3;j++){
    faces.push(...roofField([bed[j],bed[j+1],top[j+1],top[j]]),
      ...roofField([bed[7-j],bed[6-j],top[j+1],top[j]]))
  }
  faces.push([bed[0],bed[7],top[0]],[bed[3],bed[4],top[3]])
  roofPlanes(ground,{faces,colour:slate,thickness:.122})
  for(const z of [400,404]){
    const g=retain(site(0,0,-248,z,-.175),'drying-line')
    for(const k of sides){
      g.box(k*9,1.06,0,.104,2.34,.11,'#705239')
      g.block(k*9,0,.16,.16,false)
      g.beam(k*9,2.115,0,0,1.865,0,.038,iron)
    }
    for(let i=-4;i<=4;i++){
      const col=i%3?cream:'#9e9e96',y=1.89+1.58*.25/9*Math.abs(i)
      g.box(i*1.58,y-.511,-.051,1.34,1.03,.039,col,0,0,.103)
      g.box(i*1.58,y-.16,.024,1.34,.342,.041,col,0,0,-.144)
    }
  }
}

// Taunt POX0103151. Setts between raised stone walks running right
// up to the tenements. Each kerb turns with its own row of houses.
// Reuse the surveyed public centre through the two bends at the ends.
function hamelWalk(){
  const f=site(0,0,-222.7,398),vertices=[],uv=[],index=[]
  const centre=[[-221.7,384.3],[-222.7,394.3],[-222.7,418.7]]
  const walk=mouldings(f,640),edge=new Color('#b1a58e'),joint=new Color('#7b7163')
  const flags=['#c1b49c','#bcaf99','#c7bba6'].map(c=>new Color(c))
  // Survey coordinates of the two kerbs at the ends of the straight.
  const rows=[[-225.35,385.23,-224.86,412.63,-220.18,384.64,-220.45,411.68],
    [-227,385.2,-227.43,413.1,-217.89,384.1,-218,411.36]]
  const at=(k,t,u,h)=>{
    const pts=rows.map(row=>{
      const i=k*4
      return [0,1].map(j=>row[i+j]+t*(row[i+2+j]-row[i+j]))
    })
    const x=pts[0][0]+(pts[1][0]-pts[0][0])*u+222.7
    const z=pts[0][1]+(pts[1][1]-pts[0][1])*u-398
    return [x,groundLevel(f,x,z)+h,z]
  }
  for(let i=0;i<=28;i++){
    const t=i/28,west=at(0,t,0,.028),east=at(1,t,0,.028)
    for(let j=0;j<=4;j++){
      const p=west.map((v,k)=>v+(east[k]-v)*j/4)
      p[1]=groundLevel(f,p[0],p[2])+.028+.019*(1-(j/2-1)**2)
      const n=vertices.length/3
      vertices.push(...p)
      uv.push(p[0]/4,p[2]/4)
      if(i&&j)index.push(n-6,n-1,n,n-6,n,n-5)
    }
    if(!i)continue
    const l=t-1/28
    for(let k=0;k<2;k++){
      const a=at(k,l,0,.091),b=at(k,t,0,.091),c=at(k,t,1,.091),d=at(k,l,1,.091)
      const width=Math.abs(a[0]-d[0]),ratio=.19/width
      walk(edge,a,b,at(k,t,0,-.045),at(k,l,0,-.045))
      walk(joint,at(k,l,0,.083),at(k,t,0,.083),at(k,t,1,.083),at(k,l,1,.083))
      const line=[0,ratio,(1+ratio)/2,1]
      for(let j=0;j<3;j++){
        const left=line[j]+.002,right=line[j+1]-.002
        walk(j?flags[(i+j+k)%3]:edge,at(k,l+.0002,left,.091),at(k,t-.0002,left,.091),
          at(k,t-.0002,right,.091),at(k,l+.0002,right,.091))
      }
      const x=(a[0]+b[0]+c[0]+d[0])/4,z=(a[2]+b[2]+c[2]+d[2])/4
      layFlag(...world(...f.survey(x,z)),Math.atan2(a[2]-b[2],b[0]-a[0])-angle,
        Math.hypot(b[0]-a[0],b[2]-a[2]),width,0,centre)
    }
  }
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(vertices,3))
  geo.setAttribute('uv',new Float32BufferAttribute(uv,2))
  geo.setIndex(index)
  geo.computeVertexNormals()
  const mesh=new Mesh(geo,new MeshLambertMaterial({map:setts(),color:'#e2d6c1'}))
  mesh.receiveShadow=true
  f.add(mesh)
}

// 1–7 The Hamel. The opening in the cream band is a shallow pointed
// porch, not a panelled door set flush with the footway. The dormers
// line up over the first-floor windows, in pairs between the pipes.
export function hamelCottages(){
  hamelWalk()
  const f=run(-217.89,384.1,-218,411.36),depth=7.39,h=6.24,rise=3.46
  const {front,rear,plots}=pairedTerrace(f,{id:'st-thomas/hamel',period:1907,source:hamelSource,
    inferred:'Porch depth and rear extensions. Roof pitches inferred from POX0103151.',
    houses:7,width:f.w,depth,eaves:h,base,storeys:2,doorInset:.87,windowFraction:.146,
    wall:red,roof:{type:'pitched',rise,cover:slate}})
  for(const {id,x,width,door,window,hand,index,party} of plots){
    const g=face(front,door,0)
    // A painted recess returned into the thickness of the wall.
    front.aperture({x:door,width:1.21,top:2.7})
    const arch=archPath(0,2.23,.605,.47,true,8),draw=mouldings(g,380)
    const trace=stoneTrace(draw),c=new Color(dress)
    for(const k of sides)trace.plane(c,0,[...arch.filter(([x])=>k*x>=0),[k*.605,2.7]])
    section([[-.605,-.25],...arch,[.605,-.25]],[[0,-.16],[0,.008],[.14,.008],[.14,0]],(...p)=>draw(c,...p))
    front.door({id:id+'-entry',x:door,z:-.123,width:.967,height:2.19,kind:'boarded',paint:'#443b32',trim:dress})
    for(const [level,y] of [[0,1.66],[1,4.71]]){
      front.opening({id:id+'-'+level,kind:'sash',x:window,y,width:1.02,height:1.64,lights:2,rows:4})
      rear.opening({id:id+'-yard-'+level,kind:'sash',x:-window,y,width:1.07,height:1.52,lights:2,rows:4})
      front.box(window,y+.91,.052,1.27,.17,.19,dress)
    }
    rear.door({id:id+'-rear',x:-door,width:.93,height:2.12,kind:'boarded'})
    dormer(f,{x:window,z:-.34,y:h+.276,pitch:2*rise/depth,opening:1.48,lift:1.38,lights:2,rise:.57,colour:new Color(red.tint)})
    if(party!==null||index===6)stack(f,party??window,h+rise,-depth/2,party===null?2:4,brick)
    const edge=door+hand*.87
    front.cyl(edge,h/2,.142,.048,.057,h,iron,7)
    if(index<6){
      // The brewery boundary converges on the last two yards.
      const u=-x-width/2,[east,south]=rear.survey(u,0)
      const length=-203.574-.123*(south-383.966)-east-.24
      rear.box(u,.58,length/2,.156,1.69,length,red)
      rear.block(u,length/2,.156,length,false)
    }
  }
  for(const y of [.69,2.69,3.14,5.73,5.99])front.course({y,height:y===2.69?.32:.146,depth:.072,material:yellow})
}

const laneSource='POX0081074. Oxford Heritage Walks IV pp.5–6. Choose 1910 with the miniature range and playground lane.'
export function osneyLane(){
  // Hoole's four-storey block, three stair bays on the long north
  // elevation. The stair section here is an analogy with Bruton's work.
  const f=run(-314.21,445.52,-362.04,455.24),h=4*floor+.06,d=10.32
  const b=building(f,{id:'st-thomas/new-buildings',period:1910,width:f.w,depth:d,base,eaves:h,
    wall:red,storeys:4,roof:{type:'pitched',rise:3.31,cover:slate},source:laneSource,
    inferred:'Stair positions, floor spacing, openings and banding after the earlier tenements.'})
  const front=b.elevation('front',f,{skin:true}),rear=b.elevation('rear',face(f,0,-d,pi),{skin:true})
  const span=f.w/17
  let start=-f.w/2
  function core(end){
    f.box((start+end)/2,(h+base)/2,-d/2,end-start,h-base,d-.32,red)
    f.block((start+end)/2,-d/2,end-start,d)
  }
  for(let i=-8;i<=8;i++){
    const x=i*span,stair=i%6===0
    if(stair){
      core(x-1.12)
      staircase(front,x,i<0?-1:1,i,4)
      f.box(x,(h+base)/2,-(4.83+d-.16)/2,2.24,h-base,d-.16-4.83,red)
      f.block(x,-(4.83+d)/2,2.24,d-4.83)
      start=x+1.12
      rear.door({id:'service-'+i,x:-x,width:1.19,height:2.21,paint:'#33443d'})
    }
    for(let j=0;j<4;j++){
      const win={kind:'sash',id:'light-'+i+'-'+j,y:1.67+j*floor,width:1.13,height:1.61,lights:2,rows:4}
      if(!stair)front.opening({...win,x})
      if(!stair||j)rear.opening({...win,x:-x})
    }
    if((i+7)%3===0)stack(f,x,h+3.31,-d/2,4,brick)
  }
  core(f.w/2)
  pitch(f,0,h,-d/2,f.w,d,3.31,slate,red)
  for(const g of [front,rear])for(let j=0;j<4;j++){
    g.course({y:.75+j*floor,height:.149,depth:.079,material:yellow})
    g.course({y:2.71+j*floor,height:.234,depth:.092,material:yellow})
  }
  const yard={period:1910,source:laneSource,inferred:'Stall divisions, loft and paint.',levels:1,wall:material('brick','#98583b'),segmental:true,graded:true}
  // Rear of the seven plots on the north side. The double line at
  // the foot of the yards has a shallower skew than the street.
  const row=streetRange({...yard,id:'st-thomas/lane-outbuildings',from:[-308.55,421.66],to:[-282.35,416.95],
    depth:3.58,wall:material('brick','#986043'),eaves:2.65,roof:{rise:1.18,cover:slate},gableEnds:[1]})
  for(let i=-3;i<=3;i++){
    const x=i*row.front.w/7,u=i%2?-.84:.84
    row.front.door({id:'yard-'+i,x:x+u,width:.91,height:1.99,kind:'boarded',paint:i%2?'#55483c':'#454941'})
    row.front.opening({id:'light-'+i,x:x-u,y:1.65,width:1.03,height:.94,kind:'fixed',lights:2,rows:2})
  }
  // The two detached ranges on the siding side of Osney Lane stop
  // short of the weigh machine marked W.M. on the 25-inch sheet.
  // Height and boardwork inferred, separate from the station buildings.
  const siding=industrialRange({...yard,id:'st-thomas/siding',from:[-373.95,460.36],to:[-370.86,492.21],
    depth:5.47,floor:3.62,bays:8,rise:1.88,doors:[1,4,6],rearBays:5,rearDoors:[],windowWidth:1.36,ends:[-1]})
  for(const i of [1,4,6]){
    const x=(i-3.5)*siding.front.w/8
    siding.front.box(x,3.28,.064,2.98,.224,.251,'#684c38')
    siding.front.box(x,3.47,.151,3.11,.13,.381,slate)
  }
  const hut=streetRange({...yard,id:'st-thomas/siding-hut',from:[-377.76,481.61],to:[-377.76,471.74],
    depth:6.88,eaves:3.48,wall:material('wood','#6c5542'),roof:{rise:2.31,cover:slate},gableEnds:[1]})
  hut.front.door({id:'office',x:-2.97,width:1.16,height:2.26,paint:'#434637'})
  for(const x of [0,2.98])hut.front.opening({id:'desk-'+x,x,y:1.76,width:1.84,height:1.59,kind:'sash',lights:3,rows:4})
  hut.ends[1].opening({id:'weigh',x:0,y:1.85,width:3.38,height:1.82,kind:'fixed',lights:5,rows:3})
  stack(hut.front,-3.68,5.91,-3.43,2,brick)
  industrialRange({...yard,id:'st-thomas/stables',from:[-309,473],to:[-355,482],depth:10.96,
    floor:3.84,bays:11,rise:3.45,doors:[1,5,9],rearDoors:[],windowWidth:1.34})
  industrialRange({...yard,id:'st-thomas/harness',from:[-352.18,465.03],to:[-350.05,476.21],depth:6.86,
    floor:3.65,bays:3,rise:2.24,doors:[1],rearDoors:[],ends:[-1]})
  const {front:rifle,rear:back,ends}=streetRange({id:'st-thomas/range',period:1910,source:laneSource,
    inferred:'Corrugated cladding, fenestration and gable truss, estimated from the reuse of a temporary church.',
    from:[-270,435.8],to:[-300,442.5],depth:8.45,eaves:3.61,wall:material('iron','#817f73'),
    roof:{rise:3.64,cover:'#625e5b'},gableEnds:sides})
  for(const g of [rifle,back]){
    for(let i=-2;i<=2;i++)g.opening({id:'light-'+i,x:5.57*i,y:2.26,width:1.51,height:1.63,kind:'pointed',rise:.59,lights:2,bars:0})
    for(let i=-14;i<=14;i++)if(Math.abs(i-5.57*Math.round(i/5.57))>.87)g.box(i,1.83,.03,.073,3.56,.093,'#615c57')
  }
  ends[-1].door({id:'hall',width:1.74,height:2.54,kind:'boarded',paired:true})
  // POX0081074 shows open land behind the range, before the oil
  // depot of the 1920s. Preserve the lane to the playground at east.
  wall(-298.16,450.75,-294.13,470.19,1.41,brick)
  wall(-294.13,470.19,-263.67,463.4,1.41,brick)
  for(const k of sides){
    const g=ends[k]
    g.opening({id:'vent',kind:'pointed',x:0,y:4.7,width:1.13,height:1.69,lights:2,bars:0})
    for(const side of sides)g.beam(side*4.27,3.57,.082,0,7.27,.082,.174,dress)
  }
}
