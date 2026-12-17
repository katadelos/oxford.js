import {run,face,shell,stack,opening,sash,door,wall,arch,pitch,pediment,brick,cream,iron,oak,slate,trim,stone,sides,pi} from '../central/highSouthStone.js'
import {premises} from './plainEast.js'
import {tree} from '../../landscape/trees.js'

// OS 25-inch, 3 pixels/m from SP 52520 06320. The later sheet shows
// Morrell Avenue and a cabinet factory. Retain the original road junction
// and the brewery, taken over by Hall's in 1896. Elevations inferred.
const pt=([x,z])=>[1520+x/3,180+z/3]
const lane=(w,...points)=>[points.map(pt),w,true]
export const linkRoads=[
  lane(5.2,[266,807],[215,724],[151,612],[88,511],[76,484]),
  lane(6.1,[396,716],[337,611],[260,496],[189,397],[150,337]),
  lane(4.3,[88,511],[202,435]),
  lane(3.9,[164,315],[224,281],[257,245],[285,198],[306,142],[323,101]),
  lane(6.2,[285,198],[308,202],[413,245],[541,297],[652,344],[705,351]),
  lane(4.4,[541,297],[508,355],[448,472],[430,495]),
  lane(3.6,[329,595],[438,524]),
  lane(5.3,[493,662],[543,744],[620,818],[648,838],[664,920]),
  lane(4.2,[266,807],[294,860],[337,943])
]
const red='#9e533e',stock='#b28c62',lime='#d2c2a6',blue='#273b49',wine='#612f2d',green='#294638'
export function clemLink(s){
  let seed=0
  function row(a,b,n,d,h,c=brick,style=''){
    const [x,z]=pt(a),[X,Z]=pt(b)
    const at=i=>[x+(X-x)*i/n,z+(Z-z)*i/n]
    for(let i=0;i<n;i++){
      const finish=c||[lime,brick,red,stock,cream][seed%5],hand=seed++%2?1:-1
      const store=style==='shops'&&i%3!==1
      const f=premises(at(i),at(i+1),d,h+(c?0:i%3*.24),d*.275,finish,2,
        store?'':undefined,store?['bread','iron','cloth','fruit'][seed%4]:undefined,
        [green,blue,oak,wine][seed%4],store?'band':style,hand)
      if(i===0||i===n-1){
        const k=i===0?-1:1
        const g=face(f,k*f.w/2,-d/2,k*pi/2)
        for(const y of [1.61,4.26])sash(g,0,y,1.11,1.4)
      }
    }
  }
  row([134.22,833.34],[185,819],3,8.87,6.36,null,'shops')
  row([185,819],[233,797],4,8.3,7.91,null,'shops')
  row([274,773],[328,749],4,7.84,6.16,brick)
  row([328,749],[381,712],3,8.9,7.97,null,'shops')
  // London Place. NHLE 1047210 and the city conservation area
  // appraisal, p.14. EA 1 m ridges 10.4–11.7 m, with the stuccoed
  // pilasters and attic parapet before the break to the yellow brick.
  row([406,689],[445,656],3,8.21,8.24,lime,'band')
  row([445,656],[485,593],5,8.97,8.71,cream,'band')
  row([485,593],[506,565],2,8.19,8.48,lime)
  londonPlace()
  row([577,483],[609,449],2,8.88,8.37,lime,'band')
  row([609,449],[682,379],8,8.64,8.39,stock,'gable')
  row([475,710],[431,741],3,7.83,6.24,stock)
  row([425,748],[309,814],8,8.52,6.51,null)
  row([610,846],[512,750],9,6.64,5.77,brick)
  // Bath and George Streets, New Street and Little Brewery Street.
  row([145,575],[261,757],14,7.53,5.68,brick)
  row([201,752],[137,638],8,7.13,5.56,stock)
  row([364,690],[313,609],6,7.42,5.58,red)
  row([305,547],[328,580],2,8.22,6.15,lime)
  row([186,410],[151,361],3,7.44,5.82,brick)
  row([192,454],[156,476],3,6.12,5.67,stock)
  row([300,574],[220,622],6,6.2,5.39,brick)
  row([529,358],[508,398],3,8.37,6.32,red)
  row([494,420],[462,481],5,6.94,5.79,stock)
  row([481,233],[542,259],4,7.59,6.33,lime)
  row([336,179],[416,213],6,8.81,5.74,stock)
  row([416,213],[481,233],4,8.12,5.97,brick)
  row([550,277],[602,300],4,7.46,6.15,red)
  row([659,327],[692,339],2,8.08,6.15,cream)
  row([632,347],[560,318],5,8.42,6.32,brick)
  // St Clement's Brewery. Yard, malt floors and the corner engine house.
  function range(a,b,d,h,n){
    const f=run(...pt(a),...pt(b))
    const rear=shell(f,d,h,d*.271,red)
    for(let j=0;j<n;j++){
      const u=f.w*((j+.5)/n-.5)
      if(!j)door(f,u,2.09,3.1,oak)
      for(let y=1.93;y<h-1.03;y+=3.05){
        if(j||y>3)sash(f,u,y,1.49,1.42)
        sash(rear,u,y,1.33,1.27)
      }
    }
    for(const k of sides){
      const g=face(f,k*f.w/2,-d/2,k*pi/2)
      const n=Math.max(2,Math.floor(d/3.46))
      for(let i=0;i<n;i++)for(let y=1.97;y<h-.99;y+=3.19)
        opening(g,d*((i+.5)/n-.5),y,1.37,1.54,3,2,stone)
      g.box(0,h+.71,.074,1.41,1.2,.182,oak)
      for(let j=-2;j<=2;j++)g.box(0,h+.71+.21*j,.199,1.43,.081,.109,stock)
    }
    return f
  }
  const brewhouse=range([449,274],[374,244],26.6,11.62,6)
  brewhouse.sign('ST CLEMENT’S BREWERY',0,10.47,.34,16.37,.953,green,cream)
  range([522,305],[477,285],10.3,7.63,4)
  range([434,460],[478,387],11.53,8.89,7)
  range([414,346],[342,309],8.51,5.03,6)
  range([359,436],[280,491],11.8,7.19,7)
  range([340,422],[259,476],4.66,4.22,7)
  // Louvred ventilator above the maltings, grain hoist and kiln cowls.
  // Only the outlines are secure. Hall's took over Wootten's in 1896
  // (Oxford History, Richard Wootten, Mayor of Oxford).
  for(const y of [.78,8.94,11.39])
    brewhouse.box(0,y,.077,brewhouse.w+.159,.171,.287,stock)
  for(const k of sides)for(let j=0;j<12;j++)
    brewhouse.box(k*(brewhouse.w/2-.329),j*.787+.481,.084,.646,.411,.271,stock)
  const ridge=face(brewhouse,0,-13.3)
  ridge.box(0,15.48,0,18.88,1.45,3.42,stock)
  pitch(ridge,0,16.19,0,19.04,3.86,1.09,slate,brick)
  for(const k of sides){
    for(let j=-4;j<=4;j++)for(let i=0;i<4;i++)
      ridge.box(j*2.03,15.41+i*.199,k*1.731,1.71,.109,.213,oak)
    ridge.cyl(k*10.95,16.03,0,.7,1.693,2.74,slate,12)
    ridge.cyl(k*10.95,17.95,0,.66,.66,1.12,iron,12)
    ridge.cyl(k*10.95,18.78,0,.113,1.01,.66,slate,12)
  }
  const loft=face(brewhouse,9.67,1.02)
  loft.box(0,10.51,-.526,2.99,2.74,1.21,brick)
  loft.box(0,10.46,.107,2.13,2.17,.15,oak)
  pitch(face(loft,0,-.857,pi/2),0,11.84,0,2.46,3.21,.97,slate,red)
  loft.box(0,11.77,1.11,.19,.186,2.34,iron)
  loft.cyl(0,8.87,2.13,.022,.022,5.81,iron,5)
  const chimney=run(1656,306,1660,306)
  chimney.cyl(0,12.1,0,.769,1.487,25.62,brick,14)
  chimney.cyl(0,24.74,0,.962,.962,.472,red,14)
  chimney.block(0,0,2.72,2.72)
  // Port Mahon Inn, Historic England 1047166, SP 52569 06024.
  const inn=run(1575.12,472.06,1563.23,475.71)
  shell(inn,9.63,8.93,3.15,lime)
  for(const y of [.69,6.65])inn.box(0,y,.074,inn.w,.217,.38,stone)
  for(const k of sides){
    const x=k*3.42
    sash(inn,x,2.57,1.52,1.94,2)
    sash(inn,x,5.19,2.18,1.93,3)
    sash(inn,x,7.73,1.45,1.61,2)
    const dorm=face(inn,x,-1.19)
    dorm.box(0,9.76,0,1.68,1.78,2.11,lime)
    sash(face(dorm,0,1.05),0,9.78,1.17,1.16,2)
    pitch(face(dorm,0,0,pi/2),0,10.62,0,2.28,1.79,.493,slate,lime)
    stack(inn,k*5.43,11.83,-4.76,3,brick)
    inn.beam(k*1.11,1.86,.39,k*1.11,1.12,2.15,.074,iron)
    for(let j=0;j<3;j++)inn.cyl(k*1.11,1.414-j*.389,.39+j*.88,.034,.034,1.02,iron,8)
  }
  for(let j=0;j<6;j++)inn.box(0,.861-j*.165,.341+j*.349,2.42,.176,.364,stone)
  door(face(inn,0,0),0,1.55,3.09,green)
  arch(inn,0,3.09,.898,.765,.233,.205)
  inn.box(0,5.06,.09,1.493,1.58,.16,stone)
  arch(inn,0,5.84,.76,.568,.22,.164)
  inn.box(0,8.93,.121,2.12,1.97,.296,lime)
  sash(face(inn,0,.248),0,8.59,1.49,1.93)
  pediment(inn,0,9.73,2.39,.723)
  inn.sign('THE PORT MAHON',0,6.669,.31,6.44,.548,green,cream)
  const wing=run(1579.2,484.85,1572.8,486.7)
  shell(wing,7.75,6.07,2.12,lime)
  for(const y of [1.6,4.46])for(const k of sides)sash(wing,k*1.47,y,1.12,1.57)
  // Gated rectory garden. Field boundary before the 1929 Avenue estate.
  wall(1576,471.5,1605,463.3,1.22)
  wall(1608,462.5,1612,461,1.22)
  wall(1612,461,1620,477.6,1.51)
  wall(1708,398,1757,341,1.42)
  wall(1757,341,1764,409,1.45)
  for(const p of [[1586,476,9],[1603,469,8],[1596,483,12],[1720,391,12],[1746,367,10],[1756,397,13]])tree(s,...p)
}

function londonPlace(){
  const f=run(1688.67,368.26,1712.33,341.08)
  const rear=shell(f,8.49,9.32,1.81,brick),w=f.w/6
  f.box(0,4.57,.076,f.w,10.92,.179,cream)
  for(const y of [.58,3.49,8.98,9.27,10.07])f.box(0,y,.198,f.w+.311,.137,.423,trim)
  const a=face(f,0,.182)
  for(let i=0;i<=6;i++){
    const u=(i-3)*w
    a.box(u,4.65,.073,.568,8.91,.312,trim)
    a.box(u,4.83,.232,.32,7.84,.043,'#bfae90')
    for(const y of [.78,8.69,8.87])a.box(u,y,.159,.781,.172,.394,cream)
    if(i===6)break
    const x=u+w/2,d=x-1.38
    door(a,d,1.11,2.64,[green,blue,oak][i%3])
    arch(a,d,2.58,.715,.641,.268,.171,stone)
    for(let j=0;j<4;j++)a.box(d,.32-.116*j,.521+j*.293,1.84,.329,.557,stone)
    for(const y of [1.82,4.94,7.91]){
      sash(a,x+.79,y,1.51,y>7?1.31:1.86)
      sash(rear,-x,y,1.24,1.55)
    }
    arch(a,x+.79,2.71,.841,.632,.223,.153,stone)
    a.box(x,9.642,.135,w-.85,.435,.287,stone)
    for(const [h,z,width] of [[.39,2.43,w-2.08],[3.61,.994,w-.527]]){
      const b=face(a,x+(h<1?.94:0),z)
      b.box(0,h,-.43,width,.166,1.08,trim)
      b.box(0,h+.932,0,width,.058,.058,iron)
      const count=Math.ceil(width/.176)
      for(let j=0;j<=count;j++)b.box(width*(j/count-.5),h+.478,0,.032,.957,.044,iron)
      for(const k of sides)b.box(k*width/2,h+.932,-.479,.063,.058,.982,iron)
    }
    stack(f,u+.87,10.97,-4.31,3,brick)
  }
}
