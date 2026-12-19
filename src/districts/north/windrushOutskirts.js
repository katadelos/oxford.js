import {tree,broadleaf,willow} from '../../landscape/trees.js'
import {parcel,path,gravel,pasture} from '../../landscape/cover.js'
import {outskirtsPaths} from '../../survey/curbridge.js'
import {house,barn,boundary} from './ducklington.js'
import {run,sides,trim,iron} from '../central/highSouthStone.js'
import {stoneRoof} from './burfordStone.js'

const wood={colour:'#697741',height:.22},hay={colour:'#a19f57',height:.37}
const rush={colour:'#7c874e',height:.49}

// The 25-inch symbology distinguishes broadleaves from a plantation
// of firs. The tree locations within each wooded plot are illustrative.
// Intersect each staggered row with its own compartment so the clear
// rides, field tracks and cut-back corners survive.
function stand(g,plot,spacing,evergreen){
  parcel(plot,wood)
  const zs=plot.map(p=>p[1])
  const start=Math.min(...zs),end=Math.max(...zs)
  for(let b=start+spacing*.5;b<end;b+=spacing){
    const edges=[]
    for(let i=0;i<plot.length;i++){
      const [a,z]=plot[i],[x,y]=plot[(i+1)%plot.length]
      if((z>b)!==(y>b))edges.push(a+(x-a)*(b-z)/(y-z))
    }
    edges.sort((a,b)=>a-b)
    for(let j=1;j<edges.length;j+=2){
      for(let a=edges[j-1]+spacing*(.48+.23*Math.sin(9*b));a<edges[j]-.3*spacing;a+=spacing){
        const x=a+spacing*.21*Math.sin(b-7*a),z=b+spacing*.19*Math.sin(a+4*b)
        const h=10+3.1*Math.cos(x*2.31+z)
        if(evergreen&&Math.sin(a+z)>.04)tree(g,x,z,h+2.94,0,true)
        else broadleaf(g,x,z,h,true)
      }
    }
  }
}

function tubHole(g){
  // OS SP3311, plots 124a, 124b and 125. The mixed belt bends around
  // the tumulus. The track through the wood meets the Crawley road at 185.
  stand(g,[[-17787,-4556],[-17775,-4626],[-17716,-4619],[-17715,-4543]],12.7,false)
  stand(g,[[-17699,-4615],[-17669,-4610],[-17666,-4601],[-17621,-4598],
    [-17621,-4574],[-17607,-4574],[-17607,-4634],[-17477,-4645],[-17423,-4672],
    [-17392,-4638],[-17448,-4582],[-17501,-4547],[-17573,-4525],
    [-17601,-4525],[-17601,-4538],[-17699,-4547]],13.4,true)
  // The dotted footpath divides plot 125 at the south end of the wood.
  stand(g,[[-17422,-4697],[-17424,-4703],[-17377,-4745],[-17313,-4817],[-17283,-4904],
    [-17261,-4904],[-17298,-4776],[-17346,-4709],[-17360,-4699],[-17409,-4689]],13,true)
  stand(g,[[-17405,-4683],[-17358,-4693],[-17347,-4703],[-17365,-4674],
    [-17377,-4650],[-17404,-4671]],12.7,false)
  parcel([[-18098,-4790],[-18015,-4797],[-17891,-4786],[-17759,-4717],
    [-17794,-4592],[-17778,-4491],[-17924,-4457],[-18098,-4421]],pasture)
  parcel([[-17877,-4395],[-17464,-4292],[-17531,-4041],[-17837,-4124],[-17812,-4277]],hay)
  parcel([[-17404,-4381],[-17208,-4353],[-17218,-3994],[-17506,-4031]],pasture)
  for(const p of [[-18035,-4811,6.09],[-17922,-4831,8.1],[-17839,-4796,7.71],
    [-17750,-4803,6.63],[-17667,-4772,7.46],[-17551,-4746,6.11],[-17449,-4722,7.81],
    [-17365,-4790,6.38]])willow(g,...p)
  // Inferred stile where the footpath enters the plantation.
  const stile=run(-17422,-4695,-17424,-4691)
  for(const k of sides){
    stile.box(k*1.31,.43,0,.167,1.69,.17,'#61462d')
    for(const y of [.39,.89])stile.box(k*2.13,y,0,1.68,.102,.113,'#7d674e')
  }
  stile.box(1.94,.49,0,.542,.13,.78,'#6c5740')
}

function coursehill(g){
  // Coursehill Farm 167 and the outlying barn. OS SP3307. Orient
  // the narrow sheds around the yards, keep the west and south
  // approaches open. Roof levels and the domestic range are inferred.
  house([-17094,-997,-17092,-1019],7.26,5.14,2.78,'wwdsww','wwww-w',stoneRoof)
  barn([-17109,-1002,-17107,-1024],4.43,3.42,2.3,stoneRoof)
  barn([-17104,-1021,-17076,-1018],4.11,3.18,2.07,stoneRoof)
  barn([-17074,-1001,-17073,-1016],5.86,3.38,2.44,stoneRoof)
  barn([-17116,-979,-17080,-974],4.91,3.91,2.15,stoneRoof)
  barn([-17074,-984,-17073,-996],6.26,3.23,2.29,stoneRoof)
  parcel([[-17108,-1024],[-17069,-1017],[-17073,-976],[-17121,-980]],gravel)
  path([[-17118,-981],[-17115,-1005],[-17102,-1009]],3.36)
  boundary([[-17115,-974],[-17118,-955],[-17072,-943]],1.11)
  for(let j=0;j<3;j++)for(let i=0;i<4;i++)
    broadleaf(g,-17109+i*11.48,-966+j*9.52+1.31*i,5.41+Math.sin(i+j),true)
  // Greatheath Plantation, Davis's Copse and the edge of Moulden's
  // Wood. The open marsh at 165 is separate from the wooded enclosure.
  stand(g,[[-17706,-791],[-17634,-871],[-17526,-921],[-17327,-781],[-17490,-571]],18,true)
  stand(g,[[-17256,-718],[-17162,-839],[-17093,-844],[-17063,-761],[-17107,-696]],15,false)
  stand(g,[[-17013,-749],[-16831,-811],[-16649,-850],[-16547,-718],
    [-16644,-566],[-17196,-566],[-17083,-685]],19,true)
  stand(g,[[-17059,-1100],[-16943,-1094],[-16943,-1049],[-17046,-1053]],13.4,false)
  parcel([[-17113,-1327],[-17065,-1212],[-16946,-1249],[-16944,-1104],[-17064,-1107],[-17171,-1344]],rush)
  parcel([[-18073,-913],[-17924,-951],[-17926,-819],[-17790,-672],[-17901,-612],[-18073,-601]],rush)
  parcel([[-17920,-1706],[-17697,-1639],[-17729,-1552],[-17895,-1597]],pasture)
  parcel([[-16724,-1582],[-16568,-1615],[-16499,-1553],[-16601,-1418]],hay)
  parcel([[-16554,-1277],[-16487,-1226],[-16392,-1123],[-16548,-1066]],pasture)
}

// The small culvert below the chapel takes the brook beneath the lane.
// Stone coping and grilles inferred from the narrow gap in the OS banks.
function brook(g){
  const f=run(-17693,-1857,-17678,-1874)
  for(const k of sides){
    f.box(0,.08,k*3.67,6.29,1.28,.49,'#ad9e83')
    f.box(0,.75,k*3.67,6.46,.15,.596,trim)
    f.obstacle(0,k*3.67,6.31,.49)
    for(let i=-4;i<=4;i++)f.box(i*.27,-.53,k*3.98,.047,1.02,.066,iron)
  }
  for(const p of [[-17732,-1976,6.38],[-17694,-1899,7.13],[-17642,-1831,7.32],
    [-17666,-1781,5.6],[-17726,-1519,8.05],[-17770,-1413,6.63],[-17810,-1272,7.63],
    [-17874,-1149,6.62],[-17895,-936,8.17],[-17855,-753,6.78],
    [-17027,-1936,7.51],[-16836,-1764,7.6]])willow(g,...p)
}

export function windrushOutskirts(g){
  for(const [line,width] of outskirtsPaths)path(line,width)
  tubHole(g)
  coursehill(g)
  brook(g)
}
