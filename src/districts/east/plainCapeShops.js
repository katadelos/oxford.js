import {material} from '../../architecture/materials.js'
import {face,pi,sides,gradedSill} from '../../architecture/range.js'
import {doorway} from '../../architecture/door.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {shopBlind} from '../../architecture/shopBlind.js'
import {goods} from '../../architecture/shopStock.js'
import {produce,roast,links} from '../../architecture/foodDisplay.js'
import {sweep} from '../../architecture/geometry/surfaces.js'
import {retain} from '../../core/placement.js'

// Oxford History, Cowley Road south numbering, 1891/1893. Retain the
// earlier directory trades where no nearer observation of the shop is
// available. Householders' occupations alone don't imply a retail case.
// Nash, Oxoniensia LXIII p.137 fig.3 (c.1900), POX0027649 and POX0147141
// give the local scale of panes, lettering, blanks, awnings and stallboards.
// Google Street View July 2026 at 1406/609, 1444/624 and 1501/641: centred
// lobby at 36, deep splayed returns to 48 and the unequal doors at 68–72.
// The cases, paint, goods and continuity of trades to 1900 are inferred.
const green='#244539',blue='#273f4b',wine='#693429',oak='#62402d',black='#232c2d'
const brass=material('brass','#c19959'),stone=material('ashlar','#c5b395')
const iron=material('iron','#322e29'),mahogany=material('wood','#71462f')
const glass=material('glass','#344245'),tile=material('paint','#ede2cd')
const shelf=material('wood','#997554'),lining=material('wood','#362821')
const lintel=stockSection('cape/shop-lintel',[
  [-.5,-.5],[.062,-.5],[.065,-.348],[.093,-.317],[.165,-.276],[.217,-.245],
  [.239,-.177],[.239,-.115],[.282,-.115],[.303,.057],[.363,.162],[.5,.19],
  [.5,.331],[.445,.4],[-.5,.5]
])
const fillet=stockSection('cape/case-fillet',[
  [-.5,-.5],[.059,-.5],[.113,-.322],[.334,-.271],[.47,-.114],
  [.5,.027],[.438,.266],[.272,.376],[.181,.387],[.18,.5],[-.5,.5]
])
const boot={name:'',trade:'boots',colour:oak}
const bar=(name,hand)=>({name,trade:'beer',colour:green,hand,bar:true,height:2.816,foot:.856,panes:4})
export const cricketers=bar('CRICKETERS’ ARMS',-1)
export const prince=bar('PRINCE OF WALES',0)
export const southTrades={
  8:boot,
  36:{name:'E. HERMAN',trade:'bread',colour:wine,hand:0,foot:.619,height:2.678,panes:1},
  38:{name:'R. W. MATTINGLEY',trade:'dairy',colour:green,hand:1,foot:.783,panes:2,light:true},
  40:{name:'S. WOODCOCK',trade:'tailor',colour:black,hand:-1,foot:.594,panes:2},
  48:{name:'A. MILLIN',trade:'tailor',colour:blue,hand:0,foot:.535,panes:1,splay:.325},
  52:{name:'W. LEE',trade:'iron',colour:green},
  54:{name:'T. BIRT & SON',trade:'grocer',colour:wine,hand:0,foot:.632,panes:3,blind:true,height:2.838},
  56:{name:'W. WIXON',trade:'meat',colour:oak,hand:1,foot:.857,panes:2,light:true,blind:true},
  58:{name:'A. SCARSBROOK',trade:'chair',colour:green,hand:-1,foot:.45,panes:2},
  64:{name:'W. E. ANDREWS',trade:'agent',colour:oak},
  66:{name:'E. E. WHEELER',trade:'cloth',colour:wine,hand:1,foot:.684,panes:3},
  70:{name:'H. SMART',trade:'fruit',colour:oak,hand:0,foot:.571,panes:1,splay:.238},
  72:{name:'G. H. COOPER',trade:'bread',colour:black,hand:-1,foot:.62,panes:2},
  74:{name:'G. J. RAY',trade:'fruit',colour:green,hand:-1,foot:.49,panes:3,blind:true},
  76:{name:'STAR TEA COMPANY',trade:'tea',colour:wine,hand:0,foot:.633,panes:2,height:2.863},
  78:{name:'EASTMAN’S LTD',trade:'meat',colour:blue,hand:1,foot:.819,panes:3,light:true},
  82:{name:'JESSE JONES',trade:'meat',colour:green,hand:-1,foot:.827,panes:2,light:true,blind:true},
  84:{name:'E. RADBONE',trade:'grocer',colour:oak,hand:0,foot:.68,panes:2},
  86:{name:'G. W. TURNER',trade:'cloth',colour:wine,hand:-1,foot:.509,panes:2,height:2.947},
  88:{name:'G. W. TURNER',trade:'cloth',colour:wine,hand:1,foot:.509,panes:2,height:2.947,blind:true},
  90:{...boot,name:'J. SMITH',hand:0,foot:.776,panes:2,height:2.795},
  92:{name:'H. N. PRIOR',trade:'chair',colour:black,hand:-1,foot:.425,panes:2,height:2.956}
}
function fill(f,x,w,b,shop){
  const {trade}=shop,slab=trade==='meat'||trade==='dairy'
  const tiers=trade==='cloth'||trade==='tailor'?[0,.458]:slab||trade==='chair'||trade==='fruit'?[0]:
    trade==='agent'?[0,.573]:[0,.457,.915]
  const n=Math.max(1,Math.floor(w/(trade==='boots'?.414:.553)))
  const spacing=w/n
  for(const [j,h] of tiers.entries()){
    const y=b+h,d=j?.435:.537
    f.box(x,y-.023,.316,w,.046,d,slab?tile:shelf)
    f.box(x,y-.014,.316+d/2,w,.018,.017,fillet(slab?stone:brass))
    for(let i=0;i<n;i++){
      const u=x+spacing*(i-(n-1)/2)
      if(trade==='fruit'){
        produce(f,u,y,.319,i,!i,['#68804a','#b98e34','#a83f2e'][i%3])
      }else if(trade==='meat'){
        if(i%3)roast(f,u,y,.334,i)
        else links(f,u,y,.318)
      }else goods(f,u,y,i,j,{...shop,spacing,shelves:tiers.length})
    }
  }
  if(slab){
    f.box(x,b+.051,.101,w,.102,.062,tile)
    if(trade==='meat'){
      f.cyl(x,2.094,.335,.023,.023,w,iron,8,pi/2)
      for(let i=0;i<n;i++){
        const u=x+spacing*(i-(n-1)/2)
        const hook=Array.from({length:19},(_,j)=>[u,2.024+.069*Math.cos(j*pi/12),.335+.069*Math.sin(j*pi/12)])
        sweep(f,iron,hook,[[-.006,-.006],[.006,-.006],[.006,.006],[-.006,.006]],{up:[1,0,0],closed:true})
      }
    }else{
      const h=b+.498
      f.box(x,h-.016,.238,w,.032,.304,mahogany)
      for(let i=0;i<n;i++)goods(f,x+spacing*(i-(n-1)/2),h,i,1,shop)
    }
  }
}

// From the foot of each door post follow the plate out through the
// throat and along the stall. All the strings turn at that same arris.
function casework(f,from,to,k,shop,spring){
  const {foot:b,panes,bar}=shop
  const paint=material('paint',shop.colour),mouth=k<0?to:from
  const setback=shop.splay??(bar?.061:.173)
  const edge=mouth+k*setback,end=k<0?from:to
  const x=(edge+end)/2,w=Math.abs(end-edge),z=bar?.064:.213
  const inside=-.442,span=Math.hypot(setback,z-inside),rail=spring-(bar?.638:.417)
  const flank=face(f,(edge+mouth)/2,(z+inside)/2,Math.atan2(k*(z-inside),setback))
  const faceplate=face(f,x,z)
  const path=[[end,z],[edge,z],[mouth,inside]]
  if(k>0)path.reverse()
  const mould=(y,finish,section)=>sweep(f,finish,path.map(([u,d])=>[u,y,d]),section,{closed:true,caps:true,range:380})
  mould(b,shop.light?stone:paint,[[-.063,-.134],[.041,-.134],[.068,-.119],[.096,-.083],[.099,-.047],
    [.112,-.046],[.112,-.028],[.106,-.019],[.101,-.012],[.074,.002],[-.063,.002]])
  mould(b-.065,brass,[[.09,-.006],[.103,-.006],[.107,-.002],[.107,.004],[.09,.006]])
  mould(rail,paint,[[-.041,-.059],[.039,-.059],[.063,-.032],[.076,-.029],[.076,.032],
    [.063,.032],[.037,.062],[-.041,.062]])
  mould(.182,paint,[[-.051,-.059],[.063,-.059],[.091,-.034],[.091,.019],[.065,.047],[-.051,.047]])
  const colour=shop.light?tile:paint
  const panelled=(side,a,count,cheek)=>{
    const frame=retain(side,'case-posts')
    const step=a/count
    side.box(0,(b-.384)/2,-.033,a,b+.308,.064,colour)
    for(let i=0;i<count;i++){
      const u=step*(i-(count-1)/2)
      if(b>.522){
        const y=(b+.087)/2,h=b-.428
        side.box(u,y,.011,step-.113,h,.024,shop.light?stone:paint)
        for(const k of sides){
          side.box(u,y+h*k/2,.031,step-.122,.023,.038,fillet(colour))
          side.box(u+k*(step-.113)/2,y,.031,h,.023,.038,fillet(colour),0,pi/2)
        }
      }
      for(const k of sides)frame.box(u+k*step/2,(spring+b)/2,.006,.037,spring-b,.081,paint)
      if(bar)side.box(u,(spring+b)/2,-.021,step,spring-b,.028,glass)
      else clearPane(face(side,0,.13),u,(spring+b)/2,step,spring-b)
      for(const k of sides)side.box(u+k*(step/2-.026),(rail+b)/2,.028,rail-b,.014,.012,fillet(brass),0,pi/2)
      const m=bar?2:cheek?1:Math.max(1,Math.round(step/.44))
      for(let j=1;j<m;j++)side.box(u+step*(j/m-.5),(rail+spring)/2,.007,.026,spring-rail,.035,paint)
      if(bar)for(const k of sides)side.beam(u+k*(step/2-.024),rail-.293,.012,u+k*(step/2-.197),rail-.047,.012,.048,paint)
    }
  }
  panelled(faceplate,w,panes,false)
  panelled(flank,span,1,true)
  f.box(end,spring/2,(z-.596)/2,.073,spring,z+.596,paint)
  f.obstacle(x,(z-.082)/2,w,z+.082)
  if(!bar)fill(face(f,0,z-.635),x,w-.087,b,shop)
}
function lobby(f,x,w,head,paint,paired){
  const sill=gradedSill(f,x,w,.158)
  const h=paired?2.244:2.156,fanHeight=head-sill-h
  const back=face(f,x,-.443)
  doorway(back,{width:w-.158,sill,height:h,paired,kind:'glazed',paint,trim:paint,
    z:-.037,fanlight:paired?'square':'plain',fanHeight})
  const edge=.376,depth=.845
  f.box(x,sill-.163,-.077,w+2*edge,.314,depth,stone)
  // Six inch encaustic tiles with a darker margin and a brass footplate.
  const n=Math.ceil(w/.152),m=5
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    f.box(x+w*((i+.5)/n-.5),sill-.002,-.077+depth*((j+.5)/m-.5),w/n-.003,.013,depth/m-.003,(i+j)%2?tile:iron)
  }
  f.box(x,sill+.006,-.336,w-.078,.011,.039,brass)
}
function post(f,x,top,z,paint,heavy){
  const w=heavy?.184:.144
  f.box(x,(top-.28)/2,(z-.555)/2,w,top+.28,z+.555,paint)
  f.box(x,(top+.062)/2,z,top-.656,w*.7,.052,fillet(paint),0,pi/2)
  for(const k of sides)f.box(x+k*w*.356,(top+.06)/2,z+.019,.014,top-.73,.019,fillet(paint))
  for(const [y,h,d] of [[.278,.14,.184],[top-.112,.129,.25],[top+.485,.116,.211]])
    f.box(x,y,z-.016,w+.086,h,d,lintel(paint))
  f.box(x,top+.128,z+.028,w+.035,.372,.116,fillet(paint))
  for(const k of sides)f.cyl(x+.051*k,top+.133,z+.092,.009,.009,.02,brass,8,0,pi/2)
}
export function frontage(f,w,shop){
  const {hand,name,colour,bar,blind}=shop,paint=material('paint',colour)
  const top=shop.height??2.725
  if(hand===undefined){
    // A bootmaker's dwelling, plumber's office and an insurance agent
    // keep the house door. A shallow single case fits the parlour cut.
    const x=.795,u=-w/2+.802,span=Math.min(w*.438,1.998)
    const doorSill=gradedSill(f,u,.957,.103)
    doorway(f,{id:'office',x:u,width:.957,sill:doorSill,height:2.069,kind:'panelled',paint,trim:paint,fanlight:'plain',fanHeight:.337})
    f.cut(x,1.562,span,1.65)
    f.box(x,1.562,-.526,span,1.65,.126,lining)
    const b=shop.trade==='boots'?.793:.879
    fill(face(f,0,-.536),x,span-.121,b,shop)
    clearPane(face(f,0,.23),x,1.562,span,1.65)
    for(const k of sides){
      f.box(x+k*span/2,1.562,-.201,.089,1.741,.664,paint)
      f.box(x,1.562+k*.825,-.149,span+.199,.129,.742,lintel(paint))
    }
    for(const k of [-1,0,1])f.box(x+span*k/4,1.562,.116,.031,1.65,.056,fillet(paint))
    if(name){
      f.box(x,2.615,.026,span+.134,.263,.111,paint)
      f.sign(name,x,2.613,.083,span,.251,colour,'#e8d8b5')
    }
    return
  }
  const z=bar?.162:.328,width=bar?1.526:1.155
  const x=hand*(w/2-.302-width/2),lo=-w/2+.191,hi=w/2-.191
  f.cut(0,(top-.386)/2,w,top+.386)
  f.part?.('counter',{kind:'shopfront',x:0,y:top/2,width:w,height:top,projection:z})
  f.box(0,(top-.379)/2,-.584,w,top+.379,.08,lining)
  lobby(f,x,width,top,paint,bar)
  if(hand!==-1)casework(f,lo,x-width/2,-1,shop,top)
  if(hand!==1)casework(f,x+width/2,hi,1,shop,top)
  for(const k of sides){
    const u=k*(w/2-.112)
    if(hand===k)f.box(u-k*.097,top/2,-.147,.206,top,.593,paint)
    post(f,u,top,z,paint,bar)
  }
  f.box(0,top+.194,(z-.505)/2,w,.388,z+.505,paint)
  f.box(0,top-.014,z-.136,w,.079,.319,fillet(paint))
  f.box(0,top+.428,z-.163,w,.141,.676,lintel(paint))
  f.box(0,top+.494,z+.071,w,.018,.213,iron)
  f.sign(name,0,top+.197,z+.003,w-.458,.336,colour,'#e7ce9e',0,
    {font:bar?'roman':shop.light?'grotesque':shop.trade==='cloth'?'italic':'egyptian',style:bar?'oak':'paint'})
  if(blind)shopBlind(f,{width:w-.267,tint:colour,striped:shop.trade!=='meat',stripePitch:.333,
    head:[top-.037,z+.142],rail:[2.39,1.658],pivot:[1.894,z+.126],drop:.15})
}
