import {lincolnTurl} from './lincolnTurl.js'
import {lincolnChapel} from './lincolnChapel.js'
import {lincolnRear} from './lincolnRear.js'
import {placed,retain} from '../core/placement.js'
import {facingDepth} from '../core/facade.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {dormer} from '../architecture/roofs/assembly.js'
import {downpipe,gutter} from '../architecture/roofs/rainwater.js'
import {face,pi,sides,slate,iron} from '../architecture/range.js'
import {portals} from '../architecture/portal.js'
import {battlement} from '../architecture/gothic/orders.js'
import {piercedTracery,cuspedHead} from '../architecture/gothic/tracery.js'
import {bed,lawn,surround} from '../landscape/cover.js'
import {ivy} from '../landscape/shoots.js'

// Early 1905, before the new library. Registered OS 25-inch plan.
// Minn POX0104362 and POX0104424 (1901) show a single ridge from the
// screens past three transomed windows to the Old Lodgings. In particular
// the two sashes on the right are not another bay of the hall.
const stone='#b9a381',trim='#dbc8a6',shade='#927f64',wall=material('ashlar',stone)
function range(s,id,width,depth,eaves,rise,pass){
  const model=building(s,{id,width,depth,eaves,period:1905,wall,
    roof:{kind:'pitched',rise,cover:slate},
    source:'OS 25-inch, POX0104362, POX0104424, POX0104365. NHLE 1369669.',
    inferred:'Lane and service lights, heights, dormer spacing, louvre and moulding sections.'})
  const f=model.elevation('front',s,{base:-1,skin:true})
  const back=model.elevation('rear',face(s,0,-depth,pi),{base:-1,skin:true})
  const a=width/2
  for(const [l,r] of pass?[[-a,pass-1.33],[pass+1.33,a]]:[[-a,a]]){
    s.box((l+r)/2,(eaves-1)/2,-depth/2,r-l,eaves+1,depth-2*facingDepth,wall)
    s.block((l+r)/2,-depth/2,r-l,depth)
  }
  if(pass){
    s.box(pass,(eaves+3.44)/2,-depth/2,2.66,eaves-3.44,depth-2*facingDepth,wall)
    portals({stone,trim})(f,{id:'screens',x:pass,width:2.66,height:3.44,spring:2.16,depth,cut:true,rear:back})
  }
  for(const p of [f,back]){
    p.course({y:.09,height:.77,z:.025,depth:.21,material:wall})
    p.course({y:.51,height:.11,z:.075,depth:.25,material:shade})
    p.box(0,eaves-.13,.07,width,.19,.31,trim)
    p.box(0,eaves-.28,.05,width,.085,.23,shade)
  }
  for(const k of sides)s.gable(k*(a-.1),eaves,-depth/2,.2,rise,depth,wall)
  s.box(0,eaves+rise,-depth/2,width,.14,.2,slate)
  const openings=[]
  for(const x of pass?[11.47]:[-9.4,-6.15,-2.95,.21,3.44,6.6,9.58]){
    const pitch=2*rise/depth,z=-.76
    openings.push(dormer(f,{x,z,y:eaves-z*pitch,pitch,lift:1.36,rise:.71,opening:1.51,headRise:0}))
  }
  roofPlanes(s,{wings:[{width,depth,y:eaves,z:-depth/2,rise}],colour:slate,openings,thickness:.085})
  battlement(face(f,0,.128),{from:[pass?-7.905:-a,eaves-.06],to:[a,eaves-.06],
    count:pass?17:16,low:.66,high:1.36,stone,trim})
  gutter(back,{path:[[-a,eaves-.015,.062],[a,eaves-.015,.062]]})
  for(const x of [-a+.34,a-.34])
    downpipe(retain(back,'rainwater'),{path:[[x,eaves-.32,.126],[x,eaves-.43,.172],[x,.66,.172],[x,.37,.322]]})
  return {f,back,model}
}

// Four small cusped heads in a square label. The little wedges on
// either side of the mullion are separate cuts above the transom.
function hallLight(f,x,id,high=false){
  const lift=high?1.885:0,width=1.94,height=4.11-lift,sill=1.28+lift
  const holes=[]
  for(const k of sides){
    const u=k*.436,r=.383
    for(const base of high?[.105]:[.105,1.99]){
      const spring=base+1.37
      holes.push({mouth:[[u-r,base],...cuspedHead(u,spring,r,.38),[u+r,base]],maxBevel:.025})
      holes.push({mouth:[[k*.06,spring+.16],[k*.06,spring+.401],[k*.324,spring+.401],[k*.216,spring+.31]],maxBevel:.014})
    }
  }
  f.opening({id,x,y:sill+height/2,width,height,kind:'tracery',lights:2,rise:.53,bars:high?0:1},()=>{
    piercedTracery(placed(f,x,0,0,sill),{width,height,spring:3.58-lift,rise:.53,holes},
      {stone,trim,wall,pitch:.225,depth:.133})
  })
  f.box(x,sill-.07,.086,2.27,.155,.32,trim,0,0,.12)
  f.box(x,5.56,.083,2.43,.122,.28,shade)
  for(const k of sides)f.box(x+k*1.15,5.35,.08,.13,.47,.27,trim)
}

// POX0089549 (1909), the 1899 carving, before the later replacement
// (Lincoln, Historic Lincoln, 20–27). Scale from adjoining ashlar courses.
function imp(f,x){
  const y=6.12
  f.aperture({x,width:.87,base:y-.57,top:y+.57})
  f.part('imp',{kind:'relief',x,y,z:.04,width:.87,height:1.14,depth:.36})
  const g=retain(placed(f,x,0,0,y),'imp'),grey='#a59377',dark='#594c3b',pale='#c8b79a'
  g.box(0,0,-.142,.87,1.14,.032,dark)
  for(const k of sides){
    g.box(.525*k,0,-.04,.22,1.14,.25,trim)
    g.box(.56*k,.278,.015,.294,.43,.17,stone)
    g.box(0,k*.684,.017,1.43,.235,.31,trim)
  }
  g.box(0,-.536,.066,.877,.08,.38,grey)
  function limb(x,y,z,u,v,w,a,b){
    const dx=u-x,dy=v-y,dz=w-z
    g.cyl((x+u)/2,(y+v)/2,(z+w)/2,b,a,Math.hypot(dx,dy,dz),grey,8,0,
      Math.atan2(Math.hypot(dx,dz),dy),Math.atan2(dx,dz))
  }
  g.ball(0,-.031,.018,.219,.27,.156,grey)
  g.ball(0,.297,.046,.183,.153,.14,grey)
  g.ball(0,.238,.16,.132,.075,.067,pale)
  g.ball(0,.219,.224,.074,.009,.011,dark)
  g.ball(0,.289,.209,.043,.037,.036,grey)
  for(const k of sides){
    limb(k*.146,.276,.051,k*.247,.442,.052,.072,.022)
    g.ball(k*.221,.367,.088,.036,.059,.02,dark)
    g.ball(k*.076,.325,.175,.036,.024,.017,dark)
    g.ball(k*.076,.325,.19,.014,.011,.009,pale)
    g.beam(k*.043,.365,.186,k*.131,.338,.152,.033,pale)
    limb(k*.117,.127,.082,k*.241,-.058,.144,.079,.054)
    g.ball(k*.241,-.058,.144,.053,.054,.052,grey)
    limb(k*.241,-.058,.144,k*.042,-.131,.227,.056,.035)
    g.ball(k*.035,-.125,.233,.055,.045,.047,grey)
    limb(k*.072,-.201,.044,k*.184,-.21,.138,.095,.067)
    g.ball(k*.184,-.21,.138,.069,.066,.069,grey)
    const z=.135+k*.068
    limb(k*.184,-.21,.138,-k*.146,-.436,z,.064,.039)
    g.ball(-k*.169,-.458,z,.103,.048,.069,pale)
    for(let i=-1;i<=1;i++)g.ball(-k*.169+i*.047,-.458,z+.051,.023,.031,.034,grey)
  }
}

function buttress(f,x){
  for(const [base,top,w,d] of [[-.6,.62,.94,.99],[.62,2.32,.66,.84],[2.32,5.82,.55,.54]]){
    f.box(x,(base+top)/2,d/2-.02,w,top-base,d,wall)
    f.box(x,top-.08,d/2,w+.082,.122,d+.089,trim)
    f.box(x,top+.093,d/2,w+.058,.16,d+.076,stone,0,0,.4)
  }
  f.block(x,.42,.72,.88)
}

function lantern(s){
  const x=2.89,z=-4.8
  s.cyl(x,11.77,z,.633,.633,.97,slate,8)
  for(let i=0;i<8;i++){
    const a=pi*i/4
    s.cyl(x+.58*Math.sin(a),12.58,z+.58*Math.cos(a),.056,.068,.79,iron,6)
  }
  for(const [y,r,R,h] of [[12.26,.682,.68,.084],[12.94,.75,.75,.1],[13.13,.76,.34,.3],
    [13.46,.34,.112,.37],[13.73,.112,.06,.185]])s.cyl(x,y,z,R,r,h,slate,8)
  s.ball(x,13.87,z,.107,.135,.107,shade)
}

function sash(f,id,x,y,w=1.32,h=1.98){
  f.opening({id,x,y,width:w,height:h,kind:'sash',lights:w>1?3:2,rows:4,trim:'#ad9e86'})
  f.box(x,y+h/2+.085,.064,w+.36,.126,.247,trim)
  for(const k of sides)retain(f,id).box(x+k*(w/2+.114),y+h/2-.055,.071,.123,.31,.22,shade)
}

function hallRange(m){
  const {f,back,model}=range(face(m,30,14.225,-pi/2),'lincoln/hall',28.45,9.6,7.42,4.35,8.59-14.225)
  const lane=model.elevation('lane',face(f,-14.225,-4.8,-pi/2),{width:9.6})
  lane.box(0,7.25,.055,9.6,.18,.31,trim)
  for(const [i,z] of [13.3,17.63,21.96].entries()){
    hallLight(f,z-14.225,'light-'+(i+1))
    hallLight(back,14.225-z,'east-'+(i+1),i<2)
  }
  for(const z of [11.13,15.46,19.8,24.12])buttress(f,z-14.225)
  imp(f,8.59-14.225)
  lantern(retain(f,'louvre'))
  for(const [i,z] of [25.57,27.29].entries()){
    sash(f,'lodging-'+i,z-14.225,5.74,1.22,2.42)
    sash(back,'rear-lodging-'+i,14.225-z,5.48,1.22)
  }
  sash(f,'low',11.8,1.56,1.61,1.13)
  back.door({id:'service',x:-12.2,width:1.12,height:2.24})
  ivy(f,[[9.02,3.27,.063,.54,2.94],[8.34,5.21,.076,.57,1.24],[6.91,.63,.09,2.36,.28]])
}

function northRange(m){
  // POX0065014 looking into the NW corner. The broad arched stair
  // doorway is not marked as a through passage to Brasenose Lane.
  const {f,back}=range(face(m,18.65,6.32),'lincoln/north',22.7,6.32,7.64,3.08)
  for(const [i,x] of [-9.58,-6.78,-3.96,-1.02,1.89,4.69,7.56,10.04].entries()){
    sash(f,'upper-'+i,x,5.61,1.42,2.26)
    if(i!==3&&i!==6)sash(f,'room-'+i,x,1.9,1.36,1.92)
    sash(back,'lane-upper-'+i,-x,5.39,1.27)
    if(i!==3)sash(back,'lane-'+i,-x,1.99,1.18,1.68)
  }
  portals({stone,trim})(f,{id:'stair',x:-1.02,width:2.06,height:3.13,spring:2.36,cut:true})
  f.door({id:'east-stair',x:7.56,width:1.19,height:2.49})
  f.course({y:3.55,z:.056,height:.14,depth:.246,material:trim})
  for(const x of [-6.03,6.14]){
    f.box(x,10.7,-3.17,.94,4.05,1.04,wall)
    for(const y of [11.83,12.69])f.box(x,y,-3.17,1.14,.166,1.23,trim)
    for(const k of sides){
      f.cyl(x+k*.231,12.99,-3.17,.162,.186,.46,stone,8)
      f.flue(x+k*.231,13.22,-3.17)
    }
  }
  ivy(f,[[-2.77,3.69,.044,.51,3.12],[-1.92,6.72,.062,2.48,.44]])
}

export function lincoln(s){
  const m=placed(s.level(465,179),442.15,166.33,.288,0)
  const g=placed(s,442.15,166.33,.288,0)
  g.footprint(18.65,17.385,22.7,22.13)
  bed(g,18.65,17.385,22.7,22.13,surround)
  bed(g,18.43,17.41,16.3,16.35,{colour:'#d4c39e',height:0,priority:-1})
  bed(g,18.43,17.41,15.91,15.98,lawn,10)
  for(const [x,z,w,d] of [[3.65,17.25,7.8,2.66],[34.8,8.59,9.6,2.66],[5.14,41.28,7.55,2.66]])
    bed(g,x,z,w,d,surround)
  lincolnTurl()
  northRange(m)
  hallRange(m)
  lincolnChapel(s)
  lincolnRear(s)
}
