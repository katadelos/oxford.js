import {casements} from '../../core/sash.js'
import {tree,broadleaf} from '../../landscape/trees.js'
import {marstonWalks} from '../../survey/marstonSurvey.js'
import {lamp} from '../central/pavement.js'
import {house,hip} from './oldHeadingtonFabric.js'
import {path,parcel,lawn,gravel} from '../../landscape/cover.js'
import {run,face,shell,pitch,sash,opening,arch,door,stack,trim,slate,oak,sides,pi} from '../central/highSouthStone.js'

// New Marston, 1913. The 25-inch plates are later than the settlement
// described in Kelly's 1913 directory. Omit the council estate, the
// 1927–28 school, the memorial and the terraces along Hugh Allen Crescent.
export const newMarstonViews=[
  ['William Street, New Marston',1881,-514,85,6,1.7],
  ['Ferry Road',1723,-552.8,299,5,1.7],
  ['St Nicholas Mission Chapel',1678.2,-578.42,85,18,1.7],
  ['Edgeway Road',1783,-594,258,6,1.7],
  ['Tilehurst Cottages',1862,-950,49,5,1.7],
  ['Wadham College cricket ground',1624,-1034,324,5,1.7],
  ["Jack Straw's Farm",2069,-914,58,6,1.7],
  ['Cowley House',2383,-943,206,9,1.7],
  ['New Marston from above',1674,-367,38,-34,146]
]

const red='#9d503b',rust='#824534',buff='#bf996d',ochre='#ba814f',lime='#cdc0a0'
const iron='#303631',glass='#37454a',tile='#834333'
const paints=['#265044','#6d3a30','#273944','#553f33','#385055']

// OS marks garden divisions but rarely specifies the material. Use
// pale board fences between the back kitchens and taller boundary hedges.
function divider(a,b,green=false){
  if(Math.hypot(a[0]-b[0],a[1]-b[1])>14){
    const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2]
    divider(a,mid,green)
    divider(mid,b,green)
    return
  }
  const f=run(...a,...b)
  if(green){
    const n=Math.ceil(f.w/4.6)
    f.box(0,.25,0,f.w,1.62,.73,'#4a5631')
    for(let i=0;i<n;i++)
      f.ball(f.w*((i+.5)/n-.5),1.05,0,f.w*.57/n,.29+.11*(i%3),.46,'#596636')
  }else{
    f.box(0,.28,0,f.w,1.31,.094,'#795c42')
    f.box(0,.95,0,f.w,.087,.15,'#967456')
    const n=Math.ceil(f.w/2.85)
    for(let j=0;j<=n;j++)f.box((j/n-.5)*f.w,.51,0,.12,1.36,.135,oak)
  }
  f.obstacle(0,0,f.w,green?.69:.12)
}

function frontWall(f,a,b,z,c){
  const w=b-a,x=(a+b)/2
  if(w<.23)return
  f.box(x,.013,z,w,.94,.236,c)
  f.box(x,.49,z,w,.092,.317,trim)
  f.obstacle(x,z,w,.24)
  for(const y of [.589,.899])f.box(x,y,z,w,.045,.056,iron)
  const n=Math.ceil(w/.235)
  for(let j=0;j<n;j++)f.box(a+(j+.5)*w/n,.76,z,.027,.49,.027,iron)
}

// The frontages turn in steps while the kerbs follow the bends.
// Keep narrow thresholds clear where there is no room for railings.
function setback([x,y],depth){
  for(const [line,,,sections] of marstonWalks){
    for(let i=1;i<line.length;i++){
      const [a,b]=line[i-1],dx=line[i][0]-a,dy=line[i][1]-b
      const t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy)))
      const side=(y-b)*dx<(x-a)*dy?'left':'right'
      const edge=u=>u.width/2+u[side]
      const width=(1-t)*edge(sections[i-1])+t*edge(sections[i])
      const margin=y< -515&&x>1870&&x<1980?1.54:.72
      depth=Math.min(depth,Math.hypot(x-a-t*dx,y-b-t*dy)-width-margin)
    }
  }
  return Math.max(.37,depth)
}

function garden(s,f,x,w,gate,z,d,back,seed){
  const lo=x-w/2,hi=x+w/2
  z=Math.min(setback(f.point(lo,0),z),setback(f.point(hi,0),z))
  const strip=(u,v)=>[f.point(lo,u),f.point(hi,u),f.point(hi,v),f.point(lo,v)]
  parcel(strip(0,z),lawn)
  if(z>1.47){
    frontWall(f,lo,gate-.635,z,red)
    frontWall(f,gate+.635,hi,z,red)
    for(const k of sides){
      const post=gate+.697*k
      f.box(post,.29,z,.31,1.51,.31,red)
      f.box(post,1.07,z,.4,.164,.41,trim)
      f.obstacle(post,z,.31,.31)
    }
    f.box(lo,.065,z/2,.13,.94,z,red)
    f.box(lo,.56,z/2,.183,.105,z,trim)
    f.obstacle(lo,z/2,.14,z)
    const pos=x+Math.sign(x-gate)*w*.242
    if(seed%3===0&&z>2.3)broadleaf(s,...f.point(pos,z*.61),Math.min(4.1,z*.9))
    else{
      f.ball(pos,.326,z*.65,.71,.59,.49,'#536232')
      f.ball(pos+.49,.273,z*.64,.44,.45,.48,'#717c3f')
    }
  }
  path([f.point(gate,.31),f.point(gate,z+.62)],1.1)
  if(back<2)return
  parcel(strip(-d,-d-back),lawn)
  divider(f.point(lo,-d),f.point(lo,-d-back))
  if(back>9){
    const pos=x+(seed%2?-.231:.23)*w
    path([f.point(-Math.sign(x-gate)*w*.28+x,-d),f.point(x,-d-back+.9)],.81)
    broadleaf(s,...f.point(pos,-d-back*.73),3.67+seed%5,seed%3===1)
    if(seed%3!==2){
      const u=2*x-pos
      f.box(u,.14,-d-back*.67,1.22,.46,back*.31,'#70533e')
      for(let j=-1;j<=1;j++)
        f.ball(u,.43,-d-back*.67+j*back*.096,.58,.29,.59,j===0?'#758545':'#566733')
    }
  }
}

function casement(f,x,y,w,h,color){
  casements(f.box,x,y,0,w,h,'#394349',trim,color,2,3,1,f.cut?.(x,y,w,h))
  f.box(x,y+h/2+.09,.035,w+.25,.156,.17,color)
  f.box(x,y+h/2+.11,.06,.157,.202,.184,trim)
}

function bay(f,x,c,h,upper){
  const p=face(f,x,.807),top=upper?h:2.66
  p.box(0,top/2-.28,-.418,2.08,top+.56,.84,c)
  p.block(0,-.403,2.09,.806)
  for(const y of upper?[1.43,4.15]:[1.43]){
    opening(p,0,y,1.68,1.55,3)
    for(const k of sides)opening(face(p,k*1.04,-.39,k*pi/2),0,y,.377,1.49,1)
  }
  p.box(0,2.497,-.39,2.28,.156,1.024,trim)
  if(!upper){
    p.box(0,2.8,-.43,2.35,.125,1.18,slate,0,0,.43)
    return
  }
  pitch(face(p,0,-1.93,pi/2),0,top,0,4.2,2.326,1.66,tile,lime)
  for(const k of sides){
    p.beam(k*1.256,top-.09,.219,0,top+1.69,.219,.128,oak)
    p.box(k*.42,top+.478,.19,.088,.862,.12,oak)
  }
  p.box(0,top+.768,.19,.106,1.53,.12,oak)
}

// Left and right ends as seen from the road, houses, depth, ridge,
// kitchen wing, forecourt depth, rear plot, brick and treatment.
// Earth plan and reverse obliques SP 52895 07025. EA 1 m DSM–DTM
// gives a 7.2 m south ridge on William Street and taller later pairs.
// Windows, brick courses, doors and garden planting are interpretations.
function cottages(s,rows){
  for(const [a,b,A,B,n,d,r,wing,z,back,c=red,style=0] of rows){
    const f=run(a,b,A,B),w=f.w/n,h=r-Math.min(d*.347,r*.32),roof=c===lime?tile:slate
    const accent=c===buff||c===lime?red:ochre
    const rear=shell(f,d,h,r-h,c,roof)
    for(const y of [.438,h-.37,h-.184])f.box(0,y,.039,f.w,.119,.126,accent)
    f.box(0,h-.04,.109,f.w,.128,.161,iron)
    for(const k of sides){
      const end=face(f,k*f.w/2,-d/2,k*pi/2)
      end.cyl(-k*(d/2-.12),h/2,.103,.058,.058,h,iron,6)
      for(const j of sides)end.beam(j*(d/2+.084),h,.08,0,r+.04,.08,.117,trim)
      if(w>5.13||n===1)for(const y of [1.53,h-1.19])sash(end,-k*d*.128,y,.88,1.21,2)
      end.box(0,h+.659,.051,.43,.618,.039,oak)
      for(let j=-2;j<=2;j++)end.box(0,h+.664+j*.116,.096,.49,.047,.071,accent)
    }
    for(let i=0;i<n;i++){
      const key=Math.abs(Math.round(a+3*b)+i),x=(i+.5)*w-f.w/2
      const k=i%2?1:-1,gate=x-k*w*.264,light=x+k*w*.171
      door(f,gate,.966,2.159,paints[key%paints.length])
      if(style===1||style===3){
        arch(f,gate,2.294,.67,.352,.169,.141,accent)
        for(const j of sides)f.box(gate+j*.67,1.12,.144,.131,2.33,.19,accent)
      }else{
        f.box(gate,2.44,.31,1.524,.118,.927,roof,0,0,.282)
        for(const j of sides)f.beam(gate+j*.524,1.93,.079,gate+j*.524,2.34,.618,.084,oak)
      }
      const projecting=style>0&&w>4.54
      if(projecting)bay(f,light,c,h,style===3)
      else casement(f,light,1.431,Math.min(w*.294,1.48),1.463,accent)
      if(style!==3||!projecting)casement(f,w<4.64?x:light,h-1.102,1.104,1.362,accent)
      if(w>4.83)casement(f,gate,h-1.113,.813,1.256,accent)
      if(w>7.25)for(const y of [1.449,h-1.102])sash(f,x+k*w*.382,y,1.04,1.31,2)
      if(i%2===0)stack(f,x+(i<n-1?w/2:.155*w),r-.43,-d/2,i<n-1?4:2,rust)
      for(const y of [1.52,h-1.14])sash(rear,-gate,y,.932,1.281,2)
      if(wing){
        const t=Math.min(w*.56,3.47),e=wing>2.86?h-.329:2.64
        const kitchen=face(rear,-x-k*(w-t)*.5,wing)
        kitchen.w=t
        kitchen.box(0,e/2-.45,-wing/2,t,e+.9,wing,c)
        kitchen.block(0,-wing/2,t,wing)
        pitch(face(kitchen,0,-wing/2,pi/2),0,e,0,wing,t,t*.393,roof,c)
        door(kitchen,0,.87,2.064,paints[(key+2)%paints.length])
        if(e>4.28)sash(kitchen,0,e-1.06,1.048,1.18,2)
        if(wing>2.08)opening(face(kitchen,k*t/2,-wing*.49,k*pi/2),0,1.53,1.31,1.14,2)
      }else for(const y of [1.43,h-1.13])sash(rear,-light,y,1.31,1.29,2)
      garden(s,f,x,w,gate,z,d,back,key)
    }
    if(back>2){
      divider(f.point(f.w/2,-d),f.point(f.w/2,-d-back))
      divider(f.point(f.w/2,-d-back),f.point(-f.w/2,-d-back),true)
    }
  }
}

// William Street, SP 528–531 070. The 1901 census transcription lists
// 48 occupied houses. Kelly's 1913 includes nos.44–47. Retain the
// irregular early rows on both sides and open lots above the last pair.
function william(s){
  cottages(s,[
    [1879.8,-519.1,1902.5,-521.5,5,8.91,7.81,1.94,2.81,30,red],
    [1904.3,-521.6,1908.7,-522.1,1,6.75,7.64,0,2.74,29,buff],
    [1915.1,-522.2,1922.8,-522.94,1,6.91,7.56,0,2.97,31,rust,1],
    [1940.8,-524.4,1958.9,-526.21,4,6.48,7.68,4.65,2.64,31,buff],
    [1958.9,-526.21,1967.44,-527,2,6.5,7.86,3,2.7,31,red],
    [1967.84,-527.2,1977.95,-528.26,2,7.84,8.11,5.54,2.52,30,red,1],
    [1995.6,-533.47,2006.9,-534.79,2,9.11,8.66,4.18,5.87,29,buff,2],
    [2017.66,-534.96,2030.3,-536.28,2,9.32,8.32,2.75,4.08,28,red,1],
    [2030.3,-536.28,2049.91,-538.3,4,9.29,8.13,3.68,4.08,28,rust,2],
    [2071.79,-544.03,2089.65,-545.96,3,6.46,7.71,2.7,4.28,28,buff,1],
    [2089.65,-545.96,2099.43,-547.11,2,7.1,7.92,2.85,4.17,31,red,3],
    [2102.04,-548.03,2115.81,-549.59,2,6.79,8.26,6.87,3.98,31,rust,2],
    [1887.43,-503.84,1875.85,-502.53,2,7.2,7.51,5.94,2.63,27,rust,1],
    [1898.1,-504.93,1888.71,-503.95,2,8.49,7.65,5.28,2.61,26,red,1],
    [1906.72,-505.87,1898.46,-504.96,2,9.35,7.26,2.97,2.84,27,buff],
    [1919.53,-507.11,1906.72,-505.87,3,8.69,7.56,4.33,2.71,27,red],
    [1940.3,-509.7,1924.22,-507.84,3,7.83,7.74,3.49,2.48,28,rust,1],
    [1950.36,-510.8,1940.3,-509.7,2,5.88,7.33,4.82,2.41,29,buff,1],
    [1968.57,-512.91,1960.4,-512,2,9.39,7.99,2.72,2.51,26,red],
    [1985.03,-514.6,1968.57,-512.91,3,7.21,7.68,6.23,2.64,29,rust,2],
    [2014.86,-519.18,2005.2,-518.04,1,8.45,8.12,3.69,2.05,29,buff,2],
    [2023.1,-519.62,2017.37,-519.1,1,7.86,7.98,9.72,2.02,30,red,1],
    [2045.9,-522.3,2034.88,-521.07,2,7.5,7.31,4.54,2.25,30,buff,1],
    [2056.92,-523.4,2045.9,-522.3,2,7.24,7.83,4.14,2.51,30,red,1],
    [2089.76,-526.58,2072.11,-524.73,3,8.21,8.29,3.14,3.1,30,rust,2],
    [2110.21,-529.39,2096.68,-527.85,2,8.65,8.33,2.91,2.14,30,red,2],
    [2121.34,-532.98,2116.29,-532.38,1,9.56,8.19,5.37,1.48,31,buff,1]
  ])
}

// Ferry and Edgeway, SP 525–528 070–071. On the later OS revision
// the north side of Edgeway belongs to the same estate as the crescent.
// Retain the closely divided strips between the two old roads. The date
// at which every west-end pair was complete is uncertain.
function ferryAndEdgeway(s){
  cottages(s,[
    [1547.2,-693.8,1556.7,-686.4,2,8.54,7.39,2.2,2.14,10,buff],
    [1557.62,-685.53,1565.22,-679.7,2,7.91,7.14,0,2.11,9.98,red],
    [1585.5,-665.18,1593.78,-658.92,1,8.33,7.75,5.67,2.44,10,rust,1],
    [1596.4,-655.09,1605.46,-648.08,2,8.92,7.91,1.4,2.17,10.57,buff],
    [1607.21,-646.37,1617.4,-639.1,2,8.65,7.87,2.14,2.08,9,red,1],
    [1619.57,-637.84,1628.09,-631.13,2,8.43,7.81,1.33,2.52,9,red],
    [1632.87,-624.64,1638.31,-620.42,1,10.63,8.15,0,2.8,10,rust,1],
    [1639.45,-618.45,1655.54,-606.44,4,9.47,8,2.23,2.43,11.25,buff],
    [1667.12,-597.06,1678.65,-588.34,3,8.62,7.41,3.74,2.5,10,red],
    [1704.84,-575.38,1713.11,-570.46,2,9.84,8.46,2.73,2,9.45,red],
    [1714.6,-569.71,1727.15,-562.41,3,10.14,7.97,2.02,2.12,10,rust],
    [1730.02,-561.24,1742.33,-554.71,2,8.19,7.93,1.96,2.3,9.41,buff,1],
    [1744.24,-553.9,1762.49,-544.58,4,8.92,7.92,3.17,2.34,10.24,red],
    [1764.3,-543.99,1774.49,-539.56,2,9.31,8.31,2.76,2.36,10.4,buff,2],
    [1776.47,-537.42,1785.36,-534.53,1,8.87,8.49,0,2.48,9.45,rust,1],
    [1563,-660.56,1555.28,-666.54,1,9.93,7.49,0,4.01,8.34,rust],
    [1580.96,-647.73,1573.15,-653.69,2,8.07,7.41,0,2.67,7.51,buff],
    [1593.42,-639.64,1585.2,-645.84,2,8.25,7.62,0,2.12,7.73,red],
    [1609.64,-626.64,1595.45,-637.23,3,8.64,7.59,1.74,2.23,7,rust,1],
    [1644.6,-600,1621.55,-617.43,6,8.17,7.92,2.95,2.28,7.68,buff],
    [1651.38,-594.24,1646.17,-598.27,1,8.43,7.98,1.18,2.07,8,red,1],
    [1666.24,-581.82,1657,-588.52,2,8.81,8.07,4.18,2.47,7.52,buff,1],
    [1690.2,-565.17,1669.25,-579.61,5,8.58,8.07,2.97,2.36,8.06,red],
    [1703.91,-556.74,1696.26,-561.41,2,10.35,7.95,2.47,2.08,10.08,red],
    [1723.51,-546.69,1715.53,-551.14,2,7.69,7.89,5.09,2.34,9,red],
    [1737.82,-539.68,1724.78,-546.21,2,8.27,8.16,4.85,2.17,9.34,buff,2],
    [1745.31,-531.27,1740.16,-533.85,1,9.37,8.15,1.46,2.28,10,red,1],
    [1769.31,-511.9,1759.37,-516.41,2,6.67,7.31,0,2.78,16.57,rust],
    [1784.52,-507.66,1772.61,-512.13,2,6.72,7.45,0,2.31,17.65,red],
    [1793.4,-505.62,1787.28,-507.37,1,7.24,7.79,0,2.34,19,buff,1],
    // Edgeway Road, southern plots. The east row turns into Main Road.
    [1588.15,-709.27,1572.7,-721.24,4,7.91,7.51,2.86,2.23,8,red],
    [1614.31,-692.14,1609.03,-696.08,1,10.47,8.22,1.32,2.09,9,rust,2],
    [1627.18,-681.2,1619.71,-686.81,1,8.1,7.98,1.39,2.24,7.47,buff,1],
    [1640.28,-670.96,1636.24,-674.15,1,8.66,7.56,0,2.27,8,red],
    [1652.91,-662.69,1647.32,-666.52,1,8.72,8.32,2.07,2.51,8,red,1],
    [1679.21,-644.41,1669.65,-651.16,2,9.07,7.94,2.59,2.12,8.88,buff,1],
    [1688.2,-637.91,1679.39,-644.21,2,9.68,8.08,1.69,2.29,8.32,red],
    [1719.32,-615.53,1702.16,-627.43,5,7.64,7.79,2.64,2.44,8.43,red],
    [1738.26,-600.18,1729.85,-605.87,2,10.41,8.19,1.77,2.08,7.1,buff],
    [1801.13,-578.69,1774.1,-584.16,6,9.78,7.81,2.75,1.55,12.69,red],
    [1808.64,-576.99,1801.56,-578.44,2,9.37,7.73,0,1.6,10.83,rust]
  ])
}

// Headington History, The development of New Marston, c.1905 postcard
// caption. The detached house at the junction predates the pub car park.
// Kelly's 1913 places the Kelsey nursery on Main Road. Keep the older
// roadside cottages but leave the later broad avenue northwards open.
function mainRoad(s){
  cottages(s,[
    [1846.24,-551.34,1846.78,-547.07,1,9.51,7.76,5.98,1.36,21,buff],
    [1847.01,-545.63,1846.62,-536.23,2,8.54,8.07,3.37,1.7,21.4,red,2],
    [1854.17,-534.84,1854.68,-529.95,1,16.6,6.78,0,5.75,6.13,rust],
    [1846.64,-487.89,1847.32,-472.91,3,8.86,7.91,4.32,1.33,22.6,red],
    [1848.22,-470.02,1849.18,-462.23,2,8.57,7.74,3.44,1.5,22.8,buff],
    [1827.31,-470.5,1826.16,-479.7,2,8.88,7.76,3.17,2.08,23.72,red],
    [1825.9,-480.57,1825.14,-484.99,1,13.6,8.34,0,1.8,16,buff],
    [1825.09,-491.16,1824.56,-495.83,1,9.48,8.24,0,1.71,19.92,rust],
    [1824.65,-542.39,1825.36,-552.52,2,8.81,7.88,0,1.54,14.29,red],
    [1828.37,-552.78,1830.01,-572.13,5,8.23,7.78,4.42,1.34,8.63,buff],
    [1830.24,-572.41,1830.55,-575.83,1,18.9,6.17,0,1.32,0,red]
  ])
}

// Kelly's Directory 1913, New Marston, commercial list. Carter's
// grocery and post office is put on the corner marked P.O. in the
// 25-inch revision. Exact display, colours and lettering conjectural.
function shop(f,x,w,paint,goods){
  const p=face(f,x,.49)
  p.box(0,.18,-.26,w,.84,.54,paint)
  p.box(0,1.467,-.39,w,1.75,.17,glass)
  for(let i=0;i<=5;i++)p.box((i/5-.5)*w,1.49,0,.061,1.83,.066,trim)
  for(const k of sides){
    p.box(k*w/2,1.08,-.23,.162,2.91,.59,paint)
    p.box(k*w/2,2.427,-.18,.294,.191,.67,trim)
    p.box(0,1.514+k*.598,0,w,.064,.12,trim)
  }
  if(goods){
    for(let j=0;j<2;j++){
      const y=.681+j*.714
      p.box(0,y,-.105,w,.074,.33,oak)
      for(let i=0;i<10;i++){
        const u=(i/10-.45)*w
        const color=[ochre,lime,red,'#4d6146'][(i+2*j)%4]
        p.cyl(u,y+.166,-.164,.106,.106,.25,color,8)
        p.box(u,y+.18,-.048,.114,.113,.024,trim)
        p.cyl(u,y+.318,-.164,.116,.12,.042,oak,8)
      }
    }
  }else{
    p.box(0,1.024,-.087,w-.14,.744,.11,'#8b998c')
    p.sign('ALES',0,1.653,-.065,w*.719,.311,'#444e40','#ebd49e')
  }
}

function postOffice(){
  const f=run(1846.48,-529.09,1847.17,-514.85),paint='#2d4b3c'
  shell(f,8.39,5.91,2.94,buff,slate)
  for(const k of sides){
    stack(f,k*6.29,8.54,-4.19,3,rust)
    casement(f,k*5.02,4.62,1.386,1.68,red)
    shop(f,k*3.71,4.279,paint,true)
  }
  door(f,0,1.25,2.32,paint)
  for(const x of [-1.6,1.6])casement(f,x,4.62,1.07,1.57,red)
  f.box(0,2.984,.23,12.84,.918,.493,paint)
  f.sign('L. CARTER   •   POST OFFICE   &   GROCER',0,2.974,.51,11.997,.644,paint,'#f3d99c')
  f.box(0,3.5,.28,13.07,.177,.734,trim)
  const side=face(f,f.w/2,-4.17,pi/2)
  shop(side,1.32,3.4,paint,true)
  side.sign('POST OFFICE',1.3,2.85,.39,4.24,.627,'#7c2720',trim)
  side.box(-1.41,1.199,.12,.62,1.18,.268,'#a12920')
  side.box(-1.41,1.57,.27,.42,.077,.034,iron)
  side.box(-1.41,1.231,.269,.37,.45,.039,trim)
  for(const x of [-1.86,1.86])casement(side,x,4.614,1.1,1.53,red)
  const rear=face(f,0,-8.39,pi)
  for(const k of sides){
    const returnFace=face(rear,4.35*k,6.22)
    returnFace.w=4.516
    shell(returnFace,6.22,4.85,2.27,red,slate)
    for(const y of [1.42,3.77])sash(returnFace,0,y,1.054,1.35,2)
  }
  parcel([[1841,-532],[1846,-532],[1848,-514],[1840,-513]],gravel)
}

// Jackson's Oxford Journal 3 September 1881, licence hearing reproduced
// in Headington History, and Kelly's 1913, George Evans. The larger
// 1930s building seen in Earth replaced the beerhouse (Oxford City
// 15/03001/FUL, p.4). Older roof and room divisions inferred.
function somerset(s){
  const f=run(1821.23,-527.86,1822.81,-541.43),paint='#4f2925'
  const rear=shell(f,9.43,6.31,3.057,red,slate)
  for(const k of sides){
    shop(f,k*3.645,3.891,paint,false)
    stack(f,k*5.79,9.07,-4.717,4,red)
    f.box(k*6.48,2.867,.031,.394,6.51,.25,buff)
    for(const x of [1.64,5.06]){
      casement(f,x*k,4.919,1.34,1.772,buff)
      for(const y of [1.61,4.83])sash(rear,x*k,y,1.19,1.49,2)
    }
    const end=face(f,k*f.w/2,-4.71,k*pi/2)
    for(const x of [-2.46,2.46])for(const y of [1.61,4.91])sash(end,x,y,1.37,1.664,2)
    sash(end,0,7.25,.94,1.22,2)
    end.sign('SOMERSET HOUSE',0,3.22,.092,7.53,.759,paint,'#efcf87')
  }
  door(f,0,1.37,2.46,oak)
  f.box(0,3.051,.33,13.46,1.084,.56,paint)
  f.sign('SOMERSET HOUSE',0,3.12,.663,10.749,.713,paint,'#f4d18c')
  f.box(0,3.662,.35,13.7,.158,.84,trim)
  f.box(0,2.55,.35,13.44,.123,.838,trim)
  const sign=face(f,-6.24,1.27,pi/2)
  sign.box(0,4.127,0,2.68,.12,.13,iron)
  for(const k of sides)sign.box(.26+k*.37,3.93,0,.047,.48,.059,iron)
  sign.box(.26,3.252,0,1.364,1.12,.175,paint)
  sign.sign('SOMERSET',.26,3.26,.11,1.3,.366,paint,'#f4d18c')
  // The lost detached villa in front of the pub, on the north side
  // of Ferry Road. Placement within the later forecourt approximate.
  cottages(s,[[1825.18,-515.59,1826.44,-526.72,1,8.86,8.62,0,2.811,10,buff,2]])
  path([[1832,-533],[1829,-533.81],f.point(0,.47)],2.35)
  path([[1801,-515.3],[1802,-526],[1808,-534],f.point(0,-9.83)],2.23)
  for(const [x,y,h] of [[1797,-534,8],[1806,-540,7],[1809,-524,6],[1796,-525,9]])
    broadleaf(s,x,y,h)
}

// St Nicholas, no.34 Ferry Road. Old Marston PC timeline (1911) and
// Oxford 11/02937/VAR pp.3–4. The parish history says 1913, and its
// photograph captioned "1937 Exterior" shows the gabled belfry, two
// slit windows, fanlight and projecting timber porch before enlargement.
// Depth from the 25-inch, proportions from the street photograph.
function mission(){
  const f=run(1686.28,-582.31,1692.06,-577.98),w=f.w,d=17.02,c='#c8ac82'
  f.box(0,1.65,-d/2,w,5.47,d,c)
  f.block(0,-d/2,w,d)
  pitch(face(f,0,-d/2,pi/2),0,4.38,0,d+.35,w+.16,2.76,tile,c)
  const front=face(f,0,.19)
  for(const k of sides){
    front.beam(k*3.86,4.35,.028,0,7.26,.028,.191,trim)
    const side=face(f,k*w/2,-d/2,k*pi/2)
    for(const x of [-7.17,-3.58,0,3.58,7.17]){
      opening(side,x,2.31,1.098,1.79,2,3)
      side.cyl(x,3.21,.038,.54,.54,.11,glass,20,0,pi/2)
      arch(side,x,3.21,.578,.579,.119,.129,trim)
    }
    const x=k*2.52
    opening(f,x,2.434,.733,1.83,2,3)
    f.cyl(x,3.34,.05,.365,.365,.109,glass,18,0,pi/2)
    arch(f,x,3.34,.407,.408,.139,.118,trim)
  }
  front.cyl(0,3.88,.007,1.53,1.53,.091,glass,36,0,pi/2)
  front.box(0,3.08,.082,3.19,1.63,.105,c)
  for(let j=-6;j<=6;j++){
    const x=j*.218,h=Math.sqrt(1.52**2-x*x)
    front.box(x,3.873+h*.5,.078,.039,h,.041,trim)
  }
  arch(front,0,3.88,1.596,1.597,.105,.121,trim)
  front.box(0,3.87,.148,3.324,.129,.239,trim)
  const porch=face(f,0,1.284)
  porch.box(0,1.386,-.657,2.843,3.78,1.314,c)
  porch.block(0,-.642,2.843,1.284)
  door(porch,0,1.858,2.63,oak)
  for(const y of [2.89,3.06,3.31])porch.box(0,y,-.571,3.19,.157,1.778,oak)
  for(const k of sides)porch.box(k*1.24,1.29,.027,.34,3.136,.292,oak)
  const t=face(f,4.745,-1.44),r=1.354
  t.box(0,3.96,0,2*r,9.72,2*r,c)
  t.block(0,0,2*r,2*r)
  for(const k of sides)for(const j of sides)t.box(k*1.06,10.19,j*1.06,.599,2.91,.599,c)
  for(let j=0;j<4;j++){
    const p=face(t,0,0,j*pi/2)
    p.box(0,11.48,r-.23,2.72,.576,.47,c)
    arch(p,0,10.77,.907,.829,r-.17,.31,c)
    p.box(0,8.833,r-.132,2.724,.19,.51,trim)
    if(j%2===0)for(const y of [3.27,7.093])p.box(0,y,r+.024,.144,1.22,.076,glass)
  }
  pitch(t,0,11.74,0,2.955,2.952,.957,tile,c)
  for(const [x,y,z] of [[0,7.72,0],[4.745,13.22,-1.44]]){
    f.box(x,y,z,.089,1.322,.088,iron)
    f.box(x,y+.207,z,.773,.088,.089,iron)
  }
  const hall=face(f,8.45,-1.22)
  hall.w=4.29
  shell(hall,9.64,4.76,1.98,red,slate)
  door(hall,-.936,1.074,2.21)
  opening(hall,1.02,1.663,1.118,1.476,2)
  for(const k of sides)sash(hall,k*1.017,3.713,.929,1.206,2)
  f.sign('ST NICHOLAS',4.74,1.81,.19,2.264,.547,oak,trim)
  path([f.point(0,1.28),f.point(0,4.42)],2.31)
}

function yard(f,d,eave,wall,roof){
  shell(f,d,eave,Math.min(d,f.w)*.372,wall,roof)
  const count=Math.max(1,Math.floor(f.w/4.55))
  for(let i=0;i<count;i++){
    const x=f.w*((i+.5)/count-.5)
    f.box(x,1.07,.045,2.53,2.46,.113,oak)
    f.box(x,2.316,.076,2.884,.167,.23,trim)
    for(const k of sides){
      f.beam(x,.069,.12,x+1.17*k,2.073,.12,.094,'#8e7557')
      f.box(x+k*.589,1.566,.139,.524,.21,.057,glass)
    }
  }
  if(d>4)for(const k of sides)
    opening(face(f,k*f.w/2,-d/2,k*pi/2),0,eave*.589,1.929,1.26,3)
}

// SP 528 074–075. Headington History, Jack Straw's Lane, sale of the
// brickworks and six Tilehurst Cottages in 1911. Kelly's 1913 still
// lists Carter as a brickmaker. The crossed roof ranges are treated
// as nursery glass. Their association with the Kelseys is uncertain.
function tilehurst(s){
  cottages(s,[[1880.98,-978.63,1876.01,-943.34,6,6.83,6.94,2.06,2.3,14.42,rust]])
  yard(run(1931.12,-947.98,1931.8,-973.19),7.74,3.31,red,slate)
  yard(run(1920.43,-928.61,1931.89,-927.41),9.8,3.87,red,tile)
  yard(run(1940.9,-987.23,1940.86,-981.85),6.79,3.54,rust,slate)
  yard(run(1929.36,-886.13,1941.55,-887.12),3.08,2.77,oak,slate)
  cottages(s,[
    [1899.48,-1000.59,1908.61,-1000.93,1,5.97,7.52,0,3.31,10,red,2],
    [1915.2,-1000.42,1930.88,-1000.83,2,7.25,7.88,0,2.57,9,buff,1]
  ])
  for(const [a,b,w,d] of [[1950,-998.53,9.47,31.09],[1965.9,-998.61,11.47,31.84],[1985.6,-999.92,6.7,30.31],[1992.9,-1000.13,6.74,30.15]]){
    const f=run(a,b,a+w,b-.09)
    f.block(0,-d/2,w,d)
    f.box(0,.013,-d/2,w,.965,d,rust)
    f.box(0,1.281,-d/2,w,1.671,d,'#819393')
    pitch(face(f,0,-d/2,pi/2),0,2.11,0,d,w,w*.239,'#859493',trim)
    for(const k of sides){
      const x=k*w/2
      for(let i=0;i<=22;i++){
        const z=-i*d/22
        f.box(x,1.273,z,.083,1.7,.079,trim)
        f.beam(x*1.021,2.18,z,0,2.18+w*.244,z,.084,trim)
      }
      for(let i=1;i<=4;i++)f.box(x*i/5,1.28,.059,.083,1.751,.07,trim)
    }
    f.box(0,1.027,.069,1.12,2.08,.126,'#4c5f53')
  }
  path([[1866,-985],[1915,-984],[1923,-976],[1935,-975]],2.77)
  path([[1935,-984],[1942,-993],[2006,-994]],2.24)
  parcel([[1899,-972],[1921,-974],[1919,-919],[1890,-920]],gravel)
  // Airing stacks in the open yard. Their number and height are inferred.
  for(let i=0;i<3;i++)for(let j=0;j<5;j++){
    const x=1899+6*i,z=-965+j*8
    const f=run(x,z,x+3.24,z+.17)
    for(let q=0;q<7;q++){
      const w=3.1-q*.18
      f.box(0,.11+q*.167,-1.03,w,.151,2.17-q*.124,(q+i+j)%2?rust:red)
    }
    f.box(0,1.27,-1.03,2.54,.122,1.91,oak)
    f.obstacle(0,-1.03,3.1,2.17)
  }
  for(const [a,b,A,B] of [
    [1863,-934,1901,-933],[1860,-925,1857,-903],[1857,-903,1917,-910],
    [1875,-991,1926,-992],[1945,-991,1983,-992],[1987,-992,2065,-996],
    [1949,-973,2010,-981],[1941,-910,1982,-911],[1983,-911,2048,-919],
    [1872,-1006,1896,-1007],[1903,-1017,1931,-1018]
  ])divider([a,b],[A,B],true)
  for(const [x,z,h] of [[1897,-907,7],[1904,-911,6],[1872,-931,9],[1881,-931,7],[1884,-989,9],
    [1906,-987,8],[1933,-1007,8],[1942,-1021,10],[1984,-981,6],[1991,-981,9],[2008,-983,7],
    [1946,-972,6],[1949,-951,8],[1943,-920,8],[1878,-889,9],[1863,-904,8]])tree(s,x,z,h)
}

// Stepped fence lines and outbuildings, SP 527–532 069–072. The
// densest line of mapped trees follows the cricket field south of
// Ferry Road. Keep the north side of the older lane in open pasture.
function plots(s){
  for(const [a,b,A,B,d] of [
    [1861.67,-515.87,1871.4,-516.85,4.13],
    [1963.53,-564.87,1972.72,-566.01,2.46],
    [1878.33,-464.4,1883.67,-464.84,4.36],
    [1893.44,-466.72,1899.84,-467.3,3.63],
    [1959.55,-471.1,1964.58,-471.71,6.4],
    [2119.11,-500.38,2123.2,-500.78,3.51],
    [1743.41,-571.31,1757.38,-564.77,5.17],
    [1757.41,-564.77,1767.16,-561.21,3.68],
    [1690.86,-518.17,1698.26,-513.29,3.03],
    [1756.31,-488.69,1759.32,-487.17,4.48],
    [1794.17,-484.71,1797.39,-484.44,2.21]
  ])yard(run(a,b,A,B),d,2.68,oak,slate)
  hedges([
    [[1579,-665],[1574,-688],[1597,-671],[1615,-656]],
    [[1619,-653],[1634,-642],[1660,-623],[1685,-605]],
    [[1651,-607],[1660,-622],[1675,-642]],
    [[1709,-586],[1729,-572],[1743,-566]],
    [[1745,-562],[1771,-553],[1796,-548]],
    [[1668,-556],[1699,-531],[1726,-513],[1760,-494],[1791,-486]],
    [[1778,-539],[1788,-568],[1790,-572]],
    [[1791,-538],[1799,-546],[1802,-564]],
    [[1789,-482],[1817,-478],[1826,-475]],
    [[1865,-455],[1908,-462],[1968,-470],[2015,-474],[2072,-480],[2124,-486]],
    [[1865,-556],[1911,-561],[1959,-568],[2005,-574],[2061,-580],[2115,-588]],
    [[1925,-524],[1921,-561]],[[1992,-537],[1989,-569]],[[2059,-544],[2057,-577]],
    [[1990,-510],[1994,-481]],[[2062,-521],[2066,-481]],
    [[2127,-530],[2134,-482],[2138,-458],[2139,-410]],
    [[2124,-550],[2120,-585],[2116,-619],[2114,-650]],
    [[1790,-602],[1771,-615],[1742,-636],[1721,-651]],
    [[1861,-600],[1892,-604],[1907,-606],[1926,-609]],
    [[1863,-683],[1861,-715],[1853,-746],[1851,-770]],
    [[1853,-772],[1911,-783],[1921,-740],[1924,-688]],
    [[1804,-608],[1796,-704],[1788,-761]],
    [[1801,-781],[1732,-793],[1681,-815]]
  ])
  for(const [x,y,h] of [
    [1578,-706,7],[1598,-699,6],[1615,-671,5],[1629,-652,6],[1656,-631,6],
    [1652,-587,7],[1673,-543,7],[1683,-533,8],[1703,-520,7],[1719,-509,8],
    [1730,-503,6],[1743,-497,7],[1751,-492,8],[1770,-483,10],[1784,-479,9],
    [1797,-473,7],[1810,-469,8],[1821,-466,7],[1827,-463,8],[1832,-458,9],
    [1725,-582,7],[1741,-574,8],[1763,-551,6],[1784,-546,10],[1801,-523,7],
    [1747,-587,6],[1754,-592,8],[1759,-581,9],[1793,-554,8],[1800,-561,7],
    [1810,-653,9],[1800,-694,8],[1797,-703,6],[1796,-716,8],[1805,-782,11],
    [1779,-787,8],[1744,-794,8],[1729,-801,9],[1784,-761,7],[1802,-615,7],
    [1862,-594,9],[1889,-607,8],[1904,-610,7],[1921,-610,10],[1932,-609,8],
    [1856,-760,8],[1864,-715,9],[1918,-734,11],[1926,-687,8],[1901,-782,9],
    [1854,-582,9],[1865,-566,8],[1875,-559,9],[1929,-554,8],[1931,-536,7],
    [1947,-568,7],[1973,-569,8],[1986,-566,9],[2019,-577,7],[2037,-577,9],
    [2061,-557,7],[2062,-546,8],[2078,-583,8],[2111,-585,7],[2119,-572,9],
    [2125,-552,7],[2132,-497,6],[2134,-476,9],[2129,-463,8],[2116,-483,7],
    [2075,-478,10],[2059,-485,9],[2030,-483,7],[1990,-475,8],[1986,-499,7],
    [1954,-489,5],[1930,-473,7],[1924,-496,6],[1901,-463,7],[1866,-460,9]
  ])broadleaf(s,x,y,h,h>8)
  // Sparse lighting at the crossroads and between the older pairs.
  // Lamp positions, hitching rail and fingerpost are inferred.
  for(const p of [[1829.2,-516.1],[1842.58,-502.91],[1876,-506.24],[1931,-510.93],
    [1988,-527.42],[2061,-537.5],[1773,-511.74],[1712,-553.98],[1772,-601.51]])
    lamp(p)
  const rail=run(1803.6,-518.85,1812.7,-517.61)
  for(let i=-2;i<=2;i++)rail.cyl(i*2,.396,0,.084,.14,1.62,iron,8)
  rail.box(0,.913,0,8.11,.083,.088,iron)
  rail.obstacle(0,0,8.11,.183)
  const post=run(1841.72,-516.33,1842.87,-516.46)
  post.box(0,1.364,0,.169,3.74,.164,oak)
  for(const [yaw,y,name] of [[0,2.98,'MARSTON'],[pi/2,2.59,'HEADINGTON']]){
    const arm=face(post,0,0,yaw)
    arm.box(.899,y,0,1.981,.312,.102,trim)
    arm.sign(name,.918,y,.064,1.69,.217,trim,iron)
  }
}

function hedges(lines){
  for(const line of lines)for(let j=1;j<line.length;j++)divider(line[j-1],line[j],true)
}

// SP 526 075. Oxford Journal Illustrated, 13 Oct 1909 issue 9132 p.6,
// photograph index, item 2, confirms Wadham's pavilion. Roof, boarding
// and verandah inferred from the stepped plan. The neighbouring Hertford
// field was not laid out until 1922 (Hertford College Magazine 1923 p.6).
function wadham(s){
  const f=run(1600.2,-1052.36,1610.4,-1060.98)
  shell(f,5.63,3.48,2.12,'#9f7c56',tile)
  door(f,0,1.46,2.57,'#314e42')
  for(const k of sides){
    for(const x of [2.67,5.1])opening(f,x*k,1.94,1.78,1.61,3,2)
    const end=face(f,k*f.w/2,-2.814,k*pi/2)
    opening(end,0,2.04,2.43,1.71,4,2)
    for(const j of sides)end.beam(j*2.92,3.44,.196,0,5.74,.196,.153,trim)
    end.box(0,4.17,.128,.66,.89,.11,oak)
    for(let j=-2;j<=2;j++)end.box(0,4.17+j*.158,.207,.71,.068,.062,trim)
  }
  f.box(0,-.048,1.14,f.w,.948,2.31,rust)
  f.block(0,1.147,f.w,2.294)
  f.box(0,.44,1.14,f.w+.29,.149,2.42,'#ab865d')
  f.box(0,3.21,1.251,f.w+.47,.16,2.87,slate,0,0,.241)
  f.box(0,2.84,2.59,f.w+.42,.204,.16,trim)
  for(let j=0;j<=5;j++){
    const x=(j-2.5)*2.52
    f.box(x,1.652,2.2,.128,2.463,.128,trim)
    for(const k of sides)f.beam(x,2.39,2.201,x+.417*k,2.834,2.201,.089,trim)
    if(j===2||j===5)continue
    for(const y of [.66,1.41])f.box(x+1.26,y,2.2,2.52,.094,.121,trim)
    for(let i=1;i<11;i++)f.box(x+i*.229,1.03,2.2,.064,.672,.062,trim)
  }
  for(let i=0;i<3;i++)f.box(0,.35-i*.147,2.49+i*.3,2.61,.183,.311,trim)
  yard(run(1610.83,-1061.26,1617.52,-1066.71),4.87,2.79,oak,tile)
  yard(run(1603.37,-1064.77,1607.49,-1068.47),2.31,2.38,oak,slate)
  const ground=[[1537,-947],[1599,-1070],[1767,-1001],[1718,-869]]
  parcel(ground,lawn)
  hedges([[[1537,-947],[1718,-869],[1767,-1001]],[[1597,-1062],[1539,-951]],
    [[1623,-1062],[1655,-1048],[1715,-1023],[1762,-1004]]])
  path([[1590,-1068],[1595,-1065],[1597,-1058],[1601,-1049],[1608,-1053]],1.48)
  path([[1857,-953],[1827,-970],[1775,-999],[1725,-1024],[1620,-1068],[1616,-1069]],2.03)
  const wicket=run(1643,-954,1649,-952)
  parcel([wicket.point(-3,0),wicket.point(3,0),wicket.point(3,-23),wicket.point(-3,-23)],{colour:'#a19c5a',height:.02})
  for(const z of [-1.46,-21.58]){
    for(const x of [-.094,0,.094])wicket.cyl(x,.081,z,.022,.022,1.29,trim,6)
    wicket.box(0,.747,z,.226,.034,.034,trim)
    path([wicket.point(-1.9,z),wicket.point(1.9,z)],.14,{colour:trim,height:0,priority:13})
  }
  // The tennis court in the west corner appears on the revised sheet.
  // Date of the net and orientation of the playing lines approximate.
  const court=run(1549,-964,1570,-952)
  const line=(a,b,A,B)=>path([court.point(a,b),court.point(A,B)],.13,{colour:trim,height:0,priority:14})
  for(const x of [-11.89,-6.4,6.4,11.89])line(x,-5.7,x,-16.7)
  for(const z of [-5.7,-7.09,-15.31,-16.7])line(-11.89,z,11.89,z)
  line(-6.4,-11.2,6.4,-11.2)
  for(const z of [-4.81,-17.59])court.box(0,.379,z,.115,1.389,.113,oak)
  for(let j=0;j<=7;j++)court.box(0,.069+j*.124,-11.2,.027,.021,12.79,j===7?trim:iron)
  for(let j=0;j<87;j++)court.box(0,.47,-4.81-j*.148,.021,.876,.021,iron)
  court.obstacle(0,-11.2,.088,12.79)
  for(const [a,b,h] of [[1542,-948,7],[1564,-992,7],[1589,-1041,10],[1614,-1073,9],
    [1631,-1056,7],[1711,-1022,8],[1731,-1014,10],[1761,-1001,8],[1774,-997,9],
    [1792,-982,9],[1812,-976,8],[1827,-965,10],[1716,-876,9],[1687,-884,7]])broadleaf(s,a,b,h)
}

// Cultivated ground by the glasshouses, and smaller strips above
// Edgeway. Kelly's 1913 records the St Clement's and District Allotment
// Association. Individual beds, spacing and crops are indicative.
function cultivation(s){
  for(const [a,b,A,B,d,count] of [
    [2004,-1002,2061,-1004,27,9],[1948,-922,2002,-928,39,8],
    [2007,-928,2040,-932,42,6],[1947,-977,1978,-981,7.4,8],
    [1614,-713,1656,-682,36,7],[1663,-678,1697,-652,48,6],
    [1703,-649,1736,-624,38,6],[1746,-625,1772,-618,44,5],
    [1867,-704,1909,-710,28,7],[1867,-745,1905,-751,20,6]
  ]){
    const f=run(a,b,A,B),w=f.w/count
    const rectangle=(x,X,z,Z)=>[f.point(x,z),f.point(X,z),f.point(X,Z),f.point(x,Z)]
    parcel(rectangle(-f.w/2,f.w/2,0,-d),{colour:'#856c4b',height:.04})
    path([f.point(-f.w/2,1),f.point(f.w/2,1)],1.31)
    for(let i=0;i<count;i++){
      const x=i*w-f.w/2
      if(i%3===1)path([f.point(x,1.3),f.point(x,-d)],.77)
      for(let j=0;j<3;j++){
        const key=Math.abs(a+i*3+j)%7
        if(key===0)continue
        const colour=['','#738344','#596b39','#697133','#907742','#838e4b','#4e6437'][key]
        const u=x+.53+j*(w-.4)/3
        parcel(rectangle(u,u+(w-.89)/3,-1,-d+1),{colour,height:.15+key*.04,priority:2})
      }
      if(i%3===2)broadleaf(s,...f.point(x+w/2,-d-1.05),3.9+i%4)
    }
  }
  path([[1699,-635],[1700,-643],[1721,-673],[1742,-692],[1781,-702],[1828,-706]],1.53)
  path([[1848,-729],[1862,-729],[1908,-736],[1919,-737]],1.49)
  path([[1944,-990],[1945,-973],[1946,-936],[1945,-907]],1.38)
}

// OS SP 530–534 073–075. Oxford City, Headington Hill Conservation
// Area Appraisal, Part 3, historical commentary and Jack Straw's Lane.
// Former farm and orchard, then the buildings labelled Hillside. The
// modern houses in the Earth oblique replace the long stock ranges.
// Reconstruct the changing spans and yard entrances from the old plate.
function hillside(s){
  house(2081.16,-922.28,2089.11,-922.4,9.77,5.11,2.88,buff,1)
  yard(run(2076.34,-922.24,2080.84,-922.34),14.13,2.69,red,slate)
  yard(run(2081.09,-932.41,2086.43,-932.51),4.24,2.64,rust,tile)
  for(const [a,b,A,B,d,h,c] of [
    [2098.12,-970.77,2107.21,-970.72,7.61,3.58,rust],
    [2107.25,-978.33,2107.42,-950.09,6.99,4.18,red],
    [2114.38,-974.56,2126.05,-974.34,3.74,3.11,oak],
    [2114.46,-959.84,2126.19,-959.76,4.34,3.18,red],
    [2103.13,-949.97,2103.35,-922.55,6.32,3.21,rust],
    [2109.77,-949.8,2109.94,-927.92,4.81,2.97,oak],
    [2110.02,-922.78,2117.07,-924.48,3.23,2.51,red]
  ])yard(run(a,b,A,B),d,h,c,c===red?tile:slate)
  path([[2096,-917],[2097,-945],[2096,-965],[2105,-965]],3.64)
  path([[2084,-916],[2084,-922]],1.4)
  parcel([[2090,-922],[2101,-922],[2101,-947],[2091,-945]],gravel)
  for(let i=0;i<5;i++)for(let j=0;j<7;j++){
    if((i===3||i===4)&&j>=5)continue
    const x=2049+i*9+Math.sin(i+2*j)*1.93,z=-989+8.55*j+Math.sin(5*i-j)*1.57
    broadleaf(s,x,z,4.66+(i*7+j)%4,(i+j)%2===1)
  }
  const villa=house(2277.2,-979.81,2289.74,-979.81,17.86,5.78,3.17,lime,1,'villa')
  for(const k of sides){
    const side=face(villa,k*6.27,-8.93,k*pi/2)
    for(const y of [1.47,4.56])for(const x of [-6.27,-2.13,2.13,6.27])sash(side,x,y,1.27,1.73,2)
  }
  house(2265.3,-979.86,2277.12,-979.86,8.36,4.69,2.71,buff)
  yard(run(2289.93,-983.48,2294.96,-983.49),5.92,3.27,rust,slate)
  yard(run(2295.17,-979.75,2309.61,-979.18),5.09,3.15,red,tile)
  path([[2308,-945],[2309,-955],[2309,-968],[2303,-972],[2294,-972],[2285,-975],[2284,-980]],2.65)
  path([[2256,-945],[2257,-975],[2258,-1007]],1.98)
  hedges([[[2044,-995],[2087,-998],[2094,-1043]],[[2088,-990],[2091,-942],[2076,-941],[2076,-924]],
    [[2126,-978],[2127,-927],[2181,-937],[2232,-945],[2254,-948]],
    [[2233,-945],[2236,-1011],[2258,-1014],[2294,-1015]],
    [[2260,-948],[2271,-949],[2304,-949]],[[2313,-949],[2314,-979],[2306,-1000]],
    [[2314,-979],[2386,-975],[2385,-948]]])
  for(const [a,b,h] of [[2024,-986,7],[2033,-972,7],[2034,-935,9],[2070,-937,9],[2090,-958,8],
    [2112,-987,10],[2130,-957,9],[2129,-939,7],[2148,-936,8],[2184,-941,10],[2217,-947,9],
    [2239,-981,9],[2251,-976,7],[2251,-950,10],[2268,-954,8],[2281,-952,9],[2292,-956,9],
    [2300,-957,8],[2316,-966,11],[2320,-954,10],[2332,-954,9],[2354,-953,8],[2381,-951,11]])
    broadleaf(s,a,b,h,h>8)
}

// Cowley House on the 1898 revision. Earth SP 53369 07420 shows
// the twin hipped ridges and cross-wing. EA DSM–DTM ridge 9.0–9.6 m.
// The Italianate detail and carriage entrance are interpreted from
// the city appraisal. Omit the later flat-roof additions to the west.
function cowley(s){
  const f=run(2360.1,-904.45,2375.88,-904.09),w=f.w,d=15.31,h=7.46
  const range=(p,u,v,y,r)=>{
    p.box(0,y/2-.93,-v/2,u,y+1.86,v,red)
    p.block(0,-v/2,u,v)
    p.box(0,y-.04,-v/2,u+.36,.173,v+.35,trim)
    hip(p,u,v,y,r,slate)
  }
  for(const k of sides){
    range(face(f,k*w/4,0),w/2,d,h,2.1)
    const end=face(f,k*w/2,-d/2,k*pi/2)
    for(const x of [-5.31,-1.78,1.78,5.31])
      for(const y of [1.98,5.58])casement(end,x,y,1.37,2.13,buff)
    for(let j=0;j<15;j++)f.box(k*(w/2-.17),.32+j*.477,.062,j%2?.45:.71,.419,.18,trim)
    for(const x of [2.98,5.61])for(const y of [1.94,5.49])casement(f,x*k,y,1.41,2.12,buff)
    stack(f,k*4.14,9.04,-12.62,4,rust)
    f.cyl(k*1.57,1.73,1.46,.153,.198,3.43,trim,12)
    for(const y of [.15,3.3])f.box(k*1.57,y,1.46,.49,.246,.49,trim)
  }
  door(f,0,1.59,2.95,'#345042')
  casement(f,0,5.49,1.66,2.17,buff)
  f.box(0,3.56,.891,4.13,.29,1.96,trim)
  f.box(0,3.79,.891,4.32,.191,2.16,slate)
  f.obstacle(0,.789,3.45,1.69)
  const back=run(2375.84,-934.15,2363.14,-934.45)
  for(const k of sides){
    range(face(back,k*3.18,0),6.36,14.69,7.08,1.97)
    const side=face(back,k*6.36,-7.34,k*pi/2)
    for(const x of [-5.27,-1.83,1.83,5.27])for(const y of [1.87,5.33])sash(side,x,y,1.36,1.92,2)
    for(const x of [1.53,4.49])for(const y of [1.87,5.33])sash(back,k*x,y,1.36,1.92,2)
  }
  yard(run(2375.8,-937.36,2363.17,-937.66),3.21,3.54,rust,slate)
  const coach=run(2436.1,-913.25,2450.32,-912.05)
  yard(coach,10.57,4.58,red,tile)
  for(const k of sides){
    const end=face(coach,k*coach.w/2,-5.28,k*pi/2)
    opening(end,0,5.63,1.39,1.61,2,3)
    for(const j of sides)end.beam(5.41*j,4.54,.145,0,8.62,.145,.173,trim)
  }
  yard(run(2445.31,-923.16,2450.32,-922.69),8.21,3.2,red,slate)
  yard(run(2415.63,-927.64,2437.48,-926.43),6.61,2.47,'#788e83','#79898b')
  path([[2388,-942],[2386,-934],[2387,-910],[2384,-904],[2375,-899],[2368,-900],[2368,-903]],2.98)
  path([[2386,-910],[2417,-907],[2440,-908],[2445,-912]],2.12)
  for(const [x,z,X,Z] of [[2317,-939.49,2361,-939.24],[2361,-939.24,2385,-938.39],
    [2391,-937.98,2439,-935.39],[2444,-935.12,2451,-934.61]]){
    const base=run(x,z,X,Z),n=Math.ceil(base.w/6)
    for(let i=0;i<n;i++){
      const p=run(...base.point(base.w*(i/n-.5),0),...base.point(base.w*((i+1)/n-.5),0))
      p.box(0,.51,0,p.w,3.06,.348,red)
      p.box(0,2.068,0,p.w+.04,.147,.45,rust)
      p.box(-p.w/2,.635,0,.51,3.263,.513,red)
      p.box(-p.w/2,2.28,0,.6,.148,.59,trim)
      p.obstacle(0,0,p.w,.42)
    }
  }
  hedges([[[2334,-938],[2331,-880]],[[2379,-939],[2377,-909]],[[2393,-902],[2426,-901],[2437,-899]]])
  for(const [x,z,h] of [[2321,-936,12],[2332,-932,9],[2344,-934,11],[2354,-934,14],[2357,-926,9],
    [2354,-912,9],[2347,-893,12],[2354,-886,11],[2365,-894,8],[2378,-895,9],[2381,-931,11],
    [2399,-934,9],[2406,-931,14],[2411,-919,8],[2419,-917,9],[2425,-886,10],[2438,-897,12]])
    broadleaf(s,x,z,h,h>10)
}

// Harberton House and its gate lodge by 1909 (Oxford City, Headington
// Hill Conservation Area Appraisal, Part 3). East and south planting
// follows SP 532–533 071–072. Jean Cottage served High Wall by the
// 1911 census (Headington History, Pullens Lane). The modern Earth
// view shows the old cottage plan and canopies, but Rolfe Place has
// replaced Harberton itself. Its bay heights and materials are inferred.
function harberton(s){
  const lodge=run(2313.37,-781.96,2316.01,-772.67)
  const rear=shell(lodge,5.67,3.78,2.84,red,tile)
  for(const p of [lodge,rear]){
    p.box(0,3.048,.04,lodge.w,1.42,.088,rust)
    door(p,0,1.13,2.19,oak)
    for(const k of sides)opening(p,k*2.67,1.544,1.81,1.53,3,3)
  }
  for(const k of sides){
    const g=face(lodge,k*lodge.w/2,-2.835,k*pi/2)
    g.box(0,3.201,.071,5.67,1.188,.162,rust)
    for(const j of sides)g.beam(2.98*j,3.61,.22,0,6.76,.22,.16,trim)
    opening(g,0,4.43,1.52,1.36,2,3)
    opening(g,0,1.54,1.83,1.51,3,3)
  }
  stack(lodge,2.18,6.13,-2.83,3,rust)
  const main=house(2323.1,-704.83,2339.5,-709.11,9.29,6.62,3.61,red,1,'bay')
  for(const k of sides){
    const end=face(main,k*main.w/2,-4.65,k*pi/2)
    opening(end,0,7.55,1.56,1.62,2,3)
    for(const j of sides){
      end.beam(4.82*j,6.48,.173,0,10.38,.173,.173,trim)
      if(k>0)for(const y of [1.67,4.92])opening(end,j*2.34,y,1.74,1.7,3,3)
    }
  }
  house(2319.44,-722.47,2321.71,-713.92,10.97,6.38,3.47,rust,1,'bay')
  house(2339.71,-709.22,2349.22,-711.7,6.87,4.17,2.23,red)
  const cottage=house(2265.81,-649.42,2247.39,-650.18,6.98,5.18,2.74,red,1)
  house(2247.19,-628.62,2266.04,-627.84,7.17,5.3,2.7,rust,1)
  const link=run(2254.14,-642.72,2253.82,-635.63)
  yard(link,10.96,4.26,rust,tile)
  stack(cottage,3,7.47,-3.49,2,rust)
  yard(run(2210.14,-652.21,2225.72,-651.52),5.32,2.83,rust,slate)
  yard(run(2200.94,-654.16,2205.06,-653.92),4.18,2.42,oak,slate)
  path([[2294,-781],[2304,-776],[2313,-757],[2323,-744],[2326,-733],[2317,-729],[2322,-724]],2.78)
  path([[2316,-754],[2335,-743],[2353,-729],[2351,-716],[2347,-712]],2.08)
  path([[2117,-546],[2159,-559],[2205,-563],[2242,-562],[2243,-620],[2244,-639],[2254,-639]],1.74)
  path([[2243,-621],[2258,-622],[2267,-622],[2267,-648],[2336,-645],[2389,-642]],1.59)
  path([[2267,-622],[2267,-565],[2280,-555],[2365,-546]],1.52)
  hedges([[[2109,-669],[2104,-729],[2101,-785]],[[2113,-649],[2162,-657],[2200,-660],[2262,-656],[2359,-653]],
    [[2210,-649],[2210,-623],[2239,-622]],[[2210,-623],[2211,-564],[2238,-564]],
    [[2245,-563],[2263,-562],[2266,-621]],[[2237,-765],[2253,-734],[2258,-658]],
    [[2323,-772],[2338,-748],[2349,-740]],[[2369,-777],[2379,-750],[2371,-695],[2361,-653]],
    [[2274,-638],[2273,-604],[2359,-597],[2361,-638]]])
  for(const [x,z,h] of [[2114,-751,8],[2108,-732,11],[2118,-719,9],[2114,-707,9],[2119,-695,10],
    [2115,-686,10],[2117,-676,8],[2230,-755,9],[2238,-757,8],[2240,-746,9],[2266,-724,11],
    [2261,-711,10],[2270,-699,9],[2261,-685,11],[2270,-673,12],[2263,-661,10],[2281,-792,10],
    [2303,-783,9],[2325,-784,10],[2335,-762,8],[2349,-723,9],[2358,-714,11],[2361,-707,9],
    [2331,-700,10],[2337,-698,8],[2357,-688,10],[2269,-615,8],[2269,-613,10],[2241,-566,9],
    [2221,-570,7],[2189,-572,10],[2163,-565,8],[2137,-555,9],[2143,-580,11],[2132,-588,7]])
    broadleaf(s,x,z,h,h>9)
  for(let i=0;i<9;i++)for(let j=0;j<5;j++){
    if((j===0&&i<2)||(j===3&&i%3===1))continue
    const x=2278+i*9.44+Math.cos(i+j)*2.4,z=[-669,-659,-639,-627,-610][j]+Math.sin(i+j*4)*2.67
    const h=6+(3*i+j*2)%7
    if((i+j)%3)tree(s,x,z,h)
    else broadleaf(s,x,z,h,true)
  }
}

export function newMarston(s){
  william(s)
  ferryAndEdgeway(s)
  mainRoad(s)
  postOffice()
  somerset(s)
  mission()
  tilehurst(s)
  cultivation(s)
  wadham(s)
  hillside(s)
  cowley(s)
  harberton(s)
  plots(s)
}
