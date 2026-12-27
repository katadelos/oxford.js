import {indexedSurface} from '../core/indexedSurface.js'
import * as T from 'three'

// The instance stretches the joinery in X and Y only. Work in metres
// before normalising, leaving the mouldings and furniture at full depth.
// Negative red bypasses the instance paint. Negative green marks glass.
const H=2.15,front=.03,back=-.03
const paint=t=>[t,t,t]
const brass=[-.56,.315,.086],polish=[-.91,.637,.23],bronze=[-.226,.099,.025]
const iron=[-.04,.036,.03],steel=[-.118,.102,.078],black=[-.008,.006,.005]
const glass=[-.045,-.077,.089],sky=[-.117,-.178,.201]

export function doorLeaf(kind,reverse=false){
  if(kind!=='panelled'&&kind!=='glazed'&&kind!=='boarded')throw Error('Unknown door leaf '+kind)
  const positions=[],colors=[],indices=[]
  function vertex([x,y,z],color){
    positions.push(x,y/H,z)
    colors.push(...color)
    return positions.length/3-1
  }
  function quad(a,b,c,d,tint,end=tint){
    const i=vertex(a,tint)
    vertex(b,tint);vertex(c,end);vertex(d,end)
    indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  const rect=(l,b,r,t,z)=>[[l,b,z],[r,b,z],[r,t,z],[l,t,z]]
  function face(l,b,r,t,tint,z=front,end=tint){
    quad(...rect(l,b,r,t,z),tint,end)
  }
  function band(a,b,tint,end=tint){
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length
      quad(a[i],a[j],b[j],b[i],tint,end)
    }
  }
  // A mitred bead, ovolo, shadow groove and fielded centre. Each change
  // of slope has its own normals, including the edge of the glass rebate.
  function panel(l,b,r,t,glazed=false){
    const ring=(d,z)=>rect(l+d,b+d,r-d,t-d,z)
    const bead=ring(.011,.043),step=ring(.024,.034),groove=ring(.032,.004)
    band(ring(0,front),bead,paint(.94),paint(1.18))
    band(bead,step,paint(1.07),paint(.84))
    band(step,groove,paint(.78),paint(.37))
    if(glazed){
      // A ground edge picks up light at a different angle from the
      // plate. Keep both in the moving leaf, inside the glazing bead.
      const edge=ring(.037,0),plate=ring(.059,.006)
      band(groove,edge,iron)
      band(edge,plate,sky,glass)
      quad(...plate,glass,sky)
    }else{
      const field=ring(.068,.022)
      band(groove,field,paint(.64),paint(.96))
      quad(...field,paint(.91))
    }
  }
  band(rect(0,0,1,H,back),rect(0,0,1,H,front),paint(.72))
  if(kind==='glazed'){
    face(1,0,0,1.15,paint(.74),back)
    face(1,1.15,.84,H,paint(.74),back)
    face(.16,1.15,0,H,paint(.74),back)
    face(.84,2,.16,H,paint(.74),back)
    face(.84,1.15,.16,2,glass,back,sky)
  }else face(1,0,0,H,paint(.74),back)

  function strap(y){
    const outline=z=>[[0,y-.032,z],[.465,y-.014,z],[.49,y,z],[.465,y+.014,z],[0,y+.032,z]]
    const rim=outline(.039)
    band(outline(front),rim,iron,steel)
    const ids=rim.map(p=>vertex(p,iron))
    for(let i=1;i<4;i++)indices.push(ids[0],ids[i],ids[i+1])
    for(const x of [.048,.215,.422]){
      const peak=vertex([x,y,.047],steel)
      const head=rect(x-.008,y-.008,x+.008,y+.008,.039).map(p=>vertex(p,iron))
      for(let i=0;i<4;i++)indices.push(head[i],head[(i+1)%4],peak)
    }
  }
  const boarded=kind==='boarded'
  if(boarded){
    for(let i=0;i<6;i++){
      const x=i/6,l=i?x+.005:0,r=i<5?(i+1)/6-.005:1
      face(l,0,r,H,paint(i%2?.91:1))
      if(i){
        faceEdge(x-.005,front,x,.019)
        faceEdge(x,.019,x+.005,front)
      }
    }
    strap(.32);strap(H-.32)
  }else{
    for(const x of [0,.875])face(x,0,x+.125,H,paint(1))
    for(const [b,t] of [[0,.2],[.91,1.11],[2.035,H]])face(.125,b,.875,t,paint(.95))
    for(const [b,t] of [[.2,.91],[1.11,2.035]]){
      if(kind==='glazed'&&b>1)panel(.125,b,.875,t,true)
      else{
        face(.455,b,.545,t,paint(1))
        panel(.125,b,.455,t)
        panel(.545,b,.875,t)
      }
    }
    const flap=rect(.389,.983,.611,1.037,.041)
    band(rect(.382,.976,.618,1.044,front),flap,brass,polish)
    band(flap,rect(.404,.991,.596,1.029,.035),bronze,black)
    face(.404,.991,.596,1.029,brass,.035,polish)
  }
  function faceEdge(x,z,u,d){
    quad([x,0,z],[u,0,d],[u,H,d],[x,H,z],paint(.53))
  }

  // Escutcheon and keyhole, then a turned knob with shared vertices
  // round the circumference for smooth normals at arm's length.
  const x=boarded?.91:.936,y=1.006
  const metal=boarded?iron:brass,shine=boarded?steel:polish
  const plate=rect(x-.03,y-.133,x+.03,y+.043,.034)
  band(rect(x-.034,y-.137,x+.034,y+.047,front),plate,metal,shine)
  quad(...plate,metal)
  face(x-.006,y-.1,x+.006,y-.088,black,.035)
  face(x-.003,y-.115,x+.003,y-.1,black,.035)
  let last
  for(const [radius,z,tint] of [[.027,.034,metal],[.014,.057,boarded?iron:bronze],[.036,.079,metal],[.027,.101,shine]]){
    const ring=[]
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4
      ring.push(vertex([x+radius*Math.cos(a),y+radius*Math.sin(a),z],tint))
    }
    if(last)for(let i=0;i<8;i++){
      const j=(i+1)%8
      indices.push(last[i],last[j],ring[j],last[i],ring[j],ring[i])
    }
    last=ring
  }
  const cap=vertex([x,y,.11],metal)
  for(let i=0;i<8;i++)indices.push(last[i],last[(i+1)%8],cap)
  if(reverse){
    for(let i=0;i<positions.length;i+=3)positions[i]=1-positions[i]
    for(let i=0;i<indices.length;i+=3)[indices[i],indices[i+1]]=[indices[i+1],indices[i]]
  }
  const geometry=new T.BufferGeometry()
  geometry.type='DoorLeaf'
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.setIndex(indices)
  indexedSurface(geometry)
  return geometry
}

// The painted silhouette closes distant openings without drawing a street
// of individual panels, letter plates and knobs. Same origin as the hinge.
export const distantLeaf=new T.PlaneGeometry(1,1).translate(.5,.5,.03)
distantLeaf.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(12).fill(.82),3))
