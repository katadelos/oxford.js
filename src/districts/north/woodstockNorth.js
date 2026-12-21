import {yardWall} from './woodstockHigh.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {tree,broadleaf} from '../../landscape/trees.js'
import {run,groundLevel,gradedSill,slate,stack,brick,trim,sides} from '../../architecture/range.js'
import {parcel,gravel,path} from '../../landscape/cover.js'

// Woodstock c.1905, OS 25-inch SP4416NW, BM 271.0 and the gas works.
// EA 1 m DSM minus DTM at E444300–444500 N216850–216950 gives
// ridges around 7–8 m on the lower lane, rising to 10 m on the brow.
// Retain OS party lines and setbacks where modern roofs cross them.
// Elevations and finishes provisional; no occupiers identified.
const rubble='#bcab8f',lime='#d9cfb9',ash='#cdb696',tile='#85735f',oak='#544031',green='#34493c'

function range(id,ends,depth,eaves,rise,col,cover,gableEnds=[]){
  const s=run(...ends)
  const wall=material(col===lime?'render':col===ash?'ashlar':'rubble',col)
  // The lane is several metres below Oxford Street. Carry masonry
  // into the bank below the lowest returning corner, on one datum.
  const low=Math.min(...[-depth,-depth/2,0].flatMap(z=>[-s.w/2,0,s.w/2].map(x=>groundLevel(s,x,z))))-.24
  if(low< -1.42)s.box(0,(low-1.42)/2,-depth/2,s.w,-1.42-low,depth,wall)
  return streetRange({id:'woodstock/north/'+id,period:1905,depth,eaves,wall,gableEnds,
    source:'OS 25-inch SP4416NW, EA 1 m DSM/DTM',
    inferred:'Openings, roof sections, finishes and yard uses',
    roof:{kind:'pitched',rise,cover:material('slate',cover)}},s)
}

function light(p,id,x,y,width,height,kind='casement'){
  p.opening({id,x,y,width,height,kind,lights:kind==='sash'?3:2,rows:kind==='sash'?4:3})
}

function cottage(id,ends,d,h,r,n,entry,col=rubble,cover=tile,end=0){
  const {front:f,rear,ends:gables}=range(id,ends,d,h,r,col,cover,end?[end]:[])
  const step=f.w/n,w=Math.min(step*.51,1.18),kind=col===rubble?'casement':'sash'
  for(let i=0;i<n;i++){
    const x=step*(i+.5)-f.w/2
    if(i===entry){
      const sill=gradedSill(f,x,.97)
      f.door({id:'entrance',x,width:.97,sill,height:2.11,paint:kind==='sash'?green:oak})
      f.box(x,sill+2.29,.052,1.38,.17,.18,trim)
    }else light(f,'ground-'+i,x,1.56,w,1.4,kind)
    if(h>7.3)light(f,'attic-'+i,x,h-1,w,.99,kind)
    light(f,'upper-'+i,x,h>7.3?4.26:h-1.16,w,1.32,kind)
    if(groundLevel(rear,-x)<h-2.01)light(rear,'yard-'+i,-x,h-1.19,w*.88,1.19)
  }
  if(end){
    const side=gables[end]
    light(side,'gable',0,h+.32,1.09,1.23)
    for(const k of sides)light(side,'return-'+k,k*d*.23,Math.max(1.63,groundLevel(side,k*d*.23)+1.07),1.07,1.31)
  }
  stack(f,entry===0?f.w/2-.71:-f.w/2+.71,h+r-.24,-d/2,2,brick)
}

function upperStreet(){
  cottage('west-return',[-6670.75,-10394.25,-6670.5,-10382.5],5.13,6.77,2.24,4,1,rubble,tile,1)
  cottage('upper-west',[-6628.5,-10374.75,-6625,-10374.25],8.63,5.18,1.93,2,0,rubble,tile,-1)
  cottage('upper-pair',[-6625,-10374.25,-6618.5,-10373],9.55,5.63,2.28,2,1,lime)
  cottage('upper-sashes',[-6618.25,-10373,-6612.5,-10372],9.01,5.89,2.32,2,0,ash,slate)
  cottage('upper-recess',[-6612,-10373.5,-6606.75,-10372.75],7.41,5.52,2.38,2,1)
  cottage('upper-bend',[-6606.5,-10371,-6602.5,-10370.5],9.02,6.13,2.12,2,0,lime,slate)
  cottage('upper-ridge',[-6602.5,-10370.5,-6598,-10370],10.83,6.29,2.33,2,1)
  cottage('brow-west',[-6596.75,-10373.75,-6593.25,-10374],7.28,6.13,2.47,2,0)
  cottage('brow',[-6593.25,-10374,-6587.75,-10374.25],11.03,7.61,2.46,2,1,ash,slate)
  cottage('brow-east',[-6587.75,-10374.25,-6575.5,-10375],8.31,7.88,2.53,4,1,lime,slate,1)
  // Narrow break before the set of houses following the curve.
  cottage('curve-west',[-6573,-10370.25,-6566.25,-10370.25],9.11,5.91,2.23,3,1,ash,tile,-1)
  cottage('curve-middle',[-6566,-10370.25,-6560.75,-10370.5],10.63,5.63,2.24,2,0)
  cottage('curve-east',[-6560.5,-10370.75,-6556.25,-10371],10.28,5.78,2.38,2,1,lime)
  cottage('chapel-west',[-6556,-10371,-6546.5,-10372],9.35,6.13,2.53,3,1,ash,slate)
  cottage('chapel-end',[-6546,-10372.25,-6543.25,-10372.5],10.65,5.39,2.08,1,0,rubble,tile,1)
  cottage('chapel-east',[-6536.75,-10376.5,-6530.75,-10379],10.83,5.44,2.14,2,0,rubble,slate,-1)
  cottage('fork',[-6527,-10373.75,-6524.25,-10373.25],12.31,5.49,2.22,1,0,rubble,tile,-1)
  cottage('east-return',[-6510.5,-10370.5,-6508.75,-10380.5],6.19,5.38,2.19,3,1,rubble,tile,-1)
  cottage('east-lower',[-6508.75,-10380.5,-6507,-10386.25],6.26,5.58,2.29,2,0,lime)
  cottage('east-middle',[-6506.75,-10386.25,-6505,-10392.75],9.88,5.76,2.12,2,1)
  cottage('east-end',[-6505,-10392.75,-6503,-10400.25],5.79,5.49,2.11,2,0,ash,slate,1)
}

function lowerLane(){
  // West of the fork, facing the triangular open ground by BM 265.
  // Stone cottage and lower end against the boundary, uses uncertain.
  cottage('mill-lane',[-6699.34,-10392.67,-6686.78,-10396.92],7.76,5.72,2.29,4,1,rubble,tile,1)
  cottage('mill-end',[-6703.71,-10391.48,-6699.53,-10392.78],4.46,4.43,1.92,2,1)
  parcel([[-6704,-10391.52],[-6686.16,-10397.86],[-6685.41,-10395.81],[-6703.67,-10389.52]],gravel)

  // Separate four-house terrace in the court, reached from the lane.
  cottage('court-east',[-6614.25,-10410,-6619,-10408.75],7.34,5.13,2.09,2,1,rubble,tile,-1)
  cottage('court-middle',[-6619,-10408.75,-6623.75,-10407.5],7.34,5.13,2.09,2,0)
  cottage('court-inner',[-6623.75,-10407.5,-6629.25,-10406],7.34,5.13,2.09,2,1,lime,slate)
  cottage('court-west',[-6629.5,-10406,-6634.25,-10404.5],7.34,5.13,2.09,2,0,rubble,tile,1)
  for(const [id,ends,entry] of [
    ['lane-east',[-6581,-10425,-6585.25,-10423.75],0],['lane-six',[-6585.25,-10423.75,-6589.5,-10422.25],1],
    ['lane-five',[-6589.5,-10422.25,-6593.5,-10421],0],['lane-four',[-6593.5,-10421,-6597.75,-10419.75],1],
    ['lane-three',[-6597.75,-10419.75,-6601.5,-10418.5],0],['lane-west',[-6601.5,-10418.5,-6605.25,-10417.25],1]
  ])cottage(id,ends,8.02,5.27,2.23,2,entry,rubble,tile,id==='lane-west'?1:0)
}

function yards(){
  // Party boundaries drop steeply from Oxford Street. Short sections
  // follow the terrace levels and leave the two approach lanes open.
  for(const [a,b,A,B] of [
    [-6634.61,-10394.75,-6633.49,-10387.57],
    [-6630.83,-10393.28,-6611.84,-10398.31],
    [-6612.16,-10398.17,-6615.24,-10406.36],
    [-6601.51,-10408.19,-6598.89,-10399.46],
    [-6598.89,-10399.46,-6585.28,-10401.21],
    [-6585.28,-10401.21,-6580.67,-10392.12],
    [-6569.24,-10422.18,-6563.13,-10407.57],
    [-6563.13,-10407.57,-6545.47,-10412.66],
    [-6545.47,-10412.66,-6541.15,-10400.23],
    [-6572.31,-10398.76,-6568.38,-10383.63]
  ]){
    const n=Math.ceil(Math.hypot(A-a,B-b)/3.4)
    for(let i=0;i<n;i++)yardWall(a+(A-a)*i/n,b+(B-b)*i/n,a+(A-a)*(i+1)/n,b+(B-b)*(i+1)/n,1.41,rubble)
  }

  for(const [id,ends,d,h] of [
    ['west-back',[-6665,-10381.5,-6660,-10380.75],12.43,3.04],
    ['lane-back',[-6650.5,-10402.25,-6661.25,-10399.5],3.55,3.15],
    ['west-store',[-6657,-10379.5,-6650,-10378.75],3.28,2.75],
    ['west-shed',[-6646.75,-10380.25,-6645.5,-10384.5],3.18,2.54],
    ['court-store',[-6634.5,-10389.5,-6631.25,-10390.25],4.18,2.69],
    ['ridge-store',[-6606,-10397.75,-6601.25,-10382],3.79,3.52],
    ['ridge-cross',[-6613.75,-10387,-6604.5,-10389],4.58,3.16],
    ['brow-wing',[-6582,-10389.75,-6579.5,-10383.75],4.61,3.61],
    ['curve-store',[-6572.5,-10379.5,-6568.5,-10380],3.21,2.79],
    ['fork-link',[-6524,-10372.75,-6517,-10371.25],3.34,2.66],
    ['fork-wing',[-6521.75,-10380.25,-6517.25,-10381.5],4.08,3.57],
    ['lane-store',[-6570.25,-10426.25,-6580.5,-10424.75],4.57,3.37],
    ['lane-row',[-6551,-10434,-6569.25,-10430.25],4.69,3.68]
  ]){
    const {front:f}=range(id,ends,d,h,1.41,rubble,slate)
    const x=-f.w*.24
    f.door({id:'service',x,width:.93,sill:gradedSill(f,x,.93),height:1.87,paint:oak})
    light(f,'store',f.w*.22,1.37,1.01,.92)
  }
}

// Wesleys Oxford, Woodstock Methodist Church: United Free Methodist
// Olivet Chapel opened Good Friday 1868. OS cross plan and surviving
// DSM peak about 12 m. Pointed glazing and trim inferred.
function olivet(){
  const {front,rear,ends}=range('olivet',[-6555.75,-10402.75,-6552,-10389.5],8.23,8.14,3.87,ash,slate,[-1,1])
  for(const p of [front,rear])for(const k of sides)
    p.opening({id:'side-'+k,x:k*4.57,y:4.42,kind:'pointed',width:1.49,height:4.38,lights:2,rows:6})
  const entry=ends[1]
  for(const p of [entry,ends[-1]]){
    p.opening({id:'tracery',x:0,y:6.59,kind:'tracery',width:2.43,height:2.47,lights:3,rows:7})
    for(const k of sides){
      p.box(k*3.68,3.63,.13,.52,8.27,.5,trim)
      p.box(k*3.68,7.81,.13,.66,.19,.61,trim)
    }
  }
  entry.door({id:'entry',x:0,width:1.76,sill:gradedSill(entry,0,1.76),height:2.74,paired:true,paint:green,fanlight:'round',fanHeight:.94})
  for(const [id,ends] of [['west',[-6557.04,-10397.875,-6555.625,-10392.875]],['east',[-6542.775,-10396.575,-6544.19,-10401.575]]]){
    const {front:p}=range('olivet-'+id,ends,2.57,5.36,1.68,ash,slate)
    p.opening({id:'light',x:0,y:3.07,width:1.87,height:3.47,kind:'pointed',lights:2,rows:6})
  }
  path([[-6540.2,-10374],[-6544.4,-10384.8],[-6548,-10391.1]],2.11)
  parcel([[-6558,-10386],[-6541,-10392],[-6537,-10386],[-6555,-10380]],gravel)
}

// Hensington House, plot 3, OS 25-inch SP4416NE, c.1905. This is
// the estate south of the railway, distinct from the later reuse of
// the name at Woodstock Union. The house was demolished. Projecting
// ends, carriage steps, garden bay and open stable court from the plan;
// two-storey sashes, materials, roofs and yard uses conjectural.
function hensington(g){
  // Individual tree and conifer symbols west of the carriage circuit.
  // The station planting covers the outer rank along the railway.
  for(const [a,b,h] of [[-6211.9,-10175.4,12],[-6219.9,-10157.1,11],
    [-6229.2,-10146.6,12],[-6205.7,-10185.7,10],[-6211.8,-10160.4,8.2]])
    broadleaf(g,a,b,h,true)
  for(const [a,b,h] of [[-6222.3,-10172.43,10.3],[-6209.1,-10176.55,9.83],
    [-6197.94,-10176.18,10.61],[-6219.42,-10153.35,7.9],[-6236.73,-10136.75,8.4]])
    tree(g,a,b,h,0,true)

  const {front:f,rear}=range('hensington-house',[-6165.5,-10152.83,-6192.58,-10137.98],10.45,7.74,2.87,ash,slate)
  for(let i=-3;i<=3;i++){
    const x=i*4.31
    if(i)light(f,'ground-'+i,x,1.97,1.46,2.13,'sash')
    light(f,'first-'+i,x,5.67,1.41,1.92,'sash')
    light(rear,'garden-'+i,x,5.67,1.41,1.92,'sash')
    if(i< -2||i>1)light(rear,'parlour-'+i,x,1.97,1.46,2.13,'sash')
  }
  const sill=gradedSill(f,0,1.64,.42)
  f.door({id:'hall',width:1.64,sill,height:2.55,paired:true,fanlight:'round',fanHeight:.88,paint:green})
  for(let i=0;i<3;i++)f.box(0,sill-.35-i*.13,.67+i*.39,4.92+i*.25,.68,1.42,trim)
  for(const k of sides){
    f.box(k*2.3,2,.83,.29,4.01,.29,trim)
    stack(f,k*9.78,10.24,-5.22,4,brick)
  }
  f.box(0,4.06,.73,5.44,.31,1.86,trim)
  // The garden wall steps out twice on the plan. Keep the lower
  // range below the first-floor sills and centre the small outer bay
  // east of its midpoint. Roof pitch and bay joinery are inferred.
  const terrace=range('hensington-garden',[...rear.survey(-8.68,2.86),...rear.survey(7.12,2.86)],
    2.86,3.62,.73,ash,slate,[-1,1])
  for(const x of [-6.43,-3.72,5.64])light(terrace.front,'sash-'+x,x,1.97,1.39,2.07,'sash')
  for(const k of sides)light(terrace.ends[k],'side',0,1.97,1.16,2.07,'sash')
  terrace.front.bay({id:'drawing-room',x:1.13,width:5.04,frontWidth:4.41,projection:1.68,
    y:1.98,height:2.19,base:0,top:3.35,lights:3,columns:2,rows:4,surround:ash})
  for(const [id,ends,d,h] of [
    ['west',[-6200.17,-10135.67,-6193.33,-10123.67],7.52,7.24],
    ['east',[-6168.67,-10159.33,-6161.17,-10145.17],6.69,7.31]
  ]){
    const wing=range('hensington-'+id,ends,d,h,2.66,ash,slate,[-1,1])
    const outside=id==='west'?wing.front:wing.rear
    for(const p of [wing.ends[-1],wing.ends[1],outside]){
      const bays=p===outside?4:2
      for(let i=0;i<bays;i++){
        const x=p.w*((i+.5)/bays-.5)
        light(p,'lower-'+i,x,1.91,1.28,1.96,'sash')
        light(p,'upper-'+i,x,5.46,1.26,1.81,'sash')
      }
    }
    stack(wing.front,0,h+2.36,-d/2,3,brick)
  }
  // Court opening towards the house. The low eastern stores are
  // separate from the coach ranges along the station boundary.
  for(const [id,ends,d,h,n] of [
    ['stables',[-6181,-10203.17,-6171.33,-10213.17],9.2,5.16,4],
    ['stable-west',[-6190,-10204,-6177.33,-10189.83],5.46,4.67,5],
    ['stable-east',[-6176.12,-10218.19,-6161.5,-10203.33],6.48,4.66,5],
    ['store',[-6156,-10175.83,-6148.33,-10181.83],4.58,3.07,3],
    ['link',[-6160.33,-10174,-6154.83,-10164.5],3.87,3.46,3]
  ]){
    const {front:p,rear:q}=range('hensington-'+id,ends,d,h,2.08,rubble,tile)
    if(id==='stable-east'){
      // Shaded return short of the railway boundary at the signal post.
      const store=range('hensington-stable-return',[...q.survey(-3.84,3.14),...q.survey(4.72,3.14)],
        3.14,3.14,1.02,rubble,tile)
      const side=store.front
      side.door({id:'store',x:-2.42,width:1.14,height:2.18,sill:gradedSill(side,-2.42,1.14),kind:'boarded',paint:oak})
      light(side,'light',1.61,1.65,1.29,1.16)
    }
    const v=id==='stable-west'?q:p
    for(let i=0;i<n;i++){
      const x=v.w*((i+.5)/n-.5)
      if(i%3===0){
        const width=id==='stables'?2.74:1.16
        v.door({id:'doors-'+i,x,sill:gradedSill(v,x,width),width,height:id==='stables'?2.95:2.23,
          kind:'boarded',paired:id==='stables',paint:oak})
      }else light(v,'light-'+i,x,1.67,1.26,1.19)
      if(h>4.5)light(v,'loft-'+i,x,h-.92,1.04,1.08)
    }
  }
  // Eastern garden precinct and the short western stable return.
  yardWall(-6198.27,-10180.12,-6189.2,-10188.78,1.72,rubble)
  yardWall(-6174.51,-10177.61,-6178.41,-10182.73,1.47,rubble)
  yardWall(-6151.68,-10188.52,-6157.84,-10197.26,1.67,rubble)
  parcel([[-6182,-10203],[-6170,-10212],[-6154,-10196],[-6174,-10184]],gravel)
}

// OS SP4416 NE, enclosed courts behind the head of Oxford Street.
// The two narrow parallel roofs turn away from the frontage. The
// eastern light yards reach the footway, leaving the bend itself open.
// Small roof heights and stable doors inferred from adjacent courts.
function eastCloses(){
  cottage('wootton-house',[-6311.7,-10453.9,-6322,-10446.4],6.39,6.17,3.01,4,1,ash,slate,1)
  // The end row crosses the Oxford Street frontage obliquely.
  // Four separate plots and the aperture alongside the barn on SP4416NE.
  cottage('upper-west-end',[-6479.88,-10360.21,-6476.62,-10362.06],7.49,5.31,2.27,2,0,rubble,tile,-1)
  cottage('upper-west-inner',[-6476.62,-10362.06,-6473.32,-10363.93],7.49,5.31,2.27,2,1)
  cottage('upper-divisions',[-6473.32,-10363.93,-6466.13,-10368.01],6.85,5.42,2.19,3,1,ash)
  cottage('upper-end',[-6466.13,-10368.01,-6461.24,-10370.78],4.94,5.03,1.91,2,0)
  cottage('upper-turn',[-6462.45,-10365.75,-6459.78,-10360.93],4.53,5.57,2.63,2,1,ash,tile,-1)
  for(const [id,ends,d,h] of [
    ['upper-barn',[-6460.71,-10372.26,-6444.32,-10380.63],3.68,3.49],
    ['upper-back',[-6450.12,-10383.8,-6445.45,-10385.92],3.12,2.91],
    ['upper-long',[-6458.1,-10369.25,-6435.5,-10379.8],3.93,4.91],
    ['upper-inner',[-6456.35,-10364.25,-6442,-10371.1],4.19,3.77],
    ['upper-store',[-6446.7,-10362,-6439.7,-10365.4],2.68,3.21],
    ['upper-east',[-6426.7,-10364.1,-6419.4,-10367.3],6.18,4.46],
    ['upper-east-store',[-6415.9,-10368.7,-6410.7,-10370.7],5.72,3.51],
    // Single shaded compartment on the east of Wootton Road.
    // The short adjoining pen at the north end is open.
    ['wootton-lane',[-6353.41,-10360.17,-6352.16,-10355.98],6.16,3.23],
    ['wootton-return',[-6321.9,-10436.9,-6326.5,-10443.1],4.87,4.72],
    ['wootton-back',[-6315.1,-10434.9,-6307.8,-10439.6],2.91,3.36],
    // OS 25-inch SP4416NE, detached shaded rectangle below the
    // earthwork north of plot 14. The tiny southern adjunct is open.
    ['wootton-bank',[-6363.4,-10433.72,-6354.51,-10436.89],5.74,3.46]
  ]){
    const {front:f}=range(id,ends,d,h,h>4?2.14:1.57,rubble,tile)
    const n=Math.max(2,Math.floor(f.w/3.65))
    for(let i=0;i<n;i++){
      const x=f.w*((i+.5)/n-.5)
      if(i===0){
        const width=Math.min(f.w/n*.68,2.11)
        f.door({id:'entry',x,width,sill:gradedSill(f,x,width),height:2.13,
          paired:width>1.34,kind:'boarded',paint:oak})
      }else light(f,'court-'+i,x,1.63,1.16,1.08)
      if(h>4.5)light(f,'loft-'+i,x,h-.94,.93,.97)
    }
  }
}

export function woodstockNorth(g){
  eastCloses()
  hensington(g)
  upperStreet()
  lowerLane()
  yards()
  olivet()
}
