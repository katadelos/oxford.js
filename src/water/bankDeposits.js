import {Color} from 'three'
import {random,treeSeed} from '../landscape/v2/random.js'

// Model outlines at the widest course. The third ordinate runs round
// the arris, not the crown. A cleft slab loses a corner to the bedding
// plane. The narrower washed pebble keeps its high shoulder at one end.
const cleft=[
  [-.98,-.39,.61],[-.72,-.79,.84],[.27,-.95,.89],[.57,-.9,.43],
  [.99,-.16,.52],[.94,.43,.61],[.32,.72,.8],[-.07,.7,.56],
  [-.35,.99,.74],[-.89,.75,.69],[-1,.45,.7]
]
const pebble=[
  [-.94,-.34,.3],[-.53,-.88,.49],[.02,-1,.52],[.65,-.68,.46],
  [.91,-.24,.39],[.98,.22,.32],[.65,.6,.36],[.23,.81,.45],
  [-.18,.94,.54],[-.64,.79,.52],[-.99,.31,.34]
]
const palette=['#84715b','#6a5644','#9c8669','#a79778','#b7a78d','#887961','#605954']
  .map(c=>new Color(c))

// Each outline has three rings and a single crown. Keep the profile,
// illumination and shoulder normals together in construction order.
export const stoneForms=[pebble,cleft].map((outline,split)=>{
  const top=split?.83:.59,shift=split?.05:-.12
  return [
    ...outline.map(([u,v])=>[u*.87,v*.87,-1.12,.42,2*u,3*v]),
    ...outline.map(([u,v,h])=>[u,v,h,.76,1.56*u,2.53*v]),
    ...outline.map(([u,v,h])=>[u*top+shift,v*top,.71+h*.26,.96,u*.28,v*.43]),
    [shift,.08,1,1.02,0,0]
  ]
})

// Work in the plane of one actual bank triangle. Put the buried ring
// through that plane, including on sloping pitching beside a mill.
// Share the bank's material, local origin and water-relative wetting.
export function deposits(position,colour,uv,index,normal,ox,oz,stones){
  function stone(x,y,z,rise,dx,dz,r,angle,rand,pitched){
    const split=pitched||rand()<.34,outline=split?cleft:pebble
    const count=outline.length,start=position.length/3
    const long=r,short=r*(.42+.39*rand())
    const thick=r*(split?.23+.16*rand():.37+.27*rand())
    const c=Math.cos(angle),s=Math.sin(angle)
    const tint=palette[pitched?2+Math.floor(rand()*4):Math.floor(rand()*palette.length)]
    const tilt=rand()*.21-.105
    stones?.push(start,+split,x,y,z,dx,dz,long,short,thick,c,s,tilt)
    for(const [u,v,h,light,nx,nz] of stoneForms[+split]){
      const X=u*long*c-v*short*s,Z=u*long*s+v*short*c
      const H=dx*X+dz*Z+thick*(h+u*tilt)
      position.push(x+X,y+H,z+Z)
      colour.push(tint.r*light,tint.g*light,tint.b*light)
      uv.push(rise+H,.054)
      if(normal){
        const a=c*nx-s*nz-dx,b=s*nx+c*nz-dz,inv=1/Math.hypot(a,1,b)
        normal.push(a*inv,inv,b*inv)
      }
    }
    for(let i=0;i<count;i++){
      let a=start+i,b=start+(i+1)%count
      for(let j=0;j<2;j++){
        index.push(a,a+count,b,b,a+count,b+count)
        a+=count;b+=count
      }
      index.push(a,start+3*count,b)
    }
  }
  return (a,b,c,pitch=0)=>{
    const gravel=(uv[2*a+1]+uv[2*b+1]+uv[2*c+1])/3
    if(gravel<.23&&!pitch)return
    const h=uv[2*a],u=uv[2*b]-h,v=uv[2*c]-h
    const wet=h+(u+v)/3
    if(wet<-.06||wet>(pitch?.52:.23))return
    const x=position[a*3],y=position[a*3+1],z=position[a*3+2]
    const X=position[b*3]-x,Y=position[b*3+1]-y,Z=position[b*3+2]-z
    const A=position[c*3]-x,B=position[c*3+1]-y,C=position[c*3+2]-z
    const area=Z*A-X*C
    if(area<.009)return
    const dx=(B*Z-Y*C)/area,dz=(Y*A-B*X)/area
    if(dx*dx+dz*dz>(pitch?1.58:.71))return
    const rand=random(treeSeed(ox+x+(X+A)/3,oz+z+(Z+C)/3))
    const load=Math.max(0,gravel-.21)
    const axis=Math.atan2(-dx,dz)
    if(pitch){
      // Place a broken slab or its smaller spalls across the whole
      // triangle. Centred slabs trace every diagonal of the survey mesh.
      if(rand()>area*(pitch*4.6+load*load*2.7))return
      const slab=rand()<pitch
      const n=1+Math.floor(rand()*(slab?1.65:3.4))
      let U,V
      for(let i=0;i<n;i++){
        const t=Math.sqrt(rand()),q=.054+.838*t*rand(),p=.108+.838*t-q
        const whole=slab&&!i
        const r=whole?.061+.086*rand():.018+.049*rand()
        if(i&&Math.hypot((p-U)*X+(q-V)*A,(p-U)*Z+(q-V)*C)<.105)continue
        U=p;V=q
        const angle=axis+(rand()-.5)*(whole?1.35:3.14)
        stone(x+p*X+q*A,y+p*Y+q*B,z+p*Z+q*C,h+p*u+q*v,dx,dz,r,angle,rand,whole)
      }
      return
    }
    if(rand()>area*load*load*8)return
    const count=1+Math.floor(rand()*3)
    for(let n=0;n<count;n++){
      const p=.12+.37*rand(),q=.12+.41*rand()*(1-p)
      const radius=(.036+.047*rand())/(1+n*.62)
      stone(x+p*X+q*A,y+p*Y+q*B,z+p*Z+q*C,h+p*u+q*v,dx,dz,radius,axis+(rand()-.5)*2.97,rand,false)
    }
  }
}
