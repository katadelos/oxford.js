import {flags,lamp} from './pavement.js'
import {wykeham} from '../../survey/eastSurvey.js'
import {world} from '../../survey/southRoads.js'
import {tree} from '../../landscape/trees.js'
import {run,face,shell,wall,surface,pitch,passage,opening,sash,stack,door,arch,
  iron,ash,trim,shadow,stone,oak,brick,slate,cream,pi,sides} from '../../architecture/range.js'

// New College Lane, 1914. OS 25-inch north and city insets, EA 1 m DSM
// and Earth roof plans at 653,48 and 685,78. Retain the forecourts and
// the dogleg of the public passage between the school and the brick house.
// Rear openings, planting and the smaller yard divisions are inferred.
const soot='#96836a',tile='#867360',render='#d9d4bf'
function railing(a,b,A,B,h){
  const f=wall(a,b,A,B,h,shadow)
  const n=Math.round(f.w/.156)
  for(let i=0;i<=n;i++){
    const x=f.w*(i/n-.5)
    f.cyl(x,h+.59,0,.021,.021,1.12,iron,6)
    f.cyl(x,h+1.18,0,.005,.043,.13,iron,5)
  }
  for(const y of [.18,.96])f.box(0,h+y,0,f.w,.047,.064,iron)
  for(const d of sides)f.box(d*f.w/2,h+.58,0,.082,1.2,.082,iron)
}
function downpipe(f,x,h){
  f.cyl(x,h/2,.149,.063,.063,h,iron,8)
  f.box(x,h-.147,.158,.242,.283,.245,iron)
  for(let i=1;i<h;i+=2.5)f.cyl(x,i,.149,.083,.083,.058,iron,8)
}
function rearLights(f,n,w,levels){
  for(let j=0;j<n;j++){
    const x=w*((j+.5)/n-.5)
    for(const y of levels){
      if(!j&&y===levels[0])door(f,x,1.08,2.35)
      else sash(f,x,y,1.02,1.42)
    }
  }
}

// Oxford Heritage Walks III, pp.35–36. New College School, A History,
// p.34, two views of the gable and traceried windows. By 1914 teaching
// had moved to Savile Road. No modern signs or attribution to a tenant.
function schoolLight(f,x,y,n,h){
  const w=.84*n
  opening(f,x,y,w,h,n,0)
  const head=y+h/2-.57
  f.box(x,head,.18,w,.116,.16,trim)
  for(let i=0;i<n;i++){
    const u=x+.84*(i+.5-n/2)
    for(const k of sides){
      f.beam(u+k*.41,head+.49,.204,u+k*.21,head+.31,.204,.068,trim)
      f.beam(u+k*.21,head+.31,.204,u,head+.23,.204,.068,trim)
      f.beam(u+k*.39,head+.03,.204,u+k*.19,head+.33,.204,.057,trim)
    }
    f.box(u,y-.26,.174,.031,h-.57,.057,iron)
  }
  for(const d of sides)f.box(x+d*(w/2+.22),y+h/2-.035,.152,.093,.38,.24,trim)
}
function school(g){
  const house=run(613.96,35.21,617.14,35.49)
  rearLights(shell(house,8.28,9.12,2.09,cream),1,house.w,[1.72,4.73,7.77])
  for(const y of [1.66,4.78,7.83])sash(house,0,y,1.37,1.71)
  const no5=run(617.14,35.49,620.17,35.75)
  rearLights(shell(no5,11.76,9.53,2.12,soot),1,no5.w,[1.71,5,8.03])
  no5.box(0,4.72,.015,no5.w,9.46,.08,brick)
  for(const y of [1.85,5.01,8.22]){
    sash(no5,0,y,1.31,1.76)
    no5.box(0,y+1,.09,1.72,.22,.113,'#85432d')
  }
  const alley=face(no5,no5.w/2,-5.88,pi/2)
  door(alley,2.59,1.05,2.28)
  for(const x of [-3.29,.51])for(const y of [1.7,4.92,8.07])sash(alley,x,y,.84,1.41,2)
  stack(no5,-.77,11.26,-5.58,3,brick)
  const f=run(622.02,35.57,629.43,36.31),depth=12.3
  f.box(0,3.07,-depth/2,f.w,8.27,depth,stone)
  f.block(0,-depth/2,f.w,depth)
  pitch(face(f,0,-depth/2,pi/2),0,7.205,0,depth,f.w,3.57,slate,ash)
  for(const s of [f,face(f,0,-depth,pi)]){
    schoolLight(s,0,2.22,5,3.25)
    schoolLight(s,0,6.25,3,2.46)
    for(const k of sides){
      s.beam(k*3.82,7.16,.061,0,10.89,.061,.194,trim)
      s.box(k*2.98,3.96,.041,1.46,.169,.191,shadow)
      s.box(k*2.98,1.83,.021,1.46,3.84,.07,soot)
    }
    s.box(0,8.63,.069,.64,.67,.163,trim)
    s.ball(0,8.41,.067,.319,.273,.099,trim)
    for(const [x,y] of [[-.14,8.77],[.14,8.77],[0,8.47]])s.ball(x,y,.167,.082,.096,.041,shadow)
  }
  for(const k of sides){
    const p=face(f,k*f.w/2,-depth/2,k*pi/2)
    for(const x of [-3.58,.13,3.72]){
      p.box(x,7.15,-.54,2.92,1.03,1.08,ash)
      p.gable(x,7.661,-.58,1.27,1.43,2.92,ash,pi/2)
      for(const d of sides){
        p.beam(x+1.51*d,7.61,.065,x,9.18,.065,.146,trim)
        p.box(x+.73*d,8.45,-1.02,2.07,.121,2.33,slate,0,-d*.801)
      }
      schoolLight(p,x,6.15,3,2.46)
      if(x<0&&k<0)door(p,x)
      else schoolLight(p,x,2.18,3,2.94)
    }
  }
  railing(621.95,36.42,629.42,37.16,.21)
  surface(g,625.98,35.87,7.55,1.96,.099,.042,'#afa48e')
}

// HE 1369401, 1047197. Oxford History, Halley's Observatory, front view
// of Stable Hall and the c.1830 print. Follow the print for the little
// gabled roof over the observatory. Its date of flattening is uncertain.
function savilianHouses(g){
  const hall=run(629.91,30.02,638.1,30.84)
  const rear=shell(hall,7.26,9.18,2.68,render)
  rear.box(0,6.1,.24,hall.w,6.16,.5,render)
  rearLights(face(rear,0,.5),3,hall.w,[4.71,7.78])
  door(rear,2.72)
  for(const x of [-3.05,-1.02,1.02,3.05]){
    for(const y of [1.79,4.99,7.95]){
      if(y<2&&x===3.05)door(hall,x,1.25,2.71)
      else sash(hall,x,y,1.081,y>6?1.39:1.97)
    }
    hall.box(x,6.13,.13,1.42,.162,.42,cream)
  }
  for(const x of [.04,3.91])downpipe(hall,x,9.19)
  stack(hall,-1.37,11.65,-3.41,4,brick)
  const obs=face(hall,2.26,-3.27)
  obs.box(0,11.61,-1.77,3.12,3.56,3.54,render)
  pitch(face(obs,0,-1.77,pi/2),0,13.39,0,3.54,3.12,1.41,slate,render)
  obs.box(0,13.38,.065,.57,.81,.097,oak)
  const eight=run(638.1,30.84,649.32,31.96)
  rearLights(shell(eight,8.44,9.94,2.31,brick),4,eight.w,[1.78,5.07,8.21])
  for(const y of [3.34,6.56,9.5])eight.box(0,y,.09,eight.w,.163,.24,trim)
  eight.box(0,10,.012,eight.w,.78,.363,brick)
  eight.box(0,10.44,.012,eight.w+.14,.118,.483,trim)
  for(let i=-2;i<=2;i++){
    const x=i*2.205
    for(const y of [1.88,5.05,8.09]){
      if(!i&&y<2)continue
      const h=y>7?1.51:1.93
      sash(eight,x,y,1.146,h)
      eight.box(x,y+h/2+.146,.084,1.57,.28,.143,'#9a4b35')
      eight.box(x,y+h/2+.141,.129,.191,.36,.117,trim)
    }
  }
  door(eight,0,1.32,2.71)
  eight.box(0,2.96,.411,2.14,.19,1.023,trim)
  for(const d of sides){
    eight.beam(d*.775,2.34,.161,d*.775,2.83,.719,.202,trim)
    eight.cyl(d*.775,2.716,.636,.145,.145,.193,trim,12,pi/2)
    stack(eight,d*4.83,12.13,-4.26,4,brick)
    downpipe(eight,d*5.39,9.43)
  }
  const east=face(eight,eight.w/2,-4.22,pi/2)
  for(const x of [-2.69,1.09])for(const y of [1.9,5.02,8])sash(east,x,y,1.09,1.61)
  railing(629.42,37.16,635.27,37.77,.74)
  railing(636.64,37.91,642.29,38.54,.8)
  railing(643.79,38.71,647.75,39.23,.8)
  wall(637.43,31.02,636.76,37.88,1.52)
  wall(647.75,39.23,648.58,31.89,2.06)
  wall(647.75,39.23,655.08,48.45,2.57,soot)
  wall(649.21,23.5,655.91,26.36,2.54,soot)
  wall(655.91,26.36,652.71,45.48,2.52,soot)
  surface(g,639.04,34.48,18.64,7.51,.103,.032,'#7f844b')
  for(const x of [636.3,643.42])surface(g,x,34.76,1.43,7.94,.103,.046,'#b9a27b')
  for(const [x,z,h] of [[632.57,34.13,5.89],[645.91,35.29,7.5],[651.3,33,6.12]])
    tree(g,...world(x,z),h)
  for(const x of [631.18,633.39,638.42,640.32,645.87]){
    const p=run(x-1,35.83+(x-631)*.104,x+1,36.04+(x-631)*.104)
    for(let i=-1;i<=1;i++)p.ball(i*.63,.71,-.56,.684,.94+.13*i,.712,'#4e5a2c')
  }
}

// HE 1046686 and 1369666, Oxford Heritage Walks III pp.34–35.
// William Bird's 1676 bridge carries the Warden's room over Queen's
// Lane. The lane is open below the round arch. Heights from EA DSM;
// the relieving courses and the barn's slit spacing are estimates.
function wardensBridge(){
  const f=run(...wykeham(-12.36,-20),...wykeham(-19.95,-20))
  passage(f,3.02,6.98,2.81,1.87,2.19,stone)
  pitch(f,0,6.98,-1.51,f.w,3.02,1.28,tile,stone)
  for(const s of [f,face(f,0,-3.02,pi)]){
    arch(s,0,1.87,3.01,2.39,.063,.102,shadow)
    s.box(0,4.196,.183,.324,.48,.178,ash)
    s.box(0,4.48,.091,f.w,.132,.211,ash)
    s.box(0,6.91,.073,f.w,.169,.259,shadow)
    sash(s,0,5.69,1.08,1.67)
    for(const k of sides)for(let i=0;i<6;i++)
      s.box(k*3.17,.12+i*.297,.024,i%2?.42:.67,.283,.086,i%2?shadow:ash)
  }
}
function barn(g){
  const f=run(...wykeham(-19.91,-20),647.29,69.82)
  const d=8.18,h=6.33
  const back=shell(f,d,h,4.11,soot,tile)
  for(const s of [f,back]){
    s.box(0,.251,.047,f.w,.746,.195,soot)
    s.box(0,.654,.069,f.w,.12,.243,shadow)
    s.box(0,6.231,.066,f.w,.263,.282,shadow)
    for(let j=0;j<36;j++)s.box((j-17.5)*f.w/36,6.053,.137,.186,.24,.302,soot)
  }
  for(const x of [-16.73,-10.12,-3.51,3.1,9.71,16.32]){
    f.box(x,4.52,.017,.252,1.05,.126,shadow)
    f.box(x,4.52,.092,.114,.84,.041,'#332e27')
  }
  const gate=face(f,13.17,0)
  gate.box(0,1.21,.106,2.61,2.87,.215,oak)
  gate.cyl(0,2.63,.129,1.304,1.304,.17,oak,24,0,pi/2)
  arch(gate,0,2.63,1.395,1.395,.141,.206,shadow)
  for(const k of sides){
    gate.box(k*1.395,1.28,.141,.196,2.74,.189,shadow)
    for(let i=0;i<7;i++){
      const x=k*(i+.5)*.181,y=2.63+Math.sqrt(1.705-x*x)
      gate.box(x,y/2,.218,.168,y,.048,i%2?'#50392b':'#564033')
    }
    for(const y of [.49,2.25])gate.box(k*.816,y,.25,1.17,.087,.048,iron)
  }
  for(const x of [-14.7,-10.84,-5.68,5.51,10.67,15.42]){
    opening(back,x,4.68,1.42,1.51,2,0,ash)
    if(x===-10.84||x===10.67)door(back,x,1.48,2.58)
    else opening(back,x,1.91,1.19,1.25,2,0,ash)
  }
  // Covered projection at the garden steps.
  back.box(0,3.23,.792,4.83,6.54,1.71,soot)
  back.block(0,.792,4.83,1.71)
  const loft=face(back,0,1.647)
  loft.box(0,4.685,.041,4.84,3.63,.191,'#58473b')
  pitch(face(loft,0,-1.95,pi/2),0,6.5,0,3.9,4.83,2.73,tile,soot)
  sash(loft,0,4.68,1.26,1.94)
  door(loft,0,1.94,2.61)
  surface(g,666.89,85.32,39.4,10.93,.091,.028,'#bba78a')
  wall(647.33,92.07,688.23,88.23,2.53,soot)
  wall(686.98,82.03,693.14,110.54,3.27,soot)
  wall(693.14,110.54,714.52,115.7,3.27,soot)
  wall(648.02,95.71,663.32,94.04,2.33,soot)
  wall(663.32,94.04,663.62,107.89,2.38,soot)
  surface(g,677.19,99.14,23.41,18.71,-.083,.036,'#788045')
  for(const [a,b,y] of [[666.83,95.3,5.17],[684.79,92.54,6.54],[686.21,103.46,7.36]])
    tree(g,...world(a,b),y)
}
// OS kerb lines follow both doglegs. Narrow flags below the cloister
// and barn leave the middle open to carts. Lamp positions inferred.
function footways(g){
  for(const [a,b,w] of [
    [[629.5,37.94],[647.34,40.08],1.68],
    [[647.34,40.08],[653.96,48.47],1.62],
    [[631.61,44.76],[646.19,46.43],1.83],
    [[647.93,47.31],[648.28,69.21],1.45],
    [[653.96,48.47],[651.75,65.29],1.48],
    [[651.75,65.29],wykeham(-5.01,-26),1.23],
    [[648.28,69.21],wykeham(-19.91,-20.62),1.21],
    [wykeham(-12.36,-20.62),wykeham(-5.01,-20.62),1.21],
    [[689.07,76.51],[688.62,80.21],.97],
    [[688.62,80.21],[694.01,109.82],1.31],
    [[694.04,77.29],[693.67,80.03],.98],
    [[693.67,80.03],[700.88,104.74],1.21]
  ])flags(g,a,b,w)
  for(const p of [[635.27,44.41],[652.13,56.16],[670.43,72.34],[693.87,71.93],[691.16,90.52]])lamp(p)
}

export function newCollegeLane(g){
  footways(g)
  school(g)
  savilianHouses(g)
  wardensBridge()
  barn(g)
}
