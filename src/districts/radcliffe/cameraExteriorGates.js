import {pi,sides} from '../../architecture/range.js'
import {reliefColour} from '../../architecture/materials.js'
import {loft,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {stonework,colour,iron,stone,soffit} from './cameraExteriorStone.js'

// Gibbs, VIII. Twenty panels between the stiles, a double scroll frieze
// below the fan, and the shorter tier of bars at the foot. The 1863
// glazing is set behind the forge work (depth inferred from POX0119058
// and M. A. Sullivan's close view of the gate beside the stair, 2003).
// Gilt tips and the small sun in the fan survive on the east gate
// (r9LWSl_mgqmSoa2LTF1S6Q, 2024). Extent of gilding in 1905 uncertain.
const gilt=reliefColour('#c59c50','brass'),metal=colour(iron),pitch=.13,z=14.59
const radial=a=>(u,r,d=0)=>[u*Math.cos(a)+r*Math.sin(a),4+r*Math.cos(a)-u*Math.sin(a),z+d]

// The root enters the rail. Fold the two faces up to a ridge, so
// that one half catches the sun as the other turns away from it.
function point(f,p,root,shoulder,tip,width){
  const ring=(r,w,h)=>[p(-w,r,.025),p(0,r,.025+h),p(w,r,.025),p(0,r,.025-h)]
  loft(f,gilt,[ring(root,.009,.008),ring(shoulder,width,.018),ring(tip,.001,.002)],
    {smooth:false,caps:true,range:185})
}
function rivet(f,x,y,r){
  const ring=(d,k)=>samples(8,t=>[x+k*r*Math.cos(t*2*pi),y+k*r*Math.sin(t*2*pi),z+d],true)
  loft(f,metal,[ring(.04,1),ring(.046,1),ring(.052,.54)],{caps:true,range:48})
}

export function gate(f){
  const s=stonework(f,185)
  s.block(stone,-1.37,1.37,-.2,.32,14.385,15.08)
  s.block(soffit,-1.38,1.38,-.2,.177,15.08,15.34)
  // Each meeting stile carries its own end of the horizontal flats.
  for(const k of sides){
    s.block(iron,k*.003,k*.036,.32,3.949,z-.028,z+.029)
    s.block(iron,k*1.308,k*1.37,.3,4,14.44,z+.02)
    for(let j=1;j<=10;j++){
      const x=k*pitch*j,d=j===10?.024:.014
      s.block(iron,x-d,x+d,.32,3.94,z-.026,z+.022)
    }
    for(const y of [.395,.59,1.64,1.838,3.69,3.915]){
      s.block(iron,k*.003,k*1.334,y-.025,y+.025,z-.034,z+.041)
      for(let i=0;i<=10;i++)rivet(f,k*(i?i*pitch:.02),y,i?.009:.013)
    }
  }
  s.block(iron,-1.365,1.365,3.944,4.021,z-.04,z+.041)
  for(const r of [.22,.36,.458,.736,.894,1.301,1.367]){
    const t=r>1.35?.064:.022
    s.arch(iron,4,[[r-t,z-.045],[r-t,z+.03],[r,z+.03],[r,z-.045],[r-t,z-.045]],32)
  }
  s.arch(gilt,4,[[0,z+.063],[.074,z+.052],[.096,z+.035],[.096,z-.012],[0,z-.012]],22)
  for(let i=-5;i<=5;i++)point(f,radial(i*pi/11),.086,.149,.203,.019)
  for(let j=-8;j<8;j++){
    const bar=radial(j*pi/16)
    if(j!==-8)sweep(f,metal,[bar(0,.347),bar(0,1.313)],
      [[-.016,-.02],[.016,-.02],[.016,.028],[-.016,.028]],{up:[0,0,1],closed:true,range:185})
    point(f,radial((j+.5)*pi/16),.728,.796,.875,.033)
  }
  scrollwork(f,s)
}

function scrollwork(f,s){
  // A strip on edge through the turn, lightly drawn down at the eye.
  // Diameters, bands and rivets inferred. Keep the far end of each
  // curl in contact with its rail or the branching stem below it.
  const bar=(path,eye=false)=>sweep(f,metal,path,
    [[-.008,-.013],[.008,-.013],[.008,.013],[-.008,.013]],
    {up:[0,0,1],scale:t=>eye?1-.43*t:1,closed:true,caps:true,range:48})
  function curl(p,w){
    bar(samples(15,t=>{
      const a=1.84*pi*t,r=w*(1-.76*t)
      return p(r*Math.cos(a),r*Math.sin(a))
    }),true)
  }
  for(let j=-10;j<10;j++){
    const x=(j+.5)*pitch
    for(const [y,h] of [[1.739,.075],[3.8025,.088]]){
      s.block(iron,x-.008,x+.008,y-h-.004,y+h+.004,z+.011,z+.037)
      s.block(iron,x-.012,x+.012,y-.012,y+.012,z+.006,z+.043)
      for(const k of sides)for(const d of sides)
        curl((u,v)=>[x+d*(.025-u),y+k*(v+h-.024),z+.024],.025)
    }
    for(const [y,d] of [[.6,1],[1.635,-1],[1.847,1],[3.676,-1]])
      point(f,(u,v,h)=>[x+u,y+d*v,z+h],0,.044,.1,.032)
  }
  for(let j=0;j<16;j++){
    const p=radial((j-7.5)*pi/16)
    for(const k of sides){
      bar(samples(8,t=>p(k*.1*t*(1-t),.88+.324*t,.02)))
      curl((u,v)=>p(k*(.05-u),1.204+v,.02),.05)
    }
    bar([p(0,.45,.02),p(0,.657,.02)])
    curl((u,v)=>p(.035-u,.657+v,.02),.035)
  }
  for(let j=0;j<10;j++){
    const p=radial((j-4.5)*pi/10)
    sweep(f,metal,samples(14,t=>p(.036*Math.cos(2*pi*t),.279+.054*Math.sin(2*pi*t),.019),true),
      [[-.009,-.013],[.009,-.013],[.009,.013],[-.009,.013]],{up:[0,0,1],closed:true,loop:true,range:48})
  }
}
