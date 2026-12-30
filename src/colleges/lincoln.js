import {lincolnTurl} from './lincolnTurl.js'
import {lincolnChapel} from './lincolnChapel.js'
import {lincolnRear} from './lincolnRear.js'
import {imp,rebus} from './lincolnCarving.js'
import {placed} from '../core/placement.js'
import {facingDepth,panels} from '../core/facade.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {rangeRoof} from './lincolnRoof.js'
import {face,pi,sides,slate} from '../architecture/range.js'
import {screens,entrance} from './lincolnScreens.js'
import {profile} from '../architecture/geometry/moulding.js'
import {perimeter} from '../architecture/geometry/perimeter.js'
import {grille} from './lincolnRearFabric.js'
import {hallLight,buttress,sash,doublet,hood} from './lincolnLights.js'
import {bed,surround} from '../landscape/cover.js'
import {ivy} from '../landscape/shoots.js'
import {shrub} from '../landscape/trees.js'
import {world,angle} from '../survey/southRoads.js'
import {recordFlag} from '../survey/streetProfile.js'

// Early 1905, before the new library. Registered OS 25-inch plan.
// Minn POX0104362 and POX0104424 (1901) show a single ridge from the
// screens past three transomed windows to the Old Lodgings. In particular
// the two sashes on the right are not another bay of the hall.
const stair=-2.47
const stone='#b9a381',trim='#dbc8a6',wall=material('ashlar',stone)
function range(s,id,width,depth,eaves,rise,pass){
  const model=building(s,{id,width,depth,eaves,period:1905,wall,
    roof:{kind:'pitched',rise,cover:slate},
    source:'OS 25-inch, RCHME Oxford (1939) Lincoln College, Front Quadrangle. NHLE 1369669. '+
      (pass?'POX0104362, POX0104424, POX0089549.':'POX0065014, POX0142132, POX0423113.'),
    inferred:'Lane and service lights, heights, dormer spacing, louvre and moulding sections.'})
  const f=model.elevation('front',s,{base:-1,skin:true})
  const back=model.elevation('rear',face(s,0,-depth,pi),{base:-1,skin:true})
  const a=width/2
  const south=11.13-14.225,end=24.12-14.225
  for(const [l,r] of pass?[[-a,pass-1.59],[pass+1.59,south],[end,a]]:[[-a,a]]){
    const d=pass?facingDepth:1.254
    const cut=pass&&l===-a?facingDepth:0
    s.box((l+r+cut)/2,(eaves-1)/2,-(depth+d-facingDepth)/2,r-l-cut,eaves+1,depth-facingDepth-d,wall)
    s.block((l+r)/2,-depth/2,r-l,depth)
  }
  if(!pass){
    panels(width,-1,eaves,[{left:stair-1.03,right:stair+1.03,bottom:-.25,head:3.13}],
      (x,y,w,h)=>s.box(x,y,-.707,w,h,1.094,wall))
  }else{
    for(const k of sides)s.obstacle(pass+k*1.46,-depth/2,.26,depth)
    // The hall is hollow between the two outer buttresses. Leave room
    // behind the cut skin for the splays to open into the room.
    s.block((south+end)/2,-depth/2,end-south,depth)
    for(const [p,k] of [[f,1],[back,-1]]){
      const mid=k*(south+end)/2
      p.beforeBatch(()=>{
        const holes=p.cut.openings.filter(o=>o.left>mid-(end-south)/2&&o.right<mid+(end-south)/2)
          .map(o=>({left:o.left-mid-.216,right:o.right-mid+.216,bottom:o.bottom,head:o.head+.19}))
        panels(end-south,-1,eaves,holes,(x,y,w,h)=>p.box(mid+x,y,-.5165,w,h,.713,wall))
      })
    }
    s.box((south+end)/2,.064,-depth/2,end-south,.24,depth-1.746,stone)
    s.box(pass,(eaves+3.44)/2,-depth/2,3.18,eaves-3.44,depth-2*facingDepth,wall)
    screens(f,back,pass,depth)
  }
  const lane=pass&&model.elevation('lane',face(f,-a,-depth/2,-pi/2),{width:depth,base:-1,skin:true})
  if(lane){
    // Aug 2018 o-plGnKxwIEjazusCeLvgA. The large sash sits between
    // two lower barred lights. Use that spacing before the refacing.
    for(const [i,u] of [-2.64,-1.967,2.514].entries())grille(lane,'bars-'+i,u,1.971,.596,1.647,3)
    sash(lane,'buttery-sash',-.46,5.307,1.264,2.421,{lane:true})
    grille(lane,'buttery-stair',2.655,5.214,.532,1.719,2)
  }
  const street=lane||back
  street.moulding({y:3.451,colour:trim,profile:[[-.016,0],[.123,0],[.151,.018],[.151,.068],[-.016,.104]]})
  const belt=pass?perimeter([back,lane,{face:f,to:a}],{closed:false}):perimeter([f],{closed:false})
  for(const edge of pass?[belt]:[belt,perimeter([back],{closed:false})]){
    edge.moulding({y:.449,colour:wall,profile:[[-.025,-.781],[.103,-.781],[.103,0],[-.025,0]]})
    edge.moulding({y:.441,colour:trim,profile:profile(-.02,0).projection(.166).drip(.02,.007)
      .projection(.018).fillet(.051).projection(-.007).fillet(.006).projection(.007).fillet(.017).weather(.204,.069).points})
    edge.moulding({y:eaves-.301,colour:trim,profile:profile(-.014,0).projection(.103)
      .cavetto(.06,.076).ovolo(.031,.047).fillet(.038).projection(.028).drip(.023,.009)
      .projection(.016).fillet(.093).weather(.261,.047).points})
  }
  rangeRoof(f,back,{width,depth,eaves,rise,lane})
  return {f,back}
}

function hallRange(m){
  const {f,back}=range(face(m,30,14.225,-pi/2),'lincoln/hall',28.45,9.6,7.42,4.35,8.59-14.225)
  // The short wing conceals the feet of the first two east windows.
  // RCHME records the surviving heads inside and blocking towards the
  // yard. The exposed east light keeps its full height.
  back.opening({id:'buttery-light',kind:'square',x:8.925,y:2.18,width:1.956,height:1.71,lights:3,bars:0})
  for(const [i,z] of [13.3,17.63,21.96].entries()){
    hallLight(f,z-14.225,'light-'+(i+1))
    hallLight(back,14.225-z,'east-'+(i+1),i<2)
  }
  for(const [i,z] of [11.13,15.46,19.8,24.12].entries())buttress(f,z-14.225,i)
  imp(f,8.59-14.225)
  for(const [i,z] of [23.921,27.917].entries()){
    buttress(back,14.225-z,i)
    rebus(back,14.225-z,i===1)
  }
  for(const [i,[z,rear]] of [[25.57,25.112],[27.29,26.832]].entries()){
    sash(f,'lodging-'+i,z-14.225,5.74,1.22,2.42)
    sash(back,'rear-lodging-'+i,14.225-rear,5.48,1.096,2.117,{rows:6})
  }
  // The doorway and low light are separate, under the two later
  // sashes (POX0104424, RCHME East Range). The ivy hides the lower
  // jambs. The square head follows the inventory, the depth is chosen.
  sash(f,'low',11.305,1.661,1.285,1.402)
  entrance(f,'lodgings-door',13.101,1.153,2.451,{carved:true})
  back.door({id:'service',x:-12.2,width:1.12,height:2.24})
  ivy(f,[[9.02,3.27,.063,.54,2.94],[8.34,5.21,.076,.57,1.24],[6.91,.63,.09,2.36,.28]])
}

function northRange(m){
  // POX0065014 looking into the NW corner. The broad arched stair
  // doorway is not marked as a through passage to Brasenose Lane.
  const {f,back}=range(face(m,18.65,6.32),'lincoln/north',22.7,6.32,7.64,3.08)
  // In POX0142132 the penny scramble hides the feet but leaves five
  // consecutive lower sashes visible east of the doorway. POX0065014
  // supplies the three to its west. Retain the survey key at east-stair.
  const court=[-10.04,-7.557,-5.176,stair,.192,2.612,5.026,7.45,9.977]
  for(const [i,x] of court.entries()){
    const key=i===6?8:i>6?i-1:i
    sash(f,'upper-'+key,x,5.515,1.392,2.494,{rows:6})
    if(i!==3)sash(f,key===6?'east-stair':'room-'+key,x,1.87,1.325,2.008)
  }
  entrance(f,'stair',stair,2.06,3.13,{stair:true,depth:1.25})
  f.moulding({y:3.486,colour:trim,profile:profile(-.02,0).projection(.12).ovolo(.032,.038)
    .projection(.025).drip(.016,.006).fillet(.052).weather(.173,.056).points})
  // Lane before the 1925 refacing. RCHME locates three blocked
  // labels, the stair, four old sashes and two more blockings.
  // Position of the two blanks among the six is conjectural.
  for(const [i,x] of [-10.13,-8.13,-6.17,-3.997,-1.634,.726,3.065,5.409,7.725,10.008].entries()){
    if(i===3){
      back.opening({id:'lane-upper-3',kind:'square',x:-x,y:4.761,width:.614,height:1.826,lights:1,bars:0})
      back.box(-x,5.954,.004,.644,.56,.033,wall)
      hood(face(back,-x,0),.422,6.276,.414)
    }else sash(back,'lane-upper-'+i,-x,5.374,i<3?.986:1.246,i<3?1.812:2.317,
      {blocked:i<3||i===5||i===8,rows:6,lane:i>3})
  }
  for(const [i,x] of [-9.97,-7.347,-4.588,stair,.04,2.71,5.317,7.903,10.103].entries()){
    if(!i)doublet(back,-x)
    else if(i!==3)grille(back,'lane-'+i,-x,1.981,i<3?.611:.758,1.659,3)
  }
  ivy(f,[[-3.906,3.176,.067,.333,2.81],[-3.17,6.981,.082,1.48,.331]])
}

function flags(g,x,z,width,depth,count){
  const line=[g.survey(x-width/2,z),g.survey(x+width/2,z)]
  recordFlag?.(...world(...g.survey(x,z)),g.yaw-angle,width,depth,0,line,true,.0215,.0215)
  const n=Math.ceil(width/.838),flag=width/n,d=depth/count
  for(let j=0;j<count;j++){
    for(let i=0;i<n+j%2;i++){
      const a=Math.max(0,i-(j%2)/2),b=Math.min(n,i+1-(j%2)/2)
      for(const k of count===1?sides:[0]){
        const w=k?d/2:d
        g.box(x+(a+b-n)*flag/2,-.038,z+d*(j+.5-count/2)+k*w/2,
          flag*(b-a)-.007,.119,w-.007,k<0?'#c6bba6':'#b6a891')
      }
    }
  }
}

// A narrow strip of low planting runs between the four buttresses
// in Clark II and Taunt POX0104424. Species and edging inferred.
function border(g){
  for(const z of [13.3,17.63,21.96]){
    bed(g,29.445,z,.855,3.418,{colour:'#725e44',height:0,priority:2})
    for(let i=0;i<5;i++){
      g.box(29.027,-.019,z+(i-2)*.685,.087,.186,.679,'#b6a58c')
      shrub(g,29.448,z+(i-2)*.636,[.487,.608,.546,.514,.636][i])
    }
  }
}

export function lincoln(s){
  const m=placed(s.level(465,179),442.15,166.33,.288,0)
  const g=placed(s,442.15,166.33,.288,0)
  g.footprint(18.65,17.385,22.7,22.13)
  bed(g,18.65,17.385,22.7,22.13,surround)
  // Lincoln, Unlocking the Gardens (Hawkins & Ray, 2025): lawn
  // first laid 1947. Choose rolled gravel. POX0104424 shows a pair
  // of narrow lines returning across the distance to the screens.
  bed(g,18.43,17.41,16.3,16.35,{colour:'#b6a388',height:0,priority:0})
  for(const k of sides){
    flags(g,18.43,17.41+k*8.175,16.69,.39,1)
    flags(face(g,18.43+k*8.15,17.41,pi/2),0,0,15.96,.39,1)
  }
  border(g)
  flags(g,3.65,17.25,7.94,2.644,4)
  flags(g,5.14,41.28,7.55,2.644,4)
  flags(g,34.8,8.59,9.6,2.644,4)
  flags(face(g,10.15,58.57,pi/2),0,0,7.62,1.604,3)
  flags(face(g,18.61,31.54,pi/2),0,0,6.18,2.644,4)
  flags(face(g,40.773,16.345,pi/2),0,0,8.65,1.803,3)
  for(const [x,z,w,d] of [[3.65,17.25,7.8,2.66],[34.8,8.59,9.6,2.66],[5.14,41.28,7.55,2.66]])
    bed(g,x,z,w,d,surround)
  lincolnTurl()
  northRange(m)
  hallRange(m)
  lincolnChapel(s)
  lincolnRear(s)
}
