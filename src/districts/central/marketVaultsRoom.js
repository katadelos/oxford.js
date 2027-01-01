// Conjectural ground floor before the photographic shop. The long
// public room borrows light through the screen. The private stair and
// service rooms beyond the fireplace are closed to the visitor.
import {placed} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {doorway} from '../../architecture/door.js'
import {panel} from '../../architecture/craft/oak.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {tradePrint} from '../../architecture/tradePrint.js'
import {umbrellas} from '../../architecture/drapery.js'
import {aleGlass,whisky} from '../../architecture/barStock.js'
import {tankard} from '../../architecture/innFittings.js'
import {picture,gasPendant} from '../../architecture/sittingRoom.js'
import {half,entry,eastWall,skew} from '../../survey/marketVaults.js'
import {brass,black,elm,nut,ebony,old,pipe,turned,frame,edge} from '../north/lambCabinet.js'
import {hearth} from './wheatsheafBar.js'

const deal=material('wood','#94673e'),walnut=material('wood','#5b3827')
const green=material('paint','#365448'),cream=material('paint','#eedfb9')
const ochre=material('paint','#ba944d'),bone=material('paint','#f8e8c7')
const west=half-.22,stretch=Math.hypot(1,skew)
const east=d=>eastWall(d)+.22*stretch

function floor(f,back){
  const tones=['#926843','#a47a53','#9e724c','#9d744f'].map(c=>material('floorboard',c))
  const step=(back-.32)/69
  for(let i=0;i<69;i++){
    const d=.32+(i+.5)*step
    for(let a=east(d)-.013,j=0;a<west-.001;j++){
      const b=Math.min(west,a+(j?3.02:1.536+(i%5)*.421))
      f.box((a+b)/2,-.011,-d,b-a-.002,.022,step-.002,tones[(3*i+j)%4])
      for(const u of [a+.023,b-.023])for(const k of sides)
        f.cyl(u,0,-d+k*.049,.0025,.0025,.001,black,6)
      a=b
    }
  }
  const p=face(f,entry,-.32)
  const tiles=['#503831','#b4593d','#e0b97d','#323c38'].map(c=>material('tile',c))
  p.box(0,.001,-.84,1.527,.003,1.679,ebony)
  for(let i=0;i<10;i++)for(let j=0;j<11;j++){
    const x=(i-4.5)*.1524,z=-(j+.5)*.1524,b=Math.min(i,j,9-i,10-j)
    p.box(x,.004,z,.15,.006,.15,tiles[b===0?0:b===1?2:(i+j)%2?1:3])
    if(b===1)p.box(x,.007,z,.079,.001,.079,tiles[0],0,pi/4)
  }
}

// The picture rail and the bevel under the cap die into the back of
// the servery. Shorten each board and its top rail together at the skew.
function lining(p,w,h){
  const n=Math.round(w/.511)
  for(let j=0;j<n;j++){
    const x=w*((j+.5)/n-.5)
    panel(placed(p,x,.03,0,.093),{width:w/n-.003,height:.833,colour:walnut})
  }
  p.box(0,.07,.038,w,.14,.084,ebony)
  p.box(0,.936,.051,w,.098,.1,walnut)
  edge(p,0,.913,.096,w,elm)
  p.box(0,.996,.071,w,.035,.143,nut)
  p.box(0,2.622,.018,w,.082,.042,walnut)
  edge(p,0,2.602,.04,w,deal)
  p.box(0,h-.154,.026,w,.308,.055,green)
  p.box(0,h-.297,.061,w,.012,.017,ochre)
  for(const [dy,t,z] of [[.027,.054,.163],[.079,.055,.112],[.119,.024,.083]])
    p.box(0,h-dy,z/2,w,t,z,cream)
  for(let i=0;i<n*2;i++){
    const x=w*((i+.5)/(2*n)-.5)
    p.box(x,h-.211,.056,.052,.052,.005,ochre,0,pi/4)
    p.box(x,h-.211,.06,.025,.025,.006,green,0,pi/4)
  }
}

function hooks(p){
  p.box(0,1.788,.038,1.22,.14,.074,walnut)
  p.box(0,2.028,.162,1.247,.037,.341,nut)
  edge(p,0,1.992,.307,1.256,deal)
  for(const k of sides)p.beam(k*.48,1.844,.057,k*.48,2.017,.299,.032,walnut)
  for(let i=-2;i<=2;i++){
    const q=face(p,i*.241,0)
    q.box(0,1.785,.084,.061,.092,.021,old)
    for(const k of sides)q.cyl(k*.018,1.785,.097,.006,.006,.008,black,10,0,pi/2)
    for(const path of [[[0,1.785,.091],[0,1.798,.146],[0,1.898,.199]],
      [[0,1.759,.085],[0,1.718,.128],[0,1.729,.169],[0,1.747,.178]]]){
      pipe(q,path,.009,brass,[1,0,0])
      q.ball(...path.at(-1),.017,.017,.017,old)
    }
  }
  // A bowler placed crown up on the shelf above the sticks.
  const a=face(p,.144,.174,-.39)
  a.ball(0,2.056,0,.172,.013,.147,black)
  a.ball(0,2.098,0,.115,.107,.094,black)
  a.cyl(0,2.083,0,.113,.112,.031,ebony,24)
  umbrellas(face(p,.214,-.055),0,0,1)
  p.obstacle(.214,.251,.511,.491)
}

// A few of the hotel's room keys on a board by the end of the bar.
// Hold the bows clear of the sunk field on crooks. The warded bits
// face out at the foot, clear of the hanging brass tags.
function keys(p){
  p.box(0,1.683,.037,.629,.691,.074,walnut)
  p.box(0,1.683,.079,.563,.614,.012,green)
  frame(p,0,1.683,.084,.525,.568,nut,.028)
  frame(p,0,1.683,.085,.506,.549,old,.006)
  p.box(0,2.036,.07,.681,.042,.146,nut)
  edge(p,0,2.005,.123,.673,elm)
  for(const y of [1.608,1.871])for(let j=-1;j<=1;j++){
    const q=face(p,j*.161,0)
    q.cyl(0,y,.092,.021,.021,.019,old,14,0,pi/2)
    pipe(q,[[0,y,.094],[0,y-.009,.121],[0,y-.006,.149],[0,y+.014,.155]],
      .005,brass,[1,0,0])
    if(j===(y>1.7?-1:1))continue
    const key=face(q,0,.132,j*.22)
    const bow=Array.from({length:21},(_,i)=>{
      const a=i*pi/10
      return [.026*Math.sin(a),y-.039+.026*Math.cos(a),0]
    })
    pipe(key,bow,.004,brass,[0,0,1])
    key.cyl(0,y-.117,0,.006,.006,.11,brass,12)
    for(const t of [.076,.134])key.cyl(0,y-t,0,.009,.009,.006,old,12)
    for(const t of [.145,.156,.166])key.box(t===.156?.006:.011,y-t,0,
      t===.156?.012:.023,.008,.007,brass)
    q.cyl(-.026,y-.084,.116,.023,.023,.004,old,12,0,pi/2)
    q.beam(0,y-.012,.114,-.026,y-.065,.116,.004,old)
  }
}

function frontLining(f,height){
  const p=face(f,0,-.32,pi)
  for(const i of [-1,0,1]){
    panel(placed(p,.851+i,.025,0,.055),{width:.996,height:.397,colour:walnut})
  }
  p.box(.851,.054,.029,3.06,.108,.071,ebony)
  p.box(.851,.459,.041,3.077,.067,.092,nut)
  p.box(0,3.049,.013,4.778,.088,.038,walnut)
  edge(p,0,3.016,.035,4.79,elm)
  for(const [y,d] of [[height-.026,.158],[height-.075,.108],[height-.121,.069]])
    p.box(0,y,d/2,4.781,.05,d,cream)
}

function screen(f,h){
  const left=-.013,w=west-left,x=(west+left)/2,z=-7.66
  const p=face(f,x,z)
  p.obstacle(0,0,w,.142)
  p.box(0,.533,0,w,1.066,.059,ebony)
  for(const k of sides){
    const q=face(p,0,k*.041,k<0?pi:0)
    for(let i=0;i<4;i++)panel(placed(q,w*((i+.5)/4-.5),0,0,.093),
      {width:w/4-.006,height:.922,colour:walnut})
    q.box(0,.071,.015,w,.142,.071,ebony)
    edge(q,0,.991,.041,w,elm)
    clearPane(face(q,0,.091),0,1.986,w,1.84)
    for(let i=0;i<4;i++){
      const a=w*((i+.5)/4-.5)
      frame(q,a,1.746,-.025,w/4-.167,1.134,cream,.006)
      for(const j of sides)for(const l of sides)
        q.beam(a+j*.184,2.637,-.016,a,2.637+l*.183,-.016,.014,brass)
      q.ball(a,2.637,-.012,.04,.04,.014,old)
    }
  }
  for(const y of [1.06,2.427,2.847]){
    p.box(0,y,0,w,.082,.148,walnut)
    for(const k of sides)p.box(0,y+.029,k*.077,w,.009,.015,deal)
  }
  for(let i=0;i<=4;i++)p.box(w*(i/4-.5),1.939,0,.078,1.886,.125,nut)
  p.box(0,(2.887+h)/2,0,w,h-2.887,.127,green)
  const a=east(-z)
  f.box((a+west)/2,h-.186,z,west-a,.372,.197,walnut)
  f.box((a+west)/2,h-.352,z,west-a,.049,.244,nut)
  f.box(left,h/2,z,.128,h,.168,walnut)
  for(const [y,t] of [[.115,.23],[1.055,.128],[2.779,.165],[2.91,.097]]){
    f.box(left,y,z,.18,t,.211,nut)
    f.box(left,y+t/2,z,.194,.019,.224,deal)
  }
  f.beam(left-.391,h-.389,z,left,h-.79,z,.082,nut)
}

// The seat surface is 456 mm above boards, shared with market_vaults.rs.
// Leave the sides open so the two residents can draw in to the table.
function chair(p){
  p.obstacle(0,-.014,.446,.461)
  p.box(0,.424,0,.438,.064,.426,walnut)
  p.box(0,.385,0,.417,.021,.405,nut)
  for(const k of sides){
    const x=k*.177
    for(const j of sides){
      const leg=face(p,x,.164*j)
      turned(leg,0,0,0,nut,[[0,.02],[.019,.029],[.061,.023],[.073,.029],[.084,.022],
        [.209,.018],[.269,.03],[.312,.029],[.322,.021],[.333,.029],[.377,.028]])
      leg.cyl(0,.076,0,.03,.03,.006,elm,12)
    }
    p.cyl(x,.195,0,.012,.012,.338,nut,10,0,pi/2)
    p.beam(x,.432,-.164,x,.942,-.238,.036,walnut)
    p.ball(x,.934,-.238,.026,.036,.026,deal)
  }
  p.cyl(0,.181,0,.014,.014,.359,deal,10,pi/2)
  for(const y of [.661,.763,.883]){
    const z=-.164-.144*(y-.432)
    p.box(0,y,z,.338,.059,.024,nut,0,0,-.144)
    p.box(0,y+.018,z+.014,.337,.006,.006,deal)
  }
}

function draughts(p){
  p.box(0,.009,0,.363,.018,.363,walnut)
  for(let i=0;i<8;i++)for(let j=0;j<8;j++)
    p.box((i-3.5)*.041,.019,(j-3.5)*.041,.041,.003,.041,(i+j)%2?ebony:cream)
  const disc=(x,z,y,c)=>{
    turned(p,x,y,z,c,[[0,.014],[.002,.016],[.005,.015],[.008,.016],[.01,.013]],14)
    p.cyl(x,y+.01,z,.008,.008,.001,c===bone?cream:walnut,14)
  }
  for(const [c,men,k] of [[bone,[1,5,8,12,19,23,26,30,33],1],
    [ebony,[28,35,40,42,46,51,55,58,60],-1]]){
    for(const i of men)disc((i%8-3.5)*.041,(Math.floor(i/8)-3.5)*.041,.021,c)
    for(let j=0;j<3;j++)disc(.211*k,.047*k,j*.01,c)
  }
}

function table(f,x,z,rear){
  const p=face(f,x,z)
  for(const k of sides)chair(face(p,0,.71*k,k<0?0:pi))
  p.obstacle(0,0,.841,.655)
  turned(p,0,0,0,black,[[0,.138],[.035,.143],[.055,.127],[.107,.06],[.131,.073],
    [.144,.063],[.174,.055],[.462,.044],[.495,.048],[.549,.082],[.609,.078],[.638,.103],[.694,.129]])
  for(const y of [.143,.638])p.cyl(0,y,0,.078,.078,.008,old,20)
  for(let i=0;i<4;i++){
    const q=face(p,0,0,pi/4+i*pi/2)
    q.beam(0,.137,.028,0,.039,.281,.049,black)
    q.cyl(0,.022,.277,.039,.041,.044,black,12)
  }
  p.box(0,.707,0,.791,.052,.601,ebony)
  p.box(0,.749,0,.844,.038,.656,nut)
  for(const k of sides){
    edge(p,0,.694,.306*k,.802,walnut)
    const q=face(p,k*.396,0,k*pi/2)
    edge(q,0,.697,0,.594,walnut)
    p.box(0,.768,.304*k,.802,.002,.005,deal)
    p.box(.397*k,.768,0,.005,.002,.61,deal)
  }
  if(rear){
    draughts(placed(p,0,0,.103,.768))
    tankard(p,-.288,.768,.211,true,-.76)
    aleGlass(p,.283,.768,-.198,.42)
  }else{
    const q=face(p,-.087,.009,.214)
    q.box(0,.773,0,.282,.01,.39,bone)
    tradePrint(q,'paper',0,.779,0,.265,.377,0,{pitch:-pi/2})
    whisky(p,.276,.768,.163)
    aleGlass(p,-.294,.768,-.192,.66)
    p.box(.213,.777,-.181,.106,.018,.158,green,-.273)
    for(const k of sides)p.cyl(.213+k*.023,.79,-.181,.012,.012,.004,brass,16)
  }
}

export function marketVaultsRoom(f,height,back){
  floor(f,back)
  const left=face(f,-half,0,pi/2-Math.atan(skew)),right=face(f,west,0,-pi/2)
  for(const [a,b] of [[.32,7.66],[7.66,back]]){
    const width=(b-a)*stretch
    lining(face(left,(a+b)*stretch/2,.22),width,height)
  }
  for(const [a,b] of [[.32,3.86],[7.15,7.66],[7.66,back]])
    lining(face(right,-(a+b)/2,0),b-a,height)
  for(const [u,n,w] of [[1.951,0,1.027],[4.51,2,1.138],[6.52,1,.94],[9.81,3,1.178]])
    picture(left,u*stretch,1.873,.223,n,w,2.622)
  picture(right,-9.745,1.821,.002,2,.973,2.622)
  hooks(face(right,-2.366,0))
  keys(face(right,-3.424,0))
  frontLining(f,height)
  screen(f,height)
  const end=face(f,0,-back)
  end.box((east(back)+west)/2,height/2,.009,west-east(back),height,.02,cream)
  doorway(end,{x:-.14,width:.874,height:2.127,sill:0,z:.04,paint:walnut.tint,trim:nut.tint})
  hearth(end,1.31,.017,height)
  for(const [x,z] of [[-1.19,-1.94],[1.3,-9.72]]){
    gasPendant(f,x,z,height,2.303)
    table(f,x,z,z< -7.66)
  }
}
