// A cloth cut on the square. The support is the flat top of the table or
// mattress at y. Allow a separate tuck at either end of a narrow coverlet.
// Drops are measured down the selvedge. Bands are [inset, width, tint]
// from the cut edge in the unpleated cloth, including both returns.
import {reliefColour} from './materials.js'
import {mouldings} from './nearby.js'
import {cap,loft,samples,sweep} from './geometry/surfaces.js'
const {sin,cos,hypot,PI}=Math
export function linen(tint){
  const c=reliefColour(tint)
  c.finishId=24
  return c
}

// Turn at the corner of the support. Keep the fan stations even on the
// first ring, where all the spare length has yet to be let out.
function rim(w,d,r,fn){
  const p=[],a=w/2-r,b=d/2-r
  for(let i=0;i<4;i++){
    const x=i===1||i===2?-a:a,z=i<2?b:-b
    const l=(i%2?b:a)*2,A=i*PI/2
    for(let j=0;j<16;j++){
      const t=j/16,h=A+t*PI/2
      p.push(fn(x,z,r,cos(h),sin(h),i,t,0))
    }
    const n=Math.ceil(l/.033),c=cos(A+PI/2),s=sin(A+PI/2)
    for(let j=0;j<n;j++){
      const u=l*j/n
      p.push(fn(x-u*s,z+u*c,r,c,s,i,1,u))
    }
  }
  return p
}

export function drape(p,{width,depth,y,drop,head=drop,foot=drop,tint,
    thickness=.0024,bands=[],radius=.012}){
  const c=linen(tint),turn=radius+thickness
  if(Math.min(head,foot,drop)<=turn||Math.min(width,depth)<=radius*2)
    throw Error('Cloth cannot turn over this support')
  const cut=rim(width,depth,radius,(x,z,r,a,b,i,t,s)=>{
    const end=i<2?foot:head,even=!(i%2)
    const u=even?t:1-t
    // The untouched corner runs down the bias. Its two free edges
    // enter one fan and leave as two alternating, tapering pleats.
    const along=drop*Math.min(1,2-2*u),across=end*Math.min(1,2*u)
    const length=hypot(along,across)
    const fan=sin(PI*t)**1.2*Math.min(end,drop)
    const span=(i%2?depth:width)-2*r,edge=Math.abs(1-s/(span*.5))
    const ripple=(.055*sin(s*16)+.023*sin(s*33))*length*(1-edge**5)
    const wave=fan*(.166+.154*cos(6*PI*t))+ripple
    return {x,z,r,a,b,length,wave,along,across,end}
  })
  const roll=(q,inset)=>cut.map(({x,z,r,a,b})=>{
    const radius=r+(turn-inset)*sin(q)
    return [x+a*radius,y+thickness-turn+(turn-inset)*cos(q),z+b*radius]
  })
  const hanging=(u,inset)=>cut.map(({x,z,r,a,b,length,wave,along,across,end})=>{
    // Invert the pattern at a measured inset from the hem. The bias
    // is longer than either edge. Turn down the border in proportion
    // on a short tuck so the coloured weft never reaches the top.
    const t=Math.min(along?u*drop/along:1,across?u*end/across:1)
    const flare=wave+.086*length
    const radiusOut=r+turn-inset+t**1.57*flare
    return [x+a*radiusOut,y-radius-(length-turn)*t+.57*flare*flare/length*t*t*t,z+b*radiusOut]
  })
  const front=[...samples(5,t=>roll(t*PI/2,0)),hanging(.24,0),hanging(.5,0)]
  const back=samples(5,t=>roll(t*PI/2,thickness))
  // Put the woven stripe in the mesh itself, across the creases. Both
  // surfaces use the very same stations so a fold cannot pierce the back.
  const marks=[.5,.68,.85,1]
  for(const [d,w] of bands)marks.push(1-d/drop,1-(d+w)/drop)
  const cuts=[...new Set(marks)].sort((a,b)=>a-b)
  const strip=(rows,colour=c)=>loft(p,colour,rows,{range:95})
  strip(front)
  const under=[...back,hanging(.24,thickness),hanging(.5,thickness)]
  for(let i=1;i<cuts.length;i++){
    const a=cuts[i-1],b=cuts[i],hem=(1-(a+b)/2)*drop
    const band=bands.find(([d,w])=>hem>d&&hem<d+w)
    if(a<.5)throw Error('Border wider than half the hanging cloth')
    strip([hanging(a,0),hanging(b,0)],band?linen(band[2]):c)
    under.push(hanging(b,thickness))
  }
  strip([hanging(1,0),hanging(1,thickness*2.1),hanging(.985,thickness*2.43),
    hanging(.951,thickness*2.43),hanging(.948,thickness)])
  strip(under.reverse())
  const draw=mouldings(p,95)
  cap(draw,c,front[0].slice().reverse())
  cap(draw,c,back[0])
}

// Ticking stitched around the stuffed edge. Hold the pad at the seam
// and let each face swell independently from it. Draw the piping
// around the actual path including the small darts in a pillowcase.
export function cushion(p,{width,depth,y,height,tint,radius=.058,pillow=false,piping='#d4c7a9'}){
  const contour=rim(width,depth,radius,(x,z,r,a,b,i,t,s)=>{
    const tuck=pillow?.011*Math.sin(PI*t)**2*(.7+.3*cos(8*PI*t)):0
    return [x+(r-tuck)*a,z+(r-tuck)*b,tuck,pillow?.004*sin(41*s):0]
  })
  const ring=(r,h,pressure=0)=>contour.map(([x,z,t,s])=>
    [x*r,y+h*height+pressure*(s-t),z*r])
  const profile=pillow?[[.19,.001],[.58,.037],[.79,.11],[.91,.234,1],[.986,.429,1],
    [1,.496,1],[.977,.597,1],[.904,.794,-1],[.741,.956,-.65],[.387,.997]]:
    [[.83,.001],[.964,.009],[.991,.036],[1,.085],[.998,.163],[.997,.736],
      [1,.902],[.994,.961],[.979,.999],[.86,1]]
  loft(p,linen(tint),profile.map(v=>ring(...v)).reverse(),{caps:true,range:95})
  const cord=samples(8,t=>[.0031*sin(2*PI*t),.0031*cos(2*PI*t)],true)
  for(const h of pillow?[.496]:[.085,.902])
    sweep(p,linen(piping),ring(1,h,1),cord,{loop:true,closed:true,smooth:true,range:95})
}
