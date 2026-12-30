import {hayfieldEnds,lifts,seat,rampEnd,ground,waltonReturns} from './canalBankLevels.js'
import {apronFlags} from './canalPaving.js'
import {loft} from '../architecture/geometry/surfaces.js'
import {reliefColour} from '../architecture/materials.js'
import {placed} from '../core/placement.js'
import {broadleaf,willow} from '../landscape/trees.js'
import {canalLevel} from '../survey/lockSites.js'
import {summertownCut,quaySide} from '../survey/canalBanks.js'
import {brickworks} from '../survey/retainedBanks.js'

const iron='#373331',tar='#483e32',oak='#785736',elm='#987855',stone='#baa589',brick='#8a4f3e'
const sides=[-1,1]
function drawbridge(s,f){
  const {number,a,b,angle,width,lift}=f
  const base=s.level(a,b),g=placed(base,a,b,-angle,seat-base.height)
  const half=width/2,L=6.16
  for(const k of sides){
    const rise=rampEnd(f,k)-seat
    if(number===239)hayfieldEnds[Number(k>0)]=seat+rise
    g.box(k*7,rise/2-.16,0,Math.hypot(6,rise)+.03,.32,width,'#a89575',0,k*Math.atan(rise/6))
    g.box(k*4.09,-1.33,0,2.4,2,4.26,brick)
    g.box(k*3.54,-.22,0,1.32,.42,width,stone)
    for(const j of sides){
      // Curved returns to the broader cut. The outer stone blocks
      // take tow-rope wear and protect the brick corners.
      g.box(k*3.49,-.167,j*(half+.16),1.28,.43,.34,stone)
      g.box(k*3.21,-.83,1.91*j,.58,1.59,.51,'#9f8970')
      for(let i=0;i<3;i++){
        const x=k*(3.83+i*.76),z=j*(3.28+i*2.43),yaw=k*j*.305
        const h=.01-i*.237
        g.box(x,h/2-1.24,z,1.02,2.14+h,2.62,brick,yaw)
        g.box(x,h-.139,z,1.09,.15,2.61,stone,yaw)
        g.box(x-k*.24,h-.49,z,.65,.054,2.54,'#784230',yaw)
      }
    }
  }

  // Rotate deck, railings, stays and balance arms about the same
  // rack. Local deck x is negative from the rocker to the free end.
  const c=Math.cos(lift),t=Math.sin(lift)
  function deck(x,y,z){return [3.08+c*x+t*y,-.18-t*x+c*y,z]}
  for(let i=0;i<28;i++)
    g.box(...deck(-L*(i+.5)/28,.12,0),L/28-.008,.12,width,i%4?elm:'#876745',0,-lift)
  for(const v of [-.93,-.32,.32,.93])g.box(...deck(-L/2,-.074,half*v),L,.269,.18,tar,0,-lift)
  for(const k of sides){
    const rail=k*(half-.085),end=k*(half+.12)
    g.box(3.14,-.355,end,.94,.13,.28,iron)
    g.cyl(3.08,-.18,end,.182,.182,.352,iron,14,0,Math.PI/2)
    g.cyl(3.08,-.18,end+k*.19,.07,.07,.083,stone,10,0,Math.PI/2)
    for(const x of [-.08,-2.79,-5.93])
      g.beam(...deck(x,-.05,rail),...deck(x,1.16,rail),.124,oak)
    for(const h of [.61,1.11])g.beam(...deck(.15,h,rail),...deck(-6.24,h,rail),.117,elm)
    const tip=deck(5.34,4.46,end)
    g.beam(...deck(-.12,0,end),...tip,.342,tar)
    g.beam(...deck(4.71,3.94,end),...tip,.38,iron)
    g.beam(...deck(-5.67,-.07,end),...deck(4.91,4.1,end),.044,iron)
    g.beam(...deck(-1.04,-.07,end),...deck(.78,.67,end),.191,iron)
    g.obstacle(6.77,end,7.05,.33)
    g.sign(String(number),3.78,-.64,k*2.159,.63,.32,iron,'#e8dfc1',k<0?Math.PI:0)
  }
}

function westLanding(s,{landing,dx,dz,length,skew,crest,toe,side}){
  const base=s.level(...landing)
  const datum=crest(),rise=toe-datum
  const f=placed(base,...landing,Math.atan2(-dz,dx),datum-base.height)
  function station(u,v){
    const t=u/length
    return [u+skew*v*(1-t),(crest(v)-datum)*(1-t)+rise*t,v]
  }
  apronFlags(f,length,2.38,station)
  const seats=[0,length].map(u=>[-1.16,1.16].map(v=>station(u,v)))
  loft(f,reliefColour(brick,'brick'),seats.map(([[x,y,z],[X,Y,Z]])=>
    [[x,-4.11,z],[x,y-.106,z],[X,Y-.106,Z],[X,-4.11,Z]]),{caps:true,smooth:false})
  // The steep drop is on the cut side. Bed the uprights in the
  // projecting kerb and keep an uninterrupted arris at the back.
  const rail=-side*1.13,bays=Math.ceil(length/2.36)
  for(const v of [rail,-rail]){
    const count=Math.ceil(length/1.16)
    for(let i=0;i<count;i++){
      const [x,y]=station(length*i/count,v),[X,Y]=station(length*(i+1)/count,v)
      f.box((x+X)/2,(y+Y)/2+.036,v,Math.hypot(X-x,Y-y)-.009,.124,.154,stone,0,Math.atan2(Y-y,X-x))
    }
  }
  for(let i=0;i<=bays;i++){
    const [x,y]=station(length*i/bays,rail)
    f.box(x,.53+y,rail,.096,1.1,.112,iron)
  }
  const [x,y]=station(0,rail)
  for(const h of [.49,1.06])f.beam(x,h+y,rail,length,h+rise,rail,.118,iron)
  f.obstacle((length+x)/2,rail,length-x,.103)
}

// Timber repairs along the horse bank, masonry where the OS shows
// hard landings. The exact limits of the repairs, mooring positions
// and vegetation are interpretative. Keep the horse line unobstructed.
function revetment(f,length,k,quay,{offset=0,slope=0,thickness=.36}){
  const n=Math.ceil(length/4.2),step=length/n,angle=-Math.atan(slope)
  const edge=u=>offset+u*slope
  for(let j=0;j<n;j++){
    const u=step*(j+.5),v=edge(u)
    f.box(u,quay?-.17:-.27,v,step+.05,quay?1.35:1.14,thickness,quay?brick:tar,angle)
    if(quay)f.box(u,.546,v,step-.028,.14,.56,stone,angle)
    else f.box(u,.217,v-.19*k,step-.013,.152,.072,oak,angle)
    f.cyl(u-step/2,.02,edge(u-step/2)-k*.17,.112,.159,.98,oak,8)
    if(quay&&j%3===1){
      f.cyl(u,.717,v+k*.19,.116,.158,.43,iron,10)
      f.cyl(u,.937,v+k*.19,.184,.184,.074,iron,10)
    }
  }
}
function banks(s){
  // Follow the retained yard through its corners. Offsetting each canal
  // run independently opens the joints between successive brick courses.
  for(let i=1;i<brickworks.line.length;i++){
    const [x,z]=brickworks.line[i-1],[X,Z]=brickworks.line[i]
    const base=s.level(x,z)
    const f=placed(base,x,z,Math.atan2(z-Z,X-x),brickworks.water-base.height)
    revetment(f,Math.hypot(X-x,Z-z),-brickworks.side,true,{thickness:brickworks.thickness})
  }
  for(let i=1;i<summertownCut.length;i++){
    const [x,z,w]=summertownCut[i-1],[X,Z,W]=summertownCut[i]
    const length=Math.hypot(X-x,Z-z),b=(z+Z)/2
    if(Math.min(w,W)<8||b< -3325)continue
    // Hayfield Wharf and the brick works have their own lines to the east.
    const quayBank=quaySide(b)
    if(i%3!==0&&!quayBank&&b<=-1570)continue
    const base=s.level(x,z),f=placed(base,x,z,Math.atan2(z-Z,X-x),canalLevel-base.height)
    revetment(f,length,1,quayBank===1,{offset:w/2,slope:(W-w)/(2*length)})
  }
  // OS fields 170, 172, 190 and 191 are open. Concentrate the trees
  // in small groups at watercourses, bridges and the Trap Grounds.
  for(const [a,b,h] of [[-1553,-3244,9],[-1549,-3241,7],[-1491,-3159,12],
    [-1437,-3087,9],[-1394,-3015,11],[-1337,-2921,8],[-1303,-2885,13],
    [-1110,-2699,7],[-1052,-2631,11],[-1049,-2626,14],[-1001,-2550,9],
    [-963,-2491,12],[-959,-2488,8],[-867,-2330,12],[-863,-2326,8],
    [-832,-2279,15],[-827,-2275,13],[-821,-2270,12],[-799,-2228,9],
    [-773,-2188,10],[-728,-2116,7],[-647,-1949,8],[-602,-1850,11],
    [-592,-1827,8],[-580,-1790,10],[-558,-1721,9],[-551,-1699,8],
    [-585,-891,11],[-607,-894,7],[-606,-876,9],[-605,-789,10],[-603,-731,9]])
    broadleaf(s,a,b,h,true)
  for(const [a,b,h] of [[-1343,-2928,10],[-1288,-2866,8],[-1047,-2619,9],
    [-903,-2375,8],[-821,-2265,9],[-641,-1939,9],[-629,-1912,8],
    [-624,-1901,11],[-584,-1801,9],[-573,-1772,8],[-608,-860,12],[-603,-679,8]])
    willow(s,a,b,h)
}

// The canal faces of the Summertown brick works, plots 70 and 73,
// and the wharf by Wolvercot Siding. Small stacks on timber bearers
// and the hand-operated derrick are inferred working details.
function landings(s){
  for(const [a,b,n] of [[-718.8,-2092,3],[-710.8,-2076,4],[-665,-1982,2],[-653.6,-1961,3]]){
    const yard=placed(s.level(a,b),a,b,-1.1,0)
    for(let i=0;i<n;i++){
      const x=i*2.35
      for(const k of sides)yard.box(x+k*.71,.09,0,.2,.18,1.52,oak)
      for(let j=0;j<6-i%3;j++){
        yard.box(x,.275+.19*j,0,2.01,.182,1.31,j%2?'#9f5e44':'#ad7051')
        for(let p=0;p<4;p++)yard.box(x+(p-1.5)*.46+.094*(j%2),.275+.19*j,.658,.02,.178,.017,'#784333')
      }
      yard.obstacle(x,0,2,1.32)
    }
  }
  const crane=placed(s.level(-1459,-3073),-1459,-3073,.545,0)
  crane.cyl(0,.28,0,.76,.93,.8,stone,12)
  crane.cyl(0,2.43,0,.19,.29,4.07,iron,10)
  crane.beam(0,1.29,0,5.81,4.92,0,.29,oak)
  crane.beam(0,4.23,0,5.78,5.08,0,.068,iron)
  crane.beam(-.38,1.67,0,.17,4.33,0,.12,tar)
  crane.beam(5.76,4.92,0,5.76,2.65,0,.046,iron)
  crane.cyl(5.76,2.57,0,.123,.17,.3,iron,8)
  for(const k of sides){
    crane.cyl(.02,1.62,k*.44,.46,.46,.119,iron,13,0,Math.PI/2)
    crane.cyl(.02,1.62,k*.53,.17,.17,.12,tar,10,0,Math.PI/2)
    crane.beam(.02,1.62,k*.61,.32,1.34,k*.61,.069,iron)
    crane.beam(.32,1.34,k*.61,.32,1.34,k*.84,.069,oak)
  }
  crane.obstacle(0,0,1.62,1.62)
}

export function canalBanks(s){
  for(const f of lifts)drawbridge(s,f)
  for(const approach of waltonReturns)westLanding(s,approach)
  banks(s)
  landings(s)
}
