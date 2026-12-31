// Selling and dispatch. By Taunt's 1906 plate (POX0106012) the
// shop windows had gone. Choose an orders counter in the western
// office, with a few pots for callers. No later shopfront or fascia.
import {face,pi,sides} from '../../architecture/range.js'
import {writingDesk} from '../../architecture/sittingRoom.js'
import {sacks} from '../../architecture/farmStock.js'
import {placed,retain} from '../../core/placement.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {revolve} from '../../architecture/geometry/surfaces.js'
import {tradePrint} from '../../architecture/tradePrint.js'
import {pot,pyramid,stores} from './cooperStock.js'
import {workTable,packing,bench,sieving,fruitTubs} from './cooperBenches.js'

const oak=material('wood','#68452d'),edge=material('wood','#996a40'),nut=material('wood','#523727')
const cream=material('paint','#eaddc3'),brass=material('brass','#c3994a'),iron=material('iron','#33332f')
const ink=material('paint','#35453e'),paper='#efddb1',twine='#98784d'
const half=pi/2
function parcel(f,x,y,z,a){
  const p=placed(f,x,z,a,y)
  p.box(0,.081,0,.337,.162,.267,'#c8a570')
  for(const k of sides){
    p.box(0,.081,k*.135,.307,.116,.004,'#b8874a')
    p.box(0,.081,k*.139,.004,.173,.007,twine)
    p.box(k*.171,.081,0,.006,.173,.006,twine)
  }
  p.box(0,.166,0,.348,.005,.006,twine)
  p.box(0,.166,0,.006,.005,.282,twine)
  p.box(.072,.166,.066,.123,.006,.084,cream,.087)
  tradePrint(p,'card',.072,.17,.066,.122,.082,0,{pitch:-half,roll:.087})
}

function counter(f,w){
  f.box(0,.452,0,w-.119,.902,.58,nut)
  f.box(0,.925,0,w,.078,.72,oak)
  for(const [y,h,z] of [[.067,.134,.314],[.156,.026,.327],[.811,.027,.32],[.858,.041,.33],[.941,.017,.363]])
    f.box(0,y,z,w-.092,h,.027,edge)
  const bay=(w-.131)/6
  for(let i=0;i<6;i++){
    const x=(i-2.5)*bay
    f.box(x,.485,.296,bay-.134,.498,.036,oak)
    for(const k of sides){
      f.box(x+k*(bay/2-.059),.485,.307,.039,.578,.052,edge)
      f.box(x,.485+k*.275,.307,bay-.116,.036,.052,edge)
    }
    f.box(x,.712,-.304,bay-.026,.202,.031,oak)
    f.ball(x,.713,-.349,.029,.029,.029,brass)
  }
  pyramid(f,1.641,.964,.078,5)
  parcel(f,1.03,.964,-.08,-.109)
  f.box(-.03,.981,.057,.537,.034,.419,cream,.087)
  tradePrint(f,'ledger',-.03,1.002,.057,.524,.397,1,{pitch:-half,roll:.087})
  // Spring bell, rim overhanging the plunger stem.
  const bell=placed(f,-1.672,.143,0,.964)
  revolve(bell,reliefColour(nut),[[0,.094],[.019,.098],[.031,.094],[.043,.075]],{caps:true,range:48})
  revolve(bell,reliefColour('#cb9955','polishedBrass'),[[.046,.087],[.081,.082],[.111,.059],[.125,.021]],
    {steps:24,range:48,caps:true})
  bell.cyl(0,.138,0,.008,.009,.032,brass,10)
  bell.cyl(0,.16,0,.026,.026,.014,brass,12)
}

function cabinet(f,w,files){
  const count=Math.round(w/.548),step=(w-.058)/count
  f.box(0,1.244,-.237,w,2.488,.054,nut)
  for(const k of sides)f.box(k*(w/2-.027),1.233,0,.054,2.466,.537,oak)
  for(const y of [.09,.843,2.449])f.box(0,y,0,w+.061,.083,.573,edge)
  f.box(0,2.506,0,w+.124,.052,.625,oak)
  for(let i=0;i<count;i++){
    const x=(i+.5-count/2)*step
    f.box(x,.453,.219,step-.011,.661,.063,oak)
    f.box(x,.453,.256,step-.108,.558,.029,nut)
    f.ball(x-.134,.69,.296,.022,.023,.026,brass)
    for(let j=0;j<4;j++){
      const y=.893+.383*j
      f.box(x,y,0,step,.032,.52,edge)
      f.box(x-step/2,y+.182,0,.029,.372,.521,oak)
      f.box(x,y-.009,.267,step,.067,.038,oak)
      f.box(x,y-.011,.289,.121,.052,.008,brass)
      f.box(x,y-.011,.294,.092,.038,.005,paper)
      if(files){
        for(let q=0;q<(i+j*2)%4+2;q++){
          const u=x-step/2+.071+q*.081,binding=['#455555','#7c422a','#425036','#643f37'][(q+i)%4]
          f.box(u,y+.176,.037,.072,.321,.349,binding)
          for(const h of [.051,.276])f.box(u,y+h,.213,.072,.008,.004,brass)
          tradePrint(f,'spine',u,y+.171,.214,.061,.219,q)
        }
      }else if((i+j)%3===0)parcel(f,x,y+.016,.036,.08)
      else for(let r=-1;r<=1;r++){
        pot(f,x+r*.138,y+.016,.149)
        if(i%2)pot(f,x+r*.138,y+.152,.149)
      }
    }
  }
}

function washroom(f,w,l){
  bench(f,w,l,.823)
  for(const x of [-1,0,1]){
    revolve(f,reliefColour('#f4e4c2','glaze'),[[.823,.14],[.846,.153],[.937,.236],
      [.971,.246],[.981,.23],[.956,.218],[.857,.137],[.841,.11]],{x,z:.04,steps:26,range:90,caps:true})
    f.cyl(x,1.005,-.253,.019,.026,.368,brass,12)
    f.cyl(x,1.11,-.16,.019,.019,.178,brass,12,0,half)
    f.cyl(x,1.088,-.074,.022,.022,.064,brass,12)
    f.box(x,1.198,-.253,.094,.024,.019,brass)
    f.box(x+.328,.842,.197,.107,.041,.068,'#e6c885',.31)
  }
}
function pegs(f,w){
  f.box(0,1.661,-.181,w,.138,.059,oak)
  for(let i=0;i<10;i++){
    const x=(i-4.5)*.308
    f.beam(x,1.641,-.155,x,1.715,-.028,.019,brass)
    f.ball(x,1.715,-.028,.021,.027,.02,brass)
    if(i%3===1)continue
    const cloth=i%2?'#484648':'#75695e'
    for(let j=-2;j<=2;j++)f.beam(x+.013*j,1.663,-.082,x+.046*j,.48+.056*(j%2),-.107+.021*(j%2),.082,cloth)
    f.box(x,1.204,-.033,.184,.06,.023,twine)
  }
}

// The radiator at the left edge of POX0146861 stands between the
// tall lights. The paired columns meet at the upper and lower unions.
function radiator(f){
  for(const y of [.158,.862])f.cyl(0,y,0,.039,.039,.966,iron,12,half)
  for(let i=-6;i<=6;i++){
    const x=i*.069
    for(const k of sides){
      f.cyl(x,.51,k*.051,.029,.029,.704,iron,10)
      for(const y of [.158,.862]){
        f.ball(x,y,k*.042,.031,.047,.059,iron)
        f.cyl(x,y,k*.035,.038,.038,.073,iron,10,0,half)
      }
      if(Math.abs(i)===5){
        f.beam(x,.151,k*.047,x,.021,k*.076,.034,iron)
        f.box(x,.014,k*.076,.058,.028,.057,iron)
      }
    }
  }
  for(const k of sides){
    const x=k*.488,y=k<0?.158:.862
    f.cyl(x,y/2,0,.018,.018,y,iron,10)
    f.cyl(x,.016,0,.052,.052,.031,iron,12)
    f.ball(x,y,0,.039,.044,.04,brass)
    f.cyl(x,y+.047,0,.017,.017,.084,brass,9)
    f.cyl(x,y+.087,0,.051,.054,.024,nut,12)
    f.cyl(x,y+.104,0,.012,.012,.013,brass,6)
  }
}

// On the blank return, a rail for orders awaiting collection. Each
// spring holds a folded slip against a narrow oak backboard.
function orders(f){
  const wall=face(f,8.948,-3.548,-half)
  for(const [y,h,d] of [[.081,.162,.044],[.936,.038,.056],[1.007,.061,.071]])
    wall.box(0,y,d/2,6.45,h,d,oak)
  for(let i=-5;i<=5;i++){
    const x=i*.581
    wall.box(x,.533,.011,.58,.785,.031,oak)
    wall.box(x,.533,.029,.501,.689,.018,nut)
    wall.box(x,.533,.039,.467,.652,.012,oak)
  }
  wall.box(0,1.684,.042,2.213,.72,.067,nut)
  wall.box(0,1.684,.08,2.126,.631,.029,ink)
  for(const k of sides)wall.box(0,1.684+k*.356,.075,2.294,.051,.097,edge)
  for(let i=-4;i<=4;i++){
    const x=.229*i
    if(i!==-2&&i!==1){
      const h=.304+.056*(i%3)
      wall.box(x,1.871-h/2,.103,.184,h,.015,paper)
      tradePrint(wall,'ledger',x,1.871-h/2,.112,.173,h-.011,i)
    }
    wall.box(x,1.866,.118,.051,.091,.011,brass,0,0,.162)
    wall.cyl(x,1.891,.126,.011,.011,.073,brass,8,half)
  }
}

// The small shaft off the stair lobby in Quinton's plans. Closed
// lattice gates allow sight of the guides, fall and platform. Operation
// and mechanism inferred. The goods shaft is not a passenger lift.
function hoist(f,n){
  const h=n===1?3.1:n===2?3.54:3.86
  for(const k of sides){
    f.box(k*.773,h/2,0,.08,h,1.69,ink)
    f.box(k*.712,h/2,.01,.053,h,.128,iron)
    f.cyl(k*.62,h/2,.241,.021,.021,h,twine,10)
    for(const z of [-.817,.817]){
      f.box(k*.714,h/2,z,.112,h,.113,oak)
      for(let j=0;j<5;j++){
        const x=k*(j+.5)*.132
        f.box(x,h/2,z,.027,h,.031,iron)
        for(let i=0;i<7;i++)f.beam(x-.065*k,h*i/7,z+.031,x+.065*k,h*(i+1)/7,z+.031,.017,iron)
      }
    }
  }
  for(const z of [-.817,.817]){
    for(const y of [.072,1.083,h-.087])f.box(0,y,z,1.46,.113,.079,ink)
    f.box(0,1.084,z+.048,.094,.156,.042,brass)
    f.cyl(0,1.093,z+.08,.017,.017,.036,iron,8,0,half)
  }
  f.box(0,.104,0,1.344,.194,1.465,oak)
  if(n===1)for(const x of [-.374,0,.374])parcel(f,x,.201,.453,0)
}

export function fitRooms(f,fittings,level){
  for(const item of fittings){
    const {kind,x,d,w,l,yaw}=item
    const g=retain(face(f,x,-d,yaw),'cooper/'+kind)
    switch(kind){
      case 'seats':
        bench(g,w,.471,.457)
        for(const j of sides)g.box(j*(w/2-.078),.697,-.221,.078,.574,.076,oak)
        for(const y of [.624,.863])g.box(0,y,-.213,w,.136,.05,edge)
        parcel(g,.62,.457,0,-.155)
        break
      case 'desk':writingDesk(g,0,-.33,0);break
      case 'sugar':sacks(placed(g,0,0,0,-1.005));break
      case 'counter':counter(g,w);orders(f);break
      case 'radiator':radiator(g);break
      case 'tubs':fruitTubs(g);break
      case 'shop':case 'files':cabinet(g,w,kind==='files');break
      case 'display':
        bench(g,w,l,1.37)
        for(let i=-2;i<=2;i++)pyramid(g,i*.925,1.37,0,i%2?5:4)
        break
      case 'hoist':hoist(g,level);break
      case 'basins':washroom(g,w,l);break
      case 'pegs':pegs(g,w);break
      case 'dispatch':packing(g,w,l);break
      case 'cut':case 'tie':case 'meal':workTable(g,item);break
      case 'sieve':sieving(g,w,l);break
      case 'flatcart':case 'fruitcart':case 'orange':case 'cases':
      case 'large':case 'small':case 'empty':stores(g,kind,w);break
    }
  }
}
