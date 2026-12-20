import {site} from '../../core/site.js'
import {path,parcel,lawn} from '../../landscape/cover.js'
import {tree,broadleaf} from '../../landscape/trees.js'
import {crest,lancet,tip} from '../../colleges/collegeGothic.js'
import {face,pi,pitch,sides,trim,iron,oak,lead,pane} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {boundary} from './woodeatonManor.js'

// Holy Rood, NHLE 1047562. Parker, Architectural Antiquities, III
// (1845), pp.189–191, north-west plate and 40 ft scale plan. The tower
// occupies the first bay within the nave. EA SP5311, 1 m DSM minus DTM:
// west tower about 15 m, nave 9.8 m, leaded chancel 6 m. OS 25-inch,
// BM 220.1. Set out the plan on the line of the mapped south wall.
const rubble='#bdad92',stone='#ccbc9e',roof='#7d7365'
function buttress(f,x,h,out){
  for(let j=0;j<3;j++){
    const a=h*j/3,b=h*(j+1)/3,d=out*(1-.206*j)
    masonry(f,x,(a+b)/2-.36,d/2,.93,b-a+.72,d,rubble)
    f.box(x,b,d/2,1.04,.19,d+.146,stone,0,0,.33)
  }
  f.obstacle(x,out/2,.93,out)
}
function tower(s){
  // Start at the intersection of the pitched roof and the two flanks.
  const t=face(s,2.39,0)
  masonry(t,0,10.45,0,4.78,8.32,4.5,rubble)
  for(const y of [10.77,14.29])t.box(0,y,0,4.96,.153,4.69,stone)
  for(let i=0;i<4;i++){
    const w=i%2?4.5:4.78
    const f=face(face(t,0,0,i*pi/2),0,i%2?2.39:2.25)
    lancet(f,0,11.29,1.34,2.61,2,.89,true)
    crest(f,w,14.53,4)
    for(const k of sides)for(let j=0;j<11;j++)
      f.box(k*(w/2-.168),10.83+j*.313,.029,j%2?.34:.52,.305,.11,stone)
  }
  for(const x of sides)for(const z of sides)tip(t,x*2.19,15.59,z*2.04,1.65,.24)
}
function doorway(f,w,h){
  lancet(f,0,.045,w,h,1,.51)
  for(let i=0;i<9;i++){
    const x=(i-4)*w/9,y=h-.53*(2*x/w)**2
    f.box(x,y/2,.17,w/9-.008,y,.066,oak)
    for(const y of [.48,.96,1.56])f.ball(x,y,.212,.014,.014,.014,iron)
  }
  for(const y of [.43,1.56])f.box(-w*.176,y,.232,w*.611,.065,.026,iron)
  f.box(.33,1.03,.225,.08,.176,.061,iron)
}
function porch(s){
  const p=face(s,5.8,6.98)
  masonry(p,0,.99,-1.13,4.02,3.72,2.26,rubble)
  p.block(0,-1.13,4.02,2.26)
  pitch(face(p,0,-1.13,pi/2),0,2.85,0,2.45,4.02,1.99,roof,rubble)
  doorway(p,1.23,2.35)
  for(const k of sides)p.beam(k*2.14,2.81,.161,0,4.95,.161,.135,stone)
  p.box(0,3.47,.069,.28,.55,.157,iron)
}
function nave(s){
  masonry(s,6.95,2.14,0,13.9,6.74,9.56,rubble)
  s.block(6.95,0,13.9,9.56)
  pitch(s,6.95,5.51,0,13.9,9.56,4.31,roof,rubble)
  for(const k of sides){
    const f=face(s,6.95,4.78*k,k===1?0:pi)
    f.box(0,1.74,.085,13.93,.14,.22,stone)
    f.box(0,5.42,.062,14.12,.207,.24,stone)
    buttress(f,-6.41,3.85,.97)
    buttress(f,6.41,3.95,.97)
    if(k>0){
      for(const x of [-3.6,1.69])lancet(f,x,1.96,.55,2.44,1,.643)
      f.box(4.51,3.04,.047,1.69,3.49,.118,pane)
      for(const i of [-1,0,1])f.box(4.51+i*.876,3.04,.154,.152,3.61,.256,trim)
      for(const y of [1.27,2.72,4.84])f.box(4.51,y,.167,2.04,.14,.31,trim)
    }else{
      lancet(f,4.16,1.98,.61,2.56,1,.65)
      lancet(f,-1.5,1.93,1.35,3.1,2,.91)
      f.box(1.08,.81,.044,1.13,1.66,.104,'#ae9f85')
      for(const i of sides)f.beam(1.08+i*.618,1.54,.13,1.08,2.02,.13,.149,stone)
    }
  }
  const west=face(s,0,0,-pi/2)
  for(const x of [-4.17,4.17])buttress(west,x,3.42,1.13)
  buttress(west,0,8.87,1.61)
  for(const x of [-2.15,2.15])lancet(west,x,1.89,.68,2.77,1,.69)
  west.box(2.15,2.99,.17,.65,2.17,.073,'#a19982')
  for(const k of sides)s.beam(13.9,5.51,k*4.87,13.9,9.97,0,.196,stone)
  s.box(13.89,10.31,0,.137,.84,.14,stone)
  s.box(13.89,10.42,0,.141,.128,.51,stone)
  tower(s)
  porch(s)
}
function chancel(s){
  masonry(s,17.57,2.13,0,7.34,6.43,6.46,rubble)
  s.block(17.57,0,7.34,6.46)
  pitch(s,17.57,5.345,0,7.34,6.46,.64,lead,rubble)
  const north=face(s,17.57,-3.23,pi)
  for(const x of [-1.27,2.21])lancet(north,x,1.88,.54,2.38,1,.72)
  north.box(0,1.71,.07,7.34,.134,.21,stone)
  const south=face(s,17.57,3.23)
  doorway(face(south,-2.45,0),1.09,2.24)
  lancet(south,-1.23,1.82,.44,1.58,1,.493)
  lancet(south,1.52,1.65,1.35,2.26,2,.53)
  south.box(1.52,4.02,.18,1.99,.146,.29,trim)
  lancet(face(s,21.24,0,pi/2),0,2.44,2.23,2.55,3,.73)
}
function yard(g){
  parcel([[2480,-5421],[2497,-5417],[2509,-5408],[2506,-5378],[2488,-5373],[2480,-5395]],lawn)
  boundary([[2484.7,-5381],[2480,-5396],[2480,-5420],[2497,-5417],[2509,-5408],
    [2506,-5380],[2488.3,-5375],[2487.2,-5377.1]],.97)
  path([[2490.4,-5390.7],[2490.5,-5391.8]],1.27)
  // NHLE 1369222, 1700 headstone. Other stones and the distribution
  // of burials are representative, leaving the west approach open.
  for(const [a,b,h] of [[2485,-5388,1.17],[2489,-5381,1.02],[2484,-5407,.95],
    [2488,-5409,.73],[2493,-5408,1.21],[2498,-5412,.82],[2498,-5407,.93],
    [2494,-5388,1.04],[2498,-5385,1.27],[2501,-5381,1.11],[2501,-5388,.73],
    [2496,-5382,.84],[2502,-5392,.87],[2494,-5378,.86]]){
    const f=site(0,0,a,b,pi/2-.11)
    f.box(0,h/2-.14,0,.62,h+.28,.144,stone)
    f.cyl(0,h-.02,0,.309,.309,.15,stone,14,0,pi/2)
    f.box(0,h*.64,.081,.384,.316,.016,'#a8997d')
    f.obstacle(0,0,.62,.17)
  }
  for(const [a,b,h] of [[2483,-5411,9],[2491,-5414,12],[2506,-5381,10],[2509,-5396,11],[2514,-5412,13],
    [2527,-5413,12],[2530,-5422,11],[2543,-5429,13]])tree(g,a,b,h)
}
function green(g){
  // Cross, NHLE 1047563 and scheduled monument 1015176. The latter
  // records two 2 m square steps under the socket, and 3.6 m of shaft.
  // Place on the OS mark, offset c.4 m from the listing's grid ref.
  const f=site(0,0,2502.1,-5459.2,-.26)
  for(const [y,w,h] of [[-.126,2,.64],[.292,1.59,.217],[.654,1.02,.546]])
    masonry(f,0,y,0,w,h,w,rubble,0,'ashlar')
  f.cyl(0,1,0,.431,.542,.19,stone,8,0,0,pi/8)
  f.cyl(0,2.88,0,.137,.222,3.6,'#a9997d',6)
  f.cyl(0,4.64,0,.172,.159,.17,stone,6)
  f.box(.029,4.81,0,.174,.239,.181,rubble)
  f.obstacle(0,0,2,2)
  parcel([[2483,-5440],[2515,-5499],[2535,-5504],[2530,-5473],[2524,-5424],[2482,-5427]],lawn)
  // The low wall and opening to the pound and the spreading tree
  // opposite the water tower match the view north in Old photographs
  // of Oxfordshire, Flickr 54157152225, c.1900 (Woodeaton).
  boundary([[2480,-5430],[2480.2,-5421],[2487,-5420],[2488,-5426],[2495,-5424]],1.16)
  boundary([[2480.5,-5433.1],[2481,-5438.6],[2487,-5436],[2495,-5427]],1.16)
  const well=site(0,0,2482,-5431.7,-.06)
  well.cyl(0,.26,0,1,1,1.24,rubble,14)
  well.cyl(0,.91,0,1.079,1.079,.156,trim,14)
  well.cyl(0,.994,0,.73,.73,.032,iron,14)
  well.obstacle(0,0,2,2)
  broadleaf(g,2475.4,-5445.8,17,true)
  broadleaf(g,2490,-5481,14,true)
  tree(g,2476,-5465,10)
}

export function woodeatonChurch(g){
  const s=site(0,0,2483.85,-5397.84,-.158)
  nave(s)
  chancel(s)
  yard(g)
  green(g)
}
