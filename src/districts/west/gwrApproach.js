import {placed,retain} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {mitres,layFlag} from '../../survey/streetProfile.js'
import {stationDrive} from '../../survey/canalSurvey.js'
import {tree} from '../../landscape/trees.js'
import {angle,world} from '../../survey/southRoads.js'
import {railLevel} from '../../rail/line.js'
import {lamp} from '../central/pavement.js'

// Oxford c.1907. OS Jericho and Osney insets: dotted walks stop at the
// gates. Set both gate posts and foot gates off the cab circuit bend.
// POX0145291 (1945) retains the iron fence, standard and rising drive.
// The precise swing of the leaves and flag joints are inferred.
const pi=Math.PI,iron='#343d39',paint='#40554c',sand='#bcaa90',edge='#a79a85'
const timber='#69503c',brass='#b79960',sides=[-1,1]
const base=material('brick','#764538')
const gate=4,normals=mitres(stationDrive)
function margin(i,d){
  const [a,b]=stationDrive[i],[x,z]=normals[i]
  return [a+x*d,b+z*d]
}
export function standard(s,a,b){
  const f=placed(s.level(a,b),a,b,0,0)
  f.box(0,.015,0,.55,.24,.55,sand)
  f.cyl(0,.21,0,.179,.244,.21,iron,8)
  f.box(0,3.198,0,.94,.054,.053,iron)
  for(const k of sides)f.ball(k*.46,3.198,0,.052,.052,.052,brass)
  lamp([a,b],.133,paint)
}

// Oxford Archaeology's 2023 watching brief records spearheads at
// Becket Street and a Barlow rail reused as a gatepost.
export function paling(s,line,h=1.31,spears=false){
  for(let j=1;j<line.length;j++){
    const [a,b]=line[j-1],[A,B]=line[j],w=Math.hypot(A-a,B-b)
    const f=placed(s,(a+A)/2,(b+B)/2,Math.atan2(b-B,A-a),0)
    f.block(0,0,w,.19,false)
    f.box(0,-.09,0,w,.49,.28,base)
    f.box(0,.166,0,w,.092,.328,edge)
    const run=retain(f,'gwr-boundary')
    const n=Math.ceil(w/(spears?.195:.253))
    for(let i=0;i<n;i++){
      const x=w*(i/n-.5),post=i%4?f:run
      post.box(x,h/2+.066,0,i%10?.035:.072,h-.165,.046,iron)
      if(spears)run.cyl(x,h+.045,0,.006,.069,.176,iron,4)
    }
    for(const y of [.359,h-.188])run.box(0,y,0,w+.035,.047,.073,paint)
  }
}

function gatepost(g,x,railPost){
  const post=placed(g,x,0,0,0)
  post.block(0,0,.24,.29,false)
  if(railPost){
    post.box(0,1.065,0,.091,2.29,.107,iron)
    for(const k of sides){
      post.box(k*.075,1.065,-.065,.145,2.29,.034,iron,k*.614)
      post.box(k*.156,1.065,-.103,.079,2.29,.037,iron)
    }
  }else{
    post.box(0,1.012,0,.203,2.222,.203,paint)
    for(const y of [.13,1.83,2.067])post.box(0,y,0,.259,.096,.259,iron)
    post.cyl(0,2.176,0,.09,.171,.167,iron,4,0,0,pi/4)
    post.ball(0,2.306,0,.092,.113,.092,brass)
  }
}

export function gateway(s,from,to,kind='drive'){
  const barlow=kind==='weighbridge'
  const [a,b]=from,[A,B]=to,w=Math.hypot(b-B,a-A)
  const frame=placed(s.level((a+A)/2,(b+B)/2),(a+A)/2,(b+B)/2,Math.atan2(b-B,A-a),0)
  for(const k of sides){
    gatepost(frame,k*w/2,barlow)
    const l=w*.487
    // Throw the dock leaves right back against the fence. A
    // quarter-turn alone would put the toe over the siding.
    const swing=kind==='dock'?-k*(pi/2-.053):barlow?(k<0?-.638:-.332):k*.064
    const leaf=retain(placed(frame,k*w/2,-.147,swing,0),'gwr-gate')
    leaf.block(0,-l/2,.137,l,false)
    for(const j of [0,1])leaf.box(0,.964,-j*l,.11,1.64,.111,paint)
    for(const y of [.266,1.47]){
      leaf.box(0,y,-l/2,.103,.137,l,paint)
      leaf.cyl(0,y,-.005,.086,.086,.165,iron,8)
      leaf.box(k*.062,y,-.353,.034,.077,.654,iron)
    }
    leaf.beam(0,.29,-.047,0,1.47,-l,.079,paint)
    const n=Math.ceil(l/.188)
    for(let j=1;j<n;j++){
      leaf.box(0,.964,-l*j/n,.043,1.424,.037,iron)
      leaf.cyl(0,1.73,-l*j/n,.006,.058,.165,iron,4)
    }
    leaf.cyl(0,.126,-l+.164,.126,.126,.055,iron,10,pi/2)
  }
}

function walk(s,i,k){
  const [x,z]=margin(i,k*3.9),[X,Z]=margin(i-1,k*3.9),yaw=Math.atan2(z-Z,X-x)
  const f=placed(s,(x+X)/2,(z+Z)/2,yaw,0),l=Math.hypot(X-x,Z-z),n=Math.ceil(l/1.42)
  for(let j=0;j<n;j++)
    f.box(l*((j+.5)/n-.5),-.031,0,l/n-.011,.21,1.68,j%3?'#b5a893':'#afa28e')
  layFlag(...world((x+X)/2,(z+Z)/2),yaw-angle,l,1.68,k,stationDrive)
}

// Planked strip under the brackets in Taunt CC73/636 (POX0089686).
// The four risers and width of boards are deductions from the levels.
const booking=143.5,walkTop=.13,tread=.354,landing=.82,rise=(.77-walkTop)/4
const front=k=>k>0?22.4:19.1
export function bookingHeight(u,v){
  const x=Math.abs(u)-front(Math.sign(u)),d=Math.abs(v-booking)
  if(Math.abs(u)<14.55||v<109||v>174||x>2.71)return
  if(d<2.25&&x<landing+3*tread)
    return railLevel+.77-rise*Math.max(0,1+Math.floor((x-landing)/tread))
  if(x>=0)return railLevel+walkTop
}
function boardwalk(p,k){
  const f=placed(p,k*front(k),booking,k*pi/2,0)
  const l=65,mid=k*2
  f.box(mid,-.051,1.348,l,.277,2.696,timber)
  for(let i=0;i<15;i++)f.box(mid,.108,.09+i*.18,l,.044,.173,i%3?'#876948':'#7c6044')
  f.box(mid,.012,2.69,l,.239,.074,'#563f32')
  for(let i=0;i<4;i++){
    const depth=i?tread:landing,z=i?landing+(i-.5)*tread:landing/2
    const top=.77-rise*i
    f.box(0,top/2,z,4.5,top-.047,depth,sand)
    f.box(0,top-.038,z+.014,4.54,.076,depth+.029,'#d1c2a4')
  }
}
function cabCourt(s,p){
  const apron=placed(s,...p.survey(0,0),Math.atan(.196),0)
  // Leave the turning head north of the last cab. Horses and cabs
  // belong to the traffic service, 5.8 m east of the drive.
  apron.box(30.93,-.05,151.5,17.07,.153,114,'#ab977f')
  apron.box(-27.97,-.05,154,17.8,.15,108,'#a89378')
  for(const k of sides)boardwalk(p,k)
  for(const i of [123,158,187]){
    standard(s,...p.survey(39.4,i))
    standard(s,...p.survey(-34.24,i-2))
  }
  apron.box(37.28,.007,154,3.06,.086,42,'#766c61')
  for(const k of sides){
    apron.box(37.28+k*1.56,.027,154,.125,.07,42,edge)
    for(let j=0;j<3;j++){
      const g=placed(apron,37.28+k*1.56,137+17*j,0,0)
      g.box(0,.068,0,.251,.03,.605,iron)
      for(let i=-2;i<=2;i++)g.box(0,.089,i*.106,.236,.019,.042,edge)
    }
  }
  const f=placed(p,39.3,145,-pi/2,0)
  for(const x of [-1.53,1.53])f.box(x,.87,0,.119,1.99,.112,paint)
  f.box(0,1.587,0,3.31,.51,.107,paint)
  f.sign('CAB  STAND',0,1.587,.069,3.13,.413,paint,'#efe4c8')
  paling(s,[p.survey(40.25,97),p.survey(40.25,172),p.survey(40.1,194),[-491,201]])
  // Cripley Road approach to the Down side and mapped horse trough.
  const drive=[[-584,240],[-580,214],[-577,193],[-576,160],[-577,130]]
  for(let i=1;i<drive.length;i++){
    const [a,b]=drive[i-1],[A,B]=drive[i]
    s.box((a+A)/2,-.05,(b+B)/2,Math.hypot(A-a,B-b)+1,.16,8.6,'#a79276',Math.atan2(b-B,A-a))
  }
  const tub=placed(s.level(-581.2,234.6),-581.2,234.6,.21,0)
  tub.block(0,0,.89,3.35,false)
  for(const k of sides){
    tub.box(0,.339,1.02*k,.71,.729,.5,edge)
    tub.box(.395*k,.871,0,.129,.549,3.28,sand)
    tub.box(0,.871,k*1.57,.723,.549,.149,sand)
  }
  tub.box(0,.719,0,.721,.216,3.11,'#596562')
}

export function approach(s,p){
  cabCourt(s,p)
  // Finish the flags against the forecourt, clear of the turning head.
  for(let i=2;i<=9;i++)for(const k of sides)walk(s,i,k)
  gateway(s,margin(gate,-2.94),margin(gate,2.94))
  const west=margin(gate,-5.16),east=margin(gate,5.16)
  for(const [a,b] of [west,east])standard(s,a,b)
  paling(s,[[-505.2,208],west,[-484.8,232],[-475.8,238.16],[-480.12,239],[-507.72,239.84]])
  paling(s,[east,[-477,220],[-468,224],[-460,226],[-453,227]])
  for(const [a,b,h] of [[-502,220,9],[-497,232,10],[-488,234.4,7],[-504.7,235,7],
    [-565,210,9],[-567,219,9],[-557,229,11],[-546,236,8],[-563,232,10]])
    tree(s,a,b,h,1897)
  paling(s,[[-554,203],[-573,205],[-574,225],[-569,236],[-562,240],[-545,241]])
  standard(s,-473.5,239.62)
  standard(s,-583,229)
}
