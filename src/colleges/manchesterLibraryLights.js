import {Color} from 'three'
import {face,sides} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {mouldings} from '../architecture/nearby.js'
import {archPath,section} from '../architecture/profiles.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {fittings} from './manchesterWalk.js'
import {glassFaces} from '../architecture/masonry/deepOpening.js'
import {cuspedHead} from '../architecture/gothic/tracery.js'
import {clearPane} from '../architecture/plateGlass.js'
import {diamondQuarries,leadedLight} from '../architecture/craft/leaded.js'
import {rosette,leaf,carving} from '../architecture/ornament/relief.js'

export const wall=material('ashlar','#d1bd9d'),dress=material('ashlar','#dbcaaa')
const caseStone=reliefColour(dress),returnStone=reliefColour(wall)
const putty=reliefColour('#b6b096','paint'),iron=reliefColour('#353838','iron')
const rectangle=(x,r,a,b)=>[[x-r,a],[x-r,b],[x+r,b],[x+r,a]]
function arched(x,r,bottom,head,h,foils=0){
  // The stair lights have short rounded shoulders, then a long, almost
  // flat head. A flattened lancet here pinches the rebate at the heel.
  const cheek=[[x-r,head-h],[x-r+.012,head-h*.597],[x-r+.048,head-.028],[x-.044,head-.022]]
  const arc=foils?cuspedHead(x,head-h,r,h,foils):h<r*.55?
    [...cheek,[x,head],...cheek.reverse().map(([u,v])=>[2*x-u,v])]:
    archPath(x,head-h,r,h,true)
  return [[x-r,bottom],...arc,[x+r,bottom]]
}

// The same traced plate is visible from the walk. Return the stonework
// on the room side of the iron, opening out again under the back arris.
// Section inferred from the Mansfield Rd shadows: 4 mm quirk at the
// stop, 6 mm putty bevel. The modern white secondary frames are omitted.
function glazing(f,width,height,lights){
  const draw=mouldings(f,1150),stone=stoneTrace(draw)
  const plate=rectangle(0,width/2,0,height)
  const outer=insetContour(plate,.024)
  const mouths=lights.map(l=>l.path)
  stone.bevel(caseStone,plate,0,outer,-.026)
  stone.plane(caseStone,-.026,outer,mouths)
  stone.plane(returnStone,-.16,plate,mouths)
  const fixed=lights.some(l=>!l.clear)&&stoneTrace(glassFaces(f,1151))
  for(const {path,clear,tint='#4a575e',paint,small=false} of lights){
    const lip=small?.012:.024
    const seat=insetContour(path,lip),stop=insetContour(seat,.004)
    const heel=insetContour(stop,.013),glass=insetContour(heel,.006)
    stone.bevel(caseStone,path,-.026,seat,-.066)
    stone.bevel(returnStone,seat,-.066,seat,-.086)
    stone.bevel(caseStone,seat,-.086,stop,-.086)
    stone.bevel(returnStone,stop,-.086,stop,-.104)
    stone.bevel(iron,stop,-.104,heel,-.104)
    stone.bevel(iron,heel,-.104,heel,-.112)
    stone.bevel(putty,heel,-.112,glass,-.126)
    stone.bevel(iron,glass,-.126,glass,-.138)
    if(clear){
      // Iron stiles stand proud of the wall on the inside of the walk.
      stone.bevel(iron,glass,-.138,glass,-.17)
      stone.bevel(iron,glass,-.17,stop,-.17)
      stone.bevel(iron,stop,-.17,seat,-.166)
      stone.bevel(iron,seat,-.166,seat,-.138)
      const [[a,b],[,t],[c]]=glass
      clearPane(f,(a+c)/2,(b+t)/2,c-a,t-b)
    }else{
      stone.bevel(iron,glass,-.138,seat,-.138)
      fixed.plane(new Color(tint),-.13,glass)
      paint?.(f,glass,fixed)
    }
    stone.bevel(returnStone,seat,-.138,path,-.16)
  }
}

// A weathered bed including the little throat behind the nose. The
// transom dies into the side of each mullion before its moulded face.
const bed=profile(-.014,-.069,.00065).projection(.079).drip(.014,.006)
  .projection(.017).line(.007,.007).fillet(.034).weather(.117,.052).points
function sill(f,w){
  course(f,caseStone,[[-w/2,0,0],[w/2,0,0]],bed)
}
function transom(f,x,w,y){
  const path=[[x-w/2,y,0],[x+w/2,y,0]]
  course(f,caseStone,path,[[-.03,-.044],[.009,-.029],[.017,-.029],
    [.017,-.025],[.023,-.025],[.029,-.019],[.029,-.008],[-.03,.031]])
}

// The splay photograph (ouDg3YC2QP9VaA-YTjIj3Q) shows the small
// square ventilator below the figures. Oxford Illustrated, The Library,
// records ONE coloured bay (Cairo Street Chapel, Warrington). Position
// deduced from the portrait medallions at the east end. Exterior values
// and broad folds only, no invented inscriptions or portrait identities.
function figure(f,glass,glaze,hand){
  const [[a,b],[,t],[c]]=glass,w=c-a,h=t-b,x=(a+c)/2
  const came=carving(f,{colour:reliefColour('#56534a','lead'),range:165})
  const line=(path,loop=false)=>came.tube(path.map(([u,v])=>[x+hand*w*u,b+h*v,-.113]),
    .0048,{steps:6,loop})
  function piece(colour,z,p){
    glaze.plane(new Color(colour),z,p.map(([u,v])=>[x+hand*w*u,b+h*v]))
    line(p,true)
  }
  const shape=(colour,z,y,u,v)=>piece(colour,z,Array.from({length:18},(_,i)=>{
    const a=Math.PI*i/9
    return [u*Math.sin(a),y+v*Math.cos(a)]
  }))
  shape('#7c735d',-.122,.823,.198,.075)
  shape('#b4a582',-.12,.813,.136,.064)
  piece(hand<0?'#95443b':'#405778',-.121,[[-.31,.142],[-.2,.64],[-.29,.713],[-.06,.774],[.26,.732],
    [.34,.531],[.238,.443],[.313,.145]])
  piece(hand<0?'#33605b':'#77443b',-.119,[[-.28,.71],[-.07,.76],[.24,.711],[-.05,.45],[-.22,.17],[-.174,.544]])
  piece('#988450',-.117,[[.017,.474],[.206,.694],[.13,.489],[.21,.224]])
  line([[-.196,.68],[-.097,.636],[.178,.571],[.217,.521],[.019,.49],[-.152,.514]])
  line([[-.17,.533],[-.025,.568],[.054,.617],[.107,.623]])
  line([[-.08,.393],[.046,.304],[.01,.207],[-.071,.144]])
  line([[-.193,.806],[-.282,.813],[-.393,.786],[-.445,.79]])
  line([[.189,.847],[.272,.849],[.351,.812],[.445,.817]])
  line([[-.444,.947],[-.168,.941],[0,.917],[.152,.948],[.444,.941]])
  for(const k of sides){
    line([[k*.15,.94],[k*.266,.889],[k*.292,.849],[k*.386,.852],[k*.446,.881]])
    line([[k*.436,.758],[k*.368,.706],[k*.384,.609],[k*.441,.577]])
    for(let j=0;j<3;j++){
      const y=.132+j*.149
      line([[k*.444,y],[k*.354,y+.067],[k*.436,y+.149]])
    }
    line([[k*.446,.011],[k*.253,.051],[k*.296,.09],[k*.445,.109]])
  }
  const foot=b+h*.114
  course(f,iron,[[a,foot,-.115],[c,foot,-.115]],[[-.008,-.012],[.009,-.012],[.009,.012],[-.008,.012]])
  const border=stoneTrace(mouldings(f,185))
  for(const k of sides){
    const u=x+k*w*.444
    border.plane(iron,-.113,rectangle(u,.005,b,t))
  }
}
function portrait(f,path){
  leadedLight(f,path,{z:-.126,pitch:.173,range:185})
}

// Square teeth under each projecting rail, set back from the throat
// to leave a continuous shadow line. The drops die on the back bed.
function railBed(f,x,step,y){
  const w=step-.054
  course(f,caseStone,[[x-w/2,y,0],[x+w/2,y,0]],[
    [-.036,-.054],[-.002,-.054],[.008,-.022],[.034,-.022],[.034,-.017],
    [.041,-.017],[.041,-.022],[.056,-.022],[.06,-.018],[.06,.01],[-.036,.051]])
  for(let i=-3;i<=3;i++){
    const u=x+i*w/7
    course(f,caseStone,[[u-.022,y,0],[u+.022,y,0]],[
      [-.031,-.063],[-.013,-.063],[.017,-.051],[.017,-.02],[-.031,-.02]])
  }
}

// Each of the four uprights on the face and two on each splay forks
// OVER its cinquefoil. The ogee at the fork has a common point with
// the little shaft separating the pair above it. Keep the bright tips
// of those two openings even under the low lintel (GhNGYbLZSvWFvp4rmWgh6A).
export function orielLights(order,f,n){
  const w=f.w-(n===4?.31:.325),step=(w-.076)/n,h=6.025
  f.opening({id:'tier-1-light-1',kind:'tracery',lights:n,bars:3,x:0,
    y:5.43+h/2,width:w,height:h,rise:.43},()=>order.repeat(f,0,5.43,0,['warrington',n,w],g=>{
    const lights=[],r=step/2-.052
    const rail=[.09,2.331,3.385,4.45]
    for(let j=0;j<n;j++){
      const x=step*(j-(n-1)/2)
      for(const [i,y] of rail.entries()){
        const path=i===3?arched(x,r,y+.053,5.26,.306,5):
          rectangle(x,r,y+.053,rail[i+1]-.053)
        const paint=i?portrait:(g,p,t)=>figure(g,p,t,j%2?1:-1)
        lights.push({path,paint,tint:i?'#52605b':'#464c59'})
        if(i)railBed(g,x,step,y)
      }
      for(const k of sides){
        const u=x+k*step*.239,q=step*.159
        // The lower edge rises to the point of the fork, like the
        // weathering immediately below. Keep the sloping sill on both splays.
        const path=arched(u,q,5.375,5.83,.147,3)
        path[k<0?0:path.length-1][1]=5.226
        path.push([u,5.292])
        lights.push({path,small:true})
      }
    }
    glazing(g,w,h,lights)
    const draw=mouldings(g,850)
    const ridge=[[-.011,-.027],[-.009,.003],[.005,.009],[.017,-.008],[.017,-.028]]
    for(let j=0;j<n;j++){
      const x=step*(j-(n-1)/2)
      for(const k of sides){
        const at=d=>x+k*step*d
        section([[at(.461),4.817],[at(.461),4.988],[at(.425),5.099],
          [at(.362),5.168],[at(.228),5.229],[at(.116),5.273],[at(.047),5.317],
          [at(.012),5.403],[at(.012),5.632]],ridge,(...p)=>draw(caseStone,...p))
        section([[at(.461),4.98],[at(.461),5.632]],ridge,(...p)=>draw(caseStone,...p))
        section(archPath(at(.236),5.632,step*.224,.291,true),ridge,(...p)=>draw(caseStone,...p))
      }
    }
    for(let j=0;j<=n;j++){
      const x=step*(j-n/2)
      section([[x,.041],[x,5.632]],[[.033,-.027],[.019,.018],[.009,.034],
        [-.009,.034],[-.019,.018],[-.033,-.027]],(...p)=>draw(caseStone,...p))
    }
    sill(g,w+.061)
  }))
}

const label=[[-.03,-.026],[-.03,.031],[-.023,.052],[-.011,.06],[.007,.059],[.019,.048],
  [.033,.046],[.048,.053],[.06,.091],[.069,.105],[.077,.103],[.084,.093],[.093,.089],
  [.103,.089],[.123,.116],[.143,.133],[.156,.13],[.168,.114],[.168,-.012]]
// Library. The northern bay carries a solid carved band, not a row of
// little panes. Above the last rail the two cusped lights leave one
// pierced eye between them. The 1890s interior (HMC, Shock of the new!)
// shows a deep inner reveal, hinged ventilator and a plain fireplace wall.
export function reading(order,f,id,x,width=1.87,bay=false){
  const height=5.32,sillY=5.48,spring=4.26
  const half=width/2,step=half-.056,r=step/2-.056
  const glassY=bay?2.346:2.074
  f.opening({kind:'tracery',id,x,width,y:sillY+height/2,height,lights:2,bars:2,
    rise:height-spring},()=>order.repeat(f,x,sillY,0,['reading',width,bay],g=>{
    const holes=[]
    for(const k of sides){
      const u=k*step/2
      holes.push({path:rectangle(u,r,.099,1.959)},
        {path:rectangle(u,r,glassY,3.446)},
        {path:arched(u,r,3.561,4.596,.406,5)})
      for(const y of [2.016,...bay?[2.289]:[],3.503])transom(g,u,step-.019,y)
      if(bay){
        rosette(g,{x:u,y:2.152,z:-.021,size:.235,petals:6,colour:dress})
        for(const m of sides)leaf(g,{x:u+m*.064,y:2.15,z:-.02,
          size:.214,angle:-m*1.33,width:.68,lobes:2,colour:dress})
      }
    }
    const crown=cuspedHead(0,4.756,.221,.23)
    holes.push({path:[[-.156,4.674],[0,4.486],[.156,4.674],...crown.reverse()],small:true})
    glazing(g,width,height,holes)
    for(const {path} of holes){
      diamondQuarries(g,insetContour(path,.049),{pitch:.214,gauge:.009,z:-.115,range:185})
    }
    const draw=mouldings(g,850)
    // Two blind shoulders outside the hood, flush with the parent wall.
    const arc=archPath(0,spring,half,height-spring,true,24)
    for(const k of sides){
      const flank=arc.filter(([u])=>k*u>=0)
      stoneTrace(draw).plane(returnStone,0,[...flank,[k*half,height]])
      const x=k*step/2
      section(archPath(x,4.078,step/2,.665,true),
        [[-.014,-.028],[-.009,.004],[.014,.018],[.034,-.026]],(...p)=>draw(caseStone,...p))
      rosette(g,{x:k*(half+.089),y:spring-.013,z:.084,size:.151,petals:5,colour:wall})
    }
    sill(g,width+.13)
  }))
  order.label(f,{x,spring:sillY+spring,width:width+.048,rise:height-spring+.013,
    profile:label,stops:false})
}

// The lower pair has pointed lights inside a square field. On the east
// stair they become narrow, nearly flat shoulders. Omit the crossing bar
// on the short upper storey. The corridor has a clear view through both
// faces and its iron casements are exposed on the room side.
export function stoneCasements(order,f,id,x,y,w,h,{n=2,rise=.291,bar=1.298,clear=false}={}){
  const step=(w-.074)/n,r=step/2-(w<.4?.023:.052)
  f.opening({kind:'square',id,x,y,width:w,height:h,lights:n,bars:bar?1:0},
    ()=>order.repeat(f,x,y-h/2,0,['casements',w,h,n,rise,bar,clear],g=>{
      const holes=[]
      for(let i=0;i<n;i++){
        const u=(i-(n-1)/2)*step
        if(bar){
          holes.push({path:rectangle(u,r,.087,bar-.053)})
          transom(g,u,step-.023,bar)
        }
        const low=bar?bar+.053:.087,top=h-.092
        holes.push({path:rise?arched(u,r,low,top,rise):rectangle(u,r,low,top),clear,small:w<.4})
        if(clear)fittings(face(g,u,0),r,low,top)
      }
      glazing(g,w,h,holes)
      sill(g,w+.124)
    }))
}
