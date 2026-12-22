// June 2015, 852.25/118.08, 844.69/121.18 and 862.30/118.20.
// POX0108520–22 show the glazing before conversion. The two flowing
// heads have different branches. The later chapel is perpendicular.
// Coloured borders and roundels suggest the glass; the subjects are unknown.
import {Color} from 'three'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {wallOpening,openingContour,glassFaces} from '../architecture/masonry/deepOpening.js'
import {leadedLight,diamondQuarries} from '../architecture/craft/leaded.js'
import {section} from '../architecture/profiles.js'
import {sill} from '../architecture/classical/portico.js'
import {samples} from '../architecture/geometry/surfaces.js'
import {face,sides} from '../architecture/range.js'

const wall=new Color('#b19978'),dress=new Color('#ccb894'),shade=new Color('#947c5e')
const pane=['#7d909b','#998c76','#778696'].map(c=>new Color(c))
const iron='#39352e',pi=Math.PI

function cusp(x,b,h,r,rise){
  const edge=k=>[[1,0],[.986,.23],[.91,.391],[.83,.49],[.613,.487],[.66,.615],
    [.54,.746],[.296,.869],[0,1]].map(([u,v])=>[x+k*r*u,h-rise+rise*v])
  return [[x-r,b],...edge(-1),...edge(1).reverse().slice(1),[x+r,b]]
}
function quatrefoil(x,y,w,h,n){
  return samples(8*n,t=>{
    const a=t*2*pi,r=.86+.14*Math.cos(n*(a-pi/2))
    return [x+w*r*Math.cos(a),y+h*r*Math.sin(a)]
  },true)
}
// Curved lozenges between the branching mullions. Controls start at
// the lower cusp and close on the same stone neck below the top eye.
function flame(x,y,w,h,lean){
  return samples(24,t=>{
    const a=t*2*pi,v=-Math.cos(a),u=Math.sin(a)
    return [x+w*u*(.76+.24*Math.abs(u))+lean*(v+.33*(1-v*v)),y+h*v]
  },true)
}
function lights(r,b,t,rise,pattern){
  const shoulder=t-rise,step=2*r/3
  const square=pattern==='square',panel=pattern==='panel'
  const low=shoulder-(square?.091:panel?.34:.21)
  const paths=[-1,0,1].map(i=>cusp(i*step,b,low+(!i&&!square?.135:0),step/2-.057,step*.73))
  if(square)return paths
  if(panel){
    for(const k of sides){
      paths.push(cusp(k*step*.49,low+.165,shoulder+rise*.677,step*.172,.205))
      paths.push(cusp(k*step,low+.089,shoulder+rise*.338,step*.172,.156))
    }
    paths.push(quatrefoil(0,shoulder+rise*.686,r*.175,rise*.144,4))
  }else{
    const fork=pattern==='fork'
    for(const k of sides){
      paths.push(flame(k*r*.689,shoulder+rise*.098,r*.164,rise*.159,-k*r*.104))
      paths.push(flame(k*r*.276,shoulder+rise*.348,r*.212,rise*.186,k*r*(fork?.016:.074)))
      paths.push(flame(k*r*.318,shoulder-.014,r*.137,rise*.125,-k*r*.012))
    }
    paths.push(quatrefoil(0,shoulder+rise*.69,r*.192,rise*.144,4))
  }
  return paths
}
export function chapelLight(f,{id,x,width,bottom,top,rise,pattern}){
  const g=face(f,x,0),r=width/2,depth=.605
  const cut=a=>openingContour({width:width+2*a,sill:bottom-a,head:top+a,rise:rise?rise+a:0,pointed:true})
  const outer=cut(.091),inner=cut(0)
  f.opening({id,x,y:(top+bottom)/2,width,height:top-bottom,rise,kind:rise?'tracery':'square',
    lights:pattern==='single'?1:3,bars:0,rows:6},()=>{
    const {trace}=wallOpening(g,{width:width+.593,base:-1.12,top:f.wallTop,depth,front:wall,lining:dress,
      layers:[{cut:outer,depth:0},{cut:cut(.046),depth:.056},{cut:inner,depth:.153},
        {cut:inner,depth:.301},{cut:cut(.203),depth}]})
    const holes=pattern==='single'?[insetContour(inner,.063)]:lights(r,bottom+.076,top,rise,pattern)
    const glass=stoneTrace(glassFaces(g,520))
    const bevel=holes.map(path=>insetContour(path,.024))
    trace.plane(dress,-.163,inner,holes)
    trace.plane(dress,-.298,inner,holes)
    for(const [i,hole] of holes.entries()){
      trace.bevel(shade,hole,-.163,bevel[i],-.207)
      trace.bevel(dress,hole,-.298,bevel[i],-.207)
      glass.plane(pane[i%3],-.229,bevel[i])
      if(i<3){
        leadedLight(g,bevel[i],{z:-.224,pitch:.191,range:85})
        const a=hole[0][0],b=hole.at(-1)[0]
        for(let y=bottom+.53;y<hole[1][1];y+=.694)
          g.box((a+b)/2,y,-.265,b-a,.026,.031,iron)
      }else diamondQuarries(g,bevel[i],{z:-.215,pitch:.166,gauge:.011})
    }
    const draw=mouldings(g,360)
    section(outer,[[0,-.05],[.014,.02],[.057,.045],[.092,.037],[.129,.065],[.153,-.004]],
      (...p)=>draw(dress,...p))
    const head=outer.slice(1,-1)
    section(head,[[.121,0],[.126,.094],[.186,.161],[.207,.161],[.254,-.008]],(...p)=>draw(dress,...p))
    for(const k of sides)g.box(k*(r+.236),top-rise,.055,.195,.177,.243,dress)
    sill(g,{y:bottom-.081,width:width+.51,height:.144})
  })
}
