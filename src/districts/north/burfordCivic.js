import {Color} from 'three'
import {facingDepth} from '../../core/facade.js'
import {placed,retain} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {mouldings} from '../../architecture/nearby.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {archPath,section} from '../../architecture/profiles.js'
import {caseBlind} from './burfordPlots.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {goods} from '../../architecture/shopStock.js'
import {stoneSteps} from '../../architecture/masonry/jointedStone.js'
import {face,run,groundLevel,gradedSill,stack,sides,pi,trim,iron,oak,slate} from '../../architecture/range.js'
import {stoneRoof,honey,ashlar,wash} from './burfordStone.js'
import {plot,light,entry,timberOriel,stoneChimney,cornice,lime,gold,walling,render,lead} from './burfordCivicDetail.js'

export {george,bull,oriels} from './burfordCivicInns.js'
export {chapel,policeCourt} from './burfordCivicCourt.js'

// Liddell, Oxfordshire (1909) p.103, Architectural Review LI (1922)
// pp.85,89. Four divisions: low barrier, engine doors with a row of
// upper panes, stair, high barred light. Only the angle bay and the two
// Sheep Street bays have the barred half-rounds. No later open arcade.
function grille(f,id,x,base,width,rise){
  const r=width/2,trace=stoneTrace(mouldings(f,380))
  const circle=(u,h)=>Array.from({length:19},(_,i)=>[x-u*Math.cos(i*pi/18),base+h*Math.sin(i*pi/18)])
  const arch=circle(r,rise),hole=circle(r-.061,rise-.062)
  f.part(id,{kind:'grille',x,y:base+rise/2,width,height:rise})
  f.aperture({x,width,base,top:base+rise})
  // Cut the actual semicircle out of the rectangular facing.
  trace.plane(new Color(honey),0,[...arch.slice(0,10),[x-r,base+rise]])
  trace.plane(new Color(honey),0,[...arch.slice(9),[x+r,base+rise]])
  trace.bevel(new Color('#9f9079'),arch,0,hole,-.037)
  trace.bevel(new Color('#80715b'),hole,-.037,hole,-.144)
  trace.plane(new Color('#242524'),-.144,hole)
  f.box(x,base-.049,.03,width+.17,.108,.265,lime)
  const bars=retain(f,id)
  for(let j=-5;j<=5;j++){
    const h=(rise-.064)*Math.sqrt(1-(j/6)**2)
    bars.cyl(x+j*(r-.064)/6,base+h/2,-.029,.026,.026,h,'#837963',6)
  }
}

// Clockmaker’s four on a dark annulus. Taunt POX0117544 gives
// the outer figures and lighter centre, stroke widths inferred.
function dial(f,y){
  const draw=mouldings(f),ink=new Color('#f0dfb6')
  const hours=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']
  for(const [i,n] of hours.entries()){
    const t=pi*i/6,c=Math.cos(t),s=Math.sin(t)
    const at=(u,v)=>[c*u+s*(.459+v),y+c*(.459+v)-s*u,.145]
    for(let j=0;j<n.length;j++){
      const u=(j-(n.length-1)/2)*.044
      function stroke(a,b){
        draw(ink,at(u+a-.008,-.051),at(u+a+.008,-.051),at(u+b+.008,.051),at(u+b-.008,.051))
      }
      if(n[j]==='I')stroke(0,0)
      else for(const k of sides)stroke(n[j]==='V'?0:-.018*k,.018*k)
    }
  }
}

function projectingClock(s,x,y){
  const z=2.53,r=.61,cream='#f0deaf',gilt='#be995f'
  s.part('clock',{kind:'clock',x,y,z,width:.61,height:1.91,projection:z+r})
  const f=retain(s,'clock')
  f.box(x,y-.21,.071,.687,1.015,.17,oak)
  for(const k of sides){
    f.box(x+k*.158,y-.644,1.493,.218,.265,3.12,oak)
    f.beam(x+k*.203,y+.162,.124,x+k*.203,y-.511,2.03,.041,iron)
    const a=face(f,x+k*.202,z,k*pi/2)
    a.cyl(0,y,0,r,r,.155,lead,36,0,pi/2)
    a.cyl(0,y,.088,r-.036,r-.036,.042,gilt,36,0,pi/2)
    a.cyl(0,y,.11,r-.076,r-.076,.031,iron,36,0,pi/2)
    a.cyl(0,y,.132,.381,.381,.022,cream,32,0,pi/2)
    dial(a,y)
    a.beam(0,y,.168,.243,y+.254,.168,.043,iron)
    a.beam(0,y,.168,-.336,y+.232,.168,.036,iron)
    a.ball(0,y,.177,.049,.049,.065,gilt)
  }
  f.cyl(x,y,z,r-.014,r-.014,.331,lead,36,pi/2)
  // Taunt POX0117544 shows the bell in a hood above the fixing.
  f.box(x,y+.873,.167,.492,.069,.493,lead)
  f.cyl(x,y+.699,.225,.072,.127,.292,'#896a43',12)
  f.cyl(x,y+.542,.225,.129,.182,.078,'#9a7950',14)
  f.ball(x,y+.456,.225,.038,.057,.038,iron)
}

function pier(f,x,z){
  f.cyl(x,.856,z,.204,.23,3.21,gold,8)
  for(const [y,r,R,h] of [[2.36,.245,.219,.063],[2.431,.272,.213,.085],[2.514,.332,.272,.094],[2.595,.345,.337,.073]])
    f.cyl(x,y,z,r,R,h,lime,8)
  f.box(x,2.683,z,.727,.112,.733,lime)
  f.obstacle(x,z,.422,.423)
}

function infill(s,model,d){
  const w=s.w,u=(w-.49)/4,front=-.368,side=2*u,h=2.746
  const coreDepth=d+front-facingDepth
  s.box(0,(h-1.32)/2,-d+coreDepth/2,2*(side-facingDepth),h+1.32,coreDepth,walling)
  s.block(0,-(d-front)/2,side*2,d+front)
  const f=model.elevation('infill',face(s,0,front),{width:side*2,base:-1.32,top:h,wall:gold,skin:true})
  for(let j=-2;j<=2;j++)pier(s,j*u,-.212)
  const rail=-1.5*u
  f.aperture({x:rail,width:u-.181,base:1.31,top:h})
  f.box(rail,2.008,-.139,u-.18,1.428,.029,'#312d25')
  f.box(rail,1.31,.066,u-.09,.126,.35,lime)
  f.box(rail,1.666,.028,.138,.614,.15,oak)
  const doors=-.5*u,low=gradedSill(f,doors,u-.49,.028)
  // POX0117544 has another half-round here. Liddell and AR p.89
  // bracket the rectangular five-light engine bay retained for 1913.
  f.door({id:'engine',x:doors,width:u-.43,sill:low,height:1.871-low,kind:'boarded',paired:true,trim:'#87795e',paint:'#88765c'})
  light(f,'engine-lights',doors,2.272,u-.429,.681,'fixed',5,1,{trim:material('paint','#766755')})
  for(const k of sides)for(const y of [low+.288,1.59]){
    const x=doors+k*.678
    f.box(x,y,.011,.669,.051,.042,iron)
    f.box(x+k*.309,y,.035,.074,.172,.063,iron)
  }
  const x=.5*u,foot=gradedSill(f,x,1.764,-.018,1.043),sill=foot+.736
  f.door({id:'stair-head',x,width:1.73,height:2.651-sill,sill,paint:'#826c50',trim:'#604b37',paired:true})
  stoneSteps(placed(f,x,1.065,0,foot),{width:1.901,splay:.009,going:.262,count:4,rise:.184})
  for(let i=0;i<4;i++){
    const height=.184*i+.249
    f.box(x,foot-.249+height/2,.918-i*.262,1.771,height,.27,gold)
  }
  f.obstacle(x,.481,1.889,1.094)
  grille(f,'corner-light',1.5*u,1.701,1.87,.865)
  for(const k of sides){
    const l=d+front
    const g=model.elevation(k>0?'sheep-street':'alley',face(s,k*side,-d+l/2,k*pi/2),
      {width:l,base:-1.32,top:h,wall:gold,skin:true})
    if(k===1){
      for(const j of sides)grille(g,'barred-'+j,j*l/4,1.638,2.17,.891)
      for(const z of [-d+l/2,-d+.227])pier(s,side,z)
    }else{
      // Location of the surviving studded door within the rear
      // lock-up inferred. Keep the low wicket on the uphill side.
      const door=-.762
      const sill=entry(g,'lock-up',door,1.003,oak,1.717,{kind:'boarded',sill:gradedSill(g,door,1.003,.042)})
      for(const y of [.27,.676,1.133,1.539])for(const j of [-2,-1,0,1,2])
        g.ball(door+j*.189,sill+y,.012,.023,.024,.021,iron)
    }
  }
  // Guard to the High Cross base (Gretton, The Burford Records,
  // position behind the railing estimated). Return the rails on both sides.
  const post=2*u-.13
  for(const [x,z] of [[post,.817],[post-1.51,.817],[post,-.122]]){
    s.cyl(x,.107,z,.092,.136,1.625,gold,8)
    s.ball(x,.938,z,.101,.109,.105,honey)
  }
  for(const y of [.27,.783]){
    s.box(post-.755,y,.817,1.509,.067,.068,iron)
    s.box(post,y,.34,.068,.064,.994,iron)
  }
  s.cyl(post-.744,-.241,.307,.325,.492,.547,gold,8)
  s.cyl(post-.744,.047,.307,.257,.338,.14,lime,8)
  s.obstacle(post-.75,.36,1.634,1.001)
}

export function tolsey(s){
  const w=s.w,d=7.12,h=6.04,r=2.96
  const model=building(s,plot(s,'tolsey',d,h,r,render,'Liddell 1909 p.103, Architectural Review LI p.89, NHLE 1224632',
    'Engine bay identified by the paired leaves, lock-up door, ironwork and bell profiles inferred'))
  const f=model.elevation('front',s,{base:2.967,top:h,skin:true})
  s.box(0,(h+2.967)/2,-(d+facingDepth)/2,w,h-2.967,d-facingDepth,render)
  s.box(0,2.869,-d/2,w+.087,.269,d+.063,oak)
  cornice(s,0,2.953,.112,w+.068,wash)
  for(const k of sides){
    const x=k*w/4
    f.gable(x,h,-.059,.135,r,w/2,render,pi/2)
    f.gable(x,h,-d+.058,.129,r,w/2,render,pi/2)
    for(const j of sides){
      const zWidth=Math.hypot(r,w/4)
      f.box(x+j*w/8,h+r/2,-d/2,zWidth+.135,.128,d+.41,stoneRoof,0,-j*Math.atan2(r,w/4))
      f.beam(x+j*w/4,h,.163,x,h+r,.163,.14,'#77644d')
    }
    f.box(x,h+r,-d/2,.152,.162,d+.423,stoneRoof)
    timberOriel(f,'council-'+k,x,5.203,3.019,1.502,.469,'casement',false)
    f.box(k*w/2,5.994,-d/2,.167,.162,d+.308,lead)
  }
  f.box(0,6.02,.134,.197,.148,.451,lead)
  f.box(0,4.667,.09,.089,2.665,.098,lead)
  f.box(0,5.863,.086,.239,.224,.223,lead)
  f.box(0,6.04,-d/2,.236,.106,d+.404,lead)
  const x=w/4
  f.box(x,8.39,.038,.356,.406,.136,oak)
  f.box(x,8.383,.119,.234,.277,.037,'#33302c')
  projectingClock(f,x,7.669)
  infill(s,model,d)
  // The lower wing is well back from Sheep Street. On the EA 1 m
  // DSM its ridge continues that of the uphill gable to station -15.
  // Keep the whole end on the rear joint, clear of the lock-up.
  const wing=run(...s.survey(.027,-d),...s.survey(.027,-14.991))
  const {front:g}=streetRange(plot(wing,'tolsey-rear',5.018,4.907,2.332,walling,
    'NHLE 1224632, Architectural Review LI p.89','Rear door, court openings and precise stack breadth'),wing)
  for(const k of sides)light(g,'sash-'+k,k*.889,3.581,1.274,1.653)
  entry(g,'yard-door',-1.93,1.056)
  stoneChimney(wing,-wing.w/2+.57,6.83,-2.542,.862,.593,lime)
}

// No radial bars. The top of the sash follows a low segment, with
// a central glazing bar, while the door has a separate overlight.
function keyed(f,x,width,head,rise){
  const spring=head-rise,path=archPath(x,spring,width/2,rise,false,8)
  const draw=mouldings(f),stone=new Color(ashlar)
  section(path,[[0,-.043],[.003,.056],[.092,.052],[.093,-.034]],(...p)=>draw(stone,...p))
  f.box(x,head+.035,.079,.209,.24,.167,trim)
}

function shopCase(f,id,x,y,width,height,station){
  const r=width/2,z=.427,colour='#594133'
  f.part(id,{kind:'display',x,y,width,height,projection:z})
  f.aperture({x,width,base:y-height/2,top:y+height/2})
  const s=placed(f,x,-.066,0,y-height/2)
  s.box(0,height/2,-.053,width,height,.043,'#342f2a')
  for(const k of sides)s.box(k*r,height/2,.221,.086,height,.548,colour)
  s.box(0,.035,.209,width+.11,.098,.613,colour)
  s.box(0,height-.04,.213,width+.074,.112,.638,colour)
  s.box(0,height/2,.479,.051,height,.073,colour)
  for(const h of [.09,.668,1.237])s.box(0,h,.218,width,.036,.449,colour)
  const shelf=face(s,0,-.106)
  for(const k of sides){
    goods(shelf,k*.236,.108,k+station,0,{trade:'parcels'})
    goods(shelf,k*.256,.686,k+station,1,{trade:station===2?'hats':'parcels'})
  }
  clearPane(face(s,0,.606),0,height/2,width,height)
}

// St Albans and its neighbour. The three close lights in the photograph
// are only the downhill end of the front (AR LI p.89, NHLE 1266763).
export function tallHouse(s){
  const w=s.w,h=9.014,d=7.338
  const {front:f,rear,ends}=streetRange({...plot(s,'st-albans',d,h,1.594,lime,
    'NHLE 1266763, POX0117534 (1906), Architectural Review LI p.89',
    'Shop case depth, cloth and door arrangement under blind, rear sash count',slate),gableEnds:[1]},s)
  const split=w*.031+.636
  const xs=[-5.881,-3.93,-1.977,.001,2.246,4.136,5.996]
  for(const [i,x] of xs.entries()){
    const width=i<4?1.138:1.037
    for(const [j,y,height] of [[0,1.942,2.192],[1,5.032,2.289],[2,7.866,1.518]]){
      const id='light-'+j+'-'+i
      if(!j&&(i===0||i===4)){
        const level=gradedSill(f,x,width)
        entry(f,'door-'+i,x,width,oak,2.615-level,{sill:level,kind:i?'panelled':'glazed',fanlight:'round',fanHeight:.444})
        keyed(f,x,width+.026,3.113,.391)
      }else if(!j&&i<4){
        shopCase(f,id,x,1.901,1.612,2.217,i)
      }else{
        const rise=j===1?.349:.176
        light(f,id,x,y,width,height,'segmental',1,2,{rise,bars:0,trim:'#e1d6bf'})
        const pane=retain(f,id)
        pane.box(x,y,-.049,.028,height,.034,trim)
        pane.box(x,y-.032,-.058,width,.073,.063,trim)
        keyed(f,x,width,y+height/2,rise)
        if(j===2)f.box(x,6.944,.035,width,.23,.116,gold)
      }
    }
    if(i%2===1)light(rear,'rear-'+i,-x,7.571,1.181,1.556)
  }
  caseBlind(f,-2.94,7.404,[3.306,.456],[2.648,2.044],[2.217,.481])
  light(ends[1],'side-sash',-2.137,1.419,1.418,1.81,'segmental',1,2,{rise:.246})
  for(const x of [-w/2+.196,split,w/2-.196]){
    const sill=groundLevel(s,x)-.21
    f.cyl(x,(3.146+sill)/2,.06,.22,.256,3.146-sill,lime,16)
    f.cyl(x,3.175,.06,.303,.223,.128,gold,16)
    f.box(x,3.261,.091,.623,.116,.538,lime)
    f.box(x,6.168,.066,.424,5.452,.233,gold)
    f.box(x,8.787,.059,.587,.171,.437,lime)
  }
  for(const [y,scale] of [[3.493,1.19],[6.551,.633],[8.976,1.04]])cornice(f,0,y,.094,w,trim,scale)
  f.box(0,9.334,-.106,w,.629,.408,lime)
  f.box(0,9.672,-.101,w+.084,.14,.532,trim)
  for(const k of sides)stack(s,k*(w/2-.602),10.099,-d/2,k<0?3:2,honey)
  courtWing(s,d)
}

// The court gets narrower towards the house. Keep the newel clear
// of the lower shed to the north. Its internal stairs are unmodelled.
function courtWing(s,d){
  const wing=run(...s.survey(-2.491,-d+.012),...s.survey(-2.491,-d-11.025))
  const {front:f,ends}=streetRange({...plot(wing,'st-albans-wing',4.578,5.607,2.862,walling,
    'NHLE 1266763 C17 wing','Attribution of uphill range, exact newel position, attic lights'),
    gableEnds:[1]},wing)
  const sill=gradedSill(f,-2.826,3.154,.631)
  light(f,'five',-2.826,sill+.673,3.154,1.346,'square',5,4,{bars:0})
  light(f,'three',-2.716,4.328,2.031,1.412,'square',3,4,{bars:0})
  cornice(f,-2.833,sill+1.514,.021,3.504,ashlar,.604)
  const step=entry(f,'court',-.213,1.11,oak,2.087,{kind:'boarded'})
  cornice(f,-.213,step+2.269,.052,1.476,trim,.684)
  for(const k of sides)f.box(-.213+k*.677,step+1.036,.024,.149,2.481,.253,lime)
  light(ends[1],'attic',0,6.232,1.203,1.248,'square',2,4,{bars:0})
  // The return carries the gable. Its back meets the lower pitch
  // below the rise of the newel roof.
  const t=face(wing,4.202,.774,pi/2)
  t.w=1.562
  const {ends:q}=streetRange({...plot(t,'st-albans-stair',2.94,5.869,1.551,walling,
    'NHLE 1266763','Half-landing sill and profile at main eaves'),gableEnds:[-1]},t)
  for(const y of [2.281,4.682])light(q[-1],'stair-'+y,0,y,.798,1.188,'square',1,4,{bars:0})
}
