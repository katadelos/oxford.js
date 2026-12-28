// Bench tools lying as for use. The smith and a shopkeeper can set out
// the same hammer with different company. All dimensions are inferred.
import {material,reliefColour} from './materials.js'
import {loft,revolve,samples,sweep} from './geometry/surfaces.js'
import {sides} from './range.js'

const fitting=(role,tint)=>({...material(role,tint),ornament:tint})
const ash=reliefColour('#ae7547','wood'),dark=reliefColour('#543421','wood')
const iron=reliefColour('#494642','iron'),rim=reliefColour('#aba99b','iron')
const steel=fitting('iron','#484643'),bright=fitting('iron','#8e8b80')
const range=95
const ring=(a,b)=>samples(8,t=>[a*Math.cos(t*Math.PI*2),b*Math.sin(t*Math.PI*2)],true)

export function hammer(f,x,y,z){
  // The square face rests on its side. Flare the cross pein and wedge
  // the end grain showing through the eye.
  loft(f,iron,[[-.087,.023,.022],[-.077,.026,.026],[-.043,.023,.023],
    [.026,.023,.023],[.048,.021,.018],[.089,.028,.006]].map(([d,w,h])=>
    [[-w,-h],[w,-h],[w,h],[-w,h]].map(([a,b])=>[x+a,y+.026+b,z+d])),{range,caps:true,smooth:false})
  f.box(x,y+.026,z-.089,.046,.044,.005,bright)
  loft(f,ash,[[-.029,.014,.01],[.026,.015,.011],[.115,.014,.011],[.285,.019,.014],[.304,.02,.016]]
    .map(([u,a,b])=>ring(a,b).map(([v,d])=>[x+u,y+.026-u*.032+v,z+d])),{range,caps:true})
  f.box(x-.03,y+.027,z,.004,.022,.003,steel)
}

export function plane(f,x,y,z){
  const body=fitting('wood','#955830')
  f.box(x,y+.004,z,.334,.008,.086,steel)
  f.box(x,y+.035,z,.331,.055,.083,body)
  // Iron and cap, closing wedge, forward knob and open rear tote.
  for(const k of sides)f.box(x,y+.069,z+k*.035,.102,.04,.012,body)
  f.box(x+.014,y+.09,z,.011,.138,.055,bright,0,-.69)
  f.box(x-.002,y+.084,z,.018,.088,.043,body,0,-.69)
  revolve(f,dark,[[.061,.021],[.078,.015],[.099,.024],[.116,.025],[.124,.014]]
    .map(([h,r])=>[y+h,r]),{x:x-.109,z,range,caps:true,steps:10})
  sweep(f,dark,[[.084,.061],[.132,.094],[.121,.135],[.096,.151],[.067,.14]]
    .map(([u,h])=>[x+u,y+h,z]),ring(.016,.015),{range,closed:true,smooth:true,up:[0,0,1],caps:true})
  f.cyl(x-.109,y+.125,z,.006,.006,.004,bright,8)
}

export function tongs(f,x,y,z){
  for(const k of sides){
    const path=[[-.125,.006],[-.076,.021],[-.047,.019],[0,0],[.073,-.021],[.318,-.043]]
    sweep(f,iron,path.map(([a,b])=>[x+a,y+(k>0?.021:.007),z+k*b]),
      [[-.009,-.007],[.009,-.007],[.009,.007],[-.009,.007]],{range,closed:true,caps:true})
  }
  f.cyl(x,y+.016,z,.02,.02,.032,bright,10)
}

export function pan(f,x,y,z,n){
  const metal=n%2?reliefColour('#b56d41','brass'):reliefColour('#787e7a','iron')
  const turn=(c,path)=>revolve(f,c,path.map(([v,r])=>[y+v,r]),{range,x,z,steps:16,caps:true})
  turn(metal,[[0,.108],[.006,.118],[.014,.121],[.145,.124],[.147,.13],[.154,.13]])
  turn(rim,[[.152,.127],[.162,.129],[.165,.117],[.175,.104],[.186,.042],[.186,.014]])
  turn(iron,[[.185,.017],[.202,.013],[.21,.029],[.222,.028],[.227,.013]])
  for(const k of sides){
    sweep(f,iron,[[.123,-.039],[.157,-.043],[.171,-.034],[.171,.034],[.157,.043],[.123,.039]]
      .map(([a,d])=>[x+k*a,y+.12+(a-.13)*.46,z+d]),ring(.009,.008),
      {range,closed:true,smooth:true,up:[0,1,0]})
    for(const j of sides)f.box(x+k*.119,y+.116,z+j*.038,.017,.031,.023,steel)
  }
}

export function churn(f,x,y){
  // Taper up to a short neck. The lifting handles clear both shoulders
  // when the churns are laid out at 22 inch centres on the platform.
  function turn(c,path){
    revolve(f,c,path.map(([v,r])=>[y+v,r]),{x,z:0,caps:true,steps:20,range})
  }
  turn(reliefColour('#95958d','iron'),[[.018,.239],[.074,.241],[.69,.194],
    [.713,.189],[.76,.124],[.772,.119],[.806,.12]])
  for(const [v,r] of [[0,.247],[.065,.245],[.675,.2],[.716,.193],[.8,.125]])
    turn(iron,[[v,r-.003],[v+.004,r],[v+.015,r],[v+.018,r-.003]])
  turn(rim,[[.813,.136],[.826,.136],[.842,.116],[.846,.058]])
  for(const k of sides){
    const path=[[.192,.641,-.091],[.225,.678,-.086],[.237,.689,-.067],
      [.237,.689,.067],[.225,.678,.086],[.192,.641,.091]]
    sweep(f,iron,path.map(([a,v,z])=>[x+k*a,y+v,z]),ring(.013,.014),{up:[0,1,0],closed:true,smooth:true,range})
    for(const j of sides)f.box(x+k*.183,y+.636,.086*j,.023,.071,.046,steel,-k*j*.42)
  }
  for(const k of sides)f.box(x+.046*k,y+.859,0,.012,.032,.026,steel)
  f.box(x,y+.874,0,.103,.011,.026,steel)
}
