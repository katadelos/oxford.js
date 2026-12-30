import {retain} from '../core/placement.js'
import {face,sides} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {masonryFaces} from '../architecture/mitredRange.js'
import {archPath,section} from '../architecture/profiles.js'
import {mouldings} from '../architecture/nearby.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {cubicPath} from '../architecture/geometry/curves.js'
import {cap,loft,revolve} from '../architecture/geometry/surfaces.js'
import {gaugedHead} from '../architecture/masonry/gaugedHead.js'
import {brick,red,cream} from './norhamSite.js'

export const wall=material('brick',brick),rubbed=material('brick',red),paint=material('paint',cream)
const stone=material('ashlar','#c2af8c')
const head=gaugedHead('lmh/paired-lights',27,t=>[[t*.453,-.5],[t*.5,.5]])(wall)
const edge=[[-.004,-.023],[-.004,.009],[0,.014],[.008,.014],[.011,.011],
  [.011,.007],[.015,.007],[.015,.012],[.021,.018],[.03,.018],[.035,.013],[.035,-.019]]
const sillEdge=[[-.153,-.089],[.05,-.089],[.054,-.082],[.062,-.082],[.066,-.089],
  [.089,-.089],[.094,-.084],[.094,-.028],[.09,-.023],[.023,.004],[-.153,.004]]
export const lip=profile(-.016,-.111,.00065).projection(.047).fillet(.01).astragal(.011)
  .fillet(.007).projection(.012).ovolo(.055,.055).projection(.015).drip(.015,.006)
  .projection(.014).line(.005,.005).fillet(.044).weather(.162,.068).points

function mould(f,colour,path,profile){
  const draw=mouldings(f,640)
  section(path,profile,(...points)=>draw(colour,...points),points=>cap(draw,colour,points))
}

// NHLE 1046698, paired twelve-pane sashes in moulded cases. Keep one
// weathered sill below both boxes. Read the continuous pale centre line
// in POX0025205 as the common mullion cover, with a quirk at each rebate.
export function lights(f,id,x,y,h,w,{count=2,columns=3,rows=4,arch=false,
    centre=x,use=y>8?'chamber':'college'}={}){
  const gap=.11,span=count*(w+gap)-gap,a=x-span/2,b=x+span/2
  const bottom=y-h/2,top=y+h/2
  const station=f.survey(centre,0)
  for(let i=0;i<count;i++){
    const u=a+i*(w+gap),v=u+w
    const name=count===1?id:count===2?id+(i?'-right':'-left'):id+'-'+(i-1)
    f.opening({id:name,x:(u+v)/2,y,width:w,height:h,kind:'sash',
      lights:columns,rows,trim:paint,sill:false,chamber:{station,shift:(u+v)/2-centre,use}})
    if(i)f.box(u-gap/2,y,-.028,gap,h,.075,paint)
    mould(f,paint,[[u,bottom],[u,top],[v,top],[v,bottom]],edge)
  }
  course(f,stone,[[a-.083,bottom,0],[b+.083,bottom,0]],sillEdge)
  if(arch)f.box(x,top+.146,-.006,span+.308,.216,.032,head)
}

export function cornice(f,x,y,w,z=0){
  course(f,rubbed,[[x-w/2,y,-.163],[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y,-.163]],
    lip,{caps:false})
}

// Thomas POX0316099 and POX0025205. Two little pendant feet below
// the brick apron. Its arch is a shadow line, left open to the wall.
// Infer the scotia, the projecting lower bed and the return on each foot.
export function apron(f,x,y){
  const g=retain(face(f,x,0),'apron')
  const half=cubicPath([-.69,-.341],[
    [[-.54,-.341],[-.56,-.195],[-.397,-.195]],
    [[-.248,-.195],[-.158,-.156],[0,-.156]]
  ])
  const path=[[-1.074,-.341],...half,...half.slice(0,-1).reverse().map(([u,v])=>[-u,v]),[1.074,-.341]]
  const shape=[[1.074,0],[-1.074,0],...path]
  loft(g,wall,[-.007,.046].map(z=>shape.map(([u,v])=>[u,y+v,z])),{smooth:false,caps:true})
  mould(g,rubbed,path.map(([u,v])=>[u,y+v]),[[0,.017],[0,.056],[.008,.064],
    [.019,.064],[.023,.06],[.023,.055],[.032,.055],[.042,.047],[.044,.021]])
  for(const k of sides){
    const u=k*.947
    g.box(u,y-.397,.018,.254,.112,.056,wall)
    course(g,rubbed,[[u-.102,y-.453,0],[u+.102,y-.453,0]],
      [[-.01,-.116],[.059,-.116],[.067,-.108],[.067,-.078],[.071,-.078],
        [.071,-.071],[.09,-.068],[.106,-.047],[.106,-.039],[.132,-.028],[.132,.009],[-.01,.009]])
  }
  return {x,width:2.148,projection:.046}
}

// The high, pierced terminations silhouette either side of the
// stacks in Taunt's view west. The shape of the central turned knob,
// the extent of the footing and the return behind are conjectural.
function brokenPediment(f,y,w){
  const g=retain(f,'broken-pediment'),r=w/2
  for(const k of sides){
    const path=archPath(0,y+.065,r,.514,false,19).slice(1,19)
      .map(([u,v])=>[-k*u,v])
    if(k>0)path.reverse()
    mould(g,rubbed,path,[[-.085,-.34],[-.085,.069],[-.062,.09],[-.046,.09],
      [-.046,.106],[-.037,.112],[.003,.112],[.043,.153],[.084,.153],[.102,-.38]])
    g.box(k*(r-.158),y+.143,-.114,.238,.398,.39,rubbed)
    g.box(k*.165,y+.442,-.136,.15,.274,.365,rubbed)
  }
  g.box(0,y+.239,-.142,.306,.606,.398,wall)
  revolve(g,rubbed,[[.473,.223],[.513,.223],[.528,.235],[.561,.235],[.583,.152],
    [.612,.134],[.655,.134],[.686,.163],[.732,.176],[.78,.159],[.853,.108],[.91,.069],[.956,0]]
    .map(([v,r])=>[y+v,r]),{z:-.137,tolerance:.001,creases:[1,2,3,6],range:900})
}

// A lower inflection at each outside shoulder and one continuous
// hollow between the two end gables. The head in Benson (facing p.47)
// is visible above the stair roof, well ahead of the first dormer.
// Return the gable over the west valley too, leaving its face blind.
export function dutch(f,id,x,span,eaves,h,w,windowY,end=false){
  const a=span/2,b=w/2,crest=eaves+h,blind=!windowY
  const g=f.elevation(id,face(f,x,0),{base:eaves,top:crest,width:w,skin:true,wall})
  g.box(0,eaves+h/2,-.25,w,h,.18,wall)
  if(!blind){
    lights(g,'attic',0,windowY,2.23,.845)
    cornice(g,0,windowY+1.328,1.94)
  }
  // Run the same courses out from the attic jambs to the curved coping.
  const bond=masonryFaces(g,wall)
  for(const k of sides){
    const inner=end&&k*x<0
    const low=eaves+(inner?2.99:end?1.284:.93),high=crest-.658
    const curve=inner?
      cubicPath([a,low],[[[a-.82,low],[b,high-.68],[b,high]]]):
      cubicPath([a,low],[[[a-.031,low+.495],[b+.054,high-.705],[b,high]]])
    const path=curve.map(([u,v])=>[k*u,v])
    const shape=[[k*a,eaves],...path,[k*b,eaves]]
    if(k<0)shape.reverse()
    const [back,front]=loft(g,wall,[-.34,0].map(z=>shape.map(([u,v])=>[u,v,z])),
      {smooth:false,range:1200})
    for(const panel of [back.reverse(),front])cap((_,...p)=>bond(...p),wall,panel)
    const run=k>0?path.slice().reverse():path
    mould(g,rubbed,run,[[-.058,-.369],[-.058,.031],[-.05,.04],[-.033,.04],
      [-.033,.05],[-.024,.056],[.019,.056],[.025,.05],[.036,-.126],[.027,-.369]])
    if(!inner)g.box(k*(a-.094),low-.049,-.141,.21,.126,.412,rubbed)
  }
  cornice(g,0,crest,w+.104)
  if(!blind)brokenPediment(g,crest+.1,w+.18)
}
