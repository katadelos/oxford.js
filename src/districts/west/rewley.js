import {run,face,pitch,door,sash,opening,stack,wall} from '../../architecture/range.js'
import {range,works,terrace,loading} from './thomasFabric.js'
import {placed} from '../../core/placement.js'
import {masonry} from '../../architecture/materials.js'

// Oxford Archaeology, From Studium to Station, pp 68–80, plates 18–19:
// 24 ft modules and retained ridge-and-furrow roof before the later reroofing.
// Grid controls on the OS sheet. Locations of yard stock are illustrative.
const iron='#374440',wood='#594436',pale='#dfd2ae',panel='#486054',roof='#5b5957',rail='#888587'
const D=[-1,1],pi=Math.PI
function station(s){
  const f=placed(s.level(-389,198),-375,220,.56,0)
  f.footprint(0,-51.24,15,102.48)
  for(let j=0;j<14;j++){
    const z=-7.32*j
    for(const k of D){
      f.cyl(k*7.32,2.48,z,.115,.142,5.91,iron)
      f.cyl(k*7.32,4.59,z,.21,.21,.18,pale)
      f.cyl(k*7.32,.22,z,.25,.25,.74,iron)
      f.box(k*7.32,5.13,z-3.66,.19,.59,7.39,panel)
      f.beam(k*7.32,3.89,z,k*5.64,5.19,z,.138,iron)
      if(j>=3){
        f.box(k*7.36,2.12,z-3.66,.19,5.13,7.39,'#bfac8a')
        f.box(k*7.36,4.17,z-3.66,.21,1.62,7.38,'#657476')
        for(let i=0;i<6;i++)f.box(k*7.36,4.17,z-i*1.22,.29,1.71,.078,pale)
      }
    }
    for(let n=0;n<2;n++){
      const v=z-3.66*n
      f.box(0,5.31,v,14.82,.17,.21,iron)
      for(const k of D){
        f.box(0,5.98,v-1.83+k*.915,14.98,.105,2.13,j===0?'#a9b3ae':k===1?'#7e9197':roof,0,0,k*.524)
        for(const u of [-7.39,-3.66,0,3.66,7.39])f.beam(u,5.43,v-1.83+k*1.83,u,6.53,v-1.83,.105,iron)
      }
      f.box(0,6.53,v-1.83,14.97,.112,.158,pale)
      for(const k of D)f.beam(k*7.29,5.39,v,0,6.43,v-1.83,.096,iron)
    }
  }
  for(const k of D){
    const x=k*10.98
    f.box(x,2.14,-14.64,7.32,5.71,14.64,pale)
    f.block(x,-14.64,7.32,14.64)
    pitch(face(f,x,-14.64,pi/2),0,4.93,0,14.64,7.42,1.48,roof,pale)
    // Taunt, 1914, CC54/00324 (Oxford Archaeology plate 14). Pale
    // panelled waiting rooms flank the much darker iron and glass canopy.
    f.box(x,4.81,-14.64,7.61,.29,15.02,iron)
    f.box(x,4.81,-14.64,7.67,.107,15.11,pale)
    stack(f,x,6.35,-15.88,3,'#895139')
    for(let i=-2;i<=2;i++){
      f.box(x+i*1.79,2.41,-7.24,.16,4.85,.24,pale)
      f.box(k*14.69,2.41,-14.64+i*3.61,.23,4.85,.17,pale)
    }
    f.box(x,.43,-14.64,7.47,1.28,14.8,panel)
    for(let j=0;j<4;j++){
      const u=x+(j-1.5)*1.76
      f.box(u,2.55,-7.26,1.41,2.38,.21,'#495756')
      f.box(u,2.55,-7.13,.061,2.38,.082,pale)
      f.box(u,2.55,-7.13,1.41,.068,.082,pale)
      f.box(u,1.29,-7.17,1.61,.129,.34,wood)
      f.box(u,3.78,-7.16,1.58,.161,.36,pale)
      for(const q of D)f.box(u+.68*q,2.55,-7.12,.111,2.38,.13,pale)
      for(const a of [7.25,14.71]){
        const v=-9.15-j*3.66
        f.box(k*a,2.51,v,.19,2.42,2.35,'#516264')
        f.box(k*a,2.5,v,.23,.084,2.35,pale)
        f.box(k*a,2.51,v,.23,2.42,.092,pale)
      }
    }
    f.box(k*5.39,.14,-62.14,3.69,.57,80.21,'#a49c87')
    f.box(k*3.54,.39,-62.14,.24,.11,80.21,pale)
    f.block(k*7.36,-62.14,.21,80.21)
    f.box(k*4.61,1.97,-7.32,5.41,4.13,.19,panel)
    f.block(k*4.61,-7.32,5.41,.21)
    f.box(k*4.61,2.51,-7.32,4.86,2.12,.21,'#627680')
    for(let i=-3;i<=3;i++)f.box(k*4.61+i*.71,2.51,-7.32,.081,2.24,.27,pale)
    f.box(k*4.61,2.51,-7.32,5,.091,.27,pale)
  }
  // Porte-cochère, with circular openings in the spandrels.
  for(const x of [-3.66,3.66]){
    for(const k of D)f.cyl(x+k*1.83,2.48,0,.096,.12,5.9,iron)
    for(let i=0;i<16;i++){
      const a=(i+.5)*pi/16
      f.box(x+3.58*Math.cos(a),2.79+1.56*Math.sin(a),.02,.14,.46,.17,pale,0,Math.atan2(3.58*Math.sin(a),1.56*Math.cos(a)))
      for(const k of D)f.box(x+k*2.65+.43*Math.cos(a*2),4.52+.43*Math.sin(a*2),0,.071,.18,.14,pale,0,2*a)
    }
  }
  f.cyl(0,2.57,0,.128,.158,5.75,iron)
  f.sign('LONDON  &  NORTH  WESTERN  RAILWAY',0,5.19,.19,14.73,.81,panel,pale)
  f.sign('O X F O R D',0,4.66,-7.16,6.26,.88,iron,pale)
  for(const k of D){
    f.box(k*1.98,.84,-23.2,2.74,.37,.31,wood)
    for(const j of D)f.box(k*1.98+j*.709,.47,-23.2,.23,1.01,.31,iron)
  }
}
function tracks(f,pts){
  for(let i=1;i<pts.length;i++){
    const [x,z]=pts[i-1],[X,Z]=pts[i]
    const p=placed(f,(x+X)/2,(z+Z)/2,Math.atan2(X-x,Z-z),0),w=Math.hypot(x-X,z-Z)
    p.box(0,.013,0,3.44,.108,w,'#807566')
    for(const k of D)p.box(k*.748,.186,0,.081,.132,w+.09,rail)
    for(let j=0;j<Math.ceil(w/.91);j++)p.box(0,.102,-w/2+j*.91,2.57,.111,.23,wood)
  }
}
function swing(s){
  const f=placed(s,-548,-80,.437,0)
  f.cyl(0,.71,6,3.13,3.32,1.52,'#735043',22)
  f.cyl(0,1.5,6,2.89,2.89,.21,iron,24)
  for(const k of D){
    f.box(0,.82,k*15.11,6.19,1.88,4.96,'#88634d')
    f.box(k*1.54,1.86,0,.23,.86,28.04,iron)
    for(const y of [1.45,2.27])f.box(k*1.54,y,0,.46,.133,28.17,rail)
    for(let i=-13;i<=13;i++)f.box(k*1.54,1.86,i,.34,.85,.089,rail)
    f.box(k*.748,2.46,0,.091,.17,28.33,rail)
    f.box(k*2.24,2.97,0,.062,.066,28.4,iron)
    for(let i=-7;i<=7;i++)f.box(k*2.24,2.58,i*2,.074,.99,.076,iron)
    f.box(0,1.03,k*24,4.73,.48,20.24,'#807566',0,0,k*.111)
    for(const j of D)f.box(j*.748,1.377,k*24,.096,.152,20.35,rail,0,0,k*.111)
  }
  f.box(0,2.19,0,4.46,.17,28.14,wood)
  for(let i=-15;i<=15;i++)f.box(0,2.34,i*.91,3,.12,.21,'#735844')
}
export function rewley(s){
  station(s)
  const local=placed(s,-375,220,.56,0)
  for(const k of D)tracks(local,[[k*1.98,-23.2],[k*1.98,-114],[0,-135]])
  tracks(s,[[-446.71,105.63],[-476,57],[-506,5],[-533.6,-49.2]])
  tracks(s,[[-476,57],[-467,87],[-439,145],[-410,194]])
  tracks(s,[[-493,27],[-487,68],[-469,121],[-445,156]])
  tracks(s,[[-520,-24],[-493,53],[-448,146],[-416,198]])
  tracks(s,[[-507,3],[-480,32],[-438,67],[-396,91],[-334,117],[-285,135]])
  tracks(s,[[-495,17],[-452,52],[-406,78],[-341,106]])
  for(let n=0;n<5;n++){
    const x=-390+n*6.96,z=91+(x+396)*26/62
    const wagon=placed(s.level(x,z),x,z,-Math.atan2(26,62),0)
    wagon.box(0,1.12,0,6.37,.32,2.43,wood)
    wagon.block(0,0,6.26,2.35)
    for(const k of D){
      for(const j of D)wagon.cyl(j*1.79,.668,k*.74,.42,.42,.15,iron,12,0,pi/2)
      for(let i=0;i<5;i++)wagon.box(0,1.39+i*.2,k*1.17,6.24,.177,.114,n%2?'#824b35':'#625340')
      wagon.box(k*3.08,1.78,0,.132,1.02,2.36,wood)
      for(let i=-2;i<=2;i++)wagon.box(i*1.49,1.72,k*1.26,.113,1.19,.095,iron)
    }
    wagon.ball(0,2.07,0,2.99,.59,1.12,'#353130')
  }
  swing(s)
  tracks(s,[[-562.38,-110.8],[-577,-148],[-593,-210],[-615,-299],[-649,-402],[-672,-509],[-684,-592],[-692,-713],[-696,-823],[-698,-948]])
  // Parallel sidings on the north bank and the goods shed by Sheepwash.
  for(const offset of [6,11,16,21]){
    tracks(s,[[-571,-133],[-572-offset,-164],[-600-offset,-264],[-621-offset,-340],[-649,-402]])
  }
  const shed=placed(s.level(-581,-227),-581,-227,.232,0)
  masonry(shed,0,2.96,0,10.8,7.16,54,'#915745',0,'brick')
  shed.block(0,0,10.8,54)
  for(const k of D){
    const roofBay=placed(shed,k*2.7,0,pi/2,0)
    roofBay.gable(0,6.54,0,54,1.29,5.4,'#a36147')
    for(const j of D)roofBay.box(0,7.19,j*1.35,54.4,.16,3.12,roof,0,0,j*.443)
    for(let i=-4;i<=4;i++){
      shed.box(k*5.4,2.42,5.78*i,.18,4.81,3.78,wood)
      shed.box(k*5.4,4.89,5.78*i,.57,.26,4.24,pale)
    }
  }
  tracks(s,[[-487,68],[-478,115],[-452.27,168.45],[-426.76,211.71]])
  goodsYard()
  forecourt()
}

// OS 1876 fig 36 in From Studium to Station and the later 25-inch plan.
// Approach from the east end of the board fence, leaving the cab rank
// between it and the porte-cochère. Lamp and notice details approximate.
function forecourt(){
  const fence=run(-416.3,238.5,-371.45,235.42)
  for(let i=0;i<fence.w/.16;i++)fence.box(i*.16-fence.w/2,.81,0,.142,1.76,.13,wood)
  for(const y of [.34,1.48])fence.box(0,y,-.089,fence.w,.14,.11,iron)
  fence.block(0,0,fence.w,.18,false)
  for(const [x,text,c] of [[-4,'MAPLE & CO.','#795339'],[2,'HUDSON’S  SOAP','#294140'],[14,'BURGOYNE’S','#74392a']])
    fence.sign(text,x,.98,.096,4.91,1.13,c,pale)
  fence.box(8,2.45,0,8.23,1.84,.32,wood)
  fence.sign('LONDON  &  NORTH  WESTERN  RAILWAY',8,2.45,.19,7.89,1.58,panel,pale)
  for(const x of [-22.25,4,12.1,22.22]){
    fence.cyl(x,2.04,0,.084,.168,4.18,iron)
    fence.cyl(x,4.43,0,.35,.212,.78,{gas:'#f8e0a2'},6)
    fence.cyl(x,4.98,0,.056,.46,.36,iron,6)
  }
  const lodge=run(-361.61,206.6,-345.7,205.6)
  range(lodge,9.4,6.38,3.95,'#944f37',roof,2)
  for(const k of D){
    const x=k*3.91
    sash(lodge,x,7.42,1.34,1.34,2)
    for(const j of D){
      lodge.beam(x,10.47,.21,x+j*4.12,6.4,.21,.187,pale)
      lodge.beam(x,9.86,.18,x+j*1.49,8.43,.18,.111,pale)
      sash(lodge,x+j*1.58,4.64,1.21,1.84,2)
    }
    lodge.box(x,8.45,.17,4.09,.147,.19,pale)
    door(lodge,x-k*1.39)
    opening(lodge,x+k*1.31,1.66,2.06,1.74,3)
    stack(lodge,x,10.23,-6.32,4,'#844230')
  }
  terrace(-346.91,196.1,-351.14,177.6,4,9.36,6.11,'#a76a4d')
  const weigh=run(-359.31,158.88,-348.55,156.35)
  range(weigh,6.42,3.81,2.45,'#9c5c42')
  opening(weigh,-2.53,1.92,3.19,1.66,4)
  door(weigh,.29,1.05,2.51,panel)
  opening(weigh,2.89,1.92,2.25,1.66)
  weigh.sign('WEIGH  OFFICE',0,3.26,.222,6.58,.589,panel,pale)
  weigh.box(0,.082,3.03,8.71,.139,3.14,iron)
  for(let i=-8;i<=8;i++)weigh.box(i*.46,.158,3.03,.414,.047,2.97,rail)
  // Rear plots between Hythe Bridge Street and the sidings. The dry
  // passage runs continuously inside the coal depot wall.
  for(const [x,z,Z,d] of [[-340,162,184,7],[-329,160,171,5],[-318,159,178,5.5],
    [-309,158,171,4],[-298,156,172,5],[-286,152,169,6.4],[-277,151,165,4.4],
    [-266,148,163,5.1],[-254,145,160,6.8],[-241,140,153,6.1]]){
    const g=run(x,z,x+(Z-z)*.27,Z)
    range(g,d,4.1,d*.32,'#9c6148')
    for(let i=-1;i<=1;i++)sash(g,i*g.w*.306,2.31,1.27,1.48,2)
    const end=face(g,-g.w/2,-d/2,-pi/2)
    loading(end,0,0,d*.52,2.71)
  }
  const tower=run(-487.3,175,-480.31,171.33)
  masonry(tower,0,3.41,-3.4,tower.w,8.26,6.8,'#934737',0,'brick')
  tower.block(0,-3.4,tower.w,6.8)
  door(tower,0,1.41,2.67,panel)
  opening(tower,0,5.33,2.39,2.35,3,3)
  tower.box(0,8.87,-3.4,8.54,3.26,7.76,iron)
  for(let i=0;i<4;i++){
    const side=face(tower,0,-3.4,i*pi/2)
    const width=i%2?7.78:8.56,z=i%2?4.29:3.89
    for(let j=0;j<5;j++){
      const x=width*(j-2)/5
      side.box(x,8.84,z,width/5-.081,3.03,.08,panel)
      for(const k of D)side.beam(x-.68,8.9+k*1.46,z+.059,x+.68,8.9-k*1.46,z+.059,.068,iron)
    }
  }
  wall(-342.13,160,-271.4,145.5,1.86,'#975f42')
}

function goodsYard(){
  const f=run(-458.85,172.32,-433.32,215.58)
  const {w}=f,d=15.27,red='#96533d'
  // The siding stops short of the end office. Leaving the centre
  // clear also lets the shed be entered from the siding on foot.
  for(const k of D){
    const side=face(f,0,k>0?0:-d,k>0?0:pi)
    side.box(0,.24,-2.5,w,1.24,4.95,'#846b57')
    side.block(0,-2.5,w,4.95)
    side.box(0,.91,-4.84,w,.14,.33,pale)
    for(let j=0;j<=8;j++){
      const x=w*(j/8-.5)
      masonry(side,x,3.09,0,1.22,7.49,.78,red,0,'brick')
      side.box(x,5.41,0,1.47,.34,1.02,pale)
      side.box(x,6.39,0,1.54,.39,.94,red)
      side.beam(x,3.31,.29,x,5.11,2.32,.164,iron)
      side.box(x,5.13,1.35,.17,.15,2.87,iron)
      if(j===8)continue
      const u=x+w/16
      if(j%3)loading(side,u,.93,w/8-1.21,4.31,'#644435')
      side.box(u,5.93,0,w/8-.82,1.49,.48,red)
      side.box(u,5.96,.27,4.19,.86,.13,'#4d5654')
      for(let m=-3;m<=3;m++)side.box(u+m*.63,5.96,.35,.078,.91,.08,pale)
    }
    side.box(0,5.37,1.43,w,.142,3.22,roof,0,0,.113)
    side.box(0,5.16,3.04,w,.21,.18,panel)
    const end=face(f,w*k/2,-d/2,k*pi/2)
    for(const j of D){
      masonry(end,j*5.08,3.01,0,5.21,7.39,.78,red,0,'brick')
      opening(face(end,0,.39),j*5.12,3.12,2.68,2.83,4,3)
    }
    end.box(0,6.16,0,5.28,1.07,.71,red)
    end.sign('GOODS   DEPARTMENT',0,6.31,.43,9.2,.93,panel,pale)
    end.box(0,7.27,.173,14.38,.19,.42,pale)
    opening(end,0,8.31,4.84,1.51,6)
  }
  pitch(f,0,6.79,-d/2,w,15.81,3.41,roof,red)
  f.box(0,10.22,-d/2,w*.79,1.39,2.21,'#586362')
  for(const k of D)for(let i=-15;i<=15;i++)f.box(i*1.31,10.54,-d/2+k*1.13,.09,.931,.14,pale)
  pitch(f,0,10.92,-d/2,w*.81,2.64,.74,roof,red)
  const office=run(-435,225.18,-428.43,221.5)
  range(office,7.06,4.02,2.61,red)
  door(office,-2.06)
  opening(office,1.15,2.13,2.83,1.82,4)
  for(const k of D){
    const side=face(office,k*office.w/2,-3.53,k*pi/2)
    for(const j of D)sash(side,1.47*j,2.21,1.49,1.93)
    side.cyl(0,4.81,.12,.43,.43,.24,iron,12,0,pi/2)
  }
  stack(office,2.56,6.41,-3.5,2,red)
  // The siding terminates under the trusses inside the south portal.
  for(const k of D){
    f.box(w/2-1.36,1.01,-d/2+k*.78,.26,1.79,.26,iron)
    f.beam(w/2-1.36,1.31,-d/2+k*.78,w/2-.27,.19,-d/2+k*.78,.19,iron)
  }
  f.box(w/2-1.36,1.52,-d/2,.28,.41,2.98,wood)
  // Staithes along the oblique coal road, narrow handling platforms,
  // a broken row of merchants' huts and the larger store along the spur.
  const coal=run(-410,109,-317.31,149.3)
  const bay=coal.w/13
  for(let i=0;i<13;i++){
    const x=bay*(i-6)
    for(let j=0;j<5;j++)coal.box(x,.18+.29*j,0,bay,.261,.19,wood)
    for(const k of D){
      coal.box(x+k*bay*.48,.93,0,.21,2.22,.42,iron)
      coal.box(x+k*bay*.49,.71,-3.6,.18,1.73,7.2,wood)
    }
    for(let j=0;j<3;j++)coal.ball(x+1.66*(j-1),.15,-3.41+.81*Math.sin(i+j),1.96,1.58+.87*Math.sin(i*7+j),2.35,'#383231')
  }
  coal.block(0,-3.58,coal.w,7.23)
  works(-342,86,-325,93,7,4.43,4,'#84604a')
  works(-302.74,110.6,-291.64,114.4,6.86,4.06,3)
  works(-284.4,120.83,-269,126.1,8.44,4.44,4)
  works(-369,73,-356,78.86,6.31,3.47,3)
  works(-331.61,102.24,-308.53,110.91,4.72,3.63,5)
}
