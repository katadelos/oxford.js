import {placed} from '../../core/placement.js'
import {masonry} from './castle.js'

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
    f.gable(x,4.93,-14.64,14.64,1.48,7.32,roof,pi/2)
    f.box(x,.43,-14.64,7.47,1.28,14.8,panel)
    for(let j=0;j<4;j++){
      const u=x+(j-1.5)*1.76
      f.box(u,2.55,-7.26,1.41,2.38,.21,'#495756')
      f.box(u,2.55,-7.13,.061,2.38,.082,pale)
      f.box(u,2.55,-7.13,1.41,.068,.082,pale)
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
  const goods=placed(s.level(-441,191),-441,191,-1.046,0)
  masonry(goods,0,2.84,0,46,7.14,13,'#995940',0,'brick')
  goods.block(0,0,46,13)
  goods.gable(0,6.41,0,46,3.19,13,roof)
  for(const k of D)for(let i=-3;i<=3;i++){
    goods.box(i*6.21,2.58,k*6.53,4.43,5.25,.18,wood)
    goods.box(i*6.21,5.28,k*6.68,4.9,.18,.47,pale)
  }
  for(let i=0;i<13;i++){
    const x=-409+i*7.31,z=104+i*3.23
    s.ball(x,.38,z,4.61,2.29+Math.sin(i),3.53,'#353130')
    s.box(x,.67,z+3.2,7.96,1.51,.17,wood,.419)
  }
}
