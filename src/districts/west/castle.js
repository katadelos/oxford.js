import {site} from '../../core/site.js'
import * as T from 'three'
import {face,arch,sash,door,pitch,stack,oak} from '../central/highSouthStone.js'

// A four metre repeat. Vary the bed heights and offsets independently for
// rubble, dressed limestone and the small brickwork along the mill stream.
const fabrics=new Map()
// Mortar, highlights and grain repeat for every tint of a bond. Leave
// the body of each stone transparent for the colour underneath.
export function masonry(s,x,y,z,w,h,d,col,a=0,style='rubble'){
  if(!fabrics.has(style)){
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=512
    const g=canvas.getContext('2d')
    let seed=327
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    g.fillStyle=style==='brick'?'#c7b099':'#756e61'
    g.fillRect(0,0,512,512)
    const n=style==='brick'?48:style==='ashlar'?12:21
    for(let j=0;j<n;j++){
      const unit=512/n
      for(let u=-(j%2)*unit;u<512;){
        const width=unit*(style==='rubble'?.87+rnd()*2.1:style==='brick'?2.65:2.17)
        g.clearRect(u,j*unit,width-1.4,unit-1.3)
        g.fillStyle=rnd()<.5?'#261a0c':'#faf1dc'
        g.globalAlpha=rnd()*.17
        g.fillRect(u,j*unit,width-1.4,unit-1.3)
        g.globalAlpha=1
        g.fillStyle='rgba(255,248,228,.24)'
        g.fillRect(u,j*unit,width-1.4,1)
        u+=width
      }
    }
    for(let i=0;i<26000;i++){
      g.fillStyle=i%2?'#34270918':'#fffde717'
      g.fillRect(rnd()*512,rnd()*512,1+rnd()*2,1)
    }
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.anisotropy=4
    const material=new T.MeshLambertMaterial({map})
    material.defines={MASONRY:1}
    fabrics.set(style,material)
  }
  s.box(x,y,z,w,h,d,{fabric:fabrics.get(style),tint:col},a)
}

export function castle(){
  // Oxfordshire History Centre POX0582104, 1876 town plan, registered
  // against St George's, the Debtors' Tower and the south Round Tower.
  // The later 25-inch map masks the prison. Use the c.1907 appearance
  // (AHC/10019 Oxford Castle, fig.A5.1). Yard divisions and work rooms
  // retain the town-plan arrangement where later evidence is missing.
  // Paint, gate lettering, outbuilding heights and door details inferred.
  const ashlar='#cbbb9e',rubble='#ae9e84',pale='#dacdb3',slate='#57595e',iron='#303035',dark='#373332'
  const sides=[-1,1],pi=Math.PI
  function plan(x,z,a=0){return site(0,0,x,z,-a)}
  function line(x,z,X,Z){
    const s=plan((x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x))
    s.w=Math.hypot(X-x,Z-z)
    return s
  }
  function body(s,w,d,h,col=rubble){
    masonry(s,0,h/2-1.32,0,w,h+2.64,d,col)
    s.block(0,0,w,d)
  }
  function light(f,x,y,w,h){
    f.box(x,y,.047,w+.31,h+.31,.179,ashlar)
    f.box(x,y,.147,w,h,.098,{glass:dark})
    f.box(x,y-h/2-.08,.149,w+.46,.16,.34,pale)
    for(let i=-1;i<=1;i++)f.box(x+i*w*.25,y,.217,.052,h,.051,iron)
    f.box(x,y+.11,.221,w,.054,.053,iron)
  }
  function slit(f,x,y){
    f.box(x,y,.052,.121,.96,.089,dark)
    f.box(x,y+.163,.052,.56,.137,.089,dark)
  }
  function cornice(f,w,h){
    f.box(0,h-.12,.08,w+.24,.23,.44,ashlar)
    f.box(0,h,.08,w+.32,.146,.58,pale)
  }
  function turret(f,x,z,h,w){
    f.box(x,h/2,z,w,h,w,ashlar)
    f.box(x,h-1.1,z,w+.35,.31,w+.35,pale)
    f.box(x,h-.48,z,w+.41,.96,w+.41,rubble)
    f.box(x,h,z,w+.53,.159,w+.53,ashlar)
    for(const k of sides)for(const j of sides)f.box(x+k*w*.33,h-1.43,z+j*w*.53,.24,.71,.46,ashlar)
  }
  // NHLE 1369490. Four offsets, square lights, rounded slit surrounds,
  // continuous rampart and the stair in the south-east corner. EA 1 m
  // surface gives 23–24 m above the mill stream bank.
  const tower=plan(-63.35,366.44,.399)
  for(let j=0;j<4;j++){
    const size=11.05-.37*j,y=5.43*j
    masonry(tower,0,y+2.715-(j?0:1.3),0,size,j?5.43:8.03,size,['#948672','#a3957d','#aa9b82','#b1a188'][j])
    for(let side=0;side<4;side++){
      const a=face(tower,0,0,side*pi/2),f=face(a,0,size/2)
      for(let k=0;k<11;k++){
        f.box(size/2-.28,y+.25+.493*k,0,k%2?.61:.84,.46,.168,ashlar)
        const u=((k*17+side*9+j*5)%23-11)*.36
        f.box(u,y+.33+k*.46,0,.62,.26,.025,k%2?'#9b8e79':'#b1a28b')
      }
      if(j>0&&side!==0&&(side!==1||j===3)){
        light(f,0,y+2.3,1.06,1.61)
        f.box(0,y+2.3,.251,.16,1.8,.14,ashlar)
      }
      if(j!==3)continue
      f.box(0,22.74,-.36,size,2.09,.77,rubble)
      f.box(0,23.81,-.34,size+.23,.21,1.04,ashlar)
      f.box(0,21.72,-.04,size+.12,.142,.35,ashlar)
      for(const x of [-3.09,0,3.09]){
        f.box(x,22.38,.073,1.48,1.16,.13,'#8b7c69')
        f.cyl(x,22.96,.075,.74,.74,.13,'#8b7c69',16,0,pi/2)
        arch(f,x,22.96,.79,.773,.149,.161,ashlar)
        slit(face(f,0,.149),x,22.71)
      }
    }
  }
  tower.block(0,0,11.05,11.05)
  // Oxford History, City Wall, Castle, c.1905: Empress Maud's doorway
  // in the projecting corner stair, seen from the south of D wing.
  const stair=face(tower,4.87,4.91,.77)
  masonry(stair,0,11.86,0,3.08,27.29,3.23,'#94856e')
  stair.block(0,0,3.08,3.23)
  stair.box(0,22.46,0,3.34,.23,3.49,ashlar)
  stair.box(0,25.57,0,3.29,.161,3.44,ashlar)
  stair.box(0,9.15,1.65,1.18,2.01,.15,dark)
  stair.box(0,8.08,1.77,1.73,.18,.47,ashlar)
  for(const k of sides){
    stair.box(k*.71,9.15,1.65,.232,2.19,.27,ashlar)
    stair.box(k*1.12,8.81,1.68,.63,1.48,.13,'#78634a')
    for(let i=0;i<6;i++)stair.box(k*1.12,8.19+i*.24,1.77,.65,.053,.11,'#53473c')
  }
  // D wing, eleven blind arcades and barred lunettes. The top of
  // the Debtors' Tower rises 15 m above the northern yard.
  const dwing=line(-59.65,365.1,-27.24,356.48)
  body(dwing,dwing.w,9.13,9.86)
  pitch(dwing,0,9.34,0,dwing.w,9.11,1.48,slate,rubble)
  for(const k of sides){
    const f=face(dwing,0,k*4.57,k>0?0:pi)
    for(const y of [3,4.6,6.86,9.85])cornice(f,dwing.w,y)
    for(let i=-5;i<=5;i++){
      const u=i*2.812
      light(f,u,6.86,1.07,1.6)
      f.box(u,1.15,.04,1.72,3.87,.11,'#92856f')
      f.cyl(u,3,.11,.87,.87,.158,dark,16,0,pi/2)
      f.box(u,2.55,.17,1.79,.91,.113,'#92856f')
      arch(f,u,3,.96,.97,.157,.207,pale)
      for(let j=-2;j<=2;j++)f.box(u+j*.25,3.33,.216,.054,.705,.061,iron)
    }
  }
  const debt=plan(-27.24,356.48)
  debt.cyl(0,6.23,0,4.46,4.55,17.62,rubble,24)
  debt.block(0,0,8.14,8.14)
  for(const y of [2.5,6.5,10.19,14.78])debt.cyl(0,y,0,4.69,4.69,.213,pale,24)
  for(let i=0;i<14;i++){
    const a=2*i*pi/14,f=face(face(debt,0,0,a),0,4.51)
    for(const y of [2.5,6.5,10.19,13.09])light(f,0,y,.83,y>9?.79:1.45)
    f.box(0,15.36,-.22,1.18,1.09,.75,ashlar)
    f.box(0,15.97,-.22,1.34,.17,.86,pale)
  }
  // NHLE 1369492, Earth L21 215:12 and 28:17. The long A wing
  // (1848–56) has 22 cell bays over a semi-basement. Omit the hotel
  // rooflights, glazed bridges and modern external stairs.
  const cells=plan(1.89,375.8,-.578)
  body(cells,53.85,14.64,13.16)
  pitch(cells,0,13.16,0,53.85,14.64,3.52,slate,rubble)
  for(const k of sides){
    const f=face(cells,0,k*7.32,k>0?0:pi)
    for(const y of [1.64,4.89,8.14,11.39,13.12])cornice(f,53.78,y)
    for(let i=0;i<22;i++){
      const x=(i-10.5)*2.39
      for(const y of [1.22,4.37,7.62,10.87]){
        light(f,x,y,.92,.66)
        arch(f,x,y+.31,.58,.24,.169,.152,pale)
      }
      if(i%5===0)f.cyl(x-1.16,6.13,.263,.061,.075,14.41,iron,7)
    }
    const end=face(cells,k*26.93,0,k*pi/2)
    for(const y of [2.36,6.7,11.01])for(const j of [-1,0,1])light(end,j*1.39,y,1.04,2.71)
    arch(end,0,12.54,2.19,1.25,.173,.25,ashlar)
    for(const t of sides)end.beam(7.37*t,13.11,.165,0,16.71,.165,.232,pale)
  }
  const chapel=plan(3.77,364.83,-.578)
  body(chapel,10.49,12.76,13.66)
  pitch(chapel,0,13.31,0,10.51,12.79,1.58,slate,rubble)
  for(const k of sides){
    const f=face(chapel,k*5.23,0,k*pi/2)
    for(let j=0;j<4;j++)light(f,(j-1.5)*2.44,10.83,1.31,3.42)
    for(let j=-7;j<=7;j++)f.box(j*.814,12.94,.217,.27,.76,.483,ashlar)
    cornice(f,12.79,13.66)
    for(const t of sides)turret(chapel,k*5.03,t*5.83,t===1?18.72:15.16,1.68)
  }
  // The earlier tower was closed in the mid C19. The Victorian gate
  // moved into the angled wing to its east (POX0582104, Deputy Governor).
  function administration(x,z,X,Z,n){
    const a=line(x,z,X,Z)
    body(a,a.w,6.27,7.89)
    const f=face(a,0,-3.14,pi)
    for(const y of [3.44,4.89,7.89])cornice(f,a.w,y)
    for(let j=0;j<n;j++)for(const y of [2.33,5.76])sash(f,((j+.5)/n-.5)*a.w,y,1.19,1.72,2)
    a.box(0,7.93,0,a.w-.14,.152,5.85,slate)
    for(const k of sides)a.box(0,8.18,k*3,.31+a.w,.54,.46,ashlar)
  }
  administration(-6.82,347.19,4.01,354.58,3)
  administration(11.41,358.13,16.99,361.81,2)
  const old=plan(8,355.43,-.578)
  body(old,8.16,6.31,10.89)
  const g=face(old,0,-3.17,pi)
  for(const k of sides){
    g.box(k*3.76,4.7,.43,.97,11.53,.97,ashlar)
    for(const y of [1.56,4.11,9.47,10.64])g.box(k*3.76,y,.42,1.21,.185,1.39,pale)
    sash(g,k*1.32,2.29,1.44,1.83,2)
    slit(g,k*1.78,8.72)
    turret(old,k*3.81,-3.06,11.34,.85)
  }
  sash(g,0,6.15,1.51,2.27,2)
  cornice(g,8.18,10.81)
  for(let i=-4;i<=4;i++)g.box(i*.788,9.72,.29,.41,.83,.66,ashlar)
  const gate=plan(21.68,362.22,-.166)
  body(gate,10.43,7.71,8.11)
  const front=face(gate,0,-3.86,pi)
  front.box(0,2.04,.146,4.08,4.21,.24,oak)
  front.cyl(0,4.13,.143,2.04,2.04,.211,oak,24,0,pi/2)
  for(const k of sides){
    front.box(k*2.24,1.58,.143,.49,5.07,.73,ashlar)
    front.box(k*2.24,4.12,.211,.67,.26,.84,pale)
    front.box(k*4.51,3.68,.188,.88,8.91,.84,ashlar)
    for(const y of [.72,3.51])front.box(k,y,.35,1.86,.17,.139,iron)
    for(let i=0;i<7;i++){
      const x=(i+.5)*.284,h=4.11+1.61*Math.sqrt(1-(x/2.01)**2)
      front.box(x*k,h/2-.31,.292,.264,h+.62,.093,i%2?'#4a3728':'#533c2c')
    }
    front.box(k*.31,1.53,.394,.18,.33,.08,'#a28456')
  }
  for(const r of [2.26,2.59])arch(front,0,4.11,r,r*.86,.36,.28,pale)
  for(let i=-3;i<=3;i++)front.box(i*1.47,8.55,-.231,.86,.93,.69,ashlar)
  cornice(front,10.41,8.1)
  front.sign('H.M. PRISON',0,6.94,.246,4.17,.69,'#453e36','#f4e6c9')
  // C wing and Round Tower, flat coping and cross lights as photographed
  // from Paradise Street in 1907 (Rhodes 1999, p.80 via AHC/10019, p.82).
  const cwing=line(5.71,386.15,-2.48,419.79)
  body(cwing,cwing.w,9.29,11.82)
  cwing.box(0,11.85,0,cwing.w,.157,9,slate)
  for(const k of sides){
    const f=face(cwing,0,k*4.64,k===1?0:pi)
    for(const y of [3.19,7.04,11.87])cornice(f,cwing.w,y)
    for(let j=-4;j<=4;j++){
      f.box(3.27*j,8.24,.075,.379,6.91,.424,ashlar)
      f.box(3.27*j,8.84,.147,.491,.24,.532,pale)
    }
    for(let i=0;i<8;i++){
      const x=(i-3.5)*3.27
      for(const y of [3.73,7.66])light(f,x,y,1.25,.77)
      arch(f,x,7.94,.76,.59,.17,.21,ashlar)
      slit(f,x,10.08)
    }
    door(f,1.63,1.15,2.33)
    for(let j=0;j<3;j++)f.box(1.63,.08-j*.15,.49+j*.371,1.78,.226,.46,ashlar)
  }
  const round=plan(-2.48,419.79)
  round.cyl(0,4.85,0,4.79,5.19,14.63,rubble,30)
  round.cyl(0,1.09,0,5.14,6.33,6.67,'#968974',30)
  round.block(0,0,9.92,9.92)
  for(const y of [4.47,7.1,12.22])round.cyl(0,y,0,5.19,5.18,.218,ashlar,30)
  for(let i=-3;i<=3;i++){
    const a=face(face(round,0,0,.47*i-.22),0,4.97)
    for(const y of [5.04,7.67])light(a,0,y,1.24,.761)
    slit(a,0,10.54)
  }
  function house(x,z,X,Z,d,h,r,n,style='house'){
    const p=line(x,z,X,Z),w=p.w
    body(p,w,d,h,style==='police'?'#a99172':rubble)
    pitch(p,0,h,0,w,d,r,slate,ashlar)
    for(const k of sides){
      const f=face(p,0,k*d/2,k>0?0:pi)
      cornice(f,w,h)
      for(let i=0;i<n;i++){
        const u=w*((i+.5)/n-.5)
        for(let y=h-1.56;y>1;y-=3.34){
          if(i===1&&y<3.23&&style!=='wing')door(f,u,1.07,2.47)
          else if(style==='wing')light(f,u,y,1.17,.88)
          else sash(f,u,y,1.19,1.64,2)
        }
      }
      const end=face(p,k*w/2,0,k*pi/2)
      for(const j of sides)light(end,j*d*.189,h-1.51,1.02,1.33)
      if(h>6.2&&style!=='wing')stack(p,k*(w/2-.87),h+r-.21,0,3,'#8b765e')
    }
    return p
  }
  // Ferrey's 1848 Governor's House, stables, and former police cells
  // on New Road. Later extensions across the garden have been excluded.
  const villa=house(-12.11,333.44,.88,342,8.36,9.52,2.15,4)
  for(const k of sides){
    turret(villa,7.36,k*3.96,10.47,1.33)
    for(let i=-6;i<=6;i++)villa.box(i*1.21,9.88,k*4.06,.63,.73,.54,ashlar)
  }
  const bay=face(villa,4.72,-5.41)
  body(bay,5.18,3.02,10.34)
  const win=face(bay,0,-1.54,pi)
  for(const y of [1.91,5.39,8.53])for(const k of sides)sash(win,k*.981,y,1.12,1.79)
  for(const k of sides)turret(bay,k*2.44,-1.42,11.21,.89)
  house(9.21,296.93,4.58,306.26,7.27,4.69,1.38,3,'police')
  house(27.57,307.58,22.47,316.66,7.33,4.69,1.38,3,'police')
  house(11.47,303.37,23.52,310.17,2.69,4.73,1.14,4,'wing')
  // The New Road postcard (OCC, c.1910) shows a continuous battlement
  // masking the low roof. Keep the lodge separate from the high gate.
  const screen=line(5.91,292.98,31.44,306.46)
  body(screen,screen.w,.58,4.96)
  cornice(screen,screen.w,5.02)
  for(let j=-9;j<=9;j++)screen.box(j*1.493,5.4,0,.812,.74,.59,ashlar)
  for(const k of sides)turret(screen,k*screen.w/2,0,6.39,.85)
  const roadside=face(screen,0,-.31,pi)
  for(let j=-1;j<=1;j++){
    const x=j*8.24
    roadside.box(x,2.31,.088,1.51,2.34,.12,dark)
    roadside.cyl(x,3.49,.084,.76,.76,.121,dark,14,0,pi/2)
    arch(roadside,x,3.46,.85,.89,.18,.17,pale)
    for(let i=-2;i<=2;i++)roadside.box(x+i*.252,2.46,.209,.054,2.72,.054,iron)
  }
  // Women's wing and its radial airing yards. The west ranges include
  // workshops around the tread-wheel, the store and the crank yard.
  house(26.66,366.38,41.61,376.09,7.68,6.89,2.07,5)
  house(29.61,387.23,45.23,397.34,7.86,7.63,2.12,6,'wing')
  house(55.76,391.52,46.27,407.73,5.12,6.68,1.65,6,'wing')
  house(46.27,407.73,37.29,413.38,5.11,6.68,1.65,4,'wing')
  house(-53.76,375.61,-48.67,381.08,6.45,4.67,1.49,2,'wing')
  house(-41.29,380.03,-35.82,385.39,7.54,6.25,1.94,3,'wing')
  house(-28.61,381.19,-19.18,389.77,8.54,6.67,2.33,4,'wing')
  house(-24.96,396.79,-17.24,403.68,7.73,6.57,2.47,4,'wing')
  house(-41.81,366.41,-31.17,376.37,4.73,3.86,1.57,4,'wing')
  // The militia hall, lodge and police premises lie in tidmarsh.js.
  function wall(points,h=5.38){
    for(let i=1;i<points.length;i++){
      const p=line(...points[i-1],...points[i])
      body(p,p.w+.25,.67,h)
      p.box(0,h,0,p.w+.39,.27,.91,ashlar)
      p.box(0,h+.18,0,p.w+.38,.13,.74,pale)
      const n=Math.ceil(p.w/6.21)
      for(let j=0;j<n;j++){
        const x=p.w*(j/n-.5)
        p.box(x,h/2-.99,0,.79,h+1.98,.98,rubble)
        p.box(x,h-.26,0,.91,.26,1.15,ashlar)
      }
    }
  }
  wall([[-65.83,371.04],[-51.94,386.42],[-38.66,400.12],[-21.17,417.91],[-7.89,431.67],[2.14,437.71],[16.54,437.78],[27.59,433.91],[41.7,426.31],[54.93,412.77],[62.19,399.58],[64.25,392.36],[44.04,378.57],[39.46,374.43]])
  wall([[-69.71,361.99],[-60.42,346.16],[-46,343.53],[-20.19,338.09],[-9.24,344.27]])
  wall([[-61.1,331.46],[-52.8,336.12],[-32.2,339.45],[-24.21,335.76]],1.78)
  wall([[-64.06,336.11],[-72.72,341.89]],2.16)
  wall([[-60.51,342.16],[-25.63,335.58],[-13.32,327.51],[-3.01,313.16],[3.44,296.11],[6.17,290.56]],1.44)
  wall([[-33.34,341.16],[-31.89,352.88]],3.54)
  wall([[-17.52,340.29],[-24.78,353.47],[-31.73,363.14],[-25.84,375.71],[-43.36,392.11]],3.23)
  wall([[-60.38,369.61],[-40.73,374.79],[-32.66,382.12]],2.82)
  wall([[-34.61,403.53],[-8.16,381.77],[1.81,386.79]],3.54)
  wall([[-16.13,403.62],[-6.67,416.59]],3.26)
  wall([[7.91,402.21],[18.11,405.58],[31.07,383.24],[37.54,373.37]],3.16)
  wall([[22.21,398.76],[36.35,412.76],[46.12,406.62]],3.31)
  const hub=plan(36.94,392.06)
  hub.cyl(0,2.65,0,2.94,2.94,7.65,rubble,16)
  hub.cyl(0,7.12,0,.1,3.15,1.39,slate,16)
  hub.block(0,0,5.73,5.73)
  const arc=[]
  for(let j=0;j<=5;j++){
    const r=-1.18+j*.294,x=36.94+14.64*Math.sin(r),z=392.06+14.64*Math.cos(r)
    arc.push([x,z])
    wall([[36.94,392.06],[x,z]],2.38)
  }
  wall(arc,2.37)
  wall([[-86.92,249.03],[-60.34,259.24],[-52.11,262.99]],1.36)
  wall([[-49.38,264.71],[-22.34,277.19],[5.54,291.25]],1.29)
}
