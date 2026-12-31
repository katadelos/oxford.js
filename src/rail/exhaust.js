import * as T from 'three'

// A soft edge alone gives a train of solid-looking discs. Layer several
// scales of billow through the thickness of each parcel of condensate.
// Keep the denser core after the little eddies at its edge have gone.
const plane=new T.PlaneGeometry(1,1)
const maps=[]
function cloud(seed){
  const size=128
  const bytes=new Uint8Array(size*size*4)
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const layers=[4,9,18,36,72].map(n=>{
    const field=Float32Array.from({length:n*n},random)
    const ease=t=>t*t*(3-2*t)
    return (x,y)=>{
      const u=x*(n-1),v=y*(n-1),a=Math.floor(u),b=Math.floor(v),i=b*n+a
      const t=ease(u-a),l=field[i]*(1-t)+field[i+1]*t,h=field[i+n]*(1-t)+field[i+n+1]*t
      return l+ease(v-b)*(h-l)-.5
    }
  })
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const u=(i+.5)/size,v=(j+.5)/size
    const r=Math.hypot(2*u-1,2*v-1)
    let field=0,strength=.63
    for(const layer of layers){
      field+=strength*layer(u,v)
      strength*=.65
    }
    const depth=T.MathUtils.smoothstep(.87-r+field,.01,.91)*(1-T.MathUtils.smoothstep(r,.68,1))
    const index=(j*size+i)*4,c=Math.min(255,216+field*72+depth*19)
    bytes[index]=bytes[index+1]=bytes[index+2]=c
    bytes[index+3]=255*depth
  }
  const map=new T.DataTexture(bytes,size,size)
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true
  map.needsUpdate=true
  return map
}

// Condensate in the boiler works and on the railway uses the same
// translucent sheet and two-sided daylight response in the GPU pass.
export function steamPuff(i){
  const index=i%4
  const map=maps[index]??=cloud(index+1)
  const puff=new T.Mesh(plane,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
  puff.railSteam={roll:0}
  return puff
}

// Exhaust events use the same quarter-turn spacing as the sound. Let
// spent steam rise through the slipstream and break up in a crosswind.
// The light draught at rest is independent of crank position.
export function exhaust(group,chimneyZ=2.97,chimneyY=3.76,radius=.70485,count=32){
  const steam=new T.Color('#f4f1ed'),smoke=new T.Color('#696565')
  const stride=radius*Math.PI/2
  let time=0,previous,previousSpeed=0,effort=0
  const puffs=Array.from({length:count},(_,i)=>{
    const puff=steamPuff(i)
    group.add(puff)
    return {puff,age:i/count,offset:0,phase:i*2.4}
  })
  return (distance,speed,dt)=>{
    const velocity=Math.abs(speed),ds=distance-(previous??distance)
    const jump=Math.abs(ds)>3+velocity*dt
    const power=Math.min(1,velocity/5)
    if(dt)effort+=Math.min(1,dt*3)*(T.MathUtils.smoothstep((velocity-previousSpeed)/dt,-.17,.28)-effort)
    const rate=.41+velocity*.014
    time+=dt
    previous=distance
    previousSpeed=velocity
    for(const p of puffs){
      p.age+=dt*rate
      if(p.age>=1||jump||p.thrust===undefined){
        p.age%=1
        const release=distance-speed*p.age/rate
        const beat=.5+.5*Math.cos(2*Math.PI*release/stride)
        p.thrust=power*(.26+.74*effort)*(.74+.26*beat)
        p.offset=speed*p.age/rate
        // A faster train leaves more space between successive parcels.
        // Compensate for the reduced overlap along the trail.
        p.density=Math.min(.94,(.118+p.thrust*(.56+.018*velocity))*32/count)
      }else p.offset+=ds
      const {age:t,puff,phase,thrust}=p
      const x=t*(1.42+Math.sin(7*t+time*.74)+.85*Math.cos(phase))
      const y=chimneyY+.095+t*(3.55+thrust*4.77+.73*Math.sin(phase))
      // Air carried along by the engine at the lip of the chimney
      // slows towards the still air above the roof.
      puff.position.set(x,y,chimneyZ-p.offset*(.94-.57*Math.exp(-7*t)))
      puff.material.color.copy(steam).lerp(smoke,thrust*(1-t)**1.7)
      puff.material.opacity=(1-t)**1.66*p.density
      puff.railSteam.roll=phase+(2+Math.sin(phase))*t
      const size=.54+t*(5.93+thrust*6.8)
      puff.scale.set(size,size*(1.21+.235*Math.sin(phase)),1)
    }
  }
}
