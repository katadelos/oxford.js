import {run,face,pitch,passage,wall,arch,opening,sash,stack,cream,stone,iron,brick,slate,pi,sides} from '../../architecture/range.js'
import {frontage} from '../george/georgeSE.js'
import {range,works,worksLight,terrace,loading} from './thomasFabric.js'
import {masonry} from '../../architecture/materials.js'

// Quinton's Victoria Works, no. 27. Use the shop windows and lettering
// photographed in 1906 (Taunt HT13787, Woolley fig 19) for the early works.
// The corner plot to Hollybush Row was only incorporated in 1925.
function cooper(){
  const f=run(-353.26,259.86,-371.78,261.06),red='#a7432d'
  const {w}=f
  passage(f,13.74,14.79,1.84,2.86,.65,red)
  for(const k of sides){
    masonry(f,k*5.56,9.32,-.023,7.33,10.87,.12,red,0,'brick')
    const x=k*5.79
    frontage(f,[x-3.03,0],[x+3.03,0]).shop(k<0?'GROCERIES   &   PROVISIONS':'JAMS   JELLIES   PRESERVES','grocer','#42332a',-k*1.67)
    for(const z of [.41,1.3,2.19]){
      f.box(k*1.89,1.42,-z,.09,2.86,.089,iron)
      for(let j=0;j<8;j++)f.box(k*1.88,1.37,-z+j*.102,.044,2.72,.031,iron)
    }
    for(const j of [0,1,2])f.box(k*1.88,.18+j*1.16,-.99,.09,.092,2.94,iron)
    for(const u of [2.22,8.93]){
      for(let j=0;j<10;j++)f.box(k*u,j*.4+.12,.147,.88,.35,.48,cream)
      for(let j=0;j<8;j++)f.box(k*u,j*.414+11.52,.143,.98,.357,.4,cream)
      f.box(k*u,9.2,.083,.41,10.64,.27,red)
      f.box(k*u,15.05,.134,.81,.87,.57,stone)
      f.cyl(k*u,15.74,.134,.04,.426,.51,cream,4,0,0,pi/4)
    }
    arch(f,x,9.46,3.13,.73,.214,.192)
    for(let i=-1;i<=1;i++)f.box(x+i*1.94,10.3-Math.abs(i)*.18,.222,.26,.45,.33,cream)
    // Low segmental parapets conceal the roof behind the two side bays.
    for(let i=-10;i<=10;i++){
      const r=.97-.0093*i*i
      f.box(x+.294*i,14.86+r/2,.022,.306,r+.12,.49,red)
      f.box(x+.294*i,14.94+r,.028,.33,.16,.62,cream,0,-i*.062)
    }
    const side=face(f,k*w/2,-6.87,k*pi/2)
    for(let i=-2;i<=2;i++)for(const y of [2.09,5.43,8.74,12.81])worksLight(side,2.58*i,y,1.44,2.21)
  }
  for(const y of [3.79,6.83,10.95,11.24,14.42,14.81])f.box(0,y,.14,w+.36,.19,.46,cream)
  for(let j=-1;j<=1;j++){
    const x=5.76*j
    for(const y of [5.29,8.53,12.83]){
      const a=j?5.08:3.01
      opening(f,x,y,a,2.31,j?3:2,1)
      for(const k of sides)f.box(x+k*(a/2+.122),y,.188,.234,2.76,.298,cream)
      if(j)for(const k of sides)f.box(x+k*.854,y,.216,.23,2.42,.27,cream)
    }
    if(!j)arch(f,0,9.45,1.69,.79,.217,.197)
    for(const k of sides)for(let i=-2;i<=2;i++){
      const u=x+k*(j?2.98:1.76)+i*.078
      f.ball(u,7.48+.033*i*i,.28,.106,.127,.118,'#d59342')
    }
  }
  f.box(0,14.97,-6.81,w,.3,13.93,slate)
  for(const [r,c] of [[1.49,cream],[1.29,red],[.644,cream],[.41,iron]])
    f.cyl(0,14.92,.28-r*.1,r,r,.38,c,32,0,pi/2)
  f.sign('F R A N K    C O O P E R',0,10.7,.436,14.42,.976,'#723727',cream)
  f.sign('O X F O R D     M A R M A L A D E',0,6.99,.427,16.04,.918,'#733829',cream)
  const rear=face(f,0,-13.74,pi)
  for(let i=-3;i<=3;i++)for(const y of [5.42,8.76,12.92])worksLight(rear,i*2.45,y,1.56,2.19)
  // Boiling room and boiler house behind the bottling and cutting rooms.
  works(-344.8,282.86,-370,284.42,7.61,5.41,6,brick,true)
  works(-344,276.4,-352.29,276.96,6.37,4.79,2)
  f.cyl(3.1,10.83,-19.6,.66,1.1,22.83,'#8f4835',16)
  f.block(3.1,-19.6,2.21,2.21)
  for(const y of [20.78,21.93,22.28])f.cyl(3.1,y,-19.6,.83,.83,.21,'#563c32',16)
  wall(-352.8,259.99,-342.44,259.37,1.98,brick)
  wall(-342.44,259.37,-339.6,284.41,1.98,brick)
}

// Moore's two ranges around Cobb's Castle Hotel. The eight gables, two
// projecting polygonal bays, curved hotel cap and rear wings follow the
// surviving fabric (Earth, from the north; EA 1 m survey). Occupiers after
// Oxford Heritage Walks IV p 32. Unidentified windows have no trade names.
function moore(f,n,west){
  const w=f.w/n,red=west?'#934731':'#894630',tile='#824434'
  const back=range(f,10.46,10.63,3.97,red,tile,n)
  for(let i=0;i<n;i++){
    const x=w*(i+.5-n/2),oriel=west?i===2:i===1
    const chemist=!west&&i===0,fruit=west&&(i===1||i===2)
    const g=face(f,x,0)
    for(const y of [3.74,4.39,6.41,7.58,9.76,10.28])g.box(0,y,.05,w,.173,.219,stone)
    for(const k of sides){
      g.beam(k*(w/2+.02),10.63,.18,0,14.74,.18,.224,stone)
      g.box(k*(w/2-.151),7.17,.049,.26,6.88,.26,red)
    }
    if(oriel){
      for(const [u,z,yaw,width] of [[0,1.14,0,2.43],[-1.78,.56,-pi/4,1.64],[1.78,.56,pi/4,1.64]]){
        const b=face(g,u,z,yaw)
        b.box(0,6.99,-.24,width,6.78,.51,red)
        for(const y of [5.42,8.66])opening(b,0,y,width-.33,1.93,2)
        for(const y of [3.74,4.39,6.41,7.58,9.76,10.28])b.box(0,y,.083,width+.063,.154,.29,cream)
      }
      g.cyl(0,12.21,-1.27,.04,2.81,3.93,tile,8,0,0,pi/8)
    }else{
      for(const y of [5.43,8.69])opening(g,0,y,w*.654,2.01,4)
      const inset=face(g,0,.08)
      opening(inset,0,11.51,1.93,1.41,3)
      g.cyl(0,13.15,.109,.32,.32,.172,stone,12,0,pi/2)
    }
    const shop=frontage(g,[-w/2+.07,0],[w/2-.07,0])
    shop.shop(chemist?'G. WALKLETT  •  CHEMIST':fruit?(i===1?'JOSEPH WHITE':'& SON'):'',chemist?'clock':fruit?'baker':i%2?'cloth':'hardware',
      chemist?'#4a3024':fruit?'#2d4738':i%2?'#513731':'#343d44',i%2?1.28:-1.28)
    if(chemist){
      g.sign('POST  OFFICE',0,3.81,.49,3.46,.416,'#842f23',cream)
      g.cyl(-2.12,.781,2.21,.39,.39,1.56,'#a0261b',16)
      for(const y of [.18,1.4,1.56])g.cyl(-2.12,y,2.21,.453,.453,.116,y<1?iron:'#ac281b',16)
      g.box(-2.12,1.24,2.59,.354,.108,.08,iron)
      g.block(-2.12,2.21,.8,.8,false)
    }
    if(west&&i===2)g.sign('VICTORIA  BUILDINGS',0,7.04,1.212,3.68,.67,cream,iron)
    for(const y of [2,5.32,8.73])for(const k of sides)sash(back,-x+k*1.33,y,1.44,1.97,2)
    if(i%2===1)stack(g,w*.38,13.42,-6.23,4,brick)
  }
}
function hotel(){
  const f=run(-389.63,262.13,-401.64,262.87)
  range(f,10.31,10.08,3.24,'#995039','#754538')
  const turret=face(f,3.88,-.27)
  turret.cyl(0,6.92,0,2.01,2.01,7.32,brick,8,0,0,pi/8)
  for(const y of [3.56,6.83,10.47])turret.cyl(0,y,0,2.19,2.19,.28,cream,8,0,0,pi/8)
  turret.cyl(0,11.47,0,1.58,2.47,1.83,slate,8,0,0,pi/8)
  turret.cyl(0,13.72,0,.43,1.63,2.79,slate,8,0,0,pi/8)
  turret.cyl(0,15.18,0,.74,.74,.24,iron,8)
  turret.cyl(0,15.91,0,.039,.093,1.68,iron)
  for(const y of [5.32,8.57]){
    for(const x of [-4.18,-1.31,1.16])opening(f,x,y,x< -2?2.32:1.58,2.12,2)
    for(const k of [-1,0,1])opening(face(face(turret,0,0,k*pi/4),0,1.86),0,y,1.21,2.07,2)
  }
  frontage(f,[-5.94,0],[5.94,0]).shop('THE   CASTLE   HOTEL','grocer','#42332a',-.7)
  stack(f,-4.97,13.43,-5.19,5,brick)
  works(-400.44,273.04,-399.68,292.16,6.98,6.82,5)
}

// Tollit's 1885 Eagle tower (CEDBP 1020 OS, Woolley fig 10): different
// heights each side of the round-headed hoist, oculus and parapet. The
// siting within the earlier Eagle/Weaving complex is approximate.
function eagle(){
  const gate=run(-278.81,252,-287.56,252.47)
  for(const k of sides){
    const x=3.67*k
    gate.box(x,1.68,0,.84,3.91,.88,brick)
    gate.block(x,0,.88,.88)
    for(const y of [.28,3.31,3.74])gate.box(x,y,0,1.09,.194,1.1,stone)
    gate.cyl(x,4.27,0,.451,.29,.91,{gas:'#f9d393'},6)
    gate.cyl(x,4.89,0,.05,.56,.42,iron,6)
    for(let i=0;i<22;i++)gate.box(3.19*k,1.36,-i*.142,.047,2.73,.047,iron)
    for(const y of [.16,1.27,2.41])gate.box(3.19*k,y,-1.51,.083,.09,3.19,iron)
    gate.beam(0,5.14,0,k*1.26,5.71,0,.228,iron)
    for(let i=0;i<6;i++)gate.beam(k*(.37+i*.147),5.26+i*.075,0,k*(.71+i*.15),4.96+i*.072,0,.127,iron)
  }
  gate.ball(0,5.24,0,.34,.57,.32,iron)
  gate.ball(.18,5.72,0,.21,.23,.19,iron)
  arch(gate,0,3.36,3.69,1.29,.04,.196,iron)
  gate.sign('EAGLE   BREWERY',0,4.36,.19,5.46,.627,'#263933',cream)
  const t=run(-282.04,271,-290.67,271.47)
  range(t,20.7,15.84,1.83,'#975038')
  for(const y of [3.34,8.53,14.47,16.96])t.box(0,y,.081,8.95,.256,.48,cream)
  t.box(0,15.87,.02,8.67,2.07,.31,brick)
  for(const side of sides){
    t.box(side*3.94,8.27,.092,.56,17.02,.38,brick)
    t.cyl(side*3.94,17.44,.092,.32,.44,.97,stone,8)
    t.ball(side*3.94,18.03,.092,.274,.27,.27,cream)
  }
  for(const y of [2.01,5.83,10.98,15.64])worksLight(t,2.07,y,1.51,y>15?1.26:2.21)
  t.cyl(-1.49,6.25,.098,1.23,1.23,.26,cream,24,0,pi/2)
  t.cyl(-1.49,6.25,.25,.961,.961,.141,iron,24,0,pi/2)
  for(let i=0;i<4;i++)t.box(-1.49,6.25,.34,.051,1.93,.057,cream,0,i*pi/4)
  loading(t,-1.52,0,2.84,2.83)
  loading(t,-1.52,8.79,2.31,3.45)
  arch(t,-1.52,12.16,1.42,1.21,.19,.349)
  opening(t,-1.49,15.71,2.47,1.33,2)
  const side=face(t,-4.32,-10.38,-pi/2)
  for(let i=-2;i<=2;i++)for(const y of [2,5.66,9.88,13.61])worksLight(side,i*3.82,y,2.08,2.13)
  t.cyl(4.92,12.1,-16.71,.66,1.31,24.2,brick,12)
  t.cyl(4.92,24.03,-16.71,.88,.88,.48,'#693a2c',12)
  works(-292.04,265,-312.97,266.49,7.62,8.06,5)
  works(-299,294,-300.52,274.41,6.46,6.14,5)
  works(-291,293,-306.25,294.31,7.47,8.33,4)
  works(-280.57,268.92,-279.2,292.65,11.24,10.81,6,'#a35e43',true)
  works(-270.49,251.17,-267.66,291.97,14.13,10.42,9,'#934938',true)
  works(-256.1,250.33,-253.3,289.47,13.51,9.61,9,'#a45e41')
  works(-239.99,290.85,-265.87,292.36,8.84,5.31,6)
}

export function parkEndSouth(){
  cooper()
  moore(run(-371.8,261.08,-389.63,262.13),3,false)
  hotel()
  moore(run(-401.64,262.87,-434.34,265.11),5,true)
  for(const [x,z,d] of [[-426,275,13],[-416,274,19],[-410,273,17],[-387.8,273,18],[-379,272,19],[-370,272,11]])
    works(x,z,x+1.11,z+d,6.28,6.49,3)
  works(-425,296.81,-400.88,295.39,5.35,4.29,6)
  works(-402,302.28,-422.48,303.46,5.54,4.16,5)
  eagle()
  terrace(-287.65,252.58,-314.21,254.34,5,10.22,8.94,'#ac7955')
  works(-270.55,251.07,-278.7,251.68,15.46,7.41,2)
  works(-318,274.65,-308,273.55,7.4,4.57,3,'#8b523d')
  works(-303.9,286.71,-319.1,288.09,5.11,4.57,4)
  // Narrow cart shed and open court behind the Park End dwellings.
  works(-219.2,273.8,-222.6,262.4,5.17,4.17,3)
  works(-239.31,270,-230,267.51,8.18,5.25,2)
  const depository=works(-204.29,246.68,-232.46,248.76,12.91,10.24,7,'#9c5f46')
  depository.sign('SAUNDERS    •    FURNITURE   DEPOSITORY',0,6.83,.304,18.22,.684,'#522e26',cream)
  works(-200.74,246.38,-204.33,246.63,15.44,7.11,1)
  works(-186.91,245.47,-200.68,246.43,25.6,8.63,4,'#a56445')
  works(-190.66,275.64,-206.52,277.3,9.57,5.07,4)
  wall(-206.1,300.34,-237.76,308.32,1.52)
  wall(-237.76,308.32,-237.5,340.23,1.48)
  // Between the race and Lower Fisher Row.
  terrace(-161.87,271,-169.69,244.67,5,6.79,5.93,'#a67754')
  terrace(-147.63,302.73,-162.17,271.36,7,8.21,6.22,'#a76246')
  terrace(-137.92,318.41,-147.62,302.8,4,7.42,5.84,'#ae8760')
  works(-151.73,348.52,-155.84,342.6,7.4,4.23,2)
}
