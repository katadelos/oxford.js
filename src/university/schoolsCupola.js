// Examination Schools, High Street. Paired arcade and the two glazed
// stages from July 2026 Street View (871.75,253.30 and 861.96,251.34).
// Earth 188°/0° elevation and 188°/90° plan at 863,269.4 give the
// relative tier heights and footprint. The fine neck, ball and vane
// disappear in photogrammetry and follow the High Street photograph.
import {Color} from 'three'
import {face,pi,sides} from '../architecture/range.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {revolve,sweep,samples,loft} from '../architecture/geometry/surfaces.js'
import {glassFaces,openingContour} from '../architecture/masonry/deepOpening.js'
import {ironBar} from '../architecture/craft/wrought.js'
import {diamondQuarries} from '../architecture/craft/leaded.js'

const lead=new Color('#555858'),dark=new Color('#303438'),edge=new Color('#88867d')
const metal=new Color('#494541'),glass=new Color('#879a9a')
const corners=Array.from({length:8},(_,i)=>i*pi/4)
const radius=r=>r/Math.cos(pi/8)
const rect=(w,b,h)=>[[-w/2,b],[-w/2,h],[w/2,h],[w/2,b]]
const bevel=[[-.024,0],[-.024,.014],[-.012,.028],[.012,.028],[.024,.014],[.024,0]]

function octagon(g,c,section){
  revolve(g,c,section.map(([y,r])=>[y,radius(r)]),
    {steps:8,start:-pi/8,faceted:true,caps:true,range:1600})
}

function arcade(b,w,y,top){
  const frame=stoneTrace(mouldings(b,950)),outside=rect(w,y,top)
  const sill=y+.949,spring=top-.55
  // A single opening with two scallops leaves the turned mullion clear.
  const arch=[[-.418*w,sill],...sides.flatMap(k=>samples(12,t=>[
    w*.209*(k-Math.cos(pi*t)),spring+.269*Math.sin(pi*t)]).slice(k>0?1:0)),[.418*w,sill]]
  for(const z of [0,-.128])frame.plane(z?dark:lead,z,outside,[arch])
  frame.bevel(edge,arch,0,arch,-.128)
  const panel=[[-.46,0],[-.46,.55],[-.19,.55],[-.19,.718],[.19,.718],[.19,.55],[.46,.55],[.46,0]]
  sweep(b,edge,panel.map(([x,h])=>[x*w,y+.056+h,.014]),bevel,{up:[0,0,1],loop:true})
  b.box(0,sill-.041,.007,w,.075,.191,'#858272')
  for(let j=-5;j<=5;j++)b.box(j*w/12,sill-.128,.044,w*.047,.085,.094,'#817966')
  revolve(b,edge,[[sill,.074],[sill+.112,.064],[sill+.166,.035],[spring-.241,.052],
    [spring-.168,.079],[spring-.114,.051],[spring-.057,.063],[spring+.04,.084]],
    {steps:10,z:-.043,caps:true})
}

function glazed(b,w,y,top,rows){
  const sill=y+.055,spring=top-.518
  const pane=openingContour({width:w-.171,sill,head:top-.207,rise:top-.207-spring,steps:8})
  const frame=stoneTrace(mouldings(b,940))
  frame.plane(lead,0,rect(w,y,top),[pane])
  frame.bevel(dark,pane,0,pane,-.073)
  sweep(b,edge,pane.map(([x,v])=>[x,v,.006]),bevel,{up:[0,0,1],loop:true})
  stoneTrace(glassFaces(b,940)).plane(glass,-.072,pane)
  diamondQuarries(b,pane,{z:-.052,pitch:.112,gauge:.012})
  for(let i=1;i<=rows;i++)b.box(0,sill+(spring-sill)*i/rows,-.029,w-.154,.029,.043,'#302f32')
  b.box(0,top-.117,.026,w,.04,.056,'#756957')
}

// The bottom curl rolls under its projecting shelf. A second, reversed
// scroll above the shelf climbs to a little outward-facing hook.
function brackets(g){
  const shelf=[[0,.061,.045],[.337,.066,.06],[.422,.116,.127],[.47,.116,.127],
    [.524,.157,.168],[.578,.157,.168]]
  loft(g,lead,shelf.map(([y,w,d])=>[[-w,y,-.061],[-w,y,2*d],[w,y,2*d],[w,y,-.061]]),
    {caps:true,smooth:false})
  const curl=(y,z,r)=>samples(20,t=>{
    const a=t*2.42*pi-.22,d=r*(.15+.85*t)
    return [0,y+d*Math.sin(a),z+d*Math.cos(a)]
  })
  const lower=curl(.213,.235,.134)
  lower.push([0,.385,.159],[0,.468,.086])
  const upper=curl(.814,.241,.183)
  upper.push([0,1.017,.183],[0,1.076,.105],[0,1.153,.078],[0,1.217,.116],
    [0,1.252,.193],[0,1.241,.248],[0,1.191,.257])
  for(const spine of [lower,upper]){
    sweep(g,metal,spine,[[-.031,-.054],[.031,-.054],[.031,.054],[-.031,.054]],
      {up:[1,0,0],smooth:true,closed:true,caps:true,range:185})
  }
  ironBar(g,[[0,.564,.234],[0,.658,.234]],{width:.051,depth:.091,up:[1,0,0],colour:metal})
}

function stage(g,y,top,r,next,rows){
  const w=2*r*Math.tan(pi/8)
  for(const a of corners){
    const b=face(g,r*Math.sin(a),r*Math.cos(a),a)
    if(rows)glazed(b,w,y,top,rows)
    else arcade(b,w,y,top)
    b.box(-w/2,(top+y)/2,-.013,.094,top-y,.111,'#706f67')
    b.cyl(0,top-.117,.048,.062,.062,.06,'#726049',12,0,pi/2)
  }
  if(rows)repeatRelief(g,corners.map(a=>{
    const yaw=a+pi/8,d=radius(r)
    return {x:d*Math.sin(yaw),z:d*Math.cos(yaw),yaw,y}
  }),brackets)
  octagon(g,dark,[[top-.034,r],[top+.017,r+.049],[top+.069,r+.049],[top+.106,r+.109],
    [top+.171,r+.109],[top+.198,r+.132],[top+.235,r+.132],[top+.25,next]])
  octagon(g,edge,[[top+.062,r+.059],[top+.087,r+.084]])
}

function crown(g){
  // Radius at each change of curvature, from the nearly upright skirt
  // through the shoulders to the thin neck below the ball.
  const profile=[[24.905,1.143],[25.175,1.112],[25.423,1.066],[25.623,.99],[25.774,.899],
    [25.977,.697],[26.161,.492],[26.314,.368],[26.481,.273],[26.695,.216],
    [26.948,.181],[27.167,.163],[27.316,.17]]
  octagon(g,lead,profile)
  for(const a of corners){
    const rib=face(g,0,0,a+pi/8)
    sweep(rib,edge,profile.map(([y,r])=>[0,y,radius(r)]),bevel,{up:[1,0,0]})
  }
  octagon(g,metal,[[27.299,.173],[27.348,.243],[27.425,.243],[27.472,.166],[27.51,.162]])
  revolve(g,metal,[[27.489,.163],[27.553,.111],...samples(12,t=>[
    27.896-.336*Math.cos(pi*t),.318*Math.sin(pi*t)+.017]),[28.258,.108],[28.31,.111],
    [28.654,.046],[28.731,.067],[28.783,.031],[30.448,.024],[30.531,.006]],
    {steps:16,caps:true,creases:[1,14,16],range:640})
}

function weatherVane(g){
  const bar=(b,path,width=.024)=>ironBar(b,path,{width,depth:width,colour:metal})
  const y=29.462
  for(const a of corners){
    const arm=face(g,0,0,a)
    bar(arm,[[0,y,0],[.643,y,0]])
    for(const k of sides)bar(arm,[[.308,y,0],[.423,y+k*.087,0],[.487,y+k*.078,0]])
    bar(arm,[[.586,y-.088,0],[.586,y+.089,0]])
  }
  const arrow=face(g,0,0,.258)
  for(const k of sides)bar(arrow,[[-.677,30.238+k*.128,0],[.052,30.238+k*.128,0]])
  bar(arrow,[[-.483,30.238,0],[.566,30.238,0]],.036)
  const trace=stoneTrace(mouldings(arrow,185))
  trace.plane(metal,0,[[.364,30.156],[.62,30.238],[.364,30.32],[.416,30.238]])
  trace.plane(metal,0,[[-.463,30.113],[-.463,30.363],[-.028,30.363],[-.028,30.113]])
}

export function lantern(f){
  const g=face(f,0,-5.93)
  f.part('cupola',{kind:'lantern',x:0,y:23.31,z:-5.93,width:4.16,height:14.45})
  octagon(g,lead,[[16.24,1.695],[17.431,1.695],[17.492,1.716],[17.53,1.716]])
  octagon(g,dark,[[17.505,1.18],[19.638,1.18]])
  stage(g,17.53,19.64,1.695,1.466,0)
  stage(g,19.89,22.176,1.466,1.218,4)
  stage(g,22.426,24.655,1.218,1.143,3)
  crown(g)
  weatherVane(g)
}
