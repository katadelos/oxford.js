import {placed} from '../../core/placement.js'
import {face,door,stack,iron,pi,slate,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {path,parcel,gravel} from '../../landscape/cover.js'
import {shell,brick,sash,green} from '../east/oldHeadingtonFabric.js'

// NLS OS 25-inch SP2704, plot 115. East Gloucestershire Railway,
// single platform on the south-east, goods yard entered from the west.
// Fairford Branch, Route / Alvescot identifies the exceptional red brick.
// 1913. Infer the openings, stack positions and platform furniture.
// No later Carterton halt at the other bridge.
const wall=material('brick',brick),stone='#bbaf95',board='#55402f',cream='#ecddba'
export function alvescotStation(s){
  // Local zero on the main line. The approaches fall away from
  // the coping for six metres at each end of the platform.
  const p=placed(s,-23300,2352.5,Math.atan2(58.9,60),15.4)
  p.box(26,-.79,3.875,88,1.44,4.55,wall)
  p.box(26,-.035,4.08,88,.07,4.14,'#b2a792')
  for(let i=0;i<80;i++)p.box(-17.45+i*1.1,-.063,1.814,1.094,.126,.443,stone)
  for(const k of sides){
    const angle=Math.atan(.8/6),x=26+k*47
    p.box(x,-.966,3.875,6.04,1.04,4.55,wall,0,-k*angle)
    p.box(x,-.449,3.875,6.054,.098,4.55,stone,0,-k*angle)
  }
  // The graded forecourt is a metre below the coping. Approach the
  // platform between the nameboard and the north-east lamp.
  const fall=Math.atan2(1.06,7.85),reach=Math.hypot(1.06,7.85)
  p.box(51,-.594,10.075,2.64,.128,reach,stone,0,0,fall)
  for(const k of sides){
    p.box(51+k*1.28,-.552,10.075,.08,.17,reach,cream,0,0,fall)
    for(let j=0;j<8;j++){
      const z=6.15+7.85*(j+.5)/8,h=1.06*(1-(j+.5)/8)
      p.box(51+k*1.238,-1.2+h/2,z,.156,h+.141,7.85/8,wall)
    }
  }
  const f=face(p,28,6.15,pi)
  f.w=15.21
  const {front,rear,ends}=streetRange({id:'alvescot/station',period:1913,
    source:'OS SP2704 plot 115 and Witney & East Gloucestershire Railway, Route',
    inferred:'Platform height, door and window divisions, flues',wall,depth:4.93,eaves:3.49,
    gableEnds:sides,roof:{rise:1.79,cover:slate}},f)
  for(const x of [-5.81,-.71,3.16,5.57]){
    front.opening({id:'platform-'+x,x,y:1.68,width:1.135,height:1.73,kind:'sash',lights:2,rows:4})
    front.box(x,2.642,.054,1.472,.182,.189,stone)
    rear.opening({id:'forecourt-'+x,x:-x,y:1.67,width:.973,height:1.57,kind:'sash',lights:2,rows:4})
  }
  for(const x of [-3.28,1.17]){
    front.door({id:'office-'+x,x,width:1.11,height:2.24,sill:.06,fanlight:'square',fanHeight:.29,paint:green})
    front.box(x,.012,.094,1.34,.11,.304,stone)
  }
  rear.door({id:'booking',x:3.28,width:1.22,height:2.24,sill:.06,paint:green})
  for(const k of sides){
    const g=ends[k]
    g.opening({id:'end',kind:'sash',x:0,y:1.68,width:1.21,height:1.73,lights:2,rows:4})
    for(const j of sides)g.beam(j*2.61,3.43,.117,0,5.41,.117,.141,cream)
    stack(f,k*3.83,4.93,-2.465,2,brick)
  }
  // The ribs pass over the projecting brackets. Keep the swept width
  // of the carriage door free along the full length of the shelter.
  for(const x of [-7.06,-4.68,-2.01,.37,2.16,4.43,6.85]){
    f.box(x,2.59,.155,.113,.78,.133,board)
    f.beam(x,2.31,.194,x,2.924,1.23,.103,board)
    f.beam(x,3.12,.09,x,2.84,1.91,.125,board)
  }
  f.box(0,3.067,.989,15.36,.103,1.99,'#777575',0,0,.151)
  f.box(0,2.874,1.97,15.46,.212,.082,cream)
  for(const x of [-7,46.65]){
    const name=face(p,x,5.72,pi)
    for(const k of sides){
      name.box(k*1.81,1.57,0,.142,3.16,.142,board)
      name.box(k*1.81,3.163,0,.198,.112,.198,cream)
    }
    name.box(0,2.43,.093,4.03,.784,.14,board)
    name.sign('ALVESCOT',0,2.43,.169,3.87,.653,board,cream)
    for(const k of sides)name.box(0,2.43+k*.37,.165,4.08,.054,.08,cream)
    p.obstacle(x,5.72,4.08,.34)
  }
  for(const x of [-14,12,43,66]){
    p.cyl(x,1.73,5.86,.049,.09,3.48,iron,10)
    p.cyl(x,3.56,5.86,.237,.154,.412,cream,4,0,0,pi/4)
    p.cyl(x,3.879,5.86,.064,.31,.231,iron,4,0,0,pi/4)
    p.obstacle(x,5.86,.16,.16)
  }
  const weigh=placed(p,17,16.45,pi,-1.06)
  weigh.w=4.36
  shell(weigh,3.1,2.83,1.09,brick,slate)
  door(weigh,-1.1,.98,2.1,green)
  sash(weigh,.77,1.51,1.44,1.19)
  p.box(17,-1.09,13.74,4.36,.08,2.2,iron)
  const goods=placed(p,-32,13.1,pi,-1.06)
  goods.w=6.8
  const yard=shell(goods,5.4,3.49,1.78,brick,slate)
  for(const g of [yard,goods]){
    door(g,0,2.73,2.75,board)
    g.box(0,2.95,.29,3.33,.147,.61,board)
    for(const k of sides)g.box(k*1.47,1.41,.123,.153,2.89,.216,board)
  }
  // The weigh office stands astride the two routes to the goods yard.
  parcel([p.survey(67,7),p.survey(24,7),p.survey(13,20),p.survey(63,20)],gravel)
  path([p.survey(64,10),p.survey(41,10),p.survey(29,14),p.survey(12,14),p.survey(-17,16),p.survey(-25,20)],3.7)
}
