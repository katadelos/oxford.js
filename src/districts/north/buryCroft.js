import {site} from '../../core/site.js'
import {run,face,pitch,pi,sides} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {framedSash} from '../../core/sash.js'
import {tree,standard} from '../../landscape/trees.js'
import {parcel,path,pasture,lawn,gravel,clay} from '../../landscape/cover.js'
import {house,barn,boundary} from './ducklington.js'
import {hedge} from './duckWest.js'

// Bury Croft, OS 25-inch SP3411, parcels 62–63, W and quarry
// 28a. EA 1 m DSM minus DTM: the orchard house ridge is about
// 7.2 m above the garden. Retain the smaller mapped farm ranges,
// excluding the large modern roof over the middle of the yard.
// Bay spacing, farm uses, orchard varieties and finishes inferred.
const stone='#bbab8e',cap='#d8c7a5',slab='#786e5f',oak='#674931',iron='#393834'
const clayTile='#894f37'

function orchard(g){
  parcel([[-16325,-4794],[-16295,-4824],[-16271,-4800],[-16300,-4772]],lawn)
  parcel([[-16354,-4761],[-16330,-4795],[-16301,-4770],[-16331,-4740]],pasture)
  const f=house([-16317.23,-4786.32,-16308.17,-4797.61],7.55,4.54,2.83,'wdww','www',slab)
  const end=face(f,-f.w/2,-3.78,-pi/2)
  for(const h of [1.55,3.61]){
    framedSash(end.box,.153,h,0,1.194,1.093,'#40484a','#e1dac7',cap,4,3)
    end.box(.153,h+.642,.039,1.62,.194,.154,oak)
  }
  const porch=face(f,-1.81,.681)
  for(const k of sides){
    porch.box(k*.713,1.14,0,.112,2.43,.111,oak)
    porch.beam(k*.713,2.297,0,0,3.12,0,.117,oak)
    porch.obstacle(k*.713,0,.115,.115)
  }
  pitch(face(porch,0,-.316,pi/2),0,2.31,0,.939,1.67,.86,slab,stone)
  path([[-16328,-4799],[-16326,-4793],[-16320,-4785],f.point(...porch.point(0,.32))],1.43)
  path([[-16319,-4812],[-16307,-4802],[-16302,-4796]],1.83)
  boundary([[-16323,-4788],[-16300,-4771],[-16271,-4800],[-16295,-4824]],1.02)
  hedge([[-16300,-4771],[-16329,-4740]],1.13)
  hedge([[-16343,-4779],[-16334,-4792]],.95)
  for(const p of [[-16295,-4818,6],[-16305,-4804,7],[-16282,-4806,6],[-16291,-4794,6],
    [-16301,-4782,7],[-16325,-4781,6],[-16312,-4771,6],[-16345,-4762,5],
    [-16322,-4767,6],[-16325,-4758,6],[-16337,-4746,6]])standard(g,...p,'orchard',{spread:.47})
  for(let i=0;i<4;i++){
    const x=-16320+i*1.42,z=-4774+i*1.12
    path([[x,z],[x-5.31,z+6.66]],1.36,{colour:i%2?'#7b6544':'#68773d',height:i%2?.01:.204})
  }
}

function fold(){
  // The four divisions on the north boundary of the fold read
  // as a row of open pens. Use low coped walls and timber gates.
  const f=run(-16346,-4738,-16334,-4731)
  const bay=f.w/4
  for(let i=0;i<=4;i++){
    const x=i*bay-f.w/2
    masonry(f,x,.292,-2.96,.31,1.71,5.92,stone)
    f.box(x,1.16,-2.96,.377,.116,6.027,cap)
    f.obstacle(x,-2.96,.32,5.92)
    if(i<4){
      const u=x+bay/2
      for(let j=0;j<4;j++)f.box(u,.253+j*.235,.046,bay-.19,.112,.071,oak)
      for(const k of sides)f.box(u+k*(bay/2-.28),.56,-.021,.115,.987,.093,oak)
      f.beam(x+.261,.222,-.097,x+bay-.259,.993,-.097,.087,oak)
    }
  }
  masonry(f,0,.423,-5.93,f.w,2.21,.294,stone)
  f.box(0,1.54,-5.93,f.w+.29,.134,.357,cap)
  f.obstacle(0,-5.93,f.w,.31)
  f.obstacle(0,0,f.w,.105)
  f.box(0,.144,.691,4.68,.59,.871,stone)
  f.box(0,.441,.692,4.36,.018,.648,'#536867')
  f.obstacle(0,.69,4.69,.89)
  boundary([[-16345,-4736],[-16333,-4729],[-16327,-4738]],1.22)
  boundary([[-16349,-4734],[-16336,-4726],[-16341,-4717]],1.06)
  path([[-16355,-4749],[-16350,-4750],[-16332,-4740]],2.16)
}

function well(){
  const f=site(0,0,-16367.6,-4702.34,.539)
  f.cyl(0,.194,0,.803,.84,1.16,stone,14)
  f.cyl(0,.819,0,.885,.875,.156,cap,14)
  f.cyl(0,.899,0,.64,.64,.019,'#373333',14)
  for(const k of sides)f.box(k*.724,1.221,0,.159,2.07,.146,oak)
  f.cyl(0,1.68,0,.14,.143,1.969,oak,12,pi/2)
  f.cyl(0,1.68,0,.158,.158,.39,'#b49b72',12,pi/2)
  f.cyl(0,1.306,.143,.02,.02,.81,'#b49b72',7)
  f.box(.992,1.518,0,.058,.381,.052,iron)
  f.box(1.109,1.343,0,.259,.059,.073,oak)
  f.obstacle(0,0,1.74,1.74)
}

function farmyard(g){
  parcel([[-16368,-4753],[-16332,-4734],[-16351,-4705],[-16373,-4706],[-16386,-4731]],clay)
  barn([-16355.3,-4754.62,-16340.7,-4745.54],6.07,2.64,1.99,slab)
  barn([-16364.82,-4749.29,-16360.08,-4755.68],3.31,2.79,1.56,clayTile)
  barn([-16358.73,-4737.28,-16368.77,-4720.6],6.03,3.42,2.47,slab)
  barn([-16361.36,-4720.83,-16356.05,-4717.64],3.84,2.81,1.67,clayTile)
  house([-16372.86,-4708.83,-16368.16,-4715.92],6.68,4.85,2.97,'dww','ww',slab,'r')
  boundary([[-16386,-4732],[-16380,-4741]],1.05)
  boundary([[-16386,-4732],[-16377,-4708],[-16369,-4695]],1.16)
  boundary([[-16368,-4720],[-16371,-4716]],.83)
  hedge([[-16368,-4694],[-16360,-4686],[-16352,-4688],[-16350,-4703],[-16343,-4713]],1.21)
  path([[-16373,-4746],[-16376,-4737],[-16373,-4729],[-16376,-4719],[-16372,-4718]],3.14)
  path([[-16376,-4737],[-16364,-4745],[-16353,-4735],[-16348,-4726]],2.69,gravel)
  path([[-16353,-4735],[-16359,-4716],[-16368,-4703]],1.86)
  for(const p of [[-16383,-4736,8],[-16380,-4726,7],[-16375,-4704,8],
    [-16366,-4694,7],[-16355,-4695,8],[-16346,-4713,6]])tree(g,...p)
  // Stacked feed sacks and the low loading bench beside the barn.
  const bench=run(-16352.2,-4750.42,-16347.8,-4747.65)
  for(const k of sides)bench.box(k*1.78,.108,0,.273,.637,.89,oak)
  bench.box(0,.462,0,bench.w,.161,1.14,oak)
  for(let i=-2;i<=2;i++){
    const x=.839*i,z=.14*Math.sin(i)
    bench.ball(x,.88,z,.369,.437,.317,i%2?'#b7a17b':'#aa916f')
    bench.cyl(x,1.32,z,.134,.061,.171,'#b39a76',8)
    bench.cyl(x,1.254,z,.09,.094,.059,oak,8)
  }
  bench.obstacle(0,0,bench.w,1.14)
  fold()
  well()
}

// OS 28a, south lip of the lane. The quarry is annotated on the
// plate but the exposed ledges, stone heaps and spoil are conjectural.
// The bank follows the terrain datum.
function quarry(){
  const edge=[[-16206,-4722],[-16205,-4730],[-16202,-4735],[-16182,-4709],
    [-16184,-4703],[-16194,-4702],[-16202,-4705],[-16207,-4711]]
  parcel(edge,{colour:'#b7a88d',height:0})
  path([[-16198,-4730],[-16201,-4722],[-16196,-4712],[-16186,-4706]],3.54,gravel)
  const pile=site(0,0,-16194.6,-4708.7,.32)
  for(let row=0;row<3;row++)for(let j=0;j<5-row;j++){
    const x=(j-2+row/2)*.873
    pile.box(x,.11+.334*row,0,.847,.327,.65,
      (row+j)%2?cap:stone,.039*Math.sin(j+row))
  }
  pile.obstacle(0,0,4.36,.71)
  for(let i=3;i<edge.length+2;i++){
    const [a,b]=edge[i%edge.length],[A,B]=edge[(i+1)%edge.length]
    const n=Math.ceil(Math.hypot(A-a,B-b)/2.83)
    const at=j=>[a+(A-a)*j/n,b+(B-b)*j/n]
    for(let j=0;j<n;j++){
      const f=run(...at(j),...at(j+1))
      const h=1.39+.69*Math.cos(i*.77+j*1.67)
      for(let k=0;k<4;k++)f.box(.213*Math.sin(k),h*k*.237-.11,-k*.331,f.w+.242,h*.31+.342,1.19,
        ['#a89b82','#b9ac8f','#b4a182','#cec09c'][k],.12*Math.cos(i+j+k),.072*Math.sin(k+j))
      f.obstacle(0,-.53,f.w,1.99)
      for(let k=-1;k<=1;k++)f.ball(k*.706,.09,.985,.53,.242+.103*k,.44,stone)
    }
  }
}

export function buryCroft(g){
  orchard(g)
  farmyard(g)
  quarry()
}
