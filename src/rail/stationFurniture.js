import {face,pi,sides} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {samples,sweep} from '../architecture/geometry/surfaces.js'
import {ironBar,scroll} from '../architecture/craft/wrought.js'
import {gasStandard} from '../architecture/lampStandards.js'
import {placed,retain} from '../core/placement.js'

const iron='#363332',rust='#665246',brass='#bd8b48',ochre='#dcac6b',hide='#3b281f',
  bronze='#54422f',paint='#3b4b40',paper='#dfcda9',timber='#915e38',black='#241f1c'

// Science Museum Group 1986-7932, GWR station seat. The scroll letters
// are part of the open casting. Infer the curves and board sections from
// this form and the feet visible in the Oxford Down platform POX0202614.
function seatEnd(g,k){
  const band=(path,width=.034,depth=.037)=>ironBar(g,path.map(([x,y,z])=>[-k*x,y,z]),{width,depth,colour:hide})
  band([[-.234,.03,0],[-.193,.154,0],[-.176,.296,0],[-.179,.421,0],[-.246,.61,0],
    [-.285,.84,0],[-.291,.963,0]],.047)
  band([[.244,.03,0],[.236,.114,0],[.18,.257,0],[.176,.404,0]],.042)
  band([[-.193,.18,0],[-.119,.267,0],[.012,.292,0],[.121,.268,0],[.187,.188,0]],.025)
  band([[-.21,.403,0],[.249,.403,0]],.059,.057)
  band([[-.261,.696,0],[-.195,.721,0],[.144,.721,0],[.222,.692,0],[.23,.613,0],[.177,.485,0],[.18,.406,0]],.034,.048)
  for(const hand of sides)scroll(g,{x:hand*.122,y:.564,radius:.074,turns:1.1,
    start:hand>0?pi:0,hand,to:[hand*.082,.706,0],width:.014,colour:hide})
  // G, W and R read from either end of the seat.
  const strokes=[
    [[-.035,.645],[-.057,.669],[-.098,.66],[-.11,.626],[-.105,.591],[-.072,.578],[-.046,.591],[-.046,.613],[-.069,.613]],
    [[-.06,.649],[-.03,.527],[0,.613],[.031,.527],[.064,.65]],
    [[.04,.555],[.041,.67],[.083,.674],[.108,.653],[.098,.622],[.045,.617],[.08,.605],[.111,.552]]]
  for(const shape of strokes){
    band(shape.map(([x,y])=>[-k*x,y,.011]),.021,.027)
    ironBar(g,shape.map(([x,y])=>[x,y,.026]),{width:.011,depth:.006,colour:ochre})
  }
}

export function platformSeat(frame,w){
  const f=retain(frame,'platform-seat'),a=w/2-.084
  f.obstacle(0,-.016,w,.595)
  for(const k of sides)seatEnd(face(f,k*a,0,k*pi/2),k)
  const wood=material('wood','#925537'),red=material('wood','#864d31')
  for(let i=0;i<4;i++){
    const z=.195-.132*i
    f.box(0,.456,z,w,.052,.124,i===1?red:wood)
    for(const x of [-a,a])f.cyl(x,.483,z,.009,.009,.004,bronze,8)
  }
  for(const y of [.644,.786,.929]){
    const z=-.216-(y-.64)*.142
    f.box(0,y,z,w,.122,.044,y>.9?wood:red,0,0,-.141)
    for(const x of [-a,a])f.cyl(x,y,z+.022,.01,.01,.008,brass,8,0,pi/2)
  }
  f.cyl(0,.3,0,.019,.019,2*a+.06,hide,10,pi/2)
  for(const x of [-a,a]){
    for(const z of [-.236,.239]){
      f.box(x,.022,z,.109,.044,.103,iron)
      f.cyl(x,.044,z,.034,.042,.035,hide,10)
    }
    f.box(x,.739,.013,.072,.044,.355,wood)
    for(const z of [-.169,.195])f.ball(x,.729,z,.037,.033,.038,hide)
    f.cyl(x,.3,0,.046,.046,.06,bronze,12,pi/2)
    f.cyl(x,.956,-.297,.042,.042,.054,hide,12,pi/2)
    f.ball(x,.956,-.297,.037,.025,.026,brass)
  }
  // Longer seats have a middle bearer under the slats.
  if(w>3.4){
    f.box(0,.404,0,.06,.055,.505,hide)
    for(const z of [-1,1])f.beam(0,.018,z*.239,0,.396,z*.141,.044,hide)
    f.beam(0,.327,-.139,0,.965,-.297,.038,hide)
  }
}

// Great Western Trust, Tuesday Treasures (June 2021), 1899 Burnham
// Beeches lamp case with coloured station glass. Reuse the Oxford cast
// post, with an inferred oil reservoir, ladder rest and hinged lantern.
export function platformLamp(frame,x,y,z,name,post=paint){
  const base=placed(frame,x,z,0,y),f=retain(base,'platform-lamp')
  base.obstacle(0,0,.322,.322)
  gasStandard(placed(base,0,0,pi/4,0),{post,y:3.255,h:.523,r:.329,base:.225,rest:false,tint:'#ead9a8'})
  f.cyl(0,2.526,0,.023,.023,.873,post,10,pi/2)
  for(const k of sides){
    f.ball(k*.432,2.526,0,.036,.036,.036,iron)
    f.beam(k*.061,2.315,0,k*.28,2.526,0,.023,post)
  }
  f.box(0,2.969,0,.392,.102,.392,iron)
  for(const k of sides){
    const leaf=face(f,0,0,k<0?pi:0)
    leaf.box(0,3.425,.231,.468,.105,.029,post)
    leaf.sign(name,0,3.425,.247,.449,.084,'#304642','#eee1c2')
    leaf.box(0,3.379,.237,.464,.011,.03,brass)
    leaf.box(0,3.319,.209,.427,.017,.019,post)
    for(const u of [-.17,.17])leaf.box(u,2.977,.199,.044,.044,.022,bronze)
    leaf.cyl(.195,3.197,.199,.016,.016,.091,bronze,8)
    leaf.ball(-.196,3.246,.21,.019,.019,.025,brass)
    leaf.box(0,3.527,.243,.503,.029,.024,post)
  }
}

// Porter's barrow. Oxford Down platform POX0202614 for the dropped
// centre of the cart and timber end rails. SMG handcart 1981-7018 for
// large wheels and twin shafts. Loads, hardware and sizes inferred.
const leathers=['#73432f','#925d3c','#69513c','#4f3f31']
function trunk(frame,y,i){
  const f=retain(placed(frame,0,0,0,y),'luggage'),skin=leathers[i%4]
  f.box(0,.205,0,.88,.386,.527,skin)
  f.box(0,.408,0,.886,.081,.538,skin)
  for(const h of [.026,.367,.44])f.box(0,h,0,.9,.022,.549,hide)
  for(const k of sides){
    f.box(k*.284,.229,0,.048,.458,.557,hide)
    f.box(k*.284,.316,.284,.058,.056,.021,brass)
    f.box(k*.284,.316,.297,.042,.036,.009,skin)
    f.box(k*.284,.318,.305,.009,.03,.007,brass)
    f.box(k*.078,.47,0,.033,.046,.036,brass)
    for(const j of sides){
      f.box(k*.434,.22,j*.261,.037,.409,.036,hide)
      for(const h of [.034,.425]){
        f.box(k*.409,h,j*.271,.081,.056,.022,bronze)
        f.cyl(k*.395,h,j*.286,.008,.008,.011,brass,7,0,pi/2)
      }
      f.box(k*.452,.245,j*.1,.022,.057,.057,bronze)
    }
    f.cyl(k*.47,.243,0,.019,.019,.218,hide,10,0,pi/2)
  }
  f.box(0,.348,.279,.105,.088,.018,brass)
  f.cyl(0,.351,.292,.012,.012,.012,black,10,0,pi/2)
  f.box(0,.335,.292,.011,.021,.011,black)
  f.cyl(0,.495,0,.019,.019,.176,hide,10,pi/2)
  f.box(-.143,.231,.269,.147,.089,.009,paper,0,-.16)
  for(let j=0;j<3;j++)f.box(-.143,.245-.016*j,.275,.098-j*.018,.004,.005,hide,0,-.16)
}

function wheel(f,x,z,r){
  const rim=reliefColour(iron,'iron'),c=placed(f,x,z,0,r)
  sweep(c,rim,samples(28,t=>[0,r*Math.sin(2*pi*t),r*Math.cos(2*pi*t)],true),
    [[-.001,-.035],[.032,-.035],[.032,.035],[-.001,.035]],{up:[1,0,0],closed:true,loop:true,range:185})
  for(let j=0;j<5;j++){
    const a=j*pi/5
    c.box(0,0,0,.038,.027,2*r-.019,paint,0,0,a)
  }
  c.cyl(0,0,0,.081,.081,.104,paint,12,pi/2)
  c.cyl(0,0,0,.051,.051,.141,iron,12,pi/2)
  c.cyl(0,0,0,.027,.027,.168,rust,6,pi/2)
}

function parcel(f,x,y,z,w,d,h,tint){
  f.box(x,y+h/2,z,w,h,d,tint)
  for(const k of sides)f.box(x+k*w*.275,y+h/2,z,.008,h+.006,d+.007,paper)
  f.box(x,y+h/2,z,w+.006,h+.008,.008,paper)
  f.box(x-w*.128,y+h+.007,z+d*.193,w*.216,.009,d*.161,paper,.18)
}

function barrow(frame,kind){
  const f=retain(frame,'porter-barrow'),two=kind===1
  const length=two?1.51:2.431,z=length/2,h=two?.538:.456,span=two?.911:1.107
  frame.block(0,two?.307:.162,1.137,length+(two?.696:.407))
  for(const u of two?[0]:[-.79,.79]){
    const r=two?.369:.223
    f.cyl(0,r,u,.035,.035,1.125,iron,10,pi/2)
    for(const k of sides){
      wheel(f,k*.511,u,r)
      f.box(k*.341,(r+h)/2,u,.085,h-r,.126,iron)
      f.box(k*.341,r,u,.12,.124,.121,paint)
    }
  }
  for(const k of sides){
    f.box(k*.344,h-.081,0,.101,.147,length+.056,paint)
    f.box(k*span/2,h,0,.042,.113,length+.023,paint)
    f.box(0,h,k*z,span+.043,.115,.047,paint)
    if(two){
      f.beam(k*.326,h,.614,k*.326,.903,z+.441,.065,timber)
      f.cyl(k*.326,.903,z+.528,.032,.032,.217,timber,10,0,pi/2)
      f.beam(k*.322,h-.061,.58,k*.334,.022,.71,.046,iron)
      f.box(k*.334,.017,.709,.093,.032,.076,iron)
    }else{
      f.beam(k*.407,h,z,k*.407,1.126,z+.298,.059,paint)
      f.box(k*.407,.732,-z,.061,.632,.052,paint)
      f.beam(k*.417,h,-z+.263,k*.417,.787,-z,.026,iron)
    }
    for(const j of sides)for(const y of [h-.024,h+.022])
      f.cyl(k*(span/2+.026),y,j*(z-.045),.012,.012,.013,bronze,8,pi/2)
  }
  const plank=(span-.041)/7
  for(let i=-3;i<=3;i++)f.box(i*plank,h+.012,0,plank-.003,.087,length-.04,i%2?timber:'#956843')
  const bed=h+.056
  if(!two){
    f.cyl(0,1.126,z+.299,.035,.035,.926,timber,12,pi/2)
    for(const y of [.706,.897,1.029])f.box(0,y,-z,.902,.071,.056,paint)
  }
  if(kind===0){
    for(let i=-1;i<=1;i++)trunk(placed(frame,0,i*.699,0,0),bed,i+2)
    parcel(f,0,bed+.456,.034,.676,.461,.312,'#ad8655')
  }else if(two){
    parcel(f,0,bed,.28,.863,.658,.406,'#997345')
    trunk(placed(frame,.002,-.39,-.01,0),bed,3)
    parcel(f,-.102,bed+.406,.206,.515,.368,.264,'#c19c6c')
  }else{
    trunk(placed(frame,-.019,-.808,.074,0),bed,0)
    for(const k of sides){
      const x=k*.232
      parcel(f,x,bed,-.151,.421,.534,.482,k<0?'#bea073':'#916a43')
      // Corded hatboxes at the open end.
      f.cyl(x,bed+.18,.483,.211,.211,.36,k<0?'#916144':'#725542',18)
      for(const h of [.018,.346])f.cyl(x,bed+h,.483,.219,.219,.033,hide,18)
      f.box(x,bed+.183,.483,.021,.371,.434,bronze)
    }
  }
}

export function platformLuggage(p){
  for(const [i,[x,z,a]] of [[14.3,79,.12],[-11.8,116,-.15],[13.46,150,.03]].entries())
    barrow(placed(p,x,z,a,.77),i)
  for(const [x,z,a] of [[12.217,71.01,-2.66],[9.692,118.202,-1.22],
    [-11.304,92.817,1.6],[-11.991,181.815,1.58]])
    trunk(placed(p,x,z,a,.77),0,1)
}
