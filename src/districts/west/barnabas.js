import {placed} from '../../core/placement.js'
import {masonry} from './castle.js'
import {tree} from '../../landscape/trees.js'

// NLS 25-inch plots. The 1893 reduced pitch of the campanile is retained.
// Tower and basilica dimensions from the EA 1 m surface minus local terrain.
// The foundry was redeveloped. Shop roofs and stack positions are inferred.
const cream='#d1bea4',sand='#b09a7d',band='#945943',pale='#eadabe',pane='#343638',slate='#615c5a'
const pi=Math.PI,D=[-1,1]
function roof(f,w,d,h,r,col=slate,wall=cream){
  f.gable(0,h,0,w,r,d,wall)
  for(const k of D){
    f.box(0,h+r/2,k*d/4,w+.24,.16,Math.hypot(d/2,r)+.27,col,0,0,k*Math.atan2(2*r,d))
    f.box(0,h,k*d/2,w+.22,.17,.39,sand)
    for(const t of D)f.beam(t*w/2,h+r,0,t*w/2,h,k*d/2,.19,sand)
  }
  f.box(0,h+r,0,w+.19,.16,.22,sand)
}
function base(f,w,d,h,col,style){
  masonry(f,0,h/2-.68,0,w,h+1.36,d,col,0,style)
  f.block(0,0,w,d)
}
function opening(a,x,y,w,h,c=pane,edge=band){
  a.box(x,y,.072,w,h,.191,c)
  a.cyl(x,y+h/2,.071,w/2,w/2,.194,c,16,0,pi/2)
  for(let i=0;i<11;i++){
    const t=(i+.5)*pi/11
    a.box(x+Math.cos(t)*(w/2+.08),y+h/2+Math.sin(t)*(w/2+.08),.11,.192,(w+.23)*.147,.23,i%2?edge:sand,0,t)
  }
  for(const k of D)a.box(x+k*(w/2+.072),y,.109,.145,h,.225,sand)
  a.box(x,y-h/2,.111,w+.42,.18,.41,pale)
}
function campanile(f){
  base(f,6.25,6.25,33.04,cream,'ashlar')
  for(const y of [1,8.23,8.98,10,17.78,18.49,19.19,22.82,23.54,31.4,32.69,33.17]){
    const w=y===33.17?7.01:6.62
    f.box(0,y,0,w,.21,w,y===8.98||y===18.49||y===22.82?band:sand)
  }
  for(const y of [12.1,13.7,15.4,16.96,24.7,25.98,27.16,28.32,29.53,30.61])f.box(0,y,0,6.32,.086,6.32,band)
  for(let j=0;j<4;j++){
    const a=placed(f,0,0,j*pi/2,0)
    const b=placed(a,0,3.13,0,0)
    for(const k of D){
      b.box(k*2.74,21.52,.061,.59,22.32,.33,cream)
      b.box(k*2.36,20.96,.16,.51,3.55,.59,pale)
      opening(b,k*.98,5.29,1.31,3.71,'#9b8468')
      opening(b,k*.74,26.81,1.03,5.45)
      for(let i=0;i<13;i++)b.box(k*.74,24.42+i*.392,.205,1.01,.117,.15,'#534336')
    }
    opening(b,0,14.64,1.03,2.64)
    b.cyl(0,20.96,.153,1.31,1.31,.34,band,26,0,pi/2)
    b.cyl(0,20.96,.361,1.09,1.09,.13,pane,26,0,pi/2)
    b.cyl(0,20.96,.438,.957,.957,.069,pale,26,0,pi/2)
    for(let i=0;i<12;i++)b.box(.811*Math.cos(i*pi/6),20.96+.811*Math.sin(i*pi/6),.481,.206,.058,.051,pane,0,i*pi/6)
    b.beam(0,20.96,.524,-.29,21.43,.524,.078,pane)
    b.beam(0,20.96,.524,.74,21.28,.524,.054,pane)
    for(let i=-3;i<=3;i++)b.box(i*.79,32.39,.11,.34,.46,.43,sand)
    for(const k of D)b.beam(k*2.31,29.47,.23,0,31.48,.23,.21,band)
    b.cyl(0,30.36,.21,.34,.34,.14,pane,14,0,pi/2)
  }
  f.cyl(0,34.02,0,.081,5.02,1.71,'#719084',4,0,0,pi/4)
  f.cyl(0,35.57,0,.041,.051,1.76,pane)
  f.box(0,35.88,0,.94,.073,.09,pane)
}
function church(s){
  const m=placed(s.level(-505,-340),-505.38,-339.73,.714,0)
  base(m,35.86,10.71,11.96,cream,'ashlar')
  roof(m,35.86,10.71,11.96,3.3)
  for(const y of [7.31,7.78,8.26,10.61,11.59])m.box(0,y,0,36.01,.095,10.93,band)
  for(const k of D){
    const a=placed(m,0,k*5.38,k===1?0:pi,0)
    for(let j=-5;j<=5;j++){
      opening(a,j*3.05,9.13,1.39,2.68)
      a.box(j*3.05,9.21,.201,.055,2.89,.076,sand)
    }
    const aisle=placed(m,-5.36,k*7.51,0,0)
    base(aisle,25.11,4.37,4.11,cream,'ashlar')
    aisle.box(0,5.39,0,25.34,.149,5.37,'#63646a',0,0,k*.504)
    for(const j of D)aisle.gable(j*12.49,4.08,-k*2.19,.2,2.53,8.72,cream)
    const face=placed(aisle,0,k*2.19,k===1?0:pi,0)
    for(let j=-4;j<=4;j++)opening(face,j*2.69,2.26,1.21,1.85)
    const porch=placed(aisle,-12.67,0,-pi/2,0)
    porch.gable(0,3.76,0,1.64,1.54,4.41,slate,pi/2)
    opening(placed(porch,0,.046,0,0),0,1.26,2.05,2.58,'#783d41')
  }
  const north=placed(m,13.45,-8.22,0,0)
  base(north,12.12,5.72,6.52,cream,'ashlar')
  roof(north,12.12,5.72,6.52,2.41)
  const south=placed(m,12.34,8.23,0,0)
  base(south,10.22,5.82,10.68,cream,'ashlar')
  roof(south,10.22,5.82,10.68,.54,'#838789')
  for(const y of [5.71,7.06,8.41,9.74])south.box(0,y,0,10.44,.142,6.03,band)
  for(const [x,r,h] of [[17.86,5.21,11.28],[-17.93,3.01,6.22]]){
    m.cyl(x,h/2-.44,0,r,r,h+.88,cream,24)
    m.cyl(x,h+.85,0,.04,r+.31,1.82,x>0?'#88898a':'#745648',24)
    m.block(x,0,1.62*r,1.62*r)
    for(const y of [h*.37,h*.51,h*.88,h*.95])m.cyl(x,y,0,r+.081,r+.081,.132,band,24)
    for(let j=-2;j<=2;j++){
      const a=placed(m,x,0,(x>0?pi/2:-pi/2)+j*.521,0)
      opening(placed(a,0,r,0,0),0,h*.684,.55,h*.285)
    }
  }
  const west=placed(m,-17.94,0,-pi/2,0)
  for(const [r,z,c] of [[2.14,.13,band],[1.91,.26,pale],[1.62,.39,pane]])west.cyl(0,10.02,z,r,r,.17,c,28,0,pi/2)
  for(let j=0;j<4;j++)west.box(0,10.02,.5,3.18,.054,.072,sand,0,j*pi/4)
  campanile(placed(m,11.78,14.32,0,0))
  const entry=placed(m,5.73,12.83,0,0)
  base(entry,5.84,6.22,4.14,cream,'ashlar')
  roof(entry,5.84,6.22,4.14,.58,'#797c78')
  opening(placed(entry,-2.93,0,-pi/2,0),0,1.38,2.26,2.82,'#803d40')
}
function works(s){
  function plot(x,z,a=0){return placed(s.level(x,z),x,z,a,0)}
  function shop(x,z,w,d,h,r,a=0,office=false){
    const f=plot(x,z,a)
    base(f,w,d,h,office?'#a75f47':'#935a46','brick')
    roof(f,w,d,h,r,office?slate:'#594c45',band)
    for(const k of D){
      const wall=placed(f,0,k*d/2,k===1?0:pi,0)
      const n=Math.max(2,Math.round(w/4))
      for(let i=0;i<n;i++){
        const u=w*((i+.5)/n-.5)
        if(i===0){
          wall.box(u,1.56,.12,2.68,3.24,.3,'#494238')
          for(const t of D)wall.beam(u+t*1.23,.18,.303,u,3.01,.303,.119,'#706354')
        }else opening(wall,u,office?2.01:h*.55,1.71,office?1.67:2.25,pane,band)
        if(office)opening(wall,u,5.23,1.53,1.73,pane,band)
      }
      const end=placed(f,k*w/2,0,k*pi/2,0)
      opening(end,0,h-.7,Math.min(d*.57,3.5),1.79,pane,band)
      for(let i=-1;i<=1;i++)end.box(i*.46,h-.36,.185,.067,2.24,.086,sand)
      if(!office&&w>16){
        f.box(0,h+r+.22,0,w*.76,.86,1.27,pane)
        f.box(0,h+r+.71,0,w*.79,.18,1.71,slate)
      }
    }
    return f
  }
  // Iron and brass shops between canal and St Sepulchre's cemetery.
  shop(-551.74,-748.92,44.93,10.18,7.12,2.56,-.024,true)
  shop(-518.87,-744.81,20.97,5.96,5.44,1.92,-.024)
  shop(-526.99,-759.31,10.88,11.7,6.88,2.85,-.2,true)
  for(let i=0;i<3;i++)shop(-554.91,-734.48+i*8.34,36.43,8.32,7.55,2.43,.014)
  shop(-539.44,-712.21,28.78,10.34,6.89,2.46,.502)
  shop(-523.24,-722.3,18.91,7.43,5.32,1.84,.49)
  shop(-488.09,-742.42,42.43,10.57,7.73,3.04,.545)
  shop(-481.19,-756.96,19.55,8.54,6.11,2.55,.703)
  shop(-552.22,-697.09,11.16,5.14,4.63,1.44,.51)
  shop(-558.32,-677.93,14.42,5.28,4.49,1.68,-1.462)
  shop(-565.51,-680.26,7.76,8.65,4.64,2.39,-.076)
  for(const [x,z,h] of [[-530,-735,24.42],[-504,-750,18.49]]){
    const a=plot(x,z)
    base(a,3.39,3.39,4.13,'#7d503c','brick')
    a.cyl(0,h/2,0,.88,1.51,h,'#894e39',12)
    for(const y of [h-.83,h-.33,h])a.cyl(0,y,0,1.07,1.07,.25,'#5c4034',12)
  }
  const board=plot(-573.12,-724.49,-pi/2+.014)
  board.sign('W. LUCY  &  CO.    •    EAGLE  FOUNDRY',0,5.67,.31,15.46,1.42,'#362e24','#eadbb5')
  // Timber yard, open wharf, sawn deals and a hand-operated quay crane.
  shop(-568.01,-422.67,18.9,6.63,4.41,1.6,-1.435)
  shop(-544.52,-412.93,26.14,3.54,4.42,1.28,.372)
  shop(-568.27,-478.08,20.17,6.52,5.14,2.1,-1.45)
  shop(-558.26,-488.39,18.31,6.67,6.71,2.06,.44,true)
  for(const [x,z,n] of [[-562,-454,5],[-555,-449,6],[-550,-433,4],[-542,-424,2],[-538,-340,3],[-533,-322,3],[-542,-305,3]]){
    const p=plot(x,z,.29)
    for(let i=0;i<n;i++){
      p.box(0,.18+i*.321,0,5.88,.262,2.13,i%2?'#996337':'#b98751')
      for(const k of D)p.box(k*2,.349+i*.321,0,.18,.082,2.28,'#70442e')
    }
    p.block(0,0,5.88,2.13)
  }
  const crane=plot(-554,-325,-.24)
  crane.cyl(0,2.18,0,.22,.32,4.74,'#4d4333')
  crane.beam(0,2.43,0,-6.41,5.14,0,.34,'#6f5032')
  crane.beam(0,.82,0,-4.72,4.36,0,.26,'#6f5032')
  crane.beam(0,4.48,0,-6.42,5.23,0,.079,pane)
  crane.cyl(-6.45,5.18,0,.31,.31,.21,pane,12,0,pi/2)
  crane.box(-6.72,3.88,0,.051,2.66,.053,pane)
  crane.cyl(-6.72,2.51,0,.143,.14,.27,pane)
  crane.block(0,0,.71,.71)
}
export function barnabas(s){
  church(s)
  works(s)
  for(const [x,z,h] of [[-536,-332,8.3],[-529,-347,9.24],[-524,-352,6.5],[-547,-315,7.84],[-555,-349,7.1]])tree(s,x,z,h)
}
