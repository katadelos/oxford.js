import {Color} from 'three'
import {retain} from '../../core/placement.js'
import {loft} from '../../architecture/geometry/surfaces.js'
import {face,pitch,arch,stack,pi,sides,oak,trim,brick,gilt} from '../../architecture/range.js'
import {recessedShop} from '../../architecture/shopfront.js'
import {carving} from '../../architecture/ornament/relief.js'
import {inscription} from '../../architecture/ornament/sculpture.js'
import {block,cased,opening} from './cornmarket.js'

const stone='#cabb9c',lime='#e7dabe',walnut='#49332a',bronze='#423d31',milk='#ede1ca'

// Salter's postcard looks up at the stag from the south. Its head
// looks north, unlike the animal in the JOJ drawing of the old inn.
// The plinth, folded legs and the far antler are reconstructed in depth.
function hart(f){
  const g=carving(f,{y:7.347,z:1.052,colour:milk,range:380})
  const dark=g.tint('#796550')
  g.oval(.051,.27,0,.792,.253,.242,18)
  g.oval(.553,.236,0,.339,.24,.256)
  g.oval(-.454,.31,0,.282,.273,.24)
  g.tube([[-.383,.265,0],[-.568,.527,0],[-.572,.815,0],[-.637,.89,.017]],.234,{scale:t=>1-.54*t,steps:12})
  g.oval(-.672,.883,.015,.192,.13,.13)
  g.tube([[-.69,.891,.014],[-.933,.812,.037]],.107,{scale:t=>1-.26*t,caps:true})
  g.oval(-.949,.804,.037,.06,.061,.074)
  for(const k of sides){
    const z=.176*k
    g.tube([[.61,.313,z],[.276,.139,z*1.24],[.608,.076,z],[.93,.064,z*.92]],.097,{scale:t=>1-.56*t})
    g.tube([[-.443,.29,z],[-.743,.107,z],[-1.019,.065,z]],.082,{scale:t=>1-.55*t})
    g.oval(-1.045,.056,z,.09,.039,.043)
    g.tube([[-.568,.925,z*.39],[-.437,1.025,z],[-.372,1.036,z*1.25]],.054,{scale:t=>1.14-t})
    dark.oval(-.742,.908,.015+k*.114,.021,.024,.014)
    const u=.056*k
    g.tube([[-.65,.954,z*.42],[-.602,1.107,z],[-.448+u,1.18,z*1.34],[-.365+u,1.325,z*1.58]],.032,{scale:t=>1-.85*t})
    for(const [x,y,h] of [[-.628,1.054,.156],[-.553,1.141,.169],[-.445+u,1.186,.21]])
      g.tube([[x,y,z*(x<-.6?.78:1.17)],[x-.076,y+h,z*1.38]],.021,{scale:t=>1-.93*t})
  }
  g.tube([[.733,.325,.076],[.854,.252,.183],[.858,.11,.154]],.072,{scale:t=>1-.8*t})
}

// The raking board is scalloped on the inside. Run the small lobes
// along its slope, with the perforations clear of the recessed framing.
function gable(f){
  const w=f.w,r=w/2,h=12.83,rise=6.82,fall=rise/r
  const b=retain(f,'salter-gable',380)
  const carvingFace=carving(f,{colour:walnut,range:380})
  for(const k of sides){
    b.beam(0,h+rise+.107,.39,k*(r+.1),h-.019,.39,.215,walnut)
    b.beam(0,h+rise+.146,.518,k*(r+.1),h+.021,.518,.059,trim)
    const length=Math.hypot(r,rise),step=length/11
    const edge=carvingFace.child(0,h+rise-.044,.404,1,-Math.atan(fall)*k)
    for(let i=0;i<11;i++){
      const g=edge.child(k*step*(i+.5),0,0,step)
      const arc=(start,end,rad,y)=>Array.from({length:9},(_,j)=>{
        const a=start+(end-start)*j/8
        return [rad*Math.cos(a),y+rad*Math.sin(a),.07]
      })
      g.tube(arc(0,pi,.445,-.469),.063)
      for(const s of sides)g.child(.214*s,-.379,0).tube(arc(-.37,pi+.37,.18,0),.036)
      g.tube(arc(-.22,pi+.22,.178,-.288),.04)
      g.oval(-.466,-.456,.077,.074,.107,.078)
    }
    for(const [x,y] of [[r-.17,12.91],[2.944,15.76]]){
      b.box(k*x,y,.393,.18,1.115,.254,walnut)
      b.cyl(k*x,y-.655,.392,.146,.057,.272,walnut,8)
      b.ball(k*x,y-.807,.392,.096,.119,.096,walnut)
    }
  }
  // Quarter circles in adjacent panels meet to form the quatrefoils.
  const cell=1.38
  for(let i=-3;i<=3;i++){
    const x=i*cell,y=h+rise-Math.abs(x)*fall
    if(i===0||Math.abs(i)<2)b.box(x,(15.485+y)/2,.131,.168,y-15.485,.19,walnut)
    else b.box(x,(h+y)/2,.131,.163,y-h,.191,walnut)
    for(let j=0;j<5;j++){
      const v=h+j*cell
      if(v>y||(!j&&Math.abs(i)<2))continue
      if(i===0&&j<2)continue
      for(const a of sides)for(const t of sides){
        const x1=x+a*.54,y1=v+t*.54
        if(y1<h||y1>h+rise-fall*Math.abs(x1)||Math.abs(x1)<2.55&&y1<15.53)continue
        const arc=Array.from({length:9},(_,n)=>[x+a*.563*Math.cos(n*pi/16),v+t*.563*Math.sin(n*pi/16),.133])
        carvingFace.tube(arc,.075,{section:[[-1,-1],[1,-1],[1,1],[-1,1]]})
      }
    }
  }
  for(const y of [14.21,15.59,16.97,18.35]){
    const span=(h+rise-y)/fall
    if(y>15)b.box(0,y,.126,2*span,.133,.148,walnut)
    else for(const k of sides)b.box(k*(span+2.47)/2,y,.126,span-2.47,.132,.148,walnut)
  }
  const dormer=cased(f.model,'gable',face(f,0,.267),{width:5.18,base:12.83,top:15.65},walnut)
  opening(dormer,0,14.153,4.89,2.217,6,1,trim)
  b.box(0,15.577,.252,5.636,.332,.611,walnut)
  for(const y of [15.382,15.754])b.box(0,y,.374,5.694,.071,.535,trim)
  for(let i=-16;i<=16;i++)if(Math.abs(i)>2)b.box(i*.166,15.58,.562,.063,.206,.082,trim)
  inscription(f,{text:'1900',y:15.481,z:.565,height:.202,colour:gilt})
}

// The projecting rail returns to the wall on two splays. The patterned
// screen follows the actual tread, including the oblique end panels.
function lounge(f,b){
  const path=[[-2.87,.06],[-2.87,.779],[-1.84,1.34],[1.84,1.34],[2.87,.779],[2.87,.06]]
  for(const [i,[x,z]] of path.entries()){
    b.box(x,4.421,z,.096,.935,.097,bronze)
    b.ball(x,4.939,z,.079,.103,.079,gilt)
    if(!i)continue
    const [u,v]=path[i-1],w=Math.hypot(x-u,z-v)
    const panel=face(b,(u+x)/2,(v+z)/2,Math.atan2(v-z,x-u))
    panel.box(0,3.929,-.035,w+.085,.21,.228,stone)
    for(const y of [4.074,4.647,4.856])panel.box(0,y,0,w,.051,.057,bronze)
    const n=Math.round(w/.14)
    for(let j=1;j<n;j++){
      const p=w*(j/n-.5)
      if(i===3&&Math.abs(p)<.38)continue
      panel.box(p,4.453,0,.022,.776,.024,bronze)
      for(const k of sides)panel.beam(p,4.347,.012,p+k*w/n,4.565,.012,.018,bronze)
    }
  }
  const slab=(low,high,colour)=>loft(f,new Color(colour),
    [low,high].map(y=>path.map(([x,z])=>[x,y,z])),{caps:true,smooth:false})
  slab(3.796,4.016,stone)
  const badge=carving(f,{y:4.437,z:1.353,colour:bronze})
  badge.tube([[-.362,.399,0],[-.362,-.117,0],[0,-.378,0],[.362,-.117,0],[.362,.399,0]],.036)
  for(const k of sides)badge.tube([[0,-.273,0],[k*.04,.036,.01],[k*.202,.169,.01],[k*.175,.311,.01],[0,.178,.01]],.038)
  opening(f,0,5.555,4.846,2.827,6,1,oak)
  for(const k of sides){
    opening(f,k*3.524,5.534,1.339,2.829,2,1,oak)
    const x=2.617*k
    for(const z of [.24,.779]){
      b.box(x,5.537,z,.189,3.104,.187,oak)
      for(const y of [4.226,5.503,6.218,6.964])b.box(x,y,z,.277,.133,.293,walnut)
    }
    b.beam(x,6.202,.78,x-.493*k,7.058,1.017,.098,walnut)
    for(const j of [-1,1])arch(b,k*1.26,6.034,1.263,1.038,.796+j*.034,.072,walnut)
    b.beam(2.87*k,7.175,.779,1.84*k,7.175,1.34,.204,walnut)
    b.box(k*2.872,7.175,.396,.188,.204,.81,walnut)
  }
  slab(7.061,7.27,walnut)
  b.box(0,5.536,.781,.092,3.069,.101,oak)
  for(const k of sides)b.beam(k*2.873,7.16,.78,k*2.873,6.614,.102,.112,oak)
  b.box(0,7.31,1.01,3.797,.074,.734,trim)
  hart(f)
}

// Cornmarket 21, 1912. Stephen Salter's perspective on Buol's postcard,
// JOJ 15 July 1899 and the opening description at Oxford History 21.
// The dining rooms are 62 ft long. Allow 5.3 m more for lounge and stairs.
// Depths off the picture plane, finishes and the shop stock are inferred.
export function buol(s){
  const f=block(s,'cornmarket/21',12.83,24.2,stone,
    '21, Buol’s postcard by Stephen Salter and Jackson’s Oxford Journal, 15 July 1899',
    {period:1912,frontDepth:.66,roof:{rise:6.82}})
  const b=retain(f,'buol-window-order',380),w=f.w
  const roof=face(f,0,-12.1,pi/2)
  pitch(roof,0,12.83,0,24.2,w,6.82,'#746456',lime)
  gable(f)
  for(const k of sides){
    const x=k*(w/2-.31)
    b.box(x,7.584,.132,.522,8.391,.536,stone)
    for(let j=0;j<5;j++){
      b.box(x,4.391+1.316*j,.412,.393,1.243,.086,trim)
      b.box(x,4.391+1.316*j,.456,.292,1.128,.036,stone)
    }
    for(const y of [3.851,10.385,11.097])b.box(x,y,.227,.636,.129,.663,trim)
    b.cyl(x,11.43,.278,.061,.247,.64,trim,8)
    b.ball(x,11.906,.278,.128,.179,.128,trim)
    opening(f,k*2.959,9.921,.776,2.829,1,1,trim)
  }
  // Two round fans over the middle four lights, between narrow sidelights.
  const oriel=cased(f.model,'dining',face(f,0,.512),{width:5.12,base:8.267,top:11.717},trim)
  b.box(0,9.938,.226,5.12,3.312,.567,stone)
  for(const k of sides){
    oriel.opening({id:'fan-'+k,kind:'fan',x:k*.837,y:9.943,width:1.614,height:2.817,lights:2,rows:3,trim})
    arch(b,k*.837,10.545,.842,.839,.712,.087,trim)
    opening(oriel,k*2.09,9.943,.708,2.817,1,1,trim)
    b.box(k*2.53,9.977,.421,.135,3.413,.628,trim)
  }
  for(const [y,d,w0] of [[7.957,.261,4.618],[8.081,.403,4.858],[8.21,.549,5.06],[8.334,.762,5.338],[11.568,.747,5.336]])
    b.box(0,y,d/2-.015,w0,.134,d,trim)
  for(const y of [3.833,12.631,12.81])b.box(0,y,.148,w+.017,.177,.591,trim)
  lounge(f,b)
  recessedShop(f,{id:'cafe',setback:.47,base:-1.04,shop:{name:'BUOL’S   •   RESTAURANT',trade:'bread',
    tint:walnut,style:'oak',entry:'both',arched:true,lights:3}})
  // Place the long side of each flue bank along the slope contour.
  for(const [u,v,y,n] of [[-2.7,w/2-.61,16.31,4],[6.41,.72-w/2,16.45,3]]){
    roof.box(u,14.01,v,n*.388+.17,2.64,.736,brick)
    stack(roof,u,y,v,n,brick)
  }
}
