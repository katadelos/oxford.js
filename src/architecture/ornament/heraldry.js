import {samples} from '../geometry/surfaces.js'
import {insetContour} from '../stoneTrace.js'
import {carving,blade} from './relief.js'

const {sin,cos,PI}=Math,tau=2*PI
const heater=[[-.5,.53],[.5,.53],[.488,.107],[.457,-.104],[.362,-.297],[.196,-.451],
  [0,-.57],[-.196,-.451],[-.362,-.297],[-.457,-.104],[-.488,.107]]

// Field and ordinaries share the same inner arris. Clip in the shield
// plane before adding relief, including each check of a chequered band.
function clip(path,a,b,h){
  const out=[]
  for(const [i,p] of path.entries()){
    const q=path[(i+1)%path.length],d=a*p[0]+b*p[1]-h,e=a*q[0]+b*q[1]-h
    if(d<=1e-8)out.push(p)
    if(d*e<0&&Math.min(Math.abs(d),Math.abs(e))>1e-8){
      const t=d/(d-e)
      out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])
    }
  }
  return out
}
const strip=(path,a,b,low,high)=>clip(clip(path,a,b,high),-a,-b,-low)
function paint(g,path,z,colour){
  if(path.length>2)g.tint(colour).slab(path,z-.012,.012)
}
const normals={pale:[1,0],fess:[0,-1],bend:[1,1],bendSinister:[1,-1]}
function field(g,path,z,division,colours){
  if(!Array.isArray(colours))return paint(g,path,z,colours)
  const axes=division==='quarterly'?[[1,0],[0,-1]]:division==='saltire'?[[1,1],[-1,1]]:[normals[division]]
  if(axes.length===1&&!Object.hasOwn(normals,division))throw Error('Unknown division '+division)
  if(!(colours.length===2||axes.length===2&&colours.length===4))throw Error('Missing tinctures')
  let pieces=[path]
  for(const [a,b] of axes)pieces=[...pieces.map(p=>clip(p,a,b,0)),...pieces.map(p=>clip(p,-a,-b,0))]
  const sequence=colours.length===2?[0,1,1,0]:[0,1,2,3]
  pieces.forEach((p,i)=>paint(g,p,z,colours[sequence[i]]))
}
function ordinary(g,path,{kind,width=.25,colour,checks=3},z){
  if(!(width>0))throw Error('Invalid ordinary width')
  const [a,b]=normals[kind],r=width*Math.hypot(a,b)/2
  const band=strip(path,a,b,-r,r)
  if(!Array.isArray(colour))return (colour==null?g:g.tint(colour)).slab(band,z-.01,.035)
  if(!(Number.isInteger(checks)&&checks>0&&colour.length===2))throw Error('Invalid number of checks or tinctures')
  const step=2*r/checks,n=Math.ceil(1/step)
  for(let j=0;j<checks;j++){
    const row=strip(band,a,b,j*step-r,(j+1)*step-r)
    for(let i=-n;i<n;i++)paint(g,strip(row,-b,a,i*step,(i+1)*step),z+.011,colour[(i+j)&1])
  }
}

// The charge can be a custom relief emitter in a unit square. Projecting
// ordinaries are laid in declaration order, so a bend can cross a fess.
function charges(g,path,list,z){
  for(const {kind,colour,x=0,y=0,size=.24,angle=0,...spec} of list){
    if(Object.hasOwn(normals,kind)){
      ordinary(g,path,{kind,colour,...spec},z)
      z+=Array.isArray(colour)?.011:.025
      continue
    }
    const a=(colour==null?g:g.tint(colour)).child(x,y,z-.006,size,angle)
    if(typeof kind==='function')kind(a)
    else if(kind==='roundel')a.oval(0,0,0,.5,.5,.14)
    else if(kind==='rose'||kind==='mullet'){
      const flower=kind==='rose'
      const outline=samples(flower?25:10,(t,i)=>{
        const r=flower?.418+.082*cos(tau*5*t):i%2?.205:.5
        return [r*sin(tau*t),r*cos(tau*t)]
      },true)
      a.slab(outline,0,.134,.024)
      if(flower)a.oval(0,0,.132,.152,.152,.08,6)
    }else throw Error('Unknown heraldic charge '+kind)
  }
}

function escutcheon(g,{outline=heater,division,field:tincture,charges:list=[]}){
  const face=insetContour(outline,.043)
  g.contour([[0,.064],[.063,.071],[.098,-.012],[.136,0],[.148,.024]].map(([z,d])=>
    ({z,path:insetContour(outline,d)})))
  if(tincture)field(g,face,.154,division,tincture)
  charges(g,face,list,tincture?.154:.148)
}

export function armorialShield(f,options){
  escutcheon(carving(f,options),options)
}

// A hollow scroll with a rolled lip, a projecting belly and the tail
// diving back under the stone. The same section can turn either way.
export function scroll(g,{side=1,turns=1.17,radius=.24}={}){
  const rows=samples(21,t=>{
    const a=t*tau*turns,r=radius*(1-.89*t)
    const width=radius*(.27-.147*t),z=.048+.121*sin(t*PI)
    return [[-1,0],[-1,.81],[-.76,1],[.75,1],[1,.72],[1,0]].map(([u,v])=>
      [side*(r+width*u)*cos(a),(r+width*u)*sin(a),z+width*v])
  })
  g.skin(rows,true,false,true)
}

export function mantling(g){
  for(const side of [-1,1]){
    const cord=samples(14,t=>[side*(.245+.383*sin(PI*t)),.545-1.026*t,.034+.057*sin(tau*t)])
    g.tube(cord,.063,{steps:5})
    for(const i of [3,6,9]){
      const [x,y,z]=cord[i]
      blade(g.child(x,y,z,.286,side*(i*.133-2.72)),{veins:false,curl:.46,lobes:2})
    }
    scroll(g.child(.572*side,.316,.021,.674,side*.19),{side})
    scroll(g.child(.47*side,-.403,.022,.609,PI),{side:-side})
  }
}

function band(g,y,w,d,h){
  g.skin([[y,w,d],[y+h*.21,w*1.044,d*1.044],[y+h*.87,w*1.044,d*1.044],[y+h,w,d]]
    .map(([v,a,b])=>samples(14,t=>[a*sin(tau*t),v,b*cos(tau*t)],true)),true,true,true)
}

// Headgear is in units of head breadth around the brow, facing +Z.
// These emitters also mount directly above an armorial shield.
export function crown(g,{points=8,arches=false}={}){
  band(g,0,.516,.582,.196)
  for(let i=0;i<points;i++){
    const a=tau*i/points,u=sin(a),v=cos(a),h=i%2?.413:.523
    g.skin([[.164,.5,.566,.156],[h-.124,.571,.635,.039],[h,.586,.647,.062]]
      .map(([y,r,d,w])=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([p,q])=>
        [(r+.036*q)*u+p*w*v,y,(d+.036*q)*v-p*w*u])),true,false,true)
    g.oval(.56*u,.095,.621*v,.042,.051,.042,6)
    g.oval(.59*u,h,.651*v,.065,.065,.065,6)
  }
  if(arches)for(const a of [0,PI/2])g.tube(samples(12,t=>
    [.55*sin(a)*cos(PI*t),.24+.49*sin(PI*t),.595*cos(a)*cos(PI*t)]),.045)
}

export function mitre(g){
  band(g,0,.51,.6,.172)
  for(const k of [-1,1]){
    const path=[[-.51,.11],[-.539,.677],[0,1.172],[.539,.677],[.51,.11]]
    const a=g.child(0,0,k*.373)
    a.slab(path,-.115,.23,.032)
    a.block(0,.586,k*.118-.027,.097,.912,.054)
    for(const j of [-1,1])a.tube([[j*.466,.13,k*.112],[j*.491,.642,k*.112],[0,1.107,k*.112]],.035)
    g.skin([[.125,.56],[.273,.418],[.644,.325]].map(([v,d])=>
      [[.484*k,v,-d],[.54*k,v,-d],[.54*k,v,d],[.484*k,v,d]]),true,false)
    g.tube([[.247*k,.06,-.517],[.346*k,-.51,-.66],[.441*k,-1.136,-.771]],.074,
      {section:[[-1,-.24],[1,-.24],[1,.24],[-1,.24]],caps:true})
  }
}

export function helmet(g){
  band(g,-.687,.571,.652,.162)
  g.skin([[-.612,.45,.497],[-.382,.494,.63],[.126,.563,.655],[.376,.46,.496],[.514,.181,.205]]
    .map(([y,r,d])=>samples(12,t=>[r*sin(tau*t),y,d*cos(tau*t)],true)),true,true,true)
  g.child(0,0,0,1,0,.29).block(0,-.124,.553,.728,.469,.096,.031)
  for(let i=-2;i<=2;i++){
    const x=i*.162
    g.tube([[x,.152,.495],[x,.067,.704],[x,-.256,.756],[x,-.418,.489]],.033,{steps:4})
  }
  band(g,.086,.565,.687,.101)
}

export function headwear(f,statue,emit,{size=.216,y=1.651,z=.023,...style}={}){
  emit(carving(f,{...style,y,z,size,transform:statue.onHead,scale:statue.scale}))
}

export function cartouche(f,{mantle,helm=false,crest,scrolls=true,...spec}){
  const g=carving(f,spec)
  // A narrow bed carries the crest and skirt. The lip flares out into
  // the scrolls, then returns under the shield, leaving daylight at the sides.
  const back=[[-.17,.814],[.17,.814],[.254,.512],[.538,.363],[.471,-.36],
    [.238,-.517],[.108,-.704],[-.108,-.704],[-.238,-.517],[-.471,-.36],[-.538,.363],[-.254,.512]]
  g.contour([[-.076,.064],[.018,.063],[.083,-.028],[.097,-.028],[.126,.013]]
    .map(([z,d])=>({z,path:insetContour(back,d)})))
  if(scrolls)mantling(mantle?g.tint(mantle):g)
  for(const k of [-1,1])for(const s of [-1,1])
    scroll(g.child(k*.151,s*.612,.047,.604,s>0?0:PI),{side:s*k})
  escutcheon(g.child(0,0,.076),spec)
  if(helm)helmet(g.child(0,.898,.124,.552))
  if(crest)crest(g.child(0,helm?1.172:.804,.112,.658))
}
