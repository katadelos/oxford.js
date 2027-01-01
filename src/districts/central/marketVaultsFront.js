// No period photograph identified for the ground floor. Keep the right
// entry, projecting board and green from the earlier High Street drawing.
// Compare the tall glazed lights and low guards of the Bear (POX0101962,
// 1901). The privacy lines, the hopper irons and the colour of the slips
// are choices here. Do not use the modern shop to date the lower work.
import {face,pi,sides} from '../../architecture/range.js'
import {retain} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {halfCurtain} from '../../architecture/sittingRoom.js'
import {gasLantern} from '../../architecture/lampStandards.js'
import {brass,old,nut,black,frame,edge,pipe} from '../north/lambCabinet.js'
import {rise,entry,doorWidth} from '../../survey/marketVaults.js'

const bottle=material('paint','#214339'),tea=material('paint','#42604b')
const blackTea=material('paint','#122820'),putty=material('paint','#d2ba88')
const gilt='#ffe29a',etch=material('paint','#dfdecc')
const slate=material('slate','#595451'),lead=material('lead','#626260')
const centre=-.851,width=3.002,sill=.712,head=3.037,rail=2.388

// The flat of the screw head sits just above the applied plate.
function screw(p,x,y,z){
  p.cyl(x,y,z,.006,.006,.003,old,10,0,pi/2)
  p.box(x,y,z+.0017,.008,.0016,.001,black,0,.41)
}

// On each hopper the leading turns into narrow borders. The lever
// slides behind a perforated stay fixed to the inner cheek of the jamb.
function hopper(f,x,w){
  const y=(head+rail)/2,h=head-rail
  const p=retain(face(f,x,0),'vaults-hopper')
  frame(p,0,y,.006,w-.061,h-.057,bottle,.033)
  frame(p,0,y,.007,w-.085,h-.079,putty,.009)
  frame(p,0,y,-.129,w-.092,h-.091,nut,.024)
  const a=w/2-.081,b=h/2-.076
  for(const k of sides){
    p.box(0,y+k*b,-.08,2*a,.012,.014,lead)
    p.box(k*a,y,-.08,.012,b*2,.014,lead)
    for(const j of sides)p.beam(k*a,y,-.08,0,y+b*j,-.08,.011,lead)
    p.box(k*(w/2-.045),y-.106,-.148,.024,.172,.017,old)
    p.beam(k*(w/2-.045),y-.163,-.161,k*(w/2-.045),y-.056,-.235,.016,brass)
    p.beam(k*(w/2-.044),y-.056,-.235,k*(w/2-.044),y+.061,-.175,.013,old)
    p.cyl(k*(w/2-.044),y-.056,-.235,.013,.013,.026,brass,10,pi/2)
  }
  for(const [r,c,z] of [[.068,lead,-.08],[.055,material('tile','#b27032'),-.08]]){
    p.cyl(0,y,z,r,r,r>.06?.016:.019,c,20,0,pi/2)
  }
  p.box(0,y,-.069,.049,.049,.004,putty,0,pi/4)
}

// Double-sided reflections at the same glazing plane. The room sees
// the linen below eye level and the underside of the brass handrail.
function glass(f,x,y,w,h){
  for(const k of sides)clearPane(face(f,x,-.088+k*.13,k<0?pi:0),0,y,w,h)
}

function window(f){
  const h=head-sill
  f.opening({id:'public-bar',kind:'fixed',x:centre,y:(sill+head)/2,width,height:h,
    lights:3,rows:2,trim:bottle},()=>{
    const p=face(f,centre,0),w=width/3,y=(sill+rail)/2
    glass(p,0,(sill+head)/2,width,h)
    for(const u of [-1.5,-.5,.5,1.5]){
      const a=u*w
      p.box(a,(sill+head)/2,-.068,.073,h,.225,bottle)
      p.box(a,(sill+head)/2,-.245,.091,h+.064,.149,nut)
      p.box(a,y,.061,.083,rail-sill,.056,tea)
      for(const k of sides)p.cyl(a+k*.031,y,.089,.007,.007,rail-sill,blackTea,10)
      for(const v of [sill+.091,rail-.09]){
        p.box(a,v,.075,.096,.087,.076,bottle)
        for(const k of sides)p.box(a,v+.038*k,.082,.101,.008,.079,old)
      }
    }
    for(const v of [sill,rail,head]){
      p.box(0,v,-.04,width+.075,.089,.215,bottle)
      p.box(0,v,-.234,width+.117,.094,.185,nut)
      edge(p,0,v-.016,.065,width+.11,tea)
    }
    for(const i of [-1,0,1]){
      const x=i*w
      hopper(p,x,w)
      const light=retain(face(p,x,0),'vaults-plate')
      frame(light,0,y,-.076,w-.099,rail-sill-.112,putty,.013)
      frame(light,0,y,-.135,w-.121,rail-sill-.122,nut,.019)
      // Acid lines stop short of the corners. The little quadrants
      // join them without a backing plane across the view.
      const a=w/2-.119,b=(rail-sill)/2-.129
      for(const k of sides){
        light.box(k*a,y,-.082,.004,b*2-.146,.003,etch)
        light.box(0,y+k*b,-.082,a*2-.146,.004,.003,etch)
        for(const j of sides){
          const curve=Array.from({length:10},(_,n)=>{
            const t=n*pi/18
            return [k*(a-.073*Math.cos(t)),y+j*(b-.073*Math.sin(t)),-.082]
          })
          pipe(light,curve,.0023,etch,[0,0,1])
          light.box(k*(a-.025),y+j*(b-.025),-.082,.024,.024,.003,etch,0,pi/4)
        }
      }
      halfCurtain(face(p,x,-.086),0,sill+.054,w-.112,.487)
    }
    // The nosing clears the leaf below. Stop the throat 34 mm short
    // of the returns so there is no visible notch in the end grain.
    p.box(0,sill-.057,.052,width+.167,.093,.294,tea,0,0,.093)
    p.box(0,sill-.112,.087,width+.169,.036,.244,bottle)
    p.box(0,sill-.131,.174,width+.101,.004,.009,blackTea)
    p.box(0,sill-.134,.196,width+.17,.011,.025,tea)
    p.box(0,sill-.041,-.276,width+.147,.066,.276,nut)
    p.cyl(0,sill-.049,-.413,.022,.022,width+.177,nut,14,pi/2)
    // A guard against the outer plate, fixed into the mullions.
    for(const v of [.875,1.003]){
      p.cyl(0,v,.192,.011,.011,width+.027,brass,12,pi/2)
      for(const i of [-1.5,-.5,.5,1.5]){
        const u=i*w
        p.box(u,v,.096,.051,.084,.018,old)
        for(const k of sides)screw(p,u,v+.029*k,.106)
        p.cyl(u,v,.146,.009,.009,.087,brass,10,0,pi/2)
        p.ball(u,v,.192,.019,.018,.018,brass)
      }
    }
    p.obstacle(0,.099,width+.129,.203)
  })
}

function jamb(f,x,w){
  const p=retain(face(f,x,0),'vaults-jamb')
  p.box(0,1.61,.047,w,3.22,.146,bottle)
  p.box(0,.247,.102,w+.033,.494,.218,blackTea)
  p.box(0,.097,.117,w+.058,.194,.24,slate)
  frame(p,0,.352,.212,w-.059,.202,bottle,.021)
  for(const [y,h,d] of [[.504,.036,.202],[.547,.038,.167],[2.707,.023,.146],
    [2.762,.079,.162],[2.835,.059,.205],[2.886,.021,.226],[3.014,.234,.189]]){
    p.box(0,y,d/2,w+.029,h,d,bottle)
    p.box(0,y+h/2,d-.006,w+.028,.006,.012,old)
  }
  for(const k of [-2,-1,0,1,2]){
    p.cyl(k*w*.151,1.636,.123,.009,.009,2.003,tea,12)
    for(const v of [.633,2.64])p.ball(k*w*.151,v,.123,.009,.01,.009,tea)
  }
  for(const k of sides){
    const u=k*(w/2-.013)
    p.box(u,1.636,.126,.015,2.134,.031,blackTea)
    p.box(u,1.636,.141,.005,2.122,.005,tea)
  }
  p.obstacle(0,.119,w+.058,.238)
}

function entrance(f){
  f.door({id:'entrance',kind:'clear',walkThrough:'right',width:doorWidth,height:rail-rise,
    x:entry,sill:rise,trim:bottle.tint,paint:bottle.tint})
  f.opening({id:'door-light',kind:'fixed',x:entry,y:(head+rail)/2,
    width:doorWidth,height:head-rail,lights:2,rows:1,trim:bottle},()=>{
    glass(f,entry,(head+rail)/2,doorWidth,head-rail)
    for(const k of sides)hopper(f,entry+k*doorWidth/4,doorWidth/2)
    f.box(entry,(head+rail)/2,-.061,.054,head-rail,.148,bottle)
  })
  f.box(entry,rail,-.112,doorWidth+.07,.105,.412,bottle)
  f.box(entry,rail,.105,doorWidth+.07,.061,.084,tea)
  f.box(entry,rail+.026,.15,doorWidth+.071,.007,.006,brass)
  for(const k of sides){
    f.box(entry+k*(doorWidth/2+.036),1.274,-.268,.072,2.226,.122,nut)
    f.box(entry+k*(doorWidth/2+.072),1.274,-.338,.106,2.286,.026,nut)
  }
  f.box(entry,2.424,-.337,doorWidth+.253,.094,.033,nut)
  f.box(entry,rise+.003,.196,doorWidth,.006,.094,old)
  for(let j=-5;j<=5;j++)f.cyl(entry+j*.11,rise+.007,.196,.005,.005,.003,black,8)
  for(const z of [.164,.174,.214,.224])f.box(entry,rise+.007,z,doorWidth,.002,.003,brass)
}

function projectingSign(f){
  const p=face(f,-2.473,0),x=1.068
  p.box(0,4.067,.041,.131,.794,.091,black)
  for(const v of [3.736,4.387])p.cyl(0,v,.096,.027,.027,.024,old,8,0,pi/2)
  p.box(0,3.929,.849,.042,.046,1.601,black)
  p.beam(0,4.363,.073,0,3.931,1.438,.033,black)
  for(const v of [.589,1.559]){
    p.box(0,3.808,v,.022,.234,.029,black)
    p.cyl(0,3.938,v,.042,.042,.066,black,12,pi/2)
    p.cyl(0,3.938,v,.02,.02,.079,brass,12,pi/2)
  }
  p.ball(0,3.929,1.668,.051,.051,.051,old)
  p.box(0,3.351,x,.089,.711,1.173,bottle)
  for(const k of sides){
    const q=face(p,k*.046,x,k*pi/2)
    frame(q,0,3.351,0,1.096,.642,tea,.027)
    frame(q,0,3.351,.002,1.051,.597,old,.008)
    for(const [label,y] of [['MARKET',3.477],['VAULTS',3.226]])
      q.sign(label,0,y,.003,.944,.205,bottle.tint,gilt)
  }
}

export function marketVaultsFront(f,shop){
  const w=f.w
  window(f)
  entrance(f)
  f.box(centre,.335,.044,width+.186,.67,.137,bottle)
  for(let i=-1;i<=1;i++){
    const x=centre+i*width/3
    frame(f,x,.361,.114,.867,.307,tea,.029)
    frame(f,x,.361,.115,.835,.276,blackTea,.009)
    f.box(x,.361,.126,.807,.248,.027,bottle)
  }
  f.box(centre,.092,.067,width+.156,.184,.185,slate)
  for(const [x,span] of [[-2.494,.238],[.771,.181],[2.383,.382]])jamb(f,x,span)
  f.box(0,3.486,.082,w,.895,.202,bottle)
  f.sign(shop.name,0,3.497,.188,w-.338,.473,shop.tint,gilt,0,{font:'roman'})
  frame(f,0,3.493,.19,w-.243,.634,tea,.032)
  frame(f,0,3.493,.191,w-.294,.583,brass,.008)
  for(const [y,h,d,c] of [[3.064,.067,.236,tea],[3.122,.048,.21,blackTea],
    [3.881,.048,.227,blackTea],[3.944,.082,.318,tea],[4.012,.05,.397,bottle],
    [4.062,.039,.445,lead]])f.box(0,y,d/2,w,h,d,c)
  for(let i=-6;i<=6;i++){
    f.box(i*.395,4.088,.211,.389,.017,.476,lead,0,0,.081)
    f.box(i*.395,4.058,.449,.389,.041,.008,lead)
  }
  projectingSign(f)
  const lamp=face(f,2.377,0)
  lamp.box(0,2.399,.164,.135,.353,.098,black)
  lamp.beam(0,2.249,.197,0,2.515,.601,.043,black)
  lamp.box(0,2.512,.472,.057,.048,.576,black)
  gasLantern(face(lamp,0,.685,pi/4),{y:2.897,h:.361,r:.213,base:.143,tint:'#ffde9e'})
}
