import {Color} from 'three'
import {revolve} from '../../architecture/geometry/surfaces.js'
import {placed} from '../../core/placement.js'
import {cameraBindings} from './cameraRoomReading.js'
import {store,storeSill} from './cameraFloor.js'

// Lower Camera c.1905. Clark pp.78–79 and Legg, Underground Bookstore
// and Old Bodleian Access Project, pp.191–92: closed bookstack. K.A.
// Manley on Nicholson, "tram-lines" for 76 dwarf cases. Neither the
// spacing nor the distribution survives in these accounts. Straight runs
// leave working room for the cases to slide, and a clear way to the stair.
const {PI,sin,cos,sqrt}=Math
const runs=[],walls=[],piers=[]
const pitch=1.008,sides=[-1,1]
for(const k of sides)for(const [x,n] of [[1.29,9],[3.06,7],[4.68,4]])runs.push([k*x,0,0,n])
for(let i=-3;i<=4;i++){
  const t=i*PI/4,a=t+PI/8
  piers.push([7.38*sin(a),7.38*cos(a),a])
  if(i===4)continue
  for(const k of sides){
    runs.push([10.66*sin(t)+1.52*k*cos(t),10.66*cos(t)-1.52*k*sin(t),t,i%2?3:2])
    for(let j=0;j<2;j++){
      const b=t+k*(.197+.115*j)
      walls.push([12.63*sin(b),12.63*cos(b),b])
    }
  }
}
export function storeBlocks(f){
  for(const k of sides)f.obstacle(k*1.866,-7.143,2.206,.49)
  for(const [x,z,a,n] of runs)f.obstacle(x,z,.632,n*pitch,a)
  for(const [x,z,a] of walls)f.obstacle(x,z,1.46,.45,a)
  for(const [x,z,a] of piers)f.obstacle(x,z,1.59,2.68,a)
}
const oak='#825539',lip='#ad7845',dark='#4a3022',iron='#34302a'
export function cameraCases(f){
  const art=cameraBindings()
  let index=0
  function books(g,width,height,base,n,v){
    const h=height/n
    for(let j=0;j<n;j++){
      const y=base+h*j
      g.box(0,y-.019,v-.02,width,.038,.082,oak)
      art.face(g,0,y,v,width-.086,h-.037,6+(index*71+j*19)%350,96*((index+3*j)%4)+2,382,92)
    }
    index++
  }
  for(const [x,z,a,n] of runs){
    const g=placed(f,x,z,a,store)
    for(const k of sides)g.box(.206*k,.014,0,.037,.028,n*pitch+.72,iron)
    for(let j=0;j<n;j++){
      const u=pitch*(j+.5-n/2),w=.984
      g.box(0,.76,u,.53,1.26,w,dark)
      g.box(0,.139,u,.592,.096,w,oak)
      g.box(0,1.401,u,.63,.063,w,lip)
      for(const k of sides){
        g.box(0,.773,u+k*.468,.617,1.168,.044,oak)
        for(const s of sides)g.box(k*.205,.078,u+s*.363,.067,.099,.123,iron)
        books(placed(g,0,u,k*PI/2,0),w,1.141,.23,4,.288)
      }
    }
  }
  for(const [x,z,a] of walls){
    const g=placed(f,x,z,a+PI,store)
    g.box(0,1.736,-.047,1.43,3.472,.358,dark)
    for(const k of sides)g.box(k*.695,1.71,.143,.052,3.42,.195,oak)
    g.box(0,3.458,.024,1.49,.097,.536,lip)
    books(g,1.386,3.28,.13,11,.198)
  }
  art.finish(f)
}

const lime='#dbccaf',stone='#c9b99b',shade='#ab987c'
function structure(f){
  const spring=3.72,half=PI/8
  for(const [x,z,a] of piers){
    const g=placed(f,x,z,a,0)
    g.box(0,2.974,0,1.39,5.424,2.48,stone)
    for(const [y,w,d,h,c] of [[store+.129,1.59,2.68,.258,shade],[store+.324,1.47,2.55,.132,lime],
      [spring-.249,1.454,2.54,.092,shade],[spring-.121,1.56,2.63,.171,stone],[spring,1.63,2.68,.067,lime]])
      g.box(0,y,0,w,h,d,c)
    // Simple brackets below the springing, inferred for the 1905 lighting.
    g.box(0,3.19,-1.256,.136,.246,.055,iron)
    g.box(0,3.23,-1.476,.031,.033,.404,iron)
    g.beam(0,3.092,-1.266,0,3.217,-1.563,.023,iron)
    g.cyl(0,3.168,-1.641,.026,.048,.149,iron,8)
    g.cyl(0,3.034,-1.641,.048,.143,.139,{pendant:'#ffedc2'},10)
  }
  // Gibbs III, IX, XVII. A low saucer on eight pendentives. The arrises of
  // the transverse vaults run out to seven small domes over the old gates.
  for(let i=-3;i<=4;i++){
    const a=i*PI/4
    const g=placed(f,0,0,a,0)
    const p=(u,y,v)=>[u*cos(a)+v*sin(a),y,v*cos(a)-u*sin(a)]
    const skin=(n,m,fn,c)=>{
      for(let j=0;j<n;j++)for(let k=0;k<m;k++)
        f.quad(c,fn(j/n,k/m),fn((j+1)/n,k/m),fn((j+1)/n,(k+1)/m),fn(j/n,(k+1)/m))
    }
    const arch=t=>sqrt(Math.max(0,1-((t-.5)*2)**2))
    skin(16,5,(u,v)=>{
      const t=(2*u-1)*half,r=6.18*v
      return p(r*sin(t),7.14-.91*v*v,r*cos(t))
    },lime)
    skin(16,2,(u,v)=>{
      const t=(2*u-1)*half,r=6.18+.2*v
      return p(r*sin(t),6.23*(1-v)+v*(spring+1.98*arch(u)),r*cos(t))
    },stone)
    if(i===4){
      skin(16,1,(u,v)=>{
        const t=(2*u-1)*half,r=6.38+1.15*v
        return p(r*sin(t),spring+1.98*arch(u),r*cos(t))
      },stone)
      for(const k of sides)g.box(k*1.866,3.104,7.143,2.206,5.61,.49,stone)
      g.box(0,4.332,7.143,1.53,3.026,.49,lime)
      for(const k of sides)g.box(k*3.96,3.12,9.63,.34,5.62,7.18,stone,k*half)
      continue
    }
    skin(16,6,(u,v)=>{
      const t=(2*u-1)*half,r=6.38+v*2.76
      const y=spring+(1.98+v*.23)*arch(u)
      return p(r*sin(t),y,r*cos(t))
    },lime)
    skin(16,10,(u,v)=>{
      const t=(2*u-1)*half,r=9.14+v*4.24
      // Cross-barrels meet on the diagonals. Beyond the groin the
      // soffit rises again from a circular moulding.
      const d=Math.hypot(r*sin(t),r*cos(t)-11.07)
      const y=spring+2.21*Math.max(arch(u),arch(v))+.598*Math.max(0,1-(d/1.92)**2)
      return p(r*sin(t),y,r*cos(t))
    },lime)
    // Small vaults with octagonal coffers in the disposition of XVII.
    const hub=11.07
    revolve(g,new Color(stone),[[6.02,1.94],[5.827,1.94],[5.809,1.884],
      [5.862,1.813],[5.852,1.75],[6.045,1.75]],{z:hub,steps:28,range:48})
    for(let j=0;j<8;j++){
      const a=j*PI/4
      const panel=(k,r,dy)=>{
        const u=r*sin(k*PI/4+PI/8),v=1.13+r*cos(k*PI/4+PI/8)
        return p(v*sin(a)+u*cos(a),6.447-.178*(u*u+v*v)+dy,hub+v*cos(a)-u*sin(a))
      }
      for(let k=0;k<8;k++){
        f.quad(stone,panel(k,.415,0),panel(k+1,.415,0),panel(k+1,.392,-.065),panel(k,.392,-.065))
        f.quad(shade,panel(k,.392,-.065),panel(k+1,.392,-.065),panel(k+1,.34,0),panel(k,.34,0))
      }
    }
    revolve(g,new Color(stone),[[6.52,.426],[6.38,.405],[6.359,.329],[6.41,.324],[6.39,.155],[6.339,.067],[6.339,0]],
      {z:hub,steps:16,range:48})
    const face=(x,y)=>p(x,y,sqrt(13.08**2-x*x))
    const edge=13.08*sin(half)
    for(const k of sides)skin(5,1,(u,v)=>face(k*(1.37+u*(edge-1.37)),store+v*5.82),stone)
    skin(20,1,(u,v)=>face((u*2-1)*1.37,v*6.14+(1-v)*(4+1.37*arch(u))),stone)
    for(const k of sides)f.quad(shade,face(k*1.37,store),face(k*1.37,4),p(k*1.37,4,13.1),p(k*1.37,store,13.1))
    skin(20,1,(u,v)=>p((u*2-1)*1.37,4+1.37*arch(u),12.99+v*.11),shade)
    g.box(0,store-.087,13.64,2.74,.18,1.49,stone)
  }
}
export function cameraStore(f){
  // The stone pavement in Gibbs was boarded over on enclosure in 1863
  // (Oxford City Council, 12/01737/LBC, description of the Lower Camera).
  for(let i=-58;i<=58;i++){
    const x=.224*i,end=sqrt(13.082**2-x*x),start=Math.abs(x)<3.32?storeSill:-end
    f.box(x,store-.021,(end+start)/2,.221,.042,end-start,[oak,'#835937','#805439','#7c5034'][Math.abs(i)%4])
    // The bed stops at the stair partition along with the boards.
    const y=store-.043
    f.quad(dark,[x-.112,y,start],[x+.112,y,start],[x+.112,y,end],[x-.112,y,end])
  }
  revolve(f,new Color(stone),[[6.324,6.18],[6.156,6.18],[6.136,6.063],[6.062,6.004],[6.062,5.92],[6.343,5.92]],
    {steps:88,range:48})
  structure(f)
}
