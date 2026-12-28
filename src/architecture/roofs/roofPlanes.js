import {reliefColour} from '../materials.js'
import {Color,Vector3} from 'three'
import {mouldings,patch} from '../nearby.js'
import {covering,roofSheet,laidEaves,roofKind} from './cover.js'
import {samples,sweep,loft} from '../geometry/surfaces.js'

const eps=1e-7
const stone=c=>c.isColor?c:new Color(c.tint??c)
const area=poly=>poly.reduce((s,[x,z],i)=>s+x*poly[(i+1)%poly.length][1]-z*poly[(i+1)%poly.length][0],0)

// Split a convex plan by a line, keeping the same crossing coordinates
// on either side. The plane difference is linear in x,z even at unequal pitch.
function split(poly,signed){
  const inside=[],outside=[]
  for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length],u=signed(...a),v=signed(...b)
    if(u>=-eps)inside.push(a)
    if(u<=eps)outside.push(a)
    if(u*v<0&&Math.min(Math.abs(u),Math.abs(v))>eps){
      const p=a.map((value,k)=>value+(b[k]-value)*u/(u-v))
      inside.push(p);outside.push(p)
    }
  }
  return [inside,outside]
}

export function subtractPlan(poly,mask){
  const source=poly,scraps=[],k=Math.sign(area(mask))
  if(!k)throw Error('Empty plan mask')
  for(let i=0;i<mask.length;i++){
    const [x,z]=mask[i],[u,v]=mask[(i+1)%mask.length]
    const [inside,outside]=split(poly,(a,b)=>k*((u-x)*(b-z)-(v-z)*(a-x)))
    if(Math.abs(area(inside))<eps)return {scraps:[source],overlap:[]}
    if(Math.abs(area(outside))>eps)scraps.push(outside)
    poly=inside
  }
  return {scraps,overlap:poly}
}

// A face is a convex list of surveyed [x,y,z] corners, including the
// actual ridge ends. For a rectangular wing the ridge can be off-centre.
export function roofWing({x=0,z=0,y=0,width,depth,rise,offset=0,hip=0,yaw=0}){
  const a=width/2,b=depth/2,s=Math.sin(yaw),c=Math.cos(yaw)
  // Separate end insets let one gable stand against a party wall while
  // the exposed end hips back, independently of the two eaves pitches.
  const [left,right]=Array.isArray(hip)?hip:[hip,hip]
  if(!(a>0&&b>Math.abs(offset)&&left>=0&&right>=0&&left+right<=width&&Number.isFinite(rise)))
    throw Error('Invalid roof wing')
  const point=(u,v,h=0)=>[x+c*u+s*v,y+h,z-s*u+c*v]
  const p=point(-a,-b),q=point(a,-b),r=point(a,b),t=point(-a,b)
  const l=point(-a+left,offset,rise),h=point(a-right,offset,rise)
  const ridge=left+right===width?[l]:[l,h]
  return [[p,q,...ridge.slice().reverse()],[r,t,...ridge],...(right?[[q,r,h]]:[]),...(left?[[t,p,l]]:[])]
}
// Four surveyed corners of one unbroken roof slope. The author chooses
// which opposing corners share the straight generator. Preserve that
// ownership through both envelope trimming and cuts for stacks.
export function roofField(points,{diagonal=0,colour}={}){
  if(points.length!==4||![0,1].includes(diagonal))throw Error('Expected four roof corners and diagonal 0 or 1')
  const [a,b,c,d]=diagonal?[...points.slice(1),points[0]]:points
  const field={}
  return [[a,b,c],[c,d,a]].map(points=>({points,field,colour}))
}
function plane(face){
  const points=face.points??face
  const [a,b,c]=points.map(p=>new Vector3(...p))
  const n=b.sub(a).cross(c.sub(a)).normalize()
  if(Math.abs(n.y)<eps)throw Error('Vertical or collapsed roof face')
  const height=(x,z)=>a.y-((x-a.x)*n.x+(z-a.z)*n.z)/n.y
  if(points.some(([x,y,z])=>Math.abs(y-height(x,z))>.001))throw Error('Non-planar roof face')
  return {field:face.field,cover:face.colour,colour:face.colour&&stone(face.colour),plan:points.map(([x,,z])=>[x,z]),height,normal:n,crest:Infinity}
}

// A projection is used both for the bearing and for the actual cut.
// Radius is to the flats, the first face points out along local +Z.
export function roofFootprint({x=0,z=0,yaw=0,width,depth,sides=4,radius}){
  if(radius!==undefined){
    if(!(radius>0&&Number.isInteger(sides)&&sides>=3))throw Error('Invalid curb')
    const r=radius/Math.cos(Math.PI/sides)
    return samples(sides,t=>{
      const a=yaw+(2*t-1/sides)*Math.PI
      return [x+r*Math.sin(a),z+r*Math.cos(a)]
    },true)
  }
  if(!(width>0&&depth>0))throw Error('Invalid roof opening')
  const a=width/2,b=depth/2,c=Math.cos(yaw),s=Math.sin(yaw)
  return [[-a,b],[a,b],[a,-b],[-a,-b]].map(([u,v])=>[x+c*u+s*v,z-s*u+c*v])
}

// Resolve the upper envelope before trimming joints. A cross-range can
// truncate just part of a ridge. Split T-junctions at both endpoints of
// the neighbouring fragment, including collinear offcuts of the same face.
function matchEdges(edges,visit){
  for(const [i,e] of edges.entries()){
    const {a,b}=e,dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz)
    if(len<eps)continue
    const t=([x,,z])=>((x-a[0])*dx+(z-a[2])*dz)/(len*len)
    const at=u=>a.map((v,k)=>v+(b[k]-v)*u)
    const aligned=p=>Math.abs((p[0]-a[0])*dz-(p[2]-a[2])*dx)<eps*len&&
      Math.abs(p[1]-a[1]-t(p)*(b[1]-a[1]))<eps
    const events=[0,1],matches=[]
    for(const [j,q] of edges.entries()){
      if(i===j||!aligned(q.a)||!aligned(q.b))continue
      const u=t(q.a),v=t(q.b),start=Math.max(0,Math.min(u,v)),end=Math.min(1,Math.max(u,v))
      if(end-start<eps)continue
      events.push(start,end)
      matches.push({start,end,j})
    }
    events.sort((a,b)=>a-b)
    for(let k=1;k<events.length;k++){
      const start=events[k-1],end=events[k],mid=(start+end)/2
      if(end-start<eps)continue
      const m=matches.find(q=>mid>=q.start&&mid<=q.end)
      if(!m||m.j>i&&edges[m.j].plane!==e.plane)
        visit(at(start),at(end),e.plane,m&&edges[m.j].plane)
    }
  }
}

// In sheet coordinates the rail is a vertical line at x+d. Intersect
// it with the finite flashing strip, allowing clearance round both ends.
// A grazing roll can foul an apron without crossing the opening itself.
function flashingStop(stops,d,{y,u,v,length,cover},clearance){
  if(cover===null)return // construction diagonal
  // Project (d,r) onto the edge normal and tangent. Keep only r with
  // |r*u-d*v| <= width and -clearance <= d*u+r*v <= length+clearance.
  const width=cover+clearance
  if(!width)return
  let lo=-Infinity,hi=Infinity
  if(Math.abs(u)>eps){
    const mid=d*v/u,r=width/Math.abs(u)
    lo=mid-r;hi=mid+r
  }else if(Math.abs(d)>width)return
  if(Math.abs(v)>eps){
    const mid=(length/2-d*u)/v,r=(length/2+clearance)/Math.abs(v)
    lo=Math.max(lo,mid-r);hi=Math.min(hi,mid+r)
  }else if(d*u< -clearance||d*u>length+clearance)return
  if(hi>lo)stops.push([y+lo,y+hi])
}

// Lay out the whole pitch at once. Its exposed edges can enclose holes
// or several islands. Cuts between scraps of one plane never stop a roll.
function profileRails({height,normal,edges},{origin=[0,0],spacing,across,clearance=0,minLength=0}){
  if(!Array.isArray(origin)||origin.length!==2||![...origin,spacing,clearance,minLength].every(Number.isFinite)||
      clearance<0||spacing<=eps||minLength<0)
    throw Error('Invalid roof profile spacing or clearance')
  if(!edges.length)return []
  // Measure x across the sheets and y down the fall in plan. A flat deck
  // needs an explicit laying angle measured from +x towards +z.
  const n=normal.y<0?normal.clone().negate():normal
  const fall=Math.hypot(n.x,n.z)
  if(fall<eps&&!Number.isFinite(across))throw Error('Set across for profiles on a flat roof')
  const c=fall<eps?Math.cos(across):n.z/fall,s=fall<eps?Math.sin(across):-n.x/fall
  const project=([x,,z])=>[c*(x-origin[0])+s*(z-origin[1]),c*(z-origin[1])-s*(x-origin[0])]
  const borders=edges.map(({a,b,cover})=>{
    const [x,y]=project(a),[X,Y]=project(b),length=Math.hypot(X-x,Y-y)
    return {x,y,X,Y,u:(X-x)/length,v:(Y-y)/length,cover,length}
  })
  const stations=borders.flatMap(e=>[e.x,e.X]),rails=[]
  const first=Math.ceil((Math.min(...stations)+eps)/spacing),last=Math.floor((Math.max(...stations)-eps)/spacing)
  if(!Number.isSafeInteger(first)||!Number.isSafeInteger(last))throw Error('Roof profile station out of range')
  for(let j=first;j<=last;j++){
    const t=j*spacing,cuts=[],stops=[]
    for(const edge of borders){
      const {x,y,X,Y}=edge
      if((x<t-eps)!==(X<t-eps))cuts.push(y+(t-x)*(Y-y)/(X-x))
      flashingStop(stops,t-x,edge,clearance)
    }
    cuts.sort((a,b)=>a-b)
    if(cuts.length%2)throw Error('Open roof profile boundary at station '+t)
    stops.sort((a,b)=>a[0]-b[0])
    const point=r=>{
      const x=origin[0]+c*t-s*r,z=origin[1]+s*t+c*r
      return [x,height(x,z),z]
    }
    const add=(a,b)=>{if(b-a>eps&&b-a>=minLength)rails.push([point(a),point(b)])}
    for(let i=0;i<cuts.length;i+=2){
      let start=cuts[i]
      const end=cuts[i+1]
      for(const [a,b] of stops){
        if(a>=end)break
        add(start,a)
        start=Math.max(start,b)
      }
      add(start,end)
    }
  }
  return rails
}

// Plain [x,z] masks cut an unlined hole. A fitting with a plan, apron
// width and upstand height turns the lead up around a shaft or curb.
export function roofPlanes(f,{wings=[],faces=[],openings=[],colour='#686565',flashing,valleyWidth=.368,
    thickness=0,lining='#796952',seams=true,profiles}){
  const planes=[...faces,...wings.flatMap(roofWing)].map(plane)
  if(profiles)for(const p of planes)p.edges=[]
  const edgeDraw=thickness&&mouldings(f,1600),c=stone(colour),lead=reliefColour(flashing??'#858585','lead'),back=reliefColour(lining,'wood')
  const panels=[],joints=[],edges=[],boundary=[],valleys=[]
  const holes=openings.map(mask=>Array.isArray(mask)?{plan:mask,apron:0,upstand:0}:mask)
  for(const [i,p] of planes.entries()){
    let draw
    let parts=[p.plan]
    for(const {plan} of holes)parts=parts.flatMap(poly=>subtractPlan(poly,plan).scraps)
    for(const [j,q] of planes.entries()){
      if(i===j)continue
      const difference=(x,z)=>p.height(x,z)-q.height(x,z)
      parts=parts.flatMap(poly=>{
        const {scraps,overlap}=subtractPlan(poly,q.plan)
        if(!overlap.length)return [poly]
        const deltas=overlap.map(v=>difference(...v))
        if(Math.min(...deltas)>=-eps&&(i<j||Math.max(...deltas)>eps))return [poly]
        if(Math.max(...deltas)<=eps)return scraps
        const [upper]=split(overlap,difference)
        return [...scraps,upper]
      })
    }
    for(const poly of parts){
      if(Math.abs(area(poly))<eps)continue
      const points=poly.map(([x,z])=>[x,p.height(x,z),z])
      // Clockwise in plan, so the slate normals point upwards.
      if(area(poly)>0)points.reverse()
      panels.push(points)
      draw??=roofSheet(f,p.cover??colour)
      for(let k=2;k<points.length;k++)draw(p.colour??c,points[0],points[k-1],points[k])
      if(thickness){
        const under=points.map(([x,y,z])=>[x,y-thickness,z])
        for(let k=2;k<points.length;k++)edgeDraw(back,under[0],under[k],under[k-1])
      }
      for(let k=0;k<points.length;k++)edges.push({a:points[k],b:points[(k+1)%points.length],plane:p})
    }
  }
  matchEdges(edges,(a,b,p,q)=>{
    const dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz)
    const border=cover=>{
      if(!profiles)return
      const edge={a,b,cover}
      p.edges.push(edge)
      if(q)q.edges.push(edge)
    }
    // Positive distance goes inwards from an exposed edge. Project the
    // metal to the two actual slopes instead of assuming a right angle.
    const rail=(plane,d,lift)=>[a,b].map(([x,,z])=>{
      x+=d*dz/length
      z-=d*dx/length
      return [x,plane.height(x,z)+lift,z]
    })
    if(!q){
      if(thickness)edgeDraw(p.colour??c,a,b,[b[0],b[1]-thickness,b[2]],[a[0],a[1]-thickness,a[2]])
      const x=(a[0]+b[0])/2,z=(a[2]+b[2])/2
      const opening=holes.find(({plan})=>plan.some(([u,v],i)=>{
        const [U,V]=plan[(i+1)%plan.length]
        return Math.abs((x-u)*(V-v)-(z-v)*(U-u))<eps&&(x-u)*(x-U)+(z-v)*(z-V)<=eps
      }))
      boundary.push({a,b,opening})
      if(!opening){
        if(f.box&&thickness&&Math.abs(a[1]-b[1])<eps){
          const fall=p.height(x+dz/length,z-dx/length)-a[1]
          laidEaves(f,a,b,fall,covering(p.cover??colour))
        }
        return border(0)
      }
      const {apron=.136,upstand=.123}=opening
      if(!apron&&!upstand)return border(0)
      border(Math.max(apron,.012))
      loft(f,lead,[rail(p,apron,.013),rail(p,.012,.021),
        rail(p,.012,upstand),rail(p,-.015,upstand+.023)],{closed:false,smooth:false,range:640})
      return
    }
    if(p.field!=null&&p.field===q.field)return border(null)
    const [x,,z]=rail(p,1,0)[0],slope=p.height(x,z)-q.height(x,z)
    if(Math.abs(slope)<eps)return border(null)
    const valley=slope>0
    const kind=valley?'valley':Math.abs(a[1]-b[1])<eps?'ridge':'hip'
    if(kind==='ridge')for(const pitch of [p,q])
      if(pitch.plan.every(([x,z])=>pitch.height(x,z)<=a[1]+eps))pitch.crest=a[1]
    const joint={a,b,valley,kind}
    joints.push(joint)
    const showSeam=typeof seams==='function'?seams(joint):seams
    if(!showSeam)return border(0)
    // Turn the lead back at both sides of the channel. An outward hip
    // carries the same ridge covering as the field with a bed on each
    // pitch. Respect a specified flashing and the rolls of a lead deck.
    const finish=roofKind(covering(p.cover??colour))
    const laid=!valley&&!flashing&&(finish==='stone'||finish==='tile')&&
      finish===roofKind(covering(q.cover??colour))
    const v=valleyWidth/2
    const profile=valley?[[v,.007],[v-.003,.038],[v-.02,.012],[0,.009],[.02-v,.012],[.003-v,.038],[-v,.007]]:
      laid?[[.141,-.004],[.14,.038],[.082,.072],[.023,.118],[-.023,.118],[-.082,.072],[-.14,.038],[-.141,-.004]]:
        [[.122,.007],[.056,.026],[.032,.071],[0,.091],[-.032,.071],[-.056,.026],[-.122,.007]]
    border(profile[0][0])
    const rails=profile.map(([d,h])=>rail(d>0?p:q,d,h))
    if(valley&&Math.abs(a[1]-b[1])>eps)valleys.push({rails,p,q})
    else loft(f,laid?p.colour??c:lead,rails,{closed:false,smooth:false,range:1600})
  })
  // Wait for both crests. At a dormer the main pitch continues while
  // the lead on the cheek pitch must stop under its own ridge. Cut the
  // whole strip there, even if a short fragment loses its entire lip.
  for(const {rails,p,q} of valleys){
    const past=(pitch,rail)=>rail.some(([x,,z])=>pitch.height(x,z)>pitch.crest+eps)
    if(!past(p,rails[0])&&!past(q,rails.at(-1))){
      loft(f,lead,rails,{closed:false,smooth:false,range:1600})
      continue
    }
    const draw=edgeDraw||mouldings(f,1600)
    for(let i=1;i<rails.length;i++){
      const pitch=i<rails.length/2?p:q
      const [a,b]=rails[i-1],[c,d]=rails[i]
      const [strip]=split([a,b,d,c],(x,y,z)=>pitch.crest-pitch.height(x,z))
      if(strip.length===4)draw(lead,...strip)
      else for(let j=2;j<strip.length;j++)draw(lead,strip[0],strip[j-1],strip[j])
    }
  }
  const roof={panels,joints,boundary}
  if(profiles)roof.rails=planes.flatMap(p=>profileRails(p,profiles))
  return roof
}

// Cross-section from ridge to eave, expressed as fractions of run and rise.
const slopes={
  mansard:[[0,1],[.76,.72],[1,0]],
  gambrel:[[0,1],[.64,.69],[1,0]],
  sprocket:[[0,1],[.79,.11],[1,0]],
  swept:samples(10,t=>[t,(1-t)**1.62]),
  bell:samples(12,t=>[t,1-Math.sqrt(1-(t-1)**2)]),
  ogee:samples(14,t=>[t,1-3*t*t+2*t**3])
}
export function shapedRoof(f,{style='mansard',width=8,depth=5,y=0,rise=3,
    section=slopes[style],colour='#69686b',hip=style==='mansard'?1.7:0}={}){
  const a=width/2,b=depth/2,c=stone(colour)
  const rows=section.map(([u,v])=>{
    const d=a-hip*(1-u)
    return [[-d,y+v*rise,b*u],[d,y+v*rise,b*u],[d,y+v*rise,-b*u],[-d,y+v*rise,-b*u]]
  })
  const sides=hip?[0,1,2,3]:[0,2]
  for(const j of sides){
    const strip=rows.map(row=>[row[j],row[(j+1)%4]])
    if(section.length>3)loft(f,c,strip,{closed:false,range:1600})
    else for(let i=1;i<strip.length;i++)loft(f,c,strip.slice(i-1,i+1),{closed:false,range:1600})
  }
}

// Gradually lift the same roof courses over the eyebrow, with a real
// daylight opening at the front edge and a flush join at the upper course.
export function eyebrow(f,{width=5,depth=3,rise=2.1,y=0,opening=1.9,lift=.86,colour='#68656a'}={}){
  const grid=patch(f),cover=stone(colour)
  const wave=x=>Math.abs(x)>=opening/2?0:lift*.5*(1+Math.cos(2*Math.PI*x/opening))
  const xs=samples(32,t=>(t-.5)*width)
  grid(cover,samples(9,t=>xs.map(x=>[x,y+rise*t+wave(x)*(1-t)**2,-depth*t])))
  const arc=xs.map(x=>[x,y+wave(x),0])
  sweep(f,stone('#ac9270'),arc,[[-.08,0],[.029,0],[.029,-.054],[-.08,-.054]],{closed:true})
  const lights=xs.filter(x=>Math.abs(x)<opening/2)
  lights.unshift(-opening/2)
  lights.push(opening/2)
  grid(stone('#384b54'),[lights.map(x=>[x,y,-.08]),lights.map(x=>[x,y+wave(x),-.08])])
}
