import {placed} from '../core/placement.js'
import {spatialIndex} from '../core/spatial.js'
import {stockSection} from '../architecture/geometry/stock.js'
import {material} from '../architecture/materials.js'
import {world} from '../survey/southRoads.js'
import {streets} from '../survey/plan.js'
import {heightAt} from '../landscape/terrain.js'
import {extensions,west,north,east,south,abingdon} from './formation.js'
import {crossings} from './crossings.js'
import {parcel} from '../landscape/cover.js'
import {yardPoint,yardRoads} from './sidings.js'
import {mainLines} from './line.js'

// Railway estates, c.1912. Use the two outside roads as the boundary
// datum, including the parallel lines at Port Meadow and Abingdon Jct.
// Hachures and station gaps from the OS alignments in rail/formation.
// The offset of the wayleave, number of wires and side carrying the
// circuit are interpretations, not a survey of individual posts.
const sides=[-1,1],pi=Math.PI
const wood=material('wood','#604b3b'),tar=material('wood','#3d322b')
const iron=material('iron','#49413c'),zinc=material('iron','#706b64')
const porcelain=material('paint','#d9d2be')
const post=stockSection('rail-fence-post',[[-.5,-.5],[-.5,.468],[0,.5],[.5,.468],[.5,-.5]])(wood)
const wire={memberBand:6,finish:iron}
const telegraph={memberBand:5,finish:material('iron','#3a3530')}
const length=([a,b],[x,z])=>Math.hypot(a-x,b-z)
const level=(x,z)=>heightAt(...world(x,z))

// Reserve the full width of lanes, their shoulders and both gate sweeps.
// Check both ends of a bay, including when the railway crosses obliquely.
function reservations(){
  const index=spatialIndex(24)
  function line(points,r){
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[a,b]=points[i],u=a-x,v=b-z
      const norm=u*u+v*v
      index.add({x,z,u,v,norm,r2:r*r},Math.min(a,x)-r,Math.min(b,z)-r,Math.max(a,x)+r,Math.max(b,z)+r)
    }
  }
  function gap(x,z,r){line([[x,z],[x,z]],r)}
  for(const [path,w] of streets)line(path,w*.5+2.1)
  for(const p of crossings)line(p.road,p.width/2+1.85)
  for(const road of mainLines)line(road,4.05)
  for(const {line:route} of yardRoads)line(route,3.45)
  for(const {down,up,tracks,stops} of extensions){
    line(down,3.9)
    if(tracks===2)line(up,3.9)
    for(const {name,a,b} of stops)gap(a,b,name.includes('Halt')?46:115)
  }
  for(const [x,z,r] of [
    [-759,-1340,11],[-840,-1782,7],[-1004,-2296,8],[-1716,-3373,58],
    [-302,878,42],[-148,1139,21],[42,1450,17],[336.6,1949,55],[731,2771,52],
    [-2628,-7797,40],[-2642,-7904,35],[-6287,-10154,164],[1617,7685,172]
  ])gap(x,z,r)
  return (a,b)=>{
    const edges=index.at(a,b)
    if(edges)for(const {x,z,u,v,norm,r2} of edges){
      const t=norm?Math.max(0,Math.min(1,((a-x)*u+(b-z)*v)/norm)):0
      if((a-x-u*t)**2+(b-z-v*t)**2<r2)return true
    }
    return false
  }
}

// Cut sleeper posts with a weathered ridge, the close wires at the foot
// of the fence. A heavier stay takes the tension at each break. Compare
// the GWR five-wire and eight-wire descriptions in RMweb 129079 / 52355.
// Wires are stapled to the field side, away from passing vehicles.
function boundary(f,row,k,stock){
  const heights=stock?[.102,.203,.305,.432,.584,.762,1.016,1.321]:[.178,.388,.636,.925,1.251]
  const last=row.length-1
  for(let i=0;i<=last;i++){
    const [x,z,y,a]=row[i],start=i===0,end=i===last
    const strain=start||end||i%9===0
    const p=placed(f,x,z,a,y)
    const n=end?0:Math.max(1,Math.round(length(row[i],row[i+1])/1.93))
    const w=strain?.193:.131,h=strain?1.545:1.473
    p.box(0,h/2-.152,0,w,h+.304,w,post)
    if(strain){
      for(const j of sides){
        if(start&&j<0||end&&j>0)continue
        const [X,Z,Y]=row[i+j],span=length(row[i],row[i+j])
        const s=Math.min(.94,2.05/span)
        f.beam(x,1.228+y,z,x+(X-x)*s,.09+y+(Y-y)*s,z+(Z-z)*s,.101,tar)
      }
      p.box(0,1.242,0,w+.012,.071,w+.012,iron)
      for(const y of heights){
        p.cyl(k*.104,y,0,.017,.017,.067,zinc,6,pi/2)
        p.box(k*.112,y,0,.018,.063,.031,iron)
      }
    }
    if(end)break
    const [X,Z,Y,A]=row[i+1],dx=X-x,dz=Z-z
    const yaw=Math.atan2(dx,dz)
    for(let j=1;j<n;j++){
      const t=j/n
      f.box(x+dx*t,y+(Y-y)*t+.563,z+dz*t,.128,1.82,.128,post,yaw)
    }
    const d=k*.068
    for(const h of heights)f.beam(x+d*Math.cos(a),y+h,z-d*Math.sin(a),
      X+d*Math.cos(A),Y+h,Z-d*Math.sin(A),.011,wire)
    f.obstacle((x+X)/2,(z+Z)/2,.132,Math.hypot(dx,dz),yaw)
  }
}

// Encyclopaedia Britannica, 1911, Telegraph §Line construction
// (Varley double cup). Steel spindle, two skirts, tie groove. Compare
// Salford Telecommunications Collection, Insulator and spindle. Short
// arms serve the single lines. The outside arm braces leave the foot
// irons free. A terminated span has a stay and a covered lead down.
function circuit(f,row,k,main){
  const turns=main?[[-.645,.645,-.286,.286],[-.645,.645,-.286,.286],[-.286,.286]]:
    [[-.331,.331],[-.331,.331]]
  const T=main?7.49:6.58,top=T-.343
  const poles=[]
  let distance=0
  for(let i=0;i<row.length;i++){
    if(i)distance+=length(row[i],row[i-1])
    if(i===0||distance>44){poles.push(row[i]);distance=0}
  }
  if(distance>19)poles.push(row.at(-1))
  if(poles.length<2)return
  function pin([x,z,y,a],off,reach=.103){
    return [x+(off-k*.64)*Math.cos(a)+reach*Math.sin(a),
      z-(off-k*.64)*Math.sin(a)+reach*Math.cos(a),y]
  }
  for(let i=0;i<poles.length;i++){
    const start=!i,end=i===poles.length-1,here=poles[i]
    const [x,z,y]=pin(here,0,0),a=here[3]
    const p=placed(f,x,z,a,y)
    p.cyl(0,T*.5-.212,0,.092,.154,T+.424,tar,9)
    p.cyl(0,T+.047,0,.013,.1,.106,iron,9)
    p.cyl(0,.33,0,.146,.161,1.016,iron,9)
    p.obstacle(0,0,.282,.282)
    for(let j=0;j<turns.length;j++){
      const h=top-j*.48,w=turns[j][1]+.112
      p.box(0,h,.103,2*w,.101,.086,wood)
      p.box(0,h,.151,.095,.078,.016,iron)
      p.cyl(0,h,.173,.023,.023,.037,zinc,6,0,pi/2)
      for(const s of sides)p.beam(0,h-.281,.092,s*w*.83,h-.043,.106,.029,iron)
      for(const off of turns[j]){
        p.cyl(off,h+.076,.103,.016,.016,.22,iron,7)
        p.cyl(off,h+.174,.103,.044,.064,.083,porcelain,9)
        p.cyl(off,h+.229,.103,.041,.056,.034,porcelain,9)
        p.cyl(off,h+.263,.103,.034,.051,.035,porcelain,9)
        if(!i)continue
        const [X,Z,Y]=pin(poles[i-1],off),[U,V]=pin(here,off)
        const sag=Math.min(.62,.00026*((X-U)**2+(Z-V)**2))
        let u=X,v=Z,b=Y+h+.238
        for(let n=1;n<=6;n++){
          const t=n/6,q=X+(U-X)*t,r=Z+(V-Z)*t
          const H=Y+(y-Y)*t+h+.238-4*t*(1-t)*sag
          f.beam(u,b,v,q,H,r,.012,telegraph)
          u=q;v=r;b=H
        }
      }
    }
    for(let j=0;j<10;j++)p.cyl((j%2?1:-1)*.146,2.21+j*.365,0,.013,.013,.221,iron,7,pi/2)
    if(start||end){
      p.box(0,1.81,-.131,.304,.67,.192,wood)
      p.box(0,2.158,-.14,.367,.054,.254,iron,0,0,-.12)
      p.cyl(0,(top+2.12)/2,-.122,.023,.023,top-2.12,iron,7)
      p.beam(0,top-.73,0,k*.42,0,start? -1.84:1.84,.026,zinc)
    }
  }
}

// The OS boundary kinks around the ends of the reception roads,
// then turns back along the river. Leave the gate to the shed open.
function yardMargins(f){
  const cinders={colour:'#65594d',height:0,priority:17}
  const cartway={colour:'#968470',height:0,priority:18}
  const westBank=[[-725,-798],[-728,-698],[-735,-578],[-732,-515],[-720,-357],
    [-734,-310],[-745,-274],[-738,-263],[-721,-244],[-705,-226],[-690,-209]]
  const eastBank=[[-701,-798],[-691,-639],[-675,-493],[-642,-349],[-615,-242],[-590,-128]]
  function boundaryLine(points,k,telephone){
    const row=[]
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[u,v]=points[i],a=Math.atan2(u-x,v-z)
      const n=Math.ceil(Math.hypot(u-x,v-z)/5.7)
      for(let j=i===1?0:1;j<=n;j++){
        const X=x+(u-x)*j/n,Z=z+(v-z)*j/n
        row.push([X,Z,level(X,Z),a])
      }
    }
    boundary(f,row,k,false)
    if(telephone)circuit(f,row,k,true)
  }
  boundaryLine(westBank,-1,false)
  boundaryLine(eastBank,1,true)
  parcel([...westBank,[-669,-194],[-641,-156],[-627,-102],[-592,-102],...eastBank.toReversed()],cinders)
  parcel([[-518,274],[-447,273],[-440,378],[-434,439],[-456,452],[-471,408],[-515,311]],cinders)
  parcel([[-467,277],[-447,277],[-440,373],[-436,414],[-450,413],[-463,386]],cartway)
  for(const k of sides)parcel([[7,-71],[26,-1],[26,86],[17,86],[7,1]]
    .map(([x,z])=>yardPoint(x*k,z)),cinders)
}

export function lineside(f){
  yardMargins(f)
  const reserved=reservations()
  function run(road,k,wide,poles,stock,accept){
    let row=[]
    function flush(){
      if(row.length>1){
        boundary(f,row,k,stock)
        if(poles)circuit(f,row,k,wide)
      }
      row=[]
    }
    for(let i=0;i<road.length;i++){
      const [u,v,h]=road[i],[A,B]=road[Math.max(0,i-1)],[U,V]=road[Math.min(i+1,road.length-1)]
      const a=Math.atan2(U-A,V-B)
      const x=u+k*5.38*Math.cos(a),z=v-k*5.38*Math.sin(a)
      if(!accept(i,u,v)||reserved(x,z)||reserved(x+k*2.5*Math.cos(a),z-k*2.5*Math.sin(a))){flush();continue}
      const y=level(x,z)
      if(Math.abs(y-h)>2.25){flush();continue}
      const prev=row.at(-1)
      if(prev){
        const d=length(prev,[x,z])
        if(d<.4)continue
        if(Math.abs(prev[2]-y)>.33*d||reserved((x+prev[0])/2,(z+prev[1])/2))flush()
      }
      row.push([x,z,y,a])
    }
    flush()
  }
  // Keep the six-foot between the GWR and LNWR clear. A fence on
  // either side of the combined railway until the lines separate.
  for(const k of sides){
    run(mainLines[k<0?0:3],k,true,k<0,true,(_,a,b)=>b< -798||b>580)
    run(mainLines[k<0?4:5],k,false,k>0,false,(_,a,b)=>b< -1210&&(b< -3734||b> -3614))
  }
  for(const section of extensions){
    // The bay, relief and trailing crossover run inside other boundaries.
    if(section===north[3]||section===south[1]||section===south[2])continue
    const {down,up,intervals,tracks}=section
    const open=new Uint8Array(down.length)
    for(const {start,end,grade} of intervals)if(grade)open.fill(1,start+1,end)
    // Keep shared vertices of two adjacent stretches.
    for(const {start} of intervals)if(open[start-1]&&open[start+1])open[start]=1
    for(const k of sides){
      const circuitSide=section===north[0]||section===east[1]? -1:1
      const stock=west.includes(section)||section===abingdon||section===south[0]
      run(k>0?down:up,k,tracks===2,k===circuitSide,stock,i=>open[i])
    }
  }
}
