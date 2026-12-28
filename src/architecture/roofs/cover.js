import {Color} from 'three'
import {material} from '../materials.js'
import {mouldings,patch} from '../nearby.js'

// Preserve an explicit specification. In the older palettes 'tile'
// includes both grey stone slates and the much redder fired clay.
const tags={slate:4,lead:6,tile:7}
export function covering(c){
  if(c.role||typeof c==='object'&&!c.isColor)return c
  const t=c.isColor?c:new Color(c)
  return material(c==='#666869'?'lead':t.r>1.68*t.g?'tile':'slate',c)
}

// The same finish numbers are used by the static box records. Clip,
// batch and light the top separately from the soffit and metalwork.
export function roofSheet(f,cover,range=1600){
  const tag=tags[covering(cover).role]
  return mouldings(f,range,tag)
}
export function roofPatch(f,cover,range=1600){
  return patch(f,range,tags[covering(cover).role])
}

// Long stone slates project past the eaves board. Only the tails need
// separate geometry. Keep the top bed and both end stations fixed, so
// the extra thickness shows below the drip without moving the roof.
export function stoneEaves(f,a,b,fall,cover){
  if(!(fall>.28&&fall<2&&Math.abs(a[1]-b[1])<.001&&cover.role==='slate'))return
  const tint=new Color(cover.tint)
  if(tint.r<=1.2*tint.b||tint.b<.64*tint.g||tint.r>.36)return
  const dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz)
  if(length<1.25)return
  const yaw=Math.atan2(-dz,dx),pitch=Math.atan(fall),cos=Math.cos(pitch),sin=Math.sin(pitch)
  const n=Math.round(length/.36),unit=length/n
  let start=0
  for(let i=0;i<n;i++){
    const bed=Math.sin(i*2.31+length),cleft=Math.sin(i*4.19+fall)
    const end=i===n-1?length:unit*(i+1+.14*bed),t=(start+end)/(2*length)
    const thickness=.041+.008*cleft,reach=.047+.013*bed,depth=.122+reach
    const centre=reach-depth/2,level=.014-thickness/2,out=centre*cos+level*sin
    f.box(a[0]+t*dx-dz*out/length,a[1]-centre*sin+level*cos,a[2]+t*dz+dx*out/length,
      end-start-.004,thickness,depth,cover,yaw,0,pitch)
    start=end
  }
}
