import {reliefColour} from '../../architecture/materials.js'
import {Vector3} from 'three'
import {placed} from '../../core/placement.js'
import {mouldings,nearby,patch,repeatRelief} from '../../architecture/nearby.js'
import {loft,revolve,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {carving} from '../../architecture/ornament/relief.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {drumCourses,panes,stonework} from './cameraExteriorStone.js'

// Gibbs, Bibliotheca Radcliviana (1747), IV D, V and IX–X. On the sloping
// leads the buttresses sit over the eight internal piers, the drum windows
// over the arches. Hall POX0119058 (1890–1900) and Taunt POX0110237
// (1901) show raised ribs, projecting hoods and the open lantern. The
// narrow lead rolls and blade pitch follow Tejvan's 2010 St Mary's view.
// The 1905 lead joints and initial thickness of the rolls are uncertain.
const {PI,sin,cos,sqrt}=Math,half=PI/8,sides=[-1,1]
const sky=6400,detail=185
const wall=reliefColour('#d4b888','ashlar'),stone=reliefColour('#dfc99c','ashlar'),trim=reliefColour('#ebd5a9','ashlar')
const lead=reliefColour('#858e97','lead'),roll=reliefColour('#a7afb2','lead'),seam=reliefColour('#616b75','lead')
const frame=reliefColour('#523f30','wood'),blades=reliefColour('#61493a','wood'),paint=reliefColour('#e0d7bf','paint')
const bays=samples(8,t=>({yaw:t*2*PI}),true)

// A segment cut straight back to the inner lining, including the top
// corners. Five panes across in V and on the surviving sashes (Wikimedia,
// Window in the dome of the Radcliffe Camera, Oxford, October 2022).
const sill=19.97,width=1.05,crown=23.42,radius=(width*width+.17**2)/.34
const head=x=>crown-radius+sqrt(radius*radius-x*x)
const arc=(d=0)=>samples(8,t=>{
  const x=(width+d)*(2*t-1)
  return [x,head(x)+d]
})

// The beds are clearest on the two buttresses beside the central
// window in Pettinger's 2010 photograph. Continue them behind the
// casings. Levels are estimates tied to the sill and the crown.
const beds=[19.831,20.216,20.61,21.01,21.414,21.829,22.237,22.625,23.01,crown,23.799,24.206]
function drum(f,far){
  const z=x=>sqrt(8.35**2-x*x)
  const skin=patch(f,sky),draw=mouldings(f,sky)
  drumCourses(stonework(f,sky),8.35,beds,half,18,
    {far,jamb:width,opening:6,holes:[[beds[0],crown]]})
  for(const k of sides){
    const u=k*width
    draw(stone,[u,sill,7.65],[u,head(u),7.65],[u,head(u),8.47],[u,sill,8.47])
  }
  const curve=arc()
  skin(wall,[curve.map(([x,y])=>[x,y,z(x)]),curve.map(([x])=>[x,crown,z(x)])])
  skin(stone,[7.65,8.47].map(v=>curve.map(([x,y])=>[x,y,v])))
  const dress=carving(f,{colour:stone,range:sky})
  dress.block(0,sill-.078,7.65,2.76,.156,1.043,.024)
  if(far)return
  const casing=d=>[[-width-d,sill],...arc(d),[width+d,sill]]
  loft(f,stone,[[.29,8.19],[.29,8.46],[.24,8.515],[.21,8.515],[.21,8.47],[0,8.47]]
    .map(([d,v])=>casing(d).map(([x,y])=>[x,y,v])),{closed:false,range:sky,smooth:false})
  for(const k of sides)dress.block(k*1.357,23.299,8.17,.136,.394,.35,.018)
  dress.tint(trim).slab([[-.176,23.418],[.176,23.418],[.237,23.936],[-.237,23.936]],8.317,.307,.026)

  const sash=carving(f,{colour:frame,range:sky})
  for(const k of sides)sash.block(k*1.01,21.61,7.972,.08,3.28,.161)
  sash.block(0,20.015,7.972,1.94,.09,.161)
  sash.block(0,21.659,7.972,1.94,.079,.161)
  loft(f,frame,[[-.076,7.972],[-.076,8.133],[0,8.133],[0,7.972]]
    .map(([d,v])=>arc(d).map(([x,y])=>[x,y,v])),{closed:false,smooth:false,range:sky})
  const bars=carving(f,{colour:frame,range:detail})
  const {vertices,indices,pose}=nearby(f,'Camera lights',panes)
  const p=new Vector3(),meeting=21.66
  // The upper sash slides behind the lower seen from inside.
  for(const [low,high,v,upper] of [[20.06,21.62,8.016,false],[21.698,23.258,8.088,true]]){
    for(let i=1;i<5;i++){
      const x=.388*(i-2.5),y=upper?head(x)-.068:high
      bars.block(x,(low+y)/2,v-.034,.034,y-low,.068)
    }
    for(let j=1;j<3;j++)bars.block(0,low+(high-low)*j/3,v-.031,1.94,.034,.062)
    for(const k of sides)bars.tint(paint).block(k*.979,(low+high)/2,v-.064,.04,high-low,.064)

    const base=vertices.length/3,bottom=upper?meeting:sill
    const top=upper?curve.slice().reverse():[[width,meeting],[-width,meeting]]
    for(const [x,y] of [[-width,bottom],[width,bottom],...top]){
      p.set(x,y,v).applyMatrix4(pose).toArray(vertices,vertices.length)
      const i=vertices.length/3-1
      if(i>=base+2)indices.push(base,i-1,i)
    }
  }
}

function buttress(f,far){
  // Section X. Continue the toe into the lead slope. The wider inner
  // pier runs right up to the break in the cornice.
  const edge=[[12.39,19.20],[12.39,19.91],[12.13,20.02],[11.5,20.33],[10.84,20.83],
    [10.24,21.46],[9.8,22.16],[9.52,22.94],[9.39,23.7],[9.39,24.23]]
  const skin=patch(f,sky),dress=reliefColour('#b09a74','ashlar')
  function section(y,inset=0){
    const j=Math.max(1,edge.findIndex(([,h])=>h>=y))
    const [v,b]=edge[j-1],[w,t]=edge[j],r=v+(w-v)*(y-b)/(t-b)-inset
    const width=.62-inset
    return [[-width,Math.max(19.85,y),8.25],[-width,y,r],[width,y,r],[width,Math.max(19.85,y),8.25]]
  }
  // Keep every change of pitch on the original curve. The sloping
  // face throws water over the ends of the beds onto the lower leads.
  const levels=far?[19.2,24.23]:[19.2,...beds.slice(1,-1),24.23]
  for(let i=1;i<levels.length;i++){
    const a=levels[i-1],b=levels[i],rows=[]
    if(i>1)rows.push(section(a,.012))
    const start=i===1?a:a+.009,end=i===levels.length-1?b:b-.009
    rows.push(section(start))
    for(const [,y] of edge)if(y>start&&y<end)rows.push(section(y))
    rows.push(section(end))
    if(b!==24.23)rows.push(section(b,.012))
    for(let j=0;j<3;j++){
      const colour=far?wall:i<3||i===6?dress:i%2?wall:stone
      const face=rows.map(row=>[row[j],row[j+1]])
      for(let k=1;k<face.length;k++)skin(colour,[face[k-1],face[k]])
    }
  }
  const cap=carving(f,{colour:stone,range:sky})
  cap.block(0,22.02,8.21,1.56,4.24,.478)
  cap.block(0,24.206,8.12,1.501,.15,1.384)
  cap.block(0,24.381,8.12,1.754,.2,1.473)
  cap.tint(trim).block(0,24.572,8.12,1.937,.182,1.624,.022)
  cap.tint(lead).block(0,24.701,8.12,1.981,.076,1.642)
  cap.block(0,25.283,8.16,1.213,1.088,1.075)
  cap.tint(trim).block(0,25.835,8.127,1.319,.149,1.183,.019)
  cap.block(0,26.066,8.369,.88,.325,.88)
  const urn=[[26.227,.385],[26.305,.385],[26.395,.256],[26.456,.199],
    [26.591,.182],[26.646,.246],[26.733,.264],[26.886,.402],[27.052,.445],
    [27.24,.416],[27.39,.288],[27.446,.275],[27.49,.326],[27.558,.31],
    [27.664,.133],[27.796,.072],[27.891,.104],[28.02,.036]]
  revolve(f,stone,far?[0,4,8,10,13,17].map(i=>urn[i]):urn,
    {z:8.809,steps:far?6:10,creases:far?[]:[1,5,6,11,12,13],caps:true,range:sky})
}

// Median EA 1 m annuli in metres, excluding the standing rolls and
// lantern. Interpolate at the vent and at the turned ends of sheets.
const roof=[[8.255,25.75],[8.21,27.22],[8.034,28.714],[7.71,30.069],[7.231,31.46],
  [6.666,32.421],[5.77,33.59],[4.768,34.56],[3.58,35.56],[2.42,36.41],[2.187,36.69]]
const centre=29.13,eye=.59
function atLevel(y){
  const j=roof.findIndex(p=>p[1]>=y)
  const [r,a]=roof[j-1],[s,b]=roof[j]
  return [r+(s-r)*(y-a)/(b-a),y]
}
function leadwork(f,far){
  const skin=patch(f,sky)
  const rib=.05,pitch=(half-rib)/4
  const point=([r,y],a,h=0)=>[(r+h)*sin(a),y+h*(y-25.75)/11,(r+h)*cos(a)]
  // Eight sheets between the broad ribs. The two at the centre turn
  // around the vent. The full-width shoulders stay on their rolls.
  // Stagger the cross laps as in Pettinger (2010), with the upper
  // sheet turned down over the lower. Fold depth and lap lengths inferred.
  const vent=samples(far?4:12,t=>centre-eye*cos(t*PI))
  // The surveyed annulus at 28.714 already takes this quarter point.
  vent.splice(Math.floor(vent.length/4),1)
  const sheets=[lead,reliefColour('#7d8791','lead'),reliefColour('#90999f','lead')]
  for(const k of sides)for(let i=0;i<4;i++){
    const row=([r,y],h=0)=>{
      const cut=i?i*pitch:Math.asin(sqrt(Math.max(0,eye**2-(y-centre)**2))/r)
      return samples(far?1:2,t=>point([r,y],k*(cut+((i+1)*pitch-cut)*t),h))
    }
    const laps=far?[]:[1,3,5,7].map(j=>roof[j][1]+k*(i%2?.073:-.073))
    const stations=[...roof.map(p=>p[1]),...(i?[]:vent),...laps,...laps.map(y=>y+.064)].sort((a,b)=>a-b)
    const rows=[row(roof[0])]
    let index=i+(k<0?1:0)
    for(const y of stations.slice(1)){
      const p=atLevel(y)
      rows.push(row(p))
      if(!laps.includes(y))continue
      skin(sheets[index++%3],rows)
      const nose=row(p,.013)
      skin(seam,[rows.at(-1),nose])
      rows.length=0
      rows.push(nose)
    }
    skin(far?lead:sheets[index%3],rows)
  }
  // Raised centre of the broad rib, with turned-up edges separated
  // from the eight sheets between ribs. The narrow rolls stop at the hood.
  const crown=roof.map(p=>[-1,0,1].map(k=>point(p,half+k*.035,.086)))
  skin(lead,crown)
  for(const k of sides){
    const edge=[[.035,.086],[.039,.161],[.048,.161],[rib,0]]
    loft(f,roll,roof.map(p=>edge.map(([a,h])=>point(p,half+k*a,h))),
      {closed:false,range:sky,smooth:false})
  }
  if(far)return
  // The narrow standing rolls continue over the laps and die into
  // the apron around the hood. A rolled crown returns on both sides.
  function fold(a,profile){
    const rail=profile.map(p=>point(p,a))
    sweep(f,roll,rail,[[-.029,-.009],[-.021,.009],[-.022,.026],[-.013,.037],
      [.011,.037],[.021,.027],[.021,.009],[.029,-.009]],
      {up:[sin(a),0,cos(a)],mitre:false,range:detail})
  }
  for(const k of sides)for(let i=1;i<=3;i++){
    const a=k*i*pitch
    if(i>1)fold(a,roof)
    else{
      fold(a,[roof[0],roof[1],atLevel(centre-.229)])
      fold(a,[atLevel(centre+.442),...roof.slice(3)])
    }
  }
  fold(0,[roof[0],roof[1],atLevel(centre-.692)])
  fold(0,[atLevel(centre+.798),...roof.slice(3)])
}

function oculus(f,far){
  const skin=patch(f,sky)
  function edge(colour,profile,n=far?12:24,extent=PI){
    const rows=profile.map(([r,v])=>samples(n,t=>{
      const a=(2*t-1)*extent
      return [r*sin(a),centre+r*cos(a),v]
    },extent===PI))
    for(let i=1;i<rows.length;i++)skin(colour,[rows[i-1],rows[i]],{wrap:extent===PI})
  }
  edge(seam,[[.552,7.643],[.552,8.157],[.585,8.179]])
  edge(roll,[[.585,8.179],[.684,8.21],[.743,8.159],[.743,7.67]])
  if(!far){
    edge(lead,[[.672,8.156],[.672,8.351],[.823,8.351],[.823,7.683]],10,1.182)
    edge(roll,[[.768,8.343],[.803,8.39],[.844,8.371],[.844,8.292],[.806,8.292]],10,1.182)
    for(const k of sides){
      const tip=carving(f,{x:k*.69,y:centre+.29,colour:roll,range:detail})
      tip.oval(0,0,8.32,.108,.112,.096,8)
    }
  }
  // The lead roof is pierced here, but the plaster vault below is
  // continuous (IX). Each louvre runs into the circular timber throat.
  const draw=mouldings(f,sky)
  for(let i=-6;i<=6;i++){
    const y=i*.087
    const lip=(k,d,v)=>[k*sqrt(.583**2-(y+d)**2),centre+y+d,v]
    draw(blades,lip(-1,-.052,8.13),lip(1,-.052,8.13),lip(1,.052,7.971),lip(-1,.052,7.971))
  }
}

function lantern(f,far){
  // V and IX. The returns at the back of the lights belong to the
  // inner octagon. Looking through a corner leaves daylight either side.
  const trace=stoneTrace(mouldings(f,sky))
  const light=[[-.268,38.298],...samples(far?4:8,t=>[-.268*cos(PI*t),39.292+.268*sin(PI*t)]),[.268,38.298]]
  for(const v of [1.15,1.416]){
    const end=v*Math.tan(half)
    trace.plane(lead,v,[[-end,38.24],[end,38.24],[end,39.82],[-end,39.82]],[light])
  }
  trace.bevel(seam,light,1.15,light,1.416)
  const corner=placed(f,0,0,half,0)
  loft(corner,lead,[[37.262,1.991,.239],[37.755,1.986,.239],
    [38.123,1.739,.176],[38.318,1.704,.176]].map(([y,v,w])=>
    [[-w,y,1.51],[-w,y,v],[w,y,v],[w,y,1.51]]),{smooth:false,range:sky,caps:true})
  if(far)return
  const pilasters=carving(f,{colour:roll,range:sky})
  for(const k of sides){
    pilasters.block(k*.464,39.054,1.391,.152,1.557,.094)
    pilasters.block(k*.464,39.729,1.386,.203,.118,.139)
  }
  const rim=carving(f,{colour:seam,range:detail})
  rim.block(0,37.631,1.691,.605,.297,.052)
  for(const k of sides)rim.tint(roll).block(k*.293,37.631,1.714,.043,.391,.055)
  for(const y of [37.478,37.784])rim.tint(roll).block(0,y,1.714,.617,.046,.055)
}

function crowningLead(f){
  const octagon={steps:8,start:-half,faceted:true,range:sky}
  revolve(f,lead,[[36.62,2.134],[36.643,2.65],[36.819,2.65],[36.835,2.554],
    [37.114,2.554],[37.277,1.726],[37.997,1.726],[38.05,1.80],[38.114,1.80],
    [38.18,1.726],[38.292,1.726]],{steps:32,range:sky,caps:true,creases:[1,2,3,4,5,6,7,8,9]})
  revolve(f,lead,[[39.78,1.54],[39.88,1.57],[39.939,1.708],[39.988,1.708],
    [40.035,1.853],[40.135,1.853],[40.19,1.676],[40.282,1.676],[40.33,1.551]],{...octagon,caps:true})
  const cap=[[40.29,1.481],[40.55,1.469],[40.983,1.368],[41.437,1.134],
    [41.823,.764],[42.028,.353],[42.153,.359]]
  revolve(f,lead,cap,{steps:32,creases:[5],range:sky})
  for(const {yaw} of bays){
    const path=cap.map(([y,r])=>[r*sin(yaw+half),y,r*cos(yaw+half)])
    sweep(f,roll,path,[[-.057,-.013],[-.026,.065],[.026,.065],[.057,-.013]],
      {up:[sin(yaw+half),0,cos(yaw+half)],range:sky})
  }
  revolve(f,lead,[[42.128,.316],[42.164,.401],[42.248,.386],[42.294,.259],
    [42.405,.172],[42.476,.132],[42.514,.164],[42.572,.134]],{steps:16,range:sky,caps:true})
  revolve(f,reliefColour('#bb904f','brass'),[[42.548,.133],[42.597,.218],[42.717,.268],[42.842,.262],
    [42.934,.176],[42.998,.077],[43.043,.075],[43.077,.147],[43.132,.111],
    [43.286,.043],[43.35,.075],[43.446,.037],[43.62,.012]],{steps:12,range:sky,caps:true})
}

function lower(f,far){
  drum(f,far)
  buttress(placed(f,0,0,half,0),far)
  const band={start:-half,angle:2*half,steps:far?6:10,range:sky}
  if(far){
    revolve(f,wall,[[24.15,8.35],[24.577,8.875],[24.716,8.875],[24.716,8.264],
      [25.855,8.264],[25.855,8.13]],{...band,creases:[1,2,3,4]})
  }else{
    drumCourses(stonework(f,sky),8.264,[24.716,25.181,25.684],half,16)
    revolve(f,wall,[[24.18,8.35],[24.23,8.46],[24.39,8.46],[24.427,8.683],
      [24.53,8.683],[24.577,8.875],[24.716,8.875],[24.716,8.264]],{...band,creases:[1,2,3,4,5,6]})
    revolve(f,wall,[[25.684,8.264],[25.702,8.373],[25.855,8.373],[25.855,8.19]],
      {...band,steps:16,creases:[1,2]})
    revolve(f,lead,[[24.678,8.89],[24.736,8.89],[24.766,8.24]],{...band,creases:[1]})
  }
}

function upper(f,far){
  leadwork(f,far)
  oculus(f,far)
  lantern(f,far)
}

export function* cameraDome(m){
  repeatRelief(m,bays,lower,f=>lower(f,true))
  yield
  repeatRelief(m,bays,upper,f=>upper(f,true))
  crowningLead(m)
}
