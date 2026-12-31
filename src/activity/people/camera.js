import {sculpt,tint} from './figure.js'
import {chest,head} from './rig.js'
import * as joint from './cameraPose.js'

const {abs,sin,cos,sign,PI}=Math
const brass='#d9a554',wood='#834126',black='#211e20',sides=[-1,1]

// Keep the white beard, ribbon and medallion of the supplied studio
// portrait and the original street figure. Bind them to the head and
// lapels so the ribbon lies still while he bends over the glass.
function portrait({joint,loft,surface,oval}){
  joint(head,'beard')
  loft([[1.33,.008,.011,.157],[1.342,.041,.027,.151],[1.36,.061,.038,.148],
    [1.38,.069,.047,.141],[1.408,.076,.052,.127],[1.435,.079,.057,.112],
    [1.456,.079,.06,.099],[1.473,.076,.062,.085],[1.493,.064,.05,.077],
    [1.505,.035,.023,.072]],'#ffffff',76,(p,a,j)=>{
      const curl=sin(17*a+j*.83)+.62*sin(30*a-j*.8)+.39*cos(9*a+1.61*j)
      p[1]+=.008*curl*(1-j/9)+.019*sin(a)**2
      p[2]+=.0031*curl
      p[3].multiplyScalar(.83+.13*curl)
    },true)
  joint(chest)
  for(const side of sides){
    const path=[[.011,1.164,.16],[.065,1.269,.143],[.094,1.349,.118],[.094,1.394,.079],[.069,1.421,.027]]
    surface(6,path.length-1,(u,v,i,j)=>{
      const [x,y,z]=path[j]
      return [side*(x+.036*(u-.5)),y,z-.005*u,tint('#957548',i===1||i===5?1.51:1)]
    },false,side<0)
  }
  oval(brass,0,1.163,.16,.013,.016,.006,22,16)
  oval(brass,0,1.126,.16,.036,.042,.009,40,20)
  oval('#e5dcca',0,1.126,.165,.029,.034,.007,40,20)
}

function folded({joint,line}){
  joint(chest)
  // The three ash legs share one strap above the shoulder. A pair of
  // metal shoes projects beyond the hand carrying the folded stand.
  for(const k of [-1,0,1]){
    const x=-.214+.039*k
    line(wood,.019,[[x,1.65,-.82],[x,1.263,.527]])
    line(brass,.02,[[x,1.287,.442],[x,1.263,.527]])
  }
  for(const z of [-.35,.15]){
    const y=1.414-.287*z
    line('#482d1f',.009,[[-.276,y,z],[-.266,y+.021,z],[-.166,y+.021,z],
      [-.153,y,z],[-.165,y-.021,z],[-.265,y-.021,z],[-.276,y,z]],0,5,32)
  }
}

// Science Museum Group co15740, Sanderson half-plate stand camera,
// c.1900, is a period analogue. Shutter and fittings are conjectural.
// Retain the original 680 mm offset and the same three leg stations.
function opened({joint:bind,loft,surface,line,oval}){
  function block(c,x,y,z,w,h,d){
    const centre=[x,y,z],half=[w/2,h/2,d/2]
    for(let a=0;a<3;a++)for(const side of sides)surface(1,1,(u,v)=>{
      const p=centre.slice(),b=(a+1)%3,e=(a+2)%3
      p[a]+=side*half[a]
      p[b]+=(2*u-1)*half[b]
      p[e]+=(2*v-1)*half[e]
      return [...p,c]
    },false,side<0)
  }
  function ring(c,rows){
    loft(rows.map(([z,r])=>[z,r,r]),c,32,p=>{
      const z=p[1]
      p[1]=-p[2];p[2]=z
    },true)
  }
  bind(joint.tripod)
  for(const s of sides){
    line(wood,.029,[[s*.47,0,.39],[s*.059,1.279,.64]])
    line(brass,.032,[[s*.47,0,.39],[s*.434,.11,.411]])
  }
  line(wood,.029,[[0,0,1.21],[0,1.28,.74]])
  line(brass,.032,[[0,0,1.21],[0,.11,1.17]])
  loft([[1.229,0,0,.68],[1.23,.058,.058,.68],[1.306,.058,.058,.68],
    [1.318,.071,.071,.68],[1.319,0,0,.68]],brass,20,null,true)
  line(black,.005,[[-.15,1.207,.566],[-.149,1.167,.701],[-.132,1.206,.813],[-.09,1.345,.759]],0,6,20)
  bind(joint.bulb)
  oval(black,0,0,0,.032,.061,.031,24,18)
  bind(joint.back)
  block(wood,0,-.129,0,.248,.038,.393)
  block(wood,0,0,-.156,.264,.225,.049)
  block('#889496',0,0,-.183,.219,.174,.009)
  for(const s of sides)block(brass,s*.095,-.106,0,.011,.011,.379)
  // A toothed rack and a knurled wheel are visible beneath the bed.
  for(let j=0;j<24;j++)block(brass,-.122,-.118,-.127+.011*j,.012,.015,.005)
  loft([[.121,.019,.019],[.125,.022,.022],[.14,.022,.022],[.142,.017,.017],
    [.143,0,0]],brass,32,(p,t)=>{
      const x=p[1]
      p[1]=p[0]-.14;p[0]=-x;p[2]-=.134
      p[3].multiplyScalar(.85+.19*cos(16*t))
    },true)
  bind(joint.bellows)
  const edge=x=>sign(x)*abs(x)**.27
  surface(24,24,(u,v,i,j)=>{
    const a=2*PI*u,fold=j%2?.006:0
    return [edge(sin(a))*(.116-.032*v+fold),-edge(cos(a))*(.091-.018*v+fold),
      v,j%2?'#52232a':'#32191f']
  },true)
  bind(joint.front)
  block(wood,0,0,0,.197,.197,.029)
  for(const s of sides){
    block(brass,s*.099,-.016,0,.012,.2,.038)
    oval(brass,s*.11,.033,0,.01,.012,.012,20,10)
  }
  ring(brass,[[.012,.058],[.073,.056],[.074,.062],[.08,.062]])
  ring(black,[[.08,.062],[.089,.061],[.092,.05],[.095,.05]])
  ring(brass,[[.095,.05],[.101,.051],[.102,.04]])
  ring('#355264',[[.1,.04],[.101,0]])
  bind(joint.iris)
  ring('#091116',[[0,.04],[.001,0]])
  bind(joint.plate)
  block(wood,0,0,0,.25,.202,.026)
  bind(joint.slide)
  block(black,0,0,0,.242,.184,.011)
  block(brass,.123,0,0,.013,.19,.019)
}

export function cameraParts(){
  return [folded,opened].map(equipment=>{
    const b=sculpt(0)
    portrait(b)
    equipment(b)
    return b.finish(()=>{})
  })
}
