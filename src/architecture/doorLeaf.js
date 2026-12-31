import {indexedSurface} from '../core/indexedSurface.js'
import * as T from 'three'

// The instance stretches the joinery in X and Y only. Work in metres
// before normalising, leaving the mouldings and furniture at full depth.
// Negative red bypasses the instance paint. Negative green marks glass.
const H=2.15,front=.03,back=-.03
export const strapInset=.32/H
export const knobStation=kind=>kind==='boarded' ? .91 : .936

// Centre and outward normal of a single leaf held back against its
// reveal. Keep the 30 mm half-thickness and 6 mm running gap inside
// the jamb. The hinge line itself stays at the surveyed threshold.
export function openLeaf(x,z,s,c,width,right){
  const side=right?1:-1
  const u=side*(width/2-.036),v=-(width-.012)/2
  return {x:x+c*u+s*v,z:z-s*u+c*v,s:-side*c,c:side*s}
}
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
    const fillet=ring(.004,.031),lip=ring(.006,.04),quirk=ring(.019,.036)
    band(ring(0,front),fillet,paint(.7))
    band(fillet,lip,paint(.93))
    band(lip,bead,paint(1.09),paint(1.18))
    band(bead,ring(.015,.042),paint(1.14))
    band(ring(.015,.042),quirk,paint(.98),paint(.79))
    band(quirk,step,paint(.91))
    band(step,ring(.027,.015),paint(.78),paint(.55))
    band(ring(.027,.015),groove,paint(.55),paint(.37))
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
      const tongue=ring(.038,.005),shoulder=ring(.064,.018)
      band(groove,tongue,paint(.39))
      band(tongue,shoulder,paint(.7),paint(.96))
      band(shoulder,field,paint(.83))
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
    // A rebated flap pivots under the upper lip. Leave daylight between
    // its three free edges and the dark throat of the letter plate.
    const lip=rect(.377,.972,.623,1.048,.039)
    band(rect(.372,.967,.628,1.053,front),lip,bronze,polish)
    const mouth=rect(.395,.987,.605,1.033,.039)
    band(lip,mouth,brass)
    const slot=rect(.399,.991,.601,1.029,.033)
    band(mouth,slot,bronze,black)
    quad(...slot,black)
    const flap=rect(.402,.994,.598,1.028,.037)
    band(flap,rect(.405,.997,.595,1.025,.04),bronze,polish)
    face(.405,.997,.595,1.025,brass,.04,polish)
    for(const u of [.386,.614])screw(u,1.01,.039)
    // Weather board with a projecting, undercut drip across the foot.
    const wash=[[.026,front],[.021,.061],[.026,.067],[.048,.067],[.074,.039],[.074,front]]
    const end=x=>wash.map(([v,z])=>[x,v,z])
    const a=end(.01),b=end(.99)
    for(let i=1;i<a.length;i++)quad(a[i-1],b[i-1],b[i],a[i],paint(.88),paint(.99))
    quad(a[0],a[1],a[2],a[3],paint(.74))
    quad(a[0],a[3],a[4],a[5],paint(.74))
    quad(b[3],b[2],b[1],b[0],paint(.74))
    quad(b[5],b[4],b[3],b[0],paint(.74))
  }

  function turn(x,y,profile,n=20){
    let last
    for(const [radius,z,tint] of profile){
      if(!radius){
        const cap=vertex([x,y,z],tint)
        for(let i=0;i<n;i++)indices.push(last[i],last[(i+1)%n],cap)
        break
      }
      const ring=[]
      for(let i=0;i<n;i++){
        const a=i*2*Math.PI/n
        ring.push(vertex([x+radius*Math.cos(a),y+radius*Math.sin(a),z],tint))
      }
      if(last)for(let i=0;i<n;i++){
        const j=(i+1)%n
        indices.push(last[i],last[j],ring[j],last[i],ring[j],ring[i])
      }
      last=ring
    }
  }
  function screw(x,y,z){
    turn(x,y,[[.004,z,brass],[.003,z+.0015,polish],[0,z+.0017,brass]],10)
    face(x-.0026,y-.0006,x+.0026,y+.0006,black,z+.0018)
  }
  const x=knobStation(kind),y=1.006
  const metal=boarded?iron:brass,shine=boarded?steel:polish
  const plate=rect(x-.03,y-.133,x+.03,y+.043,.034)
  band(rect(x-.034,y-.137,x+.034,y+.047,front),plate,metal,shine)
  quad(...plate,metal)
  if(!boarded)for(const v of [y+.036,y-.124])screw(x,v,.034)
  turn(x,y-.09,[[.012,.034,metal],[.009,.038,shine],[.006,.038,metal],[.006,.035,black],[0,.035,black]],14)
  quad([x-.005,y-.114,.0385],[x+.005,y-.114,.0385],[x+.002,y-.094,.0385],[x-.002,y-.094,.0385],black)
  // Turn the rose, neck, collar and grip. Separate the little fillets
  // from the bell of the knob so the metal breaks the light twice.
  turn(x,y,[[.029,.034,metal],[.029,.038,shine],[.025,.042,metal],[.022,.042,shine],[.017,.046,metal]])
  turn(x,y,[[.017,.046,metal],[.013,.05,metal],[.013,.057,metal],[.017,.058,shine],
    [.017,.062,metal],[.014,.064,metal],[.02,.067,metal],[.03,.072,metal],[.035,.079,shine],
    [.036,.086,metal],[.034,.094,metal],[.027,.101,shine],[.018,.105,metal],[.009,.107,shine],[0,.108,metal]])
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
