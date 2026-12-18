import {run,face,wall,sash,door,opening,arch,stack,pi,sides,iron,cream,stone,brick,slate} from '../central/highSouthStone.js'
import {range,works,worksLight,loading,lantern} from './thomasFabric.js'

// Binsey Lane estate, c.1914. City Engineer's deposited plan 30 (1903)
// reproduced in Liz Woolley, Kingerlee 150, pp 27–28. OS 25-inch Osney
// inset, plots 39–40, for the actual divisions and buildings. Measure
// across and along the parallel streets from the foot of Helen Road.
const angle=Math.atan2(65,145),c=Math.cos(angle),s=Math.sin(angle)
const red='#9f513b',russet='#a35841',tile='#804838'
function point(u,v){
  return [-1046+u*c+v*s,255-u*s+v*c]
}
function boundary(u,v,U,V,h=1.3){
  return wall(...point(u,v),...point(U,V),h,brick)
}

// Cowan's photograph on p 28 shows the recessed paired doorways,
// black coping, three lights and continuous eaves of the 1905–06 rows.
// Earth at -1072,185 and -1145,132, EA 1 m DSM less DTM: 7.5–8.5 m
// ridges. Shorten the divisions at the diagonal park path and at the
// Botley Road plots. The washhouse detail repeats the Helen Road type.
function terraces(houses){
  function row(u,v,V,count,garden,rear,col=red){
    const f=houses(...point(u,v),...point(u,V),count,col,garden,0)
    const side=Math.sign(V-v)
    for(let i=0;i<count;i++){
      const t=v+(V-v)*i/count
      const end=typeof rear==='number'?rear:rear(t)
      const depth=(end-u)*side-7.32
      if(depth<1)continue
      const x=f.w*(i/count-.5)
      f.box(x,.38,-7.32-depth/2,.14,1.48,depth,'#80634e')
      f.obstacle(x,-7.32-depth/2,.14,depth)
    }
    f.box(0,2.57,.063,f.w,.078,.096,cream)
    // Close the receding gable plot but leave both street ends open.
    const limit=typeof rear==='number'?rear:rear(V)
    if((limit-u)*side>8)boundary(u+7.32*side,V,limit,V,1.09)
  }
  // Binsey Lane. The run stops at the open playground.
  row(-55.05,-129.53,-84.08,9,1.96,-31.95,russet)
  boundary(-31.95,-129.53,-31.95,-84.08)
  // Helen Road west: a passage between the eight and the four.
  row(-8.89,-107.12,-145.07,8,2.74,-31.3)
  row(-8.14,-84.39,-103.79,4,2.14,-31.3)
  row(-7.66,-10.37,-61.32,11,1.93,t=>Math.max(-56.38,t*c/s+1))
  // A distinct, deeper end house at the park, then a continuous east row.
  const head=run(...point(6.2,-135.36),...point(6.2,-126.88))
  range(head,8.36,5.83,2.47,brick)
  door(head,2.84,1.05,2.43,'#284139')
  for(const x of [-2.83,0]){
    opening(head,x,1.66,1.71,1.53,3)
    opening(head,x,4.28,1.71,1.53,3)
  }
  stack(head,-3.22,8.17,-4.18,4,red)
  row(6.74,-126.88,-.77,26,1.69,28.65)
  boundary(28.65,-121,28.65,11.84)
  // Henry Road. Beyond the last eight houses the bakery has no garden.
  row(49.57,14.98,-96.38,23,1.49,t=>Math.max(29.3,t*c/s+1.2,-54-t),russet)
  row(62.2,-59.92,-22.15,8,1.58,t=>Math.min(95.8,78.64+(t+60)*.52),russet)
  const end=run(...point(62.34,-68.03),...point(62.34,-59.92))
  range(end,6.3,5.62,1.91,red)
  door(end,-2.46,1.03,2.46,iron)
  for(const x of [-.19,2.4])for(const y of [1.58,4.13])sash(end,x,y,1.23,1.62,2)
}

// St Frideswide's Boys' School, between 23 and 25 Helen Road. Oxford
// History, Inscriptions, St Frideswide's School: surviving 8 July 1904
// stone, Tollit, Lee & Gardiner, Kingerlee & Sons. Kelly’s Oxfordshire
// 1907 p 220 (Leicester p16445coll4/49277). The school was replaced
// by houses. The two ends of the OS plan project behind a shallower
// central section. Classroom glazing, roof and plaque position inferred.
function school(){
  const f=run(...point(-7.91,-63.44),...point(-7.91,-80.49))
  const back=range(f,6.54,5.69,2.61,red,slate)
  const width=5.47
  for(const k of sides){
    const wing=face(f,k*5.77,-6.54)
    wing.w=width
    range(wing,19.26,5.34,2.36,red,slate,1)
    const side=face(wing,k*width/2,-9.63,k*pi/2)
    for(let i=-2;i<=2;i++){
      const x=i*3.68
      opening(side,x,2.88,2.57,3.47,4,3)
      side.box(x+1.76,2.04,.089,.47,5.58,.4,red)
      side.box(x+1.76,4.88,.093,.54,.14,.47,stone)
    }
    opening(face(wing,0,-19.26,pi),0,2.72,3.41,3.17,5,3)
    opening(f,k*5.55,2.99,3.76,3.56,5,3)
    for(const j of sides){
      const x=k*5.55+j*2.27
      f.box(x,2.34,.117,.47,5.65,.47,red)
      f.box(x,5.09,.117,.56,.22,.58,stone)
    }
    stack(f,k*3.31,7.71,-3.45,3,brick)
  }
  const centre=face(back,0,0,pi)
  centre.w=6.07
  range(centre,17.42,4.79,1.73,brick,slate,1)
  door(f,0,1.71,2.84,'#523729')
  arch(f,0,3.01,1.08,.65,.22,.23,stone)
  f.sign("ST FRIDESWIDE'S BOYS' SCHOOL",0,4.19,.139,5.47,.52,cream,iron)
  f.sign('JULY 8TH 1904',1.78,1.14,.12,1.14,.47,stone,iron)
  // Walls around the playground with a separate pedestrian gate off Binsey.
  boundary(-56.57,-84.03,-6.12,-84.03,1.68)
  boundary(-56.57,-84.03,-56.57,-67.08,1.44)
  boundary(-56.57,-64.46,-56.57,-61.76,1.44)
  boundary(-56.57,-61.76,-6.12,-61.76,1.68)
  works(...point(-39.76,-67.41),...point(-47.5,-67.41),3.88,2.41,3,brick)
}

// Oxford Model Laundry, Binsey Lane. Kelly’s Oxfordshire 1907 pp 297,
// 457 (Leicester p16445coll4/49354, /49512). Oxford Journal Illustrated,
// 5 Jan 1916 p 4, OHC index 9457, lists the ironing and machinery rooms
// and open-air drying grounds (index only). OS plot 40 gives the long
// return and separate narrow sheds. The flue, glazing and lettering
// are interpretations. The modern hipped block is not the old works.
function laundry(){
  const f=works(...point(-54.28,-165.14),...point(-54.28,-134.69),9.31,5.31,7,brick,true)
  f.sign('OXFORD MODEL LAUNDRY',0,4.14,.276,11.52,.92,'#5d3730',cream)
  const annexe=works(...point(-44.97,-151.46),...point(-44.97,-134.69),3.29,3.42,4,russet)
  annexe.cyl(-5.33,7.71,-1.74,.52,1.02,16.39,brick,12)
  for(const h of [15.51,15.92])annexe.cyl(-5.33,h,-1.74,.72,.72,.19,red,12)
  const rear=run(...point(-44.98,-156.57),...point(-21.7,-156.57))
  range(rear,11.16,4.37,2.37,russet,slate)
  for(let i=-3;i<=3;i++)worksLight(rear,i*3.14,2.39,2.19,2.55)
  const north=face(rear,0,-11.16,pi)
  loading(north,2.31,0,2.45,2.86)
  works(...point(-39.84,-147.51),...point(-9.16,-147.51),4.06,2.71,7,red)
  works(...point(-35.7,-142.46),...point(-35.7,-129.56),4.25,2.87,3,brick)
  // Open space between the long shed and the wash house.
  for(const x of [-7,6,19]){
    rear.cyl(x,1.21,2.33,.057,.078,2.96,'#694e37',7)
    rear.box(x,2.61,2.33,.104,.098,1.87,'#694e37')
  }
  for(const k of sides)rear.box(6,2.61,2.33+k*.78,26,.022,.022,iron)
  boundary(-57.5,-130,-36,-130)
  boundary(-57.5,-165.33,-57.5,-152.47,1.09)
  boundary(-57.5,-147.12,-57.5,-130,1.09)
}

// The later OS labels this enclosure Bakery. The 1903 estate plan
// shows the plot layout before construction. Its exact extent in 1914
// remains uncertain. Follow the long Henry Road wall and the independent
// angle of the three bakehouse roofs against the diagonal boundary.
// Heights, lanterns, ovens and flue are inferred, with no named business.
function bakery(){
  const main=run(...point(60.81,-22.17),...point(60.81,22.51))
  const rear=range(main,15.96,6.41,3.32,russet,slate)
  lantern(main,27.41,9.73,-7.98,2.19)
  for(let i=-5;i<=5;i++){
    const x=i*3.97
    if(i===3||i===-4)loading(main,x,0,2.69,3.11)
    else worksLight(main,x,1.96,2.05,2.11)
    worksLight(main,x,4.85,1.92,1.87)
    main.box(x-1.78,2.79,.067,.37,6.64,.29,red)
    if(i===0)loading(rear,0,0,2.91,3.08)
    else worksLight(rear,-x,2.05,2.18,2.38)
  }
  for(const y of [3.26,5.96])main.box(0,y,.08,main.w,.14,.21,cream)
  const south=face(main,main.w/2,-7.98,pi/2)
  for(let i=-2;i<=2;i++)for(const y of [1.94,4.73])worksLight(south,i*3.14,y,1.72,1.96)
  const returnWing=run(...point(76.64,-14.49),...point(81.45,-14.49))
  range(returnWing,7.58,4.12,2.11,brick)
  loading(returnWing,0,0,3.16,3.08)
  works(...point(84.62,-14.48),...point(100.17,-21.18),7.34,4.08,4,brick)
  // Three parallel sheds face the yard, leaving the south end open.
  const ovens=run(...point(86.26,-12.81),...point(97.63,14.82))
  const span=ovens.w/3
  range(ovens,16.58,4.38,2.36,brick,tile,3)
  for(let i=-1;i<=1;i++){
    const x=i*span
    loading(ovens,x,0,2.93,3.14)
    for(const k of sides)worksLight(ovens,x+3.04*k,2.08,1.56,2.16)
    opening(ovens,x,5.01,1.06,.91,2,2,iron)
  }
  ovens.cyl(-9.11,8.31,-12.01,.46,.94,17.91,brick,12)
  for(const y of [16.89,17.24])ovens.cyl(-9.11,y,-12.01,.62,.62,.22,red,12)
  works(...point(92.74,29.53),...point(109.68,19.98),4.97,2.93,4,russet)
  works(...point(80.23,35.68),...point(89.21,39.27),4.64,2.71,2,brick)
}

export function botleyNorth(houses){
  terraces(houses)
  school()
  laundry()
  bakery()
}
