import {BufferGeometry,Float32BufferAttribute,Mesh,MeshLambertMaterial,Color} from 'three'
import {angle,world} from '../../survey/southRoads.js'
import {layPaving} from '../../survey/flagstones.js'
import {layFlag} from '../../survey/streetProfile.js'
import {setts} from '../../landscape/sett.js'
import {retain} from '../../core/placement.js'
import {panels} from '../../core/facade.js'
import {crossGable,gableFace} from '../../architecture/gable.js'
import {airBrick,rainwater} from '../../architecture/terraceDetails.js'
import {flaggedPath} from '../../landscape/townGarden.js'
import {doorway} from '../../architecture/door.js'
import {course} from '../../architecture/geometry/moulding.js'
import {stairs,handrail} from '../../architecture/circulation/stairs.js'
import {parcel,gravel} from '../../landscape/cover.js'
import {gradedSill} from '../../architecture/range.js'
import {porch,hamelHead,laundry,relievingArch,spout,yardPlot} from './thomasJoinery.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {industrialRange} from '../../architecture/industrial.js'
import {site} from '../../core/site.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {face,run,pitch,stack,groundLevel,wall,pi,sides,slate,iron,brick} from '../../architecture/range.js'
import {roofField,roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {archPath,section} from '../../architecture/profiles.js'
import {mouldings} from '../../architecture/nearby.js'
import {perimeter} from '../../architecture/geometry/perimeter.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'

const red=material('brick','#9f6047'),yellow=material('brick','#c8aa76'),dress='#c4ae89'
const hamelSource='POX0081074, Minn POX0103151 July 1913, POX0065569 (1969). Oxford Heritage Walks IV pp.4,24. Surviving masonry on Osney Lane and The Hamel, Street View July 2023 and August 2024.'
const floor=3.14,base=-1.18,eaves=9.48

// The sill horns at Bruton run well into the brick jambs. The sloping
// face drops to a short vertical nose, with a throat just behind it.
function roomSash(f,id,x,y,width){
  f.opening({id,kind:'sash',x,y,width,height:1.65,lights:width<.8?1:2,rows:2,sill:false})
  hamelHead(f,x,y+.825,width)
  const at=y-.825,a=width/2+.132
  course(f,new Color('#c4ac89'),[[x-a,at,0],[x+a,at,0]],[
    [-.144,-.127],[.039,-.127],[.045,-.116],[.054,-.116],[.058,-.127],
    [.074,-.127],[.081,-.122],[.081,-.073],[-.033,-.015],[-.036,0],[-.144,0]])
}

// The grey beds die into the buff headers on either side of the door.
// Leave the sill stones proud of the brickwork and cut out the stairs.
function bands(faces,n){
  const belt=perimeter(faces)
  for(const f of faces){
    f.course({y:.185,height:.365,depth:.059,material:material('brick','#704637')})
    for(let j=0;j<n;j++){
      const y=j*floor
      f.course({y:y+.747,height:.155,depth:.026,material:yellow})
      f.course({y:y+2.696,height:.219,depth:.031,material:yellow})
      if(n===3)f.course({y:y+2.928,height:.072,depth:.042,material:yellow})
    }
  }
  for(let j=1;j<=n;j++){
    const y=j*floor-.129
    const profile=[[0,-.098],[.032,-.098],[.032,-.045],[.057,-.045],[.057,.017],
      [.026,.037],[.026,.041],[.082,.041],[.082,.099],[.014,.122],[0,.122]]
    belt.moulding({y,colour:n===3?'#a57c59':'#924b34',profile})
    belt.moulding({y,colour:'#77523a',profile:[[.024,.037],[.056,.037],[.056,.041],[.024,.041]]})
  }
}

// A party wall between flights takes the inner ends of the steps.
// Each small top landing has two doors. The whitewashed central wall
// and the bolted handrails are visible from the foot of the stair on
// Osney Lane (July 2023). Door paint and service grilles inferred.
function flights(g,n,hand,level){
  const plaster=material('render','#ded2be'),skirt=material('render','#978874')
  const r=1.12,h=n*floor-.063,w=2*r-.042
  const rail=retain(g,'stair-brackets')
  const nose=-1.428,run=2.112,end=nose-run
  const first=level(0)
  g.box(0,h/2-.08,(nose+end)/2,.187,h+.213,run,plaster)
  g.box(0,h/2-.04,-4.792,2*r,h+.207,.216,plaster)
  g.obstacle(0,-4.776,2*r,.224)
  g.obstacle(0,(nose+end)/2,2*r,run)
  g.box(0,h-.077,-2.38,2*r,.154,4.72,plaster)
  g.box(0,first-.103,nose*.5,w,.206,-nose,'#968978')
  g.box(-hand*.596,1.205,-.301,1.046,2.69,.294,red)
  g.obstacle(-hand*.596,-.762,1.046,1.464)
  g.box(-hand*.009,1.203,-.84,.148,2.673,1.195,plaster)
  for(const k of sides){
    g.box(k*(r+.066),h/2-.137,-2.447,.174,h+.361,4.574,plaster)
    g.obstacle(k*(r+.092),-2.43,.19,4.83)
    const entry=face(g,k*(r-.021),-.739,-k*pi/2)
    for(let j=1;j<n;j++){
      const y=level(j)
      doorway(entry,{id:'flat-'+j+'-'+k,z:.034,width:.843,height:2.059,sill:y+.021,
        paint:(hand===k)===(j%2===1)?'#425049':'#484040',trim:'#a99578',kind:'panelled'})
      const vent=retain(entry,'vent')
      vent.box(0,y+2.362,.01,.491,.221,.018,iron)
      for(let i=-2;i<=2;i++)vent.box(0,y+2.362+i*.039,.022,.475,.012,.024,'#615b50',0,0,.416)
    }
  }
  for(let j=1;j<n;j++){
    const y=level(j),low=level(j-1),step=(y-low)/16,half=(low+y)/2
    g.box(0,half-.087,-4.114,w,.174,1.152,'#9d9486')
    g.box(0,half+.081,-4.683,w,.162,.034,skirt)
    g.box(0,y-.086,nose/2+.027,2*r+.081,.172,-nose+.054,'#998675')
    for(const k of sides){
      const side=k*hand,from=k===1?low:half
      const line=i=>-2.484+k*(4-i)*run/8
      const sections=Array.from({length:9},(_,i)=>[.093,1.102].map(u=>[side*u,line(i)]))
      stairs(g,{sections,y:from,rise:8*step,guards:[],thickness:.149,colour:'#b1a392',nosing:.027})
      for(const u of [.099,1.09]){
        const x=u*side
        g.box(x,from+4*step+.158,line(4),.019,.259,Math.hypot(8*step,run),skirt,0,0,k*Math.atan2(8*step,run))
      }
      const x=side*.186
      const point=i=>[x,from+.916+step*i,line(i)]
      handrail(g,[point(.08),point(7.94)],{colour:iron,section:[
        [-.019,-.024],[-.026,.006],[-.019,.018],[0,.023],[.019,.018],[.026,.006],[.019,-.024]]})
      for(const i of [.42,3.99,7.61]){
        const [,y,z]=point(i)
        rail.box(side*.099,y-.092,z,.018,.139,.049,iron)
        for(const t of sides)rail.box(side*.111,y-.092+t*.052,z,.013,.014,.014,'#76685e')
        rail.beam(x,y-.012,z,side*.104,y-.107,z,.021,iron)
      }
    }
  }
}

function roundel(draw,trace,x,y){
  const colour=new Color('#af764f'),clay=new Color('#884736')
  // A shallow blind recess in the spandrel, with radial brick headers.
  const at=(r,t)=>[x+r*Math.sin(t),y+r*Math.cos(t)]
  const circle=Array.from({length:42},(_,i)=>at(.169,i*pi/21))
  trace.plane(clay,.008,circle)
  section([...circle,circle[0]],[[0,.008],[0,.071],[.009,.082],[.097,.082],[.105,.063],[.105,0]],(...p)=>draw(colour,...p))
  for(let i=0;i<21;i++){
    const t=i*pi/10.5
    draw(clay,...[[.176,-1],[.27,-1],[.27,1],[.176,1]].map(([r,k])=>[...at(r,t+k*.003/r),.083]))
  }
}

// Bruton's landings. The straight lintel gives way to a low arch then
// a high pointed head. The two roundels survive on each spandrel in
// front of a brick backing, visible even on the July 1913 oblique.
function staircase(f,x,hand,bay,n=3){
  const width=2.24,r=width/2,old=n===3
  const g=face(f,x,0),draw=mouldings(g,460),trace=stoneTrace(draw)
  const head=new Color(old?'#c69661':'#a8593c'),stone=new Color(dress),redBrick=new Color(red.tint)
  const level=j=>j?j*floor-.45:gradedSill(f,x+hand*.568,1.104,.096)
  f.part('stair-'+bay,{kind:'passage',x,width,y:floor*n/2,height:floor*n,depth:4.72})
  const rail=retain(g,'landing')
  const entry=hand*.568
  f.aperture({x:x+entry,width:1.104,top:2.463,through:true})
  f.opening({id:'stair-light-'+bay,kind:'fixed',x:x-entry*1.082,y:1.754,width:.503,height:1.317,lights:1,rows:2})
  hamelHead(f,x,2.469,width)
  const y0=level(0)
  g.box(entry,y0-.066,.052,1.104,.132,.139,dress)
  g.box(entry,y0-.022,.118,1.105,.018,.024,'#a79983')
  flights(g,n,hand,level)
  for(const k of sides){
    g.box(k*(r+.102),n*floor/2+1.091,.017,.204,n*floor-2.739,.081,red)
    if(old)roundel(draw,trace,k*.887,8.874)
    // Projecting lintel ends carry a weathered slab. The reduced
    // height at the centre keeps a clear line under the nosing.
    g.box(k*(r+.051),2.507,.027,.167,.068,.145,dress)
  }
  for(let j=1;j<n;j++){
    const y=level(j),last=j===n-1,spring=y+(last?1.78:2.03),rise=last?1.28:.61,top=spring+rise
    f.aperture({x,width,base:y-.08,top,through:true})
    const arch=archPath(0,spring,r,rise,old||last,18)
    for(const k of sides){
      const half=arch.filter(([u])=>u*k>=0)
      trace.plane(redBrick,0,[...half,[k*r,top]])
    }
    section(arch,[[0,-.195],[0,.034],[.012,.046],[.165,.046],[.172,.037],[.172,0]],(...p)=>draw(head,...p))
    for(let i=1;i<arch.length-1;i++){
      const [u,v]=arch[i],[a,b]=arch[i-1],[A,B]=arch[i+1]
      const angle=Math.atan2(B-b,A-a),c=Math.cos(angle),s=Math.sin(angle)
      if(i!==18)rail.box(u-.089*s,v+.089*c,.047,.007,.157,.004,'#85654c',0,angle)
    }
    for(const k of sides){
      const u=k*(r+.093)
      for(const [d,w,h] of [[-.051,.297,.044],[-.017,.344,.029],[.026,.373,.059]])
        rail.box(u,spring+d,.068,w,h,.184,dress)
      for(let i=-1;i<=1;i++)rail.box(u+i*.083,spring-.121,.089,.052,.097,.105,dress)
    }
    if(last&&old){
      const key=[[-.089,top-.079],[-.236,top+.248],[.236,top+.248],[.089,top-.079]]
      trace.plane(stone,.094,key)
      trace.bevel(stone,key,.094,key,.027)
      rail.box(0,top+.255,.066,.519,.033,.125,dress)
    }
    for(let i=-7;i<=7;i++){
      const u=i*.144
      rail.box(u,y+.514,-.037,.016,1.014,.016,iron)
      rail.cyl(u,y+1.043,-.037,.002,.022,.087,iron,4)
      rail.cyl(u,y+1.004,-.037,.022,.022,.014,iron,8)
      rail.cyl(u,y+.058,-.037,.019,.022,.057,iron,7)
      rail.box(u,y+.107,-.016,.021,.021,.004,'#705f51')
    }
    for(const v of [.107,.886])rail.box(0,y+v,-.037,width,.03,.044,iron)
    for(const k of sides){
      rail.box(k*1.103,y+.501,-.04,.034,1.019,.034,iron)
      for(const v of [.107,.886])rail.box(k*1.112,y+v,-.038,.019,.127,.107,iron)
    }
    rail.box(0,y+.908,-.037,width,.014,.054,'#534943')
    rail.box(0,y-.029,.054,width+.082,.052,.055,'#9c8d79')
    rail.box(0,y-.013,.076,width+.104,.021,.037,'#baa58a')
    rail.box(0,y-.087,.056,width+.082,.024,.029,'#796553')
  }
}

// Inferred shared slopstone off the path to the drying ground. The
// pipe rises behind the basin. The waste goes down the inside of a
// brick pier, leaving the middle clear for a pail under the lip.
function slopstone(f,x,z){
  const g=face(f,x,z),t=retain(g,'wash-tap'),y=groundLevel(f,x,z)
  const stone=material('ashlar','#b6a38d'),tap='#a58548',clay='#846655'
  const w=1.179
  for(const k of sides){
    g.box(k*.441,y+.184,.068,.223,.67,.478,red)
    g.box(k*.532,y+.664,.083,.115,.163,.594,stone)
    t.box(k*.527,y+.754,.083,.121,.024,.61,stone)
  }
  g.box(0,y+.545,.074,w,.105,.598,stone)
  g.box(0,y+.662,.338,.956,.164,.091,stone)
  g.box(0,y+.773,-.178,.956,.358,.087,stone)
  t.box(0,y+.754,.34,.932,.024,.101,stone)
  t.box(.244,y+.598,.094,.422,.003,.32,'#817767')
  t.cyl(.358,y+.602,.108,.044,.044,.005,iron,17)
  t.cyl(-.255,y+.595,-.274,.026,.026,1.106,iron,14)
  for(const h of [.439,.898,1.137]){
    t.cyl(-.255,y+h,-.274,.039,.039,.048,clay,12)
    t.box(-.255,y+h,-.313,.141,.022,.056,iron)
  }
  t.cyl(-.255,y+1.108,-.092,.018,.018,.384,tap,12,0,pi/2)
  t.cyl(-.255,y+1.049,.103,.026,.019,.134,tap,12)
  t.cyl(-.255,y+1.142,.033,.047,.041,.119,tap,10)
  t.cyl(-.255,y+1.213,.033,.014,.014,.097,tap,11)
  t.box(-.255,y+1.253,.033,.159,.018,.026,tap)
  for(const k of sides)t.cyl(-.255+k*.073,y+1.253,.033,.022,.021,.027,tap,8)
  for(let i=0;i<5;i++)t.box(-.403+i*.082,y+.629,.035,.054,.057,.373,'#8b7660',0,.077)
  g.obstacle(0,.031,w,.699)
}

export function oldBuildings(){
  // Three sides of a drying ground, open on Woodbine Place. The later
  // western infill (Staircase 5, 1998) does not belong on this plan.
  // Carry both oblique Osney lines into the straight Hamel return.
  const outline=[[-259,419],[-227.43,413.1],[-227,385.2],[-264,392.24],
    [-262.49,400.18],[-235.35,395.01],[-235.51,406.34],[-260.49,411.03]]
  const s=site(0,0,-244,401),ground=face(s,244,-401)
  const b=building(s,{id:'st-thomas/old-buildings',period:1910,source:hamelSource,
    inferred:'North elevation, landings behind parapets, colours, pitch, service doors and wash court fittings. Four open stairs before the later extension.',
    width:37,depth:28,base,eaves,storeys:3,wall:red,roof:{type:'hipped',rise:2.51,cover:slate},outline})
  ground.footprintPolygon(outline)
  const names=['osney','hamel','north','north-end','drying-north','drying-east','drying-south','south-end']
  // Count from the plain gable. Two sashes, stair, four bays, stair,
  // then the last pair before the turn (POX0065569 and surviving run).
  const rows=[[10,[2,7]],[10,[4]],[11,[5]],[0,[]],[8,[]],[3,[]],[7,[]],[0,[]]]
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
        staircase(f,x,j===2?-1:1,j)
        left=x+1.12
      }else{
        for(let k=0;k<3;k++){
          const y=k*floor
          if(!k&&((!i&&j===4)||(i>=4&&j===1)))
            f.door({id:'entry-'+j,x,width:.98,height:2.06,fanHeight:.29,fanlight:'square',kind:'boarded'})
          else{
            const narrow=i===1&&(j===1||j===2||j===7||j===8)
            const width=narrow?.581:1.01
            roomSash(f,'room-'+j+'-'+k,x,y+1.71,width)
            if(!k)airBrick(f,x,.37)
          }
        }
      }
      const pipe=i===0?[0,4,8].includes(j):j%2===1&&!stairs.includes(j)
      if(pipe)spout(f,x+span/2-.1,eaves-.101)
    }
    solid(w/2)
    if(i<3)for(let j=1;j<n;j+=3)stack(f,(j-n/2)*span,eaves+2.74,-4.03,3,brick)
    return f
  })
  bands(elevations,3)
  for(const f of elevations)rainwater(f,eaves,-f.w/2,f.w/2,[])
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
  // The central lines slope with the ranges. Keep clear around each
  // post and leave the western opening free for access from Woodbine.
  for(const z of [401.2,405.3])laundry(site(0,0,-248,z,-.175),z>403?1:0)
  for(const i of [4,5,6]){
    const f=elevations[i]
    for(let j=0;j<rows[i][0];j++){
      const x=f.w*((j+.5)/rows[i][0]-.5)
      if(j===1)flaggedPath(f,x,.02,1.976,1.137,.084,.045)
    }
  }
  slopstone(elevations[5],-3.273,.334)
  yardPlot(elevations[4],-10.049,.683,2.714,.817,'low')
  yardPlot(elevations[6],8.158,.556,2.731,.753,'low')
  const path=run(-261.72,401.23,-238.18,396.78)
  for(const k of sides)flaggedPath(face(path,k*path.w/2,0),0,0,8.96,.994,.057,.054)
  for(const v of [8.42,.566]){
    const g=face(path,0,v)
    flaggedPath(g,0,-.427,.427,path.w-.994,.053,.052)
  }
}

// Minn POX0103151. Setts between raised stone walks running right
// up to the tenements. Each kerb turns with its own row of houses.
// Reuse the surveyed public centre through the two bends at the ends.
function hamelWalk(){
  const f=site(0,0,-222.7,398),vertices=[],uv=[],index=[]
  const centre=[[-221.7,384.3],[-222.7,394.3],[-222.7,418.7]]
  const data=[]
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
      p[1]=groundLevel(f,p[0],p[2])+.044+Math.min(1,i/2,(28-i)/2)*(.031+.014*(1-(j/2-1)**2))
      const n=vertices.length/3
      vertices.push(...p)
      uv.push(p[0]/4,p[2]/4)
      if(i&&j)index.push(n-6,n-1,n,n-6,n,n-5)
    }
    if(!i)continue
    const l=t-1/28
    for(let k=0;k<2;k++){
      const a=at(k,l,0,.121),b=at(k,t,0,.121),c=at(k,t,1,.121),d=at(k,l,1,.121)
      const width=Math.abs(a[0]-d[0]),ratio=.19/width
      const line=[0,ratio,(1+ratio)/2,1]
      for(let j=0;j<3;j++){
        const p=k?t:l,q=k?l:t
        data.push(...at(k,p,line[j],.121),...at(k,q,line[j],.121),
          ...at(k,q,line[j+1],.121),...at(k,p,line[j+1],.121),j?(i*3+j*5+k)%8:8)
      }
      const x=(a[0]+b[0]+c[0]+d[0])/4,z=(a[2]+b[2]+c[2]+d[2])/4
      layFlag(...world(...f.survey(x,z)),Math.atan2(a[2]-b[2],b[0]-a[0])-angle,
        Math.hypot(b[0]-a[0],b[2]-a[2]),width,0,centre,.121)
    }
  }
  layPaving(f,data)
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
  const span=f.w/7,porchDepth=.935
  const house=building(f,{id:'st-thomas/hamel',period:1910,source:hamelSource,
    inferred:'Porch depth, paint and rear gardens. Roof pitches after POX0103151.',
    width:f.w,depth,eaves:h,base,storeys:2,wall:red,roof:{type:'pitched',rise,cover:slate}})
  const front=house.elevation('front',f,{skin:true})
  const rear=house.elevation('rear',face(f,0,-depth,pi),{skin:true})
  // Set the core behind the porches. Fill only the solid intervals
  // under the lintel course. The brickwork returns right to each leaf.
  f.box(0,(base+h)/2,-(depth+porchDepth-.16)/2,f.w,h-base,depth-porchDepth-.16,red)
  f.block(0,-(depth+porchDepth)/2,f.w,depth-porchDepth)
  pitch(f,0,h,-depth/2,f.w,depth,rise,slate,red)
  const openings=[],windows=[],pipes=[]
  const colours=['#3b413b','#624534','#3c3632','#384b49','#593e33','#624735','#3c3d34']
  for(let index=0;index<7;index++){
    const id='house-'+(index+1),x=(index-3)*span,hand=index%2?-1:1
    const width=span,door=x+hand*(span/2-.706),window=x-hand*.626
    const party=hand===1&&index<6?x+span/2:null
    house.part(id,{kind:'house',x,y:h/2,width,height:h,door,window,party})
    const datum=gradedSill(f,door,1.114,.121)
    porch(front,door,hand,id+'-entry',datum,colours[index])
    openings.push({left:door-.561,right:door+.561,bottom:base,head:datum+2.478})
    windows.push(window)
    for(const [level,y] of [[0,1.66],[1,4.71]]){
      front.opening({id:id+'-'+level,kind:'sash',x:window,y,width:1.02,height:1.64,lights:2,rows:2})
      rear.opening({id:id+'-yard-'+level,kind:'sash',x:-window,y,width:1.07,height:1.52,lights:2,rows:4})
      hamelHead(front,window,y+.82,1.02)
    }
    rear.door({id:id+'-rear',x:-door,width:.93,height:2.12,kind:'boarded'})
    // Paired lights under the projecting gables have plain sashes,
    // not leaded quarry panes. The cheeks die into the common roof.
    const attic=crossGable(front,id+'-attic',{x:window,width:1.548,eaves:h+1.11,rise:.629,
      depth:1.89,base:h,wall:red,cover:slate,coping:'#443f3a'})
    attic.opening({id:'light',x:0,y:h+.553,width:1.015,height:1.061,kind:'sash',lights:2,rows:2})
    hamelHead(attic,0,h+1.086,1.015)
    const draw=mouldings(attic,640),tint=new Color(red.tint)
    for(const k of sides){
      const u=k*.774
      draw(tint,[u,h,0],[u,h+1.11,0],[u,h+1.11,-1.215])
      attic.beam(u,h+1.056,.159,0,h+1.685,.159,.046,'#7a6652')
    }
    if(party!==null||index===6)stack(f,party??window,h+rise,-depth/2,party===null?2:4,brick)
    // One downpipe between the paired entrances and one between
    // parlours, as on the oblique from the north in August 2024.
    pipes.push(x+width/2-(index===6?.123:0))
    airBrick(front,window,.373)
    if(index<6)relievingArch(front,x+width/2,2.697,hand===1?2.72:3.31,.311,.2)
    const length=-203.574-.123*(rear.survey(-window,0)[1]-383.966)-rear.survey(-window,0)[0]-.52
    flaggedPath(rear,-door,.015,Math.min(length,3.65),.96,.082,.057)
    if(length>1.61)yardPlot(rear,-window,length/2+.4,1.73,Math.min(length-.87,3.321),
      ['pear','frame','low','pear','frame','low','low'][index])
    if(index<6){
      // The brewery boundary converges on the last two yards.
      const u=-x-width/2,[east,south]=rear.survey(u,0)
      const length=-203.574-.123*(south-383.966)-east-.24
      rear.box(u,.58,length/2,.156,1.69,length,red)
      rear.block(u,length/2,.156,length,false)
    }
  }
  panels(f.w,base,h,openings,(x,y,w,height)=>{
    f.box(x,y,-(porchDepth+.16)/2,w,height,porchDepth-.16,red)
    if(y-height/2<0)f.obstacle(x,-porchDepth/2,w,porchDepth)
  })
  let left=-f.w/2
  for(const right of [...windows.map(x=>x-.774),f.w/2]){
    rainwater(front,h,left,right,pipes.filter(x=>x>left&&x<right))
    left=right+1.548
  }
  rainwater(rear,h,-f.w/2,f.w/2,pipes.filter((_,i)=>i%2).map(x=>-x))
  for(const y of [.722,2.586,3.326,5.643,6.013])
    front.course({y,height:y===2.586?.213:.146,depth:.04,material:yellow})
  front.moulding({y:3.264,colour:'#aa8a65',profile:[[0,-.036],[.089,-.036],[.089,.026],[.083,.032],[0,.059]]})
}

// The yard and bays follow the valuation plan. Tie rings, the water
// trough and stone treads are ordinary stable fittings, placed by use.
function stableYard(stable){
  const f=stable.front,pitch=f.w/11
  const ironwork=retain(f,'tie-ring')
  for(const i of [-4,0,4]){
    const x=i*pitch,w=i===-4?2.65:1.448
    flaggedPath(f,x,.037,1.869,w,.062,.038)
    for(const side of sides){
      const u=x+side*1.553,y=groundLevel(f,u)+1.179
      ironwork.box(u,y,.029,.086,.146,.047,iron)
      ironwork.cyl(u,y,.073,.023,.023,.104,iron,8,0,pi/2)
      for(const k of sides)ironwork.cyl(u,y+k*.052,.057,.01,.01,.021,'#746357',6,0,pi/2)
      let p=[u,y,.102]
      for(let j=1;j<=16;j++){
        const a=j*pi/8,q=[u+.093*Math.sin(a),y-.09*(1-Math.cos(a)),.102+.016*Math.sin(a)]
        ironwork.beam(...p,...q,.019,iron)
        p=q
      }
    }
  }
  const trough=face(f,2*pitch,.584),stone=material('ashlar','#ad9a80')
  const t=groundLevel(trough,0)
  for(const k of sides){
    trough.box(k*.879,t+.147,0,.232,.583,.632,red)
    trough.box(k*1.157,t+.673,0,.138,.446,.89,stone)
    trough.box(0,t+.673,k*.376,2.176,.446,.138,stone)
  }
  trough.box(0,t+.462,0,2.454,.127,.894,stone)
  trough.box(0,t+.791,0,2.177,.073,.617,'#687571')
  trough.obstacle(0,0,2.46,.901)
}

const laneSource='POX0081074. Oxford Heritage Walks IV pp.5–6. Choose 1910 with the miniature range and playground lane.'
export function osneyLane(){
  // Hoole's four-storey block, three stair bays on the long north
  // elevation. The stair section here is an analogy with Bruton's work.
  const f=run(-314.21,445.52,-362.04,455.24),h=4*floor+.06,d=10.32
  const b=building(f,{id:'st-thomas/new-buildings',period:1910,width:f.w,depth:d,base,eaves:h,
    wall:red,storeys:4,roof:{type:'pitched',rise:3.31,cover:slate},source:laneSource,
    inferred:'No photograph of the destroyed block identified. Stair positions, arch forms, floor spacing and windows by analogy with the earlier tenements. Roof, gables and service yard fittings inferred.'})
  const front=b.elevation('front',f,{skin:true}),rear=b.elevation('rear',face(f,0,-d,pi),{skin:true})
  const span=f.w/17
  let start=-f.w/2+.16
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
      if(!stair){
        front.opening({...win,x})
        relievingArch(front,x,win.y+win.height/2,win.width+.226,.087,.187)
        if(!j)airBrick(front,x,.335)
      }
      if(!stair||j){
        rear.opening({...win,x:-x})
        relievingArch(rear,-x,win.y+win.height/2,win.width+.226,.087,.187)
        if(!j)airBrick(rear,-x,.31)
      }else hamelHead(rear,-x,2.334,1.19)
    }
    if((i+7)%3===0)stack(f,x,h+3.31,-d/2,4,brick)
  }
  core(f.w/2-.16)
  pitch(f,0,h,-d/2,f.w,d,3.31,slate,red,[],sides)
  // The east gable looks along the lane. A pair of lights is set well
  // clear of each corner so the return can still take a chimney. Leave
  // the end against the siding blind apart from the airing louvre.
  const endsOfBlock={}
  for(const k of sides){
    const g=face(f,k*f.w/2,-d/2,k*pi/2)
    gableFace(g,{width:d,base,eaves:h,rise:3.31,wall:red})
    const end=endsOfBlock[k]=b.elevation('gable-'+k,g,{width:d,top:h+3.31})
    if(k===-1)for(let j=0;j<4;j++)for(const side of sides){
      const x=side*2.403,y=1.67+j*floor
      end.opening({id:'return-'+j+'-'+side,kind:'sash',x,y,width:.964,height:1.61,lights:2,rows:4})
      relievingArch(end,x,y+.805,1.154,.086,.187)
      if(!j)airBrick(end,x,.32)
    }
    end.aperture({x:0,width:.79,base:h+.661,top:h+1.759})
    end.box(0,h+1.21,-.146,.798,1.1,.033,iron)
    for(const side of sides)end.box(side*.367,h+1.21,-.047,.057,1.104,.079,'#604636')
    for(let i=-5;i<=5;i++)end.box(0,h+1.213+i*.094,-.037,.678,.027,.134,'#604738',0,0,.655)
    relievingArch(end,0,h+1.757,1.076,.102,.164,true)
    end.box(0,h+.619,-.018,1.04,.084,.212,dress,0,0,.072)
    for(const side of sides){
      const x=side*3.981
      end.beam(x-.16,h+.242,.031,x+.16,h+.619,.031,.039,iron)
      end.beam(x-.16,h+.619,.031,x+.16,h+.242,.031,.039,iron)
      end.cyl(x,h+.431,.067,.043,.043,.071,iron,6,0,pi/2)
    }
  }
  bands([front,endsOfBlock[1],rear,endsOfBlock[-1]],4)
  for(const g of [front,rear]){
    rainwater(g,h,-f.w/2,f.w/2,[])
    for(const t of [-7.5,-4.5,-1.5,1.5,4.5,7.5])spout(g,t*span,h-.08)
  }
  // Service doors and domestic washing at the foot of the block.
  // Across the open cartway the horses face the court. The yard
  // surface, the stone sinks and planting are inferred from this use.
  parcel([[-362.04,455.24],[-314.21,445.52],[-309,473],[-355,482]],gravel)
  // The end of the harness room is only 1.24 m behind the tenement.
  // Leave this passage clear and turn the last path against its west wall.
  flaggedPath(rear,0,.019,.991,f.w,.099,.075)
  for(const i of [-6,0,6]){
    const x=i*span
    flaggedPath(rear,x-(i<0?.412:0),.991,3.973,i<0?1.319:1.553,.075,.049)
    if(i>=0)slopstone(rear,x+span*1.5,1.551)
  }
  yardPlot(rear,-6.64,1.927,3.76,1.432,'low')
  yardPlot(rear,9.33,1.971,4.4,1.513,'pear')
  for(const i of [-6,0,6])flaggedPath(front,i*span,.052,1.562,2.48,.098,.061)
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
  const stable=industrialRange({...yard,id:'st-thomas/stables',from:[-309,473],to:[-355,482],depth:10.96,
    floor:3.84,bays:11,rise:3.45,doors:[1,5,9],rearDoors:[],windowWidth:1.34})
  stableYard(stable)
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
