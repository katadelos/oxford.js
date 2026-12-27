import {maryStone as tone} from './maryStone.js'
import {Color,Vector3} from 'three'
import {costs} from '../../core/inspection.js'
import {wallInfill} from '../../architecture/gable.js'
import {mouldings} from '../../architecture/nearby.js'
import {archPath,section} from '../../architecture/profiles.js'
import {stoneTrace,insetContour} from '../../architecture/stoneTrace.js'
import {sill} from '../../architecture/classical/portico.js'
import {glassFaces} from '../../architecture/masonry/deepOpening.js'
import {diamondQuarries} from '../../architecture/craft/leaded.js'

const stone=new Color(tone.edge),chamfer=new Color(tone.dress)
const reveal=new Color(tone.reveal),glass=new Color('#465156'),iron=new Color('#383737')

// High Street south aisle and chancel. The heads of the main lights
// alternate with the feet of the upper panels. Keep those spandrels open.
function cusped(a,b,bottom,top,rise){
  const half=[[0,0],[.014,.22],[.061,.397],[.132,.52],[.234,.54],
    [.208,.61],[.232,.731],[.32,.846],[.428,.926],[.5,1]]
  const side=k=>half.map(([t,v])=>[k?a+t*(b-a):b-t*(b-a),top-rise*(1-v)])
  return [[a,bottom],...side(true),...side(false).reverse().slice(1),[b,bottom]]
}

function openings({x,y,width,height,rise,lights:n,style,bar},head){
  const holes=[],w=width/n,left=x-width/2,spring=y+height-rise
  const gap=Math.min(.044,w*.061),centre=i=>left+w*i
  // Read the actual sampled arch, including the steep last facet. The
  // small lights must finish inside it even on the shallow clerestory.
  function crown(u){
    const j=head.findIndex(([a])=>a>=u)
    const [a,b]=head[j-1],[c,d]=head[j]
    return b+(d-b)*(u-a)/(c-a)
  }
  const tip=spring+Math.min(.19*rise,(style==='choir'?.14:.34)*w)
  const rail=y+height*.46
  for(let i=0;i<n;i++){
    const a=centre(i)+gap,b=centre(i+1)-gap
    if(bar)holes.push(cusped(a,b,y+.018,rail-.048,.39*w))
    holes.push(cusped(a,b,bar?rail+.052:y+.018,tip,.635*w))
  }
  const mainCount=holes.length
  for(let i=0;i<=n;i++){
    const outer=i===0||i===n
    const low=centre(Math.max(0,i-.5))+gap,high=centre(Math.min(n,i+.5))-gap
    const split=!outer&&rise>w*.82
    for(let j=0;j<(split?2:1);j++){
      const a=split&&j?centre(i)+gap*.63:low,b=split&&!j?centre(i)-gap*.63:high
      const m=(a+b)/2
      const base=u=>tip+.169*w-.414*w*(1-2*Math.abs((u-centre(i))/w))**.61
      const top=u=>crown(u)-gap*1.4
      // Half-lights against the jamb narrow to a point at the spring.
      // Follow the hood on that side to preserve the sliver of glass.
      const h=Math.min((b-a)*.68,(top(m)-base(m))*.45)
      const path=outer?Array.from({length:9},(_,k)=>{
        const u=a+(b-a)*k/8
        return [u,Math.max(top(u),base(u)+.045)]
      }):cusped(a,b,0,0,h).slice(1,-1).map(([u,v])=>[u,top(u)+v])
      if(outer){
        if(path.some(([u,v])=>v>=crown(u)-.015))continue
      }else if(path.some(([u,v])=>v<base(u)+.02))continue
      for(let k=4;k>=0;k--){
        const u=a+(b-a)*k/4
        path.push([u,base(u)])
      }
      holes.push(path)
    }
  }
  const forks=[]
  // The tall middle shaft forks across the paired cusps, just below
  // the two outer curves of the hood (High Street, July 2026).
  if(n===4||n===7){
    for(const k of [-1,1]){
      const foot=n===4?x:x+k*1.5*w
      // The division of the great windows into 2 + 3 + 2 is inferred.
      for(const span of n===4?[1.04]:[1.21,-1.5]){
        const root=tip-.45*w,run=k*w*span,dy=crown(foot+run)-root
        forks.push([[0,0],[.018,.211],[.088,.423],[.23,.632],[.47,.825],
          [.742,.94],[1,1]].map(([u,v])=>[foot+run*u,root+dy*v]))
      }
    }
  }
  return {holes,forks,mainCount}
}

export function maryWindow(f,stained,{id,x=0,y,width,height,lights,rise=width*.53,panel,bar,triplet,style}){
  if(costs)f=costs.part(f,id)
  f.opening({id,kind:'tracery',x,y:y+height/2,width,height,rise,lights,
    rows:Math.round(height/.35),bars:bar?1:0,panel},({depth},wall)=>{
    const draw=mouldings(f,640),trace=stoneTrace(draw)
    const l=x-width/2,r=x+width/2,spring=y+height-rise
    const head=archPath(x,spring,width/2,rise,true,12),outline=[[l,y],...head,[r,y]]
    const {vertices,pose}=wallInfill(f,wall),point=new Vector3()
    const infill=stoneTrace((_,...triangle)=>{
      for(const p of triangle)point.fromArray(p).applyMatrix4(pose).toArray(vertices,vertices.length)
    })
    for(const k of [-1,1]){
      const arc=k>0?head.slice(12):head.slice(0,13).reverse()
      infill.plane(wall,0,[[x+k*width/2,y+height],...arc])
    }
    if(panel)stained.add(f,outline,x,y,width,height,panel,triplet,depth)
    else{
      stoneTrace(glassFaces(f,640)).plane(glass,depth,outline)
      diamondQuarries(f,outline,{z:depth+.008,pitch:.218,gauge:.012,range:85})
      for(let v=y+.74;v<spring;v+=.74)
        draw(iron,[l,v,depth+.021],[r,v,depth+.021],[r,v+.033,depth+.021],[l,v+.033,depth+.021])
    }

    // Recess the web behind the two orders of the arch. The same contour
    // drives the glass, the jamb reveal and the inner edge of the hood.
    if(lights>1){
      const {holes,forks,mainCount}=openings({x,y,width,height,rise,lights,bar,style},head)
      trace.plane(stone,-.014,outline,holes)
      for(const path of forks)section(path,[[-.039,depth+.023],[-.039,-.012],[-.017,.018],
        [.017,.018],[.039,-.012],[.039,depth+.023]],(...p)=>draw(stone,...p))
      const pitch=width/lights
      for(let i=1;i<lights;i++){
        const u=l+i*pitch
        section([[u,y],[u,spring-.26*pitch]],[[-.04,-.015],[-.021,.013],[.021,.013],[.04,-.015]],
          (...p)=>draw(stone,...p))
      }
      for(const [index,hole] of holes.entries()){
        const throat=insetContour(hole,index<mainCount?.018:.006)
        trace.bevel(chamfer,hole,-.014,throat,-.057)
        trace.bevel(reveal,throat,-.057,throat,depth+.017)
      }
    }
    section(outline,[[0,depth],[0,.005],[.033,.048],[.065,.048],[.079,.018],
      [.099,.008],[.125,.016],[.155,.065],[.184,.065],[.192,0]],(...p)=>draw(stone,...p))
    section([[l,spring-.145],...head,[r,spring-.145]],[[.19,0],[.199,.089],
      [.214,.135],[.24,.135],[.264,.09],[.274,0]],(...p)=>draw(chamfer,...p))
    sill(f,{x,y,width:width+.414,style:'gothic',colour:stone})
  })
}
