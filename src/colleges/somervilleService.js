import {streetRange} from '../architecture/stoneRange.js'
import {brickHead,gradedSill,run,stack} from '../architecture/range.js'
import {material} from '../architecture/materials.js'

const stock=material('brick','#b38b68'),rust=material('brick','#9f6550')
const paint=material('paint','#aca996'),green='#425349'

// The 1879 property plan shows a break on the infirmary boundary and
// a detached block across the yard. The later north sheet continues
// the long roof line. Retain the earlier gap and the surveyed far ends.
// Uses, vents, stair position and door counts are inferred.
function range(id,from,to,depth,eaves,rise,wall){
  const s=run(...from,...to)
  const site={id:'somerville/'+id,period:1900,source:'Through the decades plate 3, 1879 plan and OS north',
    from,to,depth,eaves,wall,gableEnds:[-1,1],roof:{rise,cover:'#575559'}}
  const {front,rear,ends}=streetRange(site,s)
  for(const f of [front,rear,...Object.values(ends)]){
    f.moulding({y:.17,mitres:[1,1],profile:[[0,-.44],[.055,-.44],[.055,.14],[0,.19]],colour:'#795848'})
    f.moulding({y:eaves-.38,mitres:[1,1],profile:[[0,-.08],[.07,-.08],[.07,.08],[0,.08]],colour:'#915641'})
  }
  for(const f of Object.values(ends)){
    f.opening({id:'loft',kind:'fixed',x:0,y:eaves+.47,width:.6,height:.68,lights:1,rows:2,trim:paint})
  }
  return {s,front,rear,ends}
}

function window(f,id,x,y,width=.88,height=1.25){
  f.opening({id,kind:'casement',x,y,width,height,lights:2,rows:3,bars:0,trim:paint})
  brickHead(f,x,y+height/2,width,'#904d39')
}
function door(f,id,x,width=1.03,height=2.17){
  const sill=gradedSill(f,x,width)
  f.door({id,x,width,height,sill,kind:'boarded',paired:width>1.4,paint:green})
  brickHead(f,x,sill+height,width)
}

export function somervilleService(){
  const store=range('stores',[15.51,-539.18],[28.64,-545.02],5.26,4.88,1.88,stock)
  for(const [i,u] of [-4.34,0,4.34].entries()){
    door(store.front,'store-'+i,u,2.58,2.53)
    window(store.front,'hay-'+i,u,3.64,1.01,.93)
  }
  window(store.ends[-1],'west',0,1.72)
  window(store.ends[1],'east',0,1.72)

  const yard=range('yard',[34.43,-547.6],[63,-560.32],5.26,5.94,2.09,rust)
  // Retain a quiet party wall along the hospital. Break the run of
  // chamber windows at the stair and bring the outer door under it.
  for(const [i,x] of [-13.55,-10.49,-7.43,-3.31,.04,3.4,6.76,10.12,13.48].entries()){
    const stair=i===3
    if(stair||i===7)door(yard.front,'yard-'+i,x)
    else window(yard.front,'room-'+i,x,1.59,1.11,1.46)
    window(yard.front,'upper-'+i,x,stair?3.63:4.39,.96,stair?1.77:1.36)
  }
  for(const x of [-8.96,5.08,11.8])stack(yard.s,x,7.58,-2.63,2,rust)
  for(const f of Object.values(yard.ends))window(f,'end',0,4.25)
  door(yard.ends[-1],'lane',0)

  // OXSCW17 §1.3.18 dates the coach-house replacement to 1898.
  // Attribution to the detached cross range rather than the boundary
  // stores is provisional. The planned continuation was never built.
  const cross=range('hostel',[39.25,-528.36],[34.25,-539.24],5.53,6.06,2.09,stock)
  for(const f of [cross.front,cross.rear]){
    for(const [i,x] of [-4.25,-1.48,1.48,4.25].entries()){
      if(i===1)door(f,'entry',x)
      else window(f,'work-'+i,x,1.61,1.19,1.57)
      window(f,'upper-'+i,x,4.48)
    }
  }
  for(const y of [1.67,4.48])window(cross.ends[-1],'drive-'+y,0,y,1.34,1.49)
  door(cross.ends[1],'court',0,1.76)
  stack(cross.s,2.86,7.86,-2.76,3,stock)
}
