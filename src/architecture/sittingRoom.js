import {lampOptics} from './lampStandards.js'
// Domestic scale. Furniture stands on the local floor, hanging and
// table fittings take the height of their actual rail or polished top.
import {Color} from 'three'
import {face,pi,sides} from './range.js'
import {placed} from '../core/placement.js'
import {material,reliefColour} from './materials.js'
import {revolve,sweep,samples,loft} from './geometry/surfaces.js'
import {tradePrint} from './tradePrint.js'
import {chair} from './furnishings.js'

const show=ornament=>({ornament})
const walnut=material('wood','#714730'),brass=material('brass','#bc9048')
const brown=reliefColour(walnut),bright=reliefColour(brass),china=reliefColour('#f4e5c9','ceramic')
const range=95

// Two sizes of corded mounts hung from a picture rail. The eye of
// each hook bears the pair of brass rings on the back of the frame.
export function picture(f,x,y,z,n,width=1.04,rail=2.64){
  const h=width*.763
  const p=face(f,x,z)
  for(const k of sides){
    p.beam(0,rail,.042,k*width*.38,y+h*.27,.047,.009,show('#725837'))
    p.box(k*(width-.048)/2,y,.076,.05,h,.074,show('#412719'))
    p.box(k*(width-.113)/2,y,.097,.017,h-.091,.025,show(brass.tint))
    p.box(0,y+k*(h-.048)/2,.076,width-.098,.05,.074,show('#412719'))
    p.box(0,y+k*(h-.113)/2,.097,width-.115,.017,.025,show(brass.tint))
  }
  p.cyl(0,rail,.038,.019,.019,.08,show(brass.tint),8,0,pi/2)
  p.box(0,y,.061,width-.085,h-.085,.039,show('#e4d2ab'))
  tradePrint(p,'landscape',0,y,.083,width-.168,h-.165,n)
}

// Weighted linen on a café rod. The fullness eases out towards the
// sill, with a doubled hem that follows the actual folds of the cloth.
export function halfCurtain(f,x,sill,w,h){
  const top=sill+h,z=-.217
  f.cyl(x,top,z,.012,.012,w+.19,show(brass.tint),10,pi/2)
  for(const k of sides){
    f.cyl(x+k*(w/2+.061),top,z+.046,.021,.021,.109,show(brass.tint),10,0,pi/2)
    f.ball(x+k*(w/2+.094),top,z,.023,.023,.023,show(brass.tint))
    const fold=t=>samples(60,u=>{
      const a=u*20*pi+.51*t
      return [x+k*(.015+t*.016+u*(w/2+.02-.031*t)),top-.012-t*(h-.027+.011*Math.cos(a/2)),
        z-.017+(.026+.012*t)*Math.sin(a)]
    })
    loft(f,reliefColour('#efe1bd','linen'),[0,.067,.31,.69,.951,1].map(fold),{closed:false,range})
    loft(f,reliefColour('#c3a67d','linen'),[.925,.953].map(t=>fold(t).map(([u,v,d])=>[u,v,d+.002])),{closed:false,range})
    for(let i=0;i<10;i++)f.cyl(x+k*(.03+i*(w+.04)/20),top,z,.018,.018,.014,show(brass.tint),8,pi/2)
  }
}

export function gasPendant(f,x,z,ceiling,centre,{burner=0,enclosure='opal'}={}){
  const pole=centre+.185
  f.cyl(x,(ceiling+pole)/2,z,.015,.015,ceiling-pole,show(brass.tint),10)
  const turn=outline=>revolve(f,bright,outline,{x,z,steps:16,range,caps:true})
  turn([[ceiling-.073,.02],[ceiling-.04,.047],[ceiling-.02,.096],[ceiling,.099]])
  turn([[centre+.126,.091],[centre+.154,.092],[centre+.161,.059],[centre+.19,.033],
    [centre+.238,.028],[centre+.247,.041],[centre+.268,.019]])
  f.ball(x,centre,z,.17,.16,.17,{gas:'#ffeac4',burner:lampOptics(burner,enclosure)})
  turn([[centre-.193,.014],[centre-.151,.06],[centre-.147,.065]])
}

// Slender loop pulled from rim to belly, blue line inside the lip,
// and the unglazed foot touching the raised centre of the saucer.
function cup(f,x,y,z){
  const p=placed(f,x,z,0,y)
  const turn=(c,shape)=>revolve(p,c,shape,{steps:20,range,caps:true})
  turn(china,[[0,.03],[.004,.031],[.009,.066],[.018,.082],[.021,.081],[.01,.034]])
  turn(china,[[.01,.025],[.018,.025],[.03,.038],[.064,.05],[.077,.051],[.078,.047],[.046,.04],[.022,.023]])
  turn(new Color('#335873'),[[.067,.051],[.071,.052]])
  turn(new Color('#6c391b'),[[.063,.045],[.066,.045]])
  sweep(p,china,[[.046,.067,0],[.062,.072,0],[.077,.063,0],[.075,.044,0],[.061,.038,0],[.039,.032,0]],
    samples(8,t=>[.005*Math.sin(t*2*pi),.005*Math.cos(t*2*pi)],true),{up:[0,0,1],closed:true,range})
}

export function teaTable(f,x,z,angle,setting){
  const table=face(f,x,z,angle),h=.766
  for(let i=0;i<3;i++){
    const leg=face(table,0,0,i*pi*2/3)
    sweep(leg,brown,[[0,.23,.018],[0,.19,.105],[0,.094,.163],[0,.051,.282],[0,.056,.354]],
      [[-.028,-.02],[.028,-.02],[.028,.011],[.019,.023],[-.019,.023],[-.028,.011]],{closed:true,caps:true,range})
    leg.ball(0,.033,.348,.042,.034,.044,show('#523328'))
  }
  revolve(table,brown,[[.103,.049],[.185,.08],[.234,.078],[.251,.092],[.278,.091],[.291,.051],
    [.424,.039],[.499,.057],[.563,.096],[.594,.093],[.618,.059],[.706,.072],[.718,.304],
    [.732,.446],[.742,.463],[.758,.461],[h,.446]],{steps:32,range,caps:true})
  for(const k of sides){
    const p=face(table,.65*k,k===1?.036:0,-k*pi/2+.08)
    chair(face(p,0,-.36),0,0,setting,'hotel')
    if(k===1||setting%2===0)cup(face(table,0,0,k===1?0:pi),.286,h,.063)
  }
  if(setting===1){
    const book=face(table,-.132,.031,-.15)
    book.box(0,h+.017,0,.189,.034,.259,show('#ead1a0'))
    for(const v of [.002,.035])book.box(0,h+v,0,.196,.005,.268,show('#692920'))
    tradePrint(book,'book',0,h+.039,0,.187,.26,1,{pitch:-pi/2})
  }else{
    const pot=placed(table,0,-.086,0,h)
    revolve(pot,china,[[0,.064],[.012,.067],[.041,.103],[.087,.111],[.146,.093],[.164,.063],
      [.171,.066],[.185,.08],[.192,.063],[.201,.017],[.216,.026],[.23,.013]],{range,steps:24,caps:true})
    for(const k of sides){
      const path=k===1?[[.064,.158],[.121,.183],[.151,.16],[.164,.101],[.134,.055],[.093,.051]]:
        [[-.083,.055],[-.137,.085],[-.155,.14],[-.189,.177],[-.221,.183]]
      sweep(pot,china,path.map(([x,y])=>[x,y,0]),samples(10,t=>[.012*Math.cos(t*2*pi),.012*Math.sin(t*2*pi)],true),
        {up:[0,0,1],closed:true,range,scale:t=>k===1?1:2.64-1.6*t})
    }
  }
}

export function writingDesk(f,x,z,angle){
  const p=face(f,x,z,angle),h=.778
  for(const k of sides){
    for(const j of sides){
      const u=.708*k,d=.313*j
      revolve(p,brown,[[0,.032],[.03,.039],[.06,.033],[.172,.024],[.526,.041],[.571,.05],[.696,.046]],
        {x:u,z:d,range,steps:12,caps:true})
    }
    p.box(k*.368,.663,0,.722,.135,.713,walnut)
    p.box(k*.368,.661,.355,.688,.105,.029,walnut)
    for(const j of sides)p.ball(k*.368+.192*j,.661,.386,.023,.023,.022,show(brass.tint))
  }
  p.box(0,h-.025,0,1.577,.05,.807,walnut)
  p.box(0,h+.003,0,1.379,.006,.649,show('#2c4c3b'))
  const leaf=face(p,-.08,.044,.12)
  leaf.box(0,h+.021,0,.522,.032,.32,show('#652428'))
  for(const k of sides){
    leaf.box(.126*k,h+.048,0,.241,.026,.307,show('#fbebc3'))
    tradePrint(leaf,'ledger',.126*k,h+.063,0,.239,.297,k>0?1:0,{pitch:-pi/2})
  }
  p.box(-.497,h+.018,.111,.214,.024,.157,show('#f5e4c2'))
  tradePrint(p,'card',-.497,h+.031,.111,.211,.15,0,{pitch:-pi/2})
  p.box(.464,h+.019,.043,.291,.027,.157,walnut)
  for(const k of sides){
    p.cyl(.464+k*.073,h+.074,.043,.041,.052,.086,show('#263838'),8)
    p.cyl(.464+k*.073,h+.123,.043,.038,.034,.018,show(brass.tint),12)
  }
  p.beam(.22,h+.017,.237,.546,h+.017,.303,.013,show('#e5c890'))
  chair(face(p,.076,.981,pi-.23),0,0,1,'oak')
}
