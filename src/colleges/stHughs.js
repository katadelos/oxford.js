import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {face} from '../architecture/range.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {plot,buff,red,stone,slate} from './norhamSite.js'
import {villaFront} from './stHughsVilla.js'
import {gardenFront} from './stHughsGarden.js'
import {hallRoof} from './stHughsRoof.js'

const detail={wall:material('brick',buff),red:material('brick',red),
  stone:material('ashlar',stone),slate:material('slate',slate)}
const source='Wright & Wright, 17 & 19 Norham Gardens, pp.12, 22, 25–26, 31–32'

// Late C19 street photograph p.26 and description p.31. The low eaves
// sit behind the hedge. Position, door on the house side and lights inferred.
function outbuilding(p){
  const g=face(p,8.6,-7.44),width=3.76,depth=2.55,eaves=2.64
  const hut=building(g,{id:'st-hughs/gazebo',period:1903,source,width,depth,eaves,
    base:-.6,wall:detail.wall,inferred:'Footprint, openings and roof pitch'})
  g.block(0,-depth/2,width,depth)
  g.box(0,1.02,-depth/2,width-.32,3.24,depth-.32,detail.wall)
  const f=hut.elevation('front',g,{skin:true})
  f.door({id:'yard',width:.88,height:2.02})
  for(const side of [-1,1]){
    f.opening({id:side<0?'left':'right',kind:'fixed',x:side*1.13,y:1.54,width:.65,height:.94,lights:2,rows:2})
    hut.elevation(side<0?'west':'east',face(g,side*width/2,-depth/2,side*Math.PI/2),{width:depth-.32,skin:true})
  }
  const street=hut.elevation('street',face(g,0,-depth,Math.PI),{skin:true})
  street.opening({id:'sash',kind:'sash',x:0,y:1.79,width:.9,height:1.39,lights:1,rows:2})
  g.box(0,eaves-.057,-depth/2,width+.27,.14,depth+.27,detail.red)
  roofPlanes(g,{wings:[{width:width+.4,depth:depth+.4,z:-depth/2,y:eaves,rise:1.91,hip:1.47}],
    colour:slate,thickness:.1})
}

// W&W pp.25–26. Return the open iron leaves along the low wall, clear
// of the steps. Bar spacing and the amount of fold are conjectural.
function gardenGate(s){
  const f=plot(s,-124,-9),iron={ornament:'#363633'}
  for(const [k,length] of [[-1,15],[1,31]]){
    const x=k*(2+length/2+.15)
    f.box(x,-.035,-.32,length-.3,.95,.19,detail.red)
    f.box(x,.485,-.32,length-.3,.11,.25,detail.stone)
    for(const h of [.24,.99])f.box(k*2.525,h,-.41,1.65,.052,.06,iron)
    for(let i=0;i<=11;i++){
      const u=k*(1.7+i*.15)
      f.box(u,.65,-.41,i%11?.028:.061,1.04,.041,iron)
      f.cyl(u,1.215,-.41,.006,.046,.145,iron,6)
    }
    for(const y of [.24,.99])f.box(k*1.8,y,-.331,.074,.101,.191,iron)
  }
}

// 1903, the hockey photograph on p.22. OS 1898 (p.12) and both lawn
// photographs show the extended house. Omit the 1909 chapel link on the
// northward mosaic, the 1926 chapel and the post-war east wing.
// Norham owns the single gate, hedge, trees and open walk towards LMH.
export function stHughs(s){
  const p=plot(s,-118,2.34,.046)
  function range(id,x,width,eaves,ridge,k,joins){
    const model=building(face(p,x,-5.9,Math.PI),{id:'st-hughs/'+id,width,depth:11.8,
      eaves,base:-1,wall:detail.wall,period:1903,source,joins,
      inferred:'Plan scaled to OS. Basement, blind east return and stack offsets estimated.'})
    p.block(x,0,width,11.8)
    p.box(x-k*.08,(eaves-1)/2,0,width-.16,eaves+1,11.48,detail.wall)
    // No window between the two chimney breasts on either of Codd's
    // floor plans (p.25). The east end was buried by later work.
    const end=model.elevation('end',face(p,k*14.3,0,k*Math.PI/2),{width:11.48,skin:true})
    end.gable(0,eaves,-.08,.16,ridge-eaves,11.8,detail.wall,Math.PI/2)
    for(const y of [2.52,6.64])end.box(0,y,0,11.8,.134,.072,detail.red)
    return model
  }
  const villa=range('villa',-5.9,16.8,9.43,13.7,-1)
  const extension=range('extension',8.4,11.8,10.71,14.02,1,[{to:'st-hughs/villa',straight:true}])
  villaFront(p,villa,extension,detail)
  gardenFront(p,villa,extension,detail)
  hallRoof(p,villa,extension,detail)
  outbuilding(p)
  gardenGate(s)
}
