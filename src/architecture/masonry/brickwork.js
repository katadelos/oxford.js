import {Color} from 'three'
import {facingDepth} from '../../core/facade.js'
import {mouldings,repeatRelief} from '../nearby.js'

// Inset the joint bed into the cut leaf. The brick arrises lie exactly
// on z=0, including at the ends of the skewbacks. Never lay a second
// brick shader across the gauged joints.
const gauge=.076,halfBrick=.114
function insert(f,positions,width,height,mortar,draw){
  if(!positions.length)return
  for(const {x,y} of positions){
    if(f.cut(x,y+height/2,width,height)>=0)throw Error('Brickwork outside the cut wall')
    f.box(x,y+height/2,-(facingDepth+.005)/2,width,height,facingDepth-.005,mortar)
  }
  if(positions.length>1)repeatRelief(f,positions,g=>draw(mouldings(g,1600)))
  else{
    const {x,y}=positions[0],quad=mouldings(f,1600)
    draw((colour,...points)=>quad(colour,...points.map(([u,v])=>[u+x,v+y,0])))
  }
}

// Patterns read upwards from the bottom bed. Uppercase letters stand
// for stretchers, lowercase for headers. Repeat to the clipped end of
// the panel. Mirror the bond at the opposite jamb, not the host frame.
export function brickPanel(f,{width,rows,pattern,palette,positions,mirror=false,joint=.009,surface=false}){
  const colours=new Map(Object.entries(palette).map(([key,tint])=>[key,new Color(tint)]))
  if(!pattern.length||pattern.some(row=>!row.length||[...row].some(c=>!colours.has(c.toLowerCase()))))
    throw Error('Unknown or empty brick pattern')
  const d=joint/2,sign=mirror?-1:1
  function draw(quad){
    for(let j=0;j<rows;j++){
      const row=pattern[j%pattern.length],bottom=j*gauge+d,top=(j+1)*gauge-d
      let start=0
      for(let i=0;start<width;i++){
        const token=row[i%row.length],key=token.toLowerCase()
        const end=Math.min(width,start+(key===token?1:2)*halfBrick)
        if(end-start>joint){
          const a=sign*(start+d-width/2),b=sign*(end-d-width/2)
          quad(colours.get(key),[a,bottom,0],[b,bottom,0],[b,top,0],[a,top,0])
        }
        start=end
      }
    }
  }
  // A faceted bay already supplies its own continuous mortar bed.
  if(surface){
    const quad=mouldings(f)
    for(const {x,y} of positions)draw((c,...points)=>quad(c,...points.map(([u,v])=>[x+u,y+v,.004])))
  }else insert(f,positions,width,rows*gauge,'#978673',draw)
}

// Flat arch in rubbed brick. The width is the clear opening. Equal
// divisions on both beds give every joint the same vanishing point
// below the soffit. An odd count leaves one vertical central key.
export function flatArch(f,{width,positions,field,brick,bearing=.046,splay=.115,rows=3,joint=.008,camber=0}){
  const foot=width/2+bearing,head=foot+splay,height=rows*gauge
  const count=2*Math.round(foot/gauge)+1
  const clay=new Color(brick),shade=clay.clone().multiplyScalar(.83),wall=new Color(field)
  insert(f,positions,2*head,height+camber,'#ac967d',quad=>{
    const point=(u,h)=>[u*(foot+splay*h/height),h+camber*(1-u*u),0]
    // Leave the sash square. The bed and the crown follow the same
    // shallow camber, with cut field bricks against the next course.
    if(camber)for(let i=0;i<count;i++){
      const a=2*i/count-1,b=2*(i+1)/count-1
      quad(wall,[a*foot,0,0],[b*foot,0,0],point(b,0),point(a,0))
      quad(wall,point(a,height),point(b,height),[b*head,height+camber,0],[a*head,height+camber,0])
    }
    const gap=joint/(2*foot)
    for(let i=0;i<count;i++){
      const a=2*i/count-1+gap,b=2*(i+1)/count-1-gap
      quad(i%3===1?shade:clay,point(a,0),point(b,0),point(b,height-joint),point(a,height-joint))
    }
    for(const k of [-1,1])for(let j=0;j<rows;j++){
      const low=j*gauge,high=low+gauge-joint
      quad(wall,[k*head,low,0],point(k,low),point(k,high),[k*head,high,0])
    }
  })
}
