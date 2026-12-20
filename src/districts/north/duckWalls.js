import * as T from 'three'
import {run,face,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {mouldings} from '../../architecture/nearby.js'
import {heightAt} from '../../landscape/terrain.js'
import {world} from '../../survey/southRoads.js'

// WODC Ducklington Conservation Area Character Appraisal, Boundary
// treatments. Rough-racked rubble is one of several local finishes.
// POX0087806 gives the scale of the churchyard wall and its broken top.
// Batter, block sizes and survival of individual stretches are inferred.
const limestone=material('rubble','#b6a68a')
const caps=['#baac90','#b2a389','#cabea0','#a3937e','#c6b499','#c1a785','#d0bfa6','#a59c8b']
  .map(c=>new T.Color(c))

// The continuous bed remains at distance. At close range the exposed
// faces share a batch, with one joint face between adjoining stones.
function rack(s,w,y,slope,random,left,right){
  const quad=mouldings(s,65),count=Math.max(1,Math.round(w/.176))
  let x=-w/2,lean=0,last
  for(let i=1;i<=count;i++){
    const u=i===count?w/2:w*(i/count-.5)+.078*(random()-.5)
    const tip=i===count?0:(random()-.5)*.084
    const colour=caps[Math.floor(random()*caps.length)]
    const h=.144+.092*random(),depth=.169+.033*random()
    const shift=(a,z)=>a+z*(left-(right+left)*(a/w+.5))
    const low=(a,k)=>[shift(a,k*.168),y+slope*a-.045,k*.168]
    const high=(a,k)=>{
      const z=k*(Math.abs(a)===w/2?.184:depth)
      return [shift(a,z),y+slope*a+h+.046*(random()-.5),z]
    }
    const l=high(x+lean,-1),r=high(x+lean,1),L=high(u+tip,-1),R=high(u+tip,1)
    quad(colour,low(x,1),low(u,1),R,r)
    quad(colour,low(u,-1),low(x,-1),l,L)
    quad(colour,l,r,R,L)
    if(last)quad(colour,last[0],last[1],r,l)
    else quad(colour,low(x,-1),low(x,1),r,l)
    if(i===count)quad(colour,low(u,-1),low(u,1),R,L)
    last=[L,R]
    x=u
    lean=tip
  }
}

// Geograph 2768701, Bell entrance: the courses wander along the
// hedge plinth. Carry the beds across the terrain samples and turn
// the exposed ends onto a common mitre at each bend.
function mitre(a,b,c){
  if(!a||!c)return 0
  const angle=Math.atan2(c[1]-b[1],c[0]-b[0])-Math.atan2(b[1]-a[1],b[0]-a[0])
  return Math.max(-1.5,Math.min(1.5,Math.tan(angle/2)))
}

function ledges(s,h,heights,batches,offset,left,right,random){
  const w=s.w,step=w/(heights.length-1),batter=.05/Math.max(.5,h-.13)
  const rows=Math.max(2,Math.round((h-.06)/.142))
  const pitch=(h-.06)/rows
  // Small undulations shared by the courses above and below a bed.
  // Vary both the dip and the thickness without leaving open joints.
  function edge(x,row){
    const u=x/step,i=Math.min(heights.length-2,Math.floor(u))
    const y=heights[i]+(heights[i+1]-heights[i])*(u-i)
    const a=offset+x
    const rake=.018*Math.sin(a*1.3)+.011*Math.sin(a*3.1+row*1.7)
    const drop=row*pitch+(row ? rake+.031*Math.sin(a*1.97+row*2.45) : 0)
    return [y+h-.106-drop,.194+(drop-(h+.32)/2)*batter]
  }
  for(const k of sides){
    function point(a,[y,z],tilt,depth,side,up){
      const end=a===0||a===w
      const d=k*Math.max(.176,z+(end ? .016 : depth+.013*(random()-.5)))
      const m=d*(left-(right+left)*a/w)
      return [a-w/2+m+tilt+side*(end?-.004:.0015),y+up*(.006*random()-.0025),d]
    }
    for(let j=0;j<rows;j++){
      let x=0,skew=0
      let top=edge(0,j),bottom=edge(0,j+1)
      while(x<w){
        const span=.17+.567*random()**1.33
        const u=x+span>w-.14?w:x+span,tip=u===w?0:.092*(random()-.5)
        const nextTop=edge(u,j),nextBottom=edge(u,j+1)
        const l=.011+.012*random(),r=.011+.012*random()
        const colour=caps[Math.floor(random()*caps.length)]
        const a=point(x,bottom,skew,l,1,1),b=point(u,nextBottom,tip,r,-1,1)
        const c=point(u,nextTop,-tip,r,-1,-1),d=point(x,top,-skew,l,1,-1)
        // A broken arris leaves a short oblique face. Most stones
        // still use a single quad, with a slight twist across the bed.
        if(u-x>.28&&random()<.22){
          const h=.16+.23*random(),t=.055+.15*random()
          const e=c.map((v,i)=>v+h*(b[i]-v))
          const g=c.map((v,i)=>v+t*(d[i]-v))
          g[2]-=k*.004
          draw(colour,a.slice(),b,e,g.slice())
          draw(colour,a,g,d)
        }else draw(colour,a,b,c,d)
        x=u
        top=nextTop
        bottom=nextBottom
        skew=tip
      }
    }
  }
  function draw(colour,...p){
    const i=Math.max(0,Math.min(batches.length-1,Math.floor((p[0][0]+w/2)/step)))
    const shift=step*(i+.5)-w/2
    for(const v of p)v[0]-=shift
    batches[i](colour,...p)
  }
}

export function dryWall(points,h=.98){
  let offset=0
  for(let i=1;i<points.length;i++){
    const s=run(...points[i-1],...points[i])
    if(s.w<.01)continue
    s.obstacle(0,0,s.w,.41)
    const ground=x=>heightAt(...world(...s.point(x,0)))-s.datum
    const count=Math.ceil(s.w/4),w=s.w/count
    let seed=Math.round(points[i][0]*911+points[i][1]*673)
    const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
    let a=ground(-s.w/2)
    const heights=[a],batches=[]
    const left=mitre(points[i-2],points[i-1],points[i])
    const right=mitre(points[i-1],points[i],points[i+1])
    for(let j=0;j<count;j++){
      const x=w*(j+.5)-s.w/2,b=ground(x+w/2),slope=(b-a)/w
      const f=face(s,x,0),y=(a+b)/2+h-.13,angle=Math.atan(slope)
      const height=h+.32,length=Math.hypot(w,b-a)+.036
      // Two overlapping leaves lean into one another, thinning from
      // 41 cm at the foot to 31 cm beneath the coping bed.
      for(const k of sides)f.box(0,y-height/2,k*.085,length,height,.218,
        limestone,0,angle,-k*Math.atan(.05/Math.max(.5,h-.13)))
      // Keep the crown behind the upright stones when their
      // close-range mesh leaves the view.
      f.box(0,y+.045,0,length,.151,.314,limestone,0,angle)
      rack(f,w,y,slope,random,j===0?left:0,j===count-1?right:0)
      heights.push(b)
      batches.push(mouldings(f,28))
      a=b
    }
    ledges(s,h,heights,batches,offset,left,right,random)
    offset+=s.w
  }
}
