import {placed} from '../../core/placement.js'
import {tree} from '../../landscape/trees.js'
import {inValleyWater} from '../../water/valley.js'
import {run,face,pitch,wall,passage,arch,opening,sash,door,stack,slate,cream,iron,oak,sides,pi} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {range,loading,worksLight} from './thomasFabric.js'

// Osney c.1911. Oxford Archaeology OXOSAB08 (2008), figs 2 and 5
// (1876 OS 1:500), §§2.7.21–22, 3.2–3.3 and plates 1–2, 7–8.
// Earth plan and three obliques at -613,611, EA 1 m DSM minus DTM:
// old range ~10 m ridge, red cross wing ~13 m, cottage ~8 m.
// Both sides of the wheel pit share a fixed sill above the mill race.
const red='#974934',ash='#b8a688',tile='#80624d',frame='#504239',wood='#79563a'
const sill=-6.92
function level(s,x,z,y,a){
  const base=s.level(x,z)
  return placed(base,x,z,a,y-base.height)
}

function oldMill(m){
  const d=8.55,h=6.92
  // The older stone mill bridges the race. Piers leave a true opening
  // under the western end and a separate sluice beyond the stonework.
  const stone=face(m,2.54,0)
  stone.w=26.8
  masonry(stone,0,4.29,-d/2,stone.w,5.26,d,ash,0,'rubble')
  for(const [x,w] of [[-3.43,19.94],[12.84,1.12],[9.41,.47]]){
    masonry(stone,x,-.4,-d/2,w,4.16,d,'#857862')
    stone.block(x,-d/2,w,d)
  }
  pitch(stone,0,h,-d/2,stone.w,d,3.24,slate,ash)
  for(const y of [1.67,3.42,6.72])stone.box(0,y,.039,stone.w,.182,.24,wood)
  for(let i=-3;i<=3;i++){
    const x=3.56*i-.3
    if(i===-1||i===2){
      for(const y of [1.83,4.07])loading(stone,x,y,2.03,2.06,frame)
      // Projecting lucams on the waterside with slung pulley wheels.
      const hood=face(stone,x,1.41)
      hood.box(0,7.1,-1.56,2.79,2.26,3.24,frame)
      for(let j=-5;j<=5;j++)hood.box(j*.231,7.07,.109,.202,2.16,.096,wood)
      pitch(face(hood,0,-1.57,pi/2),0,8.21,0,3.66,2.94,1.19,slate,wood)
      for(const side of sides)hood.beam(side*1.29,6.09,-.18,side*1.29,4.71,-1.41,.176,frame)
      hood.box(0,6.38,.31,.25,.21,1.06,iron)
      hood.cyl(0,6.16,.71,.22,.22,.132,iron,14,pi/2)
      hood.cyl(0,4.96,.91,.028,.028,2.41,iron,6)
    }else{
      if(i<2)sash(stone,x,1.95,1.47,1.64,3)
      sash(stone,x,5.07,1.47,1.54,3)
    }
  }
  const end=face(stone,13.4,-d/2,pi/2)
  for(const k of sides)sash(end,k*2.06,5.12,1.56,1.82,3)
  opening(end,0,7.71,1.16,1.2,2)
  for(const x of [6.6,9.42,12.23]){
    stone.box(x,.25,.17,.25,3.52,.37,iron)
    stone.cyl(x,2.59,.24,.044,.044,1.92,iron,8)
    stone.cyl(x,3.59,.24,.35,.35,.092,iron,14)
  }
  stone.box(9.4,2.39,.21,6.14,.24,.31,iron)
  for(let i=0;i<28;i++)stone.box(6.67+i*.2,.41,.24,.064,2.28,.092,frame)
  // Lower annex at the head of the delivery yard.
  const office=face(m,-13.92,0)
  office.w=6.2
  range(office,8.56,6.34,2.31,red,slate,1)
  door(office,-1.47,1.27,2.63)
  sash(office,1.28,1.74,1.64,1.64)
  for(const j of sides)sash(office,1.44*j,4.77,1.29,1.64)
  stack(office,0,8.67,-6.97,2,red)
  for(const z of [-2.17,-6.08])for(const y of [1.8,4.69])
    sash(face(office,-3.1,z,-pi/2),0,y,1.53,1.71)
  // Oxford Journal Illustrated 1911, index p 59, Sheldon & Co.
  // Painted wording, hoist positions and loading arrangements inferred.
  stone.sign('SHELDON  &  Cᵒ.',-8.39,3.49,.214,8.19,.814,'#433129',cream)
  stone.sign('OSNEY  MILLS',1.53,3.49,.214,6.81,.81,'#433129',cream)
}

function flourMill(m){
  // The four storeys seen from the lock. Upper storey after 1905
  // (OHC City Engineer's Plan 852 NS, Heritage Walks IV p 10).
  const f=face(m,15.98,-16.24,pi/2)
  f.w=15.48
  const back=range(f,7.35,11.47,2.19,red)
  for(const g of [f,back]){
    for(let i=-2;i<=2;i++){
      const x=i*2.98
      for(let j=0;j<4;j++){
        const y=1.63+2.77*j
        if(g===back&&!i)loading(g,x,j*2.77,1.81,2.34)
        else worksLight(g,x,y,1.26,1.56,iron,'#793c2d')
      }
      if(i%2===0)g.box(x,5.51,.16,.117,11.12,.11,iron)
    }
    for(const y of [.43,8.49,11.04])g.box(0,y,.073,f.w,.168,.31,'#713c2f')
    for(let i=-15;i<=15;i++)g.box(i*.491,11.23,.14,.244,.199,.31,'#bc7151')
  }
  const end=face(f,f.w/2,-3.675,pi/2)
  for(const j of [1,2,3])for(const k of sides)worksLight(end,k*1.66,1.65+j*2.77,1.38,1.54)
  end.cyl(0,11.99,.09,.55,.55,.21,ash,16,0,pi/2)
  end.cyl(0,11.99,.216,.39,.39,.091,iron,16,0,pi/2)
  end.sign('OSNEY   MILL',0,8.49,.214,6.62,.827,red,cream)
  back.box(0,11.24,1.44,.21,.27,3.32,oak)
  back.beam(0,9.87,.27,0,11.18,2.24,.188,oak)
  back.cyl(0,10.93,2.89,.29,.29,.181,iron,12,pi/2)
  back.box(0,9.74,3.14,.049,2.46,.047,iron)
  const turbine=face(end,1.05,4.69)
  turbine.w=5.42
  range(turbine,4.78,3.43,1.64,'#8d513c',slate,1)
  // OS Osney sheet, turbine house over the tailrace. Side cheeks
  // carry the floor to the bed and leave the central outflow open.
  turbine.box(0,-1.09,-2.39,5.42,.44,4.78,ash)
  for(const k of sides)turbine.box(k*2.39,-2.06,-2.39,.64,2.06,4.78,'#857862')
  for(const k of sides)worksLight(turbine,k*1.27,1.83,1.37,1.61)
  const engine=face(m,-.63,-12.71,pi)
  engine.w=10.77
  range(engine,4.24,5.44,1.86,red)
  for(let i=-1;i<=1;i++)worksLight(engine,i*3.24,2.52,2.05,3.18)
  // Boiler flue scaled from the small stack on the old wing, OA pl 1.
  masonry(m,-7.32,3.39,-10.03,2.21,8.44,2.21,red,0,'brick')
  m.cyl(-7.32,10.22,-10.03,.67,1.07,8.91,red,8)
  for(const y of [8.14,13.66,14.44])m.cyl(-7.32,y,-10.03,y<10?1.1:.79,y<10?1.1:.79,.281,'#6e4736',8)
  m.block(-7.32,-10.03,2.21,2.21)
}

function abbey(m){
  const f=face(m,-3.56,-15.76)
  f.w=8
  const rear=range(f,7.5,4.73,4.31,'#a59479','#786959',1,'rubble')
  masonry(f,0,1.95,.049,7.87,5.49,.124,red,0,'brick')
  door(f,0,1.33,2.18)
  arch(f,0,2.47,.839,.34,.202,.177,'#73402d')
  for(const k of sides){
    sash(f,k*2.39,1.84,1.16,1.59,3)
    const g=k<0?f:rear
    g.gable(0,4.73,.025,.168,4.31,8,'#b9aa8d',pi/2)
    for(const j of sides)g.beam(j*4.12,4.7,.174,0,9.12,.174,.198,frame)
    g.box(0,4.72,.153,8.1,.17,.21,frame)
  }
  // South sash as recorded by OA §3.3.26 from Taunt HT11337 (1911).
  sash(rear,.17,2.81,1.53,2.41)
  for(let i=0;i<11;i++)rear.box(3.91,.184+i*.419,.046,i%2?.61:.38,.412,.199,cream)
  const east=face(f,-4,-3.75,-pi/2)
  for(const k of sides){
    east.box(.47*k,2.91,.092,.91,1.59,.137,'#776b5b')
    arch(east,.47*k,3.62,.457,.51,.151,.144,ash)
    east.box(k*3.48,1.96,.21,.69,4.24,.61,ash)
  }
  east.box(0,2.89,.165,.144,1.66,.133,ash)
  east.box(0,2.08,.199,2.28,.167,.279,ash)
  const gate=face(east,5.25,0)
  gate.w=3.35
  passage(gate,.81,3.21,1.26,1.86,.652,ash)
  gate.box(0,3.23,-.41,3.54,.188,.95,'#d5c3a3')
  // Cart stable and right-angled cottage before the 20th-century clearance.
  const court=face(m,-14.52,-16.82)
  court.w=13.88
  range(court,6.4,4.56,2.79,'#aa9071',slate,0,'rubble')
  for(const x of [-.71,3.54])loading(court,x,0,3.08,3.11)
  const wing=face(m,-18.8,-16.82,pi)
  wing.w=5.29
  range(wing,8.26,5.79,2.36,'#a8694a',slate,1)
  const side=face(wing,-2.65,-4.13,-pi/2)
  for(let i=-1;i<=1;i++)for(let j=0;j<2;j++){
    if(i||j)sash(side,i*2.44,1.65+j*2.66,1.16,1.57)
    else door(side,0,.99,2.11)
  }
  stack(wing,0,8.14,-5.78,3,red)
}

// Crossing positions follow the 25-inch plate. Light timber spans are
// inferred, as are the walkways alongside the sluice gates.
const lockX=-641.9,lockZ=636.1,lockYaw=.622,coping=-7.23
const spans=[
  [-629.2,596.6,.35,14.9,2.34,-7.03],
  [-607.4,637.3,.632,14.41,2.03,-7.32],
  [-680.1,604.55,-1.002,14.6,2.28,-7.16],
  [-710.4,597.8,.043,11.82,1.86,-7.11],
  [-637,675,1.01,20.51,2.15,-7.63]
]
export function millDeck(a,b){
  if(a< -718||a> -596||b<586||b>686)return null
  // Walk on the coping along both sides of the chamber.
  const dx=a-lockX,dz=b-lockZ,c=Math.cos(lockYaw),s=Math.sin(lockYaw)
  const across=Math.abs(dx*c-dz*s)
  if(across>=2.56&&across<=4.12&&Math.abs(dx*s+dz*c)<=17.96)return coping
  for(const [x,z,t,w,d,y] of spans){
    const c=Math.cos(t),s=Math.sin(t),u=a-x,v=b-z
    if(Math.abs(u*c-v*s)<w/2&&Math.abs(u*s+v*c)<d/2)return y
  }
  return null
}
function bridges(s){
  for(const [x,z,t,w,d,y] of spans){
    const f=level(s,x,z,y,t)
    f.box(0,-.18,0,w,.24,d,wood)
    const n=Math.ceil(w/.29)
    for(let i=0;i<n;i++)f.box(w*((i+.5)/n-.5),-.047,0,w/n-.009,.091,d+.076,i%3?'#957456':'#8b6948')
    for(const k of sides){
      const z=k*d/2
      f.box(0,-.33,z,w,.419,.19,frame)
      for(let j=-4;j<=4;j++)f.box(w*j/8,.348,z,.113,1.48,.112,frame)
      for(const h of [.56,1.06])f.box(0,h,z,w+.15,.096,.13,wood)
      f.block(0,z,w,.12,false)
      for(const j of sides){
        f.box(j*w*.314,-1.21,z,.242,2.17,.222,frame)
        f.beam(j*w*.314,-1.39,z,j*w*.242,-.41,z,.171,frame)
      }
    }
  }
}

function lock(s){
  // Thames Conservancy 1905 rebuilding (Osney Town Conservation Area
  // Appraisal p 7). Chamber 113 ft 8 by 17 ft 3, thames.me.uk/s01760.
  const f=level(s,lockX,lockZ,coping,lockYaw)
  for(const k of sides){
    const x=k*2.64
    masonry(f,k*3.34,-1.31,0,1.49,2.41,35.92,'#817667',0,'ashlar')
    for(let j=-11;j<=11;j++)f.box(k*3.34,-.114,j*1.555,1.57,.224,1.54,ash)
    for(const z of [-16.61,16.61]){
      const gate=face(f,x,z,-k*.38)
      for(let i=0;i<12;i++)gate.box(-k*(i+.5)*.236,-.82,0,.23,2.38,.22,frame)
      gate.box(.46*k,.422,0,6.58,.278,.36,oak)
      gate.box(k*2.94,.43,0,1.83,.31,.4,cream)
      for(const j of [-.72,.122])gate.box(-1.43*k,j,.156,2.91,.147,.142,iron)
      gate.beam(-k*2.74,-1.21,.177,-k*.2,.162,.177,.149,iron)
      gate.box(-k*1.48,.153,.368,2.88,.114,.496,wood)
      for(const u of [.19,1.44,2.73])gate.box(-k*u,.77,.59,.048,1.17,.052,iron)
      gate.box(-k*1.43,1.33,.59,2.82,.057,.056,iron)
      f.cyl(x,.51,z,.124,.15,1.43,iron,10)
    }
    for(let i=-2;i<=2;i++){
      f.cyl(k*3.36,.24,i*6,.15,.23,.49,iron)
      f.cyl(k*3.36,.5,i*6,.23,.23,.068,cream)
    }
  }
  const keeper=run(-656.48,641.93,-662.75,632.73)
  range(keeper,7.29,5.63,3.38,ash,slate,0,'rubble')
  for(const j of sides){
    for(const y of [1.63,4.19])opening(keeper,j*3.11,y,1.51,1.42,2)
    stack(keeper,j*4.67,8.99,-3.64,2,red)
    const side=face(keeper,j*keeper.w/2,-3.64,j*pi/2)
    for(const y of [1.53,4.19])sash(side,0,y,1.27,1.52)
  }
  door(keeper,0,1.19,2.17)
  keeper.sign('OSNEY   LOCK',0,3.24,.27,3.94,.62,'#283a30',cream)
  // The weir has sliding stop boards and a bank of hand lifting screws.
  const weir=level(s,-678.3,603.4,-7.19,-1.002)
  for(let j=-2;j<=2;j++){
    const x=j*1.89
    weir.box(x,-.61,0,1.83,1.78,.213,wood)
    weir.box(x+.932,-.32,0,.16,2.87,.31,iron)
    weir.cyl(x,.763,0,.057,.057,2.06,iron,7)
    weir.cyl(x,1.79,0,.29,.29,.068,iron,10)
  }
  weir.box(0,1.12,0,9.72,.236,.36,iron)
  weir.box(-4.71,-.32,0,.16,2.87,.31,iron)
}

function cottage(){
  // Mill Cottage, HE 1120787. Keep the early plastered range and a
  // slate roof (1864 valuation, OA p 15). Omit the conservatory.
  // Place the east wall on the hatch of OS XXXIII.14, leaving
  // the path to the footbridge clear on the mill side.
  const f=run(-635.64,611.47,-643.76,599.21)
  const rear=range(f,5.31,5.42,2.67,'#d3c6ab',slate,0,'ashlar')
  for(const g of [f,rear]){
    g.box(0,2.84,.064,f.w,.146,.15,frame)
    for(let i=-2;i<=2;i++){
      const x=i*2.83
      if(!i)door(g,0,1.11,2.24,'#294037')
      else sash(g,x,1.52,1.18,1.46,2)
      sash(g,x,4.04,1.16,1.49,2)
    }
  }
  for(const k of sides){
    stack(f,k*4.26,8,-2.65,2,red)
    const end=face(f,k*f.w/2,-2.66,k*pi/2)
    for(const y of [1.51,4.02])sash(end,0,y,1.27,1.57,2)
  }
}

function wagon(){
  // Foden steam delivery wagon (Oxford Heritage Walks IV p 10).
  // Boiler, undergear, cab and sack load are representative.
  const f=run(-618.7,589.3,-611.67,585.21)
  f.box(0,1.02,0,6.16,.29,2.17,frame)
  f.block(0,0,6.29,2.21,false)
  f.box(-1.45,1.62,0,3.11,.94,2.21,'#5b3423')
  for(const k of sides){
    f.sign('SHELDON   &   Cᵒ.',-1.45,1.64,k*1.13,2.85,.68,'#5b3423','#e2be74',k>0?0:pi)
    for(const [x,r] of [[-2,.724],[2.15,.518]]){
      const z=k*1.06
      f.cyl(x,r,z,r,r,.26,iron,18,0,pi/2)
      f.cyl(x,r,z+k*.139,r*.87,r*.87,.088,'#9c482e',18,0,pi/2)
      for(let j=0;j<6;j++)f.box(x,r,z+k*.194,r*1.68,.052,.064,oak,0,j*pi/6)
      f.cyl(x,r,z+k*.212,.13,.13,.14,iron,12,0,pi/2)
    }
    for(const x of [.24,1.56])f.box(x,2.22,k*.957,.079,2.14,.078,iron)
  }
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)f.ball(-1.49+i*.96,2.11,j*.635,.5,.32,.34,'#c6b18d')
  f.box(1.01,3.29,0,2.12,.127,2.23,'#293b35')
  f.cyl(2.24,1.76,0,.61,.61,1.94,'#233d34',16,pi/2)
  f.cyl(2.56,2.64,0,.18,.218,1.37,iron,12)
  f.cyl(2.56,3.33,0,.226,.22,.106,'#b19154',12)
  f.cyl(3.22,1.76,0,.52,.52,.14,iron,16,pi/2)
}

export function osneyMill(s){
  const m=level(s,-616,599,sill,-pi+.612)
  oldMill(m)
  flourMill(m)
  abbey(m)
  bridges(s)
  lock(s)
  cottage()
  wagon()
  // Timbered banks hold back the mill yard either side of the pit.
  // Post spacing and the short boarding stages are conjectural.
  for(const [a,b,A,B] of [[-629,575,-624,590],[-621,598,-619,606],
    [-612,622,-603,631],[-612,640,-598,658],[-617,632,-625,621],
    [-630,587,-637,576],[-661,620,-653,631],[-645,623,-629,646]]){
    const f=run(a,b,A,B),n=Math.ceil(f.w/1.25)
    for(let j=0;j<n;j++){
      const x=f.w*((j+.5)/n-.5)
      f.cyl(x,-.56,0,.13,.157,1.89,frame,8)
      f.cyl(x,.37,0,.148,.15,.082,iron,8)
    }
    for(let j=0;j<5;j++)f.box(0,-.168-j*.23,0,f.w,.213,.165,j%2?wood:frame)
  }
  // Footpath from Bridge Street across the sluice. OS XXXIII.14,
  // triangular plot on the upstream side. Use of the shed uncertain.
  const hut=run(-694.6,596.3,-684.8,595.8)
  range(hut,5.18,2.58,1.31,'#845d43')
  door(hut,-2.72,1.22,2.13)
  for(const i of [0,2.68])opening(hut,i,1.64,1.31,1.01,2)
  for(const [a,b,A,B] of [[-686,560,-688,571],[-688,571,-686,584],[-703,595,-697,583],[-555,523,-555,566],[-555,566,-548,654]]){
    const f=run(a,b,A,B)
    for(const h of [.43,.95])f.box(0,h,0,f.w,.092,.099,wood)
    const n=Math.ceil(f.w/3.15)
    for(let j=0;j<=n;j++)f.box(f.w*(j/n-.5),.36,0,.137,1.61,.156,frame)
  }
  const lodge=run(-624.21,564.76,-632.21,570.47)
  range(lodge,6.37,3.62,2.69,red)
  door(lodge,-2.69)
  opening(lodge,1.47,1.84,3.09,1.64,4)
  stack(lodge,3.89,6.29,-3.19,2,red)
  const warehouse=run(-583.18,523.71,-595.32,525.78)
  range(warehouse,13.28,5.26,3.34,'#a26342',slate,1)
  loading(warehouse,0,0,3.2,3.74)
  const yard=face(warehouse,-warehouse.w/2,-6.64,-pi/2)
  for(let i=-1;i<=1;i++)worksLight(yard,i*4.18,2.63,1.97,2.53)
  opening(warehouse,0,6.14,1.86,1.45,2)
  for(const k of sides)worksLight(warehouse,k*3.94,2.52,1.79,2.27)
  wall(-595.32,525.78,-643.34,534.29,1.62)
  wall(-596.2,636.7,-581.9,654.8,1.31)
  for(const [x,z,h] of [[-651,559,9],[-649,568,11],[-644,579,13],[-643,591,7],
    [-688,570,12],[-671,617,10],[-673,625,9],[-671,646,9],[-638,625,8],
    [-616,641,9],[-588,640,8],[-581,649,9],[-574,613,11],[-571,639,10],
    [-724,590,8],[-700,589,9],[-693,580,11],[-683,620,10],[-675,637,7],
    [-707,677,10],[-690,674,12],[-669,679,9],[-661,682,8],[-643,691,12],
    [-629,704,10],[-615,715,9],[-610,723,12],[-589,674,7],[-599,666,9],
    [-561,553,9],[-558,565,10],[-560,572,8],[-562,582,12],[-578,662,10]]){
    if(!inValleyWater(x,z))tree(s,x,z,h,1897)
  }
}
