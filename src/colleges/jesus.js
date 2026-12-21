import {gradedSill} from '../architecture/range.js'
import {Color} from 'three'
import {archPath} from '../architecture/profiles.js'
import {mouldings} from '../architecture/nearby.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {portals} from '../architecture/portal.js'
import {hoodMould} from '../architecture/hood.js'
import {gableFace} from '../architecture/gable.js'
import {facingDepth} from '../core/facade.js'
import {broadleaf} from '../landscape/trees.js'
import {ivy} from '../landscape/shoots.js'
import {placed} from '../core/placement.js'

// The two courts before the twentieth-century extensions. OS plot and
// surviving ridge heights, with fenestration and planting reconstructed.
// College History pp. 92–97 dates the kitchen oriel to after the 1913 fire.
export function jesus(s){
  const P=Math.PI,R=P/2,D=[-1,1],p=placed(s.level(385,161),385,161,P/10,0)
  const g=placed(s,385,161,P/10,0),face=(x,z,a=0)=>placed(p,x,z,a,0)
  const stone='#c8b38d',trim='#e4d4ad',aged='#af9874',smoke='#8d775c',glass='#344549',lead='#505452',slate='#626665',oak='#523625'
  function floor(x,z,w,d,c,h=.045){
    g.box(x,h-.045,z,w,.09,d,c)
  }
  floor(22.5,1.5,28,23.8,'#b6a58a')
  floor(-15.7,0,29,32,'#bba987')
  floor(-16.1,-.8,17.5,21.2,'#708242',.078)
  for(const [x,w] of [[17,9.3],[29.4,11.1]])for(const [z,d] of [[-3.3,8.5],[7.1,7.7]])floor(x,z,w,d,'#728645',.078)
  for(const [x,z,w,d] of [[40,-2,7.5,3.3],[3.5,5.1,10.2,3]])floor(x,z,w,d,'#9c907b',.055)
  function range(x,X,z,Z,e,r,ns=false,gap=null,col=stone,street=false){
    const u=(x+X)/2,v=(z+Z)/2,w=X-x,d=Z-z
    const b=face(u,v,ns?R:0),len=ns?d:w,span=ns?w:d
    const inset=street?facingDepth:0
    function solid(a,c){
      p.box(u-inset/2,e/2-.75,(a+c)/2,w-inset,e+1.5,c-a,col)
      p.block(u,(a+c)/2,w,c-a)
    }
    if(gap){
      solid(z,gap[0]);solid(gap[1],Z)
      p.box(u-inset/2,(e+3.85)/2,(gap[0]+gap[1])/2,w-inset,e-3.85,gap[1]-gap[0],col)
      if(!street)for(let i=0;i<5;i++)for(const k of D){
        const y=3.06+.18*i,depth=.08+i*i*.042
        p.box(u,y,k<0?gap[0]+depth/2:gap[1]-depth/2,w,.19,depth,aged)
      }
    }else solid(z,Z)
    if(street&&!ns)b.gable(-len/2+.11,e,0,.22,r,span,col)
    else b.gable(0,e,0,len,r,span,col)
    for(const k of D){
      b.box(0,e+r/2,k*span/4,len+.14,.14,Math.hypot(span/2,r)+.17,slate,0,0,k*Math.atan2(2*r,span))
      b.box(0,e,k*span/2,len,.19,.29,lead)
      if(gap){
        for(const [a,c] of [[z,gap[0]],[gap[1],Z]])b.box(v-(a+c)/2,.23,k*span/2,c-a,.53,.25,aged)
      }else b.box(0,.23,k*span/2,len,.53,.25,aged)
    }
    b.box(0,e+r,0,len+.18,.17,.27,smoke)
  }
  function crown(b,x,y,w){
    b.box(x,y+.16,0,w,.52,.4,stone)
    b.box(x,y-.14,.07,w+.13,.16,.5,trim)
    const n=Math.ceil(w/1.58)
    for(let i=0;i<n;i++){
      const a=x+w*((i+.5)/n-.5)
      b.box(a,y+.67,0,w/n*.56,.55,.41,stone)
      b.box(a,y+.97,0,w/n*.56+.07,.105,.49,trim)
    }
  }
  function light(b,x,y,w,h,n=3,gothic=false){
    const t=y+h/2
    b.box(x,y,0,w+.3,h+.33,.23,trim)
    b.box(x,y,.122,w,h,.082,glass)
    b.box(x,y-h/2-.14,.092,w+.52,.145,.45,aged)
    b.box(x,t+.19,.132,w+.55,.126,.39,trim)
    for(let i=1;i<n;i++)b.box(x+w*(i/n-.5),y,.201,.096,h,.16,trim)
    b.box(x,y+h*.13,.19,w,.103,.14,trim)
    if(!gothic)return
    for(let j=1;j<h/.53;j++)b.box(x,t-j*.53,.169,w,.031,.04,lead)
    for(let j=0;j<n;j++)for(const k of D){
      const u=x+w*((j+.5)/n-.5)
      b.beam(u,t,.195,u+k*w/n/2,t-.56,.195,.082,trim)
      b.beam(u,y+.13*h,.195,u+k*w/n/2,y+.13*h-.47,.195,.074,trim)
    }
  }
  function arch(b,x,w,h,open=false){
    if(!open)b.box(x,h/2-.4,.09,w,h+.8,.19,oak)
    for(const k of D){
      b.box(x+k*(w/2+.13),h/2-.36,.12,.34,h+.72,.43,trim)
      b.box(x+k*(w/2+.13),h*.76,.14,.51,.18,.54,aged)
      b.beam(x+k*w/2,.78*h,.26,x+k*w*.34,h*.91,.26,.27,trim)
      b.beam(x+k*w*.34,h*.91,.26,x,h,.26,.27,trim)
      if(!open)for(const y of [.48,1.72])b.box(x+k*w*.31,y,.214,w*.38,.084,.085,lead)
    }
    b.box(x,h+.15,.16,w+.88,.18,.59,trim)
  }
  function stack(x,z,h){
    p.box(x,h-.68,z,1.63,3.1,.94,aged)
    p.box(x,h+.77,z,1.89,.25,1.25,trim)
    for(const j of [-1,0,1])p.cyl(x+j*.49,h+1.15,z,.17,.2,.62,'#85533d',8)
  }
  function chambers(b,start,end,n,doors=[],old=false){
    const pitch=(end-start)/n
    if(!old)crown(b,(start+end)/2,9.6,end-start)
    for(let i=0;i<n;i++){
      const x=start+(i+.5)*pitch,w=Math.min(2,pitch-.87)
      if(doors.includes(i))arch(b,x,1.39,2.66)
      else light(b,x,1.82,w,1.88)
      light(b,x,5.14,w,2.17)
      if(!old)light(b,x,8.07,w-.17,1.61)
      else{
        b.box(x,8,-.92,2.64,1.41,2,stone)
        b.gable(x,8.69,-.93,2.14,1.69,2.64,stone,R)
        light(b,x,8.34,1.18,1.25,2)
        for(const k of D){
          b.beam(x,10.45,.16,x+k*1.48,8.62,.16,.18,trim)
          b.box(x+k*.69,9.53,-.99,2.23,.14,2.31,slate,R,0,k*Math.atan2(1.69,1.32))
        }
        b.ball(x,10.57,.12,.14,.19,.14,aged)
      }
    }
  }
  // Turl Street, POX0104286 (1890s) and March 2026 Street View
  // kqEKAfCXSVttF_u3wn73Vw and 7XeZFLNMz1QeqLNvAH6n9Q. Buckler's
  // parapet is plain except at the gatehouse and its narrow turret.
  const ash=material('ashlar',stone),dress=material('ashlar',trim)
  const portal=portals({stone,trim})
  function turlStreet(b){
    const x=-7.175,w=30.95
    const model=building(placed(b,x,0,0,0),{id:'jesus/turl',period:1913,width:w,depth:7.15,eaves:9.6,wall:ash,
      source:'POX0104286, 1890s. Street View kqEKAfCXSVttF_u3wn73Vw, March 2026.',
      inferred:'Southern bay spacing, heraldic detail and stack sections.'})
    for(const k of D){
      const span=k<0?19.22:4.87,centre=k*(3.43+span/2)
      const f=model.elevation(k<0?'south':'north',placed(b,centre,0,0,0),{width:span,base:-1.5,skin:true})
      const rows=k<0?[-8.11,-4.84,-1.68,1.83,5.37,8.18]:[0]
      for(const y of [.46,3.36,6.68,9.62,10.41])f.box(0,y,.081,span,.147,.284,aged)
      f.box(0,9.996,-.057,span,.78,.31,ash)
      for(const [i,u] of rows.entries()){
        const narrow=k<0&&(i===2||i===5)
        for(const [j,y,height] of [[0,2.014,1.967],[1,5.106,2.165],[2,8.168,1.648]]){
          const width=narrow?1.31:1.961
          f.opening({id:'room-'+i+'-'+j,x:u,y,width,height,kind:'square',lights:narrow?2:3,bars:0,rows:6,trim:dress})
          hoodMould(f,{x:u,spring:y+height/2+.136,radius:width/2+.176,drop:.251,colour:aged})
        }
      }
      for(const u of k<0?[-6.39,.09,6.807]:[1.83]){
        f.cyl(u,4.89,.21,.067,.067,9.78,lead,9)
        f.box(u,9.346,.209,.358,.341,.317,lead)
      }
    }
    const f=model.elevation('gateway',b,{width:6.86,base:-1.5,top:14.48,skin:true})
    f.cut(0,1.175,3.3,5.35)
    portal(f,{id:'passage',width:3.3,height:3.85,spring:2.689,depth:7.15,gates:true})
    hoodMould(f,{spring:4.51,radius:2.38,drop:1.87,thickness:.204,colour:aged})
    f.bay({id:'oriel',x:0,width:3.37,projection:1.09,frontWidth:1.928,joinery:'square',lights:3,
      rows:7,bars:0,base:5.12,top:8.58,y:6.917,height:2.76,brackets:true,trim,surround:stone,courses:[5.307,8.58]})
    for(let i=-3;i<=3;i++){
      const u=i*.281
      f.box(u,8.884,.991,.288,.456,.193,ash)
      f.cyl(u,8.89,1.102,.095,.095,.037,smoke,8,0,R)
    }
    f.box(0,9.139,.988,2.21,.11,.342,trim)
    f.opening({id:'upper',x:0,y:11.862,width:1.783,height:2.06,kind:'square',lights:2,bars:0,rows:6,trim:dress})
    hoodMould(f,{radius:1.115,spring:13.041,drop:.241,colour:aged})
    for(const k of D){
      f.cyl(k*1.897,3.969,.121,.231,.231,.093,k<0?'#944c39':'#224534',12,0,R)
      f.box(k*1.897,3.969,.191,.291,.049,.055,trim)
    }
  }
  function chapelEnd(b){
    const spec={width:8.8,base:-1.5,eaves:8.55,rise:3.21,wall:ash}
    const model=building(b,{...spec,id:'jesus/chapel',period:1913,depth:35.15,
      source:'POX0104286 and Street View 4_4o62x3eteMr3D2azhhkA, March 2026.',
      inferred:'East tracery pattern, mullion sizes and coping sections.'})
    gableFace(b,spec)
    const f=model.elevation('east',b,{top:11.76})
    f.opening({id:'east-window',kind:'tracery',pattern:'panel',x:0,y:5.92,width:4.78,height:7.08,rise:2.137,lights:5,bars:1,rows:14,trim:dress})
    hoodMould(f,{spring:7.323,radius:2.519,rise:2.291,pointed:true,drop:.23,thickness:.19,colour:aged})
    f.box(0,2.22,.106,8.8,.182,.373,trim)
    for(const k of D){
      f.beam(k*4.455,8.55,.086,0,11.855,.086,.229,aged)
      f.box(k*4.131,4.137,.087,.49,8.78,.32,dress)
    }
  }
  // Buckler's gate and the lower chambers on the Turl
  range(36.5,43.65,-10.3,20.65,9.6,1.91,true,[-3.65,-.35],stone,true)
  range(8.5,36.5,13.3,20.65,9.6,1.98)
  chambers(face(0,13.3,P),-36.5,-8.5,9,[1,5])
  chambers(face(0,20.65),8.5,43.65,11)
  for(const x of [11,20,29,38])stack(x,17,11.51)
  for(const z of [5,12])stack(40,z,11.56)
  function bay(b,y){
    b.box(0,y,.58,3.27,3.46,1.23,stone)
    b.box(0,y-1.79,.61,3.56,.24,1.46,trim)
    b.box(0,y+1.79,.58,3.64,.21,1.6,trim)
    light(placed(b,0,1.22,0,0),0,y,2.74,2.72,4,true)
    for(const k of D){
      light(placed(b,k*1.65,.63,k*R,0),0,y,.76,2.67,1)
      b.beam(k*1.29,y-2.71,0,k*1.29,y-1.85,1.18,.31,aged)
    }
  }
  p.box(40.08-facingDepth/2,12,-2,7.14-facingDepth,4.92,6.86,stone)
  for(const k of D){
    const b=face(k===1?43.65:36.5,-2,k*R)
    if(k===1)turlStreet(b)
    else{
      chambers(b,3.5,15.3,4,[1])
      chambers(b,-8.3,-3.5,1)
      bay(b,7.21)
      light(b,0,11.86,2.26,2.15,3,true)
    }
    crown(b,0,14.48,7.03)
    for(const j of D){
      b.box(j*3.16,7,.17,.58,15,.75,aged)
      for(const y of [4.4,9.6,13.75])b.box(j*3.16,y,.2,.74,.25,.97,trim)
    }
    // Three silver stags on green, two above one.
    b.box(0,9.88,.24,1.12,.84,.22,'#20553d')
    for(let i=0;i<5;i++)b.box(0,9.43-i*.064,.24,1.08-i*.2,.07,.22,'#20553d')
    for(const [x,y] of [[-.26,10.03],[.26,10.03],[0,9.62]]){
      b.ball(x,y,.373,.134,.059,.042,trim)
      b.beam(x-.09,y,.38,x-.16,y+.126,.38,.063,trim)
      for(const j of D){
        b.beam(x+j*.08,y,.38,x+j*.125,y-.125,.38,.03,trim)
        b.beam(x-.16,y+.126,.38,x-.15+j*.05,y+.216,.38,.021,trim)
      }
    }
    crown(face(40,-2+k*3.43,k===1?0:P),0,14.48,7.5)
  }
  p.box(42.29,12.7,-5.1,2.59,9.36,2.58,stone)
  for(let i=0;i<4;i++){
    const b=face(42.29+1.29*Math.sin(i*R),-5.1+1.29*Math.cos(i*R),i*R)
    crown(b,0,17.33,2.6)
    light(b,0,15.94,.51,1.19,1)
  }
  // Chapel and hall
  range(8.5,43.65,-19.1,-10.3,8.55,3.21,false,null,stone,true)
  function eastWindow(b,y){
    light(b,0,y,4.3,5.07,5,true)
    b.gable(0,y+2.48,.15,.21,1.89,4.44,trim,R)
    b.gable(0,y+2.48,.28,.13,1.56,3.93,glass,R)
    for(const k of D){
      b.beam(k*2.37,y+2.51,.35,0,y+4.53,.35,.16,trim)
      b.beam(k*1.19,y+2.49,.38,0,y+3.96,.38,.094,trim)
      b.box(k*3.55,3.63,.32,.76,8.63,.78,aged)
      b.box(k*3.55,7.99,.29,.91,.25,.97,trim)
    }
  }
  chapelEnd(face(43.65,-14.7,R))
  p.box(43.51,12.1,-14.7,.17,1.49,.16,trim)
  p.box(43.51,12.37,-14.7,.17,.18,.94,trim)
  const chapel=face(0,-10.3)
  crown(chapel,22.5,8.55,28)
  for(const x of [16.4,20.67,24.94,29.21,33.48,38.15]){
    if(x<36)light(chapel,x,4.81,2.47,4.07,3,true)
    light(face(0,-19.1,P),-x,4.81,2.47,4.07,3,true)
    chapel.box(x-1.98,3.8,.22,.52,8,.65,aged)
  }
  arch(chapel,12,2.17,3.41)
  for(const k of D){
    chapel.cyl(12+k*1.68,1.96,.51,.24,.29,3.96,trim,12)
    for(const y of [.24,3.82])chapel.box(12+k*1.68,y,.51,.67,.32,.73,aged)
  }
  chapel.box(12,4.19,.38,4.51,.64,1.11,trim)
  chapel.gable(12,4.51,.38,1.12,1.41,4.51,aged,R)
  chapel.sign('ASCENDAT ORATIO • DESCENDAT GRATIA',12,4.21,.96,4.23,.38,trim,oak)
  range(-1.45,8.5,-19.1,21.6,10.17,4.21,true,[3.6,6.6])
  for(const k of D){
    const b=face(k===1?8.5:-1.45,0,k*R)
    arch(b,-5.1*k,3,3.87,true)
    crown(b,0,10.17,28)
    for(const z of (k===1?[-8.25,-4.98,.94]:[-4.98,.94]))light(b,-k*z,5.66,2.37,5.48,3,true)
    for(const z of [5.1,8.47,11.7])light(b,-k*z,7.22,1.95,2.91)
    for(const z of [8.47,11.7])light(b,-k*z,2.05,1.85,2)
  }
  p.box(8.84,6.76,-2.08,1.46,15.08,2.61,aged)
  for(const y of [1,9.48,13.96])p.box(8.84,y,-2.08,1.77,.29,2.89,trim)
  p.block(8.84,-2.08,1.46,2.61,false)
  stack(4,14.4,14.63)
  chambers(face(3.54,21.6),-4.97,4.97,3,[1])
  // Second Quad, with its garret gablets and the Fellows' Library
  for(const k of D){
    range(-30,-1.45,k===1?15.8:-23.5,k===1?23.7:-15.8,7.45,4.12)
    chambers(face(-15.725,k*15.8,k===1?P:0),-14.25,14.25,7,[1,5],true)
    chambers(face(-15.725,k===1?23.7:-23.5,k===1?0:P),-14.25,14.25,7,[],true)
    for(const x of [-26,-17,-6])stack(x,19.71*k,11.65)
  }
  range(-38.5,-30,-23.5,28.2,8.86,3.68,true)
  eastWindow(face(-34.25,28.2),6.41)
  for(const k of D){
    const b=face(k===1?-30:-38.5,0,k*R)
    for(let i=-5;i<=6;i++){
      if(k===1&&(i< -4 || i>4))continue
      const x=i*3.86
      light(b,x,6.24,2.22,3.64,3,true)
      if(i===-2||i===3)arch(b,x,1.39,2.78)
      else light(b,x,1.88,1.89,1.89)
      b.box(x-1.69,4,.13,.34,8.91,.46,aged)
    }
    b.box(-k*2.34,3.88,.13,51.7,.17,.35,trim)
  }
  // Principal's Lodgings and the walled garden on Ship Street
  range(-1.45,7,-36.4,-19.1,9.6,3.68,true)
  range(-6.65,-1.45,-36.4,-26.63,9.6,3.29)
  chambers(face(.17,-36.4,P),-6.8,6.8,4)
  chambers(face(7,-27.75,R),-8.6,8.6,5,[3])
  chambers(face(-1.45,-16.08,-R),-5.4,5.4,3,[0])
  bay(face(-1.45,-8.5,-R),5.8)
  stack(2.6,-33.7,13.23)
  // NHLE 1046729 and the Street View looking southwest across the
  // junction. The rusticated gate cuts off the corner of the garden.
  // Return lengths, timber finish and panel heights estimated.
  const cut=2.72,shipEnd=43.64-cut,turlEnd=-39.34+cut
  floor((7+shipEnd)/2,-29.27,shipEnd-7,20.32,'#768448',.072)
  floor(shipEnd+cut/2,(turlEnd-19.11)/2,cut,-19.11-turlEnd,'#768448',.072)
  function wall(x,z,w,d){
    p.box(x,1.01,z,w,4.63,d,material('rubble',aged))
    p.box(x,3.33,z,w+.15,.21,d+.15,trim)
    p.block(x,z,w,d,false)
  }
  wall((shipEnd-6.615)/2,-39.34,shipEnd+6.615,.48)
  wall(43.64,(turlEnd-24.64)/2,.5,-24.64-turlEnd)
  const entry=face(shipEnd+cut/2,turlEnd-cut/2,3*P/4)
  gardenGate(entry,cut*Math.SQRT2)
  const plaque=face(shipEnd-1.06,-39.6,P)
  plaque.sign('SHIP STREET',0,.88,.05,1.22,.205,lead,'#f1ead6')
  for(const k of D)plaque.box(.54*k,.43,.035,.046,.9,.048,lead)
  for(const k of D)plaque.beam(-.73-k*.16,2.03,.03,-.73+k*.16,2.51,.03,.055,lead)
  wall(43.64,-19.88,.5,1.56)
  wall(-6.65,-37.81,.48,3.05)
  // Narrow barred garden entrance under a continuous coping.
  const gate=face(43.64,-22.65,R)
  for(const k of D)wall(43.64,-22.65+k*1.219,.5,1.57)
  gate.box(0,2.785,0,.892,1.089,.5,ash)
  gate.box(0,3.33,0,.961,.21,.65,trim)
  for(let i=-3;i<=3;i++)gate.box(i*.126,1.087,0,.036,2.322,.054,lead)
  for(const y of [.16,1.89])gate.box(0,y,0,.89,.063,.081,lead)
  gate.block(0,0,.87,.08)
  function walk(x,z,X,Z){
    g.box((x+X)/2,.066,(z+Z)/2,Math.hypot(X-x,Z-z)+.32,.064,1.28,'#b29d7d',Math.atan2(z-Z,X-x))
  }
  const path=[[7,-30],[9,-33],[15,-34.9],[23,-35.2],[33.7,-34.5],[29,-29],[24,-25.5],[17,-24.7],[11,-26],[7,-30]]
  path.slice(1).forEach((a,i)=>walk(...path[i],...a))
  walk(42,-34.1,24,-19.4)
  // The canopy hangs over the west wall in POX0064966 (c.1890)
  // and POX0104286. Keep the taller crowns back from the chapel glass.
  for(const [x,z,h] of [[10,-37,9],[21,-37.3,7],[38,-35.9,13.7],[37.9,-29.55,10.9],[13,-21,6],[22,-30,5],[32,-36,9.8]]){
    const [a,b]=g.point(x,z)
    broadleaf(s,a,b,h,true)
  }
  ivy(face(43.64,-32,R),[[-2.88,2.261,.343,2.3,1.43],[2.213,2.667,.352,1.932,1.029]])
}


// Closed, paired oak leaves. Use the same semicircle for the raised
// panels and the stone order, with the hinges below the imposts.
function gardenGate(f,width){
  const stone='#c9b99c',pale='#dacbb0',wood='#97653a',iron='#373029'
  const radius=1.055,spring=2.23,head=3.84
  const sill=gradedSill(f,0,2.45,.076,.72),drop=.105-sill
  f.block(0,0,width,.58,false)
  f.box(0,1.48,-.09,width,4.66,.41,material('ashlar',stone))
  f.box(0,head,0,width+.14,.18,.74,stone)
  f.box(0,head+.13,0,width+.26,.105,.83,pale)
  f.box(0,sill-.114,.39,2.45,.228,.74,stone)
  const panel=new Color('#82502e'),quad=mouldings(f)
  const arc=archPath(0,spring,radius,radius,false,18)
  for(let i=1;i<arc.length;i++){
    const [x,y]=arc[i-1],[u,v]=arc[i]
    quad(panel,[x,spring,.135],[u,spring,.135],[u,v,.135],[x,y,.135])
  }
  const face=placed(f,0,.146,0,0)
  hoodMould(face,{spring,radius:radius+.087,rise:radius+.087,drop:spring-sill+.12,thickness:.186,colour:pale})
  f.box(0,3.413,.29,.224,.326,.206,stone)
  const pier=width/2-.324
  for(const k of [-1,1]){
    const x=k*pier
    f.box(x,1.55,.021,.628,4.34,.623,stone)
    const pitch=(3.75-sill)/15
    for(let i=0;i<15;i++)f.box(x,sill+(i+.5)*pitch,.319,.65,pitch-.029,.156,i%3?stone:pale)
    f.box(x,sill-.12,.296,.69,.243,.192,stone)
    f.box(x,3.776,.114,.76,.147,.761,pale)
    f.box(k*1.158,spring,.241,.277,.112,.261,stone)
    f.box(k*.529,1.098-drop/2,.128,1.046,2.256+drop,.051,'#724625')
    for(let i=0;i<3;i++){
      const u=k*(.202+.325*i)
      for(const [y,h] of [[.56-.65*drop,.72+.7*drop],[1.614-.15*drop,.91+.3*drop]])
        f.box(u,y,.166,.244,h,.048,wood)
    }
    for(let i=0;i<4;i++){
      const u=.041+.321*i,h=Math.sqrt(radius*radius-u*u)
      f.box(k*u,spring+h/2,.169,.056,h,.067,wood)
    }
    for(const y of [.135-drop,1.025-.3*drop,2.163])f.box(k*.53,y,.17,1.033,.105,.077,wood)
    f.box(k*.579,2.166,.217,.907,.044,.04,iron)
    f.box(k*.037,1.18-drop/2,.184,.049,2.27+drop,.058,wood)
  }
  f.box(-.135,1.04-.3*drop,.222,.177,.069,.044,iron)
}
