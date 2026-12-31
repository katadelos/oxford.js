import {frontage,iron} from '../../union/streetFabric.js'
import {groundLevel,gradedSill,face,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {spray} from '../../architecture/beddingPlants.js'
import {pavedWalk} from '../../survey/pavedApron.js'
import {ivy} from '../../landscape/shoots.js'
import {parcel,path,gravel} from '../../landscape/cover.js'
import {shrub,standard} from '../../landscape/trees.js'
import {retain} from '../../core/placement.js'

const worn={...gravel,colour:'#aa9673',priority:25}
const soil={...gravel,colour:'#674f36',priority:31}
const stock=[material('brick','#894c36'),material('brick','#a76544'),material('brick','#91563f')]
const timber=material('wood','#575443'),wash=material('paint','#3f5045')

// The narrow access on the city plate runs in at the tail of the
// grocer's shop. The door is inferred from the mouth, between the
// shop return and the existing hinge pier of the club (innNorth).
// Take the hinge centres from its two pintles. Swing the heavy leaf
// in over the yard, with the brace rising away from the bottom hinge.
function carriageGate(s){
  const hinge=[122.389,161.664]
  const f=frontage(s,hinge,[125.491,160.836]),w=f.w
  const g=retain(face(f,-w/2,0),'carriage-gate')
  const b=gradedSill(f,0,w,.113),h=1.646,cap=b+h
  const n=18,span=(w-.095)/n
  for(let i=0;i<n;i++){
    const x=.086+(i+.5)*span
    g.box(x,b+h/2,-.033,span-.004,h,.044,wash)
    g.box(x+span/2-.009,b+h/2,-.047,.016,h,.021,timber)
  }
  for(const x of [.144,w-.072])g.box(x,b+h/2,.035,.127,h,.088,timber)
  for(const y of [b+.132,b+.881,cap-.146]){
    g.box(w/2+.033,y,.038,w-.163,.145,.09,timber)
    for(let j=0;j<n;j++)g.cyl(.086+(j+.5)*span,y,-.057,.009,.009,.008,iron,8,0,pi/2)
  }
  g.beam(.17,b+.201,.043,w/2,b+.81,.043,.099,timber)
  g.beam(w/2,b+.958,.043,w-.158,cap-.227,.043,.099,timber)
  g.box(w/2+.033,cap+.017,.013,w-.057,.056,.17,timber,0,0,.109)
  for(const y of [.265,1.553]){
    g.cyl(0,y,0,.042,.042,.12,iron,14)
    g.box(.591,y,-.064,1.176,.072,.02,iron)
    g.box(.062,y,-.028,.143,.072,.076,iron)
    for(const x of [.139,.383,.915,1.139])g.cyl(x,y,-.079,.017,.017,.018,iron,8,0,pi/2)
  }
  g.box(w-.061,.954,-.071,.102,.351,.023,iron)
  g.cyl(w-.067,.918,-.128,.028,.028,.164,iron,10)
  g.box(w-.067,.984,-.088,.033,.028,.088,iron)
  g.box(w-.067,.852,-.088,.033,.028,.088,iron)
  g.obstacle(w/2,0,w,.171)
  pavedWalk(s,[120.335,159.267],[122.19,161.47],1.021,.071)
  // The back of the same wall faces into the court. Stop the shoots
  // below its coping and keep the hinge clear.
  ivy(frontage(s,[124.91,167.05],[122.49,161.88]),
    [[-.32,.724,.163,.937,.748],[-1.087,1.184,.168,1.11,.438],[.413,1.321,.171,.589,.302]])
}

// The beds butt against the blind returns of the workshops, never
// across the working doors. Bed materials, species and positions are
// conjectural. A single line of bricks set on edge, then two returns,
// holds the soil against the wall, with separate grades for each brick.
function border(s,f,x,w,d,{climb=0,bloom=false,bush=0}={}){
  const g=retain(face(f,x,0),'bed-edge'),a=w/2
  parcel([[-a,0],[a,0],[a,d],[-a,d]].map(p=>g.survey(...p)),soil)
  const n=Math.round(w/.226),m=Math.round((d-.077)/.226)
  function edge(u,z,l,turn,i){
    const y=groundLevel(g,u,z)
    g.box(u,y+.043,z,l-.007,.167,.079,stock[i%3],turn)
    g.box(u,y+.126,z,l-.013,.009,.067,'#aa7958',turn)
  }
  for(let i=0;i<n;i++)edge((i+.5)*w/n-a,d-.039,w/n,0,i)
  const l=(d-.079)/m
  for(const k of sides)for(let j=0;j<m;j++)edge(k*(a-.039),(j+.5)*l,l,pi/2,j)
  const sections=Math.ceil(w/.72)
  for(let i=0;i<sections;i++){
    const u=(i+.5)*w/sections-a,y=groundLevel(g,u,d/2)
    g.box(u*(1-.126/w),y-.006,(d-.066)/2,(w-.12)/sections,.154,d-.066,'#52432c')
    if(bloom)for(let j=0;j<3;j++){
      const v=u+.125*(j-1),z=d*(.386+.073*((i+j)%3))
      spray(g,v,y+.067,z,i*3+j,['#b88674','#e1c383','#b54f39','#d3b39c'][(i+j)%4])
    }
    if(bush){
      const h=bush*[.763,1,.891,.931][i%4]
      shrub(s,...g.survey(u,d*(.421+.062*(i%3))),h)
    }
  }
  if(climb){
    const left=-a*.474,r=a*.369
    ivy(g,[[left,climb*.42,.061,.282,climb*.415],[left+.155,climb*.692,.029,.484,climb*.298],
      [.041,climb*.42,.048,w*.359,.467],[r,climb*.322,.038,.385,climb*.309],
      [r+.173,climb*.56,.034,.518,climb*.163],[-.19,.412,.067,w*.45,.359]])
  }
}

// The old workshop wall opposite Curtis carries high lights; keep ivy
// between their axes. At the florist's there is only room for the
// shoots, whereas the sheltered court opposite Twining takes a holly.
export function workshopMargin(s,f,a){
  if(a===137.1){
    border(s,f,-6.43,4.77,.609,{bush:.81,bloom:true})
    border(s,f,6.717,4.631,.671,{bush:.893})
    border(s,f,1.991,2.884,.503,{bloom:true})
    for(const x of [-6.426,-3.202,3.214,6.432])
      ivy(f,[[x,1.354,.047,.472,1.323],[x-.091,2.533,.026,.343,.845],
        [x+.621,1.19,.038,.714,.422],[x-.584,.609,.051,.702,.414]])
  }
  if(a===189.78)ivy(f,[[-.462,1.741,.043,.659,1.653],[.241,.818,.05,1.976,.638],
    [-.241,3.497,.03,.428,1.219],[1.488,1.377,.036,.538,1.021]])
  if(a===196.44)border(s,f,.665,4.131,.463,{climb:3.421,bloom:true})
  if(a===186.22)border(s,f,-.165,2.733,.51,{climb:3.613,bloom:true})
  if(a===221)border(s,f,-1.394,3.026,.412,{climb:3.761})
  if(a===233.67)border(s,f,-.19,3.871,.519,{climb:4.178,bush:.551})
  if(a===182.84)ivy(f,[[.629,1.509,.047,.552,1.485],[.291,1.83,.029,.653,.624]])
}

export function shopCourts(s){
  carriageGate(s)
  const club=frontage(s,[138.364,161.749],[124.91,167.05])
  border(s,club,1.225,8.343,1.289,{climb:4.631,bloom:true,bush:1.16})
  standard(s,...club.survey(.554,.864),3.779,'holly',{spread:.696})
  const gable=frontage(s,[135.89,158.68],[137.1,161.97])
  border(s,gable,0,3.345,.616,{climb:3.577,bush:.968})
  const workshop=frontage(s,[174.87,153.52],[173.51,150.01])
  border(s,workshop,0,3.296,.522,{climb:3.673,bloom:true})
  const chapel=frontage(s,[196.44,146.67],[207.78,145.11])
  border(s,chapel,2.447,4.498,.43,{bloom:true})
  ivy(chapel,[[3.86,1.539,.041,.531,1.402],[3.563,3.479,.035,.463,1.072],
    [2.724,3.197,.049,.943,.501],[2.374,.622,.069,1.457,.518]])
  const carriers=frontage(s,[217.31,140.81],[218.32,143.67])
  border(s,carriers,0,2.636,.471,{climb:3.364,bloom:true})
  const back=frontage(s,[218.32,143.67],[230.44,139.37])
  border(s,back,2.661,4.417,.612,{bloom:true,bush:.822})
  ivy(back,[[3.073,1.428,.043,.377,1.286],[2.737,2.194,.024,.265,.396],
    [1.822,.521,.049,.993,.374]])
  // A strip of beaten gravel widens for handcarts at the gate. Keep
  // the two changes of bearing on the drive and fan to the paved sills.
  const drive=[[120.337,160.868],[121.28,160.53],[126.68,159.93],[132.53,157.26],
    [136.1,155.5],[139,154.14],[145,152.56],[150.17,151.02],[154.32,150.319]]
  path(drive,2.034,worn,'cart')
  path([[126.68,159.93],[126.824,158.311],[126.633,157.547]],1.37,worn)
  path([[134.46,156.27],[134.113,154.414],[133.917,152.984]],1.109,worn)
  for(const x of [144.462,146.783])path([[x,152.844-.24*(x-144.462)],[x-.427,150.952-.214*(x-144.462)]],1.037,worn)
  path([[210.342,141.431],[213.33,141.121],[215.958,142.59],
    [217.105,145.831],[221.284,145.31],[223.31,147.715]],1.413,worn,'cart')
  path([[186.66,142.39],[188.22,141.393],[189.69,140.995],[191,140.7],[195.04,139.73],[201,138.7],[205.657,137.851]],1.082,worn)
  path([[218.682,129.821],[219.61,129.63],[226,127.67],[230.65,126.21],[237.72,123.16]],1.048,worn)
}
