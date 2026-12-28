import {blanketBale} from '../architecture/freight.js'
import {millRace,millRooms} from '../survey/witneyMill.js'
import {stairCentre} from '../survey/millStairs.js'
import {blanketStations} from '../survey/millStations.js'
import {textileShop,shaftLine,bevelPair,trestle,hamper,axle,drum,frameEnds,beltDrive,flywheel,blanket,
  iron,enamel,steel,brass,oak,elm,walnut,leather,wool,flax,indigo,madder,tau,half} from '../architecture/textile.js'

// Early's Witney Mills c.1904. Taunt and Early photographs, Oxfordshire
// History Centre, 1898 (individual references below). Blanket Hall,
// Virtual Tour, carder to scourer strip; Farfield Mill, Mill Processes,
// Early photographs c.1890. The route condenses several rooms and the
// drying ground into a short production cycle. Machine widths, ratios, paint,
// exact positions and time compression are inferred. Each machine
// is centred on its footprint and tended from local positive z.
const machines=Object.fromEntries(Object.entries({
  fleece,carding,spinning,winding,weaving,fulling,drying,raising,shearing,inspection,folding,baling,
  scouring,dyeing,boiler,engine,office,stock
}).map(([id,draw],i)=>[id,{draw,start:i<12?10*i:0}]))

const sides=[-1,1]
const clamp=u=>Math.max(0,Math.min(1,u))
function ease(u){
  const v=clamp(u)
  return v*v*(3-2*v)
}
function fleeceTufts(f,x,y,z,w,d,n){
  for(let i=0;i<n;i++){
    const a=i*2.4,r=Math.sqrt((i+.4)/n)
    f.ball(x+Math.sin(a)*r*w*.42,y+.19*(1-r)+.027*Math.cos(i*7),z+Math.cos(a)*r*d*.42,
      .205+.049*Math.sin(i*4),.17,.18,i%4?wool:flax)
  }
}
function bobbin(f,x,y,z,r,h,c){
  f.cyl(x,y+h*.5,z,.021,.021,h+.052,walnut,8)
  for(const v of [.03,h-.03])f.cyl(x,y+v,z,r+.026,r+.026,.035,elm,10)
  f.cyl(x,y+h*.5,z,r,r,h-.085,c,10)
}

// Open sorting bench and washed fleece. The sorter's pile falls
// away as the carrier takes the clean wool on to the scribbler.
function fleece(f,move){
  trestle(f,0,-.43,2.64,1.24,.84)
  for(let i=0;i<16;i++)f.box((i-7.5)*.156,.857,-.43,.057,.035,1.21,walnut)
  const pile=move(f,0,.873,-.43,(o,t,p)=>o.scale.y=1.26-.91*p)
  fleeceTufts(pile,0,.094,0,2.52,1.13,41)
  for(const k of sides){
    hamper(f,k*.97,.73,.44,.72)
    fleeceTufts(f,k*.97,.742,.73,.71,.68,9)
  }
  f.box(0,.84,-1.07,2.61,.29,.072,oak)
  for(const k of sides)f.box(k*1.3,.86,-.43,.068,.33,1.32,oak)
}

// POX0117015: the fleece apron, large covered cylinder, exposed
// train of wheels and top belt. Two passes open the locks, then
// separate the web into narrow condenser slivers.
function carding(f,move){
  for(const x of [-2.04,2.04]){
    frameEnds(f,x,1.03,0,2.62,1.79)
    axle(f,x,1.03,0,.071,3.37)
    const drive=beltDrive(f,move,x-1.51,1.03,0,.313)
    const swift=move(f,x,1.03,0,(p,t)=>p.rotation.x=t*drive)
    drum(swift,0,0,0,.589,2.31,steel)
    for(let i=0;i<24;i++){
      const a=i*tau/24
      swift.box(0,.59*Math.cos(a),.59*Math.sin(a),2.29,.021,.028,i%4?iron:flax,0,0,a)
    }
    for(const k of sides){
      const roller=move(f,x,1.12,k*.8,(p,t)=>p.rotation.x=-t*drive*.589/.206)
      drum(roller,0,0,0,.206,2.37,elm)
      for(const j of sides)roller.box(0,j*.207,0,2.32,.012,.02,walnut)
      for(const j of sides)f.beam(x+1.31*j,1.03,0,x+1.31*j,1.12,k*.8,.079,enamel)
      axle(f,x,1.12,k*.8,.043,2.78)
    }
    for(let j=-3;j<=3;j++){
      const angle=j*.282
      f.box(x,1.03+.659*Math.cos(angle),.659*Math.sin(angle),2.45,.044,.205,enamel,0,0,angle)
    }
    for(const k of sides)f.box(x+k*1.16,1.37,.35,.06,.69,.072,iron,0,0,-.47)
    flywheel(f,move,x+1.3,.61,.974,.474,.6)
    f.box(x,.609,.874,.127,1.17,.12,enamel)
    f.box(x,.932,.797,2.36,.07,.79,walnut)
    if(x>0){
      const locks=move(f,x,.996,.89,(p,t,u)=>p.scale.y=.32+.59*(1-u))
      fleeceTufts(locks,0,.011,.053,2.18,.38,21)
    }else{
      for(let i=0;i<15;i++){
        const u=x+(i-7)*.139
        f.beam(u,1.14,1,u,.48,1.16,.032,wool)
      }
      const sliver=move(f,x,.448,1.067,(p,t,u)=>{
        p.rotation.x=-t*1.61
        p.scale.z=p.scale.y=.53+.47*u
      })
      drum(sliver,0,0,0,.192,2.2,wool)
      axle(f,x,.448,1.067,.035,2.59)
      for(const k of sides)f.box(x+k*1.24,.263,1.067,.088,.526,.084,enamel)
    }
  }
}

// Early POX0441110, POX0117025: parallel mule carriage, individual
// cops, rear creel and overhead lineshaft. Threads span the changing
// draw distance, then wind as the spindle rail returns.
function spinning(f,move){
  const w=8.61
  for(const k of sides){
    f.box(0,.066,k*.94,w,.13,.086,iron)
    f.box(0,.86+k*.113,-.84,w,.088,.281,enamel)
    f.box(0,1.32+k*.32,-1.03,w,.072,.12,oak)
  }
  for(let i=-3;i<=3;i++){
    const x=i*1.39
    f.box(x,.832,-1.003,.102,1.664,.116,enamel)
    f.box(x,.137,0,.084,.076,2.35,steel)
  }
  const sweep=t=>.5-.5*Math.cos(t*tau/6)
  const rail=move(f,0,0,0,(p,t)=>p.position.z=-.276+1.273*sweep(t))
  for(const y of [.29,.59])rail.box(0,y,0,w,.096,.149,enamel)
  for(let i=-3;i<=3;i++){
    rail.box(i*1.39,.406,0,.083,.457,.172,walnut)
    rail.cyl(i*1.39,.239,0,.086,.086,.135,iron,10,0,half)
  }
  const yarn=move(f,0,.96,-.689,(p,t)=>p.scale.z=.413+1.273*sweep(t))
  yarn.strands(40,.207,0,0,.5,.011,.012,1,wool)
  const cops=move(rail,0,.645,0,(p,t,u)=>p.scale.y=.51+.49*u)
  for(let i=0;i<40;i++){
    const x=(i-19.5)*.207
    if(!(i%2)){
      bobbin(f,x,1.043,-.79,.148,.497,flax)
      f.beam(x,1.39,-.64,x,1.04,-.583,.013,wool)
    }
    rail.cyl(x,.805,0,.016,.016,.443,steel,7)
    cops.cyl(x,.129,0,.039,.067,.258,wool,8)
  }
  axle(f,0,.96,-.741,.054,w+.49)
  beltDrive(f,move,-4.41,.96,-.741,.264)
  flywheel(f,move,4.34,.618,-.54,.423,.5)
  f.box(4.34,.337,-.654,.162,.676,.17,iron)
}

// Warp threads run through a fixed guide reed onto a common beam.
function winding(f,move){
  for(const k of sides){
    const x=k*2.22
    frameEnds(f,x,.832,.504,3.61,1.239)
    for(const u of [-1.78,0,1.78])f.box(x+u,.897,-.845,.092,1.794,.112,oak)
    for(let row=0;row<2;row++){
      const y=1.07+row*.454
      f.box(x,y,-.82,3.76,.069,.399,oak)
      for(let j=0;j<10;j++){
        const a=x+.347*(j-4.5)
        bobbin(f,a,y+.034,-.82,.109,.369,j===3&&row?indigo:wool)
        f.beam(a,y+.339,-.703,a+row*.077,1.584,-.187,.013,j===3&&row?indigo:wool)
      }
    }
    f.box(x,1.59,-.187,3.59,.036,.048,brass)
    for(const u of [-1.76,1.76])f.beam(x+u,1.56,-.82,x+u,1.59,-.187,.058,iron)
    const drive=beltDrive(f,move,x-1.98,.832,.504,.352)
    const roll=move(f,x,.832,.504,(p,t,u)=>{
      p.rotation.x=t*drive
      p.scale.y=p.scale.z=.61+.39*u
    })
    drum(roll,0,0,0,.307,3.31,flax)
    roll.strands(19,.17,0,0,0,.019,.618,.013,wool)
    for(let i=-9;i<=9;i++){
      f.beam(x+i*.17,1.584,-.187,x+i*.17,.88,.504,.013,wool)
    }
    axle(f,x,.832,.504,.057,4.13)
  }
}

// POX0122128 and 0441123: cast-iron loom frames, overhead drive,
// breast rolls and wicker baskets. Alternate warp threads rise and
// fall to make the shed. Beat up as the shuttle reaches either box.
function weaving(f,move){
  for(const x of [-1.98,1.98]){
    for(const k of sides){
      const u=x+k*1.37
      for(const j of sides){
        f.box(u,.102,j*.79,.306,.204,.338,iron)
        f.beam(u,.14,j*.79,u,1.2,j*.58,.141,enamel)
        f.beam(u,.36,j*.74,u,1.08,0,.093,enamel)
      }
      for(const y of [.38,1.11])f.box(u,y,0,.133,.135,1.88,enamel)
      f.box(u,1.61,-.31,.104,1.19,.113,enamel)
      f.box(u,2.174,-.31,.16,.096,.31,brass)
      f.box(u,1.26,.32,.59,.12,.265,walnut)
    }
    f.box(x,2.23,-.31,2.96,.099,.131,enamel)
    drum(f,x,1.16,-.89,.249,2.45,flax)
    axle(f,x,.815,-.89,.061,3.31)
    beltDrive(f,move,x-1.58,.815,-.89,.289)
    flywheel(f,move,x+1.407,.675,1,.489,1)
    const beat=t=>Math.cos(t*tau)
    const swing=t=>Math.sin(t*tau)
    for(const k of sides){
      const frame=move(f,x,1.35,-.232+k*.071,(p,t)=>p.position.y=1.35+.12*k*swing(t))
      for(const j of sides){
        frame.box(0,j*.336,0,2.36,.041,.036,elm)
        frame.box(j*1.13,.425,0,.019,1.006,.019,leather)
      }
      frame.strands(24,.091,.021*k,0,0,.009,.65,.013,steel)
      for(const j of sides){
        const span=j<0?.66+k*.071:.66-k*.071
        const threads=move(f,x,1.35,-.232+k*.071,(p,t)=>{
          const lift=k*.12*swing(t)
          p.position.y=1.35+lift
          p.rotation.x=j*Math.atan2(lift,span)
          p.scale.z=Math.hypot(span,lift)
        })
        // Every third strand is wool. Interleave three rows at triple pitch.
        for(let i=-1;i<=1;i++)threads.strands(8,3*.091,i*.091+.021*k,0,j*.5,.028,.009,1,i<0?wool:flax)
      }
    }
    const shuttle=move(f,x,1.354,.18,(p,t)=>p.position.x=x+1.26*Math.tanh(2.1*beat(t)))
    shuttle.box(0,0,0,.382,.063,.099,walnut)
    axle(shuttle,0,.033,0,.034,.218,wool)
    for(const k of sides)shuttle.box(k*.189,0,0,.09,.041,.068,brass,Math.PI/4)
    const batten=move(f,x,.377,.414,(p,t)=>p.rotation.x=-.29*swing(t)**2)
    for(const k of sides)batten.box(k*1.164,.55,0,.062,1.1,.068,oak)
    batten.box(0,1.101,0,2.49,.046,.051,elm)
    const web=move(f,x,.745,.844,(p,t,u)=>{
      p.rotation.x=t*.54
      p.scale.y=p.scale.z=.64+.36*u
    })
    drum(web,0,0,0,.312,2.31,wool)
    for(const k of sides)web.box(0,.297*k,0,2.29,.018,.126,indigo)
    axle(f,x,.745,.844,.056,2.88)
    blanket(f,x,1.303,.682,2.19,.532,.038)
    f.box(x,1.165,.932,2.19,.34,.043,wool)
    for(const y of [1.071,1.104,1.163])f.box(x,y,.957,2.19,.019,.01,indigo)
  }
}

// POX0117036 (1898) and the scourer's vat in the Blanket Hall strip.
// Feed the woven length around a winch and back into the liquor.
function trough(f,water){
  for(const k of sides){
    f.box(0,.474,k*.938,2.54,.915,.105,oak)
    f.box(k*1.217,.474,0,.11,.915,1.89,oak)
    f.box(0,.926,k*.938,2.64,.073,.162,elm)
    f.box(k*1.217,.926,0,.162,.073,1.86,elm)
    for(const j of sides)f.box(k*1.217,.467,j*.947,.169,.929,.137,iron)
  }
  for(let i=-4;i<=4;i++)f.box(i*.244,.48,.996,.015,.86,.012,walnut)
  for(const y of [.189,.773])f.box(0,y,1.006,2.61,.058,.029,iron)
  f.box(0,.824,0,2.37,.082,1.78,water)
  for(const k of sides)f.box(k*1.212,1.32,-.287,.144,1.037,.174,enamel)
}

function scouring(f,move){
  trough(f,'#728885')
  axle(f,0,1.68,-.287,.057,2.95)
  const drive=beltDrive(f,move,1.387,1.68,-.287,.293)
  const reel=move(f,0,1.68,-.287,(p,t)=>p.rotation.x=t*drive)
  drum(reel,0,0,0,.215,2.23,walnut)
  for(let i=-2;i<=2;i++){
    const x=i*.39
    axle(reel,x,0,0,.233,.334,i>0?wool:flax)
    for(const k of sides){
      const loop=move(f,x,1.675,-.287+k*.203,(p,t)=>p.rotation.x=-k*(.3+.047*Math.sin(3*t+i)))
      loop.box(0,-.433,0,.334,.939,.046,k>0?wool:flax)
    }
    for(let j=0;j<4;j++)f.ball(x+j*.087-.13,.872,.18+.096*Math.cos(i+j),.105,.049,.107,wool)
  }
}

// POX0441100, undated yarn dyeing at Witney Mill. Skeins over
// horizontal sticks, colour inferred for the border yarn.
function dyeing(f,move){
  trough(f,'#553439')
  const rack=move(f,0,1.52,-.28,(p,t)=>p.position.y=1.26+.371*Math.sin(t*1.18))
  axle(rack,0,0,0,.041,2.56,elm)
  for(let i=-4;i<=4;i++){
    const x=i*.235
    for(const k of sides)rack.box(x,-.391,k*.071,.136,.79,.087,madder)
    for(const y of [0,-.793])axle(rack,x,y,0,.109,.137,madder)
  }
  for(const k of sides){
    f.box(k*1.19,2.02,-.287,.09,.74,.085,oak)
    const sling=move(f,k*1.103,2.32,-.28,(p,t)=>p.scale.y=1.06-.371*Math.sin(t*1.18))
    sling.box(0,-.5,0,.043,1,.042,leather)
  }
  axle(f,0,2.32,-.287,.067,2.52,iron)
}

function fulling(f,move){
  trough(f,'#7d887c')
  for(let i=-3;i<=3;i++)f.ball(i*.278,.891,.339,.251,.163,.291,i%2?flax:wool)
  axle(f,0,1.824,-.287,.072,2.97)
  beltDrive(f,move,-1.398,1.824,-.287,.203)
  // Alternating stocks work the cloth into the bath, the cloth
  // recirculates on the front roll as it contracts.
  for(const k of sides){
    const stock=move(f,k*.499,1.824,-.287,(p,t)=>p.rotation.x=-.435-.39*k*Math.cos(.75*t*tau))
    stock.box(0,-.391,0,.162,.83,.166,oak)
    stock.box(0,-.803,0,.605,.247,.477,elm)
    for(const j of sides)stock.box(j*.194,-.803,0,.044,.269,.493,iron)
  }
  const cloth=move(f,0,.958,.694,(p,t,u)=>p.scale.x=1-.165*u)
  cloth.box(0,0,0,2.08,.083,.421,wool)
  for(const k of sides)cloth.box(k*.788,.044,0,.057,.012,.42,indigo)
}

function drying(f,move){
  for(const k of sides){
    f.box(k*1.347,1.13,-.174,.12,2.26,.118,oak)
    f.box(k*1.347,.09,-.174,.186,.18,1.914,walnut)
    for(const j of sides)f.beam(k*1.347,.12,-.17+j*.878,k*1.347,1.115,-.174,.067,oak)
  }
  for(const y of [.293,2.083]){
    f.box(0,y,-.174,2.74,.092,.109,elm)
    for(let i=-7;i<=7;i++)f.box(i*.16,y,-.096,.023,.093,.139,iron)
  }
  const hung=move(f,0,1.188,-.064,(p,t)=>p.rotation.x=.026*Math.sin(t*1.34))
  hung.box(0,0,0,2.34,1.783,.036,wool)
  for(const k of sides)for(const u of [.58,.626,.697])hung.box(0,k*u,0,2.34,u===.626?.041:.019,.044,indigo)
}

// Taunt POX0117043 (1898) shows cloth returned below the drum.
// Teasel bars for raising; spiral knives over a bed for shearing.
function finishCloth(f,move,cut){
  const spacing=cut?2.29:1.98
  for(const k of sides){
    const x=k*spacing
    frameEnds(f,x,1.279,-.251,2.94,1.611)
    axle(f,x,1.279,-.251,.079,3.61)
    const drive=beltDrive(f,move,x+1.693,1.279,-.251,.317)
    const rotor=move(f,x,1.279,-.251,(p,t)=>p.rotation.x=t*drive)
    const r=cut?.248:.482
    drum(rotor,0,0,0,r,2.69,cut?steel:walnut)
    for(let i=0;i<(cut?4:14);i++){
      const a=tau*i/(cut?4:14)
      if(cut){
        for(let j=0;j<10;j++){
          const u=a+j*.22
          rotor.beam(-1.32+j*.264,.269*Math.cos(u),.269*Math.sin(u),
            -1.056+j*.264,.269*Math.cos(u+.22),.269*Math.sin(u+.22),.026,iron)
        }
      }else{
        rotor.box(0,r*Math.cos(a),r*Math.sin(a),2.58,.065,.097,elm,0,0,a)
        for(let j=0;j<14;j++)rotor.ball((j-6.5)*.181,.539*Math.cos(a),.539*Math.sin(a),.079,.082,.076,flax)
      }
    }
    const level=cut?.978:.674
    f.box(x,level-.082,.033,2.88,.083,1.617,walnut)
    blanket(f,x,level-.038,.041,2.439,1.576,.034)
    const cloth=move(f,x,.443,.811,(p,t,u)=>{
      p.scale.y=p.scale.z=.69+.31*u
      p.rotation.x=t*.99
    })
    drum(cloth,0,0,0,.267,2.48,wool)
    for(const j of sides)cloth.box(0,.262*j,0,2.39,.029,.104,indigo)
    axle(f,x,.443,.811,.043,3.16)
    f.box(x,(level+.443)/2,.833,2.415,level-.443,.042,wool)
    for(const j of sides)f.box(x+j*1.47,.256,.811,.13,.51,.147,enamel)
    if(cut)f.box(x,1.12,.211,2.66,.134,.057,enamel)
  }
}
function raising(f,move){finishCloth(f,move,false)}
function shearing(f,move){finishCloth(f,move,true)}

// POX0117049, whipping edges. POX0117055–56, stacks of folded
// blankets. A scale rule, hand shears and wound sewing thread.
function inspection(f,move){
  trestle(f,0,0,4.08,1.996,.91)
  blanket(f,0,.914,0,2.61,1.84)
  f.box(0,.995,-.598,2.845,.035,.138,oak)
  for(let i=-14;i<=14;i++)f.box(.098*i,1.016,-.576,.011,.008,i%5?.041:.089,walnut)
  for(const k of sides){
    trestle(f,k*3.47,0,2.21,1.417,.866)
    for(let i=-1;i<=1;i++)bobbin(f,k*3.47+i*.19,.868,-.425,.059,.187,i===0?indigo:wool)
    for(const j of sides){
      f.box(k*3.47+j*.041,.896,.217,.37,.019,.03,steel,j*.194)
      f.cyl(k*3.47-.183,.898,.214+j*.064,.057,.057,.026,iron,10)
    }
  }
  const needle=move(f,1.036,1,.853,(p,t,u)=>{
    p.position.z=.742+.162*u
    p.position.y=1+.041*Math.sin(u*tau*4)
  })
  needle.cyl(0,0,0,.007,.007,.162,steel,6)
}

// The lead table follows the seven-second operation and three-second
// handover. Neighbours start partway through the same ten-second cycle.
export function tablePhase(seconds,index){
  const stage=(seconds+index*3.82)%10
  return stage<=7?stage/7:1-ease((stage-7)/3)
}

function folding(f,move){
  trestle(f,0,0,2.89,2.28,.833)
  const fixed=move(f,0,.834,.497,(p,t,u)=>p.scale.y=1+.47*ease((u-.84)*6))
  blanket(fixed,0,0,0,2.43,.99)
  const flap=move(f,0,.834,0,(p,t,u)=>{
    const fold=ease((u-.13)/.66)
    p.rotation.x=Math.PI*fold
    p.position.y=.834+.096*fold+.023*ease((u-.84)*6)
  })
  blanket(flap,0,0,-.496,2.43,.989,.045)
  for(const k of sides){
    trestle(f,k*2.921,-.14,2.236,1.76,.449)
    for(let i=0;i<8;i++)blanket(f,k*2.921+Math.sin(i)*.037,.452+i*.146,-.12,
      1.84,1.284,.144)
  }
}

// POX0441170, baling blankets. Compress the fleece-coloured stack,
// cover it with the same tied canvas package used on the works dray.
function baling(f,move){
  f.box(0,.137,0,2.341,.274,1.493,walnut)
  for(const k of sides){
    for(const j of sides)f.box(k*.996,1.18,j*.617,.136,2.36,.138,enamel)
    f.box(k*.996,2.373,0,.224,.143,1.478,iron)
  }
  f.box(0,2.31,0,2.303,.215,.303,enamel)
  const drop=u=>ease(u/.518)*(1-ease((u-.74)/.26))
  const press=move(f,0,1.705,0,(p,t,u)=>p.position.y=1.705-.489*drop(u))
  press.box(0,0,0,1.64,.127,1.216,oak)
  for(const k of sides){
    press.cyl(k*.538,.487,0,.068,.068,.974,steel,10)
    press.box(k*.538,.101,0,.181,.129,1.203,iron)
  }
  const stack=move(f,0,.276,0,(p,t,u)=>{
    if(u<0||u>=.57)p.scale.setScalar(.001)
    else p.scale.set(1,1-.35*drop(u),1)
  })
  for(let i=0;i<9;i++)blanket(stack,0,i*.149,0,1.143,.958,.147)
  const tied=move(f,0,.292,0,(p,t,u)=>{
    p.scale.setScalar(u>=.57?1:.001)
    p.position.z=1.308*ease((u-.79)/.21)
  })
  blanketBale(tied,0,0,0)
  flywheel(f,move,.96,1.56,.762,.368,.25)
}

// Early POX0441088 (1896) shows a Lancashire boiler in transit.
// The firebox end and its pair of furnace mouths are represented;
// the hidden length, brass fittings and adjacent engine are inferred.
function boiler(f,move){
  f.box(0,1.086,-.184,4.57,2.172,1.964,'#904934')
  for(let i=-2;i<=2;i++)f.box(i*.957,1.098,.812,.136,2.196,.176,'#713b2b')
  for(const k of sides){
    const x=k*1.067
    f.cyl(x,1.186,.81,.979,.979,.149,iron,24,0,half)
    for(let i=0;i<18;i++){
      const a=tau*i/18
      f.cyl(x+.899*Math.sin(a),1.186+.899*Math.cos(a),.897,.031,.031,.038,steel,7,0,half)
    }
    for(const j of sides){
      const u=x+j*.414
      f.cyl(u,.969,.937,.367,.367,.139,steel,16,0,half)
      f.cyl(u,.969,1.016,.301,.301,.054,walnut,16,0,half)
      const flame=move(f,u,.968,1.052,(p,t)=>p.scale.y=.82+.178*Math.sin(t*12.4+u))
      flame.cyl(0,0,0,.239,.239,.03,'#f58b23',12,0,half)
      for(let i=-2;i<=2;i++)f.box(u+i*.09,.971,1.076,.041,.476,.046,iron)
      f.box(u,.41,.94,.584,.203,.13,iron)
    }
    f.cyl(x,1.794,.953,.173,.173,.16,brass,16,0,half)
    f.cyl(x,1.794,1.04,.141,.141,.027,wool,16,0,half)
    f.box(x+.028,1.856,1.06,.013,.138,.011,iron,0,-.41)
    f.cyl(x,2.291,-.37,.116,.116,.392,steel,12)
  }
  axle(f,0,2.492,-.37,.123,3.91,steel)
}

function engine(f,move){
  f.box(0,.246,0,4.704,.491,1.941,'#88503c')
  f.box(0,.538,0,4.793,.119,2.01,steel)
  axle(f,-1.411,1.194,-.294,.478,1.452,enamel)
  for(const k of sides){
    axle(f,-1.411+k*.731,1.194,-.294,.506,.081,brass)
    f.box(-1.411+k*.5,.734,-.294,.124,.332,.819,iron)
    f.box(-.094,1.034,-.294+k*.164,1.283,.095,.082,steel)
  }
  const cx=1.386,cy=1.194,r=.362,L=1.61
  const angle=t=>tau*t*.75
  const slide=t=>cx+r*Math.cos(angle(t))-Math.sqrt(L*L-(r*Math.sin(angle(t)))**2)
  const piston=move(f,0,cy,-.294,(p,t)=>p.position.x=slide(t))
  axle(piston,-.616,0,0,.066,1.266,steel)
  piston.box(0,0,0,.232,.259,.37,brass)
  const rod=move(f,0,cy,-.294,(p,t)=>{
    p.position.x=slide(t)
    p.rotation.z=Math.asin(r*Math.sin(angle(t))/L)
  })
  rod.box(L*.5,0,0,L,.108,.093,steel)
  rod.cyl(L,0,0,.116,.116,.17,brass,12,0,half)
  const crank=move(f,cx,cy,-.419,(p,t)=>p.rotation.z=angle(t))
  crank.box(r*.5,0,0,r+.12,.171,.096,iron)
  crank.cyl(r,0,.116,.067,.067,.219,steel,12,0,half)
  f.cyl(cx,cy,.159,.099,.099,1.174,steel,12,0,half)
  f.box(cx,.892,.32,.391,.717,.31,enamel)
  flywheel(f,move,cx,cy,.774,.958,.75)
  // Conjectural slide-valve gear and centrifugal governor. POX0441088
  // records the boiler, not the engine. POX0441232 shows a later gas set.
  for(let i=0;i<12;i++){
    const a=i*tau/12
    axle(f,-2.194,cy+.422*Math.cos(a),-.294+.422*Math.sin(a),.031,.051,iron)
  }
  f.cyl(-1.6,1.954,-.294,.085,.085,.681,steel,12)
  for(const y of [1.745,2.202,2.296])f.cyl(-1.6,y,-.294,.136,.136,.049,brass,12)
  f.box(-1.396,1.303,.251,1.116,.368,.296,enamel)
  f.box(-1.396,1.303,.411,1.041,.284,.042,brass)
  f.beam(-1.6,1.955,-.294,-1.6,1.955,.254,.104,brass)
  f.cyl(-1.6,1.721,.254,.054,.054,.514,brass,12)
  f.cyl(-1.6,1.954,.254,.089,.089,.113,iron,12)
  // The eccentric leads the crank by a quarter turn. The valve spindle
  // slides through a fixed gland and the connecting link keeps its length.
  const throwR=.086,link=1.953
  const ecc=t=>angle(t)+half
  const gland=t=>cx+throwR*Math.cos(ecc(t))-Math.sqrt(link**2-(throwR*Math.sin(ecc(t)))**2)
  f.cyl(cx,cy,.549,.178,.178,.066,iron,16,0,half)
  const strap=move(f,0,cy,.549,(p,t)=>{
    p.position.x=gland(t)
    p.rotation.z=Math.asin(throwR*Math.sin(ecc(t))/link)
  })
  strap.box(link/2,0,0,link,.047,.048,steel)
  strap.cyl(link,0,0,.096,.096,.092,brass,12,0,half)
  strap.cyl(0,0,0,.054,.054,.093,brass,12,0,half)
  f.box(-1.042,cy,.461,.107,.179,.269,iron)
  const spindle=move(f,0,cy,.549,(p,t)=>p.position.x=gland(t))
  axle(spindle,-.439,0,0,.026,.878,brass)
  spindle.box(-.852,0,-.087,.069,.083,.211,steel)
  const gx=-1.061,gz=.245
  f.cyl(gx,1.564,gz,.109,.129,.191,iron,12)
  f.cyl(gx,1.926,gz,.025,.025,.629,steel,10)
  const governor=move(f,gx,2.192,gz,(p,t)=>p.rotation.y=angle(t)*2)
  for(const k of sides){
    governor.beam(0,0,0,k*.189,-.243,0,.029,iron)
    governor.beam(0,-.369,0,k*.132,-.17,0,.023,brass)
    governor.ball(k*.189,-.243,0,.078,.078,.078,brass)
  }
  for(const y of [0,-.369])governor.cyl(0,y,0,.053,.053,.082,brass,10)
  f.beam(gx,1.822,gz,-1.6,1.891,.254,.026,steel)
}

// Administrative and stock fittings are conjectural; no invented
// firm inscriptions or purchase records. Keep the dispatch package
// identical to those on the freight wagons.
function office(f){
  trestle(f,0,.31,2.316,1.223,.789,walnut)
  for(const k of sides){
    f.box(k*.863,.455,.332,.446,.62,1.026,walnut)
    for(let i=0;i<3;i++){
      const y=.252+.186*i
      f.box(k*.863,y,.858,.412,.158,.037,oak)
      f.cyl(k*.863,y,.901,.026,.026,.052,brass,8,0,half)
    }
    f.box(k*.177,.793,.417,.354,.008,.507,leather)
    f.box(k*.172,.812,.417,.337,.03,.486,wool)
    for(let i=0;i<9;i++)f.box(k*.177,.828,.265+i*.043,.268,.002,.003,steel)
    for(const a of [.084,.254,.262])f.box(k*a,.828,.427,.002,.002,.404,madder)
    // Keep the shelves deep enough to see the fore-edges past the
    // spines. The stock books stand in sets with the current work flat.
    const centre=k*1.89
    f.box(centre,1.028,-.894,.915,2.055,.31,walnut)
    for(const j of sides)f.box(centre+j*.438,1.028,-.55,.039,2.055,.38,walnut)
    for(let j=0;j<5;j++){
      const y=.117+.391*j
      f.box(centre,y,-.55,.839,.043,.38,oak)
      const base=y+.0215,flat=(j+k)%3===0
      let left=centre-.403
      for(let i=0;i<(flat?8:14);i++){
        const set=Math.floor(i/4)+j+(k+1),h=.281+.022*(set%3),w=.044+.006*(set%4)
        const u=left+w/2,c=[leather,indigo,madder,walnut][set%4],z=-.409-.013*(set%3)
        f.box(u,base+h/2,z-.126,w-.006,h-.006,.213,flax)
        for(const d of sides)f.box(u+d*(w/2-.002),base+h/2,z-.12,.004,h,.229,c)
        f.box(u,base+h/2,z-.01,w,h,.021,c)
        f.box(u,base+h*.72,z+.002,w-.009,.027,.003,set%2?brass:wool)
        for(const t of [.056,.877])f.box(u,base+h*t,z+.002,w,.004,.004,brass)
        left+=w+.001
      }
      if(flat)for(let i=0;i<4;i++){
        const u=centre+.239-.009*(i%2),v=base+i*.051
        f.box(u,v+.0255,-.546,.297,.051,.219,i%2?indigo:leather)
        f.box(u,v+.0255,-.436,.282,.04,.004,wool)
      }
    }
    f.box(centre,2.038,-.55,.932,.046,.41,oak)
  }
  f.cyl(.469,.818,.062,.048,.057,.058,iron,10)
  f.cyl(.469,.856,.062,.027,.028,.018,brass,10)
  f.beam(.469,.842,.062,.526,1.026,.002,.011,oak)
  trestle(f,0,-.714,.511,.458,.482)
  f.box(0,.796,-.929,.5,.59,.053,oak)
}

function stock(f){
  for(const k of sides){
    trestle(f,k*1.149,-.137,2.222,1.942,.248)
    for(let j=0;j<2;j++)for(let i=0;i<2;i++)
      blanketBale(f,k*1.149+(i-.5)*1.026,.269+.902*j,-.137,half)
  }
}

// The horizontal engine turns about Z. A 4:3 take-off brings the
// 45 rpm crank up to the 60 rpm overhead main. Steam runs parallel
// to that shaft on the cylinder side, with a branch at each engine.
function furnace(shop,room,layout){
  const boiler=layout.find(m=>m.id==='boiler')
  const engines=layout.filter(m=>m.id==='engine')
  for(const {x,z,yaw=0} of engines){
    const transfer=shop.frame(x+1.386,z+.038,yaw-half)
    beltDrive(transfer,shop.moving,0,1.194,0,.244,1,.183)
  }
  if(!room||!engines.length)return
  const mid=-room.depth/2
  const drive=shop.frame(engines[0].x+1.386,mid,-half)
  shaftLine(drive,shop.moving,room.depth-.82,engines.map(m=>m.z+.038-mid))
  if(!boiler)return
  const pipe=shop.frame(boiler.x-1.6,mid,-half)
  const begin=boiler.z-.37-mid,end=Math.max(...engines.map(m=>m.z))-.294-mid
  axle(pipe,(begin+end)/2,2.608,0,.084,end-begin,steel)
  for(let x=begin+.73;x<end;x+=2.45){
    axle(pipe,x,2.608,0,.112,.073,iron)
    pipe.box(x,2.76,0,.064,.238,.066,iron)
    pipe.box(x,2.859,0,.265,.045,.17,steel)
  }
  for(const x of [begin,...engines.map(m=>m.z-.294-mid)]){
    pipe.cyl(x,2.45,0,.078,.078,.316,steel,12)
    pipe.cyl(x,2.398,0,.116,.116,.041,brass,12)
    pipe.ball(x,2.608,0,.098,.098,.098,steel)
  }
}

// Inferred wall pit. A 48:12 spur pair reverses the five-rpm wheel,
// then the three-to-one open belt drives the sixty-rpm cross shaft.
function wheelDrive(shop,x){
  const f=shop.frame(x,0,0)
  for(const [y,r,n,ratio] of [[.08,.48,48,1],[.68,.12,12,-4]]){
    const gear=shop.moving(f,0,y,-.545,(p,t)=>p.rotation.z=t*millRace.radians*ratio)
    gear.cyl(0,0,0,r-.013,r-.013,.103,iron,16,0,half)
    for(let i=0;i<n;i++){
      const a=(i+(n===12?.5:0))*tau/n
      gear.box(r*Math.cos(a),r*Math.sin(a),0,.038,.027,.091,n===12?brass:elm,0,a)
    }
    for(let i=0;i<4;i++)gear.box(0,0,0,1.84*r,.039,.116,enamel,0,i*tau/8)
    f.cyl(0,y,-.52,.065,.065,1.12,steel,12,0,half)
    f.cyl(0,y,-1.068,.092,.092,.084,brass,12,0,half)
  }
  beltDrive(shop.frame(x,-.871,-half),shop.moving,0,.68,0,.366,-1,.122)
  f.box(0,.121,-.752,1.36,.241,.803,oak)
  f.box(0,.452,-1.027,.139,.718,.103,enamel)
  for(const k of sides){
    f.box(k*.636,.519,-1.125,.082,1.037,.083,iron)
    for(const y of [.53,1.014])f.box(k*.636,y,-.763,.041,.056,.732,iron)
  }
  for(const y of [.53,1.014])f.box(0,y,-1.125,1.337,.056,.041,iron)
}

// Shaft centres follow the parallel banks, with one cross-drive at
// the gable. Keep shafting above the cross aisles, off the floor.
function transmission(shop,room,rows,water){
  const end=room.width/2-.4,stair=stairCentre(room)
  const side=water?-12.75:stair<0?stair+2.07:-end+.469
  const zs=Array.from(rows.keys()).sort((a,b)=>a-b)
  if(zs.length>1){
    if(water)wheelDrive(shop,side)
    const high=water?-.871:zs.at(-1),mid=(zs[0]+high)/2
    const cross=shop.frame(side,mid,-half)
    shaftLine(cross,shop.moving,high-zs[0]+1.28,[...zs,high].map(z=>z-mid),-1)
  }
  for(const z of zs){
    const cut=room.levels>1&&z> -6.2
    const left=cut&&stair<0?stair+1.56:-end,right=cut&&stair>0?stair-1.56:end
    const mid=(left+right)/2,bank=shop.frame(mid,z,0)
    const pulleys=rows.get(z)
    if(zs.length>1){
      bevelPair(bank,shop.moving,side-mid,0)
      pulleys.push(side+.156)
    }
    shaftLine(bank,shop.moving,right-left,pulleys.map(x=>x-mid))
  }
}

export function blanketRoom(parent,layout,room){
  const shop=textileShop(parent),rows=new Map()
  for(const [i,{id,x,z,yaw=0}] of layout.entries()){
    if(!Object.hasOwn(machines,id))throw Error('Unknown blanket machine '+id)
    const f=shop.frame(x,z,yaw),{width}=blanketStations[id],{draw,start}=machines[id]
    f.driveDirection=Math.cos(yaw)<0?-1:1
    f.pulleys=[]
    // Six bales leave on the works trolley, five seconds apart.
    // Stop with the platen up until the next wagon is due.
    function progress(phase){
      const seconds=phase*120
      if(id==='folding'||id==='inspection')return tablePhase(seconds,i)
      if(id==='baling')return seconds<20||seconds>=110?(seconds%5)/5:-1
      return clamp((seconds-start)/7)
    }
    const move=(frame,a,y,b,fn)=>shop.moving(frame,a,y,b,(o,t,p)=>fn(o,t,progress(p)))
    draw(f,move)
    if(f.pulleys.length){
      if(!room)shaftLine(f,shop.moving,width,f.pulleys,f.driveDirection)
      else{
        if(!rows.has(z))rows.set(z,[])
        rows.get(z).push(...f.pulleys)
      }
    }
  }
  if(room&&rows.size)transmission(shop,room,rows,room===millRooms.main&&layout.some(m=>m.id==='fulling'))
  if(layout.some(m=>m.id==='engine'))furnace(shop,room,layout)
  const tick=shop.finish()
  if(!room)tick(0,0)
  return tick
}

export function blanketMachine(parent,id){
  return blanketRoom(parent,[{id,x:0,z:0}])
}
