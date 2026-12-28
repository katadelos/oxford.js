// POX0104141, Taunt, 1909. Pale lower lights north of the two dark
// pairs with guards. Interpret these as half curtains. The sale notice
// (Jackson's Oxford Journal, 26 Aug 1854, transcribed at Oxford History,
// Cornmarket 8–10) puts the bar and commercial rooms on the left and
// coffee room right of the drive. The hotel expanded. Keeping these
// sides, the 1908 partitions, reception and all furniture are inferred.
import {placed} from '../../core/placement.js'
import {face,sides,pi} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {revolve} from '../../architecture/geometry/surfaces.js'
import {picture,teaTable,writingDesk,gasPendant,halfCurtain} from '../../architecture/sittingRoom.js'
import {panel,shelves} from '../../architecture/craft/oak.js'
import {tradePrint} from '../../architecture/tradePrint.js'
import {beerEngine,goblet,tankard} from '../../architecture/innFittings.js'
import {bottle,china} from '../../architecture/shopVessels.js'

const floor=.148,ceiling=3.342,high=ceiling-floor
const oak=material('wood','#6b412b'),bright=reliefColour('#b68b4e','brass')
const show=ornament=>({ornament})
export const saloon={floor:floor-.044,ceiling,depth:5.758}
const back=-saloon.depth

export function saloonSash(f,i,opening){
  f.opening(opening,(o,wall)=>{
    const {x,y,width:w,height:h}=o
    // Keep the actual sash moulding, bead and sill. Fit transmitting
    // lights in its two different sliding planes instead of a room image.
    f.box(x,y,0,w,h,.06,{window:{...o,wall,blind:true}})
    for(const k of sides)clearPane(face(f,0,k>0?.049:0),x,y+k*(h-.144)/4,w-.157,(h-.144)/2)
    f.box(x,y-h/2-.024,-.226,w+.147,.054,.19,oak)
    if(i<3)halfCurtain(f,x,y-h/2+.018,w-.068,[.897,.898,.756][i])
  })
}

function lining(f,left,right,n){
  const width=right-left,x=(left+right)/2
  f.box(x,-.022,back/2-.08,width,.044,-back-.16,oak)
  const count=Math.ceil(width/.691),w=width/count
  for(let i=0;i<count;i++){
    const u=left+w*(i+.5)
    panel(face(f,u,back+.036),{width:w,height:1.036,colour:oak})
    tradePrint(f,'paper',u,1.858,back+.004,w,1.638,n)
  }
  for(const y of [1.029,2.648,high-.057])f.box(x,y,back+.055,width,.066,.11,oak)
  f.box(x,high-.022,back/2-.08,width,.043,-back-.16,'#f4e7ca')
  const rug=face(f,x,-2.185)
  rug.box(0,.004,0,width*.74,.008,2.695,show(n?'#554d33':'#744232'))
  tradePrint(rug,'carpet',0,.01,0,width*.74-.024,2.676,n,{pitch:-pi/2})
}

function buffet(f){
  f.box(0,.485,0,2.403,.97,.551,oak)
  for(const k of [-1,0,1])panel(face(f,k*.783,.308),{width:.774,height:.94,colour:oak})
  f.box(0,.986,0,2.514,.052,.644,show('#e1d4bb'))
  f.box(0,1.183,-.274,2.44,.344,.046,oak)
  for(let i=0;i<4;i++)china(f,-.822+i*.513,1.012,.01,[0,1,3,2][i])
}

function publicBar(f){
  const rack=face(f,0,back+.105)
  shelves(rack,{width:2.984,height:2.654,tiers:5,colour:oak})
  for(let j=0;j<5;j++){
    const y=.109+j*(2.654-.173)/5
    for(const k of sides){
      if(!j||j===2&&k<0){
        for(let i=0;i<3;i++)china(rack,k*(.277+i*.456),y,.194,(i+j)%3)
      }else{
        const count=j===4?5:j===3&&k<0?8:4
        for(let i=0;i<count;i++)bottle(rack,k*(.182+i*.149+(j===1?.39:0)),y,.185+.048*(i%2),i+j,j===1?'beer':'wine')
      }
    }
  }
  const counter=face(f,.255,-2.314)
  counter.box(0,.505,0,2.91,1.01,.619,oak)
  for(let i=-2;i<=2;i++)panel(face(counter,.574*i,.347),{width:.571,height:.966,colour:oak})
  counter.box(0,.989,0,2.953,.056,.784,oak)
  counter.box(0,.963,.395,2.96,.039,.041,show(bright))
  beerEngine(counter,-.592,1.017,-.114,4)
  bottle(counter,.803,1.017,.051,3)
  goblet(counter,.363,1.017,.271)
  tankard(counter,.552,1.017,.223,true,.24)
  for(const k of [-1,0,1]){
    counter.cyl(k*1.193,.172,.463,.023,.023,.202,show(bright),10,0,pi/2)
    const seat=face(f,.272+k*.851,-1.364)
    revolve(seat,reliefColour(oak),[[0,.168],[.039,.162],[.084,.077],[.463,.038],
      [.546,.079],[.564,.082],[.631,.052],[.669,.197],[.708,.206]],{steps:16,range:95,caps:true})
    seat.cyl(0,.714,0,.189,.202,.052,show('#713733'),20)
  }
  counter.cyl(0,.172,.566,.027,.027,2.791,show(bright),12,pi/2)
  gasPendant(f,-.139,-1.912,high-.043,2.331)
}

export function saloonRooms(front,cheeks){
  const f=placed(front,0,0,0,floor),divide=-3.796
  const [north,south]=cheeks
  lining(f,-front.w/2+.16,divide,0)
  lining(f,divide,north.edge-.16,1)
  lining(f,south.edge+.16,front.w/2-.16,0)
  // A partition stops short of the back passage, so both the bar
  // and the writing tables have an approach from the side door.
  f.box(divide,high/2,-1.758,.126,high,3.196,'#d7c7a9')
  for(const k of sides)f.box(divide+k*.073,1.03,-1.758,.043,.064,3.196,oak)
  picture(f,-9.43,1.824,back+.013,3,1.53)
  picture(f,-4.69,1.845,back+.013,2,1.105)
  publicBar(face(f,-6.993,0))
  // The bell, keys and ledger are within reach from behind the counter.
  const desk=face(f,-.83,back+1.347)
  desk.box(0,.519,0,3.775,1.037,.489,oak)
  desk.box(0,1.057,0,3.869,.085,.682,oak)
  for(let j=-2;j<=2;j++)panel(face(desk,j*.741,.285),{width:.737,height:1.013})
  const keys=face(desk,.314,-1.102)
  keys.box(0,1.94,0,1.68,1.103,.167,oak)
  for(let j=-2;j<=2;j++){
    keys.box(0,1.94+j*.253,.128,1.748,.03,.204,oak)
    if(j===2)continue
    for(let i=-3;i<=3;i++)if((i+j)%4!==1){
      const x=i*.195,y=2.089+j*.253
      keys.cyl(x,y,.151,.019,.019,.141,show('#ae8852'),8,0,pi/2)
      keys.box(x,y-.043,.207,.055,.119,.019,show('#e4c790'))
    }
  }
  desk.box(.282,1.128,.028,.605,.057,.433,show('#692e1c'))
  tradePrint(desk,'ledger',.282,1.158,.028,.58,.42,0,{pitch:-pi/2})
  revolve(desk,bright,[[1.1,.098],[1.126,.105],[1.139,.092],[1.178,.074],[1.196,.023],
    [1.217,.013],[1.226,.026]],{x:1.438,z:.142,steps:20,caps:true,range:95})
  writingDesk(f,-2.313,-1.045,.084)
  teaTable(f,1.344,-1.362,-.304,2)
  picture(f,1.744,1.836,back+.013,1,1.19)
  gasPendant(f,-.144,-2.63,high-.043,2.284)
  buffet(face(f,8.521,back+.454))
  picture(f,8.537,1.951,back+.013,0,1.319)
  teaTable(f,8.377,-1.351,.17,0)
  teaTable(f,8.771,-3.436,-.38,1)
  gasPendant(f,8.495,-2.29,high-.043,2.231)
}
