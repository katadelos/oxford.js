import {standlakeMargins,standlakeTracks,rackWalk} from '../../survey/standlake.js'
import {mitres} from '../../survey/streetProfile.js'
import {parcel,path,oval,gravel,clay} from '../../landscape/cover.js'
import {Color} from 'three'
import {mouldings,patch} from '../../architecture/nearby.js'
import {current} from '../../landscape/v2/season.js'
import {random} from '../../landscape/v2/wood.js'
import {run,face,groundLevel,sides} from '../../architecture/range.js'
import {heightAt} from '../../landscape/terrain.js'
import {world} from '../../survey/southRoads.js'
import {fieldEntries,brightWalls,highWalls} from './standlakeWalls.js'

const grazed={colour:'#858f48',height:.091,priority:4}
const drain={colour:'#6c7541',height:.235,priority:6}
const edge={colour:'#a29269',height:.024,priority:8}
const flint={colour:'#b7a682',height:0,priority:9}
const earth={colour:'#947b55',height:0,priority:12}

// Preserve the change of section from bank to bank. The surface below
// the wheel tracks is continuous with the shoulders. No edge stands
// above the carriageway. Ruts inferred from POX0200458 by the Manor.
function margins(rows,wet=false){
  const normals=mitres(rows)
  for(const k of sides){
    const offset=(i,v)=>{
      const [a,b]=rows[i],[x,z]=normals[i]
      return [a+k*x*v,b+k*z*v]
    }
    const bank=rows.map((r,i)=>offset(i,r[2]/2+r[k<0?3:4]))
    const kerb=rows.map((r,i)=>offset(i,r[2]/2))
    const track=rows.map((r,i)=>offset(i,r[2]/2-.93))
    for(let i=1;i<rows.length;i++){
      parcel([bank[i-1],bank[i],kerb[i],kerb[i-1]],grazed)
      parcel([kerb[i-1],kerb[i],rows[i].slice(0,2),rows[i-1].slice(0,2)],flint)
      if(wet&&rows[i][k<0?3:4]>1.92&&rows[i-1][k<0?3:4]>1.92)
        path([bank[i-1],bank[i]],.86,drain)
    }
    path(kerb,.93,edge)
    path(track,.43,{colour:'#ac966f',height:0,priority:10})
  }
}

// Small crossing of the mill bypass, OS SP4003 F.B. The sill follows
// the two dry ends. Span, rail form and distance between piles inferred.
const [,west,east]=rackWalk
const dx=east[0]-west[0],dz=east[1]-west[1],span=Math.hypot(dx,dz)
const half=span/2,c=dx/span,s=dz/span
// The bypass is below the impounded mill channel. The two DTM
// landings are at 1.19 and 1.56 m. Keep the plank top about .7 m
// above the bypass, with the longer western rise below one in ten.
const top=1.93
function level(x){
  if(Math.abs(x)<=6.3)return top
  const h=heightAt(...world(...(x<0?west:east)))+.034
  return top+(h-top)*(Math.abs(x)-6.3)/(half-6.3)
}
export function rackDeck(a,b){
  if(a< -10626||a> -10596||b<3439||b>3453)return null
  const u=a-west[0],v=b-west[1],x=c*u+s*v-half,z=c*v-s*u
  return Math.abs(x)<=half&&Math.abs(z)<1.02?Math.max(level(x),heightAt(...world(a,b))):null
}

function footbridge(){
  const f=run(...west,...east),h=top-f.datum,oak='#706046'
  for(const k of sides){
    const y=level(k*half)-f.datum,angle=k*Math.atan2(y-h,half-6.3)
    f.box(k*(half+6.3)/2,(y+h)/2-.103,0,Math.hypot(half-6.3,y-h)+.07,.206,2.04,'#a99470',0,angle)
    for(const j of sides)f.box(k*5.56,h-1.24,.81*j,.225,3.21,.216,oak)
    f.box(k*5.56,h-.3,0,.234,.251,2.11,oak)
    f.box(0,h-.194,k*.738,12.71,.25,.185,oak)
    for(const x of [-6.12,-3.06,0,3.06,6.12])f.box(x,h+.36,k*1.03,.121,1.57,.12,oak)
    for(const y of [.54,1])f.box(0,h+y,k*1.03,12.55,.101,.088,oak)
    f.obstacle(0,k*1.03,12.55,.12)
  }
  for(let j=0;j<48;j++)f.box((j-23.5)*.2625,h-.054,0,.258,.108,2.07,j%3?'#93836b':'#9c896d')
}

// Unlettered guide posts at GP marks. Arm bearings follow the roads.
// The pump at Brighthampton is separately set back from the junction.
function guide(a,b,bearings){
  const f=run(a-.5,b,a+.5,b),wood='#cec5a9'
  f.box(0,1.21,0,.157,3.35,.157,wood)
  f.cyl(0,2.93,0,.033,.168,.18,wood,4)
  f.obstacle(0,0,.225,.225)
  for(const [i,bearing] of bearings.entries()){
    const arm=face(f,0,0,(90-bearing)*Math.PI/180)
    arm.box(.57,2.7-i*.182,0,1.03,.161,.055,wood)
  }
  oval(a,b,.67,.52,0,clay)
}

// Short turf lips between the cartway and the worn walk, fading out
// before each access. The wheel side is spare and low. Let the longer
// grass run into the foot of the wall. The central green was grazed.
// OS margins on plots 99–104, 139, 143 and 241. Growth estimated.
function turf(){
  const greens=['#868b46','#93924b','#777f3e','#8c9145'].map(c=>new Color(c))
  const blade=new Color('#a8ae5d'),worn=new Color('#9e9557')
  for(const [a,b,A,B,left,right] of [
    [-12604.87,2897.4,-12605.41,2905.1,.93,.63],[-12604.37,2890.43,-12601.64,2876.46,.78,1.47],
    [-12595.7,2899.8,-12578,2905,.95,1.04],[-12594.71,2881,-12590,2872,.7,1.45],
    [-12608.4,2915.62,-12617.46,2942,.86,1.9],[-12578.2,2913.6,-12557.2,2919.6,1.7,1.06],
    [-12316.67,3085.26,-12324.74,3071.68,.95,.47],[-12313.47,3093.8,-12304.77,3108.62,.83,1.41],
    [-11561.75,3653.68,-11552.04,3645.09,1.12,.48],[-11578.69,3663.71,-11566.57,3657.1,1.35,.81],
    [-11325,3429,-11312.96,3417.64,.86,1.51],[-11306.95,3412.94,-11299.92,3406.39,1.76,1.37],
    [-11291.31,3397,-11270.24,3373,1.42,2.73],[-11252.04,3354.31,-11231.63,3333,1.96,1.12],
    [-11210.77,3313.4,-11192.27,3291.53,1.32,2.78],[-11189,3287,-11164,3254,3.1,1.34],
    [-11129.38,3181.84,-11129.81,3198,3.89,.67],[-11140.8,3170,-11138.6,3193,1.3,.57],
    [-11099.56,3196.93,-11081.69,3206.63,.89,1.98],[-10963,3264.13,-10926.93,3283.46,1.37,.86],
    [-10916.5,3298.72,-10883.91,3316.71,1.01,2.2],[-10871.32,3323.8,-10831.3,3346,1.76,1.54],
    [-10842.61,3331.51,-10826.36,3339,1.12,.71],[-10755,3372.47,-10729,3384.14,1.4,.85]
  ]){
    const f=run(a,b,A,B),draw=patch(f,280),tuft=mouldings(f,64)
    const n=Math.ceil(f.w/.69),rows=[],rand=random(Math.floor(a*139+b))
    for(let i=0;i<=n;i++){
      const t=i/n,x=f.w*(t-.5),u=Math.sin(t*Math.PI),end=Math.min(1,u*4)
      const w=(left+(right-left)*t)*(.19+.81*Math.sqrt(u))*(.91+.14*Math.sin(x+a))
      const h=.062*end+.027*Math.sin(t*11)*u-.061*(1-end)
      const line=[[-1.11,-.056],[-.74,h*.61],[.04,h],[.77,h*.76],[1.06,-.054]]
        .map(([k,y])=>{
          const z=w*(k+.29*(rand()-.5))
          return [x,groundLevel(f,x,z)+y+.025*(rand()-.5),z]
        })
      rows.push(line)
      if(u<.08)continue
      for(let j=0;j<8;j++){
        const p=x-rand()*.67,z=w*(rand()-.5)*1.78
        const y=groundLevel(f,p,z)-.008,l=(.092+rand()*.13)*current.growth
        const lean=rand()*.09
        tuft(j%3?greens[2]:blade,[p-.028,y,z],[p+.028,y,z+.025],[p+lean,y+l,z+.069])
        tuft(j%2?worn:greens[0],[p+.017,y,z-.023],[p-.014,y,z+.012],[p-.078,y+l*.79,z-lean])
      }
    }
    draw(greens[Math.floor(rand()*4)],rows)
  }
}

export function standlakeLanes(){
  turf()
  for(const [name,rows] of Object.entries(standlakeMargins))margins(rows,name==='rack'||name==='newbridge')
  for(const [line,width,,sections] of standlakeTracks){
    if(width<2){path(line,width,earth);continue}
    const normals=mitres(line)
    const side=(k,margin)=>line.map(([a,b],i)=>{
      const r=k*((sections?.[i].width??width)/2+margin)
      return [a+r*normals[i][0],b+r*normals[i][1]]
    })
    parcel([...side(-1,.47),...side(1,.47).reverse()],grazed)
    if(width>4.45)parcel([...side(-1,0),...side(1,0).reverse()],flint)
    for(const k of sides)path(line.map(([a,b],i)=>[a+.696*k*normals[i][0],b+.696*k*normals[i][1]]),.56,earth)
  }
  // Independent shoulders along the road and the folded-in lanes.
  for(const [a,b,w,d,t] of [[-12600,2904,8.4,6.1,.2],[-12511,2647,6.7,3.6,-.91],
    [-12178.75,3281.75,7.2,5.6,.7],[-11708,3736,9.3,5.7,.82],[-11512,3883,6.4,4.5,.64],
    [-11179,4181,6.53,4.9,.81],[-10652,3511,7.1,5.8,.76],[-11588,2502,6.1,5.1,.84],
    [-11394,2739,6.3,4.1,.73],[-11176,2908,6.1,4.8,.6],[-12356,2145,6.4,4.3,.98]])
    oval(a,b,w,d,t,gravel)
  // Grazed islands alternate with worn approaches. Parcel 139 has
  // a separate oval in front of its long yard range.
  parcel([[-11134,3180],[-11121,3184],[-11132,3198]],grazed)
  parcel([[-11227,3327],[-11209,3314],[-11195,3298],[-11206,3303]],grazed)
  parcel([[-11251,3354],[-11238,3338],[-11231,3335],[-11236,3343]],grazed)
  parcel([[-11299,3406],[-11287,3392],[-11277,3385],[-11285,3396]],grazed)
  path([[-11226,3332],[-11202,3307],[-11191,3294],[-11168,3258],[-11162,3249]],2.35,clay)
  oval(-11171,3296,4.25,3.08,.68,grazed)
  path([[-11594,3670],[-11583,3669],[-11568,3664],[-11554,3652]],2.3,gravel)
  path([[-11298,3397],[-11297,3409],[-11287,3422],[-11296,3434]],3.26,gravel)
  path([[-11312,3410],[-11307.43,3419.03],[-11306.28,3420.26]],1.54,gravel)
  // Ditch lines beside the common, across the higher gravel and
  // along the mill walk. Silty toes to the hollows, no standing lake.
  for(const line of [[[-12120,3231],[-11962,3011],[-11826,2820]],
    [[-11582,2511],[-11478,2652],[-11426,2715]],[[-11594,3209],[-11462,3106],[-11364,3018]],
    [[-12349,2247],[-12401,2357],[-12415,2391],[-12439,2458],[-12467,2555]]]){
    path(line,2.2,drain)
    path(line,.54,{colour:'#716c48',height:.038,priority:7})
  }
  guide(-12605.25,2910.9,[19,104,204])
  guide(-11713.7,3731.3,[320,57,146,251])
  guide(-11142.4,3172,[341,118,181])
  guide(-10657.4,3505,[332,126,224])
  guide(-11184.4,4171.5,[314,39,136,216])
  footbridge()
  fieldEntries()
  brightWalls()
  highWalls()
}
