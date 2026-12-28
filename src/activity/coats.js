import * as T from 'three'

// Illustrative livery stable. Socks follow the leg order in horse.js.
export const bay={coat:'#794329',mane:'#211b19',shade:'#362620'}
const grey={coat:'#eeede7',mane:'#49494a',shade:'#504e4c',dapple:true}
const seal={coat:'#422d27',mane:'#1d1918',shade:'#271e1c'}
const chestnut={coat:'#a35430',mane:'#71341d',shade:'#643826',blaze:.047,socks:[0,0,1,1]}
const black={coat:'#292629',mane:'#171518',shade:'#272223',blaze:.019,socks:[1,0,0,0]}
const flaxen={coat:'#ae7143',mane:'#d6b482',shade:'#684833',blaze:.033,socks:[1,0,1,0]}
export const stable=[grey,bay,chestnut,seal,black,grey,flaxen,bay,seal,bay,chestnut]

// Side projection in the unposed horse's coordinates. The same field
// continues across the shoulder and haunch onto the moving upper limbs.
export function dapples(){
  const canvas=document.createElement('canvas')
  canvas.width=512
  canvas.height=384
  const ctx=canvas.getContext('2d')
  let seed=317
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  ctx.setTransform(200,0,0,-200,-360,464)
  const ground=ctx.createLinearGradient(0,.58,0,1.82)
  for(const [y,tone] of [[0,'#29282b'],[.25,'#595859'],[.5,'#c7c5c0'],[.85,'#999a9e'],[1,'#62646a']])
    ground.addColorStop(y,tone)
  ctx.fillStyle=ground
  ctx.fillRect(1.8,.4,2.56,1.92)
  // Broken, overlapping pale centres with smoky rims. Larger dapples
  // cluster on the quarters, fading towards the belly and throat.
  for(let j=0;j<20;j++)for(let i=0;i<31;i++){
    const x=1.84+(i+random()*1.15)*.077,y=.69+(j+random()*1.15)*.073
    const r=(.036+random()*.041)*(x<2.58?1.22:1)
    const strength=Math.min(1,(y-.69)*2.8,Math.max(0,(4.08-x)*2.1))
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(random()*Math.PI)
    ctx.scale(r,r*(.6+random()*.42))
    ctx.globalAlpha=strength*(.16+random()*.73)
    const g=ctx.createRadialGradient(.13,-.09,0,0,0,1)
    g.addColorStop(0,'#eeede7')
    g.addColorStop(.3,'#d6d5d0')
    g.addColorStop(.83,'rgba(58,60,66,.12)')
    g.addColorStop(1,'rgba(58,60,66,0)')
    ctx.fillStyle=g
    ctx.fillRect(-1,-1,2,2)
    ctx.restore()
  }
  // Break the round outlines with fine ripples and streaks of hair.
  const {width,height}=canvas,coat=ctx.getImageData(0,0,width,height)
  const pixels=coat.data,source=pixels.slice()
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const u=x+1.6*Math.sin(.37*y+.13*x)+.8*Math.cos(.71*x-.47*y)+random()*2-1
    const v=y+1.7*Math.cos(.41*x-.14*y)+.9*Math.sin(.83*y+.54*x)+random()-.5
    const i=4*(x+y*width),j=4*(Math.min(width-1,Math.max(0,Math.round(u)))+
      width*Math.min(height-1,Math.max(0,Math.round(v))))
    const grain=22*(random()-.5)
    for(let k=0;k<3;k++)pixels[i+k]=source[j+k]+grain
  }
  ctx.putImageData(coat,0,0)
  // A neutral swatch for the mane and fittings on this same draw.
  ctx.resetTransform()
  ctx.fillStyle='#ffffff'
  ctx.fillRect(0,height-12,12,12)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  return map
}
