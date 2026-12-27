import {run,face,sides,groundLevel,oak,iron} from '../../architecture/range.js'
import {mitres} from '../../survey/streetProfile.js'
import {curbridgeProfiles,outskirtsPaths} from '../../survey/curbridge.js'
import {current} from '../../landscape/v2/season.js'
import {parcel,path,gravel,clay,oval} from '../../landscape/cover.js'
import {gateWear} from '../../landscape/v2/wear.js'
import {gateSet} from './curbridgeWalls.js'

const shoulder={colour:'#aa996f',height:.025,priority:8}
const dry={colour:'#9a9a58',height:.119*current.growth,priority:1}
const swale={colour:'#788744',height:.291*current.growth,priority:2}
const cut={colour:'#94904d',height:.072*current.growth,priority:3}
const trackEdge={...dry,priority:21}
const tilth={colour:'#a48a66',height:0,priority:22}
const loam={colour:'#967f5d',height:0,priority:23}
const wear={colour:'#b79e75',height:0,priority:23}

// Each edge follows its own surveyed offset. Gravel wears into a narrow
// strip of ochre earth, then short turf and a deeper wet margin on the
// clay. No flag strip or city kerb. Drain runs and use wear are inferred.
function edges(rows,index){
  const normals=mitres(rows),track=index===3||index===4
  function point(i,k,r){
    const [a,b,w]=rows[i],[x,z]=normals[i]
    return [a+x*k*(w/2+r),b+z*k*(w/2+r)]
  }
  for(const k of sides){
    const margin=i=>rows[i][k<0?3:4]
    for(let i=1;i<rows.length;i++){
      if(index===2&&(i===18||i===19))continue
      const a=margin(i-1),b=margin(i)
      function strip(l,r,L,R,material){
        parcel([point(i-1,k,l),point(i-1,k,r),point(i,k,R),point(i,k,L)],material)
      }
      const wet=index===0&&k===-1&&i<10||index===1&&i>6&&i<18||
        index===2&&i>20&&i<27||index===4||index===6&&i<7&&k===1
      strip(-.39,.48,-.39,.48,shoulder)
      strip(.3,a,.3,b,dry)
      if(wet&&a>2.65&&b>2.65)strip(a-1.77,a-.25,b-1.77,b-.25,swale)
      if(index===7||index===1&&i<6||index===0&&i>8&&i<19)
        strip(.2,1.79,.2,1.79,cut)
      if(track){
        // The orchard road closes to barely three metres. Let the
        // turf come in over the edges of the wider gravel underlay.
        strip(-.23,1.12,-.23,1.12,trackEdge)
        strip(-rows[i-1][2]/2,-.19,-rows[i][2]/2,-.19,tilth)
        // Traces of two wheels, with a strip of grass returning down
        // the middle of the long farm road below the railway.
        const p=j=>point(j,k,.794-rows[j][2]/2)
        path([p(i-1),p(i)],.56,index===3?wear:loam)
        if(k>0&&index===4&&i>=3&&i<15)
          path([rows[i-1].slice(0,2),rows[i].slice(0,2)],.772,{...cut,priority:23})
      }
    }
    for(const [i,[a,b,,,,gate]] of rows.entries())if(gate===(k<0?'L':'R')){
      const [u,v]=normals[i],h=Math.hypot(u,v),x=v/h,z=-u/h
      const [A,B]=point(i,k,margin(i))
      const from=[A-2.34*x,B-2.34*z],to=[A+2.34*x,B+2.34*z]
      gateSet(...from,...to,k)
      gateWear({from,to})
      parcel([[a-x*3.66,b-z*3.66],[a+x*3.66,b+z*3.66],[A+x*2.248,B+z*2.248],
        [A-x*2.248,B-z*2.248]],wear)
      path([[A,B],point(i,k,margin(i)+5.64)],2.81,loam)
    }
  }
}

// On OS 78 the broken path crosses the thin double line without
// diverting along it. Take a covered drain here. On 301 the F.B. mark
// is explicit. Its little timber walk crosses the boundary ditch.
function crossing(x,z,X,Z,stone){
  const f=run(x,z,X,Z),n=stone?4:11,w=f.w/n
  const y=u=>groundLevel(f,u,0)
  for(let i=0;i<n;i++){
    const u=w*(i+.5)-f.w/2,a=y(u-w/2),b=y(u+w/2)
    f.box(u,(a+b)/2-.027,0,Math.hypot(w,b-a)-.006,.137,1.76,
      stone?'#ab9e88':'#897256',0,Math.atan2(b-a,w))
  }
  for(const k of sides){
    for(const side of sides){
      const u=side*(f.w/2-.16)
      if(stone)f.box(u,y(u)-.42,k*.911,.663,1.081,.362,'#ab987f')
      f.box(u,y(u)+.381,k*.921,.127,1.442,.138,oak)
    }
    f.beam(-f.w/2,y(-f.w/2)+1,k*.921,f.w/2,y(f.w/2)+1,k*.921,.098,oak)
    f.beam(-f.w/2,y(-f.w/2)-.08,k*.811,f.w/2,y(f.w/2)-.08,k*.811,.182,oak)
    f.obstacle(0,k*.921,f.w,.137)
  }
}

function guide(a,b,angles){
  // G.P. recorded, face legends unverified. Leave the blades plain.
  const f=run(a-.5,b,a+.5,b)
  f.box(0,1.161,0,.153,3.219,.153,'#d7ceb8')
  f.box(0,.052,0,.167,1.16,.17,iron)
  f.ball(0,2.811,0,.096,.101,.096,iron)
  f.obstacle(0,0,.175,.175)
  angles.forEach((angle,i)=>{
    const g=face(f,0,0,angle)
    g.box(.632,2.563-.192*i,0,1.187,.171,.062,'#dbd3bd')
    g.box(.586,2.492-.192*i,.029,1.071,.021,.029,iron)
  })
  oval(a,b,.961,.812,0,loam)
}

export function curbridgeLanes(){
  curbridgeProfiles.forEach(edges)
  // OS smithy, 84 and 273. Keep two islands of turf amid broad,
  // overlapping gravel fans. Elford POX0164348 shows the rutted edge.
  for(const plan of [
    [[-17655,-2119],[-17632,-2134],[-17625,-2122],[-17608,-2099],[-17644,-2109]],
    [[-17597,-2089],[-17549,-2079],[-17542,-2067],[-17594,-2056]],
    [[-18018,-1753],[-18002,-1764],[-17982,-1766],[-18008,-1735],[-18018,-1731]]
  ])parcel(plan,gravel)
  parcel([[-17590,-2082],[-17569,-2071],[-17590,-2063]],{...cut,priority:22})
  parcel([[-17639,-2116],[-17630,-2120],[-17628,-2111]],{...cut,priority:22})
  guide(-17585,-2072,[-.49,2.73,3.69])
  guide(-16343,-1113,[2.44,-2.44,.38])
  for(const [a,b,A,B,w] of [
    [-18005,-1833,-17994,-1831,3.06],[-18010,-1791,-18003,-1791,3.4],
    [-17979,-1765,-17979.62,-1779,3.12],[-18012,-1757,-18021,-1757,2.936],
    [-18076,-1594,-18071,-1589,3.48],[-18098,-1550,-18083,-1547,3.85],
    [-17613,-2169,-17623,-2174,3.27],[-17623,-2174,-17634,-2163,2.48],[-17585,-2187,-17584,-2197,3.46],
    [-17857,-2241,-17856.45,-2247,1.9],[-16769,-2816,-16766,-2806,4.27]
  ])path([[a,b],[A,B]],w,wear)
  // Pinch marks where the shoulder broadens at an opposing cart.
  for(const [a,b,r] of [[-17973,-2098,1.37],[-17696,-1858,-.789],[-16826,-1490,.994],
    [-17034,-2667,-.79],[-17385,-2390,-.902],[-16613,-1022,-.11]])
    oval(a,b,5.4,1.51,r,shoulder)
  for(const [line,w] of outskirtsPaths.slice(4,7)){
    path(line,w+.82,{...cut,priority:12})
    path(line,w,{...clay,colour:'#af9c70',priority:21},'track')
  }
  // Damp approaches widen where a boot leaves the boards for the clay.
  // Use the actual survey alignment, no raised slab across the field.
  for(const [x,z,t] of [[-17744,-2016,-.87],[-17739,-2021,-.87],
    [-16750.25,-1562.35,-1.4],[-16749.06,-1567.35,-1.28]])
    oval(x,z,1.98,.911,t,loam)
  crossing(-17743.89,-2015.87,-17739.51,-2021.06,true)
  crossing(-16750.2,-1562.95,-16749.18,-1566.9,false)
}
