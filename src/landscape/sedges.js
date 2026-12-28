import * as T from 'three'
import {mouldings} from '../architecture/nearby.js'
import {world} from '../survey/southRoads.js'
import {bankSurface,bankHeight} from '../water/bankSurface.js'
import {heightAt,carriagewayHeight} from './terrain.js'
import {soilNoise} from './v2/groundRegion.js'
import {random,treeSeed} from './v2/random.js'

const blades=['#667038','#8c8b48','#596332','#7c823f','#a08a5c'].map(c=>new T.Color(c))

// Hand-placed pockets can extend up a steep pitched bank. Place the
// stool on the triangle the eye sees, including the cut at a crossing.
export function wetRoot(a,b){
  const [x,z]=world(a,b),h=heightAt(x,z)
  const bank=bankSurface(a,b,h)
  if(!bank||carriagewayHeight(x,z,h)!==h)return
  bank.height=bankHeight(x,z,h,a,b,heightAt,carriagewayHeight)
  return bank
}

// Retain the surveyed breaks for cattle, boats and bridges. In a given
// bed the low fans spread across the lip, with taller culms on the wet
// side. Keep a few long-lived leaves in the distance batch. The finer
// leaves and the season's growth are instanced locally in wetMargin.
export function sedgeBank(f,water,offset,start,end){
  const rand=random(treeSeed(...f.survey(start,offset)))
  let leaf
  for(let x=start+.14;x<end-.1;x+=.35+.67*rand()){
    const z=offset+.46*(rand()-.5),[a,b]=f.survey(x,z)
    const stand=soilNoise(.33*a+.14*b,.32*b-.18*a)
    if(stand+.37*rand()<-.16)continue
    const bank=wetRoot(a,b)
    if(!bank||bank.firm||bank.tread>.08||Math.abs(bank.water-water)>.45||
      bank.distance<-.61||bank.distance>.81||bank.moisture<.14)continue
    leaf??=mouldings(f,110)
    const y=bank.height-f.datum,h=(.54+.31*rand()+.27*stand)*(.58+.44*bank.moisture)
    const phase=rand()*Math.PI*2
    for(let i=0;i<8;i++){
      const turn=i*2.4+phase,s=Math.sin(turn),c=Math.cos(turn)
      const old=i%4===3,H=h*(.56+.53*rand()),d=old?.32+.19*rand():.1+.28*rand()
      const at=(r,t,w)=>[x+c*r-s*w,y+t,z+s*r+c*w]
      const w=.011+.015*rand(),colour=blades[old?4:i%4]
      const l=at(.038,-.095,-w),r=at(.038,-.095,w)
      if(old){
        const p=at(d*.35,.28*H,-.79*w),q=at(d*.35,.28*H,.79*w)
        leaf(colour,l,r,q,p)
        leaf(colour,p,q,at(d,.13*H,0))
      }
      else{
        const p=at(d*.31,.65*H,-.72*w),q=at(d*.31,.65*H,.72*w)
        const rib=at(d*.31+.51*w,.65*H,0),tip=at(d,H*(1.14-d),0)
        leaf(blades[2],l,r,rib)
        leaf(blades[2],l,rib,p)
        leaf(blades[2],rib,r,q)
        leaf(colour,p,rib,tip)
        leaf(colour,rib,q,tip)
      }
    }
  }
}
