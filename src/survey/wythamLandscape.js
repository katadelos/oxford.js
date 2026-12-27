import {plotTrees} from './oxfordWestFields.js'
import {rough} from './wythamRides.js'
import {woodcroft,southCopses,openHill} from './wythamCopses.js'

// Berkshire OS 25-inch, SP 46–47 08, c.1910. Plot 91 curls round
// the open slope of 90. Do not join up the breaks between spinneys.
// The first tongue drops from Little Ash Hill towards Burket's Plantation.
export const belts=[
  [-4677,-1781,-4647,-1670,-4604,-1584,-4618,-1558,-4650,-1602,
    -4688,-1705,-4703,-1786],
  [-4059,-1926,-4037,-1917,-4057,-1838,-4151,-1806,-4217,-1786,
    -4198,-1812,-4087,-1840],
  [-4261,-1690,-4240,-1702,-4255,-1676,-4275,-1668],
  [-4435,-1546,-4352,-1613,-4328,-1603,-4343,-1593,-4410,-1546]
]

// Plot 116 and Burket's Plantation. A narrow belt curls round
// Radbrook Common to My Lady's Seat. Leave the bare spur above.
const burket=[[-5186,-1464],[-5137,-1481],[-5052,-1470],[-4965,-1461],
  [-4894,-1460],[-4856,-1446],[-4758,-1398],[-4718,-1396],[-4683,-1410],
  [-4669,-1404],[-4660,-1392],[-4653,-1285],[-4622,-1170],[-4571,-1103],
  [-4616,-1091],[-4687,-1218],[-4712,-1267],[-4790,-1335],[-4825,-1352],
  [-4855,-1398],[-4900,-1430],[-5008,-1432],[-5092,-1443],[-5159,-1449]]

function within(points,a,b){
  let inside=false
  for(let i=0,j=points.length-1;i<points.length;j=i++){
    const [x,z]=points[i],[u,v]=points[j]
    if((b<z)!==(b<v)&&a<x+(b-z)*(u-x)/(v-z))inside=!inside
  }
  return inside
}

// Coppice with standards and the earlier estate plantings. Wytham
// management plan 2020–25 §3, K. Kirby, 'The plantations in Wytham
// Woods' (2020). No Forestry Department blocks. The OS distinguishes
// wood, rough and park, not the species or dates of individual fellings.
// Interpret small coupes on either side of the rides at different stages.
const coupes=[
  // centre, radii, bearing, estimated height of the new crop
  [-5527,-2466,65,34,-.6,2.3],[-5474,-2384,88,39,-.52,6.1],
  [-5076,-2765,46,90,-.26,4],[-4796,-2890,41,76,.23,7.5],
  [-4862,-2450,87,34,-.31,3.7],[-4936,-2240,59,27,.43,1.8],
  [-4486,-2260,37,19,.62,1.6],[-4396,-2331,64,40,.86,6.7],
  [-5260,-2040,54,27,-1.1,5.8],[-5654,-1744,73,31,.75,2.8],
  [-3066,-1254,49,89,.5,6.4],[-5532,-963,72,31,.32,3.6],
  [-4621,-252,79,37,.9,5.2],[-4433,-389,62,41,.4,1.8]
].map(([x,z,w,d,r,h])=>({x,z,w,d,c:Math.cos(r),s:Math.sin(r),h}))

function coppice(a,b){
  for(const {x,z,w,d,c,s,h} of coupes){
    const u=a-x,v=b-z
    if(Math.abs(u)>100||Math.abs(v)>100)continue
    if(((u*c+v*s)/w)**2+((v*c-u*s)/d)**2<1)return h
  }
}

// Replace the stocking of the Eynsham survey in the county pass itself.
// A gap cut through a compartment must stay a gap under the distant crowns.
export function* wythamTrees(rand,woods,park){
  for(const [,a,b,h,w] of plotTrees(rand,woods,[])){
    const pick=rand(),age=(h-10)/8
    if(b> -1500&&a< -4560&&within(burket,a,b))continue
    if(b> -1370&&a< -5180&&within(woodcroft,a,b))continue
    if(b> -2020&&a< -4600&&rough.some(points=>within(points,a,b))){
      // Rough grass and scrub. Only scattered thorn and a few ash poles
      // survive towards the bottom of Radbrook Common.
      if(pick<(b> -1550?.96:.88))continue
      const ash=age>.83
      yield [ash?'ash':'blackthorn',a,b,ash?h*.65:2+3*age,ash?w*.46:3+3*age]
      continue
    }
    const cut=coppice(a,b)
    if(cut&&pick>.13){
      if(cut<3&&pick>.68)continue
      const height=cut*(.65+.67*age)
      yield ['hazel',a,b,height,height*.97]
      continue
    }
    // More beech on the southern tongues, a broken high oak canopy
    // above hazel in Great Wood. The shorter crop and high standards
    // change together across a stand rather than one tree at a time.
    const group=.5+.25*Math.sin(.021*a+.013*b)+.25*Math.cos(.036*b-.009*a)
    const oak=cut||pick<.28+.19*group
    const beech=pick>(b> -1870?.65:.87)-.12*group
    const species=oak?'oak':beech?'beech':pick<.53?'hazel':pick<.59?'birch':'ash'
    const height=species==='hazel'?4+5*age:species==='birch'?h*.88:h+2+group*4
    const spread=oak?.99:beech?.85:species==='birch'?.55:species==='hazel'?.94:.75
    yield [species,a,b,height,height*spread*(w/h)]
  }

  for(const [,a,b,h,w] of plotTrees(rand,[burket.flat()],[])){
    yield [h<13?'ash':rand()<.7?'beech':'lime',a,b,h+2,w]
  }

  // Open circles in Wytham Park (plot 102 and the older park below
  // the Abbey). Keep the unmarked central pasture between the groups.
  for(const [,a,b,h,w] of plotTrees(rand,park,[])){
    if(rand()<.095)yield [rand()<.66?'oak':'elm',a,b,h,w*1.19]
  }

  for(const [,a,b,h,w] of plotTrees(rand,openHill.map(p=>p.flat()),[])){
    if(rand()>.074)continue
    yield h>15?['oak',a,b,h,w]:['blackthorn',a,b,h*.29,w*.38]
  }
  for(const [,a,b,h,w] of plotTrees(rand,southCopses.map(p=>p.flat()),[])){
    const cut=coppice(a,b)
    if(cut&&rand()>.14){
      const height=h*cut/14
      yield ['hazel',a,b,height,height*.9]
      continue
    }
    const species=h>15?'oak':a> -4540||h<12?'ash':'beech'
    yield [species,a,b,h+2,species==='ash'?w*.78:w]
  }
}
