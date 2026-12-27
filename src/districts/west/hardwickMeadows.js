import {berryham} from '../../survey/hardwick.js'
import {meadowRides} from '../../survey/hardwickMasks.js'
import {path} from '../../landscape/cover.js'
import {plantStand} from '../../landscape/v2/trees.js'
import {fieldTrees} from '../../landscape/v2/fieldTrees.js'
import {fieldSeed,plantation} from '../../landscape/v2/fieldEcology.js'
import {recordWalk} from '../../landscape/v2/groundRegion.js'
import {current} from '../../landscape/v2/season.js'
import {field} from './hardwickFlora.js'

// Carry the original Cokethorpe park groups, avenue stations and belt
// transects through the crown and ground competition pass. Keep the
// survey frame and the old collision radii on the drives and rides.
export function woodland(s){
  const stems=[]
  function place(species,a,b,height,spread){
    stems.push(plantation(species,a,b,height,height*spread))
    const diameter=height*(species==='willow'?.117:.051)
    s.block(a,b,diameter,diameter)
  }
  function belt(line,height,step,conifers=0){
    for(let i=1;i<line.length;i++){
      const [a,b]=line[i-1],[x,z]=line[i],count=Math.ceil(Math.hypot(x-a,z-b)/step)
      for(let k=0;k<count;k++){
        const t=k/count,X=a+(x-a)*t,Z=b+(z-b)*t
        const h=height*(.94+.21*Math.sin(4.7*X+.28*Z))
        if(Math.abs(Math.sin(X*2.17+Z))<conifers)place('pine',X,Z,h,.47)
        else place('wood',X,Z,h,.72)
      }
    }
  }
  // Neighbouring crowns across a cell edge shade the same patch of turf.
  function finish(){
    const cells=new Map()
    for(const stem of stems){
      const key=Math.floor(stem.a/512)+128*Math.floor(stem.b/512)
      if(!cells.has(key))cells.set(key,[])
      cells.get(key).push(stem)
    }
    for(const cell of cells.values()){
      const west=512*Math.floor(cell[0].a/512),north=512*Math.floor(cell[0].b/512)
      const fringe=stems.filter(({a,b})=>a>west-20&&a<west+532&&b>north-20&&b<north+532&&
        (a<west||a>=west+512||b<north||b>=north+512))
      fieldTrees(s,cell,fringe,{worldSpace:false})
    }
  }
  return {place,belt,finish}
}

// SP3606, OS plots 22 and 18. The path forms the edge of Fishhouse
// Plantation. POX0061746 (1922–36) shows a high crown behind the tower,
// the low dark western bridge cheek and a clear face to the race.
// The species, extent of brush and 1913 height are interpretations.
function fishHouse(s,{place},{reeds,clump}){
  field('wood',[[-13771,-134],[-13742,-126],[-13684,-100],[-13715,-54],[-13760,-111]])
  place('pine',-13725,-77,13.8,.46)
  place('oak',-13713,-94,12.3,.98)
  place('pine',-13708,-103,10.6,.49)
  place('alder',-13678,-114,8.1,.74)
  place('ash',-13656,-125,17.4,.8)
  // One edge has high standards with holly below them. Leave the
  // opposite bank and both bridge landings in the light.
  const stems=[
    ['oak',-13717,-62,14.6],['holly',-13714,-65,3.4],['hazel',-13719,-70,4.5],
    ['pine',-13711,-78,12.9],['ash',-13704,-77,13.3],['hazel',-13703,-74,4.8],
    ['alder',-13694,-94,10.5],['alder',-13685,-97,8.2],['hazel',-13688,-94,3.7]
  ]
  plantStand(s,stems.map(([species,a,b,height])=>({species,a,b,height,seed:fieldSeed(a,b)})))
  reeds([[-13682,-101],[-13686,-103],[-13692,-107]],1.6,true)
  reeds([[-13667,-104],[-13662,-102],[-13659,-102]],1.78,true)
  reeds([[-13658,-93],[-13653,-87],[-13643,-83]],1.54)
  // Tall flags occupy the small island below the cottage but leave
  // an open throat against the wheel arch and a clear step off the boards.
  for(let i=0;i<43;i++){
    const r=Math.sqrt(i/43),x=r*Math.cos(2.4*i),z=r*Math.sin(2.4*i)
    clump(-13663+3.6*x,-102.6+1.5*x+1.65*z,(1.36-.42*r+.16*z)*current.growth,true)
  }
  recordWalk([[-13723,-43],[-13714.76,-50.3],[-13698,-74],[-13678.55,-96.83],
    [-13670.3,-106.7],[-13667,-107.5]],1.43)
}

// Berryham Plantation 61. On the thin return of the belt the paired
// conifer symbols sit between the field and the arrow on the drain.
// Keep the track on the open side of the boles, the wet lip outside it.
function berryhamBank(s,{place},{reeds}){
  place('pine',-13460,288,10.8,.5)
  place('pine',-13439,259,12.2,.54)
  place('pine',-13413,222,11.9,.46)
  place('ash',-13403,209,10.7,.75)
  place('pine',-13397,198,11.4,.52)
  const stems=[
    ['pine',-13436,261,11.3],['hazel',-13436,264,3.6],
    ['pine',-13431,250,13.6],['holly',-13428,254,3.8],
    ['oak',-13422,240,12.7],['hazel',-13419,245,4.1],
    ['pine',-13409,228,10.9],['alder',-13403,224,9.9]
  ]
  plantStand(s,stems.map(([species,a,b,height])=>({species,a,b,height,seed:fieldSeed(a,b)})))
  recordWalk(berryham,1.27)
  reeds([[-13465,314],[-13461,310],[-13452,300]],1.46,true)
  reeds([[-13445,292],[-13436,281],[-13434,277]],1.3,true)
  reeds([[-13424,262],[-13412,248],[-13407,244]],1.35,true)
  reeds([[-13392,226],[-13389,222],[-13377,210]],1.65,true)
  // Narrow streaks of exposed silt under the dense clumps. The
  // opposite bank is grazed back to the cutting in 62.
  path([[-13446,296],[-13431,275],[-13408,248],[-13393,229]],1.25,
    {colour:'#725e43',height:.047,priority:12})
}

// OS 25-inch SP3706–3906, 1913. 'Liable to Floods' across both arms at
// Gill Mill. Leave the central meadows open, without the later gravel
// lakes. The branches in the valley grade depart locally from the OS.
// Stop work against the existing water. Dates of cut and use for grazing
// are choices. Reserve the yard of Gill Mill itself.
function floodMeadows({reeds,windrow}){
  field('hay',[[-13660,-428],[-13644,-460],[-13538,-489],[-13494,-477],
    [-13423,-529],[-13393,-473],[-13348,-476],[-13316,-485],[-13245,-489],
    [-13162,-449],[-13299,-233],[-13388,-250],[-13478,-282],[-13560,-328]],-57)
  field('grazing',[[-13525,-290],[-13486,-272],[-13379,-237],[-13310,-223],
    [-13384,-112],[-13451,-162],[-13481,-191],[-13506,-224],[-13561,-252]])
  field('cut',[[-13288,-228],[-13154,-441],[-13111,-418],[-13164,-252],[-13186,-183],
    [-13221,-193],[-13229,-228],[-13260,-238]],-57)
  field('wet',[[-13178,-181],[-13106,-408],[-12995,-309],[-13052,-261],
    [-13096,-241],[-13109,-211],[-13150,-204]])
  field('hay',[[-12979,-294],[-12911,-232],[-12842,-260],[-12774,-206],[-12796,-174],
    [-12822,-208],[-12906,-166],[-12948,-131],[-13035,-110],[-13090,-140],
    [-13138,-148],[-13177,-127],[-13138,-187],[-13084,-198],[-13056,-255]],37)
  // The B.R. crosses open hay ground. The short stretch on the far
  // side of 24 meets the ford.
  const hoof={colour:'#908954',height:.056,priority:15}
  for(const line of meadowRides){
    path(line,2.7,{colour:'#839152',height:.116*current.growth,priority:14})
    path(line,1.21,hoof)
    recordWalk(line,1.21,'track')
  }
  for(let i=0;i<6;i++){
    const a=-13257+5.8*i,b=-244+2.1*i
    windrow(a,b,a+65-i*3,b-100+i*4.6)
  }

  // Plots 15–19, west bank. The sheet seam cuts 15 and 16 on the
  // plate. Neither a hedge nor a crop change belongs on that meridian.
  field('grazing',[[-12658,-123],[-12504,-252],[-12357,-79],[-12229,37],
    [-12269,24],[-12314,61],[-12337,61],[-12322,3],[-12377,-17],[-12389,23],
    [-12468,44],[-12481,-9],[-12457,-53],[-12511,-72],[-12568,-117],[-12601,-177]])
  field('hay',[[-12740,-16],[-12669,-107],[-12622,-99],[-12600,-145],[-12580,-99],
    [-12523,-55],[-12553,-17],[-12639,68]],39)
  field('wet',[[-12625,75],[-12543,-7],[-12535,-48],[-12478,-41],
    [-12496,-4],[-12476,56],[-12458,68],[-12480,192]])
  field('hay',[[-12865,86],[-12808,-50],[-12791,-48],[-12750,-13],[-12635,80],
    [-12485,207],[-12511,363],[-12562,359],[-12613,347],[-12688,343],
    [-12790,218],[-12794,178],[-12820,157],[-12810,111]],38)
  field('cut',[[-12473,238],[-12349,269],[-12255,301],[-11995,412],[-12063,468],
    [-12123,489],[-12234,439],[-12342,401],[-12498,361]],19)
  field('grazing',[[-12445,78],[-12384,39],[-12365,6],[-12339,13],[-12357,71],
    [-12317,77],[-12278,45],[-12224,74],[-12166,92],[-12073,164],[-12050,203],
    [-12070,256],[-12012,288],[-11942,260],[-11886,283],[-11878,332],
    [-11904,420],[-11984,400],[-12146,334],[-12254,289],[-12348,257],[-12469,226]])
  reeds([[-12442,73],[-12420,62],[-12380,43]],2.7)
  reeds([[-12355,67],[-12346,81],[-12316,79]],2.2)
  reeds([[-12166,93],[-12128,128],[-12075,166]],2.4)
  reeds([[-12064,256],[-12041,274],[-12030,283]],2.6)
  reeds([[-11891,282],[-11879,321],[-11893,383]],3)
}

export function hardwickMeadows(s,woods,edges){
  fishHouse(s,woods,edges)
  berryhamBank(s,woods,edges)
  floodMeadows(edges)
}
