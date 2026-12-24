import {Color} from 'three'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {face,run,pi,sides} from '../architecture/range.js'
import {perimeter} from '../architecture/geometry/perimeter.js'
import {profile} from '../architecture/geometry/moulding.js'
import {samples,sweep} from '../architecture/geometry/surfaces.js'
import {bearing,bedBlock} from '../architecture/geometry/bearings.js'
import {cloister} from '../architecture/masonry/cloister.js'
import {porchArch} from '../architecture/classical/portico.js'
import {gate,scroll,castLeaf,ironBar} from '../architecture/craft/wrought.js'
import {stagedTower} from '../architecture/roofs/tower.js'
import {finial} from '../architecture/roofs/crowns.js'
import {leadRoof} from '../architecture/roofs/leadRoof.js'
import {roofFootprint} from '../architecture/roofs/roofPlanes.js'
import {repeatRelief} from '../architecture/nearby.js'
import {oval,parcel,lawn,surround,gravel} from '../landscape/cover.js'

// Taunt POX0116676 (1901) and POX0064520 (1900–10) for the square,
// Street View June 2015 at 642.058,164.741 for the arcades and parapet.
// The iron gates are shut. The cloister remains accessible from Great Quad.
const ash='#c4b092',trim='#d6c3a2',stone=material('ashlar',ash),lead='#666363'
const edge=new Color(trim),iron='#35302b',gold='#b6934c'
const sill=profile(-.025,0).projection(.17).fillet(.07).ovolo(.066,.06).fillet(.053).weather(.2,.045).points
const crown=profile(-.02,0).projection(.13).cavetto(.087,.083).fillet(.064)
  .projection(.048).fillet(.091).weather(.245,.044).points

function grille(f){
  gate(f,{width:2.83,height:3.74,spacing:.157,colour:iron})
  f.obstacle(0,0,2.86,.12)
  f.box(0,3.78,0,2.86,.084,.087,iron)
  ironBar(f,samples(32,t=>[1.397*Math.cos(t*pi),3.78+1.397*Math.sin(t*pi),0]),
    {colour:iron,width:.063,depth:.061})
  for(let j=-4;j<=4;j++){
    const a=j*pi/10,x=Math.sin(a),y=Math.cos(a)
    ironBar(f,[[.29*x,3.78+.29*y,0],[1.39*x,3.78+1.39*y,0]],{colour:iron})
    castLeaf(f,{x:x*.94,y:3.78+y*.94,z:.041,length:.29,width:.137,angle:a,colour:gold})
    for(const k of sides)scroll(f,{x:.74*x+k*.106*y,y:3.78+.74*y-k*.106*x,
      radius:.103,start:-a,hand:k,colour:iron})
  }
  for(const k of sides)for(let i=0;i<5;i++){
    const y=1.02+i*.43
    scroll(f,{x:k*.19,y,z:.061,radius:.156,hand:k,to:[0,y-.21,.061],colour:gold})
    castLeaf(f,{x:k*.13,y,z:.074,length:.22,angle:k*.67,colour:gold})
  }
}

function turret(g){
  const bed=bearing({id:'buttress',width:1.04,depth:1.04,y:7.61})
  const cap=bedBlock(g,bed,{id:'cap',width:1.03,depth:1.03,height:.17},trim)
  const head=bedBlock(g,cap,{id:'shaft',width:.78,depth:.78,height:2.62},stone)
  for(let j=0;j<4;j++){
    const p=face(g,0,0,j*pi/2)
    p.box(0,9.14,.402,.39,1.92,.051,'#ad997d')
    p.gable(0,head.y-.04,.387,.13,.48,.87,trim,pi/2)
    for(const k of sides)p.beam(k*.459,head.y-.067,.439,0,head.y+.48,.439,.082,trim)
  }
  for(const k of sides){
    g.box(k*.324,9.028,.413,.091,2.57,.083,trim)
    g.box(.411,9.028,k*.324,.083,2.57,.091,trim)
  }
  const top=bedBlock(g,head,{id:'lantern',width:.52,height:1.44,depth:.52},trim)
  g.box(0,top.y+.07,0,.658,.14,.658,stone)
  g.cyl(0,top.y+.54,0,.018,.46,.8,trim,4,0,0,pi/4)
}

// The panelled octagon has a concave lead cap with raised seams and a stone knop.
function cupola(f,d){
  stagedTower(f,{z:-d/2,stages:[{y:7.61,top:9.59,radius:2.08,colour:edge,
    panel(g,{width:w}){
      g.box(0,8.6,-.143,w,1.98,.286,stone)
      for(const k of sides){
        g.box(k*(w/2-.164),8.6,.047,.202,1.86,.18,trim)
        for(const y of [7.84,9.4])g.box(k*(w/2-.164),y,.081,.26,.155,.231,trim)
      }
      g.box(0,9.046,.021,.951,.776,.061,iron)
      for(let j=-2;j<=2;j++)g.box(0,9.046+j*.132,.058,.929,.042,.1,lead,0,0,.39)
      g.cyl(0,8.165,.061,.37,.37,.116,trim,32,0,pi/2)
      g.cyl(0,8.165,.124,.31,.31,.025,'#aaa187',32,0,pi/2)
    }}],
    crown:{section:[[9.87,2.25],[10.21,2.18],[10.61,2.04],[11.06,1.74],
      [11.57,1.126],[11.87,.742],[12.22,.47],[12.38,.451],[12.54,.616],[12.67,.37]],seams:2},
    terminal:(g,y)=>finial(g,{y,radius:.307,height:.94,colour:edge})})
}

function portal(b,s,x,w,d){
  const g=face(s,x,0),rise=1.43,spring=3.78
  const front=b.elevation('gate',g,{width:w,top:13.61})
  const back=b.elevation('gate-quad',face(g,0,-d,pi),{width:w,top:13.61})
  const returns=sides.map(k=>b.elevation(k<0?'gate-left':'gate-right',face(g,k*w/2,-d/2,k*pi/2),{width:d}))
  porchArch(front,{width:w,depth:d,spring,rise,opening:2*rise,top:7.61,colour:ash,trim})
  for(const k of sides){
    const t=w/2-rise
    // Leave the transverse cloister walk clear behind the locked leaves.
    for(const f of [front,back]){
      f.box(k*(rise+t/2),(spring-.94)/2,-.353,t,spring+.94,.706,stone)
      f.obstacle(k*(rise+t/2),-.353,t,.706)
      f.obstacle(k*(w/2-.57),.105,1.04,1.04)
    }
  }
  for(const f of [front,back]){
    f.part('arch',{kind:'arch',x:0,y:2.605,width:2*rise,height:5.21})
    for(const k of sides){
      f.box(k*rise,1.59,.031,.235,4.38,.225,trim)
      f.box(k*(w/2-.57),3.355,.105,1.04,8.51,1.04,stone)
      turret(face(f,k*(w/2-.57),.105))
      f.box(k*2.286,3.761,.292,1.84,.194,.829,trim)
    }
    for(const k of sides){
      const u=k*(w/2-.57)
      for(const sign of sides)f.box(u+sign*.421,5.728,.648,.157,3.53,.107,trim)
      f.box(u,7.32,.648,.91,.124,.108,trim)
    }
    for(let j=-4;j<=4;j++){
      const u=j*.287,h=spring+Math.sqrt(1.67**2-u*u)
      f.box(u,(h+6.48)/2,.061,.115,6.48-h,.16,trim)
    }
  }
  const belt=perimeter([front,returns[1],back,returns[0]])
  for(const y of [6.43,7.328])belt.moulding({y,profile:crown,colour:trim})
  grille(face(front,0,-.51))
  cupola(front,d)
}

function walk(b,s,start,end,d,name){
  const width=end-start,x=(start+end)/2
  const outside=b.elevation(name,face(s,x,0),{width})
  const inside=b.elevation(name+'-quad',face(s,x,-d,pi),{width})
  const a=width/2
  outside.box(0,2.42,-.32,width,7.12,.64,stone)
  outside.obstacle(0,-.32,width,.64)
  const {bays,stations,pitch}=cloister(inside,{from:-a+.32,to:a-.32,count:4,
    pier:.64,leaf:.61,depth:d-.64,spring:3.76,rise:1.58,top:5.98,colour:stone,trim,
    paving:{...gravel,colour:'#b4a693'},threshold:{width:.29,material:{...gravel,colour:'#a59682'}},
    drain:{at:p=>p.id==='2,1',path:(_,d)=>[[5.47,.246],[4.09,.246],[3.56,.174],[.324,.174],[.11,.346]]
      .map(([y,z])=>[0,y,z+d/2])}})
  for(const v of stations){
    outside.box(-v,2.46,.057,.313,5.13,.157,stone)
    inside.box(v,4.846,.064,.388,2.164,.176,stone)
    inside.gable(v,6.91,-.106,.524,.36,.539,trim,pi/2)
    inside.box(v,6.443,-.106,.463,.94,.452,trim)
  }
  for(const y of [.53,5.013])outside.moulding({y,profile:sill,colour:trim})
  for(const f of [inside,outside])f.moulding({y:5.698,profile:crown,colour:trim})
  // Recessed round-headed panels on the court side. Square merlons face the street.
  outside.box(0,6.214,-.181,width,.468,.367,stone)
  const step=width/14
  for(let i=0;i<14;i++){
    const u=(i-6.5)*step
    outside.box(u,6.698,-.181,step*.49,.5,.36,stone)
    outside.box(u,6.992,-.181,step*.49+.047,.088,.431,trim)
  }
  inside.box(0,6.444,-.22,width,.932,.355,stone)
  inside.box(0,6.954,-.201,width,.088,.478,trim)
  repeatRelief(inside,bays,g=>{
    const arc=(x,y,r,h)=>samples(12,t=>[x-r*Math.cos(t*pi),y+h*Math.sin(t*pi),.004])
    for(let j=-2;j<=2;j++)
      sweep(g,edge,arc(j*pitch/5,5.36,pitch*.094,.201),[[0,0],[0,.058],[-.061,.075],[-.061,0]],{up:[0,0,1],caps:true})
    for(let j=-3;j<=3;j++){
      const u=j*(pitch-.43)/7
      sweep(g,edge,[[u-.132,6.096,.004],...arc(u,6.66,.132,.135),[u+.132,6.096,.004]],
        [[0,-.063],[0,.056],[-.052,.079],[-.083,.045],[-.083,-.06]],{up:[0,0,1],caps:true})
    }
  })
  const support=roofFootprint({x,z:-d/2,width,depth:d})
  leadRoof(s,{support,y:5.98,lead,edges:[{depth:.37,gutter:.18},{},{depth:.41,gutter:.18},{}]})
}

export function allSoulsScreen(){
  const s=run(614.77,137.62,625.68,177.72),d=4.52,x=20.16-s.w/2,w=6.54
  const b=building(s,{id:'all-souls/screen',period:1901,width:s.w,depth:d,eaves:5.98,wall:stone,
    source:'OS 25-inch. Taunt POX0116676, 1901. POX0064520. Street View June 2015, Great Quad.',
    inferred:'Vault sections, iron scrolls, lead seams and hidden parapet faces.'})
  s.footprint(0,-d/2,s.w,d)
  portal(b,s,x,w,d)
  walk(b,s,-s.w/2,x-w/2,d,'north')
  walk(b,s,x+w/2,s.w/2,d,'south')
  parcel([[621.37,130.94],[664.01,118.04],[677.87,168.63],[635.43,181.12],
    s.survey(s.w/2,0),s.survey(-s.w/2,0)],surround)
  oval(648.72,149.32,19.6,21.03,-.281,lawn)
}
