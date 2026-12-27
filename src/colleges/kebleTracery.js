import {archPath} from '../architecture/profiles.js'
import {constructionForm} from '../architecture/forms.js'
import {arc,line,through,combine,regions,sample} from '../architecture/geometry/sketch.js'
import {Color} from 'three'
import {glassFaces} from '../architecture/masonry/deepOpening.js'
import {mouldings} from '../architecture/nearby.js'
import {traceryLayout,piercedTracery,roundel,cuspedHead} from '../architecture/gothic/tracery.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {stone,buff,blue} from './kebleDetail.js'

const dress=new Color(stone),shade=new Color(buff)

// The raised roll runs around the same contour as the rebate. Keep its
// projection small at the cusps so the returning fillets never cross.
export function rim(trace,mouth,scale=1,z=.014){
  const outer=insetContour(mouth,-.043*scale)
  const bead=insetContour(mouth,-.023*scale)
  trace.bevel(shade,outer,z,bead,.058*scale+z)
  trace.bevel(dress,bead,.058*scale+z,mouth,z)
}

// Work from the extrados of each lancet and wheel. The little panes
// left between them inherit the same arcs, even at an uneven spring.
export function spandrels(x,spring,width,rise,heads,eyes,margin=.12){
  return constructionForm('colleges/kebleTracery#keble-spandrel',[x,spring,width,rise,heads,eyes,margin],
    ()=>cutSpandrels(x,spring,width,rise,heads,eyes,margin))
}
function cutSpandrels(x,spring,width,rise,heads,eyes,margin){
  const bottom=Math.min(spring,...heads.map(h=>h[1]))-.09
  const path=points=>[points.map((p,i)=>line(p,points[(i+1)%points.length]))]
  const r=width/2-margin
  let field=path([[x-r,bottom],...archPath(x,spring,r,rise-margin,true,18),[x+r,bottom]])
  for(const [u,y,r,h] of heads){
    const cap=archPath(u,y,r,h,true,12)
    field=combine(field,path([[u-r,bottom-.11],...cap,[u+r,bottom-.11]]),'difference')
  }
  for(const [u,y,r] of eyes)field=combine(field,[[arc([u,y],r,0)]],'difference')
  // Butterfield 1m. Continue both mullions past the small side
  // trefoils. They cradle the big eye, then die into the outer arch.
  if(heads.length===3){
    const pitch=heads[2][0]-x
    for(const k of [-1,1]){
      const cheek=d=>sample([through(
        [x+k*(pitch*.5+d),spring-.02],
        [x+k*(pitch*.606+d),spring+rise*.491],
        [x+k*(pitch*1.05+d),spring+rise*.868])])
      field=combine(field,path([...cheek(.061),...cheek(-.061).reverse()]),'difference')
    }
  }
  // The great wheels stand on splayed ribs. The high east wheel
  // bears on the outer circles of the tier below it.
  if(heads.length>=4)for(const [u,y,r] of eyes){
    const high=heads.length===7&&y>spring+rise*.5
    const seats=high?eyes.slice(0,3):heads.map(([x,v,,h])=>[x,v+.69*h])
    for(const k of [-1,1]){
      const seat=seats.filter(([x])=>(x-u)*k>.05).sort(([a],[b])=>Math.abs(a-u)-Math.abs(b-u))[0]
      if(!seat)continue
      const [a,b]=seat,start=u+k*.49*r,end=y-.29*r
      const t=.059/Math.hypot(a-start,b-end),dx=t*(b-end),dy=t*(start-a)
      // The rib springs almost upright before turning into the eye.
      const edge=d=>sample([through([start+d*dx,end+d*dy],
        [start*.29+a*.71+d*dx,end*.5+b*.5+d*dy],[a+d*dx,b+d*dy])])
      field=combine(field,path([...edge(1),...edge(-1).reverse()]),'difference')
    }
  }
  // Omit isolated slivers too small to take a lead came.
  return regions(field).filter(p=>!p.holes.length).map(p=>sample(p.outline)).filter(points=>{
    let area=0
    for(const [i,[x,y]] of points.entries()){
      const [u,v]=points.at(i-1)
      area+=u*y-x*v
    }
    return Math.abs(area)>.012
  })
}

// Landow 4d: five heads on one springing line, two small wheels
// flanking a larger one. The Pusey stair (3e) divides into two pairs.
// Sizes of the small lobes and the east-end repetition are inferred.
function greatHead(width,height,rise,n){
  const pitch=(width-.14)/n,r=(pitch-.144)/2
  const holes=[],heads=[],eyes=[]
  const eye=(x,y,radius,foils)=>{
    eyes.push([x,y,radius+.105])
    holes.push({mouth:roundel(x,y,radius,foils),maxBevel:.027})
  }
  const spring=height-rise
  for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*pitch
    const top=spring+(n===5?-.16:.08)
    heads.push([x,top-r*1.06,r+.126,r*1.06+.142])
    holes.push({mouth:[[x-r,.135],...cuspedHead(x,top-r*1.06,r,r*1.06,3),[x+r,.135]],maxBevel:.026})
  }
  if(n===5){
    eye(0,spring+1.76,1.13,8)
    for(const k of [-1,1])eye(k*2.17,spring+.78,.741,6)
  }else{
    for(const k of [-1,1])eye(k*pitch,spring+.61,.438,4)
    eye(0,spring+1.26,.565,5)
  }
  for(const mouth of spandrels(0,spring,width,rise,heads,eyes,.154))
    holes.push({mouth,maxBevel:0})
  return {width,height,rise,spring,holes}
}

// Blind stone medallions have a cut front and a recessed dark bed.
export function medallion(f,x,y,z,r,phase=Math.PI/2){
  const trace=stoneTrace(mouldings(f,390))
  const edge=roundel(x,y,r),hole=roundel(x,y,r*.73,4,phase)
  trace.plane(dress,z,edge,[hole])
  trace.bevel(shade,edge,z,edge,z-.105)
  const bed=insetContour(hole,r*.061)
  trace.bevel(shade,hole,z,bed,z-.067)
  trace.plane(new Color(blue),z-.067,bed)
  rim(trace,hole,r*2,z)
}

// Carry the heads across each complete facet, including the stile
// between the last light and the mitre of the return.
export function bayHead(frontWidth,count){
  return {height:.31,recess:.109,draw(f,x,y,width,h,span,recess){
    const n=span===frontWidth?count:2,step=(width+.108)/n
    const border=[[-span/2,y],[-span/2,y+h],[span/2,y+h],[span/2,y]]
    const mouths=Array.from({length:n},(_,i)=>cuspedHead(x+(i-(n-1)/2)*step,y,(step-.108)/2,.25))
    const draw=mouldings(f,550),trace=stoneTrace(draw)
    const panes=stoneTrace(glassFaces(f,551))
    // Open-bottomed cusps are part of the perimeter.
    trace.plane(dress,.002,[...border,...mouths.flat().reverse()])
    for(const mouth of mouths){
      for(let j=1;j<mouth.length;j++){
        const a=mouth[j-1],b=mouth[j]
        draw(shade,[...a,.002],[...b,.002],[...b,-recess],[...a,-recess])
      }
      panes.plane(new Color('#42505a'),-recess,mouth)
    }
  }}
}

function cutworkLayout(spec){
  const {width,height,rise,design,lights}=spec
  const layout=design?traceryLayout(spec):greatHead(width,height,rise,lights)
  if(design?.tiers){
    const {radius,y}=design.tiers.at(-1).roundel
    const heads=[]
    for(const {mouth} of layout.holes.slice(0,-1)){
      const top=Math.max(...mouth.map(p=>p[1]))
      if(top<height-1.21*rise)continue
      const xs=mouth.map(p=>p[0]),left=Math.min(...xs),right=Math.max(...xs)
      heads.push([(left+right)/2,mouth[0][1],(right-left)/2+.091,top-mouth[0][1]+.092])
    }
    for(const mouth of spandrels(0,height-rise,width,rise,heads,[[0,y,radius+.074]],spec.jamb))
      layout.holes.push({mouth,maxBevel:0})
  }
  return layout
}

export function cutwork(order,f,spec){
  const {x=0,sill,width,height,rise,id,design,bars=0,lights=design?.lights?.length??1}=spec
  f.opening({id,x,y:sill+height/2,width,height,lights,rise,bars,kind:'tracery',pattern:design},(_,wall)=>{
    const pattern={width,height,rise,design,lights,jamb:spec.jamb,mullion:spec.mullion,rail:spec.rail,pitch:spec.pitch}
    order.repeat(f,x,sill,0,['cutwork',pattern],g=>{
      // Cut every opening on its host, but solve each local plate only once.
      const layout=cutworkLayout(pattern)
      piercedTracery(g,layout,{stone,trim:buff,wall,pitch:pattern.pitch??.238,bevel:.024})
      const trace=stoneTrace(mouldings(g,420))
      for(const hole of layout.holes)if(hole.maxBevel)rim(trace,hole.mouth,design?.tiers ? .64 : .82,.016)
    },undefined,{stone,trim:buff,wall})
  })
}

export function window(order,f,{id,x,sill,width,height,lights,rise,bars=0}){
  if(lights>=4&&rise>2)return cutwork(order,f,{id,x,sill,width,height,lights,rise,bars})
  // Transoms belong to the shafts. Only the final tier takes a cusp.
  const cusp={rise:Math.min(.46,width/lights*.48),cusps:3}
  const twin=lights===2&&rise>.78
  const head=twin?height-rise*.73:height
  const tiers=Array.from({length:bars},(_,i)=>({head:head*(i+1)/(bars+1)}))
  const light=bars?{tiers:[...tiers,cusp]}:cusp
  const group={lights:Array(lights).fill(light)}
  const design=twin?{tiers:[
    {...group,head,arch:.41*rise},
    {roundel:{radius:rise*.242,foils:4,y:height-rise*.39}}
  ]}:group
  const spec={id,x,sill,width,height,rise,design,bars,jamb:.084,mullion:.104,rail:.098,pitch:.238}
  if(rise>.78)cutwork(order,f,{...spec,lights})
  else order.window(f,spec)
}
