// The small boiler house on Quinton's 1902 plan (Woolley, fig.20)
// constrains the choice of boiler. A vertical shell, fire and cleaning
// doors after Encyclopaedia Britannica (1911), Boiler, fig.4. Fittings,
// coal bunk and the flue into a buried duct are reconstruction.
import {placed} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {samples,sweep} from '../../architecture/geometry/surfaces.js'
import {stockLoft} from '../../architecture/geometry/stock.js'
import {boiler,bunker} from '../../survey/cooperPlant.js'

const {PI,sin,cos}=Math,half=PI/2
const black=material('iron','#292828'),blue=material('iron','#404c50')
const steel=material('iron','#746d62'),brass=material('brass','#ce9449')
const brick=material('brick','#863f2f'),wood=material('wood','#71563e')
const tube=samples(12,t=>[cos(2*PI*t),sin(2*PI*t)],true)
const both=[-1,1]

function instruments(f){
  // Round gauge case with a brass bezel. A single red line on the
  // enamel scale stands apart from the steel tip of the needle.
  const y=1.886
  f.cyl(0,y,.688,.045,.045,.232,brass,14,0,half)
  f.cyl(0,y,.793,.163,.163,.084,black,32,0,half)
  f.cyl(0,y,.838,.157,.157,.02,brass,32,0,half)
  f.cyl(0,y,.849,.142,.142,.006,'#e4d9bd',32,0,half)
  for(let i=-10;i<=10;i++){
    const a=i*.225
    f.box(.113*sin(a),y+.113*cos(a),.855,.005,i%5?.019:.039,.004,i===6?'#a32c18':black,0,-a)
  }
  f.beam(-.013,y-.031,.863,.043,y+.1,.863,.009,black)
  f.cyl(0,y,.865,.018,.018,.015,brass,10,0,half)
  // Sight glass and drain cock on the right, the brass ties serving
  // as the two guards. Keep the water below the top union.
  const g=placed(f,0,0,.55,0)
  for(const h of [1.286,1.816]){
    g.cyl(0,h,.71,.033,.033,.232,brass,16,0,half)
    g.cyl(0,h,.758,.046,.046,.132,brass,12)
    g.cyl(0,h,.831,.016,.016,.084,steel,8,0,half)
    g.box(0,h,.868,.093,.014,.021,brass,0,.49)
  }
  for(const k of both)g.cyl(.035*k,1.55,.779,.005,.005,.547,brass,8)
  g.cyl(0,1.55,.758,.017,.017,.532,'#bec6bb',12)
  g.cyl(0,1.43,.758,.018,.018,.289,'#697d7c',12)
  g.cyl(0,1.182,.758,.022,.022,.159,brass,8)
}

function furnace(f){
  f.box(0,.09,0,1.581,.18,1.572,brick)
  f.cyl(0,1.28,0,.657,.657,2.2,blue,40)
  f.cyl(0,2.435,0,.558,.653,.132,blue,40)
  for(const y of [.22,1.019,2.328]){
    f.cyl(0,y,0,.679,.679,.079,black,40)
    for(let j=0;j<32;j++){
      const a=j*PI/16
      f.ball(.673*sin(a),y,.673*cos(a),.018,.018,.018,steel)
    }
  }
  f.box(0,.365,.613,.578,.201,.182,black)
  f.box(0,.371,.713,.44,.108,.024,'#963512')
  for(let i=-4;i<=4;i++)f.box(i*.05,.37,.73,.036,.117,.026,steel)
  for(const [z,r,c] of [[.613,.287,black],[.696,.242,steel],[.742,.228,black]])
    f.cyl(0,.738,z,r,r,.094,c,24,0,half)
  for(const k of both){
    f.box(-.116,.738+k*.113,.8,.318,.044,.033,steel)
    f.cyl(-.269,.738+k*.113,.798,.027,.027,.112,black,12)
    f.cyl(-.055,.738+k*.113,.818,.015,.015,.024,black,6,0,half)
    const p=placed(f,0,0,k*1.18,0)
    p.cyl(0,1.409,.644,.169,.169,.119,black,24,0,half)
    p.box(0,1.409,.723,.379,.043,.038,steel)
    p.cyl(0,1.409,.752,.037,.037,.052,black,6,0,half)
  }
  f.cyl(.147,.733,.824,.038,.038,.087,steel,12,0,half)
  f.beam(.141,.737,.862,.346,.679,.864,.027,black)
  f.cyl(.35,.686,.864,.024,.024,.132,wood,10)
  instruments(f)
  // Main and low return penetrate the partition at different heights.
  const entry=3.886-boiler[0]
  for(const [y,r,u] of [[.228,.033,-.588],[2.72,.046,-.379]]){
    f.cyl((entry+u)/2,y,0,r,r,u-entry,black,16,half)
    f.ball(entry,y,0,r*1.28,r*1.28,r*1.28,black)
    for(const x of [-1.13,-.946])f.cyl(x,y,0,r+.028,r+.028,.04,steel,14,half)
  }
  f.cyl(-.379,2.58,0,.048,.048,.282,black,16)
  f.ball(-.379,2.72,0,.065,.065,.065,black)
  f.cyl(-.743,2.72,0,.076,.076,.159,brass,16,half)
  f.cyl(-.743,2.72,.116,.029,.029,.219,brass,12,0,half)
  f.cyl(-.743,2.72,.225,.087,.087,.026,black,16,0,half)
  // Turn away from the steam take-off before dropping beside the shell.
  const path=[[0,2.482,0],[0,2.807,0],[.043,2.937,0],[.156,2.984,0],
    [.626,2.984,0],[.772,2.94,0],[.849,2.8,0],[.849,.195,0]]
  sweep(f,black,path,tube,{range:90,scale:()=>.148,closed:true,smooth:true,up:[0,0,1]})
  for(const h of [.67,2.655])f.cyl(.849,h,0,.169,.169,.059,steel,20)
  f.box(.849,.143,0,.41,.286,.467,brick)
}

const lump=stockLoft('cooper-coal',[
  [[-.42,-.32],[-.15,.44],[.325,.44],[.438,.14],[.359,-.31]],
  [[-.46,-.21],[-.215,.419],[.197,.44],[.47,.185],[.429,-.395]],
  [[-.36,-.135],[-.16,.148],[.067,.289],[.304,.113],[.146,-.263]]
].map((ring,i)=>ring.map(([x,z])=>[x,[-.5,.11,.5][i],z])))
const coal=['#2a2726','#373334','#232025'].map(tint=>lump(material('iron',tint)))

function bunkerLoad(f){
  const [,,w,d]=bunker
  for(const k of both){
    f.box(0,.417,k*(d-.05)/2,w,.834,.05,wood)
    for(const j of both)f.box(j*(w-.07)/2,.428,k*(d-.121)/2,.071,.856,.072,black)
    const courses=k===1?6:2
    for(let i=0;i<courses;i++)f.box(k*(w-.056)/2,(i+.5)*.139,0,.056,.135,d-.1,wood)
  }
  f.box(0,.109,0,w-.114,.218,d-.102,'#2b2828')
  f.box(.131,.371,0,.831,.316,d-.11,'#272425',0,.618)
  for(let i=-6;i<=6;i++)for(let j=-3;j<=3;j++){
    const a=i*2.371+4.89*j,x=j*.136+.027*sin(a),z=i*.144+.033*cos(a)
    const y=.247+Math.max(0,x+.296)*.74+.031*cos(a*1.9)-.069*z*z
    f.box(x,y,z,.203+.046*sin(i),.178,.222,coal[(i+j+9)%3],a,.31*cos(a),.44*sin(a))
  }
  // The shovel stands on its toe in the coal.
  f.box(-.26,.42,-.603,.044,.315,.224,black,0,.19)
  f.beam(-.26,.51,-.603,.038,1.44,-.603,.039,wood)
  for(const k of both)f.beam(.027,1.405,-.603,.076,1.533,-.603+k*.079,.025,black)
  f.cyl(.076,1.533,-.603,.023,.023,.189,wood,12,0,half)
}

export function boilerHouse(f){
  furnace(placed(f,boiler[0],-boiler[1],0,0))
  bunkerLoad(placed(f,bunker[0],-bunker[1],0,0))
}
