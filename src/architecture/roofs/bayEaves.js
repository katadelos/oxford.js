import {retain} from '../../core/placement.js'
import {material,reliefColour} from '../materials.js'
import {mouldings} from '../nearby.js'
import {stockSection} from '../geometry/stock.js'
import {sweep} from '../geometry/surfaces.js'

// The backing and individual slates use the grain of a cut piece.
// Their own covering supplies the courses and the projecting tails.
export const bayDeck=material('cutSlate','#36373c')
const lead=reliefColour('#777982','lead'),iron=material('iron','#393838')
const rolls=[[-.095,-.008],[-.082,.001],[-.021,.027],[-.018,.043],
  [-.013,.053],[0,.057],[.013,.053],[.018,.043],[.021,.027],[.082,.001],[.095,-.008]]
const grey=['#444850','#4c5057','#434750','#474a52'].map(t=>reliefColour(t,'cutSlate'))
const tail=reliefColour('#36373c','cutSlate')
const mix=(a,b,t)=>a.map((x,i)=>x+t*(b[i]-x))

// Lay a half bond up each pitch. The cut at a hip moves over at
// every course. Project its two ends to the same height as the front
// pitch and fold the hip cover over the cut edges on both pitches.
function slates(draw,left,right,a,b,rows,start,end){
  const pitch=.192,span=Math.hypot(right[0]-left[0],right[2]-left[2])
  for(let row=0;row<rows;row++){
    const course=(t,h)=>{
      const l=t?mix(left,a,t):[...start],r=t?mix(right,b,t):[...end]
      l[1]+=h
      r[1]+=h
      return (d,lo,hi)=>{
        const factor=1-t+t*Math.hypot(a[0]-b[0],a[2]-b[2])/span
        const u=factor?(d-(1-factor)*.5)/factor:.5
        return mix(l,r,Math.min(hi,Math.max(lo,u)))
      }
    }
    const foot=course(row/rows,.014),heel=course(row/rows,.004),head=course((row+1)/rows,.006)
    for(let j=0;j*pitch<span+pitch*.5;j++){
      const start=pitch*(j-.5*(row%2))
      const u=(start+.002)/span,v=(start+pitch-.002)/span
      const l=foot(u,0,1),r=foot(v,0,1)
      if(Math.hypot(l[0]-r[0],l[2]-r[2])<.001)continue
      const h=head(u,0,1),k=head(v,0,1)
      if(Math.hypot(h[0]-k[0],h[2]-k[2])<.001)draw(grey[(row+3*j)%4],l,r,h)
      else draw(grey[(row+3*j)%4],l,r,k,h)
      draw(tail,l,heel(u,0,1),heel(v,0,1),r)
    }
  }
}

const ironClip=stockSection('bay-gutter-bracket',[
  [-.5,.5],[-.5,.124],[-.21,.124],[-.132,-.228],[.03,-.442],
  [.194,-.5],[.372,-.383],[.5,-.11],[.5,.339],[.436,.339],
  [.436,-.08],[.343,-.296],[.189,-.41],[.053,-.365],[-.075,-.144],[-.124,.5]
])(iron)
function bayGutter(f,bay,lip,out){
  // Intersect the trough with both cheeks along the arrises. Return
  // each end to the front wall, leaving the throat open to take water.
  const path=bay.rail(lip,out+.049)
  sweep(f,iron,path,[[-.055,0],[-.055,-.026],[-.048,-.053],[-.026,-.074],
    [0,-.08],[.026,-.074],[.048,-.053],[.055,-.026],[.055,0],[.065,0],
    [.066,-.015],[.061,-.02],[.061,-.03],[.054,-.057],[.03,-.081],
    [0,-.088],[-.03,-.081],[-.054,-.057],[-.061,-.03],[-.061,0]],
    {closed:true,caps:true,range:380})
  for(const {plane,width} of bay.facets){
    const p=retain(plane,'bay-gutter'),n=Math.ceil(width/.72)
    for(let i=0;i<n;i++)
      p.box(width*((i+.5)/n-.5),lip-.054,out+.012,.032,.09,.206,ironClip)
  }
}

// Fold the apron onto the plane of each pitch. A uniform sweep on the
// sloping wall line cuts through each successive slate. Instead use the
// three eaves and the two hips to find the bed at the outer edge of the
// lead. The chases in the wall follow the brick beds.
function abutment(draw,wall,edge,step){
  const point=(i,t,lift)=>{
    const [x,y,z]=mix(wall[i],edge[i],t)
    return [x,y+lift,z]
  }
  for(let i=0;i<wall.length-1;i++){
    const a=point(i,.005,.022),b=point(i+1,.005,.022)
    const c=point(i+1,.101,.016),d=point(i,.101,.016)
    draw(lead,a,b,c,d)
    draw(lead,d,c,point(i+1,.101,.008),point(i,.101,.008))
    const n=Math.max(1,Math.ceil(Math.abs(a[1]-b[1])/step))
    for(let j=0;j<n;j++){
      const l=mix(a,b,j/n),r=mix(a,b,(j+1)/n)
      const h=Math.max(l[1],r[1])+.073
      const upper=p=>[p[0],h,p[2]],chase=p=>[p[0],h+.004,-.005]
      draw(lead,l,r,upper(r),upper(l))
      draw(lead,upper(l),upper(r),chase(r),chase(l))
      const end=l[1]<r[1]?l:r
      draw(lead,end,upper(end),chase(end))
    }
  }
}

// Use this in a cantedBay compose callback with the same roof spec.
// The eaves path is also the edge of the slates and the gutter backing.
export function bayEaves(f,bay,{y,out,ridge}){
  const [l,a,b,r]=bay.rail(y,out),[A,B]=ridge
  const draw=mouldings(f,380)
  const rows=Math.max(2,Math.round(Math.hypot(a[2],A[1]-y)/.171))
  // Carry the bottom course past the timber and into the open gutter.
  // Intersect its displaced edges at the two hips, including the rolls.
  const edge=bay.rail(y-.016,out+.034)
  slates(draw,l,a,A,A,rows,edge[0],edge[1])
  slates(draw,a,b,A,B,rows,edge[1],edge[2])
  slates(draw,b,r,B,B,rows,edge[2],edge[3])
  for(const [p,q] of [[edge[1],A],[edge[2],B]]){
    const path=[p,q].map(([x,h,z])=>[x,h+.003,z])
    sweep(f,lead,path,rolls,{range:380})
  }
  abutment(draw,[l,A,B,r],[a,a,b,b],.076)
  bayGutter(f,bay,y-.018,out)
}

// Feed both neighbouring bay gutters into the same casting on the
// party wall. Span is the distance between the masonry abutments.
export function bayOutlet(f,x,y,span){
  const p=retain(f,'bay-outlet')
  p.cyl(x,y-.086,.111,.078,.052,.121,iron,12)
  p.cyl(x,y-.024,.111,.084,.084,.023,iron,12)
  p.cyl(x,y-.062,.111,.041,.041,span,iron,12,Math.PI/2)
}
