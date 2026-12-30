import {Color} from 'three'
import {placed,retain} from '../core/placement.js'
import {face,pi,sides} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {stockSection,stockLoft} from '../architecture/geometry/stock.js'
import {loft,samples,sweep} from '../architecture/geometry/surfaces.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {glassFaces} from '../architecture/masonry/deepOpening.js'
import {diamondQuarries} from '../architecture/craft/leaded.js'

export const wall=material('weatheredAshlar','#b6a080'),trim=material('ashlar','#d3bd97')
export const pale=reliefColour('#d6c09a','ashlar'),stone=reliefColour('#bea783','ashlar')
export const iron=material('iron','#303331'),lead=material('lead','#676966')
const shadow=reliefColour('#958163','ashlar'),oak=material('wood','#503a2b')
const pane=new Color('#80908d'),strap=material('iron','#45433a')
const bead=profile(-.009,0).projection(.018).astragal(.006).fillet(.008)
  .cavetto(.013,.015).projection(.004).fillet(.009).weather(.012,.006).points

// Face paths run up the left jamb and across the head. A positive
// section ordinate is outwards from the aperture, the second is depth.
export function rim(f,path,section,colour=pale,loop=false,range=380){
  sweep(f,colour,path,section.map(([a,b])=>[-a,b]),
    {up:[0,0,1],loop,closed:true,caps:!loop,range})
}
function rect(x,b,w,h,z){
  return [[x-w/2,b,z],[x-w/2,b+h,z],[x+w/2,b+h,z],[x+w/2,b,z]]
}
export function inset(f,x,b,w,h,z=0){
  rim(f,rect(x,b,w,h,z),bead,pale,true)
}

// Taunt POX0109812 (1870), enlarged lower right and upper centre.
// Diamond quarries in both rows with one horizontal saddle above the
// transom, three below. Modern square leading gives a different light.
const mould=[[-.06,-.152],[-.06,-.024],[-.052,-.017],[-.046,-.017],
  [-.037,-.012],[-.029,-.004],[-.029,.005],[-.022,.012],[.022,.012],
  [.029,.005],[.029,-.004],[.037,-.012],[.046,-.017],[.052,-.017],[.06,-.024],[.06,-.152]]
const surround=[[-.038,-.144],[-.038,-.051],[-.031,-.044],[-.018,-.042],
  [-.006,-.032],[.004,-.009],[.011,-.009],[.011,.004],[.03,.024],
  [.044,.026],[.044,.033],[.051,.041],[.064,.044],[.103,.044],[.116,.031],[.116,-.067],[.074,-.144]]
const frame=[[-.004,-.016],[-.004,.003],[.004,.009],[.011,.009],[.019,.003],[.019,-.016]]
const sill=stockSection('old-ash/sill',[[-.5,-.5],[.277,-.5],[.291,-.415],[.32,-.395],
  [.354,-.414],[.367,-.5],[.451,-.5],[.5,-.399],[.5,.155],[.464,.219],[-.24,.5],[-.5,.5]])(trim)
function quarry(host,x,b,w,h,bars){
  const f=placed(host,x,0,0,b)
  const z=-.135,left=-w/2,right=w/2
  const outline=[[left,0],[left,h],[right,h],[right,0]]
  glassFaces(f,800)(pane,...outline.map(([u,v])=>[u,v,z]))
  rim(f,rect(0,0,w,h,z+.009),frame,reliefColour(strap),true,185)
  diamondQuarries(f,outline,{z:z+.004,pitch:w/4,gauge:.008,range:185})
  f.box(0,h/2,-.087,.017,h,.021,strap)
  // The cames sit behind the square irons. Turn the ties over the bar
  // and finish the ends on the diagonal, just clear of the glass.
  for(let j=1;j<=bars;j++){
    const y=h*j/(bars+1)
    f.box(0,y,-.107,w+.027,.021,.019,strap)
    for(const k of sides){
      const u=k*w*.255
      f.box(u,y,-.096,.006,.031,.005,lead)
      for(const d of sides)f.beam(u,y+d*.014,-.096,u+d*.015,y+d*.023,z+.006,.005,lead)
    }
  }
}
export function light(f,id,x,b,w,h,{transom=.695,bars=3,sillWidth=w+.42}={}){
  const y=b+h/2
  f.opening({id,kind:'square',x,y,width:w,height:h,lights:2,rows:transom?2:1,bars,trim},()=>{
    const g=face(f,x,0),r=w/2,z=-.024,t=b+h*transom
    rim(g,rect(0,b,w,h,0),surround,pale,true)
    rim(g,[[0,b,z],[0,b+h,z]],mould,pale)
    for(const k of sides){
      const cx=k*(r/2+.011),width=r-.098
      if(transom){
        rim(g,[[k*.057,t,z],[k*(r-.03),t,z]],mould,pale)
        quarry(g,cx,t+.06,width,b+h-.038-t-.06,1)
      }
      quarry(g,cx,b+.038,width,(transom?t-.06:b+h-.038)-b-.038,bars)
    }
    g.box(0,b-.101,.003,sillWidth,.139,.393,sill)
  })
}

// Projection across the broken cornices and the narrow sloping fillet
// over the window head. The throat behind the nose is 8 mm deep.
export const bed=profile(-.03,0).projection(.105).fillet(.021).ovolo(.033,.037)
  .projection(.019).fillet(.016).cavetto(.049,.043).projection(.027)
  .drip(.021,.008).projection(.028).fillet(.056).weather(.148,.031).points
export const crownCourse=profile(-.046,0).projection(.097).fillet(.025).ovolo(.043,.045)
  .projection(.021).fillet(.03).cavetto(.071,.056).fillet(.012).projection(.125)
  .drip(.02,.009).projection(.034).fillet(.082).projection(.012).fillet(.018)
  .cymaRecta(.044,.061).projection(.017).fillet(.036).weather(.258,.042).points
export function ledge(f,x,y,width,z=0,section=bed,colour=pale){
  const r=width/2
  course(f,colour,[[x-r,y,z],[x+r,y,z]],section,{range:640})
}
const rake=[[0,-.025],[0,.049],[.009,.057],[.024,.057],[.035,.068],
  [.038,.085],[.05,.085],[.05,.119],[.058,.125],[.105,.125],[.105,.142],
  [.12,.16],[.142,.165],[.142,-.025]]
// Draw a circular segment with a horizontal chord. The very shallow
// central hood uses the same centres for the soffit and the lead roll.
export function segment(r,rise,n=30){
  const R=(r*r+rise*rise)/(2*rise),a=Math.asin(r/R)
  return samples(n,t=>[R*Math.sin((2*t-1)*a),rise-R+R*Math.cos((2*t-1)*a)])
}
export function pediment(f,x,y,z,width,rise,curved){
  const r=width/2
  const outline=curved?segment(r,rise):[[-r,0],[0,rise],[r,0]]
  const row=d=>outline.map(([u,v])=>[x+u,y+v,d])
  loft(f,stone,[row(-.03),row(z)],{smooth:false,caps:true})
  rim(f,row(z),rake,pale)
  rim(f,row(z),[[.138,-.022],[.138,.173],[.144,.178],[.153,.175],[.153,-.022]],reliefColour(lead))
  ledge(f,x,y-.147,width+.152,z-.055,bed)
}

const woodRim=[[0,0],[.011,.013],[.011,.023],[.016,.028],[.023,.028],
  [.032,.022],[.036,.013],[.057,.013],[.066,.004],[.066,-.018],[0,-.018]]
const bevel=[[0,-.015],[0,.012],[.009,.022],[.027,.027],[.027,.04],[.039,.052],
  [.058,.055],[.083,.055],[.083,.066],[.089,.072],[.126,.072],[.15,.046],
  [.169,.046],[.181,.06],[.189,.078],[.221,.078],[.232,.056],[.232,-.021]]
export function doubleDoor(f,id,width,b,h,z,{panels=[.335,.194,.471],architrave=true}={}){
  const depth=f.aperture({width,base:b,top:b+h,part:id})
  f.part(id,{kind:'door',x:0,y:b+h/2,width,height:h,depth})
  const p=placed(f,0,z,0,b),hw=width/2
  if(architrave)rim(f,rect(0,b,width,h,0),bevel)
  for(const k of sides){
    p.box(k*hw/2,h/2,-.044,hw-.005,h,.088,oak)
    let a=0
    for(const part of panels){
      const w=hw-.193,height=h*part-.165
      const x=k*hw/2,low=a+.082
      rim(p,rect(x,low,w,height,.002),woodRim,reliefColour('#714d34','wood'),true,185)
      const inner=(d,v)=>rect(x,low+d,w-2*d,height-2*d,v)
      loft(p,reliefColour(oak),[inner(.001,0),inner(.008,.005),inner(.04,.021),inner(.047,.019)],
        {smooth:false,range:185,caps:true})
      a+=h*part
    }
    for(const y of [.17,h*.46,h-.17]){
      p.cyl(k*(hw-.014),y,.006,.013,.013,.157,strap,10)
      for(const d of sides)p.cyl(k*(hw-.014),y+d*.059,.006,.016,.016,.01,iron,10)
    }
  }
  p.box(-.009,h/2,.016,.036,h,.036,oak)
  const brass=material('brass','#ae884f')
  p.box(.101,1.043,.013,.071,.196,.021,brass)
  p.ball(.101,1.087,.071,.046,.041,.059,brass)
  p.box(.101,.996,.026,.009,.02,.005,iron)
  p.ball(.101,1.008,.027,.008,.008,.004,iron)
  for(const k of sides)p.ball(.101,1.043+k*.088,.026,.004,.004,.004,brass)
}

// Taunt's skyline has eight openings between adjacent dies. Each
// turned stone seats on a square abacus and a weathered bottom rail.
const spindle=stockLoft('old-ash/baluster',[
  [-.5,.41],[-.453,.41],[-.448,.375],[-.416,.375],[-.386,.277],[-.357,.268],
  [-.311,.306],[-.298,.29],[-.289,.276],[-.14,.446],[-.073,.499],[.01,.471],
  [.078,.402],[.152,.293],[.23,.179],[.302,.143],[.326,.142],[.338,.222],
  [.358,.238],[.38,.217],[.4,.283],[.429,.389],[.458,.389],[.462,.424],[.5,.424]
].map(([y,r])=>samples(16,t=>[r*Math.sin(2*pi*t),y,r*Math.cos(2*pi*t)],true)))(trim)
export function rail(f,x,z,base,width,height,count,scale=1){
  const g=retain(f,'old-ash-balusters',800),w=width/count
  g.box(x,base+.078*scale,z,width,.156*scale,.353*scale,wall)
  for(let i=0;i<count;i++){
    const u=x+(i+.5-count/2)*w
    g.box(u,base+.173*scale,z,w*.837,.044*scale,.217*scale,trim)
    g.box(u,base+height/2+.005*scale,z,w*.747,height-.38*scale,.203*scale,spindle)
    g.box(u,base+height-.165*scale,z,w*.837,.05*scale,.217*scale,trim)
  }
  g.box(x,base+height-.071*scale,z,width,.142*scale,.346*scale,wall)
  for(const k of sides)ledge(face(f,x,z,k===1?0:pi),0,base+height-.125*scale,width,.131*scale,
    [[-.04,0],[.02,0],[.038,.018],[.057,.029],[.057,.088],[-.035,.119]],stone)
}
