// Moving portraits. The head carries its own skin map and expression
// targets. Clothes, hands and headgear can be shared across sitters.
import * as T from '../../../lib/three.core.min.js'
import {sculpt,blend,tint} from './figure.js'
import {quads,sitters,reduced} from './portraitData.js'
import {headTypes} from './rig.js'

const {PI,cos,sin,abs,min,max,hypot,exp}=Math
const tau=2*PI,clamp=x=>min(1,max(0,x)),bell=(x,w)=>exp(-x*x/(w*w))
const mix=(a,b,t)=>a+(b-a)*t
const white='#ffffff'
const sides=[-1,1]
const bytes=data=>Uint8Array.from(atob(data),c=>c.charCodeAt(0))
const cage=new Uint16Array(bytes(quads).buffer)
const distant=new Uint16Array(bytes(reduced).buffer)
const faces=[]
for(let i=0;i<cage.length;i+=4){
  const a=cage[i],b=cage[i+1],c=cage[i+2],d=cage[i+3]
  faces.push(a,b,c,a,c,d)
}

// The same anatomical landmarks on each cage. Draw the cornea between
// the actual lid margins. Keep the wet line at both canthi as the eye moves.
const upperLid=[4182,4187,4185,4186,4191,4193,4181,4174,4175,4180,4179,4178,4177,4176,4199]
const lowerLid=[4182,4183,4184,4200,4189,4190,4192,4194,4195,4196,4188,4201,4197,4198,4199]

function lineAt(points,x){
  let j=1
  while(j<points.length-1&&points[j][0]<x)j++
  const a=points[j-1],b=points[j],s=clamp((x-a[0])/max(.01,b[0]-a[0]))
  return [mix(a[1],b[1],s),mix(a[2],b[2],s)]
}

function eyes({joint,surface},points,compact){
  const upper=upperLid.map(i=>points[i]),lower=lowerLid.map(i=>points[i])
  const mid=points[4174][0],start=upper[0][0],end=upper.at(-1)[0]
  for(const d of sides){
    joint(3,'eye')
    surface(compact?8:32,compact?4:12,(u,v)=>{
      const x=mix(start,end,u)
      const [top,a]=lineAt(upper,x),[base,b]=lineAt(lower,x)
      const y=mix(base,top,v),z=mix(b,a,v)+.72*sin(PI*v)*sin(PI*u)+(compact?.45:-.38)
      const dx=d*(x-mid)-.28,dy=y-1594.45,r=hypot(dx,dy)
      const ray=Math.atan2(dy,dx)
      const light=.9-.42*v*v-.23*abs(2*u-1)**4
      const fibres=.34*sin(29*ray+2*r)+.19*sin(14*ray-r)+.12*cos(52*ray)
      const iris=blend('#120f0f',tint('#725441',1+fibres),clamp((r-1.93)*1.25)*clamp(5.9-r))
      const shade=blend(iris,compact?'#8f7765':'#b6a69a',clamp((r-5.41)*1.45))
      const catchlight=.37*bell(dx+1.81,.83)*bell(dy-1.76,.71)+.07*bell(dx-2.6,1.1)*bell(dy+1.6,.46)
      return [x*d,y,z,blend(tint(shade,light),'#fffbea',catchlight)]
    },false,d<0)
  }
}

// Set brows and whiskers directly on the triangles they grow from. The
// root disappears into the skin, the tips turn back towards the temples.
function facialHair({joint,surface},points,lady,cut,compact){
  const rows=new Map()
  for(let i=0;i<faces.length;i+=3){
    const a=points[faces[i]],b=points[faces[i+1]],c=points[faces[i+2]]
    if(max(a[2],b[2],c[2])<0)continue
    for(let j=Math.floor(min(a[1],b[1],c[1]));j<=max(a[1],b[1],c[1]);j++){
      if(!rows.has(j))rows.set(j,[])
      rows.get(j).push({a,b,c})
    }
  }
  function skin(x,y,angle=0){
    const sn=sin(angle),cs=cos(angle)
    const across=p=>cs*p[0]-sn*(p[2]+18)
    const along=p=>sn*p[0]+cs*(p[2]+18)
    let z=0
    for(const {a,b,c} of rows.get(Math.floor(y))??[]){
      const ax=across(a),bx=across(b),cx=across(c)
      const det=(bx-ax)*(c[1]-a[1])-(cx-ax)*(b[1]-a[1])
      const u=((x-ax)*(c[1]-a[1])-(y-a[1])*(cx-ax))/det
      const v=((y-a[1])*(bx-ax)-(x-ax)*(b[1]-a[1]))/det
      if(u>=0&&v>=0&&u+v<=1)z=max(z,along(a)*(1-u-v)+along(b)*u+along(c)*v)
    }
    return max(0,z-18)
  }
  for(const d of sides){
    joint(3,'hair')
    const arch=lady?5.6:cut===1?2.6:3.7
    surface(compact?7:28,compact?2:5,(u,v)=>{
      const x=d*(11+44*u),w=(lady?4.5:6.25)*(1.23-.74*u)*sin(PI*u)**.39
      const y=(lady?1607.5:1605)+arch*sin(3.62*u-.3)+d*.85+(v-.5)*w
      const fibre=sin(71*u-4*v)
      return [x,y,skin(x,y)+.34+.72*sin(v*PI)+.16*fibre,tint(white,.89+.28*v+.27*fibre)]
    },false,d<0)
    if(lady||cut===3)continue
    joint(3,'whiskers')
    const lip=points[455][1]
    surface(compact?9:32,compact?3:7,(u,v)=>{
      const down=cut===2?17:cut===1?5:10
      const x=d*(.32+(cut===1?36:31)*u)
      const strand=sin(61*u+v*5)+.58*sin(38*u+7*v)
      const y=lip+2.8-down*u**1.6+(v-.5)*(10+7*u)*sin(PI*u)**.46+.52*strand
      const t=sin(PI*u)**.54
      return [x,y,skin(x,y)-.33+(4+3.7*sin(PI*v)+strand)*t,tint(white,.77+.18*strand+.3*v)]
    },false,d<0)
    joint(3,'sideburns')
    // The thick end follows the turn of the lower jaw. Thin the hair
    // to a point in front of the ear and bury the sides in the cheek.
    surface(compact?5:16,compact?7:24,(u,v)=>{
      const a=d*(.72+.45*v+.36*u+.11*u*(1-v))
      const curl=sin(54*u-11*v)+.49*cos(39*u+14*v)
      const y=1514+24*u+v*(83-12*u)+4*curl*(1-v)**4
      const r=18+skin(0,y,a)-4+(15+curl*1.8)*sin(PI*u)**.54*sin(PI*v)**.27
      return [r*sin(a),y,r*cos(a)-18,tint(white,.75+.22*curl+.14*v)]
    },false,d<0)
  }
  if(lady||cut===3)return
  joint(3,'beard')
  // Draw the upper edge on the cheek itself. Roll the beard round
  // the jawline, under the chin and back into the throat.
  const lip=points[523][1],chin=points[1579][1]
  const length=cut===2?34:cut===1?13:19
  surface(compact?18:72,compact?6:20,(u,v)=>{
    const s=2*u-1,t=abs(s),a=(1.29-.217*v)*s
    const locks=.71*sin(86*s+6*v)+.53*cos(44*a-8*v)+.39*sin(98*a+4*v)
    const top=lip-7-4*bell(t-.23,.13)+86*t**3.5
    const bottom=chin-length+(57+length)*t**3
    const y=mix(bottom,top,v)+locks*(1-v)
    const root=18+skin(0,max(chin+9+24*t*t,y),a)
    const curl=sin(PI*v)**.57
    const r=root-1.18+curl*(11-2*t+locks)-42*(1-v)**5*(1-t**3)-10*t**37
    return [r*sin(a),y,r*cos(a)-18,tint(white,.68+.26*locks+.22*v)]
  })
}

// Oval wire rims, a saddle bridge and two fine temples turning down
// behind the ears. Keep the eye and lid visible through the aperture.
function spectacles({joint,line},lady,compact){
  joint(3,'spectacles')
  const depth=lady?107:103,metal='#967953'
  for(const d of sides){
    const radius=compact?1.8:1.36
    line(metal,radius,Array.from({length:33},(_,i)=>{
      const a=i*tau/32
      return [d*(31+20*cos(a)),1594+17*sin(a),depth-3*cos(a)]
    }),0,4,compact?44:64)
    line('#5d4a33',radius,[[d*51,1595,depth-3],[d*63,1595,depth-7],
      [d*75,1591,59],[d*78,1591,14],[d*78,1577,1]],0,4,16)
  }
  line(metal,1.45,[[-11,1595,depth+3],[-7,1602,depth+5],[0,1604,depth+5],
    [7,1602,depth+5],[11,1595,depth+3]],0,4,16)
}

// Parted men's hair and the forward roll above a woman's brow, after the
// Balliol group POX0095846 (1909). Individual cuts and colours inferred.
function groom({joint,surface},lady,cut,compact){
  joint(3,'hair')
  const child=cut===3,old=cut===2,close=cut===4
  const part=lady?[.1,-.45,0,.35,-.27][cut]:[-.43,.51,-.67,.23,.05][cut]
  const fullness=lady?[14,19,12,9,15][cut]:[6,4,2,8,3][cut]
  const profile=[[1510,50,-61],[1533,66,-81],[1568,72,-99],[1604,76,-107],
    [1626,76,-107],[1649,73,-100],[1666,68,-90],[1683,59,-74],[1696,45,-53],[1708,12,-20]]
  const crest=[[1510,50,88],[1604,76,97],[1630,76,98],[1652,71,92],
    [1665,68,86],[1683,59,71],[1696,45,52],[1708,12,19]]
  function sweep(a,v,rootDepth){
    const t=abs(a),front=clamp((cos(a)+.12)*1.17)
    const temple=bell(t-1.12,.23),comb=sin(3*a+cut*.88)
    const fringe=1640+(old&&!lady?21:child?-8:0)+(old?9:3)*bell(t-.64,.3)-
      (lady?4:12)*temple+2*comb+1.6*sin(13*a+cut)+.54*cos(23*a+cut)
    const aboveEar=89*bell(t-1.64,.54)
    const edge=mix(1519+aboveEar,fringe,front)-(lady?8:24)*bell(t-1.25,.14)
    const y=mix(edge,1708,v)
    const [width,back]=lineAt(profile,y),[,brow]=lineAt(crest,y)
    const wave=a+.37*sin(PI*v)*sin(a-part)+.17*v*comb
    const cone=sin(PI*clamp(v))**.71,flow=sin(19*wave+3*v+1.1*cos(9*wave))
    const grain=sin(53*wave+2*flow+7*v)
    const root=bell(wave-part,.049)
    const swell=fullness*bell(y-(lady?1636:1645),lady?41:26)
    const h=rootDepth+4+cone*(swell+1.3*flow+.6*grain-6*root)+(close?1.2*sin(43*a+38*v):0)
    const x=(width+h)*sin(a),z=(cos(a)>0?brow+(lady?4:0):-back-(lady?14:child?13:0))
    return [x,y,(z+h)*cos(a),tint(white,.73+.14*flow+.16*grain-.34*root+.13*cone)]
  }
  const steps=compact?6:13
  surface(compact?34:96,steps+1,(u,_,i,j)=>{
    if(j>steps)return [0,1709,0,white]
    return sweep((u-.5)*tau,clamp((j-1)/(steps-1))**1.37,j?0:-12)
  },true)
  // A short undercut behind the ear, followed by sections laid
  // diagonally away from the part. A few ends escape the comb.
  if(!compact)for(let k=0;k<63;k++){
    const a=(k/63-.5)*tau,front=max(0,cos(a))
    const skew=sin(a-part)*(.16+front*.35)
    const width=.047+.016*sin(3.7*k)
    const length=.52+.22*sin(1.97*k)+.22*front
    surface(4,9,(u,v,i,j)=>{
      const strand=sweep(a+width*(2*u-1)*sin(PI*v)**.52-skew*v,
        length*v-.009*(1-v)*(1+sin(2.4*k)),sin(PI*u)*sin(PI*v)*2.8-.17)
      if(!j)strand[1]-=.52*(1+sin(k))
      strand[3].multiplyScalar([.59,.77,1.46,1.03,.69][i]*(1+.25*cos(k*11.4)))
      return strand
    })
  }
  if(!lady)return
  if(child){
    // Two plaits tied off above the collar. Three interlaced strands
    // spring from the swept hair behind each ear.
    for(const d of sides){
      joint(3,'hair')
      for(let i=0;i<3;i++)surface(compact?4:7,compact?12:36,(u,v)=>{
        const a=tau*u,b=tau*(v*3+i/3),r=7+4*v
        return [d*(61-15*v)+r*(sin(a)+sin(b)),1472+107*v,
          -62-13*v+r*(cos(a)+.43*cos(2*b)),tint(white,.81+.13*sin(b)+.17*cos(a))]
      },true)
      joint(3,'frock')
      for(const side of sides)surface(compact?4:8,compact?3:6,(u,v)=>{
        const fold=sin(PI*v),x=side*26*v
        return [61*d+x,1491+.25*x*d+5*sin(tau*u),-63+(9+8*fold)*cos(tau*u),
          tint(white,.76+.28*fold+.21*cos(tau*u))]
      },true,side<0)
    }
    return
  }
  // Drawn-up back hair turns into a coiled knot beneath the brim.
  surface(compact?14:40,compact?5:12,(u,v)=>{
    const a=u*tau,b=(v-.5)*PI,k=cos(b),ridge=sin(a*13+9*b)+.4*cos(7*a-2*b)
    const r=k*(1+.037*ridge)
    const height=[1571,1593,1583,0,1550][cut]
    return [r*(old?49:59)*sin(a),height+47*sin(b),-89+36*r*cos(a)-12*sin(b),
      tint(white,.7+.21*ridge+.11*sin(b))]
  },true)
}

function fitted(x,y,z){return [.001052*x,1.579+.001044*(y-1595),.001037*z+.034]}

export function head(index,compact=false){
  const lady=index>=headTypes,cut=index%headTypes
  const data=bytes(sitters[index]),view=new DataView(data.buffer)
  const points=[],colours=[],expression=[]
  for(let i=0;i<data.length;i+=11){
    const read=j=>view.getInt16(i+j,true)/20
    points.push([read(0),1594+read(2),read(4)])
    colours.push(...new T.Color().setRGB(data[i+6]/255,data[i+7]/255,data[i+8]/255,T.SRGBColorSpace))
    expression.push(view.getInt8(i+9),view.getInt8(i+10))
  }
  const b=sculpt(compact?1:0)
  eyes(b,points,compact)
  facialHair(b,points,lady,cut,compact)
  groom(b,lady,cut,compact)
  if(cut!==3)spectacles(b,lady,compact)
  const parts=b.finish((_,p)=>{
    for(let i=0;i<p.count;i++)p.setXYZ(i,...fitted(p.getX(i),p.getY(i),p.getZ(i)))
  })
  // At 82–205 pixels keep the same landmarks on a reduced skin. Leave
  // the original point numbering intact until all the hair has been set.
  const g=new T.BufferGeometry(),ids=compact?[...new Set(distant)]:[...points.keys()]
  if(compact){
    const local=new Uint16Array(points.length)
    ids.forEach((id,i)=>{local[id]=i})
    g.setIndex(new T.BufferAttribute(distant.map(id=>local[id]),1))
  }else g.setIndex(faces)
  g.setAttribute('position',new T.Float32BufferAttribute(ids.flatMap(i=>fitted(...points[i])),3))
  g.setAttribute('color',new T.Float32BufferAttribute(compact?ids.flatMap(i=>colours.slice(3*i,3*i+3)):colours,3))
  g.computeVertexNormals()
  parts.push({joint:3,dye:'skin',geometry:g,expression:compact?ids.flatMap(i=>expression.slice(2*i,2*i+2)):expression})
  return parts
}
