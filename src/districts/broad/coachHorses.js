// Coach and Horses, 35 Broad Street, 1905. F. A. Bellamy, POX0110766
// (1900), for the three triples, short triangular heads, apron, dark
// lower storey and paired slips in the glass. Check against Pantin,
// Oxoniensia II, pl. XV B (later joinery), fig.29 and p.197.
import {placed} from '../../core/placement.js'
import {face,run,pi,sides,brick,groundLevel} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {gableFace} from '../../architecture/gable.js'
import {roofPlanes,roofFootprint} from '../../architecture/roofs/roofPlanes.js'
import {downpipe,gutter,tiles} from '../../architecture/roofs/rainwater.js'
import {stackHead} from '../../architecture/roofs/chimney.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {carving} from '../../architecture/ornament/relief.js'
import {lineWall,wallPiers} from '../../architecture/masonry/lining.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {halfCurtain} from '../../architecture/sittingRoom.js'
import {frame,finish,edge,brass,old,black} from '../north/lambCabinet.js'
import {rise,depth} from '../../survey/coachHorses.js'
import {coachRoom} from './coachHorsesRoom.js'
import {coachBar,coachSeats} from './coachHorsesBar.js'

const oak=material('wood','#483126'),oil=material('paint','#552e26')
const red=material('paint','#713d2e'),shadow=material('paint','#321f1a')
const putty=material('paint','#ac8352'),linen=material('paint','#ebdfbb')
const stone=material('weatheredAshlar','#b9aa92'),plaster=material('render','#ebd6ac')
const lead=material('lead','#747574'),ceiling=2.655
const sill=profile(-.03,0,.0005).projection(.131).drip(.016,.005)
  .projection(.026).fillet(.037).ovolo(.008,.009).weather(.122,.02).points
const cornice=profile(-.013,0,.0005).projection(.091).fillet(.012).astragal(.005)
  .projection(.007).cymaRecta(.047,.037).fillet(.006).projection(.029)
  .beak(.019,.006).fillet(.033).astragal(.005).weather(.174,.019).points

function fix(f,x,y,z,r=.005,c=old){
  f.cyl(x,y,z+.001,r,r*.88,.003,c,10,0,pi/2)
  f.box(x,y,z+.003,r*1.37,.0014,.001,black,0,x+y)
}

function cap(f,x,y,w,section,c,z=0){
  course(f,finish(c),[[x-w/2,y,0],[x-w/2,y,z+.04],[x+w/2,y,z+.04],[x+w/2,y,0]],
    section,{range:185})
}

// Three alike in outline, but the attic light and its head have to
// tuck right up into the rake. The narrow V sits ON the cornice.
function triple(f,i,y,h){
  const w=i===2?1.32:1.523,top=y+h/2,b=y-h/2
  f.opening({id:'triple-'+i,x:0,y,width:w,height:h,kind:'casement',
    lights:3,rows:4,trim:oak,sill:false})
  for(const k of sides){
    for(const u of [k*w/6,k*(w/2+.04)]){
      f.box(u,y,.006,.074,h+.026,.139,oak)
      f.box(u,y,.083,.047,h+.021,.016,oil)
      for(const j of sides)f.cyl(u+j*.026,y,.087,.008,.008,h+.02,red,10)
      for(const v of [b+.065,top-.065])fix(f,u,v,.092,.006)
    }
    const r=i===2?.278:.367,peak=i===2?.388:.535
    f.beam(k*r,top+.134,.085,0,top+peak,.085,.078,oak)
    f.beam(k*r,top+.134,.126,0,top+peak,.126,.012,red)
    f.box(k*(w/2-.055),top+.031,.063,.113,.067,.144,oil)
    for(const v of [b+.17,top-.17]){
      const a=k*(w/2-.034)
      f.box(a,v,.012,.093,.049,.012,black)
      f.cyl(a+k*.037,v,.026,.009,.009,.069,old,10)
      fix(f,a-.026*k,v,.019)
    }
  }
  f.box(0,top+.04,.039,w+.198,.081,.142,oak)
  cap(f,0,top+.034,w+.231,cornice,oil)
  cap(f,0,b-.063,w+.147,sill,oak)
}

// Pantin gives a north-south ridge crossed by two contiguous gables.
// The side valley runs to a hopper, not a third window axis. Keep
// Bellamy's narrow gable with a short stretch of eaves on either hand.
function roof(f,house){
  const {w}=f,h=house.eaves,top=h+house.roof.rise
  const q=depth/4,over=.112,slope=house.roof.rise/1.956
  const wings=[{x:0,z:-depth/2,width:depth+2*over,depth:3.912,
    y:h+.104,rise:house.roof.rise,yaw:pi/2}]
  for(const k of sides)wings.push({x:0,z:-depth/2+k*q,width:w+2*over,
    depth:2*q,y:h+.104,rise:2.224})
  const chimney={x:-.39,z:-6.262,width:1.722,depth:.736}
  roofPlanes(f,{wings,thickness:.111,colour:house.roof.cover,valleyWidth:.196,
    seams:j=>j.kind!=='ridge',openings:[{plan:roofFootprint(chimney),apron:.148,upstand:.155}]})
  for(const [a,b] of [[over,chimney.z+chimney.depth/2],[chimney.z-chimney.depth/2,-depth-over]])
    tiles(f,{path:[[0,top+.096,a],[0,top+.096,b]],radius:.092})
  // The shaft passes through the falling field on both sides of the
  // ridge. Start the brickwork below the lowest cut edge.
  f.box(chimney.x,9.871,chimney.z,chimney.width,3.51,chimney.depth,material('brick','#885443'))
  stackHead(f,chimney.x,10.628,chimney.z,4,brick)
  f.flue(chimney.x+.193,12.6985,chimney.z)
  for(const k of sides){
    const a=1.956-2.224/slope
    for(const z of [-q,-3*q])tiles(f,{path:[[k*a,h+2.32,z],[k*(w/2+over),h+2.32,z]],radius:.078})
  }
}

function gable(g,id,x,w,h,r,wall){
  const p=face(g,x,0)
  gableFace(p,{width:w,base:h,eaves:h,rise:r,wall})
  for(const k of sides){
    const a=w*k/2
    p.beam(a,h+.04,.065,0,h+r+.093,.065,.145,oak)
    p.beam(a,h+.087,.14,0,h+r+.14,.14,.034,oil)
    p.beam(a,h+.014,.14,0,h+r+.067,.14,.014,red)
    for(let j=0;j<8;j++)fix(p,a*(j+.5)/8,h+r+.089-(r+.045)*(j+.5)/8,.142,.007,black)
  }
  return g.elevation(id,p,{width:w,base:h,top:h+r,wall})
}

function shoe(f,x,z){
  const y=groundLevel(f,x,z)+.127
  f.box(x,y,z,.192,.014,.179,black)
  for(let i=-3;i<=3;i++)f.box(x+i*.024,y+.009,z,.012,.008,.16,lead)
  return [[x,y+.131,z-.083],[x,y+.064,z]]
}

// The square projection by the corner in POX0110766 is level with
// the first triple's hood. Read it as a lead box on paired brackets.
function bracket(f,x){
  for(const k of sides){
    const g=face(f,x+k*.154,0,pi/2)
    const cheek=carving(g,{colour:oak,range:185})
    cheek.slab([[0,4.378],[-.056,4.378],[-.067,4.462],[-.136,4.573],
      [-.242,4.642],[-.357,4.672],[-.357,4.714],[0,4.714]],-.025,.025,.006)
    f.box(x+k*.154,4.436,.058,.078,.141,.027,oil)
    fix(f,x+k*.154,4.407,.073,.008)
  }
  f.box(x,4.744,.181,.456,.064,.369,oak)
  cap(f,x,4.748,.469,sill,lead,.171)
}

function roofEnds({front:f,rear,right,left},house){
  const h=house.eaves,{wall}=house
  const attic=gable(f,'south-gable',0,3.912,h,house.roof.rise,wall)
  gable(rear,'north-gable',0,3.912,h,house.roof.rise,wall)
  triple(f,0,4.128,1.307)
  triple(f,1,6.452,1.292)
  triple(attic,2,8.665,.915)
  for(const k of sides){
    for(const p of [left,right]){
      const t=gable(p,'attic-'+k,k*depth/4,depth/2,h,2.224,wall)
      if(p===right)t.opening({id:k>0?'stair':'room',x:0,y:h+.767,width:1.169,
        height:1.073,kind:'casement',lights:2,rows:3,trim:oak})
    }
    const a=k*1.95,b=k*f.w/2
    f.box((a+b)/2,h-.049,.036,Math.abs(b-a),.112,.142,oak)
    gutter(f,{path:[[Math.min(a,b),h+.018,.065],[Math.max(a,b),h+.018,.065]]})
  }
  // The lead hopper above the corner bracket turns back past the
  // shop cornice. Leave the shoe and drain clear of the step.
  const x=f.w/2-.252
  bracket(f,x)
  downpipe(f,{path:[[x,h+.01,.146],[x,h-.231,.146],[x,h-.364,.082],
    [x,5.222,.082],[x,5.114,.18]],radius:.039,head:false})
  downpipe(f,{path:[[x,4.783,.18],[x,4.541,.18],[x,4.384,.092],
    [x,3.304,.092],[x,3.048,.274],...shoe(f,x,.357)],radius:.039})
  // Kick across on the plaster, then down the solid pier between
  // the side entrance and the light. Keep the pipe off the glass.
  const u=-.254
  downpipe(right,{path:[[0,7.801,.164],[0,7.576,.164],[u,7.376,.079],
    [u,3.247,.079],[u,3.029,.252],...shoe(right,u,.335)],radius:.038})
}

// Bed each sheet in its own rebate. A thin gold line follows the
// inside edge of the painted stile, with an eased putty fillet behind.
function pane(f,x,b,t,w,small){
  const y=(b+t)/2,h=t-b
  for(const k of sides){
    const p=face(f,x,-.079,k<0?pi:0)
    clearPane(face(p,0,.131),0,y,w,h)
    frame(p,0,y,.002,w-.012,h-.012,small?putty:red,.012)
    frame(p,0,y,.016,w+.009,h+.009,oil,.019)
    if(!small)frame(p,0,y,.03,w+.042,h+.042,putty,.004)
  }
}

// Two shaded bottom panes under the little square ventilators. The
// pale diagonal slips on Bellamy are too small to supply any words.
function glass(f,id,x,w,n,slip,curtain){
  const b=.873,t=2.605,h=t-b,y=(b+t)/2,pitch=(w-.062)/n
  f.opening({id,x,y,width:w,height:h,kind:'fixed',trim:oil,lights:n,rows:3,sill:false},()=>{
    const g=face(f,x,0)
    for(let i=0;i<=n;i++){
      const a=pitch*(i-n/2)
      g.box(a,y,-.087,.062,h,.21,oil)
      g.box(a,y,.023,.043,h,.015,red)
      for(const k of sides)g.cyl(a+k*.021,y,.032,.005,.005,h,oil,10)
      if(i===n)continue
      const u=a+pitch/2,span=pitch-.062
      for(const [v,d] of [[b+.034,.068],[1.479,.059],[2.248,.072],[t-.031,.062]])
        g.box(u,v,-.082,span,d,.181,oil)
      pane(g,u,b+.068,1.4495,span,false)
      pane(g,u,1.5085,2.212,span,false)
      const top=2.284,mid=2.429
      g.box(u,mid,-.082,.017,.29,.058,oil)
      for(const k of sides){
        g.box(u+k*span/4,mid,-.082,span/2-.009,.017,.058,oil)
        for(const j of sides)pane(g,u+k*(span+.017)/4,mid+j*.07675-.06825,mid+j*.07675+.06825,span/2-.0085,true)
      }
      g.box(u,top-.073,-.149,.084,.036,.048,brass)
      g.ball(u,top-.075,-.181,.026,.012,.016,old)
      for(const k of sides)fix(g,u+k*.035,top-.074,-.124)
      if(slip===i)g.box(u,1.857,-.091,.408,.148,.006,linen,0,-.754)
    }
    for(const k of sides){
      const u=k*(w/2+.038)
      g.box(u,y,.012,.077,h+.132,.154,oil)
      g.box(u,y,.096,.052,h+.051,.014,red)
      g.box(u,y,.105,.007,h+.017,.006,putty)
      g.box(u,y,-.207,.095,h+.084,.048,oak)
      for(const v of [b+.053,2.183,t-.042])fix(g,u,v,.109)
    }
    g.box(0,b-.027,-.145,w+.13,.054,.232,oak)
    g.box(0,t+.03,-.12,w+.147,.06,.225,oil)
    cap(g,0,b-.074,w+.119,sill,oil)
    edge(face(g,0,-.258,pi),0,b-.062,0,w+.148,oak)
    if(curtain)halfCurtain(g,0,b+.06,w-.131,.506)
  })
}

function panels(f,l,r){
  const n=Math.round((r-l)/.51),w=(r-l)/n,x=(r+l)/2
  f.box(x,.436,.02,r-l,.728,.068,oil)
  for(let i=0;i<n;i++){
    const a=l+w*(i+.5)
    f.box(a,.47,.059,w-.083,.481,.011,red)
    frame(f,a,.47,.063,w-.109,.451,oil,.021)
    frame(f,a,.47,.067,w-.151,.406,shadow,.007)
    for(const k of sides)fix(f,a,.47+k*.284,.055,.004)
  }
  f.box(x,.128,.038,r-l,.108,.145,stone)
  f.box(x,.764,.055,r-l,.085,.134,oil)
  edge(f,x,.733,.117,r-l,red)
}

function entrance(f,x,main){
  const w=main?1.1:1.08,g=face(f,x,0)
  f.door({id:main?'public-bar':'parks-entry',x,width:w,height:2.078,sill:rise,
    kind:'clear',walkThrough:main?'right':false,fanlight:'square',fanHeight:.386,
    paint:oil.tint,trim:oil.tint})
  const d=main?.34:.157
  g.box(0,rise-.174,(d-.237)/2,w+.208,.348,d+.237,stone)
  g.box(0,rise+.003,-.185,w,.006,.073,old)
  for(let i=-4;i<=4;i++){
    g.cyl(.116*i,rise+.006,-.186,.005,.004,.002,brass,10)
    g.box(.116*i,rise+.007,-.186,.007,.001,.0015,black,.51)
  }
  if(main)g.obstacle(w/2-.036,-.046-(w-.012)/2,.064,w-.012)
  for(const k of sides){
    const u=k*(w/2+.062)
    g.box(u,1.438,-.225,.123,2.556,.037,oak)
    g.box(u,1.431,.065,.101,2.545,.062,red)
    for(const j of [-1,0,1])g.cyl(u+j*.023,1.396,.096,.006,.006,1.792,oil,10)
    for(const v of [.257,2.462]){
      g.box(u,v+.092,.068,.132,.189,.092,oil)
      frame(g,u,v+.091,.115,.084,.137,red,.008)
      for(const a of sides)fix(g,u,v+.09+a*.056,.117)
    }
    g.box(u,.244,.071,.169,.171,.138,shadow)
    for(const v of [.424,2.331,2.632])edge(g,u,v,.114,.149,oil)
  }
  g.box(0,2.661,-.21,w+.273,.079,.072,oak)
  g.box(0,2.666,.049,w+.302,.087,.132,oil)
  cap(g,0,2.668,w+.31,cornice,oil)
}

function fronts(f,right){
  for(const p of [f,right]){
    const main=p===f,x=main?0:-.943
    entrance(p,x,main)
    panels(p,-p.w/2,x-.627)
    panels(p,x+.627,p.w/2)
    p.box(0,2.785,.034,p.w,.242,.123,oil)
    edge(p,0,2.691,.091,p.w,red)
    cap(p,0,2.849,p.w,cornice,oil)
    for(const k of sides){
      const u=k*(p.w/2-.078)
      p.box(u,1.465,.048,.155,2.458,.121,oil)
      p.box(u,1.47,.115,.103,2.183,.019,red)
      for(const j of sides)p.box(u+.036*j,1.47,.126,.009,2.123,.006,shadow)
    }
  }
  for(const k of sides){
    glass(f,'bar-'+k,k*1.207,1.021,2,k<0?1:0,true)
    glass(f,'outer-'+k,k*2.065,.526,1,null,false)
    const u=k*.883
    f.box(u,3.188,.091,.12,.44,.187,oil)
    f.beam(u,3.325,.12,k*1.011,3.026,.12,.092,oak)
    for(const h of [3.055,3.31])fix(f,u,h,.19,.009)
  }
  f.box(0,3.157,.073,1.806,.351,.148,oil)
  frame(f,0,3.157,.15,1.648,.261,red,.026)
  frame(f,0,3.157,.157,1.625,.239,putty,.005)
  f.sign('COACH & HORSES',0,3.155,.153,1.566,.214,oil.tint,'#e6c58b')
  cap(f,0,3.319,1.909,sill,lead,.057)
  glass(right,'return-front',-2.412,1.416,3,null,true)
  glass(right,'return-bar',.815,1.636,3,null,true)
  for(const x of [-2.374,.646,2.275]){
    for(const [i,y] of [4.147,6.426].entries()){
      right.opening({id:'chamber-'+x+'-'+i,x,y,width:1.113,height:1.389,
        kind:'sash',lights:2,rows:3,trim:oak,sill:false})
      cap(right,x,y-.759,1.243,sill,oak)
      cap(right,x,y+.721,1.252,cornice,oil)
    }
  }
}

export function coachHorses(house){
  const s=run(...house.from,...house.to)
  const shell=streetRange({...house,gableEnds:sides,eavesTrim:false,workroom:{openRoof:true},
    roof:{...house.roof,rise:0},
    inferred:'Roof pitches, reconstruction of the east return, glazing, slips, paint, nameboard and all bar fittings and activity inferred. Stair enclosed.'},s,()=>roof(s,house))
  const {front:f,right,left,rear,model}=shell
  roofEnds(shell,house)
  fronts(f,right)
  for(const p of [f,right,left,rear]){
    const width=p===f||p===rear?s.w-.32:depth-.44
    lineWall(p,{base:-.4,top:rise+ceiling,depth:.06,width,material:plaster})
    wallPiers(p,.22)
  }
  s.box(0,(house.eaves+ceiling+rise)/2,-depth/2,s.w-.32,house.eaves-ceiling-rise,depth-.32,house.wall)
  const pub=placed(f,0,0,0,rise)
  model.part('servery',{x:-.655,y:rise+.509,z:-4.84,width:2.39,height:1.017,depth:.6})
  model.part('dresser',{x:-2.1054,y:rise+1.2,z:-3.66,width:.508,height:2.4,depth:3.144})
  coachRoom(pub,s.w-.44,ceiling)
  coachBar(pub)
  coachSeats(pub)
}
