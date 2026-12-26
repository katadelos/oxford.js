import {Color} from 'three'
import {face,sides,pi,iron} from '../../architecture/range.js'
import {retain} from '../../core/placement.js'
import {cuspedHead} from '../../architecture/gothic/tracery.js'
import {mouldings} from '../../architecture/nearby.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {archPath} from '../../architecture/profiles.js'
import {pale,edge,shadow,profile} from './marstonChurchStone.js'

const oak='#594130',stile='#493426',tread='#766049',carved='#735137'
const wood=new Color(oak),rim=new Color(tread)

// Taunt 1909, POX0115937/8. Deep cambered ties, two lines of purlin,
// shallow curved feet and common rafters. The south roof is a separate
// five-bay queen-post roof (NHLE 1181921), the north a lean-to.
function carpentry(f){
  for(let i=-2;i<=2;i++){
    const x=i*3.016
    for(const k of sides){
      f.beam(x,6.003,k*2.564,x,6.394,0,.231,oak)
      f.beam(x,6.421,k*2.516,x,6.939,0,.179,oak)
      f.box(x,5.957,k*2.388,.203,.456,.217,stile)
      f.beam(x,5.692,k*2.42,x,6.135,k*1.912,.157,stile)
    }
    f.beam(x,3.826,-6.153,x,4.653,-2.845,.181,oak)
  }
  for(const z of [-1.313,0,1.313])
    f.box(0,6.862-.204*Math.abs(z),z,12.49,.204,.182,stile)
  f.box(0,4.186,-4.499,12.49,.184,.209,oak)
  for(let j=-11;j<=11;j++){
    const x=.529*j
    for(const k of sides)f.beam(x,6.347,k*2.48,x,6.956,0,.086,tread)
    f.beam(x,3.921,-6.159,x,4.685,-2.836,.081,tread)
  }
  const bay=2.284
  for(let i=0;i<=5;i++){
    const x=(i-2.5)*bay+.05
    f.box(x,4.01,4.781,.208,.241,3.814,oak)
    for(const k of sides){
      f.beam(x,3.948,4.95+k*1.871,x,6.456,4.95,.183,stile)
      f.box(x,4.664,4.95+k*.884,.125,1.281,.139,tread)
      f.beam(x,4.169,4.95+k*.841,x,4.806,4.95+k*1.253,.107,oak)
      if(i<5)f.beam(x,4.468,4.95+k*1.404,x+bay*.5,5.261,4.95+k*.809,.095,oak)
    }
    f.box(x,5.166,4.95,.142,.123,1.884,oak)
  }
  for(const k of sides)f.box(.05,5.249,4.95+k*.826,11.96,.149,.18,oak)
  // Drinkwater's 1883 chancel roof in POX0115939, an arched brace
  // below the collar and a pierced trefoil in each upper spandrel.
  for(const x of [6.97,9.45,11.93,14.41]){
    const g=face(f,x,.13,pi/2)
    profile(g,archPath(0,3.57,2.471,2.106,false),
      [[0,-.09],[0,.09],[.176,.09],[.176,-.09],[0,-.09]],wood)
    g.box(0,5.867,0,2.73,.172,.195,oak)
    for(const k of sides){
      g.beam(k*2.421,4.414,0,0,7.034,0,.196,oak)
      g.beam(k*2.278,4.329,0,k*2.337,3.511,0,.172,oak)
      const c=cuspedHead(k*.389,6.037,.193,.372)
      profile(g,c,[[-.018,-.049],[-.018,.049],[.054,.049],[.054,-.049]],rim)
    }
    g.box(0,6.422,0,.12,1.15,.12,stile)
  }
}

// History of Seating (St Nicholas parish, 2021), pp.15–19. Parquet
// under the benches, tiled middle walk, older nave ends copied for the
// aisles. Keep the west children's seats, no doors after 1883 and no
// later gallery stair. Bench spacing and exact lengths are estimates.
function pews(f){
  function run(x,z,n,w,child=false,raised=false){
    const h=child?.789:.945,y=raised?.12:.05
    f.box(x+(n-1)*.399+.157,y-.037,z,n*.798,.068,w+.141,tread)
    for(let i=0;i<n;i++){
      const a=x+i*.798
      f.box(a,y+.427*h,z,.413,.061,w,carved)
      f.box(a-.204,y+.488*h,z,.063,.893*h,w,oak)
      f.box(a-.19,y+.932*h,z,.102,.064,w+.054,tread)
      for(const k of sides){
        const b=z+k*(w/2-.031)
        f.box(a-.015,y+.445*h,b,.474,.89*h,.057,stile)
        f.box(a-.015,y+.493*h,b+k*.027,.361,.654*h,.028,oak)
        f.box(a-.015,y+.941*h,b,.526,.071,.09,carved)
      }
    }
    f.obstacle(x+(n-1)*.399,z,n*.798-.252,w)
  }
  for(const k of sides){
    run(-5.699,k*1.422,4,1.529)
    run(.089,k*1.422,6,1.529)
    if(k<0)run(-5.447,-4.876,4,1.878,true,true)
    else run(-3.537,4.876,2,1.878,false,true)
    run(.197,k*4.844,7,1.968,false,true)
    for(let j=0;j<24;j++){
      const x=-6.22+j*.537
      f.box(x,.043,k*.288,.528,.027,.563,(j%2===0)===(k>0)?'#975f46':'#88614f')
    }
  }
}

// Taunt POX0115940. The octagonal bowl keeps its saltire panels on
// all eight faces. The iron scrolls sit on the lid, not on the rim.
function font(f){
  const g=retain(face(f,-4.911,4.985),'font')
  for(const [y,r,R,h,col] of [[.117,.731,.747,.169,shadow],[.282,.494,.538,.179,pale],
    [.411,.351,.477,.126,edge],[.603,.31,.31,.352,pale],[.826,.477,.304,.157,edge],
    [.928,.527,.477,.062,shadow],[1.128,.518,.518,.348,pale],[1.313,.536,.519,.066,edge],
    [1.359,.472,.493,.041,stile]])g.cyl(0,y,0,r,R,h,col,8,0,0,pi/8)
  for(let j=0;j<8;j++){
    const a=face(g,0,0,j*pi/4)
    a.box(0,1.122,.482,.297,.272,.021,shadow)
    for(const k of sides)a.beam(k*.139,1.001,.507,-k*.139,1.243,.507,.043,edge)
    if(j%2===0){
      a.beam(0,1.661,0,0,1.368,.298,.021,iron)
      a.ball(0,1.422,.224,.041,.049,.036,iron)
    }
  }
  g.cyl(0,1.591,0,.016,.019,.451,iron,8)
  g.ball(0,1.819,0,.039,.042,.039,iron)
  g.obstacle(0,0,1.323,1.283)
}

// Taunt, POX0115939, 1909. A low pierced screen under the chancel
// arch, a separate balustraded rail and the high tester to the left.
function screen(f){
  const g=retain(face(f,6.762,.057,-pi/2),'screen')
  const trace=stoneTrace(mouldings(g,185))
  g.box(0,2.578,0,4.531,.229,.156,stile)
  g.box(0,2.733,0,4.61,.092,.257,carved)
  for(const k of sides){
    const x=k*1.397
    g.box(x,.515,0,1.598,.856,.079,oak)
    g.box(x,.961,0,1.659,.111,.171,carved)
    g.obstacle(x,0,1.688,.182)
    for(let i=0;i<4;i++){
      const u=k*(.617+i*.521)
      g.box(u,1.287,0,.079,2.467,.111,stile)
      if(!i)g.box(u,1.287,0,.117,2.467,.152,oak)
      if(i===3)continue
      const c=u+k*.261
      g.box(c,.481,.044,.407,.597,.035,stile)
      g.box(c,.481,.069,.333,.535,.029,oak)
      const top=cuspedHead(c,2.122,.224,.296,5)
      const panel=[[c-.226,2.472],...top,[c+.226,2.472]]
      trace.plane(wood,.034,panel)
      trace.plane(wood,-.034,panel)
      trace.bevel(rim,panel,.034,panel,-.034)
    }
    const stall=face(f,8.994,.13+k*1.639,k>0?pi:0)
    stall.box(0,.581,-.161,3.71,.12,.583,oak)
    stall.box(0,.991,-.473,3.782,1.864,.123,oak)
    stall.box(0,.447,.413,3.826,.812,.111,oak)
    stall.box(0,.914,.413,3.912,.133,.25,carved)
    stall.obstacle(0,0,3.847,1.123)
    for(let j=-2;j<=2;j++){
      const a=j*.897
      stall.box(a,.639,-.121,.116,1.092,.754,stile)
      stall.ball(a,1.193,.196,.083,.121,.082,carved)
      for(const sign of sides)stall.ball(a,1.147,.196+sign*.079,.059,.067,.064,carved)
    }
    // The narrow return at the screen leaves the central way open.
    f.box(7.217,.469,k*1.346,.521,.86,1.268,stile)
    f.obstacle(7.217,k*1.346,.521,1.268)
  }
  const rail=face(f,12.155,.13,-pi/2)
  for(const y of [.227,.882])rail.box(0,y,0,4.001,.096,.121,oak)
  rail.obstacle(0,0,4.001,.128)
  for(let i=-9;i<=9;i++){
    const u=i*.214
    rail.cyl(u,.554,0,.026,.048,.563,oak,8)
    rail.cyl(u,.502,0,.059,.044,.135,carved,8)
  }
  const table=face(f,13.579,.13,-pi/2)
  table.box(0,1.069,0,2.246,.137,.889,oak)
  table.box(0,.812,.463,2.089,.515,.049,'#a29479')
  table.obstacle(0,0,2.163,.85)
  for(const j of sides)for(const k of sides)table.box(j*.94,.583,k*.338,.116,.854,.119,stile)
}

function pulpit(f){
  const g=retain(face(f,5.409,-1.543,-pi/2),'pulpit')
  g.obstacle(0,0,1.32,1.395)
  for(const [y,r,R,h] of [[.227,.413,.472,.238],[.487,.208,.26,.478],[.801,.64,.197,.273],
    [1.033,.757,.663,.203],[1.551,.712,.712,.936],[2.051,.791,.774,.123],[3.656,.914,.891,.188]])
    g.cyl(0,y,0,r,R,h,oak,6,0,0,pi/6)
  g.box(0,2.808,-.585,.777,1.612,.169,stile)
  g.box(0,2.848,-.499,.574,1.367,.058,carved)
  for(let j=0;j<6;j++){
    const a=face(g,0,0,j*pi/3)
    profile(a,[[-.252,1.137],...archPath(0,1.645,.252,.231,false),[.252,1.137]],
      [[-.027,.606],[-.027,.645],[.023,.645],[.038,.609]],rim)
    for(const k of sides){
      a.box(k*.308,1.539,.622,.047,.795,.058,carved)
      a.ball(k*.41,3.528,.736,.051,.099,.061,tread)
    }
  }
  g.beam(.061,3.77,0,.531,4.397,-.29,.037,iron)
  for(const k of sides){
    g.cyl(k*.28,2.344,.46,.018,.03,.486,'#d6bb87',8)
    g.cyl(k*.28,2.622,.46,.026,.026,.142,edge,8)
  }
}

export function interior(f){
  carpentry(f)
  pews(f)
  font(f)
  screen(f)
  pulpit(f)
}
