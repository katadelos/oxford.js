// Fixtures and consumables are staged. Preserve the exact four-pull
// engine, stool levels and hand-over point in services/town/roebuck.rs.
// Jackson's Oxford Journal, 26 Aug 1854: cellars for wine, spirits,
// beer and coals. Neither a particular supplier nor prices are known.
import {placed} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {revolve,sweep,samples} from '../../architecture/geometry/surfaces.js'
import {profile,course} from '../../architecture/geometry/moulding.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {panel} from '../../architecture/craft/oak.js'
import {tradePrint} from '../../architecture/tradePrint.js'
import {china,canister} from '../../architecture/shopVessels.js'
import {bottle,whisky,aleGlass,syphon} from '../../architecture/barStock.js'
import {fitting,rosette} from './roebuckJoinery.js'

const gold=material('brass','#c59d53'),copper=material('brass','#b37449')
const oak=material('wood','#75402c'),walnut=material('wood','#48251e'),light=material('wood','#995e3b')
const ink=material('paint','#272b33')
const paper=material('paint','#ede0c4'),cream=material('paint','#f5e9cc')
const brass=reliefColour(gold.tint,'polishedBrass'),porcelain=reliefColour(cream.tint,'glaze'),range=95
const lacquer=reliefColour(light.tint,'glaze')
const show=c=>({ornament:c.tint,...c})
const rod=r=>samples(8,t=>[r*Math.cos(2*pi*t),r*Math.sin(2*pi*t)],true)
const mould=profile().projection(.015).astragal(.009).cymaReversa(.029,.028).fillet(.016).points

function baluster(f,x,y,z,h,r){
  const sections=[[0,1],[.09,1],[.14,.78],[.16,.81],[.2,.62],[.55,.43],
    [.68,.45],[.72,.68],[.78,.74],[.84,.53],[.889,.66],[.92,.96],[1,.986]]
  revolve(f,lacquer,sections.map(([u,v])=>[y+u*h,v*r]),{x,z,steps:14,caps:true,range})
  for(const u of [.14,.89])f.cyl(x,y+u*h,z,r*.83,r*.85,h*.043,gold,14)
}

// Cut glass over a silvered backing, with a bevelled border masked by
// a fine line. Leave the centre free of any advertising or brand.
function mirror(f,w,h){
  f.box(0,0,0,w,h,.046,walnut)
  f.box(0,0,.025,w-.047,h-.052,.016,material('iron','#75827b'))
  clearPane(face(f,0,.17),0,0,w-.048,h-.054)
  for(const k of sides){
    f.box(0,k*(h/2-.019),.041,w,.032,.031,light)
    f.box(k*(w/2-.019),0,.041,.033,h-.06,.031,light)
    f.box(0,k*(h/2-.051),.041,w-.101,.006,.003,cream)
    f.box(k*(w/2-.051),0,.041,.006,h-.101,.003,cream)
  }
}

export function barBack(f){
  for(const k of sides){
    for(let j=0;j<5;j++){
      const h=.109+j*.4962,g=placed(f,.725*k,.041,0,h+.222)
      mirror(g,1.354,.445)
      const faceY=h+.058
      f.cyl(.725*k,faceY,.364,.007,.007,1.332,gold,8,pi/2)
      for(const x of [.093,.706,1.366]){
        f.cyl(k*x,h+.031,.364,.01,.01,.072,gold,10)
        f.ball(k*x,faceY+.012,.364,.013,.013,.013,show(gold))
      }
      if(j===0){
        for(let i=0;i<3;i++)china(f,k*(.24+i*.43),h,.22,i%2,.81)
      }else if(j===2&&k===1){
        for(let i=0;i<8;i++)aleGlass(f,.155+i*.157,h,.247,0)
        for(let i=0;i<4;i++)syphon(f,.323+i*.267,h,.143,.16*i)
      }else{
        const count=j===4?6:j===3&&k===1?7:9
        const step=1.24/count
        for(let i=0;i<count;i++){
          const x=k*(.11+step*(i+.5))
          bottle(f,x,h,.162,(j*3+(i>>1))%8,j===1?'beer':'wine',j===4?1.16:1)
          if(j===2||j===3&&i%3!==1)whisky(f,x,h,.286,0)
        }
      }
    }
    // The two narrow towers turn the sides of the oak case back to
    // the wall. Fit a pierced gallery between the standards at the head.
    for(const y of [.174,2.443])f.box(1.472*k,y,.271,.138,.257,.39,walnut)
    f.box(1.472*k,1.347,.357,.113,2.339,.13,oak)
  }
  for(const x of [-1.472,0,1.472]){
    f.box(x,.165,.424,.164,.33,.152,oak)
    for(let i=0;i<5;i++)baluster(f,x,.263+i*.448,.434,.448,.059)
    f.box(x,2.523,.4,.193,.146,.186,walnut)
    rosette(f,x,2.518,.501,.064)
    f.box(x,2.723,.254,.118,.257,.163,oak)
    revolve(f,brass,[[2.84,.053],[2.853,.064],[2.883,.035],[2.927,.048],[2.974,.01]],
      {x,z:.25,range,steps:12,caps:true})
  }
  f.box(0,2.857,.227,3.103,.044,.114,oak)
  for(let i=-11;i<=11;i++)if(i)baluster(f,.124*i,2.613,.248,.229,.03)
  course(f,lacquer,[[-1.544,2.577,.017],[-1.544,2.577,.461],
    [1.544,2.577,.461],[1.544,2.577,.017]],mould,{range})
}

export function barCase(f){
  // The reverse is the barman's working side. A drawer for the money
  // faces the end of the clear work-top, with a cupboard below it.
  const rear=face(f,0,-.317,pi)
  for(let i=-2;i<=2;i++){
    const x=.571*i
    panel(face(rear,x,.005),{width:.563,height:.678,colour:walnut})
    rear.box(x,.813,.011,.555,.188,.023,oak)
    rear.box(x,.815,.029,.507,.142,.022,light)
    fitting(rear,x,.821,.044)
    fitting(rear,x+.141,.545,.051)
    for(const h of [.13,.53]){
      rear.box(x-.235,h,.055,.049,.041,.017,gold)
      rear.cyl(x-.25,h,.071,.009,.009,.076,gold,8)
    }
  }
  for(const k of sides){
    panel(face(f,k*1.458,0,k*pi/2),{width:.607,height:.941,colour:oak})
    for(const x of [-1.42,-.855,-.284,.284,.855,1.42]){
      const u=x+k*.017
      f.box(u,.492,.414,.025,.767,.015,light)
    }
    f.cyl(k*1.393,.172,.566,.037,.037,.06,gold,16,pi/2)
  }
  f.box(0,.104,.368,2.953,.093,.116,walnut)
  for(const x of [-1.42,-.855,-.284,.284,.855,1.42]){
    f.box(x,.866,.412,.097,.145,.066,walnut)
    rosette(f,x,.867,.449,.039)
  }
  course(f,lacquer,[[-1.475,.924,-.369],[-1.475,.924,.388],
    [1.475,.924,.388],[1.475,.924,-.369]],mould,{range})
  for(const z of [-.366,.368])f.box(0,1.018,z,2.93,.003,.007,gold)
  // A round brass waiter and nested tumblers. Leave the right end
  // beyond x=1.06 for the exchange with the standing customer.
  f.cyl(-1.297,1.024,.128,.152,.151,.014,gold,28)
  revolve(f,brass,[[1.027,.139],[1.041,.146],[1.046,.154],[1.043,.156]],
    {x:-1.297,z:.128,steps:30,range})
  for(const [x,z] of [[-1.315,.065],[-1.246,.167],[-1.365,.179]])whisky(f,x,1.031,z,0)
  syphon(f,.094,1.017,.081,-.69)
  whisky(f,.235,1.017,.17,.23)
  for(const u of [.776,.864,.941])f.cyl(u,1.019,.261,.014,.014,.003,copper,12)
}

export function stool(f){
  for(const [h,r] of [[.067,.112],[.479,.058],[.584,.087],[.69,.202]]){
    revolve(f,brass,[[h-.007,r-.017],[h-.006,r+.002],[h+.005,r+.003],[h+.008,r-.016]],
      {steps:20,range})
  }
  for(let i=0;i<16;i++){
    const t=pi*i/8
    f.ball(.199*Math.sin(t),.706,.199*Math.cos(t),.006,.006,.006,show(gold))
  }
}

function urn(f){
  const turn=(c,points)=>revolve(f,reliefColour(c.tint,c===walnut?'glaze':'polishedBrass'),points,{steps:26,caps:true,range})
  turn(copper,[[0,.121],[.019,.133],[.025,.12],[.034,.089],[.068,.077],[.083,.062],
    [.116,.123],[.162,.15],[.323,.149],[.351,.141],[.365,.112],[.384,.106]])
  turn(gold,[[.374,.113],[.389,.123],[.4,.124],[.439,.042],[.446,.021]])
  turn(walnut,[[.445,.017],[.47,.025],[.481,.018],[.487,.007]])
  for(const h of [.159,.316,.341])turn(gold,[[h,.146],[h+.005,.155],[h+.014,.149]])
  for(const k of sides){
    sweep(f,brass,[[k*.127,.302,0],[k*.213,.313,0],[k*.226,.254,0],[k*.152,.198,0]],
      rod(.012),{up:[0,0,1],closed:true,range})
    f.cyl(k*.219,.284,0,.018,.021,.064,walnut,12)
  }
  f.cyl(0,.176,.168,.019,.018,.11,gold,12,0,pi/2)
  f.cyl(0,.181,.212,.022,.015,.102,gold,12)
  f.cyl(0,.232,.212,.01,.011,.063,walnut,12,pi/2)
  f.cyl(0,.119,.212,.012,.019,.045,gold,12)
}

export function service(f){
  urn(placed(f,-.682,-.024,-.25,1.012))
  for(let i=0;i<3;i++){
    canister(f,.093+i*.183,1.012,-.128,i,.077,.151+i*.029)
    china(f,.601+i*.212,1.012,.068,i,.55)
  }
  for(const k of sides){
    const x=k*.335
    for(let j=0;j<4;j++){
      const y=1.012+j*.016
      revolve(f,porcelain,[[y,.038],[y+.005,.049],[y+.017,.094],[y+.023,.09],[y+.011,.046]],
        {x,z:.131,steps:22,range,caps:true})
    }
  }
  for(let i=0;i<3;i++)fitting(f,(i-1)*.783,.845,.364)
  course(f,lacquer,[[-1.224,.915,.308],[1.224,.915,.308]],mould,{range})
}

// Letters sorted in shallow compartments. Lay one folded note forward
// under the rail; keep the key hooks and the ledger clear for the clerk.
export function post(f){
  f.box(0,1.726,-.011,1.063,1.432,.11,oak)
  for(let i=-1;i<=1;i++){
    const x=.324*i
    for(let j=0;j<7;j++){
      const y=1.047+j*.192
      f.box(x,y,.124,.325,.023,.221,light)
      if((i+j)%3!==0){
        const n=2+(i+j+3)%5
        for(let p=0;p<n;p++)f.box(x,y+.016+p*.01,.141,.243,.009,.163,p%2?paper:cream,.012*p)
        f.box(x,y+.022,.23,.082,.038,.012,gold)
      }
    }
    f.box(x-.162,1.735,.119,.025,1.383,.227,oak)
  }
  f.box(.486,1.735,.119,.025,1.383,.227,oak)
  f.box(0,2.441,.078,1.121,.044,.353,light)
}

export function office(desk,keys){
  for(let i=-2;i<=2;i++){
    fitting(desk,i*.741,.864,.336)
    desk.box(i*.741,.13,.348,.74,.047,.041,light)
  }
  for(const z of [-.306,.306])desk.box(0,1.101,z,3.81,.004,.011,gold)
  for(let j=-2;j<2;j++)for(let i=-3;i<=3;i++)if((i+j)%4!==1){
    const x=.195*i,y=2.089+j*.253
    keys.cyl(x,y-.144,.204,.006,.006,.113,gold,9)
    keys.box(x+.008,y-.182,.205,.023,.021,.009,gold)
    keys.cyl(x,y-.04,.224,.008,.008,.009,gold,8,0,pi/2)
  }
  desk.box(-.454,1.115,.032,.381,.029,.207,walnut)
  for(const x of [-.541,-.39]){
    desk.cyl(x,1.156,.028,.047,.057,.054,ink,10)
    desk.cyl(x,1.19,.028,.045,.05,.018,gold,10)
  }
  desk.beam(-.609,1.139,.118,-.334,1.139,.091,.009,light)
  desk.box(-1.229,1.161,.054,.586,.122,.359,oak)
  desk.box(-1.229,1.225,.054,.55,.026,.31,paper)
  tradePrint(desk,'stationery',-1.229,1.239,.054,.528,.288,1,{pitch:-pi/2})
  for(let j=0;j<4;j++){
    const x=.85+j*.018
    desk.box(x,1.105+.011*j,.123,.216,.011,.134,cream,j*.061)
  }
  desk.cyl(.93,1.152,.105,.012,.011,.006,copper,12)
}
