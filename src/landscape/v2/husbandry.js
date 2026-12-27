import {spatialIndex} from '../../core/spatial.js'

// The OS gives the enclosure. Keep the scale used by prepare_fields.py
// (grazing through hay, corn, stubble to dark tilth). Cutting dates,
// aftermath and winter sowing are interpretations. White's Farm, Cowley
// (POX0111458, 1901) shows loose straw on the cropped ground at the rick.
function rise(day,start,end){
  const t=Math.min(1,Math.max(0,(day-start)/(end-start)))
  return t*t*(3-2*t)
}
function mix(from,to,t){
  const channel=n=>Math.round(((from>>n)&255)*(1-t)+((to>>n)&255)*t)
  return (channel(16)<<16)|(channel(8)<<8)|channel(0)
}
function tint(from,to,t){
  return '#'+mix(from,to,t).toString(16).padStart(6,'0')
}

// Shared by blades and shaded patches in the ground plan.
export function pastureWave(a,b){
  return Math.sin(a*.51+b*.32+Math.cos(.24*b))+.74*Math.sin(.68*b-.35*a)
}

export function hayCycle(tone,day){
  const spring=rise(day,54,130),green=spring*(1-rise(day,260,342))
  const cut=166+Math.round((tone-64)*.82)
  if(tone>=64&&day<cut){
    const heads=rise(day,116,161)
    return {stage:'hay',heads,height:.098+spring*(.335+.12*heads),
      colour:heads?tint(0x839347,0xa4a357,heads):tint(0x827a51,0x839347,green)}
  }
  if(tone>=64&&day<cut+38){
    const aftermath=rise(day,cut+5,cut+44)
    return {stage:'cut',heads:0,height:.071+.125*aftermath,colour:tint(0xab975d,0x7f914f,aftermath)}
  }
  const rough=tone>=64?.82:(tone-12)/52
  return {stage:'pasture',heads:.17*rough*green,height:.063+green*(.043+.098*rough),
    colour:tint(0x80794e,mix(0x6f8243,0x89984e,rough),green)}
}

export function grainCycle(tone,day){
  const bare=()=>({stage:'plough',heads:0,height:0,colour:tint(0x96724e,0x634a36,(tone%29)/29)})
  if(tone>=228)return bare()
  // Read the atlas's earliest stubbles as a green fodder cut. The
  // following crop emerges before winter and stays low until March.
  const early=tone>=201,springSown=tone<162
  const harvest=early?165+tone%16:234-Math.round(24*(tone-130)/70)
  const plough=harvest+(early?83:24)+(tone*17%38)
  // Some stubbles are left for grazing. Ones going back under the plough
  // lose their standing straw before a winter sowing can show green.
  if(day>=harvest){
    if(day<plough)return {stage:'stubble',heads:0,height:.113+.009*(tone%6),
      colour:tint(0xad965f,0x907952,rise(day,harvest,plough))}
    if(springSown||day<plough+22)return bare()
  }else if(springSown&&day<79)return bare()
  if(day>=harvest||day<79)return {stage:'grain',heads:0,height:.096,colour:'#747745'}
  const growth=rise(day,76,harvest-38)
  const heads=early?0:rise(day,harvest-79,harvest-49)
  const gold=early?0:rise(day,harvest-57,harvest-9)
  return {stage:'grain',heads,height:.096+growth*(.73+.014*(tone%9)),
    colour:tint(0x829246,0xc8a25c,gold)}
}

// The archive stores a small palette index per worked pixel. These
// representatives stay on their side of each change of land use.
const groups={
  pasture:[192,12,12,4],hay:[204,11,64,4],arable:[215,24,130,3],
  stubble:[239,8,201,3],plough:[247,5,228,6]
}
// Orchard aftermath, bare woodland and the last bent sedges fade at
// different rates. The moving sward applies the winter height reduction.
export const coverTypes={orchard:252,wood:253,marsh:254}
const coverTints=[
  [.115,0x79744c,0x83924e,76,284],
  [.08,0x695841,0x6b783f,96,263],
  [.4,0x86764a,0x6c8348,81,250]
]
export function treatment(use,seed,cutDay){
  const [first,count,low,step]=groups[use]
  const i=use==='hay'&&cutDay!==undefined?
    Math.max(0,Math.min(count-1,Math.round((cutDay-166)/(.82*step)))):(seed>>>0)%count
  return {worked:first+i,tone:low+i*step}
}
export function workedCycle(code,day){
  if(code>=252){
    const [height,rest,leaf,start,end]=coverTints[code-252]
    const green=rise(day,start,start+52)*(1-rise(day,end,end+59))
    return {height,colour:tint(rest,leaf,green)}
  }
  for(const [first,count,low,step] of Object.values(groups)){
    if(code>=first&&code<first+count){
      const tone=low+(code-first)*step
      return code<215?hayCycle(tone,day):grainCycle(tone,day)
    }
  }
}

// Long direction of the tightest rectangle set out from a surveyed side.
// This also follows a subdivided hedge where no single long edge survives.
export function fieldAngle(points){
  let area=Infinity,angle=0
  for(let i=0;i<points.length;i++){
    const [a,b]=points[i],[x,z]=points[(i+1)%points.length]
    const r=Math.hypot(x-a,z-b)
    if(!r)continue
    const c=(x-a)/r,s=(z-b)/r
    let u=Infinity,v=Infinity,U=-Infinity,V=-Infinity
    for(const [e,n] of points){
      const p=e*c+n*s,q=n*c-e*s
      u=Math.min(u,p);v=Math.min(v,q)
      U=Math.max(U,p);V=Math.max(V,q)
    }
    const width=U-u,depth=V-v
    if(width*depth>=area)continue
    area=width*depth
    angle=Math.atan2(s,c)+(width<depth?Math.PI/2:0)
  }
  return angle
}

// Only the named district enclosures need a vector record at runtime.
// These also survive a late archive load after the first walking frame.
export const workedParcels=[]
let index,indexed=0,first
export function workedAt(a,b){
  if(!workedParcels.length)return
  if(first!==workedParcels[0]||indexed>workedParcels.length){
    first=workedParcels[0]
    index=spatialIndex(96)
    indexed=0
  }
  for(;indexed<workedParcels.length;indexed++){
    const field=workedParcels[indexed]
    let l=Infinity,t=Infinity,r=-Infinity,d=-Infinity
    for(const [x,z] of field.points){
      l=Math.min(l,x);t=Math.min(t,z)
      r=Math.max(r,x);d=Math.max(d,z)
    }
    index.add(field,l,t,r,d)
  }
  const fields=index.at(a,b)
  if(!fields)return
  let chosen
  for(const field of fields){
    if(chosen&&chosen.priority>field.priority)continue
    let p=field.points.at(-1),inside=false
    for(const q of field.points){
      if((p[1]>b)!==(q[1]>b)&&a<p[0]+(q[0]-p[0])*(b-p[1])/(q[1]-p[1]))inside=!inside
      p=q
    }
    if(inside)chosen=field
  }
  return chosen
}
