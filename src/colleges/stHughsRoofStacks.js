import {costs} from '../core/inspection.js'
import {retain} from '../core/placement.js'
import {material} from '../architecture/materials.js'
import {face} from '../architecture/range.js'
import {sweep} from '../architecture/geometry/surfaces.js'
import {stockLoft} from '../architecture/geometry/stock.js'
import {roofFootprint} from '../architecture/roofs/roofPlanes.js'

// Slip the pot into the flaunching. The firing taper opens out into a
// rolled lip before returning down the bore. Stack widths and pot shapes
// inferred from the silhouettes on W&W pp.25–26, before the replacements
// noted on p.32. The taller of the new stacks shows five close pots.
const clay=material('tile','#994f36'),mortar=material('render','#a69a82')
const bore=material('iron','#362d28')
const pot=stockLoft('st-hughs-pot',[
  [-.5,.5],[-.307,.5],[-.286,.483],[-.271,.467],[.277,.411],[.322,.415],
  [.327,.443],[.35,.462],[.46,.462],[.5,.445],[.5,.343],[.457,.327],
  [.327,.327],[-.5,.381]
].map(([y,r])=>Array.from({length:20},(_,i)=>{
  const t=i*Math.PI/10
  return [r*Math.cos(t),y,r*Math.sin(t)]
})),true)(clay)

const flaunch=stockLoft('st-hughs-flaunching',
  [[-.5,.5,.5],[-.327,.5,.5],[.446,.413,.322],[.5,.392,.28]].map(([y,x,z])=>
    [[-x,y,z],[x,y,z],[x,y,-z],[-x,y,-z]]))(mortar)

// Codd's two floor plans, p.25. The two outer breasts interrupt the
// west gable. Return the same quirked string to meet both stops and
// slope each exposed shoulder in to the thinner shaft under the slate.
function outerBreast(f,wall,band){
  const base=-.96,top=9.44,half=.83
  f.box(0,(base+top)/2,0,2*half,top-base,.63,wall)
  const bed=retain(f,'breast-bands',380)
  const section=band.stockShape.rings[0].map(([,y,z])=>[z*.08-.004,y*.134])
  for(const y of [2.52,6.64]){
    const path=[[-half,y,.01],[-half,y,.315],[half,y,.315],[half,y,.01]]
    sweep(f,band.paint,path,section,{closed:true,caps:true,range:380})
  }
  const shoulder=stockLoft('st-hughs-breast-shoulder',
    [[-.5,.5,.5],[-.301,.5,.5],[.5,.445,.476]].map(([y,x,z])=>
      [[-x,y,z],[x,y,z],[x,y,-z],[-x,y,-z]]))
  bed.box(0,top+.047,0,1.66,.094,.63,shoulder(wall))
}

// The roof cuts through the plain shaft, so take its plan at the joint
// rather than at the spread of the oversailing crown. Carry the two
// singles at each end of the villa and restore the stack marked removed
// above the west pitch of the 1894 wing. Offsets and flue counts inferred.
export function hallStacks(p,{wall,red,band}){
  const openings=[]
  for(const [x,z,top,width,n] of [
    [-14.29,-2.72,15.61,1.48,3],[-14.29,2.72,15.61,1.48,3],
    [2.26,-2.55,15.66,1.47,3],[2.26,2.55,15.60,1.47,3],
    [5.18,-.12,15.66,2.12,5],[13.88,0,15.47,1.68,4]
  ]){
    const outer=x<0,depth=.6,base=outer?9.534:10.32
    const yaw=outer?-Math.PI/2:Math.PI/2
    const frame=face(p,x,z,yaw)
    costs?.tag(frame,x<2.5?'st-hughs/villa':'st-hughs/extension')
    const f=costs?costs.stack(frame,'hallStacks',x,z):frame
    if(outer){
      outerBreast(f,wall,band)
      p.obstacle(x,z,.63,1.66)
    }
    const collar=top-.398
    f.box(0,(collar+base)/2,0,width,collar-base,depth,wall)
    openings.push({plan:roofFootprint({x,z,yaw,width,depth}),apron:.141,upstand:.135})
    const head=retain(f,'chimney-crown',1600)
    for(const [y,h,out,finish] of [[-1.17,.076,.029,red],[-.36,.076,.037,wall],
      [-.284,.076,.062,red],[-.208,.076,.097,wall],[-.132,.076,.072,wall],[-.067,.054,.066,red]]){
      head.box(0,top+y,0,width+2*out,h,depth+2*out,finish)
    }
    head.box(0,top+.024,0,width+.135,.138,depth+.135,flaunch)
    const spacing=width/n
    for(let i=0;i<n;i++){
      const u=spacing*(i-(n-1)/2)
      head.box(u,top+.332,0,.32,.603,.32,pot)
      head.cyl(u,top+.125,0,.121,.123,.073,bore,20)
    }
  }
  return openings
}
