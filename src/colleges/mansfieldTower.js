import {Color} from 'three'
import {frame} from './mansfieldSite.js'
import {building} from '../architecture/building.js'
import {face,sides,pi} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {stoneLight} from '../architecture/stoneRange.js'
import {facetedBay} from '../architecture/masonry/facetedBay.js'
import {openingContour,wallOpening} from '../architecture/masonry/deepOpening.js'
import {profile} from '../architecture/geometry/moulding.js'
import {loft} from '../architecture/geometry/surfaces.js'
import {drapedStatue} from '../architecture/ornament/figureRelief.js'
import {rosette} from '../architecture/ornament/relief.js'

const wall=material('ashlar','#c9b792'),trim=material('ashlar','#e2d1af')
const glass=material('glass','#354044'),warm='#b39b77',iron='#35302b'
const belt=profile(-.025,-.14).projection(.08).cymaRecta(.12,.13).fillet(.065).weather(.17,.085).points
function light(f,id,x,y,w,h,n=1,bars=0,kind='square'){
  stoneLight(f,id,x,y,w,h,n,bars,{kind,trim,glass,sill:trim,rise:kind==='pointed'?.23:0})
}

function portal(f){
  // Three receding rolls follow the same depressed point down to the step.
  f.cut(0,2.35,4.6,4.7)
  const p=face(f,0,.43),oak=new Color('#382921')
  const layers=[[0,4.01],[.06,3.84],[.11,3.84],[.17,3.59],[.24,3.59],[.32,3.28],[.49,3.28]]
    .map(([depth,width])=>({depth,cut:openingContour({width,sill:0,head:4.33-(4.01-width)/2,rise:1.39,pointed:true})}))
  const {last}=wallOpening(p,{width:4.6,top:4.7,depth:.585,layers,
    front:new Color(wall.tint),lining:new Color(trim.tint),blindColour:oak})
  f.part('great-door',{kind:'entrance',leaf:'oak',leafHeight:4,paired:true,x:0,y:2,width:3.28,height:4,depth:-.06})
  for(const k of sides){
    for(let i=0;i<7;i++){
      const x=k*(i+.5)*.23
      const h=last.cut.slice(1,-1).find(([u])=>u>=Math.abs(x)+.09)[1]
      f.box(x,h/2,-.033,.212,h,.04,i%2?'#4e3728':'#533c2c')
      f.box(x,h/2,-.002,.045,h,.043,'#362a22')
      for(const y of [.47,1.32,2.48])f.ball(x,y,.055,.026,.026,.018,warm)
    }
    for(const y of [.47,1.32,2.48]){
      f.box(k*.84,y,.025,1.53,.104,.044,iron)
      for(const j of sides)f.beam(k*.55,y,.035,k*.32,y+j*.126,.035,.039,iron)
    }
    f.box(k*1.19,1.26,.023,.138,2.52,.08,'#402e23')
    f.box(k*2.26,2.39,.45,.16,4.78,.19,trim)
    f.box(k*2.21,3.005,.58,.4,.41,.46,trim)
    drapedStatue(f,{x:k*2.21,y:3.21,z:.62,height:1.09,colour:trim.tint})
    rosette(f,{x:k*1.52,y:4.02,z:.432,size:.47,colour:trim.tint})
  }
  f.box(0,4.71,.25,4.85,.19,.68,trim)
  f.box(0,.017,.37,3.68,.1,1.08,warm)
}

function oriel(b,f){
  const plan=[[-1.71,.035],[-.71,1.07],[.71,1.07],[1.71,.035]]
  const bay=facetedBay(b,f,{id:'oriel',plan:[[-1.71,0],...plan,[1.71,0]],
    front:2,base:5.22,top:9.91,wall})
  loft(f,new Color(warm),[[4.78,.24],[4.94,.69],[5.11,.82],[5.23,1]].map(([y,s])=>
    plan.map(([x,z])=>[s*x,y,s*z])),{caps:true,smooth:false})
  for(const a of bay.leaves.slice(1,4)){
    light(a,'pair',0,7.43,1.17,2.68,2,1,'pointed')
    for(const x of [-.5,0,.5]){
      a.box(x,9.52,.094,.22,.35,.29,trim)
      a.box(x,9.31,.086,.14,.12,.2,warm)
    }
  }
  for(const y of [5.27,5.97,8.99,9.87])bay.band(y,new Color(trim.tint),belt)
}

function stair(b,f){
  const p=face(f,3.95,-.1),r=1.01
  p.cyl(0,9.42,0,r,r,20.34,wall,8,0,0,pi/8)
  p.block(0,0,1.8,1.82)
  for(const [y,R,h] of [[.43,1.12,.28],[18.99,1.08,.19],[19.18,1.19,.22],[19.61,1.13,.72]])
    p.cyl(0,y,0,R,R,h,trim,8,0,0,pi/8)
  for(let i=0;i<8;i++){
    const a=i*pi/4,q=face(p,.94*Math.sin(a),.94*Math.cos(a),a)
    q.box(0,20.17,-.04,.53,.49,.31,wall)
    q.box(0,20.44,-.04,.58,.095,.36,trim)
    q.box(0,18.88,.014,.21,.31,.24,warm)
    if(i>2)continue
    const slit=b.elevation('stair-'+i,face(q,0,.148),{width:.78,base:0,top:18.8,skin:true})
    for(let j=0;j<4;j++)light(slit,'slit-'+j,0,2.68+i*.54+4.4*j,.29,1.01)
  }
}

// Alden 1903 p.121, Mansfield Past & Present panel 5 and Commons
// Mansfield Gate 2 (2022). EA surface minus terrain gives 18.3 m to coping.
export function mansfieldTower(){
  const f=frame(0,5.73),width=8.48,depth=9.64,eaves=18.3
  const b=building(f,{id:'mansfield/tower',width,depth,eaves,wall,period:1911,
    source:'Alden 1903 p.121 and Mansfield Past & Present panel 5',
    inferred:'Rear windows, stair lights, figure poses, lead deck and door ironwork'})
  f.block(0,-depth/2,width,depth)
  f.box(0,8.33,-4.82,8.16,18.74,9.32,wall)
  const front=b.elevation('front',f,{skin:true,base:-1.04})
  portal(front)
  oriel(b,f)
  stair(b,f)
  const rear=b.elevation('rear',face(f,0,-depth,pi),{skin:true,base:-1.04})
  for(const k of sides){
    const flank=b.elevation(k<0?'west':'east',face(f,k*4.24,-4.82,k*pi/2),{width:depth-.32,skin:true,base:-1.04})
    light(front,'chamber-'+k,k*.93,11.35,1.13,2.46,2,1,'pointed')
    light(front,'upper-'+k,k*.94,14.73,.59,1.52)
    for(const [j,y] of [2.2,6.71,11.47,14.78].entries()){
      light(rear,'landing-'+k+'-'+j,k*1.48,y,1.21,1.83,2)
      if(j>=2)light(flank,'high-'+j,0,j===2?11.95:y,.81,1.48)
    }
    for(const [h,H,w,d] of [[-.7,3.94,.87,.94],[3.94,9.03,.72,.73],[9.03,13.47,.6,.56],[13.47,18.3,.46,.36]]){
      f.box(k*2.96,(h+H)/2,d/2,w,H-h,d,wall)
      f.box(k*2.96,H,d/2,w+.09,.16,d+.14,trim)
      f.box(k*2.96,H+.16,d*.61,w+.04,.12,d*.9,trim,0,0,.43)
    }
    f.block(k*2.96,.47,.87,.94)
    f.box(k*3.97,9.21,-9.38,.78,19.67,.83,wall)
    f.box(k*3.97,19.06,-9.38,.91,.21,.96,trim)
  }
  f.box(0,16.81,-4.82,8.83,.21,9.99,trim)
  for(let j=-6;j<=6;j++)f.box(j*.61,16.64,.088,.158,.24,.23,warm)
  f.box(0,13.62,.15,.39,.37,.45,warm)
  for(const y of [12.29,13.85,16.22])f.box(0,y,.17,.48,.18,.53,trim)
  for(const k of sides)f.box(k*.32,14.55,.128,.081,4.26,.26,trim)
  drapedStatue(f,{x:0,y:13.94,z:.213,height:1.97,colour:trim.tint,bow:.16})
  // Lead deck recessed behind the four parapet walks.
  f.box(0,17.79,-4.82,8.08,.15,9.24,'#666464')
  for(let i=-5;i<=5;i++)f.box(i*.69,17.88,-4.82,.047,.048,9.22,'#817f7b')
  for(const k of sides){
    f.box(k*4.094,18.01,-4.82,.292,.58,9.64,wall)
    f.box(0,18.01,-4.82+k*4.674,7.9,.58,.292,wall)
    f.box(k*4.12,18.26,-4.82,.55,.21,9.99,trim)
    f.box(0,18.26,-4.82+k*4.7,7.69,.21,.55,trim)
  }
  f.cyl(0,21.13,-5,.044,.072,6.93,iron,10)
}
