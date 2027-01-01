import {Mesh,MeshLambertMaterial} from 'three'
import {coachParts} from '../activity/coachwork.js'
import {wheelPair} from '../activity/coachGear.js'
import {placed,retain} from '../core/placement.js'
import {material,reliefColour,boardColour} from './materials.js'
import {loft,revolve,samples,sweep} from './geometry/surfaces.js'
import {timber} from './craft/timber.js'
import {pi,sides} from './range.js'

const oak=material('wood','#74553a'),elm=material('wood','#9c7047')
const pitch=material('wood','#40352c'),timbers=[oak,elm,material('wood','#836047')]
const iron=material('iron','#343431'),oil=material('iron','#625449')
const rope=material('wood','#b4976a'),end=material('wood','#b28a59')
const round=r=>samples(10,t=>[r*Math.cos(2*pi*t),r*Math.sin(2*pi*t)],true)
const solid={caps:true,smooth:false,range:800}

function dog(f,x,y,z,k){
  f.cyl(x,y,z,.022,.022,.006,iron,12,0,pi/2)
  f.cyl(x,y,z+.009*k,.013,.013,.016,oil,6,0,pi/2)
}

// A working boat during replanking. The elm bottoms run athwartships,
// the long oak strakes follow the swims. Interpolate between the chosen
// end stations of the hull, leaving the uphill planking off amidships.
export function boatStocks(p,stations){
  const f=retain(p,'stocks'),base=1.275
  function at(x){
    const i=stations.findIndex(row=>row[0]>=x)
    if(i===0)return stations[0]
    const a=stations[i-1],b=stations[i]
    return a.map((u,j)=>u+(b[j]-u)*(x-a[0])/(b[0]-a[0]))
  }
  // Face off the sleepers together, even where the yard falls to water.
  for(const x of [-8.03,-5.04,-2.05,.94,3.93,6.92,8.84]){
    const bottom=at(x)[3]
    for(const k of sides)f.box(x,-.126,k*.78,.536,.648,.661,pitch)
    timber(f,[x,.303,-1.57],[x,.303,1.57],{width:.246,depth:.291,colour:oak,chamfer:.008})
    for(const k of sides){
      const z=k*(bottom+.123)
      f.box(x,.481,z,.218,.129,.21,oak)
      f.box(x,.55,z,.191,.016,.204,iron)
      for(const v of sides)f.cyl(x+.067*v,.563,z,.015,.015,.014,oil,6)
    }
  }
  const left=stations[0][0],right=stations.at(-1)[0],n=Math.ceil((right-left)/.307)
  for(let i=0;i<n;i++){
    const a=left+(right-left)*i/n,b=left+(right-left)*(i+1)/n
    loft(f,boardColour(i%3===2?'#76533a':'#896642',([x,y,z])=>[z,x+y]),[a+.001,b-.001].map(x=>{
      const w=at(x)[3]
      return [[-w,.423],[w,.423],[w,.516],[w-.004,.521],[.004-w,.521],[-w,.516]].map(([z,y])=>[x,y,z])
    }),solid)
  }
  const breadth=([x,r,h,t],u)=>t+(r-t)*u
  const lift=([x,r,h],u)=>.521+(base+h-.521)*u
  const frames=samples(23,t=>at(left+.72+(right-left-1.46)*t))
  for(const row of frames){
    const [x,r,h,t]=row
    f.box(x,.576,0,.101,.11,2*t-.088,oak)
    for(const k of sides){
      const z=k*(t-.074),Z=k*(r-.074)
      timber(f,[x,.576,z],[x,base+h-.052,Z],{width:.104,depth:.099,colour:oak,chamfer:.005})
      f.beam(x,.578,z*.61,x,.879,z+.22*(Z-z),.094,oak)
      for(const u of [.128,.764]){
        const y=lift(row,u)
        dog(f,x,y,k*(breadth(row,u)-.127),-k)
      }
    }
  }
  for(const k of sides){
    for(let j=0;j<6;j++){
      const a=j/6,b=(j+1)/6
      const lengths=k<0&&j>1&&j<5?[[left,-5.18],[5.56,right]]:[[left,-5.18],[-5.18,5.56],[5.56,right]]
      for(const [l,r] of lengths){
        const rows=stations.filter(([x])=>x>=l&&x<=r)
        const colour=boardColour(j===0?pitch:j===1&&k<0?end:timbers[j%3],([x,y,z])=>[x,y+z])
        loft(f,colour,rows.map(row=>[[a,-.022],[a,.038],[a+.004,.043],
          [b-.005,.043],[b-.001,.038],[b-.001,-.022]].map(([u,d])=>
            [row[0],lift(row,u),k*(breadth(row,u)+d)])),solid)
        for(const row of frames){
          if(row[0]<l||row[0]>r)continue
          for(const u of [a+.033,b-.033])
            f.cyl(row[0],lift(row,u),k*(breadth(row,u)+.045),.009,.009,.007,iron,8,0,pi/2)
        }
      }
    }
    loft(f,boardColour(pitch,([x,y,z])=>[x,y+z]),stations.map(([x,r,h])=>
      [[-.127,-.052],[.049,-.052],[.049,.01],[.041,.018],[-.12,.018],[-.127,.011]]
        .map(([d,u])=>[x,base+h+u,k*(r+d)])),solid)
    const x=k<0?left:right
    f.box(x,1.329,0,.115,1.704,.125,pitch)
    for(const u of [.581,1.482,1.999])f.box(x,u,0,.132,.069,.141,iron)
  }
  for(const x of [-5.18,.94,5.56]){
    const [,r,h]=at(x)
    f.box(x,base+h+.061,0,.116,.086,2*r+.24,elm)
    for(const k of sides)f.cyl(x,base+h+.102,k*(r-.057),.014,.014,.022,iron,8)
  }
  f.obstacle((left+right)/2,0,right-left+.15,3.14)
}

// Free-standing two-cheek jib. Tie rods leave the pin clear for a
// grooved sheave. Bring the standing fall up from the ratchet drum,
// over the top lead and round the bill. Dimensions inferred.
export function wharfCrane(p,reach,hook){
  const f=retain(p,'yard-derrick',380)
  f.cyl(0,-.198,0,.923,1.03,.752,material('weatheredAshlar','#ae9b7d'),16)
  revolve(f,reliefColour(iron),[[.164,.78],[.218,.78],[.226,.769],[.226,.492],
    [.237,.492],[.291,.492],[.297,.44],[.331,.343],[.406,.336],[.41,.311]],
    {steps:32,caps:true,creases:[1,3,4,5,8]})
  for(let i=0;i<12;i++){
    const a=i*pi/6,x=.659*Math.cos(a),z=.659*Math.sin(a)
    f.cyl(x,.233,z,.041,.041,.014,oil,16)
    f.cyl(x,.251,z,.025,.025,.033,iron,6)
  }
  timber(f,[0,.34,0],[0,5.41,0],{width:.406,depth:.397,chamfer:.026,colour:pitch})
  for(const y of [.469,.921,2.207,4.692,5.224])f.box(0,y,0,.431,.108,.419,iron)
  for(const k of sides){
    const z=k*.171
    timber(f,[-.12,.901,z],[-reach,4.828,k*.118],{width:.221,depth:.156,chamfer:.012,colour:oak})
    timber(f,[0,2.183,z],[-reach*.613,3.281,z],{width:.173,depth:.147,chamfer:.009,colour:oak})
    f.beam(0,5.232,z,-reach,4.828,k*.118,.044,iron)
    f.box(-reach,4.828,k*.133,.381,.207,.063,iron,0,-.291)
    f.cyl(-reach,4.828,k*.19,.056,.056,.057,oil,12,0,pi/2)
    timber(f,[.093,.449,k*.272],[.73,1.37,k*.31],{width:.104,depth:.093,colour:pitch,chamfer:.006})
    f.beam(.047,1.43,k*.273,.73,1.37,k*.31,.112,oak)
    const drum=.567
    f.cyl(drum,1.316,k*.26,.254,.254,.037,iron,24,0,pi/2)
    f.cyl(drum,1.316,k*.385,.136,.136,.037,oil,20,0,pi/2)
    for(let j=0;j<18;j++){
      const a=j*pi/9
      f.box(drum+.136*Math.cos(a),1.316+.136*Math.sin(a),k*.385,.028,.019,.036,iron,0,a)
    }
    f.cyl(drum,1.316,k*.428,.047,.047,.113,iron,16,0,pi/2)
    f.beam(drum,1.316,k*.478,.813,1.09,k*.478,.041,iron)
    f.cyl(.813,1.09,k*.593,.032,.032,.238,elm,12,0,pi/2)
    for(const y of [.469,.921,2.207,4.692,5.224])dog(f,0,y,k*.213,k)
  }
  f.cyl(.567,1.316,0,.173,.173,.723,oak,26,0,pi/2)
  for(let i=-7;i<=7;i++)f.cyl(.567,1.316,i*.031,.202,.202,.029,rope,28,0,pi/2)
  f.cyl(.317,5.232,0,.118,.118,.116,iron,22,0,pi/2)
  f.beam(.317,5.232,0,0,5.243,0,.061,iron)
  f.cyl(-reach,4.828,0,.165,.165,.142,iron,24,0,pi/2)
  for(const k of sides)f.cyl(-reach,4.828,k*.056,.194,.194,.028,oil,24,0,pi/2)
  const path=[[.774,1.316,0],...samples(12,t=>[.317+.132*Math.cos(t*pi/2),5.232+.132*Math.sin(t*pi/2),0]),
    ...samples(16,t=>[-reach-.179*Math.sin(t*pi/2),4.828+.179*Math.cos(t*pi/2),0]),[-reach-.179,2.643,0]]
  sweep(f,reliefColour(rope),path,round(.016),{up:[0,0,1],closed:true,smooth:true})
  hook(p,-reach-.179,2.643,0,.3)
  f.obstacle(.041,0,1.92,1.86)
}

// Use the carriage builder's dished felloes, stocks and iron tyres.
let cartWheels
export function wharfCart(p){
  const f=retain(p,'coal-cart')
  if(!cartWheels){
    const [{geometry}]=coachParts(s=>wheelPair(s,0,.677,'#915139',.87,12))
    cartWheels=new Mesh(geometry,new MeshLambertMaterial({vertexColors:true}))
  }
  f.add(cartWheels.clone())
  const red=material('paint','#814634')
  f.box(0,.677,0,.126,.112,1.74,iron)
  for(let j=-4;j<=4;j++)f.box(0,.842,.149*j,2.173,.061,.146,timbers[(j+4)%3])
  for(const k of sides){
    const v=k*.691
    for(let j=0;j<4;j++){
      f.box(0,.927+j*.117,v,2.265,.113,.047,red)
      f.box(1.11*k,.927+j*.117,0,.049,.113,1.334,red)
    }
    f.box(0,.768,v,.128,.119,.115,iron)
    f.box(0,.781,.424*k,2.327,.102,.109,oak)
    timber(f,[.51,.78,k*.455],[3.66,.423,k*.536],{width:.094,depth:.079,chamfer:.011})
    for(const x of [-1.035,-.25,.83]){
      f.box(x,1.074,k*.722,.057,.591,.021,iron)
      for(const y of [.829,.936,1.269])dog(f,x,y,k*.736,k)
    }
    f.box(-1.142,1.066,k*.443,.024,.527,.048,iron)
    f.box(0,1.336,v,2.287,.039,.068,oak)
  }
  f.box(1.043,.359,0,.096,.726,.105,oak)
  f.obstacle(1.217,0,4.91,1.91)
}

// The two stages stay independent. Pay the chain out on the far
// side of the ferry so a loaded carrier can cross over it.
export function chainFerry(p){
  const f=retain(p,'chain-ferry')
  const r=2.45
  const rise=x=>.164*(Math.max(0,Math.abs(x)-1.77)/.68)**2
  const width=x=>.691-rise(x)*.439
  for(let i=0;i<26;i++){
    const x=r*((i+.5)/13-1),a=x-r/26+.002,b=x+r/26-.002
    loft(f,boardColour(i%3?'#855d3f':'#996f49',([x,y,z])=>[z,x+y]),[a,b].map(u=>
      [[0,-.184],[1,-.184],[1,-.114],[0,-.114]].map(([s,y])=>[u,y+rise(u),width(u)*(s*2-1)])),solid)
  }
  for(const k of sides){
    for(let i=0;i<4;i++){
      const y=-.124+i*.14
      const rows=samples(36,t=>{
        const x=r*(2*t-1),v=rise(x)*.41
        return [[-.044,.004],[.006,.004],[.006,.131],[0,.137],[-.044,.137]]
          .map(([d,h])=>[x,y+h+v,k*(width(x)+d)])
      })
      loft(f,boardColour(i%2?pitch:oak,([x,y,z])=>[x,y+z]),rows,solid)
    }
    for(let i=-3;i<=3;i++){
      const x=i*.651
      f.box(x,.191,k*(width(x)-.072),.068,.506,.061,oak)
      for(const h of [.093,.356])dog(f,x,h,k*(width(x)+.012),k)
    }
    f.box(k*(r-.027),.268,0,.064,.46,1.239,pitch)
    f.box(k*(r-.023),.51,0,.094,.046,1.321,iron)
    f.box(k*1.31,.425,0,.31,.055,1.311,elm)
    f.box(k*1.31,.234,-.532,.081,.363,.064,oak)
    f.box(k*1.31,.234,.532,.081,.363,.064,oak)
  }
  for(const x of [-1.952,0,1.952])f.box(x,-.068,0,.074,.116,1.261,oak)
  for(let i=-3;i<=3;i++)f.box(0,.013,.159*i,3.977,.047,.155,timbers[(i+3)%3])
  for(const [z,w] of [[-1.54,3.52],[7.39,3.73]]){
    for(const k of sides){
      f.box(0,.314,z+k*.512,w,.151,.113,pitch)
      for(const a of sides){
        f.cyl(a*(w/2-.205),-.117,z+k*.52,.105,.132,1.157,oak,12)
        f.cyl(a*(w/2-.205),.409,z+k*.52,.114,.114,.067,iron,12)
      }
    }
    const n=Math.ceil(w/.178)
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5)
      f.box(x,.419,z,w/n-.006,.062,1.373,timbers[i%3])
      for(const k of sides)f.cyl(x,.451,z+k*.512,.009,.009,.007,iron,7)
    }
  }
  for(const z of [-1.92,7.49]){
    f.cyl(-1.68,.301,z,.102,.128,1.559,oak,12)
    f.cyl(-1.68,1.021,z,.112,.112,.087,iron,12)
  }
  for(const k of sides){
    f.box(-1.68,.516,k*.643,.192,.214,.143,iron)
    f.cyl(-1.68,.631,k*.643,.062,.062,.221,oil,16,pi/2)
  }
  const path=[[-1.68,.914,-1.92],[-1.68,.697,-.643],[-1.68,.663,0],[-1.68,.697,.643],
    [-1.68,-.273,.873],[-1.68,-1.221,1.693],[-1.68,-1.327,4.673],[-1.68,-.261,6.94],[-1.68,.914,7.49]]
  let link=0
  for(let i=1;i<path.length;i++){
    const [,y,z]=path[i-1],[,Y,Z]=path[i],l=Math.hypot(Y-y,Z-z),n=Math.round(l/.074)
    const c=(Z-z)/l,s=(Y-y)/l
    for(let j=0;j<n;j++,link++){
      const t=(j+.5)/n,a=link%2===0
      const loop=samples(14,u=>{
        const d=.025*Math.cos(2*pi*u),v=.049*Math.sin(2*pi*u)
        return [-1.68+(a?d:0),y+t*(Y-y)+s*v+(a?0:c*d),z+t*(Z-z)+c*v-(a?0:s*d)]
      },true)
      sweep(f,reliefColour(iron),loop,round(.006),{up:a?[0,c,-s]:[1,0,0],loop:true,closed:true,smooth:true,range:185})
    }
  }
  f.beam(-2.391,.591,.326,2.416,.593,-.472,.057,elm)
}

// One weighing plate between edge irons. The narrow gap behind the
// wearing boards belongs to the moving bed. Leave both approaches free.
export function weighTable(p,w,d){
  const f=retain(p,'weigh-table'),n=Math.ceil(w/.218)
  f.box(0,-.058,0,w+.143,.212,d+.145,iron)
  for(const k of sides){
    f.box(k*(w/2+.036),.066,0,.072,.047,d+.144,oil)
    f.box(0,.066,k*(d/2+.036),w,.047,.072,oil)
    f.box(0,.088,k*(d/2-.065),w-.041,.027,.078,iron)
    for(let i=0;i<=10;i++)f.cyl((w-.263)*(i/10-.5),.102,k*(d/2-.064),.014,.014,.009,oil,6)
  }
  for(let i=0;i<n;i++){
    const x=(w-.034)*((i+.5)/n-.5)
    f.box(x,.069,0,(w-.034)/n-.005,.053,d-.222,timbers[i%3])
    for(const k of sides)f.cyl(x,.098,k*(d/2-.212),.011,.011,.009,iron,8)
  }
}

// A replacement strake on two trestles. Clamp the plank at one end
// and let the far arris overhang the bearers for the plane.
export function shipwrightBench(p){
  const f=retain(p,'shipwright-bench')
  for(const x of [-1.28,1.28]){
    for(const k of sides){
      timber(f,[x,-.127,k*.421],[x,.721,k*.217],{width:.091,depth:.082,chamfer:.004,colour:oak})
      f.box(x,.703,k*.227,.099,.047,.111,iron)
      f.cyl(x+.056,.703,k*.227,.013,.013,.021,oil,6,pi/2)
    }
    f.box(x,.229,0,.063,.092,.659,pitch)
    f.box(x,.751,0,.125,.108,.832,oak)
  }
  timber(f,[-2.08,.849,0],[2.08,.849,0],{width:.088,depth:.369,chamfer:.005,colour:elm})
  f.box(-1.29,.826,.233,.056,.453,.051,iron)
  for(const y of [.626,1.029])f.box(-1.29,y,.128,.057,.056,.245,iron)
  f.cyl(-1.29,1.033,.061,.014,.014,.276,oil,14)
  f.cyl(-1.29,.908,.061,.041,.041,.022,iron,14)
  f.cyl(-1.29,1.153,.061,.013,.013,.207,oak,12,pi/2)
  const plane=placed(f,.706,0,.211,.894)
  timber(plane,[-.215,.035,0],[.215,.035,0],{width:.067,depth:.098,colour:oak,chamfer:.004})
  plane.box(.021,.084,0,.019,.16,.072,oil,0,-.63)
  plane.box(.047,.083,0,.033,.101,.063,elm,0,-.61)
  plane.cyl(-.148,.103,0,.02,.016,.082,oak,10)
  plane.ball(-.148,.136,0,.027,.021,.026,elm)
  for(let i=0;i<4;i++){
    const shaving=samples(32,t=>{
      const r=.014+.007*t,a=pi*(.5+3.8*t)
      return sides.map(k=>[.248-.067*i+r*Math.cos(a),.917+r*Math.sin(a),.021*k+.018*t-i*.029])
    })
    loft(f,reliefColour('#c5a47b','wood'),shaving,{closed:false,smooth:true,range:185})
  }
  f.obstacle(0,0,4.16,.815)
}
