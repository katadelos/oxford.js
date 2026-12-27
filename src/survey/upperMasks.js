import {westMasks} from './burfordPastures.js'
import {bridle92} from './asthallPastures.js'
import {millWay,millWalk,copse146,highVerge} from './worshamPastures.js'
import {midMasks} from './widfordPastures.js'

// Reserve the openings as well as their cheeks. Whole lengths of the
// outer field divisions remain in burfordFields, including the returns
// on both sides of the Akeman path and Worsham turnpike footpath.
export const upperMasks=[
  ...westMasks,...midMasks,
  {points:millWay,width:11},{points:millWalk,width:6},
  {points:copse146},{points:highVerge,width:9},
  {points:[[-22182,-4631],[-22043,-4639],[-22038,-4584],[-22179,-4578]]},
  {points:[[-22477,-4432],[-22389,-4488],[-22186,-4659]],width:6},
  {points:[[-22120,-4138],[-22103,-4142]],width:6},
  {points:bridle92,width:5},
  {points:[[-21711,-4500],[-21692,-4397],[-21652,-4199],[-21583,-4221],[-21487,-4230]],width:6},
  {points:[[-21487,-4230],[-21492,-4283],[-21490,-4364],[-21502,-4410],[-21545,-4556]],width:5},
  {points:[[-21149,-3991],[-21142,-4018],[-21115.5,-4092],[-21098,-4134],[-21089,-4152]],width:24},
  {points:[[-21089,-4152],[-21093,-4165],[-21101,-4175],[-21121.15,-4187.4]],width:8}
]
