import {placed} from '../core/placement.js'
import {stockLoft} from './geometry/stock.js'
import {samples,sweep} from './geometry/surfaces.js'
import {material,reliefColour} from './materials.js'

// The low pair of bits selects output and colour. The next pair selects
// the glass or shade. Radii in metres and beam fits are inferred.
const fittings={bare:0,hood:1,opal:2,reflector:3}
export function lampOptics(burner,enclosure){
  if(!Object.hasOwn(fittings,enclosure)||!Number.isInteger(burner)||burner<0||burner>3)
    throw Error('Unknown lamp optics')
  return burner+4*fittings[enclosure]
}

// Cast standard sections. Keep a single set of iron patterns across
// the streets. Dimensions and flutes inferred. The lantern and arc
// positions come from the individual lighting surveys.
const iron='#313633',sides=[-1,1]
const enamel=tint=>({...material('iron',tint),ornament:tint})
const black=enamel(iron),brass={...material('brass','#967344'),ornament:'#967344'}
function casting(name,n,section){
  return stockLoft('lamp-'+name,section.map(([y,r,flute=0])=>samples(n,(t,i)=>{
    const a=t*2*Math.PI,d=r-(i%3===1?flute:0)
    return [d*Math.sin(a),y-.5,d*Math.cos(a)]
  },true)))
}
const foot=casting('base',24,[[0,.479],[.036,.5],[.115,.5],[.122,.472],[.148,.472],
  [.164,.434],[.196,.412],[.214,.412,.033],[.667,.354,.033],[.683,.354],
  [.72,.316],[.742,.302],[.755,.373],[.793,.373],[.824,.317],[.856,.261],
  [.881,.259],[.909,.305],[.942,.305],[.952,.243],[1,.206]])
const collar=casting('neck',12,[[0,.357],[.14,.398],[.2,.48],[.41,.5],[.521,.478],
  [.571,.378],[.75,.362],[.839,.442],[.938,.443],[1,.345]])
const roof=casting('hood',4,[[0,.5],[.087,.5],[.133,.454],[.183,.447],
  [.662,.209],[.78,.191],[.802,.147],[.947,.146],[1,.137]])
const vent=casting('vent',10,[[0,.469],[.171,.5],[.362,.379],[.401,.292],
  [.575,.241],[.664,.313],[.822,.305],[.919,.246],[1,.055]])

// High Street, POX0101496 (1895–1905). Tapered four-pane light with
// a flared rain hood, narrower drum and a projecting bottom cage.
// Infer the post fittings from the former Local Board gas lights.
export function gasStandard(f,{post=iron,y=3.56,h=.54,r=.28,base=.19,tint='#e4dabb',rest=true}={}){
  const paint=enamel(post),lo=y-h/2
  const width=.371
  f.box(0,.437,0,width,1.054,width,foot(paint))
  f.cyl(0,(lo+.781)/2,0,.047,.076,lo-1.023,paint,12)
  f.box(0,.974,0,.194,.146,.194,collar(black))
  f.box(0,lo-.218,0,.181,.152,.181,collar(black))
  if(rest){
    f.cyl(0,lo-.458,0,.024,.024,.76,black,8,Math.PI/2)
    for(const k of sides)f.ball(k*.369,lo-.458,0,.038,.038,.038,black)
  }
  gasLantern(f,{y,h,r,base,tint})
}

export function gasLantern(f,{y,h,r,base,tint,burner=h<.25?3:h<.48?0:1,enclosure='hood'}){
  const lo=y-h/2,hi=y+h/2
  f.cyl(0,lo-.112,0,.074,.061,.121,black,10)
  f.cyl(0,lo-.028,0,base+.02,.06,.075,black,4)
  f.cyl(0,y,0,r,base,h,{gas:tint,burner:lampOptics(burner,enclosure)},4)
  for(const k of sides){
    const a=base+.006,b=r+.006
    f.beam(k*a,lo,0,k*b,hi,0,.026,black)
    f.beam(0,lo,k*a,0,hi,k*b,.026,black)
    f.beam(k*.068,lo-.201,0,k*(base-.012),lo-.017,0,.016,black)
    f.beam(0,lo-.201,k*.068,0,lo-.017,k*(base-.012),.016,black)
  }
  const span=(r+.068)*2
  f.box(0,hi+.117,0,span,.254,span,roof(black))
  f.box(0,hi+.306,0,.13,.172,.13,vent(black))
}

// Oxford History, Victorian electric street lamps. Jackson's Oxford
// Journal, 14 Oct 1893. POX0101678 (1911) gives the tall tapered foot,
// triple collar and narrow shaft. Follow the rising crook, inside curl
// and suspended drop on Cornmarket in POX0101848, c.1900–1910.
export function arcStandard(s,x,z,dx,dz){
  const f=placed(s,x,z,Math.atan2(-dz,dx),0)
  f.box(0,.648,0,.379,1.436,.379,foot(black))
  f.cyl(0,4.572,0,.053,.087,6.84,black,12)
  for(const [h,w] of [[1.345,.239],[1.555,.204],[3.53,.182],[7.28,.192],[7.953,.172]]){
    f.box(0,h,0,w,.121,w,collar(black))
  }
  f.box(0,8.119,0,.17,.251,.17,vent(black))
  // Access door in the pedestal. Do not distribute surviving numbers
  // among the kerb sites whose positions were inferred.
  f.box(.135,.578,0,.032,.481,.14,black)
  f.box(.154,.579,0,.009,.427,.108,enamel('#383932'))
  for(const k of sides)f.cyl(.16,.579+k*.184,0,.011,.011,.015,brass,6,Math.PI/2)
  const rail=reliefColour(iron,'iron')
  const bow=samples(24,t=>[1.22*t*t*(3-2*t),7.28+t*(2.9-2.26*t),0])
  sweep(f,rail,bow,samples(8,t=>[.029*Math.sin(2*Math.PI*t),.029*Math.cos(2*Math.PI*t)],true),
    {range:380,up:[0,0,1],smooth:true,closed:true,caps:true})
  const [seatX,seatY]=bow[10],radius=.304
  const scroll=samples(24,t=>{
    const a=t*2.49*Math.PI,r=radius-.26*t
    return [seatX+r*Math.sin(a),seatY-radius+r*Math.cos(a),0]
  })
  sweep(f,rail,scroll,[[-.018,-.008],[.018,-.008],[.018,.008],[-.018,.008]],
    {range:185,up:[0,0,1],closed:true,caps:true})
  f.cyl(1.22,7.66,0,.114,.134,.506,black,14)
  for(const y of [7.462,7.86])f.cyl(1.22,y,0,.152,.152,.048,black,16)
  f.cyl(1.22,7.352,0,.14,.348,.122,black,16)
  f.cyl(1.22,7.293,0,.348,.352,.022,black,16)
  f.ball(1.22,7.016,0,.254,.319,.254,{gas:'#e5e4dc',burner:2})
  f.cyl(1.22,6.71,0,.086,.052,.066,brass,10)
}
