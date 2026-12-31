import {building} from '../../architecture/building.js'
import {run,face,gradedSill,pi,slate,stack,brick,sides} from '../../architecture/range.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {samples,sweep} from '../../architecture/geometry/surfaces.js'
import {masonryAssembly} from '../../architecture/geometry/assembly.js'
import {prism} from '../../architecture/geometry/solids.js'
import {retain} from '../../core/placement.js'

// Insall, Waynflete (May 2024), p.14 and 2.15, 2.21, 2.25–26. The first
// two houses shared the canopied balcony. The rounded west end and the
// four-light first-floor window survive in the pre-demolition photograph.
// The cast pattern, canopy section, radius and distribution of doors are
// inferred. Set the balcony out from the centre of the corner, independently
// of the flat beds for the sash boxes.
const cream=material('paint','#e4d9bf'),lead=material('lead','#676861')
const iron=material('iron','#29362f'),wall=material('render','#deceb1')

// Continuous soffits and roof edges remain visible from the bridge.
function fascia(s){
  return (colour,path,section)=>sweep(s,colour,path.map(([x,z])=>[x,0,z]),
    section.map(([h,d])=>[d,h]),{closed:true,caps:true,range:380})
}

export function modillions(s,path){
  const draw=fascia(s)
  draw(cream,path,[[8.789,-.018],[8.789,.057],[8.809,.068],[8.837,.07],
    [8.848,.093],[8.869,.093],[8.871,.074],[8.966,.074],[8.973,.235],
    [8.994,.235],[8.996,.244],[9.002,.248],[9.011,.245],[9.015,.235],
    [9.056,.235],[9.087,.28],[9.13,.28],[9.13,-.012]])
  draw(lead,path,[[9.062,.271],[9.052,.31],[9.066,.337],[9.105,.362],[9.146,.366],
    [9.151,.357],[9.15,.343],[9.103,.336],[9.083,.309],[9.092,.268]])
  let length=0
  const lengths=path.slice(1).map(([x,z],i)=>length+=Math.hypot(x-path[i][0],z-path[i][1]))
  const n=Math.round(length/.317)
  for(let i=0;i<n;i++){
    const u=(i+.5)*length/n,j=lengths.findIndex(l=>l>u),[x,z]=path[j],[a,b]=path[j+1]
    const t=(u-(lengths[j-1]??0))/Math.hypot(a-x,b-z)
    const f=face(s,x+(a-x)*t,z+(b-z)*t,Math.atan2(z-b,a-x))
    f.box(0,8.917,.124,.124,.101,.181,cream)
    f.box(0,8.858,.112,.111,.021,.139,cream)
  }
}

function balcony(s,left,right,r){
  const tangent=left+r,rail=.854
  const at=(t,d)=>[tangent-(r+d)*Math.sin(t),-r+(r+d)*Math.cos(t)]
  const path=d=>[[left-d,-4.381],...samples(18,t=>at(pi*(1-t)/2,d)),[right,d]]
  const draw=fascia(s)
  draw(lead,path(0),[[3.142,-.038],[3.142,.893],[3.157,.933],[3.211,.933],
    [3.221,.942],[3.231,.945],[3.244,.942],[3.25,.927],[3.267,.923],
    [3.292,.887],[3.307,-.033]])
  draw(iron,path(0),[[5.881,-.031],[5.761,.134],[5.663,.261],[5.587,.425],
    [5.543,.588],[5.515,.747],[5.498,.993],[5.529,1.011],[5.55,.995],
    [5.571,.759],[5.599,.604],[5.641,.443],[5.716,.279],[5.811,.161],[5.947,-.031]])
  draw(lead,path(0),[[5.539,-.023],[5.976,-.023],[5.976,.045],[5.916,.046]])
  const guard=retain(s,'lodge-balcony')
  const stations=[[left-rail,-4.381],[left-rail,-r],...samples(3,t=>at((1-t)*pi/2,rail)).slice(1),
    ...samples(4,t=>[tangent+t*(right-tangent),rail]).slice(1)]
  const paint=reliefColour(iron)
  const bar=[[-.009,-.008],[.009,-.008],[.009,.008],[-.009,.008]]
  for(let i=0;i<stations.length;i++){
    const [x,z]=stations[i],angle=i===0?-pi/2:i<5?-(4-i)*pi/6:0
    const bracket=face(guard,x,z,angle)
    bracket.cyl(0,4.399,0,.022,.029,2.225,iron,10)
    for(const [h,w] of [[3.341,.055],[3.423,.042],[4.21,.041],[5.361,.039],[5.46,.064]])
      bracket.cyl(0,h,0,w,w,.049,iron,10)
    bracket.beam(0,2.709,-rail,0,3.148,0,.045,iron)
    bracket.box(0,2.923,-rail,.079,.447,.061,iron)
    if(!i)continue
    const [a,b]=stations[i-1],width=Math.hypot(x-a,z-b)
    const p=face(guard,(x+a)/2,(z+b)/2,Math.atan2(b-z,x-a))
    for(const y of [3.365,4.137,4.219,5.254,5.477])p.box(0,y,0,width,.035,.041,iron)
    const n=Math.round(width/.246)
    for(let j=0;j<n;j++){
      const u=width*((j+.5)/n-.5)
      p.box(u,3.751,0,.017,.77,.017,iron)
      p.box(u,5.367,0,.017,.223,.017,iron)
      for(const k of sides){
        sweep(p,paint,[[u,3.404,0],[u+k*.096,3.748,0],[u,4.102,0]],bar,
          {closed:true,range:95,up:[0,0,1]})
        p.beam(u,5.268,0,u+k*.107,5.469,0,.015,iron)
      }
    }
    for(const k of sides)sweep(p,paint,samples(10,t=>
      [k*(width/2-.024-.314*(1-Math.cos(t*pi/2))),4.921+.332*Math.sin(t*pi/2),0]),
      bar,{closed:true,range:185,up:[0,0,1]})
  }
}

export function cherwellLodge(){
  const from=[1233.8,473.28],to=[1242.51,478.55],s=run(...from,...to),w=s.w
  const l=-w/2,r=w/2,radius=2.061,d=10.24,h=9.138
  const corner=(t,inset=0)=>[l+radius-(radius-inset)*Math.sin(t*pi/2),
    -radius+(radius-inset)*Math.cos(t*pi/2)]
  const path=depth=>[[l+depth,-d+depth],...[1,.925,.85,.76,.24,.15,.075,0].map(t=>corner(t,depth)),[r,-depth]]
  const plan=[...path(0),[r,-d]],rear=[l,-d]
  const m=building(s,{id:'plain/cherwell-lodge',from,to,width:w,depth:d,eaves:h,wall,period:1900,
    roof:{kind:'hipped',rise:1.715,cover:slate},outline:plan.map(p=>s.survey(...p)),
    source:'Insall, Waynflete (2024) p.14 and plates 2.15, 2.21, 2.25–26. Kelly 1895 p.222.',
    inferred:'Radius, balcony section and ironwork, ground-floor joinery, back wing and paint.'})
  s.footprintPolygon(plan)
  s.obstacle(0,-(d+radius)/2,w,d-radius)
  s.obstacle(radius/2,-radius/2,w-radius,radius)
  s.obstacle(l+1.424,-1.424,2.579,1.41,-pi/4)
  masonryAssembly(s).add('lodge',s,prism([...path(.16),[r,-d+.16]],-1.42,h),wall).finish()
  const hip=[l+4.611,h+1.715,-d/2],ridge=[r,h+1.715,-d/2]
  const eave=path(-.239).map(([x,z])=>[x,h+.045,z]),faces=[]
  for(let i=1;i<eave.length-1;i++)faces.push([eave[i-1],eave[i],hip])
  faces.push([eave.at(-2),eave.at(-1),ridge,hip],[eave[0],[r,h+.045,-d-.239],ridge,hip])
  roofPlanes(s,{faces,thickness:.107,colour:slate,seams:false})
  s.gable(r-.09,h,-d/2,.18,1.715,d,wall)
  modillions(s,path(0))
  balcony(s,l,r-.201,radius)
  function wallFace(id,[x,z],[a,b]){
    return m.elevation(id,face(s,(a+x)/2,(b+z)/2,Math.atan2(z-b,a-x)),
      {width:Math.hypot(a-x,b-z),base:-1.42,skin:true})
  }
  function sash(f,x,width,id,y,height,lights=2){
    f.opening({x,id,kind:'sash',width,y,height,lights,rows:2})
  }
  for(let i=1;i<plan.length-1;i++){
    const f=wallFace('wall-'+i,plan[i-1],plan[i])
    if(i===5){
      for(const y of [1.75,4.362,7.543])sash(f,0,1.221,'curve-'+y,y,y===4.362?2.069:1.676)
    }else if(i===1){
      for(const x of [-2.392,.546,2.711])for(const y of [1.687,4.771,7.543])
        sash(f,x,1.132,'west-'+x+'-'+y,y,1.618)
    }else if(i===9){
      for(const x of [-3.027,-.897,1.974]){
        sash(f,x,1.196,'chamber-'+x,7.543,1.668)
        sash(f,x,x>1?2.157:1.196,'balcony-'+x,4.357,2.049,x>1?4:2)
      }
      for(const x of [-2.782,1.888])sash(f,x,x<0?1.212:2.384,'parlour-'+x,1.711,1.891,x<0?2:4)
      for(const x of [-1.006,.132])f.door({id:'door-'+x,x,width:.909,height:2.135,
        fanlight:'square',fanHeight:.412,paint:x>0?'#38332a':'#244138',sill:gradedSill(f,x,.91)})
    }
  }
  const back=wallFace('rear',[r,-d],rear)
  for(const x of [-3.378,-.677,2.513])for(const y of [1.64,4.481,7.328])
    sash(back,x,1.11,'room-'+x+'-'+y,y,1.525)
  stack(s,-1.473,10.53,-4.83,4,brick)
  stack(s,r-.606,10.434,-5.204,3,brick)
}
