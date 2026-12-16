import {placed} from '../../core/placement.js'
import {masonry} from '../west/castle.js'

// OS 25-inch plots, checked against the 1874 survey and 1897 photograph
// reproduced in Bidwells, 1–12 Magdalen Street (2025), figures 10 and 11.
// Court elevations and colours are inferred. No twentieth-century extensions.
export function redLion(lots){
  const brick='#98553f',brown='#936046',brickRed='#a3523b',cream='#d6c5a3',plaster='#ccc1ab',
    ash='#b79f7a',lead='#545459',tile='#844e3d',glass='#34434a',oak='#49372d',green='#254238',
    black='#292d2b',gold='#ead199',linen='#d7c7a4'
  const both=[-1,1]
  // The baseline is the outside face. Local -Z runs into the plot.
  function plot(x,z,X,Z,d,h,col,r,roof=lead,cross=false){
    const w=Math.hypot(X-x,Z-z),yaw=Math.atan2(z-Z,X-x)
    const a=(x+X)/2,b=(z+Z)/2
    const f=placed(lots.level(a,b),a,b,yaw,0)
    const {box:B,cyl}=f
    if(col===plaster)B(0,(h-.76)/2,-d/2,w,h+.76,d,col)
    else masonry(f,0,(h-.76)/2,-d/2,w,h+.76,d,col,0,col===ash?'ashlar':'brick')
    f.footprint(0,-d/2,w,d)
    f.obstacle(0,-d/2,w,d)
    const span=cross?w:d,length=cross?d:w,pitch=Math.atan2(r,span/2)
    for(const k of both){
      if(cross)f.gable(0,h,-d/2+k*(d/2-.115),.23,r,w,col,Math.PI/2)
      else f.gable(k*(w/2-.115),h,-d/2,.23,r,d,col)
      B(cross?k*w/4:0,h+r/2,cross?-d/2:-d/2+k*d/4,length+.24,.16,Math.hypot(r,span/2)+.24,roof,cross?Math.PI/2:0,0,k*pitch)
    }
    B(0,h+r,-d/2,length+.2,.17,.21,roof,cross?Math.PI/2:0)
    B(0,.24,.047,w,.53,.18,ash)
    B(0,h,.08,w+.12,.18,.27,black)
    function stack(u,v,y){
      B(u,y,v,1.04,2.45,.82,brick)
      B(u,y+1.1,v,1.26,.21,1,brown)
      for(const k of both)cyl(u+k*.27,y+1.52,v,.146,.182,.71,'#a55c40',8)
    }
    function sash(u,y,W,H,v=0,frame=cream,n=3){
      B(u,y,v+.06,W+.19,H+.19,.155,frame)
      B(u,y,v+.146,W,H,.075,glass)
      B(u,y,v+.21,W,.065,.065,frame)
      for(let j=1;j<n;j++)B(u+W*(j/n-.5),y,v+.2,.036,H,.052,frame)
      for(const k of both)B(u,y+k*H*.25,v+.198,W,.038,.058,frame)
      B(u,y-H/2-.13,v+.152,W+.41,.126,.352,cream)
    }
    function pitchTop(u,y,v,W,H,col){
      f.gable(u,y,v,.26,H,W,col,Math.PI/2)
      for(const k of both)B(u+k*W/4,y+H/2,v+.048,Math.hypot(W/2,H)+.12,.16,.32,col,0,-k*Math.atan2(H,W/2))
    }
    return {...f,w,h,d,B,sash,stack,pitchTop}
  }

  // Houses around the rounded corner, the courts opening off Friars Entry,
  // and the former theatre yard. The gaps between returns are deliberate.
  function house(x,z,X,Z,d,h,n,col,door=0,roof=lead){
    const rise=Math.min(d*.33,2.49)
    const f=plot(x,z,X,Z,d,h,col,rise,roof),{B,w,sash}=f
    const paint=col===brick?green:oak
    const bay=w/n
    for(let i=0;i<n;i++){
      const u=bay*(i+.5)-w/2
      if(i===door){
        B(u,1.29,.11,1.41,2.73,.23,cream)
        B(u,1.21,.23,1.16,2.42,.09,paint)
        B(u,2.21,.29,.95,.28,.07,glass)
        for(const k of both)for(const y of [.59,1.47])B(u+k*.232,y,.295,.395,.72,.044,brown)
        B(u,.11,.32,1.54,.23,.74,ash)
        B(u,2.69,.17,1.67,.15,.48,cream)
      }else sash(u,1.67,Math.min(bay-.74,1.32),1.47)
      if(h>5.1)sash(u,h>8?4.48:h-1.62,Math.min(bay-.76,1.21),1.45)
      if(h>8)sash(u,h-1.46,1.12,1.28)
      if(h>5.1)B(u,h-1.65,-d-.045,1.14,1.43,.14,glass)
    }
    if(h>5.1)f.stack(w/2-.69,-d/2,h+rise)
    f.cyl(-w/2+.12,h/2,.14,.059,.071,h,black,7)
    if(h>6.9)B(0,3.21,.064,w,.163,.24,cream)
    return f
  }
  house(100.91,56.12,101.72,63.67,7.28,7.18,3,brick,0)
  house(101.72,63.67,102.77,70.1,5.29,6.32,2,plaster,1,tile)
  house(102.77,70.1,104.67,79.28,3.42,6.33,3,brown,2)
  house(104.67,79.28,111.91,82.97,4.11,6.24,3,brown,1,tile)
  house(111.91,82.97,116.28,84.12,6.17,6.79,2,brickRed)
  house(116.28,84.12,127.66,84.14,6.71,8.15,4,plaster,1)
  house(127.66,84.14,138.94,79.1,6.67,6.63,4,brick,2,tile)
  house(138.94,79.1,144.08,75.98,4.86,5.73,2,plaster,1)
  house(144.08,75.98,153.81,71.87,6.87,6.49,4,brown,0)
  house(153.81,71.87,165.48,67.11,8.72,6.86,4,brickRed,2)
  house(165.48,67.11,172.92,63.63,7.11,5.83,3,brown,1,tile)
  // South frontage of Friars Entry. Keep the narrow passage between
  // the pairs of houses through to the yard behind Red Lion Square.
  house(113.06,54.69,107.62,55.17,5.92,6.14,2,brick)
  house(118.52,54.11,113.06,54.69,5.45,6.08,2,plaster,1,tile)
  house(123.74,53.77,118.52,54.11,5.39,6.13,2,brown)
  house(133.61,52.42,129.01,53.04,7.44,6.38,2,brick,1)
  house(141.45,51.76,133.61,52.42,5.31,6.7,3,plaster,1)
  house(146.95,51.24,141.45,51.76,6.23,6.19,2,brick)
  house(151.09,50.95,146.95,51.24,6.85,5.76,2,brown,1,tile)
  house(159.58,50.04,151.09,50.95,7.71,6.38,3,brick,1)
  house(165.36,49.32,159.58,50.04,6.58,5.88,2,plaster)
  house(175.72,45.88,165.36,49.32,6.2,6.14,4,brown,1)
  house(184.82,42.85,175.72,45.88,6.47,7.28,3,brick)
  house(109.85,66.49,110.31,75.44,4.61,4.42,3,brickRed,0,tile)
  house(125.84,72.11,123.61,58.94,3.89,5.31,4,brown,1)
  house(137.24,69.26,141.65,68.38,6.93,4.86,2,brick,1)
  house(141.65,68.38,147.72,66.41,4.11,4.27,2,brown,0,tile)
  house(163.11,77.79,171.98,73.82,8.34,6.25,3,brown,1)
  house(171.98,73.82,181.43,71.38,9.94,6.97,3,brick,1)
  house(173.75,61.7,184.75,59.34,8.52,5.45,4,brickRed,2)
  house(173.6,80.18,182.63,78.84,5.51,4.58,3,brown)

  function shop(f,n,paint,name,awning=false){
    const {w,B}=f,bay=w/n
    B(0,1.64,.133,w,3.59,.28,paint)
    for(let i=0;i<n;i++){
      const u=(i+.5)*bay-w/2
      if(i===Math.floor(n/2)){
        B(u,1.58,.282,bay-.26,3.19,.05,'#232225')
        for(const k of both){
          B(u+k*.6,1.61,.35,1.16,3.05,.12,oak)
          B(u+k*.6,1.87,.44,.88,1.99,.11,glass)
          B(u+k*.6,.49,.44,.91,.56,.13,paint)
          B(u+k*.17,1.15,.56,.047,.32,.07,gold)
        }
      }else{
        B(u,1.95,.29,bay-.24,2.48,.12,glass)
        for(const y of [.82,1.45,2.14]){
          B(u,y,.38,bay-.28,.068,.17,oak)
          for(let j=0;j<5;j++){
            const p=u+(j-2)*(bay-.43)/5
            B(p,y+.152,.407,(bay-.58)/5,.246,.13,[cream,brown,'#627065','#ac8070'][(i+j+Math.round(y))%4])
            B(p,y+.152,.491,.071,.241,.025,linen)
          }
        }
        B(u,1.97,.54,.053,2.52,.073,paint)
      }
      B(u-bay/2+.072,1.81,.42,.19,3.66,.28,paint)
      if(awning){
        for(let j=0;j<10;j++)B(u+bay*(j/10-.45),3.18,1.73,bay*.101,.071,2.82,j%2?linen:'#c7b285',0,0,.48)
        B(u,2.43,2.97,bay,.28,.093,linen)
        f.beam(u-bay/2,1.64,.38,u-bay/2,2.59,2.99,.063,black)
      }
    }
    B(w/2-.084,1.81,.42,.18,3.66,.28,paint)
    B(0,3.93,.27,w,.18,.85,paint)
    if(name)f.sign(name,0,3.55,.579,w-.18,.61,paint,gold)
  }

  // Drinkwater's 1894 range, preceding Quinton's three extra bays.
  const store=plot(229.51,46.22,223.69,27.59,15.94,14.48,ash,3.05)
  const {w,B}=store
  shop(store,7,green,'ELLISTON & CAVELL',true)
  for(const y of [4.21,7.48,10.79,14.06,14.41])B(0,y,.16,w+.26,.215,.62,cream)
  for(let j=-3;j<=3;j++){
    const u=w*j/7
    for(let i=0;i<3;i++){
      const y=5.92+i*3.22
      store.sash(u,y,1.5,2.25,.13,cream,2)
      B(u,y+1.27,.29,1.95,.16,.51,cream)
      if(!i)store.pitchTop(u,y+1.34,.31,1.97,.41,cream)
    }
    if(Math.abs(j)!==3)B(u+w/14,9.08,.083,.24,9.99,.32,ash)
  }
  for(const k of both){
    const p=k*(w/2-.21)
    for(let j=0;j<19;j++)B(p,4.34+j*.521,.17,j%2?.68:.49,.498,.49,cream)
    store.stack(k*(w/2-1.09),-7.91,17.43)
    B(k*2.32,10.17,.26,.52,11.85,.62,cream)
    B(k*2.32,16.03,.21,.74,.32,.91,cream)
    store.cyl(k*2.32,16.91,.19,.048,.21,1.52,cream,8)
  }
  B(0,15.44,.12,4.65,2.42,.56,ash)
  store.pitchTop(0,16.62,.29,5.23,1.36,cream)
  for(const j of [-1,0,1])store.sash(j*1.17,15.47,.81,1.54,.45)
  for(let i=0;i<5;i++){
    const z=-1.59-i*3.16
    for(let j=0;j<4;j++){
      const y=2.41+j*3.24
      B(w/2+.09,y,z,.19,2.51,1.79,cream)
      B(w/2+.2,y,z,.1,2.24,1.57,glass)
      B(w/2+.29,y,z,.11,2.24,.077,cream)
      B(w/2+.28,y,z,.11,.081,1.6,cream)
    }
  }
  // Nos 8 and 7. Separate jetties, projecting casements and timber gables
  // still visible between the striped blinds and the Domestic Bazaar in 1897.
  function timber(x,z,X,Z,h){
    const f=plot(x,z,X,Z,11.75,h,plaster,2.16,tile,true)
    const {w,B}=f
    for(const y of [3.35,6.29,h])B(0,y,.206,w+.19,.21,.62,oak)
    for(const k of both){
      B(k*(w/2-.086),h/2,.17,.18,h,.32,oak)
      f.beam(k*w/2,h,.29,0,h+2.19,.29,.19,oak)
      f.beam(k*w*.33,h,.22,0,h+1.82,.22,.142,oak)
    }
    for(const y of [4.88,7.71]){
      B(0,y,.36,w*.76,2.48,.83,plaster)
      f.sash(0,y,w*.66,1.71,.805,oak,5)
      B(0,y+1.15,.46,w*.87,.2,1.09,oak)
    }
    B(0,1.55,.18,w-.31,3.26,.28,oak)
    B(0,1.56,.369,w-.69,2.84,.16,linen)
    B(0,1.47,.49,.143,2.99,.21,oak)
    B(0,3.17,.46,w,.38,.56,black)
    B(0,h+1.01,.26,.14,2.12,.14,oak)
    f.stack(-w*.27,-9.34,h+1.77)
  }
  timber(230.83,50.48,229.51,46.22,8.94)
  timber(232.37,55.25,230.83,50.48,9.69)
  const bazaar=plot(235.54,65.75,232.37,55.25,13.18,10.92,brown,2.93)
  shop(bazaar,3,black,'THE DOMESTIC BAZAAR')
  for(const k of both){
    for(const y of [5.68,8.97])bazaar.sash(k*bazaar.w*.24,y,3.68,2.57,.08,ash,3)
    bazaar.stack(k*4,-6.51,13.58)
  }
  for(const y of [4.03,7.31,10.69])bazaar.B(0,y,.18,bazaar.w+.18,.22,.56,cream)
  for(const [x,z,X,Z,col,paint,h] of [
    [237.57,72.36,235.54,65.75,plaster,green,9.64],
    [239.51,78.63,237.57,72.36,brick,oak,9.21]
  ]){
    const f=plot(x,z,X,Z,10.19,h,col,2.61)
    shop(f,2,paint)
    for(const k of both)for(const y of [5.42,8.13])f.sash(k*f.w*.222,y,1.53,1.91)
    f.stack(-2.31,-5.01,h+2.4)
  }
  // Long, narrow back ranges with open courts before the site amalgamations.
  house(206.93,35.81,194.62,40.69,6.75,6.88,4,brickRed)
  house(194.62,40.69,184.82,44.1,6.24,5.41,3,brown,2)
  house(190.21,58.83,213.47,50.49,5.52,6.54,7,brown,3)
  house(191.72,66.72,208.97,61.61,4.4,5.82,5,brick,1,tile)
  house(216.07,68.92,196.4,74.08,4.92,5.84,6,plaster,4)
  house(223.58,70.34,216.97,72.21,5.08,4.66,2,brick)
}
