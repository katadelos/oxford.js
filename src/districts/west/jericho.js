import {placed} from '../../core/placement.js'
import {masonry} from './castle.js'

// Half-metre tracings from the district sheet with the same fixed BNG
// origin as the north survey. Retain King and Cardigan before clearance.
// Oxford City Council, Jericho Study (2010), pp. 33–53, and OUDES
// history exhibition, 50 Years of Jericho. EA surface minus terrain
// profiles give typical central ridges 7–9 m, Crescent 10–13 m.
// The rows follow individual mapped front walls. Internal divisions,
// paint, openings, rear yards and lost roof profiles are approximate.
const point=(x,z)=>[x/2-425,z/2-640]
const road=(w,...points)=>[points.map(t=>point(...t)),w,true]
export const jerichoRoads=[
  road(7,[729,793],[629,802],[455,825],[350,827],[298,824],[52,812],[-59,806],[-123,811]),
  road(6.1,[298,824],[333,790],[370,760],[415,727],[464,695],[500,677],[556,654],[616,635],[702,620]),
  road(4.6,[616,635],[629,802],[658,958]),
  road(4.9,[455,825],[471,975]),
  road(6.5,[298,824],[240,741],[190,674],[139,594],[44,481],[-13,412],[-59,307],[-118,240],[-180,181]),
  road(5.4,[52,812],[109,753],[190,674],[320,568]),
  road(6,[469,304],[388,373],[266,489],[139,594],[-8,710],[-97,615],[-174,674]),
  road(5.5,[266,489],[180,356],[105,278]),
  road(4.9,[406,359],[326,278],[312,247],[250,163]),
  road(6,[375,199],[312,247],[180,356],[44,481],[-100,602]),
  road(5.2,[326,108],[250,163],[105,278],[-13,412]),
  road(6.2,[244,27],[51,199],[-59,307],[-202,414]),
  road(4.8,[51,199],[105,278]),
  road(5.3,[155,-89],[103,-61],[-39,43],[-180,181],[-243,210]),
  road(4.6,[-118,240],[-232,287],[-290,310]),
  road(5.7,[-243,210],[-202,414],[-169,506],[-100,602],[-8,710],[52,812]),
  road(4.8,[-169,506],[-13,412]),
  road(3.6,[-166,355],[-118,413]),
  road(3.2,[-97,615],[-129,636]),
  road(4.7,[-96,615],[-58,659],[0,728]),
  road(5.1,[-174,674],[-123,763],[-98,798],[-8,742]),
  road(4.2,[-8,742],[52,812]),
  road(4.6,[-218,57],[-53,-48]),
  road(7.1,[60,-246],[-10,-272],[-124,-318],[-209,-337],[-324,-356],[-413,-361]),
  road(5.1,[-209,-337],[-213,-455])
]
export function jericho(s){
  const red='#a16048',clay='#995442',dark='#885244',stock='#bca171',pale='#dfcfaf',ash='#ccb999',white='#ddd4c0',iron='#353831',slate='#565760',glass='#3e494a',pi=Math.PI,two=[-1,1]
  const doors=['#344842','#503a2c','#383c42','#633b30','#30444a']
  function frame(x,z,X,Z,direction=1){
    const [a,b]=point((x+X)/2,(z+Z)/2)
    return placed(s.level(a,b),a,b,Math.atan2((z-Z)*direction,(X-x)*direction),0)
  }
  function roof(p,w,d,h,r,c){
    p.gable(0,h,-d/2,w,r,d,c)
    for(let k of two)p.box(0,h+r/2,-d/2+k*d/4,w+.109,.139,Math.hypot(r,d/2)+.225,slate,0,0,k*Math.atan2(2*r,d))
    p.box(0,h+r,-d/2,w+.165,.154,.213,slate)
  }
  function window(p,x,y,w,h,z=0,trim=pale){
    p.box(x,y,z+.021,w+.17,h+.145,.15,trim)
    p.box(x,y,z+.134,w,h,.088,glass)
    p.box(x,y,z+.191,w,.069,.055,trim)
    p.box(x,y,z+.191,.046,h,.055,trim)
    p.box(x,y-h/2-.089,z+.138,w+.292,.127,.33,trim)
  }
  function door(p,x,c,high){
    let y=high?.518:.12
    p.box(x,y+1.154,.04,1.213,2.408,.171,pale)
    p.box(x,y+1.033,.159,.983,2.122,.128,c)
    p.box(x,y+2.172,.147,.931,.194,.114,glass)
    for(let k of two)p.box(x+k*.225,y+1.173,.226,.312,1.336,.041,'#302b26')
    p.box(x,y-.074,.209,1.347,.155,.533,ash)
    if(high)for(let j of [1,2])p.box(x,y-j*.19-.083,.257+j*.248,1.433,.217,.569,ash)
  }
  function stack(p,x,y,z){
    p.box(x,y,z,.739,2.443,1.266,dark)
    p.box(x,y+1.17,z,.897,.191,1.439,red)
    for(let k of two)p.cyl(x,y+1.532,z+k*.298,.112,.165,.589,'#a45b45',7)
  }
  // A row shares masonry and a continuous slate roof. Party-wall stacks
  // and alternating paired doors reflect the actual terrace grain.
  function row(x,z,X,Z,side,n,c=red,h=5.38,style='',d=7.15){
    const p=frame(x,z,X,Z,side),w=Math.hypot(x-X,z-Z)/2,v=w/n,r=h>7?2.519:2.168,trim=c===stock?red:pale
    const tall=h>7,levels=tall?3:2
    if(c===white||c===ash)p.box(0,(h-.756)/2,-d/2,w,h+.756,d,c)
    else masonry(p,0,(h-.756)/2,-d/2,w,h+.756,d,c,0,'brick')
    p.block(0,-d/2,w,d)
    roof(p,w,d,h,r,c)
    p.box(0,h-.119,.033,w+.191,.213,.358,iron)
    p.box(0,.294,.022,w,.34,.118,dark)
    if(c===stock||style)p.box(0,h/levels+.107,.066,w,.136,.195,c===stock?red:ash)
    if(style==='band')for(let y of [1.135,4.362,h-.382])p.box(0,y,.064,w,.111,.084,'#484442')
    for(let i=0;i<n;i++){
      const u=(i+.5)*v-w/2,k=i%2?-1:1,a=u-k*v*.19
      if(i%2===0)stack(p,u+v*.5-.357,h+r-.175,-d*.517)
      door(p,u+k*v*.267,doors[(i+n)%5],tall)
      for(let j=0;j<levels;j++){
        const y=j*h/levels+(tall?1.868:1.525),bay=(style==='bay'||style==='villa')&&j===0
        if(bay){
          p.box(a,1.54,.427,1.979,3.148,.894,ash)
          p.box(a,3.15,.528,2.181,.181,1.291,slate)
          for(let k of two)window(placed(p,a+k*.99,.45,k*pi/2,0),0,y,.577,1.478)
        }
        window(p,a,y,tall?1.197:1.064,j===2?1.189:tall?1.552:1.383,bay?.889:0)
        if(j&&v>4.59)window(p,u+k*v*.267,y,.811,j===2?1.17:1.332)
        if(c===stock||style==='band')p.box(a,y+.852,bay?.924:.107,1.461,.139,.27,trim)
        p.box(a,y,-d-.041,.977,1.34,.11,glass)
        p.box(a,y,-d-.113,.99,.073,.066,pale)
      }
      if(style==='villa'||style==='attic'){
        p.box(u,h+.69,-1.373,1.721,1.595,1.917,c)
        roof(placed(p,u,-1.37,pi/2,0,0,-.869),2,1.738,h+1.445,.898,c)
        window(p,u,h+.738,1.04,1.172,-.385)
      }
      if(style==='villa'||style==='bay'){
        p.box(a,.314,1.98,v-1.53,1.179,.211,c)
        p.box(a,.919,1.98,v-1.48,.12,.298,ash)
        p.box(u+k*(v/2-.15),.541,1.98,.337,1.282,.337,c)
      }
      // Narrow walled back plots along the long parallel terraces.
      // Keep both ends clear where side lanes cut obliquely across a row.
      if(n>=10&&i>0&&i<n-1&&!tall){
        const depth=5.64,back=-d-depth
        const yard=placed(s,...p.point(u,back),Math.atan2((z-Z)*side,(X-x)*side),0)
        yard.box(0,.039,depth/2,v,.083,depth,i%4?'#a39375':'#848152')
        yard.box(-v/2,.583,depth/2,.16,1.36,depth,clay)
        yard.box(-v/2,1.288,depth/2,.211,.106,depth,ash)
        yard.obstacle(-v/2,depth/2,.16,depth)
        yard.box(.44,.7,0,v-.88,1.6,.16,dark)
        yard.obstacle(.44,0,v-.88,.16)
        if(i%3!==1){
          yard.box(v/2-.93,.93,1.02,1.76,2.23,2.03,i%2?red:stock)
          yard.box(v/2-.93,2.08,1.02,1.93,.121,2.24,slate,0,0,-.153)
          yard.box(v/2-.93,.92,2.061,.776,1.84,.11,doors[i%5])
          yard.obstacle(v/2-.93,1.02,1.76,2.03)
        }
      }
      if(i%3===1){
        p.obstacle(a,-d-1.757,2.139,3.613)
        p.box(a,1.249,-d-1.757,2.139,3.776,3.613,c)
        p.box(a,3.1,-d-1.821,2.379,.141,3.879,slate,0,0,-.103)
      }
    }
    for(let k of two){
      const f=placed(p,k*w/2,-d/2,k*pi/2,0)
      window(f,-d*.227,h-.99,.838,1.134)
      f.box(0,h-.117,.024,d,.184,.19,iron)
    }
    return p
  }
  // Worcester Place, north and south. The lane was already open.
  row(484,964,532,960,1,3,stock,6.08,'bay')
  row(533,958,643,949,1,6,stock,6.29,'villa')
  row(661,945,705,942,1,4,red,5.72,'band')
  row(516,990,579,983,-1,6,red,5.39,'band')
  row(589,983,608,981,-1,1,stock,6.1)
  row(627,979,681,974,-1,5,clay,5.384,'band')
  // Walton Street and Walton Lane
  row(744,1109,736,968,1,12,clay,6.071,'band',9.68)
  row(731,941,719,805,1,13,stock,6.164)
  row(713,785,693,632,1,14,red,6.418,'band')
  row(683,610,668,543,1,6,stock,7.807)
  row(681,947,669,825,-1,4,red,4.61,'',5.81)
  row(620,787,609,731,1,5,stock,6.36)
  // Richmond Road, grouped pairs with deeper gardens
  row(349,814,402,812,1,5,dark,5.51,'band')
  row(410,811,429,811,1,1,white,7.821)
  for(let i=0;i<5;i++)row(433+i*39,804-i*3,467+i*39,801-i*3,1,2,i%2?red:stock,8.42,'bay',8.49)
  row(358,840,441,838,-1,5,ash,6.213,'attic')
  row(473,839,518,833,-1,3,stock,6.027,'band')
  row(524,840,629,832,-1,6,stock,8.68,'bay',9.02)
  row(649,822,699,819,-1,5,clay,5.728)
  // Walton Crescent in short tangents
  row(302,787,347,755,1,3,stock,8.292,'villa')
  row(347,755,407,713,1,4,red,8.314,'villa')
  row(410,711,454,684,1,3,stock,8.201,'attic')
  row(467,667,530,645,1,5,red,8.218,'villa')
  row(533,644,608,620,1,5,stock,8.052,'villa')
  row(348,796,416,745,-1,5,stock,8.296,'villa')
  row(416,745,489,703,-1,5,clay,8.194,'villa')
  row(489,703,549,677,-1,5,stock,8.06,'villa')
  row(549,677,606,660,-1,4,red,8.214,'villa')
  // Nelson Street, Wellington Street, Albion and Great Clarendon
  row(-41,817,112,827,-1,18,red,5.446)
  row(112,827,214,832,-1,12,stock,5.411)
  row(214,832,317,838,-1,12,clay,5.492)
  row(85,802,197,809,1,13,red,5.613)
  row(219,809,268,814,1,5,ash,6.12)
  row(264,808,199,693,1,13,stock,5.88,'band')
  row(287,786,213,677,-1,10,red,5.527)
  row(201,663,307,578,1,15,red,5.52)
  row(215,680,306,607,-1,13,stock,5.786)
  row(55,791,170,677,1,15,clay,5.41)
  row(81,801,185,699,-1,14,stock,5.214)
  row(14,711,135,617,-1,17,red,5.407)
  row(156,578,245,504,1,13,red,5.439)
  row(170,603,258,527,-1,13,stock,5.5)
  row(276,467,397,366,1,17,red,5.448)
  row(408,351,455,310,1,5,stock,7.686)
  row(279,478,209,366,-1,13,stock,5.552)
  row(249,481,178,375,1,13,clay,5.394)
  row(274,437,244,384,-1,5,clay,5.302)
  row(381,361,322,301,1,10,red,5.311)
  row(413,334,348,269,-1,9,clay,5.54)
  row(338,251,371,224,-1,5,red,5.38)
  // Cardigan, Jericho, King and the pre-clearance plots around the gardens.
  row(-84,611,31,510,-1,16,red,5.362)
  row(-102,589,27,481,1,18,stock,5.48)
  row(63,475,171,385,-1,15,stock,5.633)
  row(55,462,154,382,1,13,red,5.468)
  row(201,352,319,255,-1,16,red,5.641)
  row(229,310,303,248,1,10,stock,5.427)
  row(276,143,318,116,1,4,dark,7.641)
  row(259,172,292,210,-1,5,stock,5.557)
  row(106,255,227,156,1,16,clay,5.291)
  row(4,415,101,298,-1,16,red,5.557)
  row(-10,389,74,322,1,11,clay,5.341)
  row(40,230,87,284,1,7,stock,5.76)
  row(313,103,253,30,1,9,red,7.678)
  row(363,182,323,133,1,6,red,7.47)
  row(450,291,391,216,1,9,dark,7.701)
  // Cranham, Mount and Allam
  row(57,183,210,55,1,20,clay,5.368)
  row(72,198,230,61,-1,21,red,5.664)
  row(-48,288,38,205,1,12,clay,5.415)
  row(-32,300,52,219,-1,11,ash,5.421)
  row(-187,402,-67,306,1,16,red,5.37)
  row(-183,429,-52,322,-1,17,stock,5.572)
  row(-97,344,-50,393,1,7,stock,5.36)
  row(-64,276,-109,237,1,6,stock,5.941)
  row(-99,225,-63,268,1,6,clay,5.866)
  row(-230,310,-126,263,-1,11,stock,5.455)
  row(-239,278,-157,246,1,9,red,5.471)
  row(-218,229,-186,202,-1,5,clay,5.681)
  // Juxon Street: pairs to either side of the cemetery gate
  row(-247,192,-201,155,1,6,stock,5.732)
  row(-189,151,-61,51,1,15,stock,5.467)
  row(-56,37,71,-61,1,16,red,5.706,'band')
  row(-152,178,-65,106,-1,11,stock,5.671)
  row(-38,88,49,19,-1,11,stock,5.432)
  row(72,6,104,-18,-1,4,red,5.52)
  row(30,-240,39,-271,1,3,red,7.64)
  row(64,-207,84,-145,-1,6,red,7.883)
  row(87,-136,125,-89,-1,6,stock,7.638)
  // The returns from Juxon to Cranham are built with the Walton shops.
  // Victoria, Canal Street, the schools and the south of Great Clarendon.
  row(-158,492,-28,396,1,17,stock,5.609)
  row(-143,518,-11,420,-1,17,red,5.32)
  row(-179,515,-198,449,1,7,ash,5.37)
  row(-184,535,-224,573,-1,5,stock,5.384)
  row(-162,537,-128,580,-1,6,clay,5.489)
  row(-146,530,-102,587,1,7,red,5.29)
  row(-80,629,-20,702,1,10,clay,5.398)
  row(-99,634,-44,700,-1,9,stock,5.291)
  row(-169,690,-121,763,1,9,red,5.441)
  row(-149,684,-100,756,-1,8,red,5.494)
  row(-80,778,-18,735,1,8,stock,5.388)
  row(-66,792,-17,758,-1,8,clay,5.43)
  row(-15,500,26,464,1,5,red,5.495)
  row(2,543,49,502,1,5,stock,5.383)
  row(13,679,112,596,1,12,red,5.982)
  row(-15,712,38,777,1,7,red,5.724)
  // Larger non-domestic silhouettes break the rows of cottage roofs.
  function hall(x,z,X,Z,d,h,r,c,n,label){
    const p=frame(x,z,X,Z),w=Math.hypot(x-X,z-Z)/2
    masonry(p,0,(h-.74)/2,-d/2,w,h+.74,d,c,0,'brick')
    p.block(0,-d/2,w,d)
    roof(placed(p,0,-d/2,pi/2,0,0,-w/2),d,w,h,r,c)
    for(let k of two){
      const q=placed(p,k*w/2,-d/2,k*pi/2,0)
      for(let i=0;i<n;i++){
        const a=d*((i+.5)/n-.5)
        window(q,a,h*.541,1.221,h*.457)
        q.box(a,h*.541,.214,1.204,.077,.08,pale)
        q.box(a,h*.731,.214,1.204,.067,.08,pale)
        q.box(a+d/(2*n),h*.5,.083,.356,h,.333,ash)
      }
      window(p,k*w*.312,h*.495,1.479,h*.527)
      p.box(k*w*.405,h+.442,.106,.382,.391,.409,ash)
    }
    door(p,0,doors[1],false)
    window(p,0,h-.524,1.569,2.043)
    if(label)p.sign(label,0,3.145,.298,w*.623,.536,'#524536',pale)
    return p
  }
  hall(86,499,71,481,21.36,6.318,3.294,clay,5,'BAPTIST CHAPEL')
  hall(46,645,22,616,25.33,5.466,3.148,red,6,'')
  hall(89,610,72,588,22.64,5.36,3.217,stock,5,'')
  hall(273,91,248,113,16.71,7.062,3.634,clay,5,'')

  function wall(A,B,h){
    const p=frame(...A,...B),w=Math.hypot(A[0]-B[0],A[1]-B[1])/2
    p.box(0,h/2-.294,0,w+.139,h+.588,.31,clay)
    p.box(0,h,.001,w+.157,.148,.426,ash)
    p.block(0,0,w,.31)
  }
  wall([119,278],[179,345],1.53)
  wall([178,345],[226,310],1.53)
  wall([123,271],[239,177],1.53)
  wall([246,181],[279,219],1.53)
  wall([194,350],[220,331],1.53)
  wall([291,803],[308,787],1.11)
  wall([-202,106],[-257,22],1.92)
  wall([-257,22],[-64,-99],1.92)
  wall([-62,-105],[13,-161],1.92)
}
