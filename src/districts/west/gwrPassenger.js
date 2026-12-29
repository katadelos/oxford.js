import {platformSeat} from '../../rail/stationFurniture.js'
import {roofDrain,rainTray,eavesDrain,drainArm} from '../../rail/stationCanopy.js'
import {BufferGeometry,Color,DoubleSide,Float32BufferAttribute,Mesh,MeshLambertMaterial} from 'three'
import {building} from '../../architecture/building.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {mouldings,repeatRelief} from '../../architecture/nearby.js'
import {samples,revolve,sweep} from '../../architecture/geometry/surfaces.js'
import {downpipe} from '../../architecture/roofs/rainwater.js'
import {roofPlanes,roofFootprint} from '../../architecture/roofs/roofPlanes.js'
import {placed,retain} from '../../core/placement.js'

// Oxford General, c.1907. The 1891 reconstruction left two low timber
// ranges. Keep the strip of sky between the two independent train roofs.
// OS 25-inch, Jericho. u is distance east of the four-track centre,
// v south along it from the station frame in railStation.js. The parcels
// roads stop north of the ranges. The subway crosses at about v=174.
// Taunt POX0089686 (1897) shows the turn in the frontage, a pair of
// notice frames, two close windows, a broad doorway and projecting signs.
// The board joints and the same bracket feet can be followed in the
// pre-demolition POX0106615, POX0106620 and POX0203172. Omit later fittings.
const source='OS 25-inch Jericho. Taunt POX0089686, 1897. Culham Ticket Office, Oxford General Station, Botley Road, 1902 and 1908 postcard captions.'
const inferred='Board widths, bay pitches outside the photographed run, paint and fittings. Hall and private partitions inferred. Widths reconcile the survey with the fixed platform edges.'
const wood=material('wood','#d8c9ad'),brick=material('brick','#895441'),glass=material('glass','#415156')
const cream='#eee1bf',chocolate='#513629',iron='#493b34',slate='#625f5b',lead='#78736b',plinth='#72594b'
const sash=material('paint',chocolate),ledge=material('paint','#845e45'),trim=material('paint',cream)
const floor=.77,head=4.92,doorV=143.5
const part=(f,id,kind,x,y,z,width,height,depth)=>f.part(id,{kind,x,y,z,width,height,depth})

function boarding(f,top,street,end=false){
  // The half-lap leaves a narrow shadow. Stop both the boarding and
  // projecting base moulding at every doorway cut in the host.
  const a=f.w/2+(end?.16:0)
  function band(y,h,d,colour){
    f.moulding({y,from:-a,to:a,mitres:[1,1],colour,
      profile:[[0,-h/2],[d,-h/2],[d,h*.21],[d*.65,h/2],[0,h/2]]})
  }
  band(floor-.43,.85,.041,plinth)
  band(floor,.095,.093,chocolate)
  band(floor+.668,.072,.068,ledge)
  if(street)for(let y=floor+.236;y<top-.21;y+=.236)
    f.course({y,height:.019,depth:.026,z:.005,material:{ornament:'#99836c'}})
  f.box(0,top-.087,0,f.w,.173,.214,cream)
  for(const k of sides)f.box(k*(f.w/2-.071),(top+floor)/2,.014,.142,top-floor,.096,cream)
}

function light(f,x,id,width=1.34,n=2){
  f.opening({id,kind:'sash',x,y:floor+1.79,width,height:1.98,lights:n,rows:2,glass,trim:sash,sill:ledge})
  f.box(x,floor+2.841,.029,width+.22,.118,.17,ledge)
  f.box(x,floor+2.923,.072,width+.29,.052,.207,cream)
}

function portal(f,x){
  const w=2.86
  f.aperture({x,width:w,base:floor,top:floor+3.11,part:'entrance'})
  part(f,'entrance','entrance',x,floor+1.555,0,w,3.11,.18)
  for(const k of sides){
    f.box(x+k*(w/2-.06),floor+1.555,-.066,.123,3.11,.23,chocolate)
    f.box(x+k*(w/2+.049),floor+1.555,.019,.1,3.11,.131,ledge)
    // Both leaves folded back into the jambs. Keep the opening hollow.
    const leaf=face(f,x+k*1.27,-.713,-k*pi/2)
    leaf.box(0,floor+1.255,0,1.283,2.51,.074,chocolate)
    for(const j of sides){
      leaf.box(j*.286,floor+.473,.041,.477,.674,.04,'#78513a')
      leaf.box(j*.286,floor+1.658,.041,.474,1.46,.041,glass)
    }
    const handle=retain(leaf,'entrance')
    handle.cyl(-k*.486,floor+1.064,.114,.025,.025,.315,'#c8a256',8)
    for(const y of [.943,1.185])handle.box(-k*.486,floor+y,.083,.038,.039,.081,'#c8a256')
  }
  f.box(x,floor+2.811,-.088,w-.22,.57,.034,glass)
  const bars=retain(f,'entrance')
  for(let i=-2;i<=2;i++)bars.box(x+i*.443,floor+2.811,-.042,.044,.571,.087,cream)
  for(const y of [2.535,3.082])f.box(x,floor+y,-.027,w,.092,.19,chocolate)
  f.box(x,floor+3.165,.021,w+.46,.123,.234,cream)
}

// The casting is pierced, with daylight through the eye and the two
// crescents between the eye, curved lower flange and shelf. POX0202612
// gives the four small internal lobes. Same pattern at the fascia and
// over the columns. Local x points away from the bearing.
function bracket(g,tint){
  const section=[[-.027,-.061],[.027,-.061],[.027,.061],[-.027,.061]]
  const bar=(path,loop=false)=>sweep(g,new Color(tint),path,section,
    {up:[0,0,1],closed:true,loop,caps:!loop,range:185})
  bar([[.013,-.89,0],[.013,0,0],[1.27,0,0]])
  bar(samples(11,t=>[.025+1.21*(1-Math.cos(t*pi/2)),-.906+.882*Math.sin(t*pi/2),0]))
  bar(samples(20,t=>[.202+.177*Math.cos(t*2*pi),-.193+.169*Math.sin(t*2*pi),0],true),true)
  bar(samples(32,t=>{
    const a=2*pi*t,r=.118+.032*Math.cos(4*a)
    return [.202+r*Math.cos(a),-.193+r*Math.sin(a),0]
  },true),true)
}

function verandah(f,positions){
  const start=positions[0]-.39,end=positions.at(-1)+.39,w=end-start,x=(start+end)/2
  const y=head-.48
  f.box(x,y+.211,1.465,w,.118,2.96,lead,0,0,.056)
  f.box(x,y+.101,2.905,w,.261,.117,cream)
  rainTray(face(f,x,0),w+.072,y+.157,2.924)
  // Pick clear posts between the lights and carry the rainwater
  // against the wall, clear of the booking-hall queue.
  for(const u of [positions[1],positions.at(-1)]){
    drainArm(f,u+.106,y+.157,3.004,.173,.248)
    downpipe(f,{path:[[u+.106,y-.141,.173],[u+.106,.971,.173],[u+.106,.861,.307]],
      radius:.047,head:false})
  }
  for(const z of [.053,.914,1.83,2.76])f.box(x,y+.14-z*.028,z,w,.194-z*.056,.102,chocolate)
  repeatRelief(f,positions.map(x=>({x,y:y-.135,z:.021,yaw:-pi/2})),g=>bracket(g,iron))
  for(const u of positions)f.box(u,y-.044,1.443,.113,.188,2.891,iron)
}

function pendant(f,x,z,y,drop){
  const lamp=retain(f,'lamp'),h=y-drop
  lamp.cyl(x,y-.032,z,.093,.066,.073,iron,12)
  lamp.cyl(x,y-drop/2,z,.019,.019,drop,iron,10)
  lamp.cyl(x,h+.081,z,.034,.058,.119,'#926c40',12)
  lamp.cyl(x,h,z,.056,.226,.098,iron,16)
  lamp.cyl(x,h-.057,z,.234,.234,.023,chocolate,16)
  lamp.cyl(x,h-.071,z,.217,.148,.021,cream,16)
  f.ball(x,h-.19,z,.149,.174,.149,{gas:'#ffe2aa'})
  for(const k of sides){
    lamp.cyl(x+k*.169,h-.177,z,.009,.009,.225,iron,8)
    lamp.beam(x+k*.169,h-.29,z,x,h-.363,z,.017,iron)
    lamp.cyl(x+k*.169,h-.28,z,.019,.019,.027,'#926c40',8)
  }
  lamp.cyl(x,h-.347,z,.067,.037,.056,iron,10)
  lamp.ball(x,h-.381,z,.026,.047,.026,'#926c40')
}

function sign(f,x,y,z,title,w){
  f.box(x,y,z,w,.343,.109,chocolate)
  for(const k of sides)f.sign(title,x,y,z+k*.058,w-.063,.276,chocolate,cream,k<0?pi:0)
}

function projectingSign(f,x,title,width=2.09){
  const fixture=face(f,x,width/2+.21,pi/2)
  const chains=retain(fixture,'board')
  sign(fixture,0,3.662,0,title,width)
  for(const k of sides)chains.cyl(k*width*.393,4.09,0,.019,.019,.53,iron,6)
}

function noticeCase(f,x,w=.911){
  const v=retain(f,'notice')
  v.box(x,2.46,.049,w,1.611,.111,chocolate)
  v.box(x,2.435,.114,w-.099,1.394,.032,'#dfd3b6')
  for(const k of sides)v.box(x+k*(w/2-.031),2.46,.127,.062,1.64,.052,ledge)
  v.box(x,2.96,.137,w*.74,.076,.021,plinth)
  // Compressed rows within the glazed timetable. Avoid inventing trains.
  for(const k of sides)for(let i=0;i<8;i++)
    v.box(x+k*w*.21,2.768-i*.123,.134,w*.34,.031,.013,i%4? '#ad9f84':plinth)
}

function hall(model,g,x,d,east){
  // An open booking hall transverse to the railway. Back the two wickets
  // with a real recess so the counter and its brass screen have parallax.
  const hall=face(g,x,-d/2)
  const inner=2.32
  hall.box(0,floor-.078,0,inner*2,.182,d,'#91775c')
  hall.box(0,head-.117,0,inner*2,.195,d,wood)
  for(const k of sides){
    const side=face(hall,k*inner,0,-k*pi/2)
    const f=model.elevation(k>0?'tickets':'lobby',side,
      {skin:true,width:d-.32,base:floor,wall:material('paint','#cfbb95')})
    f.box(0,1.23,.024,d-.32,.92,.068,ledge)
    f.box(0,1.694,.057,d-.32,.091,.139,chocolate)
    f.box(0,4.502,.031,d-.32,.11,.084,cream)
    if(k<0){
      noticeCase(f,-.59)
      noticeCase(f,.59)
      continue
    }
    const n=east?2:1
    for(let i=0;i<n;i++){
      const t=(i-(n-1)/2)*1.61
      f.aperture({x:t,width:1.32,base:1.81,top:3.165,part:'wicket-'+i})
      part(f,'wicket-'+i,'counter',t,2.48,0,1.32,1.35,.56)
      f.box(t,1.79,-.094,1.546,.125,.824,chocolate)
      f.box(t,3.189,-.112,1.478,.108,.65,chocolate)
      for(const j of sides)f.box(t+j*.654,2.49,-.168,.093,1.411,.623,chocolate)
      f.box(t,2.511,-.48,1.369,1.434,.047,'#352b24')
      const screen=retain(f,'wicket-'+i)
      for(let j=-4;j<=4;j++){
        const b=Math.abs(j)<2?2.149:1.84
        screen.cyl(t+j*.143,(b+3.144)/2,.026,.013,.013,3.144-b,'#bf9755',6)
      }
      for(const y of [2.153,2.984])screen.box(t,y,.026,1.31,.041,.043,'#bf9755')
    }
    f.box(0,3.589,.051,2.12,.382,.104,chocolate)
    f.sign('BOOKING OFFICE',0,3.591,.107,1.988,.325,chocolate,cream)
  }
  pendant(hall,0,0,head-.2,.674)
}

function roof(g,width,depth,eaves,stacks){
  const y=eaves+.039,rise=depth*.197,openings=[]
  for(const x of stacks){
    // Broad uncrowned shafts with oversailing top courses as in Taunt.
    const z=-depth/2,top=y+rise+1.094
    openings.push({plan:roofFootprint({x,z,width:.784,depth:.53}),apron:.163,upstand:.117})
    g.box(x,(top+eaves)/2,z,.784,top-eaves,.53,brick)
    g.box(x,top-.176,z,.865,.113,.597,plinth)
    g.box(x,top-.033,z,.928,.109,.674,brick)
    for(const k of sides)g.box(x+k*.181,top+.026,z,.248,.014,.264,iron)
  }
  roofPlanes(g,{wings:[{z:-depth/2,width:width+.36,depth:depth+.343,y,rise,hip:depth*.426}],
    openings,colour:slate,thickness:.092,lining:plinth,flashing:lead})
  const outlets=sides.map(k=>k*(width/2-.32))
  for(const front of [g,face(g,0,-depth,pi)])eavesDrain(front,width+.33,eaves+.023,floor,outlets)
}

// Distances measured along v, independently of the hand of the facade.
// The steps and paired clear opening have one common axis, v=143.50.
// The north end handles parcels. On the Up side the projecting boards
// and the two close sashes flank the change in the public entrance.
const up=[
  [101,2.16,3],[105,'pair'],[109,1.24],[112,1.24],[115.5,1.71,3],[119,'door'],
  [123,1.37],[126.3,1.37],[129.7,'door'],[133.6,1.31],[136.05,1.31],
  [140.11,1.29],[147.02,1.33],[150.22,'door'],[153.5,1.49],[156.78,1.49],
  [160.13,1.51],[163.43,'pair'],[166.56,1.23],[169.87,1.23]
]
const down=[
  [101.9,'pair'],[105.33,1.56],[110.43,1.34],[114.3,1.34],[118.2,'door'],
  [122.17,1.96,3],[125.23,1.34],[128.47,1.34],[132.56,'pair'],[136.1,1.21],
  [139.7,1.29],[147.6,1.47],[150.9,1.47],[154.2,'door'],[157.8,1.34],
  [161.17,1.34],[165.12,2.06,3],[168.8,'door'],[171.23,1.14]
]
function fittings(f,x,list,street=false){
  for(const [v,w,n] of list){
    const u=x(v)
    if(typeof w==='number')light(f,u,'sash-'+v,w,n)
    else{
      f.door({id:'door-'+v,kind:'glazed',x:u,width:w==='pair'?2.22:1.273,height:2.38,
        sill:floor,paired:w==='pair',fanlight:'square',fanHeight:.445,paint:chocolate,trim:ledge})
      if(!street)continue
      // Four risers to each closed service door. The public
      // flights in gwrApproach use the same flooring and riser.
      const span=w==='pair'?2.467:1.547
      for(let i=0;i<4;i++){
        const h=floor-.16*i
        f.box(u,(h-.041)/2,.143+i*.286,span,h+.041,.286,'#b6a78d')
      }
      f.obstacle(u,.569,span,1.138)
    }
  }
}

function mainRange(p,k){
  const east=k>0,side=east?'up':'down',front=east?22.4:19.1,back=east?15.86:14.55
  const from=east?98:99,to=173,v=(from+to)/2,width=to-from,depth=front-back
  const g=placed(p,k*front,v,k*pi/2,0)
  const model=building(g,{id:'gwr-station/'+side,period:1907,width,depth,base:-.63,
    eaves:head,wall:wood,storeys:1,source,inferred,roof:{kind:'hipped',rise:depth*.197}})
  const x=t=>k*(v-t),door=x(doorV),street=model.elevation('front',g,{skin:true})
  const rear=model.elevation('platform',face(g,0,-depth,pi),{skin:true})
  g.footprint(0,-depth/2,width,depth)
  for(const j of sides){
    const end=j*width/2,inside=door+j*2.061
    g.obstacle((inside+end)/2,-depth/2,Math.abs(end-inside),depth)
    const a=model.elevation(j===k?'north':'south',face(g,end,-depth/2,j*pi/2),
      {width:depth-.32,skin:true})
    boarding(a,head,true,true)
    if(j===k)for(const s of sides)light(a,s*depth*.212,'end-'+s,1.19)
    else light(a,0,'end',1.44,3)
  }
  g.box(0,(floor-.871)/2,-depth/2,width-.32,floor+.871,depth-.32,brick)
  portal(street,door)
  portal(rear,-door)
  hall(model,g,door,depth,east)
  const schedule=east?up:down
  fittings(street,x,schedule.filter(([v])=>east||v>109),true)
  // Leave the bookstall a blind backing. The last Down door is
  // confined to the street side, clear of the open stair.
  const platform=east?schedule.filter(([v])=>v!==133.6&&v!==136.05):
    schedule.filter(([v])=>v!==139.7).map(row=>row[0]===168.8?[168.8,1.23]:row)
  fittings(rear,t=>-x(t),platform)
  boarding(street,head,true)
  boarding(rear,head,false)
  const bearings=east?
    [102.6,107.3,110.49,113.82,117.37,121,124.6,128,131.7,134.84,138.2,141.48,
      145.52,148.63,151.86,155.15,158.46,161.73,165,168.12,171.4]:
    [110.99,116.28,120.14,123.65,126.79,130.53,134.46,137.97,141.48,145.52,
      149.28,152.57,156.05,159.51,163.03,167.05,170.04]
  part(street,'casting','bracket',x(141.48),head-1.036,.61,.77,1.26,1.45)
  verandah(street,bearings.map(x).sort((a,b)=>a-b))
  projectingSign(street,door,'BOOKING OFFICE')
  noticeCase(street,x(east?138.11:138))
  noticeCase(street,x(east?131.49:134.3))
  for(const v of [115,152,166])pendant(street,x(v),1.62,4.624,.585)
  street.box(door,4.324,1.258,.084,.152,2.5,iron)
  for(const [v,title] of [[118.7,'WAITING ROOM'],[143.5,'WAY OUT']]){
    const u=-x(v)
    rear.box(u,4.369,1.23,.084,.112,2.48,iron)
    projectingSign(rear,u,title)
  }
  for(const v of (east?[117.19,133.72,135.18,151.9]:[116.31,130.51,152.5]))noticeCase(rear,-x(v))
  roof(g,width,depth,head,(east?[112,125,155.15,166.87]:[108,122,137,160.11]).map(x))
}


// The short service wings cut back across the lines of the long ranges.
// The railway-facing Down return is widened beside the end of the
// parcels road. The little Up tail stops just short of the approach trees.
function wing(p,{id,k,start,end,front,back,eaves,schedule,attached=false}){
  const mid=(start+end)/2,width=end-start,depth=front-back
  const g=placed(p,k*front,mid,k*pi/2,0)
  const model=building(g,{id:'gwr-station/'+id,period:1907,width,depth,wall:wood,base:-.64,
    eaves,storeys:1,source,inferred,roof:{kind:'hipped',rise:depth*.197}})
  g.block(0,-depth/2,width,depth)
  g.box(0,(floor-1.24)/2,-depth/2,width-.32,floor+1.24,depth-.32,brick)
  for(const j of sides){
    const a=model.elevation(j===k?'north':'south',face(g,j*width/2,-depth/2,j*pi/2),
      {width:depth-.32,skin:true})
    if(j!==k||!attached)light(a,0,'end',depth*.32,2)
    boarding(a,eaves,true,true)
  }
  const f=model.elevation('front',g,{skin:true})
  fittings(f,v=>k*(mid-v),schedule,true)
  boarding(f,eaves,true)
  const r=model.elevation('rear',face(g,0,-depth,pi),{skin:true})
  if(!attached)fittings(r,v=>k*(v-mid),schedule.filter(([v,,n])=>!n))
  boarding(r,eaves,false)
  roof(g,width,depth,eaves,width>12?[width*.28]:[])
}

function wings(p){
  wing(p,{id:'up-south',k:1,start:176,end:205.2,front:18.89,back:12.34,eaves:4.53,
    schedule:[[179,1.24],[182,1.24],[185.1,'door'],[188.72,2.5,3],[191.97,2.5,3],
      [195.37,1.23],[198.42,'pair'],[202.5,1.6]]})
  wing(p,{id:'up-tail',k:1,start:205.24,end:215.72,front:17.36,back:12.34,eaves:4.17,
    schedule:[[207.06,1.23],[210.19,'door'],[213.33,1.32]]})
  wing(p,{id:'down-south',k:-1,start:176,end:186.1,front:17.16,back:12.8,eaves:4.41,
    schedule:[[177.8,1.21],[180.56,'door'],[183.92,1.34]]})
  wing(p,{id:'down-parcels',k:-1,start:99.35,end:108.99,front:25.71,back:19.1,eaves:4.23,attached:true,
    schedule:[[101.34,1.32],[104.45,'pair'],[107.15,1.14]]})
}

// The square-headed, pointed boards in POX0202613 sit outside the
// girder. Form the tips in one repeated six-metre piece of relief.
function valance(g,length){
  const draw=mouldings(g,185),c=new Color(cream),w=length/32
  for(let i=0;i<32;i++){
    const x=i*w,a=x+.003,b=x+w-.003
    draw(c,[a,0,0],[b,0,0],[b,-.212,0],[a,-.212,0])
    draw(c,[a,-.212,0],[b,-.212,0],[x+w/2,-.287,0])
    draw(c,[a,-.212,0],[x+w/2,-.287,0],[x+w/2,-.287,-.028],[a,-.212,-.028])
    draw(c,[x+w/2,-.287,0],[b,-.212,0],[b,-.212,-.028],[x+w/2,-.287,-.028])
  }
}

// POX0202612/14. The columns carry the longitudinal lattice valley.
// The track eave is cantilevered. Behind the valley, a timber king post
// truss with glazed ridge runs back to the boarding on the waiting rooms.
const roofLight=new MeshLambertMaterial({color:'#abc6c1',side:DoubleSide,
  transparent:true,opacity:.33,depthWrite:false})
roofLight.forceSinglePass=true
const lip=6.78,valley=9.54
function stationRoof(p,k,start,end,n,edge,free){
  const w=end-start,L=w/n,m=(start+end)/2,outer=valley-lip,inner=edge-valley
  const g=placed(p,k*valley,m,-k*pi/2,0),high=5.19+inner*.184
  const upper=retain(g,'platform')
  const centres=samples(n,t=>({x:(t-.5)*w}))
  // All frames bear on the lattice. Match each pierced knee to its
  // supporting standard, sharing a single post at changes of section.
  const columns=centres.filter(({x},i)=>{
    const v=m+k*x
    if((start!==98&&v===98)||(end!==173&&v===173))return false
    return i%2===0||i===n
  })
  const spans=centres.slice(0,-1)
  roofDrain(g,w,outer,inner,columns,free)
  // Slope by endpoints. A change of section over the subway dies into
  // its own bargeboard, keeping the edge above the main line continuous.
  const panes=[]
  function plane(a,y,b,h,t){
    const length=Math.hypot(b-a,h-y),angle=Math.atan2(y-h,b-a)
    g.box(0,(y+h)/2,(a+b)/2,w,t,length,slate,0,0,angle)
    // Match-boarded soffit below the roof covering, only on the opaque
    // slopes. Finish each board at the glazing bar under the ridge.
    const n=Math.ceil(length/.158)
    for(let i=0;i<n;i++){
      const r=(i+.5)/n
      upper.box(0,y+(h-y)*r-(t*.5+.009)/Math.cos(angle),a+(b-a)*r,w,.021,length/n-.005,
        i%4===1?'#d5c4a5':'#dfcfb1',0,0,angle)
    }
  }
  plane(0,5.29,outer,5.077,.12)
  for(const z of [0,outer*.363,outer*.721,outer-.085])
    upper.box(0,5.188-.078*z,z,w,.093,.083,cream)
  g.box(0,4.995,outer,w,.188,.112,chocolate)
  repeatRelief(g,spans.map(({x})=>({x,y:4.936,z:outer+.061})),f=>valance(f,L))
  for(const side of sides){
    const a=side>0?-inner/2:-inner,b=side>0?0:-inner/2
    const lo=side>0?high:5.19,hi=side>0?5.19:high
    const r=side>0?.68:.32,v=lo+(hi-lo)*r,z=a+(b-a)*r
    if(side>0)plane(z,v,b,hi,.092)
    else plane(a,lo,z,v,.092)
    for(const j of sides)panes.push(j*w/2,v,z,j*w/2,high,-inner/2)
    upper.box(0,v-.039,z,w,.112,.108,cream)
  }
  // One sheet mesh per roof, split at each ridge so the raking panes
  // transmit daylight to the benches and the booking-room doors.
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(panes,3))
  geometry.setIndex([0,1,2,2,1,3,4,6,5,6,7,5])
  geometry.computeVertexNormals()
  g.add(new Mesh(geometry,roofLight))
  g.box(0,high,-inner/2,w,.107,.211,lead)
  for(const h of [4.884,5.189])upper.box(0,h,0,w,.104,.23,iron)
  const bed=start===173?(k===1?4.53:4.41):head
  upper.box(0,(5.17+bed)/2,-inner+.036,w,5.17-bed+.04,.164,cream)
  const braces=[],along=[]
  for(const {x} of spans){
    for(let i=0;i<12;i++){
      const y=i%2===0?4.884:5.189
      g.beam(x+i*L/12,y,0,x+(i+1)*L/12,10.073-y,0,.061,iron)
    }
    for(let i=1;i<7;i++){
      const u=x+i*L/7
      for(const j of sides)upper.beam(u,5.198,(j-1)*inner/2,u,high+.022,-inner/2,.046,cream)
    }
  }
  for(const frame of centres){
    const {x}=frame
    upper.box(x,5.036,0,.136,.328,.168,iron)
    upper.box(x,4.873,(outer-inner)/2,.153,.181,inner+outer,cream)
    upper.box(x,(high+4.88)/2,-inner/2,.131,high-4.88,.133,cream)
    // A wrapping strap under the tie connects the heel of the king
    // post. The glazing rests on a pair of purlins either side of it.
    upper.box(x,4.775,-inner/2,.211,.026,.089,iron)
    for(const j of sides){
      upper.box(x+.086*j,4.918,-inner/2,.023,.303,.089,iron)
      upper.cyl(x+.098*j,5.017,-inner/2,.019,.019,.031,iron,6,pi/2)
      if(columns.includes(frame)&&Math.abs(x+j*1.23)<w/2)
        along.push({x:x+j*.064,y:4.8,z:0,yaw:j>0?0:pi})
      upper.beam(x,5.066,(j-1)*inner/2,x,high-.097,-inner/2,.136,cream)
      upper.beam(x,4.912,-inner/2,x,(high+5.066)/2-.071,(j-2)*inner/4,.086,cream)
      if(columns.includes(frame))braces.push({x,y:4.768,z:j*.055,yaw:-j*pi/2})
    }
    if(free){
      g.cyl(x,2.902,-inner+.12,.071,.086,4.264,iron,8)
      g.obstacle(x,-inner+.12,.183,.183)
    }
  }
  repeatRelief(g,braces,f=>bracket(f,chocolate))
  repeatRelief(g,along,f=>bracket(f,iron))
  for(const j of sides)upper.box(0,high-inner*.0526-.038,-inner/2+j*inner*.143,w,.081,.067,cream)
  repeatRelief(g,columns,f=>{
    revolve(f,new Color(iron),[[floor,.162],[1.048,.162],[1.094,.118],[1.584,.109],
      [1.628,.119],[1.666,.089],[4.28,.076],[4.33,.115],[4.392,.115],[4.41,.091],
      [4.568,.093],[4.681,.191],[4.799,.191]],{steps:24,creases:[1,3,4,5,6,7,8,10,11],range:380,
      radius:(r,a,h)=>h>=1.666&&h<=4.28?r-.006*(1-Math.cos(8*a)):r})
  })
  for(const {x} of columns){
    g.obstacle(x,0,.294,.294)
    upper.box(x,.926,0,.342,.312,.342,iron)
    upper.box(x,4.681,0,.343,.116,.343,cream)
    upper.box(x,4.753,0,.422,.067,.422,chocolate)
    for(const j of sides)upper.cyl(x,4.339+j*.049,0,.12,.12,.016,cream,16)
  }
  upper.cyl(0,4.744,-inner*.387,.017,.017,w,iron,8,pi/2)
  for(const {x} of centres)upper.box(x,4.764,-inner*.387,.034,.093,.084,iron)
  for(let i=1;i<centres.length-1;i+=3)pendant(g,centres[i].x,-inner*.387,4.785,.607)
}

function seat(p,k,u,v,w){
  platformSeat(placed(p,k*u,v,-k*pi/2,floor),w)
}

function runningIn(p,k,u,v){
  const g=placed(p,k*u,v,-k*pi/2,0)
  for(const j of sides){
    const x=j*2.145
    g.box(x,2.004,0,.124,2.468,.142,iron)
    g.obstacle(x,0,.174,.174)
    g.ball(x,3.312,0,.085,.107,.085,cream)
  }
  g.box(0,2.724,0,4.256,.872,.104,cream)
  for(const j of sides)g.sign('O X F O R D',0,2.724,j*.058,4.116,.752,chocolate,cream,j<0?pi:0)
}

// The 1902 Laurence Waters postcard described by Culham puts a WH Smith
// bookstall on the London platform. Stock and stall dimensions inferred.
function stall(p){
  const g=placed(p,15.61,134.67,-pi/2,floor)
  g.obstacle(0,.721,4.07,1.51)
  g.box(0,1.331,.106,4.07,2.662,.212,chocolate)
  for(const k of sides){
    g.box(k*1.947,1.284,.825,.177,2.568,1.426,chocolate)
    g.box(k*1.892,1.626,1.539,.274,1.716,.076,ledge)
    g.box(k*1.892,1.626,1.581,.173,1.519,.018,cream)
  }
  g.box(0,2.747,.865,4.32,.214,1.99,chocolate)
  g.box(0,2.52,1.56,4,.361,.121,iron)
  g.sign('W. H. SMITH & SON',0,2.517,1.626,3.76,.273,iron,cream)
  g.box(0,.421,1.28,3.865,.842,.436,ledge)
  g.box(0,.879,1.328,3.967,.091,.66,plinth)
  for(let i=-2;i<=2;i++)g.box(i*.697,.471,1.51,.554,.566,.062,chocolate)
  const display=retain(g,'bookstall-stock')
  const books=['#87463a','#56645a','#ad884b','#654534','#455560']
  for(let j=0;j<3;j++){
    const y=1.014+.422*j
    display.box(0,y,.34,3.746,.061,.33,cream)
    for(let i=0;i<17;i++){
      const h=.257+(.023*((i+j)%5))
      const x=i*.211-1.694,cloth=books[(i+3*j)%5]
      // Mixed displays of face-out jackets and sets of clothbound
      // volumes. Infer the gilding without assigning titles.
      if((i+j)%3===0){
        display.box(x,y+.029+h/2,.362,.202,h,.224,cloth)
        display.box(x,y+.034+h/2,.477,.174,h-.034,.009,'#d2bb91')
        display.box(x,y+.037+h*.68,.485,.153,.037,.007,cloth)
        display.box(x,y+.032+h*.389,.485,.091,.072,.009,books[(i+j+1)%5])
      }else for(let n=0;n<4;n++){
        const u=x+(n-1.5)*.05,q=h-.014*((i+n)%3)
        display.box(u,y+.029+q/2,.362,.048,q,.231,n%2?cloth:books[(i+j+1)%5])
        for(const v of [.047,q-.037])display.box(u,y+.028+v,.48,.043,.009,.007,'#d4a265')
      }
    }
  }
  for(let i=-3;i<=3;i++){
    const h=.059+.032*((i+4)%3)
    display.box(i*.471,.923+h/2,1.334,.441,h,.481,cream)
    const x=i*.471
    display.box(x,.924+h,1.479,.34,.005,.03,plinth)
    for(let j=0;j<3;j++){
      display.box(x+(j-1)*.118,.924+h,1.284,.098,.004,.265,'#bfb49e')
      display.box(x,.935+j*.018,1.571,.429,.005,.009,'#b6a78b')
    }
    if(i%2)display.box(x,.931+h,1.339,.014,.008,.478,'#af8454')
  }
  pendant(g,0,.876,2.632,.146)
}

// Dial faces along the line. The suspension survives in POX0202614,
// and the 1902 postcard gives the quarter past three. The spade hands,
// number forms and movement case are interpretations.
function clock(p,k,u,v){
  const f=retain(placed(p,k*u,v,0,3.646),'clock')
  const brass='#9e7347',black='#201d19'
  f.box(0,1.132,0,2.062,.109,.153,iron)
  f.cyl(0,0,0,.59,.59,.3,iron,48,0,pi/2)
  for(const j of sides){
    f.cyl(j*.183,.834,0,.019,.019,.604,iron,10)
    f.box(j*.183,1.113,0,.106,.136,.179,chocolate)
    f.cyl(j*.183,.586,0,.049,.067,.09,brass,12)
    const d=face(f,0,j*.162,j<0?pi:0)
    d.cyl(0,0,0,.522,.522,.031,'#efe5cd',48,0,pi/2)
    const ring=(r,depth,width,tint)=>sweep(d,new Color(tint),
      samples(60,t=>[r*Math.sin(t*2*pi),r*Math.cos(t*2*pi),depth],true),
      samples(8,t=>[width*Math.sin(t*2*pi),width*Math.cos(t*2*pi)],true),
      {up:[0,0,1],closed:true,smooth:true,loop:true,range:185})
    ring(.552,0,.045,chocolate)
    ring(.521,.024,.013,brass)
    ring(.566,.036,.012,black)
    ring(.483,.017,.004,black)
    for(let i=0;i<60;i++){
      const a=i*pi/30,major=i%5===0,r=major?.461:.47
      d.box(r*Math.sin(a),r*Math.cos(a),.019,major?.014:.007,major?.044:.026,.004,black,0,-a)
    }
    const dial=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']
    for(const [i,n] of dial.entries()){
      const a=i*pi/6,c=Math.cos(a),s=Math.sin(a)
      const mark=(x,y,u,v,t=.013)=>d.beam(x*c+y*s,y*c-x*s,.021,u*c+v*s,v*c-u*s,.021,t,black)
      const widths=[...n].map(ch=>ch==='I'?.034:.061)
      let left=-widths.reduce((sum,w)=>sum+w)/2
      for(const [m,ch] of [...n].entries()){
        const x=left+widths[m]/2
        if(ch==='I'){
          mark(x,.336,x,.427)
          for(const h of [.336,.427])mark(x-.013,h,x+.013,h,.007)
        }else{
          mark(x-.022,.427,x+(ch==='X'?.022:0),.336)
          mark(x+.022,.427,x-(ch==='X'?.022:0),.336,.009)
        }
        left+=widths[m]
      }
    }
    d.cyl(0,-.233,.022,.024,.024,.007,brass,12,0,pi/2)
    d.cyl(0,-.233,.027,.015,.015,.006,black,12,0,pi/2)
    d.box(.148,0,.044,.51,.024,.014,black)
    d.box(.404,0,.044,.051,.051,.016,black,0,pi/4)
    d.box(.117,-.015,.062,.343,.031,.013,black,0,-pi/24)
    d.ball(.236,-.031,.062,.045,.033,.012,black)
    d.cyl(0,0,.071,.037,.037,.031,brass,16,0,pi/2)
    d.cyl(0,0,.087,.016,.016,.018,black,6,0,pi/2)
  }
}

function subway(p,k){
  // Stair and passage surfaces, cut in both passenger platforms, are
  // in gwrSubway.js. Keep v=173.30..175.70 completely clear below.
  const f=retain(placed(p,k*12.84,166.1,0,floor),'stair-guard')
  for(const j of sides){
    const x=j*1.276
    f.box(x,0,4.818,.152,.223,9.636,brick)
    f.box(x,1.082,4.818,.117,.114,9.636,ledge)
    f.box(x,.497,4.818,.062,.046,9.636,iron)
    for(let i=0;i<=24;i++){
      const heavy=i%6===0
      f.cyl(x,.57,i*.399,.018+(heavy?.032:0),.018+(heavy?.041:0),.996,iron,7)
    }
    f.obstacle(x,3.58,.151,7.16)
    f.cyl(x,1.59,0,.057,.057,3.18,iron,9)
  }
  f.box(0,1.082,9.69,2.667,.114,.113,ledge)
  f.box(0,.506,9.69,2.612,1.055,.103,wood)
  f.obstacle(0,9.69,2.612,.113)
  sign(f,0,2.868,0,'SUBWAY',2.526)
}

export function gwrPassenger(s,frame,p){
  for(const k of sides)mainRange(p,k)
  wings(p)
  stall(p)
  for(const k of sides){
    const east=k>0
    stationRoof(p,k,-5,98,17,15.71,true)
    stationRoof(p,k,98,173,12,east?15.86:14.55,false)
    stationRoof(p,k,173,east?205:186,east?5:2,east?12.34:12.8,false)
    for(const v of [21,59,93])seat(p,k,14.13,v,3.56)
    seat(p,k,east?15.39:14.02,124,2.99)
    seat(p,k,east?15.39:14.02,158,2.89)
    // Place the boards midway between standards so the station name
    // can be read from the carriage even when the train has drawn up.
    for(const v of (east?[13.18,49.53,85.88]:[7.12,43.47,79.82]))runningIn(p,k,12.41,v)
    runningIn(p,k,10.67,east?201.8:198)
    clock(p,k,east?12.79:12.13,135.5)
    subway(p,k)
  }
}
