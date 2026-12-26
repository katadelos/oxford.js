import {facingDepth} from '../core/facade.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {streetRange} from '../architecture/stoneRange.js'
import {Color} from 'three'
import {site} from '../core/site.js'
import {face,pi,sides} from '../architecture/range.js'
import {eastOriel} from './meadowProjection.js'
import {crossGable} from '../architecture/gable.js'
import {mouldings} from '../architecture/nearby.js'
import {archPath,section} from '../architecture/profiles.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {range,surround,vault,shaft} from './houseStone.js'
import {meadowBay} from './houseOriel.js'
import {meadowLight} from './meadowLights.js'
import {meadowDormer} from './meadowDormers.js'
import {meadowReturn} from './meadowReturns.js'
import {gateHost,crown,meadowStone,meadowSource,stripes} from './meadowCrown.js'

// Deane, 1862–66. OS 25-inch college plate, EA DSM and Earth (552,592)
// fix the through passage, unequal wings and opposite roof breaks.
// OHC POX0101671/72 and the two built views cited in meadowCrown take
// precedence over the 1864 designs for the windows and balconies.
const trim='#ecd1aa',buff='#dabc92',base='#a88560'
const slate='#515763',iron='#494137',oak='#503224'
const pale=new Color(trim),dark=new Color('#926c4a'),sand=new Color(buff)

export function meadowBuilding(ground){
  buildMeadow(face(ground.level(562.68,598.56),562.68,598.56,.104))
  serviceCourt(ground)
}
export function meadowRanges(){buildMeadow(site(0,0,562.68,598.56,-.104))}

function buildMeadow(s){
  for(const e of sides){
    const w=e<0?47.85:42.5,mid=e*(3.5+w/2)
    const g=range(face(s,mid,0),'meadow/'+(e<0?'west':'east'),w,11.16,12.31,meadowSource,
      {wall:meadowStone,courses:{front:stripes,left:stripes,right:stripes},base:-1.5,roof:slate,rise:5.92,ends:[],
        inferred:'West end mirrored, courtyard details and upper glazing divisions'})
    south(g.front,e,mid)
    north(g.rear,e,mid)
    meadowReturn(e<0?g.left:g.right,e)
  }
  gateway(s)
}

function band(f,y,h,col,d=.101){
  f.course({y,height:h,z:d*.31,depth:d,material:col})
}
function corbels(f,w,y){
  const n=Math.round(w/.814)
  f.box(0,y,.065,w+.08,.194,.445,trim)
  f.box(0,y-.127,.136,w,.076,.331,base)
  for(let i=0;i<n;i++){
    const x=((i+.5)/n-.5)*w
    f.box(x,y-.278,.11,.187,.322,.335,base)
    f.box(x,y-.186,.121,.268,.119,.372,buff)
  }
}
function pipe(f,x){
  f.cyl(x,6.061,.204,.067,.073,12.34,iron,8)
  f.cyl(x,11.918,.204,.217,.09,.289,iron,8)
  for(const y of [.974,4.684,9.279])f.box(x,y,.126,.199,.114,.298,iron)
}

// Two panels with eight pierced lozenges and smaller perforations over
// three brackets. Keep the underside visible from the gravel walk.
function balcony(f,x){
  const s=face(f,x,0),q=mouldings(s),{plane,bevel}=stoneTrace(q)
  s.box(0,4.637,.524,3.266,.219,1.124,base)
  s.box(0,4.747,.541,3.327,.119,1.178,trim)
  s.box(0,5.618,1.051,3.332,.12,.229,base)
  for(const k of sides){
    s.box(k*1.528,5.177,.546,.165,.839,1.046,meadowStone)
    s.box(k*1.528,5.617,.549,.229,.121,1.117,base)
  }
  const holes=[]
  for(const k of sides){
    const a=.747*k
    for(const j of sides)for(const m of sides){
      const u=a+j*.314,v=5.182+m*.177
      holes.push([[u-.179,v],[u,v+.141],[u+.179,v],[u,v-.141]])
    }
    for(const u of [a-.602,a,a+.602])holes.push([[u-.071,5.182],[u,5.277],[u+.071,5.182],[u,5.087]])
  }
  const panel=[[-1.46,4.791],[-1.46,5.572],[1.46,5.572],[1.46,4.791]]
  for(const z of [.972,1.126])plane(pale,z,panel,holes)
  for(const cut of holes)bevel(dark,cut,1.126,cut,.972)
  for(const j of [-1,0,1]){
    const u=j*1.34
    const profile=[[3.865,.014],[4.011,.239],[4.271,.491],[4.394,.857],[4.514,1.026],[4.544,0]]
    const cheek=k=>profile.map(([y,z])=>[u+.117*k,y,z])
    for(const k of sides){
      const p=cheek(k)
      for(let i=1;i<5;i++)q(sand,p[5],p[i-1],p[i])
    }
    const a=cheek(-1),b=cheek(1)
    for(let i=1;i<6;i++)q(dark,a[i-1],a[i],b[i],b[i-1])
  }
}

function chimney(f,x){
  const s=face(f,x,-3.8)
  s.box(0,16.55,0,1.201,5.53,1.91,meadowStone)
  for(const y of [18.94,19.239])s.box(0,y,0,1.354,.135,2.082,base)
  for(const k of sides)for(const j of [-1,0,1])s.cyl(k*.31,19.431,j*.617,.204,.248,.376,buff,8)
  for(const k of sides)s.box(0,15.311,-1.78+k*2.79,.274,.196,8.29,base,0,0,k*.815)
}

function south(f,e,mid){
  const west=e<0
  const X=d=>e*d-mid
  const centres=[7,12.62,16.55,20.46,26.16,30.04]
  if(west)centres.push(33.94,39.62,43.45,47.68)
  const courses=[[.935,1.95,base,.059],[1.955,.127,trim,.234],[4.73,.156,base],[9.26,.157,trim,.212]]
  for(const args of courses)band(f,...args)
  corbels(f,f.w,12.308)
  for(const [i,d] of centres.entries()){
    const x=X(d)
    if(i%3===2){
      meadowLight(f,'stair-'+i,x,'stair')
      continue
    }
    meadowLight(f,'ground-'+i,x,'ground')
    meadowLight(f,'balcony-'+i,x,'balcony')
    meadowLight(f,'attic-'+i,x,i%3===1?'singles':'triple')
    balcony(f,x)
    if(i===1||i===4)for(const k of sides)f.opening({id:'cellar-'+i+'-'+k,
      x:x+k*.647,y:.49,width:1.03,height:.74,kind:'segmental',rise:.186,lights:1,rows:2,bars:0})
    else f.box(x,.678,.058,.392,.28,.062,iron)
  }
  // Narrow staircase jamb by the gate, seen on the east side.
  if(!west)for(const [i,y] of [1.73,4.599,8.64].entries()){
    f.opening({id:'gate-stair-'+i,x:X(4.511),y,width:.846,height:i?2.389:1.211,
      kind:i?'pointed':'square',rise:i?.618:0,lights:1,bars:0,rows:4})
  }
  for(const d of [9.792,23.341,west?36.763:38.622]){
    pipe(f,X(d))
    chimney(f,X(d))
  }
  for(const [i,d] of centres.entries())if(i%3!==2)meadowDormer(f,'dormer-'+i,X(d))
  if(!west){
    // The interrupted oriel follows the second stair. The last bay
    // has a single middle light, with three above it.
    eastOriel(f,X(34.862))
    meadowLight(f,'outer-attic',X(41.22),'triple')
    f.opening({id:'outer-single',x:X(41.22),y:6.511,width:1.211,height:2.63,
      kind:'pointed',rise:.815,lights:1,bars:0,rows:4})
    surround(f,X(41.22),7.011,7.011,.651,.898,true,.046,.161)
    f.opening({id:'under-bay',x:X(35.65),y:2.801,width:.456,height:1.462,
      kind:'pointed',rise:.436,lights:1,bars:0,rows:3})
    for(const k of sides)for(const j of sides){
      const x=X(34.862+k*2.483+j*.448)
      f.opening({id:'foot-'+k+'-'+j,x,y:2.976,width:.751,height:1.966,
        kind:'pointed',rise:.607,lights:1,rows:3,bars:0})
    }
  }
}

// Earth 174° / 148° at (562,590). The cross roofs return into the long
// pitch. Stair doors occupy the valleys, with the lower dormers above.
function north(f,e,mid){
  const west=e<0
  for(const y of [.651,3.95,8.58,12.273])band(f,y,.173,base,.336)
  const bays=west?[6.61,12.36,20.45,26.22,34.03,39.67,47.31]:[8.41,14.07,21.97,27.66,35.61,41.42]
  const doors=west?[16.4,30.12,43.51]:[4.94,18.02,31.63]
  for(const [i,d] of doors.entries()){
    const x=mid-e*d
    f.door({id:'entry-'+i,x,width:1.739,height:2.478,paired:true,kind:'boarded'})
    f.opening({id:'fan-'+i,x,y:3.109,width:1.736,height:.967,kind:'pointed',rise:.858,lights:1,rows:1,bars:0})
    surround(f,x,.101,2.71,.942,1.03)
    for(const y of [5.66,9.946])f.opening({id:'landing-'+i+'-'+y,x,y,width:.948,height:2.52,
      kind:'pointed',rise:.703,lights:1,bars:0,rows:4})
    const attic=crossGable(f,'valley-'+i,{x,width:2.296,eaves:13.63,rise:3.178,depth:3.68,
      wall:meadowStone,cover:slate,base:12.31})
    attic.opening({id:'lights',x:0,y:13.178,width:1.824,height:1.423,kind:'square',lights:3,bars:0,rows:3})
  }
  for(const [i,d] of bays.entries()){
    const x=mid-e*d
    for(const [j,y] of [1.04,5.13,9.26].entries()){
      f.opening({id:'pair-'+i+'-'+j,x,y:y+1.13,width:1.983,height:2.26,kind:'pointed',rise:.634,lights:2,rows:4,bars:0})
      const a=x+e*(i%2?-1.99:1.99)
      if(Math.abs(a)<f.w/2-.45&&doors.every(u=>Math.abs(a-mid+u*e)>1.344)){
        f.opening({id:'single-'+i+'-'+j,x:a,y:y+1.102,width:.686,height:2.204,kind:'pointed',rise:.613,lights:1,rows:4,bars:0})
      }
    }
    const g=crossGable(f,'gable-'+i,{x,width:5.384,eaves:12.64,rise:5.67,depth:5.53,
      wall:meadowStone,cover:slate,base:12.31,z:.181})
    for(const k of sides)g.opening({id:'attic-'+k,x:k*.526,y:14.054,width:.943,height:2.393,
      kind:'pointed',rise:.779,lights:1,bars:0,rows:4})
    for(const y of [12.588,15.58,16.616])g.box(0,y,.062,5.38*(18.31-y)/5.67,.139,.212,base)
    g.cyl(0,16.121,.079,.231,.231,.134,base,12,0,pi/2)
  }
}

function gateway(s){
  const g=gateHost(s)
  for(const k of sides){
    s.block(k*2.56,0,1.88,11.16)
    s.box(k*2.56,2.06,0,1.88,7.12,11.16,meadowStone)
  }
  vault(g.front,0,2.91,1.62,2.57,5.62,11.16,true)
  for(const z of [-4,-1.33,1.33,4]){
    const f=face(s,0,z)
    for(const k of sides)shaft(f,k*1.62,0,2.91,0,.093)
    surround(f,0,2.91,2.91,1.62,2.57,true)
  }
  for(const k of sides){
    s.box(k*1.471,1.46,2.54,.13,3.02,1.64,oak)
    for(let j=0;j<8;j++)s.box(k*1.397,1.46,1.85+j*.198,.042,3,.183,j%2?'#5d402b':oak)
    for(const y of [.38,1.63,2.71])s.box(k*1.354,y,2.53,.054,.112,1.59,iron)
    s.box(k*1.514,1.46,3.48,.26,3.09,.18,oak)
  }
  s.box(0,3.1,3.48,3.15,.21,.19,oak)
  for(let j=-6;j<=6;j++){
    const h=2.23*Math.sqrt(1-Math.abs(j/7))
    s.box(j*.224,3.15+h/2,3.48,.052,h,.08,iron)
  }
  for(const f of [g.front,g.rear]){
    f.part('portal',{kind:'passage',x:0,y:2.733,width:3.24,height:5.48})
    const q=mouldings(f)
    for(let i=0;i<4;i++){
      const r=1.664+i*.214,z=.04+i*.132
      for(const k of sides)shaft(f,k*r,0,2.941,z,.117)
      const path=archPath(0,2.942,r,2.563+i*.251,true,12)
      section(path,[[-.106,z-.1],[-.101,z+.065],[0,z+.125],[.081,z+.084],[.109,z-.091]],
        (...points)=>q(i%2?pale:sand,...points))
    }
    for(const k of sides)for(const y of [3.59,4.73])f.box(k*2.91,y,.017,1.18,.17,.09,base)
    for(const [y,h,col] of [[9.31,.15,trim],[16.11,.2,base]])band(f,y,h,col)
    for(let j=-2;j<=2;j++){
      const x=j*.986
      f.opening({id:'gallery-'+j,x,y:17.29,width:.807,height:2.096,kind:'pointed',rise:.605,lights:1,rows:3,bars:0,blind:!j})
      surround(f,x,17.733,17.733,.433,.679,true,.015,.091)
    }
    corbels(f,7,18.62)
  }
  for(const f of [g.left,g.right]){
    band(f,18.568,.17,base,.244)
    for(const x of [-3.67,0,3.67])f.opening({id:'side-'+x,x,y:17.114,width:.724,height:1.734,
      kind:'pointed',rise:.546,lights:1,bars:0,rows:3})
  }
  for(const y of [7.49,12.55])for(const k of sides)g.rear.opening({id:'pair-'+y+'-'+k,x:k*1.22,
    y:y+1.076,width:.812,height:2.151,kind:'pointed',rise:.608,lights:1,rows:3,bars:0})
  g.rear.opening({id:'landing',x:0,y:10.635,width:1.104,height:2.02,kind:'pointed',rise:.635,lights:1,rows:3,bars:0})
  crown(g)
  meadowBay(g.front)
}

// The stables and school plots precede the Memorial Garden. Insall,
// Faculty of Music heritage statement §§2.1.4–5, pl. 2.8 (1873–74) and
// 25-inch OS. The trade changed around 1899, so no livery name.
export function serviceCourt(ground){
  const s=ground,ash='#c3af8c',trim='#e2ceaa',base='#a18e73',roof='#666869'
  const D=[-1,1],pane='#394141',lead='#454741',oak='#4f3728'
  function yardWall(x,z,X,Z,height,width,col){
    const n=Math.ceil(Math.hypot(X-x,Z-z)/2),dx=(X-x)/n,dz=(Z-z)/n
    for(let j=0;j<n;j++){
      const u=x+(j+.5)*dx,v=z+(j+.5)*dz
      s.box(u,height/2-.12,v,Math.hypot(dx,dz)+.025,height+.24,width,col,-Math.atan2(dz,dx))
      s.box(u,height+.04,v,Math.hypot(dx,dz)+.05,.16,width+.14,trim,-Math.atan2(dz,dx))
      s.block(u,v,Math.abs(dx)+width*.68,Math.abs(dz)+width*.68)
    }
  }
  function yardHouse(x,z,X,Z,d,h,bays,coach=false){
    const p=face(ground.level((x+X)/2,(z+Z)/2),(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x))
    p.w=Math.hypot(X-x,Z-z)
    const wall=coach?material('brick','#99664b'):material('ashlar',ash)
    const {front,rear}=streetRange({id:'meadow-yard/'+x+'-'+z,period:1907,depth:d,eaves:h,
      wall,roof:{rise:d*.34,cover:coach?'#725449':roof},gableEnds:D,gableBase:-2.92,
      source:'OS Oxford college plate, Christ Church south yards. Anatomy School NHLE 1369650.',
      inferred:'Pre-1970 roof form, coach doors, rear openings and sash sizes'},p)
    for(let j=0;j<bays;j++){
      const u=p.w*((j+.5)/bays-.5)
      if(coach){
        const width=Math.min(3.38,p.w/bays-.41)
        front.door({id:'coach-'+j,x:u,width,height:3.12,sill:.06,kind:'boarded',paired:true,paint:oak})
        for(const e of D){
          for(const y of [.57,2.52])front.box(u+e*(width/2-.46),y,.057,.89,.088,.056,lead)
          front.box(u+e*(width/2+.09),1.74,.15,.19,3.5,.36,base)
        }
        front.box(u,3.36,.17,width+.44,.28,.4,trim)
        if(h>4.8){
          front.opening({id:'vent-'+j,x:u,y:h-.87,kind:'fixed',width:1.1,height:.95,lights:1,rows:1})
          for(let i=-2;i<=2;i++)front.box(u,h-.87+i*.16,.11,1,.084,.1,base)
        }
      }else for(const y of [1.89,4.99]){
        if(y===1.89&&j===1)front.door({id:'entry',x:u,width:1.34,height:2.56,paint:oak})
        else front.opening({id:'court-'+j+'-'+y,x:u,y,kind:'sash',width:1.32,height:1.91,lights:3,rows:4})
        if(y>2)rear.opening({id:'upper-'+j,x:-u,y,kind:'sash',width:1.13,height:1.62,lights:2,rows:4})
      }
    }
    for(const e of D)p.box(0,h,-d*(1-e)/2,p.w+.25,.22,.32,lead)
    if(!coach){
      p.box(p.w*.31,h+d*.3,-d/2,1.42,3.35,.91,'#966046')
      for(const e of D)p.box(p.w*.31+e*.34,h+d*.3+1.89,-d/2,.39,.81,.43,'#9e604b')
    }
  }
  // Service sheds alongside Trill Mill Stream, on the inside bend
  // of the track to the barn. Door divisions are conjectural.
  yardHouse(516,686,500.5,663,4.65,4.07,6,true)
  yardHouse(521.8,698,516,686,4.57,4.23,3,true)
  // Shallow lodge abutting the south pavilion return. Keep its yard frontage.
  yardHouse(413,574,425,572,2.55,7.81,3)
  yardHouse(425,572,444,581,4.6,5.27,4,true)
  yardHouse(443,585,462,591,6,5.52,4,true)
  yardWall(413,574,414,585,2.58,.48,base)
  yardWall(414,585,433,589,2.45,.48,base)
  yardWall(438,590,460,595,2.45,.48,base)
  yardWall(461,590,461,595,2.45,.48,base)
  for(const [x,z] of [[433,589],[438,590],[414,585],[415,597]]){
    s.box(x,1.52,z,.88,3.16,.88,ash)
    s.box(x,3.09,z,1.15,.25,1.15,trim)
    s.cyl(x,3.39,z,.23,.56,.41,base,4)
    s.block(x,z,.92,.92)
  }
  // Open iron leaves stand clear of the lane.
  for(const e of D){
    const x=435.5+e*2.47,z=589.5+e*.5
    for(let i=1;i<=13;i++){
      s.box(x,1.35,z-i*.176,.048,2.55,.048,lead)
      s.cyl(x,2.72,z-i*.176,.009,.081,.23,lead,5)
    }
    for(const y of [.38,2.34])s.box(x,y,z-1.23,.1,.11,2.34,lead)
  }
  yardWall(462,585,461,572,1.77,.42,base)
  yardWall(461,572,466,565,1.77,.42,base)
  yardWall(462,585,475,586,1.47,.36,base)
  for(let i=0;i<5;i++){
    const u=465+2.51*i
    s.box(u,.095,576,1.94,.18,14,'#795e41')
    for(let j=0;j<17;j++){
      const v=569.7+j*.79
      for(const e of D)s.ball(u+e*.41,.33,v,.36,.22,.34,['#5c7433','#738742','#7b914d'][(j+i)%3])
    }
  }
  yardHouse(433,604,434,628,10,7.24,6)
  yardHouse(427,625,433,624,6,5.13,1,true)
  yardHouse(444.1,627.92,456,627,6.3,6.3,3)
  yardHouse(456,611,456,623,5.54,6.54,3)
  yardWall(427,604,432,606,1.77,.41,base)
  yardWall(443,608,454,610,1.66,.45,base)

  // Henry Keene's Anatomy School (NHLE 1369650, 1766). Ground plan
  // from the OS. Pre-1970 roof and yard elevations are conjectural.
  yardHouse(474.8,605,489.2,603.5,13.55,8.21,3)
  yardWall(460,595,474.8,605,2.6,.46,ash)
  yardWall(483,612.5,511.5,610,2.38,.56,ash)
  yardWall(490,603.4,491,611.9,2.18,.41,ash)
  yardWall(550.5,580.5,570,580.5,2.71,.59,base)
  yardWall(570,580.5,599.4,581.4,2.71,.59,base)
  yardWall(599.4,581.4,600.4,589.6,2.71,.59,base)
  // Kitchen, scullery and the three gables at the west end of
  // Meadow Building. Earth at (492,590), EA roof peaks 12–14 m.
  const k=face(ground.level(503,580),503,580,.078)
  const {box,block,beam}=k
  function lights(x,y,z,n,a){
    const c=Math.cos(a),t=Math.sin(a)
    const B=(u,Y,v,w,h,d,col)=>box(x+u*c+v*t,Y,z-u*t+v*c,w,h,d,col,a)
    B(0,y,0,n*.57+.28,2.14,.22,trim)
    B(0,y,.126,n*.57,1.88,.08,pane)
    for(let j=1;j<n;j++)B(.57*(j-n/2),y,.21,.088,1.88,.16,trim)
    B(0,y+.23,.21,n*.57,.103,.16,trim)
    B(0,y+1.16,.16,n*.57+.51,.15,.31,base)
  }
  for(const [z,d,w,h] of [[-12.4,10.6,11.6,10.4],[.18,14.56,14.9,10.1],[12.37,9.81,14.86,9.52]]){
    const model=building(face(k,0,z+d/2),{id:'meadow-yard/kitchen-'+z,period:1907,width:w,
      depth:d,eaves:h,base:-3.68,roof:{rise:3.07,cover:roof},wall:material('ashlar',ash),
      source:'OS college plate, Earth at 492,590 and EA DSM',inferred:'Refectory lights and rear joinery'})
    box(0,h/2-1.84,z,w-2*facingDepth,h+3.68,d,ash)
    block(0,z,w,d)
    for(const e of D){
      box(e*w/4,h+1.53,z,Math.hypot(w/2,3.07)+.26,.21,d+.27,roof,0,-e*Math.atan(6.14/w))
      k.gable(0,h,z+e*(d-.31)/2,.32,3.07,w,ash,Math.PI/2)
      box(e*w/2,h,z,.57,.34,d+.2,trim)
      const wall=model.elevation(e<0?'west':'east',face(k,e*w/2,z,e*pi/2),{width:d,skin:true})
      for(const i of [-1,0,1]){
        const x=d*i*.33
        for(const y of [7.57,2.86]){
          if(!i&&y<3)wall.door({id:'yard',width:1.92,height:3.1,paired:true,paint:oak})
          else wall.opening({id:'light-'+i+'-'+y,x,y,width:1.42,height:2.14,lights:2,rows:2,kind:'square'})
        }
      }
    }
  }
  box(0,13.24,.2,2.53,1.56,2.47,lead)
  box(0,14.09,.2,3.02,.24,2.95,roof)
  for(const e of D){
    box(e*7.46,10.04,.18,.64,.39,14.42,base)
    for(let j=-4;j<=4;j++)box(e*7.46,10.42,.17+j*1.61,.65,.69,.91,ash)
    for(const z of [-6.75,6.78]){
      box(e*7.21,6,z,1.33,13.88,1.56,base)
      for(const y of [11.53,12.93])box(e*7.21,y,z,1.64,.25,1.89,trim)
    }
  }
  for(const i of [-1,0,1]){
    const x=i*4.91
    k.gable(x,9.5,17.27,4.07,3.21,4.94,ash,Math.PI/2)
    for(const e of D){
      box(x+1.24*e,11.1,17.25,4.24,.15,4.34,roof,0,-e*.913)
      beam(x+e*2.52,9.52,19.42,x,12.76,19.42,.19,trim)
    }
    box(x,8.12,18.2,4.92,2.84,2.21,ash)
    // Step the projection back to the kitchen wall beneath the oriels.
    for(const e of D){
      box(x+e*1.89,6.59,18.16,.47,.25,2.21,base)
      beam(x+e*1.89,6.48,19.03,x+e*1.89,5.46,17.21,.29,ash)
    }
    lights(x,10.27,19.36,2,0)
    for(const y of [1.07,5.18,8.1])lights(x,y,y>6?19.36:17.29,3,0)
  }
  box(-9.95,6.85,12.11,5.23,3.58,2.83,ash)
  box(-9.95,8.76,12.11,5.31,.28,2.93,lead)
  for(const e of D)lights(-9.95+e*1.22,6.7,13.55,2,0)
}
