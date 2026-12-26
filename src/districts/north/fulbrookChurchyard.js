import * as T from 'three'
import {retain,placed} from '../../core/placement.js'
import {plantStand} from '../../landscape/v2/trees.js'
import {site} from '../../core/site.js'
import {face,run,groundLevel,pi,sides,iron,oak} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {carving} from '../../architecture/ornament/relief.js'
import {blindPanel} from '../../architecture/gothic/orders.js'
import {mouldings} from '../../architecture/nearby.js'
import {parcel,lawn,path,gravel} from '../../landscape/cover.js'
import {tree,gardenTree,shrub} from '../../landscape/trees.js'
import {rubble,dress,shade,lip} from './fulbrookChurchFabric.js'

// SP2513 104. East wall below the chancel in POX0010866. North
// and west walling interpreted from the boundary and field path.
// Bed the lower course in the bank and slope the cap along each bay.
function boundary(points,h){
  for(let j=1;j<points.length;j++){
    const f=run(...points[j-1],...points[j])
    const n=Math.ceil(f.w/2.64),w=f.w/n
    for(let i=0;i<n;i++){
      const x=-f.w/2+(i+.5)*w
      const l=groundLevel(f,x-w/2,0),r=groundLevel(f,x+w/2,0)
      const y=(l+r)/2+h,tilt=Math.atan2(r-l,w),len=Math.hypot(r-l,w)
      f.box(x,y-.803,0,len+.013,1.573,.463,rubble,0,tilt)
      f.box(x,y-.261,0,len+.012,.062,.49,'#a79c84',0,tilt)
      f.box(x,y+.042,0,len+.014,.145,.516,shade,0,tilt)
      for(let k=0;k<4;k++){
        const t=(k+.5)/4-.5
        f.box(x+t*w,y+t*(r-l)+.119,0,len/4-.022,.095,.487,(i+k)%3?'#b5a78e':dress,0,tilt)
      }
    }
    f.obstacle(0,0,f.w,.47)
  }
}

// POX0069853 and Packer POX0192360 show a short stile left of
// the gate. POX0192355 has two iron leaves. Retain the timber stile
// and a single open gate for 1913. The change is undated.
function gate(){
  const f=site(0,0,-25164,-6510,-.133)
  for(const x of [-3.624,-1.282,1.282]){
    const h=groundLevel(f,x)
    f.box(x,h+.538,0,.154,1.957,.154,iron)
    f.box(x,h+1.49,0,.226,.077,.226,iron)
    f.ball(x,h+1.584,0,.094,.096,.094,iron)
    f.obstacle(x,0,.211,.211)
  }
  const g=retain(face(f,1.283,-1.164,-pi/2),'fulbrook-gate')
  for(const y of [.209,1.127])g.box(0,y,0,2.314,.047,.05,iron)
  for(let i=-8;i<=8;i++){
    const x=i*.14,h=1.286+(x+1.14)*.047
    g.box(x,(h+.111)/2,0,.029,h-.111,.032,iron)
    g.cyl(x,h+.045,0,.007,.047,.127,iron,4)
  }
  for(const x of [-1.104,1.104])g.box(x,.75,0,.064,1.276,.062,iron)
  g.obstacle(0,0,2.302,.07)
  for(const y of [.31,.658,1.004])f.box(-2.46,y,0,2.268,.158,.089,oak)
  f.box(-2.417,.432,0,.423,.092,1.093,oak)
  for(const k of sides)f.box(-2.417,.121,k*.437,.129,.54,.157,oak)
  f.obstacle(-2.445,0,2.344,.414)
  for(const [x,z] of [[-25170.18,-6565.84],[-25167.68,-6565.72],[-25186.44,-6543.66],[-25185.56,-6549.28]]){
    const post=site(0,0,x,z)
    post.box(0,.479,0,.131,1.531,.134,oak)
    post.obstacle(0,0,.137,.137)
  }
}

function chest(a,b,type){
  const f=site(0,0,a,b,-.155)
  const bale=type.startsWith('bale'),low=type==='medieval'
  const h=low?.588:.839
  f.box(0,.082,0,2.166,.382,1.04,shade)
  f.box(0,h/2+.089,0,1.887,h-.122,.882,material('ashlar','#b6a88e'))
  f.box(0,h-.037,0,1.99,.096,.976,dress)
  f.box(0,h+.058,0,2.123,.129,1.069,lip)
  if(bale){
    f.cyl(0,h+.104,0,.37,.37,1.94,dress,18,pi/2)
    for(const k of sides)f.cyl(k*.956,h+.104,0,.382,.382,.06,shade,18,pi/2)
  }
  // The spiral on the third bale turns continuously across the crown.
  // The shell at the west end, skull and winged heads are abbreviated.
  if(type==='bale-spiral'){
    const draw=mouldings(f,118),colour=new T.Color(lip)
    const point=(x,t)=>[x+.154*t,h+.104+.379*Math.sin(t*pi),.379*Math.cos(t*pi)]
    for(let j=0;j<9;j++)for(let k=0;k<16;k++){
      const x=-.921+j*.196,t=k/16
      draw(colour,point(x,t),point(x+.037,t),point(x+.037,t+.0625),point(x,t+.0625))
    }
    for(const k of sides){
      const side=face(f,0,k*.44,k===1?0:pi)
      side.ball(0,.548,.058,.092,.116,.078,lip)
      for(const j of sides){
        side.box(j*.177,.555,.053,.209,.061,.063,lip,0,j*.284)
        side.box(j*.621,.493,.03,.193,.193,.036,dress,0,pi/4)
      }
    }
    for(let i=1;i<8;i++){
      const t=pi*i/8
      f.beam(-.994,h+.118,0,-.994,h+.118+.329*Math.sin(t),.328*Math.cos(t),.035,lip)
    }
    f.ball(-1.024,h+.229,0,.063,.102,.079,dress)
  }
  for(let j=0;j<4;j++){
    const p=face(face(f,0,0,j*pi/2),0,j%2?.94:.439)
    if(low){
      const n=j%2?2:5
      for(let i=0;i<n;i++){
        const x=(i-(n-1)/2)*.349
        blindPanel(placed(p,x,.016,0,.189),{width:.321,height:.321,margin:.04,
          rise:.131,depth:.039,stone:dress,recess:shade,range:92})
      }
    }else if(type==='collyce'||type==='nicholls'){
      const w=j%2?.785:1.719
      p.box(0,.501,.019,w,.495,.067,dress)
      p.box(0,.501,.056,w-.122,.386,.03,shade)
      for(const k of sides)for(let i=0;i<3;i++)
        p.box(k*(w/2-.019*i),.502,.054,.016,.468,.042,lip)
    }
  }
  f.obstacle(0,0,2.106,1.064)
}

function tablet(f,i,order){
  const kind=i%6,w=.557+.065*(kind%3),h=.693+.124*(kind%4)
  const p=site(0,0,...f,-.155-pi/2)
  p.obstacle(0,0,w,.151)
  const colour=['#ab9b7e','#b8a98d','#9e9483','#b9a889','#978974','#bdb29c'][kind]
  order.repeat(p,0,0,0,['yard',kind],g=>{
    const stone=carving(g,{colour,range:380})
    const a=w/2
    const shoulder=kind===2?[[a,h],[.213,h+.024],[.167,h+.12],[.113,h+.167],[0,h+.185]]:
      kind===3?[[a,h],[.29,h+.017],[.242,h+.124],[.139,h+.176],[.096,h+.242],[0,h+.257]]:
      kind===0?[[a,h],[a*.53,h+.078],[0,h+.094]]:
      [[a,h],[.22,h+.062],[.121,h+.093],[0,h+.108]]
    const right=[[a,-.247],...shoulder]
    stone.slab([...right,...right.slice(0,-1).reverse().map(([x,y])=>[-x,y])],-.073,.151,.012)
    if(kind===3||kind===1)stone.block(0,.56,.078,w-.111,.493,.027,.017)
  })
}

// The ancient female yew is east of the porch in POX0132482 and
// POX0069853. Hills (1999, Ancient Yew Group) measured 17 ft 6 in at
// ground, and recorded a branch lost towards the church. The fluting
// and several stems use that account, the spread follows Taunt.
function yew(s){
  const x=-25155.95,z=-6521.67,p=site(0,0,x,z)
  // The V2 yew grows its own fluted bole, spreading roots and flat
  // needle shoots. Reserve space for the heavier old trunk here.
  p.obstacle(0,0,1.531,1.51)
  plantStand(s,[{a:x,b:z,height:9.21,species:'yew',seed:73102},
    {a:-25179.87,b:-6519.488,height:8.137,species:'yew',seed:67852}])
  for(const [dx,dz,h] of [[.675,.622,1.18],[-.519,.673,1.537],[.933,-.532,1.326]])
    shrub(s,x+dx,z+dz,h)
}

export function churchyard(s,order){
  const west=[-25183,-6567],east=[-25127,-6566],corner=[-25122,-6517]
  const lane=[-25174,-6519],field=[-25190.5,-6513]
  parcel([west,east,corner,[-25167,-6509],lane,field],lawn)
  boundary([[-25167.61,-6509.52],[-25168.83,-6509.44]],1.163)
  boundary([[-25168.83,-6509.44],lane,[-25189.18,-6514.32]],1.091)
  boundary([[-25190.32,-6515.22],[-25186.44,-6543.66]],1.04)
  boundary([[-25185.56,-6549.28],west,[-25170.18,-6565.84]],1.031)
  boundary([[-25167.68,-6565.72],east,corner,[-25157,-6511.63],[-25162.73,-6510.17]],.967)
  gate()
  // The straight path from the lane to the porch uses the road survey.
  // The western fork passes the medieval tomb and rejoins the field walk.
  path([[-25164,-6510],[-25167.43,-6515.7],[-25174.6,-6523.18],
    [-25176.84,-6537.21],[-25176.82,-6542.16],[-25174.49,-6554.2],[-25169,-6565.75]],1.143)
  parcel([[-25165.98,-6523.49],[-25163.069,-6523.884],[-25163.386,-6524.774],[-25166.211,-6524.391]],gravel)
  // NHLE 1053491 and 1053490 are 5 m and 12 m south of the tower,
  // 1367706 is the group under the south lights and 1300974 east of
  // the chancel. Keep the little forecourt clear as in POX0132482.
  chest(-25169.16,-6520.66,'medieval')
  chest(-25169.59,-6513.588,'collyce')
  chest(-25161.394,-6525.196,'bale')
  chest(-25158.901,-6525.497,'bale-spiral')
  chest(-25156.554,-6526.027,'bale')
  chest(-25142.686,-6533.647,'nicholls')
  // Grave groups follow the photographs from S, SE and NW. No
  // inscription, individual identity or exact row is inferred.
  let i=0
  for(const [x,z,n,pitch] of [
    [-25167.03,-6522.07,3,1.49],[-25171.23,-6524.19,2,1.299],[-25163.251,-6522.8,7,1.603],
    [-25160.749,-6522.617,4,1.628],[-25157.876,-6518.626,3,1.73],[-25152.761,-6523.918,7,1.458],
    [-25149.02,-6527.196,8,1.41],[-25145.483,-6533.431,7,1.522],[-25140.156,-6539.714,8,1.628],
    [-25135.93,-6534.218,4,1.665],[-25131.571,-6526.778,4,1.598],[-25181.56,-6532.29,6,1.46],
    [-25172.96,-6546.16,4,1.675],[-25169.071,-6544.715,4,1.62],[-25164.717,-6543.69,3,1.614],
    [-25160.885,-6546.256,2,1.488],[-25154.838,-6548.715,3,1.688]]){
    for(let j=0;j<n;j++){
      if(i++%9===1)continue
      tablet([x+.146*j*pitch,z+j*pitch],i,order)
    }
  }
  yew(s)
  tree(s,-25138.49,-6544.74,8.268,2,true)
  gardenTree(s,-25132.683,-6539.846,5.883,0x59743e)
  for(const [x,z,h] of [[-25169.5,-6537.27,1.749],[-25161.174,-6542.56,2.333],
    [-25144.005,-6529.979,1.177],[-25175.551,-6526.353,1.106]])shrub(s,x,z,h)
}
