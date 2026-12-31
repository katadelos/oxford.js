import {tree,standard} from '../../landscape/trees.js'
import {material} from '../../architecture/materials.js'
import {face,stack,brickHead,gradedSill,brick,slate,pi,sides,trim,oak} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {mitredRange} from '../../architecture/mitredRange.js'
import {jointedArch} from '../../architecture/masonry/jointedStone.js'
import {historicDoor} from '../../architecture/craft/historicDoor.js'
import {pavedApron} from '../../survey/pavedApron.js'
import {lobby,light,back,gutter,ledge,old,putty,iron,green} from '../../union/streetFabric.js'
import {boundary,gardenStrips} from './alfredGardens.js'

// Worlledge, Pusey Lane (Dec 2022), pp. 9, 11: OS 1:500 (1874 survey)
// and 25-inch 1898 vs 1919–21. The north viewer plate already shows
// Regent's Park, Blackfriars and the rebuilt Pusey House. Use the earlier
// long garden strips, chapel sites and narrow service plots here.
const stock='#b3966d',clay='#864f3f',tile='#775344',cream='#ded4bd',stone='#b59d7d'
const paints=[oak,green,'#633c2c','#35383c']
const source='OS 1898. Worlledge, Pusey Lane, Dec 2022, pp.9–11. '
const inferred='House divisions, heights, openings and clothing of the lost ranges. Service wings and finishes.'

function range(a,b,A,B,depth,eaves,rise,c,roof=slate,id='stores/'+a,gableEnds=[]){
  const wall=material(c===stone?'rubble':c===cream?'render':'brick',c)
  const from=[a,b],to=[A,B]
  const core=streetRange({id:'alfred/'+id,from,to,period:1899,source,inferred,depth,eaves,wall,
    frontDepth:.571,rearDepth:.386,gableEnds,endDepth:{'-1':.389,1:.389},
    roof:{rise,cover:material(roof===slate?'slate':'tile',roof)}})
  for(const f of [core.front,core.rear])gutter(f,eaves)
  return core
}

// The clearance plan and the surviving Wellington Place pair distinguish
// the small back-to-backs from the larger street houses. Pair the flues
// on the party lines and turn the doors in towards their shared rain head.
function cottages(a,b,A,B,n,d,h,c,roof=slate,host){
  const {front:f,rear}=host??range(a,b,A,B,d,h,d*.315,c,roof,'cottages/'+a)
  const w=f.w/n,street=b>-210&&b<-180
  for(let i=0;i<n;i++){
    const x=w*(i+.5-n/2),k=i%2?1:-1,paint=paints[i%4]
    const u=x+k*w*.256,v=x-k*w*.189,width=Math.min(w*.31,1.18)
    const top=lobby(f,u,.859,2.019,{id:'door-'+i,step:.133,setback:.261,fan:.255,paint})
    if(c!==cream)brickHead(f,u,top+.255,1.093,clay)
    pavedApron(f,u-.587,0,1.174,street?.592:.471,2,1,.073,.025)
    light(f,'parlour-'+i,v,1.508,width,1.371,2,'sash',4,putty,
      {blind:i%3===1?.347:.13,drape:i%2?'#ccb998':null,lift:i%3===2?.175:0})
    const bed=x-k*w*.113
    light(f,'bedroom-'+i,bed,h-1.141,1.02,1.218,2,street?'sash':'casement',street?4:3,putty,
      {blind:i%4===0?.614:0,drape:i%3===1?'#b6aa94':null})
    if(c!==cream){
      brickHead(f,v,2.193,width,clay)
      brickHead(f,bed,h-.532,1.02,clay)
    }
    if(street&&w>4.9)light(f,'stairs-'+i,u,h-1.141,.786,1.218,2,'sash')
    // Only a single light in the washhouse. No door apiece in a
    // dividing wall overlooking the neighbouring private enclosure.
    if(a!==85.74&&a!==118.51){
      for(const y of [1.42,h-1.16])light(rear,'back-'+i+'-'+y,-x-.47*k,y,.87,1.11,2,'casement',3)
    }
    if(i%2===0)stack(f,x+Math.min(.5*w,w-.59),h+d*.299,-d/2,2,clay)
  }
}

// 1931 conveyance for Regent's Park College, Alfred Street 1, 2, 3,
// 3a and 4. Carry the five earlier surveyed heights onto the street
// chord here. The two deep three-storey houses then step down towards
// the grocer's. Doors, brick heads, chimneys and returns conjectural.
function northFront(){
  const stations=[[112.7,-202.04],[117.89,-203.821],[123.3,-205.678],
    [128.2,-207.36],[137.66,-210.67],[146.11,-213.62]]
  for(const [i,[number,d,h,c]] of [
    [1,8.32,8.44,stock],[2,8.67,8.46,stock],[3,6.15,6.39,brick],['3a',8.6,6.43,brick],[4,8.988,9.59,cream]
  ].entries()){
    const A=stations[i],B=stations[i+1]
    const {front:f,rear,ends}=range(...A,...B,d,h,2.347,c,slate,'street/'+number,i===4?[1]:[])
    const w=f.w,bays=w>7?3:2,door=i%2?0:bays-1
    const phases=bays===3?[.179,.5,.821]:[.261,.739]
    for(const [j,phase] of phases.entries()){
      const x=w*(phase-.5),span=i===4?1.478:1.228
      if(j===door){
        const head=lobby(f,x,.969,2.131,{paint:i%2?oak:green,step:.165,setback:.371,round:i<2,fan:.389})
        if(i>=2)ledge(f,x,head+.421,1.61)
        pavedApron(f,x-.741,0,1.482,.614,2,1,.098,.04)
      }else{
        light(f,'front-'+j,x,1.781,span,1.809,3,'sash',4,putty,{blind:j?.305:.17,drape:'#d3c19d'})
        brickHead(f,x,2.686,span,clay)
      }
      light(f,'upper-'+j,x,4.972,1.224,1.67,3,'sash',4,putty,{lift:j===1?.214:0})
      brickHead(f,x,5.807,1.224,clay)
      if(h>8){
        light(f,'attic-'+j,x,h-1.221,1.131,1.313,2)
        brickHead(f,x,h-.565,1.131,clay)
      }
    }
    back(rear,bays,h>8?[4.763,h-1.221]:[4.763],door)
    if(i===4){
      light(ends[1],'stair',-.65,3.138,1.191,2.427,3)
      light(ends[1],'landing',-.65,6.59,1.191,2.427,3)
      ledge(f,0,h-.37,w)
    }
    stack(f,w/2-.612,h+1.889,-d/2,h>8?3:2,clay)
    const [a,b]=f.survey(-w/2,-d+.064),[A1,B1]=f.survey(-w/2,-14.241)
    boundary(a,b,A1,B1,1.52)
  }
}

function store(a,b,A,B,d,h,c=brick,stalls=0,id){
  const {front:f,rear}=range(a,b,A,B,d,h,stalls?1.56:d*.289,c,tile,id)
  const n=stalls||Math.max(1,Math.round(f.w/4.9)),w=f.w/n
  for(let i=0;i<n;i++){
    const x=w*(i+.5-n/2)
    if(!i||stalls){
      const width=stalls?4.058:Math.min(w-.742,2.456),height=stalls?2.73:2.431
      const sill=gradedSill(f,x,width,.065)
      historicDoor(f,{id:'coach-'+i,x,sill,width,height,head:stalls?'square':'segmental',rise:stalls?0:.214,
        paired:true,paint:stalls?oak:'#514433',trim:c===stone?old:stock,z:-.207,boards:stalls?11:7,projection:.067})
      pavedApron(f,x-width/2-.113,0,width+.226,.521,Math.ceil(width/.937),1,.047,.019)
      if(stalls){
        for(const j of sides){
          f.beam(x+j*.064,sill+2.601,-.151,x+j*1.95,sill+.112,-.151,.101,'#785239')
          for(const y of [.219,2.237])f.box(x+j,sill+y,-.087,1.912,.078,.021,iron)
        }
      }
    }else{
      light(f,'workroom-'+i,x,1.62,1.45,1.04,3,'fixed',3,putty,{glass:'#334046'})
      brickHead(f,x,2.14,1.45,clay)
    }
    if(h>4.41){
      light(f,'loft-'+i,x,h-1.05,.91,1.09,2,'casement',3)
      brickHead(f,x,h-.505,.91,clay)
      light(rear,'rear-loft-'+i,-x,h-1.05,.916,1.012,2,'fixed',3)
    }
  }
  return f
}

function chapels(){
  // Hylson-Smith, Sturdy & Atkins, A History of St Giles and the St
  // Cross College/Pusey House Site, pp.10–11, 15, fig.5. Davis's 1854
  // meeting house, enlarged by 1891, and Brucker's 50 ft brick and
  // timber chapel in the garden of No 60. Fenestration conjectural.
  const {front:f,rear,ends}=range(96.8,-164.9,114.6,-171.1,6.94,5.47,2.63,stock,slate,'meeting-house',sides)
  for(const g of [f,rear])for(let i=-2;i<=2;i++){
    const x=i*3.53
    light(g,'round-'+i,x,2.953,1.46,3.174,3,'fan',6,putty,{glass:'#374345'})
    jointedArch(face(g,x,-.019),{width:1.461,spring:3.81,rise:.73,depth:.093,band:.178,count:11,rows:7,key:false,base:1.235})
  }
  // The adjoining low room seals the west end of the aisle. Enter
  // through the clear east gable from the Alfred Street garden gate.
  const end=ends[1]
  lobby(end,0,1.519,2.365,{fan:.714,round:true,setback:.25,paired:true})
  pavedApron(end,-1.166,0,2.332,1.161,3,2,.102,.041)
  for(const k of sides){
    light(end,'end-'+k,k*2.06,2.44,1.081,2.26)
    ledge(end,k*2.06,3.581,1.383)
    const g=ends[k]
    for(const [z,r,c] of [[.015,.68,trim],[.087,.534,'#495450']])g.cyl(0,6.32,z,r,r,.161,c,36,0,pi/2)
    for(let i=-2;i<=2;i++)g.box(i*.172,6.32,.182,.023,Math.sqrt(1.04-4*(i*.172)**2),.037,putty)
    g.box(0,6.32,.182,1.056,.033,.037,putty)
  }
  store(90.1,-162.6,96.8,-164.9,4.87,3.17,stock)
  const chapel=range(121.46,-170.15,135.91,-175.01,5.85,4.46,3.33,brick,tile,'pusey-chapel',sides)
  for(const side of sides){
    const flank=side>0?chapel.front:chapel.rear
    for(let i=-2;i<=2;i++){
      const x=i*3.04
      flank.box(x-1.47,2,.104,.22,4.92,.26,clay)
      for(const k of sides){
        const u=x+k*.365
        flank.opening({id:'lancet-'+i+'-'+k,x:u,y:2.822,width:.56,height:1.97,kind:'pointed',rise:.564,lights:1,rows:4})
        for(const j of sides)flank.beam(u+j*.31,3.23,.117,u,3.84,.117,.074,trim)
      }
      flank.box(x,1.79,.091,1.62,.13,.29,trim)
    }
    const g=chapel.ends[side]
    historicDoor(g,{id:'chapel',sill:gradedSill(g,0,1.381,.122),width:1.381,height:2.634,
      paired:true,hardware:'scroll',paint:'#423222',rise:.602,z:-.196})
    pavedApron(g,-.952,0,1.904,1.038,2,2,.083,.021)
    for(const k of sides)g.beam(0,7.77,.123,k*3,4.41,.123,.165,oak)
    g.box(0,5.12,.084,5.02,.146,.18,oak)
    g.box(0,6.38,.117,.133,2.73,.17,oak)
    g.box(0,7.95,.139,.102,1.24,.119,trim)
    g.box(0,8.18,.139,.73,.103,.119,trim)
  }
  store(141.2,-176,157.1,-181.2,5.64,6.34,stock)
}

function alfredStreet(s){
  // Alfred St ran from St John St to the photographer at No 57 St
  // Giles. Leave breaks between the houses on the north pavement.
  store(59.3,-184.2,69.1,-187.7,4.95,3.11)
  store(70.72,-179.45,60.91,-175.94,6.09,4.48,stock)
  cottages(76.1,-189.27,88.56,-193.65,2,7.19,5.97,stock)
  boundary(88.56,-193.65,92.1,-194.89,1.94,brick)
  cottages(92.1,-194.89,98.6,-197.16,1,6.4,5.55,brick,tile)
  boundary(98.6,-197.16,112.7,-202.04,1.76,brick)
  store(102.6,-203.41,109.8,-205.92,4.4,3.01)
  northFront()
  for(const x of [88.6,98.6]){
    const z=-189.27-(x-76.1)*.348
    boundary(x-2.25,z-6.37,x-5.14,z-14.37,1.52)
  }
  // The high wall on the opposite pavement predates the college.
  // Oxford Archaeology, West Quadrangle, St Cross College §1.3.27.
  for(const line of [
    [76.86,-181.48,107.88,-192.51],[109.64,-193.09,148.8,-206.78],
    [76.86,-181.48,88.15,-148.06],[90.12,-142.7,97.45,-116.27],
    [79.94,-172.75,110.16,-183.18],[112.01,-183.82,150.96,-197.26],[85.03,-157.13,89.46,-158.69],
    [114.49,-167.36,155.4,-181.44],[118.7,-168.83,122.54,-157.78],
    [88.15,-148.06,160.49,-172.74],[92.53,-134.92,164.54,-159.96],
    [96.91,-119.73,169.63,-144.48],[100.02,-108.18,174.4,-132.91],
    [62.1,-247.2,77.13,-211.2],[68.91,-199.39,142.47,-225.29]
  ])boundary(...line,2.04)
  store(85.09,-166.09,81.46,-176.63,4.63,3.22)
  store(140.54,-204.08,115.34,-195.18,5.07,3.411,brick,5)
  store(152.24,-188.57,143.16,-185.55,2.857,5.64)
  chapels()
  // Service wings behind 62–66 and the former ironmonger's stores.
  store(137.1,-153.57,162.37,-162.33,5.64,6.62,stock)
  store(148.16,-139.33,167.36,-145.97,5.96,5.26)
  store(152.14,-131.42,172.72,-138.56,4.89,6.51,stock)
  store(101.21,-113.15,110.5,-116.39,5.82,3.33)
  store(134.05,-121.38,128.99,-135.7,6.37,4.12,stone)
  store(103.9,-95.39,112.16,-98,5.11,4.14)
  store(113.91,-98.57,143.2,-106.31,5.83,5.04,stock)
  store(143.21,-106.33,176.86,-115.18,7.59,5.69)
  store(171.62,-127.24,147.09,-120.27,3.87,4.03,clay)
  store(182.1,-106.59,165.03,-101.95,4.81,4.14,stock)
  store(185.89,-97.07,172.89,-93.58,5.16,4.86)
  boundary(167.3,-95,173.53,-71.49,2.33)
  boundary(121.41,-56.04,128.52,-27.83,1.42)
  boundary(115.64,-53.88,121.41,-56.04,1.42)
  for(const [a,b,h] of [[86,-175,5],[93,-172,5],[98,-175,6],[109,-181,5],[120,-183,7],[131,-188,5],
    [106,-153,6],[139,-170,5],[150,-172,7],[97,-140,6],[115,-149,5],[124,-151,7],[143,-154.47,5],
    [111,-130,7],[139,-144,7],[148,-146.83,5],[104,-110.93,4],[119,-120,5],[133,-119,4],[147,-128,6],
    [179,-84,5],[175,-87,4],[116,-40,5],[119,-35,5],[105,-211,4],[79,-205,5]])tree(s,a,b,h)
}

// Oxford History, St Giles, “Yards and Alleys” (counts and 2003 views
// along the passage and Wellington Place). Insall, 49–51 St Giles, pls.
// 2.24–27: the 1878 and 1899 plans, checked against the City Engineer's
// 1930 clearance plan. Keep the dog-leg and two rows back to back.
function yards(s){
  // The paired houses of 1844 overlook the cottages from their own
  // enclosure. Raised ridges measured on the surviving pair by the
  // 1 m EA surface model. Their rear outshot is much lower.
  const {front:pair,ends,rear}=range(97.65,-253.8,113.26,-261.07,8.86,7.17,3.47,stock,slate,'wellington-place/pair',sides)
  back(rear,6,[5.12],4)
  for(const y of [.55,3.76,6.92])pair.course({y,z:.076,height:.143,depth:.32,material:old})
  for(const k of sides){
    lobby(pair,k*1.76,1.118,2.219,{round:true,fan:.51,paint:'#384339',id:'entrance-'+k})
    pavedApron(pair,k*1.76-.718,0,1.436,.785,2,1,.097,.042)
    for(const x of [-.24,2.14]){
      light(pair,'sitting-'+k+x,k*(3.91+x),1.89,1.26,1.98)
      light(pair,'bed-'+k+x,k*(3.91+x),5.18,1.18,1.68)
    }
    light(pair,'stairs-'+k,k*1.76,5.18,1.11,1.68)
    stack(pair,k*6.34,10.45,-4.36,3,brick)
    for(const y of [1.87,5.17])light(ends[k],'return-'+y,1.74,y,1.17,1.74)
    light(ends[k],'loft',0,8.05,1.27,.96,2,'casement',3)
  }
  // Take the low wing from the rear wall of the pair. Its yard
  // doors face the orchard; the pair's service door is at the west.
  store(...rear.survey(-7.938,5.87),...rear.survey(-.009,5.87),5.87,3.28,stock,0,'stores/108.83')
  // Wellington Place, Eagle and Child Yard and the return of Drewett's.
  cottages(114.32,-251.59,82.51,-238.55,9,4.53,5.47,stock,tile)
  cottages(85.74,-230.92,117.36,-242.89,9,4.6,5.12,brick)
  cottages(118.51,-240.26,87.52,-228.65,8,5.83,5.69,stock)
  cottages(143.09,-238.29,131.37,-236.34,3,5.31,5.67,brick,tile)
  cottages(130.04,-239.52,141.83,-242.68,3,5.16,5.49,cream)
  store(123.27,-246.17,128.16,-249.65,2.57,3.14)
  store(139.31,-247.71,138.4,-251.64,4.09,5.06)
  store(55.91,-239.57,62.12,-222.2,6.71,3.79)
  store(71.46,-240.36,76.74,-226.49,5.47,3.35,stock)
  // Gates and orchard divisions in the ground north of the yards.
  for(const line of [
    [78.5,-240.54,116.5,-256.26],[119.2,-257.21,139.3,-264.05],
    [81.8,-241.89,73.1,-258.9],[85.4,-229.67,81.8,-238.1],
    [86.8,-227.72,89.98,-219.67],[119.63,-241.18,124.8,-220.52],
    [126.34,-254.02,116.4,-250.96],[114.15,-260.05,111.48,-264.64],
    [46.93,-255.47,117.26,-290.42],[117.26,-290.42,133.41,-298.45],
    [61.6,-290.4,90.81,-305.45],[90.81,-305.45,93.11,-301.2],
    [93.11,-301.2,128.91,-315.27],[85.3,-273.94,73.69,-296.63],
    [92.61,-277.79,99.41,-264.609],[126.42,-259.63,120.5,-278.63],
    [100.62,-268.35,134.71,-281.47],[134.47,-281.4,123.3,-312.4]
  ])boundary(...line,1.63)
  for(const [x,z,h] of [[71,-253,6],[67,-258,6],[80,-249,5],[92,-253,7],[111.72,-255.73,5],
    [118,-265,7],[129,-266,8],[115,-278,6],[123,-280,6],[105,-281,8],[99,-283,7],
    [97,-292,5],[80,-286,6],[84,-279,8],[72,-280,6],[78,-266,7],[113,-301,8],
    [125,-302,5],[117,-249,4],[123,-247,3],[78,-221,5],[130,-224,4]])standard(s,x,z,h,'orchard',{spread:.47})
}

function gilesGardens(s){
  // The outer wings here are inferred from the early OS lines. Exclude
  // the later convent chapel at No 38 and the later college buildings.
  // Oxford History, St Giles 38–40, especially the sale description of 40.
  for(const line of [
    [55.6,-367.8,102.24,-389.62],[62.52,-356.61,104.69,-374.23],
    [68.1,-347.81,109.68,-360.95],[73.62,-338.52,111.19,-353.17],
    [78.4,-330.75,114.52,-344.41],[82.81,-323.77,120.35,-338.5],
    [90.15,-312.12,110.54,-320.96],[58.3,-386.3,84.25,-397.54],
    [78.36,-392.12,84.69,-381.51],[76.11,-408.7,87.55,-412.26],
    [90.94,-419.12,94.48,-410.01]
  ])boundary(...line,1.74)
  cottages(77.83,-403.82,95.34,-410.694,3,4.16,5.32,brick)
  // The southern row of Bridgwater's Yard dies against the back
  // of 34 St Giles. Continue that wall up to the lane, keeping all
  // six cottage doors and the small bend in the approach from the east.
  const from=[96.29079,-403.65172],to=[77.74,-396.29],depth=4.83,eaves=5.24
  const tail=mitredRange({id:'alfred/cottages/97.37',period:1899,from,to,depth,eaves,source,inferred,
    leftBoundary:[97.670574,-397.928174],frontDepth:.571,rearDepth:.386,
    wall:material('brick',stock),roof:{rise:depth*.315,cover:material('tile',tile)}})
  for(const f of [tail.front,tail.rear])gutter(f,eaves)
  cottages(...from,...to,6,depth,eaves,stock,tile,tail)
  store(86.82,-388.9,98.21,-393.53,5.17,5.24)
  store(84.91,-372.94,101.67,-380.59,5.69,6.01,stock)
  store(96.78,-361.98,107.12,-366.39,4.96,5.36)
  store(94.09,-350.31,109.84,-356.86,4.43,4.36,stock)
  store(98.81,-331.78,112.965,-337.157,5.13,5.1)
  store(121.53,-308.38,110.23,-303.38,4.35,4.18,stone)
  for(const [a,b,h] of [[63,-378,6],[75,-380,4],[71,-371,6],[96,-383,4],[84,-366,7],[73,-358,4],
    [97,-357,5],[84,-346,6],[96,-343,4],[106,-347,7],[104,-329,6],[89,-331,7],[98,-317,5],
    [108,-325,6],[128,-317,5],[111,-310,5],[118,-316,4]])tree(s,a,b,h)
}

export function alfred(s){
  alfredStreet(s)
  yards(s)
  gilesGardens(s)
  gardenStrips(s)
}
