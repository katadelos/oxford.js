import {Color} from 'three'
import {stockSection} from '../geometry/stock.js'
import {groundLevel} from '../range.js'

// Compare the exposed brick beds on James Street (POX0027650, 1911)
// with the rendered skirts of East Street, Osney. The return, chamfer
// and number of courses above the ground are estimates. Each length
// keeps a level bed. Take up a fall at a doorway or projecting bay.
const brickFoot=stockSection('brick-foot',[[-.5,-.5],[.5,-.5],[.5,.31],
  [.43,.32],[.43,.34],[.5,.35],[.5,.422],[-.04,.5],[-.5,.5]])
const limeFoot=stockSection('lime-foot',[[-.5,-.5],[.39,-.5],[.39,.34],
  [.5,.36],[.5,.438],[0,.5],[-.5,.5]])

export function domesticFoot(f,face,model){
  const {wall,base,parts}=face
  if(parts.some(p=>p.kind==='shopfront'||p.kind==='passage'))return
  if(!model.elevations.some(e=>e.base<=0&&e.openings.some(o=>
    o.depth<0&&!o.blind&&(o.kind==='sash'||o.kind==='casement'))))return
  const half=f.w/2,centre=(f.facing.left-f.facing.right)/2
  const brick=wall.role==='brick',d=brick?.098:.077
  const tint=new Color(wall.tint).multiplyScalar(brick?.84:.76).getHex()
  const foot=(brick?brickFoot:limeFoot)({role:wall.role,tint})
  const stops=[]
  // The lower leaf of a gable is measured between its two reservations.
  // Both its corners still need the last few inches of return.
  for(const {left,right,bottom} of f.cut.openings){
    if(bottom<.79)stops.push([centre+left-.105,centre+right+.105])
  }
  for(const p of [...parts,...(face.abutments??[])]){
    if(p.y-p.height/2<.79&&Number.isFinite(p.x+p.width))stops.push([p.x-p.width/2,p.x+p.width/2])
  }
  // Let the long course take the corner. The gable beds run into it.
  const end=k=>model.gableEnds?.includes(face.id==='rear'?-k:k)&&
    (face.id==='front'||face.id==='rear')&&(model.gableWall??wall).role===wall.role?d/2:0
  const last=half+end(1)
  let left=-half-end(-1)
  for(const [a,b] of [...stops.sort((p,q)=>p[0]-q[0]),[last,last]]){
    const right=Math.min(a,last),width=right-left
    if(width>.27){
      const x=(left+right)/2
      const bed=groundLevel(f,x,.04)
      const top=Math.max(.152,Math.min(.608,.076*Math.round((bed+(brick?.38:.456))/.076)))
      const low=Math.max(base,Math.min(groundLevel(f,left,.04),bed,groundLevel(f,right,.04))-.22)
      if(top-low>.26)f.box(x,(low+top)/2,0,width,top-low,d,foot)
    }
    left=Math.max(left,b)
  }
}
