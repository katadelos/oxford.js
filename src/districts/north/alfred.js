import {tree,standard} from '../../landscape/trees.js'
import {material} from '../../architecture/materials.js'
import {run,face,pitch,door,sash,stack,opening,arch,trim,brick,slate,pi,sides,oak,iron} from '../../architecture/range.js'

// Worlledge, Pusey Lane (Dec 2022), pp. 9, 11: OS 1:500 (1874 survey)
// and 25-inch 1898 vs 1919–21. The north viewer plate already shows
// Regent's Park, Blackfriars and the rebuilt Pusey House. Use the earlier
// long garden strips, chapel sites and narrow service plots here.
// Colours, individual cottage elevations, outbuildings and planting inferred.
const stock='#b3966d',clay='#864f3f',tile='#775344',cream='#ded4bd',stone='#b59d7d'

function range(a,b,A,B,d,h,r,c,roof=slate){
  const f=run(a,b,A,B)
  f.box(0,(h-.91)/2,-d/2,f.w,h+.91,d,c)
  f.block(0,-d/2,f.w,d)
  pitch(f,0,h,-d/2,f.w,d,r,roof,c)
  for(const z of [0,-d])f.box(0,h-.061,z,f.w,.133,.243,'#524538')
  return f
}

function boundary(a,b,A,B,h=1.81,c=stone){
  const count=Math.ceil(Math.hypot(A-a,B-b)/11)
  const dx=(A-a)/count,dz=(B-b)/count
  for(let i=0;i<count;i++){
    const f=run(a+i*dx,b+i*dz,a+(i+1)*dx,b+(i+1)*dz)
    f.box(0,h/2-.39,0,f.w+.047,h+.78,.262,material(c===brick?'brick':'rubble',c))
    f.box(0,h,0,f.w+.085,.097,.341,c===brick?material('tile',clay):material('ashlar',trim))
    f.block(0,0,f.w,.26,false)
  }
}

function cottages(a,b,A,B,n,d,h,c,roof=slate){
  const f=range(a,b,A,B,d,h,d*.315,c,roof)
  const w=f.w/n
  for(let i=0;i<n;i++){
    const x=w*(i+.5-n/2),k=i%2?1:-1
    const g=face(f,x,0)
    door(g,k*w*.256,.88,2.11,[oak,'#344339','#633c2c','#35383c'][i%4])
    g.box(k*w*.256,.046,.19,1.27,.24,.49,stone)
    sash(g,-k*w*.189,1.46,Math.min(w*.31,1.18),1.32,2)
    sash(g,-k*w*.113,h-1.11,1.02,1.18,2)
    const back=face(g,0,-d,pi)
    for(const y of [1.42,h-1.16])sash(back,.47*k,y,.87,1.11,2)
    if(i%2===0)stack(f,x+Math.min(.5*w,w-.59),h+d*.299,-d/2,2,clay)
    if(i)g.box(-w/2,h/2,0,.074,h,.092,iron)
  }
  return f
}

function store(a,b,A,B,d,h,c=brick){
  const f=range(a,b,A,B,d,h,d*.289,c,tile)
  const n=Math.max(1,Math.round(f.w/4.9))
  for(let i=0;i<n;i++){
    const x=f.w*((i+.5)/n-.5)
    if(!i){
      for(const k of sides){
        f.box(x+k*.58,.98,.059,1.14,2.56,.117,'#514433')
        for(const y of [.52,1.86])f.box(x+k*.58,y,.123,1.13,.109,.087,oak)
        f.beam(x+k*1.06,.52,.135,x+k*.11,1.86,.135,.087,oak)
      }
      f.box(x,2.34,.06,2.65,.177,.27,stock)
    }else opening(f,x,1.62,1.45,1.04,3,1,stock)
    if(h>4.41)sash(f,x,h-1.05,.91,1.09,2)
  }
  return f
}

function chapels(){
  // Hylson-Smith, Sturdy & Atkins, A History of St Giles and the St
  // Cross College/Pusey House Site, pp.10–11, 15, fig.5. Davis's 1854
  // meeting house, enlarged by 1891, and Brucker's 50 ft brick and
  // timber chapel in the garden of No 60. Fenestration conjectural.
  const meeting=range(96.8,-164.9,114.6,-171.1,6.94,5.47,2.63,stock)
  for(let i=-2;i<=2;i++){
    const x=i*3.53
    sash(meeting,x,2.58,1.47,2.44)
    meeting.cyl(x,3.81,.051,.73,.73,.13,'#445154',20,0,pi/2)
    arch(meeting,x,3.81,.816,.816,.123,.15)
    for(const k of [-1,0,1])meeting.beam(x,3.81,.148,x+k*.52,4.54-Math.abs(k)*.21,.148,.046,trim)
  }
  const end=face(meeting,-meeting.w/2,-3.45,-pi/2)
  door(end,0,1.61,2.53)
  for(const k of sides)sash(end,k*2.28,2.44,1.21,2.26)
  end.cyl(0,6.13,.07,.68,.68,.18,trim,20,0,pi/2)
  end.cyl(0,6.13,.17,.53,.53,.1,'#495450',20,0,pi/2)
  store(90.1,-162.6,96.8,-164.9,4.87,3.17,stock)
  const chapel=range(121.46,-170.15,135.91,-175.01,5.85,4.46,3.33,brick,tile)
  for(const side of sides){
    const flank=face(chapel,0,side>0?0:-5.85,side>0?0:pi)
    for(let i=-2;i<=2;i++){
      const x=i*3.04
      flank.box(x-1.47,2,.104,.22,4.92,.26,clay)
      for(const k of sides){
        const u=x+k*.365
        flank.box(u,2.54,.076,.56,1.38,.16,'#39413e')
        flank.gable(u,3.23,.076,.16,.57,.56,'#39413e',pi/2)
        flank.box(u,2.54,.163,.044,1.47,.05,oak)
        for(const j of sides)flank.beam(u+j*.31,3.23,.168,u,3.84,.168,.074,trim)
      }
      flank.box(x,1.79,.117,1.62,.13,.29,trim)
    }
    const g=face(chapel,side*chapel.w/2,-2.925,side*pi/2)
    door(g,0,1.32,2.32)
    for(const k of sides)g.beam(0,7.77,.123,k*3,4.41,.123,.165,oak)
    g.box(0,5.12,.084,5.02,.146,.18,oak)
    g.box(0,6.38,.117,.133,2.73,.17,oak)
    g.box(0,7.95,.139,.102,1.24,.119,trim)
    g.box(0,8.18,.139,.73,.103,.119,trim)
  }
  store(141.2,-176,157.1,-181.2,5.64,6.34,stock)
}

// Narrow gravel walks and kitchen beds follow the garden divisions.
// As with the orchard trees, the planting is interpretive. Keep the
// walks on the terrain independently of the level buildings.
function gardenStrips(s){
  for(const [a,b,A,B] of [
    [108.71,-192.76,111.14,-185.69],[111.14,-185.69,91.54,-178.92],
    [91.54,-178.92,96.05,-166.77],[96.05,-166.77,97.89,-167.44],
    [120.55,-171.84,156.73,-184.12],[123.66,-159.75,159.43,-172.13],
    [94.91,-134.82,147.79,-153.29],[107.89,-125.12,153.08,-140.63],
    [117.73,-256.64,115.46,-261.52],[98.28,-253.3,115.46,-261.52],
    [78.49,-301.96,119.87,-324.82],[83.16,-270.88,125.57,-291.6]
  ]){
    s.box((a+A)/2,-.06,(b+B)/2,Math.hypot(A-a,B-b)+.14,.2,1.04,'#baa789',Math.atan2(b-B,A-a))
  }
  for(const [a,b,A,B] of [[96,-141,114,-147],[99,-124,119,-131],[126,-163,144,-169],
    [91,-224,114,-232],[92,-221,115,-229],[74,-272,86,-278],
    [75,-268,87,-274],[88,-326,101,-331],[73,-354,88,-360]]){
    const yaw=Math.atan2(b-B,A-a),length=Math.hypot(A-a,B-b)
    s.box((a+A)/2,-.058,(b+B)/2,length,.21,1.34,'#775b41',yaw)
    for(let i=0;i<length-1;i+=1.41){
      const t=(i+.65)/length
      s.ball(a+(A-a)*t,.243,b+(B-b)*t,.53,.38+.084*Math.cos(i),.43,'#64703b',yaw)
    }
  }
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
  cottages(112.7,-202.04,128.2,-207.36,3,7.15,6.29,cream)
  cottages(128.2,-207.36,137.66,-210.67,2,6.83,5.61,stock)
  store(137.7,-210.7,146.11,-213.62,7.32,5.34)
  for(const x of [88.6,98.6,112.7,118,128.2,137.7]){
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
  store(124.22,-192.72,138.36,-197.53,3.97,3.2,stock)
  store(152.24,-188.57,143.16,-185.55,5.57,5.64)
  chapels()
  // Service wings behind 62–66 and the former ironmonger's stores.
  store(137.1,-153.57,162.37,-162.33,5.64,6.62,stock)
  store(148.16,-139.33,167.36,-145.97,5.96,5.26)
  store(152.14,-131.42,172.72,-138.56,4.89,6.51,stock)
  store(101.21,-113.15,110.5,-116.39,5.82,3.33)
  store(134.05,-121.38,128.99,-135.7,6.37,4.12,stone)
  store(101.22,-94.6,112.16,-98,5.11,4.14)
  store(113.91,-98.57,143.2,-106.31,5.83,5.04,stock)
  store(143.21,-106.33,176.86,-115.18,7.59,5.69)
  store(171.62,-127.24,147.09,-120.27,3.87,4.03,clay)
  store(182.1,-106.59,165.03,-101.95,4.81,4.14,stock)
  store(185.89,-97.07,172.89,-93.58,5.16,4.86)
  boundary(167.3,-95,173.53,-71.49,2.33)
  boundary(121.41,-56.04,128.52,-27.83,1.42)
  boundary(115.64,-53.88,121.41,-56.04,1.42)
  for(const [a,b,h] of [[86,-175,5],[93,-172,5],[98,-176,6],[109,-181,5],[120,-183,7],[131,-188,5],
    [106,-153,6],[139,-170,5],[150,-172,7],[97,-140,6],[115,-149,5],[124,-151,7],[148,-159,5],
    [111,-130,7],[139,-144,7],[151,-148,5],[105,-112,4],[119,-120,5],[133,-119,4],[147,-128,6],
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
  const pair=range(97.65,-253.8,113.26,-261.07,8.86,7.17,3.47,stock)
  for(const k of sides){
    const a=face(pair,k*3.91,0)
    door(a,-k*2.15,1.23,2.61,'#384339')
    for(const x of [-.24,2.14]){
      sash(a,k*x,1.89,1.26,1.98)
      sash(a,k*x,5.18,1.18,1.68)
    }
    sash(a,-k*2.15,5.18,1.11,1.68)
    for(const y of [.55,3.76,6.92])a.box(0,y,.076,7.81,.143,.32,trim)
    stack(pair,k*6.34,10.45,-4.36,3,brick)
    const end=face(pair,k*pair.w/2,-4.41,k*pi/2)
    for(const y of [1.87,5.17])sash(end,1.74,y,1.17,1.74)
    opening(end,0,8.05,1.27,.96,2)
  }
  store(108.83,-269.1,101.6,-265.85,5.87,3.28,stock)
  // Wellington Place, Eagle and Child Yard and the return of Drewett's.
  cottages(114.32,-251.59,82.51,-238.55,9,4.53,5.47,stock,tile)
  cottages(85.74,-230.92,117.36,-242.89,9,4.6,5.12,brick)
  cottages(118.51,-240.26,87.52,-228.65,8,5.83,5.69,stock)
  cottages(143.09,-238.29,131.37,-236.34,3,5.31,5.67,brick,tile)
  cottages(130.04,-239.52,141.83,-242.68,3,5.16,5.49,cream)
  store(123.27,-246.17,128.16,-249.65,2.57,3.14)
  store(139.31,-247.71,138.4,-251.64,4.09,5.06)
  store(59.61,-222.2,53.44,-239.57,7.39,3.79)
  store(71.46,-240.36,76.74,-226.49,5.47,3.35,stock)
  // Gates and orchard divisions in the ground north of the yards.
  for(const line of [
    [78.5,-240.54,116.5,-256.26],[119.2,-257.21,139.3,-264.05],
    [81.8,-241.89,73.1,-258.9],[85.4,-229.67,81.8,-238.1],
    [86.8,-227.72,89.98,-219.67],[119.63,-241.18,124.8,-220.52],
    [126.34,-254.02,116.4,-250.96],[116.4,-256.27,111.48,-264.64],
    [46.93,-255.47,117.26,-290.42],[117.26,-290.42,133.41,-298.45],
    [61.6,-290.4,90.81,-305.45],[90.81,-305.45,93.11,-301.2],
    [93.11,-301.2,128.91,-315.27],[85.3,-273.94,73.69,-296.63],
    [92.61,-277.79,104.13,-255.47],[126.42,-259.63,120.5,-278.63],
    [100.62,-268.35,134.71,-281.47],[134.47,-281.4,123.3,-312.4]
  ])boundary(...line,1.63)
  for(const [x,z,h] of [[71,-253,6],[67,-258,6],[80,-249,5],[92,-253,7],[113,-257,5],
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
  cottages(77.83,-403.82,97.49,-411.54,3,4.16,5.32,brick)
  cottages(97.37,-404.08,77.74,-396.29,6,4.83,5.24,stock,tile)
  store(86.82,-388.9,98.21,-393.53,5.17,5.24)
  store(84.91,-372.94,101.67,-380.59,5.69,6.01,stock)
  store(96.78,-361.98,107.12,-366.39,4.96,5.36)
  store(94.09,-350.31,109.84,-356.86,4.43,4.36,stock)
  store(98.81,-331.78,116.58,-338.53,5.13,5.1)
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
  // Gardens and the return behind the west end of Beaumont Street.
  boundary(-39.4,-31.79,-38.5,-46.96,2.32)
  boundary(-38.5,-46.96,-7.41,-54.74,2.32)
  boundary(-7.41,-54.74,-2.68,-42.2,2.32)
  boundary(-38.74,-34.66,-2.38,-43.44,1.9)
  boundary(-38.74,-34.66,-4.23,-33.5,1.54)
  boundary(-4.23,-33.5,-3.99,-17,1.54)
  boundary(-3.99,-17,4.04,-16.9,1.54)
  for(const [x,z,h] of [[-30,-31,6],[-24,-30,6],[-13,-28,7],[-7,-34,5],[-26,-38,4],[-21,-44,6]])tree(s,x,z,h)
}
