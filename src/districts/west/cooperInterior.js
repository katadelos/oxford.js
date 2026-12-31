// Victoria Works, 1907. Quinton CEDBP 206 NS as reproduced by Woolley,
// Oxoniensia 2010 pp.91–93. The ridge, internal finishes, folded doors,
// structure of the well and position of the equipment are interpretations.
import {placed,retain} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {revolve} from '../../architecture/geometry/surfaces.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {lineWall} from '../../architecture/masonry/lining.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {doorway} from '../../architecture/door.js'
import {upperBoards,loadingSill} from '../../architecture/millFloor.js'
import {cooperFloors,worksPlan,worksDepth,backWall,endWall,returnWall,well,turn} from '../../survey/cooper.js'
import {cooperPlant} from './cooperPlant.js'
import {timeRecorder} from './cooperRecorder.js'
import {fitRooms} from './cooperRooms.js'

const wash=material('render','#f4ead4'),plaster=material('render','#e8dec8')
const slate=material('tile','#675949'),iron=material('iron','#373733'),scrub=material('wood','#a47e54')
const green=material('paint','#465951'),oak=material('wood','#59402b'),cream=material('paint','#eee2c9')
const brass=material('brass','#ba9351'),ash=material('ashlar','#baac92')
const nose=stockSection('cooper-nosing',[[-.5,-.5],[.35,-.5],[.47,-.37],[.5,.18],[.43,.42],[.31,.5],[-.5,.5]])(scrub)

export function lineWorks(plane,base,top,depth=.16){
  lineWall(plane,{base,top,depth,material:wash})
}

// A continuous reflection on the outside, light all the way through.
// Bring both the inner fillet and the bars up to the curve on the returns.
export function workLight(f,opening){
  f.opening({...opening,trim:iron},({x,y,width:w,height:h,lights,rows,rise})=>{
    const g=retain(face(f,x,0),'victoria-iron-lights')
    const sill=y-h/2,head=y+h/2,top=u=>head-rise*(2*u/w)**2
    clearPane(f,x,y,w,h)
    g.box(0,sill-.038,-.13,w+.119,.078,.516,ash)
    g.box(0,sill-.084,.049,w+.081,.023,.096,ash)
    g.box(0,sill+.027,-.136,w,.054,.104,iron)
    for(let i=0;i<=lights;i++){
      const end=i===0||i===lights,u=(i/lights-.5)*(w-.052),a=top(u)
      g.box(u,(sill+a)/2,-.137,end?.056:.032,a-sill,.08,iron)
      g.box(u,(sill+a)/2,-.184,end?.036:.019,a-sill,.019,green)
    }
    for(let i=1;i<rows;i++){
      const a=sill+(h-rise)*i/rows
      g.box(0,a,-.133,w,i===rows-1?.054:.032,.066,iron)
      g.box(0,a,-.173,w,.014,.023,green)
    }
    const n=rise?18:1
    for(let j=0;j<n;j++){
      const a=w*(j/n-.5),b=a+w/n
      g.beam(a,top(a)-.022,-.134,b,top(b)-.022,-.134,.055,iron)
      if(rise){
        const drop=head-top((a+b)/2)
        g.box((a+b)/2,head-drop/2,-.156,w/n+.001,drop+.012,.318,wash)
      }
    }
    // Catch and chain for the high hopper sash.
    const u=.22*w,t=sill+(h-rise)*(rows-1)/rows
    g.box(u,t,-.202,.057,.077,.034,iron)
    g.cyl(u,t,-.228,.019,.019,.029,brass,10,0,pi/2)
    g.beam(u,t,-.241,u+.107,t+.043,-.241,.016,brass)
    g.beam(u+.105,t+.04,-.245,u+.099,t-.37,-.252,.006,brass)
    g.ball(u+.099,t-.382,-.252,.013,.026,.013,brass)
  })
}

// Enamel shades and the supply laid on the ceiling, after the hanging
// lamps and conduit in Taunt POX0146854 and POX0146861.
function pendant(f,x,d,top,drop=.64){
  const g=placed(f,x,-d,0,top-drop)
  g.cyl(0,drop-.019,0,.083,.054,.038,iron,12)
  g.cyl(0,drop/2,0,.011,.011,drop,iron,8)
  g.cyl(0,.072,0,.029,.04,.119,brass,12)
  revolve(g,reliefColour(cream),[[.104,.035],[.094,.055],[.06,.096],[.014,.202],
    [0,.224],[-.009,.22],[-.008,.21],[.045,.092],[.085,.04]],
    {steps:24,range:90})
  g.ball(0,-.015,0,.054,.071,.054,{gas:'#ffebbb',burner:3})
}

function screen(f,{across,line,piers,gaps,thickness:t},h,n){
  const p=across?face(f,0,-line):face(f,line,0,pi/2)
  const passage=n===0&&!across&&Math.abs(line)===1.98
  for(const [x,w] of piers){
    p.box(x,h/2,0,w,h,t,wash)
    p.box(x,.09,0,w,.18,t+.044,green)
    p.box(x,1.046,0,w,.064,t+.053,green)
    if(passage)for(const k of sides){
      for(let j=0;j<6;j++)p.box(x,.245+.14*j,k*(t/2+.007),w,.135,.014,
        material('tile',j===5?'#5c6757':'#d6cbad'))
      p.box(x,1.11,k*(t/2+.018),w,.028,.044,cream)
    }
  }
  for(const [x,w] of gaps){
    const a=passage?2.41:2.193,b=Math.min(a+.48,h-.135)
    p.box(x,(b+h)/2,0,w,h-b,t,wash)
    const u=face(p,x,0)
    for(const k of sides){
      u.box(k*(w/2+.033),b/2,0,.096,b,t+.069,green)
      u.box(k*(w/2+.032),b/2,k*.002,.127,b,t+.022,green)
      u.box(k*(w/2-.012),.11,0,.068,.22,t+.094,iron)
      u.box(0,b,k*(t/2+.029),w+.287,.061,.093,green)
      u.box(0,a+.01,k*(t/2+.02),w+.186,.057,.062,cream)
      clearPane(face(u,0,.13*k,k<0?pi:0),0,(a+b)/2,w,b-a)
    }
    for(const y of [a,b])u.box(0,y,0,w+.174,.084,t+.038,green)
    for(let i=1;i<4;i++)u.box(w*(i/4-.5),(a+b)/2,0,.032,b-a,.074,green)
    u.box(0,.005,0,w,.01,t+.081,brass)
    // The passage pairs stand folded inside their own rooms.
    if(passage){
      const out=line<0?0:pi,g=face(u,0,0,out),kind=x<6?'clear':'boarded'
      doorway(g,{id:'through',width:w-.054,height:a-.04,sill:0,z:0,paired:true,
        walkThrough:'both',kind,paint:'#5a4534',trim:'#435449'})
      if(kind==='clear')for(const k of sides){
        const width=(w-.054)/2-.012,leaf=face(g,k*(w/2-.033),-width/2,-k*pi/2)
        for(const j of sides)clearPane(face(leaf,0,.13*j,j<0?pi:0),0,1.733,width*.636,.888)
      }
    }
  }
}

function platform(f,x,d,w,l){
  const count=Math.ceil(l/.216),step=l/count
  f.box(x,-.196,-d,w,.075,l,plaster)
  for(let j=0;j<count;j++){
    const z=-d+l/2-(j+.5)*step
    const end=x+w/2
    for(let a=x-w/2,i=0;a<end;i++){
      const b=Math.min(end,a+(i?4.86:2.1+j%3*1.14))
      if(b-a>.005)f.box((a+b)/2,-.079,z,b-a-.003,.158,step-.003,upperBoards[(j+i)%3])
      a=b
    }
  }
}

function stairs(f,n){
  const {x,width:w,start,steps,going,back}=well
  const h=cooperFloors[n+1]-cooperFloors[n],rise=h/(steps*2)
  const g=retain(f,'cooper/stair')
  const land=placed(g,x,-(back+turn)/2,0,h/2)
  platform(land,0,0,2*w,back-turn)
  for(const k of sides){
    const p=placed(g,x+k*w/2,-start,0,k<0?0:h)
    const y=j=>-j*rise*k
    for(let j=0;j<steps;j++){
      const z=-(j+.5)*going,top=y(k<0?j+1:j)
      p.box(0,top-.029,z,w-.063,.058,going+.015,scrub)
      p.box(0,top-.029,z-k*(going/2-.009),w-.054,.058,.06,nose)
      p.box(0,top-rise/2,z-k*(going/2-.023),w-.068,rise,.027,oak)
      for(const side of sides){
        p.cyl(side*(w/2-.124),top,z,.006,.007,.005,brass,8)
        const u=side*(w/2-.056)
        for(const t of [.25,.75]){
          const s=j+t
          p.cyl(u,(top+y(s)+.908)/2,-s*going,.012,.012,.908+y(s)-top,iron,8)
          p.cyl(u,top+.014,-s*going,.024,.023,.028,iron,8)
          p.cyl(u,.513+y(s),-s*going,.021,.021,.065,brass,8)
        }
      }
    }
    for(const side of sides){
      const u=side*(w/2-.056)
      for(const delta of [-.187,-.083,.886,.932])
        p.beam(u,delta,0,u,delta+y(steps),-steps*going,delta<0?.112:delta<.9?.044:.069,delta<.9?iron:oak)
      for(const j of [0,steps]){
        const z=-j*going,r=y(j)
        p.box(u,r+.453,z,.084,1.016,.084,iron)
        p.box(u,r+.071,z,.119,.142,.119,green)
        p.cyl(u,r+.96,z,.062,.058,.062,brass,12)
        p.ball(u,r+1.026,z,.056,.056,.056,oak)
      }
    }
  }
}

// POX0146861. Paired uprights under the long girder, with a riveted
// splice and a tie across the flanges where the join bears on a post.
function beam(f,h){
  const p=retain(face(f,0,-3.45),'cooper/girder')
  p.box(0,h-.167,0,17.96,.334,.036,green)
  for(const y of [h-.018,h-.323])p.box(0,y,0,17.96,.036,.236,green)
  for(const k of sides){
    const x=k*2.54
    for(const j of sides){
      p.box(x,h-.173,j*.035,.649,.261,.029,green)
      p.box(x,(h-.34)/2,j*.089,.233,h-.34,.044,green)
      for(const dx of [-.245,-.132,.132,.245])for(const dy of [.091,.179,.256])
        p.cyl(x+dx,h-dy,j*.052,.016,.021,.016,iron,10,0,pi/2)
    }
    p.box(x,(h-.34)/2,0,.128,h-.34,.167,green)
    p.box(x,h-.372,0,.475,.066,.309,green)
    p.box(x,.068,0,.346,.136,.34,iron)
    p.box(x,.157,0,.284,.046,.286,green)
  }
}

function cartway(f){
  timeRecorder(f)
  for(let i=0;i<25;i++){
    const d=(i+.5)*worksDepth/25
    for(const [x,w] of [[0,1.18],[.79,.4],[-.79,.4],[1.415,.85],[-1.415,.85]])
      f.box(x,-.054,-d,w-.003,.108,worksDepth/25-.004,Math.abs(x)===.79?loadingSill:ash)
  }
  for(const k of sides){
    // Fold both leaves back into the cartway, clear of the benches.
    const g=face(f,k*1.548,-12.98,-k*pi/2)
    for(let i=0;i<12;i++)g.box((i-5.5)*.123,1.5,0,.121,2.976,.072,oak)
    for(const y of [.28,1.5,2.72]){
      g.box(0,y,.045,1.47,.104,.042,scrub)
      g.box(0,y,.073,1.36,.061,.019,iron)
      for(const x of [-.58,-.24,.12,.52])g.cyl(x,y,.092,.013,.014,.018,iron,8,0,pi/2)
      g.cyl(-k*.749,y,0,.032,.032,.206,iron,10)
    }
    for(const y of [.89,2.11])g.beam(-.69,y-.526,.049,.69,y+.526,.049,.079,scrub)
    g.box(.551*k,1.117,.112,.028,.256,.058,iron)
    g.box(.551*k,1.117,.15,.026,.227,.036,brass)
    for(const d of [2.8,6.47,10.57])gutterGuard(f,k,d)
  }
}
function gutterGuard(f,k,d){
  const x=k*1.772
  f.cyl(x,.278,-d,.064,.079,.56,iron,10)
  f.ball(x,.56,-d,.064,.039,.064,iron)
  f.cyl(x,.142,-d,.086,.086,.041,iron,12)
}

export function worksInterior(f){
  const ground=placed(f,0,0,0,cooperFloors[0])
  for(const k of sides)ground.obstacle(k*(f.w/2-.16),-endWall/2,.32,endWall)
  ground.obstacle(0,-endWall+.16,f.w,.32)
  for(const [x,d,w,l] of worksPlan[0].blocks)ground.obstacle(x,-d,w,l)
  // The floor is continuous through the two arched doorways. Dark
  // quarry flags catch the wet reflections visible in POX0106035.
  ground.box(0,-.746,-endWall/2,f.w-.32,1.27,endWall-.32,slate)
  for(const k of sides)ground.box(5.45*k,-.056,-worksDepth/2,7.22,.112,worksDepth-.32,ash)
  cartway(ground)
  const n=31,m=26,w=(f.w-.63)/n,l=(endWall-worksDepth-.318)/m
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)
    ground.box((i+.5-n/2)*w,-.055,-worksDepth-(j+.5)*l,w-.004,.11,l-.004,
      material('tile',['#735f4d','#69594c','#736252','#716051'][(i+3*j)%4]))
  for(const [level,y] of cooperFloors.entries()){
    const g=placed(f,0,0,0,y),h=level===3?14.753-y:cooperFloors[level+1]-y-.2335
    if(level){
      const {x,width,start}=well
      platform(g,0,(start+.16)/2,f.w-.32,start-.16)
      for(const k of sides){
        const side=x+k*width,edge=k*(f.w/2-.16)
        platform(g,(side+edge)/2,(start+worksDepth-.16)/2,Math.abs(edge-side),worksDepth-.16-start)
      }
      if(level<3)beam(g,h)
      for(const d of [2.1,4.8]){
        g.box(0,h-.021,-d,17.97,.027,.027,iron)
        for(const u of [-6.58,-3.53,0,3.51,6.65])pendant(g,u,d,h)
      }
    }else{
      for(const x of [-5.48,5.48])pendant(g,x,3.36,h,.83)
      for(const d of [4.55,8.15,11.9])pendant(g,0,d,3.35,.605)
    }
    for(const wall of worksPlan[level].screens)screen(g,wall,h,level)
    if(level<3)stairs(g,level)
    else{
      const x=well.x-well.width/2
      g.box(x,.98,-well.start,well.width,.087,.104,oak)
      for(let i=-5;i<=5;i++)g.cyl(x+i*.122,.49,-well.start,.018,.018,.98,iron,8)
    }
    for(const x of [-7.05,.12,4.01,6.97])pendant(g,x,10.85,h)
    fitRooms(g,worksPlan[level].fittings,level)
  }
  const loft=placed(f,0,0,0,cooperFloors[1]),length=backWall-worksDepth
  platform(loft,(returnWall+f.w/2)/2,(backWall+worksDepth)/2,5.06,length+.32)
  platform(loft,0,(backWall+endWall)/2,f.w-.32,endWall-backWall-.32)
  // Hang the stair lights from the landings above.
  for(let i=1;i<3;i++)pendant(f,well.x,12.71,(cooperFloors[i]+cooperFloors[i+1])/2-.23,.42)
  pendant(f,well.x,12.71,14.75,1.26)
  for(const k of sides)ground.box(k*5.25,1.69,-13.627,7.47,3.38,.093,wash)
  for(const x of [-5.78,0,5.78]){
    pendant(ground,x,25.71,3.4)
    pendant(loft,x,25.71,5.09,1.88)
    loft.box(x,3.54,-25.71,.16,.199,5.12,oak)
  }
  for(const d of [15.6,18.48,21.28]){
    loft.box(6.7,3.54,-d,4.94,.199,.16,oak)
    pendant(loft,6.7,d,3.54)
    pendant(ground,6.7,d,3.4)
  }
  for(const d of [15.6,21.28]){
    ground.box(-2.55,3.921,-d,13.07,.138,.128,green)
    for(const x of [-6.91,-2.81,1.11])pendant(ground,x,d,3.864)
  }
  cooperPlant(ground)
}
