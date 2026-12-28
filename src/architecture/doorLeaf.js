import {indexedSurface} from '../core/indexedSurface.js'
import * as T from 'three'

// The instance stretches the joinery in X and Y only. Work in metres
// before normalising, leaving the mouldings and furniture at full depth.
// Negative red bypasses the instance paint. Negative green marks glass.
const H=2.15,front=.03,back=-.03
export const strapInset=.32/H
const paint=t=>[t,t,t]
const brass=[-.56,.315,.086],polish=[-.91,.637,.23],bronze=[-.226,.099,.025]
const iron=[-.04,.036,.03],steel=[-.118,.102,.078],black=[-.008,.006,.005]
const glass=[-.045,-.077,.089],sky=[-.117,-.178,.201]
const rebate=.059
const opening=[.125+rebate,1.11+rebate,.875-rebate,2.035-rebate]

// A furnished room has its own view through the moving door. Keep the
// ground edge in the opaque joinery and submit only the plate as glass.
export function doorPlate(count){
  const [l,b,r,t]=opening
  const shape=new T.PlaneGeometry(r-l,(t-b)/H).translate(.5,(t+b)/(2*H),.006)
  const material=new T.MeshLambertMaterial({color:'#acbdb9',opacity:.18,transparent:true,
    depthWrite:false,side:T.DoubleSide})
  material.defines={SHOP_PLATE:1}
  material.userData.transmit=true
  material.forceSinglePass=true
  const pane=new T.InstancedMesh(shape,material,count)
  pane.userData.level=true
  pane.userData.maxRange=95
  pane.boundingSphere=new T.Sphere()
  return pane
}

export function doorLeaf(kind,reverse=false){
  const clear=kind==='clear',light=kind==='glazed'||clear
  if(kind!=='panelled'&&!light&&kind!=='boarded')throw Error('Unknown door leaf '+kind)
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
      const edge=ring(.037,0),plate=ring(rebate,.006)
      band(groove,edge,iron)
      band(edge,plate,sky,glass)
      if(clear)band(plate,rect(.16,1.15,.84,2,back),paint(.42),paint(.77))
      else quad(...plate,glass,sky)
    }else{
      const field=ring(.068,.022)
      band(groove,field,paint(.64),paint(.96))
      quad(...field,paint(.91))
    }
  }
  const boarded=kind==='boarded'
  if(!boarded)band(rect(0,0,1,H,back),rect(0,0,1,H,front),paint(.72))
  if(light){
    face(1,0,0,1.15,paint(.74),back)
    face(1,1.15,.84,H,paint(.74),back)
    face(.16,1.15,0,H,paint(.74),back)
    face(.84,2,.16,H,paint(.74),back)
    if(!clear)face(.84,1.15,.16,2,glass,back,sky)
  }else if(!boarded)face(1,0,0,H,paint(.74),back)

  function strap(y){
    // Fold the heel back to the hinge line inside the jamb clearance.
    const outline=(x,z)=>[[x,y-.032,z],[.465,y-.014,z],[.49,y,z],[.465,y+.014,z],[x,y+.032,z]]
    const rim=outline(.009,.039)
    band(outline(0,front),rim,iron,steel)
    band(rect(0,y-.032,.008,y+.032,0),rect(0,y-.032,.008,y+.032,front),iron)
    face(.008,y-.032,0,y+.032,iron,0)
    const ids=rim.map(p=>vertex(p,iron))
    for(let i=1;i<4;i++)indices.push(ids[0],ids[i],ids[i+1])
    for(const x of [.048,.215,.422]){
      const peak=vertex([x,y,.047],steel)
      const head=rect(x-.008,y-.008,x+.008,y+.008,.039).map(p=>vertex(p,iron))
      for(let i=0;i<4;i++)indices.push(head[i],head[(i+1)%4],peak)
    }
  }
  if(boarded){
    // Split the 60 mm leaf between the boarding and the ledges. Both
    // arrises are eased, leaving a shallow V between abutting boards.
    band(rect(.003,0,1,H,.005),rect(.003,0,1,H,.023),paint(.72))
    for(let i=0;i<6;i++){
      const l=i?i/6:.003,r=(i+1)/6
      const outside=rect(l+.006,.003,r-.006,H-.003,front)
      band(rect(l,0,r,H,.023),outside,paint(.51),paint(1.05))
      quad(...outside,paint(1))
      const inside=rect(r-.004,.003,l+.004,H-.003,0)
      band(rect(r,0,l,H,.005),inside,paint(.46),paint(.78))
      quad(...inside,paint(.78))
    }
    // Nail the straps through to the ledges. The brace bears from
    // the lower hinge up to the latch side, including on mirrored pairs.
    const low=H*strapInset,high=H-low,half=.076
    function timber(path){
      const outer=path.map(([x,y])=>[x,y,back])
      band(path,outer,paint(.55),paint(.83))
      quad(...outer,paint(.87))
    }
    for(const y of [low,high]){
      strap(y)
      timber(rect(.974,y-half,.026,y+half,0))
    }
    const foot=low+half,head=high-half
    timber([[.176,foot,0],[.053,foot,0],[.824,head,0],[.947,head,0]])

    // A weatherboard throws water clear of the foot. Stop both ends
    // short of the rebates so it can turn with the leaf.
    const bottom=rect(.034,.029,.966,.118,front)
    const nose=rect(.034,.016,.966,.081,.086)
    band(bottom,nose,paint(.83),paint(1.1))
    quad(...nose,paint(.94))
  }else{
    for(const x of [0,.875])face(x,0,x+.125,H,paint(1))
    for(const [b,t] of [[0,.2],[.91,1.11],[2.035,H]])face(.125,b,.875,t,paint(.95))
    for(const [b,t] of [[.2,.91],[1.11,2.035]]){
      if(light&&b>1)panel(.125,b,.875,t,true)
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
