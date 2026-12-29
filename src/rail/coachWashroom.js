import {placed} from '../core/placement.js'
import {metalwork} from './metalwork.js'
import {burrWalnut,figuredOak,mahogany} from './coachFinish.js'

// The exact C8 sanitary fittings are lost. Compare Didcot's Dean family
// saloon 2511 and Wye Valley Greenway, Coaches and Passenger Traffic
// (2021), pp. 5–6. The brassware, porcelain pattern and cabinet are inferred.
const china='#f7f2dc',blue='#416479',both=[-1,1],pi=Math.PI
const brass='#d3a85c',bronze='#97623c',walnut='#442618',teak='#763f24',cream='#ecdbb2'

function pan(p,m){
  const x=.881,z=-.024
  m.turn(x,1.197,z,[[.164,0],[.17,.012],[.165,.024],[.143,.029],[.137,.037],
    [.136,.057],[.123,.103],[.121,.151],[.134,.182],[.171,.216],[.193,.256],
    [.207,.302],[.211,.327],[.205,.345],[.204,.362],[.198,.368],[.148,.368],
    [.131,.357],[.127,.329],[.103,.279],[.072,.255,.6],[.06,.231,.39],[0,.226,.22]],china,'y',40)
  for(const h of [.038,.061,.299,.333])p.cyl(x,1.197+h,z,h<.1?.141:.212,h<.1?.141:.212,.004,blue,40)
  m.turn(x,1.579,z,[[.148,0],[.211,0],[.217,.005],[.22,.016],
    [.217,.029],[.211,.036],[.152,.036],[.141,.028],[.141,.007],[.148,0]],walnut,'y',40)
  m.turn(1.115,1.819,z,[[0,.013],[.204,.013],[.212,.004],[.213,-.015],
    [.206,-.024],[.176,-.024],[.17,-.018],[0,-.018]],teak,'x',40)
  for(const k of both){
    p.cyl(1.076,1.599,z+k*.103,.019,.019,.077,brass,12,pi/2)
    p.box(1.089,1.608,z+k*.103,.021,.076,.033,brass)
  }
  m.turn(1.102,1.193,.217,[[.049,0],[.049,.055],[.026,.072],[.026,.639],
    [.042,.647],[.042,.678],[.018,.691]],bronze)
  m.pipe([[1.102,1.87,.217],[1.09,1.892,.217],[.968,1.888,.217],[.937,1.881,.217]],.015,brass)
  p.ball(.931,1.879,.217,.041,.028,.031,walnut)
}

function basin(p,m){
  // Turn the glazed bowl inside the rim, stopping at the slotted drain.
  // Keep the drawer below the bowl so it cannot fill the hollow.
  p.box(.167,1.489,.287,.54,.59,.192,mahogany)
  p.box(.167,1.489,.176,.449,.486,.042,figuredOak)
  p.box(.167,1.489,.149,.382,.421,.021,burrWalnut)
  p.ball(.167,1.618,.117,.034,.032,.032,brass)
  for(const k of both){
    const x=.167+.251*k
    p.box(x,1.854,.281,.053,.179,.181,teak)
    m.pipe([[x,1.78,.205],[x,1.902,.209],[x,1.928,.254],[x,1.928,.351]],.016,brass)
  }
  p.box(.167,1.933,.361,.567,.046,.052,cream)
  function bowl(tint,rows){
    m.surface(rows.length-1,48,tint,(i,j)=>{
      const [r,y,c]=rows[i],a=j*pi/24
      return [.167+.255*r*Math.cos(a),y,.214+.152*r*Math.sin(a),c]
    })
  }
  bowl(china,[[0,1.788,.64],[.53,1.818,.75],[.81,1.88],[.934,1.978],[1,2.018],
    [1,2.044],[.979,2.053],[.81,2.053],[.75,2.046],[.72,2.035],
    [.69,2.001],[.59,1.951,.84],[.38,1.909,.67],[.19,1.899,.56],[0,1.897,.56]])
  bowl(blue,[[.942,2.054],[.923,2.054]])
  bowl(blue,[[.804,2.054],[.783,2.052]])
  for(let i=0;i<36;i++){
    const a=i*pi/18,x=.167+.22*Math.cos(a),z=.214+.131*Math.sin(a)
    p.ball(x,2.054,z,.006,.002,.004,blue)
  }
  p.cyl(.167,1.901,.214,.031,.031,.005,bronze,16)
  for(let i=-2;i<=2;i++)p.box(.167,1.904,.214+i*.008,.039,.002,.003,walnut)
  for(const x of [.02,.314]){
    m.turn(x,1.946,.337,[[.029,0],[.03,.012],[.017,.021],[.014,.158],[.026,.172],
      [.026,.204],[.015,.214],[.013,.237],[.039,.241],[.035,.252],[0,.253]],brass,'y',16)
    m.pipe([[x,2.131,.337],[x,2.131,.274],[x,2.122,.239],[x,2.094,.229]],.012,brass)
    p.cyl(x,2.091,.229,.016,.016,.021,bronze,12)
    p.cyl(x,2.189,.337,.012,.012,.097,china,12,pi/2)
    for(const k of both)p.ball(x+k*.048,2.189,.337,.013,.013,.013,china)
  }
  m.pipe([[.012,2.088,.33],[.031,2.063,.266],[.071,2.055,.192],[.087,1.964,.185],
    [.144,1.912,.203]],.0024,bronze)
  // Oval looking glass, pencil shelf and soap dish.
  for(const [depth,w,h,tint] of [[.348,.244,.339,teak],[.322,.224,.315,brass],[.309,.207,.293,'#a9b8ae']])
    p.ball(.167,2.608,depth,w,h,.027,tint)
  p.box(.167,2.269,.287,.564,.031,.161,teak)
  p.box(.359,2.291,.28,.127,.014,.093,blue)
  p.ball(.359,2.308,.28,.053,.021,.035,china)
  p.cyl(.601,2.58,.311,.011,.011,.344,brass,12,pi/2)
  for(const x of [.449,.753])p.cyl(x,2.58,.344,.014,.014,.068,bronze,10,0,pi/2)
  p.box(.601,2.366,.295,.246,.482,.021,china)
  for(const y of [2.156,2.18])p.box(.601,y,.282,.243,.012,.007,blue)
  p.cyl(.654,1.818,-.287,.068,.068,.138,china,20,pi/2)
  for(const k of both)p.box(.654+.089*k,1.816,-.338,.031,.081,.153,brass)
}

export function lavatory(f,z){
  const p=placed(f,0,z,0,0),m=metalwork(p)
  for(const k of both){
    p.box(.378,2.265,k*.435,1.568,2.18,.073,figuredOak)
    p.box(.389,2.663,k*.386,1.486,1.206,.032,cream)
    p.box(.389,2.062,k*.368,1.508,.067,.053,walnut)
    p.box(.389,2.087,k*.336,1.508,.011,.013,brass)
    p.box(.389,1.248,k*.367,1.508,.14,.046,walnut)
    p.box(-.392,2.196,k*.39,.102,2.05,.129,walnut)
    p.box(-.448,2.196,k*.371,.018,2.05,.067,figuredOak)
    p.box(.389,3.232,k*.361,1.491,.071,.042,walnut)
    for(let i=0;i<6;i++)p.box(-.327+i*.285,2.659,k*.37,.012,1.061,.013,'#b69e78')
  }
  p.box(-.393,3.24,0,.096,.18,.913,teak)
  p.box(.391,3.321,0,1.58,.091,.867,cream)
  p.box(.372,1.189,0,1.56,.018,.802,'#4b5651')
  for(const k of both)p.box(.39,1.201,.28*k,1.48,.007,.022,'#8e9b84')
  p.cyl(.185,3.246,0,.104,.142,.085,brass,24)
  p.ball(.185,3.193,0,.123,.067,.123,{gas:'#ffe3ad'})
  pan(p,m)
  basin(p,m)
  m.finish()
}
