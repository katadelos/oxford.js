import {parcel,path,pasture,clay,gravel} from '../../landscape/cover.js'
import {tree,broadleaf,shrub} from '../../landscape/trees.js'
import {run,pitch,opening,door,stack,sides,oak,iron} from '../../architecture/range.js'
import {range,barn,boundary,rubble,stoneSlate,tile} from './wolvercotHouses.js'
import {hedge} from './duckWest.js'

// Open-fronted cattle sheds. Place the uprights on stone pads, keeping
// the spaces between them clear all the way back to the rubble wall.
function shed(a,b,A,B,d,n){
  const f=run(a,b,A,B),w=f.w
  f.footprint(0,-d/2,w,d)
  pitch(f,0,2.72,-d/2,w,d,d*.39,tile,rubble)
  f.box(0,.99,-d+.18,w,3.42,.36,rubble)
  f.obstacle(0,-d+.18,w,.36)
  f.box(0,2.58,-.23,w,.25,.24,oak)
  for(let i=0;i<=n;i++){
    const x=(i/n-.5)*(w-.36)
    f.box(x,.05,-.23,.35,.74,.38,rubble)
    f.box(x,1.44,-.23,.2,2.13,.2,oak)
    f.obstacle(x,-.23,.35,.38)
    f.box(x,2.57,-d/2,.16,.18,d,oak)
    if(i<n)f.beam(x,1.78,-.23,x+.76,2.5,-.23,.115,oak)
    if(i>0)f.beam(x,1.78,-.23,x-.76,2.5,-.23,.115,oak)
  }
  for(const k of sides){
    const x=k*(w/2-.16)
    f.box(x,.93,-d/2,.32,3.55,d,rubble)
    f.obstacle(x,-d/2,.32,d)
  }
}

// Five-bar gates folded back along the inside of the pens. Gate
// furniture and handing are conjectural. The lane stays unobstructed.
function foldGate(a,b,A,B){
  const f=run(a,b,A,B),x=f.w/2
  f.box(-x,.47,0,.23,1.98,.23,oak)
  for(const k of sides)f.box(k*(x-.19),.71,0,.14,1.24,.12,'#806548')
  for(const y of [.21,.42,.64,.89,1.19])f.box(0,y,0,f.w-.26,.094,.076,'#957954')
  f.beam(.19-x,.18,.075,x-.19,1.21,.075,.091,oak)
  for(const y of [.21,1.19])f.box(.29-x,y,-.071,.62,.056,.034,iron)
  f.obstacle(0,0,f.w+.21,.24)
}

// P marks in the house yard and detached fold. Pump pattern inferred.
function pump(a,b){
  const f=run(a-.56,b-.12,a+.56,b+.12)
  f.box(0,-.09,0,1.14,.32,1.06,rubble)
  f.cyl(0,.69,0,.112,.142,1.34,iron,10)
  for(const h of [.18,.92,1.29])f.cyl(0,h,0,.158,.158,.079,iron,10)
  f.beam(0,.87,0,0,.79,.38,.11,iron)
  f.beam(0,.79,.38,0,.68,.38,.099,iron)
  f.beam(0,1.33,0,.48,1.07,0,.049,iron)
  f.beam(.48,1.07,0,.68,1.07,0,.062,oak)
  f.obstacle(0,0,.43,.38)
}

// NLS OS 25-inch, SP 443 119, Purwell Farm, plots 189–193.
// Cassington Neighbourhood Plan, January 2022, p.14. Burley and
// Purwell have closely related post-enclosure plans reusing C18 fabric.
// The projecting east return is read as the house by analogy. Open
// bays, storey heights, roof finishes and doors are reconstructions.
function purwell(g){
  parcel([[-6722,-5484],[-6686,-5479],[-6677,-5427],[-6730,-5436]],clay)
  parcel([[-6768,-5518],[-6719,-5515],[-6729,-5446],[-6781,-5466]],pasture)
  parcel([[-6730,-5434],[-6647,-5430],[-6672,-5376],[-6737,-5394]],pasture)
  path([[-6643,-5448],[-6658,-5449],[-6670,-5449],[-6684,-5455],[-6697,-5459]],3.5,gravel)
  path([[-6670,-5449],[-6666,-5433],[-6676,-5412],[-6683,-5401]],2.5,clay)

  pump(-6696.4,-5466)
  pump(-6681,-5394)
  const house=range(-6687,-5459,-6684.3,-5478.7,6.55,5.14,2.92,rubble,stoneSlate)
  door(house,-1.42,1.11,2.23,'#354b40')
  house.box(-1.42,2.56,.47,2.1,.12,1.2,stoneSlate,0,0,.24)
  for(const x of [-7.34,-4.1,2.5,6.93]){
    opening(house,x,1.41,1.43,1.39,3,2)
    opening(house,x,4.08,1.25,1.22,3,1)
  }
  for(const x of [-7.35,1.66,7.58])stack(house,x,7.68,-3.28,2,'#926049')
  for(const x of [1.1,5.8]){
    opening(house.back,x,1.37,1.14,1.18,2,1)
    opening(house.back,x,4.07,1.09,1.16,2,1)
  }
  const wing=range(-6703.2,-5476.3,-6691.5,-5474.3,5.84,4.67,2.47,rubble,stoneSlate)
  door(wing,2.8,1,2.12,oak)
  opening(wing,-2.45,1.3,1.44,1.26,3,1)
  opening(wing,-2.45,3.72,1.14,1.09,2,1)
  stack(wing,-3.86,6.89,-2.92,2,rubble)
  barn(-6701.2,-5465,-6699.8,-5475.6,3.91,2.74)

  // The north and west ranges wrap two separately enclosed folds.
  barn(-6721.6,-5478.2,-6703.2,-5475.5,6,3.68,stoneSlate)
  shed(-6722.5,-5458.1,-6718.4,-5477.6,5.35,4)
  shed(-6725,-5435.4,-6722.4,-5458,5.09,5)
  shed(-6708.7,-5470.5,-6712.3,-5448.9,4.11,5)
  barn(-6712.4,-5448.7,-6714.3,-5434.7,7.6,3.42)
  boundary([[-6721,-5471],[-6709,-5469]],1.18)
  boundary([[-6723,-5459],[-6715,-5457]],1.14)
  boundary([[-6725,-5435],[-6721,-5434.6]],1.21)
  foldGate(-6720.8,-5435,-6724.2,-5435.4)
  boundary([[-6717.2,-5434.2],[-6715,-5434]],1.21)
  boundary([[-6705,-5433],[-6702,-5432]],1.03)

  // Deep eastern barn with a side outshot and a separate southern pen.
  barn(-6698.6,-5457.6,-6703.1,-5427.4,11.24,4.68,stoneSlate)
  barn(-6685.5,-5431.1,-6691.6,-5432.4,6.8,2.76)
  shed(-6679,-5385.6,-6691.3,-5389.2,5.39,3)
  barn(-6670.3,-5395.6,-6678.1,-5377.4,4.09,2.82)
  boundary([[-6689.9,-5389],[-6684.6,-5403],[-6679,-5401]],1.09)
  foldGate(-6679.1,-5400.6,-6682.6,-5401.88)
  boundary([[-6674,-5399],[-6669,-5397]],1.1)
  hedge([[-6738,-5394],[-6754,-5397],[-6765,-5363],[-6695,-5346],[-6687,-5347],[-6673,-5372]],1.16)
  hedge([[-6737,-5394],[-6730,-5431]],1.18)
  hedge([[-6768,-5518],[-6777,-5482],[-6781,-5466],[-6730,-5448]],1.12)

  // Plot 189 separates the two arms of the drive. Follow the alternating
  // conifer and broadleaf marks. The thin southern strip is evergreen.
  for(const [a,b,h] of [[-6671,-5519,12],[-6659,-5502,13],[-6660,-5486,11],
    [-6639,-5465,15],[-6615,-5460,12],[-6770,-5472,11],[-6751,-5468,13],[-6733,-5452,10]])
    broadleaf(g,a,b,h,true)
  for(const [a,b,h] of [[-6665,-5510,14],[-6667,-5503,11],[-6663,-5494,15],[-6651,-5494,13],
    [-6649,-5478,12],[-6637,-5482,14],[-6630,-5470,11],[-6623,-5462,13],[-6632,-5458,12],
    [-6730,-5420,11],[-6733,-5408,14],[-6734,-5397,13]])tree(g,a,b,h,0,true)
}

// OS SP 443 110, plot 175. The small detached range turns into
// the north corner of its own field pen. The return depth is inferred.
function fieldFold(){
  parcel([[-6702,-4561],[-6681,-4586],[-6662,-4567],[-6690,-4540]],pasture)
  shed(-6689.5,-4576.2,-6674.1,-4568.7,8.13,4)
  boundary([[-6689,-4575],[-6702,-4561],[-6690,-4540],[-6676,-4553]],1.22)
  foldGate(-6676.3,-4553.3,-6679.1,-4550.65)
  boundary([[-6672,-4557],[-6662,-4567],[-6669,-4577]],1.15)
}

// OS SP 456 129, 227, BM 270.4. A small shaded block with an
// open-sided eastern bay. No dwelling or occupant established.
function heathFold(){
  parcel([[-5385,-6491],[-5380,-6517],[-5345,-6507],[-5350,-6487]],pasture)
  path([[-5370,-6466],[-5371,-6475],[-5369,-6481]],2.91,clay)
  path([[-5371,-6475],[-5359,-6475],[-5359,-6481]],2.27,clay)
  barn(-5377.6,-6482.1,-5363.6,-6481,7.55,3.37,stoneSlate)
  shed(-5363.4,-6482.6,-5357.4,-6482.1,6,2)
  hedge([[-5378,-6490],[-5385,-6491],[-5380,-6517],[-5345,-6507],[-5350,-6489]],1.15)
  boundary([[-5357,-6488],[-5352,-6486]],.92)
  boundary([[-5357,-6481],[-5359,-6468]],1.02)
}

// OS SP 449 129, Burleigh Farm 232–3. The southern cart entrance
// and west fold complete the buildings in worton.js. The scalloped
// marks in plot 225 above the railway suggest broken rough grazing.
function burleighMargins(g){
  path([[-5983,-6452],[-5992,-6449],[-6014,-6441],[-6034,-6430],[-6037,-6427]],3.1,clay)
  boundary([[-6062,-6446],[-6053,-6426],[-6044,-6429]],1.17)
  boundary([[-6050,-6450],[-6048,-6445]],1.1)
  boundary([[-6046,-6440],[-6042,-6430]],1.1)
  parcel([[-5874,-6197],[-5860,-6205],[-5843,-6204],[-5807,-6182],
    [-5750,-6135],[-5784,-6118],[-5833,-6099]],{colour:'#8c884f',height:.42})
  for(const [a,b] of [[-5852,-6188],[-5855,-6170],[-5821,-6176],[-5805,-6162],
    [-5837,-6150],[-5804,-6142],[-5783,-6135],[-5821,-6120]]){
    shrub(g,a,b,2.45,{diameter:.051})
    shrub(g,a+3.4,b+1.7,1.86,{diameter:.051})
  }
}

export function wortonUplands(g){
  purwell(g)
  fieldFold()
  heathFold()
  burleighMargins(g)
}
