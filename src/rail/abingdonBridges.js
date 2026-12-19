import {arch,brick,face,iron,pi,run,sides,trim} from '../districts/central/highSouthStone.js'
import {path} from '../landscape/cover.js'
import {culhamMain} from './abingdon.js'

// Great Western Railway Magazine, October 1908, Engineering Department,
// Nuneham Viaduct. Two 90 ft bowstrings, outside girders 37 ft apart,
// central hog-back plate and two 10 ft openings in the brick river pier.
// The screw-pile approach remained until 1929. X bracing and pier caps
// checked against Wikimedia Commons NunehamRlyBridge01.JPG, later view.
// Panel spacing, colour, rise and stone courses are interpretive.
const span=90*.3048,outer=37*.3048/2,steel='#434747'
function bow(f,centre,base){
  const n=10
  const x=i=>centre+span*(i/n-.5)
  const top=i=>base+.39+3.44*4*i*(n-i)/(n*n)
  for(const k of sides){
    const z=k*outer
    f.box(centre,base-.11,z,span,.94,.32,steel)
    for(let i=0;i<n;i++){
      f.beam(x(i),top(i),z,x(i+1),top(i+1),z,.37,steel)
      f.beam(x(i),top(i),z,x(i),base+.24,z,.203,iron)
      if(i>0&&i<n-1){
        f.beam(x(i),top(i),z,x(i+1),base+.24,z,.157,steel)
        f.beam(x(i+1),top(i+1),z,x(i),base+.24,z,.157,steel)
      }
    }
    for(const t of [.53,1.13])f.box(centre,base+t,z,span,.073,.075,iron)
  }
  for(let i=0;i<n;i++){
    const u=(x(i)+x(i+1))/2,h=(top(i)+top(i+1))/2-base
    f.box(u,base-.71,0,.36,.57,2*outer+.21,iron)
    f.box(u,base-.5+h*.4,0,span/n+.02,.48+h*.8,.176,steel)
    f.beam(x(i),base+.8*(top(i)-base),0,x(i+1),base+.8*(top(i+1)-base),0,.21,iron)
  }
}
function pier(f,x,y){
  f.box(x,y-8.3,0,3.81,4.25,13.23,brick)
  f.box(x,y-6.22,0,3.94,.38,13.66,trim)
  for(const k of sides){
    f.box(x,y-3.62,k*5.11,3.13,5.06,2.51,brick)
    f.ball(x,y-.98,k*6.02,1.53,.63,.84,trim)
    const side=face(f,x+k*1.565,0,k*pi/2)
    for(const j of sides)arch(side,j*2.34,y-3.48,1.524,1.36,.029,.24,trim)
    for(let i=0;i<14;i++){
      const u=1.524*((i+.5)/7-1),h=2.4-1.36*Math.sqrt(1-(u/1.524)**2)
      f.box(x,y-1.08-h/2,k*(2.34+u),3.13,h,.22,brick)
    }
  }
  f.box(x,y-3.62,0,3.13,5.06,1.64,brick)
  f.box(x,y-1.13,0,3.49,.32,13.03,trim)
  f.obstacle(x,0,3.84,13.22)
}
export function abingdonBridges(){
  const {points,decks}=culhamMain
  const [i,j]=decks[0],[a,b,h]=points[i],[A,B,H]=points[j]
  const f=run(a,b,A,B),mid=f.w/2-span,land=mid-span+f.w/2
  const level=x=>(h+H)/2-f.height+(H-h)*x/f.w
  const y=level(mid)
  f.box(mid,y-.56,0,span*2,.43,2*outer+.34,steel,0,Math.atan2(H-h,f.w))
  for(const k of sides){
    const x=mid+k*span/2
    bow(f,x,level(x))
    const u=k*f.w/2
    f.box(u,level(u)-5.26,0,3.96,8.82,13.87,brick)
    f.box(u,level(u)-.94,0,4.38,.39,14.21,trim)
    f.obstacle(u,0,4.22,14.12)
  }
  pier(f,mid,level(mid))
  pier(f,mid-span,level(mid-span))
  const start=-f.w/2,c=start+land/2
  f.box(c,level(c)-.67,0,land,.65,9.54,steel)
  for(const k of sides){
    f.box(c,level(c)-.17,k*4.71,land,1.32,.22,steel)
    for(let n=1;n<3;n++){
      const x=start+n*land/3
      for(const v of [1.2,4.23])f.cyl(x,level(x)-4.46,k*v,.37,.46,7.23,iron,12)
      f.box(x,level(x)-1.14,k*2.45,.74,.46,4.87,iron)
      f.beam(x,level(x)-4.82,k*1.2,x,level(x)-1.31,k*4.23,.14,iron)
    }
    for(let n=0;n<18;n++)f.box(start+n*land/18,level(c)+.77,k*4.71,.07,1.07,.07,steel)
    f.box(c,level(c)+1.28,k*4.71,land,.08,.08,steel)
  }
  path([[1445,9609],[1479,9593],[1498,9548],[1536,9517],[1595,9485],
    [1648,9453],[1726,9432],[1841,9387]],1.48)
}
