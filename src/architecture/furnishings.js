import {Color} from 'three'
import {loft,revolve,samples,sweep} from './geometry/surfaces.js'
import {sides,oak,pi} from './range.js'
import {material,reliefColour} from './materials.js'

const fitting=(role,tint)=>({...material(role,tint),ornament:tint})
const range=95
const show=ornament=>({ornament})
const brass=fitting('brass','#b39057'),dark=fitting('wood','#573421')

// The two Minty showrooms and Brazier's have furniture full height in
// the cases. Vary the framing, back splats and seat fabric between them.
export function chair(f,x,y,i,name){
  const tone=i%2?oak:'#704530',wood=fitting('wood',tone),turn=reliefColour(tone,'wood')
  const fabric=new Color(i%2?['#71362d','#365367','#294439'][name.length%3]:'#99753e')
  const crest=.942+(i%2)*.093
  for(const k of sides){
    const u=x+k*.203
    f.box(u,y+crest/2,.218,.036,crest,.041,wood)
    revolve(f,turn,[[0,.019],[.022,.016],[.046,.022],[.079,.013],[.189,.016],
      [.226,.02],[.269,.016],[.315,.025],[.342,.026],[.357,.018],[.394,.023]]
      .map(([h,r])=>[y+h,r]),{x:u,z:.507,range,steps:10})
    f.box(u,y+.183,.357,.024,.026,.294,wood)
    f.box(u,y+.408,.362,.041,.07,.321,wood)
  }
  for(const k of sides)f.box(x,y+.41,.362+k*.145,.409,.066,.037,wood)
  f.box(x,y+.444,.36,.448,.025,.351,wood)
  const seam=(h,a,b)=>samples(28,t=>{
    const round=v=>Math.sign(v)*Math.pow(Math.abs(v),.38)
    return [x+a*round(Math.sin(2*pi*t)),y+h,.36+b*round(Math.cos(2*pi*t))]
  },true)
  loft(f,fabric,[seam(.452,.217,.172),seam(.469,.227,.182),seam(.488,.219,.176),
    seam(.501,.194,.15),seam(.507,.124,.096)],{range,caps:true})
  f.box(x,y+.626,.218,.408,.041,.032,wood)
  const rail=samples(12,t=>[x+.469*(t-.5),y+crest-.05+.031*Math.sin(pi*t),.226-.038*Math.sin(pi*t)])
  sweep(f,turn,rail,[[-.016,-.037],[.016,-.037],[.02,.029],[.015,.04],[-.016,.04]],{closed:true,caps:true,range})
  if(i%2){
    const panel=[[.64,.066],[.718,.036],[.82,.062],[crest-.128,.038],[crest-.045,.072]]
    loft(f,turn,panel.map(([h,w])=>[[-w,-.011],[-w,.011],[w,.011],[w,-.011]]
      .map(([u,d])=>[x+u,y+h,.218+d-.026*(h-.64)/(crest-.685)])),{range,smooth:false,caps:true})
  }else for(let j=-2;j<=2;j++){
    const h=crest-.051+.026*Math.cos(j*.54)
    f.beam(x+j*.071,y+.64,.218,x+j*.081,y+h,.188+.008*j*j,.017,wood)
  }
}

export function boot(f,x,y,n,colour){
  const hand=n%2?1:-1,z=.373,h=n%3?.22:.386
  const upper=new Color(colour),welt=new Color('#463125'),heel=new Color('#272121')
  const section=(u,v,w,d)=>samples(16,t=>[x+hand*u+w*Math.sin(t*2*pi),y+v,z+d*Math.cos(t*2*pi)],true)
  const last=(c,trace)=>loft(f,c,trace.map(a=>section(...a)),{range,caps:true})
  last(heel,[[-.083,0,.054,.047],[-.084,.028,.056,.046]])
  last(welt,[[.05,0,.096,.056],[.005,.018,.145,.059],[.005,.035,.146,.061]])
  last(upper,[[.004,.034,.144,.059],[.005,.061,.139,.057],[-.009,.077,.118,.053],
    [-.051,.107,.078,.052],[-.071,.144,.055,.049],[-.078,h,.06,.058],
    [-.078,h,.051,.049],[-.078,h-.053,.047,.046]])
  last(welt,[[-.078,h-.017,.061,.059],[-.078,h-.007,.061,.059],[-.078,h,.06,.058]])
  for(let i=0;i<5;i++){
    const a=-.006-i*.006
    f.beam(x+hand*a,y+.11+i*.019,z-.024,x+hand*(a+.008),y+.124+i*.019,z+.024,.006,show(welt))
  }
}

// Sliding lids and a lift-up sample box. Keep the lid within the back
// half of the shelf and the near row of cigars clear of its brass catch.
export function cigars(f,x,y,n){
  const depth=n%3,wood=fitting('wood','#b77c47'),paper=show('#ead2a6')
  for(let j=0;j<depth+1;j++){
    const u=x+(j%2)*.013
    f.box(u,y+.027,.344,.294,.054,.207,j%2?wood:dark)
    f.box(u,y+.057,.344,.301,.006,.211,wood)
    for(const k of sides)f.box(u+k*.101,y+.03,.449,.02,.06,.003,paper)
    f.box(u,y+.042,.449,.034,.021,.008,brass)
    y+=.06
  }
  if(n%4===1)return
  f.box(x,y+.014,.36,.288,.028,.202,dark)
  for(const k of sides)f.box(x+k*.14,y+.033,.36,.009,.043,.207,wood)
  f.box(x,y+.036,.458,.288,.019,.009,wood)
  for(let i=-5;i<=5;i++){
    const a=x+i*.023
    f.cyl(a,y+.04,.362,.01,.01,.156,show(i%3?'#854629':'#62301f'),8,0,pi/2)
    f.cyl(a,y+.04,.405,.011,.011,.014,brass,8,0,pi/2)
  }
  f.box(x,y+.146,.228,.29,.202,.014,wood,0,0,-.29)
  f.box(x,y+.146,.237,.256,.174,.006,paper,0,0,-.29)
  f.box(x,y+.137,.245,.164,.064,.006,show('#8e4228'),0,0,-.29)
}
