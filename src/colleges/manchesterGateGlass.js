import {mouldings} from '../architecture/nearby.js'
import {archPath,section} from '../architecture/profiles.js'
import {cuspedHead,roundel} from '../architecture/gothic/tracery.js'
import {glassFaces} from '../architecture/masonry/deepOpening.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {reliefColour} from '../architecture/materials.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {clearPane} from '../architecture/plateGlass.js'
import {sides,face} from '../architecture/range.js'
import {fittings} from './manchesterWalk.js'

const stone=reliefColour('#dac3a4','ashlar'),pale=reliefColour('#e1cdae','ashlar')
const lead=reliefColour('#47423c','lead'),iron=reliefColour('#403e37','iron')
const putty=reliefColour('#a79e89','paint'),glass=reliefColour('#4d5456')

// Hills & Saunders and the college's early street photograph show
// largely clear sheets. The rectangular heads to the attic windows and
// near-ground court walk differ from the pairs below the oriels.
// Sash iron, thicknesses and closing beads are deductions. Keep the
// replacement plastic subframes seen in modern views out of the cuts.
function cutwork(g,width,height,n,rails,cusps,eyes,walk,guard){
  const draw=mouldings(g,1300),trace=stoneTrace(draw)
  const clear=walk&&cusps===null
  const glaze=!clear&&stoneTrace(glassFaces(g,1301))
  const depth=walk?.25:.16,jamb=n===2&&width<1.13?.056:.082
  const bar=width/n<.58?.092:.116,r=(width-2*jamb-(n-1)*bar)/(2*n)
  const head=height-jamb,holes=[]
  for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*(2*r+bar)
    let bottom=jamb
    for(const y of rails){
      holes.push({path:[[x-r,bottom],[x-r,y-.051],[x+r,y-.051],[x+r,bottom]]})
      bottom=y+.051
    }
    const rise=Math.min(.349,r*(cusps?1.18:.91)),tip=eyes?head-.436:head
    const spring=tip-rise
    const arc=cusps===null?[[x-r,tip],[x+r,tip]]:
      cusps?cuspedHead(x,spring,r,rise,cusps):archPath(x,spring,r,rise,true,11)
    holes.push({path:[[x-r,bottom],...arc,[x+r,bottom]],grille:guard,small:cusps&&r<.27})
    // The top corners are pierced separately above the ogee points.
    if(cusps&&!eyes)for(const k of sides){
      const at=(u,v)=>[x+k*r*u,tip-v*rise]
      holes.push({small:true,path:[at(.416,0),at(.989,0),at(.989,.317),at(.71,.248),at(.528,.153)]})
    }
    if(eyes)for(const k of sides){
      const centre=x+k*.515*r,rad=r*.403
      const path=roundel(centre,tip+.209,rad,3)
      // Carry the bottom lobe into the fork above the lower light.
      const cut=path.map(([a,b])=>[a,b-.073*Math.max(0,(tip+.209-b)/rad)])
      holes.push({small:true,path:cut})
    }
  }
  const frame=[[-width/2,0],[-width/2,height],[width/2,height],[width/2,0]]
  trace.plane(stone,.014,frame,holes.map(h=>h.path))
  trace.plane(stone,-depth,frame,holes.map(h=>h.path))
  const rear=walk?-.178:-.119
  for(const {path,small,grille} of holes){
    const throat=insetContour(path,small?.009:cusps?.018:.026)
    const lip=insetContour(throat,small?.004:.009)
    const sight=insetContour(lip,.005)
    // A stone splay on each side. On the inner face of the corridor
    // there is no core between the visitor and the lead fixing.
    trace.bevel(pale,path,.014,throat,-.038)
    trace.bevel(stone,throat,-.038,throat,rear+.023)
    trace.bevel(iron,throat,rear+.023,lip,rear+.023)
    trace.bevel(lead,lip,rear+.023,lip,rear+.017)
    trace.bevel(putty,lip,rear+.017,sight,rear+.004)
    trace.bevel(lead,sight,rear+.004,sight,rear-.007)
    trace.bevel(iron,sight,rear-.007,throat,rear-.016)
    trace.bevel(pale,throat,rear-.016,path,-depth)
    if(clear){
      const [[x,y],[,Y],[X]]=sight
      clearPane(face(g,0,.13+rear),(x+X)/2,(y+Y)/2,X-x,Y-y)
      fittings(face(g,(x+X)/2,rear+.154),(X-x)/2+.04,y-.04,Y+.04)
    }else glaze.plane(glass,rear,sight)
    if(grille){
      const [x,y]=sight[0],[X]=sight.at(-1),top=sight[1][1]-.025
      for(let j=0;j<=4;j++){
        const u=x+(X-x)*j/4
        draw(iron,[u-.006,y,rear+.045],[u+.006,y,rear+.045],[u+.006,top,rear+.045],[u-.006,top,rear+.045])
      }
      for(let j=1;j<=8;j++){
        const v=y+(top-y)*j/8
        draw(iron,[x,v-.006,rear+.046],[X,v-.006,rear+.046],[X,v+.006,rear+.046],[x,v+.006,rear+.046])
      }
    }
  }
  const outer=[[-.013,-.012],[-.013,.014],[.004,.034],[.009,.034],[.015,.028],[.021,.028],
    [.021,.033],[.037,.052],[.056,.052],[.071,.028],[.071,-.009]]
  section(frame.slice(0,4),outer,(...pts)=>draw(pale,...pts))
  for(const y of rails)course(g,stone,[[-width/2+jamb,y,0],[width/2-jamb,y,0]],
    [[.013,-.047],[.029,-.047],[.033,-.041],[.033,-.036],[.039,-.036],[.044,-.017],[.044,.003],[.013,.045]])
  // Underside throat is 7 mm high. The bed slopes into a 4 mm flat
  // beside the opening, with returns meeting the jamb arrises.
  course(g,pale,[[-width/2-.069,0,0],[width/2+.069,0,0]],profile(-.008,-.081)
    .projection(.096).drip(.019,.007).projection(.018).ovolo(.007,.009)
    .fillet(.042).weather(.118,.082).fillet(.004).projection(-.022).points)
  if(walk)course(g,stone,[[width/2+.069,0,-depth],[-width/2-.069,0,-depth]],
    [[-.008,-.046],[.072,-.046],[.078,-.041],[.078,-.012],[.07,0],[-.008,0]])
}

// Reuse only the cutwork. Each host owns its cut and the work to
// close the nine centimetres behind the outer leaf of the walk.
export function lights(order,f,id,x,sill,width,height,n,{rails=[],cusps=0,eyes=false,walk=false,guard=false}={}){
  const key=['manchester',width,height,n,rails,cusps,eyes,walk,guard]
  f.opening({id,x,y:sill+height/2,width,height,kind:'tracery',lights:n,bars:rails.length,
    rise:cusps===null?0:.32,pattern:{cusps,rails,eyes}},()=>{
    order.repeat(f,x,sill,0,key,g=>cutwork(g,width,height,n,rails,cusps,eyes,walk,guard))
  })
}
