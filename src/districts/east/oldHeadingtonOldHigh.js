import {material} from '../../architecture/materials.js'
import {run,face,stack,gradedSill,arch,trim,oak,slate,pi,sides} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {plateGlass} from '../../architecture/plateGlass.js'
import {goods} from '../../architecture/shopStock.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {dormer} from '../../architecture/roofs/assembly.js'
import {tree,standard} from '../../landscape/trees.js'
import {parcel,path,gravel} from '../../landscape/cover.js'
import {boundary,outbuilding,green,buff,lime,tile,hip,sign} from './oldHeadingtonFabric.js'
import {light,door,cottages,brickwork,redwork,rubble,gold,dress,wash,washhouse} from './oldHeadingtonStAndrew.js'
import {rain,division,garden} from './oldHeadingtonWestbourne.js'

const source='OS 25-inch SP545074. Oxford City Council, Old Headington Conservation Area Appraisal, buildings and Old High Street. Jenkins, Old High Street north (posted 1907) and south c.1905. Street View Mar 2026 for surviving openings.'
const inferred='1907. Wall finishes, roof pitch, joinery to lost cottages, trade fittings and yard divisions inferred.'
const plot={period:1907,source,inferred}
const prefix='old-headington/high/'

function cottage(id,span,d,h,r,wall,widths,options={}){
  return cottages('high/'+id,span,d,h,r,wall,widths,{source,inferred,...options})
}

function host(id,points,depth,eaves,rise,wall,cover=slate,ends=[],roof){
  return streetRange({...plot,id:prefix+id,depth,eaves,wall,roof:{rise,cover},gableEnds:ends},run(...points),roof)
}

// Oxford City and Suburban Directory 1876, Post Office and Money Order
// Office, and Rudd family in 1901 and 1911 (Jenkins, Post Office). The
// broad surviving window is at the church end, not beside the low cottage.
// Leave the George V wall-box off the gable. It postdates this frontage.
function postOffice(){
  const {front:f,rear,ends}=host('post-office',[3541.77,-1072,3539.13,-1083.74],8.85,5.68,2.27,redwork,slate,[1])
  for(const [i,x] of [-3.97,-2.24,.64,2.58,4.36].entries()){
    light(f,'room-'+i,x,4.365,i===2?.766:.919,1.436,'sash',2,4,brickwork)
    if(i<3)light(f,'ground-'+i,x,1.529,.889,1.48,'sash',2,4,brickwork)
    light(rear,'back-'+i,-x,4.27,.911,1.276,'sash',2,4)
  }
  for(const [i,x] of [-5.31,-.779,2.159].entries())door(f,'entry-'+i,x,true,i?.289:0,.92,2.052)
  const x=4.302,w=2.701
  // The plate is shallower and lower than the new Co-op's. Four lights
  // continue under the sign. The old entry stands to the left of the case.
  const shop=face(f,x,-.167)
  f.aperture({x,width:w,base:.638,top:2.574})
  plateGlass(shop,0,w,{return:'square',tint:green},true,true)
  shop.box(0,1.61,.064,w,1.99,.082,{inset:'#32261d'})
  shop.box(0,.246,.332,w,.771,.586,green)
  shop.box(0,.631,.377,w+.11,.094,.66,dress)
  shop.obstacle(0,.321,w,.624)
  for(let i=-2;i<=2;i++)shop.box(i*w/4,1.568,.612,.066,1.916,.099,green)
  for(const y of [.688,1.338]){
    shop.box(0,y,.357,w,.066,.447,green)
    for(let i=-2;i<=2;i++)goods(shop,i*.486,y+.034,i+2,0,{trade:'jars'})
  }
  shop.box(0,2.637,.367,w+.21,.364,.744,green)
  const label=3.593
  f.box(label,2.841,.299,4.391,.505,.571,green)
  f.sign('POST OFFICE',label,2.832,.603,4.092,.375,green,trim)
  f.box(label,3.122,.312,4.481,.091,.712,dress)
  f.course({y:2.856,height:.134,depth:.054,material:material('brick','#c2996a')})
  light(ends[1],'stair',-.68,4.041,1.031,1.376,'sash',2,4)
  for(const k of sides){
    stack(f,k*5.493,7.518,-4.428,3,redwork)
    door(rear,'back-door-'+k,k*2.488)
  }
  rain(f,5.68,[-.048])
  rain(rear,5.68,[-5.723])
}

// The low cottages, and three gablets on the rubble pair immediately
// south of the 1901 chapel, survived the 1907 card. The OS revision
// has already cleared the latter. Roof cuts follow each cheek to the ridge.
function attic(id,span,d,h,r,wall,positions,doors,windows){
  const {front,rear}=host(id,span,d,h,r,wall,tile,[],(f,{width})=>{
    const pitch=2*r/d
    const openings=positions.map(x=>dormer(f,{x,z:-.21,y:h+.21*pitch,pitch,opening:1.362,
      lift:1.046,rise:.505,headRise:0,lights:2}))
    roofPlanes(f,{wings:[{width:width+.114,depth:d+.21,y:h-.105*pitch,z:-d/2,rise:r+.105*pitch}],
      openings,colour:tile,thickness:.074})
    for(const k of sides)f.gable(k*(width/2-.097),h,-d/2,.198,r,d,wall)
  })
  for(const [i,x] of doors.entries()){
    door(front,'entry-'+i,x,false,0,.886,1.906)
    door(rear,'yard-'+i,-x)
  }
  for(const [i,x] of windows.entries()){
    light(front,'room-'+i,x,1.304,1.437,1.031,'casement',3,3)
    light(rear,'rear-'+i,-x,1.366,1.039,.942)
  }
  for(const k of sides)stack(front,k*(front.w/2-.687),h+r-.316,-d/2,2,redwork)
  rain(front,h,[front.w/2-.18])
}

function chapel(){
  // Taunt POX0118919 Sept 1915, looking towards Church Street, and
  // POX0102288 (1968). The water goods sit between the segmental lights.
  const {front,rear}=host('chapel',[3544.88,-1024.38,3544.37,-1042.59],18.06,5.38,4.81,brickwork)
  for(const [i,x] of [3.72,-.43,-4.62,-7.41].entries()){
    for(const f of [front,rear]){
      const u=f===front?x:-x
      f.opening({id:'chapel-'+i,x:u,y:3.114,width:1.626,height:2.756,
        kind:'segmental',rise:.314,lights:3,rows:6,trim:lime})
      arch(f,u,4.178,.903,.329,.084,.166,redwork)
    }
  }
  door(front,'north',7.2,false,0,1.268,2.577)
  arch(front,7.2,2.831,.779,.41,.076,.142,dress)
  front.box(7.2,3.43,.164,2.11,.19,.67,buff)
  front.course({y:.444,height:.112,depth:.118,material:redwork})
  rain(front,5.38,[-6.035,1.615,5.399])
}

// POX0058374 (1933–39) retains the earlier roughcast inn, a low hood
// and a small light on the return. Exclude the 1937 mock-Tudor rebuild.
function inn(){
  const {front,rear,ends}=host('black-boy',[3572.46,-1081.94,3558.57,-1081.92],7.57,5.02,3.06,wash,tile,[1])
  for(const [i,x] of [-5.075,-2.59,.601,4.866].entries()){
    light(front,'upper-'+i,x,3.922,.954,1.223,'casement',2,3,oak)
    if(i!==2)light(front,'bar-'+i,x,1.418,1.228,1.168,'casement',3,3,oak)
    light(rear,'rooms-'+i,-x,3.813,1.065,1.284)
  }
  door(front,'bar',.601,true,0,1.115,2.056)
  front.box(.601,2.414,.351,1.843,.12,.997,tile,0,0,.23)
  sign(front,'BLACK BOY',4.184,2.972)
  for(const k of sides){
    light(ends[1],'yard-light-'+k,k*2.136,3.787,.842,1.16)
    stack(front,k*5.923,7.63,-3.79,2,redwork)
  }
  door(rear,'service',1.098)
  rain(front,5.02,[-6.692])
}

// Linden House: the tall stair window breaks a great length of blank
// limestone. The brick dressings die out before the stair. No street
// door between the sashes. Access from the narrow north drive.
function linden(){
  const depth=8.92,eaves=6.327,rise=3.42
  const {front:f,rear,ends}=host('linden-house',[3557.52,-1039.89,3557.98,-1012.25],
    depth,eaves,rise,rubble,tile,[-1],(s,{width})=>{
      const pitch=2*rise/depth
      const openings=[-9.112,-4.963,-1.485,2.531].map(x=>dormer(s,{x,z:-.162,y:eaves+.162*pitch,
        pitch,opening:1.614,lift:1.428,rise:.637,lights:2,headRise:0}))
      roofPlanes(s,{wings:[{width:width+.18,depth:depth+.27,z:-depth/2,y:eaves-.135*pitch,rise:rise+.135*pitch}],
        colour:tile,openings,thickness:.089})
      s.gable(width/2-.092,eaves,-depth/2,.193,rise,depth,rubble)
    })
  for(const [i,x] of [-11.376,-8.635,-5.169,-2.298,.43].entries()){
    const width=1.19
    for(const y of [1.597,4.702]){
      if(!i&&y<2)continue
      light(f,'sash-'+i+'-'+y,x,y,width,1.452,'sash',2,2,brickwork)
      for(const k of sides)for(let j=0;j<5;j++){
        const w=j%2?.192:.274
        f.box(x+k*(width+w)/2,y+(j-2)*.292,.008,w,.292,.053,redwork)
      }
    }
    light(rear,'upper-'+i,-x,4.58,1.185,1.512,'sash',2,4)
  }
  const x=5.823
  for(const [i,y] of [1.914,4.552].entries()){
    light(f,'stairs-'+i,x,y,2.419,1.952,'fixed',3,2,null)
    arch(f,x,y+.51,.379,.414,.036,.063,lime)
  }
  f.box(x,3.232,.026,2.528,.823,.142,lime)
  for(const k of sides){
    f.box(x+k*1.252,3.236,.054,.123,4.792,.158,lime)
    stack(f,k*11.953,eaves+rise-.473,-depth/2,3,redwork)
  }
  f.box(x,5.621,.093,2.761,.17,.332,lime)
  f.gable(x,5.703,.094,.217,.473,2.696,dress,pi/2)
  door(ends[-1],'house',.634,true,.411,1.186,2.241)
  for(const k of sides)light(ends[-1],'hall-'+k,k*2.967,4.53,1.247,1.606,'sash',2,4,brickwork)
  rain(f,eaves,[-6.768,8.984])
  path([[3556,-1043],[3561,-1043],[3562,-1039.8]],2.24)
  cottage('back-wing',[3583.68,-1039.73,3566.44,-1039.73],6.4,5.08,2.26,rubble,[8.6,-8.6])
}

export const villageEnd=s=>{
  postOffice()
  attic('white-cottage',[3541.53,-1060.54,3540,-1071.88],6.43,2.784,2.51,wash,[-3.419,3.311],[-.41],[-3.419,3.311])
  cottage('chapel-north',[3542.94,-1045.8,3541.61,-1060.47],8.51,5.497,2.49,brickwork,[-7.3,7.4],{tail:3.52})
  chapel()
  attic('chapel-south',[3545.6,-1009.7,3544.93,-1024.27],5.96,2.54,2.66,rubble,[-4.64,.45,4.53],[-1.781,2.394],[-4.64,.397,4.824])
  cottage('croft-turn',[3545.94,-994.28,3545.72,-1009.64],6.76,4.6,2.18,brickwork,[5.2,-5.2,4.96],{ends:[-1]})
  // The original yard range faced away from the court and crossed the
  // house core. Keep the south face clear of the alley to The Croft.
  outbuilding(3538.96,-996.47,3526.35,-996.1,4.7)
  outbuilding(3526.65,-1007,3526.38,-997.2,3.77)
  inn()
  outbuilding(3556.51,-1079.81,3555.57,-1063.54,2.86,3.12,2.19)
  outbuilding(3571.3,-1068.82,3562.47,-1069.23,4.22)
  // Jenkins, Old High Street looking south c.1905, identifies the elm
  // in front of the Black Boy outbuilding. Crown spread is inferred.
  standard(s,3552.81,-1077.33,17,'elm')
  cottage('linden-cottages',[3555.43,-1060.92,3556.56,-1046.8],6.42,4.19,2.23,rubble,[4.881,-4.881,4.412])
  outbuilding(3562.32,-1059.82,3562.41,-1049,5)
  linden()
  tree(s,3562.28,-1004.87,13)
  boundary([[3557.65,-1012],[3557.66,-992]],1.57)
  // OS shows garden strips between the wall and the rear buildings.
  outbuilding(3568.17,-1006.3,3568.41,-991.71,5.165)
  outbuilding(3573.72,-992.38,3584.13,-992.06,4.591)
  boundary([[3557.73,-1006.41],[3568.17,-1006.3]],1.23)
  boundary([[3557.72,-997.42],[3568.21,-997.43]],1.21)
}

// No. 57–63: four narrow houses on the 25-inch plan, not the three
// apparent from the three piles. The paired entries lie behind a common
// lintel (POX0562271, and surviving fabric). Offset the roofs on grade.
function brickPair(f,id,first){
  const d=8.285,h=5.72
  const {front,rear}=streetRange({...plot,id:prefix+id,depth:d,frontDepth:.865,eaves:h,
    wall:redwork,roof:{rise:2.831,cover:slate}},f)
  const stonework=material('ashlar','#c5ad83'),width=2.814
  front.aperture({width,top:2.616,base:-1.42})
  const porch=front.elevation('porch',face(f,0,-.66),{width,base:-1.42,top:2.616,skin:true})
  front.box(0,1.06,-.324,.226,3.13,.678,redwork)
  front.box(0,2.759,.025,width+.533,.286,.134,stonework)
  // The exposed stack in each rubble gable divides and
  // gathers again above the parlour. Keep both flue offsets visible.
  {
    const side=first?-1:1
    const flank=face(f,side*f.w/2,-d/2,side*pi/2)
    flank.box(0,2.283,.028,d-.49,6.341,.071,first?gold:brickwork)
    flank.gable(0,5.45,.027,.072,2.845,d-.49,first?gold:brickwork,pi/2)
    for(const k of sides){
      flank.box(k*1.588,2.119,.071,.71,3.42,.046,redwork)
      for(let i=0;i<10;i++){
        const y=4.05+i*.38,x=Math.min(1.588,1.934-i*.201)
        flank.box(k*x,y,.071,.768,.38,.046,redwork)
      }
    }
  }
  const teeth=Math.round(f.w/.241)
  for(let i=0;i<teeth;i++)f.box(f.w*((i+.5)/teeth-.5),h-.326,.094,.108,.144,.141,stonework)
  for(const k of sides){
    const entry=k*.782,x=k*2.761
    door(porch,'entry-'+k,entry,true,.314,.982,1.975)
    porch.box(entry,gradedSill(porch,entry,1.21,.147)-.131,.423,1.247,.228,.754,dress)
    front.bay({id:'parlour-'+k,x,width:2.305,frontWidth:1.296,projection:.744,lights:1,
      y:1.537,height:1.492,base:-.375,top:2.59,trim:lime,surround:stonework,plinth:'#744638',
      courses:[.52],roof:{out:.096,ridge:[[-.487,2.988,0],[.487,2.988,0]],colour:slate,thickness:.063}})
    front.obstacle(x,.26,2.043,.512)
    front.obstacle(x,.61,1.547,.231)
    for(const u of [entry,x])light(front,'bed-'+u,u,4.338,.952,1.413,'sash',1,2,stonework)
    light(rear,'chamber-'+k,-x,4.411,1.044,1.347,'sash',2,2)
    light(rear,'landing-'+k,-entry,4.357,.71,1.026)
    door(rear,'yard-'+k,-entry)
    washhouse(f,'high/'+id+'-'+k,k*2.926,2.62,d,3.946,redwork,k,4.411-1.347/2,source)
    const edge=k*f.w/2
    if(first&&k===-1||k===1){
      division(f,edge,-d,-16.303,redwork,1.39)
      division(f,edge,0,1.86,brickwork,.686)
    }
    garden(front,entry,-k,edge,1.86,false)
    path([f.survey(entry,-d-.12),f.survey(entry,-16.36)],.866)
  }
  division(f,0,-d,-16.303,redwork,1.39)
  if(first)stack(f,-f.w/2+.639,8.261,-d/2,3,brickwork)
  stack(f,f.w/2-(first?.09:.639),8.261,-d/2,first?4:3,brickwork)
  front.course({y:.17,height:.581,depth:.101,material:brickwork})
  rain(front,h,first?[-f.w/2+.18,f.w/2-.15]:[f.w/2-.18])
  rain(rear,h,[0])
}

export const northPlace=()=>{
  buryCottages()
  workman()
  smithy()
  const houses=run(3559.72,-910.69,3559.56,-893.34)
  const middle=houses.survey(0,0)
  brickPair(run(3559.72,-910.69,...middle),'61-63',true)
  brickPair(run(...middle,3559.56,-893.34),'57-59',false)
  boundary([[3557.7,-892.58],[3580.32,-892.12]],.42,true)
  boundary([[3576.02,-910.77],[3579.63,-910.73],[3580.32,-892.12]],1.36)
  outbuilding(3584.61,-901.07,3594.32,-901.61,6.11)
}

// Institute marked on SP545074, British Workman No. 67. The first
// projection on the street is the oriel, high above the garden wall.
// The small range beside it has the steeper roof of the two cottages.
function workman(){
  const wall=material('ashlar','#b39a77'),stud='#33291f',clay='#8c5342'
  const {front,rear,ends}=host('institute',[3559.91,-923.01,3578.86,-923.17],6.932,5.56,3.31,wall,clay,[-1])
  const g=ends[-1]
  g.box(0,4.321,.046,6.97,2.482,.163,wash)
  g.gable(0,5.56,.046,.164,3.31,6.932,wash,pi/2)
  for(const k of sides){
    light(g,'hall-'+k,k*1.495,1.723,1.326,1.67,'sash',2,4)
    g.beam(k*3.52,5.537,.209,0,8.952,.209,.174,stud)
    for(const x of [1.47,2.421,3.356]){
      const top=8.823-x*.959
      g.box(k*x,(top+3.088)/2,.162,.117,top-3.088,.117,stud)
    }
    for(const y of [4.284,5.629])g.box(k*2.342,y,.163,2.239,.121,.138,stud)
    g.beam(k*.815,3.072,.174,k*.815,3.719,.894,.142,stud)
  }
  for(const y of [3.097,6.878,7.655])g.box(0,y,.162,y===3.097?6.977:(8.838-y)*2.022,.156,.151,stud)
  g.box(0,7.556,.161,.122,2.32,.136,stud)
  g.bay({id:'oriel',x:0,width:2.447,frontWidth:1.967,projection:.797,y:4.94,height:2.291,
    base:3.622,top:6.228,joinery:'casement',lights:4,rows:5,trim:lime,surround:stud,
    roof:{out:.102,ridge:[[-.564,6.776,0],[.564,6.776,0]],colour:clay,thickness:.058}})
  for(const f of [front,rear]){
    for(const [i,x] of [-6.682,-3.336,0,3.336,6.682].entries()){
      light(f,'room-'+i,x,4.296,1.236,1.496,'sash',2,4)
      if(f===front&&i===0)door(f,'hall',x,true,.428,1.19,2.235)
      else light(f,'lower-'+i,x,1.733,1.42,1.663,'sash',2,4)
    }
    rain(f,5.56,[8.947,-8.947])
  }
  stack(front,-3.66,8.693,-3.37,3,brickwork)
  attic('65',[3559.98,-922.71,3560.13,-912.15],5.93,2.872,2.742,wash,[-1.467,1.578],[-4.543,-3.174],[-1.911,1.836])
  boundary([[3557.83,-910.79],[3557.75,-919.78]],1.12)
  boundary([[3557.76,-922.86],[3557.76,-929.83]],1.12)
  path([[3556.36,-921.674],[3559.94,-921.674]],1.538)
  outbuilding(3569.11,-917.03,3591.08,-917.96,4.91)
  boundary([[3557.87,-930.23],[3557.86,-943.75]],1.53)
  outbuilding(3579,-944.55,3579.07,-933.83,5.27)
}

// The small stone houses approaching Bury Knowle end against a long
// wing at right angles, NOT eight identical party widths. The upper
// floors on the pale range continue across the narrow entry. Its
// boarded door is set back in the wall (Street View, Mar 2026).
function buryCottages(){
  cottage('bury-north',[3557.32,-987.56,3557.409,-975.84],5.967,4.886,2.214,wash,[5.53,-6.19],
    {sashes:true,ends:[-1],tail:3.11,yard:12.26})
  const {front:f,rear}=host('bury-stone',[3557.409,-975.84,3557.58,-959.88],5.365,5.092,2.081,gold,tile)
  for(const [i,x] of [-6.673,-3.412,-1.167,2.343,6.37].entries()){
    light(f,'chamber-'+i,x,3.977,1.026,1.342,'sash',2,4,null)
    light(rear,'upstairs-'+i,-x,3.96,.892,1.204)
  }
  for(const [i,x] of [-6.672,-3.401,4.208,6.414].entries()){
    light(f,'room-'+i,x,1.424,1.113,1.364,'sash',2,4,null)
    light(rear,'room-'+i,-x,1.406,1.008,1.051)
  }
  for(const [i,x] of [-5.105,-1.186,2.421].entries()){
    door(f,'entry-'+i,x,true,0,.874)
    door(rear,'court-'+i,-x)
  }
  door(f,'entry-yard',.707,false,0,1.121)
  rain(f,5.092,[-7.791,.1])
  rain(rear,5.092,[.212])
  for(const x of [-5.955,4.536])stack(f,x,6.975,-2.669,3,gold)
  cottage('bury-south',[3557.58,-959.88,3557.68,-950.15],5.341,4.422,2.532,rubble,[4.813,-4.916])
  outbuilding(3563.2,-953.16,3580,-953.65,7.73)
  outbuilding(3557.69,-943.81,3576.8,-943.91,6.28,3.79,1.964)
  boundary([[3563.79,-975.77],[3579.63,-975.14],[3580.24,-960.94]],1.38)
}

// North Place looking back from Old High Street. The two-storey canted
// bay turns the corner. Blank brick wall at the smithy is the side of a
// low shop facing the yard. Access for carts is south of its gable.
function smithy(){
  const {front:f,rear,ends}=host('north-place',[3585.19,-879.77,3560.44,-879.88],7.536,5.49,2.799,wash,tile,[1])
  const end=ends[1]
  end.bay({id:'return',x:1.644,width:2.732,frontWidth:1.688,projection:.877,lights:1,
    tiers:[{y:1.491,height:1.52},{y:4.161,height:1.545}],base:-.371,top:5.121,courses:[2.585,2.868],
    surround:lime,trim:lime,roof:{out:.078,ridge:[[-.492,5.548,0],[.492,5.548,0]],colour:slate}})
  end.obstacle(1.644,.39,2.596,.911)
  light(end,'upper',-1.091,4.148,1.111,1.44,'sash',2,2)
  door(end,'house',-1.093,true,.318)
  for(const [i,x] of [-9.56,-4.681,.19,5.014,10.047].entries()){
    light(f,'chamber-'+i,x,4.235,1.074,1.339,'casement',2,3)
    light(f,'lower-'+i,x-.932,1.422,1.341,1.127,'casement',3,3)
    door(f,'entry-'+i,x+1.011)
    door(rear,'yard-'+i,-x)
    light(rear,'upper-'+i,-x,4.161,.931,1.197)
    if(i%2===0)stack(f,x-.742,7.938,-3.791,i===4?2:3,brickwork)
    path([f.survey(x+1.011,.147),f.survey(x+1.011,4.534)],.942)
  }
  rain(f,5.49,[7.544,-7.424])
  rain(rear,5.49,[0])
  boundary([[3560.44,-879.88],[3556.36,-878.55],[3556.17,-877.99]],1.08)
  boundary([[3556.05,-876.35],[3556.16,-872.94]],1.08)
  path([[3554.69,-877.16],[3560.41,-877.16]],1.144)
  cottage('smith-north',[3556.73,-872.89,3555.136,-864.72],5.446,5.189,2.213,wash,[4.28,-4.03],{sashes:true})
  const h=host('smith-house',[3555.136,-864.72,3553.008,-853.77],5.458,4.494,2.592,brickwork,tile,[1])
  for(const k of sides){
    light(h.front,'room-'+k,k*3.287,1.414,1.643,1.387,'sash',3,3)
    light(h.front,'loft-'+k,k*3.287,3.684,1.524,1.093,'casement',3,2,oak)
    light(h.rear,'back-'+k,k*3.287,1.413,1.131,1.041)
    stack(h.front,k*4.927,6.539,-2.781,2,brickwork)
  }
  door(h.front,'house',0,true,.142)
  door(h.rear,'work',0)
  light(h.front,'landing',0,3.664,1.062,1.104)
  h.front.course({y:.146,height:.795,depth:.096,material:'#403832'})
  rain(h.front,4.494,[-5.399])
  const shop=host('smith-yard',[3553.008,-853.77,3550.747,-842.14],4.141,2.647,1.517,redwork,tile)
  shop.rear.door({id:'shop',x:2.568,width:2.467,height:2.262,paired:true,kind:'boarded',paint:oak})
  light(shop.rear,'work',-2.63,1.466,1.861,1.094,'fixed',4,3)
  rain(shop.front,2.647,[-5.732])
  outbuilding(3568.89,-843,3580.49,-843,6.29,3.79)
  path([[3549.19,-838.88],[3556.21,-838.76],[3562.44,-842.77]],2.677)
  boundary([[3549.36,-835.62],[3547.545,-819.61]],1.38)
  cottage('smith-south',[3549.2,-817.74,3547.439,-807.261],6.15,4.732,2.47,gold,[5.251,-5.37],{ends:[-1],yard:7.33})
  cottage('smith-row',[3547.439,-807.261,3544.82,-791.67],6.15,4.59,2.274,rubble,[5.142,-5.438,-5.32],{ends:[1],yard:7.33})
}

// POX0562271 and Jenkins c.1905, two garden wickets, three broad
// chambers on the turn. Take the paired doors off the two gate axes.
// The rear room division and precise position of the west door are lost.
export const monkton=()=>{
  const {front,rear}=host('monkton',[3532.77,-894.18,3545.38,-894.56],6.52,4.223,3.189,rubble,tile,[],
    (f,{width,depth,eaves,rise})=>hip(f,width,depth,eaves,rise,tile))
  for(const x of [-4.644,-.162,4.372]){
    light(front,'upper-'+x,x,3.449,1.292,.934,'casement',2,3,oak)
    light(front,'room-'+x,x,1.298,1.374,1.189,'casement',2,3,oak)
    light(rear,'chamber-'+x,-x,3.411,1.071,.947)
  }
  for(const x of [-2.154,1.491]){
    door(front,'entry-'+x,x,false,0,.842,1.897)
    door(rear,'yard-'+x,-x)
    stack(front,x,7.101,-3.121,2,brickwork)
  }
  rain(front,4.223,[-6.162,6.162])
  rain(rear,4.223,[.23])
  cottage('croft-end',[3545.43,-900.91,3545.4,-909.9],5.09,3.48,2.03,rubble,[4.46,-4.54],{ends:[1]})
}
