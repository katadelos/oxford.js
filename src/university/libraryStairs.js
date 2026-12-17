import {face,pi,sides} from '../districts/central/highSouthStone.js'
import {ash,arcade,pale,archHead,curve} from './schoolsFabric.js'
import {deck,libraryLevel,stairBase} from './libraryPlan.js'

const oak='#69412c',dark='#41271d',light='#89583a'

// RCHME Oxford (1939), Bodleian ground and first-floor plans and plate
// "Staircase South West Angle". Opposite hands around open wells, square
// newels carried up as columns. Riser counts and turns between plans inferred.
export function libraryStairs(f,k){
  const rise=(libraryLevel-stairBase)/48
  let stair=0
  const level=()=>stairBase+stair*rise
  function slab(x,z,u,v,y,landing=false){
    f.box((x+u)/2,y-.086,k*(z+v)/2,Math.abs(u-x),.172,Math.abs(v-z),landing?oak:light)
    deck(x,k*z,u,k*v,y)
  }
  function post(x,z){
    const y=level()
    f.box(x,y+.47,k*z,.167,1.14,.167,dark)
    for(const h of [.12,.93,1.026])f.box(x,y+h,k*z,.214,.073,.214,light)
    const height=stair<=20?rise*28-1:0
    if(height)f.cyl(x,y+1+height/2,k*z,.067,.082,height,oak,10)
    else f.ball(x,y+1.146,k*z,.104,.123,.104,light)
  }
  function flight(x,z,u,v,w,d,n){
    const start=level(),dx=(u-x)/n,dz=(v-z)/n
    for(let i=0;i<n;i++){
      stair++
      const a=x+dx*i,b=z+dz*i,h=level()
      slab(a,b,a+dx+w,b+dz+d,h)
      f.box(a+dx/2+w/2,h-.016,k*(b+dz/2+d/2),Math.abs(dx)+Math.abs(w)+.035,.045,Math.abs(dz)+Math.abs(d)+.035,oak)
      const X=a+dx*.5,Z=k*(b+dz*.5)
      f.cyl(X,h+.414,Z,.037,.04,.828,dark,6)
      for(let j=0;j<5;j++)
        f.box(X,h+.204+j*.088,Z,.084,.123,.084,oak,j*.58)
    }
    for(const [y,r,c] of [[-.086,.161,dark],[.065,.066,light],[.932,.102,oak],[.989,.055,light]])
      f.beam(x,start+y,k*z,u,level()+y,k*v,r,c)
    post(u,v)
  }
  // The first landing opens to the quadrangle, the last into Arts End.
  slab(5.25,10.71,6.72,12.02,level(),true)
  slab(5.05,10.09,6.49,10.71,level(),true)
  deck(5.12,k*9.75,6.43,k*10.74,level())
  post(5.25,12.02)
  for(let i=0;i<2;i++){
    flight(5.25,12.02,5.25,13.61,1.47,0,6)
    slab(5.25,13.61,6.72,14.94,level(),true)
    flight(5.25,13.61,3.05,13.61,0,1.33,8)
    slab(1.51,13.61,3.05,14.94,level(),true)
    flight(3.05,13.61,3.05,12.02,-1.54,0,6)
    slab(1.51,10.71,3.05,12.02,level(),true)
    if(!i){
      flight(3.05,12.02,5.25,12.02,0,-1.31,8)
      slab(5.25,10.71,6.72,12.02,level(),true)
    }
  }
  slab(.16,10.71,1.51,12.02,libraryLevel,true)
  f.box(4.14,11.34,12.81*k,5.47,.27,4.53,oak)
  for(const y of [.18,3.93])arcade(face(f,1.51,k*12.82,pi/2),0,y,.029,3.98,3.59,5)
  const top=face(f,.37,k*11.365,-pi/2)
  for(const g of [top,face(top,0,-1.14,pi)]){
    archHead(g,.785,10.13,.47,10.85,.57,ash,.2)
    curve(g,0,10.13,.077,.795,.494,.135,pale,.2)
    for(const a of sides)g.box(a*.829,9.05,.066,.143,2.19,.226,pale)
  }
  for(const a of sides){
    const leaf=face(top,a*.713,-.57,-a*pi/2)
    leaf.box(0,9.04,0,1.06,2.08,.099,dark)
    for(let i=0;i<3;i++){
      leaf.box(0,8.371+i*.664,.052,.892,.557,.087,oak)
      for(const j of sides)leaf.ball(j*.392,8.371+i*.664,.116,.031,.031,.026,pale)
    }
  }
}
