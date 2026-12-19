import {house,barn,boundary} from './ducklington.js'
import {hedge} from './duckWest.js'
import {dormer,stoneRoof,rubble,green,ashlar} from './burfordStone.js'
import {run,face,shell,arch,trim,opening,stack,oak,iron,pi,sides} from '../central/highSouthStone.js'
import {tree,willow,broadleaf} from '../../landscape/trees.js'
import {parcel,gravel,path,lawn,pasture,clay} from '../../landscape/cover.js'

// NHLE 1367723. Taunt CC57/00576 (1897 catalogue). Macfee's
// HRM23A02_093 (1924, view from across the water) shows the hanging
// board, ivy, tall plain stacks and three small gables. Retain the
// C18 stable doors and cross windows. Paint and lettering inferred.
function swan(g){
  const front=run(-22792.1,-5369.8,-22786.4,-5382.2)
  const rear=shell(front,7.1,4.97,3.19,rubble,stoneRoof)
  const window=(f,x,y,n=2)=>{
    const w=n*.63
    opening(f,x,y,w,1.43,n,1,'#dacfae')
    arch(f,x,y+.75,w/2+.135,.178,.117,.139,ashlar)
  }
  function stable(f,x){
    const z=f.cut(x,1.036,1.098,2.112)
    for(let i=0;i<8;i++)for(const y of [.535,1.567])
      f.box(x+(i-3.5)*.137,y,z,.134,1.017,.083,green)
    for(const y of [.23,.91,1.25,1.89])f.box(x-.22,y,z+.062,.56,.055,.04,iron)
    f.box(x,1.025,.053,1.16,.063,.19,oak)
    f.box(x,2.19,.021,1.38,.178,.174,ashlar)
  }
  stable(front,0)
  for(const k of sides){
    window(front,4.43*k,1.38)
    dormer(front,k*3.96,4.97,rubble,stoneRoof)
    front.box(k*6.22,8.24,-3.56,1.17,2.78,.804,rubble)
    front.box(k*6.22,9.62,-3.56,1.39,.218,.974,ashlar)
  }
  for(const x of [-4.43,0,4.43]){
    window(front,x,3.88)
    window(rear,x,3.83)
  }
  front.box(6.53,4.32,.95,.134,.154,2.15,oak)
  front.beam(6.53,3.38,0,6.53,4.28,1.26,.093,oak)
  const sign=face(front,6.53,1.47,-pi/2)
  sign.box(0,3.58,0,1.004,1.09,.084,green)
  sign.ball(-.048,3.62,.042,.299,.142,.035,'#e8e0c1')
  sign.beam(.118,3.64,.051,.216,3.891,.051,.069,'#e8e0c1')
  sign.ball(.243,3.91,.042,.108,.077,.039,'#e8e0c1')
  sign.sign('SWAN',0,3.249,.062,.791,.208,green,trim)
  const cottage=run(-22794.82,-5363.89,-22792.1,-5369.8)
  shell(cottage,6.78,4.86,3.12,rubble,stoneRoof)
  stable(cottage,-1.75)
  for(const y of [1.43,3.84])window(cottage,.97,y,3)
  dormer(cottage,.59,4.86,rubble,stoneRoof)
  const mill=run(-22798.3,-5356.32,-22794.82,-5363.89)
  shell(mill,7.02,5.11,3.24,rubble,stoneRoof)
  for(const x of [-2.26,1.51])opening(mill,x,3.86,1.17,1.19,2,1)
  stable(mill,-1.85)
  opening(mill,1.13,1.57,.91,1.07,2,1)
  const end=face(mill,-mill.w/2,-3.51,-pi/2)
  opening(end,0,5.8,.87,1.12,2,1)
  for(const k of sides)end.box(1.62*k,.37,.22,.45,2.6,.41,ashlar)
  end.box(0,1.45,.31,3.73,.27,.58,oak)
  barn([-22794,-5387,-22815,-5397],4.39,2.87,1.99,stoneRoof)
  boundary([[-22815,-5397],[-22825,-5377],[-22807,-5369]],1.21)
  parcel([[-22785,-5384],[-22778,-5381],[-22785,-5355],[-22799,-5355]],gravel)
  for(const p of [[-22778,-5341,5.28],[-22807,-5332,5.1],[-22786,-5315,5.6],
    [-22826,-5368,6.5],[-22757,-5331,6.7],[-22797,-5421,8.9]])willow(g,...p)
}

// OS SP2812: school at the ford, cottages below the churchyard and the
// long open farm courts. Ridge directions from EA DSM. The buildings
// around the P.O. are represented without naming an occupier.
function village(g){
  house([-22947,-5641,-22946,-5659],6.06,4.61,2.51,'wddww','w-w-w')
  barn([-22942,-5647,-22935,-5647],5.17,3,1.91,stoneRoof)
  barn([-22934,-5647,-22922,-5648],5.17,3,1.91,stoneRoof)
  house([-22973,-5621,-22973,-5631],6.37,4.61,2.52,'wdw','w-w')
  house([-22961,-5592,-22970,-5599],5.16,4.59,2.53,'wsdw','w-ww')
  house([-22957,-5587,-22946,-5583],5.48,4.64,2.54,'dww','ww-')
  house([-22981,-5605,-22998,-5609],6.62,4.64,2.11,'wdwdw','w-w-w')
  house([-23025,-5613,-23053,-5619],6.16,4.39,2.69,'wdwwddww','w-ww--ww')
  barn([-23030,-5599,-23048,-5603],5.16,3.15,2.11,stoneRoof)
  const school=run(-22898,-5674,-22900,-5686)
  shell(school,6.97,3.55,3.12,rubble,stoneRoof)
  for(const x of [-3.84,0,3.84]){
    opening(school,x,2.01,1.94,2.29,3,2)
    school.box(x,3.32,.074,2.42,.13,.26,trim)
  }
  stack(school,5.42,6.41,-3.48,2)
  barn([-22891,-5667,-22882,-5667],4.53,2.89,1.63,stoneRoof)
  boundary([[-22898,-5695],[-22857,-5702],[-22854,-5659],[-22897,-5663]],.93)
  parcel([[-22898,-5695],[-22857,-5702],[-22854,-5659],[-22897,-5663]],clay)
  // Manor Farm, the vicarage and the lower farm south of the school.
  house([-22972,-5709,-22998,-5711],9.19,5.43,3.21,'ssdsws','ssssss')
  barn([-23001,-5738,-22965,-5738],5.24,3.63,2.37,stoneRoof)
  barn([-23014,-5736,-23013,-5758],7,3.89,2.17,stoneRoof)
  barn([-23023,-5743,-23061,-5742],5.82,3.1,2.2,stoneRoof)
  barn([-23020,-5725,-23053,-5722],4.58,3.28,1.65,stoneRoof)
  barn([-22962,-5726,-22959,-5743],4.51,2.72,1.77,stoneRoof)
  path([[-22959,-5696],[-23026,-5706],[-23066,-5714],[-23084,-5686]],2.46)
  house([-23091,-5673,-23087,-5699],8.96,5.46,3.25,'sssdss','ssssss')
  boundary([[-22971,-5696],[-23022,-5703],[-23065,-5711],[-23077,-5673]],1.08)
  house([-22832,-5510,-22831,-5531],8.6,5.41,2.8,'ssdsw','sssss')
  barn([-22844,-5530,-22866,-5536],5.6,3.83,2.41,stoneRoof)
  barn([-22819,-5516,-22816,-5545],7.05,2.99,2.16,stoneRoof)
  barn([-22852,-5553,-22833,-5547],5.41,3.39,2.34,stoneRoof)
  house([-22821,-5657,-22838,-5661],6.91,4.68,2.09,'wdwdw','w-w-w')
  house([-22882,-5887,-22887,-5908],6.25,4.81,2.4,'wdwwdw','w-w-w-')
  barn([-22880,-5931,-22854,-5937],5.46,3.42,1.92,stoneRoof)
  house([-22887,-5847,-22891,-5856],6.54,4.26,2.25,'dw','ww')
  for(const p of [[-23040,-5587,8.72],[-22923,-5632,13.4],[-22871,-5665,9.7],
    [-22931,-5557,11.9],[-22944,-5692,9.8],[-22962,-5681,8.7],[-23054,-5729,9.4],
    [-22976,-5530,12.47],[-23033,-5645,7.39],[-22802,-5465,7.8]])broadleaf(g,...p)
  hedge([[-22907,-5820],[-22918,-5789],[-22921,-5756],[-22914,-5723]],1.34)
  hedge([[-22937,-5598],[-22857,-5575],[-22807,-5556]],.93)
}

// SP2712: disused corn mill, not a working wheel. The upper short
// wing frames the mill yard, with the road on the opposite side.
function widford(g){
  house([-23702,-5265,-23672,-5284],10,5.58,3.31,'wwdwwdww','www-w-ww')
  barn([-23670,-5286,-23661,-5292],7.8,4.37,2.39,stoneRoof)
  barn([-23715,-5278,-23707,-5283],5.39,3.11,1.78,stoneRoof)
  house([-23704,-5228,-23683,-5230],6.36,4.87,2.35,'wdwsw','w-w-w')
  barn([-23709,-5249,-23711,-5231],5.02,3.42,2.21,stoneRoof)
  path([[-23702,-5265],[-23701,-5250],[-23698,-5231]],2.41)
  for(const p of [[-23776,-5278,8.16],[-23737,-5294,6.84],[-23654,-5290,8],
    [-23585,-5389,9.7],[-23690,-5324,7.79]])willow(g,...p)
  // Widford Manor Farm and the separate homestead east of St Oswald.
  house([-23905,-5505,-23918,-5521],7.69,5.61,2.94,'wsdsw','wswsw')
  barn([-23939,-5544,-23924,-5528],8.21,3.85,2.81,stoneRoof)
  barn([-23988,-5510,-23952,-5527],5.81,3.4,2.21,stoneRoof)
  barn([-23977,-5507,-23964,-5490],6.72,3.64,2.32,stoneRoof)
  house([-23551,-5553,-23536,-5559],6.18,4.71,2.83,'wwdww','w-ww-')
  barn([-23528,-5559,-23532,-5571],5.61,3.42,1.93,stoneRoof)
  parcel([[-23551,-5548],[-23530,-5555],[-23524,-5538],[-23543,-5532]],lawn)
  for(const p of [[-23940,-5511,9],[-23930,-5499,7],[-23922,-5470,8],[-23903,-5445,7],
    [-23901,-5467,9],[-23904,-5482,10]])tree(g,...p)
  parcel([[-23970,-5502],[-23944,-5511],[-23918,-5471],[-23958,-5452]],pasture)
}
export function swinbrook(g){
  swan(g)
  village(g)
  widford(g)
}
