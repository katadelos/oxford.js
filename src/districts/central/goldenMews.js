// OS 1:500, sheet XXXIII.15.22 (1878), compared with the later
// 25-inch return against the market wall. Pantin figs 15–16 show
// later bedroom additions over the stores. Retain the lower stable
// roof and enclosed garden here in 1907. Stall fittings, loft hatches,
// cart shelter, fuel and the division behind the gables are inferred.
import {site} from '../../core/site.js'
import {face,sides,pi} from '../../architecture/range.js'
import {placed} from '../../core/placement.js'
import {timber} from '../../architecture/craft/timber.js'
import {sweep,samples} from '../../architecture/geometry/surfaces.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {lineWall,wallPiers} from '../../architecture/masonry/lining.js'
import {fallPipe,eavesGutter} from '../../architecture/roofs/eavesIron.js'
import {gasPendant} from '../../architecture/sittingRoom.js'
import {bedPlant} from './goldenCourt.js'
import {black,old,elm,ebony,nut,turned} from '../north/lambCabinet.js'

const red=material('brick','#995b47'),stone=material('rubble','#b6a389')
const coping=material('ashlar','#bda887'),slate=material('slate','#636363')
const green=material('paint','#304636'),clay=material('tile','#87533d')

function close(p,x,z,u,v){
  const w=Math.hypot(u-x,v-z),s=face(p,(u+x)/2,(v+z)/2,Math.atan2(z-v,u-x))
  s.block(0,0,w,.339)
  s.box(0,.827,0,w,2.535,.339,stone)
  const n=Math.ceil(w/.714)
  for(let i=0;i<n;i++){
    const a=(i+.5)*w/n-w/2
    s.box(a,2.137,0,w/n-.006,.102,.442,coping)
    for(const k of sides)s.box(a,2.212,k*.103,w/n-.006,.073,.223,coping,0,0,k*.247)
  }
  for(let i=0;i<=Math.floor(w/3.7);i++){
    const x=w*(i/Math.max(1,Math.floor(w/3.7))-.5)
    s.box(x,.938,0,.481,2.437,.482,red)
    s.box(x,2.232,0,.563,.138,.558,coping)
    s.box(x,2.347,0,.489,.094,.487,coping)
  }
}

function house(p,id,width,depth,eaves,rise,wall,open=false){
  p.w=width
  const unit=streetRange({id:'golden-cross/'+id,period:1907,wall,depth,eaves,
    workroom:{level:p.datum,ceiling:3.109,openRoof:true},
    roof:{kind:'pitched',rise,cover:wall===stone?clay:slate},gableEnds:sides,
    source:'OS Oxford 1:500 XXXIII.15.22 and 25 inch City sheet. Pantin figs 15, 16.',
    inferred:'Extent before the bedroom wings, roof pitch, stalls and joinery.'},p)
  for(const g of [unit.front,unit.rear]){
    eavesGutter(g,width,eaves-.093)
    fallPipe(g,-width/2+.186,eaves-.093,.075)
  }
  for(const g of [unit.front,unit.rear,unit.left,unit.right]){
    lineWall(g,{base:.08,top:eaves,depth:.154,material:stone,width:g.w-.32})
    if(!open)wallPiers(g,.314)
  }
  if(!open){
    p.box(0,.014,-depth/2,width-.41,.14,depth-.41,stone)
    const n=Math.ceil(width/1.72)
    for(let i=0;i<n;i++){
      const x=width*((i+.5)/n-.5)
      timber(p,[x,eaves-.126,-.169],[x,eaves-.126,.169-depth],{width:.128,depth:.158,colour:nut})
      for(const z of [-.18,.18-depth])
        timber(p,[x,eaves-.103,z],[x,eaves+rise-.115,-depth/2],{width:.126,depth:.117,colour:elm})
    }
    p.box(0,eaves+rise-.134,-depth/2,width-.25,.157,.104,nut)
  }
  return unit
}

function frameDoor(f,x,w,h,id,open=false){
  f.door({id,x,width:w,height:h,kind:'boarded',paired:w>1.32,
    sill:.091,trim:'#755237',paint:green.tint,walkThrough:open?'both':false})
  f.box(x,h+.196,-.04,w+.379,.201,.328,nut)
  f.box(x,.048,-.11,w+.166,.126,.496,coping)
  for(const k of sides){
    const u=x+k*(w/2+.071)
    f.box(u,h/2+.063,-.018,.137,h+.058,.259,elm)
    f.box(u,.279,-.006,.189,.418,.337,stone)
    for(const y of [.549,1.804])f.cyl(u,y,.115,.017,.017,.036,black,8,0,pi/2)
  }
}

function vent(f,x,y,w,h,id){
  f.opening({id,x,y,width:w,height:h,kind:'fixed',lights:4,rows:2,trim:green})
  f.box(x,y+h/2+.066,.016,w+.275,.139,.232,nut)
  f.box(x,y-h/2-.069,.017,w+.154,.108,.242,coping)
  for(let j=-3;j<=3;j++)f.cyl(x+j*w/8,y,.085,.008,.008,h+.083,black,10)
}

function stalls(f){
  // Face the hay gable down the stable aisle. The lower western
  // eave lets light reach the east chambers over the slate.
  const {left:front,right:rear,front:left,rear:right}=house(face(f,2.605,-4.68,pi/2),
    'stables',9.36,5.21,3.872,2.193,red,true)
  frameDoor(front,0,2.331,2.58,'horse',true)
  for(const k of sides)vent(front,k*1.819,1.931,.718,.768,'side'+k)
  front.door({id:'hay',width:1.593,height:1.774,sill:3.195,kind:'boarded',paired:true,paint:green.tint})
  front.box(0,5.24,.411,.189,.254,1.483,nut)
  for(const k of sides)front.beam(k*.635,4.968,.03,k*.047,5.215,.938,.071,nut)
  for(const y of [4.893,5.02])front.box(0,y,.989,.174,.107,.161,black)
  front.cyl(0,4.913,.989,.119,.119,.094,old,20,pi/2)
  for(const k of sides)front.cyl(0,3.732,.989+k*.111,.012,.012,2.409,elm,10)
  for(const g of [front,rear,left,right])wallPiers(g,.314)
  // Loft boards bear across the ties. Leave the hatch at the north
  // end clear, with a framed edge and ladder against the far wall.
  for(let i=0;i<34;i++){
    const x=(i-16.5)*.139
    const d=x< -1.37?7.317:8.89
    f.box(x,3.139,-.226-d/2,.136,.041,d,i%3?elm:nut)
  }
  for(const x of [-2.256,-1.508]){
    timber(f,[x,.058,-8.55],[x,3.793,-7.57],{width:.055,depth:.077,chamfer:.004,colour:elm})
  }
  for(let i=0;i<12;i++)f.cyl(-1.882,.238+.287*i,-8.501+.0753*i,.019,.019,.754,nut,20,pi/2)
  for(let i=0;i<11;i++)for(const k of sides){
    const z=-.376-.86*i
    timber(f,[k*2.405,3.846,z],[0,5.933,z],{width:.109,depth:.092,chamfer:.004,colour:elm})
    if(i%2===0)timber(f,[k*2.304,3.855,z],[0,3.855,z],{width:.147,depth:.156,colour:nut})
  }
  for(const k of sides){
    f.box(k*1.293,4.677,-4.68,.118,.149,8.974,nut)
    for(const z of [-.384,-3.817,-7.267]){
      if(k===1)timber(f,[0,3.851,z],[0,5.897,z],{width:.136,depth:.144,colour:nut})
      timber(f,[0,3.959,z],[k*1.293,4.649,z],{width:.118,depth:.113,colour:nut})
    }
  }
  for(let i=0;i<8;i++){
    const p=face(f,(i%4-1.5)*.776,-2.013-Math.floor(i/4)*1.455)
    const straw=material('wood',i%2?'#b18743':'#caa55d')
    p.box(0,3.399,0,.69,.474,1.071,straw)
    for(const z of [-.318,.318]){
      p.box(0,3.638,z,.695,.009,.017,nut)
      for(const k of sides)p.box(k*.346,3.402,z,.008,.467,.017,nut)
    }
  }
  f.box(0,.005,-4.68,4.71,.166,8.82,stone)
  for(let i=0;i<10;i++){
    const z=-.4-i*.948
    if(i===8)f.box(.548,3.02,z,3.702,.194,.139,nut)
    else f.box(0,3.02,z,4.798,.194,.139,nut)
  }
  f.box(-1.32,3.02,-7.984,.124,.195,1.903,nut)
  for(const k of sides){
    f.box(.73*k,.088,-4.639,.115,.013,8.758,black)
    for(let i=0;i<49;i++)f.box(.73*k,.097,-.388-i*.177,.143,.011,.019,old)
  }
  for(const k of sides)for(let i=0;i<3;i++){
    const g=face(f,k*2.284,-2.964-i*2.224,-k*pi/2)
    for(let j=0;j<13;j++)g.box((j-6)*.158,.72,.036,.154,1.334,.074,elm)
    for(const y of [.215,1.284])g.box(0,y,.089,2.175,.104,.055,nut)
    for(const a of [-.745,.745])g.beam(a,.487,.099,a,1.009,.478,.067,nut)
    g.box(0,.983,.302,1.776,.105,.508,nut)
    for(const j of sides){
      g.box(.846*j,1.145,.298,.074,.297,.516,ebony)
      g.box(0,1.145,.297+j*.209,1.695,.297,.071,nut)
    }
    for(let j=-5;j<=5;j++)g.beam(j*.129,1.416,.129,j*.158,2.216,.484,.023,black)
    g.box(0,2.217,.474,1.891,.059,.063,black)
    g.obstacle(0,.285,1.819,.534)
    if(i===2)continue
    const post=face(g,-1.103,1.316)
    post.box(0,.901,0,.139,1.698,.144,nut)
    turned(post,0,1.724,0,black,[[0,.086],[.036,.09],[.051,.064],[.094,.048],[.157,.079],[.232,.038]])
    for(let j=0;j<8;j++)post.box(0,.675,-.159*j-.115,.061,1.204,.153,elm)
    post.box(0,1.299,-.664,.109,.091,1.331,nut)
    post.obstacle(0,-.627,.139,1.386)
  }
  for(const z of [-1.48,-5.82])gasPendant(f,0,z,3.109,2.541)
}

function garden(s){
  // Keep the southeastern corner blind against the High Street plots.
  close(s,31.5,3.433,35.64,3.433)
  close(s,42.91,3.90,42.38,6.65)
  close(s,42.38,6.65,41.65,14.99)
  close(s,42.98,3.91,49.605,3.05)
  close(s,52.2,3.05,55.63,3.08)
  close(s,21.05,-11.34,21.05,-15.87)
  close(s,30.24,-11.32,30.24,-15.83)
  close(s,38.74,-15.82,51.5,-15.82)
  close(s,51.5,-15.82,52.2,-10.13)
  close(s,52.2,-10.13,56.44,-8.19)
  const g=face(s,48.31,8.89,.052)
  g.box(0,-.316,0,10.61,.713,11.421,'#a49679')
  for(const k of sides){
    for(const j of sides){
      const q=face(g,k*2.126,j*2.495)
      q.box(0,.105,0,3.046,.128,3.79,'#664932')
      q.obstacle(0,0,3.162,3.91)
      for(const l of sides){
        q.box(1.545*l,.122,0,.087,.174,3.892,red)
        q.box(0,.122,1.925*l,3.09,.174,.089,red)
      }
      for(let i=0;i<12;i++){
        const u=i%3-1,v=Math.floor(i/3)-1.5
        bedPlant(placed(q,u*.889,v*.897,0,.161),i+(k+j+2)*2,.85+.476*u*k+.072*j*v)
      }
    }
  }
}

export function goldenMews(s=site(0,0,327,278.5,-.3)){
  const wash=face(s,25.692,-13.11,pi)
  const {front}=house(wash,'washhouse',8.981,2.68,3.574,1.017,red)
  for(const x of [-2.71,.21,2.978]){
    const p=face(wash,x,-1.997)
    for(const k of sides){
      p.box(k*.863,.467,0,.083,.768,.563,nut)
      p.box(0,.826,k*.259,1.815,.129,.047,nut)
    }
    p.box(0,.897,0,1.878,.055,.619,elm)
    for(let i=0;i<4;i++)p.box(-.46,.946+.047*i,.013,.611,.044,.47,'#e0d6ba')
    turned(p,.399,.928,0,stone,[[0,.162],[.311,.217],[.341,.23],[.344,.213],[.061,.157]],32)
    for(const h of [1.007,1.217])p.cyl(.399,h,0,h>1.1?.216:.184,h>1.1?.214:.183,.019,black,28)
    p.obstacle(0,0,1.88,.62)
  }
  frameDoor(front,-1.546,1.278,2.167,'laundry')
  for(const x of [-3.298,.541,2.913])vent(front,x,1.714,1.471,1.262,'wash-'+x)
  const harness=face(s,34.555,-15.84)
  const store=house(harness,'harness',8.411,2.978,4.064,1.415,stone)
  for(const x of [-2.99,.33])frameDoor(store.front,x,1.804,2.432,'trap-'+x)
  for(const x of [-1.331,2.721])vent(store.front,x,1.744,1.033,1.158,'light-'+x)
  for(let i=0;i<7;i++){
    const p=face(harness,(i-3)*1.079,-2.645)
    p.box(0,1.834,.066,.826,.146,.153,nut)
    for(const k of sides){
      p.cyl(k*.302,1.837,.17,.028,.029,.282,elm,18,0,pi/2)
      p.ball(k*.302,1.834,.305,.043,.043,.041,elm)
    }
    const hide=Object.assign(reliefColour(i%2?'#633420':'#402820'),{finishId:23})
    for(const k of sides){
      const length=.378+.062*((i+2*k+2)%4)
      const strap=samples(48,t=>[k*.288+.092*Math.sin(2*pi*t),
        1.885-length*(1-Math.cos(2*pi*t)),.208+.036*k],true)
      sweep(p,hide,strap,[[-.004,-.019],[.004,-.019],[.004,.019],[-.004,.019]],
        {closed:true,loop:true,up:[0,0,1]})
      p.box(k*.286,1.883-2*length,.241+.036*k,.087,.047,.014,old)
    }
    harness.obstacle((i-3)*1.079,-2.476,.898,.403)
  }
  stalls(face(s,47,-10.121,pi))
  // Keep the narrow taper between the slate eaves and the hotel dry.
  roofPlanes(s,{faces:[[[44.345,3.967,-10.121],[44.396,3.913,-10.121],
    [44.396,3.913,-.761]],
    [[44.345,3.967,-10.121],[44.396,3.913,-.761],[43.436,3.967,-.761]]],
    colour:material('lead','#77797c'),thickness:.047})
  s.box(43.936,1.936,-.793,.961,3.937,.177,red)
  const l=house(face(s,49.605,-3.535,-pi/2),'coach-house',13.17,2.595,4.539,1.796,stone)
  frameDoor(l.front,4.234,2.726,2.961,'carriage')
  frameDoor(l.right,0,1.353,2.14,'garden')
  vent(l.left,0,2.46,1.317,1.21,'high')
  for(const x of [-4.91,-1.938,1.049])vent(l.rear,x,1.872,1.32,.922,'loose-'+x)
  // Join the coach door to the rear garden. Shelving stays beyond
  // the turning space between the two leaves.
  const racks=face(s,51.856,-5.063,-pi/2)
  for(const y of [.4,1.15,1.936]){
    racks.box(0,y,.268,8.902,.046,.548,elm)
    for(let i=0;i<7;i++){
      const x=(i-3)*1.407
      racks.box(x,y-.187,.043,.061,.382,.077,nut)
      timber(racks,[x,y-.32,.062],[x,y-.049,.433],{width:.05,depth:.057,chamfer:.004,colour:nut})
      racks.box(x,y+.205,.216,.841,.364,.376,elm)
      for(const k of sides){
        racks.box(x+k*.31,y+.206,.416,.033,.362,.023,black)
        racks.box(x,y+.206+k*.142,.415,.873,.047,.028,nut)
      }
    }
  }
  racks.obstacle(0,.251,8.98,.571)
  garden(s)
}
