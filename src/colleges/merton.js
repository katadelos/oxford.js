import {mertonGrove} from './mertonGrove.js'
import {mobQuad} from './mertonMob.js'
import {Color} from 'three'
import {archPath,section} from '../architecture/profiles.js'
import {mouldings} from '../architecture/nearby.js'
import {loft} from '../architecture/geometry/surfaces.js'
import {fellowsQuad} from './mertonFellows.js'
import {bed,parcel,path,gravel,lawn,pasture} from '../landscape/cover.js'
import {placed} from '../core/placement.js'
import {building} from '../architecture/building.js'
import {material,masonry} from '../architecture/materials.js'
import {mertonChapel} from './mertonChapel.js'
import {courtRange,collegeGate,hallPorch} from './mertonCourts.js'
import {tree,shrub} from '../landscape/trees.js'
// Merton 1903. OS college plate, checked against the boundaries in
// the 1876 index XXXIII.15.23. Earth plan and opposite obliques at
// 729,429. EA 1 m DSM–DTM profiles give 10–11 m library ridges,
// 12–13 m Fellows’ and a 16 m Hall. The lodge and inner yards are estimates.
// The east lawn follows the period boundary before the twentieth-century additions.
export function merton(ground){
  mertonChapel(ground)
  mertonGrove(ground)
  mertonFront(ground)
  mobQuad(ground)
  mertonFellows(ground)
  surroundings(ground)
  courts(ground)
}
const ash='#bda884',trim='#dfceac',grey='#696966',pane='#394342',pi=Math.PI

// The OS convention marks roofed passages with diagonals. Keep a real
// opening in the walk mesh while recording the whole covered footprint.
function passage(ground,a,b,A,B,d,h,rise,clear,detail){
  const x=(a+A)/2,z=(b+B)/2,w=Math.hypot(A-a,B-b),yaw=Math.atan2(b-B,A-a)
  const s=ground.level(x,z)
  const court=placed(s,x,z,yaw,0)
  const id=detail===collegeGate?'front':detail===hallPorch?'screens':null
  const front=placed(court,0,-d/2,pi,0),r=clear/2
  const [spring,peak]=id==='front'?[2.29,1.84]:id==='screens'?[2.25,1.12]:[2.05,1.42]
  const head=archPath(0,spring,r,peak,true,10)
  const half=(w-clear)/2
  court.footprint(0,0,w,d)
  for(const k of [-1,1]){
    const u=k*(w+clear)/4
    masonry(court,u,h/2-.58,0,half,h+1.16,d,ash,0,'ashlar')
    court.obstacle(u,0,half,d)
  }
  // Carry the same intrados right through to the opposite face. The
  // transverse rolls at the two changes of light are inferred.
  const top=spring+peak+.12
  masonry(court,0,(h+top)/2,0,clear,h-top,d,ash,0,'ashlar')
  const outline=[[-r,top],...head,[r,top]]
  loft(court,new Color(ash),[-d/2,d/2].map(z=>outline.map(([x,y])=>[x,y,z])),
    {caps:true,smooth:false,range:850})
  const arch=[[-r,-.35],...head,[r,-.35]],draw=mouldings(court,260)
  const pale=new Color(trim)
  for(const z of [-d/2+.41,d/2-.41]){
    section(arch,[[0,z-.13],[-.067,z-.09],[-.067,z+.09],[0,z+.13]],(...pts)=>draw(pale,...pts))
  }
  if(detail){
    const model=id?building(front,{id:'merton/'+id,width:w,depth:d,eaves:id==='front'?12.52:h,period:1903,
      source:'OS XXXIII.15.23 and 25-inch college plate',inferred:'Vault section, lining and thresholds.',
      wall:material('ashlar',ash),roof:id==='front'?{rise:0,cover:material('lead',grey)}:{rise,cover:material('slate',grey)}}):null
    detail(court,model)
    if(id==='front')return
  }else{
    for(const b of [front,placed(court,0,d/2,0,0)]){
      const order=mouldings(b,400)
      section(arch,[[0,-.02],[0,.07],[.083,.15],[.195,.15],[.22,.09],[.22,-.01]],(...pts)=>order(pale,...pts))
    }
  }
  for(const k of [-1,1]){
    court.box(0,h+rise/2,k*d/4,w+.16,.19,Math.hypot(rise,d/2)+.14,grey,0,0,k*Math.atan2(rise,d/2))
    court.box(0,h-.14,k*d/2,w+.21,.22,.45,trim)
    if(detail)continue
    court.box(0,5.49,k*(d/2+.038),2.21,1.98,.19,pane)
    for(let i=-1;i<=1;i++)court.box(i*.67,5.49,k*(d/2+.16),.097,2,.16,trim)
    court.box(0,5.66,k*(d/2+.16),2.25,.114,.171,trim)
  }
  court.gable(0,h,0,w,rise,d,ash)
}

export function mertonFellows(ground){
  fellowsQuad(ground,passage.bind(null,ground))
}

export function mertonFront(ground){
  function range(x,z,X,Z,d,h,rise,n,id){
    const a=(x+X)/2,b=(z+Z)/2
    courtRange(ground.level(a,b),a,b,Math.atan2(z-Z,X-x),Math.hypot(X-x,Z-z),d,h,rise,n,id)
  }
  // Front Quad south: buttery, hall, screens passage, eastern stair.
  range(723.31,419.51,725.07,430.18,8.17,9.07,2.19,3,'stairs')
  range(726.19,425.01,747.74,419.28,10.76,9.91,6.33,5,'hall')
  passage(ground,747.74,419.28,755.14,417.29,8.18,8.64,3.19,3.43,hallPorch)
  range(754.02,416.82,761.33,414.94,10.51,9.48,3.47,2,'east')

  // Street gate, then the pre-Champneys two-storey St Alban Hall frontage.
  // The 1904–07 top storey and new warden's lodgings are excluded.
  range(709.44,398.17,715.63,396.53,7.26,7.51,3.28,2,'lodge')
  passage(ground,715.63,396.53,721.58,394.93,7.26,10.67,2.52,2.66,collegeGate)
  range(721.58,394.93,743.14,389.15,7.55,7.51,3.28,7,'chambers')
  range(743.14,389.15,762.62,385.74,9.34,8.43,3.11,5,'alban-west')
  range(762.62,385.74,788.09,381.12,8.64,8.26,3.02,7,'alban-east')
  range(787.33,377.14,792.82,407.92,9.73,8.87,3.48,7,'alban-return')
  range(792.72,393.61,797.42,392.69,5.81,8.42,2.2,1,'alban-wing')
}

function surroundings(ground){
  let s=ground
  function view(x,z,a){
    const X=(u,v)=>x+u*Math.cos(a)+v*Math.sin(a),Z=(u,v)=>z+v*Math.cos(a)-u*Math.sin(a)
    function b(u,y,v,w,h,d,c=ash,p=0){s.box(X(u,v),y,Z(u,v),w,h,d,c,a,0,p)}
    function line(u,y,i,j,v,w=.13,c=trim){s.beam(X(u,v),y,Z(u,v),X(i,v),j,Z(i,v),w,c)}
    function solid(w,d,h){
      b(0,h/2-.65,0,w,h+1.3,d)
      s.footprint(x,z,w,d,a)
      s.obstacle(x,z,w,d,a)
    }
    return {b,line,X,Z,solid}
  }
  function range(x,z,X,Z,d,h,rise,n){
    s=ground.level((x+X)/2,(z+Z)/2)
    const a=Math.atan2(z-Z,X-x),w=Math.hypot(X-x,Z-z),f=view((x+X)/2,(z+Z)/2,a)
    f.solid(w,d,h)
    for(const k of [-1,1]){
      f.b(0,h+rise/2,k*d/4,w+.24,.24,Math.hypot(d/2,rise)+.28,grey,k*Math.atan2(rise,d/2))
      const end=view(f.X(k*w/2,0),f.Z(k*w/2,0),a+k*pi/2)
      s.gable(end.X(0,0),h,end.Z(0,0),.28,rise,d,ash,a)
      for(const l of [-1,1])end.line(l*d/2,h,0,h+rise,.22,.23)
      const g=view(f.X(0,d*k/2),f.Z(0,d*k/2),a+(k<0?pi:0))
      for(const y of [.44,h-.3])g.b(0,y,0,w,.22,.63,trim)
      for(let j=0;j<n;j++){
        const u=w*((j+.5)/n-.5)
        for(const y of h<7?[h*.26,h*.73]:[1.97,5.44]){
          const count=j%4===1?3:2
          g.b(u,y,.09,count*.55+.24,1.89,.22,trim)
          for(let i=0;i<count;i++)g.b(u+(i-(count-1)/2)*.55,y,.218,.43,1.62,.065,pane)
          g.b(u,y+.33,.26,count*.55,.081,.089,trim)
          g.b(u,y+1,.14,count*.55+.51,.16,.45,trim)
        }
        if(j%2===0&&rise>2.1){
          g.b(u,h+.76,-.85,1.92,1.79,1.76,ash)
          g.b(u,h+.73,.09,1.18,1.29,.14,pane)
          g.b(u,h+.73,.18,.12,1.29,.11,trim)
          for(const l of [-1,1])g.line(u+l*1.06,h+1.59,u,h+2.81,.13,.2)
          s.gable(g.X(u,-.85),h+1.59,g.Z(u,-.85),1.82,1.22,1.92,ash,a+pi/2)
        }
        if(k===1&&j%3===1){
          f.b(u,h+rise,0,1.33,4.12,.91)
          f.b(u,h+rise+2,0,1.62,.24,1.11,trim)
        }
      }
    }
  }
  // Kybald Street and the houses across Merton Street. Each street end
  // stays fixed while the back ranges follow their own party walls.
  function dwelling(x,z,X,Z,depth,h,rise,n,finish,door=0){
    const w=Math.hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x)
    const offset=Math.min(n-1,door),doorU=w*((offset+.5)/n-.5)
    s=ground.level((x+X)/2+doorU*Math.cos(a),(z+Z)/2-doorU*Math.sin(a))
    const face=view((x+X)/2,(z+Z)/2,a)
    const u=face.X(0,-depth/2),v=face.Z(0,-depth/2)
    face.b(0,h/2-.53,-depth/2,w,h+1.06,depth,finish)
    s.footprint(u,v,w,depth,a)
    s.obstacle(u,v,w,depth,a)
    s.gable(u,h,v,w,rise,depth,finish,a)
    for(const k of [-1,1])face.b(0,h+rise/2,-depth/2+k*depth/4,w+.12,.19,Math.hypot(rise,depth/2)+.22,grey,k*Math.atan2(2*rise,depth))
    face.b(0,h,-.018,w+.11,.224,.427,trim)
    face.b(0,.39,.056,w,.74,.216,ash)
    const levels=h>7.8?3:2
    for(let j=0;j<levels;j++)for(let i=0;i<n;i++){
      const p=w*((i+.5)/n-.5),y=h*(j+.553)/levels
      if(!j&&i===offset){
        face.b(p,1.229,.071,1.321,2.51,.191,'#514032')
        face.b(p,2.192,.185,1.05,.364,.071,pane)
        face.b(p,.054,.196,1.678,.272,.633,trim)
        face.b(p,2.597,.132,1.832,.161,.479,trim)
        for(const k of [-1,1])face.b(p+k*.742,1.279,.105,.163,2.573,.241,trim)
        continue
      }
      const width=Math.min(w/n-.83,1.227),height=j===levels-1?1.292:1.715
      face.b(p,y,.039,width+.23,height+.23,.18,trim)
      face.b(p,y,.156,width,height,.071,pane)
      for(const k of [-1,1])face.b(p+k*width/6,y,.208,.047,height,.056,trim)
      for(const t of [-.25,0,.25])face.b(p,y+t*height,.209,width,.057,.056,trim)
      face.b(p,y-height/2-.129,.133,width+.376,.14,.354,trim)
      face.b(p,y,-depth-.035,width,height,.14,pane)
    }
    const chimney=w/2-.71
    face.b(chimney,h+rise-.34,-depth/2,.824,3.259,1.306,'#934d3e')
    face.b(chimney,h+rise+1.243,-depth/2,.977,.212,1.561,'#a7705d')
    for(const k of [-1,1]){
      const q=-depth/2+k*.31
      s.cyl(face.X(chimney,q),h+rise+1.643,face.Z(chimney,q),.137,.171,.606,'#a86241')
    }
  }
  const brick='#975741',plaster='#d3c5ac'
  // The north lip of Kybald Street steps back at the alley mouth.
  dwelling(654.52,350.99,661.87,348.95,11.14,7.93,2.76,3,ash,1)
  dwelling(663.91,348.29,672.09,345.63,7.69,6.27,2.14,3,brick)
  dwelling(672.09,345.63,682.56,342.49,7.11,6.47,2.64,4,plaster,2)
  range(648.94,331.53,680.42,327.28,5.04,6.44,2.27,8)
  range(653.81,333.94,655.24,340.42,5.41,7.11,2.32,2)
  dwelling(667.16,395.51,681.33,391.64,10.84,8.56,2.91,5,ash,3)
  dwelling(681.33,391.64,700.19,386.65,9.85,7.56,2.49,6,plaster,1)
  dwelling(700.19,386.65,707.87,384.66,10.16,6.39,2.11,3,trim,2)
  dwelling(707.87,384.66,718.75,381.84,6.39,6.36,2.38,4,brick,1)
  passage(ground,718,378.77,720.10,378.26,6.35,6.67,2.41,1.86)
  dwelling(720.83,381.35,734.82,378.42,8.92,7.01,2.74,4,ash,2)
  dwelling(741.57,376.47,746.84,375.16,5.29,5.34,1.85,2,brick,1)
  dwelling(766.78,370.4,771.62,369.35,5.66,5.51,1.91,2,trim)
  dwelling(786.97,366.46,793.09,365.14,13.82,8.83,3.04,2,plaster)
  dwelling(793.09,365.14,798.79,363.95,10.29,8.03,2.61,2,brick,1)
  dwelling(798.79,363.95,804.25,362.72,12.04,8.17,2.43,2,trim)
  dwelling(804.25,362.72,811.63,361.07,13.66,8.37,2.61,3,plaster,2)
  dwelling(811.63,361.07,818.02,359.64,13.51,7.81,2.82,2,brick)
  dwelling(824.13,358.64,835.73,356.47,13.34,8.93,3.37,4,ash,2)
  dwelling(835.73,356.47,841.26,355.92,14.76,8.79,3.14,2,plaster)
  dwelling(841.26,355.92,851.64,355.58,12.67,8.95,3.03,3,brick,1)
  dwelling(851.64,355.58,860.66,354.96,11.41,8.43,2.99,3,ash,2)
  dwelling(860.66,354.96,870.26,354.51,10.93,7.95,2.68,3,plaster)
  dwelling(870.26,354.51,875.18,353.82,9.84,8.25,3.61,2,brick,1)
  dwelling(875.18,353.82,884.94,351.93,7.92,8.79,3.07,4,ash,2)
  // Rear and service ranges. The breaks onto the street remain walled
  // forecourts and lanes, including the livery yard.
  range(662.77,362.47,669.26,385.29,8.39,7.19,2.58,6)
  range(658.81,360.84,682.34,353.98,7.44,7.06,2.94,6)
  range(678.16,354.97,680.12,362.37,7.09,6.14,2.05,2)
  range(693.92,349.35,712.96,344.55,5.49,6.53,2.21,5)
  range(696.48,351.19,699.02,359.52,6.78,6.08,2.46,2)
  range(703.97,373.51,706.11,382.59,4.53,5.57,1.86,2)
  range(703.24,356.22,707.33,374.18,8.69,6.56,2.46,4)
  range(716.84,351.55,747.74,344.28,13.24,8.06,3.23,7)
  range(748.14,351.13,750.18,362.04,5.53,7.31,2.44,3)
  range(717.82,356.91,720.57,370.17,2.16,5.24,1.25,3)
  range(721.66,370.67,738.25,366.77,5.63,5.96,2.03,4)
  range(760.18,357.6,777.84,354.76,12.49,7.44,3.04,5)
  range(772.42,367.59,782.29,365.51,3.94,5.41,1.61,3)
  range(789.67,334.46,813.39,333.65,7.15,8.51,2.72,6)
  range(800.37,339.05,801.38,352.51,9.41,8.23,2.97,4)
  range(789.68,347.89,791.12,354.67,4.84,5.85,1.59,2)
  range(812.68,325.41,814.49,348.07,7.06,8.11,2.63,5)

  function boundary(x,z,X,Z,height,width=.73){
    const a=Math.atan2(z-Z,X-x),w=Math.hypot(X-x,Z-z)
    const f=view((x+X)/2,(z+Z)/2,a)
    f.solid(w,width,height)
    f.b(0,height+.076,0,w+.065,.152,width+.16,trim)
  }
  s=ground
  for(const [x,z,X,Z] of [
    [661.87,348.95,663.91,348.29],[682.17,357.16,685.05,369.84],
    [685.05,369.84,675.49,372.11],[675.49,372.11,678.32,382.42],
    [737.27,364.63,735.03,353.02],[735.03,353.02,719.63,357.01],
    [750.16,361.33,757.42,359.84],[757.42,359.84,759.84,371.76],
    [734.82,378.42,741.57,376.47],[746.84,375.16,766.78,370.4],
    [771.62,369.35,782.63,366.97],[818.02,359.64,824.13,358.64],
    [768.07,410.62,776.93,408.97],[776.93,408.97,776.66,406.75],
    [776.66,406.75,780.62,405.96],[780.62,405.96,780.97,407.32],
    [780.97,407.32,788.91,405.93],[795.44,407.21,800.56,406.78],
    [800.56,406.78,807.41,449.25],[794.42,376.43,846.33,366.96],
    [846.33,366.96,890.06,360.53]
  ])boundary(x,z,X,Z,2.42)
  // Old city wall, bastion and the return along the eastern garden.
  for(const [x,z,X,Z] of [
    [690.22,493.19,732.23,477.52],[812.51,451.39,852.92,441.08],
    [852.92,441.08,881.24,434.13],[881.24,434.13,890.06,360.53]
  ])boundary(x,z,X,Z,2.74,.91)
  // Church, 31 May 1897, POX0066430. The low wall across the
  // Fellows’ elevation stops against higher masonry at both ends.
  // Gate on the axis of the south portal, jamb section inferred.
  boundary(732.23,477.52,738.3,475.42,2.74,.91)
  boundary(738.3,475.42,758.56,468.38,1.31,.8)
  boundary(760.51,467.71,780.92,461.27,1.31,.8)
  boundary(780.92,461.27,812.51,451.39,2.74,.91)
  const gate=placed(ground.level(759.53,468.05),759.53,468.05,.326,0)
  for(const k of [-1,1]){
    masonry(gate,k*1.224,1.18,0,.511,3.81,.98,trim,0,'ashlar')
    gate.box(k*1.224,2.69,0,.58,.19,1.09,trim)
    gate.box(k*1.224,.31,0,.612,.68,1.114,ash)
  }
  gate.box(0,2.992,0,2.964,.412,.986,trim)
  gate.box(0,3.249,0,3.129,.145,1.141,trim)
  s.cyl(813.73,1.34,451.42,3.53,3.84,3.37,ash,18)
  s.cyl(813.73,3.078,451.42,3.694,3.694,.181,trim,18)
  s.footprint(813.73,451.42,6.91,6.91,.26)
  s.obstacle(813.73,451.42,6.91,6.91,.26)

  for(const [x,z] of [[810,380],[821,378],[833,376],[844,374],[854,372],[868,370],[880,369],
    [844,386],[854,384],[869,382],[878,396],[874,410],[865,419],[834,427]]){
    tree(s,x,z,8.84+Math.abs(Math.sin(x*1.65))*4.17)
  }
}

// Taunt POX0091349 and POX0092060 show gravel across Mob, edged in
// stone. POX0070130 and POX0070131 distinguish Front from the flagged
// turn through Patey's. Keep the surveyed fall through each threshold.
function courts(s){
  function flags(x,z,X,Z,width,rows=1){
    const w=Math.hypot(X-x,Z-z),n=Math.round(w/.86)
    const f=placed(s,(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x),0)
    const stones=['#cdbfa7','#c7baa3','#d1c4ae','#c6b9a6']
    for(let j=0;j<rows;j++){
      const v=width*((j+.5)/rows-.5)
      for(let i=0;i<n+(j%2);i++){
        const a=Math.max(0,i-(j%2)/2),b=Math.min(n,i+1-(j%2)/2)
        f.box(w*((a+b)/(2*n)-.5),-.024,v,(b-a)*w/n-.012,.117,width/rows-.011,stones[(i*3+j)%4])
      }
    }
  }
  parcel([[711,398],[756,388],[786,382],[791,407],[757,414],[723,424],[712,418]],gravel)
  parcel([[712,415],[721,414],[725,435],[716,442],[709,432]],gravel)
  parcel([[687,433],[708,427],[716,453],[693,461]],gravel)
  flags(717.68,392.21,720.04,401.08,2.46,3)
  flags(715.84,418.89,719.65,433.2,2.67,4)
  flags(719.64,432.5,707.24,435.1,1.98,3)
  flags(721.1,433.49,732.17,430.08,2.17,3)
  flags(752.95,395.45,761.17,394.1,4.99,6)
  flags(749.98,412.8,752.97,423.98,3.03,4)
  flags(690.22,435.02,696.16,456.22,.79)
  flags(696.49,456.09,712.06,451.98,.74)
  flags(712.52,451.41,707.73,432.78,.73)
  flags(689.91,435.05,706.99,431.61,.78)
  flags(681.72,440.99,691.23,438.33,1.92,3)
  flags(706.72,452.92,709.3,462.82,2.17,3)
  // The southern range swings away slightly from the west. Keep the
  // gravel continuous around the grass, including behind the oriels.
  const green=placed(s,750.82,440.39,.301,0)
  bed(green,0,0,22.74,25.21,lawn,10)
  for(const k of [-1,1]){
    bed(green,k*14.035,0,5.33,34.44,gravel)
    bed(green,0,k*14.91,22.74,4.61,gravel)
    green.box(k*11.41,-.032,0,.081,.132,25.37,'#ab9d7e')
    green.box(0,-.032,k*12.645,22.74,.132,.081,'#ab9d7e')
  }
  flags(755.38,454.09,759.54,468.08,1.9,3)
  // The meadow comes up to the foot of the low wall (POX0066430).
  // Leave the gate approach and the walk along the boundary clear.
  parcel([[668,498],[690,493],[732,477],[762,467],[812,451],[853,441],
    [881,434],[888,462],[791,483],[685,522],[667,516]],pasture)
  parcel([[673,443],[692,440],[695,462],[726,452],[735,475],[690,493],[672,472]],lawn)
  path([[759.58,468.15],[761.58,474.87]],1.62)
  path([[709.31,462.85],[711.1,469.45],[729.78,463.81],[733.1,472.41]],1.73)
  path([[681.73,441],[677,442.25],[682,463],[685,467],[711.1,469.45]],1.76)
  for(const [x,z,h] of [[742,471.78,1.9],[744.3,471,1.6],[749.5,469.26,2.15],
    [771.8,461.48,1.53],[775,460.55,1.96],[778,459.91,1.27]])shrub(s,x,z,h)
  // Hall POX0119031 and Taunt POX0091481: curving walks enclosing
  // shrubberies. Garden path radii and individual plantings are estimates.
  parcel([[797,377],[889,362],[881,433],[809,451]],lawn)
  path([[799.5,404],[811,403],[819,396],[829,391],[842,391],[859,395],
    [867,401],[870,409],[866,418],[856,423],[836,427],[821,425],[814,417],[811,403]],2.02)
  for(const [x,z,h] of [[828,394,2],[831,393,1.6],[834,394,2.3],[859,420,1.7],
    [862,418,2.2],[863,416,1.4],[814,401,1.8],[816,404,2.2],[819,405,1.8]])shrub(s,x,z,h)
}
