import {follyIsland} from './follyIsland.js'
import {framedSash} from '../../core/sash.js'
import {pembrokeStreet} from './pembrokeStreet.js'
import {parishFront} from './parish.js'
import {newInnOffice} from './newInnOffice.js'
import {towerHill} from './towerHill.js'
import {newInnStables} from './newInnYard.js'
import {newInnFront} from './newInnFront.js'
import {savingsBank,postOffice} from './aldatesCivic.js'
import {upperShops,blueBoarCorner} from './aldatesShops.js'

// Coordinates in the Oxford survey frame.
export function aldates(s) {
  const ash='#cfbe9e', stone='#bba784', light='#e5d7b7', glass='#364040', oak='#49372c', lead='#60615d', brick='#91543e'
  function face(x,z,X,Z,side,model=s.level((x+X)/2,(z+Z)/2)) {
    const w=Math.hypot(X-x,Z-z), dx=(X-x)/w,dz=(Z-z)/w
    const yaw=Math.atan2(-dz*side,dx*side)
    const xx=(u,f)=>(x+X)/2+side*(u*dx-f*dz), zz=(u,f)=>(z+Z)/2+side*(u*dz+f*dx)
    function b(u,y,f,l,t,d,c,a=0){model.box(xx(u,f),y,zz(u,f),l,t,d,c,yaw,0,a)}
    function line(u,y,v,Y,f,r,c){model.beam(xx(u,f),y,zz(u,f),xx(v,f),Y,zz(v,f),r,c)}
    function column(u,y,f,r,R,H,c,n=8){model.cyl(xx(u,f),y,zz(u,f),r,R,H,c,n)}
    function sign(text,u,y,f,l,t,c,ink){model.sign(text,xx(u,f),y,zz(u,f),l,t,c,ink,yaw)}
    function sash(u,y,l,t,n=2,c=light,f=0){
      framedSash(b,u,y,f,l,t,glass,c,c,n)
    }
    function peak(u,y,l,t,c){
      model.gable(xx(u,.07),y,zz(u,.07),.36,t,l,c,yaw+Math.PI/2)
      for(let d of [-1,1])line(u+d*l/2,y,u,y+t,.29,.22,light)
      column(u,y+t+.46,.19,.09,.2,1.02,ash)
    }
    return {b,line,column,sash,sign,peak,w,model,xx,zz,yaw}
  }
  function range(x,z,X,Z,side,depth,h,col,rise=0,roof=lead,under=0,datum) {
    const f=face(x,z,X,Z,side,datum)
    const {model,w,b,xx,zz,yaw}=f
    const foot=under?-under:2
    b(0,(h-foot)/2,-depth/2,w,h+foot,depth,col)
    if(!under)s.footprint(xx(0,-depth/2),zz(0,-depth/2),w,depth,yaw)
    if(!under)s.obstacle(xx(0,-depth/2),zz(0,-depth/2),w,depth,yaw)
    if(rise) {
      for(let d of [-1,1])b(0,h+rise/2,-depth/2+d*depth/4,w+.14,.22,Math.hypot(depth/2,rise)+.39,roof,d*Math.atan2(rise,depth/2))
      model.gable(xx(0,-depth/2),h,zz(0,-depth/2),w-.03,rise,depth,col,yaw)
      b(0,h+rise,-depth/2,w+.21,.19,.26,roof)
    }
    b(0,h-.1,.04,w+.07,.23,.36,ash)
    if(!under)b(0,.68-foot/2,.05,w,foot,.19,stone)
    function gable(y,r,cover=lead){
      model.gable(xx(0,-depth/2),y,zz(0,-depth/2),depth,r,w,col,yaw+Math.PI/2)
      for(const d of [-1,1])model.box(xx(d*w/4,-depth/2),y+r/2,zz(d*w/4,-depth/2),Math.hypot(w/2,r)+.19,.18,depth+.22,cover,yaw,-d*Math.atan2(r,w/2))
    }
    return {...f,gable}
  }
  savingsBank(s)
  const tiles='#8c4f3d'
  function court(x,z,X,Z,d,h,r,n,side=1,col=brick,roof=tiles){
    const f=range(x,z,X,Z,side,d,h,col,r,roof)
    for(let i=0;i<n;i++){
      const u=f.w*((i+.5)/n-.5)
      for(let y=h-1.64;y>1.18;y-=3.19)f.sash(u,y,1.21,1.66,2,ash)
    }
    return f
  }
  // High Street shop backs: align each long wing with the individual
  // party wall. Keep the passage to Wheatsheaf Yard east of the last.
  // Leave Keevill’s lane clear against the north wall of the Town Hall.
  // Rear windows and outbuildings are inferred from the 25-inch plots.
  for(const [x,z,X,Z,d,h,r,n,c] of [
    [368.43,335.48,380.32,332.1,3.72,7.54,1.59,3,brick],
    [381.73,338.67,388.15,337.51,5.54,10.36,2.77,2,ash],
    [394.49,329.25,397.77,348.24,5.71,7.91,2.21,5,brick],
    [399.67,328.99,402.54,348.1,4.41,6.21,1.71,5,stone],
    [404.51,328.87,407.568,350.56,4.17,5.67,1.74,6,brick],
    [411.4,328.74,414.613,349.69,5.26,6.38,1.83,5,ash],
    [418.62,328.88,420.5,340.41,3.73,7.74,1.49,3,stone],
    [419.41,327.74,422.86,347.73,3.34,7.56,1.88,5,brick]
  ]){
    const f=court(x,z,X,Z,d,h,r,n,1,c,lead)
    f.b(f.w*.31,h+r,-d*.49,.93,2.73,1.21,brick)
    f.b(f.w*.31,h+r+1.32,-d*.49,1.12,.19,1.49,ash)
    f.b(-f.w*.34,1.27,.12,1.26,2.57,.22,oak)
  }
  upperShops(s)
  newInnFront(s)
  // New Inn Yard: Oxford Heritage Walks 6 p.55 and Kelly's p.222,
  // Taylor & Co. cab and omnibus proprietors. The surviving stables
  // are the south side. Infer lost roofs and the office from the 1876
  // plan in Graham fig.5, before the later large north-side premises.
  newInnStables(s)
  newInnOffice(s)
  // Rear of the postal buildings and the narrow plots beyond Rochester House.
  court(308.73,430.04,327.52,427.51,3.17,4.38,1.34,5,1,stone,lead)
  court(336.29,418.63,344.61,417.02,3.98,5.71,1.49,2,-1)
  court(329.56,427.26,342.37,425.14,3.58,5.37,1.51,4,1,brick,lead)
  postOffice(s)
  blueBoarCorner(s)
  pembrokeStreet({range,face,court})
  parishFront(s)
  towerHill(s)
  for(const [z,Z,x,X] of [[703,733,510,500],[744,792,496,487],[808,876,486,497]]){
    const m=Math.round((Z-z)/2)
    for(let j=0;j<m;j++){
      const u=x+(j+.5)*(X-x)/m,v=z+(j+.5)*(Z-z)/m
      s.box(u,.86,v,.38,1.74,2.19,brick,Math.atan2(X-x,Z-z))
      s.box(u,1.76,v,.53,.12,2.21,ash,Math.atan2(X-x,Z-z))
      s.block(u,v,.38,2)
    }
  }
  follyIsland(s)
}
