import {placed} from '../../core/placement.js'
import {masonry} from '../west/castle.js'
import {millWalk} from '../../survey/marstonSurvey.js'
import {tree} from '../../landscape/trees.js'

// Old Marston conservation area appraisal, HE 1181921, 25-inch plot
// divisions and EA surface minus terrain. Surviving ridge heights guide
// the eaves. Casements, roof finishes and lost farm elevations are inferred.
const stone='#bca988',dress='#ddcfaf',glass='#334142',slate='#555456',oak='#584331',brick='#9b5841'
const sides=[-1,1],pi=Math.PI
function plot(s,x,z,yaw=0){return placed(s.level(x,z),x,z,yaw,0)}
function pitch(f,w,d,h,r,roof,walls){
  f.gable(0,h,0,w,r,d,walls)
  for(const k of sides){
    f.box(0,h+r/2,k*d/4,w+.32,.15,Math.hypot(r,d/2)+.38,roof,0,0,k*Math.atan2(r,d/2))
    f.box(0,h-.09,k*(d/2+.14),w+.28,.15,.14,oak)
  }
  f.box(0,h+r+.08,0,w+.39,.13,.24,roof)
}
function window(f,x,y,z,w,h,k,lights=2,frame=dress){
  f.box(x,y,z,w+.18,h+.21,.16,frame)
  f.box(x,y,z+k*.10,w,h,.058,glass)
  f.box(x,y-h/2-.08,z+k*.06,w+.32,.12,.27,dress)
  for(let i=1;i<lights;i++)f.box(x-w/2+i*w/lights,y,z+k*.14,.058,h,.04,frame)
  for(const a of [-.18,.16])f.box(x,y+h*a,z+k*.14,w,.036,.036,frame)
}
function door(f,x,z,h,col){
  f.box(x,h/2,z,1.23,h+.17,.18,dress)
  f.box(x,h/2,z+.12,1.04,h,.1,col)
  for(const k of sides)for(const i of [.26,.72])f.box(x+k*.223,h*i,z+.177,.36,h*.36,.046,col)
  f.box(x,.04,z+.33,1.42,.17,.56,'#928778')
  f.ball(x+.34,.94,z+.24,.055,.055,.055,'#b49755')
}
function stack(f,x,y){
  f.box(x,y-.42,0,.9,2.94,1.06,brick)
  f.box(x,y+1,0,1.09,.19,1.28,'#844733')
  for(const k of sides)f.cyl(x,y+1.36,k*.25,.14,.19,.62,'#bc7750',9)
}
function house(s,x,z,w,d,yaw,h=4.7,kind='stone',units=1,label){
  const f=plot(s,x,z,yaw),u=w/units,barn=kind==='barn',red=kind==='brick',thatch=kind==='thatch'
  const wall=red?['#a05d41','#86513c','#a0674c','#94563e'][Math.abs(x)%4]:kind==='lime'?'#d9c8a5':stone
  const roof=thatch?'#947650':barn?'#796757':red?slate:'#847b69'
  const rise=d*(thatch?.57:red?.33:.406)
  f.block(0,0,w,d)
  masonry(f,0,h/2-.65,0,w,h+1.3,d,wall,0,red?'brick':'rubble')
  pitch(f,w,d,h,rise,roof,wall)
  for(const k of sides){
    // Verge boards and a ventilator on the exposed gable.
    for(const j of sides)f.beam(k*(w/2+.12),h-.05,j*(d/2+.13),k*(w/2+.12),h+rise+.05,0,red?.15:.12,red?dress:oak)
    if(w>8){
      const end=k*(w/2+.03)
      f.box(end,h+rise*.35,0,.13,.68,.52,red?dress:stone)
      for(const j of [-1,0,1])f.box(end+k*.08,h+rise*.35,.128*j,.05,.41,.076,oak)
    }
  }
  if(red){
    f.box(0,.24,0,w+.1,.46,d+.1,'#714435')
    for(const y of [h-.31,h-.11])f.box(0,y,0,w+.16,.106,d+.13,'#c9996b')
  }
  if(barn){
    const span=Math.min(3.6,w*.54)
    for(const k of sides){
      f.box(0,h*.436,k*d/2,span,h*.88,.23,oak)
      for(let j=-4;j<=4;j++)f.box(j*span/10,h*.43,k*(d/2+.12),.036,h*.86,.038,'#332d23')
      for(const t of sides)f.beam(0,.2,k*(d/2+.17),span*.47*t,h*.76,k*(d/2+.17),.1,'#7c664b')
    }
    return
  }
  for(let i=0;i<units;i++){
    const c=(i+.5)*u-w/2,bays=Math.max(2,Math.round(u/3.1)),entry=bays===2?i%2:Math.floor(bays/2)
    for(let j=0;j<bays;j++){
      const a=c+u*((j+.5)/bays-.5)
      if(j===entry)door(f,a,d/2,2.05,['#3d5144','#544235','#434952'][Math.abs(Math.floor(x+i))%3])
      else window(f,a,1.37,d/2,red?1.24:1.43,1.32,1,red?2:3)
      if(red&&bays>=3&&j!==entry){
        f.box(a,1.21,d/2+.31,1.78,2.57,.64,wall)
        window(f,a,1.41,d/2+.64,1.51,1.61,1,3)
        f.box(a,2.56,d/2+.36,2.08,.16,.97,dress)
        f.box(a,2.78,d/2+.36,2.15,.14,1.07,slate,0,0,.37)
      }
      if(h>3.9)window(f,a,h-1.03,d/2,1.11,1.14,1)
      if(j!==entry)window(f,a,1.38,-d/2,1.12,1.18,-1)
      if(h>4.3)window(f,a,h-1.01,-d/2,1.03,1.08,-1)
    }
    if(thatch||kind==='lime'){
      const a=c+u*((entry+.5)/bays-.5)
      f.box(a,2.37,d/2+.33,1.66,.12,1.04,slate,0,0,.36)
      for(const k of sides)f.beam(a+k*.59,1.79,d/2+.04,a+k*.59,2.19,d/2+.7,.08,oak)
    }
    if(i%2===0)stack(f,Math.min(w/2-.62,c+u/2-.48),h+rise)
  }
  if(label){
    f.sign(label,0,2.72,d/2+.176,Math.min(w-.3,7.6),.68,'#34372d','#f1d399')
    f.box(0,3.12,d/2+.19,Math.min(w,7.8),.12,.35,dress)
  }
  return f
}
function church(s){
  // West tower, nave, aisles, chancel and projecting south porch.
  const f=plot(s,1721.2,-2376.05,.018)
  const dark='#414341',lead='#696965'
  function span(x,z,w,d,h){
    masonry(f,x,h/2-.48,z,w,h+.96,d,stone)
    f.block(x,z,w,d)
    for(const y of [.36,h-.13])f.box(x,y,z,w+.2,.25,d+.22,dress)
  }
  function eastWest(x,z,w,d,h,r){
    span(x,z,w,d,h)
    f.gable(x,h,z,w,r,d,stone)
    for(const k of sides)f.box(x,h+r/2,z+k*d/4,w+.13,.14,Math.hypot(r,d/2)+.13,lead,0,0,k*Math.atan2(r,d/2))
  }
  function light(x,y,z,k,n){
    const w=n*.49
    window(f,x,y,z,w,1.68,k,n)
    for(let i=0;i<n;i++){
      const u=x+.49*(i-(n-1)/2)
      f.gable(u,y+.83,z+k*.1,.07,.42,.43,glass,pi/2)
      for(const t of sides)f.beam(u+.23*t,y+.82,z+k*.16,u,y+1.26,z+k*.16,.085,dress)
    }
    f.box(x,y+1.33,z+k*.11,w+.38,.15,.26,dress)
  }
  eastWest(0,0,13.7,6,5.64,1.2)
  eastWest(10.9,.22,8.2,5.52,4.17,1.46)
  for(const k of sides){
    span(0,k*4.85,13,3.74,3.6)
    f.box(0,4.32,k*4.85,13.23,.16,4.13,lead,0,0,k*.36)
    for(const x of [-6.26,-2,2.16,6.26]){
      f.box(x,1.38,k*6.92,.55,3.3,.7,stone)
      f.box(x,3.05,k*6.92,.68,.16,.84,dress,0,0,k*.27)
    }
    for(const x of [-4.23,.14,4.28])if(k<0||x> -3)light(x,1.95,k*6.72,k,k>0?3:2)
    for(const x of [8.4,13.26])light(x,2.27,.22+k*2.76,k,2)
    for(const x of [-4.45,0,4.45])window(f,x,5.16,k*3,.78,.56,k)
  }
  span(-2.32,7.92,3.5,2.54,2.46)
  f.gable(-2.32,2.46,7.92,2.58,1.17,3.54,stone,pi/2)
  for(const k of sides)f.box(-2.32+k*.89,3.06,7.92,2.18,.14,2.94,slate,0,-k*.59)
  door(f,-2.32,9.2,2.04,oak)
  f.gable(-2.32,2.05,9.34,.12,.48,1.03,oak,pi/2)
  span(-8.95,-.1,4.66,5.47,11.53)
  for(const y of [4.25,8.02,10.91])f.box(-8.95,y,-.1,5.02,.21,5.83,dress)
  for(const k of sides){
    for(const t of sides){
      f.box(-8.95+k*2.33,2.95,-.1+t*2.71,.74,6.4,.75,stone)
      f.box(-8.95+k*2.33,6.88,-.1+t*2.71,.45,1.67,.46,dress)
    }
    light(-8.95,9.44,-.1+k*2.735,k,2)
    for(const [u,y,z,wd,ht,n] of [[-8.95+2.33*k,9.39,-.1,1.18,1.79,2],[k===1?15:-11.28,2.65,.21,2.18,2.72,3]]){
      f.box(u,y,z,.17,ht+.32,wd+.29,dress)
      f.box(u+.11*k,y,z,.08,ht,wd,dark)
      for(let i=1;i<n;i++)f.box(u+.16*k,y,z+wd*(i/n-.5),.08,ht,.1,dress)
      for(let i=1;i<7;i++)f.box(u+.14*k,y+ht*(i/7-.5),z,.08,.052,wd,lead)
    }
  }
  for(let i=0;i<7;i++)for(let j=0;j<4;j++){
    if(i===3)continue
    const x=1708+i*3.43,z=-2361+j*4.63+Math.sin(i+j)*.65
    s.box(x,.38,z,.18,.91,.64,'#ac9f86')
    s.cyl(x,.82,z,.31,.31,.18,'#ac9f86',12,pi/2)
  }
  for(const [x,z,h] of [[1706,-2390,10],[1704,-2365,11],[1738,-2365,9],[1736,-2343,12],[1706,-2346,7]])tree(s,x,z,h)
  // The 1851 school and cross-gable beside the churchyard.
  const g=plot(s,1760,-2345.6,.043)
  masonry(g,0,1.71,0,18.7,4.67,8.45,stone)
  g.block(0,0,18.7,8.45)
  pitch(g,18.7,8.45,4.05,3.05,slate,stone)
  for(const x of [-7.4,-4.72,-2.04,6.97])window(g,x,2.08,4.23,1.57,2.47,1,3)
  const wing=plot(s,1760.3,-2348.1,pi/2+.043)
  masonry(wing,0,1.73,0,13.9,4.78,7.9,stone)
  wing.block(0,0,13.9,7.9)
  pitch(wing,13.9,7.9,4.12,3.29,slate,stone)
  for(const x of [-1.02,1.02])window(g,x+1.57,2.1,4.6,1.48,2.44,1,3)
  g.gable(1.57,4.12,4.59,.18,3.1,7.84,stone,pi/2)
  g.box(1.57,5.09,4.74,1.06,1.35,.16,dress)
  g.box(1.57,5.09,4.84,.84,1.16,.08,glass)
  stack(g,-8.52,6.9)
}

// Each row denotes one straight range. Break at every change in the
// surveyed frontage, including the splayed corners of the three farmyards.
const old=[
  [1596,-2416,22,6,.08,4.3,'thatch',3],[1613,-2419,12,8,.28,5.4],[1635,-2421,26,6,.3,4.8,'lime',3],
  [1623,-2445,13,9,.27,5.2],[1640,-2464,22,6,1.39,3.3,'barn'],
  [1660,-2402,13,6,.34,4.6,'stone',2],[1636,-2394,9,6,-1.2,4.1,'thatch'],
  [1641,-2379,9,6,-1.23,4.2],[1645,-2367,14,7,-1.14,4.6,'lime',2],
  [1648,-2356,8.6,6,-1.15,4.25],[1652,-2347,8,5.6,-1.18,4.5,'thatch'],
  [1659,-2378,13,6,-1.26,5.2],[1670,-2340,15,8,.08,5.7],[1696,-2339,9,5,.12,4.1,'lime'],
  [1710,-2460,17,6,.16,3.7,'barn'],[1712,-2482,26,6,1.7216,4.7,'stone',3],
  [1730,-2491,17,6,-1.4216,4.7,'lime',2],[1731,-2442,25,7,-1.3716,4.8,'brick',5],
  [1739,-2420,12,7,.21,4.8],[1756,-2410,24,5,.15,4.45,'stone',3],
  [1777,-2414,15,6,.25,3.8,'barn'],[1763,-2392,16,8,-1.4816,5,'stone',3],
  [1765,-2382,6,8,-1.4816,4.5],[1811,-2345,17,8,.055,5.3],[1819,-2358,15,6,1.51,4.9],
  [1838,-2347,10,7,.04,4.23,'lime'],[1867,-2364,13,10,-.08,6.35],
  [1600,-2307,10,6,-.17,3.6,'barn'],[1612,-2302,14,5,-.16,3,'barn'],
  [1632,-2300,11,8,1.45,5.3],[1643,-2304,9,6,1.52,4.5],[1625,-2280,17,5,1.51,3.6,'barn'],
  [1678,-2305,15,7,3.23,4.6,'thatch',2],[1697,-2301,9,5,.04,3.8,'barn'],
  [1718,-2314,11,7,3.19,4.7],[1730,-2314,11,6,3.21,4.4,'lime'],
  [1791,-2308,23,8,3.23,5.1],[1795,-2291,14,7,1.98,4.1,'barn'],[1811,-2296,19,6,.45,3.7,'barn'],
  [1833,-2301,18,6,3.25,3.4,'barn'],[1855,-2320,9,5,.03,3.86,'barn'],
  [1662,-2245,13,6,1.8616,4.7,'lime',2],[1666,-2229,18,7,1.8916,4.18,'thatch',3],
  [1670,-2218,5,7,1.9616,4.6],[1681,-2200,15,7,2.0616,5.05,'stone',2],
  [1667,-2194,12,7,.43,4.2],[1654,-2198,9,6,.11,4.4,'thatch'],
  [1698,-2216,16,7,-1.1516,5,'stone',2],[1716,-2218,19,6,1.69,4.37,'barn'],
  [1724,-2198,20,6,.28,4.25,'lime',3],[1720,-2183,15,7,-1.1416,5.6,'stone',2],
  [1753,-2222,13,6,-1.46,3.7,'barn'],[1757,-2185,21,6,-1.49,3.85,'barn'],
  [1689,-2170,16,11,2.1416,5.58],[1732,-2164,8,6,-1.0516,4.5,'stone'],
  [1715,-2149,14,6,.23,3.7,'barn'],[1723,-2134,16,6,.36,4.1,'stone',2],
  [1743,-2151,16,5,-0.9716,4.28,'lime',2],[1766,-2143,34,7,.19,3.73,'barn'],
  [1789,-2160,31,6,1.4,3.8,'barn'],[1814,-2159,18,10,1.39,5.56],
  [1719,-2051,17,5,.01,3.5,'barn'],[1745,-2054,12,11,.1,5.23],
  [1796,-2027,31,6,-.21,3.6,'barn'],[1797,-2011,16,6,.2,4.7,'thatch'],
  [1828,-1977,22,7,-.44,4.7,'stone',3],[1844,-1969,11,6,-.55,4.26,'lime',2],
  [1777,-1973,17,7,-.72,4.4,'thatch',2],[1780,-1960,18,6,.03,3.5,'barn'],
  [1791,-1937,30,6,1.5816,4.86,'brick',6],[1829,-1944,21,7,-1.4016,4.7,'brick',4],
  [1816,-1916,24,8,-2.1516,4.66,'stone',3],[1786,-1907,10,5,1.6816,4.6],
  [1781,-1886,19,6,-1.42,3.43,'barn'],[1859,-1916,27,6,1.31,3.68,'barn'],
  [1875,-1898,22,7,1.3,3.7,'barn'],[1892,-1881,12,11,1.34,5.41],
  [1880,-1837,27,7,1.31,3.92,'barn'],[1782,-1772,13,7,-.25,4.43,'lime',2],
  [1721,-1770,47,6,-.31,4.9,'brick',9],[1513,-1782,15,5,1.52,3.7,'barn'],
  [1742,-1562,15,7,-1.2816,4.72,'brick',2],[1989,-1242,14,7,-.33,4.2,'stone']
]
function settlement(s){
  for(const row of old)house(s,...row)
  house(s,1703,-2228,14,7,-1.1716,5.27,'lime',1,'WHITE HART')
  house(s,1623,-2349,8,5,1.92,4.47,'thatch')
  // The 1898 survey summary records scattered pairs on William Street,
  // nine dwellings on Ferry Road, five on Edgeway and the Somerset House.
  // Exact selection from the later OS frontage is interpretive.
  for(const [x,z,w,yaw,n,h] of [
    [1870,-530,18,.074,3,5.6],[1920,-535,10,.084,1,6.17],[1959,-541,14,.077,2,5.92],
    [2028,-545,13,.1,2,5.56],[2093,-551,11,.09,1,6.12],[1887,-500,16,3.22,3,5.5],
    [1966,-506,12,3.23,2,5.62],[2065,-512,10,3.23,1,6.02],
    [1782,-531,11,-.39,1,5.63],[1748,-544,17,-.46,3,5.82],[1709,-564,11,-.49,2,5.25],
    [1724,-531,12,2.64,2,5.83],[1660,-570,8,2.51,1,5.46],
    [1779,-579,23,2.85,4,5.58],[1758,-615,10,-.56,1,5.74],
    [1818,-485,12,1.6616,2,5.66],[1851,-481,13,-1.4816,2,5.64],[1853,-544,18,-1.6316,3,5.43],
    [1818,-570,9,1.6716,1,5.45],[1871,-975,24,-1.7816,4,4.82]
  ]){
    const f=house(s,x,z,w,8.7,yaw,h,'brick',n)
    const u=w/n,bays=Math.max(2,Math.round(u/3.1))
    for(let i=0;i<=n;i++){
      const a=(i/n-.5)*w
      f.box(a,.15,6.72,.19,1.12,4.77,brick)
      f.box(a,.76,6.72,.25,.1,4.79,dress)
      const ends=[f.point(a,-4.5),f.point(a,-(x>=1870?24:13))]
      bounds(s,ends,.95)
    }
    for(let i=0;i<n;i++){
      const c=((i+.5)/n-.5)*w
      const gate=c+u*(((bays===2?i%2:Math.floor(bays/2))+.5)/bays-.5)
      for(const k of sides){
        const start=gate+.56*k,end=c+u*k/2,span=Math.abs(end-start)
        f.box((start+end)/2,.14,9.07,span,1.14,.22,brick)
        f.box((start+end)/2,.76,9.07,span,.12,.29,dress)
        f.box(start,.36,9.07,.31,1.44,.31,brick)
        f.box(start,1.11,9.07,.41,.13,.41,dress)
      }
      for(let j=-3;j<=3;j++)f.box(gate+j*.117,.42,9.07,.035,.83,.04,'#373730')
      for(const y of [.21,.72])f.box(gate,y,9.07,.94,.044,.046,'#373730')
      const [a,b]=f.point(gate,6.7)
      s.box(a,-.064,b,1.07,.17,4.83,'#b7a78c',yaw)
      if(bays>2||i===0){
        const [X,Z]=f.point(c+(gate>c?-1:1)*u*.29,7.43)
        tree(s,X,Z,bays>2?4.2:2.6)
      }
    }
  }
  house(s,1815,-533,14,10,1.6916,6.15,'brick',1,'SOMERSET HOUSE')
}
function bounds(s,line,h,wall=false){
  for(let j=1;j<line.length;j++){
    const [a,b]=line[j-1],[x,z]=line[j],len=Math.hypot(x-a,z-b),yaw=Math.atan2(b-z,x-a)
    const n=Math.ceil(len/(wall?6:4.8))
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,X=a+t*(x-a),Z=b+t*(z-b)
      if(wall){
        s.box(X,h/2-.16,Z,len/n+.04,h+.32,.46,stone,yaw)
        s.box(X,h+.045,Z,len/n+.05,.14,.55,dress,yaw)
      }else{
        const k=Math.sin(X*3+Z)
        s.box(X,h*.36,Z,len/n+.08,h*(.82+k*.06),1.23,'#5f673a',yaw)
        s.ball(X,h*.77,Z,len/n*.66,.45+k*.18,.87,k>0?'#696e3a':'#5b6533',yaw)
        if((i+3*j)%11===4)tree(s,X,Z,6.7+k*2)
      }
    }
  }
}
// King's Mill had been let as a dwelling by the sale notice of 1857.
// The cottage and farm follow the OS outlines, with inferred finishes.
function mill(s){
  house(s,1663.5,-175.5,7.7,4.6,.02,4.43,'lime')
  house(s,1662,-171.84,4.11,2.57,.1,3.62,'stone')
  house(s,1657.5,-185.8,7.3,3.3,-1.07,2.63,'barn')
  house(s,1725,-155.8,11.9,5.8,.09,4.96,'stone')
  house(s,1736,-155.4,8.8,5.2,.24,4.54,'lime')
  house(s,1752,-157.48,22.9,4.88,3.21,3.58,'barn')
  house(s,1734.6,-142.4,10.5,8,1.32,3.35,'barn')
  house(s,1750.9,-139.45,18.4,3.7,.1,2.84,'barn')
  house(s,1761.35,-144,10.5,3.67,1.54,3.03,'barn')
  for(const k of sides){
    s.box(1671+3.1*k,0,-177,.35,2.6,.36,oak)
    s.box(1671+3.1*k,1.39,-177,.51,.25,.49,dress)
  }
  s.box(1671,.94,-177,6.5,.25,.29,oak)
  for(let j=0;j<14;j++)s.box(1668.27+j*.42,.15,-177,.407,1.32,.15,'#756149')
  bounds(s,[[1681,-170],[1710,-171],[1767,-174],[1811,-175],[1845,-178]],1.19,true)
  bounds(s,[[1681,-160],[1679,-121],[1721,-118],[1772,-110],[1799,-106]],1.31)
  for(let i=1;i<21;i++){
    const [a,b]=millWalk[i-1],[x,z]=millWalk[i],len=Math.hypot(x-a,z-b)
    for(let j=6;j<len;j+=12.5){
      const offset=3.41+Math.sin(j*i)*.58
      const u=a+((x-a)*j-(z-b)*offset)/len,v=b+((z-b)*j+(x-a)*offset)/len
      tree(s,u,v,6.65+1.55*Math.sin(i+j))
    }
  }
  for(const [x,z,h] of [[1652,-188,8],[1649,-176,7],[1637,-178,10],[1685,-187,7],[1692,-144,8],[1715,-151,6],[1782,-131,7],[1808,-128,8],[1830,-146,10]])tree(s,x,z,h)
  for(let i=0;i<23;i++){
    const t=i/22
    tree(s,1825-16*t+Math.sin(i)*2,4+161*t,8.2+2.6*Math.sin(i*1.3))
  }
}
export function marston(s){
  mill(s)
  settlement(s)
  church(s)
  for(const line of [
    [[1701,-2375],[1700,-2390],[1706,-2398],[1726,-2399],[1736,-2392],[1742,-2374],[1745,-2337],[1721,-2336]],
    [[1717,-2336],[1701,-2335],[1701,-2375]],[[1750,-2336],[1784,-2336],[1834,-2338]],
    [[1634,-2343],[1643,-2321],[1654,-2276]],[[1682,-2250],[1697,-2254],[1699,-2260]],
    [[1693,-2178],[1704,-2163],[1683,-2153],[1649,-2146]],[[1736,-2168],[1762,-2175],[1785,-2178]],
    [[1693,-2128],[1701,-2118],[1739,-2127]],[[1765,-2102],[1770,-2075],[1810,-2087]],
    [[1741,-2416],[1748,-2421],[1801,-2434]]
  ])bounds(s,line,1.09,true)
  for(const line of [
    [[1576,-2401],[1587,-2280],[1597,-2195],[1612,-2119],[1646,-2047],[1711,-2049]],
    [[1604,-2412],[1580,-2480],[1660,-2497],[1679,-2548],[1755,-2558],[1804,-2440],[1848,-2406]],
    [[1856,-2338],[1877,-2362],[1899,-2347],[1903,-2326]],[[1876,-2317],[1865,-2258],[1805,-2241],[1777,-2090]],
    [[1599,-2197],[1652,-2203]],[[1720,-2120],[1753,-2111],[1769,-2047]],
    [[1770,-2032],[1769,-1994],[1740,-1992],[1595,-1998],[1485,-2011]],
    [[1785,-1937],[1655,-1939],[1656,-1819]],[[1608,-1801],[1554,-1800],[1499,-1792],[1389,-1770]],
    [[1747,-1781],[1716,-1674],[1695,-1600],[1660,-1530],[1587,-1380]],
    [[1726,-1647],[1814,-1626],[1879,-1587],[1930,-1545]],
    [[1720,-1552],[1764,-1410],[1804,-1364],[1862,-1332],[1962,-1279]],
    [[1780,-1382],[1732,-1341],[1637,-1212],[1512,-1048],[1441,-912]],
    [[1856,-906],[1973,-914],[2090,-929],[2210,-936]],
    [[1819,-816],[1827,-698],[1835,-602]],[[1847,-428],[1856,-363],[1859,-207],[1856,-179]],
    [[1859,-180],[1950,-195],[2074,-218],[2140,-247]],[[1667,-197],[1726,-199],[1844,-200]],
    [[1271,-766],[1410,-671],[1569,-559],[1691,-494],[1829,-469]],
    [[1312,-839],[1463,-753],[1586,-660],[1692,-578]],
    [[1511,-859],[1652,-757],[1759,-681],[1760,-623]],
    [[1824,-954],[1661,-1012],[1565,-1059],[1434,-1107]],
    [[1335,-984],[1504,-911],[1622,-853],[1742,-802]],
    [[1287,-509],[1322,-485],[1372,-458],[1456,-424],[1532,-380],[1584,-336]],
    [[1680,-300],[1766,-306],[1840,-306]],[[1684,-357],[1774,-360],[1842,-363]]
  ])bounds(s,line,1.45)
  for(const [x,z,n,m] of [[1609,-2179,4,5],[1651,-2248,2,3],[1660,-2480,3,5],[1813,-2215,5,5],[1854,-2378,4,3],[1787,-2280,3,3],[1712,-2195,1,1]]){
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const a=x+9*i+Math.cos(j)*2,b=z+10*j+Math.sin(i)*2
      if(s.free(a,b))tree(s,a,b,4.1+Math.cos(i+j)*1.2)
    }
  }
}
