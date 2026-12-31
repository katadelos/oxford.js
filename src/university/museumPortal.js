import {material,reliefColour} from '../architecture/materials.js'
import {mouldings} from '../architecture/nearby.js'
import {glassFaces} from '../architecture/masonry/deepOpening.js'
import {section,archPath} from '../architecture/profiles.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {revolve,samples} from '../architecture/geometry/surfaces.js'
import {carving,blade,flower} from '../architecture/ornament/relief.js'
import {roundel} from '../architecture/gothic/tracery.js'
import {sides,pi} from '../architecture/range.js'
import {bath,stone,trim,rosettes,voussoirs} from './museumLights.js'

const oak=material('wood','#493329'),heart=material('wood','#563b2e')
const lip=material('wood','#694b37'),joint=material('wood','#261f1c')
const metal=material('iron','#333538'),brass=material('brass','#ae8c53')
const marble=material('ashlar','#e1d8c4'),hornton=material('ashlar','#8b8066')
const red=material('ashlar','#ab755c'),slab=material('ashlar','#c3b59c')

// NHLE 1081534. Irish limestone, Hornton marlstone and pale voussoirs.
// Aug 2024 at 440.38,-418.99 and 444.04,-409.45 for the two distinct
// chamfers inside the arch, carved band and six divisions to the oak.
// Project the surviving joinery back to 1907. Rebate, pulls, thickness
// of the doors, colours, lamp date and original risers uncertain.
const sill=.237,spring=2.77,r=1.527,rise=2.494,doorZ=-.891
const intrados=archPath(0,spring,r,rise,true,66)

function leaves(f){
  const draw=mouldings(f,1150),trace=stoneTrace(draw),glaze=stoneTrace(glassFaces(f,1150))
  const glazing=reliefColour('#3f4749'),board=doorZ+.044
  const outline=[[-r,sill],...intrados,[r,sill]]
  const at=x=>{
    const i=intrados.findIndex(([a])=>a>=x)
    const [a,b]=intrados[i-1],[u,v]=intrados[i]
    return b+(v-b)*(x-a)/(u-a)
  }
  const pane=(a,b,low,top)=>[[a,low],[a,top],[b,top],[b,low]]
  const pitch=.496
  function panel(path,inset=d=>insetContour(path,d)){
    let old=path,z=board
    for(const [offset,d,c] of [[.006,.05,lip],[.013,.05,heart],[.017,.045,heart],[.017,.04,joint],
      [.023,.033,lip],[.036,.017,oak],[.043,.017,joint],[.05,.022,heart],[.06,.026,heart]]){
      const contour=inset(offset)
      trace.bevel(c,old,z,contour,doorZ+d)
      old=contour
      z=doorZ+d
    }
    trace.plane(heart,z,old)
  }
  for(let i=-3;i<3;i++){
    const a=i*pitch+.037,b=(i+1)*pitch-.037
    for(const [low,top] of [[sill+.111,.927],[1.021,2.192]])panel(pane(a,b,low,top))
    const opening=pane(a,b,2.299,2.652)
    const cut=insetContour(opening,.016)
    trace.bevel(lip,opening,board,cut,doorZ+.023)
    trace.bevel(oak,cut,doorZ+.023,cut,doorZ-.013)
    glaze.plane(glazing,doorZ-.013,cut)
    const x=(a+b)/2
    // The four petals meet on a cross of lead carried into the rebate.
    f.box(x,2.476,doorZ-.006,.014,.341,.016,metal)
    f.box(x,2.476,doorZ-.006,.408,.014,.016,metal)
    const came=carving(f,{x,y:2.476,z:doorZ-.004,range:170,colour:metal})
    for(const k of sides)for(const t of sides)
      came.tube(samples(10,u=>[k*.079*(1-Math.cos(pi*u/2)),t*.079*(1-Math.sin(pi*u/2)),.002]),.005)
    const left=a,right=b
    let bottom=2.774
    const limit=Math.min(at(left),at(right))-.113
    for(let y=3.24;y<limit-.293;y+=.827){
      panel(pane(left,right,bottom,y))
      f.box(x,y+.038,doorZ+.015,b-a,.076,.056,oak)
      bottom=y+.076
    }
    const border=d=>{
      const a=left+d,b=right-d
      return [[a,bottom+d],...samples(16,t=>{
        const x=a+(b-a)*t
        return [x,at(x)-.074-d]
      }),[b,bottom+d]]
    }
    panel(border(0),border)
  }
  // The two halves meet under a narrow weather bead.
  trace.plane(oak,doorZ-.044,outline)
  trace.bevel(oak,outline,doorZ-.044,outline,board)
  for(let i=-3;i<=3;i++){
    const x=i*pitch,top=at(x),w=i===0?.091:.074
    f.box(x,(sill+top)/2,doorZ+.016,w,top-sill,.056,oak)
  }
  for(const [y,h] of [[sill+.055,.11],[.974,.094],[2.245,.107],[2.713,.122]])
    f.box(0,y,doorZ+.015,r*2,h,.056,oak)
  section(intrados,[[-.077,doorZ+.016],[-.054,board],[-.046,board+.007],
    [-.038,board+.007],[-.032,board],[0,board],[0,doorZ-.02]],(...p)=>draw(oak,...p))
  for(const [x,y] of [[0,2.77],[.496,2.194],[-.496,2.194]]){
    f.box(x,(y+sill)/2,board+.003,.007,y-sill,.006,joint)
    for(const k of sides)f.box(x+k*.012,(y+sill)/2,board+.005,.007,y-sill,.01,lip)
  }
  for(const k of sides){
    const g=carving(f,{x:k*.129,y:1.365,z:doorZ+.026,colour:brass,range:110})
    g.block(0,0,0,.058,.307,.009,.003)
    for(const y of [-.118,.118]){
      g.oval(0,y,.012,.022,.024,.012)
      g.oval(0,y*1.2,.009,.004,.004,.003,6)
    }
    g.tube([[0,-.118,.016],[0,-.114,.049],[0,-.089,.068],[0,.089,.068],[0,.114,.049],[0,.118,.016]],.012,{steps:10})
  }
}

// Vines spread from the impost towards the apex. The relief is
// interpretive. Leave the small medallion face plain at this scale.
function carvingBand(f){
  const axis=archPath(0,spring,r+.711,rise+.796,true,72)
  const g=carving(f,{colour:marble,range:265})
  for(const k of sides){
    const path=axis.filter(([x])=>x*k>.148)
    if(k>0)path.reverse()
    const vine=path.map(([x,y],i)=>{
      const [u,v]=path[Math.min(i+1,path.length-1)]
      const a=Math.atan2(v-y,u-x)
      const d=.084*Math.sin(i*.715)
      return [x-d*Math.sin(a),y+d*Math.cos(a),.09]
    })
    g.tube(vine,.018,{steps:7})
    for(let i=2;i<vine.length-3;i+=3){
      const [x,y,z]=vine[i],[u,v]=vine[i+1]
      const a=Math.atan2(v-y,u-x)-pi/2
      const bud=g.child(x,y,z,.235,a)
      for(const j of sides)blade(bud.child(0,-.155,0,.975,j*1.143),{width:.695,lobes:3,curl:.134,veins:true})
      if(i%2)flower(bud.child(0,.441,.084,.485),6)
    }
  }
  const top=spring+rise+.801
  g.slab(roundel(0,top,.203,0),.028,.088,.015)
  g.tint(stone).slab(roundel(0,top,.157,0),.108,.012,.004)
  g.tube(roundel(0,top,.181,0).map(([x,y])=>[x,y,.113]),.013,{loop:true})
}

// A scroll rising from the shoe braces the cantilever. The ribs bend
// over the globe and are caught between the two collars.
function sconce(f,k){
  const x=k*3.17,y=3.057,z=1.133
  const iron=carving(f,{colour:metal,range:185})
  iron.block(x,y,-.025,.132,.257,.071,.009)
  iron.block(x,y,.034,.043,.043,z+.055,.006)
  iron.tube(samples(40,t=>{
    const a=pi*(.44+2.54*t),r=.203*(1-t)+.024
    return [x,y-.22+r*Math.sin(a),.282+r*Math.cos(a)]
  }),.015)
  iron.tube([[x,y-.422,.28],[x,y-.422,.42],[x,y-.398,.56],[x,y-.356,.69],
    [x,y-.229,.854],[x,y-.127,.957],[x,y,1.025]],.017)
  for(const d of [0,.952])iron.oval(x,y,d+.061,.068,.071,.076)
  const centre=y+.35
  revolve(f,metal,[[y-.149,.003],[y-.089,.042],[y-.042,.026],[y-.027,.057],
    [y+.061,.051],[y+.073,.089],[y+.094,.097],[y+.124,.078],[y+.139,.096]],
    {x,z,steps:24,range:240})
  f.ball(x,centre,z,.221,.228,.221,'#d4d3bf')
  for(let i=0;i<8;i++){
    const a=i*pi/4
    iron.tube(samples(18,t=>{
      const u=pi*(t*.76+.12)
      return [x+.224*Math.sin(u)*Math.cos(a),centre+.231*Math.cos(u),z+.224*Math.sin(u)*Math.sin(a)]
    }),.007)
  }
  iron.tube(samples(36,t=>[x+.225*Math.sin(2*pi*t),centre,z+.225*Math.cos(2*pi*t)],true),.011,{loop:true})
  revolve(f,metal,[[centre+.198,.127],[centre+.221,.128],[centre+.26,.064],[centre+.269,.07],
    [centre+.284,.031],[centre+.311,.018],[centre+.346,.041],[centre+.369,.034],[centre+.425,.002]],
    {x,z,steps:24,range:240})
}

export function portal(f){
  const W=2.561,H=6.449
  f.aperture({part:'porch',x:0,base:sill,top:H,width:2*W})
  f.part('porch',{kind:'door',x:0,y:(sill+H)/2,z:doorZ,width:2*W,height:H-sill})
  const edge=archPath(0,spring,W,H-spring,true,66)
  const draw=mouldings(f,1200),trace=stoneTrace(draw)
  for(const k of sides){
    trace.plane(marble,0,[...edge.filter(([x])=>x*k>=0),[k*W,H]])
    for(const [a,b,d] of [[0,.179,-.817],[.179,.362,-.512],[.362,.558,-.264],[.558,1.034,.027]]){
      const w=b-a
      f.box(k*(r+(a+b)/2),(spring+sill)/2,d/2-.485,w,spring-sill,d+.97,bath)
      f.box(k*(r+(a+b)/2),spring-.147,d/2-.437,w,.24,d+.99,stone)
      f.box(k*(r+(a+b)/2),spring-.027,d/2-.404,w,.052,d+1.03,trim)
      const band=carving(f,{x:k*(r+(a+b)/2),y:spring-.148,z:d+.055,colour:trim,range:170})
      for(let i=0;i<Math.round(w/.15);i++){
        const u=w*((i+.5)/Math.round(w/.15)-.5)
        blade(band.child(u,-.114,0,.197,.24*k),{width:.817,lobes:3,curl:.15})
      }
    }
    sconce(f,k)
  }
  voussoirs(f,intrados,[[0,-.958],[0,-.808],[.016,-.791],[.023,-.791],[.031,-.796],[.047,-.791],
    [.179,-.57],[.179,-.517],[.193,-.503],[.232,-.503],[.232,-.478],[.337,-.29],
    [.362,-.282],[.362,-.252],[.516,-.04],[.516,.012],[.532,.034],[.558,.034]],
    [red,marble,hornton,marble],6)
  // The two curved boundaries have different centres. Join the bed
  // point for point rather than pushing a deep mitre up through the sill.
  const inner=archPath(0,spring,r+.554,rise+.593,true,66)
  for(let i=1;i<inner.length;i++){
    const last=i-1
    draw(marble,[...inner[last],.031],[...inner[i],.031],[...edge[i],0],[...edge[last],0])
  }
  section(inner,[[-.081,-.14],[-.081,.009],[-.066,.04],[-.022,.063],[.008,.063],[.024,.049],[.041,.008]],
    (...p)=>draw(trim,...p))
  for(const d of [.089,.149,.211]){
    const path=archPath(0,spring,W-d,H-spring-d,true)
    rosettes(f,path,.066,Math.round(159-15*d),.016)
  }
  carvingBand(f)
  leaves(f)
  const nose=profile(-.398,-.185).projection(.368).fillet(.134).projection(.013).drip(.014,.006)
    .projection(.021).ovolo(.011,.009).fillet(.032).weather(.029,.01).points
  for(let j=0;j<3;j++){
    const w=3.114+j*.134,y=sill-j*.081,z=.731+j*.388
    course(f,slab,[[-w,y,z],[w,y,z]],nose)
    f.box(0,y-.316,z-.223,w*2,.289,.419,slab)
    for(let i=-2;i<=2;i++)f.box(i*w*.397+.076*(j%2),y-.001,z-.183,.006,.004,.36,stone)
  }
  f.box(0,sill-.109,-.366,6.228,.218,1.433,slab)
}
