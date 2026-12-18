import {bed} from '../landscape/cover.js'
import {tree} from '../landscape/trees.js'
import {kebleLawn} from './kebleLawn.js'
import {kebleChapel} from './kebleChapel.js'
import {red,blue,stone,buff,slate,face,wall,pitch,course,zigzag,coping,window,tracery,arch,door,stack,rooms,gateway} from './kebleDetail.js'

const P=Math.PI,R=P/2,D=[-1,1]

// 1876 town plan index XXXIII.15.7/12, OS north plate,
// Earth plan and obliques at 322,-457 and 364,-458,
// EA 1 m roof profiles. Liddon and Pusey before the 1920s gardens.
// The college archive AD 62/3/29 and AD 62/3/27 show the two stages
// of the NW corner. Use the later arrangement, with the chapel in place.
// The rear bays, flue groups and extents of the creeper are estimates.
export function keble(s){
  const ground=face(s,367,-455,.31)
  const datum=(x,z)=>face(s.level(...ground.point(x,z)),367,-455,.31)
  let p=datum(0,0)
  function range(x,X,z,Z,e,h,ns=false){
    const u=(x+X)/2,v=(z+Z)/2,w=X-x,d=Z-z
    wall(p,u,e/2-.85,v,w,e+1.7,d)
    p.block(u,v,w,d)
    pitch(face(p,u,v,ns?R:0),ns?d:w,ns?w:d,e,h)
  }

  // Parks Road. The stair gables straddle tall transomed lights. Short
  // cross ranges read on both faces and the gate is open to the walk.
  range(-5.1,4.73,-62,-3.8,9.98,2.39,true)
  range(-6.61,4.73,3.8,56.7,9.98,3.39,true)
  rooms(face(p,4.73,-32.9,R),58.2,'21213121213121213',[2,8,14])
  rooms(face(p,-5.1,-32.9,-R),58.2,'21312131212131212',[4,10,14],[4,10,14])
  rooms(face(p,4.73,30.25,R),52.9,'312121312131212',[2,8,12])
  rooms(face(p,-6.61,30.25,-R),52.9,'212131212131212',[2,8,12],[2,8,12])
  for(const z of [-56,-42,-27,-12,11,27,43,54])stack(p,-.31,z,z<0?12.27:13.21)
  rooms(face(p,-.94,56.7),11.34,'212',[],[1])
  window(face(p,-.94,56.7),0,11.11,1.67,1.59)
  coping(face(p,-.94,56.7),11.34,9.98,3.39)
  gateway(p)

  function creeper(b,x,h){
    let last=x
    for(let i=0;i<h/.43;i++){
      const y=i*.43,u=x+.33*Math.sin(i*.62+x)
      b.beam(last,y,.31,u,y+.43,.31,.046,'#5b5236')
      for(const k of D){
        const size=.23+.12*Math.cos(x+i*3.21+k)
        b.ball(u+k*size,y,.34,size*1.3,.32,.13,k===1?'#485632':'#626836')
      }
      last=u
    }
  }
  for(const x of [-21.85,-7.37,3.69,18.44])creeper(face(p,-5.1,-32.9,-R),x,6.6+Math.sin(x)*2.5)

  p=datum(-36,-61)
  kebleChapel(p)
  range(-77,-42.72,-75.4,-65.71,9.95,3.19)
  rooms(face(p,-59.86,-65.71),34.28,'2121212132',[],[2,8])
  rooms(face(p,-59.86,-75.4,P),34.28,'3121212121')
  for(const x of [-71,-58,-47])stack(p,x,-70,12.96,R)

  p=datum(-57,11)
  // The raised stair occupies the north end of this range on the OS
  // north inset. Stop the lower roof and both elevations at its return.
  range(-80,-70,-47.58,4.69,9.98,3.03,true)
  rooms(face(p,-70,-21.445,R),52.27,'121312121212121',[3,10],[3,10])
  rooms(face(p,-80,-21.445,-R),52.27,'131212121312121',[1,9],[1,9])
  for(const u of [-22.49,-7.49,7.49,26.22])creeper(face(p,-70,-27.155,R),u,7.9+Math.sin(u)*2.1)
  for(const z of [-40,-26,-11,1])stack(p,-75,z,12.91)

  // Raised staircase beside the passage to the west garden.
  range(-80.21,-68.97,-59.18,-47.58,13.35,3.05,true)
  for(const k of D){
    const f=face(p,k===1?-68.97:-80.21,-53.38,k*R)
    rooms(f,11.6,'232',[1],[1])
    for(const y of [10.21,12.86,13.26])course(f,11.6,y)
    for(const x of [-3.67,3.67])window(f,x,11.67,1.33,1.85)
  }
  const tower=face(p,-74.59,-47.58)
  rooms(tower,11.24,'212')
  coping(tower,11.24,13.35,3.05)
  for(const x of [-3.54,0,3.54])window(tower,x,11.72,1.47,2.17)
  stack(p,-74.59,-53.96,16.18)

  // Hall and library over the undercroft. The oriel and the stair
  // behind it interrupt the run of pointed windows on the north.
  range(-91.1,-17,4.69,17.35,13.31,5.63)
  range(-51.24,-36.38,17.35,22.94,12.42,5.04,true)
  function bays(b,w,n){
    for(const y of [.68,2.94,3.51,4.61,6.02,7.53,8.91,12.43,13.11])course(b,w,y)
    zigzag(b,w,4.07)
    zigzag(b,w,12.81)
    const step=w/n
    for(let i=0;i<=n;i++){
      const x=i*step-w/2
      wall(b,x,5.53,.126,.57,11.56,.49)
      wall(b,x,2.07,.45,.73,4.64,.37)
      for(const y of [.54,3,4.57,8.93,11.26])b.box(x,y,.28,.81,.213,y<5?.94:.59,stone)
      if(i===n)break
      tracery(b,x+step/2,5.09,step*.51,4.06,2)
      arch(b,x+step/2,9.14,.226,step*.82,3.08,.256,[buff,blue],9)
      window(b,x+step/2,1.77,1.41,1.59)
    }
  }
  function hallEnd(b,w,y,h){
    for(const v of [.71,3.17,3.79,5.04,6.82,8.81,10.37,y-.51])course(b,w,v)
    for(const k of D){
      wall(b,k*(w/2-.55),y/2,.2,.92,y,.59)
      tracery(b,k*1.96,5.48,3.48,5.79,3)
      window(b,k*2.19,1.91,2.11,1.91,3)
    }
    arch(b,0,11.16,.39,8.06,5.27,.34,[blue,buff],11)
    coping(b,w,y,h)
    b.cyl(0,14.23,.19,1.09,1.09,.24,stone,14,0,R)
    b.cyl(0,14.23,.34,.89,.89,.14,blue,14,0,R)
    for(let j=0;j<4;j++)b.box(0,14.23,.43,.09,1.77,.087,buff,0,j*P/4)
  }
  hallEnd(face(p,-17,11.02,R),12.66,13.31,5.63)
  hallEnd(face(p,-91.1,11.02,-R),12.66,13.31,5.63)
  hallEnd(face(p,-43.81,22.94),14.86,12.42,5.04)
  bays(face(p,-28.7,4.69,P),23.4,5)
  bays(face(p,-58.37,4.69,P),23.26,5)
  bays(face(p,-26.7,17.35),19.4,4)
  bays(face(p,-71.17,17.35),39.86,8)
  const porch=face(p,-43.57,4.69,P)
  wall(porch,0,6.13,.59,6.34,12.6,1.58)
  porch.block(0,.69,6.34,1.38)
  const entry=face(porch,1.58,1.36)
  for(const y of [.71,3.18,4.6,5.08,8.91,11.98])course(face(porch,0,1.38),6.34,y)
  pitch(face(porch,0,-1.31,R),5.42,6.34,12.43,2.56)
  coping(face(porch,0,1.38),6.34,12.43,2.56)
  door(entry,0,1.88,2.91)
  tracery(entry,0,5.19,1.96,4.36,2)
  for(const k of D){
    wall(porch,k*2.94,5.83,1.46,.57,12,.55)
    porch.box(k*2.94,11.91,1.46,.72,.24,.74,stone)
  }
  const bay=face(porch,-1,1.32)
  oriel(bay,4.08)
  bay.cyl(0,3.76,0,2.13,1.42,.81,stone,8,0,0,P/8)
  bay.cyl(0,1.48,0,1.42,1.42,3.76,red,8,0,0,P/8)
  for(const y of [.36,2.87,3.31])bay.cyl(0,y,0,1.56,1.56,.147,buff,8,0,0,P/8)
  window(face(bay,0,1.3),0,1.73,.72,1.68,1)
  for(let j=0;j<4;j++)entry.box(0,.094*j-.073,1.31-j*.32,2.58,.207+.17*j,.344,buff)
  range(-91.08,-81.34,17.35,24.4,8.66,3.78)
  const kitchen=face(p,-86.21,24.4)
  for(const y of [.57,3.32,4.18,7.99,8.48])course(kitchen,9.74,y)
  for(const x of [-3,0,3]){
    window(kitchen,x,5.96,1.68,2.32)
    if(x===3)door(kitchen,x,1.7,2.41)
    else window(kitchen,x,1.86,1.68,1.99)
  }
  stack(p,-87,20.87,12.38,R)

  // Pusey Quad, G P Landow, Victorian Web, Butterfield plate 3.
  // The projecting clock stage stands between stair and service bays.
  range(-48,-36.1,29.7,55.5,9.98,3.47,true)
  range(-44.51,-32,55.5,82,9.98,3.31,true)
  for(const k of D){
    rooms(face(p,k===1?-36.1:-48,42.6,k*R),25.8,'2131212',[2],[2,5])
    rooms(face(p,k===1?-32:-44.51,68.75,k*R),26.5,'3121213',[2,6],[2])
  }
  for(const [end,w,h] of [[face(p,-38.255,82),12.51,3.31],[face(p,-42.05,29.7,P),11.9,3.47]]){
    rooms(end,w,'212')
    coping(end,w,9.98,h)
    window(end,0,11.31,1.67,1.59)
  }
  const turn=face(p,-34.05,55.5,P)
  for(const y of [.53,3.1,3.62,6.37,7.45,9.7])course(turn,4.1,y)
  for(const y of [1.88,5.01,8.59])window(turn,0,y,1.43,1.79)
  stack(p,-41,48,13.47)
  stack(p,-37,66,13.26)
  stack(p,-37,78,13.26)
  clock(face(p,-36.1,36.11,R))
  oriel(face(p,-36.1,53.01,R),.16)

  p=datum(-7,90)
  range(-14.12,4.1,86.25,102.13,10.15,5.11)
  for(const k of D){
    rooms(face(p,-5.01,k>0?102.13:86.25,k>0?0:P),18.22,'31213',[0,4],[2])
    const end=face(p,k>0?4.1:-14.12,94.19,k*R)
    rooms(end,15.88,'2132')
    coping(end,15.88,10.15,5.11)
    window(end,0,11.81,2.37,2.18,3)
  }
  oriel(face(p,-14.12,95.16,-R),.12)
  stack(p,-10.21,93.81,15.14)
  stack(p,-.37,93.81,15.14)

  function strip(w,pts,barrier=false){
    for(let i=1;i<pts.length;i++){
      const [x,z]=pts[i-1],[X,Z]=pts[i],a=(x+X)/2,d=(z+Z)/2,l=Math.hypot(X-x,Z-z),r=Math.atan2(z-Z,X-x)
      if(barrier){
        ground.box(a,1.16,d,l+.12,3.07,w,red,r)
        ground.box(a,2.64,d,l+.23,.26,w+.16,stone,r)
        ground.obstacle(a,d,l,w,r)
      }else ground.box(a,.071,d,l+.25,.077,w,'#baaa8f',r)
    }
  }
  for(const pts of [
    [[-6,-62],[-6,-65]],[[4,56],[4,86]],[[4,86],[-33,86],[-33,81]],
    [[-77,-75],[-131,-75],[-133,-28],[-107,6],[-80,-.4]],
    [[-107,6],[-92,29],[-59,22],[-59,17]], [[-47,30],[-47,22]]
  ])strip(.49,pts,true)
  bed(ground,-21.47,51,29,57)
  bed(ground,-103,-38,44,66)
  // Keble archive, Gardens and Grounds. Two apple trees and the
  // servants' diagonal across Pusey. Their exact positions are uncertain.
  tree(s,...ground.point(-21,31),5.3,3)
  tree(s,...ground.point(-17,66),4.8,4)
  strip(3.75,[[5,0],[-10,0],[-10,47],[-30,58],[-33,47],[-33,30],[-26,24],[-10,24]])
  strip(2.39,[[-10,47],[-10,80],[-15,83],[-29,83],[-30,58]])
  strip(2.38,[[-84,-1],[-106,4],[-131,-28],[-131,-61],[-84,-61],[-84,-1]])
  kebleLawn(s)
}

function oriel(b,y){
  b.cyl(0,y+4.26,0,2.06,2.06,8.55,buff,8,0,0,P/8)
  b.cyl(0,y+10.02,0,.085,2.34,3.11,slate,8,0,0,P/8)
  b.cyl(0,y+11.81,0,.046,.096,.75,blue,7)
  for(const h of [.54,4.03,4.57,8.34])b.cyl(0,y+h,0,2.24,2.24,.25,stone,8,0,0,P/8)
  for(const k of [-1,0,1]){
    const f=face(b,0,0,k*P/4)
    for(const h of [y+.81,y+4.89])tracery(face(f,0,1.89),0,h,1.23,2.31,2)
  }
}

function clock(b){
  wall(b,0,6.86,-.23,4.17,14.21,3.62)
  b.block(0,.76,4.17,1.52)
  const front=face(b,0,1.58)
  door(front,0,1.41,1.7)
  for(const y of [.58,3,5.67,7.24,9.13,12.57,13.24,13.92])course(front,4.17,y)
  window(front,0,5.96,1.44,4.84,2,true)
  window(front,0,10.76,1.42,2.35)
  b.box(0,15.82,-.23,4.04,3.73,3.69,stone)
  for(const y of [13.94,17.56])b.box(0,y,-.23,4.49,.25,4.06,buff)
  for(const k of D){
    b.box(k*2.04,15.71,-.23,.18,3.42,1.84,blue)
    for(const j of D)b.box(k*2.06,15.71,j*.933-.23,.27,3.42,.18,buff)
    for(let i=0;i<11;i++)b.box(k*2.11,14.47+.24*i,-.23,.164,.078,1.75,buff)
  }
  for(const k of D){
    const f=face(b,0,-.23+k*1.855,k>0?0:P)
    f.box(0,14.87,.018,1.78,1.4,.14,blue)
    for(let i=-3;i<=3;i++)f.box(0,14.85+.17*i,.111,1.67,.071,.15,buff)
    f.cyl(0,16.51,.14,1.08,1.08,.23,buff,24,0,R)
    f.cyl(0,16.51,.28,.91,.91,.13,'#302f32',24,0,R)
    for(let i=0;i<12;i++)f.box(.766*Math.sin(i*P/6),16.51+.766*Math.cos(i*P/6),.36,.056,.167,.06,stone,0,-i*P/6)
    f.beam(0,16.51,.397,-.36,16.78,.397,.075,stone)
    f.beam(0,16.51,.397,.53,16.86,.397,.059,stone)
  }
  b.cyl(0,19.06,-.23,.08,3.12,2.91,slate,4,0,0,P/4)
  b.cyl(0,20.9,-.23,.053,.07,1.15,blue,6)
  b.ball(0,20.62,-.23,.18,.18,.18,buff)
}
