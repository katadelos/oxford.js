import {entrance} from '../../architecture/door.js'
import {profiledStreet} from '../../survey/streetProfile.js'
import {framedSash} from '../../core/sash.js'
import {jerichoCourts,jerichoPoint} from './jerichoCourts.js'
import {placed} from '../../core/placement.js'
import {masonry} from '../../architecture/materials.js'

// Half-metre tracings from the district sheet with the same fixed BNG
// origin as the north survey. Retain King and Cardigan before clearance.
// Oxford City Council, Jericho Study (2010), pp. 33–53, and OUDES
// history exhibition, 50 Years of Jericho. EA surface minus terrain
// profiles give typical central ridges 7–9 m, Crescent 10–13 m.
// The rows follow individual mapped front walls. Internal divisions,
// paint, openings, rear yards and lost roof profiles are approximate.
const point=(x,z)=>[x/2-425,z/2-640]
const road=(w,...points)=>[points.map(t=>point(...t)),w,true]
const lane=(width,...points)=>[points.map(([u,v])=>jerichoPoint(u,v)),width,true]
export const jerichoRoads=[
  // NLS OS Jericho inset, SP 508 067. Richmond Road and Walton
  // Crescent, measured in BNG metres. Keep the planted strips outside
  // the dashed kerbs and the setback of the Crescent's south gardens.
  profiledStreet([
    [-60.5,-243.5,7.1,1.86,1.76],[-85,-240.7,7.1,1.91,1.97],[-105.8,-239.5,7.1,1.95,2.12],
    [-151,-234.8,7.1,1.91,1.99],[-187,-229,7.1,2.14,1.91],[-197.5,-227.5,7,2.3,1.93],
    [-220,-226.6,7,2.18,1.98],[-250,-227.2,7.2,2.24,1.99],[-276,-228,7.1,2.18,1.89],
    [-311,-230,6.8,2.15,1.96],[-399,-234,6.5,1.82,1.93],[-454.5,-237,6.4,1.73,1.86],
    [-486.5,-234.5,6.4,1.73,1.86]
  ],true),
  profiledStreet([
    [-276,-228,6.5,2.15,2],[-260.8,-246,6.7,2.24,2.2],[-240,-263.4,6.5,2.15,2.32],
    [-217.5,-279.6,6.4,2.11,2.37],[-193,-294.9,6.5,2.11,2.36],[-175,-304.2,6.7,2.2,2.38],
    [-147,-315.1,6.7,2.13,2.36],[-116.4,-324.2,6.6,1.96,2.31],[-94,-327.8,6.5,1.91,2.31],
    [-74,-330,6.3,1.92,2.23]
  ],true,{right:'profile'}),
  profiledStreet([
    [-116.4,-324.2,4.6,1.51,1.47],[-113.6,-301,3.96,1.12,1.14],[-110,-272,3.85,1.11,1.12],
    [-105.8,-239.5,4.3,1.26,1.33],[-101.7,-210,4.4,1.29,1.35],[-96,-161.4,4.4,1.39,1.42]
  ],true),
  road(4.9,[455,825],[471,975]),
  // OS frontage to frontage. Albert turns north beyond Victor Street.
  // Keep Union, the commercial lane behind Walton, and Allam distinct.
  lane(6.1,[88,210],[93,158],[95,120],[96.6,72.5],[96.9,-5],[96.6,-53.4],[100.4,-100.7],[104.2,-150],[102,-194]),
  lane(5.4,[-5,130],[19,122.2],[95,120],[175,116]),
  lane(6.5,[321.83,62.36],[279.91,63.23],[188.9,67.64],[180,68.8],[96.6,72.5],[1.3,74.3],[-1,6],[-51,6]),
  lane(5.7,[175,116],[180,68.8],[185.3,-10.2],[187.5,-65]),
  lane(4.7,[279.91,63.23],[277,3],[276.97,-15.84],[275.06,-66.19]),
  lane(6,[318.58,-16.32],[276.97,-15.84],[185.3,-10.2],[96.9,-5],[0,2]),
  lane(5.1,[318.39,-67.23],[275.06,-66.19],[187.5,-65],[177,-62],[96.6,-53.4]),
  lane(6,[316.65,-116.18],[175,-104.5],[100.4,-100.7],[14,-100]),
  lane(5.4,[173.4,-194],[175,-104.5],[177,-62]),
  lane(6.1,[313.18,-195.1],[238,-194.8],[173.4,-194],[102,-194],[63,-194]),
  lane(4.6,[104.2,-150],[69,-156],[38,-162]),
  lane(5.7,[63,-194],[39,-155.8],[14,-100],[1,-52],[0,2],[1.3,74.3],[1.7,100],[-5,130]),
  lane(5.5,[1,-52],[96.6,-53.4]),
  [[[-565,-373],[-538,-383.4],[-511.86,-393.96]],3.4,true],
  lane(2.2,[216.4,-65.5],[216,-33.7],[216,-12.1]),
  lane(2.6,[96,-30.2],[130,-30.3],[151,-32]),
  lane(3.2,[-1,6],[-22,4]),
  lane(5.1,[-51,6],[-55,56],[-56,76],[-7,82]),
  lane(4.2,[-7,82],[-5,130]),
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
    framedSash(p.box,x,y,z,w,h,glass,trim,trim,2)
  }
  function door(p,x,c,high){
    const y=high?.518:.12
    entrance(p.box,x,.14,.983,2.04,c,pale,y)
    p.box(x,y+2.286,.055,1.213,.244,.19,pale)
    p.box(x,y+2.282,.17,.931,.174,.114,glass)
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
    if(c===stock||style)p.box(0,h/levels+.107,.066,w,.136,.195,c===stock?red:ash)
    if(style==='band')for(let y of [4.362,h-.382])p.box(0,y,-.026,w,.111,.084,'#484442')
    for(let i=0;i<n;i++){
      const u=(i+.5)*v-w/2,k=i%2?-1:1,a=u-k*v*.19
      if(i%2===0)stack(p,u+v*.5-.357,h+r-.175,-d*.517)
      const entry=u+k*v*.267
      door(p,entry,doors[(i+n)%5],tall)
      for(const [l,r] of [[u-v/2,entry-.49],[entry+.49,u+v/2]]){
        p.box((l+r)/2,.294,.022,r-l,.34,.118,dark)
        if(style==='band')p.box((l+r)/2,1.135,-.026,r-l,.111,.084,'#484442')
      }
      for(let j=0;j<levels;j++){
        const y=j*h/levels+(tall?1.868:1.525),bay=(style==='bay'||style==='villa')&&j===0
        if(bay){
          p.box(a,1.54,.427,1.979,3.148,.894,ash)
          p.box(a,3.15,.528,2.181,.181,1.291,slate)
          for(let k of two)window(placed(p,a+k*.99,.45,k*pi/2,0),0,y,.577,1.478)
        }
        window(p,a,y,tall?1.197:1.064,j===2?1.189:tall?1.552:1.383,bay?.874:0)
        if(j&&v>4.59)window(p,u+k*v*.267,y,.811,j===2?1.17:1.332)
        if(c===stock||style==='band')p.box(a,y+.852,bay?.924:.107,1.461,.139,.27,trim)
        p.box(a,y,-d-.041,.977,1.34,.11,glass)
        p.box(a,y,-d-.113,.99,.073,.066,pale)
      }
      if(style==='villa'||style==='attic'){
        p.box(u,h+.69,-1.373,1.721,1.595,1.917,c)
        roof(placed(p,u,-1.37,pi/2,0,0,-.869),2,1.738,h+1.445,.898,c)
        window(p,u,h+.738,1.04,1.172,-.4145)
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
  // Nelson Street and the south edge of Wellington Street.
  row(-41,817,112,827,-1,18,red,5.446)
  row(112,827,214,832,-1,12,stock,5.411)
  row(214,832,317,838,-1,12,clay,5.492)
  row(85,802,197,809,1,13,red,5.613)
  row(219,809,268,814,1,5,ash,6.12)
  row(264,808,199,693,1,13,stock,5.88,'band')
  row(287,786,213,677,-1,10,red,5.527)
  row(215,680,306,607,-1,13,stock,5.411)
  row(81,801,185,699,-1,14,stock,5.412)
  row(-149,684,-100,756,-1,8,white,5.494)
  row(-80,778,-18,735,1,8,stock,5.388)
  row(-66,792,-17,758,-1,8,clay,5.43)
  row(30,-240,39,-271,1,3,red,7.64)
  row(64,-207,84,-145,-1,6,red,7.883)
  jerichoCourts(s)
  function wall(A,B,h){
    const p=frame(...A,...B),w=Math.hypot(A[0]-B[0],A[1]-B[1])/2
    p.box(0,h/2-.294,0,w+.139,h+.588,.31,clay)
    p.box(0,h,.001,w+.157,.148,.426,ash)
    p.block(0,0,w,.31)
  }
  wall([291,803],[308,787],1.11)
  wall([-202,106],[-257,22],1.92)
  wall([-257,22],[-64,-99],1.92)
  wall([-62,-105],[13,-161],1.92)
}
