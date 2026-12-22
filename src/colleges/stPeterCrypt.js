import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {face,pi,sides} from '../architecture/range.js'
import {archPath,section} from '../architecture/profiles.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {Color} from 'three'
import {cryptVault} from './stPeterVault.js'
import {stairTop,tread,steps,stairLevel,cryptFloor} from './stPeterPlan.js'

const wall=material('rubble','#ad997b'),stone=material('ashlar','#bfaa89')
const shade=new Color('#483f35'),edge=new Color('#cbb596')

// Deeply splayed lights. The inner arch recedes to a narrow barred slit.
function recess(g){
  const draw=mouldings(g,100),trace=stoneTrace(draw)
  const arch=r=>[[-r,-1.54],...archPath(0,-.922,r,r,false,12),[r,-1.54]]
  const outer=arch(.407),inner=arch(.153)
  trace.plane(shade,.013,inner)
  trace.bevel(edge,outer,.184,inner,.015)
  section(outer,[[0,.184],[.045,.207],[.116,.186],[.126,-.005]],(...p)=>draw(edge,...p))
  g.box(0,-1.57,.096,1.088,.098,.23,stone)
  for(const k of sides)g.box(k*.065,-1.205,.032,.023,.669,.026,'#413930')
}
export function crypt(root){
  const frame=face(root,30.475,-1.04)
  const m=building(frame,{id:'st-peter-east/crypt',width:11.27,depth:6.66,base:cryptFloor,eaves:.26,wall,period:1910,
    source:'Gwilt plan POX0079256, Taunt POX0096135 and capital studies POX0096379–6424. POX0108872.',
    inferred:'Stair pitch, vault levels, slit recesses, paving and order of capital motifs.'})
  const f=m.elevation('front',frame)
  f.box(0,-2.875,-3.33,11.77,.2,7.16,'#675d50')
  const flags=['#938675','#9b8d79','#a69883','#988876']
  for(let i=0;i<15;i++)for(let j=0;j<12;j++)
    f.box((i-7)*11.27/15,-2.795,-(j+.5)*.555,.744,.05,.548,flags[(i*7+j*3+i*j)%4])
  for(const k of sides){
    const end=face(f,k*5.635,-3.33,-k*pi/2)
    end.box(0,-1.27,-.16,6.66,3.06,.32,wall)
    for(const z of [-2.31,0,2.31])recess(face(end,z,0))
    const a=k<0?24.52:32.87,b=k<0?31.72:36.43
    root.box((a+b)/2,-1.27,-.738,b-a,3.06,.604,wall)
  }
  f.box(0,-1.27,-6.836,11.91,3.06,.352,wall)
  for(let i=0;i<5;i++)recess(face(f,(i-2)*2.254,-6.66))
  // Continue the hood's cheek walls down to the lowest tread.
  for(const k of sides)root.box(32.295+k*.707,-1.442,.355,.264,2.698,2.79,wall)
  for(let i=0;i<steps;i++){
    const z=stairTop-(i+.5)*tread,y=stairLevel(i+1)
    root.box(32.295,y-.103,z,1.15,.206,tread,stone)
    root.box(32.295,y-.023,z-tread/2,1.15,.046,.035,'#cab99f')
  }
  root.box(32.295,-.16,1.949,1.15,.52,.398,stone)
  root.box(32.295,-.24,2.339,1.15,.36,.382,stone)
  cryptVault(root)
}
