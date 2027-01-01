import {Color,Vector3,MathUtils} from 'three'
import {site} from '../../core/site.js'
import {placed,retain} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {mouldings} from '../../architecture/nearby.js'
import {wallInfill} from '../../architecture/gable.js'
import {lamp} from '../../architecture/craft/wrought.js'
import {samples,sweep} from '../../architecture/geometry/surfaces.js'
import {solidLoft} from '../../architecture/geometry/solids.js'
import {jointedArch,stoneBed} from '../../architecture/masonry/jointedStone.js'
import {profile,course} from '../../architecture/geometry/moulding.js'
import {gradeTerrain} from '../../landscape/terrain.js'
import {grid} from '../../survey/southRoads.js'
import {margins} from './castleMillMargins.js'
import {backStream,streamLevel} from '../../survey/backStream.js'
import {westBridgeRoad} from './westBridgeRoad.js'
import {east,west,water} from './castleMillPlan.js'
import {millBridges,bridgeRoad,kerbRise,bankStation} from './castleMillBridgeLevels.js'

const ashlar=material('weatheredAshlar','#ab997e'),quay=material('rubble','#8b7963')
const brick=material('brick','#89543f')
const reds=['#944e37','#a05c43','#824736','#874a35'].map(c=>reliefColour(c,'brick'))
const iron=material('iron','#353839'),dress='#c6b89d'
const limestone=['#bcac92','#c5b499','#b4a488','#bfaf92'].map(c=>reliefColour(c,'weatheredAshlar'))
const flags=['#b7ad98','#c2b6a0','#b7aa95','#bcaf99']
const fill=new Color('#8b806e')

const bed=-.156

// Keep the bond and bed joints in rotated survey space throughout
// the skew, including triangular spandrels and battered cutwaters.
function stone(f,wall,rings,buriedEnd){
  const {vertices,pose}=wallInfill(f,wall),v=new Vector3()
  for(const {row} of solidLoft(rings)){
    // Omit internal seat faces and submerged foundation undersides.
    if(row.every(p=>p.y===bed)||row.every(p=>p.x===buriedEnd)||
      row.every(p=>p.y<water-f.datum-.5))continue
    for(let i=2;i<row.length;i++)
      for(const p of [row[0],row[i-1],row[i]])v.copy(p).applyMatrix4(pose).toArray(vertices,vertices.length)
  }
}

function pier(f,wall,ends,base,buriedEnd){
  stone(f,wall,ends.map(([x,X,v])=>[[x,base,v],[X,base,v],[X,bed,v],[x,bed,v]]),buriedEnd)
}

// Keep the hollow through the arches. Pick up the ramp under the last
// terrain cell and carry the same fall out beyond its last flag, tapering
// the earthwork at the sides before the lower quay and adjoining plots.
export function gradeMillApproaches(){
  // The broad Castle Mill excavation extends under the west side of
  // Lower Fisher Row. Restore the cottage plots against the back of
  // the setts. Keep the course of the headrace itself below low water.
  const row=margins.find(p=>p.kind==='lower').rows.map(([,p])=>p)
  gradeTerrain(-169,244,-112,342,(X,Z,h)=>{
    const [x,z]=grid(X,Z)
    for(let i=1;i<row.length;i++){
      const [a,y,b]=row[i-1],[u,Y,v]=row[i]
      if(z<b||z>v)continue
      const t=(z-b)/(v-b),d=(a+t*(u-a)-x)*(v-b)/Math.hypot(u-a,v-b)
      if(d< -1.85||d>10)return h
      const w=MathUtils.smoothstep(d,-1.85,.13)*(1-MathUtils.smoothstep(d,5.2,10))
      return h+w*(y+t*(Y-y)-.089-h)
    }
    return h
  })
  // Keep a clear dip beneath the wheel and turn the fill up to the
  // ends of the footbridge, where the common ground grid is wider
  // than the abutments. The street formations retain the culverts.
  gradeTerrain(-138,392,-102,457,(X,Z,h)=>{
    const [x,z]=grid(X,Z)
    const along=(z-440.83)*.9677+(x+117.425)*.252
    const across=(x+117.425)*.9677-(z-440.83)*.252
    if(Math.abs(along)<5&&Math.abs(across)>3.16&&Math.abs(across)<10){
      const t=MathUtils.smoothstep(Math.abs(across),3.16,4.8)*
        (1-MathUtils.smoothstep(Math.abs(across),6,10))*(1-MathUtils.smoothstep(Math.abs(along),2,5))
      return h+t*(-6.453-h)
    }
    const [a,b]=backStream[28],d=Math.abs((x-a)*.9667-(z-b)*.2559)
    if(d<4.5&&z<425){
      const w=(1-MathUtils.smoothstep(d,2.61,4.5))*(1-MathUtils.smoothstep(Math.abs(z-409),4,13))
      return Math.min(h,h+w*(streamLevel(z)-.68-h))
    }
    return h
  })
  for(const bridge of millBridges){
    const {x,z,c,t,edge,end,west,east}=bridge
    const r=Math.max(west,east)+edge+10
    gradeTerrain(x-r,z-r,x+r,z+r,(X,Z,h)=>{
      const [a,b]=grid(X,Z),u=(a-x)*c+(b-z)*t,v=Math.abs((b-z)*c-(a-x)*t)
      const d=Math.abs(u)-end,run=Math.abs(u)-(u<0?west:east)
      if(d< -7||run>6||v>edge+5)return h
      const side=MathUtils.smoothstep(v,edge+.6,edge+5)
      const weight=MathUtils.smoothstep(d,-7,-4)*(1-side)*(1-MathUtils.smoothstep(run,-2,6))
      const bed=bridgeRoad(bridge,u)-.016-.067*(1-MathUtils.smoothstep(d,-4,0))
      return h+(bed-h)*weight
    })
  }
}

function roadway(f,bridge){
  const {flat,end,edge,kerb,top}=bridge
  const slab=mouldings(f,640),height=u=>bridgeRoad(bridge,u)-top
  const stations=[-end,-flat-3,-flat,flat,flat+3,end]
  // The broadest iron foot or brick coping limits the clear walk.
  const inset={hythe:.401,paceys:.35,quaking:.212,swan:.241}[bridge.id]
  westBridgeRoad(f,{stations,kerb,edge,rise:kerbRise,level:height,inset})
  // Only Quaking exposes a flat underside. Carry the ramps down to
  // the foundations. The vaulted sections rise to the deck bearing.
  for(const k of sides){
    const v=k*edge
    slab(fill,[-flat,bed,v],[flat,bed,v],[flat,0,v],[-flat,0,v])
  }
  if(bridge.id==='quaking')
    slab(new Color('#675d50'),[-flat,bed,-edge],[flat,bed,-edge],[flat,bed,edge],[-flat,bed,edge])
  const low=water-top-.56
  const {vertices,pose}=wallInfill(f,quay)
  for(const k of sides)for(const sign of sides){
    const n=Math.ceil(end-flat)
    for(let i=0;i<n;i++){
      const a=sign*(flat+(end-flat)*i/n),b=sign*(flat+(end-flat)*(i+1)/n)
      const x=k===sign?a:b,X=k===sign?b:a
      for(const [p,h] of [[x,low],[X,low],[X,height(X)],[x,low],[X,height(X)],[x,height(x)]])
        new Vector3(p,h,k*edge).applyMatrix4(pose).toArray(vertices,vertices.length)
    }
  }
}

// OA fig.31 shows a soldier course springing directly from the brick
// cheek. Narrow ends of the bricks meet on the same arc as the soffit.
function brickRing(g,width,spring,rise,band,count){
  const radius=(width*width/4+rise*rise)/(2*rise),angle=Math.atan2(width/2,radius-rise)
  const {bed,stone}=stoneBed(g,{scale:'medium',joint:.011,palette:reds})
  const points=d=>samples(count,t=>{
    const a=(2*t-1)*angle
    return [(radius+d)*Math.sin(a),spring+rise-radius+(radius+d)*Math.cos(a)]
  })
  const inner=points(0),outer=points(band)
  bed([...inner,...outer.slice().reverse()],0,.112)
  for(let i=0;i<count;i++)stone([inner[i],inner[i+1],outer[i+1],outer[i]],0,.112)
  return inner
}

// Each mouth has its own span. Use equal voussoir counts on both ends
// and the corresponding radial joints to set out the vault between them.
function barrel(f,faces,ends,{id,wall=ashlar,spring,rise,count,band}){
  const rows=ends.map(([a,b,z],j)=>{
    const k=j?1:-1,w=b-a,x=(a+b)/2
    const g=face(f,x,z+.054*k,k===1?0:pi)
    const intrados=wall===brick?brickRing(g,w,spring,rise,band,count):
      jointedArch(g,{width:w,base:water-f.datum-.55,spring,rise,
        band,depth:.145,count,key:false,rows:3,scale:'medium',joint:.014,palette:limestone,tolerance:.009}).intrados
    const offset=k*z-ends[1][2]
    faces[j].part(id,{kind:'passage',x:x*k,y:spring+rise/2,z:offset,width:w,height:rise,
      depth:ends[1][2]-ends[0][2],spring,rise})
    return [[a,bed,z],...intrados.map(([u,y])=>[x+u,y,z]),[b,bed,z]]
  })
  stone(f,wall,rows)
}

function rail(f,from,to,z,{bays,bars,post=.074,foot=.16,head=1.16}){
  const r=retain(f,'iron-parapet'),width=to-from,step=width/bays
  const cast=material('iron','#424340')
  r.box((from+to)/2,foot,z,width,.043,.072,cast)
  r.box((from+to)/2,head,z,width,.053,.071,cast)
  for(let i=0;i<=bays;i++){
    const x=from+i*step,section=i&&i<bays?post:post*1.65
    r.box(x,head/2+.045,z,section,head-.018,section,iron)
    r.box(x,.199,z,section+.044,.205,section+.044,cast)
    r.box(x,head+.028,z,section+.052,.068,section+.052,iron)
    if(i===bays)break
    for(let h=1;h<=bars;h++)
      r.box(x+step*h/(bars+1),(head+foot)/2,z,.027,head-foot,.029,iron)
  }
  f.obstacle((from+to)/2,z,width+post*1.65,Math.max(.16,post*1.65))
}

function coping(f,a,b,z,inset=.094){
  const k=Math.sign(z),m=face(f,(a+b)/2,z,k>0?0:pi)
  const w=b-a,lip=profile(-.32,-.195).projection(.4).drip(.044,.013)
    .fillet(.073).projection(.019).fillet(.047).weather(.042,.026)
  course(m,new Color('#b7a88d'),[[-w/2,0,0],[w/2,0,0]],lip.points)
  const n=Math.ceil(w/.98)
  for(let i=0;i<n;i++)m.box((i+.5)*w/n-w/2,.026,-inset,w/n-.012,.143,.412,flags[i%4])
}

// NHLE 1047176. S.W. Carline, POX0077305 (1910–20), looking north:
// paired low segmental arches, narrow pier, open cast-iron parapet.
// The upstream nose alone projects. The unseen bed and rise are inferred.
function swan(f,faces,ends,base){
  const mid=ends.map(([a,b,z])=>[(a+b)/2-.5,(a+b)/2+.5,z])
  pier(f,ashlar,mid,base)
  const [a,b,z]=mid[0],x=(a+b)/2
  const nose=(h,d)=>[[a,h,z],[x,h,z-d],[b,h,z]]
  stone(f,quay,[nose(base,1.01),nose(-1.05,1.01)])
  stone(f,ashlar,[nose(-1.05,1.01),nose(-.93,1.09),nose(-.37,.05)])
  for(const k of sides){
    const spans=ends.map(([a,b,z],i)=>k<0?[a+.55,mid[i][0],z]:[mid[i][1],b-.55,z])
    barrel(f,faces,spans,{id:k<0?'west-eye':'east-eye',spring:-1.46,rise:.89,count:17,band:.29})
  }
  for(const [a,b,z] of ends){
    coping(f,a,b,z)
    rail(f,a,b,z-Math.sign(z)*.145,{bays:Math.round((b-a)/1.92),bars:11,post:.087})
  }
}

function crossing(bridge,build,source,inferred){
  const {x,z,bearing,id,top,edge,flat,end}=bridge
  const origin=site(0,0,x,z,bearing),f=placed(origin,0,0,0,top-origin.height)
  const base=water-top-.76
  // At Swan the SW landing is eleven metres farther east along the
  // road than the NW one. Both barrel faces follow the surveyed bend.
  const ends=sides.map(k=>[bankStation(bridge,west,k*edge),bankStation(bridge,east,k*edge),k*edge])
  const model=building(face(f,0,edge),{id:'castle-mill/'+id,width:2*end,depth:2*edge,
    base,eaves:1.3,wall:ashlar,period:'c.1907',source,inferred})
  const faces=sides.map(k=>model.elevation(k<0?'upstream':'downstream',face(f,0,k*edge,k>0?0:pi)))
  roadway(f,bridge)
  pier(f,quay,ends.map(([a,b,v])=>[-flat,Math.max(-flat+.15,a+.55),v]),base,-flat)
  if(id!=='hythe')pier(f,quay,ends.map(([a,b,v])=>[b-.55,flat,v]),base,flat)
  build(f,faces,ends,base)
}

// Minn, May 1913 (POX0106399), looking west: high square standards,
// close plain rods and a broad kerb. Keep the single arch widened 1856,
// before its 1922 replacement by a flat span (thames.me.uk/s01790.htm,
// Pacey’s Bridge). Ring and rise inferred.
function paceys(f,faces,ends){
  const standard=retain(f,'cast-iron-standard')
  barrel(f,faces,ends.map(([a,b,z])=>[a+.55,b-.55,z]),{
    id:'turnpike-arch',spring:-1.87,rise:1.24,band:.354,count:31
  })
  for(const [a,b,z] of ends){
    const v=z-Math.sign(z)*.18
    coping(f,a,b,z)
    rail(f,a,b,v,{bays:6,bars:12,post:.115,foot:.19,head:1.21})
    for(const u of [a,b]){
      f.box(u,.651,v,.289,1.15,.306,iron)
      f.box(u,1.228,v,.326,.083,.34,iron)
      standard.cyl(u,1.307,v,.03,.218,.103,iron,4,0,0,pi/4)
      f.obstacle(u,v,.289,.306)
    }
  }
}

function girder(f,a,b,z,h,depth){
  const span=b-a,x=(a+b)/2
  f.box(x,bed-h/2,z,span,h,depth*.36,iron)
  for(const y of [bed-.025,bed-h+.023])f.box(x,y,z,span,.049,depth,iron)
  for(const u of [a+.16,b-.16]){
    f.box(u,bed-h/2,z,.062,h,depth,iron)
    f.box(u,bed-h-.04,z,.46,.08,depth+.16,iron)
  }
}

// Taunt, POX0072092 (1901), checked against Minn POX0144197 (1930).
// Four panels end at the deep square standard, with a lantern beyond.
// Leave the triangular openings between the flanges and curving rib.
// Downstream widening in masonry in 1895 (Old Oxford River, Quaking).
function quaking(f,faces,ends){
  const [[a,b,v],[A,B,V]]=ends,split=V-1.36
  const line=z=>{
    const t=(z-v)/(V-v)
    return [a+t*(A-a)+.55,b+t*(B-b)-.55,z]
  }
  const m=retain(f,'cast-iron-arch')
  const section=[[-.107,-.09],[.107,-.09],[.107,-.046],[.032,-.046],
    [.032,.048],[.107,.048],[.107,.09],[-.107,.09],[-.107,.048],[-.032,.048],[-.032,-.046],[-.107,-.046]]
  for(let i=0;i<=5;i++){
    const z=v+.064+(split-v-.15)*i/5,[left,right]=line(z)
    const centre=(left+right)/2,span=right-left
    girder(m,left-.31,right+.31,z,.22,.158)
    const arc=samples(20,t=>[left+t*span,-.456-.492*(2*t-1)**2,z])
    sweep(f,new Color('#343837'),arc,section,{closed:true,caps:true,range:380})
    for(const k of sides){
      const seat=centre+k*span/2
      m.beam(seat,-.326,z,seat-.33*k,-.89,z,.099,iron)
      m.box(seat,-.986,z,.38,.114,.31,iron)
      if(!i){
        m.beam(seat-.073*k,-.363,z,seat-.39*k,-.734,z,.032,iron)
        m.beam(seat-.39*k,-.734,z,centre+k*.92,-.371,z,.032,iron)
      }
    }
  }
  barrel(f,faces,[line(split),line(V)],{id:'downstream-widening',wall:brick,
    spring:-1.22,rise:.768,count:77,band:.21})
  faces[0].part('cast-rib',{kind:'arch',x:-(a+b)/2,y:-.618,z:0,
    width:b-a-1.1,height:.92,depth:split-v})
  rail(f,a,b,v+.091,{bays:4,bars:12,post:.064,head:1.126})
  const masts=retain(f,'panel-standards')
  for(const t of [0,.5,1]){
    const u=a+(b-a)*t
    masts.box(u,.648,v+.091,.193,1.137,.215,iron)
    masts.box(u,1.212,v+.091,.258,.08,.262,iron)
    masts.box(u,1.27,v+.091,.216,.042,.217,iron)
    f.obstacle(u,v+.091,.193,.215)
  }
  // Set the foot on the line of the railing. A square projecting
  // bearing carries the outer part of the lamp base above the quay.
  const pole=a-.486
  f.box(pole,-.083,v+.061,.421,.363,.429,ashlar)
  lamp(placed(f,pole,v+.061,0,kerbRise),{height:3.91,colour:'#373b36'})
  f.obstacle(pole,v+.061,.336,.336)
  faces[0].part('lamp',{kind:'lamp',x:-pole,y:2.06,z:-.061,width:.65,height:3.91,depth:.65})
  coping(f,A,B,V,.052)
  rail(f,A,B,V-.115,{bays:5,bars:10,head:1.096})
}

// Brick jack arches run across the length of the girders. Divide each
// bay on its own skew, down to the seats at the two abutments.
function jacks(f,ends,n){
  const [[a,b,z],[A,B,Z]]=ends
  const line=t=>[a+t*(A-a),b+t*(B-b),z+.084+t*(Z-z-.168)]
  const {vertices,pose}=wallInfill(f,brick)
  for(let i=0;i<=n;i++){
    const [x,X,v]=line(i/n)
    girder(f,x-.29,X+.29,v,.498,.193)
    if(!i)continue
    // Terminate each arch on the lower flanges. Its other four faces
    // are buried in the iron webs, the skew abutments and the deck.
    const sections=samples(6,t=>{
      const [u,U,w]=line((i-1+t)/n),h=-.586+.18*(1-(t*2-1)**2)
      return [u,U].map(p=>new Vector3(p,h,w).applyMatrix4(pose))
    })
    for(let j=1;j<sections.length;j++){
      const [p,q]=sections[j-1],[P,Q]=sections[j]
      for(const v of [p,q,Q,p,Q,P])v.toArray(vertices,vertices.length)
    }
  }
}

// Hythe Bridge, Galpin 1861. Two 7.8 m iron spans with jack arches
// (Oxford Heritage Walks IV, p.19, and Old Oxford River). The adjacent
// canal crossing 244 has TWO construction phases. OA Worcester Street
// Car Park, §3.2.24 and fig.31 show the south arch and tie plates. The
// north widening used girders c.1860, before the arch was lost in 1968.
function hythe(f,faces,ends,base){
  const edge=ends[1][2],ties=retain(f,'girder-bolts')
  const mid=ends.map(([a,b,z])=>[(a+b)/2-.415,(a+b)/2+.415,z])
  pier(f,ashlar,mid,base)
  const left=ends.map(([a,b,z])=>[Math.max(-21.85,a+.55),b-.55,z])
  for(const k of sides){
    const spans=left.map(([a,b,z],j)=>k<0?[a,mid[j][0],z]:[mid[j][1],b,z])
    jacks(f,spans,11)
    const [x,X,z]=mid[Number(k>0)],u=(x+X)/2
    f.box(u,-1.87,z,.956,2.627,.489,ashlar)
    f.box(u,-.627,z,1.14,.235,.642,dress)
    f.box(u,-2.531,z,1.067,.209,.626,quay)
    const [a,b]=ends[Number(k>0)]
    const start=Math.max(a,-22)
    if(a<start){
      // The NW post stands just beyond the crest. Follow the fall on
      // the short return rather than stopping the guard over the water.
      const h=bridgeRoad(millBridges[0],a)-f.datum,v=z-.134*k
      ties.box(a,h+.656,v,.165,1.154,.171,iron)
      for(const y of [.16,1.193])ties.beam(a,h+y,v,start,y,v,.063,iron)
      for(const t of [.25,.5,.75])ties.box(a+t*(start-a),h*(1-t)+.676,v,.028,1.035,.03,iron)
      f.obstacle((a+start)/2,v,start-a,.2)
    }
    rail(f,start,b,z-.134*k,{bays:8,bars:10,post:.095,head:1.193})
    const frame=faces[Number(k>0)]
    frame.part('iron-span',{kind:'girder',x:k*(a+b)/2,y:-.432,z:0,width:b-a,height:.59,depth:edge*2})
    for(let i=0;i<=8;i++){
      const p=start+i*(b-start)/8
      f.box(p,-.39,z,.075,.49,.162,iron)
      for(const y of [-.248,-.581])ties.cyl(p,y,z+k*.095,.034,.034,.06,iron,8,0,pi/2)
    }
  }
  // Keep the narrow strip of land passable between stream and canal.
  const x=13.63,l=x-2.83,r=x+2.83
  pier(f,brick,ends.map(([a,b,z])=>[b-.55,l,z]),base)
  pier(f,brick,ends.map(([a,b,z])=>[r,22,z]),base,22)
  jacks(f,[[l,r,-edge],[l,r,.21]],6)
  rail(f,8.7,19.3,-edge+.149,{bays:6,bars:10,post:.093})
  barrel(f,faces,[[l,r,.21],[l,r,edge]],{id:'canal-arch',wall:brick,
    spring:-1.962,rise:1.48,count:71,band:.265})
  const z=edge-.194
  f.box(14,.617,z,10.6,1.05,.401,brick)
  f.obstacle(14,z,10.6,.414)
  for(let i=0;i<14;i++)f.box(8.7+(i+.5)*10.6/14,1.182,z,10.6/14-.008,.15,.492,dress)
  for(const k of sides){
    const u=x+k*2.175
    ties.cyl(u,-.784,edge+.064,.113,.113,.156,iron,12,0,pi/2)
    ties.cyl(u,-.784,edge+.158,.053,.053,.075,iron,6,0,pi/2)
    f.box(x+k*3.411,.455,edge+.027,.062,1.39,.067,iron)
  }
}

export function castleMillCrossings(){
  crossing(millBridges[0],hythe,'John Galpin 1861, OA Worcester Street Car Park 2008 §3.2.24 fig.31','Girder pitch, brick opening width and island landings')
  crossing(millBridges[1],paceys,'POX0106399, 1913 and OS XXXIII.15.21','Widened barrel section and rail spacing')
  crossing(millBridges[2],quaking,'Taunt POX0072092, 1901 and Minn POX0144197, 1930','Bearing depth and brick widening')
  crossing(millBridges[3],swan,'NHLE 1047176, POX0077305, Oxford OS city inset','Skew of vaults, spring levels and joints')
}
