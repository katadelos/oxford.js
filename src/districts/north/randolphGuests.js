// 1908, first floor east of the well. The 1910 tariff quoted in The
// Oslerian 14:3 p.7 describes accommodation including private suites.
// Taunt POX0104924 gives the lights, not the bedroom plan. The passage,
// use of each bay, decoration and all movable fittings are conjectural.
import {placed,retain} from '../../core/placement.js'
import {panels} from '../../core/facade.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {loft,revolve,samples} from '../../architecture/geometry/surfaces.js'
import {panel} from '../../architecture/craft/oak.js'
import {picture,writingDesk,halfCurtain} from '../../architecture/sittingRoom.js'
import {plasterCeiling} from '../../architecture/ornament/relief.js'
import {bedrooms,guestPassage} from '../../survey/randolph.js'
import {first,second,recess} from './randolphFabric.js'
import {curtains,pendant,carpet,luggage} from './randolphRooms.js'
import {turned,pipe,edge,silver,brass,old,nut,elm,ebony,black} from './lambCabinet.js'

const linen=material('paint','#f9f2dc'),porcelain=material('paint','#eae9df')
const blue=material('paint','#39567c'),paper=material('render','#dfcba9')
const height=second-first-.226,front=-recess-.35,rear=guestPassage.wall+.08
const {centre:passage,width,door}=guestPassage

// The return on the side of the counterpane follows the mattress over
// the edge. The two narrow woven stripes turn down the same folds.
function bedstead(f,w,colour){
  const r=w/2,n=w>1.3?2:1
  for(const k of sides){
    const h=k<0?1.286:.959,end=face(f,0,k*1.023)
    for(const j of sides){
      const x=j*r
      turned(end,x,0,0,black,[[.04,.029],[.092,.038],[.121,.028],[h,.028]])
      turned(end,x,0,0,old,[[0,.022],[.022,.027],[.055,.027],[.063,.033],[.081,.033]])
      for(const y of [.372,.735,h])turned(end,x,y,0,brass,
        [[-.042,.028],[-.029,.039],[-.017,.034],[.021,.034],[.028,.04],[.039,.028]])
      end.ball(x,h+.087,0,.061,.061,.061,brass)
      end.ball(x,h+.147,0,.017,.018,.017,old)
    }
    end.cyl(0,.73,0,.014,.014,w,brass,12,pi/2)
    const crest=u=>h-.054+.112*Math.cos(pi*u/2)
    pipe(end,samples(22,t=>[(2*t-1)*r,crest(2*t-1),0]),.018,brass,[0,0,1])
    const m=n+2
    for(let i=1-m;i<m;i++){
      const x=r*i/m,y=crest(i/m)
      turned(end,x,0,0,black,[[.73,.011],[y,.011]],10)
      turned(end,x,(.73+y)/2,0,brass,[[-.043,.014],[-.032,.022],[0,.016],[.031,.023],[.042,.014]])
    }
    f.box(k*r,.39,0,.049,.073,2.046,black)
  }
  f.box(0,.482,0,w-.017,.182,1.98,linen)
  // Round the stitched feather pillows towards their double seam.
  for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*.69,soft=t=>Math.sign(t)*Math.abs(t)**.44
    const rings=[[.57,.79],[.618,.97],[.64,1],[.69,.91],[.742,.56],[.751,.26]].map(([y,r])=>
      samples(36,t=>[x+.343*r*soft(Math.sin(2*pi*t)),y,-.734+.228*r*soft(Math.cos(2*pi*t))],true))
    loft(f,reliefColour(linen),rings,{range:95,caps:true})
    pipe(f,[...rings[2],rings[2][0]],.005,porcelain)
  }
  const fold=(z,dy=0)=>{
    const wave=Math.cos(z*pi*6)
    const side=k=>[[r+.052+.012*wave,.27+.009*wave],[r+.039,.531],[r+.014,.573],[r-.019,.601]]
      .map(([x,y])=>[k*x,y+dy,z])
    return [...side(-1),...samples(40,t=>[(t*2-1)*(r-.061),.608+dy+
      .018*Math.sin(pi*t)+.004*Math.cos(20*pi*t)+.003*wave,z]),...side(1).reverse()]
  }
  loft(f,reliefColour(colour),samples(26,t=>fold(-.513+1.499*t)),{closed:false,range:95})
  for(const [z,d] of [[-.576,.198],[.763,.018],[.809,.046],[.879,.018]])
    loft(f,reliefColour(linen),samples(4,t=>fold(z+t*d,.009+.008*Math.sin(pi*t))),{closed:false,range:95})
  f.box(0,.489,.976,w-.006,.204,.067,colour)
}

function cabinet(f,w,h,d){
  for(const k of sides){
    for(const j of sides)turned(f,k*(w/2-.05),0,j*(d/2-.046),nut,
      [[0,.023],[.028,.031],[.091,.027],[.14,.043],[.172,.031],[h-.045,.034]])
    const x=k*w/4
    f.box(x,h-.135,d/2-.009,w/2-.024,.124,.024,elm)
    f.ball(x,h-.131,d/2+.024,.022,.022,.026,brass)
  }
  f.box(0,h-.134,-.016,w-.032,.154,d-.03,nut)
  f.box(0,h-.025,0,w,.05,d,nut)
  edge(f,0,h-.048,d/2,w)
}

function bedside(f){
  cabinet(f,.386,.659,.408)
  turned(f,0,.66,0,brass,[[0,.097],[.021,.098],[.035,.068],[.053,.049],[.079,.024],
    [.182,.016],[.193,.041],[.227,.038],[.237,.079],[.253,.081]])
  f.ball(0,1.009,0,.113,.123,.113,{gas:'#ffebc7',burner:3})
  pipe(f,[[.068,.9,0],[.08,.82,0],[.08,.765,0]],.003,old,[0,0,1])
  f.ball(.08,.759,0,.009,.015,.009,brass)
}

// Marble slab and splashback, matching blue fillets on the ewer and
// the inside and outside of the basin. Leave the well of the bowl open.
function washstand(f){
  const marble=material('ashlar','#dbcfc2')
  cabinet(f,1.153,.752,.52)
  f.box(0,.775,0,1.174,.046,.541,marble)
  f.box(0,.932,-.246,1.144,.278,.041,marble)
  silver(f,0,1.604,-.212,.77,.974)
  for(const k of sides){
    turned(f,k*.425,1.057,-.202,nut,[[0,.038],[.021,.043],[.052,.023],
      [.95,.025],[.991,.038],[1.028,.034],[1.082,.018]])
    f.ball(k*.425,2.164,-.202,.041,.045,.041,elm)
  }
  turned(f,-.067,.798,.015,porcelain,[[0,.116],[.015,.118],[.021,.107],[.066,.173],[.112,.203],
    [.14,.223],[.148,.224],[.153,.211],[.143,.199],[.086,.17],[.03,.098]],36)
  const band=(p,x,z,y,r)=>revolve(p,reliefColour(blue,'glaze'),[[y-.003,r-.003],[y,r],[y+.003,r]],
    {x,z,steps:36})
  for(const [y,r] of [[.918,.213],[.941,.226],[.95,.219]])band(f,-.067,.015,y,r)
  const jug=placed(f,.357,-.019,0,.798)
  turned(jug,0,0,0,porcelain,[[0,.079],[.017,.082],[.028,.063],[.072,.103],[.135,.115],
    [.175,.11],[.245,.058],[.298,.063],[.334,.088],[.337,.076],[.271,.05]],24)
  for(const [y,r] of [[.13,.116],[.149,.116],[.302,.068],[.318,.079]])band(jug,0,0,y,r)
  pipe(jug,[[.046,.282,0],[.096,.3,0],[.145,.269,0],[.155,.203,0],[.105,.141,0]],.013,porcelain,[0,0,1])
  for(let j=0;j<3;j++)f.box(-.426,.826+.053*j,.038,.229,.051,.349,linen)
  f.box(-.43,.969,.036,.221,.012,.018,blue)
}

function jambs(f){
  const top=2.314
  for(const k of sides){
    f.box(k*(door/2+.053),top/2,0,.106,top,.243,nut)
    for(const j of sides)f.box(k*(door/2+.022),top/2,j*.128,.033,top,.033,elm)
    edge(face(f,0,k*.123,k<0?pi:0),0,top+.116,0,door+.293)
  }
  f.box(0,top+.06,0,door+.222,.12,.246,nut)
  f.box(0,.008,0,door,.016,.183,brass)
}

function bedroom(p,{left,right,door:x,side,window,bed,size}){
  const f=retain(p,'randolph/bedroom'),single=side>0
  const w=right-left,u=(left+right)/2,z=(front+rear)/2,d=front-rear
  const colour=single?'#4b6764':'#883740'
  const slot={left:x-u-door/2,right:x-u+door/2,bottom:0,head:2.314}
  panels(w,0,height,[slot],(a,y,b,h)=>f.box(u+a,y,guestPassage.wall,b,h,.16,paper))
  // Cut the chair rail, baseboard and wall to the same architrave.
  for(const [a,b] of [[left,x-door/2-.106],[x+door/2+.106,right]]){
    for(const k of sides){
      f.box((a+b)/2,.091,guestPassage.wall+k*.099,b-a,.182,.038,nut)
      f.box((a+b)/2,.965,guestPassage.wall+k*.103,b-a,.047,.047,elm)
    }
  }
  jambs(face(f,x,guestPassage.wall))
  const leaf=face(f,x+side*(door/2-.044),rear+door/2,side*pi/2)
  for(const k of sides){
    const frame=face(leaf,0,k*.005,k<0?pi:0)
    for(const j of sides)for(const [y,h] of [[.018,.92],[.938,1.368]]){
      panel(placed(frame,j*.266,0,0,y),{width:.532,height:h,colour:nut})
    }
    frame.box(-k*side*.445,1.021,.05,.069,.206,.028,old)
    frame.ball(-k*side*.445,1.065,.097,.04,.04,.052,brass)
    frame.box(-k*side*.445,.975,.066,.008,.024,.005,black)
  }
  for(const y of [.223,1.078,2.103])leaf.cyl(side*.528,y,.047,.015,.015,.132,brass,12)
  // Low sill set behind the outer pair of pointed heads.
  panels(w,0,height,[{left:window-u-.9635,right:window-u+.9635,bottom:.272,head:3.151}],
    (a,y,b,h)=>f.box(u+a,y,front+.095,b,h,.19,paper))
  for(const k of [-1,0,1])f.box(window+k*.907,1.713,front+.078,.136,2.881,.218,linen)
  f.box(window,.266,front+.048,2.06,.049,.364,elm)
  const cloth=face(f,0,-recess)
  halfCurtain(face(cloth,0,-.228),window,.32,1.698,.819)
  curtains(cloth,window,3.329,1.241,colour)
  for(const k of sides){
    const wall=face(f,k>0?left:right,z,k*pi/2)
    wall.box(0,.092,.021,d,.184,.042,nut)
    wall.box(0,3.02,.031,d,.049,.062,elm)
    wall.box(0,height-.074,.068,d,.148,.136,linen)
    if(k===side)picture(wall,side*1.111,1.94,.01,single?2:1,1.209,3.02)
    else if(!single)picture(wall,.287,1.968,.01,3,1.087,3.02)
  }
  f.box(u,3.02,rear+.028,w,.049,.056,elm)
  f.box(u,height-.074,rear+.068,w,.148,.136,linen)
  f.box(u,height-.074,front-.068,w,.148,.136,linen)
  plasterCeiling(face(f,u,z),{width:w,depth:d,y:height,rose:.687})
  pendant(f,u,z,height,2.685,3)
  carpet(f,u,z,w-.417,d-.432,single?0:1)
  bedstead(face(f,bed,-6.751),size,colour)
  bedside(face(f,bed+side*(size/2+.244),-7.592))
  washstand(face(f,single?left+.317:right-.317,-4.62,side*pi/2))
  if(single){
    const pegs=face(f,right,-5.25,-pi/2)
    pegs.box(0,1.543,.031,.945,.137,.064,nut)
    for(let i=-1;i<=1;i++){
      const u=i*.302
      pipe(pegs,[[u,1.551,.06],[u,1.518,.137],[u,1.557,.166]],.011,brass,[1,0,0])
      pegs.ball(u,1.561,.166,.021,.021,.021,brass)
    }
    luggage(face(f,right-.308,-5.25,-pi/2),.891,.49,.49,'#886038')
  }else{
    // Box in the foot of the arch order where it returns into this room.
    f.box(right-.056,1.531,rear+.062,.113,3.062,.124,nut)
    writingDesk(f,-5.34,-3.784,pi)
    const stand=face(f,left+.267,-5.96,pi/2)
    for(const k of sides){
      stand.beam(k*.349,.023,-.187,k*.349,.486,.187,.034,nut)
      stand.beam(k*.349,.023,.187,k*.349,.486,-.187,.034,nut)
      stand.box(0,.47,k*.187,.827,.042,.041,elm)
      for(const j of sides)stand.box(k*(j>0?.29:.105),.496,0,.067,.014,.414,ebony)
    }
  }
}

export function guestRooms(f){
  const left=bedrooms[0].left,right=bedrooms[1].right,u=(left+right)/2,w=right-left
  f.box(u,.001,(front+passage-width/2)/2,w,.002,front-passage+width/2,material('floorboard','#8d5e3a'))
  f.box(left-.08,height/2,(front+passage-width/2)/2,.16,height,front-passage+width/2,paper)
  f.box(u,height/2,passage-width/2-.98,w,height,1.96,paper)
  f.box((bedrooms[0].right+bedrooms[1].left)/2,height/2,(front+guestPassage.wall)/2,.16,height,front-guestPassage.wall,paper)
  for(const room of bedrooms)bedroom(f,room)
  // Linen press opposite the doors. One open bay with folded sheets.
  const wall=face(f,u,passage-width/2)
  wall.box(0,.093,.025,w,.186,.052,nut)
  wall.box(0,.961,.034,w,.067,.069,elm)
  wall.box(0,2.816,.034,w,.052,.068,nut)
  f.box(u,height-.031,passage,w,.061,width,linen)
  const press=face(wall,-2.792,0)
  for(const k of sides){
    press.box(k*.588,1.063,.116,.052,2.126,.238,nut)
    if(k<0)panel(face(press,-.29,.227),{width:.591,height:2.094,colour:elm})
  }
  for(let i=0;i<=5;i++){
    press.box(0,.056+i*.411,.117,1.182,.042,.236,nut)
    if(i<5)for(let j=0;j<4-i%3;j++)press.box(.269,.113+i*.411+j*.071,.132,.477,.069,.216,linen)
  }
  press.ball(-.036,1.071,.297,.034,.034,.034,brass)
  for(const k of sides){
    picture(wall,.61+k*1.44,1.811,.013,k+1,1.018,2.816)
    pendant(f,u+k*1.906,passage,height-.059,2.508,3)
  }
  carpet(f,u,passage,w-.051,1.101,0)
}
