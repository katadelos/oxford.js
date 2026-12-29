import {placed,retain} from '../core/placement.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {archPath,section} from '../architecture/profiles.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {revolve,samples,sweep} from '../architecture/geometry/surfaces.js'
import {course} from '../architecture/geometry/moulding.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {clearPane} from '../architecture/plateGlass.js'
import {leaf,bed,shaft,archOrder,dogtooth,spandrels,red,bath,pale,slate,lead} from './woodward.js'

const oak=material('wood','#573321'),dark=material('wood','#38241b'),brass=material('brass','#ac824b')
const iron=material('iron','#2f3838'),lime=material('render','#ddc8a4')
const sash=material('paint','#eadcbe'),yellow=material('brick','#a8704f')
const pi=Math.PI,D=[-1,1]

// Alexander Munro, King Arthur and the Knights at the Round Table, c.1858.
// Oxford Union Library archive photograph via Victorian Web, sculpture/munro/16.
// A shallow interpretation. The table's curved rim passes in front of
// the seated figures, leaving the two kneeling knights on our side.
function roundTable(f){
  const stone=material('ashlar','#c3ac88')
  const p=retain(placed(f,0,.061,0,2.86),'munro')
  for(const d of D){
    p.beam(d*.165,.09,.033,d*.165,.86,.033,.051,bath)
    p.box(0,.881,.041,.427,.047,.065,pale)
    p.box(d*.124,.935,.039,.238,.132,.051,stone,0,-d*.49)
  }
  function figure(x,y,size,king=false){
    const g=placed(p,x,.019,0,0)
    const z=king?.093:.041
    g.ball(0,y-size*.039,z,size*.05,size*.062,size*.04,stone)
    g.ball(0,y-size*.037,z+.02,size*.043,size*.048,size*.034,pale)
    g.ball(0,y-size*.052,z+.049,.009,.014,.01,bath)
    g.ball(0,y-.178*size,z,.093*size,.108*size,.057*size,bath)
    g.cyl(0,y-.257*size,z,.061*size,.09*size,.194*size,bath,8)
    for(const d of D){
      g.beam(.069*size*d,y-.121*size,z,.084*size*d,y-size*.227,z+.046,.044*size,stone)
      g.beam(.084*size*d,y-.227*size,z+.046,.043*d,y-.264*size,z+.083,.032*size,pale)
      g.ball(.043*d,y-.264*size,z+.083,.021,.02,.016,pale)
      if(king)g.beam(.039*d,y-.01,z+.021,.054*d,y+.042,z+.022,.018,pale)
    }
    if(king)g.box(0,y-.003,z+.03,.083,.024,.06,pale)
  }
  figure(0,.738,1.21,true)
  for(const d of D){
    for(let j=1;j<5;j++)figure(d*j*.121,.706-.066*j,.89)
    figure(d*.548,.407,1.047)
    p.ball(d*.572,.095,.091,.143,.082,.092,stone)
    for(let j=0;j<4;j++)p.beam(d*.531,.269,.113,d*(.479+.065*j),.04,.139,.031,bath)
  }
  p.ball(0,.225,.125,.435,.093,.097,stone)
  for(const y of [.198,.239])
    sweep(p,pale,samples(16,t=>[.442*Math.cos(pi*t),y-.07*Math.sin(pi*t),.131+.109*Math.sin(pi*t)]),
      [[-.012,-.012],[.012,-.012],[.012,.012],[-.012,.012]],{closed:true})
  for(let j=-2;j<=2;j++)p.ball(.145*j,.266,.178,.049,.022,.042,pale)
  p.box(0,.103,.044,.212,.144,.113,bath)
}

function gardenDoor(f){
  const p=retain(f.passage('original-door',0,1.72,2.79),'garden-door')
  const spring=2.825,head=archPath(0,spring,.863,1.31,true)
  const draw=mouldings(p,640)
  stoneTrace(draw).plane(bath,.042,head)
  stoneTrace(draw).plane(lime,.043,head.map(([x,y])=>[.876*x,spring+(y-spring)*.868]))
  roundTable(p)
  archOrder(p,head,[[-.088,.042],[-.06,.078],[-.049,.092],[-.022,.089],[0,.124],[.062,.124],[.081,.094],[.113,.113],[.169,.098],[.169,0]],pale)
  const middle=archPath(0,spring,1.072,1.599,true)
  archOrder(p,middle,[[-.055,0],[-.063,.12],[-.039,.167],[.035,.158],[.051,.134],[.128,.132],[.158,.161],[.197,.153],[.204,0]],bath)
  section(middle,[[-.018,.191],[.066,.191]],(a,b,c,d)=>draw(pale,a,b.map((x,i)=>(x+a[i])/2),c.map((x,i)=>(x+d[i])/2),d))
  const outer=archPath(0,spring,1.373,1.981,true)
  const band=placed(p,0,.245,0,0)
  dogtooth(band,outer)
  archOrder(band,outer,[[0,-.248],[0,-.019],[.055,.016],[.096,.009],[.137,-.031],[.137,-.25]],bath)
  archOrder(p,head,[[0,.046],[0,.091],[.058,.091],[.058,.042]],bath)
  for(let j=1;j<head.length-1;j++){
    const [x,y]=head[j]
    p.ball(x,y,.108,.032,.032,.027,pale)
  }
  p.box(0,2.792,.045,1.938,.094,.341,pale)
  for(const d of D){
    p.box(d*.973,1.365,.025,.243,2.73,.362,bath)
    shaft(p,.992*d,.214,.244,2.81,bath,1.8)
    p.box(d*.992,.191,.179,.351,.45,.389,bath)
    p.box(d*1.232,2.778,.119,.456,.093,.365,pale)
    p.box(d*.797,1.358,-.582,.084,2.716,.815,dark)
    for(const y of [.637,1.982])p.box(d*.741,y,-.582,.045,1.123,.658,oak)
    p.ball(d*.702,1.17,-.871,.047,.051,.047,brass)
  }
  // Scrolled wall bracket on the left of the arch in the archive plate.
  sweep(p,iron,samples(34,t=>{
    const a=t*6.87,r=.311-.248*t
    return [-1.23,3.128+r*Math.sin(a),.395-r*Math.cos(a)]
  }),[[-.015,-.015],[.015,-.015],[.015,.015],[-.015,.015]],{up:[1,0,0],closed:true})
  p.cyl(-1.23,2.911,.39,.093,.081,.27,{gas:'#f3d6a0'},6)
  for(const h of [2.782,3.045])p.cyl(-1.23,h,.39,.092,.146,.053,iron,8)
}

// The Georgian house survived in the link to the original hall. Two
// registers of sashes are visible above the small door in Oxford Union
// 20040228. Their return into the service court is an interpretation.
function officeWindow(f,id,x,y,w,h,closed=false){
  const p=retain(f.light(id,x,w,y-h/2,y+h/2,3,'sash'),'office-sash')
  if(closed)p.box(0,y,-.329,w,h,.036,material('glass','#3e4543'))
  else clearPane(placed(p,0,-.094,0,0),0,y,w,h)
  for(const k of D){
    const z=k>0?-.134:-.197
    for(const d of D)p.box(d*(w/2-.061),y+k*h/4,z,.112,h/2,.074,sash)
    for(let i=0;i<4;i++)p.box(0,y+k*i*h/6,z,w,i===0?.074:i===3?.096:.026,.057,sash)
    for(const d of D)p.box(d*w/6,y+k*h/4,z,.029,h/2,.041,sash)
  }
  bed(p,w+.287,y-h/2)
  for(let j=-4;j<=4;j++)p.box(j*(w+.113)/9,y+h/2+.102,.012,(w+.104)/9,.202,.126,j===0?pale:bath,0,-j*.031)
}

function gate(f,x){
  const p=f.passage('frewin-arch',x,2.774,3.96)
  const path=archPath(0,2.573,1.387,1.387,false,19)
  spandrels(p,path,3.96,yellow)
  archOrder(p,path,[[-.096,-.354],[-.096,.119],[-.064,.167],[.002,.186],[.056,.167],[.152,.162],[.31,.141],[.31,0]],bath)
  for(let j=0;j<21;j++){
    const a=pi*j/21,b=pi*(j+.956)/21
    const q=(r,t)=>[r*Math.cos(t),2.573+r*Math.sin(t)]
    const u=j===10?.237:.197
    const wedge=[q(1.426,a),q(1.737,a),q(1.737,b),q(1.426,b)]
    const {plane,bevel}=stoneTrace(mouldings(p))
    plane(j===10?pale:bath,u,wedge)
    bevel(bath,wedge,u,wedge,.092)
  }
  for(const d of D){
    p.box(d*1.546,1.281,.01,.487,2.586,.749,bath)
    for(let j=1;j<=5;j++)p.box(d*1.553,.441+j*.331,.379,.456,.316,.045,j===5?pale:bath)
    p.box(d*1.543,.204,.026,.583,.5,.847,bath)
    course(p,pale,[[d*1.543-.302,2.562,.242],[d*1.543+.302,2.562,.242]],
      [[-.248,-.211],[.153,-.211],[.159,-.153],[.207,-.092],[.207,0],[-.248,0]])
    p.box(d*1.257,1.45,-.733,.087,2.914,1.286,oak)
    for(const y of [.521,1.542,2.537]){
      p.box(d*1.202,y,-.733,.058,.775,1.097,dark)
      p.box(d*1.175,y,-.733,.051,.691,.996,oak)
    }
    for(const y of [.241,1.297,2.792])p.box(d*1.151,y,-.861,.051,.115,.99,iron)
  }
  p.sign('OXFORD UNION SOCIETY',0,4.653,.094,3.722,.488,dark,pale.tint)
  for(const y of [4.402,4.913])p.box(0,y,.079,3.79,.054,.121,bath)
}

export function frewinEntry(m){
  // The Library's eastern wall fixes the far end of the short cross-range.
  const end=10.517,front=-4.078,left=14,right=18.462,axis=16.08
  const plan=[[0,front],[right,front],[right,end],[left,end],[left,-.19],[0,-.19]]
  const model=building(m,{id:'union/frewin-entry',width:right,depth:end-front,eaves:10.36,wall:yellow,
    outline:plan.map(p=>m.survey(...p)),period:1909,roof:{rise:2.15},
    source:'25-inch OS. Oxford Union Library, A brief history of the Union Library. Oxford Union 20040228. Munro, Victorian Web 16.',
    inferred:'Georgian return, rear offices and gate dressings, locations of sashes, portal, roof hips and sign. No 1911 wing.'})
  const street=leaf(m,model,'entrance',[right,front],[0,front],10.36,lime,yellow)
  gate(street,right/2-axis)
  for(const [j,x] of [1.59,4.47,7.35,10.23,13.11,16.08].entries()){
    const u=right/2-x
    if(j!==5)officeWindow(street,'office-'+j,u,2.31,1.365,2.38)
    officeWindow(street,'first-'+j,u,6.34,1.38,2.052,true)
    officeWindow(street,'attic-'+j,u,9.012,1.281,1.459,true)
  }
  street.finish()
  const south=leaf(m,model,'frewin-court',[right,7.115],[right,front],10.36,lime,yellow)
  for(const [j,z] of [-2.251,.335,2.921,5.507].entries()){
    const u=(front+7.115)/2-z
    officeWindow(south,'passage-'+j,u,2.286,1.376,2.46)
    officeWindow(south,'first-'+j,u,6.34,1.38,2.052,true)
    officeWindow(south,'attic-'+j,u,9.012,1.281,1.459,true)
  }
  south.finish()
  const link=leaf(m,model,'library-link',[right,end],[right,7.115],6.56,lime)
  officeWindow(link,'passage',0,2.479,1.179,2.5)
  link.finish()
  for(const f of [link,south,street]){
    const plinth=f===street?[[-f.w/2,f.w/2-axis-1.682],[f.w/2-axis+1.682,f.w/2]]:[[-f.w/2,f.w/2]]
    for(const [a,b] of plinth){
      bed(f,b-a,.518,(a+b)/2)
      f.box((a+b)/2,.233,.017,b-a,.389,.061,f===link?red:yellow)
    }
    const pipe=retain(f,'rainwater')
    for(const d of D){
      const x=d*(f.w/2-.304),h=f===link?6.254:10.18
      pipe.cyl(x,h/2,.181,.058,.063,h,iron,10)
      pipe.cyl(x,h-.073,.181,.181,.074,.24,iron,8)
      for(let y=.41;y<h-.44;y+=2.047){
        pipe.cyl(x,y,.181,.078,.078,.056,iron,10)
        pipe.box(x,y,.071,.089,.054,.157,iron)
      }
    }
  }
  bed(link,link.w+.036,6.532)
  m.box(right,6.621,8.816,.546,.165,3.482,bath)
  const stack=placed(m,17.473,1.632,pi/2,0)
  stack.box(0,12.466,0,1.945,4.331,.852,yellow)
  for(const [y,w,d,c] of [[13.976,2.062,.938,yellow],[14.451,2.174,1.067,bath],[14.594,2.078,.979,red]])
    stack.box(0,y,0,w,.141,d,c)
  for(const x of [-.656,0,.656]){
    revolve(stack,red,[[14.647,.202],[14.762,.197],[14.841,.164],[15.421,.128],[15.47,.164],[15.541,.164],[15.541,.118],[15.26,.118]],
      {x,steps:12,creases:[2,3,4,5,6]})
    stack.cyl(x,15.31,0,.12,.12,.015,dark)
  }
  const north=leaf(m,model,'service',[0,front],[0,-.19],10.36,lime,yellow)
  officeWindow(north,'office',0,2.314,1.425,2.41)
  officeWindow(north,'first',0,6.34,1.38,2.052,true)
  officeWindow(north,'attic',0,9.012,1.281,1.459,true)
  north.finish()
  const garden=leaf(m,model,'garden',[left,7.09],[left,end],6.71,lime)
  gardenDoor(garden)
  garden.finish()
  bed(garden,garden.w,5.908)
  bed(garden,garden.w+.035,6.726)
  for(const d of D){
    const x=d*(garden.w/2-.15)
    garden.box(x,3.428,.079,.327,6.798,.226,red)
    bed(placed(garden,x,.149,0,0),.427,6.944)
  }
  // The low link stops below the rose lights. Its sloping roof meets
  // the taller cross range at the wall carrying the last pair of sashes.
  const upper=leaf(m,model,'cross-range',[left,7.115],[right,7.115],10.36,lime,yellow,5.116)
  for(const d of D){
    officeWindow(upper,'first-'+d,d*.951,6.66,1.195,1.914,true)
    officeWindow(upper,'attic-'+d,d*.951,9.012,1.146,1.459,true)
  }
  upper.finish()
  const path=[[0,front],[right,front],[right,7.115],[left,7.115]]
  for(const y of [5.082,7.922,10.295])course(m,bath,path.map(([x,z])=>[x,y,z]).reverse(),
    [[-.03,-.095],[.082,-.095],[.146,-.047],[.146,.048],[.099,.089],[-.03,.089]])
  roofPlanes(m,{colour:slate,thickness:.126,wings:[
    {x:7.972,z:-2.13,width:16.218,depth:4.482,y:10.397,rise:2.147,hip:[2.22,0]},
    {x:16.23,z:1.527,width:11.723,depth:4.878,y:10.397,rise:2.147,hip:2.428,yaw:pi/2}
  ]})
  roofPlanes(m,{colour:lead,faces:[[[14.12,5.999,end],[18.55,5.999,end],[18.55,6.531,7.09],[14.12,6.531,7.09]]],thickness:.14})
  // Flags through to the Library with an open branch to the garden.
  for(const [x,z,w,d] of [[7,-2.127,14,3.894],[16.222,3.296,4.45,14.448]]){
    m.box(x,-.134,z,w,.261,d,bath)
    m.box(x,4.575,z,w,.326,d,lime)
    m.box(x,5.09,z,w,.81,d,oak)
  }
  for(let row=0;row<20;row++){
    const z=-3.663+row*.706
    for(let j=0;j<4;j++){
      const x=14.66+j*1.04
      m.box(x,.006,z,1.033,.022,.697,(row+j)%3===0?bath:pale)
    }
  }
  for(let j=0;j<7;j++){
    const z=-2.04+j*1.956
    m.box(16.23,4.283,z,4.27,.287,.21,oak)
    for(const d of D)m.beam(16.23+1.966*d,3.447,z,16.23+1.19*d,4.257,z,.16,oak)
    if(j%2){
      m.cyl(16.23,3.741,z,.028,.028,.951,brass)
      m.cyl(16.23,3.267,z,.202,.147,.3,{gas:'#efd0a1'},8)
      m.cyl(16.23,3.449,z,.071,.247,.121,brass,8)
      m.cyl(16.23,3.089,z,.228,.108,.104,brass,8)
    }
  }
  for(const z of [-3.597,-.694])m.box(7,4.263,z,13.73,.288,.232,oak)
}
