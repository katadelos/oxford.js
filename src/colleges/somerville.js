import {placed} from '../core/placement.js'
import {masonry} from '../districts/west/castle.js'
import {tree} from '../landscape/trees.js'

// OS 25-inch north sheet, checked against Somerville Library's 1879 site
// plan and photographs of House and West in "Somerville College through the
// decades". The 1903 library, Maitland and Wolfson are outside this date.
// EA 1m DSM minus DTM for surviving ridges. Rear elevations, service
// buildings, planting and the lodge detail are inferred.
export const somervilleViews=[
  ['Somerville College',80.4,-546.5,244,1.7,6],
  ['Walton House',4,-501,12,1.7,14],
  ['Somerville West',-67,-424,318,1.7,12],
  ['Somerville from above',-2,-390,340,95,-49]
]

const stone='#c6b697',dress='#dfd1b3',brick='#a86950',stock='#c19670'
const glass='#415157',slate='#515258',oak='#533c2c',pi=Math.PI

function sash(f,x,y,n=1,z=0,h=1.95){
  const w=n*.76+.36
  f.box(x,y,z+.065,w+.21,h+.19,.15,dress)
  f.box(x,y,z+.16,w,h,.08,glass)
  for(let i=0;i<=n;i++)f.box(x+w*(i/n-.5),y,z+.22,.099,h,.097,dress)
  for(let i=-1;i<=1;i++)f.box(x,y+i*h/4,z+.226,w,i?.027:.074,.062,dress)
  f.box(x,y-h/2-.06,z+.148,w+.37,.145,.37,dress)
  f.box(x,y+h/2+.075,z+.12,w+.29,.18,.29,stone)
}

function roof(f,w,d,h,r,c){
  f.gable(0,h,0,w,r,d,c)
  for(const k of [-1,1]){
    f.box(0,h+r/2,k*d/4,w+.27,.19,Math.hypot(d/2,r)+.32,slate,0,0,k*Math.atan2(2*r,d))
    f.box(0,h,k*d/2,w+.24,.17,.29,'#49413c')
    for(const j of [-1,1])f.beam(k*w/2,h,j*d/2,k*w/2,h+r,0,.21,dress)
  }
  f.box(0,h+r,0,w+.34,.17,.24,'#806558')
}

function door(f,x){
  f.box(x,1.26,.15,1.62,2.84,.35,oak)
  for(const k of [-1,1]){
    f.box(x+k*.93,1.26,.18,.24,2.93,.42,dress)
    for(const y of [.72,1.88])f.box(x+k*.367,y,.336,.61,.9,.052,'#674c35')
  }
  f.box(x,2.81,.25,2.38,.24,.64,dress)
  f.box(x,.086,.44,2.39,.24,.97,stone)
}

export function somerville(s){
  // Endpoints run from left to right when viewed from the garden.
  function range(x,z,X,Z,d,h,r,c,n,floors){
    const w=Math.hypot(X-x,Z-z)
    const f=placed(s.level((x+X)/2,(z+Z)/2),(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x),0)
    const b=placed(f,0,-d/2,0,0)
    masonry(b,0,h/2-.52,0,w,h+1.04,d,c,0,c===stone?'ashlar':'brick')
    b.block(0,0,w,d)
    b.box(0,.16,0,w+.22,1.23,d+.22,stone)
    for(let i=1;i<=floors;i++)b.box(0,i*h/floors-.16,0,w+.26,.22,d+.26,dress)
    roof(b,w,d,h,r,c)
    const rear=placed(f,0,-d,pi,0)
    for(let i=0;i<n;i++){
      const u=(i+.5-n/2)*w/n
      for(let j=0;j<floors;j++)sash(rear,u,(j+.56)*h/floors,1,0,1.76)
      if(i%3===1){
        b.box(u,h+r-.39,0,.89,4.31,1.34,c)
        b.box(u,h+r+1.68,0,1.14,.31,1.56,dress)
        for(const k of [-1,0,1])b.cyl(u,h+r+2.12,k*.42,.164,.19,.61,'#924f35',9)
      }
    }
    for(const k of [-1,1]){
      const end=placed(b,k*w/2,0,k*pi/2,0)
      for(let j=0;j<floors;j++)sash(end,0,(j+.56)*h/floors,d>7?3:1)
    }
    return f
  }
  // Walton House: entrance beneath the paired roundels and the stone
  // porch. The three-storey addition steps back on the garden side.
  const villa=range(-.32,-508.16,15.46,-515.39,9.68,7.84,2.03,stone,5,2)
  for(let i=-2;i<=2;i++){
    sash(villa,3.13*i,5.86)
    if(i)sash(villa,3.13*i,2.12,1,0,2.32)
  }
  door(villa,0)
  for(const k of [-1,1]){
    villa.cyl(k*1.23,5.89,.17,.41,.41,.29,dress,20,0,pi/2)
    villa.cyl(k*1.23,5.89,.32,.29,.29,.08,glass,20,0,pi/2)
    villa.cyl(k*1.41,1.55,1.54,.18,.24,3.18,dress,12)
    for(const y of [.24,3.01])villa.box(k*1.41,y,1.54,.58,.36,.58,dress)
  }
  villa.box(0,3.32,.95,3.94,.41,2.15,stone)
  villa.box(0,3.56,.95,4.18,.17,2.31,dress)
  const wing=range(-12.12,-509.61,-1.43,-514.49,16.41,10.93,3.27,stock,4,3)
  for(const x of [-2.74,2.74]){
    const g=placed(wing,x,0,0,0)
    roof(placed(g,0,-2.26,pi/2,0),5.04,5.12,10.93,2.73,stock)
    for(const k of [-1,1]){
      g.box(k*2.43,5.41,.1,.29,11.23,.31,brick)
      for(const y of [2.11,5.81,9.23])sash(g,k*1.02,y)
    }
    g.box(0,12.01,.37,.61,.74,.14,glass)
  }
  const link=range(-3.02,-515.47,6,-519.56,9,9.13,2.33,stock,3,2)
  for(const x of [-2.8,0,2.8])sash(link,x,7.51)
  // West: projecting gables, oriels and the lower dining room at its
  // north-east end. The engraving shows the proposed scheme; follow the
  // three bays in the photograph on the return.
  const west=range(-106.87,-428.34,-76.42,-451.85,11.26,10.21,3.89,brick,9,3)
  function bay(f,x,y){
    f.box(x,y,.54,2.95,2.47,1.08,brick)
    sash(f,x,y,3,1.08)
    for(const k of [-1,1]){
      const cheek=placed(f,x+k*1.475,.54,k*pi/2,0)
      cheek.box(0,y,.027,.74,1.84,.061,glass)
      cheek.box(0,y,.075,.81,.089,.07,dress)
    }
    f.box(x,y-1.22,.58,3.21,.18,1.32,dress)
    f.box(x,y+1.42,.61,3.27,.15,1.64,slate,0,0,.35)
  }
  function peak(f,x,w){
    const g=placed(f,x,.46,0,0)
    g.box(0,5, -.26,w,10.42,.52,brick)
    roof(placed(g,0,-2.03,pi/2,0),4.11,w,10.21,2.89,brick)
    for(const k of [-1,1])g.box(k*(w/2-.13),5.11,.08,.29,10.33,.28,stock)
    g.cyl(0,11.47,.11,.31,.31,.19,dress,12,0,pi/2)
    g.cyl(0,11.47,.21,.22,.22,.09,glass,12,0,pi/2)
    g.cyl(0,13.31,0,.047,.129,.74,dress,8)
    return g
  }
  for(let i=-4;i<=4;i++){
    const f=i%2?placed(west,i*4.25,0,0,0):peak(west,i*4.25,4.19)
    if(i===0)door(f,0)
    else sash(f,0,1.95,2)
    if(i%2===0)bay(f,0,5.35)
    else sash(f,0,5.35,3)
    sash(f,0,8.64,3,0,1.74)
  }
  const side=placed(west,19.235,-5.63,pi/2,0)
  for(const x of [-3.67,0,3.67]){
    const f=peak(side,x,3.56)
    sash(f,0,2,3)
    bay(f,0,5.37)
    sash(f,0,8.63,3,0,1.76)
  }
  const hall=range(-76.42,-451.85,-69.53,-457.18,15.51,6.1,3.41,brick,3,1)
  for(const x of [-2.06,0,2.06])sash(hall,x,3.63,2,0,3.34)
  const end=placed(hall,4.35,-7.75,pi/2,0)
  for(const x of [-5.51,-2.73,2.73,5.51])sash(end,x,3.49,2,0,3.51)
  // Lodge and service court flank the old drive inside Woodstock Road.
  function service(a,b,d,h,n){
    const f=range(...a,...b,d,h,2.09,stock,n,2)
    const w=Math.hypot(a[0]-b[0],a[1]-b[1])
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5)
      sash(f,x,h*.76,1,0,1.58)
      if(i===1)door(f,x)
      else sash(f,x,1.76,1,0,1.76)
    }
  }
  service([15.51,-539.18],[63,-560.32],5.26,5.94,14)
  service([39.25,-528.36],[34.25,-539.24],5.53,6.06,4)
  service([69.13,-543.68],[65.61,-551.97],7.82,6.25,3)
  service([73.81,-527.96],[70.31,-538.84],7.57,6.44,3)
  function line(points,w,h,c){
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[X,Z]=points[i],a=Math.atan2(z-Z,X-x),d=Math.hypot(X-x,Z-z)
      const u=(x+X)/2,v=(z+Z)/2
      if(h){
        s.box(u,h/2-.32,v,d+.13,h+.64,w,c,a)
        s.box(u,h,v,d+.2,.16,w+.13,dress,a)
        s.obstacle(u,v,d,w,a)
      }else s.box(u,.047,v,d+.73,.117,w,c,a)
    }
  }
  const path='#c5af90'
  line([[77,-544.7],[69.72,-541.31],[40.63,-526.22],[12.87,-512.47],[8.74,-508.74],[5.93,-507.22]],3.34,0,path)
  line([[5.93,-507.22],[-5,-502.5],[.95,-488.19],[1.38,-472.31],[-30,-455],[-75,-426],[-88,-441]],2.24,0,path)
  line([[-5,-502.5],[-18,-523],[-23,-516],[-66,-480],[-62,-470],[-62,-461],[-70,-455]],1.48,0,path)
  line([[69.13,-543.68],[62,-567],[-14,-532.6],[-75,-483.7],[-117,-449],[-107,-429]],.42,1.97,stone)
  line([[70.31,-538.84],[73.81,-527.96],[43,-515],[8,-499.1],[24,-465],[-84,-400],[-107,-429]],.43,1.98,stone)
  // Crossed square on the OS indicates a covered way through the street range.
  const p=placed(s.level(69.72,-541.31),69.72,-541.31,1.94,0)
  const passage=placed(p,0,-3.28,0,0)
  masonry(passage,0,4.98,0,5.89,2.88,6.56,stock,0,'brick')
  roof(passage,5.89,6.56,6.42,1.94,stock)
  for(const k of [-1,1]){
    sash(p,k*1.18,5.02,1,0,1.51)
    p.box(2.49*k,1.46,-3.28,.79,4.17,6.56,stone)
    p.block(2.49*k,-3.28,.79,6.56)
    p.box(2.34*k,1.21,0,.71,3.07,.72,stone)
    p.box(2.34*k,2.79,0,.91,.22,.91,dress)
    p.box(2.34*k,3.18,0,.78,.62,.81,stone)
  }
  p.box(0,3.61,.09,5.86,.31,.49,dress)
  for(const [x,z,h] of [[58,-539,9],[52,-535,7],[31,-525,11],[26,-515,8],[16,-518,10],[6,-492,9],[-16,-498,12],[-49,-483,7],[-64,-459,8],[-76,-442,6],[-55,-422,9],[-21,-447,11],[-87,-418,8]])tree(s,x,z,h)
}
