// Glass and pewter measures. The barrel is drawn from a section through
// the heel and lip. Fill is a fraction of usable height above the punt.
import {placed} from '../core/placement.js'
import {reliefColour} from './materials.js'
import {bottleGlass} from './plateGlass.js'
import {arcSteps,revolve,samples,sweep} from './geometry/surfaces.js'
import {cubicPath} from './geometry/curves.js'

const range=95,tau=2*Math.PI
const edge=reliefColour('#bbc9c4','glaze'),bright=reliefColour('#d9e2df','glaze')
const pewter=reliefColour('#a7a598','iron'),oxide=reliefColour('#706e63','iron')
const rim=reliefColour('#d0cdbf','iron')

// Let surface tension carry the drink up the wall. A thin ring of
// bubbles survives against the pewter even when the head has fallen.
function liquid(p,base,top,radius,beer,foam){
  const r=radius(top),steps=arcSteps(r,tau,.00018)
  revolve(p,reliefColour(beer?'#89431a':'#ba7026','glaze'),
    [[base,radius(base)],[top+.0015,r],[top+.00045,r-.0006],[top,r-.0028]],
    {range,steps,caps:true})
  if(foam){
    const full=foam>.003
    revolve(p,reliefColour('#f1dfba','paint'),
      [[top+.0015,r],[top+foam+.001,radius(top+foam)],[top+foam,r-.0035],
       [top+foam*.93,r*.65],[top+foam*.77,r*.52]],
      {range,steps,caps:full,radius:(u,a)=>u>r*.7?u:u+.003*Math.sin(5*a)+.0013*Math.cos(9*a)})
  }
}

function tumbler(f,x,y,z,h,r,fill,beer){
  const p=placed(f,x,z,0,y)
  const foot=beer?.796*r:.91*r,base=beer?.011:.016,steps=arcSteps(r,tau,.00013)
  const mouth=r-.0024,inner=y=>foot-.0025+(mouth-foot+.0025)*(y-base)/(h-base)
  // The underside rests on a narrow ground ring. Return the wall
  // through the fire-rounded lip to the gently dished inner bottom.
  bottleGlass(p,0,0,0,[[.002,.0004],[.0015,foot*.6],[.0003,foot-.005],
    [0,foot-.003],[.0007,foot-.0016],[.0027,foot-.0004],[.005,foot],
    [base,foot+.0003],[h-.0013,r],[h-.0004,r-.00035],[h,r-.0012],
    [h-.0004,r-.002],[h-.0013,mouth],[base+.004,inner(base+.004)],
    [base+.0013,inner(base)-.001],[base,inner(base)-.004],[base,.0004]],steps)
  revolve(p,edge,[[0,foot-.0039],[.0003,foot-.002],[.0013,foot-.0008]],{range,steps})
  revolve(p,bright,[[h-.0007,r-.00008],[h-.00014,r-.00046],[h+.0001,r-.0012],
    [h-.00032,r-.0022],[h-.0008,r-.00245]],{range,steps})
  // Ground facets on the thick whisky heel stop at a rounded shoulder.
  if(!beer)for(let j=0;j<10;j++){
    revolve(p,edge,[[.004,foot],[base,foot+.00055],[.021,foot+.00077],[.023,foot+.00068]],
      {start:j*tau/10,angle:.052,steps:2,range})
  }
  if(fill>0)liquid(p,base,base+(h-.012-base)*fill,inner,beer,beer&&fill>.34?.005:0)
}

export function aleGlass(f,x,y,z,fill=.7){tumbler(f,x,y,z,.135,.0395,fill,true)}
export function whisky(f,x,y,z,fill=.29){tumbler(f,x,y,z,.089,.036,fill,false)}

export function tankard(f,x,y,z,full=true,yaw=0){
  const p=placed(f,x,z,yaw,y),steps=arcSteps(.054,tau,.00019)
  revolve(p,pewter,[[0,.052],[.004,.0538],[.006,.054],[.011,.054],[.014,.05],[.018,.05],[.021,.048],
    [.036,.048],[.038,.049],[.04,.048],[.112,.042],[.114,.043],[.116,.042],[.125,.042],
    [.129,.045],[.132,.0447],[.133,.0437],[.133,.041],[.131,.04],[.126,.039],[.021,.045],[.012,.042]],
    {steps,range,creases:[3,4,5,6,7,9,10,12,13,19],caps:true})
  const bow=cubicPath([.04,.11,0],[
    [[.059,.124,0],[.083,.119,0],[.081,.086,0]],
    [[.079,.057,0],[.067,.043,0],[.045,.037,0]]],.00024)
  const section=samples(14,t=>[.006*Math.sin(tau*t),.007*Math.cos(tau*t)],true)
  sweep(p,pewter,bow,section,{closed:true,range,up:[0,0,1],smooth:true,scale:t=>1+.32*Math.sin(t*Math.PI)})
  // Broad soldered ears fix the bow to the taper at both ends.
  for(const [u,h] of [[.0419,.11],[.048,.037]]){
    p.ball(u,h,0,.0039,.011,.014,{role:'iron',tint:'#99998f'})
  }
  revolve(p,rim,[[.129,.04515],[.131,.0451],[.1327,.0444],[.1332,.0437],[.1332,.041]],
    {steps,range})
  for(const [h,u] of [[.024,.0481],[.109,.04236]])
    revolve(p,oxide,[[h,u],[h+.0017,u-.00014]],{steps,range})
  if(full)liquid(p,.021,.103,y=>.045-(y-.021)*.006/.105,true,.0024)
}

// A dipped and banded earthenware crock. The neck roll is part of
// the thrown wall. Only the top of the foot ring bears the colour.
export function crock(p,{x,y,z,body,band,height=.212,radius=.082}){
  const ceramic=ink=>reliefColour(ink.tint??ink,'ceramic')
  const section=[[.003,.034],[0,.037],[0,.045],[.002,.049],[.009,.053],[.013,.054],
    [.017,.054],[.02,.052],[.023,.047],[.03,.051],
    ...cubicPath([.03,.051],[
      [[.048,.072],[.062,.082],[.079,.082]],
      [[.126,.082],[.144,.044],[.18,.044]]
    ],.00021).slice(1),
    [.196,.046],[.199,.052],[.201,.054],[.209,.054],[.212,.052],[.212,.046],
    [.21,.042],[.196,.04],[.18,.037],
    ...cubicPath([.18,.037],[
      [[.144,.037],[.126,.075],[.079,.075]],
      [[.045,.075],[.013,.031],[.013,.024]]
    ],.00032).slice(1)]
  const profile=points=>points.map(([v,r])=>[y+v*height/.212,r*radius/.082])
  const steps=arcSteps(radius,tau,.00021)
  revolve(p,ceramic(body),profile(section),{x,z,steps,range,caps:true,creases:[1,2,6,8]})
  const stripe=ceramic(band)
  for(const [a,b] of [[.176,.178],[.181,.189],[.192,.1935]]){
    const rim=v=>.04435+.002*Math.max(0,(v-.18)/.016)
    revolve(p,stripe,profile([[a,rim(a)],[b,rim(b)]]),{x,z,steps,range})
  }
}
