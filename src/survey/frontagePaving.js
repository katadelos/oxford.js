import {pavingPaint,pavingProfile,pavingColours,flags,kerb,channel,layPaving} from './flagstones.js'
import {Matrix4} from 'three'
import {heightAt,carriagewayHeight} from '../landscape/terrain.js'
import {detailRanges} from '../core/placement.js'
import {recordFlag} from './streetProfile.js'
import {distance,mix} from './pavementPlan.js'

// Small closing pieces on a slope are part of the surface. Keep them
// through the touch detail cut, including sub-divided kerbs and gullies.
const stonePaint=new Map(pavingColours.map(tint=>[tint,{
  memberBand:detailRanges.indexOf(185),finish:{tint,fabric:pavingPaint}
}]))
const profiles={}
for(const part of ['flag','worn','spall','kerb','struck','channel','grating'])profiles[part]=()=>pavingProfile(part)

// Ease down either side of a carriage entry. A continuation through a
// survey station keeps the low edge until the flags actually rise again.
// POX0104141 resolves the return at the Roebuck. Levels are estimated.
function crossing(panels,start,end){
  const a=panels[start],b=panels[end-1],p=a.left.edge,q=b.right.edge
  const left=panels[start-1]?.end===a.start&&!panels[start-1].drop
  const right=panels[end]?.start===b.end&&!panels[end].drop
  const span=Math.max(.001,distance(p,q)),slope=Math.min(.67,span/(left&&right?3:2))
  const y=(a.left.width+b.right.width)/2
  return {start:a.start,end:b.end,at:([x,z],w)=>{
    const u=((x-p[0])*(q[0]-p[0])+(z-p[1])*(q[1]-p[1]))/span
    const down=Math.max(0,Math.min(1,left?u/slope:1,right?(span-u)/slope:1))
    const foot=.09+.012*Math.min(3,w),cart=.034+.056*Math.min(1,w/Math.max(.5,y))
    return foot+(cart-foot)*down
  }}
}

// A cut stone carries its actual four corners through to the renderer.
// Batch cut stones by street block. Ordinary parallel beds can share the
// workshop's compact profile even on a slope or with a skewed joint.
export function pavingStones(paving,index){
  const matrix=new Matrix4(),tiles=new Map()
  const channels=[],ends=new Map(),corners=new Map()
  function* finish(){
    for(const {draw} of corners.values())draw()
    corners.clear()
    for(let i=0;i<channels.length;i++){
      if(i%128===0)yield
      layChannel(channels[i])
    }
    channels.length=0
    ends.clear()
    for(const [key,tile] of tiles){
      layPaving(paving,tile)
      tiles.delete(key)
      yield
    }
  }
  function stone(a,b,c,d,low,high,tint,profile,ramp){
    const x=(a[0]+b[0]+c[0]+d[0])*.25,z=(a[1]+b[1]+c[1]+d[1])*.25
    const surface=tint===channel?carriagewayHeight:heightAt
    const raise=(p,w)=>surface(...p)+(ramp?ramp.at(p,w):w)
    const A=raise(a,low),B=raise(b,low),C=raise(c,high),D=raise(d,high)
    const y=(A+B+C+D)*.25
    const twist=Math.abs(A+C-B-D)
    if(Math.abs(raise([x,z],(low+high)*.5)-y)>.008||twist>.032){
      const l=distance(a,b),w=distance(b,c)
      if(Math.max(l,w)>.18){
        if(l>w){
          const p=mix(a,b,.5),q=mix(d,c,.5)
          stone(a,p,q,d,low,high,tint,profile,ramp);stone(p,b,c,q,low,high,tint,profile,ramp)
        }else{
          const p=mix(a,d,.5),q=mix(b,c,.5),h=(low+high)/2
          stone(a,b,q,p,low,h,tint,profile,ramp);stone(p,q,c,d,h,high,tint,profile,ramp)
        }
        return
      }
    }
    if(twist>.017||Math.abs(a[0]+c[0]-b[0]-d[0])>.009||Math.abs(a[1]+c[1]-b[1]-d[1])>.009){
      const key=Math.floor(x/72)*65536+Math.floor(z/72)
      let tile=tiles.get(key)
      if(!tile)tiles.set(key,tile=[])
      tile.push(a[0],A,a[1],b[0],B,b[1],c[0],C,c[1],d[0],D,d[1],pavingColours.indexOf(tint))
      return
    }
    matrix.set(
      (b[0]+c[0]-a[0]-d[0])/2,0,(d[0]+c[0]-a[0]-b[0])/2,x,
      (B+C-A-D)/2,.16,(D+C-A-B)/2,y-.08,
      (b[1]+c[1]-a[1]-d[1])/2,0,(d[1]+c[1]-a[1]-b[1])/2,z,
      0,0,0,1)
    paving.profileMatrix('paving/'+profile,profiles[profile],matrix,stonePaint.get(tint))
  }

  // The first stone around a return meets the preceding stone on the
  // bisector of the two kerbs, independent of any turns in the shop line.
  function gutter(a,b,span){
    const x=(b[1]-a[1])/span,z=(a[0]-b[0])/span
    function meet([u,v]){
      const key=Math.round(u*1000)+','+Math.round(v*1000)
      const p=ends.get(key)
      if(p&&1+x*p.x+z*p.z>.63&&Math.min(span,p.span)>.32){
        const t=.218/(1+x*p.x+z*p.z)
        ends.delete(key)
        p.join=[u+t*(x+p.x),v+t*(z+p.z)]
        return p
      }
      const end={x,z,span}
      ends.set(key,end)
      return end
    }
    channels.push({a,b,span,x,z,start:meet(a),end:meet(b)})
  }
  function layChannel({a,b,span,x,z,start,end}){
    const mid=t=>mix(a,b,t)
    const outer=([u,v])=>[u+.218*x,v+.218*z]
    const turn=(p,e)=>e.join&&distance(e.join,outer(p))>.005
    const l=turn(a,start)?Math.min(.5,.38/span):0
    const r=turn(b,end)?1-Math.min(.5,.38/span):1
    const lay=(p,q,u,v,grate)=>stone(p,q,v,u,.013,.009,channel,grate?'grating':'channel')
    if(l)lay(start.join,outer(mid(l)),a,mid(l))
    if(r<1)lay(outer(mid(r)),end.join,mid(r),b)
    if(l===r)return
    const count=Math.max(1,Math.round(span*(r-l)/1.14))
    // Catch runoff at a low point on longer made-up stretches. The
    // grate and spacing are inferred, not surveyed street furniture.
    const drains=new Set()
    // Follow each sag, including compound slopes on a long run.
    // A short final bay drains to the preceding gully.
    const bays=span>=16?Math.max(1,Math.round(span/27)):0
    for(let j=0;j<bays;j++){
      let low=Infinity,drain
      for(let i=1+Math.round(count*j/bays);i<Math.round(count*(j+1)/bays)-1;i++){
        const y=carriagewayHeight(...mid(l+(r-l)*(i+.5)/count))
        if(y<low){low=y;drain=i}
      }
      drains.add(drain)
    }
    let p=mid(l)
    for(let i=0;i<count;i++){
      const q=mid(l+(r-l)*(i+1)/count)
      lay(outer(p),outer(q),p,q,drains.has(i))
      p=q
    }
  }

  // The diagnostic survey accepts oriented rectangles. Keep that sampling
  // separate from the exact polygons used for walking and the city archive.
  function survey(a,b,c,d,line,side){
    const span=distance(a,b),u=(b[0]-a[0])/span,v=(b[1]-a[1])/span
    const yaw=Math.atan2(-side*v,side*u)
    const polygon=[a,b,c,d].map(([x,z])=>[(x-a[0])*u+(z-a[1])*v,(z-a[1])*u-(x-a[0])*v])
    const stops=polygon.map(p=>p[0]).sort((x,y)=>x-y)
    for(let j=1;j<stops.length;j++){
      const start=stops[j-1],length=stops[j]-start
      if(length<.001)continue
      let slope=0
      for(let i=0;i<4;i++){
        const [l,p]=polygon[i],[r,q]=polygon[(i+1)%4]
        if((l>start)!==(r>start))slope=Math.max(slope,Math.abs((q-p)/(r-l)))
      }
      const count=Math.ceil(length*Math.min(8,Math.max(1/1.14,slope/.08)))
      for(let i=0;i<count;i++){
        const x=start+length*(i+.5)/count
        let lo=Infinity,hi=-Infinity
        for(let k=0;k<4;k++){
          const [l,p]=polygon[k],[r,q]=polygon[(k+1)%4]
          if((l>x)===(r>x))continue
          const z=p+(x-l)*(q-p)/(r-l)
          lo=Math.min(lo,z);hi=Math.max(hi,z)
        }
        lo=Math.max(.19,lo)
        const z=(lo+hi)/2
        if(hi-lo>.01)recordFlag(a[0]+x*u-z*v,a[1]+x*v+z*u,yaw,length/count,hi-lo,side,line)
      }
    }
  }

  function row(p,q,r,s,bed,back,j,ramp){
    const len=(distance(p,q)+distance(r,s))/2
    if(len<.001)return
    const rim=j===-1,walk=j===0||j===1&&bed<=1.3
    const width=ramp?.67:rim?1.06:1.18
    const offset=!ramp&&j>0&&j%2&&len>1?.5:0
    const count=Math.max(1,Math.round(len/width))
    // Half-foot increments of stock length. Alternate long and short
    // cuts in pairs, breaking the joints again in the following course.
    const seed=Math.floor(13*p[0]+29*p[1])+j*187
    function lot(k){
      let n=Math.imul(seed+k,0x45d9f3b)
      n=Math.imul(n^(n>>>16),0x45d9f3b)
      return (n^(n>>>16))>>>0
    }
    let l=0
    for(let k=0;k<count+offset;k++){
      const batch=lot(k)
      const extra=count<3||ramp||k%2?0:((batch&3)-1)*.1524*count/len
      const u=Math.min(1,(k+1-offset+(k+1-offset<count?extra:0))/count)
      const full=(u-l)*len>.5
      // Outer course takes wheel strikes, the middle the tread of feet.
      // The sheltered end against a jamb remains flush with the threshold.
      const struck=full&&(ramp?k%2===0:batch%17===0)
      const part=rim?(struck?'struck':'kerb'):
        full&&walk&&back-bed>.33?(batch%13===0?'spall':batch%3?'worn':'flag'):'flag'
      const seat=part==='struck'?.003:part==='spall'?.004:part==='worn'?.002:0
      const edge=ramp?bed:.09+.012*Math.min(3,bed)-seat
      const front=ramp?back:.09+.012*Math.min(3,back)
      stone(mix(p,q,l),mix(p,q,u),mix(s,r,u),mix(s,r,l),edge,front,
        rim?kerb:flags[(batch>>>3)%flags.length],part,ramp)
      l=u
    }
  }

  // Two adjacent triangular beds describe the same street corner.
  // Lay it in a single bond, with a square return stone common to both
  // kerbs. Keep each triangular walking panel on its own street.
  function corner(p,q,draw){
    const first=p.width<.012,tip=first?p:q,end=first?q:p
    if(tip.width>=.012||end.width<.55)return draw()
    const key=tip.edge.map(x=>Math.round(500*x)).join(',')
    const other=corners.get(key)
    if(!other){
      corners.set(key,{first,end,draw})
      return
    }
    if(first===other.first||distance(end.front,other.end.front)>.24)return draw()
    const a=tip.edge,{edge:b,front:c}=first?end:other.end,{edge:d,front:e}=first?other.end:end
    const u=distance(a,b),v=distance(a,d)
    if(Math.min(u,v)<.54||Math.abs((b[0]-a[0])*(d[0]-a[0])+(b[1]-a[1])*(d[1]-a[1]))>.48*u*v)return draw()
    corners.delete(key)
    gutter(a,b,u)
    gutter(d,a,v)
    // Retain both measured ends of the back, including small steps in
    // the frontage. The last flag on each side takes up the discrepancy.
    const level={at:([x,z])=>{
      const depth=([X,Z],span)=>Math.abs((X-a[0])*(z-a[1])-(Z-a[1])*(x-a[0]))/span
      return .09+.012*Math.min(3,depth(b,u),depth(d,v))
    }}
    const l=mix(a,b,.19/u),r=mix(a,d,.19/v)
    const m=mix(b,c,.19/distance(b,c)),n=mix(d,e,.19/distance(d,e))
    const side=([x,z])=>(x-r[0])*(m[1]-r[1])-(z-r[1])*(m[0]-r[0])
    const h=mix(l,n,side(l)/(side(l)-side(n)))
    stone(a,l,h,r,0,0,kerb,'kerb',level)
    row(l,b,m,h,0,.19,-1,level)
    row(d,r,h,n,0,.19,-1,level)
    const count=Math.max(1,Math.round((v-.19)/.86))
    for(let j=0;j<count;j++){
      const t=j/count,T=(j+1)/count
      const left=mix(h,n,t),right=mix(m,c,t)
      if(T===1&&distance(c,e)>.003){
        // A skew return leaves a fifth vertex. Let a short closing
        // piece run from the last joint to the step in the frontage.
        const joint=mix(left,right,1-.32/distance(left,right))
        row(left,joint,e,n,.19,v,j,level)
        stone(joint,right,c,e,0,0,flags[2],'flag',level)
      }else row(left,right,mix(m,c,T),mix(h,n,T),.19,v,j,level)
    }
  }

  // Keep the kerb and whole courses running past a jamb. Only the last
  // course is cut back to the case or carried into the shop entrance.
  // Levels, course widths and joint positions are construction estimates.
  function course(panels,start,end,side,ramp){
    const p=side>0?panels[start].left:panels[end-1].right
    const q=side>0?panels[end-1].right:panels[start].left
    const a=p.edge,b=q.edge,span=distance(a,b)
    if(span<.001)return
    if(!ramp&&end===start+1&&(p.width<.012||q.width<.012)){
      return corner(p,q,()=>lay(p,q,a,b,span,panels,start,end,side,ramp))
    }
    lay(p,q,a,b,span,panels,start,end,side,ramp)
  }
  function lay(p,q,a,b,span,panels,start,end,side,ramp){
    const extent=p=>distance(p.edge,p.front)
    const across=({edge,front},w)=>mix(edge,front,Math.min(1,w/Math.max(.0001,distance(edge,front))))
    gutter(a,b,span)
    // Two streets share a diagonal cut at a corner. Locate the end
    // of each course on that diagonal. Fanning all the stones to the
    // apex would taper both kerbs to nothing just where wheels turn.
    const l=extent(p),r=extent(q),depth=Math.max(l,r)
    if(Math.min(l,r)<.25&&depth>.34){
      const left=w=>w>l?mix(p.front,q.front,(w-l)/(r-l)):across(p,w)
      const right=w=>w>r?mix(q.front,p.front,(w-r)/(l-r)):across(q,w)
      const count=Math.max(1,Math.round((depth-.19)/.86))
      let u=a,v=b,bed=0
      for(let j=-1;j<count;j++){
        const h=.19+(depth-.19)*(j+1)/count
        const s=left(h),t=right(h)
        row(u,v,t,s,bed,h,j,ramp)
        u=s;v=t;bed=h
      }
      return
    }
    const A=across(p,.19),B=across(q,.19)
    row(a,b,B,A,0,.19,-1,ramp)
    // Work back one course at a time. Continue full slabs beyond the
    // end of a short return, even where a pier further up this street
    // fills most of the pavement. Cut only the last course to the wall.
    function closing(l,r,U,V,bed,course){
      const d=l.front,c=r.front,depth=(extent(l)+extent(r))/2
      if(extent(l)<=bed&&extent(r)<=bed)return
      const rows=Math.max(1,Math.round((depth-bed)/.97))
      for(let j=0;j<rows;j++){
        const t=j/rows,h=(j+1)/rows
        row(mix(U,d,t),mix(V,c,t),mix(V,c,h),mix(U,d,h),
          bed+t*(depth-bed),bed+h*(depth-bed),course+j,ramp)
      }
    }
    function back(first,last,L,R,bed,course){
      const from=panels[first].start,to=panels[last-1].end
      const at=t=>mix(L,R,side>0?(t-from)/(to-from):(to-t)/(to-from))
      const room=i=>Math.min(extent(panels[i].left),extent(panels[i].right))-bed
      for(let i=first;i<last;){
        let stop=i+1,narrow=room(i)
        if(narrow>1.13)while(stop<last&&room(stop)>1.13){
          narrow=Math.min(narrow,room(stop))
          stop++
        }
        const left=panels[i].left,right=panels[stop-1].right
        const l=side>0?left:right,r=side>0?right:left
        const U=stop-i===last-first?L:at(side>0?panels[i].start:panels[stop-1].end)
        const V=stop-i===last-first?R:at(side>0?panels[stop-1].end:panels[i].start)
        if(narrow<=1.13)closing(l,r,U,V,bed,course)
        else{
          const h=bed+narrow/Math.max(2,Math.round(narrow/.86))
          const C=across(r,h),D=across(l,h)
          row(U,V,C,D,bed,h,course,ramp)
          back(i,stop,D,C,h,course+1)
        }
        i=stop
      }
    }
    back(start,end,A,B,.19,0)
  }
  function run({bed:panels,walk},line,side){
    const ramps=[]
    for(let start=0;start<panels.length;){
      let end=start+1
      while(end<panels.length){
        const l=panels[end-1],r=panels[end]
        if(l.drop!==r.drop||l.end!==r.start||
            l.left.width<.25||l.right.width<.25||r.left.width<.25||r.right.width<.25)break
        end++
      }
      const ramp=panels[start].drop?crossing(panels,start,end):null
      if(ramp)ramps.push(ramp)
      if(paving)course(panels,start,end,side,ramp)
      start=end
    }
    if(index)for(const {left,right,drop,start,end} of walk){
      const {edge:a,front:d}=side>0?left:right,{edge:b,front:c}=side>0?right:left
      const depth=(distance(a,d)+distance(b,c))/2
      const ramp=drop&&ramps.find(r=>r.start<end&&r.end>start)
      // The walking index interpolates across the footway. A short
      // station along each sloping kerb keeps the wheel step under 8 mm.
      const parts=Math.ceil(Math.max(distance(a,b),distance(c,d))/(ramp?.09:8))
      for(let j=0;j<parts;j++){
        const t=j/parts,h=(j+1)/parts,mid=(t+h)/2
        const low=ramp?ramp.at(mix(a,b,mid),0):.09
        const high=ramp?ramp.at(mix(d,c,mid),depth):.09+.012*Math.min(3,depth)
        index.add(...mix(a,b,t),...mix(a,b,h),...mix(d,c,h),...mix(d,c,t),low,high)
      }
      if(recordFlag)survey(a,b,c,d,line,side)
    }
  }
  return {run,finish}
}
