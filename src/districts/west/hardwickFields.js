import {hardwickHedges,gateways} from '../../survey/hardwick.js'
import {gardenTree,shrub} from '../../landscape/trees.js'
import {current} from '../../landscape/v2/season.js'
import {plantStand} from '../../landscape/v2/trees.js'
import {path,parcel,oval} from '../../landscape/cover.js'
import {run} from '../../architecture/range.js'
import {hardwickMeadows,woodland} from './hardwickMeadows.js'
import {hardwickSides,hardwickDrains} from '../../survey/hardwickMasks.js'
import {fieldHedges} from '../../landscape/v2/fieldHedges.js'
import {fieldSeed} from '../../landscape/v2/fieldEcology.js'
import {margins,field,ridges} from './hardwickFlora.js'

function standards(s,species,points){
  const stems=points.map(([a,b,height])=>({species,a,b,height,
    seed:(Math.imul(a,73856093)^Math.imul(b,19349663))>>>0}))
  plantStand(s,stems)
}

// Summer 1913. NLS 25-inch Oxfordshire SP3607 to SP3804, located by
// North Lodge BM 253.7, the South Lodge well, the GP at BM 259.4 and
// the Manor Farm fold. Parcel numbers restart at the sheet boundaries.
// Kelly's Oxfordshire 1911, pp.97–98 (Leicester p16445coll4/51802–3)
// gives clay and gravel, wheat, barley, beans and turnips at parish
// scale. Individual rotations, cut dates and hedge management inferred.
// The OS tree symbols distinguish orchard, scattered trees and belts.
// Species and the number of stems within a group are estimates.
function park(s,{place,belt}){
  // North Lodge avenue. Two rows draw together at the bend. Keep the
  // centre open all the way from the lodge to the lower turn.
  field('park',[[-14209,-412],[-14045,-320],[-13915,-226],[-13743,-42],[-13646,38],
    [-13590,116],[-13535,351],[-13632,453],[-13801,387],[-13832,266],[-13934,196],
    [-14087,286],[-14413,0]])
  const near=[[-14190,-352],[-14135,-237],[-14073,-130],[-14007,-16],[-13937,121]]
  const far=[[-14182,-367],[-14112,-249],[-14057,-149],[-13990,-26],[-13917,112]]
  for(const line of [near,far]){
    for(let j=1;j<line.length;j++){
      const [x,z]=line[j-1],[a,b]=line[j],count=Math.round(Math.hypot(a-x,b-z)/18)
      for(let i=0;i<count;i++){
        const t=i/count
        place('lime',x+t*(a-x),z+t*(b-z),14.6+1.8*Math.cos(i*2.4+b),.91)
      }
    }
  }
  // Park 17 and 349. Scattered groups with substantial uninterrupted
  // turf between them. POX0118589 and POX0118590 (Taunt, 1907) show the
  // clipped walks close to the house, well beyond this eastern frontage.
  for(const p of [
    [-14262,-214,15],[-14251,-177,11],[-14236,-182,16],[-14220,-128,12],
    [-14196,-132,14],[-14249,-12,16],[-14221,-7,11],[-14178,-37,13],
    [-14113,-123,15],[-14127,-110,12],[-14067,-231,13],[-14080,-226,15],
    [-13974,-208,12],[-13927,-198,16],[-13886,-186,13],[-13823,-150,11],
    [-13966,-124,15],[-13983,-116,12],[-13957,-33,12],[-13911,-47,15],
    [-13852,-39,11],[-13818,-41,13],[-13752,-25,14],[-13797,-106,10],
    [-13899,4,16],[-13842,37,10],[-13822,96,14],[-13785,115,15],
    [-13710,55,13],[-13667,68,12],[-13744,50,16],[-13714,144,12],
    [-13627,103,14],[-13612,109,11],[-13661,157,13],[-13684,196,14],
    [-13661,227,10],[-13616,222,11],[-13587,245,12],[-13696,277,13],
    [-13677,262,11],[-13665,262,13],[-13590,280,12],[-13637,293,9],
    [-13644,314,11],[-13575,346,14],[-13599,376,13],[-13617,367,10],
    [-13716,353,12],[-13759,311,14],[-13881,85,10],[-13912,197,14]
  ])place(p[2]>=13?'oak':'ash',...p,1.02)
  // Churchyard 59. The south walk meets the footpath outside the
  // splayed boundary. Keep the pair west of the tower off the footpath.
  parcel([[-13663,246],[-13634,234],[-13620,265],[-13649,277]],{colour:'#839052',height:.097})
  // Gravelpit Plantation 23, Fishhouse 22 and belts 34a/350.
  const woods=[
    [[-14229,-370],[-14206,-367],[-14228,-303],[-14283,-248],[-14321,-196],[-14391,-31],
      [-14431,-77],[-14354,-254],[-14299,-283]],
    [[-14197,-430],[-14173,-472],[-14124,-484],[-14128,-434],[-14049,-404],[-14031,-357],
      [-14061,-350],[-14121,-393]],
    [[-14055,-332],[-13924,-239],[-13934,-225],[-14027,-287]],
    [[-14006,-323],[-13991,-354],[-13910,-361],[-13876,-254],[-13835,-261],[-13799,-191],
      [-13700,-135],[-13723,-78],[-13827,-178],[-13904,-248]]
  ]
  for(const wood of woods)field('wood',wood)
  for(const line of [
    [[-14228,-365],[-14249,-315],[-14289,-276],[-14319,-268],[-14380,-117],[-14409,-63]],
    [[-14211,-353],[-14239,-296],[-14313,-243],[-14344,-149],[-14386,-72]],
    [[-14188,-439],[-14161,-456],[-14136,-425],[-14101,-403],[-14054,-373]],
    [[-14140,-397],[-14094,-369],[-14061,-351]],
    [[-14085,-331],[-14055,-316],[-14025,-301],[-13930,-237]],
    [[-13976,-322],[-13910,-282],[-13884,-239],[-13848,-213],[-13789,-150],[-13730,-93]],
    [[-13973,-342],[-13914,-330],[-13901,-329]],
    [[-13911,-314],[-13902,-283],[-13884,-244],[-13843,-239],
      [-13804,-198],[-13798,-164],[-13770,-134],[-13740,-109]]
  ])belt(line,11.5,12,.17)
  for(const p of [[-13750,18],[-13745,44],[-13728,29],[-13714,36]])gardenTree(s,...p,6)
}

// Ducklington to the ford above Hardwick Mill. FPM 7 in Fjordr,
// Historic Extent of Floodplain Meadows (2022), fig.27 and pp.41–42,
// identifies the meadow allotments between the two arms of the Windrush
// from the 1838 tithe. The 25-inch shows the later straight divisions.
// The county trace supplies the northern divisions away from the rides.
function upperMead(s,{hedge,reeds},{place,belt}){
  field('grazing',[[-14591,-677],[-14541,-641],[-14606,-478],[-14606,-629]])
  field('wheat',[[-14538,-641],[-14480,-608],[-14431,-574],[-14389,-539],[-14347,-511],[-14240,-441],
    [-14306,-287],[-14606,-460]],31)
  field('barley',[[-14606,-449],[-14312,-280],[-14354,-248],[-14427,-74],
    [-14502,-19],[-14606,-84]],126)
  // The meanders interrupt the narrow fields between road and water.
  field('wet',[[-14543,-661],[-14403,-578],[-14372,-648],[-14466,-686]])
  field('grazing',[[-14396,-571],[-14369,-638],[-14349,-622],[-14307,-662],
    [-14258,-641],[-14274,-570],[-14259,-553],[-14299,-499],[-14367,-547]])
  field('hay',[[-14296,-497],[-14254,-557],[-14229,-598],[-14242,-640],
    [-14180,-601],[-14192,-513],[-14149,-521],[-14199,-442]],-57)
  field('wet',[[-14008,-335],[-13996,-420],[-13985,-549],[-13902,-523],
    [-13842,-504],[-13857,-467],[-13933,-439],[-13920,-408],[-13945,-381],[-13999,-373]])
  field('hay',[[-13918,-390],[-13924,-432],[-13853,-452],[-13837,-495],[-13715,-468],
    [-13651,-420],[-13533,-293],[-13676,-133],[-13828,-276],[-13850,-334]],38)
  field('wet',[[-13664,-134],[-13532,-286],[-13414,-194],[-13383,-141],[-13282,-94],
    [-13241,-53],[-13329,86],[-13391,63],[-13430,21],[-13542,-37]])
  field('hay',[[-13704,-40],[-13658,-125],[-13541,-35],[-13615,36],[-13647,7]],-54)
  // Outside the eight-metre main channel, broken at both landings.
  reeds([[-14009,-361],[-14012.1,-352],[-14013,-349]],1.85,true)
  reeds([[-14010,-338],[-14002,-336.4],[-13990,-333.3]],2.55)
  reeds([[-13998,-362],[-13995,-371],[-13992,-378]],2.1,true)
  reeds([[-14002,-349],[-14000,-346],[-13981,-341.4]],1.75,true)
  reeds([[-13996,-381],[-13975,-378],[-13948,-367],[-13945,-355],[-13892,-350]],2.8)
  reeds([[-13870,-333],[-13883,-297],[-13880,-267],[-13871,-258]],2.9)
  reeds([[-13822,-259],[-13781,-193],[-13781,-170],[-13776,-162]],3.3)
  reeds([[-13781,-151],[-13708,-116],[-13683,-103]],2.7,true)
  reeds([[-13686,-122],[-13669,-134],[-13660,-134]],2.6)
  reeds([[-13624,-67],[-13595,-55],[-13563,-33],[-13526,-19],[-13480,24]],3.3)
  // The flow arrow points along the plantation drain. Keep its
  // western shoulder low enough for the path to the outfall.
  reeds([[-13464,311],[-13442,288],[-13424,264],[-13408,245],[-13383,219]],1.93)
  reeds([[-13359,193],[-13332,166],[-13318,181]],2.4,true)
  reeds([[-13313,134],[-13311,143],[-13320,149]],2.19,true)
  reeds([[-13456,18],[-13414,23],[-13399,41],[-13388,75],[-13347,77]],2.9)
  reeds([[-13710,-251],[-13645,-212],[-13615,-247],[-13552,-252],[-13501,-209]],3.9)
  for(const p of [[-14399,-619,7],[-14258,-562,6],[-14003,-380,7],[-13943,-337,8],
    [-13872,-323,6],[-13861,-323,7],[-13787,-270,8],[-13625,-244,7],[-13432,-166,8]])
    place('willow',...p,.94)
  // Plantation 11 returns as a single, partly coniferous belt on 61.
  // Keep the access south of it, and the winding channel to its east.
  field('wood',[[-13447,35],[-13410,35],[-13389,86],[-13355,88],[-13322,140],
    [-13390,198],[-13449,274],[-13449,257],[-13395,191],[-13399,137]])
  belt([[-13432,43],[-13406,91],[-13369,97],[-13343,136],[-13384,172]],11,10)
  belt([[-13410,65],[-13393,148],[-13378,163],[-13440,252]],10,12,.46)
  for(const [a,b] of [[-13460,142],[-13453,134],[-13436,126],[-13431,139],[-13444,144],[-13451,151]])
    gardenTree(s,a,b,6.4)
  hedge([[-13464,146],[-13432,117],[-13424,142],[-13450,160],[-13462,153]],1.05,'trimmed')
  field('grazing',[[-13609,42],[-13535,-19],[-13458,35],[-13406,138],[-13400,188],
    [-13460,275],[-13513,336],[-13565,132],[-13582,95]])
  field('rough',[[-13503,368],[-13468,328],[-13454,309],[-13347,178],[-13275,246],[-13452,436],
    [-13496,395]])
  field('hay',[[-13446,439],[-13274,248],[-13240,272],[-13226,312],[-13208,337],
    [-13205,404],[-13221,429]],-4)
  field('wet',[[-13333,185],[-13317,167],[-13306,183],[-13240,169],[-13216,136],
    [-13188,212],[-13225,248],[-13200,263],[-13228,295],[-13242,272]])
  reeds([[-13294,155],[-13286,170],[-13259,168],[-13229,180]])
  reeds([[-13196,150],[-13191,184],[-13177,218],[-13206,248]],2.6)
  reeds([[-13192,181],[-13186,215],[-13216,247]],2.8)
  reeds([[-13200,271],[-13212,287],[-13202,302],[-13174,322]],2.4)
  reeds([[-13181,328],[-13152,348],[-13146,364]],4.1)
  for(const p of [[-13283,177,7],[-13253,177,6.1],[-13200,228,8.1],[-13226,287,6.4]])place('willow',...p,.94)
}

// The mill footbridges face the open meadows. The northern parcels are
// drawn right up to the field drains, with no continuous hedge forced
// round the river. OS 40, the small loop, carries the marsh symbol.
function millMeadows(s,{reeds,clump}){
  field('hay',[[-13201,138],[-13149,56],[-12972,199],[-13063,319],
    [-13078,303],[-13105,331],[-13132,315],[-13179,253]],39)
  field('wet',[[-13211,138],[-13271,106],[-13217,-14],[-13152,51]])
  field('cut',[[-13142,50],[-13100,-29],[-13040,-88],[-12808,-150],
    [-12879,86],[-12971,194]],38)
  field('wet',[[-13015,280],[-12878,94],[-12821,116],[-12828,163],[-12802,192],
    [-12825,224],[-12954,413],[-13008,383]])
  field('hay',[[-12947,411],[-12825,228],[-12775,268],[-12721,310],[-12688,354],
    [-12597,367],[-12619,431],[-12705,487],[-12751,440],[-12814,438],[-12851,425],
    [-12874,443],[-12877,455]],-54)
  field('wet',[[-12871,445],[-12849,429],[-12817,439],[-12837,448],[-12862,465]])
  field('wet',[[-12844,509],[-12835,477],[-12749,450],[-12724,550],[-12714,583],[-12804,542]])
  reeds([[-13186,264],[-13172,283],[-13149,307],[-13131,337]],2.9)
  reeds([[-13097,320],[-13082,305],[-13059,327],[-13055,357],[-13031,377]],2.7)
  reeds([[-13065,396],[-13037,398]],2.7)
  reeds([[-12977,406],[-12949,416],[-12929,425],[-12881,457]],2.7)
  reeds([[-12842,462],[-12813,447],[-12785,451],[-12768,423]],3.3)
  reeds([[-12761,423],[-12733,448],[-12709,504],[-12709,573]],2.6)
  reeds([[-12867,450],[-12849,429],[-12820,442]],4)
  // The scour around each landing leaves a separate group upstream
  // and down. Thicken the banks outside the footboard approaches.
  reeds([[-13131,337],[-13125,338],[-13117,338]],1.7,true)
  reeds([[-13105,328],[-13092,315],[-13084,308]],1.7,true)
  reeds([[-13042,398],[-13030,399]],1.6,true)
  reeds([[-13024,407],[-13010,409]],1.6,true)
  reeds([[-12984,403],[-12961,412],[-12939,421]],2.7,true)
  reeds([[-12877,461],[-12858,472],[-12844,465]],2.4,true)
  for(const [a,b,r] of [[-12857,445,4.7],[-12841,440,3.1],[-12835,444,1.8],[-12855,453,1.6]]){
    for(let i=0;i<r*8;i++){
      const t=2.4*i,d=r*Math.sqrt(i/(r*8)),h=.73+.22*Math.sin(t*.73)-d*.046
      clump(a+d*Math.cos(t),b+.72*d*Math.sin(t),h*current.growth,true)
    }
  }
  standards(s,'pollard',[[-13158,299,7],[-13036,373,6.4],[-12974,400,7],
    [-12856,438,6.8],[-12825,436,7.1],[-12695,534,7.1]])
  standards(s,'alder',[[-13077,308,7],[-12691,454,6.7]])
}

function orchard(s,points,trees){
  field('orchard',points)
  standards(s,'orchard',trees.map(([a,b],i)=>[a,b,4.9+1.26*Math.sin(i*2.32+b)]))
  for(const [a,b] of trees){
    oval(a,b,1.22,.95,.23,{colour:'#746440',height:.067,priority:3})
  }
}

// Symbol positions, not an estimate of commercial stocking density.
// The stream on 41 leaves a long, tapering orchard with a short return
// towards the damp ground across from the start of lane 43.
function villageOrchards(s,{hedge}){
  orchard(s,[[-13014,454],[-13003,413],[-12964,424],[-12976,450],[-12991,449]],[
    [-12998.4,421],[-13003.7,435],[-13007,448],[-12970,429.6],[-12977,443]])
  orchard(s,[[-12923,476],[-12912,454],[-12865,482],[-12818,460],[-12844,532]],[
    [-12907,459],[-12896,468],[-12882,477],[-12913,474],[-12901,484],[-12888,493],
    [-12875,504],[-12861,513],[-12847,521],[-12850,481],[-12830,474],[-12837,489],
    [-12856,496],[-12842,505]])
  // Small back closes 47 and 52. Keep space for the sheds, the Reading
  // Room approach and the diagonal walk past the end of the cottages.
  field('orchard',[[-13078,474],[-13047,470],[-13040,491],[-13060,518],[-13086,503]])
  field('grazing',[[-13135,511],[-13096,525],[-13111,544],[-13130,557],[-13159,536]])
  hedge([[-13124,555],[-13110,545],[-13098,524]],.86,'laid')
  hedge([[-13084,548],[-13065,522]],1.04,'trimmed')
  hedge([[-13012,493],[-12980,505],[-12976,495]],1.17,'trimmed')
  for(const p of [[-13114,536,4.5],[-13071,496,5],[-13058,488,4.3],[-13087,528,5.3],
    [-12988,493,4.4]])gardenTree(s,...p)
  for(const p of [[-13124,546],[-13058,494],[-12982,501],[-12979,494]])shrub(s,...p,1.47)
  // Keep the fruit and underwood inside the plots. Small garden
  // specimens and rough patches in the stonework shade are a choice,
  // not a back-projection of the modern roadside planting.
  for(const p of [[-13166.5,482,7.7],[-13159,473,5.3],[-13138,518,4.7],
    [-13082,442,6.1],[-13030,472,4.7],[-13016.8,447,6.8],[-12999,444,5.1],
    [-12958.6,472,3.9],[-12956,454,5.45],[-12911,506,5.3]])gardenTree(s,...p)
  for(const p of [[-13167,513,1.92],[-13168,516,2.25],[-13164,505,2.13],[-13148,475,1.91],
    [-13137,512,1.46],[-13130,512,1.33],[-13081,449,1.92],[-13069,451,1.37],
    [-13035.5,458,1.18],[-13031.18,457.88,.89],[-13024.22,456.61,1.12],
    [-13019.91,452.14,1.77],[-13014.85,452,1.87],[-13027.57,468.31,2.47],
    [-13011.33,466.63,2.07],[-13008.46,465.34,1.69],[-13003,448,1.82],
    [-12959.2,469.35,1.4],[-12953,472.61,1.31],[-12947.8,476.87,1.63],
    [-12924,493,1.71],[-12922.31,494,1.2],[-12969,452.11,1.57]])shrub(s,...p)
  // Behind 52, 47 and the elbow court. The limits survive on the
  // sheet. Small domestic rows against the boundaries are inferred.
  const tilth={colour:'#876b45',height:.025,priority:4}
  for(const [a,b,x,z,count] of [
    [-13119,544,-13111,538,6],[-13079,501,-13067,506,4],
    [-12998,490,-12991,492,3],[-13064,499,-13057,501,5]
  ]){
    const f=run(a,b,x,z),half=f.w/2,d=.34*count+.25
    parcel([f.survey(-half,-d),f.survey(half,-d),f.survey(half,d),f.survey(-half,d)],tilth)
    const rows=[]
    for(let i=0;i<count;i++)if(i!==2)rows.push([.22-half,.68*(i+.5)-d+.25,f.w-.44])
    ridges(f,rows)
  }
}

// On the drier side of the road the pits interrupt plot 31 and the
// wedge of 27 across the lane. Keep the upper edge of 32 below the
// footpath from the mill, and both ends of the Manor Farm drive open.
function manor(s,{hedge,clump,windrow}){
  field('cut',[[-13438,455],[-13216,440],[-13154,459],[-13187,516],
    [-13171,526],[-13198,577],[-13276,665],[-13336,578],[-13372,529]],-3)
  // A few bouts already turned beside 32a. The ends follow the
  // diagonal edge, stopping short of the footpath and gateway.
  for(let i=0;i<11;i++){
    const x=-13404+i*5.46,z=471+i*5.56
    windrow(x,z,x+93-i*2.5,z-4.8+.13*i)
  }
  field('barley',[[-13511,407],[-13471,454],[-13408,511],[-13388,536],[-13289,680],
    [-13591,909],[-13644,750],[-13569,576],[-13600,512],[-13595,468]],-39)
  field('grazing',[[-13577,913],[-13279,696],[-13241,770],[-13207,838],[-13355,926],[-13439,826]])
  field('wheat',[[-13264,684],[-13187,587],[-13145,576],[-13107,547],[-13083,557],
    [-13037,490],[-13017,491],[-12980,506],[-12964,491],[-12934,513],[-12926,520],
    [-12937,541],[-12943,559],[-12944,579],[-12945,646],[-12952,677],[-12966,704],[-12986,738],
    [-13036,802],[-13096,875],[-13135,908],[-13156,873],[-13199,809],[-13243,721]],-47)
  // The ears on the outer drills, following that last long land
  // before the turning strip on the west of 33.
  if(current.grain>.47)for(let j=0;j<11;j++){
    for(let k=0;k<72;k++){
      const d=.31*k,bend=Math.sin(d*.15)*.16
      const spread=Math.sin(j*7.23+d*.45)+Math.cos(j+d*1.5)
      if(spread<-.86||d<1+spread||d>21-spread*2)continue
      clump(-13227+d*.682+j*.68+bend,736-d*.731+j*.63+bend,
        (.83+.08*spread)*current.grain,false,true)
    }
  }
  field('grazing',[[-13128,924],[-13083,883],[-13021,809],[-12978,743],[-12956,712],
    [-12935,745],[-12929,759],[-12962,788],[-12990,820],[-12991,861],[-13011,892],
    [-13040,919],[-13079,953],[-13098,979]])
  field('grazing',[[-13089,993],[-13033,925],[-13004,898],[-12982,864],[-12980,824],
    [-12954,794],[-12934,774],[-12918,770],[-12894,804],[-12903,824],[-12892,855],
    [-12824,929],[-12762,995],[-12988,1135],[-13021,1097],[-13044,1066]])
  field('grazing',[[-12900,542],[-12852,579],[-12863,651],[-12883,700],
    [-12928,733],[-12951,703],[-12936,667],[-12930,569],[-12923,546]])
  field('beans',[[-12829,553],[-12721,606],[-12673,745],[-12605,890],
    [-12759,987],[-12808,934],[-12855,814],[-12824,785],[-12850,731],[-12860,704],
    [-12832,642]],68)
  // OS 43 has two solid margins down to the turn at the barn,
  // unlike the partly open track to the east. Leave the ends of the
  // village walls and the southwest entrance to 34 clear.
  hedge([[-12926,520],[-12935,538],[-12940,557],[-12941,578],[-12942,628],
    [-12944,653],[-12950,677],[-12960,697]],1.18,'trimmed',-1)
  hedge([[-12918,525],[-12927,542],[-12932,558],[-12933,574],[-12934,626],
    [-12936,656],[-12943,680],[-12952,697]],1.07,'laid')
  hedge([[-12904,539],[-12854,577]],1.03,'laid')
  hedge([[-12847,559],[-12854,577],[-12860,597],[-12857,609],[-12860,632],
    [-12863,650],[-12877,679],[-12886,699],[-12897,712]],1.24,'trimmed')
  hedge([[-12950,709],[-12937,730]],1.13,'trimmed')
  hedge([[-12885,816],[-12894,824],[-12889,846],[-12812,935]],1.19,'overgrown')
  // OS 24. Seven symbols in the fold. A clear diagonal footpath passes
  // the west cheek of the orchard to the sheds on plot 21.
  orchard(s,[[-12869,750],[-12852,750],[-12830,783],[-12833,797],[-12854,810],[-12875,809]],[
    [-12862,757],[-12852,760],[-12867,789],[-12850,789],[-12837,789],[-12869,804],[-12854,804]])
  hedge([[-12845,756],[-12826,787],[-12829,801],[-12845,810]],1.06,'trimmed')
  hedge([[-12839,822],[-12820,882],[-12805,926]],1.41,'overgrown')
}

// Plot 22. The water line makes the long eastern boundary of the farm
// and turns again below the footbridge. Separate the two soft margins
// at the crossing. The bank section supplies the exposed sides of the cut.
function eastFields(s,{reeds,windrow},{belt}){
  field('wet',[[-12704,587],[-12727,528],[-12652,473],[-12626,427],
    [-12557,498],[-12594,628]])
  field('cut',[[-12588,642],[-12565,548],[-12494,527],[-12367,580],[-12178,478],
    [-12120,504],[-12065,621],[-12193,810]],-29)
  for(let i=0;i<6;i++){
    const x=-12548+i*7.34,z=637+i*2.92
    windrow(x,z,x+62+i*3.2,z-34.3-i*1.8)
  }
  field('grazing',[[-12180,810],[-12065,633],[-11926,890],[-11901,935]])
  field('hay',[[-12061,620],[-11846,535],[-11805,612],[-11754,636],[-11914,902]],-59)
  field('wet',[[-11908,907],[-11748,638],[-11732,666],[-11742,746],[-11702,792],[-11702,887],[-11712,1032],
    [-11736,1039],[-11880,945]])
  // OS 201, rough grazing, with a small belt at the narrow end.
  // Keep both arms of the existing valley water clear on the approach
  // to the bridge. Their centre lines depart from the sheet locally.
  field('rough',[[-11788,431],[-11620,431],[-11571,603],[-11659,688],
    [-11681,698],[-11710,682],[-11740,628],[-11792,604],[-11783,552]])
  field('wood',[[-11659,700],[-11573,642],[-11572,677],[-11616,712]])
  belt([[-11646,697],[-11614,678],[-11577,652]],8.2,11)
  belt([[-11615,706],[-11575,671]],9.1,10)
  field('wet',[[-11685,812],[-11621,868],[-11576,913],[-11570,1033],[-11665,1034]])
  field('grazing',[[-11705,1056],[-11685,1057],[-11637,1152],[-11574,1219],[-11574,1259],
    [-11620,1289],[-11682,1096]])
  reeds([[-11792,610],[-11743,627],[-11719,660],[-11727,742]],4.5)
  reeds([[-11727,766],[-11699,793],[-11690,1024]],3.2)
  reeds([[-11685,808],[-11678,1023]],2.9)
  reeds([[-11679,1054],[-11634,1145],[-11576,1204]],3.6)
  field('hay',[[-12700,611],[-12491,702],[-12481,891],[-12569,949]],-24)
  field('grazing',[[-12567,957],[-12478,895],[-12480,1137],[-12492,1146]])
  field('barley',[[-12476,707],[-12025,922],[-12161,1184],[-12353,1091]],24)
  field('rough',[[-12476,712],[-12361,1080],[-12479,1143]])
  field('grazing',[[-12012,931],[-11890,974],[-11811,1105],[-11636,1304],[-11935,1575],[-12140,1149]])
  field('wheat',[[-12157,1198],[-12155,1170],[-11947,1580],[-12109,1682],
    [-12454,1236],[-12361,1096]],43)
  field('hay',[[-11871,978],[-11744,1052],[-11710,1052],[-11637,1271]],42)
  reeds([[-11826,583],[-11772,610],[-11756,662],[-11738,679],[-11744,718]],4)
  for(const line of [
    [[-12710,613],[-12677,719],[-12610,890],[-12548,1039]],
    [[-12703,615],[-12670,717],[-12602,888],[-12541,1038]],
    [[-12538,1064],[-12502,1155],[-12478,1227]],
    [[-12530,1064],[-12495,1153],[-12471,1226]]
  ])reeds(line,2.7)
  reeds([[-12555,1025],[-12549,1037]],1.8,true)
  reeds([[-12537,1066],[-12531,1081]],1.6,true)
  standards(s,'pollard',[[-12706,629,6],[-12676,729,7],[-12602,888,6],[-12544,1018,6],
    [-12556,1001,7.2],[-12528,1091,6.7],[-12485,1207,7],[-11754,664,6.4]])
}

// The double dots divide the allotments, plot 18, in two. Kelly's
// Lydall's charity refers to allotment rents without identifying this
// parcel. Keep a through path and choose small working strips each side.
// The short banks of roots are nearest the entrance and bare headland.
function allotments({hedge}){
  const f=run(-13235,1137,-13089,1035),w=f.w/2
  const point=(x,z)=>f.survey(x-w,z)
  const plot=(x,z,W,D)=>[point(x,z),point(x+W,z),point(x+W,z+D),point(x,z+D)]
  const tilth={colour:'#8e7049',height:.017,priority:1}
  parcel(plot(0,-49,172,93),{colour:'#85934d',height:.125,priority:0})
  const patches=[]
  for(const side of [-1,1]){
    let x=2
    const widths=side<0?[19,14,29,16,22,18,12,17,20]:[24,23,15,28,21,25,22,11]
    for(const [j,W] of widths.entries()){
      const depth=side<0?43:38
      const z=side<0?-depth-3:3
      const crop=(j+(side>0?1:0))%4
      parcel(plot(x,z,W-1,depth),tilth)
      const step=crop===0?2.45:crop===1?1.92:crop===2?2.92:3.11
      const colour=['#70813f','#86904d','#69803c','#9a8554'][crop]
      for(let d=1.4;d<depth-1;d+=step){
        if(x>127&&Math.abs(z+d)<10)continue
        const h=[.39,.23,.47,.079][crop]*current.growth
        path([point(x+.87,z+d),point(x+W-1.6,z+d)],step*.7,{colour,height:h,priority:2})
      }
      if(x>127){
        const rows=[]
        for(let j=0;j<9;j++)rows.push([x+.7-w,side*(3.5+j*.68),W-2.6])
        patches.push(...rows)
      }
      x+=W
    }
  }
  ridges(f,patches)
  path([point(0,0),point(f.w,0)],2.14,{colour:'#ad9165',height:0,priority:14})
  hedge([[-13082,1031],[-13093,1014],[-13107,993]],.91,'laid')
}

// South across the gravel. The long lands south of the Round Tree
// continue towards Brighthampton. Field vegetation is sparse at the
// scraped western edge of pit 281 and coarser in its deeper bottom.
function south(s,{reeds,clump}){
  field('barley',[[-13582,952],[-13452,833],[-13355,934],[-13201,842],[-13125,987],
    [-13269,1088],[-13463,1212]],-34)
  field('grazing',[[-13467,1218],[-13268,1099],[-13209,1184],[-13410,1309]])
  field('wheat',[[-13408,1319],[-13206,1184],[-13067,1091],[-13038,1121],
    [-12966,1202],[-13420,1495]],-33)
  field('hay',[[-13331,1455],[-12962,1209],[-12869,1298],[-12851,1324],
    [-13228,1577]],-34)
  field('roots',[[-13217,1581],[-12855,1360],[-12832,1371],[-12721,1444],
    [-12843,1577],[-12948,1663],[-13080,1733]],-32)
  field('beans',[[-12754,997],[-12602,902],[-12586,943],[-12725,1034]],-32)
  field('hay',[[-12721,1037],[-12580,945],[-12526,1101],[-12644,1186]],-36)
  field('wheat',[[-12980,1153],[-12929,1198],[-12878,1249],[-12818,1299],[-12657,1191],[-12784,1017]],-37)
  field('grazing',[[-12818,1323],[-12725,1255],[-12643,1340],[-12709,1435]])
  field('cut',[[-12615,1173],[-12525,1110],[-12483,1224],[-12528,1248]],-33)
  field('barley',[[-12703,1450],[-12634,1341],[-12723,1246],[-12656,1198],
    [-12410,1433],[-12373,1396],[-12216,1583],[-12077,1748],[-12177,1832],[-12605,1459],
    [-12654,1490]],42)
  field('grazing',[[-12724,1463],[-12669,1528],[-12767,1639],[-12839,1577]])
  field('rough',[[-12644,1509],[-12600,1488],[-12562,1514],[-12625,1552]])
  // Do not add hedge lines to the contours of 281. The light terrace
  // ends abruptly at this scar. The site label records no standing fabric.
  field('wheat',[[-12619,1558],[-12548,1525],[-12158,1884],[-12267,1999],
    [-12432,1999],[-12378,1917],[-12436,1851],[-12406,1827],[-12428,1805],
    [-12514,1875],[-12574,1713]],42)
  field('grazing',[[-13404,1504],[-13336,1462],[-13233,1585],[-13401,1699]])
  field('barley',[[-13404,1708],[-13224,1593],[-13098,1729],[-13399,1860]],-28)
  field('grazing',[[-13398,1867],[-13098,1736],[-12997,1810],[-13173,1998],[-13398,1998]])
  field('hay',[[-13166,1998],[-12993,1816],[-12891,1917],[-12941,1998]],120)
  field('grazing',[[-12933,1998],[-12885,1919],[-12796,1998]])
  field('wheat',[[-13085,1732],[-12928,1666],[-12851,1584],[-12766,1652],
    [-12656,1548],[-12591,1731],[-12539,1869],[-12476,1998],[-12785,1998]],119)
  // Round Tree. The OS gives its name and position. Oak and mature
  // spread are a choice. Keep the bole on the north cheek of the gate.
  standards(s,'oak',[[-12836,1320,14.9]])
  // Tufts in the old pit follow the curved groups of OS rough-ground
  // marks. Their moisture is inferred, no pond is drawn on the sheet.
  field('rough',[[-12506,1894],[-12424,1814],[-12415,1827],[-12445,1857],
    [-12384,1919],[-12443,1995],[-12462,1989]])
  for(const p of [
    [[-12442,1831],[-12425,1827]], [[-12475,1868],[-12442,1859]],
    [[-12494,1894],[-12461,1896]], [[-12435,1901],[-12408,1904]],
    [[-12487,1910],[-12461,1914]], [[-12453,1934],[-12413,1934]],
    [[-12465,1960],[-12441,1963]]
  ])reeds(p,4.3)
  for(let i=0;i<31;i++)clump(-12492+i*2.69,1890+2*Math.sin(.6*i),.61*current.growth,true)
}

export function hardwickFields(s){
  const edges=margins(s),woods=woodland(s)
  park(s,woods)
  upperMead(s,edges,woods)
  hardwickMeadows(s,woods,edges)
  millMeadows(s,edges)
  villageOrchards(s,edges)
  manor(s,edges)
  eastFields(s,edges,woods)
  allotments(edges)
  south(s,edges)
  woods.finish()
  // The same measured runs reserve the field margins in the county
  // trace. Keep the living field bank under each long length of thorn.
  const runs=hardwickSides.map(([height,management,points])=>{
    const [a,b]=points[0]
    edges.bank(points)
    return {points,width:1.09,height,management,seed:fieldSeed(a,b)}
  })
  for(const points of hardwickDrains){
    edges.ditch(points)
    runs.push({points,management:'ditch',seed:fieldSeed(...points[0])})
  }
  fieldHedges(s,runs)
  // Put the brush of the pleachers towards the stock. The short east
  // hedge on the way to the village is uninterrupted by gateways.
  for(const line of hardwickHedges){
    const [a,b]=line[0],[x,z]=line.at(-1),length=Math.hypot(x-a,z-b)
    const side=gateways.find(g=>g.l===line.at(-1)||g.r===line[0])?.side??1
    const wet=a> -12900&&b<1050
    const h=(wet?1.09:b>940?1.26:1.33)+.14*Math.sin(a*.04+b*.11)
    const parkSide=a< -13520&&b> -450&&side===1
    const management=parkSide?'trimmed':wet&&side<0&&length>140?'overgrown':
      length<100||b>1050?'laid':'trimmed'
    // The SW mitre at the Brighthampton join extends past the sheet.
    if(z>2000){
      const [u,v]=line.at(-2),last=[u+(x-u)*(1999.55-v)/(z-v),1999.55]
      edges.hedge([...line.slice(0,-1),last],h,management,side)
    }else edges.hedge(line,h,management,side,true)
  }
  edges.finish()
}
