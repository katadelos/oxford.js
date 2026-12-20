import {cornmarketYards} from './cornmarketYards.js'
import * as T from 'three'
import {tree} from '../../landscape/trees.js'
import {frontage} from '../george/georgeSE.js'
import {masonry} from '../../architecture/materials.js'
import {run,face,pitch,sash,opening,arch,pediment,door,stack,sides,pi,iron,cream,oak,slate,pane,gilt,brick} from '../../architecture/range.js'

// West Cornmarket c.1910. Numbers, frontage surveys (1772) and directory
// tables throughout: Oxford History / Cornmarket / west, 38–65. Survey
// breaks read against the OS 25-inch plan, with the narrower tenancies
// restored. EA 1m DSM less DTM and Earth L20, 274 184 & 306 266.
// Colours, stock, lost rear ranges and the precise roof slopes are inferred.
const pale='#e4d7bd',bath='#d3bd96',buff='#baa381',wine='#672f32',green='#254338',navy='#233544',tile='#764a3d'
export function shop(f,x,w,name,trade,c,entrance=0,blind=false){
  frontage(f,[x-w/2,0],[x+w/2,0]).shop(name,trade,c,entrance,blind)
}
export function range(f,h,d,c,bond='ashlar'){
  masonry(f,0,(h-.86)/2,-d/2,f.w,h+.86,d,c,0,bond)
  f.block(0,-d/2,f.w,d)
  const back=face(f,0,-d,pi)
  const n=Math.max(1,Math.floor(f.w/2.84))
  for(let i=0;i<n;i++)for(let y=h-1.68;y>1;y-=3.08)
    sash(back,f.w*((i+.5)/n-.5),y,1.06,1.53,2)
}
export function gables(f,h,d,n,r,c,roof=slate){
  const w=f.w/n
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*w
    pitch(face(f,x,-d/2,pi/2),0,h,0,d,w,r,roof,c)
    for(const k of sides)f.beam(x+k*w/2,h,.133,x,h+r,.133,.161,c)
  }
}
export function balcony(f,x,y,z,w,c=iron){
  f.box(x,y,z*.5,w,.118,z+.122,buff)
  for(const h of [.15,.67,.82])f.box(x,y+h,z,w,.048,.064,c)
  const n=Math.ceil(w/.19)
  for(let i=0;i<=n;i++){
    const a=x+w*(i/n-.5)
    f.box(a,y+.426,z,.033,.832,.045,c)
    if(i%2===0)f.ball(a,y+.584,z,.055,.067,.055,c)
  }
  for(const k of sides)f.box(x+k*w/2,y+.82,z/2,.06,.069,z,c)
}
// Canted lights with glazed returns. The back of each bay sits a little
// inside the masonry to keep the mitres closed at oblique viewing angles.
export function bay(f,x,y,w,h,c,frame,n=3,depth=.73){
  const b=face(f,x,0),cut=w*.19,span=w-2*cut
  b.box(0,y,depth*.47,span+.04,h+.46,depth*1.06,c)
  opening(face(b,0,depth),0,y,span-.21,h,n,1,frame)
  for(const k of sides){
    const a=k*Math.atan2(depth,cut),len=Math.hypot(cut,depth)
    b.box(k*(span+cut)/2,y,depth/2-.068,len+.064,h+.45,.142,c,a)
    const side=face(b,k*(span+cut)/2,depth/2,a)
    side.box(0,y,.065,len-.11,h,.078,pane)
    side.box(0,y,.132,len,.073,.074,frame)
    side.box(k*len/2,y,.101,.108,h+.24,.144,frame)
    for(const j of sides)side.box(0,y+j*(h/2+.175),.082,len+.138,.152,.34,c)
  }
}
function hanging(f,x,y,text,c){
  f.box(x,y,.79,.081,.084,1.73,iron)
  f.beam(x,y+.53,.06,x,y,1.42,.046,iron)
  for(const k of sides){
    f.box(x,y-.178,1.025+k*.414,.034,.312,.038,iron)
    f.sign(text,x+k*.078,y-.641,1.026,1.192,.736,c,gilt,k*pi/2)
  }
  f.box(x,y-.641,1.026,.142,.796,1.25,oak)
}

// Vernon's Plough Inn from Ship Street and the preserved twin pediments
// at 38. The wider 1925 return is omitted. Single narrow 39 and 40,
// then two projecting stacks at 41–42 (HE 1047327, 1186051, 1047328).
function plough(f){
  range(f,6.37,12.6,pale)
  gables(f,6.37,12.6,1,2.96,pale)
  const a=f.w/4
  for(const k of sides){
    const x=k*a
    f.box(x,4.82,.269,2*a,3.36,.673,oak)
    opening(face(f,x,.604),0,4.92,2*a-.39,2.28,5,3,'#524033')
    f.gable(x,6.36,.34,.88,1.34,2*a,oak,pi/2)
    for(const j of sides){
      f.beam(x+j*a,6.36,.871,x,7.72,.871,.171,iron)
      f.beam(x+j*(a-.404),6.52,.839,x,7.47,.839,.075,buff)
    }
    f.box(x,6.31,.5,2*a,.207,.92,iron)
    f.box(x,1.62,.116,2*a-.21,3.19,.23,oak)
    opening(face(f,x,.194),0,1.749,1.87,1.83,4,2,oak)
  }
  door(f,0,1.116,2.624)
  f.box(0,3.066,.386,f.w,.673,.942,iron)
  f.sign('THE  PLOUGH',0,3.066,.872,f.w-.718,.521,iron,gilt)
  hanging(f,f.w/2-.24,4.99,'PLOUGH',green)
  const side=face(f,f.w/2,-6.3,pi/2)
  for(const x of [-4.52,-1.82,1.62,4.74]){
    sash(side,x,4.71,1.46,1.682)
    if(x!==4.74)opening(side,x,1.623,1.61,1.51,3,1,oak)
  }
  door(side,4.74)
  side.sign('ST MICHAEL’S STREET',3.72,3.267,.122,3.58,.398,iron,cream)
  stack(f,-1.34,7.61,-8.26,3,brick)
}

function narrowHouses(next){
  const bland=next(2.93),watch=next(3.36),mayo=next(7.65)
  for(const [f,h,d] of [[bland,10.87,11],[watch,11.24,9.87],[mayo,12.29,13]]){
    range(f,h,d,pale)
    pitch(f,0,h,-d/2,f.w,d,1.91,slate,pale)
    f.box(0,h+.213,-.112,f.w,.775,.361,pale)
    f.box(0,h+.595,-.077,f.w,.123,.497,buff)
    stack(f,f.w/2-.719,h+1.536,-d/2,2,brick)
  }
  shop(bland,0,bland.w,'G. BLAND','umbrellas',wine,.578)
  for(const y of [4.86,7.46,9.85])sash(bland,0,y,1.49,1.69,2)
  hanging(bland,.98,4.62,'UMBRELLAS',wine)
  shop(watch,0,watch.w,'F. BLAGROVE','clock',navy,-.71)
  bay(watch,0,4.972,2.714,1.753,oak,oak,3,.408)
  opening(watch,0,7.765,1.974,1.744,3,2,oak)
  opening(watch,0,10.02,1.422,1.042,2,1,oak)
  for(const k of sides){
    const x=k*mayo.w/4
    shop(mayo,x,mayo.w/2,k<0?'WILLIAM MAYO':'WINES & SPIRITS','wine',green,-k*.85)
    for(const y of [5.116,8.15,10.907])bay(mayo,x,y,2.63,y>10?1.61:1.962,pale,iron,3,.462)
  }
  mayo.box(0,6.58,.047,mayo.w,.148,.281,iron)
  mayo.cyl(0,7.98,.146,.067,.067,8.94,iron,8)
}

// HE CC72/00983 (1911), reproduced at 43 and 44–46: the earlier red
// terracotta crown and three show windows, since stripped from No.43.
// The Cadena elevation beyond the pale bay at 44 is less certain.
function morton(f,annexe,cafe){
  const red='#aa4d36',clay='#bd7250',mould='#d29566',w=f.w/3
  range(f,11.92,13.8,red,'brick')
  pitch(f,0,11.92,-6.9,f.w,13.8,2.68,tile,red)
  shop(f,0,f.w,'43    H. & E. MORTON    43','cloth',wine)
  for(let j=-1;j<=1;j++){
    const x=j*w
    opening(f,x,5.018,w-.378,2.05,2,0,clay)
    for(let i=0;i<6;i++){
      const u=x+((i%3)-1)*.558,y=4.62+Math.floor(i/3)*.697
      f.cyl(u,y,.254,.234,.234,.102,i%2?cream:bath,12,0,pi/2)
      f.cyl(u,y,.329,.119,.14,.077,i%2?bath:pale,10,0,pi/2)
    }
    opening(f,x,8.082,w-.57,2.316,2,1,mould)
    opening(f,x,11.29,w-.69,1.933,2,1,clay)
    pediment(f,x,12.49,w-.303,j?.981:1.51,red)
    f.ball(x,12.923,.277,.272,.271,.077,clay)
  }
  for(const y of [3.74,6.477,9.833,12.47]){
    f.box(0,y,.166,f.w,.252,.448,clay)
    f.box(0,y+.153,.291,f.w+.073,.081,.388,mould)
    for(let i=-10;i<=10;i++)f.box(i*w/7,y-.19,.327,.118,.167,.159,clay)
  }
  for(const i of [-1.5,-.5,.5,1.5]){
    f.box(i*w*.968,8.131,.207,.353,9.211,.46,red)
    for(const y of [4.21,7.79,10.73])f.cyl(i*w*.968,y+.419,.444,.105,.122,1.94,clay,8)
    for(const y of [3.71,6.494,9.82,12.478])f.box(i*w*.968,y,.342,.497,.344,.492,mould)
    f.cyl(i*w*.968,13.09,.289,.025,.226,.864,red,4)
  }
  f.cyl(0,13.652,.155,.571,.571,.323,clay,18,0,pi/2)
  f.ball(0,13.645,.326,.34,.34,.077,red)
  f.cyl(0,14.777,.029,.037,.054,1.68,iron,7)
  stack(f,-2.36,14.046,-6.62,4,red)
  range(annexe,10.78,14,pale)
  pitch(annexe,0,10.78,-7,annexe.w,14,2.38,slate,pale)
  shop(annexe,0,annexe.w,'H. & E. MORTON','cloth',wine,-.91)
  for(const y of [5.29,8.604])bay(annexe,0,y,annexe.w-.512,2.29,pale,cream)
  annexe.box(0,10.75,.153,annexe.w,.229,.62,cream)
  range(cafe,11.64,17,bath)
  pitch(cafe,0,11.64,-8.5,cafe.w,17,2.64,slate,bath)
  shop(cafe,0,cafe.w,'CADENA  CAFÉ','baker',green,0,true)
  for(const k of sides){
    const x=k*cafe.w/4
    opening(cafe,x,5.56,2.36,2.474,3,1,cream)
    arch(cafe,x,6.83,1.23,.734,.209,.17)
    sash(cafe,x,9.516,1.76,2.236)
  }
  balcony(cafe,0,4.046,.654,cafe.w-.239)
  for(const y of [7.866,11.63])cafe.box(0,y,.164,cafe.w,.244,.592,pale)
  hanging(cafe,-cafe.w/2+.276,7.515,'CADENA',green)
  stack(cafe,2.09,13.62,-8.64,3,brick)
}

export function* cornmarketWest(){
  // Distances down the shop line from the corner at St Michael's Street.
  let a=263.44,b=150.17
  function next(w){
    const A=a+w*.31,B=b+w*.950737
    const f=run(A,B,a,b)
    a=A;b=B
    return f
  }
  plough(next(5.62))
  narrowHouses(next)
  yield
  morton(next(7.34),next(3.84),next(6.36))
  // 47–52 turn into Frewin Court. Both ranges are in frewinGate.js.
  yield
  bankers(run(296.35,246.51,294.43,241.06),run(301.61,261.39,296.35,246.51))
  const isons=run(308.94,281.24,306.43,274.56)
  const bank=run(314.31,296.23,309.81,283.7)
  yield
  grocers(run(306.43,274.56,301.61,261.39),isons)
  crownGate(isons,bank)
  yield
  cornmarketYards()
  yield
  metropolitan(bank)
  eastCorner()
}

// Wilkinson's 1864 group. Jackson's Oxford Journal, 15 Oct 1864 at
// Oxford History 53–54 and 55–58, plus the photograph before clearance.
// Keep Twining's two gables (HE CC73/00513, caption) separate from the
// four bays of the former Shakespeare Hotel, before the 1922 extension.
function bankers(twining,f){
  range(twining,8.879,12.476,pale)
  gables(twining,8.879,12.476,2,2.274,pale)
  for(const k of sides){
    sash(twining,k*1.367,5.038,1.41,1.976)
    sash(twining,k*1.367,7.589,1.24,1.461)
    opening(twining,k*1.367,9.523,.688,.692,2,0,oak)
  }
  shop(twining,0,twining.w,'FRANCIS TWINING','grocer',green,1.638,true)
  stack(twining,0,10.079,-7.41,2,brick)

  range(f,14.258,16,pale)
  pitch(f,0,14.258,-8,f.w,16,4.624,slate,pale)
  f.box(0,1.786,.132,f.w,4.282,.331,buff)
  for(const y of [4.052,10.885,14.104,14.336])f.box(0,y,.18,f.w,.222,.666,bath)
  for(let i=0;i<4;i++){
    const u=(i-1.5)*f.w/4
    if(i===1)door(face(f,u,.316),0,1.857,3.131)
    else opening(face(f,u,.301),0,1.891,2.296,2.561,3,1,oak)
    f.box(u,7.504,.393,1.923,6.51,.841,pale)
    for(const y of [5.862,9.107])bay(f,u,y,3.151,2.287,bath,cream,2,.857)
    balcony(f,u,10.503,1.074,2.67)
    for(const k of sides)sash(f,u+k*.647,12.586,.808,1.991,2)
    const dormer=face(f,u,-.36)
    dormer.box(0,15.157,-1.676,2.146,1.942,3.53,bath)
    dormer.cyl(0,15.943,-.061,1.024,1.024,.39,bath,24,0,pi/2)
    arch(dormer,0,15.937,1.129,1.049,.217,.163)
    dormer.box(0,15.991,-1.652,2.388,.173,3.856,slate)
    opening(dormer,0,15.18,1.618,1.421,2,1,cream)
    dormer.ball(0,16.461,.193,.196,.211,.115,buff)
  }
  for(let i=-2;i<=2;i++){
    const x=i*f.w/4
    f.box(x,2,.385,.532,4.512,.653,bath)
    f.box(x,3.823,.48,.633,.316,.728,pale)
    if(i%2===0){
      f.cyl(x,9.14,.193,.189,.261,9.948,bath,10)
      f.box(x,13.804,.23,.537,.349,.56,cream)
    }
  }
  f.sign('GILLETT  &  CO.      •      BANKERS',0,3.662,.861,8.88,.539,oak,gilt)
  for(const k of sides)stack(f,k*6.01,18.376,-7.637,4,buff)
}

// Two curved haunches rising to a point. Give the glass the same
// profile as the stonework, including the fanlights over the shop.
function pointed(f,x,y,r,h,z,weight){
  const path=new T.Shape()
  path.moveTo(-r,0)
  path.quadraticCurveTo(-r*.88,h*.71,0,h)
  path.quadraticCurveTo(r*.88,h*.71,r,0)
  const glass=new T.Mesh(new T.ShapeGeometry(path,7),new T.MeshLambertMaterial({color:pane}))
  glass.position.set(x,y,z-.106)
  f.add(glass)
  const points=path.getPoints(7)
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i]
    f.beam(x+a.x,y+a.y,z,x+b.x,y+b.y,z,weight,bath)
  }
  f.box(x,y+h*.47,z-.049,.065,h*.947,.068,oak)
}

// Grimbly's 46 ft frontage, 60 ft to the gables, four ground arches,
// 17 ft shop, shafts of two stones and an iron balcony. The 1940s view
// shows the later combined business. Retain the separate ironmonger.
function grocers(f,isons){
  const w=f.w/4,red='#9e503b',granite='#726865',hornton='#a97e52'
  range(f,15.192,17.3,red,'brick')
  gables(f,15.192,17.3,2,3.103,bath,tile)
  for(const k of sides){
    // Break the fascias at the granite piers. The pair of doors
    // occupies the two inner arches beneath the balcony lettering.
    shop(f,k*w,2*w,'','grocer',green,-k*1.963)
    for(const j of [0,1]){
      const x=k*(j+.5)*w
      const label=k<0?['WINES','GROCERIES'][j]:['TEAS','PROVISIONS'][j]
      f.sign(label,x,3.01,.71,w-.61,.53,green,gilt)
    }
    opening(f,k*w,15.99,2.019,1.565,2,1,cream)
    f.ball(k*w,17.316,.16,.247,.247,.132,bath)
    stack(f,k*5.942,16.913,-5.677,4,brick)
  }
  for(let j=-2;j<=2;j++){
    const x=j*w
    f.cyl(x,1.739,.766,.142,.212,3.578,granite,12)
    f.cyl(x,.251,.766,.251,.311,.889,granite,10)
    f.cyl(x,3.452,.766,.324,.162,.414,bath,10)
    f.obstacle(x,.749,.428,.542)
    f.box(x,10.218,.079,.254,9.969,.384,bath)
    if(j===2)continue
    const u=x+w/2
    pointed(f,u,3.492,w/2,1.74,.771,.204)
    for(const k of sides){
      f.beam(u,3.53,.812,u+k*.97,4.72,.812,.052,oak)
      f.beam(u,3.53,.812,u+k*1.46,4.09,.812,.052,oak)
    }
    for(const k of sides){
      const v=u+k*w*.224
      opening(f,v,6.799,1.211,2.026,2,1,cream)
      pointed(f,v,7.763,.693,1.094,.269,.145)
      f.cyl(v+.678*k,6.668,.256,.083,.102,2.059,hornton,8)
    }
    f.cyl(u,6.688,.307,.108,.135,2.209,red,8)
    for(const y of [10.536,13.452]){
      opening(f,u,y,2.163,1.853,3,1,cream)
      arch(f,u,y+.953,1.246,.551,.212,.16,bath)
    }
  }
  for(const y of [5.314,9.094,12.017,15.028])f.box(0,y,.123,f.w,.17,.51,bath)
  balcony(f,0,5.32,.949,f.w)
  f.sign('GRIMBLY, HUGHES & CO.',0,5.862,1.008,7.294,.462,green,cream)
  range(isons,14.601,16.3,brick,'brick')
  pitch(isons,0,14.601,-8.15,isons.w,16.3,2.688,slate,brick)
  shop(isons,0,isons.w,'ISONS, KIDMAN & WATTS','hardware',navy,-1.878,true)
  for(const k of sides){
    const x=k*isons.w/4
    for(const y of [5.418,8.952])bay(isons,x,y,2.923,2.344,bath,cream)
    sash(isons,x,12.692,1.761,2.034)
    pediment(isons,x,13.883,2.421,.784)
  }
  stack(isons,-2.522,16.777,-8.762,3,brick)
}

// Retain the narrow entry between the ironmonger and the bank.
function crownGate(isons,bank){
  const gate=run(309.81,283.7,308.94,281.24)
  gate.box(0,3.727,-.029,gate.w+.35,.229,.44,oak)
  gate.box(0,3.226,.093,gate.w+.052,.821,.243,green)
  gate.sign('THE  CROWN',0,3.231,.235,gate.w-.102,.676,green,gilt)
  for(const side of [face(isons,-isons.w/2,-8,-pi/2),face(bank,bank.w/2,-8,pi/2)]){
    for(const u of [-6,-3,0,3,6]){
      for(const y of [5.226,8.41,11.556])sash(side,u,y,1.172,1.656)
      if(u===-3)door(side,u)
      else opening(side,u,1.733,1.143,1.361,2,1,oak)
    }
  }
  // Rooms over the inner end of the passage, behind the street sign.
  gate.box(0,4.98,-13.83,2.89,3.74,4.96,pale)
  gate.footprint(0,-13.83,2.6,4.96)
  pitch(gate,0,6.85,-13.83,3.08,5,1.37,slate,pale)
  for(const k of sides){
    const room=face(gate,0,-13.83+2.48*k,k>0?0:pi)
    sash(room,0,5.21,1.26,1.51,2)
    room.box(0,3.44,.09,2.84,.69,.29,oak)
    room.sign('THE  CROWN',0,3.44,.251,2.41,.47,iron,gilt)
  }
}

// H. G. W. Drinkwater's Metropolitan Bank, Jackson's Oxford Journal
// 11 Oct 1890. Doulting stone, three attic gables and twin oriels.
// Lower banking hall inferred from the bay rhythm above the later shop.
function metropolitan(f){
  const w=f.w/3
  range(f,13.361,16.45,bath)
  gables(f,13.361,16.45,3,2.98,bath,'#68564d')
  for(let j=-1;j<=1;j++){
    const u=j*w
    if(j){
      f.box(u,7.441,.39,2.216,6.569,.798,bath)
      for(const y of [6.03,9.11])bay(f,u,y,3.505,2.152,bath,pale,2,.79)
      pediment(face(f,u,.661),0,10.388,3.271,.771,bath)
      for(let i=-3;i<=3;i++)f.ball(u+i*.354,4.112+.034*i*i,.449,.199,.255,.374,buff)
      opening(f,u,1.922,2.517,2.502,3,1,bath)
      arch(f,u,3.227,1.387,.688,.193,.203,bath)
    }else{
      door(f,0,1.966,3.18)
      for(const y of [5.964,9.071])opening(f,u,y,1.979,2.143,2,1,pale)
    }
    opening(f,u,12.177,1.939,1.78,2,1,pale)
    f.box(u,13.251,.103,2.596,.169,.426,buff)
  }
  for(const i of [-1.5,-.5,.5,1.5]){
    f.box(i*w*.977,1.861,.132,.496,4.626,.522,buff)
    f.cyl(i*w*.977,8.779,.149,.081,.112,9.262,iron,8)
    f.cyl(i*w*.977,13.159,.135,.233,.14,.467,buff,8)
  }
  f.sign('METROPOLITAN  BANK',0,3.812,.56,5.666,.541,navy,gilt)
  for(const k of sides)stack(f,k*w/2,15.181,-5.455,3,brick)
}

// Hare, 1896–7, HE 1186063. Oxford History 62–65, Frank East photograph
// and the two early Carfax views looking north. The display turns the
// corner under the canted oriel. Sun Vaults has its own entrance at 63.
function eastCorner(){
  const f=run(320.02,313.91,314.31,296.23),w=f.w,d=6.267
  const sun=6.146,main=w-sun
  range(f,12.794,d,bath)
  pitch(f,0,12.794,-d/2,w,d,2.899,'#63564a',bath)
  const u=face(f,-sun/2,0)
  shop(u,0,main,'FRANK  EAST     •     DRAPER & OUTFITTER', 'cloth',oak,-.942)
  const right=face(f,main/2,0)
  shop(right,-.951,sun-1.902,'SUN WINE STORES','wine',green,-1.114)
  door(right,2.11,1.392,2.769)
  arch(right,2.11,2.762,.778,.617,.317,.142)
  right.sign('SUN VAULTS',2.082,3.637,.318,1.91,.319,green,gilt)
  hanging(right,1.196,5.033,'SUN',green)
  for(const h of [3.693,7.83,12.62])f.box(0,h,.091,w,.227,.482,pale)
  for(const k of sides){
    const x=k*main/4
    // Cross roofs with stone gables above the long arched windows.
    const g=face(u,x,0)
    pitch(face(g,0,-1.657,pi/2),0,12.681,0,3.319,main/2,3.273,'#63564a',bath)
    for(const j of sides){
      g.beam(j*main/4,12.653,.136,0,16.016,.136,.173,pale)
      opening(g,j*1.414,9.685,1.668,1.996,2,1,pale)
      pediment(g,j*1.414,10.88,2.059,.775,bath)
    }
    g.box(0,15.989,0,.291,.477,.417,pale)
    g.ball(0,16.299,.053,.138,.149,.138,buff)
    opening(g,0,13.222,2.422,1.354,3,0,pale)
    arch(g,0,13.911,.546,.465,.193,.142)
    g.cyl(0,13.872,.127,.453,.453,.101,pane,20,0,pi/2)
    // Continuous glazing across each arch spring.
    const a=-k*.486
    g.cyl(a,5.662,.084,1.851,1.851,.12,pane,30,0,pi/2)
    g.box(a,4.804,.108,3.706,1.756,.109,pane)
    arch(g,a,5.662,1.927,1.927,.197,.246,pale)
    arch(g,a,5.662,2.112,2.112,.097,.112,buff)
    for(let j=-2;j<=2;j++){
      const h=1.714+Math.sqrt(3.426-j*j*.39)
      g.box(a+j*.622,3.947+h/2,.202,.067,h,.096,oak)
    }
    g.box(a,5.674,.211,3.747,.093,.096,oak)
    g.box(a,3.918,.184,4.189,.126,.443,cream)
    g.cyl(-k*(main/4-.153),8.111,.135,.066,.089,9.152,iron,8)
    const q=k*1.533
    opening(right,q,5.861,1.691,2.475,2,1,pale)
    arch(right,q,6.63,.889,.791,.248,.169,bath)
    opening(right,q,9.674,1.71,2.074,2,1,pale)
    pediment(right,q,10.847,2.109,.797)
    right.box(q,13.299,-.991,1.855,1.28,2.11,bath)
    opening(right,q,13.273,1.491,.99,2,1,cream)
    pitch(face(right,q,-1.057,pi/2),0,13.937,0,2.426,2.034,.728,slate,bath)
  }
  // Return to St Martin's Gate.
  const side=face(f,-w/2,-d/2,-pi/2)
  shop(side,0,d,'FRANK EAST','cloth',oak,-1.767)
  for(const y of [3.68,7.832,12.646])side.box(0,y,.103,d,.242,.482,pale)
  opening(side,-.359,5.751,2.963,2.245,4,1,pale)
  opening(side,-.587,9.871,2.714,2.046,3,1,pale)
  opening(side,0,13.426,1.387,1.036,3,0,bath)
  for(const k of sides)side.beam(k*d/2,12.82,.122,0,15.751,.122,.169,pale)
  side.sign('CORN MARKET STREET',-.43,4.267,.294,3.45,.431,navy,cream)
  const corner=face(f,-w/2+.274,-.314)
  corner.cyl(0,7.984,0,1.582,1.582,8.426,bath,10)
  corner.cyl(0,3.642,0,1.591,.752,.568,buff,10)
  for(const y of [4.27,6.71,9.972,12.089])corner.cyl(0,y,0,1.711,1.661,.181,pale,10)
  for(let j=-4;j<=1;j++){
    const a=(j+.5)*pi/5
    const facet=face(corner,1.506*Math.sin(a),1.506*Math.cos(a),a)
    for(const y of [5.461,11.059]){
      facet.box(0,y,.014,.779,1.516,.103,pane)
      facet.box(0,y,.089,.056,1.536,.056,cream)
      facet.box(0,y+.361,.091,.764,.066,.061,cream)
    }
  }
  // Bull’s-eye electric lamp on East’s corner for the Carfax clock
  // (Jackson’s Oxford Journal, 15 Oct 1898, Oxfordshire Buildings
  // Index, Carfax Tower). Fitting and mounting height inferred.
  const lamp=face(corner,-1.62,1.53,-pi/4)
  lamp.box(0,7.34,-.27,.12,.15,1.55,iron)
  lamp.beam(0,6.47,-.94,0,7.34,.41,.081,iron)
  lamp.cyl(0,7.76,.35,.39,.39,.58,iron,12,0,pi/2)
  lamp.ball(0,7.76,.64,.31,.31,.135,{gas:'#fff0cd'})
  corner.cyl(0,14.083,0,.057,1.925,3.954,'#635247',10)
  for(let j=0;j<9;j++){
    const r=1.934-j*.201
    corner.cyl(0,12.216+j*.422,0,r-.042,r,.102,'#735d4d',10)
  }
  corner.cyl(0,16.453,0,.043,.07,1.345,iron,8)
  corner.ball(0,17.182,0,.127,.152,.127,gilt)
  for(const x of [-3.179,2.987,8.419])stack(f,x,15.734,-3.779,3,bath)

  // The Sun Vaults extend back along the north of the old churchyard.
  // OS hotel outline and Oxford History 62–65 (Oxford Journal Illustrated,
  // 17 Jan 1912, caption). Yard windows and planting are interpretive.
  const vaults=run(290.97,314.303,311.727,307.147)
  range(vaults,7.279,5.331,brick,'brick')
  pitch(vaults,0,7.279,-2.667,vaults.w,5.334,2.09,slate,brick)
  for(const x of [-9,-6,-3,0,3,6,9]){
    sash(vaults,x,5.447,1.47,1.951)
    if(x===6)door(vaults,x,1.459)
    else sash(vaults,x,1.873,1.611,2.081)
  }
  for(const k of sides)stack(vaults,k*7.04,8.864,-2.74,3,brick)
  tree(vaults,1.57,4.064,9.18)
  vaults.obstacle(1.57,4.064,.557,.557)
}
