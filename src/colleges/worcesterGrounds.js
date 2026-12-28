import {collegePitch} from '../landscape/pitches.js'
import {parcel,path} from '../landscape/cover.js'
import {worcesterLake} from '../water/valley.js'
import {tree} from '../landscape/trees.js'
import {placed} from '../core/placement.js'
import {material,reliefColour} from '../architecture/materials.js'

// OS lake paths and the old garden boundary. Worcester dates the conversion
// of the Provost's water meadow to cricket ground to 1900.
export function worcesterGrounds(s){
  // Jericho OS plate, cricket ground 205. Square and limits inferred.
  collegePitch(s,-335,-126,.05,55,54)
  // Worcester's garden tour identifies the canal boundary wall and stone
  // meadow gate. Rubble and coping here are inferred by analogy with the
  // college precinct (NHLE 1184331 describes the Walton Street wall).
  const rubble=material('rubble','#a7967b'),coping=material('weatheredAshlar','#d7c39f')
  function segments(pts,fn){
    for(let i=1;i<pts.length;i++){
      const [x,z]=pts[i-1],[X,Z]=pts[i]
      fn((x+X)/2,(z+Z)/2,Math.hypot(X-x,Z-z),Math.atan2(z-Z,X-x))
    }
  }
  function walk(w,...pts){path(pts,w)}
  function wall(h,...pts){
    segments(pts,(x,z,l,a)=>{
      s.box(x,h/2-.4,z,l+.17,h+.8,.54,rubble,a)
      s.box(x,h+.04,z,l+.23,.18,.71,coping,a)
      s.obstacle(x,z,l,.56,a)
    })
  }
  // Edge obstacles follow the same coordinates as the water mask.
  segments([...worcesterLake,worcesterLake[0]],(x,z,l,a)=>s.obstacle(x,z,l+.12,.38,a))
  function lawn(poly,colour){parcel(poly,{colour,height:.081})}
  const bank=[[-493,-188],[-468,-155],[-452,-139],[-410,-99],[-337,-35],[-286,4],[-241,35],[-199,60]]
  wall(2.41,...bank)
  wall(1.92,[-493,-188],[-484,-205],[-451,-204],[-388,-201],[-315,-198],[-261,-194],[-244,-187],[-232,-158],[-222,-101],[-217,-97])
  lawn([...bank.slice(0,5),[-312,-26],[-281,-52],[-221,-98],[-238,-158],[-255,-190],[-481,-201]],'#839158')
  lawn([[-193,-91],[-112,-117],[-64,-121],[-54,-37],[-128,-29],[-141,12],[-176,7],[-207,2],[-235,-7],[-248,-25],[-245,-40],[-195,-76]],'#768647')
  lawn([[-229,31],[-202,29],[-162,29],[-152,22],[-76,30],[-69,68],[-164,70],[-205,55]],'#788943')
  lawn([[-117,-13],[-77,-15],[-75,16],[-116,18]],'#738445')
  walk(2.08,[-127,-17],[-147,-16],[-151,8],[-176,10],[-202,6],[-223,1],[-238,-7],[-248,-19],[-251,-28],[-247,-37],[-236,-47],[-199,-75],[-190,-86],[-181,-91],[-149,-102],[-101,-117],[-69,-120])
  walk(2.28,[-248,-183],[-269,-190],[-332,-194],[-434,-198],[-462,-197],[-480,-184],[-456,-149],[-407,-102],[-316,-32],[-296,-42],[-222,-97],[-198,-96],[-194,-94],[-192,-86],[-190,-86])
  walk(1.87,[-152,-14],[-156,-36],[-182,-43],[-189,-82],[-145,-61],[-124,-54],[-104,-66],[-67,-66],[-55,-61],[-55,-36],[-69,-34],[-93,-34])
  walk(1.92,[-156,-36],[-124,-54],[-126,-98])
  walk(2.18,[-151,8],[-160,19],[-164,32],[-175,39],[-198,30],[-216,28],[-230,32],[-234,36],[-221,44],[-198,56])
  walk(2.57,[-87,33],[-104,36],[-139,34],[-161,31])
  walk(2.34,[-121,-17],[-120,19],[-77,17],[-78,-14],[-121,-13],[-131,-18])
  // Through the old stone gateway to the meadow. Rough-dressed jambs
  // and a shallow four-centred head with projecting hood mould.
  const gate=placed(s.level(-193,-90),-193,-90,.25,0)
  const pier=material('weatheredAshlar','#a7967b')
  const ash=reliefColour(pier),pale=reliefColour(coping),grey=reliefColour('#877960','weatheredAshlar')
  for(const k of [-1,1]){
    gate.block(2.06*k,0,1.01,1.1,false)
    gate.box(2.06*k,1.41,0,1.01,4.48,1.1,pier)
    for(const y of [.17,2.38,3.56])gate.box(2.06*k,y,0,1.23,.21,1.33,pale)
    for(let j=0;j<8;j++)gate.box(1.62*k,.23+j*.28,0,.34,.25,1.24,j%2?ash:pale)
    gate.cyl(2.06*k,3.87,0,.13,.81,.44,grey,4,0,0,Math.PI/4)
    for(let i=0;i<7;i++){
      const h=.69*(1-(i/7)**2)
      gate.box(k*(i+.5)*.223,2.98+h/2,0,.231,1.24-h,.93,ash)
      for(const j of [-1,1])gate.beam(k*i*.223,2.39+h,j*.55,k*(i+1)*.223,3.08-.69*((i+1)/7)**2,j*.55,.19,pale)
    }
  }
  gate.box(0,3.62,0,3.29,.21,1.22,pale)
  for(const [x,z] of [[-293,-183],[-252,-157],[-275,-116],[-310,-48],[-330,-40],[-374,-76],[-404,-103],[-447,-142],[-464,-163],[-279,3],[-265,13],[-206,32],[-171,28],[-189,-71],[-179,-88],[-168,-79],[-158,-73],[-145,-91],[-132,-100],[-120,-93],[-113,-74],[-148,-60],[-169,-52],[-178,-45],[-160,-41],[-149,-40],[-119,-58],[-104,-59],[-94,-60],[-77,43],[-116,43],[-130,45],[-148,59],[-182,60],[-207,50]]){
    tree(s,x,z,7+(x*x+z*z)%9)
  }
}
