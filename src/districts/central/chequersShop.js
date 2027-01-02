// Taunt 1911 HT13875 / POX0102040. Two separate tiers of gold
// lettering on the jeweller's inner lights, inclined trays on the
// left and stemware on the right. The same plate shows the left
// jamb of No. 132, its flutes, lattice, bottles, OXFORD on the stall
// and MAY'S on the fascia. The stepped transom survives behind the
// Belfast Linen sign in the City's 1949 survey, POX0600131. Use the
// latter for the number of repeats. Oxford 66/17250/A_H, drawing
// for the linen shop, records the existing window beds, tiled
// lobby, sloping glass fascia and the leaded lights to be removed.
// Colours, right-hand lettering, door recess and stock inferred.
import {face,pi,sides,gradedSill} from '../../architecture/range.js'
import {placed} from '../../core/placement.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {profile,runMoulding} from '../../architecture/geometry/moulding.js'
import {sweep,samples,revolve} from '../../architecture/geometry/surfaces.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {signWriting} from '../../architecture/ornament/signWriting.js'
import {scroll,castLeaf} from '../../architecture/craft/wrought.js'
import {silverDisplay,clockDisplay} from '../../architecture/silverDisplay.js'
import {bottle,carboy,canister} from '../../architecture/shopVessels.js'
import {tradePrint} from '../../architecture/tradePrint.js'
import {payneWatch} from './payneWatch.js'

const dark=material('wood','#342420'),walnut=material('wood','#513427')
const black=material('paint','#202424'),gold=material('brass','#bd9553')
const wine=material('paint','#4f2925'),beech=material('wood','#91633c')
const ivory=material('paint','#e5d7b5'),cream=material('ashlar','#c4af87')
const bright='#f5dfab',silver=material('iron','#d4d1bc')
const panel=profile(-.005).projection(.021).ovolo(.011,.011).fillet(.007)
  .projection(.014).cymaRecta(.014,.021).fillet(.011).weather(.061,.006).points
const bed=profile(-.012).projection(.063).astragal(.009).fillet(.019).cymaRecta(.069,.074)
  .projection(.038).drip(.036,.009).fillet(.048).weather(.166,.018).points

function surround(f,x,y,z,w,h,tone){
  for(const k of sides){
    f.box(x+k*(w-.033)/2,y,z,.033,h,.036,tone)
    f.box(x,y+k*(h-.033)/2,z,w,.033,.036,tone)
    f.box(x+k*(w-.079)/2,y,z+.014,.009,h-.069,.009,beech)
    f.box(x,y+k*(h-.079)/2,z+.014,w-.069,.009,.009,beech)
  }
}

function apron(f,w,drug){
  f.box(0,.134,-.026,w,.552,.104,drug?dark:walnut)
  surround(f,0,.211,.043,w-.023,.277,dark)
  for(const [y,d] of [[.012,0],[.337,.046]])
    runMoulding(f,{path:[[-w/2,y,d],[w/2,y,d]],section:panel,colour:drug?dark:walnut})
  f.box(0,.434,0,w,.071,.181,drug?dark:cream)
  f.box(0,.472,.031,w,.019,.135,drug?gold:ivory)
}

function wallPlate(f,w,y,h,metal){
  clearPane(face(f,0,.13),0,y,w-.051,h-.074)
  // Mitre the putty fillet under the polished capping. The back
  // rebate retains the plate on both the lobby and the front light.
  const a=w/2-.031,b=h/2-.039
  runMoulding(f,{section:[[.006,0],[.012,0],[.012,.007],[.001,.018],[.001,0]],
    path:[[-a,y-b,0],[a,y-b,0],[a,y+b,0],[-a,y+b,0]],plane:'elevation',loop:true,colour:ivory})
  for(const k of sides){
    f.box(k*(w/2-.015),y,.003,.029,h,.048,metal)
    f.box(k*(w/2-.029),y,.031,.008,h,.014,gold)
    f.box(0,y+k*(h/2-.021),.001,w,.043,.064,metal)
    f.box(0,y+k*(h/2-.042),.034,w,.009,.014,gold)
  }
}

function entrance(p,{width,throat,depth,drug}){
  const darkWood=drug?dark:black
  const front=.135,back=front-depth,edge=(width-throat)/2
  for(const k of sides){
    const angle=k*Math.atan2(depth,edge),length=Math.hypot(depth,edge)
    const q=face(p,k*(width+throat)/4,(front+back)/2,-angle)
    const h=drug?3.565:2.115
    apron(q,length,drug)
    wallPlate(q,length,(h+.462)/2,h-.462,darkWood)
    if(!drug)q.box(0,2.593,0,length,.955,.078,dark)
    const pier=k*(throat/2+.041)
    p.box(pier,1.566,back,.093,3.132,.217,darkWood)
    p.box(pier,1.469,back+.107,.061,2.746,.021,walnut)
    for(const y of [.386,1.612,2.126])p.cyl(pier,y,back+.135,.015,.015,.114,gold,12)
  }
  const top=drug?2.719:2.528
  p.box(0,1.822,back-.134,width+.024,3.77,.174,darkWood)
  p.box(0,(top+.851)/2,back-.041,throat-.068,top-.851,.023,material('paint','#32291e'))
  p.box(0,.489,back-.009,throat,.687,.084,walnut)
  surround(p,0,.507,back+.053,throat-.106,.483,black)
  for(let j=0;j<5;j++)p.box((j-2)*throat*.122,.49,back+.042,.014,.392,.016,dark)
  wallPlate(face(p,0,back),throat,(top+.851)/2,top-.851,darkWood)
  for(const k of sides)p.box(k*(throat/2-.037),1.488,back,.074,2.393,.065,darkWood)
  p.box(0,top+.034,back,throat+.162,.103,.159,darkWood)
  runMoulding(p,{path:[[-throat/2,top+.086,back],[throat/2,top+.086,back]],section:panel,colour:walnut})
  if(drug){
    // Encaustic squares laid through to the brass weather bar.
    const count=13,t=width/count
    p.box(0,.031,(front+back)/2,width,.392,depth,cream)
    for(let i=0;i<7;i++)for(let j=0;j<count;j++){
      const y=(i+.5)/7
      p.box((j-6)*t,.232,front-depth*y,t-.004,.016,depth/7-.004,
        j===0||j===12||i===0?wine:(i+j)%2?ivory:walnut)
    }
    p.box(0,.243,back+.046,throat,.033,.125,gold)
  }else{
    p.box(0,.143,back+.291,throat+.111,.207,.604,walnut)
    p.box(0,.247,back+.274,throat+.114,.032,.641,beech)
    p.box(0,.062,back+.687,throat+.155,.15,.198,cream)
    p.box(0,.144,back+.682,throat+.166,.021,.221,gold)
    p.box(0,.018,-.025,width,.096,.338,cream)
  }
  for(let j=0;j<3;j++)for(const k of sides)p.cyl(k*throat*.419,.267,back+.087+j*.182,.006,.006,.007,gold,10)
  const u=throat*.342
  p.box(u,1.183,back+.036,.074,.414,.019,walnut)
  p.cyl(u,1.183,back+.132,.017,.017,.301,gold,12)
  for(const y of [1.029,1.339]){
    p.cyl(u,y,back+.088,.022,.022,.097,gold,10,0,pi/2)
    p.ball(u,y,back+.134,.028,.028,.028,gold)
  }
  p.block(0,back-.105,throat+.115,.318)
  if(drug)p.sign('132',0,2.971,back+.006,.376,.199,dark.tint,bright)
  else{
    for(const [i,t] of ['PAYNE & SON','JEWELLERS','WATCHMAKERS'].entries())
      p.sign(t,0,1.902-i*.147,back+.017,.643,.088,dark.tint,bright)
  }
}

function payneDisplays(f,k,span){
  const w=span-.097
  for(const [j,y] of [.487,.906,1.302,1.707].entries()){
    const q=face(f,0,-.611-.049*j)
    q.box(0,y-.021,.329,w,.026,.569,dark)
    q.box(0,y-.004,.329,w,.009,.557,k<0?'#6b3132':'#2d3b37')
    q.box(0,y-.019,.612,w,.033,.015,gold)
    for(let i=0;i<3;i++){
      const x=(i-1)*w/3
      if(k>0)silverDisplay(q,x,y,i,j,'PAYNE & SON')
      else if(j===0||j===2)clockDisplay(q,x,y,i,0,'PAYNE & SON')
      else{
        q.box(x,y+.026,.323,.401,.052,.247,walnut)
        q.box(x,y+.062,.323,.387,.021,.221,'#edd5a3')
        for(let n=0;n<5;n++){
          const a=x+(n-2)*.071
          q.cyl(a,y+.085,.316,.025,.024,.021,n%2?gold:silver,18)
          q.cyl(a,y+.096,.316,.017,.019,.003,dark,18)
          q.ball(a,y+.105,.337,.006,.012,.007,'#b4ccd0')
        }
        if(j===3)for(let m=0;m<3;m++){
          const a=x+(m-1)*.114
          q.cyl(a,y+.189,.204,.011,.009,.347,gold,10)
          q.ball(a,y+.326,.204,.031,.035,.021,silver)
        }
      }
    }
  }
  for(const side of sides)for(const z of [-.548,-.152]){
    f.cyl(side*(w/2-.022),1.295,z,.009,.009,1.64,gold,10)
    for(const y of [.865,1.261,1.668])f.cyl(side*(w/2-.022),y,z,.017,.017,.035,gold,10)
  }
}

function pilaster(p){
  p.box(0,1.652,-.414,.177,3.608,1.394,black)
  p.box(0,.149,.199,.218,.418,.201,dark)
  for(const y of [.388,2.733,2.809,3.335])p.box(0,y,.241,.218,.063,.161,black)
  for(const k of sides)p.box(k*.071,1.574,.295,.027,2.262,.033,walnut)
  for(let i=0;i<3;i++){
    const q=face(p,(i-1)*.056,.224,pi/2)
    scroll(q,{x:-.158,y:3.363,start:pi,radius:.104,to:[-.042,2.907,0],width:.037,depth:.046})
    scroll(q,{x:-.053,y:2.944,start:0,radius:.062,to:[-.231,3.366,0],width:.033,depth:.046,hand:-1})
    castLeaf(q,{x:-.044,y:3.003,z:.011,length:.347,width:.085,angle:-.431,colour:walnut})
  }
  p.block(0,-.414,.191,1.394)
}

// The crest turns the corner over the public passage. Each pair of
// cast scrolls belongs to a pointed leaf on the narrow shoe rail.
function crest(p,w){
  const n=Math.round(w/.231)
  for(const y of [.026,.082])p.box(0,y,0,w,.015,.02,black)
  for(let j=0;j<n;j++){
    const x=w*((j+.5)/n-.5)
    p.box(x,.109,0,.014,.202,.022,black)
    p.ball(x,.21,0,.017,.022,.016,gold)
    for(const k of sides){
      scroll(p,{x:x+.047*k,y:.114,radius:.046,hand:k,start:k<0?pi:0,to:[x,.042,0],width:.009,depth:.014,colour:black})
      castLeaf(p,{x,y:.141,z:0,width:.033,length:.076,angle:k*.695,colour:black})
    }
  }
}

export function payne(f,w){
  const lobby=1.073,span=(w-lobby)/2-.163
  f.part('payne-shop',{kind:'shopfront',width:w,depth:1.235,entry:0})
  entrance(f,{width:lobby,throat:.869,depth:1.249})
  for(const k of sides){
    pilaster(face(f,k*(w/2-.088),0))
    const x=k*(lobby+span)/2,p=face(f,x,.135)
    p.box(0,1.477,-1.001,span,3.143,.732,dark)
    // The backing of each case steps down behind the inclined trays.
    for(let i=0;i<6;i++){
      const u=(i-2.5)*(span-.071)/6
      p.box(u,1.299,-.626,(span-.071)/6-.002,1.69,.016,k<0?wine:walnut)
    }
    p.box(0,.12,-.303,span,.691,.641,walnut)
    p.block(0,-.622,span,1.246)
    apron(p,span,false)
    payneDisplays(p,k,span)
    wallPlate(p,span,1.302,1.674,black)
    p.box(0,2.575,-.181,span,.931,.421,black)
    for(const y of [2.172,2.274,2.86,3.012])p.box(0,y,.067,span,.055,.066,walnut)
    surround(p,0,2.573,.044,span-.054,.531,walnut)
    p.sign(k<0?'WATCHES & CLOCKS':'JEWELLERY & PLATE',0,2.681,.053,span-.274,.092,black.tint,bright)
    p.sign('REPAIRED HERE',0,2.464,.053,span-.489,.086,black.tint,bright)
  }
  // Projecting sill under the bent lamp standards: four feet over
  // the covered way, supporting the watch and the address panel.
  const length=w+1.162
  f.box(.581,3.275,.073,length,.492,.29,ivory)
  for(const [text,x,height,width] of [['PAYNE & SON',-.979,.237,2.063],
    ['SILVER SMITHS',1.095,.148,1.804],['131',w/2+.607,.236,.668]]){
    signWriting(f,{letters:capitals,text,x,y:3.25+height/2-.124,height,width,z:.219,
      colour:black,depth:.005,spacing:.102,space:.207,kern:{AY:-.089}})
  }
  f.box(.581,3.537,.409,length,.144,1.104,black)
  runMoulding(f,{path:[[-w/2,3.42,.847],[w/2+1.162,3.42,.847]],section:bed,returns:[.9,.9],colour:black})
  f.box(.581,3.613,.431,length+.137,.051,1.213,black)
  crest(placed(f,.581,1.003,0,3.637),length+.074)
  for(const k of sides){
    crest(placed(f,.581+(length/2+.037)*k,.551,pi/2,3.637),.901)
    const x=k*1.532
    // Taunt's pair of bent lamp standards. A socket foot bolts
    // through the ledge and the diagonal tie ends at the elbow.
    f.box(x,3.652,.663,.074,.028,.632,black)
    for(const z of [.407,.918]){
      f.cyl(x,3.686,z,.021,.027,.049,gold,18)
      for(const j of sides)f.cyl(x+j*.027,3.668,z,.006,.006,.011,gold,8)
    }
    const elbow=samples(26,t=>[x,4.25+.154*Math.sin(pi*t),1.072-.154*Math.cos(pi*t)])
    const section=samples(14,t=>[.012*Math.cos(2*pi*t),.012*Math.sin(2*pi*t)],true)
    sweep(f,reliefColour(gold),[[x,3.692,.918],...elbow,[x,4.173,1.226]],
      section,{closed:true,smooth:true,up:[1,0,0]})
    f.beam(x,3.703,.407,x,4.171,.918,.014,gold)
    revolve(f,reliefColour(black),[[4.075,.109],[4.083,.109],[4.105,.068],[4.143,.047],
      [4.159,.022],[4.181,.022]],{x,z:1.226,steps:44,creases:[1,4],caps:true})
    f.ball(x,4.063,1.226,.052,.061,.052,{gas:'#f8d78e',burner:0})
  }
  payneWatch(placed(f,w/2,0,0,3.639))
}

// The square and offset panes form one ribbon over the lobby. The
// horizontal leads stop against the projecting long rectangles.
function lattice(p,w){
  const mid=4.059,step=w/9
  p.box(0,mid,-.084,w,.671,.067,material('glass','#86735b'))
  clearPane(face(p,0,.132),0,mid,w,.653)
  for(const k of sides)p.box(0,mid+k*.328,.036,w,.058,.112,walnut)
  for(let i=0;i<9;i++){
    const q=face(p,(i-4)*step,0)
    q.box(-step/2,mid,0,.041,.67,.107,dark)
    q.box(0,mid,-.026,step*.514,.122,.03,ivory)
    for(const k of sides){
      q.box(k*step*.254,mid,.027,.024,.146,.051,gold)
      q.box(0,mid+k*.072,.023,.526*step,.023,.053,walnut)
      q.box(k*.379*step,mid,.018,.244*step,.021,.059,dark)
      for(const j of sides)q.box(k*step*.176,mid+j*.196,.022,.019,.239,.064,dark)
    }
    for(const k of sides)q.ball(k*.254*step,mid,.064,.012,.012,.009,gold)
  }
}

function stock(f,w,k){
  const n=15
  for(const [row,y] of [.485,1.623,2.013,2.428,2.862].entries()){
    const z=-.402-(row===0?.12:0)
    f.box(0,y-.027,z,w,.045,.664,walnut)
    f.box(0,y-.007,z,w,.016,.636,beech)
    f.box(0,y-.026,z+.338,w,.046,.017,gold)
    // Rebate the lip of the mahogany case to retain its brass rail.
    runMoulding(f,{path:[[-w/2,y-.05,z+.346],[w/2,y-.05,z+.346]],colour:walnut,
      section:profile(-.004,0,.00034).ovolo(.011,.012).fillet(.005).astragal(.004).points})
    for(const j of sides){
      const u=j*(w/2-.029)
      f.box(u,y-.088,-.749,.057,.146,.214,dark)
      f.beam(u,y-.145,-.722,u,y-.053,z+.124,.025,walnut)
      f.cyl(u,y-.102,-.637,.009,.009,.019,gold,14,0,pi/2)
    }
    if(!row){
      for(let j=-2;j<=2;j++)carboy(face(f,0,-.883),j*.494,y,j+3+(k>0?1:0))
      for(let j=0;j<10;j++)canister(f,w*((j+.5)/10-.5),y,-.25,j,.08,.257,'#ab7642','chemist')
      continue
    }
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5),index=row>3?2:row===2?1:j+row
      bottle(f,x,y,z+.211,index,k<0&&row<3?'scent':'chemist',row===4?1.102:.94)
      if(!((j+row)%3))bottle(f,x,y,z-.128,1,'chemist',1.255)
    }
  }
  for(const u of [-.45,0,.45]){
    f.cyl(u*w,2.605,-.121,.011,.011,2.164,gold,10)
    for(const y of [1.595,1.986,2.398,2.841]){
      f.cyl(u*w,y,-.121,.021,.021,.063,gold,10)
      f.beam(u*w,y-.144,-.254,u*w,y,-.13,.017,gold)
    }
  }
  for(const x of [-.259*w,.259*w]){
    f.box(x,3.422,-.069,.292,.301,.019,ivory)
    tradePrint(f,'chemist',x,3.42,-.056,.265,.277,1)
    f.box(x,3.55,-.061,.099,.044,.041,gold)
  }
}

// HT13875. PAYNE and SON are both heavier and broader than the small
// SILVER SMITHS. MAY'S has a strong forward lean and a raised stop.
// Set out the individual faces from the plate. Carry the round forms
// slightly beyond the line. The hidden right end of May's is inferred.
const bowl=[[.452,-.015],[.174,-.015,0,.19,0,.5],[0,.814,.178,1.015,.452,1.015],
  [.73,1.015,.904,.814,.904,.5],[.904,.19,.732,-.015,.452,-.015]]
const eye=[[.452,.18],[.598,.18,.667,.305,.667,.5],[.667,.707,.594,.821,.452,.821],
  [.31,.821,.237,.707,.237,.5],[.237,.305,.306,.18,.452,.18]]
const counter=[[.223,.535],[.425,.535],[.621,.535,.626,.812,.425,.812],[.223,.812]]
const capitals={
  M:[1.05,[[0,0],[0,1],[.318,1],[.525,.365],[.741,1],[1.05,1],[1.05,0],[.838,0],
    [.838,.622],[.626,0],[.426,0],[.212,.622],[.212,0]]],
  A:[.947,[[0,0],[.34,1],[.607,1],[.947,0],[.697,0],[.643,.185],[.294,.185],[.237,0]],
    [[.35,.373],[.585,.373],[.464,.775]]],
  Y:[.9,[[0,1],[.26,1],[.455,.607],[.659,1],[.9,1],[.565,.395],[.565,0],[.333,0],[.333,.395]]],
  "'":[.19,[[0,1],[.19,1],[.19,.811],[.162,.724,.101,.664,.01,.653],[.01,.716],[.094,.739,.103,.789,.103,.811],[0,.811]]],
  S:[.813,[[0,.304],[.228,.304],[.237,.126,.576,.121,.576,.286],[.576,.432,.026,.347,.026,.702],
    [.026,1.118,.749,1.127,.786,.712],[.556,.712],[.546,.86,.26,.864,.26,.724],
    [.26,.593,.813,.67,.813,.308],[.813,-.121,.027,-.134,0,.304]]],
  D:[.902,[[0,0],[0,1],[.409,1],[1.055,1,1.061,0,.409,0]],
    [[.234,.197],[.377,.197],[.572,.197,.65,.289,.65,.5],[.65,.714,.575,.804,.377,.804],[.234,.804]]],
  R:[.835,[[0,0],[0,1],[.476,1],[.838,1,.916,.544,.609,.396],[.835,0],[.566,0],[.38,.35],[.223,.35],[.223,0]],counter],
  U:[.874,[[0,1],[.236,1],[.236,.391],[.236,.095,.638,.095,.638,.391],[.638,1],[.874,1],[.874,.37],
    [.874,-.144,0,-.144,0,.37]]],
  G:[.92,[[.906,.683],[.666,.683],[.6,.915,.233,.872,.233,.5],[.233,.142,.594,.084,.678,.368],
    [.481,.368],[.481,.553],[.906,.553],[.906,0],[.731,0],[.715,.091],[.494,-.13,0,-.014,0,.5],
    [0,1.141,.822,1.168,.906,.683]]],
  T:[.83,[[0,1],[.83,1],[.83,.803],[.532,.803],[.532,0],[.298,0],[.298,.803],[0,.803]]],
  O:[.904,bowl,eye],
  E:[.731,[[0,0],[0,1],[.724,1],[.724,.811],[.227,.811],[.227,.611],[.679,.611],[.679,.422],
    [.227,.422],[.227,.194],[.731,.194],[.731,0]]],
  P:[.804,[[0,0],[0,1],[.472,1],[.923,1,.909,.346,.472,.346],[.223,.346],[.223,0]],counter],
  N:[.877,[[0,0],[0,1],[.231,1],[.658,.401],[.658,1],[.877,1],[.877,0],[.652,0],[.223,.604],[.223,0]]],
  I:[.236,[[0,0],[0,1],[.236,1],[.236,0]]],
  L:[.691,[[0,0],[0,1],[.234,1],[.234,.204],[.691,.204],[.691,0]]],
  V:[.948,[[0,1],[.254,1],[.476,.263],[.705,1],[.948,1],[.61,0],[.335,0]]],
  H:[.862,[[0,0],[0,1],[.234,1],[.234,.612],[.628,.612],[.628,1],[.862,1],[.862,0],[.628,0],
    [.628,.407],[.234,.407],[.234,0]]],
  1:[.418,[[0,.817],[.113,.83,.185,.881,.211,1],[.418,1],[.418,0],[.184,0],[.184,.672],[0,.649]]],
  3:[.77,[[0,.304],[.228,.304],[.239,.125,.532,.143,.532,.298],[.532,.411,.43,.429,.278,.429],
    [.278,.6],[.574,.582,.568,.83,.38,.83],[.29,.83,.238,.793,.232,.709],[.017,.709],
    [.023,1.175,.734,1.076,.734,.751],[.734,.642,.69,.567,.603,.526],[.702,.488,.77,.413,.77,.28],
    [.77,-.115,.033,-.132,0,.304]]],
  '&':[.952,[[.75,0],[.649,.099],[.333,-.149,0,.027,0,.266],[0,.39,.067,.487,.213,.57],
    [-.203,1.136,1.055,1.172,.593,.605],[.506,.54],[.646,.388],[.68,.493],[.886,.493],
    [.797,.243],[.952,0]],[[.314,.428],[.493,.236],[.318,.068,.054,.249,.314,.428]],
    [[.362,.688],[.693,.943,.131,.95,.362,.688]]]
}

export function drugs(f,w){
  const lobby=1.72,offset=-.14,depth=.86
  f.part('chemists',{kind:'shopfront',width:w,depth,entry:offset})
  const raise=gradedSill(f,0,w,.037,.186)
  const base=placed(f,0,0,0,Math.max(.019,raise-.145))
  entrance(face(base,offset,0),{width:lobby,throat:1.125,depth,drug:true})
  for(const k of sides){
    const span=(w-lobby)/2-.274-k*offset
    const x=offset+k*(span+lobby)/2,p=face(base,x,.135)
    p.box(0,1.759,-1.092,span,3.874,.481,walnut)
    p.box(0,.054,-.444,span,.771,.905,dark)
    p.block(0,-.671,span,1.34)
    stock(p,span-.108,k)
    apron(p,span,true)
    p.sign(k<0?'OXFORD DRUG':'COMPANY LTD',0,.232,.072,span-.463,.155,dark.tint,bright)
    wallPlate(p,span,2.066,3.21,dark)
    const q=face(f,k*(w/2-.137),0)
    q.box(0,2.105,-.473,.279,4.697,1.459,walnut)
    q.block(0,-.466,.276,1.459)
    q.box(0,.381,.225,.326,.891,.239,dark)
    q.box(0,.385,.344,.183,.633,.03,walnut)
    for(const y of [.052,.791,.861,3.616,3.689,4.403])
      q.box(0,y,.268,.326,.049,.17,dark)
    for(let j=-3;j<=3;j++){
      // The routed channels stop short of the cap. The original
      // boarding was wide enough to hide ribs set back from z=.256.
      q.cyl(.035*j,2.243,.261,.015,.015,2.685,walnut,24)
      for(const v of [.901,3.585])q.ball(.035*j,v,.261,.015,.019,.015,walnut)
    }
    surround(q,0,4.054,.264,.231,.627,dark)
    for(let j=-1;j<=1;j++)for(const m of sides)
      castLeaf(q,{x:0,y:3.968+.141*j,z:.292,length:.126,width:.053,angle:m*.55,colour:gold})
  }
  lattice(face(f,0,.181),w-.557)
  f.box(0,3.69,.169,w,.074,.196,dark)
  const rake=.26,y=4.841
  f.box(0,y,.137,w,.857,.154,wine,0,0,rake)
  signWriting(f,{letters:capitals,text:"MAY'S DRUG STORES",width:w-.422,height:.477,y,
    z:.219,rake,slant:.173,colour:ivory,spacing:.104,space:.475,kern:{AY:-.091,"Y'":-.019}})
  clearPane(face(f,0,.389),0,y,w-.061,.756,rake)
  for(const k of sides)f.box(0,y+k*.381,.249+.102*k,w,.036,.084,gold,0,0,rake)
  runMoulding(f,{path:[[-w/2,5.208,.343],[w/2,5.208,.343]],section:bed,returns:[.373,.373],colour:walnut})
}
