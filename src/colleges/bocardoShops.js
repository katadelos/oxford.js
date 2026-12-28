// H W Taunt, POX0104152 and POX0104196 (1910), POX0104207 (1911).
// Take the open display at Boswell's from the 1910 exposure, before
// the sale blind covers the plate. Jackson's Oxford Journal, 23 Oct
// 1880, describes separate house doors off the central passage. Depth,
// internal finishes, colours and the stock behind the first row inferred.
import {Color} from 'three'
import {face,sides,iron,oak,gilt,cream,pi} from '../architecture/range.js'
import {retain} from '../core/placement.js'
import {facade} from '../core/facade.js'
import {openingContour,wallOpening} from '../architecture/masonry/deepOpening.js'
import {archPath,section} from '../architecture/profiles.js'
import {mouldings} from '../architecture/nearby.js'
import {inscription} from '../architecture/ornament/sculpture.js'
import {carving,flower} from '../architecture/ornament/relief.js'
import {plateGlass} from '../architecture/plateGlass.js'
import {goods} from '../architecture/shopStock.js'
import {shopBlind} from '../architecture/shopBlind.js'

const pale='#dac9a7',stone='#bba485',shade='#826853',wood='#53392d',brass='#be995a'
const claret='#592c31',ink='#233238',green='#263d35',top=3.816
// One head and sill line through the lodging door and shop lobbies.
const doorway={height:2.273,sill:.109,fanlight:'square',fanHeight:.463}
const mould=new Color(pale),dress=new Color(stone)
const fronts=[[-6.166,-1.576],[.824,6.70]]

// Two orders die into the rising jambs, below a square hood with
// pierced-looking foliage. The crescent interrupts the inscription.
function passage(f){
  const x=-.376,w=2.4
  f.aperture({x,width:w,top,part:'passage'})
  f.part('passage',{kind:'passage',width:1.854,x,height:2.164})
  const s=face(f,x,.144),g=retain(s,'bocardo-entrance',380)
  const cuts=[[0,1.119,.879],[.042,1.082,.84],[.088,1.07,.826],
    [.106,1.02,.779],[.119,1.009,.766],[.182,.941,.69],[.204,.927,.681],[.758,.927,.681]]
  const spring=2.245
  wallOpening(g,{width:w,top,base:0,depth:.758,front:mould,lining:dress,back:dress,
    layers:cuts.map(([depth,r,h])=>({depth,cut:openingContour({width:2*r,sill:0,head:spring+h,rise:h,pointed:true,steps:22})}))})
  const draw=mouldings(g,380)
  for(const [rad,rise,z] of [[1.128,.888,.016],[1.039,.795,-.076],[.956,.716,-.154]]){
    section(archPath(0,spring,rad,rise,true,22),[[-.022,z-.051],[-.021,z+.004],
      [-.011,z+.016],[.019,z+.016],[.033,z-.003],[.034,z-.037]],(...p)=>draw(mould,...p))
    for(const k of sides)g.box(k*rad,1.202,z-.015,.054,2.15,.061,pale)
  }
  for(const [y,h,d] of [[3.128,.046,.054],[3.189,.081,.104],[3.247,.038,.068],[3.681,.044,.089],[3.753,.126,.157]])
    g.box(0,y,.012,w,h,d,stone)
  for(const k of sides){
    g.obstacle(k*1.061,-.317,.278,.89)
    g.box(k*1.083,1.308,.002,.118,1.934,.096,stone)
    for(const y of [.231,.369,2.192,2.254])g.box(k*1.063,y,-.025,.162,.073,.196,pale)
    const spray=carving(g,{x:k*.94,y:2.951,z:.01,colour:stone})
    for(let j=0;j<3;j++){
      const a=1.987+j*.195
      spray.tube([[k*.109,.111,0],[k*.042,.101,.021],[k*.109*Math.cos(a),.131*Math.sin(a),.029],
        [-k*(.174+j*.105),.081,.003]],.012)
    }
    for(const [a,b,r] of [[.104,.022,.124],[-.034,.062,.129],[.112,-.111,.089],[-.169,.063,.086]])
      flower(spray.child(k*a,b,.022,r),5)
    inscription(g,{text:k<0?'BOCARDO':'CHAMBERS',height:.132,advance:.85,x:k*.639,y:3.396,z:.004,colour:shade})
  }
  const disc=carving(g,{y:3.456,z:.012,colour:shade})
  disc.tube(Array.from({length:19},(_,i)=>[.135*Math.sin((i-9)*.224),.135*Math.cos((i-9)*.224),.009]),.024,
    {scale:t=>1.32-2.35*Math.abs(t-.5)})
  // Paired boarded doors stand folded back. Light falls on the open
  // edge of each leaf and reveals the inner line of the corridor.
  for(let j=0;j<6;j++)g.box(0,.044,-.154-j*.621,2.386,.106,.616,j%2?'#aa9881':'#b5a18b')
  g.box(0,3.294,-2.166,2.4,1.044,2.816,'#715944')
  for(let j=0;j<7;j++)g.box(0,2.769,-.952-j*.406,2.398,.112,.094,wood)
  for(const k of sides){
    const jamb=face(s,k*1.169,-2.166,-k*pi/2)
    const r=retain(jamb,'bocardo-lobby')
    const door=-k*.51
    r.box(0,1.399,0,2.82,2.78,.072,'#90785d')
    r.box(0,.322,.06,2.814,.585,.119,wood)
    r.box(door,1.308,.099,1.096,2.437,.087,wood)
    for(const a of sides){
      r.box(door+a*.495,1.293,.134,.091,2.397,.094,oak)
      for(const y of [.669,1.752])r.box(door+a*.214,y,.164,.36,y>1?1.19:.738,.071,oak)
    }
    r.ball(door+k*.382,1.156,.218,.043,.043,.044,brass)
    const leaf=k*.797
    r.box(leaf,1.234,.158,.948,2.252,.084,wood)
    for(const a of sides)r.box(leaf+a*.412,1.234,.213,.094,2.261,.092,oak)
    for(let j=0;j<5;j++)r.box(leaf,.245+j*.492,.203,.841,.092,.087,oak)
    r.obstacle(0,.096,2.81,.332)
  }
  g.box(0,1.377,-3.515,w,2.744,.119,'#302821')
  for(let i=-5;i<=5;i++)g.box(i*.162,1.324,-3.436,.156,2.482,.046,'#473427')
  for(const y of [.22,1.136,2.191,2.551])g.box(0,y,-3.406,1.816,.114,.061,oak)
  g.obstacle(0,-3.472,2.4,.233)
}

// The lighter shop at the northern end is only partly visible beyond
// the projecting board. POX0139712 gives the name of the business.
export function bocardoShops(f){
  passage(f)
  trades(f)
  const border=fronts[1][1],span=f.w/2-border
  const north=storefront(f,'foort',border,f.w/2,'FOORT & SON','47','tools',1,ink,false)
  shopBlind(north,{id:'blind',width:span-.235,head:[3.071,.817],rail:[2.552,2.193]})
  const lane=f.left
  // Gammon, Wicks & Co., Oxford History, Frewin Court (1879 rebuild).
  // The layout of the wine merchant's cases down the lane is inferred.
  storefront(lane,'gammon',lane.facing.left-lane.w/2,2.593,'GAMMON, WICKS & CO.',null,'beer',0,wood,false)
  lane.door({...doorway,id:'lodgings',x:3.513,width:1.122,paint:oak,trim:stone,kind:'panelled'})
  lane.sign('FREWIN COURT',3.536,3.325,.067,1.716,.286,iron,cream)
}

// The slim posts stand in front of the bowed returns. Leave the
// tall central plates undivided, especially the one at No. 50.
function shaft(g,x,z,tint,r=.051){
  g.cyl(x,1.625,z,r,r*1.114,2.766,tint,12)
  g.box(x,.163,z,r*3.76,.363,r*3.61,tint)
  for(const [y,m,h] of [[.343,1.865,.052],[.423,1.481,.102],[2.699,1.395,.061],[2.802,1.915,.144],[2.93,2.039,.094]])
    g.cyl(x,y,z,r*m,r*(m+(y>2?-.211:.19)),h,tint,12)
  for(const y of [.474,2.653,2.847])g.cyl(x,y,z,r*1.608,r*1.608,.026,brass,12)
  g.box(x,3.297,z-.101,.122,.712,.117,tint)
}

// The narrow belts buckle over each lid. The straps, hasp and folding
// handles stay attached even when the brass pins disappear in the distance.
function luggage(f,x,y,i,j){
  const n=i+j*2
  const g=retain(face(f,x,0),'portmanteau')
  const leather=['#76432c','#4d3529','#412d25','#935733','#37302a'][n%5]
  const h=[.352,.411,.301,.267,.358][(i+3*j)%5],w=.449+.021*(n%4)
  g.box(0,y+h*.5,.352,w,h,.354,leather)
  g.box(0,y+h-.098,.359,w+.017,.029,.373,wood)
  g.box(0,y+h-.122,.544,.081,.052,.017,brass)
  for(const k of sides){
    g.box(k*w*.343,y+h/2,.352,.044,h+.008,.368,'#a47747')
    g.box(k*w*.343,y+h-.119,.545,.061,.062,.023,brass)
    for(const a of [y+.033,y+h-.036])g.box(k*(w/2-.022),a,.512,.058,.048,.056,brass)
    g.beam(k*.065,y+h-.147,.516,k*.058,y+h-.197,.567,.017,iron)
  }
  g.box(0,y+h-.197,.567,.124,.017,.018,iron)
  if(j<2&&n%2)g.box(-.047,y+.09,.532,.114,.074,.014,cream,0,.108)
}

// The directory calls Foort's a tool warehouse. The hanging saws,
// planes on the bench and hammers are a choice of display.
function tools(f,x,y,i){
  const g=retain(face(f,x,0),'foort-tools')
  g.box(0,y+.067,.384,.363,.119,.136,wood)
  g.box(0,y+.014,.376,.376,.029,.167,iron)
  g.box(.023,y+.165,.372,.068,.185,.075,iron,0,.59)
  g.ball(.107,y+.166,.381,.037,.061,.039,oak)
  g.box(-.124,y+.175,.381,.044,.128,.058,oak,0,-.32)
  const rail=y+.699
  g.box(0,rail,.294,.362,.062,.482,wood)
  g.box(.031,rail+.051,.442,.312,.063,.068,'#b38755',0,.073)
  g.box(-.113,rail+.089,.436,.077,.128,.143,iron)
  g.box(0,2.721,.259,.379,.068,.354,wood)
  g.cyl(0,2.719,.436,.022,.022,.128,brass,8,0,pi/2)
  const r=carving(g,{x:0,y:2.684,z:.446,angle:i%2?.102:-.123,colour:'#9b6537'})
  r.tube([[-.105,0,0],[.076,0,0],[.122,-.067,0],[.066,-.164,0],[-.087,-.127,0],[-.105,0,0]],.036)
  const teeth=Array.from({length:36},(_,j)=>[.107-.0016*j+.016*(j%2),-.152-j*.021])
  r.tint('#9ba09e').slab([[-.104,-.1],...teeth,[-.052,-.913]],-.013,.019)
}

function casework(f,a,b,tint,left,right,trade){
  const mid=(b+a)/2,w=b-a
  const {span,centre:x}=plateGlass(f,mid,w,{tint,return:'bow'},left,right)
  const g=retain(f,'plate-and-stall')
  g.box(x,.093,.333,span,.274,.619,'#645046')
  g.box(x,.362,.296,span,.357,.566,tint)
  g.box(x,.311,.589,span-.184,.212,.043,'#201e1c')
  const n=Math.ceil(span/1.319)
  for(let j=0;j<=n;j++)g.box(x+span*(j/n-.5),.321,.595,.092,.307,.099,tint)
  for(const y of [.482,.599,2.921])g.box(x,y,.346,span+.024,.102,.667,tint)
  g.box(x,.561,.673,span+.032,.031,.034,brass)
  g.box(x,1.801,.067,span,2.391,.083,'#2e2320')
  g.obstacle(x,.331,span,.66)
  for(const k of sides){
    const u=x+k*span/2
    if(k<0?left:right)shaft(g,u,.649,tint)
    else{
      g.box(u,1.561,.303,.087,3.124,.653,wood)
      shaft(g,u,.614,tint,.069)
    }
  }
  const trunk=trade==='trunks',cloth=trade==='tailor',wine=trade==='beer'
  if(wine){
    for(const k of sides){
      const u=x+k*span/6
      g.box(u,1.758,.615,.091,2.351,.131,tint)
      for(const y of [.701,2.775])g.box(u,y,.621,.144,.109,.147,brass)
    }
    for(const y of [1.186,2.315])g.box(x,y,.627,span,.055,.067,tint)
  }
  const count=Math.max(1,Math.floor((span-.071)/(trunk?.582:cloth?.563:.452)))
  const pitch=(span-.071)/count
  for(let j=0;j<(trunk?3:cloth?2:trade==='tools'?1:3);j++){
    const y=.646+j*(trunk?.517:cloth?.731:.554)
    g.box(x,y,.333,span-.038,.048,.468,wood)
    g.box(x,y+.009,.571,span-.041,.022,.026,brass)
    for(let i=0;i<count;i++){
      const a=x+pitch*(i+.5-count/2)
      if(trunk)luggage(f,a,y+.024,i,j)
      else if(trade==='tools')tools(f,a,y+.024,i)
      else if(wine){
        if(j===1){
          g.box(a,y+.179,.364,.421,.313,.36,'#946745')
          for(const v of [-.152,.152])g.box(a+v,y+.185,.539,.052,.319,.059,wood)
        }else goods(g,a,y+.024,i,j,{trade})
      }else if(!cloth&&j===1&&(i%3!==1)){
        for(let n=0;n<3;n++){
          const b=y+.104+n*.16
          g.box(a,b,.36,.394,.161,.333,n%2?'#b99563':wood)
          g.box(a,b+.056,.36,.402,.043,.357,ink)
          g.box(a,b,.532,.132,.067,.024,cream)
        }
      }else{
        const variant=i+(cloth&&j&&mid>0?2:0)
        goods(g,a,y+.024,variant,j,{trade})
        if(!cloth&&!j&&i%3===1)g.box(a+.104,y+.027,.552,.16,.014,.076,brass)
        if(cloth&&j&&variant%3!==1){
          const neck=y+.024+1.07-.079*(variant%3)
          g.box(a,neck-.012,.492,.055,.054,.068,claret)
        }
      }
    }
  }
  if(trade==='boots'){
    inscription(f,{text:'CELEBRATED BOOTS',x,y:2.536,z:.619,height:.159,advance:.98,colour:cream})
    g.box(x,2.475,.613,1.224,.018,.018,brass)
  }
  if(cloth){
    // The white folded collars sit high behind the cover glass.
    for(let i=0;i<3;i++){
      const a=x+span*(i-1)*.287
      g.box(a,2.576,.281,.05,.631,.047,brass)
      for(const y of [2.384,2.701]){
        g.cyl(a,y,.384,.117,.14,.16,cream,14,0,1.284)
        g.cyl(a,y+.013,.437,.09,.098,.093,'#ada085',14,0,1.284)
      }
    }
  }
  if(trunk){
    for(let j=0;j<5;j++){
      const a=x+.524*(j-2)
      g.box(a,2.087,.412,.315,.233,.144,j%2?claret:oak)
      g.box(a,2.149,.492,.317,.068,.028,wood)
      g.ball(a,2.109,.511,.025,.022,.013,brass)
      const handle=carving(f,{x:a,y:2.192,z:.394,colour:'#966b46'})
      handle.tube([[-.116,0,0],[-.091,.097,.017],[0,.112,.029],[.091,.097,.017],[.116,0,0]],.014)
    }
    // Gilt lettering on the plate, high enough to look over the bags.
    inscription(f,{text:'REPUTATION FOR EXCELLENCE',x,y:2.436,z:.619,height:.108,advance:.897,colour:gilt,angle:.098})
  }
}

// The iron crest on the shop cornice is in front of, and slightly
// below, the rail on the upper bay. Turn its feet onto the cornice.
function crest(g,w,z){
  const n=Math.floor(w/.296),pitch=w/n
  const r=carving(g,{y:3.769,z,colour:iron})
  for(let i=0;i<n;i++){
    const x=pitch*(i+.5-n/2)
    for(const k of sides)r.tube([[x,0,0],[x+k*.044,.101,0],[x+k*pitch*.427,.139,0],
      [x+k*pitch*.462,.091,0],[x+k*pitch*.293,.058,0],[x+k*pitch*.283,.091,0]],.011)
    if(i%2===0){
      r.tube([[x,-.025,0],[x,.176,0]],.017)
      r.oval(x,.179,0,.027,.042,.027)
    }
  }
}

// Row of travelling samples beside the entrance on Taunt's plate.
// Keep the little freestanding stand clear of the archway.
function showcase(f){
  const g=retain(face(f,-1.827,.536),'sample-case')
  g.obstacle(0,0,.459,.361)
  for(const k of sides)for(const m of sides)
    g.box(k*.195,.338,m*.127,.044,.718,.046,wood)
  g.box(0,.613,0,.459,.266,.335,wood)
  g.box(0,.621,.182,.375,.193,.043,'#704936')
  g.box(0,1.008,-.122,.448,.578,.079,oak)
  for(let i=0;i<=3;i++){
    const y=.754+i*.192
    g.box(0,y,0,.489,.031,.327,wood)
    for(const k of sides)g.box(k*.222,y-.091,0,.022,.198,.316,wood)
    if(i===3)break
    for(let j=-1;j<=1;j++){
      g.box(j*.132,y+.091,.051,.106,.155,.093,i===1?claret:iron)
      g.box(j*.132,y+.124,.105,.038,.034,.014,brass)
    }
  }
}

function storefront(host,id,a,b,name,number,trade,entry,tint,rail=true){
  const x=(a+b)/2,w=b-a,setback=.327,z=.609-setback
  host.aperture({x,width:w,top,part:id})
  const plane=face(host,x,-setback)
  plane.cut=facade(plane,w,top,-1.04,tint,host.facing.depth-setback)
  const f=host.elevation(id,plane,{width:w,base:-1.04,top})
  const g=retain(f,id+'-fittings')
  const half=w/2,end=half-.148
  f.part('display',{kind:'shopfront',x:0,width:w,height:top,y:top/2,name,projection:z})
  g.box(0,3.32,.314,w,.871,.668,tint)
  for(const [y,d,h,c] of [[2.919,.72,.098,tint],[2.994,.716,.049,brass],[3.491,.714,.046,brass],
      [3.563,.754,.108,tint],[3.652,.792,.085,tint],[3.737,.843,.089,tint]])
    g.box(0,y,d/2-.017,w,h,d,c)
  f.sign(name,0,3.245,.653,w-.374,.411,tint,cream,0,{style:'oak',font:'roman',number})
  // The bressummer carries the foot of the oriel above the glass.
  const depth=id==='woodward-return'||id==='gammon'?.906:id==='foort'?1.276:1.184
  const n=Math.ceil(w/.284)
  g.box(0,3.768,depth/2-.014,w,.096,depth,tint)
  g.box(0,3.689,(depth+.604)/2,w,.088,depth-.681,tint)
  for(let j=0;j<n;j++){
    const u=w*((j+.5)/n-.5)
    g.box(u,3.595,(depth+.594)/2,.079,.109,depth-.766,tint)
  }
  if(rail)crest(g,w,depth-.072)
  for(const k of sides){
    g.box(k*(half-.067),1.566,.272,.134,3.874,.602,tint)
    g.obstacle(k*(half-.067),.278,.134,.627)
    g.box(k*(half-.064),3.44,.665,.107,.608,.151,tint)
  }
  if(entry===null){
    casework(f,-end,end,tint,true,true,trade)
  }else{
    const u=entry*(end-.593)
    f.door({...doorway,id:'door',x:u,z:.073,width:.991,paint:tint,trim:tint,kind:'glazed'})
    g.box(u,.041,.336,1.19,.146,.734,'#b2a28b')
    g.obstacle(u,.018,1.186,.147)
    if(entry!==-1)casework(f,-end,u-.593,tint,false,true,trade)
    if(entry!==1)casework(f,u+.593,end,tint,true,false,trade)
  }
  return f
}

function trades(f){
  const woodward=storefront(f,'woodward',-f.w/2,fronts[0][0],'WOODWARD','51','tailor',0,green)
  const corner=storefront(f.left,'woodward-return',4.388,f.left.w/2-f.facing.depth,'WOODWARD','51','tailor',null,green)
  // The fascia turns into Frewin Court at the level of the same
  // projecting cornice. Close the full return over the corner post.
  const c=retain(face(woodward,-woodward.w/2,0),'corner-post')
  c.box(-.14,3.311,.173,.292,.824,.974,green)
  c.box(-.189,3.726,.145,.404,.104,1.101,green)
  c.cyl(-.121,1.433,.463,.094,.118,3.205,green,12)
  for(const y of [.214,2.747])c.cyl(-.121,y,.463,.157,.14,.171,brass,12)
  corner.box(corner.w/2,1.472,.091,.119,3.627,.207,green)
  storefront(f,'boswell',...fronts[0],'BOSWELL','50','trunks',null,wood)
  showcase(f)
  const boots=storefront(f,'lillingston',...fronts[1],'LILLINGSTON','48','boots',1,claret,false)
  const board=retain(face(boots,-boots.w/2+.636,1.402,-.351),'longs-board')
  board.box(0,3.81,0,1.283,.438,.067,ink)
  for(const k of sides){
    board.box(0,3.81+k*.216,.018,1.313,.026,.072,cream)
    board.box(k*.608,3.637,0,.044,.476,.051,iron)
  }
  board.sign('LONG’S',0,3.81,.038,1.186,.367,ink,cream)
  for(const k of sides)board.beam(k*.543,3.644,-.012,k*.534,3.47,-.684,.049,iron)
}
