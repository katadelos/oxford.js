import {Color} from 'three'
import {profile,course} from '../../architecture/geometry/moulding.js'
import {samples,sweep,revolve} from '../../architecture/geometry/surfaces.js'
import {glazedLight} from '../../architecture/windows/lights.js'
import {face,pi,sides} from '../../architecture/range.js'

const lime=new Color('#dfd3b9'),ash=new Color('#c7b494')
const fascia=profile(0,0,.004).projection(.125).fillet(.044).ovolo(.056,.064)
  .fillet(.043).projection(.082).fillet(.056).cymaRecta(.073,.086).fillet(.033).points
const cap=profile(-.01,0,.004).projection(.102).fillet(.024).ovolo(.046,.043)
  .projection(.041).fillet(.034).weather(.18,.036).points

export function crown(f,x,y,z,width,large=false){
  course(f,lime,[[x-width/2,y,z],[x+width/2,y,z]],large?fascia:cap)
}

// Oxford History, Market detail 1904. The shallow triangular caps spring
// from a wide horizontal bed, with the centre clear of the attic sills.
export function marketPediment(f,x,y,z,w,h){
  const g=face(f,x,z)
  g.gable(0,y,-.117,.246,h,w,'#cfbf9f',pi/2)
  crown(g,0,y-.117,0,w+.189)
  course(g,lime,[[-w/2-.035,y,.012],[0,y+h+.017,.012],[w/2+.035,y,.012]],cap)
}

export function webberDress(f){
  crown(f,0,12.51,.06,f.w,true)
  for(const k of sides){
    const x=k*f.w*.241
    marketPediment(f,x,9.74,.914,3.22,.72)
    for(const y of [4.31,6.689,7.267,9.529])crown(f,x,y,.86,3.112)
    // Framed spandrels between the two tiers of box sashes.
    for(let j=-1;j<=1;j++){
      const u=x+j*.93
      f.box(u,7.04,.859,.825,.352,.072,'#bfb294')
      for(const a of sides){
        f.box(u+a*.398,7.04,.919,.039,.351,.068,'#e6d8bd')
        f.box(u,7.04+a*.154,.919,.787,.041,.068,'#e6d8bd')
      }
    }
  }
}

// Frith, 1907. A broad central sash and two narrow sidelights
// over each walk, on turned balusters immediately above the entablature.
export function marketWalk(f){
  for(const [x,w,n] of [[-1.035,.553,1],[0,1.174,3],[1.035,.553,1]]){
    f.opening({kind:'sash',id:x<0?'upper-left':x>0?'upper-right':'upper',x,y:8.47,width:w,
      height:1.637,lights:n,rows:4,trim:'#e1d4b8',sill:'#c3ad89'})
  }
  crown(f,0,7.498,0,3.018)
  f.bay({id:'oriel',x:0,y:5.605,width:3,height:1.948,projection:.83,lights:3,
    columns:2,rows:4,surround:'#e1d4b8'})
  marketPediment(f,0,6.86,.889,2.274,.453)
  crown(f,0,6.606,.779,3.31)
  for(let j=-5;j<=5;j++)revolve(f,lime,[[4.034,.107],[4.102,.108],[4.129,.057],[4.182,.093],
    [4.224,.094],[4.339,.046],[4.388,.054],[4.408,.085],[4.451,.093]],{x:j*.284,z:.991,steps:8})
  f.box(0,4.461,.991,3.326,.097,.238,'#deceb1')
  for(const d of sides){
    const x=d*1.82
    revolve(f,lime,[[-.65,.237],[.299,.237],[.341,.206],[.388,.226],[.45,.181],
      [3.199,.149],[3.224,.183],[3.273,.183],[3.279,.156],[3.359,.16],
      [3.424,.217],[3.471,.232],[3.514,.239]],{x,z:.27,steps:12})
    f.box(x,3.536,.27,.526,.105,.538,'#d2c19e')
    f.box(d*1.407,5.626,.903,.107,2.077,.164,'#d8c7aa')
  }
}

// Matthison's lunette in the central pediment. The glazing is on
// the tympanum, with a raised archivolt and a separate weathered sill.
export function marketLunette(f){
  marketPediment(f,0,10.469,.25,14.78,3.71)
  const arc=samples(24,t=>[-1.11*Math.cos(t*pi),11.801+1.11*Math.sin(t*pi)])
  glazedLight(f,[[-1.11,11.516],...arc,[1.11,11.516]],.284,{glass:'#394242',
    grid:{columns:[.2,.4,.6,.8],rows:[.201,.48,.754],gauge:.026}},680)
  sweep(f,ash,arc.map(([x,y])=>[x,y,.257]),[[0,0],[0,.105],[.074,.105],[.096,.146],[.16,.145],[.16,0]],{up:[0,0,1]})
  for(const x of [-1.14,-.333,.333,1.14]){
    const h=Math.sqrt(Math.max(0,1.24-x*x))+.298
    f.box(x,11.516+h/2,.355,.092,h,.153,'#e0d1b2')
  }
  crown(f,0,11.381,.226,2.63)
}
