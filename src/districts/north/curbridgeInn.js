import {Color} from 'three'
import {run,face,pi,sides,groundLevel,oak,iron,pitch} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {mouldings} from '../../architecture/nearby.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {dryWall} from './duckWalls.js'
import {apron,stone,dress,pale,slab,slate,board,chimney,openRange,cottage,entry,light,store,well} from './curbridgeRanges.js'
import {parcel,path,lawn,gravel,bed} from '../../landscape/cover.js'
import {broadleaf} from '../../landscape/trees.js'

// OS 25-inch Curbridge 50–51, SP3208, 1910. The whole line is hatched,
// including the lost cottages north of the inn. The three surviving
// pitches register with EA 1 m composite maxima 6.7, 7.7 and 5.4 m.
// Geograph 147027 (2006) and 4967390 show the two attic gables and
// different window heads on the low range before the 2026 refit.
// CAMRA 157216 confirms the former name, oak beams and two-sided hearth.
// Omit the later sign, rails, hardstanding and alterations to the openings.
const source='OS SP3208/51, Geograph 147027 and 4967390, CAMRA 157216, EA composite 1 m'
const inferred='1910 glazing, service side, stack details, partitioning and furniture'

function attic(f,x,y,z,slope){
  const p=face(f,x,z),a=.585,r=.424,h=1.142
  const cuts=mouldings(p,420),timber=new Color(board)
  const run=h/slope,peak=(h+r)/slope
  for(const k of sides){
    const u=k*a
    cuts(timber,[u,y,0],[u,y+h,0],[u,y+h,-run])
    p.box(k*(a-.051),y+h/2,-.045,.102,h,.097,board)
    p.beam(u,y+h,.109,0,y+h+r,.109,.094,board)
  }
  roofPlanes(p,{faces:sides.map(k=>[[k*a,y+h,.14],[k*a,y+h,-run],[0,y+h+r,-peak],[0,y+h+r,.14]]),
    colour:slab,thickness:.075})
  p.gable(0,y+h,-.052,.105,r,2*a,board,pi/2)
  p.box(0,y+.012,-.025,2*a+.092,.092,.171,pale)
  p.box(0,y+h-.032,-.031,2*a,.086,.127,pale)
  p.box(0,y+h/2,-.057,2*a-.16,h-.094,.05,{window:{kind:'casement',width:2*a-.16,
    height:h-.094,lights:2,rows:3,trim:pale,glass:'#3d4748',sill:false,depth:-.12}})
  f.part('attic-'+x,{kind:'dormer',x,y:y+h/2,width:2*a,height:h})
  return {plan:[[-a,0],[a,0],[a,-run],[0,-peak],[-a,-run]].map(([u,v])=>[x+u,z+v])}
}

function tapRoom(f,level,d){
  // Leave both passages round the common stack, including the return
  // from the hooded door to the small court at the back.
  const h=2.663
  f.box(0,level-.33,-d/2,f.w-.8,.66,d-.8,'#827361')
  for(const x of [-4.23,-1.22,1.55,4.33])
    f.box(x,h-.105,-d/2,.181,.214,d-.773,oak)
  for(let j=0;j<10;j++)f.box(0,h-.045,-.54-j*(d-1.08)/9,f.w-.774,.09,.099,board)
  const breast=face(f,.24,-d/2,pi/2)
  breast.obstacle(0,0,2.08,1.74)
  breast.box(0,1.99,0,2.05,1.426,1.71,stone)
  for(const k of sides){
    breast.box(k*.884,.555,0,.283,1.504,1.711,stone)
    breast.box(0,1.272,k*.81,2.246,.221,.201,oak)
    breast.box(0,level+.026,k*.625,2.26,.082,1.381,'#72624d')
    for(const x of [-.53,.53])breast.box(x,.293,k*.32,.051,.357,.072,iron)
    breast.box(0,.392,k*.32,1.093,.054,.073,iron)
  }
  for(const k of sides){
    const x=k*4.02,z=-d+.864
    f.box(x,level+.487,z,2.39,.146,.511,board)
    f.obstacle(x,z,2.39,.5)
    for(const j of sides)f.box(x+j*.954,level+.224,z,.104,.448,.456,oak)
    f.box(x,level+.765,z-.24,2.381,.442,.071,board)
  }
}

function publicHouse(f,id){
  const d=6.352,h=4.986,r=2.742
  const level=Math.max(...sides.flatMap(k=>[0,-d].map(z=>groundLevel(f,k*(f.w/2-.24),z))))+.04
  const room=openRange(f,id,d,h,r,source,inferred,()=>{},2.663)
  const {front:s,rear}=room
  const pitchAngle=r/(d/2+.152),z=-.714
  const openings=[-3.473,3.286].map(x=>attic(s,x,h+pitchAngle*(.152-z),z,pitchAngle))
  for(const x of [-f.w/2+.519,f.w/2-.468])openings.push(chimney(s,x,-d/2,h+r))
  roofPlanes(s,{wings:[{width:f.w+.122,depth:d+.304,z:-d/2,y:h,rise:r}],openings,colour:slab,thickness:.123})
  for(const side of [s,rear]){
    side.box(0,h-.067,.143,f.w+.116,.096,.147,iron)
    side.box(0,h-.124,.058,f.w,.153,.117,board)
  }
  const door=-1.971
  entry(s,'tap-door',door,1.165,2.103,'#3e5041','panelled',level,'left')
  const hood=face(s,door,.016,-pi/2)
  pitch(hood,.48,level+2.427,0,1.057,1.95,.826,slab,board,[1])
  for(const k of sides){
    s.box(door+k*.847,level+2.325,.491,.123,.148,1.041,oak)
    s.beam(door+k*.847,level+1.758,.043,door+k*.847,level+2.296,.814,.112,oak)
    s.box(door+k*.847,level+1.986,.044,.14,.818,.122,oak)
  }
  for(const [i,x] of [-4.124,3.754].entries())light(s,'tap-'+i,x,1.498,1.646,1.301,3)
  for(const [i,x] of [-4.124,.951,3.754].entries())light(s,'chamber-'+i,x,4.028,1.121,1.338,2)
  entry(rear,'yard',1.74,1.079,1.991,board,'boarded',level,'right')
  for(const [i,x] of [-5.362,4.219].entries()){
    light(rear,'lower-'+i,x,1.562,1.169,1.011)
    light(rear,'upper-'+i,x,3.931,1.148,1.118)
  }
  room.finish()
  tapRoom(s,level,d)
  path([s.survey(door,.06),s.survey(door,6.89)],1.458,apron)
  path([rear.survey(1.74,.06),rear.survey(1.74,3.11)],1.294,apron)
}

function wing(f,id,d,h,r,cover){
  const range=streetRange({id:'curbridge/inn/'+id,period:1910,source,inferred,depth:d,eaves:h,
    wall:stone,roof:{rise:r,cover},gableEnds:sides},f,s=>{
    const opening=chimney(s,(id==='north'?-1:1)*(s.w/2-.437),-d/2,h+r)
    roofPlanes(s,{wings:[{width:s.w+.091,depth:d+.286,z:-d/2,y:h,rise:r}],openings:[opening],colour:cover,thickness:.093})
  })
  for(const g of [range.front,range.rear]){
    g.box(0,h-.099,.106,g.w,.089,.116,iron)
    g.course({y:.075,height:.271,depth:.059,material:stone})
  }
  return range
}

function roadFront(id){
  const s=run(-18012.12,-1705.76,-18025.65,-1672.82),a=-s.w/2+10.416,b=a+12.627
  function span(l,r){
    const f=face(s,(l+r)/2,0)
    f.w=r-l
    return f
  }
  publicHouse(span(a,b),id)
  const north=wing(span(-s.w/2,a),'north',6.29,4.327,2.441,slab)
  light(north.front,'lower',-2.989,1.426,1.587,1.352,3)
  entry(north.front,'side',-1.185,1.065,2.042,board,'panelled')
  for(const [i,x] of [-2.618,2.084].entries()){
    light(north.front,'upper-'+i,x,3.528,1.013,.891)
    light(north.rear,'yard-'+i,x,3.419,1.106,.923)
  }
  light(north.ends[-1],'stair',-.23,2.19,.859,1.06)
  const low=wing(span(b,s.w/2),'low-rooms',6.017,3.904,1.57,slate)
  // The three low lights have different heads. The middle pair of
  // jambs align vertically while the first light has no chamber above.
  for(const [i,[x,y,w,h]] of [[-3.837,1.621,1.152,1.047],[-.349,1.381,1.122,.95],[2.89,1.396,1.36,1.229]].entries())
    light(low.front,'low-'+i,x,y,w,h,2,3)
  for(const [i,x] of [-.349,2.89].entries())light(low.front,'under-eaves-'+i,x,3.218,1.099,.945)
  low.front.box(5.099,2.141,.017,1.12,.147,.154,board)
  entry(low.ends[1],'garden',1.394,1.024,1.995,'#394936')
  light(low.rear,'back',2.899,1.57,1.12,1.035)
  light(low.rear,'loft',1.574,3.175,1.039,.83)
  parcel([s.survey(-s.w/2,0),s.survey(s.w/2,0),s.survey(s.w/2,2.875),s.survey(-s.w/2,1.35)],gravel)
}

export function curbridgeInn(ground){
  roadFront('curbridge/inn/tap-room')
  // North pair gone by the date of the EA survey. The transverse
  // yard divisions and the void by the well survive on the OS plate.
  const pair=cottage('inn/north-pair',[-18004.15,-1725.16,-18012.12,-1705.76],5.542,4.324,2.173,
    [-9.684,.296,9.749],[[-8.49,2],[-5.937,0],[-3.018,3],[2.529,2],[5.14,0],[8.014,3]],
    [-8.49,-3.018,2.529,8.014],[-5.937,5.14])
  light(pair.g[-1],'return',-.701,1.481,1.114,.971)
  store('inn/service',[-18014.28758,-1683.76461,-17995.54874,-1676.06769],4.079,2.664,1.732,
    [[-6.6,1.151],[-1.953,2.292],[7.67,1.326]],[1.126,4.694])
  store('inn/lean-to',[-18010.46,-1676.2,-18013.23,-1677.19],2.114,2.26,1.083,[[.259,.94]],[],slate)
  parcel([[-18011,-1703],[-17991.8,-1694.9],[-17995,-1677],[-18019,-1684]],gravel)
  dryWall([[-18001.7,-1727],[-17983.6,-1716.8],[-17966.7,-1711.8]],.86)
  dryWall([[-17995.2,-1676.7],[-17996.1,-1650.1],[-18028.8,-1650.7]],1.08)
  dryWall([[-18015.9,-1680.8],[-18019.7,-1662],[-18024.3,-1662.6]])
  dryWall([[-18011,-1705.5],[-17993.3,-1698.6],[-17984.5,-1716.8]],.95)
  well(-18008.67,-1674.65,.328)
  // Across the road the little western enclosures have a single well
  // between two houses. A strip of worked ground is left behind each.
  cottage('well-cottage',[-18032,-1716.7,-18029.34,-1723.29],5.72,4.603,2.281,
    [2.92],[[-1.584,3],[.921,0]],[-1.584,1.813],[.423])
  cottage('south-cottage',[-18038.4,-1686.23,-18034,-1697.12],5.48,4.038,2.351,
    [-4.98],[[-3.475,2],[-.433,0],[2.928,3]],[-3.475,2.928],[.119])
  dryWall([[-18032.94,-1726.68],[-18040,-1707.1],[-18039.1,-1699.1]])
  dryWall([[-18039.72,-1700],[-18032.58,-1698.27]],.8)
  well(-18034.22,-1702,.231)
  const croft=cottage('well-lane/pair',[-18033.82,-1746.54,-18029.92,-1766.94],4.805,4.384,2.175,
    [-9.327,.01,9.357],[[-8.418,2],[-5.84,0],[-2.803,3],[2.268,3],[5.36,0],[8.26,2]],
    [-8.418,-2.803,2.268,8.26],[-5.84,5.36])
  store('well-lane/store',[...croft.f.survey(5.63,-16.226),...croft.f.survey(5.63,-4.805)],3.302,2.731,1.593,[[.638,1.394]],[-2.61])
  dryWall([[-18019.7,-1764],[-18030,-1766.88],[-18046.75,-1769.22]])
  dryWall([[-18022.7,-1740],[-18050.92,-1746.64]])
  bed(croft.f,0,5.114,19.42,9.9,lawn)
  for(const x of [-5.84,5.36])path([croft.f.survey(x,0),croft.f.survey(x,5.38),[-18021,-1757]],1.129,apron)
  for(const z of [-8,-11.65])bed(croft.f,1.071,z,12.489,2.48,{...lawn,colour:'#897541'},4)
  for(const [a,b,h] of [[-18045,-1748,6.6],[-17993,-1692,7.3],[-18018,-1657,5.95]])broadleaf(ground,a,b,h)
}
