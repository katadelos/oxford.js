// POX0103629, High Street, 1899, identifies the two booksellers and the
// lending library. Formats, bindings and show cards are an interpretation.
// Sizes are the outside of the boards, including their square over the
// leaves. The round is proud of the board joint, even on a flat pile.
import {Color} from 'three'
import {mouldings,patch} from './nearby.js'
import {face,oak,sides,pi} from './range.js'

const bindings=['#733325','#334d48','#563025','#b18450','#3a4258','#753e44','#556045','#412e27']
const leaf=new Color('#d4be90'),gold=new Color('#dcb565'),ink=new Color('#433126')
const label=new Color('#57231c'),paper=new Color('#f1dfb9')
const show=ornament=>({ornament})
const formats=[[.024,.187,.124],[.032,.214,.142],[.045,.244,.166],[.037,.281,.18],[.054,.31,.211]]

function binding(f,x,y,z,n,format,flat=false){
  const [w,h,d]=formats[format],r=w/2,board=.003
  const cloth=new Color(bindings[n%bindings.length])
  const draw=mouldings(f,95),skin=patch(f,95)
  const point=flat?(u,v,t)=>[x+v-h/2,y+r-u,z+t]:(u,v,t)=>[x+u,y+v,z+t]
  const block=(u,v,t,a,b,c,tint)=>
    f.box(...point(u,v,t),flat?b:a,flat?a:b,c,show(tint))
  block(0,h/2,.003-d/2,w-2*board,h-.007,d-.014,leaf)
  for(const k of sides)block(k*(r-board/2),h/2,-d/2,board,h,d,cloth)
  const arc=(v,t,a=1)=>[-1,-.67,0,.67,1].map(s=>point(r*s*a,v,t+r*.47*(1-(s*a)**2)))
  const foot=arc(0,0),head=arc(h,0)
  skin(cloth,[foot,head])
  for(const edge of [foot,head]){
    draw(cloth,edge[0],edge[1],edge[2])
    draw(cloth,edge[0],edge[2],edge[3],edge[4])
  }
  function tool(v,height,c,t=.001,a=.93){
    skin(c,[arc(h*v,t,a),arc(h*v+height,t,a)])
  }
  // Gilt rules pressed across the round, a morocco lettering piece on
  // some volumes, and a much quieter blind fillet on the cloth editions.
  if(n%4===0){
    tool(.68,h*.15,label)
    for(const v of [.69,.79])tool(v,.002,gold,.0018,.8)
    tool(.74,.003,gold,.002,.51)
  }else{
    tool(.72,.004,n%2?gold:leaf,.001,.65)
    tool(.69,.002,n%2?gold:leaf,.001,.4)
  }
  if(n%3!==2)for(const t of format>1?[.065,.195,.55,.88,.93]:[.08,.89])
    tool(t,.0025,n%3?gold:ink)
  return flat?w:h
}

// Bent card stands on its two lower edges. The marks only describe
// the ruled border and dark strokes, without assigning titles or prices.
export function showCard(f,x,y,z){
  const draw=mouldings(f,95)
  const p=(u,v)=>[x+u,y+v,z-v*.28]
  draw(paper,p(-.051,0),p(.051,0),p(.051,.066),p(-.051,.066))
  draw(leaf,p(-.051,.066),p(.051,.066),[x+.051,y,z-.048],[x-.051,y,z-.048])
  for(const [v,w] of [[.012,.087],[.027,.038],[.037,.055],[.052,.087]]){
    const line=(u,t)=>[x+u,y+t,z-t*.28+.001]
    draw(ink,line(-w/2,v),line(w/2,v),line(w/2,v+.002),line(-w/2,v+.002))
  }
}

function pile(f,x,y,z,n){
  const count=3+n%4
  for(let j=0;j<count;j++){
    const size=Math.max(1,3-Math.floor(j/2))
    y+=binding(f,x+(j%2)*.008,y,z-.004*(j%3),n+j,size,true)
  }
}

function faceOut(f,x,y,z,n){
  // One board facing the street on an easel with a lip and a back stay.
  const wood=show(oak),foil=show(gold),dark=show(bindings[n%bindings.length])
  for(const k of sides){
    f.beam(x+k*.061,y+.013,z,x+k*.061,y+.253,z-.045,.014,wood)
    f.beam(x+k*.061,y+.212,z-.038,x+k*.061,y,z-.15,.014,wood)
  }
  f.box(x,y+.012,z+.014,.221,.024,.08,wood)
  f.box(x,y+.029,z+.049,.221,.019,.01,wood)
  const a=-.14
  const panel=(u,v,w,h,d,c,t)=>f.box(x+u,y+.024+v*Math.cos(a)-t*Math.sin(a),
    z+v*Math.sin(a)+t*Math.cos(a),w,h,d,c,0,0,a)
  for(const t of [.003,.036])panel(0,.154,.212,.308,.006,dark,t)
  panel(0,.154,.204,.298,.027,show(leaf),.0195)
  for(const k of sides){
    panel(k*.092,.154,.003,.28,.002,foil,.04)
    panel(0,.154+k*.14,.186,.003,.002,foil,.04)
  }
  panel(-.095,.154,.022,.308,.005,show(label),.04)
  for(const [v,w] of [[.24,.124],[.222,.081],[.059,.043]])panel(.007,v,w,.005,.002,foil,.04)
  const draw=mouldings(f,95),p=(u,v)=>[x+u,y+.024+v*Math.cos(a)-.041*Math.sin(a),z+v*Math.sin(a)+.041*Math.cos(a)]
  draw(gold,p(-.015,.144),p(.007,.118),p(.029,.144),p(.007,.17))
}

// The narrower passage shelves have only one rank, with no room for
// the stepped back row or bulky folios.
export function books(f,x,y,n,shallow=false){
  if(shallow){
    if(n%4===0){
      let top=y
      for(let j=0;j<6;j++)top+=binding(f,x-.096,top,.081-.005*(j%2),n+j,j>3?1:2,true)
      for(let j=0;j<4;j++)binding(f,x+.056+j*.047,y,.069,n+j,2)
    }else for(let j=-5;j<=5;j++)binding(f,x+j*.039,y,.069,n+j+5,(n+j+5)%4===0?0:1)
    return
  }
  const layout=[0,1,2,3,5,0,4,5,3,0,2,1,5,2,0,4,5][n%17]
  if(layout===1||layout===4){
    faceOut(face(f,x-.086,.363,layout===1?.19:-.12),0,y,0,n)
    for(let j=0;j<4;j++)binding(f,x+.068+j*.044,y,.477,n+j+1,j%2?1:3)
    showCard(f,x-.058,y,.542)
    return
  }
  const ledge=layout===2||layout===3
  let level=y
  if(ledge){
    f.box(x,y+.068,.252,.457,.136,.201,show('#705038'))
    level+=.136
  }
  const sizes=ledge?[3,3,3,1,1,2,2,2,2,2,2]:[4,4,3,2,2,1,0,0,1,1,1,2]
  const span=sizes.reduce((l,k)=>l+formats[k][0]+.001,0)
  let left=x-span/2
  for(const [j,k] of sizes.entries()){
    const w=formats[k][0],set=j<3?n:j<6?n+2:n+j
    binding(f,left+w/2,level,ledge?.342:.421+.021*(k%2),set,k)
    left+=w+.001
  }
  if(ledge)pile(f,x+(layout===2?.059:-.051),y,.548,n)
  else if(layout===0)showCard(f,x+.093,y,.533)
}

export function stationery(f,x,y,n){
  const base=show('#77503a'),blue=show('#405058')
  if(n%2===0){
    pile(f,x,y,.424,n)
    showCard(f,x-.09,y,.535)
    return
  }
  // Correspondence rack. Each sloping packet rests against its divider.
  f.box(x,y+.012,.322,.395,.024,.263,base)
  for(let j=0;j<3;j++){
    const z=.217+.078*j,h=.244-.047*j
    f.box(x,y+.024+h/2,z,.366,h,.013,base)
    for(const k of sides){
      f.box(x+.089*k,y+.029+h/2,z+.031,.169,h+.017,.047,show(k>0?paper:leaf))
      f.box(x+.089*k,y+.029+h/2,z+.031,.018,h+.019,.049,blue)
    }
  }
  f.box(x,y+.054,.448,.385,.064,.02,base)
  showCard(f,x,y,.527)
}

// Small mounted views in a printer's window. Cut the horizon, bridge
// openings, tower and trees into the paper, without copying a print.
export function prints(f,x,y,n){
  const view=n%5,landscape=view===1||view===4
  const w=landscape?.442:view===2?.276:.344,h=landscape?.321:view===2?.435:.47
  const frame=show(n%3?oak:'#47352d'),foil=show(gold)
  const z=n%2?.314:.389
  f.box(x,y+h/2,z,w,h,.029,frame)
  for(const k of sides){
    f.box(x+k*(w/2-.012),y+h/2,z+.019,.012,h-.012,.015,foil)
    f.box(x,y+h/2+k*(h/2-.012),z+.019,w-.012,.012,.015,foil)
    f.beam(x+.093*k,y+h*.65,z-.013,x+.093*k,y,z-.148,.017,frame)
  }
  f.box(x,y+h/2,z+.016,w-.037,h-.037,.005,show(paper))
  const draw=mouldings(f,95),point=(a,b,d)=>[x+(a-.5)*(w-.098),y+h*.52+(b-.5)*(h-.126),z+.02+d*.00065]
  const colour=new Color(n%2?'#51584c':'#594534'),water=new Color(n%2?'#8b9896':'#c9b293')
  const sky=new Color(n%2?'#adb9b7':'#dbccae')
  const rect=(a,b,u,v,d,c)=>draw(c,point(a,b,d),point(u,b,d),point(u,v,d),point(a,v,d))
  rect(0,0,1,1,0,sky)
  const horizon=t=>.4+.055*Math.sin(t*14+view)+.036*Math.cos(t*18)
  for(let j=0;j<16;j++){
    const a=j/16,b=(j+1)/16
    draw(colour,point(a,.18,1),point(b,.18,1),point(b,horizon(b),1),point(a,horizon(a),1))
  }
  rect(0,0,1,.291,2,water)
  if(landscape){
    // Bridge and reflected soffits. A break between the ripples reads
    // from the pavement under an awning.
    rect(0,.241,1,.38,3,colour)
    for(let j=0;j<3;j++){
      const a=.165+.33*j
      for(let i=0;i<8;i++){
        const arch=t=>point(a+.135*Math.cos(pi*t),.245+.088*Math.sin(pi*t),4)
        draw(water,point(a,.224,4),arch(i/8),arch((i+1)/8))
      }
      rect(a-.043,.054+.043*j,a+.119,.062+.043*j,5,leaf)
    }
  }else{
    const u=view===2?.65:.387
    rect(u-.102,.356,u+.102,.681,2,colour)
    rect(u-.116,.669,u+.116,.69,2,colour)
    if(view===0)draw(colour,point(u-.096,.69,2),point(u+.096,.69,2),point(u,.952,2))
    else for(const j of [-1,0,1])rect(u+.087*j-.014,.683,u+.087*j+.014,.727,3,colour)
    for(const j of [-1,1])rect(u+.046*j-.014,.562,u+.046*j+.014,.641,4,sky)
  }
  for(const j of [0,1]){
    const a=view===2?.145+j*.069:.809+j*.101,b=.53+.119*j
    rect(a-.012,.251,a+.012,b,5,ink)
    for(let i=0;i<12;i++){
      const p=t=>point(a+.068*Math.sin(2*pi*t),b+.125*Math.cos(2*pi*t),6)
      draw(ink,point(a,b,6),p(i/12),p((i+1)/12))
    }
  }
  if(view===2)showCard(f,x+.056,y,.539)
}
