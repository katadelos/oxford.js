import {balustrade} from '../architecture/circulation/stairs.js'
import {Color} from 'three'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {face,run,pi,gradedSill} from '../architecture/range.js'
import {facingDepth} from '../core/facade.js'
import {mouldings} from '../architecture/nearby.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {sweep} from '../architecture/geometry/surfaces.js'
import {pediment,entablature,sill} from '../architecture/classical/portico.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {ivy} from '../landscape/shoots.js'
import {dormers} from './queensWilliamson.js'
import {roofStack} from '../architecture/roofs/assembly.js'
import {downpipe} from '../architecture/roofs/rainwater.js'

const wall=material('ashlar','#c6b28f'),depth=5.35,eaves=10.7
const stone=new Color('#c6b28f'),dress=new Color('#d8c6a6')
const dark=material('ashlar','#8d7d65'),sides=[-1,1]
const levels=[1.85,5.35,8.63],heights=[2.16,2.27,1.57]

function frame(f,x,y,w,h,plain=false){
  const r=w/2,top=y+h/2,b=y-h/2
  const strip=plain?[[0,-.11],[0,.071],[.129,.071],[.129,-.014]]:
    [[0,-.091],[0,.046],[.036,.067],[.085,.067],[.085,.097],[.114,.123],[.154,.123],[.154,-.01]]
  sweep(f,dress,[[x-r,b,0],[x-r,top,0],[x+r,top,0],[x+r,b,0]],strip,{up:[0,0,1]})
}

// The two pediments are just above the door heads, below the first
// stringcourse. The upper lights retain the same axial spacing.
function entrance(f,x,i){
  const step=gradedSill(f,x,2.08,.181,.37)
  f.door({x,id:'stair-'+i,width:1.39,height:2.67-step,sill:step,paint:'#40352c',trim:'#806d52'})
  frame(f,x,1.43,1.43,2.58)
  for(const k of sides)f.box(x+k*.866,step+.091,.163,.241,.39,.421,wall)
  f.box(x,step-.218,.369,2.08,.235,.73,wall)
  sill(f,{x,y:2.89,width:1.93,style:'georgian'})
  pediment(f,{x,y:2.98,z:.286,width:2.02,rise:.42,depth:.31,colour:dress})
}

function bay(f,i){
  const x=i*f.w/13
  for(const [j,y] of levels.entries()){
    if(!j&&Math.abs(i)===3){
      entrance(f,x,i+7)
      continue
    }
    const w=1.19,h=heights[j]
    f.opening({id:'room-'+(i+7)+'-'+j,x,y,width:w,height:h,kind:'sash',lights:3,rows:j===2?4:6})
    frame(f,x,y,w,h)
    f.box(x,y+h/2+.17,.102,.216,.32,.223,wall)
    if(j!==2)sill(f,{x,y:y+h/2+.361,width:1.64,style:'georgian'})
  }
}

function pipes(f,positions){
  for(const x of positions)downpipe(f,{colour:new Color('#837e74'),path:[
    [x,10.04,.15],[x,9.71,.15],[x,9.53,.204],[x,.33,.204],[x,.17,.295]]})
}

export function queensNorth(){
  const s=run(780.48,129.91,812.738,130.925),width=s.w
  // The back of Williamson meets the south face at 812.738,130.925
  // and runs obliquely to 811.99,125.84. Stop the lane skin there.
  const taper=.956,w=width-taper
  const model=building(s,{id:'queens/north',period:1910,width,depth,eaves,base:-1.2,wall,
    outline:[[-width/2,0],[width/2,0],[width/2-taper,-depth],[-width/2,-depth]].map(p=>s.survey(...p)),
    source:'OS east plate, HE 1369657. Picture Oxon POX0411005 (1987–89), court. POX0070133 (1900–05), ivy. Queen’s Lane Street View July 2022, 787.45,118.76 and 807.79,118.48. Earth 790,139 roof plan.',
    inferred:'Surviving masonry assumed for 1910. Joinery profiles, blocked lights, stack and dormer heights.'})
  const court=model.elevation('front',s,{skin:true})
  const lane=model.elevation('lane',face(s,-taper/2,-depth,pi),{skin:true,width:w})
  court.block(-taper/2,-depth/2,w,depth)
  court.box(-taper/2,(eaves-1.2)/2,-depth/2,w,eaves+1.2,depth-2*facingDepth,wall)
  for(let i=-6;i<=6;i++)bay(court,i)
  laneSide(lane)
  const edge=width/2-taper
  court.box(edge+taper/2,(eaves-1.2)/2,-facingDepth/2-.18,taper,eaves+1.2,.36,wall)
  const draw=mouldings(court,960)
  for(const y of [eaves,-1.2])draw(stone,[edge,y,0],[width/2,y,0],[edge,y,-depth])
  draw(stone,[edge,-1.2,-depth],[edge,eaves,-depth],[width/2,eaves,0],[width/2,-1.2,0])
  entablature(court,{width,y:9.82,height:.88,depth:.192,colour:dress})
  for(const y of [3.54,6.94])course(court,dress,[[-width/2,y,0],[width/2,y,0]],
    profile(-.023,0).projection(.15).fillet(.065).ovolo(.052,.056).fillet(.05).weather(.17,.023).points)
  pipes(court,[-.5,6.5].map(i=>i*width/13-.17))
  attic(model,court,width,w)
  // The period photograph shows growth on the Library side of this
  // range. Its eastern limit is hidden by the tree in the court.
  const pitch=width/13
  ivy(court,[[-5.55*pitch,5.13,.057,.49,5.02],[-4.5*pitch,4.98,.082,.43,4.87],
    [-3.54*pitch,4.08,.061,.31,3.71],[-4.86*pitch,3.55,.14,3.42,.44],
    [-4.74*pitch,7.01,.132,3.26,.53],[-5.23*pitch,9.91,.19,2.79,.44],
    [-5*pitch,.49,.089,2.82,.47]])
}

// Queen's Lane looking south. Offsets run from the Library end eastwards.
// The west guard, central pipe between paired sashes, grilles and blocked
// reveals survive. Glare and blurring obscure part of the middle bay.
function laneSide(f){
  const offset=u=>f.w/2-u
  const schedule=[[1.03,true],[6.11,false],[11.12,false],[16.08,false],
    [19.52,true],[21.39,true],[25.71,false],[30.21,true]]
  for(const [i,[u,open]] of schedule.entries()){
    const x=offset(u)
    for(const [j,y] of levels.entries()){
      if(j===0&&!open)continue
      const h=j===2?1.42:2.05,w=.57
      if(open){
        f.opening({id:'lane-'+i+'-'+j,kind:'sash',x,y,width:w,height:h,lights:2,rows:j===2?4:6})
        if(!j){
          for(const k of [-1,0,1])f.box(x+.143*k,y,.025,.026,h,.027,'#524d48')
          f.box(x,y,.027,w,.04,.042,'#524d48')
        }
      }else{
        f.part('blind-'+i+'-'+j,{kind:'blind',x,y,width:w,height:h})
        f.cut(x,y,w,h)
        f.box(x,y,-.122,w,h,.062,wall)
        f.box(x,y-h/2-.046,.017,w+.31,.09,.23,wall)
      }
      frame(f,x,y,w,h,true)
    }
  }
  for(const u of [12.52,26.22]){
    const x=offset(u)
    f.opening({id:'grille-'+u,x,y:1.24,width:.45,height:.49,kind:'fixed',lights:1,rows:1})
    for(const k of [-1,0,1])f.box(x+k*.11,1.24,-.024,.032,.44,.037,'#454244')
  }
  f.course({y:1.18,height:4.69,z:.004,depth:.026,material:dark})
  for(const y of [3.67,7.12])sill(f,{y,width:f.w,style:'continuous',colour:dress})
  entablature(f,{width:f.w,y:10.11,height:.59,depth:.13})
  pipes(f,[offset(.35),offset(20.46),offset(30.96)])
}


// Narrow slots above the court windows alternate with solid piers.
// Roof survey: stacks on the lane slope, dormers facing into the court.
function attic(model,f,width,laneWidth){
  const pitch=width/13,xs=[]
  for(let i=-6;i<=6;i++){
    const x=i*pitch
    xs.push(x)
    balustrade(f,{path:[[x-.69,eaves,-.117],[x+.69,eaves,-.117]],height:.63,spacing:.28})
  }
  for(let i=0;i<=13;i++){
    const end=i===0||i===13,w=(pitch-1.38)*(end?.5:1)
    const x=(i-6.5)*pitch+(end?Math.sign(6.5-i)*w/2:0)
    f.box(x,eaves+.366,-.115,w,.732,.32,wall)
  }
  f.box(0,eaves+.78,-.103,width,.138,.392,wall)
  dormers(model,f,'attic',xs,width,eaves)
  const a=width/2,peak=eaves+2.39
  const openings=[]
  for(const x of [-11.84,-4.14,4.94,12.62]){
    openings.push(roofStack(f,{x,z:-4.62,width:1.48,depth:.56,flues:3,
      base:eaves+.16,shoulder:peak-.32,sill:peak+.17,top:peak+1.48,pots:false,colour:stone}))
    for(const k of [-1,0,1])f.box(x+k*.494,peak+1.779,-4.62,.313,.025,.319,'#3b3533')
  }
  const slope=[[-a,eaves,-depth],[laneWidth-a,eaves,-depth],[a,peak,-2.75],[-a,peak,-2.75]]
  roofPlanes(f,{faces:[slope],openings,colour:'#82685f',seams:false})
  const draw=mouldings(f,960)
  for(const k of sides)draw(stone,[k*a,eaves,-2.75],[k*a,peak,-2.75],
    [k<0?-a:laneWidth-a,eaves,-depth])
}
