import * as T from 'three'
import {coatAtlas} from './equineCoat.js'

// Illustrative livery stable. Socks are heights on the four legs in
// horse.js order. The towpath and blanket dray share the bay.
export const bay={coat:'#985137',mane:'#28211e',shade:'#302521'}
const grey={coat:'#ffffff',mane:'#949598',shade:'#47454a',dapple:true}
const seal={coat:'#56382f',mane:'#231e1b',shade:'#2b2320'}
const chestnut={coat:'#c66d41',mane:'#955333',shade:'#82492e',blaze:.043,socks:[0,0,.31,.245]}
const black={coat:'#373337',mane:'#201d20',shade:'#2d2725',blaze:.021,socks:[.21,0,0,0]}
const flaxen={coat:'#cb8654',mane:'#f0d7a5',shade:'#804f39',blaze:.036,socks:[.37,0,.246,0]}
export const stable=[grey,bay,chestnut,seal,black,grey,flaxen,bay,seal,bay,chestnut]
export const pairs=[[black,seal],[seal,bay],[chestnut,bay]]

let map
export function dapples(){
  if(!map){
    map=new T.TextureLoader().load(coatAtlas)
    map.colorSpace=T.SRGBColorSpace
    map.userData.horseCoat=true
  }
  return map
}

// The two coats occupy separate islands in one map. The bottom margin
// is left white so collars, eyes, shoes and fittings need no extra draw.
export function livery(shape,horse){
  const {position:p,uv:base,normal:n}=shape.attributes
  const uv=[],rgb=[]
  const size=horse.dapple?1408:640
  const coat=new T.Color(horse.coat),point=new T.Color(horse.shade)
  const c=new T.Color(),star=new T.Color('#fff3db'),muzzle=new T.Color('#514744')
  const smooth=T.MathUtils.smoothstep
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),w=Math.abs(z)
    const leg=(z>0?2:0)+(x>2.79?1:0)
    uv.push(((horse.dapple?0:1408)+base.getX(i)*size)/2048,1-base.getY(i)*size/1440)
    c.copy(coat)
    if(!horse.dapple){
      const sock=horse.socks?.[leg]
      const ankle=1-smooth(y,.29,.79)
      const nose=smooth(x-y*.47,3.28,3.46)
      c.lerp(point,ankle).lerp(muzzle,nose*.89)
      if(sock)c.lerp(star,1-smooth(y+.018*Math.sin(64*x-37*z),sock-.039,sock+.021))
      if(horse.blaze&&x>4.1&&y>1.74&&y<2.21&&n.getX(i)>.45){
        const blaze=horse.blaze*(.77+.31*Math.sin(27*y)+.19*Math.cos(41*y))
        c.lerp(star,(1-smooth(Math.abs(z+.007*Math.sin(17*y)),blaze*.37,blaze+.01))*smooth(y,1.74,1.79))
      }
      const dark=smooth(x,3.886,4.11)*smooth(y,2.219,2.29)
      c.lerp(point,dark)
    }
    // Thin winter coat at the jaw and the long fold of the flank.
    const tone=.98+.095*n.getY(i)-.18*(1-smooth(w,.016,.112))*(1-smooth(y,.685,1.15))
    rgb.push(c.r*tone,c.g*tone,c.b*tone)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',p)
  g.setAttribute('normal',n)
  g.setIndex(shape.index)
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('skinIndex',shape.attributes.skinIndex)
  g.setAttribute('skinWeight',shape.attributes.skinWeight)
  g.userData.coat=true
  g.userData.finish=33
  return g
}
