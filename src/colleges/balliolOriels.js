import {Color} from 'three'
import {face} from '../architecture/range.js'
import {mouldings,profiledSupport} from '../architecture/nearby.js'
import {quarterRoll,section} from '../architecture/profiles.js'
import {profile} from '../architecture/geometry/moulding.js'
import {cap,loft,samples} from '../architecture/geometry/surfaces.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {cuspedHead} from '../architecture/gothic/tracery.js'
import {shield} from '../architecture/ornament/sculpture.js'
import {leaf,rosette} from '../architecture/ornament/relief.js'
import {ironBar,scroll} from '../architecture/craft/wrought.js'
import {material} from '../architecture/materials.js'

const stone=new Color('#c5ad88'),light=new Color('#dfcba6'),shade=new Color('#9c8161')
const lead=new Color('#625f59'),wall=material('ashlar','#c5ad88')
const rail=profile(-.014,-.088).projection(.092).astragal(.024).fillet(.013)
  .projection(.028).ovolo(.051,.042).fillet(.036).weather(.166,.052).points

// The shallow relieving arches have the same section as the straight
// lengths between them. The little flower fits under the crown of each.
export function stringRail(f,y,from,to,lifts=[],mitre=0){
  const path=[[from,y]]
  for(const x of lifts){
    const w=1.16,h=.256,r=(w*w+h*h)/(2*h)
    path.push(...samples(14,t=>{
      const u=(2*t-1)*w
      return [x+u,y+h-r+Math.sqrt(r*r-u*u)]
    }))
    rosette(f,{x,y:y-.108,z:.012,size:.233,petals:6,colour:light})
  }
  path.push([to,y])
  const draw=mouldings(f,720)
  const end=mitre<0?to:from
  const joint=p=>mitre&&p[0]===end?[end+mitre*p[2],p[1],p[2]]:p
  section(path,rail.map(([d,h])=>[h,d]),(...q)=>draw(light,...q.map(joint)))
}

export function guard(f,x,y,w){
  const g=face(f,x,.238)
  ironBar(g,[[-w/2,y+.141,0],[w/2,y+.141,0]])
  for(const k of [-1,1]){
    const u=k*(w/2-.028)
    ironBar(g,[[u,y,-.231],[u,y,0],[u,y+.311,0]],{up:[1,0,0]})
    scroll(g,{x:u-k*.097,y:y+.178,radius:.093,start:k>0?0:Math.PI,hand:k})
  }
}

// S. Cadman, Main Gate (2007), POX0150583 (1911), POX0150291
// (1913). Read each facet from its own light. Only the narrow street
// oriel has the little open parapet. Salvin after Victorian Web 1f.
// Depths and underside radii are estimated from the obliques.
const bays={
  tower:{width:3.12,front:1.16,depth:1.094,base:6.973,sill:7.713,top:9.99,roof:1.23,drop:1.146},
  east:{width:2.91,front:1.142,depth:1.124,base:4.44,sill:5.24,top:8.26,roof:1.67,drop:1.19},
  pierced:{width:2.526,front:1.082,depth:1.016,base:4.44,sill:5.24,top:8.26,roof:0,drop:1.12},
  lodging:{width:2.78,front:1.179,depth:1.067,base:4.39,sill:4.779,top:7.89,roof:0,drop:.814},
  salvin:{width:3.318,front:1.997,depth:.933,base:4.951,sill:5.226,top:8.167,roof:0,drop:.643}
}

function teeth(g,plan,y,scale){
  const draw=mouldings(g,128)
  for(const [i,[a,b]] of plan.slice(1).entries()){
    const [x,z]=plan[i],dx=a-x,dz=b-z,w=Math.hypot(dx,dz),n=Math.round(w*scale/.127)
    const point=(t,v,d)=>[(x+t*dx)*scale-d*dz/w,y+v,(z+t*dz)*scale+d*dx/w]
    for(let j=0;j<n;j++){
      const u=(j+.5)/n,tip=point(u,0,.074)
      const corners=[point(j/n,0,0),point(u,.057,0),point((j+1)/n,0,0),point(u,-.057,0)]
      for(let k=0;k<4;k++)draw(k<2?light:shade,corners[k],corners.at(k-1),tip)
    }
  }
}

// A short shaft beneath the pierced parapet carries a carved console.
// On the larger bays a continuous inverted cone runs into the wall.
function corbel(g,plan,base,drop,squareFoot){
  const shape=squareFoot?[[-.468,0],[-.468,1.031],[.468,1.031],[.468,0]]:plan
  const ring=(t,k)=>shape.map(([x,z])=>[x*k,base+t*drop,z*k])
  const band=profiledSupport(g,ring,680)
  function sweep(c,rows,curve){
    if(curve==='roll')rows=quarterRoll(...rows,5)
    if(curve==='cove')rows=quarterRoll(...rows.reverse(),5).reverse()
    band(c,rows)
  }
  const foot=squareFoot?.711:.118
  cap(mouldings(g,680),shade,ring(-1,foot))
  sweep(stone,[[-1,foot],[-.837,squareFoot?.784:.224]],'cove')
  sweep(light,[[-.837,squareFoot?.784:.224],[-.785,squareFoot?.867:.265]],'roll')
  sweep(shade,[[-.785,squareFoot?.867:.265],[-.742,squareFoot?.847:.249]])
  sweep(stone,[[-.742,squareFoot?.847:.249],[-.37,.727]],'cove')
  sweep(light,[[-.37,.727],[-.296,.798]],'roll')
  sweep(stone,[[-.296,.798],[-.203,.798]])
  teeth(g,shape,base-.249*drop,.798)
  sweep(stone,[[-.203,.798],[0,1]])
  if(squareFoot){
    cap(mouldings(g,680),stone,ring(0,1))
    cap(mouldings(g,680),shade,plan.map(([x,z])=>[x,base,z]))
    shield(g,{x:0,y:base-.511,z:.816,size:.474,colour:light})
  }
}

export function oriel(f,id,x,kind){
  const {width,front,depth,base,sill,top,drop,roof}=bays[kind]
  const g=face(f,x,0),a=width/2,b=front/2,d=depth,cut=a-b,len=Math.hypot(cut,d)
  const plan=[[-a,0],[-b,d],[b,d],[a,0]]
  const pierced=kind==='pierced',salvin=kind==='salvin'
  const peak=top+(pierced?.572:roof||.09)
  f.part(id,{kind:'bay',x,width,height:peak-base+drop,y:(peak+base-drop)/2,projection:d})
  // Intersect the offsets on the two angle bisectors. The rear ends
  // slide along the host wall as the throat and drip pass the arris.
  function ring(y,h=0){
    const r=b+h*d/(len+cut),end=a+h*len/d
    return [[-end,y,0],[-r,y,d+h],[r,y,d+h],[end,y,0]]
  }
  // Continue all three courses straight into the facade. The wall and
  // cheek share each arris at z=h, including the underside of the roll.
  const through=pierced||kind==='east',bisector=d/(len+cut)
  function course(y){
    const joined=through&&y<=top
    if(joined){
      stringRail(f,y,-f.w/2,x-a,[],-bisector)
      stringRail(f,y,x+a,f.w/2,pierced&&y===top?[3.675]:[],bisector)
    }
    const band=profiledSupport(g,(v,h)=>{
      const points=ring(v,h)
      if(joined){
        points[0]=[-a-h*bisector,v,h]
        points[3]=[a+h*bisector,v,h]
      }
      return points
    },620)
    for(let i=1;i<rail.length;i++)band(light,rail.slice(i-1,i+1).map(([h,v])=>[y+v,h]))
  }
  corbel(g,plan,base,drop,pierced)
  for(const y of [base,sill,top])course(y)
  if(roof){
    const slope=(t,lip=0)=>plan.map(([x,z])=>[x*(1-.891*t+lip),top+.062+t*roof,z*(1-.871*t+lip)])
    loft(g,lead,[slope(0,.05),slope(1)],{closed:false,smooth:false})
    for(let i=1;i<=7;i++)loft(g,lead,[slope(i/7-.021),slope(i/7,.022),slope(i/7+.008)],{closed:false,smooth:false})
    cap(mouldings(g,620),lead,slope(1))
  }else cap(mouldings(g,620),lead,ring(top+.066))
  if(pierced)course(top+.487)
  for(let i=0;i<3;i++){
    const [u,v]=plan[i],[X,Z]=plan[i+1],w=Math.hypot(X-u,Z-v)
    const side=face(g,(u+X)/2,(v+Z)/2,Math.atan2(v-Z,X-u))
    const h=f.elevation(id+'-'+['left','front','right'][i],side,{width:w,base,top:peak,wall})
    const trace=stoneTrace(mouldings(h,640)),holes=[]
    const panel=(low,high)=>[[-w/2,low],[-w/2,high],[w/2,high],[w/2,low]]
    const count=salvin&&i===1?3:1,step=(w-.14)/count
    const transom=sill+(top-sill)*.622
    for(let j=0;j<count;j++){
      const centre=step*(j+.5-count/2),r=(step-.127)/2
      const panes=salvin?[[sill+.128,top-.23]]:[[sill+.128,transom-.056],[transom+.056,top-.227]]
      for(const [l,[lo,hi]] of panes.entries()){
        const head=salvin?cuspedHead(centre,hi-.371,r,.371,3):
          [[centre-r,hi-.062],[centre-r+.046,hi],[centre+r-.046,hi],[centre+r,hi-.062]]
        const edge=[[centre-r,lo],...head,[centre+r,lo]]
        const bevel=insetContour(edge,.034),glass=insetContour(edge,.057)
        holes.push(edge)
        trace.bevel(light,edge,0,bevel,-.051)
        trace.bevel(stone,bevel,-.051,bevel,-.102)
        trace.bevel(shade,bevel,-.102,glass,-.161)
        trace.bevel(stone,glass,-.161,glass,-.207)
        h.opening({id:'light-'+j+'-'+l,x:centre,y:(hi+lo)/2,width:2*r,height:hi-lo,
          kind:'fixed',lights:1,rows:salvin?5:1,bars:0,sill:false},item=>{
          h.box(centre,item.y,-.076,item.width,item.height,.06,{window:{...item,depth:-.12,record:h.describe&&item}})
        })
      }
      if(!salvin)h.box(centre,transom,.018,step-.055,.092,.142,light)
    }
    trace.plane(stone,0,panel(base,top),holes)
    if(kind==='tower')shield(h,{x:0,y:(base+sill)/2,z:.023,size:.508,colour:shade})
    if(pierced||kind==='east')guard(h,0,sill+.011,w-.079)
    if(pierced){
      const cuts=[]
      for(let j=-1;j<=1;j++){
        const u=j*w*.306,r=w*.107
        const mouth=[[u-r,top+.112],...cuspedHead(u,top+.252,r,.131,3),[u+r,top+.112]]
        cuts.push(mouth)
        trace.bevel(light,mouth,0,mouth,-.132)
      }
      trace.plane(stone,0,panel(top+.062,top+.475),cuts)
      trace.plane(stone,-.132,panel(top+.062,top+.475),cuts)
    }
    if(kind==='east'||pierced){
      for(const k of [-1,1])leaf(h,{x:k*w*.34,y:base+.108,z:.017,size:.55,width:.331,veins:false})
    }
  }
}
