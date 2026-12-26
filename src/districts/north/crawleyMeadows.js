import {willow} from '../../landscape/trees.js'
import {parcel,path,pasture,gravel} from '../../landscape/cover.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'
import {parcels,paths,boundaries,cropAngle} from '../../survey/crawleyLandscape.js'
import {newMill} from './crawleyNewMill.js'
import {crawleyFields} from './crawleyFields.js'
import {apleyBarn} from './crawleyVillage.js'

const rush={colour:'#728446',height:.51}

export function crawleyMeadows(g){
  newMill(g)
  farmlandV2(g,{parcels,paths,boundaries,cropAngle})
  crawleyFields(g)
  // SP3410, Apley Barn. Reed symbols in 194a enclose a wet field
  // with a small dry plot beside the western bridge. Leave the
  // marked path and both deck approaches outside the field hedge.
  parcel([[-16621,-4216],[-16615,-4237],[-16416,-4215],[-16428,-4165],
    [-16482,-4171],[-16481,-4190],[-16517,-4194],[-16520,-4176],[-16588,-4191]],rush)
  parcel([[-16517,-4194],[-16481,-4190],[-16482,-4171],[-16520,-4176]],pasture)
  for(const [x,z] of [[-16610,-4224],[-16574,-4200],[-16522,-4189],[-16459,-4191],[-16435,-4179]])
    willow(g,x,z,5.61+Math.sin(z))
  parcel([[-16644,-4186],[-16624,-4181],[-16600,-4171],[-16601,-4162],[-16643,-4168]],gravel)
  path([[-16624,-4192],[-16625,-4177],[-16624,-4161],[-16614,-4139],[-16600,-4137],
    [-16596,-4134],[-16591,-4100],[-16584,-4069],[-16581,-4058],[-16575.2,-4047.5]],3.18,gravel)
  apleyBarn()
}
