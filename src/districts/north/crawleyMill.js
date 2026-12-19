import {site} from '../../core/site.js'
import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'
import {run,face,arch,shell,door,opening,stack,sash,wall,pitch,sides,pi,trim,slate,brick} from '../central/highSouthStone.js'
import {path,parcel,gravel,pasture,lawn,clay} from '../../landscape/cover.js'
import {tree} from '../../landscape/trees.js'

const stone='#beb096',ash='#cdbd9d',tile='#827769',oak='#54412f',iron='#353a38'
const a=-17037.5,b=-5272.8,yaw=-1.104,c=Math.cos(yaw),s=Math.sin(yaw),half=19
const ends=sides.map(k=>heightAt(...world(a+k*half*c,b+k*half*s)))
export {ends as crawleyEnds}
function level(u){
  const t=Math.abs(u)/half
  return 22.81+(ends[Number(u>0)]-22.81)*t*(.59+.41*(2-t))-.012*u*(1-t)
}
export function crawleyDeck(x,z){
  const u=(x-a)*c+(z-b)*s,v=(z-b)*c-(x-a)*s
  if(Math.abs(u)>half||Math.abs(v)>2.92)return null
  return level(u)
}

// Crawley Bridge, NHLE 1053483, SP33964 11772. EA 1 m DSM gives
// the crest at 86.81 m AOD, about 1.4 m above the approaches.
// Arch openings, springing and cutwater batter are estimated.
function bridge(){
  const f=site(0,0,a,b,yaw),spring=19.95-f.height
  for(let i=-38;i<38;i++){
    const x=(i+.5)*.5,h=level(x)-f.height
    const t=Math.atan2(level(x+.25)-level(x-.25),.5)
    const span=.5/Math.cos(t)+.015
    f.box(x,h-.153,0,span,.3,6.22,'#998c74',0,t)
    for(const k of sides){
      f.box(x,h-.13,k*3.09,span,.23,.53,ash,0,t)
      f.box(x,h+.424,k*2.97,span,.97,.48,stone,0,t)
      f.box(x,h+.95,k*2.97,span,.17,.64,trim,0,t)
    }
    for(let j=0;j<3;j++){
      const u=x+(j-1)/6,dx=Math.min(Math.abs(u),Math.abs(u+5.24),Math.abs(u-5.24))
      const low=dx<1.88?spring+Math.sqrt(1.88**2-dx*dx):spring-1.84
      f.box(u,(h+low-.25)/2,0,.168,h-low-.25,6.13,stone)
    }
  }
  for(const k of sides){
    const q=face(f,0,k*3.09,k===1?0:pi)
    for(const u of [-5.24,0,5.24]){
      arch(q,u,spring,1.88,1.88,.16,.29,ash)
      q.box(u,spring+2.01,.148,.39,.48,.24,trim)
    }
    for(const u of [-2.62,2.62]){
      q.box(u,spring-.39,.29,1.11,2.89,.74,stone)
      q.box(u,spring-.41,.65,.81,2.85,.81,ash,pi/4)
      q.cyl(u,spring+1.42,.64,.02,.81,.87,stone,4)
    }
    f.obstacle(0,k*2.97,38,.47)
  }
}

// NHLE 1053486, SP33856 11745. Smith's blankets were woven at
// Bridge Street and fulled here (Historic England IOE01/06959/25,
// catalogue note). Six bays, stone slate and timber plank doors.
// The positions of the shaft and the sluice gearing are conjectural.
function boards(f,x,w,h){
  f.box(x,h/2-.19,.053,w,h+.39,.142,oak)
  const n=Math.round(w/.18)
  for(let i=1;i<n;i++)f.box(x+w*(i/n-.5),h/2-.19,.132,.016,h+.39,.024,'#372e23')
  for(const k of sides){
    for(const y of [.42,h-.42])f.box(x+k*w*.33,y,.16,w*.32,.079,.049,iron)
    f.box(x+k*(w/2+.08),h/2,.091,.15,h,.21,oak)
  }
  f.box(x,h+.12,.113,w+.66,.23,.29,'#816d51')
}
function millRange(a,b,A,B,d,h,r,bays){
  const f=run(a,b,A,B),rear=shell(f,d,h,r,stone,tile)
  for(let j=0;j<bays.length;j++){
    const x=f.w*((j+.5)/bays.length-.5)
    if(bays[j]==='D')boards(f,x,2.17,2.52)
    else if(bays[j]==='d')boards(f,x,1.14,2.18)
    else opening(f,x,1.51,1.74,1.37,3,2)
    if(h>4.21)opening(f,x+(j%2?-.27:.14),h-1.09,1.68,1.31,3,2)
    if(j%3!==1)opening(rear,-x,1.61,1.52,1.36,3,1)
    if(h>4.21)opening(rear,-x,h-1.16,1.49,1.25,3,1)
  }
  for(const k of sides){
    const end=face(f,k*f.w/2,-d/2,k*pi/2)
    if(h>4.21)opening(end,0,h-1.04,1.52,1.26,3,2)
    if(r>2.34)opening(end,0,h+.83,.79,.81,2,1)
  }
  return f
}

function cottage(a,b,A,B,d,h,r,bays,c=stone,roof=tile,attics=[]){
  const f=run(a,b,A,B),rear=shell(f,d,h,r,c,roof)
  for(let i=0;i<bays.length;i++){
    const x=f.w*((i+.5)/bays.length-.5)
    if(bays[i]==='d')door(f,x,1.06,2.3,oak)
    else if(bays[i]==='s')sash(f,x,1.53,1.2,1.61,3)
    else opening(f,x,1.43,1.48,1.24,3,1)
    opening(f,x,h-1.09,1.3,1.23,2,1)
    opening(rear,-x,1.52,1.19,1.34,2,1)
    if(i%2===0)opening(rear,-x,h-1.15,1.17,1.12,2,1)
    if(attics.includes(i)){
      const t=face(f,x,-.71)
      t.box(0,h+.57,-.79,1.45,1.3,1.64,c)
      pitch(face(t,0,-.79,pi/2),0,h+1.21,0,1.93,1.61,.69,roof,c)
      opening(t,0,h+.61,1,.91,2,1)
    }
  }
  for(const k of f.w>12?sides:[-1])stack(f,k*(f.w/2-.68),h+r-.75,-d/2,2,brick)
  return f
}

// OS plot 107. The EA ridge crosses the race at right angles. Use
// the south apron to set the sill above the channel, leaving the
// underside open between the masonry piers.
function fullingMill(g){
  const f=site(-17.35,0,-17133.6,-5222.43,-2.037)
  const d=8.24,h=5.89
  f.w=34.7
  f.box(0,h/2+.19,-d/2,f.w,h-.38,d,stone)
  for(const [l,r] of [[-17.35,3.75],[10.15,17.35]]){
    f.box((l+r)/2,-1.23,-d/2,r-l,3.27,d,stone)
  }
  f.block(0,-d/2,f.w,d)
  pitch(f,0,h,-d/2,f.w,d,2.91,tile,stone)
  stack(f,16.43,h+2.67,-d/2,3,brick)
  const back=face(f,0,-d,pi)
  for(const [i,x] of [-14.55,-8.8,-3.28,2.41,8.47,14.67].entries()){
    if(i===0||i===2)boards(f,x,2.18,2.56)
    else opening(f,x,1.79,1.79,1.39,3,2)
    opening(f,x+(i%2?-.28:.17),4.52,1.76,1.39,3,2)
    opening(back,-x,4.48,1.71,1.38,3,2)
    if(i!==4)opening(back,-x,1.78,1.56,1.31,3,2)
    for(const y of [2.6,5.33])f.box(x,y,.091,2.32,.17,.24,ash)
  }
  for(const k of sides){
    const end=face(f,k*f.w/2,-d/2,pi/2*k)
    for(const x of [-1.94,1.94])opening(end,x,4.39,1.47,1.34,3,1)
    opening(end,0,6.79,.84,.92,2,2)
  }
  // The axle lies across the water in the opening below the mill.
  const axle=face(f,6.95,-.32,pi/2),axis=20.99-f.height
  axle.cyl(0,axis,0,.17,.17,6.94,iron,10,0,pi/2)
  const at=i=>[1.29*Math.cos(i*pi/9),axis+1.29*Math.sin(i*pi/9)]
  for(let i=0;i<18;i++){
    const [x,y]=at(i),[X,Y]=at(i+1)
    axle.box(x,y,0,.19,.09,2.41,oak,0,i*pi/9)
    for(const k of sides){
      axle.beam(x,y,k*1.13,X,Y,k*1.13,.096,iron)
      if(i%3===0)axle.beam(0,axis,k*1.13,x,y,k*1.13,.11,iron)
    }
  }
  millRange(-17131.24,-5235.4,-17118.6,-5237.51,6.12,4.89,2.26,'dww')
  millRange(-17118.4,-5236.67,-17118.15,-5229.3,3.93,3.11,1.46,'Dw')
  millRange(-17169.2,-5218.56,-17153.28,-5226.6,5.2,3.46,2.41,'DwwD')
  millRange(-17155.8,-5265.7,-17170.33,-5256.8,9.22,4.31,2.04,'wdww')
  millRange(-17172.8,-5256.8,-17180.1,-5272.03,6.31,3.43,1.98,'wDw')
  millRange(-17143.7,-5209.88,-17087.4,-5177.71,5.69,3.51,1.89,'DwwwwwwDwwwww')
  millRange(-17175.8,-5195.2,-17150.6,-5204.9,5.1,4.06,1.95,'wDwwD')
  millRange(-17131.2,-5170.4,-17114.6,-5178.3,20.36,4.82,2.37,'wDww')
  millRange(-17096.4,-5206.14,-17072.46,-5198.38,3.75,2.91,1.36,'DwwwD')
  cottage(-17118.5,-5209.5,-17112.4,-5207.5,9.27,5.39,2.67,'dc')
  cottage(-17060.7,-5223.7,-17073.24,-5226.38,5.03,5.32,2.27,'ccdc')
  cottage(-17063.7,-5211.7,-17074,-5214.6,6.31,5.16,2.44,'cdc')
  millRange(-17070.6,-5168.03,-17076.3,-5152.57,5.24,3.69,1.84,'DwD')
  millRange(-17063.1,-5166.3,-17068.7,-5150.8,5.43,3.47,1.91,'www')
  parcel([[-17180,-5220],[-17126,-5241],[-17107,-5208],[-17139,-5189],[-17176,-5191]],gravel)
  parcel([[-17103,-5234],[-17064,-5236],[-17077,-5191],[-17106,-5205]],lawn)
  path([[-17126,-5207],[-17131,-5218],[-17131,-5230],[-17109,-5237],[-17057,-5238]],2.27)
  path([[-17142,-5215],[-17163,-5213],[-17186,-5201]],1.59,clay)
  wall(-17107,-5235,-17078,-5234,1.21)
  wall(-17106,-5231,-17106,-5214,1.3)
  wall(-17079,-5196,-17114,-5208,1.04)
  for(const p of [[-17114,-5232,7],[-17159,-5262,8],[-17190,-5243,9],[-17171,-5294,12],
    [-17125,-5290,8],[-17112,-5284,10],[-17070,-5294,9],[-17058,-5288,12],
    [-17030,-5250,11],[-17022,-5214,9],[-17185,-5187,7],[-17187,-5181,8]])tree(g,...p)
}

// OS 25-inch SP3312. Farm Lane, Steep Hill, The College and the
// cluster around the spring. Eaves and materials inferred for the
// smaller ranges. Break the terraces at changes of level and bearing.
function village(g){
  for(const row of [
    [-16927.8,-5473.6,-16940.2,-5454.1,7.16,5.51,2.91,'cdcsddc',stone,tile,[0,4]],
    [-16940.6,-5453.7,-16951.3,-5437.3,8.11,5.66,2.86,'ccddsc'],
    [-16951.7,-5436.6,-16955.1,-5431.3,8.62,5.26,2.51,'dc'],
    [-16934.3,-5412.8,-16954.8,-5425.9,6.58,5.07,2.33,'cdsddcc'],
    [-16917.1,-5450.9,-16918.8,-5469.8,6.17,5.52,2.65,'cddcc'],
    [-16866.1,-5528.9,-16846.7,-5535.2,6.57,5.14,2.91,'ccddcd',stone,tile,[1,4]],
    [-16846.3,-5535.34,-16829.4,-5540.8,8.17,6.24,2.74,'sdsdc',ash,slate],
    [-16857.82,-5521.4,-16867.1,-5517.6,6.56,5.41,2.51,'dsc'],
    [-16885.5,-5510.5,-16876.7,-5514.2,6.11,5.54,2.37,'scd'],
    [-16922.5,-5566.6,-16934.2,-5575.8,6.54,5.21,2.78,'cdcc'],
    [-16934.6,-5576.2,-16940.3,-5580.1,6.13,5.24,2.84,'dc'],
    [-16958.5,-5575.2,-16943.9,-5573.4,6.83,5.4,2.66,'ccddc'],
    [-16957.2,-5559.8,-16963.3,-5544.1,6.24,5.12,2.53,'csddc'],
    [-16949.6,-5564.2,-16933.6,-5556.3,7.12,5.55,2.53,'sddcc'],
    [-16942.5,-5590.1,-16930.4,-5590.7,7.75,5.33,2.46,'sds'],
    [-16932.7,-5637.1,-16934.2,-5652.4,7.81,5.21,2.38,'scddc'],
    [-16934.22,-5652.6,-16934.3,-5666.6,7.31,5.55,2.51,'ccdc'],
    [-16952.8,-5469.8,-16947.2,-5490.6,8.58,6.11,3.22,'ssdss',ash,tile,[1,3]],
    [-16976.4,-5462.1,-16957.9,-5455.2,8.47,5.71,2.69,'ccddcs'],
    [-17141.4,-5525.1,-17141.4,-5545.2,7.57,5.46,2.84,'csdcc'],
    [-17135.5,-5551.3,-17120.1,-5546.8,7.91,5.36,2.67,'sdcs'],
    [-17174.9,-5668.9,-17174.1,-5694.4,7.24,5.68,3.02,'sdsdscs',stone,tile,[0,3,6]]
  ])cottage(...row)
  for(const row of [
    [-16980,-5503,-16952.8,-5507.4,4.13,3.27,1.86,'DwDwD'],
    [-16906,-5550,-16892,-5566,5.31,3.32,2.04,'wwDw'],
    [-16890,-5593,-16856,-5584,6.81,4.67,3.22,'DwwwDww'],
    [-16850,-5558,-16852,-5586,6,3.68,2.31,'wDwwD'],
    [-16941,-5616,-16953,-5614,4.3,2.95,1.68,'Dw'],
    [-17197,-5658,-17184,-5659,6.42,3.61,2.1,'Dww'],
    [-17201,-5663,-17205,-5700,7.83,4.7,3.31,'DwDwwwD'],
    [-17175,-5535,-17167,-5544,5.14,3.19,1.89,'wD']
  ])millRange(...row)
  // Sunday School at the bend. The gable window and cross are inferred.
  const school=millRange(-17121.6,-5657.4,-17111.5,-5653.5,8.48,4.76,3.41,'wdw')
  const end=face(school,-school.w/2,-4.24,-pi/2)
  for(const x of [-2,0,2])opening(end,x,2.55,1.13,2.29,2,3)
  school.box(-school.w/2,8.45,-4.24,.12,1.2,.14,trim)
  school.box(-school.w/2,8.68,-4.24,.12,.13,.84,trim)
  parcel([[-17010,-5497],[-16958,-5505],[-16969,-5469],[-17004,-5482]],gravel)
  parcel([[-17017,-5502],[-17010,-5454],[-17048,-5464],[-17056,-5497]],lawn)
  parcel([[-16991,-5430],[-17029,-5455],[-17093,-5458],[-17106,-5391],[-17014,-5386]],pasture)
  path([[-16962,-5515],[-16968,-5509],[-16983,-5504],[-16988,-5474],[-16973,-5467]],3.27)
  path([[-16923,-5569],[-16943,-5567],[-16949,-5554],[-16960,-5534],[-16963,-5514]],2.74)
  path([[-16918,-5541],[-16877,-5550],[-16862,-5558],[-16857,-5588]],3.48)
  path([[-17111,-5663],[-17104,-5660],[-17113,-5651]],1.51)
  for(const p of [
    [-16931,-5511,-16955,-5508],[-16980,-5507,-17017,-5500],
    [-16949,-5438,-16967,-5451],[-16916,-5491,-16921,-5499],
    [-16923,-5534,-16944,-5530],[-16950,-5528,-16986,-5521],
    [-16991,-5521,-17035,-5517],[-16892,-5539,-16867,-5544],
    [-16920,-5598,-16891,-5571],[-17151,-5552,-17139,-5557]
  ])wall(...p,1.08)
  for(const p of [
    [-17046,-5494],[-17027,-5488],[-17037,-5479],[-17021,-5471],[-17043,-5463],[-17027,-5456],
    [-17005,-5463],[-16985,-5456],[-16987,-5440],[-16970,-5441],[-16991,-5477],
    [-16994,-5401],[-16975,-5414],[-16936,-5538],[-16881,-5555],[-16885,-5573],
    [-17166,-5644],[-17156,-5653],[-17172,-5656],[-17157,-5536],[-17105,-5589]
  ])tree(g,...p,6.87,-p[0])
}

export function crawleyMill(g){
  bridge()
  fullingMill(g)
  village(g)
}
