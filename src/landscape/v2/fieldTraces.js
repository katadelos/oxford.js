import {spatialIndex} from '../../core/spatial.js'

// The banks of the Barnard Gate turnpike (OS SP36–42 09/10) are separate
// strokes between survey stations. Carry the thorn round each bend but
// never bridge a break at a drive or choose a fork.
const key=(line,i=0)=>Math.round(line[i]*1000)+65536000*Math.round(line[i+1]*1000)
function chains(lines){
  const ends=new Map(),used=new Set()
  for(const line of lines)for(const i of [0,line.length-2]){
    const k=key(line,i),other=ends.get(k)
    ends.set(k,other===undefined?[line]:other?.length===1?[other[0],line]:null)
  }
  return function join(line){
    if(used.has(line))return
    used.add(line)
    let path=line
    for(const front of [false,true])for(;;){
      const k=key(path,front?0:path.length-2),pair=ends.get(k)
      if(pair?.length!==2)break
      const next=used.has(pair[0])?pair[1]:pair[0]
      if(used.has(next))break
      const step=key(next,0)===k?2:-2,start=step>0?0:next.length-2
      if(key(path,front?2:path.length-4)===key(next,start+step))break
      if(path===line)path=line.slice()
      for(let j=start+step;j>=0&&j<next.length;j+=step){
        if(front)path.unshift(next[j],next[j+1])
        else path.push(next[j],next[j+1])
      }
      used.add(next)
    }
    return path
  }
}

// prepare_fields.py gives Oxford a single owner per ink line. The Vale
// and Windrush instead trace both parcel interiors. At 2.93 and 3.42 m
// per pixel these opposing contours peak 6–8 m apart. Give hand traces
// first refusal, retain oblique returns and never suppress a second hand
// bank at this coarse tolerance.
function ownership(available){
  const edges=spatialIndex(64)
  function remember(a,b,x,z,sheet,gap=false){
    const length=Math.hypot(x-a,z-b)
    if(!length)return
    edges.add({a,b,c:(x-a)/length,s:(z-b)/length,length,sheet,gap},
      Math.min(a,x)-11,Math.min(b,z)-11,Math.max(a,x)+11,Math.max(b,z)+11)
  }
  function owner(a,b,c,s,sheet){
    const near=edges.at(a,b)
    if(!near)return
    for(const e of near){
      if(!sheet.auto&&(e.gap||e.sheet.reserve)||Math.abs(c*e.c+s*e.s)<.94)continue
      const x=a-e.a,z=b-e.b,t=x*e.c+z*e.s
      if(t<0||t>e.length)continue
      const tolerance=!sheet.auto?1.5:!e.sheet.auto?9:sheet.rings?11:2.5
      const offset=z*e.c-x*e.s
      if(Math.abs(offset)>=tolerance)continue
      // A lane or brook between two close parallel lines still has two
      // banks. Do not collapse the far bank across a protected channel.
      if(Math.abs(offset)>4&&!available(a+offset*e.s*.5,b-offset*e.c*.5,sheet))continue
      return e
    }
  }
  // Where two eroded contours shared a side, bring each return out to
  // the surviving bank. A return must point towards its joint already,
  // and have clear ground right across the missing few metres.
  function corner(points,i,j,sheet){
    const [a,b]=points[i],[x,z]=points[j],c=a-x,s=b-z
    let best=11,join
    for(const e of edges.at(a,b)??[]){
      const t=(a-e.a)*e.c+(b-e.b)*e.s
      if(t<0||t>e.length)continue
      const u=e.a+t*e.c,v=e.b+t*e.s,d=Math.hypot(u-a,v-b)
      if(d>=best||d>(!e.sheet.auto?9:sheet.rings?11:2.5))continue
      if((u-a)*c+(v-b)*s<.8*d*Math.hypot(c,s))continue
      best=d
      join=e.gap?null:[u,v]
    }
    if(!join||best<.2)return
    const n=Math.ceil(best/1.5)
    for(let k=1;k<=n;k++){
      if(!available(a+(join[0]-a)*k/n,b+(join[1]-b)*k/n,sheet))return
    }
    if(i)points.push(join)
    else points.unshift(join)
  }
  return {remember,owner,corner}
}

// A hand-drawn drive can disappear into the continuous, lower resolution
// parcel edge. Reserve a break for later sheets when two loose ends point
// at each other across it. No new boundary is drawn here.
function reserveGates(sheet,remember,gates){
  const ends=spatialIndex(64)
  for(const line of sheet.lines)for(const i of [0,line.length-2]){
    const j=i?i-2:2,a=line[i],b=line[i+1],x=a-line[j],z=b-line[j+1],d=Math.hypot(x,z)
    if(!d||key(line,0)===key(line,line.length-2))continue
    const c=x/d,s=z/d
    for(const end of ends.at(a,b)??[]){
      const u=end.a-a,v=end.b-b,r=Math.hypot(u,v)
      if(r>=2&&r<45&&u*c+v*s>.97*r&&u*end.c+v*end.s<-.97*r){
        remember(a,b,end.a,end.b,sheet,true)
        // Mark just plausible field-gate cheeks, not entire forecourts.
        if(r<=8){
          gates.add(key(line,i))
          gates.add(key([end.a,end.b]))
        }
      }
    }
    ends.add({a,b,c,s},a-45,b-45,a+45,b+45)
  }
}

// Probe the full path including every corner. Only transitions at roads,
// rail cuttings, channels and reserved plots need sub-metre sampling.
function clipped(path,sheet,available,owner,near){
  const runs=[]
  let run
  function point(a,b){
    if(!run)runs.push(run=[])
    const p=run.at(-1)
    if(!p||Math.abs(p[0]-a)+Math.abs(p[1]-b)>.0001)run.push([a,b])
  }
  let free=available(path[0],path[1],sheet)
  let enclosed=sheet.auto&&free&&key(path,0)===key(path,path.length-2)
  for(let i=2;i<path.length;i+=2){
    const a=path[i-2],b=path[i-1],x=path[i]-a,z=path[i+1]-b,d=Math.hypot(x,z)
    if(!d)continue
    const c=x/d,s=z/d,n=8*Math.ceil(d/4)
    function visible(t){
      const u=a+t*x,v=b+t*z
      return available(u,v,sheet)&&!owner(u,v,c,s,sheet)
    }
    let edge=free&&owner(a,b,c,s,sheet)
    if(edge?.gap)enclosed=false
    let open=free&&!edge
    if(open)point(a,b)
    else run=null
    for(let j=0;j<n;){
      const previous=j
      j=Math.min(n,j+(near?.(a+x*j/n,b+z*j/n)?1:8))
      const u=j===n?path[i]:a+x*j/n,v=j===n?path[i+1]:b+z*j/n
      free=available(u,v,sheet)
      edge=free&&owner(u,v,c,s,sheet)
      if(!free||edge?.gap)enclosed=false
      const next=free&&!edge
      if(next!==open){
        let lo=previous/n,hi=j/n
        while((hi-lo)*d>.55){
          const mid=(lo+hi)/2
          if(visible(mid)===open)lo=mid
          else hi=mid
        }
        const t=open?lo:hi
        point(a+t*x,b+t*z)
        if(open)run=null
        open=next
      }
    }
    if(open)point(path[i],path[i+1])
  }
  if(runs.length>1&&run&&run.at(-1)[0]===runs[0][0][0]&&run.at(-1)[1]===runs[0][0][1]){
    run.push(...runs.shift().slice(1))
  }
  return {runs,enclosed}
}

// Ink extraction closes small gaps. Where an entire contour survives
// (possibly shared), infer a cart-width opening near the corner of a long
// straight side. Reserve it so the adjoining field cannot fill it.
function cartEntry(runs,sheet,remember,gates){
  let best=40,k,points
  for(const run of runs)for(let i=1;i<run.length;i++){
    const d=Math.hypot(run[i][0]-run[i-1][0],run[i][1]-run[i-1][1])
    if(d>best){best=d;k=i;points=run}
  }
  if(!k)return
  const [u,v]=points[k-1],[p,q]=points[k]
  const at=d=>[u+(p-u)*d/best,v+(q-v)*d/best]
  const setback=Math.min(15,5+best*.05)
  const from=at(setback),to=at(setback+4)
  remember(...from,...to,sheet,true)
  gates.add(key(from))
  gates.add(key(to))
  const [a,b]=points[0],[x,z]=points.at(-1)
  const rest=points.splice(k)
  if(a===x&&b===z)points.splice(0,1,to,...rest)
  else runs.push([to,...rest])
  points.push(from)
}

// Keep cell batches local. Share stations and source identity across a
// split. Snap a splice to a nearby corner instead of stretching a single
// stool over the few centimetres between them. Pass the undivided
// margin once for tree recruitment, before splitting the thorn.
function dispatch(points,sheet,line,accept,remember,gates){
  let length=0
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[x,z]=points[i]
    length+=Math.hypot(x-a,z-b)
  }
  if(length<2)return
  const count=Math.ceil(length/500),step=length/count,snap=Math.min(.45,(500-step)/2)
  let part=[points[0]],total=0,start=0,k=1,gateStart=gates.has(key(points[0]))
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[x,z]=points[i],d=Math.hypot(x-a,z-b)
    remember(a,b,x,z,sheet)
    while(k<count&&k*step<total+d-snap){
      const station=k*step-total<=snap?total:k*step
      const t=(station-total)/d
      if(t>0)part.push([a+(x-a)*t,b+(z-b)*t])
      accept(part,sheet,line,station-start,gateStart,false,k===1?points:null)
      part=[part.at(-1)]
      start=station
      gateStart=false
      k++
    }
    total+=d
    part.push(points[i])
  }
  accept(part,sheet,line,total-start,gateStart,gates.has(key(part.at(-1))),k===1?points:null)
}

export function* fieldTraces(sheets,available,accept,near){
  const {remember,owner,corner}=ownership(available)
  let work=0
  for(const sheet of sheets){
    const gates=new Set()
    if(!sheet.auto)reserveGates(sheet,remember,gates)
    if(sheet.reserve){
      for(const line of sheet.lines)for(let i=2;i<line.length;i+=2)
        remember(line[i-2],line[i-1],line[i],line[i+1],sheet)
      continue
    }
    const join=sheet.auto?null:chains(sheet.lines)
    for(const line of sheet.lines){
      const path=join?join(line):line
      if(!path)continue
      const {runs,enclosed}=clipped(path,sheet,available,owner,near)
      if(sheet.rings)for(const points of runs){
        const end=points.length-1
        if(end<=0||points[0][0]===points[end][0]&&points[0][1]===points[end][1])continue
        corner(points,end,end-1,sheet)
        corner(points,0,1,sheet)
      }
      if(enclosed)cartEntry(runs,sheet,remember,gates)
      for(const points of runs)dispatch(points,sheet,line,accept,remember,gates)
      work+=path.length
      if(work>=144){work=0;yield}
    }
  }
}
