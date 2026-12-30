import {spatialIndex} from '../../core/spatial.js'
import {upperChannels,upperRiver} from '../../survey/windrush.js'
import {compileRiverNetwork,sectionContact,wallSection} from '../riverNetwork.js'

const clamp=t=>Math.max(0,Math.min(1,t))
const mix=(a,b,t)=>a+(b-a)*t

export const riverNetwork=compileRiverNetwork(upperRiver)
export const reachesV2=Array.from(riverNetwork.reaches.values())
export const upperWaters=upperChannels.map(line=>{
  if(typeof line==='string')return riverNetwork.reaches.get(line)
  const [points,width,level]=line
  return {points,width,level}
})

// Fractions run from the right edge (-1) to the left (+1), looking
// downstream. The same bed controls surface colour and excavation.
function channelBed({s,e},t,f){
  const scour=1+.29*mix(s.bend,e.bend,t)*f
  const cut=mix(s.reference-s.bed,e.reference-e.bed,t)
  return mix(s.reference,e.reference,t)-cut*(1-f*f)*scour
}
export function channelDepth(segment,t,f){
  return Math.max(0,mix(segment.s.y,segment.e.y,t)-channelBed(segment,t,f))
}

const cells=spatialIndex(24)
for(const reach of reachesV2)for(const segment of reach.segments){
  const {s,e}=segment,r=Math.max(s.left,s.right,e.left,e.right)+6
  cells.add(segment,Math.min(s.a,e.a)-r,Math.min(s.b,e.b)-r,Math.max(s.a,e.a)+r,Math.max(s.b,e.b)+r)
}

// Signed normal distance to the nearest bank, including intersecting arms.
// Positive depths are below water. Outside bends scour more deeply.
export function channelAt(a,b,grading=false){
  const nearby=cells.at(a,b)
  if(!nearby)return null
  let best=null,distance=6
  for(const segment of nearby){
    const {s,e,length,dx,dz}=segment
    const x=a-s.a,z=b-s.b,t=clamp((x*dx+z*dz)/length)
    const offset=x*dz-z*dx
    const left=mix(s.left,e.left,t),right=mix(s.right,e.right,t)
    const radius=Math.max(grading?3:0,offset>0?left:right)
    const d=Math.hypot(x-t*length*dx,z-t*length*dz)-radius
    if(d>=distance)continue
    distance=d
    const f=left===right?Math.sign(offset||1)*clamp(1+d/radius):
      2*clamp((offset+right)/(left+right))-1
    const bed=channelBed(segment,t,f),y=mix(s.y,e.y,t)
    best={distance,y,bed,reference:mix(s.reference,e.reference,t),depth:Math.max(0,y-bed),
      speed:mix(s.speed,e.speed,t),dx,dz,station:s.station+t*length,reach:segment.reach}
  }
  return best
}

// Fair the two bank offsets separately. Limit the inward sweep so
// the rendered shore stays within the width of the graded margin.
function bankEnd(s,side){
  const key=side>0?'left':'right'
  const r=side*s[key]*(s.survey?.[key]===undefined?s.mitre:1)
  return [s.a+s.dz*r,s.b-s.dx*r]
}
export function bankPoint(segment,side,t){
  const {s,e,length}=segment,key=side>0?'left':'right',wall=segment[key]
  if(wall)return wall.from.map((p,i)=>mix(p,wall.to[i],t))
  const [a,b]=bankEnd(s,side),[u,v]=bankEnd(e,side)
  let x=mix(a,u,t),z=mix(b,v,t)
  if((s.reference-e.reference)/length<.02&&s.survey?.[key]===undefined&&e.survey?.[key]===undefined){
    const h=Math.hypot(u-a,v-b)*.87
    const dx=t*(1-t)*((1-t)*(s.dx*h-(u-a))-t*(e.dx*h-(u-a)))
    const dz=t*(1-t)*((1-t)*(s.dz*h-(v-b))-t*(e.dz*h-(v-b)))
    const f=1/Math.max(1,Math.hypot(dx,dz)/.86)
    const station=s.station+length*t
    const drift=side*Math.sin(Math.PI*t)*(.21*Math.sin(station*.493+side)+.1*Math.cos(station*1.167))
    x+=f*dx+drift*mix(s.dz,e.dz,t)
    z+=f*dz-drift*mix(s.dx,e.dx,t)
  }
  return [x,z]
}

// New Mill. The banks of the bywash start behind the masonry returns.
// On the main stream take a separate bite out of the bank at the inlet.
function inSluice(x,z){
  if(Math.abs(x+16806.25)>10||Math.abs(z+4541)>10)return false
  const a=x+16806.25,b=z+4541,w=Math.hypot(5.5,10)
  const u=(5.5*a+10*b)/w,v=(5.5*b-10*a)/w
  return v> -3.3&&v<2.25&&(Math.abs(u)<5.24||v< -2.19&&Math.abs(u)<6.1)
}

// Crawley in Taunt's POX0091306 (1900): grazed turf down to the water,
// with little bites out of the outer edge. Infer a gravel fan inside
// a turn. Where the current cuts the other side, the earth behind
// the wet step recedes under a bound lip of turf.
const strips=new WeakMap()
const faces=spatialIndex(2)
export function bankRows(segment,side){
  let pair=strips.get(segment)
  if(!pair)strips.set(segment,pair={})
  if(pair[side])return pair[side]
  const {s,e,length}=segment,wall=side>0?segment.left:segment.right
  const slices=wall?1:Math.ceil(length/.45),rows=[]
  function append(row){
    const prev=rows.at(-1)
    if(prev){
      let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity
      for(const points of [prev.points,row.points])for(const [a,b] of points){
        left=Math.min(left,a);right=Math.max(right,a)
        top=Math.min(top,b);bottom=Math.max(bottom,b)
      }
      faces.add({prev,row,side},left,top,right,bottom)
    }
    rows.push(row)
  }
  for(let i=0;i<=slices;i++){
    const t=i/slices,y=mix(s.y,e.y,t),station=mix(s.station,e.station,t)
    if(wall){
      append({...wallSection(wall,t,side),station,y})
      continue
    }
    const [x,z]=bankPoint(segment,side,t),datum=mix(s.reference,e.reference,t)
    const near=channelAt(x,z)
    if(!near||near.distance< -1.18||Math.abs(near.reference-datum)>.19||inSluice(x,z)){
      rows.push(null)
      continue
    }
    const dx=mix(s.dx,e.dx,t),dz=mix(s.dz,e.dz,t),k=side/Math.hypot(dx,dz)
    const v=k*dz,w=-k*dx
    const bend=side*mix(s.bend,e.bend,t)
    const fan=clamp(-bend*2.4),scour=clamp(bend*1.8)
    const roll=Math.sin(station*.42+side),seam=Math.cos(station*2.56+side)
    const bite=scour*clamp(.77+.51*roll+.22*seam)
    // The spit tails off into the next pool. Spread cobbles over the
    // blunt upstream end and let the downstream turf run to the water.
    const tongue=fan*clamp(.64+.32*roll+.33*Math.sin(station*.83+side))
    const toe=-.13+.11*seam+.13*Math.sin(station*.72)+.17*bite-.27*tongue
    const gravel=clamp(.21+.76*tongue-.24*bite+.22*roll+.095*seam)
    const ht=Math.max(.183,.31-.11*tongue+.097*scour+.06*roll+.023*seam)
    const foot=.25+.63*tongue+.086*roll-.12*bite
    const crest=foot+.18-.095*bite
    const field=Math.max(crest+.25,1.55+.12*roll+.14*seam)
    // Offsets measured outwards from the actual wet seam, followed by
    // height, gravel and rooted cover. Keep the two buried returns even
    // when the marked width is pinched by a bridge.
    const points=[
      [-.72,-.28,gravel,0],[0,0,gravel,0],[foot*.53,.031+.027*fan,gravel,0],
      [foot,.094,gravel*.72,0],[foot+.09,ht*.57,gravel*.22,0],
      [foot+.13-.17*bite,ht*.76,.06,.07],[crest,ht-.034,.03,.68],
      [crest+.14,ht,.02,.98],[field,ht+.012,0,1],
      [field+.38,ht-.135,0,.88],[field+.85,-.61,0,.32]
    ].map(([d,h,g,turf])=>[x+v*(toe+d),z+w*(toe+d),datum+h,d,g,turf])
    append({x,z,y,station,points})
  }
  return pair[side]=rows
}

export function channelBank(a,b){
  for(const segment of cells.at(a,b)??[]){
    bankRows(segment,-1)
    bankRows(segment,1)
  }
  let sample
  for(const {row,prev,side} of faces.at(a,b)??[]){
    const hit=sectionContact(prev,row,side,a,b)
    if(hit&&(!sample||hit.height>sample.height))sample=hit
  }
  return sample
}
export function channelFoot(a,b,height){
  return Math.max(height,channelBank(a,b)?.height??height)
}
