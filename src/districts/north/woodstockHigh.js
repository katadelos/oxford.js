import {facingDepth} from '../../core/facade.js'
import {building} from '../../architecture/building.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {tree} from '../../landscape/trees.js'
import {parcel,gravel,clay} from '../../landscape/cover.js'
import {run,face,pitch,stack,arch,pediment,pi,sides,trim,slate} from '../../architecture/range.js'

// Woodstock c.1905. OS 25-inch SP 445 167, including the narrow
// passages between ranges on the island. EA DSM minus DTM (1 m)
// locates the ridges and distinguishes the low workshops in the yards.
// Unidentified houses use estimated bay spacing and shop fittings.
const stone='#c0aa89',pale='#d3bc99',wash='#ddd5c0',brick='#9c5842',tile='#806e5b'
const paint='#e4dfc9',oak='#523e32',green='#384739',lead='#656760'

// Yard divisions obstruct walkers but are not roofed plots.
export function yardWall(a,b,A,B,h,colour){
  const s=run(a,b,A,B)
  s.box(0,h*.5-.61,0,s.w,h+1.22,.414,colour)
  s.box(0,h,0,s.w+.118,.152,.549,trim)
  s.obstacle(0,0,s.w,.414)
}

function dormer(f,x,h,colour){
  const d=face(f,x,-.19),wall=material(colour===wash?'render':'ashlar',colour)
  d.box(0,h+.65,-.775-facingDepth/2,1.51,1.3,1.55-facingDepth,wall)
  const front=f.elevation('dormer-'+x,d,{width:1.51,base:h,top:h+1.3,wall,skin:true})
  front.opening({id:'light',kind:'casement',x:0,y:h+.8,width:1.12,height:.82,
    lights:2,rows:2,trim:material('paint',paint)})
  pitch(face(d,0,-.77,pi/2),0,h+1.3,0,1.86,1.64,.48,slate,colour)
}

function survey(id,ends,depth,eaves,rise,col,cover){
  const role=col===wash?'render':col===brick?'brick':'ashlar'
  return {id:'woodstock/'+id,period:1905,source:'OS 25-inch SP 445 167, EA 1 m DSM/DTM',
    inferred:'Bay divisions, joinery, finishes and yard uses',
    from:ends.slice(0,2),to:ends.slice(2),depth,eaves,wall:material(role,col),
    roof:{kind:'pitched',rise,cover:material('slate',cover)}}
}

function light(f,id,x,y,width,height,kind='sash'){
  f.opening({id,x,y,width,height,kind,lights:kind==='sash'?3:2,rows:4})
}

function house(id,ends,d,h,r,n,col,roof,entry,style='',attic=[],gables=[]){
  const {front:f,rear,ends:returns}=streetRange({...survey(id,ends,d,h,r,col,roof),gableEnds:gables})
  const w=f.w/n,three=h>7
  const shop=style==='shop'
  if(shop)f.shop({id:'case',width:f.w-.26,tint:green,entry:entry===0?-1:0})
  for(let i=0;i<n;i++){
    const x=(i+.5)*w-f.w/2,sw=Math.min(1.29,w*.54)
    const low=h<4.2
    if(three)light(f,'second-'+i,x,h-.99,sw,h<7.4?1.04:1.33)
    if(!low)light(f,'first-'+i,x,shop?4.76:three?4.5:h-1.25,sw,h<4.8?1.07:1.66)
    if(w>1.9)light(rear,'court-'+i,-x,low?1.57:h-1.27,sw,1.31,'casement')
    if(shop||style==='coach')continue
    if(i===entry)f.door({id:'entry',x,width:1.12,height:2.34,paint:oak})
    else if((style==='bay'&&i===(entry===0?n-1:0))||(style==='crown'&&i===n-1)){
      const width=Math.min(3.51,w-.35)
      f.bay({id:'bay',x,width,frontWidth:width-.94,projection:.73,base:0,top:2.97,
        y:1.78,height:1.79,surround:paint,trim:paint})
    }else light(f,'ground-'+i,x,low?1.56:Math.min(1.76,h-3.24),sw+.15,h<4.8?1.36:1.83)
  }
  for(const x of attic)dormer(f,x,h,col)
  if(three&&!shop&&style!=='coach')f.box(0,3.21,.072,f.w,.14,.21,trim)
  stack(f,-f.w/2+.55,h+r-.34,-d/2,3,brick)
  return {front:f,returns}
}

// NHLE 1203650. Baptist chapel, 1827. Photo of the three bays
// beside the canted shop window, Rightmove 99059114. Door colour and
// glazing below the fanlight inferred, omitting the later door itself.
function chapel(){
  const ends=[-6480.2,-10211.84,-6470.88,-10210.01],d=15.12
  const frame=run(...ends)
  const model=building(frame,{...survey('baptist-chapel',ends,d,7.17,2.64,wash,slate),width:frame.w})
  const f=model.elevation('front',frame,{skin:true,base:-1})
  f.block(0,-d/2,f.w,d)
  f.box(0,3.085,-d/2-.08,f.w,8.17,d-.16,wash)
  pitch(face(f,0,-d/2,pi/2),0,7.17,0,d,f.w,2.64,slate,stone)
  pediment(f,0,7.14,f.w,2.61,wash)
  f.box(0,9.69,.24,.49,.46,.46,trim)
  for(const x of [-3,0,3]){
    const y=x===0?4.52:2.24
    f.opening({id:'fan-'+(x+3),kind:'fan',x,y:(6.77+y)/2,width:1.54,height:6.77-y,lights:4,rows:x===0?2:5})
    arch(f,x,6,.81,.81,.135,.102,paint)
  }
  f.door({id:'entrance',width:1.41,height:2.5,paint:'#612c32',paired:true,fanlight:'round',fanHeight:.83})
}

function high(){
  house('high-west',[-6514.31,-10222.61,-6505.41,-10218.73],6.33,6.6,2.55,3,pale,tile,1,'shop',[-2.83,2.83])
  house('high-dormers',[-6505.23,-10218.65,-6491.47,-10213.22],8.24,6.16,2.92,5,stone,tile,2,'',[-4.55,0,4.55])
  house('high-chapel-west',[-6488.68,-10212.51,-6480.54,-10211.89],8.94,4.94,1.42,3,stone,slate,1)
  chapel()
  house('high-chapel-east',[-6470.8,-10210,-6459.34,-10208.47],8.34,6.75,2.44,2,pale,slate,0,'bay',[-2.6,2.61])
  house('high-narrow',[-6457.54,-10208.56,-6452.76,-10208.81],8.62,6.83,2.38,2,stone,tile,0,'shop',[.56])
  house('high-render',[-6451.82,-10208.78,-6441.72,-10207.77],7.38,5.72,2.19,3,wash,tile,1,'',[-2.75,2.75])
  house('high-bay',[-6441.72,-10207.77,-6435,-10207.15],9.44,6.21,2.49,2,stone,slate,0,'bay')
  // Nos. 21 and 23, NHLE 1052869. Use the three upper sash bays,
  // omitting the widened C20 shop opening.
  house('high-21-23',[-6435,-10207.15,-6425.03,-10206.24],10.13,8.11,2.04,3,pale,tile,1)
  house('high-shop',[-6425.03,-10206.24,-6411.75,-10205.04],10.62,8.43,2.71,4,stone,slate,2,'shop')
  house('high-east',[-6411.6,-10205.06,-6404.08,-10204.56],6.78,5.09,1.88,2,wash,slate,1)
}

// NHLE 1252544, The Crown Inn. Widened late C19 end on the south,
// sash bay at the north end, two rear ranges flanking a narrow yard.
// The hood follows the surviving Oxford Street doorway photograph.
function crown(){
  const {front:f}=house('crown',[-6378.6,-10190.62,-6387.54,-10202.41],6.59,5.83,2.39,4,stone,slate,0,'crown',[-.72,4.81])
  f.box(-5.53,2.92,.5,2.07,.14,1.18,lead)
  f.sign('THE CROWN',-5.53,2.64,.193,1.58,.33,stone,oak)
  for(const k of sides)f.beam(-5.53+k*.8,3.58,.04,-5.53+k*.8,2.92,.98,.054,'#393631')
  house('crown-south',[-6400.61,-10182.94,-6387.76,-10186.45],5.46,5.34,2.05,4,stone,slate,2)
  const {returns:north}=house('crown-north-yard',[-6413.14,-10197.44,-6413.57,-10188.58],4.07,4.35,1.69,3,wash,slate,1,'',[],[-1])
  const {returns:south}=house('crown-south-yard',[-6413.7,-10184.62,-6405.7,-10184.16],3.82,3.44,1.62,3,stone,tile,1,'',[],[-1])
  // Gables facing the two streets. Small yard lights and timber
  // shutters inferred. Keep the narrow passage between ranges open.
  const upper=north[-1]
  light(upper,'loft',0,3.34,1.13,1.09,'casement')
  for(const k of sides){
    light(upper,'shutter-'+k,k*1.09,1.48,1.01,1.31,'casement')
    upper.box(k*1.76,1.48,.091,.49,1.37,.105,green)
  }
  const lower=south[-1]
  light(lower,'yard',0,1.59,1.71,1.31,'casement')
  lower.box(0,2.39,.106,2.14,.16,.24,oak)
}

// NHLE 1281434, Market Street 6 and 8: separate entrances and roof
// treatments. The OS P.H. is at 8. No later combined public-house sign.
function market(){
  house('market-west',[-6502.19,-10246.10,-6514.11,-10245.37],6.91,7.22,2.71,4,pale,slate,2,'shop')
  house('market-6',[-6491.22,-10246.91,-6502.19,-10246.10],6.52,5.51,2.45,3,stone,slate,1,'',[-3.52,0,3.52])
  const {front:pub}=house('market-8',[-6479.92,-10247.48,-6491.22,-10246.91],8.12,5.97,2.38,5,pale,slate,2,'',[-2.71,2.71])
  pub.box(0,2.88,.44,1.89,.15,1.03,lead)
  for(const k of sides)pub.beam(k*.73,2.32,.061,k*.73,2.84,.8,.065,green)
  house('market-shop',[-6467.21,-10248.54,-6479.92,-10247.48],7.45,6.35,3.12,4,stone,tile,1,'shop',[-2.69,2.69])

  // NHLE 1052856, Nos.14–22, later the Feathers. The corner brick
  // return and recessed carriage doors follow the Market Street view
  // (Cotswolds.org, The Feathers Hotel); period ownership unresolved.
  const {front:returnWing,returns}=house('feathers-return',[-6467.04,-10259.68,-6467.04,-10246.87],9.4,9.15,2.46,4,brick,slate,1,'',[],[-1])
  for(const y of [3.34,8.91])returnWing.box(0,y,.12,returnWing.w,.23,.32,trim)
  const end=returns[-1]
  for(const h of [1.81,4.78,7.63])for(const x of [-2.29,2.29])light(end,'return-'+h+'-'+x,x,h,1.26,1.76)
  for(const y of [3.34,8.91])end.box(0,y,.12,9.41,.23,.32,trim)
  const {front:archway}=house('feathers-coach',[-6449.61,-10259.96,-6457.64,-10259.75],8.23,8.55,2.41,2,brick,slate,0,'coach')
  archway.part('coach-doors',{kind:'entrance',x:0,y:1.93,width:3.56,height:3.86})
  archway.box(0,1.58,.39,3.46,3.56,.14,oak)
  for(let i=-5;i<=5;i++)archway.box(i*.298,1.69,.49,.25,3.18,.075,'#624d39')
  arch(archway,0,3.17,1.78,.69,.53,.27,trim)
  for(const k of sides)archway.box(k*1.78,1.61,.51,.26,3.22,.34,trim)
  archway.box(0,3.87,.56,.49,.55,.33,trim)
  archway.box(0,8.81,.11,8.27,.73,.29,stone)
  house('feathers-middle',[-6437.39,-10260.78,-6449.61,-10259.96],7.33,7.65,2.25,4,wash,slate,2)
  const {returns:corner}=house('feathers-east',[-6425.36,-10264.08,-6437.37,-10260.78],8.34,7.63,2.33,4,'#e3dccd',slate,1,'',[],[-1])
  // Exposed gable at the head of Oxford Street. Lights inferred.
  for(const y of [1.68,4.37,6.54])for(const x of [-1.61,1.61])
    light(corner[-1],'east-'+y+'-'+x,x,y,1.16,y>6?1.21:1.49)
}

// Oxford Street return. Depth changes retain the service courts
// behind the shop ranges rather than closing the whole block.
function oxford(){
  house('oxford-north',[-6413.97,-10243.79,-6421.34,-10256.8],6.62,6.27,2.61,6,stone,tile,2,'',[-6.71,-1.23,4.15])
  house('oxford-shop',[-6407.4,-10231.61,-6413.97,-10243.79],7.43,6.68,2.24,4,wash,slate,1,'shop')
  house('oxford-middle',[-6399.96,-10218.01,-6407.4,-10231.61],8.31,6.19,2.11,5,pale,tile,2,'',[-4.94,1.39])
  house('oxford-south',[-6392.81,-10207.91,-6399.96,-10218.01],7.52,4.99,1.81,4,stone,slate,2)
}

function yards(){
  // The OS dotted line continues above the Crown. Retain the open
  // hardstanding all the way to the rear gate and across the shop fronts.
  parcel([[-6515,-10224],[-6491,-10215],[-6462,-10210],[-6443,-10210],
    [-6396,-10208],[-6387,-10201],[-6408,-10196],[-6412,-10182],
    [-6421,-10184],[-6440,-10191],[-6471,-10199],[-6515,-10216]],gravel)
  parcel([[-6516,-10252],[-6468,-10263],[-6425,-10268],[-6426,-10258],
    [-6464,-10249],[-6516,-10241]],gravel)
  parcel([[-6514,-10243],[-6466,-10245],[-6463,-10257],[-6427,-10260],
    [-6397,-10209],[-6460,-10212],[-6508,-10224]],clay)
  parcel([[-6413,-10198],[-6390,-10201],[-6383,-10191],[-6402,-10184],[-6413,-10186]],gravel)
  // The long lines in the unshaded Feathers courts are divisions,
  // not roof edges. Keep the gaps off Market Street and High Street.
  for(const segment of [
    [-6456.17,-10244.19,-6461.72,-10228.54],
    [-6450.97,-10244.02,-6455.26,-10229.49],
    [-6444.86,-10244.4,-6449.09,-10231.62],
    [-6436.91,-10231.46,-6436.9,-10219.03],
    [-6432.97,-10234.39,-6432.29,-10217.41],
    [-6488.01,-10239.47,-6488.07,-10227.09],
    [-6499.8,-10231.64,-6499.7,-10237.89],
    [-6405.34,-10198.01,-6401.2,-10199.21]
  ])yardWall(...segment,1.69,stone)
  for(const [id,ends,d,h,r] of [
    ['crown-west',[-6405.46,-10196.61,-6409.02,-10196.54],4.52,3.38,1.46],
    ['crown-back',[-6400.68,-10199.84,-6399.55,-10191.78],5.18,4.38,1.77],
    ['crown-link',[-6393.06,-10201.35,-6395.68,-10200.76],4.28,4.27,1.78],
    // OS blenheimnorth inset. Short transverse ranges behind the
    // chapel and the western shops. Low roofs and uses conjectural.
    ['high-dormer-back',[-6491.38,-10223.9,-6485.4,-10224.13],2.68,3.14,1.38],
    ['chapel-west',[-6482.38,-10231.07,-6482.3,-10221.22],2.72,3.33,1.37],
    ['oxford-head',[-6431.87,-10252.98,-6428.14,-10246.31],4.27,3.37,1.66],
    ['oxford-recess',[-6414.94,-10217.05,-6410.36,-10219.2],3.39,3.62,1.63],
    ['oxford-back',[-6434.93,-10235.21,-6429.25,-10238.09],2.6,3.21,1.23],
    ['market-return',[-6514.46,-10229.77,-6507.04,-10228.13],1.46,3.02,1.01],
    ['market-cross',[-6506.49,-10226.97,-6492.36,-10227.58],4.27,2.88,1.14],
    ['chapel-store',[-6475.71,-10239.99,-6475.46,-10231.29],4.71,3.01,1.27],
    ['chapel-link',[-6478.54,-10226.65,-6471.17,-10226.91],2.22,2.67,1.18],
    ['high-store',[-6468.41,-10228.93,-6468.41,-10220.24],4.03,3.14,1.46],
    ['feathers-store',[-6441.77,-10252.53,-6441.77,-10245.95],3.98,3.52,1.37],
    ['market-store',[-6503.38,-10234.82,-6509.1,-10234.82],3.37,3.23,1.29],
    ['market-west',[-6514.58,-10235.49,-6514.58,-10231.3],5.43,5.67,2.23],
    ['market-link',[-6502.3,-10238.82,-6509,-10238.82],3.74,3.23,1.5],
    ['market-inner',[-6496.15,-10238.95,-6496.15,-10231.99],4.68,4.21,1.92],
    ['market-east',[-6491.17,-10238.73,-6491.17,-10235.15],4.17,3.55,1.41],
    ['feathers-west',[-6466.62,-10239.79,-6457.39,-10240.08],6.84,4.72,1.99],
    ['feathers-link',[-6457.15,-10251.39,-6457.15,-10244.83],2.38,5.62,2.13],
    ['feathers-court',[-6449.45,-10252.33,-6449.45,-10244.97],5.38,5.93,2.22],
    ['feathers-long',[-6464.08,-10228.72,-6464.12,-10223.37],1.71,4.58,1.95],
    ['feathers-east',[-6448.44,-10226.63,-6441.55,-10226.61],4.42,4.45,1.77],
    ['high-cross',[-6444.17,-10232.45,-6435,-10233.79],3.25,2.36,1.34],
    ['high-long',[-6429.13,-10237.61,-6424.24,-10240.06],3.61,3.09,1.46],
    ['high-inner',[-6454.8,-10219.42,-6451.23,-10219.21],1.36,3.86,1.79],
    ['oxford-long',[-6430.78,-10236.42,-6427.89,-10230.36],5.79,4.56,1.84],
    ['oxford-short',[-6428.41,-10229.09,-6426.11,-10219.79],2.83,3.56,1.58]
  ]){
    const {front:f}=streetRange(survey('yard-'+id,ends,d,h,r,stone,tile))
    f.door({id:'service',x:-f.w*.24,width:1.06,height:Math.min(2.17,h-.32),paint:green})
    light(f,'workshop',f.w*.19,1.37,1.21,1.03,'casement')
    if(h>4)light(f,'loft',0,h-.82,1.12,1.16,'casement')
  }
}
// OS SP4416NE, east of BM 323. The "Inn" label belongs to the
// Crown across Oxford Street. No.12 is the Old Grammar School
// (NHLE 1281429), not signed here for its later Punchbowl use.
// Rear uses, stone slate pitches and levels inferred from neighbours.
function schoolBlock(){
  parcel([[-6363,-10195],[-6332,-10210],[-6330,-10205],[-6357,-10190],
    [-6340,-10168],[-6320,-10151],[-6323,-10148],[-6343,-10166]],gravel)
  parcel([[-6349,-10197],[-6334,-10204],[-6329,-10194],[-6339,-10187]],clay)
  // NHLE 1281429 and 1052825. Two tripartite lights above the
  // school's divided bays, three sashes above the plate glass at 10.
  for(const [number,ends,d,h,n,col] of [
    [12,[-6360,-10193.22,-6352.61,-10182.71],11.54,6.42,2,wash],
    [10,[-6352.52,-10182.59,-6346.45,-10173.94],11.32,6.17,3,stone]
  ]){
    const school=number===12
    const {front:f,rear,ends:side}=streetRange({...survey('oxford-'+number,ends,d,h,3.05,col,tile),
      gableEnds:school?[-1]:[]})
    f.door({id:'entrance',width:1.16,height:2.4,paint:oak})
    f.box(0,2.82,.46,1.91,.145,1.09,trim)
    for(const k of sides){
      const x=k*f.w*.282
      f.beam(k*.72,2.37,.06,k*.72,2.79,.82,.062,green)
      f.bay({id:'bay-'+k,x,width:school?4.14:3.25,frontWidth:school?2.86:2.18,
        projection:.87,base:0,top:2.98,y:1.72,height:1.94,lights:school?3:2,
        columns:school?2:1,rows:school?4:2,surround:paint,trim:paint})
      if(school){
        light(f,'centre-'+k,x,4.64,1.18,1.74)
        for(const j of sides)f.opening({id:'side-'+k+'-'+j,kind:'sash',x:x+j*.98,
          y:4.64,width:.56,height:1.74,lights:1,rows:4})
        light(side[-1],'landing-'+k,k*2.13,4.6,1.17,1.59)
      }
      dormer(f,x,h,col)
      stack(f,k*(f.w/2-.74),h+2.73,-d/2,3,brick)
    }
    for(let i=0;i<n;i++){
      const x=f.w*((i+.5)/n-.5)
      if(!school)light(f,'first-'+i,x,4.48,1.26,1.65)
      light(rear,'rear-'+i,-x,h-1.43,1.13,1.43)
    }
  }
  // NHLE 1204032 and 1368031. Left-hand entry at 8, paired
  // six-bay front at 6 and 4. Dormer hips at 6 approximated.
  const {front:eight}=house('oxford-8',[-6346.45,-10173.94,-6341.33,-10166.67],9.65,5.91,2.66,3,stone,tile,0,'',[-2.22,2.22])
  for(const x of [-eight.w/3,0,eight.w/3])eight.box(x,5.59,.05,1.63,.15,.17,oak)
  const pair=streetRange(survey('oxford-4-6',[-6340.07,-10165.55,-6326.22,-10153.14],8.86,6.19,2.71,pale,tile))
  const f=pair.front
  for(const k of sides){
    const x=k*f.w/4
    f.door({id:'entry-'+k,x,width:1.07,height:2.22,fanlight:'square',fanHeight:.42,paint:green})
    for(const j of [-1,0,1]){
      const u=x+j*f.w/6
      light(f,'first-'+k+'-'+j,u,4.6,1.18,1.64)
      light(pair.rear,'court-'+k+'-'+j,-u,4.63,1.02,1.33,'casement')
      if(j)f.opening({id:'ground-'+k+'-'+j,x:u,y:1.74,width:1.27,height:1.85,kind:'sash',lights:1,rows:2})
    }
    dormer(f,x,6.19,pale)
  }
  for(const x of [-f.w/2+.78,0,f.w/2-.78])stack(f,x,8.53,-4.43,3,brick)
  for(const y of [.29,3.14])f.course({y,z:.033,height:.21,depth:.16,material:material('ashlar',trim)})
  house('oxford-end',[-6326.22,-10153.14,-6321.83,-10149.2],6.89,5.16,2.24,2,stone,slate,1)
  // Preserve the gaps separating the small rear ranges and the
  // station-side pedestrian route along the north wall of the school.
  house('school-wing',[-6334.58,-10210.55,-6349.47,-10200.46],4.61,5.83,2.12,3,stone,tile,1,'',[-4.08,4.08])
  house('oxford-10-wing',[-6336.02,-10181.68,-6325.73,-10188.97],4.05,4.88,1.87,3,stone,slate,1)
  house('oxford-4-wing',[-6322.92,-10175.04,-6329.68,-10169.63],4.12,3.64,1.43,2,stone,slate,1)
  // Short projections on the school side of the paired cottages.
  // SP4416 NE, staggered at the two yard mouths.
  house('oxford-6-return',[-6319.44,-10165.86,-6321.52,-10163.75],4.26,3.44,1.32,1,stone,tile,0)
  house('oxford-8-return',[-6333.51,-10176.53,-6331.57,-10173.08],4.14,3.64,1.61,1,stone,slate,0)
  house('school-yard',[-6303.19,-10160.34,-6308.74,-10155.37],3.63,3.17,1.53,2,stone,tile,0)
}

// Woodstock Union. OS 25-inch SP4416NE, Hensington Road, c.1905.
// Historic England Heritage Gateway 1436514: workhouse 1836-7,
// chapel 1862 and infirmary 1891. Later undated Hensington House
// photographs POX0571212 (paired gate ranges), POX0571217 (north
// elevation), POX0571218 (three-storey gable) and POX0571219 (court).
// Glazing before conversion, service doors and heights approximate.
function union(){
  function ward(id,ends,d,h,r,n,levels,entry,exposed=[],covered=[]){
    const site=survey('union-'+id,ends,d,h,r,stone,slate)
    site.wall=material('rubble','#b4a58d')
    site.source='OS 25-inch SP4416NE, POX0571212, POX0571217–19'
    const {front:f,rear,ends:gables}=streetRange({...site,gableEnds:exposed})
    function window(p,i,j,x){
      const top=j===levels-1,small=top&&levels===3
      const y=small?h-1.24:j===0?1.72:j===1?4.92:7.97
      p.opening({id:'light-'+i+'-'+j,x,y,width:1.09,height:small?1.09:1.48,kind:'casement',lights:2,rows:small?2:3})
      p.box(x,y+(small?.64:.84),.028,1.39,.18,.13,stone)
    }
    for(let i=0;i<n;i++){
      const x=f.w*((i+.5)/n-.5)
      for(let j=0;j<levels;j++){
        if(i===entry&&j===0)f.door({id:'entry',x,width:1.17,height:2.36,paint:green})
        else if(!covered.includes(i))window(f,i,j,x)
        window(rear,i,j,-x)
      }
    }
    for(const k of exposed){
      const end=gables[k],bays=d>8?3:2
      end.box(0,h-.11,.04,d+.12,.23,.27,stone)
      for(let i=0;i<bays;i++)for(let j=0;j<levels;j++)window(end,i,j,d*((i+.5)/bays-.5))
      for(const s of sides)end.beam(0,h+r,.08,s*d/2,h,.08,.18,slate)
      if(levels===2)end.box(0,3.14,.05,d,.21,.18,trim)
    }
    if(n>4)for(const k of sides)stack(f,k*f.w*.32,h+r-.32,-d/2,2,brick)
  }

  // North ward flanked by deeper three-storey cross wings. Central
  // spine separates the two open courts behind the entrance.
  ward('west',[-6310.5,-10289.25,-6303.5,-10279.25],9.15,9.16,2.26,3,3,1,[1])
  ward('east',[-6278.75,-10313.25,-6271.5,-10303.25],9.34,9.16,2.31,3,3,-1,[1],[0,1,2])
  ward('north',[-6296.05,-10286.25,-6272.02,-10303.84],8.23,6.32,2.37,9,2,2,[],[3,4,5])
  ward('spine',[-6286.15,-10293.12,-6273.57,-10275.85],6.28,6.52,2.14,6,2,3)
  ward('entrance',[-6274.17,-10265.22,-6260.5,-10274.75],8.27,6.1,2.11,5,2,2)
  ward('lodge-west',[-6283.5,-10269.25,-6278,-10261.5],5.23,6.37,1.69,2,2,-1,[1])
  ward('lodge-east',[-6265.5,-10282.25,-6260,-10274.5],6.31,6.37,1.81,2,2,-1,[1])
  // Detached infirmary and projecting ends. Bay count inferred.
  ward('infirmary',[-6326.06,-10338.97,-6302.18,-10357.28],8.21,6.82,2.23,7,2,3)
  ward('infirmary-west',[-6337.5,-10345,-6328.5,-10333.75],5.05,7.11,1.82,3,2,1,[1])
  ward('infirmary-east',[-6309.75,-10367,-6300.25,-10355.25],5.08,7.11,1.82,3,2,-1,[1],[1,2])

  // The chapel's long axis follows the road. Lateral lancets and
  // gable light conjectural. Leave the approach beside the east wall.
  const chapel=streetRange({...survey('union-chapel',[-6250.5,-10294,-6236.5,-10304],8.22,5.24,3.29,stone,tile),gableEnds:[-1]})
  for(const p of [chapel.front,chapel.rear])for(let i=-2;i<=2;i++)
    p.opening({id:'chapel-'+i,x:i*3.31,y:2.91,width:1.15,height:2.94,kind:'pointed',lights:2,rows:5})
  chapel.ends[-1].door({id:'chapel-door',width:1.45,height:2.35,paired:true,paint:oak})
  chapel.ends[-1].opening({id:'gable',x:0,y:4.92,width:1.87,height:2.99,kind:'pointed',lights:3,rows:5})

  for(const [id,ends,d,h,r] of [
    // Short return off the Wootton lane, opposite the western closes.
    ['lane-shed',[-6334.62,-10310.94,-6326.88,-10314.71],6.68,3.25,1.54],
    ['north-west',[-6317.25,-10297.25,-6301,-10308.75],5.59,3.38,1.54],
    ['north-east',[-6294,-10315.25,-6276.25,-10328],4.63,3.57,1.52],
    ['laundry',[-6277.5,-10333,-6267.75,-10320.25],10.83,4.24,2.38],
    ['east-store',[-6266.25,-10303.75,-6254.5,-10288.25],4.04,3.39,1.35],
    ['west-store',[-6307.75,-10276.5,-6300.5,-10266.5],5.84,3.64,1.57],
    ['yard',[-6299.5,-10253.25,-6292.5,-10258.25],10.11,3.88,2.04],
    ['south-store',[-6296.87,-10269.48,-6286.64,-10255.46],6.26,3.46,1.49]
  ])ward(id,ends,d,h,r,Math.round(run(...ends).w/3.75),1,1)
  // Keep the segregated courts open to their respective wards.
  // OS SP4416NE shows short cross walls, with breaks for gates.
  for(const segment of [
    [-6301.22,-10311.38,-6297.3,-10305.9],
    [-6289.86,-10318.42,-6285.85,-10312.88],
    [-6296.57,-10272.5,-6286.62,-10279.56],
    [-6272.01,-10288.41,-6261.81,-10295.89],
    [-6263.31,-10319.1,-6257.7,-10311.36],
    [-6256.02,-10309.41,-6251.63,-10303.19],
    [-6242.67,-10289.57,-6249.64,-10283.71]
  ])yardWall(...segment,1.82,stone)
  parcel([[-6310,-10289],[-6274,-10316],[-6244,-10280],[-6289,-10251]],gravel)
  parcel([[-6320,-10298],[-6270,-10333],[-6263,-10321],[-6309,-10286]],clay)
}

export function woodstockHigh(g){
  // POX0626051, undated view looking west between High and Oxford.
  // Mature tree on the tongue of the junction, position estimated.
  tree(g,-6376,-10186,13,42)
  high()
  market()
  oxford()
  union()
  schoolBlock()
  crown()
  yards()
}
