import {placed,retain} from '../core/placement.js'
import {face,pi,sides} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {archPath} from '../architecture/profiles.js'
import {cuspedHead} from '../architecture/gothic/tracery.js'
import {battlement} from '../architecture/gothic/orders.js'
import {course} from '../architecture/geometry/moulding.js'
import {loft,revolve,samples} from '../architecture/geometry/surfaces.js'
import {diamondQuarries} from '../architecture/craft/leaded.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {wall,roll,stone,cream,bath,lead,dark} from './baileyMasonry.js'

const recess=material('ashlar','#89785e')
const bronze=material('iron','#4b463a')

// Deeply recessed, square-headed belfry. The third-order rebate belongs
// to the wall, the louvres to the two lancets inside it.
function belfry(f){
  const sill=15.879,H=3.566,r=1.581
  f.opening({id:'bells',x:0,y:sill+H/2,width:2*r,height:H,rise:0,kind:'tracery',lights:2},()=>{})
  f.cutSlit(0,sill+H/2,2*r,H)
  const p=retain(placed(f,0,0,0,sill),'belfry')
  const path=[[-r,0],[-r,H],[r,H],[r,0]]
  roll(p,path,[[-.169,-.108],[-.148,-.063],[-.099,-.042],[-.071,.026],[-.03,.054],
    [.034,.06],[.062,.098],[.104,.117],[.153,.083],[.183,.03],[.214,.03],[.227,.095],[.296,.095],[.309,0]],cream)
  const head=H-.933,lancets=[]
  for(const k of sides){
    const x=k*.69
    lancets.push([[x-.581,.119],...cuspedHead(x,head,.581,.746,5),[x+.581,.119]])
    for(let j=0;j<12;j++){
      const y=.207+j*.223
      p.box(x,y,-.062,1.197,.069,.296,lead,0,0,.695)
      p.box(x,y-.041,.042,1.185,.036,.028,stone)
    }
  }
  const surround=[[-1.425,.02],[-1.425,H-.098],[1.425,H-.098],[1.425,.02]]
  const trace=stoneTrace(mouldings(p,940))
  trace.plane(bath,.049,surround,lancets)
  for(const hole of lancets)trace.bevel(stone,hole,.049,hole,-.145)
  p.box(0,0,.028,3.727,.218,.316,stone)
  const hood=[[-1.86,H-.341],[-1.86,H+.342],[1.86,H+.342],[1.86,H-.341]]
  roll(p,hood,[[-.052,-.041],[-.054,.091],[-.024,.171],[.071,.171],[.123,.038],[.129,-.036]],stone)
  for(const k of sides)p.box(k*1.89,H-.389,.076,.255,.151,.282,cream)
}

// Niche between the two small lights. The modern photo supplies the
// broad silhouette only. No later dedicatory lettering is transferred.
function niche(f){
  const p=retain(placed(f,0,.053,0,10.792),'tabernacle')
  const hood=archPath(0,1.752,.444,.626,true)
  const draw=mouldings(p,600)
  stoneTrace(draw).plane(recess,.033,[[-.444,0],...hood,[.444,0]])
  roll(p,[[-.444,0],...hood,[.444,0]],[[0,.021],[0,.09],[.048,.157],[.093,.166],[.108,.083],[.153,.019]],cream)
  p.box(0,.152,.086,1.082,.241,.672,bath)
  revolve(p,cream,[[.269,.247],[.34,.267],[.411,.229],[.854,.17],[1.176,.13],[1.402,.193],[1.512,.113]],
    {z:.183,steps:22,radius:(r,a,y)=>r*(1+.088*Math.cos(8*a+y*3))})
  p.ball(0,1.648,.184,.139,.163,.129,cream)
  p.ball(0,1.652,.283,.091,.124,.073,bath)
  p.ball(0,1.64,.352,.022,.046,.024,cream)
  for(const d of sides){
    p.beam(d*.133,1.383,.194,d*.221,1.084,.236,.114,cream)
    p.beam(d*.221,1.084,.236,d*.079,1.19,.347,.084,cream)
    p.ball(d*.063,1.19,.346,.061,.032,.037,bath)
    p.cyl(d*.491,1.111,.269,.049,.058,1.791,bath,8)
    p.cyl(d*.491,2.018,.269,.103,.054,.17,cream,8)
    p.cyl(d*.491,2.315,.269,.015,.117,.431,stone,6)
  }
  for(const y of [1.979,2.157])p.box(0,y,.123,1.103,.102,.675,bath)
  for(let j=-2;j<=2;j++)p.ball(j*.184,1.89,.427,.066,.107,.065,cream)
  p.gable(0,2.176,.119,.672,.421,1.117,bath,pi/2)
}

function turret(t){
  const p=placed(t,2.516,-2.561,0,0)
  const edge=(y,r)=>samples(8,t=>{
    const a=t*2*pi+pi/8
    return [r*Math.cos(a),y,r*Math.sin(a)]
  },true)
  p.block(0,0,1.582,1.633)
  // South-east stair: the slits rise in steps between the set-offs.
  const a=pi/4,w=.797
  for(let i=0;i<8;i++){
    const f=placed(p,.961*Math.sin(i*a),.961*Math.cos(i*a),i*a,0)
    const section=[[-w/2,-.83],[-w/2,22.033],[w/2,22.033],[w/2,-.83]]
    const cut=[]
    const trace=stoneTrace(mouldings(f,1100))
    for(let j=0;j<3;j++){
      const y=2.236+j*6.593+i*.751
      if(y>21.56)continue
      const slit=[[-.078,y-.469],[-.078,y+.469],[.078,y+.469],[.078,y-.469]]
      cut.push(slit)
      trace.bevel(stone,slit,0,slit,-.196)
      trace.plane(dark,-.196,slit)
    }
    trace.plane(bath,0,section,cut)
  }
  for(const y of [.763,10.723,14.86,20.748,22.083]){
    loft(p,stone,[edge(y-.206,1.037),edge(y-.147,1.134),edge(y-.066,1.134),edge(y,1.045)],{smooth:false})
  }
  loft(p,bath,[edge(22.045,1.045),edge(22.532,1.006)],{smooth:false,caps:true})
  loft(p,stone,[edge(22.516,1.027),edge(22.55,1.078),edge(22.71,1.078),edge(22.749,1.047)],{smooth:false,caps:true})
}

export function baileyTower(m,model){
  // The tower stands behind the two-light south chancel window, not
  // in line with the east gable. No east door before the 1928 refit.
  const r=2.816,y=20.486
  const p=placed(m,6.569,7.451,0,0)
  p.block(0,0,2*r,2*r)
  for(let j=0;j<4;j++){
    const a=pi-j*pi/2
    const f=wall(model,'tower-'+j,placed(p,r*Math.sin(a),r*Math.cos(a),a,0),2*r,y,0,j===3?12.22:-.81)
    belfry(f)
    if(j===0)niche(f)
    if(j!==3)for(const d of sides){
      const x=d*(j===0?.988:1.157),W=.296
      f.cutSlit(x,11.574,2*W,1.416)
      const field=[[x-W,10.866],[x-W,12.282],[x+W,12.282],[x+W,10.866]]
      diamondQuarries(f,field,{z:-.096,pitch:.189,range:250})
      roll(f,field,[[0,-.031],[0,.041],[.074,.079],[.116,.02],[.116,-.022]],cream)
    }
    f.close()
    battlement(f,{from:[-r,y],to:[r,y],count:3,depth:.458,low:.533,high:1.196,fraction:.49,stone:bath,trim:stone})
    for(const d of sides){
      const g=placed(f,d*2.678,.277,0,y-.255)
      g.box(0,0,0,.261,.239,.839,stone)
      g.box(0,.051,.027,.184,.143,.881,recess)
      for(const k of sides)g.ball(k*.11,.012,.383,.066,.088,.146,bath)
    }
  }
  const rim=[[-r,r],[r,r],[r,-r],[-r,-r]]
  for(const y of [10.758,14.882,20.483])
    course(p,stone,rim.map(([x,z])=>[x,y,z]),[[-.031,-.204],[.091,-.204],[.123,-.135],[.181,-.096],
      [.196,-.067],[.196,.033],[.091,.09],[-.031,.09]],{loop:true,caps:false})
  roofPlanes(p,{wings:[{width:5.077,depth:5.077,y:20.403,rise:.228,hip:2.31}],colour:lead,thickness:.119})
  turret(p)
  p.cyl(-1.463,22.23,.739,.029,.06,3.686,bronze,8)
  p.ball(-1.463,24.097,.739,.085,.114,.084,bronze)
}
