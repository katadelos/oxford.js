import {site} from '../../core/site.js'
import {face,pi,sides,arch,oak,gradedSill,pitch,opening} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {rubble,washed,dress,stoneSlates} from './standlakeFabric.js'
import {boundary,barn} from '../north/ducklington.js'
import {stack} from '../north/duckRanges.js'
import {parcel,gravel} from '../../landscape/cover.js'

const joinery='#645645',stone='#d0c4aa'
function range(s,id,x,z,width,depth,h,r,wall=rubble,across=false){
  const f=across?face(s,x-width/2,z-depth/2,-pi/2):face(s,x,z)
  f.w=across?depth:width
  const source=id.startsWith('lew')?'OS 25-inch SP3206 plot 120, NHLE 1053511':
    'OS 25-inch SP3504 plot 13, HE MOX2041, POX0192909–10'
  const spec={id,period:1910,source,inferred:'Range lengths, vertical dimensions, unseen elevations and pre-restoration finishes',
    depth:across?width:depth,eaves:h,wall,roof:{rise:r,cover:stoneSlates},gableEnds:sides}
  const {front,rear,ends}=streetRange(spec,f)
  return across?{front:ends[1],rear:ends[-1],left:front,right:rear}:{front,rear,left:ends[-1],right:ends[1]}
}
function window(f,id,x,y,n=2,width=1.42,height=1.59){
  f.opening({id,x,y,width,height,lights:n,rows:4,kind:'casement',trim:joinery,sill:dress})
  f.box(x,y+.224,.035,width+.126,.085,.128,joinery)
}
function threshold(f,x,w){
  const sill=gradedSill(f,x,w)
  f.door({id:'hall',x,sill,width:w,height:2.26,kind:'panelled',paint:oak,paired:w>1.5})
  f.box(x,sill-.18,.29,w+.38,.33,.68,dress)
}

// Lew House, 1910, after Belcher's work of 1909. The earlier print
// gives the line of the old wings. Fit the short recessed bay between
// the two projecting gables. Depth of the additions behind them inferred.
export function lewHouse(){
  const s=site(0,0,-18425.54,124.24,2.19)
  const old=range(s,'lew/house/old',-8.74,0,11.48,7.41,5.89,3.56)
  const porch=range(s,'lew/house/porch',.16,1.4,6.32,11.96,6.01,3.66,rubble,true)
  const link=range(s,'lew/house/link',4.61,-.22,2.58,7.08,5.83,3.22)
  const wing=range(s,'lew/house/west',9.26,1.12,6.72,10.27,6.11,3.7,dress,true)
  const returnWing=range(s,'lew/house/return',-8.74,-7.41,11.48,5.52,5.45,2.61)
  for(const y of [1.73,4.51]){
    const id=y<3?'low':'high'
    for(const x of [-3.7,0,3.7]){
      window(old.front,id+x,x,y)
      window(returnWing.rear,id+x,-x,y-.29)
    }
    for(const x of [-1.54,1.54]){
      window(wing.front,id+x,x,y)
      wing.front.box(x,y+.93,.03,1.93,.236,.209,dress)
      wing.front.box(x,y+.938,.145,.216,.34,.164,stone)
      window(wing.rear,id+x,x,y)
      window(porch.rear,id+x,x,y)
    }
    window(link.front,id,0,y,2,1.12,1.31)
    for(const x of [-2.55,.43,3.48])window(wing.right,id+x,x,y,2,1.22)
    for(const x of [-1.46,1.53])window(old.left,id+x,x,y)
  }
  for(const k of sides){
    old.front.box(0,5.71+k*.08,.141,11.46,.111,k<0?.27:.433,joinery)
    for(const f of [porch.front,wing.front]){
      f.beam(k*f.w/2,6.1,.087,0,9.78,.087,.203,dress)
      f.box(k*f.w*.479,6.07,.07,.38,.168,.376,dress)
    }
  }
  for(let i=0;i<19;i++)old.front.box((i-9)*.597,5.51,.094,.102,.252,.25,joinery)
  const p=porch.front
  window(p,'cross',0,4.89,3,2.17,1.63)
  window(p,'attic',0,7.24,3,1.67,1.03)
  window(wing.front,'attic',0,7.13,2,1.33,1.09)
  threshold(p,0,1.79)
  for(const k of sides){
    const x=k*1.34
    p.cyl(x,1.45,1.45,.14,.177,2.41,dress,16)
    for(const [y,w,h] of [[.063,.516,.36],[.28,.454,.116],[2.56,.421,.124],[2.673,.506,.13]])
      p.box(x,y,1.45,w,h,w,dress)
    for(const y of [.406,2.42])p.cyl(x,y,1.45,.209,.212,.085,stone,16)
    p.box(x,2.798,.816,.352,.18,1.747,dress)
  }
  p.box(0,2.9,.883,3.17,.158,1.853,dress)
  const hood=face(p,0,1.73)
  for(let j=0;j<24;j++){
    const t=(j+.5)/24
    hood.box(0,2.98+.967*t,-.805,2.86*Math.sqrt(1-t*t),.044,1.6,dress)
  }
  for(const r of [1.407,1.51])arch(hood,0,2.968,r,r*.688,.127,.096,stone)
  hood.cyl(0,3.373,.11,.241,.236,.149,stone,6,0,pi/2)
  // The older cruciform stack projects through both slopes.
  for(const w of [.92,1.73]){
    const d=2.65-w
    s.box(-10.67,9.38,-3.71,w,3.18,d,rubble)
    for(const y of [10.54,10.94])s.box(-10.67,y,-3.71,w+.127,.141,d+.127,dress)
  }
  stack(s,9.26,9.81,-6.64,true)
  stack(s,.16,9.66,-7.44,true)
  const service=range(s,'lew/house/service',18.4,-.62,11.56,5.26,4.04,2.46)
  threshold(service.front,-2.53,1.09)
  for(const x of [-4.47,.12,3.52])window(service.front,'light'+x,x,1.59,2,1.09,1.21)
  for(const x of [-4.19,-.76,3.19])window(service.rear,'service'+x,x,1.61,2,1.12,1.2)
  barn([-18459,174,-18439,191],4.16,2.27,2.23,'#978565')
  barn([-18428,179,-18449,161],4.11,3.16,2.04,stoneSlates)
}

// MOX2041, OS SP3504. Retain the plaster over the close studding:
// Simms POX0192910 has a plain face over the oriel, unlike the
// post-restoration exposed framing in POX0419520. The plan shows
// the service returns towards the rickyard. Rear joinery conjectural.
export function yelfordManor(){
  const s=site(0,0,-15043.22,1759.62,1.368)
  const hall=range(s,'yelford/hall',0,0,9.54,7.2,5.37,3.57,washed)
  for(const k of sides){
    const wing=range(s,'yelford/wing-'+k,k*7.27,1.09,5,9.72,5.42,3.65,washed,true)
    window(wing.front,'lower',0,1.58,k<0?5:4,2.76,1.46)
    window(wing.front,'upper',0,4.18,3,2.02,1.39)
    window(wing.rear,'rear',.38,4.19,3,1.89,1.26)
    const flank=k>0?wing.right:wing.left
    for(const x of [-2.16,1.99])window(flank,'upper-'+x,x,4.23)
    window(flank,'lower',1.99,1.49,3,1.84)
    wing.front.box(0,2.924,.061,4.98,.216,.212,oak)
    for(let i=-5;i<=5;i++)wing.front.box(i*.423,2.773,.075,.125,.147,.241,oak)
    for(const j of sides)wing.front.beam(j*2.58,5.31,.117,0,9.13,.117,.134,oak)
    stack(s,k*7.27,9.01,-5.98,true)
  }
  threshold(hall.front,-3.35,1.16)
  window(hall.front,'upper-door',-3.35,4.35,3,1.77,1.41)
  for(const y of [1.52,4.24])window(hall.front,'hall-'+y,-.61,y,4,2.24,1.371)
  const bay=face(hall.front,2.69,0)
  for(const k of sides){
    const side=face(bay,k*1.166,.46,k*.896)
    side.box(0,2.69,0,1.18,5.55,.127,washed)
    for(const y of [1.42,4.24])opening(side,0,y,1.01,1.5,2,2,joinery)
  }
  bay.box(0,2.37,.493,1.65,6.12,.989,washed)
  for(const y of [1.42,4.24])opening(face(bay,0,.999),0,y,1.59,1.5,3,2,joinery)
  for(const y of [.63,2.27,3.43,5.09])bay.box(0,y,1.021,1.72,.096,.168,dress)
  bay.obstacle(0,.532,2.61,1.039)
  for(const [x,w,reach,r] of [[2.69,3.32,1.37,1.87],[-3.35,2.37,.221,1.45]]){
    const f=face(hall.front,x,reach)
    pitch(face(f,0,-1.48,pi/2),0,5.19,0,3.04,w,r,stoneSlates,washed)
    for(const k of sides)f.beam(k*(w/2+.063),5.12,.073,0,5.24+r,.073,.139,oak)
  }
  const rear=hall.rear
  for(const x of [-3.19,2.68]){
    window(rear,'lower-'+x,x,1.57,3,1.72)
    window(rear,'upper-'+x,x,4.34,2,1.17)
  }
  rear.box(0,3.91,.646,2.09,9.48,1.36,rubble)
  rear.box(0,8.67,.646,2.24,.227,1.51,dress)
  for(const x of [-.71,0,.71]){
    rear.cyl(x,9.38,.646,.263,.31,1.42,dress,8,0,0,pi/8)
    rear.cyl(x,10.1,.646,.337,.349,.15,dress,8,0,0,pi/8)
  }
  const service=range(s,'yelford/service',-6.56,-8.63,6.42,11.5,4.76,2.65,rubble,true)
  threshold(service.right,-1.42,1.07)
  for(const x of [-3.45,.54,3.69])window(service.right,'light-'+x,x,3.56,2,1.14,1.23)
  boundary([[-15067,1774],[-15069,1787],[-15058,1797],[-15038,1784]],.93)
  parcel([[-15067,1755],[-15046,1754],[-15043,1771],[-15067,1775]],gravel)
}
