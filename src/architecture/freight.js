import {stockLoft} from './geometry/stock.js'
import {placed} from '../core/placement.js'

const sides=[-1,1]

// Wheel in the local XY plane. Keep the individual rim segments,
// spokes and nave together when compact scenes omit small fittings.
export function spokedWheel(f,{x,y,z,radius,tyre='#383d3a',spokes='#554032'}){
  const metal={ornament:tyre},wood={ornament:spokes}
  const r=radius-.03,step=Math.PI/8
  f.cyl(x,y,z,.116,.116,.27,metal,9,0,Math.PI/2)
  for(let i=0;i<16;i++){
    const a=i*step,b=a+step
    f.beam(x+r*Math.cos(a),y+r*Math.sin(a),z,x+r*Math.cos(b),y+r*Math.sin(b),z,.063,metal)
    if(i<8)f.box(x,y,z,2*r,.046,.052,wood,0,a)
  }
}

// Taunt POX0117058, Early blanket factory (1898). The bale on the
// hoist pinches under two cords. Round the compressed shoulders into
// the tucked corners. Seams and the knot at the top are inferred.
function baleSection(x,r){
  return [[0,.5],[.323,.492],[.407,.471],[.468,.405],[.495,.289],[.5,.019],
    [.492,-.305],[.467,-.414],[.415,-.478],[.287,-.496],[0,-.5],[-.298,-.493],
    [-.412,-.477],[-.47,-.413],[-.494,-.302],[-.5,-.017],[-.491,.309],
    [-.465,.414],[-.397,.477],[-.316,.494]].map(([z,y])=>[x,r*y,r*z])
}
const bundle=stockLoft('blanket-bundle',[[-.5,.776],[-.48,.911],[-.439,.97],
  [-.351,.995],[-.29,.981],[-.252,.947],[-.216,.977],[-.126,.998],
  [.014,1],[.153,.996],[.218,.976],[.252,.945],[.291,.979],[.367,.991],
  [.439,.977],[.476,.914],[.5,.784]].map(p=>baleSection(...p)))('#d6cbb3')
const tie=stockLoft('blanket-rope',[baleSection(-.5,.98),baleSection(-.27,1),
  baleSection(.26,1),baleSection(.5,.98)])({ornament:'#806545'})
const seam={ornament:'#ab9474'},cord={ornament:'#795b3d'}
export function blanketBale(f,x,y,z,yaw=0){
  const b=placed(f,x,z,yaw,y)
  b.box(0,.43,0,1.196,.89,1.013,bundle)
  for(const k of sides){
    const u=k*.301
    b.box(u,.43,0,.022,.875,1.001,tie)
    b.box(u,.863,.089,.046,.024,.048,cord,.19)
    b.beam(u,.863,.089,u+k*.062,.861,.16,.013,cord)
    b.beam(k*.599,.43,-.332,k*.599,.43,.328,.012,seam)
    for(const j of sides)b.beam(k*.599,.43,j*.179,k*.599,.696,j*.349,.012,seam)
  }
}
