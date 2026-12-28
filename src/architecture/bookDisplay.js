// POX0103629, High Street, 1899, identifies the two booksellers and the
// lending library. Formats, bindings and show cards are an interpretation.
// Sizes are the outside of the boards, including their square over the
// leaves. The round is proud of the board joint, even on a flat pile.
import {Color} from 'three'
import {mouldings,patch} from './nearby.js'
import {tradePrint} from './tradePrint.js'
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
  if(!flat&&format>=2&&n%3!==1){
    // A lettering piece follows the bow of the spine. Its local radius
    // fits the middle three facets, clear of the adjacent fillets.
    tradePrint(f,'spine',x,y+h*.721,z+r*.47+.0018,w*.75,h*.212,n,{radius:r*1.1})
  }else if(n%4===0){
    tool(.68,h*.15,label)
    for(const v of [.69,.79])tool(v,.002,gold,.0018,.8)
    tool(.74,.003,gold,.002,.51)
  }else{
    tool(.72,.004,n%2?gold:leaf,.001,.65)
    tool(.69,.002,n%2?gold:leaf,.001,.4)
  }
  if(n%3!==2)for(const t of format>1?[.065,.195,.55,.88,.93]:[.08,.89])
    tool(t,.0025,n%3?gold:ink)
  if(flat||format===4){
    // Section edges only show on the exposed fore-edge and head. Catch
    // a couple of uneven gatherings between the projecting boards.
    for(const q of [-.39,.23]){
      const u=q*(w-2*board)
      draw(leaf.clone().multiplyScalar(.67),point(u,h-.003,-.012),
        point(u+.001,h-.003,-.012),point(u+.001,h-.003,.013-d),point(u,h-.003,.013-d))
    }
  }
  return flat?w:h
}

// Folded tent card. Both feet bear on the counter, even on the
// narrower shelves. Keep the paper face a hair in front of the fold.
export function showCard(f,x,y,z,kind='card',n=0,width=.102){
  const draw=mouldings(f,95),r=width/2,h=.65*width,pitch=-Math.atan(.28)
  const p=(u,v)=>[x+u,y+v,z-v*.28]
  draw(paper,p(-r,0),p(r,0),p(r,h),p(-r,h))
  draw(leaf,p(-r,h),p(r,h),[x+r,y,z-h*.72],[x-r,y,z-h*.72])
  tradePrint(f,kind,x,y+h/2,z-h*.14+.0012,width-.003,h/Math.cos(pitch)-.003,n,{pitch})
}

function pile(f,x,y,z,n){
  const count=3+n%4
  for(let j=0;j<count;j++){
    const size=Math.max(1,3-Math.floor(j/2))
    y+=binding(f,x+(j%2)*.008,y,z-.004*(j%3),n+j,size,true)
  }
}

export function faceOut(f,x,y,z,n){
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
  tradePrint(f,'book',x+.008,y+.024+.154*Math.cos(a)-.041*Math.sin(a),
    z+.154*Math.sin(a)+.041*Math.cos(a),.158,.263,n,{pitch:a})
}

// The narrower passage shelves have only one rank, with no room for
// the stepped back row or bulky folios.
export function books(f,x,y,n,shallow=false){
  if(shallow){
    if(n%5===3){
      faceOut(f,x-.107,y,.052,n)
      for(let j=0;j<4;j++)binding(f,x+.048+j*.043,y,.082,n+j,3)
    }else if(n%4===0){
      let top=y
      for(let j=0;j<6;j++)top+=binding(f,x-.096,top,.081-.005*(j%2),n+j,j>3?1:2,true)
      for(let j=0;j<4;j++)binding(f,x+.056+j*.047,y,.069,n+j,2)
    }else if(n%3===1){
      // A half-dozen octavos support the taller volumes at the end
      // of the run. Close the interval under the shorter spines.
      let u=x-.219
      for(const [j,k] of [1,1,1,1,1,1,2,2,3,3,3].entries()){
        const w=formats[k][0]
        binding(f,u+w/2,y,k===3?.086:.065,n+j,k)
        u+=w+.001
      }
    }else if(n%3===2)rack(f,x,y,.009,n)
    else{
      faceOut(f,x+.143,y,.044,n+1)
      pile(f,x-.127,y,.085,n+1)
    }
    return
  }
  const layout=[0,1,2,3,5,0,4,5,3,0,2,1,5,2,0,4,5][n%17]
  if(layout===1||layout===4){
    faceOut(face(f,x-.086,.363,layout===1?.19:-.12),0,y,0,n)
    for(let j=0;j<4;j++)binding(f,x+.068+j*.044,y,.477,n+j+1,j%2?1:3)
    showCard(f,x-.058,y,.542,'card',n)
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
  else if(layout===0)showCard(f,x+.093,y,.533,'card',n)
}

// Crossed envelopes and tied reams arranged by size.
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
      const u=x+.089*k
      f.box(u,y+.032+h/2,z+.031,.169,h+.016,.047,show(k>0?paper:leaf))
      f.box(u-.063*k,y+.032+h/2,z+.031,.012,h+.019,.049,blue)
      tradePrint(f,'stationery',u+.017*k,y+.049+h/2,z+.056,.126,h-.035,n+j+(k>0?1:0))
    }
  }
  f.box(x,y+.054,.448,.385,.064,.02,base)
  showCard(f,x,y,.527)
}

// Bevelled mats, mitred brass slips and a folding rest. Keep the
// landscape mounts wide, even where the neighbouring portrait is tall.
function framed(f,x,y,z,n,landscape,scale){
  const w=(landscape?.448:.317)*scale,h=(landscape?.321:.47)*scale
  const frame=show(n%3?oak:'#47352d'),foil=show(gold)
  f.box(x,y+h/2,z,w,h,.029,frame)
  for(const k of sides){
    f.box(x+k*(w/2-.012),y+h/2,z+.019,.012,h-.012,.015,foil)
    f.box(x,y+h/2+k*(h/2-.012),z+.019,w-.012,.012,.015,foil)
    f.beam(x+.093*k*scale,y+h*.65,z-.013,x+.093*k*scale,y,z-.108,.017,frame)
  }
  f.box(x,y+h/2,z+.016,w-.037,h-.037,.005,show(paper))
  const a=w-.09*scale,b=h-.1*scale
  for(const k of sides){
    f.box(x+k*a/2,y+h*.52,z+.019,.004,b+.005,.003,show(ink))
    f.box(x,y+h*.52+k*b/2,z+.019,a+.003,.004,.003,show(ink))
  }
  tradePrint(f,landscape?'landscape':'portrait',x,y+h*.52,z+.0205,a-.004,b-.004,n)
}

// Unframed views slide into the grooves of a stepped rack. Each groove
// is open at the ends and the last mount sits well below the frame.
function rack(f,x,y,z,n){
  const wood=show('#805837')
  f.box(x,y+.011,z,.431,.022,.124,wood)
  for(let i=0;i<3;i++){
    const d=z-.046+i*.037,h=.171-.029*i
    f.box(x,y+.021+h/2,d,.417,h,.012,wood)
    for(let j=0;j<2;j++){
      const u=x-.1+j*.2
      f.box(u,y+.131-.019*i,d+.011,.19,.218-.038*i,.009,show(paper))
      tradePrint(f,'landscape',u,y+.159-.029*i,d+.017,.181,.105,n+2*i+j)
    }
  }
  f.box(x,y+.031,z+.06,.426,.036,.013,wood)
}

export function prints(f,x,y,n){
  const layout=n%5
  if(!layout){
    rack(f,x,y,.422,n)
    return
  }
  if(layout===1||layout===3){
    const hand=layout===1?1:-1
    framed(face(f,x-hand*.083,.282,.095*hand),0,y,0,n,false,1.06)
    framed(face(f,x+hand*.087,.474,-.157*hand),0,y,0,n+1,true,.69)
    return
  }
  // A sheet from the pile and its framed impression, or a pair of
  // brown paper rolls with a half-hitch behind the card.
  const high=layout===2,base=high?.155:0
  if(high)f.box(x,y+base/2,.261,.458,base,.213,show('#835236'))
  framed(f,x,y+base,high?.289:.347,n,true,1)
  if(high){
    for(let j=0;j<5;j++)f.box(x-.062+j*.004,y+.009+.018*j,.462,.297,.018,.174,show(j%2?leaf:paper))
    tradePrint(f,'landscape',x-.048,y+.091,.462,.266,.147,n,{pitch:-pi/2})
    showCard(f,x+.159,y,.544,'card',n)
  }else{
    for(const k of sides){
      const u=x+.033*k,v=.453+.053*(k>0)
      f.cyl(u,y+.026,v,.024,.024,.366,show(k>0?paper:leaf),12,pi/2)
      f.cyl(u,y+.026,v,.026,.026,.008,show(ink),12,pi/2)
      for(const j of sides)f.cyl(u+.183*j,y+.026,v,.014,.014,.002,show(ink),12,pi/2)
    }
  }
}
