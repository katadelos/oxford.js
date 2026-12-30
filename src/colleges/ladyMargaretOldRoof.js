import {retain} from '../core/placement.js'
import {costs} from '../core/inspection.js'
import {face,groundLevel,pi,sides} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {gableFace} from '../architecture/gable.js'
import {course} from '../architecture/geometry/moulding.js'
import {loft,revolve,sweep} from '../architecture/geometry/surfaces.js'
import {verge,pitchSection} from '../architecture/roofs/cover.js'
import {eavesGutter,fallPipe} from '../architecture/roofs/eavesIron.js'
import {roofPlanes,roofFootprint} from '../architecture/roofs/roofPlanes.js'
import {gault,paint} from './ladyMargaretOldSash.js'

export const slate=material('slate','#50565d'),eaves=8.62,ridge=12.95
const lead=reliefColour('#686d70','lead'),board=reliefColour(paint)
const pitch=(ridge-eaves)/5.4,lap=.085,build=.079,lip=eaves-.043

// Extend each pitch to its own slate tail, keeping both the ridge
// and the rafter seat on the common datum. The two rear gables have
// different spans and their valleys leave the main ridge at different
// heights. No horizontal fillet is needed behind the dormer.
export function pitchAt(depth,rise){
  const drop=2*lap*rise/depth
  return {depth:depth+2*lap,y:eaves+build-drop,rise:rise+drop}
}
export function rakes(f,span,rise){
  const side=face(f,0,0,-pi/2),bed=eaves+build-pitchSection(span,rise).thickness/2
  for(const k of sides)verge(side,0,bed,0,span/2,rise,k,1,slate)
}

// POX0423112 and POX0025206. Dark gable behind a pair of bright
// braces. The latter plate shows the cheeks carried all the way back
// to the main pitch. Assume slate over boards and a folded lead apron.
function dormer(model,p,wings,name,x,z,sign){
  const foot=eaves+build+.34*pitch,top=foot+1.52,rise=1.08
  const plane=face(p,x,z-sign*.34,sign>0?0:pi)
  const g=model.elevation(name+'-dormer',plane,{width:1.68,base:foot,top:top+rise,wall:paint})
  gableFace(g,{width:1.68,base:foot,eaves:top,rise,wall:paint})
  g.opening({id:'attic',kind:'sash',x:0,y:foot+.79,width:1.26,height:1.25,lights:2,rows:2,trim:paint,sill:paint})
  const run=(top+rise-foot)/pitch,back=1.52/pitch
  // Project the barge beyond the cheek while leaving the intersection
  // with the main roof at exactly the old ridge station.
  const span=.925,rake=rise/.84
  wings.push({x,z:z-sign*(.34+(run-.21)/2),width:run+.21,depth:2*span,
    y:top+rise-span*rake,rise:span*rake,yaw:pi/2})
  loft(g,reliefColour(slate),[.003,.024].map(d=>[[-.84,top,d],[0,top+rise,d],[.84,top,d]]),
    {smooth:false,caps:true})
  sweep(g,board,[[-span,top-(span-.84)*rake,0],[0,top+rise,0],[span,top-(span-.84)*rake,0]],
    [[0,.002],[.122,.002],[.122,.131],[.115,.138],[.105,.138],[.105,.132],
      [.097,.132],[.097,.139],[.027,.139],[.019,.146],[0,.146]],{up:[0,0,1],closed:true,caps:true})
  for(const k of sides){
    const cheek=[[0,foot],[0,top],[-back,top]]
    loft(g,reliefColour('#50565d','cutSlate'),[.76,.84].map(u=>cheek.map(([v,y])=>[k*u,y,v])),
      {smooth:false,caps:true})
    for(let i=0;i<9;i++){
      const a=i/9,b=(i+1)/9,h=foot+1.52*b+.077
      const step=[[a,foot+1.52*a],[b,foot+1.52*b],[b,h],[a,h]]
      if(b===1)step.splice(2,1)
      loft(g,lead,[.84,.852].map(u=>step.map(([t,y])=>[k*u,Math.min(y,top),-back*t])),
        {smooth:false,caps:true})
    }
    g.beam(0,top,.066,k*.447,top+.504,.066,.085,paint)
    g.cyl(k*.414,top+.468,.112,.012,.013,.016,paint,12,0,pi/2)
  }
  g.box(0,top+.495,.069,.094,.99,.098,paint)
  course(g,lead,[[-.865,foot,0],[.865,foot,0]],
    [[-.01,.091],[.02,.091],[.02,.023],[.185,.023-.165*pitch],
      [.185,.034-.165*pitch],[.03,.034],[.03,.102],[-.01,.102]])
}

// Pin the pipe shoes to the gravel and lawn separately. The garden
// ones run considerably farther down the basement wall.
export function rainwater(f,x,width=f.w,centre=0){
  course(f,reliefColour('#796a58','wood'),[[centre-width/2,eaves,0],[centre+width/2,eaves,0]],
    [[-.01,-.173],[.054,-.173],[.054,-.162],[.064,-.162],[.068,-.158],
      [.068,-.132],[.062,-.124],[.062,-.118],[.071,-.118],[.071,.001],[-.01,.001]])
  eavesGutter(f,width,lip,.139,centre)
  if(x!=null)fallPipe(f,x,lip,groundLevel(f,x,.274),.139,.153)
}

// Brown Book p.46 resolves the four little pots at centre. Keep the
// end stacks on the ridge in POX0089595. The oversailing courses,
// flaunching, bell lips and return into the bore are inferred.
function stack(p,[x,z,width,yaw,top]){
  const s=face(p,x,z,yaw),f=costs?costs.stack(s,'villa-stack',x,z):s
  const depth=.76,base=eaves-.03
  f.box(0,(top+base)/2,0,width,top-base,depth,gault)
  const courses=[[-.331,0],[-.321,.033],[-.256,.033],[-.251,.029],
    [-.245,.029],[-.245,.065],[-.24,.072],[-.176,.072],[-.17,.064],
    [-.119,.064],[-.109,.095],[-.103,.104],[-.047,.104],[-.04,.098],
    [-.04,.126],[-.032,.133],[.031,.133],[.038,.123],[.038,.092],[.105,.092]]
  const ring=(h,d)=>roofFootprint({width:width+d*2,depth:depth+d*2}).map(([a,b])=>[a,top+h,b])
  loft(f,reliefColour(gault),courses.map(([h,d])=>ring(h,d)),{smooth:false,caps:true})
  loft(f,reliefColour('#ada28b','render'),[ring(.105,.092),ring(.146,.04),ring(.229,-.101)],
    {smooth:false,caps:true})
  const shelf=retain(f,'pot')
  for(let i=0;i<4;i++){
    const u=(i-1.5)*width/4
    revolve(f,reliefColour('#955939','tile'),[
      [.211,.133],[.252,.133],[.258,.129],[.258,.115],[.27,.108],
      [.72,.091],[.73,.094],[.738,.106],[.753,.112],[.789,.112],[.796,.106],
      [.796,.076],[.79,.072],[.735,.072],[.33,.083]
    ].map(([h,r])=>[top+h,r]),{x:u,tolerance:.0013,creases:[1,3,5,8,9,10,11,12]})
    shelf.cyl(u,top+.334,0,.084,.084,.021,'#322e2a',16)
  }
  return {plan:roofFootprint({x,z,width,depth,yaw}),apron:.139,upstand:.154}
}

export function finishRoof(model,p,wings){
  dormer(model,p,wings,'approach',.12,-4.65,-1)
  dormer(model,p,wings,'garden',.245,6.15,1)
  const openings=[[-6.56,.74,1.72,pi/2,13.8],[.47,.75,1.81,0,13.94],[6.5,.75,1.53,pi/2,13.66]]
    .map(spec=>stack(p,spec))
  roofPlanes(p,{wings,openings,colour:slate,thickness:.089})
}
