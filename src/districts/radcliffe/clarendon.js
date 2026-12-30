import {earl} from './clarendonFigures.js'
import {gates,railings} from './clarendonIron.js'
import {approach,passage,throat,spring} from './clarendonPassage.js'
import {columns,entablature} from './clarendonOrder.js'
import {site} from '../../core/site.js'
import {placed} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {surveyPoint} from '../../landscape/terrain.js'
import {world} from '../../survey/southRoads.js'
import {broadLevels,X,Z,c,s,angle,southRise} from './broadLevels.js'
import {arch,ashlar,pressLights,wall,depth,half,bearing} from './clarendonWindows.js'

const ground=(u,v)=>surveyPoint(...world(X+c*u+s*v,Z+c*v-s*u))[2]
const foot=-1.84
export function clarendon(){
  const m=site(0,0,X,Z,-angle),floor=ground(0,-25.2)+3*southRise
  broadLevels.splice(0,broadLevels.length,floor,ground(0,-47.5))
  const wing=placed(m,0,-33.4,0,floor-m.height),front=face(wing,0,-depth,pi)
  const model=building(front,{id:'broad-street/clarendon',period:1905,
    width:2*half,depth:2*depth,base:foot,eaves:14.62,wall,
    roof:{kind:'pitched',rise:2.85,cover:material('lead','#747677')},
    source:'OS 25-inch. POX0066153 (1900–10), POX0101367 (c.1900), POX0119224. Oxford History, Clarendon Building and Nine Muses. HE 1185456, MOX11826. Surviving detail in Street View June 2022, August 2024 and April 2026.',
    inferred:'Pre-1909 Headington stone. Profiles, moulding and frame sections, weathering, colours, passage fittings, hidden roofwork, sculpture poses and ironwork scrolls interpreted.'})
  for(const k of sides){
    const north=k<0
    const f=model.elevation(north?'north':'south',north?front:face(wing,0,depth))
    const end=model.elevation(north?'west':'east',face(wing,k*half,0,k*pi/2),{width:2*depth})
    columns(f,north)
    if(north)gates(f)
    const holes=[],returns=[]
    pressLights(f,holes,{north})
    if(!north)earl(f,holes)
    pressLights(end,returns,{end:true})
    ashlar(f,[[-half,foot],[-throat,foot],...arch(0,spring,throat,throat,40),
      [throat,foot],[half,foot],[half,bearing],[-half,bearing]],holes)
    ashlar(end,[[-depth,foot],[depth,foot],[depth,bearing],[-depth,bearing]],returns)
    const inner=half-.978
    wing.box(k*(inner+throat+.52)/2,(foot+bearing)/2,0,inner-throat-.52,bearing-foot,2*(depth-.943),wall)
    wing.block(k*(half+throat)/2,0,half-throat,depth*2)
  }
  entablature(wing)
  approach(wing,floor,ground)
  passage(wing)
  railings(wing)
}
