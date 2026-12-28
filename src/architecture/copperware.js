// John Fuller, Art of Coppersmithing (1904), p.7, describes the window
// of a Dorking ironmonger. A precedent for the goods, not a record of
// Isons. POX0101872 only catches a sliver of their shop beside the inn.
import {material,reliefColour} from './materials.js'
import {revolve,samples,sweep} from './geometry/surfaces.js'
import {face,pi,sides} from './range.js'
import {placed,retain} from '../core/placement.js'
import {hammer,pan,plane,tongs} from './workshopStock.js'

const brass=material('brass','#ce9548'),copper=reliefColour('#cf7542','brass')
const bright=reliefColour(brass),iron=reliefColour('#453f36','iron')
const beech=material('wood','#885236'),green=material('paint','#41513a'),oak=material('wood','#735139')
const range=95,inch=.0254
const tube=samples(12,t=>[Math.cos(t*pi*2),Math.sin(t*pi*2)],true)
const strap=[[-.002,-.009],[.002,-.009],[.002,.009],[-.002,.009]]

function lid(g,r,h){
  const turn=(c,profile)=>revolve(g,c,profile.map(([u,v])=>[h+r*u,r*v]),
    {steps:20,range,caps:true})
  turn(copper,[[0,.945],[.063,1],[.085,.995],[.131,.837],[.213,.408],[.25,.317]])
  turn(bright,[[.233,.311],[.27,.292],[.319,.18],[.428,.124],[.512,.24],[.571,.233],[.611,.115]])
}

// Figs 110–118 and p.68. Circumference and strip depth precede the
// raising of the shoulder. The straps turn around the end of a barrel
// grip, leaving room for the finial when the lid is lifted and tilted.
export function kettle(f,x,y,z,inches,angle=0){
  const g=placed(f,x,z,angle,y)
  const r=inches*inch/(2*pi)
  revolve(g,copper,[[0,.801],[.035,.878],[.162,.97],[.331,1],[1.081,1],[1.175,.983],
    [1.257,.897],[1.334,.728],[1.374,.553],[1.411,.54],[1.42,.571],[1.46,.57]]
    .map(([u,v])=>[u*r,v*r]),{steps:24,caps:true,range,creases:[4,9]})
  lid(g,r*.558,r*1.455)
  const spout=[[-.94,.518],[-1.135,.548],[-1.246,.646],[-1.322,.849],[-1.392,1.187],
    [-1.47,1.362],[-1.577,1.447],[-1.695,1.478]]
  sweep(g,copper,spout.map(([u,v])=>[u*r,v*r,0]),tube,
    {range,closed:true,up:[0,0,1],scale:t=>r*(.197-.111*t+.014*Math.pow(t,15))})
  const grip=retain(g,'kettle-mounts')
  grip.cyl(0,2.239*r,0,.104*r,.104*r,r*1.151,beech,12,pi/2)
  for(const k of sides){
    grip.cyl(k*r*.551,2.239*r,0,r*.11,r*.11,.009,brass,12,pi/2)
    sweep(g,bright,[[.739,1.298],[.593,1.372],[.625,1.563],[.756,1.69],[.786,1.894],
      [.729,2.047],[.588,2.144],[.545,2.247]].map(([u,v])=>[u*r*k,v*r,0]),
      strap,{range,closed:true,caps:true,up:[0,0,1]})
    for(const j of sides)grip.ball(.696*k*r,1.349*r,.006*j,.003,.003,.003,brass)
  }
}

// Fig. 153. Long conical spout starting close to the foot, a short
// socket beside it taking the wooden side handle. Keep the sockets
// clear of each other when the pot stands in profile on the shelf.
export function coffeePot(f,x,y,z,h,angle){
  const g=placed(f,x,z,angle,y),r=.299*h
  revolve(g,copper,[[0,r],[.012*h,r*1.02],[.026*h,r*.978],[.24*h,r*.833],
    [.61*h,r*.699],[.985*h,r*.65],[h,r*.674]],{steps:16,range,caps:true})
  lid(g,r*.684,h)
  sweep(g,copper,[[-.205,.224],[-.231,.335],[-.383,.791],[-.428,.993]]
    .map(([x,y])=>[h*x,h*y,0]),tube,{range,up:[0,0,1],closed:true,scale:t=>h*(.064-.035*t)})
  const handle=face(g,0,0,-.647)
  sweep(handle,bright,[[h*.17,h*.523,0],[h*.353,h*.604,0]],tube,
    {up:[0,0,1],range,closed:true,scale:t=>h*(.036+.017*t)})
  sweep(handle,iron,[[h*.329,h*.593,0],[h*.551,h*.694,0],[h*.625,h*.727,0]],tube,
    {up:[0,0,1],range,closed:true,caps:true,scale:t=>h*(.044+.011*t)})
}

// Fig. 210. 15 inches over the wire, 14 at bottom, 4½ deep.
// Smaller sizes keep that batter. Rivet both feet of each loop.
function preservingPan(f,x,y,z,inches){
  const g=placed(f,x,z,0,y),r=inches*inch/2,h=.6*r
  revolve(g,copper,[[0,.892*r],[.014*r,.932*r],[h-.007,r-.004],[h-.006,r],
    [h-.002,r+.002],[h,r],[h,r-.006],[.008,.929*r],[.005,.91*r]],{steps:24,range,caps:true,creases:[2,6]})
  for(const k of sides){
    const ears=[[-.24,-.03,.952],[-.21,.004,.982],[-.189,.021,1],[.189,.021,1],[.21,.004,.982],[.24,-.03,.952]]
    sweep(g,bright,ears.map(([a,b,d])=>[k*r*d,h+b,r*a]),tube,{range,closed:true,scale:()=>.005,up:[1,0,0]})
    for(const j of sides)g.ball(k*.948*r,h-.027,.232*r*j,.006,.006,.006,{ornament:brass.tint,...brass})
  }
}

// The tinned underside of a lid, hung from the knob in a recessed
// hook on the backing. The ring catches a narrow line of light.
function hangingLid(f,x,y,r){
  const g=retain(f,'pan-lid')
  const plate=material('iron','#c6bab0'),edge=material('brass','#cf7542')
  g.cyl(x,y,.171,.017,.017,.081,material('iron','#453f36'),10,0,pi/2)
  g.cyl(x,y,.208,r,r*.86,.037,edge,24,0,pi/2)
  g.cyl(x,y,.229,r*.955,r*.955,.006,plate,24,0,pi/2)
  g.cyl(x,y,.24,r*.954,r*.891,.021,edge,24,0,pi/2)
  g.cyl(x,y,.251,r*.906,r*.906,.005,plate,24,0,pi/2)
  g.cyl(x,y,.256,.021,.014,.012,brass,12,0,pi/2)
}

function podium(f,x,y,w,h){
  const p=retain(f,'display-block')
  p.box(x,y+h/2,.346,w,h,.349,green)
  p.box(x,y+h-.022,.346,w+.012,.044,.367,oak)
  p.box(x,y+h-.047,.519,w,.008,.008,brass)
  return y+h
}

// A different run at each height. Divide by actual lights, with the
// largest set in the middle of the wide case and air above small tools.
export function ironShelf(f,x,y,w,lights,row){
  const span=w/lights
  for(let i=0;i<lights;i++){
    const p=face(f,x+span*(i+.5-lights/2),0)
    // The central light of the tallest display has its own
    // silhouette. Smaller cases use a single battery at each level.
    const light=i%3
    if(row===2&&light===1){
      const h=podium(p,.038,y,.556,.139)
      coffeePot(p,.04,h,.333,.364,-.11)
      for(const k of sides)pan(p,k*.516,y,.347,k>0?0:1)
    }else if(row===2&&light===2){
      for(const [u,d] of [[-.428,10],[-.072,12],[.299,14]]){
        const h=(d-9)*.043
        preservingPan(p,u,podium(p,u,y,.309,h),.355,d)
        if(d>10)hangingLid(p,u,y+h+.228,d*.009)
      }
    }else if(row===2&&light===0){
      const h=podium(p,.112,y,.48,.081)
      coffeePot(p,.098,h,.349,.303,.15)
      pan(p,-.327,y,.321,0)
      if(span>1.56)plane(p,.536,y,.362)
    }else if(row===1&&light===0){
      const h=podium(p,-.16,y,.733,.094)
      pan(p,-.353,h,.373,1)
      kettle(p,.046,h,.337,26,pi-.437)
      coffeePot(p,.41,y,.349,.411,.23)
    }else if(row===1&&light===1){
      for(const k of sides)hangingLid(p,k*.421,y+.337,.173)
      kettle(p,0,podium(p,0,y,.344,.074),.365,28,.308)
    }else if(!row&&light===0){
      kettle(p,.031,podium(p,.022,y,.456,.186),.347,32,.21)
      for(const k of sides){
        kettle(p,k*.401,y,.33,k<0?24:20,k<0?-.31:pi+.148)
        if(span>1.52)hangingLid(p,k*.517,y+.421,k<0?.122:.097)
      }
    }else if(row===1){
      const panel=retain(p,'tool-board')
      panel.box(0,y+.296,.207,.798,.592,.044,oak)
      for(const k of sides){
        panel.box(.392*k,y+.279,.242,.036,.552,.038,green)
        panel.box(0,y+.288+k*.271,.242,.807,.037,.038,green)
      }
      for(const [v,n] of [[.131,0],[.313,1],[.469,2]]){
        const u=n===1?-.043:.043
        for(const k of sides)panel.cyl(u+k*.166,y+v-.006,.282,.009,.009,.11,brass,8,0,pi/2)
        tongs(p,u-.1,y+v,.278)
      }
      plane(p,-.148,y,.433)
      hammer(p,.116,y,.452)
      if(span>1.56)for(const k of sides)plane(p,k*.614,y,.369)
    }else if(!row&&light===1){
      preservingPan(p,0,y,.354,15)
      hangingLid(p,0,y+.377,.177)
      for(const k of sides){
        pan(p,k*.425,podium(p,k*.425,y,.362,k>0?.161:.074),.347,k>0?1:0)
        if(span>1.72)preservingPan(p,k*.727,y,.368,9)
      }
    }else{
      const top=podium(p,-.032,y,.706,.074)
      coffeePot(p,-.185,top,.318,.365,.185)
      coffeePot(p,.189,top,.317,.292,pi-.279)
      for(const k of sides){
        if(span>1.68)kettle(p,k*.592,y,.347,22,k>0?pi-.38:-.218)
        else preservingPan(p,k*.507,y,.351,9)
      }
    }
  }
}
