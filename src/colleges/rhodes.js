import {stMaryHall} from './stMaryHall.js'
import {courtWing,courtGate} from './rhodesCourt.js'
import {statues} from './rhodesCarving.js'
import {wing} from './rhodesWings.js'
import {rhodesGate} from './rhodesGate.js'
import {run,face,ash,slate,sides,pi} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {streetRange,stoneLight} from '../architecture/stoneRange.js'

// Oriel, Champneys 1911. OS city plate and Earth plan at 611,266.
// Oxford History, High 95–101 (2018 photograph and Pegram figures),
// HE 1046662. Figure poses and the folds of the costumes are approximations.
const dressed=material('weatheredAshlar',ash),limestone=material('weatheredAshlar','#c4b699'),cover=material('slate',slate)
const evidence={period:1911,source:'Oxford History, 95–101 High Street. Champneys, 1911. HE 1046662. Front and figures photographed in 2018.',
  inferred:'OS and surviving building plan. Wing depths, sculptural relief, carving, rear and side lights.'}
const name=part=>'high-street/95-101/'+part

export function rhodes(){
  stMaryHall()
  const front=run(627.2,258.94,592.8,266.65),d=9.68
  const range=(id,f,n,depth,k)=>{
    const {model,rear}=wing(id,f,n,depth,k,evidence,dressed,limestone,cover)
    courtWing(id,model,rear)
  }
  for(const k of sides){
    const w=(front.w-6)/2
    const f=face(front,k*(3+w/2),0)
    f.w=w
    range(k<0?'east':'west',f,4,d,k)
  }
  const step=(front.w-6)/8
  statues(front,'gown',[-3,-1,1,3].map(i=>{
    const wall=Math.abs(i)===3?.53:0
    return {x:Math.sign(i)*3+step*i,y:6.241,z:wall+.279,wall}
  }))
  const court=rhodesGate(front,d,evidence,dressed,limestone,cover)
  courtGate(court)
  const side=face(front,front.w/2,-d-3.35/2,pi/2)
  side.w=3.35
  const {front:west,model,rear}=streetRange({...evidence,id:name('oriel-street'),
    depth:8.14,eaves:10.31,wall:dressed,storeys:[2.42,7.24],gableEnds:[],
    roof:{kind:'flat',cover,rise:0}},side,f=>f.box(0,10.365,-4.07,f.w,.11,8.14,'#737575'))
  for(const [j,y] of [2.42,7.24].entries())stoneLight(west,'floor-'+j,0,y,1.61,2.54,2)
  for(const y of [.72,4.54,9.89,10.27])west.box(0,y,.05,side.w,.153,.24,dressed)
  courtWing('oriel-street',model,rear)
  range('magpie-lane',run(631.45,278.025,629.32,268.38),2,6.44,0)
}
