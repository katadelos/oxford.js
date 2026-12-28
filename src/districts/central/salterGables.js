import {Color} from 'three'
import {face,pi,sides,trim,iron,gilt} from '../../architecture/range.js'
import {mouldings,repeatRelief} from '../../architecture/nearby.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {runMoulding} from '../../architecture/geometry/moulding.js'
import {archPath} from '../../architecture/profiles.js'
import {revolve,samples} from '../../architecture/geometry/surfaces.js'
import {pathWall} from '../../architecture/masonry/curvedRange.js'
import {swag,scroll,garland,rosette} from '../../architecture/ornament/relief.js'
import {cornice,courses,feldon,glass,milton,string} from './salterBays.js'

export function coping(f,line,z){
  runMoulding(f,{path:line.map(([x,y])=>[x,y,z]),colour:trim,plane:'elevation',
    section:[[-.06,-.32],[-.06,.126],[.028,.126],[.066,.072],[.112,.072],[.112,-.32]]})
}

// Two recessed semicircular lights and a round vent in the large gable.
// Each of the shop gables has a single square-headed group instead.
export function crown(model,id,s,w,hall=false){
  const f=model.elevation(id,face(s,0,-.21),{width:w,base:11.94,top:hall?18.05:16.19})
  const e=w/2
  const side=hall?[[e,14.62],[e-.56,14.69],[3.55,14.89],[3.02,15.21],[2.67,15.62],[2.47,16.09],
    [2.1,16.09],[2.1,16.46],[1.43,16.46]]:
    [[e,12.37],[e-.24,13.36],[e-.52,13.93],[1.95,14.49],[1.7,14.84],[1.58,15.29],[1.26,15.29]]
  const [r,y]=side.at(-1)
  const line=[...side.map(([x,h])=>[-x,h]),...archPath(0,y,r,hall?1.53:.87,false,9).slice(1,-1),...side.reverse()]
  const outline=[[-e,11.94],...line,[e,11.94]]
  const holes=[],trace=stoneTrace(mouldings(f,1600))
  // The window emitter supplies the curved spandrels in the rectangular
  // rebate. Trace the same cut through both leaves of the gable.
  f.cut=(x,y,w,h)=>{
    holes.push([[-1,-1],[-1,1],[1,1],[1,-1]].map(([u,v])=>[x+u*w/2,y+v*h/2]))
    return -.12
  }
  if(hall){
    for(const k of sides){
      const x=k*w/4
      f.opening({id:k<0?'left':'right',kind:'fan',x,y:13.83,width:2.74,height:1.72,lights:6,rows:2,trim:iron})
      coping(f,archPath(x,13.32,1.47,1.47,false),.025)
      for(let i=-3;i<=3;i++){
        const a=i*pi/9
        f.box(x+1.56*Math.sin(a),13.32+1.56*Math.cos(a),.07,.285,i?.24:.39,.245,trim,0,-a)
      }
    }
    const loop=samples(24,t=>[.425*Math.cos(2*pi*t),15.78+.425*Math.sin(2*pi*t)],true)
    holes.push(loop)
    f.part('oculus',{kind:'oculus',x:0,y:15.78,z:0,width:.85,height:.85})
    trace.plane(glass,-.17,loop)
    for(let i=-2;i<=2;i++)f.box(0,15.78+i*.136,-.069,.8-.086*Math.abs(i),.055,.107,iron,0,0,.36)
    runMoulding(f,{path:loop.map(p=>[...p,0]),plane:'elevation',loop:true,colour:trim,
      section:[[0,-.1],[0,.056],[.086,.126],[.18,.126],[.195,-.05]]})
    for(const k of sides)coping(f,[[k*.074,16.78],[k*.93,16.44]],.077)
  }else{
    f.opening({id:'attic',kind:'fixed',x:0,y:13.19,width:3.44,height:1.28,lights:6,rows:3,trim:iron})
    for(const k of sides){
      f.box(k*.729,13.19,.041,.149,1.28,.273,trim)
      f.box(k*1.742,13.19,.023,.151,1.28,.213,trim)
    }
    runMoulding(f,{path:[[-1.98,13.83,0],[1.98,13.83,0]],section:cornice,colour:trim})
    // Shallow lunette under the festoon (01_01a), set back behind
    // the upper window cornice and divided by two narrow bars.
    const segment=archPath(0,14.128,.462,.271,false)
    holes.push(segment)
    trace.plane(glass,-.114,segment)
    for(const k of sides)f.box(k*.15,14.25,-.063,.031,.26,.042,iron)
    coping(f,archPath(0,14.128,.526,.327,false),.048)
  }
  const h=hall?15.48:15.338
  swag(f,{y:h,size:hall?1:.73,z:.045,colour:trim,folds:4})
  for(const k of sides)scroll(f,{x:k*(hall?1.31:.98),y:h-.32,size:.47,z:.028,colour:trim})
  trace.plane(milton,0,outline,holes)
  trace.plane(milton,-.32,outline,holes)
  for(const p of [outline,...holes])trace.bevel(milton,p,0,p,-.32)
  coping(f,line,0)
}

// An octagonal oriel carried by the door hood. The rear facets disappear
// into the studio, but the drum and its lead roof continue all round.
export function lantern(model,door){
  const centre=face(door,0,-.64)
  const radius=1.81,apothem=radius*Math.cos(pi/8),width=2*radius*Math.sin(pi/8)
  const plan=samples(8,t=>[radius*Math.sin(2*pi*t-3*pi/8),radius*Math.cos(2*pi*t-3*pi/8)],true)
  const openings=[],panels=[]
  for(let i=0;i<8;i++){
    const a=(i-1)*pi/4
    const f=model.elevation('turret-'+(i+1),face(face(centre,0,0,a),0,apothem),{width,base:4.02,top:14.86})
    if(i>3&&i<7)continue
    for(const [j,sill] of [4.84,8.95,13.02].entries()){
      const height=j===2?1.48:2.51
      openings.push({at:(i+.5)*width,width:1.135,sill,head:sill+height,glazing:glass,
        joinery:{lights:4,transoms:Array.from({length:j===2?3:5},(_,i)=>sill+(i+1)*height/(j===2?4:6)),
          gauge:.033,colour:new Color(iron)}})
      f.part('light-'+j,{kind:'path-opening',x:0,y:sill+height/2,z:0,width:1.135,height})
      f.box(0,sill+height/2,0,.106,height,.19,trim)
      if(j<2)f.box(0,sill+1.39,.035,width,.137,.22,trim)
    }
    panels.push({x:apothem*Math.sin(a),y:12.31,z:apothem*Math.cos(a),yaw:a})
  }
  pathWall(centre,{plan,closed:true,thickness:.18,base:4.02,top:14.89,wall:milton,openings,
    courses:[...courses,{y:4.05,section:string,colour:feldon},{y:14.53,section:cornice,colour:feldon}]})
  // Taunt's date precedes the later beehive. Only the shallow
  // hanging garlands of the original polygonal frieze encircle it.
  repeatRelief(centre,panels,p=>{
    garland(p,{y:.072,width:1.09,drop:.269,count:8,colour:trim})
    rosette(p,{x:-.547,y:.092,z:.133,size:.207,petals:5,colour:trim})
  })
  const copper='#5d796d'
  const bell=[[14.84,1.88],[14.96,1.88],[15.07,1.56],[15.39,1.22],[15.71,1.05],[15.99,1.02],
    [16.06,1.12],[16.19,1.12],[16.46,.947],[16.7,.614],[16.86,.26],[16.95,.14]]
  revolve(centre,new Color(copper),bell,{start:-pi/8,steps:8,faceted:true,caps:true,range:1600})
  for(let i=0;i<8;i++){
    const f=face(centre,0,0,i*pi/4-pi/8)
    for(let j=1;j<bell.length;j++)f.beam(0,...bell[j-1],0,...bell[j],.05,'#435c51')
  }
  centre.cyl(0,17.72,0,.032,.057,1.66,iron,8)
  centre.ball(0,17.16,0,.167,.173,.167,gilt)
  centre.box(0,17.94,0,1.13,.048,.049,{ornament:iron})
  centre.box(0,17.94,0,.049,.048,1.13,{ornament:iron})
  centre.beam(-.46,18.16,0,.47,18.42,0,.055,{ornament:iron})
  centre.ball(-.37,18.2,0,.13,.15,.055,gilt)
}
