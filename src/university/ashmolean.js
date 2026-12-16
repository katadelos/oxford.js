import {placed} from '../core/placement.js'
import {masonry} from '../districts/west/castle.js'

// Cockerell's University Galleries and Taylor Institution, 1841–45.
// Historic England 1047111. OS south court and pavilion outlines only,
// excluding the successive twentieth-century galleries behind them.
// 1 m EA surface profile across Beaumont Street gives ridge levels of
// 20–21 m, 16–17 m and 20–21 m. Relief and lost joinery interpreted.
const pale='#e7d4b2',warm='#cdb48c',deep='#987d5d',edge='#f0dfc3',
      grey='#706962',lead='#615e5a',glass='#485556',oak='#41352f'
const sides=[-1,1],pi=Math.PI
export function ashmolean(s){
  const p=s.level(167.66,-57.6),f=placed(p,167.66,-57.6,.239,0)
  const {box,cyl,ball}=f
  function range(x,z,w,d,h,r,turn){
    masonry(f,x,(h-.85)/2,z,w,h+.85,d,warm,0,'ashlar')
    f.block(x,z,w,d)
    for(const [y,H,lip,c] of [[1.86,.41,.25,pale],[h-1.03,.32,.27,pale],[h-.29,.39,.51,deep],[h,.24,.68,edge]])
      box(x,y,z,w+lip*2,H,d+lip*2,c)
    const W=turn?d:w,D=turn?w:d,yaw=turn?pi/2:0
    f.gable(x,h,z,W,r,D,pale,yaw)
    for(const k of sides)box(x+(turn?k*D/4:0),h+r/2,z+(turn?0:k*D/4),W+.41,.18,Math.hypot(D/2,r)+.41,lead,yaw,0,k*Math.atan2(2*r,D))
    box(x,h+r,z,W+.32,.24,.28,grey,yaw)
  }
  range(0,-7.39,48.1,14.78,14.58,2.22,false)
  function wreath(g,x,y,v,r){
    g.cyl(x,y,v,r,r,.14,deep,24,0,pi/2)
    g.cyl(x,y,v+.086,r*.75,r*.75,.09,warm,16,0,pi/2)
    for(let j=0;j<14;j++){
      const a=j*pi/7
      g.box(x+.85*r*Math.sin(a),y+.85*r*Math.cos(a),v+.103,r*.47,r*.26,.17,pale,0,-a+.35)
    }
    g.box(x,y-r*.91,v+.17,r*.47,.19,.19,edge)
  }
  function opening(g,x,y,w,h,v,blind=false){
    g.box(x,y,v,w+.65,h+.68,.28,pale)
    g.box(x,y,v+.154,w+.18,h+.19,.087,deep)
    g.box(x,y,v+.216,w,h,.064,blind?warm:glass)
    g.box(x,y-h/2-.18,v+.23,w+.92,.25,.54,edge)
    g.box(x,y+h/2+.26,v+.19,w+.87,.26,.51,pale)
    if(!blind){
      for(const k of sides)g.box(x+k*w/6,y,v+.26,.072,h,.083,pale)
      for(let j=1;j<Math.ceil(h);j++)g.box(x,y-h/2+j*h/Math.ceil(h),v+.26,w,.056,.071,pale)
    }
  }
  // Blank panels east of the entrance match the glazed western bays.
  for(const k of sides){
    for(let i=0;i<4;i++){
      const x=k*(8.68+4.22*i)
      opening(f,x,6.47,2.54,1.64,.09,k>0)
      wreath(f,x,9.79,.24,.83)
      box(x,11.87,.17,4.22,.21,.46,pale)
      box(x,8.13,.17,4.22,.29,.53,pale)
    }
    for(let i=0;i<5;i++){
      const x=k*(6.57+4.22*i)
      box(x,7.04,.31,.96,9.87,.74,pale)
      for(const y of [2.29,11.92])box(x,y,.38,1.24,.39,.93,edge)
    }
  }
  for(let i=-51;i<=51;i++)box(i*.46,13.83,.42,.225,.31,.48,pale)
  // A raised terrace with an open centre stair and stone balustrades.
  box(0,.23,9.77,47.9,2.24,19.54,grey)
  box(0,1.35,9.77,47.97,.14,19.54,pale)
  f.block(0,9.77,47.9,19.54)
  for(let j=0;j<8;j++)box(0,1.32-j*.17,19.72+.34*j,9.73,.21,.38,pale)
  for(const k of sides){
    for(const y of [1.49,2.51])box(k*14.47,y,19.29,18.89,.22,.73,pale)
    for(let j=0;j<32;j++){
      const x=k*(5.2+j*.59)
      cyl(x,1.86,19.29,.194,.122,.63,pale)
      cyl(x,2.29,19.29,.167,.098,.29,pale)
    }
    for(const x of [5.22,14.62,23.36]){
      box(k*x,2,19.29,1.39,1.33,.98,warm)
      box(k*x,2.71,19.29,1.58,.17,1.16,pale)
    }
  }
  // The portico's fluted Ionic order, including the two inner returns.
  function ionic(x,z){
    box(x,2.23,z,1.54,1.64,1.54,pale)
    for(const [y,r,h] of [[3.08,.81,.23],[3.29,.71,.19],[12.19,.64,.24]])
      cyl(x,y,z,r,r,h,edge,24)
    cyl(x,7.78,z,.47,.615,8.86,pale,24)
    for(let j=0;j<24;j++){
      const a=j*pi/12,u=Math.sin(a),v=Math.cos(a)
      f.beam(x+.61*u,3.35,z+.61*v,x+.47*u,12.2,z+.47*v,.045,edge)
    }
    box(x,12.6,z,1.53,.22,1.43,edge)
    for(const k of sides){
      cyl(x+k*.55,12.34,z,.265,.265,1.28,pale,16,0,pi/2)
      for(const [r,v,c] of [[.174,.65,deep],[.115,.68,edge],[.057,.715,deep]])
        cyl(x+k*.55,12.34,z+v,r,r,.049,c,14,0,pi/2)
    }
  }
  for(const k of sides){
    ionic(k*5.05,.99)
    ionic(k*5.05,4.49)
    ionic(k*1.84,4.49)
    wreath(f,k*3.86,9.83,.22,.79)
    box(k*3.81,5.07,.08,1.96,3.99,.24,deep)
    cyl(k*3.81,7.03,.09,.98,.98,.23,deep,24,0,pi/2)
  }
  box(0,5.16,.16,3.84,7.54,.44,pale)
  box(0,4.82,.46,3.15,6.81,.28,oak)
  box(0,7.86,.64,2.99,.68,.13,glass)
  for(const k of sides)for(let j=0;j<3;j++){
    box(k*.754,2.49+j*1.96,.63,1.29,1.68,.15,deep)
    box(k*.754,2.49+j*1.96,.73,1.14,1.53,.11,oak)
  }
  box(0,8.86,.42,4.63,.38,.91,edge)
  for(const [y,w,h,d,c] of [[12.86,12.13,.47,5.52,pale],[13.44,12.18,.71,5.59,warm],[13.99,12.89,.38,5.99,pale],[14.34,13.47,.27,6.32,edge]])
    box(0,y,d/2,w,h,d,c)
  for(let j=-21;j<=21;j++)box(j*.297,13.81,5.83,.131,.24,.39,edge)
  f.gable(0,14.43,2.97,6.05,2.51,13.53,warm,pi/2)
  for(const k of sides){
    box(k*3.37,15.68,3.18,7.43,.29,6.48,pale,0,-k*.356)
    box(k*3.37,15.91,3.18,7.54,.17,6.59,grey,0,-k*.356)
    for(let j=0;j<8;j++){
      const x=1.05+j*.5
      ball(k*x,14.73+(8-j)*.05,6.07,.32,.68-j*.066,.19,pale)
    }
    cyl(k*6.04,15.41,6,.28,.13,.61,pale)
    cyl(k*6.04,15.76,6,.29,.32,.14,edge)
  }
  wreath(f,0,15.39,6.04,.84)
  // Seated figure above the pediment.
  box(0,17.13,5.72,1.29,.32,1.02,grey)
  cyl(0,17.84,5.84,.31,.62,1.26,pale)
  ball(0,18.63,5.77,.42,.61,.34,pale)
  ball(0,19.27,5.78,.24,.33,.24,pale)
  f.beam(-.32,18.94,5.78,-.72,19.18,5.78,.21,pale)
  f.beam(-.72,19.18,5.78,-.69,19.84,5.78,.18,pale)
  f.beam(.33,18.89,5.78,.57,18.16,5.94,.2,pale)
  // Street pavilions and the two inward-facing elevations.
  for(const k of sides){
    const x=31.57*k
    range(x,3.6,15.28,31.8,18.04,2.82,true)
    for(const [u,v,yaw,n,spacing] of [[x,19.5,0,3,4.29],[k*23.93,9.78,-k*pi/2,4,4.46],[k*39.21,3.6,k*pi/2,7,4.19]]){
      const g=placed(f,u,v,yaw,0)
      for(let i=0;i<n;i++){
        const a=(i-(n-1)/2)*spacing
        opening(g,a,4.49,1.96,3.14,.09)
        opening(g,a,10.34,2.26,4.38,.09)
        wreath(g,a,14.73,.24,.78)
      }
      for(let i=0;i<=n;i++){
        const a=(i-n/2)*spacing
        g.box(a,9.13,.21,.89,14.09,.54,pale)
        for(const y of [2.37,16.07])g.box(a,y,.27,1.15,.41,.72,edge)
      }
      for(const y of [6.81,13.44,16.48])g.box(0,y,.24,n*spacing+1,.28,.65,pale)
    }
    for(const j of sides)box(x+j*3.83,19.51,19.59,8.37,.32,.68,pale,0,-j*.353)
  }
}
