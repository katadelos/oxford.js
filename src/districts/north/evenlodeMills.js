import {placed} from '../../core/placement.js'
import {grid} from '../../survey/southRoads.js'
import {gradeTerrain} from '../../landscape/terrain.js'
import {estatePlanting} from './blenheimWoods.js'
import {hanboroughRoads} from '../../survey/hanborough.js'
import {cassingtonValeRoads} from '../../survey/cassingtonVale.js'
import {path,parcel,gravel,lawn} from '../../landscape/cover.js'
import {framedSash} from '../../core/sash.js'
import {pane,run,face,pi,pitch,door,opening,stack,sides,slate,trim,oak,iron,brick} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {house,barn,boundary} from './ducklington.js'
import {range,stoneSlate} from './wolvercotHouses.js'

const lime='#c5b79b',wood='#77614a',lead='#666563'

// The cattle yard climbs from the mill to the western hay barn. Ease
// the steep valley side into the yard, keeping the channel to the east.
export function gradeMillYard(){
  gradeTerrain(-7277,-7265,-7207,-7151,(x,z,h)=>{
    const [a,b]=grid(x,z)
    const t=Math.max(0,Math.min(1,(a+7277)/11,(-7207-a)/8,(b+7265)/16,(-7151-b)/34))
    const yard=4.04-.045*(a+7214)-.012*(b+7200)
    return h+t*t*(3-2*t)*(yard-h)
  })
}

// OS 25-inch SP4313 plots 51–53, BM 223.0. Mill Farmhouse NHLE
// 1283600: old two-unit house and service wing, three-storey corn mill
// with unequal wheel openings. Retain both openings before blocking.
// Loading shutters, fittings and pre-concrete roof finish conjectural.
function cornMill(p){
  house([-7220,-7189,-7209,-7194.5],8.6,5.44,3.41,'wdw','w-w',stoneSlate,'l')
  house([-7226,-7189,-7220.9,-7191.55],5.36,4.7,2.75,'dw','ww',slate,'l')
  // Set the floor from the yard BM, independently of the wheel race.
  const sill=run(-7209,-7194.5,-7190,-7204)
  const f=placed(sill,0,0,0,3.97-sill.height)
  f.w=sill.w
  const depth=9.18
  // Leave a full through-entry under the upper two floors. Stand the
  // wheel bays in the stream and the west pier on the higher yard.
  const bay=-8,openingWidth=3.26
  masonry(f,0,6.35,-depth/2,f.w,5.8,depth,lime)
  for(const [lo,hi] of [[-f.w/2,bay-openingWidth/2],[bay+openingWidth/2,f.w/2]]){
    const x=(lo+hi)/2
    masonry(f,x,1.09,-depth/2,hi-lo,4.72,depth,lime)
    masonry(f,x,-2.49,-depth/2,hi-lo,2.46,depth+.17,'#98886f')
    f.block(x,-depth/2,hi-lo,depth)
  }
  for(let j=0;j<6;j++)f.box(bay,3.31,-.28-j*1.72,3.38,.24,.19,oak)
  pitch(f,0,9.25,-depth/2,f.w,depth,3.89,stoneSlate,lime)
  for(const side of [f,face(f,0,-depth,pi)]){
    for(const y of [4.77,7.81])for(let i=-3;i<=3;i++){
      const x=i*2.95
      opening(side,x,y,1.15,1.52,3,3)
      side.box(x,y+.91,.097,1.64,.21,.31,oak)
    }
    side.box(side===f?bay:-bay,3.46,.123,3.94,.29,.34,wood)
  }
  for(const [x,w] of [[1.35,5.54],[6.83,3.42]]){
    f.box(x,.22,.127,w,5.4,.31,'#30291f')
    f.box(x,2.99,.24,w+.39,.25,.37,wood)
    for(let i=0;i<6;i++)f.box(x,-.27+.39*i,.38,w-.31,.145,.18,oak)
  }
  f.box(4.65,.08,1.16,1,4.97,2.4,lime)
  for(let i=-5;i<=5;i++)f.box(4.65+i*.115,2.731,1.17,.052,.06,2.79,iron,0,0,.19)
  f.box(4.65,2.68,1.17,1.26,.15,2.79,lead,0,0,.19)
  barn([-7253,-7218,-7230,-7227.5],6.68,3.84,2.37)
  barn([-7255.2,-7236.6,-7250.2,-7226],4.9,3.22,1.96)
  barn([-7249,-7236.25,-7240,-7240],3.4)
  barn([-7233.6,-7225.5,-7225.6,-7208],6.1,3.15,2.24)
  parcel([[-7260,-7238],[-7235,-7247],[-7213,-7212],[-7236,-7193]],gravel)
  path([[-7219,-7222],[-7214,-7210],[-7209,-7206]],3.4)
  path([[-7232,-7195],[-7230,-7187],[-7223,-7184],[-7207,-7190]],3.5)
  boundary([[-7223,-7180],[-7212,-7161],[-7187,-7133]],.92)
  // Copse below the weir, on the tongue between the two channels.
  for(const [a,b] of [[-7206,-7241],[-7193,-7230],[-7179,-7247],[-7185,-7233],
    [-7179,-7219],[-7188,-7221],[-7163,-7180],[-7150,-7156],[-7203,-7151]])
    p.stand(a,b,11+Math.cos(b)*2.9,false,4,true,'alder')
  for(const [a,b] of [[-7261,-7225],[-7252,-7191],[-7225,-7176],[-7194,-7250],[-7206,-7278]])
    p.stand(a,b,10.3)
}

// Eynsham Mills, OS 25-inch SP4309, plots 375 and 380, c.1911.
// Botley West ES Appendix 11.10 table 2.3 records disuse from 1911.
// NHLE 1198409 for the Georgian house and side wing. EA DSM/DTM
// indicates a ridge around 9 m. Omit the later porch and parapet.
// West Oxfordshire Historic Environment Assessment (2019) p.57
// identifies the lost flat-roofed factory. Elevations reconstructed.
function eynshamMills(p){
  const home=range(-7167,-4342,-7172,-4326,10.22,6.13,3.41,lime,stoneSlate)
  for(const x of [-6.23,-2.25,2.25,6.23]){
    for(const y of [1.96,4.86]){
      framedSash(home.box,x,y,0,1.21,1.83,pane,'#ecdfca',trim,2,y<3?4:3,1,home.cut(x,y,1.21,1.83))
      home.box(x,y+1.08,.076,1.68,.26,.28,trim)
      home.box(x,y+1.11,.113,.26,.41,.33,'#e3d8be')
      opening(home.back,-x,y,1.08,1.54,2,3)
    }
  }
  door(home,0,1.15,2.45)
  home.box(0,2.61,.08,1.72,.27,.3,trim)
  home.box(0,2.63,.13,.26,.42,.33,'#e3d8be')
  home.box(0,3.19,.1,home.w+.11,.21,.28,trim)
  for(const k of sides)stack(home,k*(home.w/2-.72),9.27,-5.11,3,brick)
  house([-7164,-4351,-7167,-4342],10.15,5.87,2.97,'ssd','ss',slate,'r')
  barn([-7155,-4377,-7164,-4351],8.6,5.14,2.54,slate)
  barn([-7146,-4374,-7152,-4355],10.5,4.93,2.88,slate)
  barn([-7171.5,-4322.5,-7169,-4308],19.6,4.68,2.45,slate)
  // The southern sheds taper along the tail race. Take their stone
  // plinths down to the bed where the end walls overhang the bank.
  for(const [a,b,A,B,d,r] of [[-7140,-4307,-7163,-4303,10.3,2.58],[-7141,-4296,-7155,-4293.5,11.1,2.1]]){
    const shed=run(a,b,A,B)
    masonry(shed,0,.04,-d/2,shed.w,6.76,d,lime)
    shed.block(0,-d/2,shed.w,d)
    pitch(shed,0,3.42,-d/2,shed.w,d,r,'#86543e',lime)
    for(const k of sides){
      const end=face(shed,k*shed.w/2,-d/2,k*pi/2)
      for(const j of sides)opening(end,j*2.51,1.84,1.18,1.64,3,3)
      door(end,0,2.37,2.6)
    }
  }
  const works=run(-7190,-4397,-7194,-4356),d=18.6
  masonry(works,0,3.43,-d/2,works.w,9.69,d,lime)
  works.block(0,-d/2,works.w,d)
  works.box(0,8.32,-d/2,works.w+.57,.24,d+.54,lead)
  for(const side of [works,face(works,0,-d,pi)]){
    for(let i=-5;i<=5;i++){
      const x=i*3.68
      if(Math.abs(i)===3)door(side,x,2.65,3.19)
      else opening(side,x,2.24,1.61,2.42,4,4)
      opening(side,x,6.04,1.61,2.42,4,4)
    }
    side.box(0,4.12,.11,works.w+.39,.22,.36,trim)
    side.box(0,7.99,.19,works.w+.51,.37,.46,trim)
  }
  for(const k of sides){
    const end=face(works,k*works.w/2,-d/2,k*pi/2)
    for(const y of [2.24,6.04])for(let i=-2;i<=2;i++)opening(end,i*3.52,y,1.61,2.42,4,4)
  }
  barn([-7186,-4355,-7188,-4337],6.23,4.51,2.21,slate)
  barn([-7189,-4411,-7170,-4410],16.86,4.08,3.59,slate)
  barn([-7202,-4297,-7184,-4298],8.33,3.76,2.49)
  barn([-7195,-4326,-7195,-4307],5.13,2.82,1.82)
  house([-7330,-4140,-7319,-4132],6,4.41,2.57,'wdw','www')
  parcel([[-7244,-4249],[-7210,-4290],[-7204,-4321],[-7178,-4330],[-7179,-4292],[-7219,-4261]],gravel)
  parcel([[-7250,-4427],[-7227,-4426],[-7220,-4338],[-7249,-4345]],lawn)
  path([[-7211,-4283],[-7205,-4306],[-7207,-4330],[-7216,-4371],[-7214,-4416]],3.4)
  boundary([[-7233,-4265],[-7240,-4296],[-7235,-4314],[-7245,-4347]],.87)
  // Eynshammill inset. The west row swings out at 382, turns back
  // by the little fold and tails away from the entrance. Read the
  // larger and smaller symbols separately. Species and age inferred.
  for(const [a,b,h] of [
    [-7263,-4519,13],[-7265,-4512,8],[-7261,-4503,9],[-7261,-4491,15],
    [-7260,-4481,9],[-7259,-4470,14],[-7257,-4457,8],[-7256,-4443,12],
    [-7256,-4432,8],[-7262,-4419,15],[-7262,-4410,8],[-7261,-4399,13],
    [-7260,-4387,8],[-7261,-4375,14],[-7257,-4360,9],[-7252,-4331,7],
    [-7248,-4320,14],[-7244,-4306,8],[-7244,-4296,12],[-7244,-4283,7],
    [-7242,-4271,12],[-7265,-4267,11],[-7258,-4263,8],[-7246,-4260,7]
  ])p.stand(a,b,h,false,4,true,h>10?'elm':'maple')

  // The smaller garden trees flank the return of the works.
  for(const [a,b] of [[-7172,-4387],[-7170,-4403],[-7179,-4348],[-7218,-4278]])
    p.stand(a,b,10+2.65*Math.sin(a))

  // Plot 381 lies between the races. The paired tree marks quit
  // the strip at the footbridge. Keep the sluice and upper works clear.
  for(const [a,b,h] of [
    [-7148,-4396,12],[-7144,-4418,11],[-7140,-4430,8],[-7136,-4455,13],
    [-7130,-4465,8],[-7133,-4476,14],[-7127,-4490,8],[-7124,-4503,14],
    [-7120,-4513,8],[-7117,-4522,10],[-7114,-4531,13],
    [-7130,-4417,7],[-7129,-4429,12],[-7117,-4478,13],[-7113,-4498,11],
    [-7109,-4525,13]
  ])p.stand(a,b,h,false,4,false,'alder')
}
export function evenlodeMills(g){
  const planting=estatePlanting(g,[hanboroughRoads,cassingtonValeRoads])
  cornMill(planting)
  eynshamMills(planting)
  planting.finish()
}
