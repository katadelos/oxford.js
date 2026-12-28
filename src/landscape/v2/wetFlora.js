import * as T from 'three'
import {reedStand,reedFringe} from '../../data/commonReed.js'
import {current} from './season.js'
import {random} from './random.js'

const tau=2*Math.PI
const at=([x,y,z],a,r,h)=>[x+r*Math.cos(a),y+h,z+r*Math.sin(a)]
const mix=(p,q,t)=>p.map((v,i)=>v+t*(q[i]-v))

// Each form is grown once. A folded leaf shares the vertices of its
// keel, and a culm keeps a complete section when seen against the water.
function specimen(){
  const p=[],c=[],faces=[],tints=new Map()
  function point(v,colour,light=1){
    let tint=tints.get(colour)
    if(!tint)tints.set(colour,tint=new T.Color(colour))
    const k=light*(.56+.44*Math.min(1,Math.max(0,v[1])*2.45))
    p.push(...v)
    c.push(k*tint.r,k*tint.g,k*tint.b)
    return p.length/3-1
  }
  function strip(a,b){
    for(let i=1;i<a.length;i++){
      if(typeof b==='number')faces.push(a[i-1],a[i],b)
      else faces.push(a[i-1],a[i],b[i-1],b[i-1],a[i],b[i])
    }
  }
  function stem(points,r,tint,sides=3){
    let prev
    for(let i=0;i<points.length;i++){
      const t=i/(points.length-1),row=[]
      for(let j=0;j<sides;j++)
        row.push(point(at(points[i],j*tau/sides,r*(1-.37*t),0),tint,.9+.22*t))
      row.push(row[0])
      if(i)strip(prev,row)
      prev=row
    }
  }
  function finish(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('color',new T.Float32BufferAttribute(c,3))
    g.setIndex(faces)
    g.computeVertexNormals()
    let radius=0
    for(let i=0;i<p.length;i+=3)
      radius=Math.max(radius,Math.hypot(p[i],p[i+2])+.63*Math.max(0,p[i+1])**2)
    g.userData.radius=radius
    return g
  }
  return {point,strip,stem,finish}
}

// Common reed, Phragmites australis. Preserve tevy's shoot axes and
// actual folded blades. Two metres per unit keeps the tip response in
// the same range as the shorter herbs in bendStems. The purple panicle
// turns buff before leaf drop and outlasts the torn lower blades.
function reeds({point,strip,stem},stock,rand){
  const {day,growth}=current
  const dry=day<96||day>294
  const position=(v,i=0)=>[v[i]/2000,v[i+1]/2000,v[i+2]/2000]
  for(const {axis,blades,straw} of stock){
    const stalk=axis.map(v=>position(v))
    stem(stalk,.0029,dry||straw?0xae935e:0x869451,4)
    for(const blade of blades){
      if(!straw&&(dry?rand()>.19:rand()>growth))continue
      let last,tone
      for(const v of blade){
        if(v.length===3){
          strip(last,point(position(v),tone,1.13))
          break
        }
        tone=dry?0xaf935e:(v[9]<<16)|(v[10]<<8)|v[11]
        const row=[point(position(v),tone,.83),point(position(v,3),tone,1.23),point(position(v,6),tone)]
        if(last)strip(last,row)
        last=row
      }
    }
    if(!straw&&!dry&&day<203)continue
    const base=stalk.at(-1),start=stalk.at(-2)
    const a=Math.atan2(base[2]-start[2],base[0]-start[0]),r=.108+.044*rand()
    const head=at(base,a,r*.54,r)
    const old=straw||day>255||day<96
    stem([base,head],.0017,old?0xbfa473:0x79674b)
    // Small lateral sprays retain a real opening down the middle.
    for(let j=0;j<19;j++){
      const t=j/20,b=a+j*2.4,p=mix(base,head,t)
      const span=(.048-.033*t)*(.65+.48*rand())
      const q=at(p,b,span*.74,.022),tip=at(q,b,span*.32,.024)
      const tint=old?0xc5ad83:j%3?0x815848:0x966f62
      const wing=[point(at(q,b+1.57,-.004,0),tint),point(at(q,b+1.57,.004,.003),tint,1.22)]
      strip(wing,point(p,tint,.71))
      strip(wing.slice().reverse(),point(tip,tint,1.26))
    }
  }
}

// Greater pond-sedge, Carex riparia. Three ranks of keeled leaves on
// each fan. Stiff dark spikes above the paler, heavier fruiting ones.
// New blades rise through bent straw, even in a partly grazed stool.
function sedge({point,strip,stem},rand){
  const {growth,day}=current
  for(let fan=0;fan<3;fan++){
    const angle=fan*2.4+.43*rand(),origin=at([0,-.078,0],angle,.054,0)
    for(let j=0;j<9;j++){
      const spent=j<2||rand()>growth
      const a=angle+j*tau/3+.55*rand(),h=(.57+.36*rand())*(.63+.05*j)
      const spread=(.12+.34*rand())*(1.1-.06*j),w=.006+.007*rand()
      const tone=spent?0xa18450:[0x7b904f,0x647b42,0x738944,0x819852][j%4]
      let last
      for(const t of [0,.32,.66,.87,1]){
        const reach=spread*t*(spent?1.27:.38+.62*t)
        const lift=spent?.117*t+.91*h*t*(1-t):h*t*(1.56-.43*t-spread*t*t)
        const p=at(origin,a,reach,lift)
        if(t===1){
          strip(last,point(p,spent?tone:0x9f9d5c,1.13))
          break
        }
        const edge=a+1.57+.54*t,r=w*(1-.55*t*t)
        const row=[point(at(p,edge,-r,r*.47),tone,.81),point(p,tone,1.18),point(at(p,edge,r,r*.37),tone)]
        if(last)strip(last,row)
        last=row
      }
    }
    if(day>72&&day<128)continue
    const h=.83+.21*rand(),lean=.11+.14*rand(),atStem=t=>at(origin,angle,lean*t*t,h*t)
    stem([origin,atStem(.48),atStem(.76),atStem(1)],.0035,0x847c3d)
    for(let j=0;j<5;j++){
      const male=j>=3,b=angle+j*2.4,t=.63+j*.086
      const q=atStem(t),u=at(q,b,male?.008:.027,.03),v=at(u,b,.009,male?.058:.045)
      const tone=male?0x5a3d22:day>211||day<90?0x795737:0x998b4a
      const r=male?.004:.008
      const ring=[0,1,2,3].map(k=>point(at(u,k*tau/4,r,0),tone,k%2?.83:1.19))
      ring.push(ring[0])
      strip(ring,point(q,tone,.69))
      strip(ring.reverse(),point(v,tone,1.19))
    }
  }
}

// Lower Windrush vegetation described in the Windrush Catchment Plan
// (2021, p.15) and North Witney ecological appraisal (2015, p.28).
// Inferred native companions, not a record of individual stands c.1900.
function herbs({point,strip,stem},mint,rand){
  const {day}=current
  const senescent=day>268
  function leaf(root,a,len,w,rise,tint,lobed=false){
    let last
    for(const [t,span] of [[0,.04],[.24,.82],[.38,lobed?.55:.93],[.56,1],[.77,.59],[1,0]]){
      const q=at(root,a,len*t,rise*t+.38*len*t*(1-t))
      if(!span){strip(last,point(q,tint,1.15));break}
      const side=a+1.57+t*.16,s=w*span
      const row=[point(at(q,side,-s,.16*s),tint,.85),point(q,tint,1.13),point(at(q,side,s,.3*s),tint)]
      if(last)strip(last,row)
      last=row
    }
  }
  function blossom(q,r,tint){
    const rim=[]
    for(let j=0;j<5;j++)rim.push(point(at(q,j*tau/5,r,r*rand()),tint,.84+rand()*.29))
    rim.push(rim[0])
    strip(rim,point(at(q,0,0,r*1.26),tint,1.12))
    strip(rim.reverse(),point(q,tint,.63))
  }
  for(let i=0;i<(mint?4:2);i++){
    const a=i*2.4+.31*rand(),h=mint?.25+.23*rand():.66+.39*rand()
    const d=mint?.14+.16*rand():.09+.16*rand()
    const joints=Array.from({length:7},(_,j)=>at([0,-.042,0],a,d*(j/6)**(mint?.61:1.5),h*j/6))
    stem(joints,mint?.003:.004,mint?0x735043:0x796343,mint?4:3)
    for(let j=1;j<6;j++){
      const root=joints[j],len=(1-.079*j)*(.86+.26*rand())
      const tint=senescent?0x977242:mint?0x547343:j%2?0x597b38:0x466833
      if(mint){
        // Opposite pairs turn a quarter at each node on the square stem.
        for(const b of [a+j*1.57,a+j*1.57+Math.PI])
          leaf(root,b,.085*len,.03*len,.027*len,tint)
      }else{
        const b=a+j*2.4,tip=at(root,b,.22*len,.069)
        stem([root,tip],.0021,0x737845)
        for(const t of [.34,.68])for(const side of [-1,1])
          leaf(mix(root,tip,t),b+1.1*side,.076*len,.027*len,-.019,tint)
        leaf(tip,b,.097*len,.048*len,.014,tint,true)
      }
    }
    const crown=joints.at(-1)
    if(mint){
      if(day>181&&day<268&&i!==2){
        blossom(crown,.018,0xbf99c4)
        for(let j=0;j<5;j++)blossom(at(crown,j*tau/5,.012,-.003),.009,0xb892b5)
      }
    }else if(day>154&&day<250){
      // A branched, uneven spray. Avoid a single solid ivory cap.
      for(let j=0;j<7;j++){
        const q=at(crown,a+j*2.4,.079*Math.sqrt(j/7),.087-.006*j+.017*rand())
        stem([crown,q],.0017,0x92844d)
        for(let k=0;k<4;k++)
          blossom(at(q,a+k*1.57,k?.011:0,k?0:.008),.007+.006*rand(),day<231?0xe4dcb6:0x997341)
      }
    }
  }
}

export const wetForms={sedge:1200,reed:192,reedEdge:192,waterMint:320,meadowsweet:240}
export function wetFlora(kind){
  const model=specimen(),rand=random(3219)
  if(kind==='reed'||kind==='reedEdge')reeds(model,kind==='reed'?reedStand:reedFringe,rand)
  else if(kind==='sedge')sedge(model,rand)
  else herbs(model,kind==='waterMint',rand)
  return model.finish()
}
