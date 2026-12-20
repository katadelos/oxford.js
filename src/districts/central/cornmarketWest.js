import {cornmarketYards} from './cornmarketYards.js'
import * as T from 'three'
import {tree} from '../../landscape/trees.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {block,elevation,cased,door,sash,opening} from './cornmarket.js'
import {run,face,pitch,opening as bayLight,arch,pediment,stack,sides,pi,iron,cream,oak,slate,pane,gilt,brick} from '../../architecture/range.js'

// West Cornmarket c.1910. Numbers, frontage surveys (1772) and directory
// tables throughout: Oxford History / Cornmarket / west, 38–65. Survey
// breaks read against the OS 25-inch plan, with the narrower tenancies
// restored. EA 1m DSM less DTM and Earth L20, 274 184 & 306 266.
// Colours, stock, lost rear ranges and the precise roof slopes are inferred.
const pale='#e4d7bd',bath='#d3bd96',buff='#baa381',wine='#672f32',green='#254338',navy='#233544',tile='#764a3d'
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
  bayLight(face(b,0,depth),0,y,span-.21,h,n,1,frame)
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
// then two projecting stacks at 41–42 (HE 1369342, 1186051, 1047328).
function plough(s){
  const f=block(s,'cornmarket/38',6.37,12.6,pale,'38, Plough Inn from Ship Street, before 1925',
    {ends:[1],roof:{rise:2.96}})
  gables(f,6.37,12.6,1,2.96,pale)
  const a=f.w/4
  for(const k of sides){
    const x=k*a
    f.box(x,4.82,.269,2*a,3.36,.673,oak)
    opening(cased(f.model,'jetty-'+k,face(f,x,.604),{width:2*a,base:3.14,top:6.5}),0,4.92,2*a-.39,2.28,5,3,'#524033')
    f.gable(x,6.36,.34,.88,1.34,2*a,oak,pi/2)
    for(const j of sides){
      f.beam(x+j*a,6.36,.871,x,7.72,.871,.171,iron)
      f.beam(x+j*(a-.404),6.52,.839,x,7.47,.839,.075,buff)
    }
    f.box(x,6.31,.5,2*a,.207,.92,iron)
    f.box(x,1.62,.116,2*a-.21,3.19,.23,oak)
    opening(cased(f.model,'bar-'+k,face(f,x,.238),{width:2*a,top:3.18}),0,1.749,1.87,1.83,4,2,oak)
  }
  door(f,0,1.116,2.624)
  f.box(0,3.066,.386,f.w,.673,.942,iron)
  f.sign('THE  PLOUGH',0,3.066,.872,f.w-.718,.521,iron,gilt)
  hanging(f,f.w/2-.24,4.99,'PLOUGH',green)
  const side=f.right
  for(const x of [-4.52,-1.82,1.62,4.74]){
    sash(side,x,4.71,1.46,1.682)
    if(x!==4.74)opening(side,x,1.623,1.61,1.51,3,1,oak)
  }
  door(side,4.74)
  side.sign('ST MICHAEL’S STREET',3.72,3.267,.122,3.58,.398,iron,cream)
  stack(f,-1.34,7.61,-8.26,3,brick)
}

function narrowHouses(next){
  // The listings describe stucco at 39 and stucco over timber frames
  // at 40 and 41–42. The date of Mayo's restored finish is uncertain.
  const plaster=material('render',pale)
  function house(width,id,h,d,source){
    const f=block(next(width),id,h,d,pale,source,{role:'render',roof:{rise:1.91}})
    pitch(f,0,h,-d/2,f.w,d,1.91,slate,plaster)
    f.box(0,h+.213,-.112,f.w,.775,.361,plaster)
    f.box(0,h+.595,-.077,f.w,.123,.497,buff)
    stack(f,f.w/2-.719,h+1.536,-d/2,2,brick)
    return f
  }
  const bland=house(2.93,'cornmarket/39',10.87,11,'39, Bland, HE 1369342')
  const watch=house(3.36,'cornmarket/40',11.24,9.87,'40, Blagrove, HE 1186051')
  const mayo=house(7.65,'cornmarket/41-42',12.29,13,'41–42, Mayo, HE 1047328')
  bland.shop({name:'G. BLAND',trade:'umbrellas',tint:wine,entry:1})
  for(const y of [4.86,7.46,9.85])sash(bland,0,y,1.49,1.69,2)
  hanging(bland,.98,4.62,'UMBRELLAS',wine)
  watch.shop({name:'F. BLAGROVE',trade:'clock',tint:navy,entry:-1})
  // HE 1186051 records two tiers at No.40. Only the lower bay
  // survives in Oxford History's Snappy Snaps view. Infer the upper
  // glazing from its eight-over-eight sash. Paint inferred throughout.
  watch.bay({id:'watch',x:0,width:2.714,projection:.445,frontWidth:1.689,lights:1,
    columns:4,rows:4,trim:oak,surround:oak,tiers:[{y:4.866,height:1.989},{y:7.765,height:1.744}]})
  opening(watch,0,10.02,1.422,1.042,2,1,oak)
  // The pair at Mayo's carries on into the parapet
  // (HE 1047328, Oxford History 41–42 photograph 2026).
  for(const k of sides){
    const x=k*mayo.w/4
    mayo.shop({id:mayo.key('shop'),x,width:mayo.w/2,name:k<0?'WILLIAM MAYO':'WINES & SPIRITS',trade:'beer',tint:green,entry:-k})
    const faces=mayo.bay({id:mayo.key('oriel'),x,width:2.343,frontWidth:1.364,projection:.514,lights:1,columns:3,returnColumns:2,
      rows:4,trim:iron,surround:pale,tiers:[{y:5.103,height:2.48},{y:8.15,height:1.962},{y:10.907,height:1.61}]})
    for(const side of faces){
      side.box(0,12.363,-.069,side.w+.034,1.317,.161,plaster)
      for(const y of [6.58,12.079,12.871])side.box(0,y,.018,side.w+.077,.148,.19,iron)
    }
    mayo.box(x,12.88,.257,1.364,.128,.514,slate)
  }
  mayo.box(0,6.58,.047,mayo.w,.148,.281,iron)
  mayo.cyl(0,7.98,.146,.067,.067,8.94,iron,8)
}

// HE CC72/00983 (1911), reproduced at 43 and 44–46: the earlier red
// terracotta crown and three show windows, since stripped from No.43.
// The Cadena elevation beyond the pale bay at 44 is less certain.
function morton(s,a,c){
  const f=block(s,'cornmarket/43',12.46,13.8,'#aa4d36','43, HE CC72/00983, 1911',{role:'brick',roof:{rise:2.68}})
  const red='#aa4d36',clay='#bd7250',mould='#d29566',w=f.w/3
  pitch(f,0,12.46,-6.9,f.w,13.8,2.68,tile,red)
  f.shop({name:'H. & E. MORTON',font:'roman',number:'43',trade:'cloth',tint:wine,style:'iron'})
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
  const annexe=block(a,'cornmarket/44',10.78,14,pale,'44, Morton annexe, HE CC72/00983',{roof:{rise:2.38}})
  pitch(annexe,0,10.78,-7,annexe.w,14,2.38,slate,pale)
  annexe.shop({name:'H. & E. MORTON',font:'roman',trade:'cloth',tint:wine,entry:-1,style:'iron'})
  // The pale annexe in Morton's 1911 photograph has a much narrower
  // bow than the plot. Approximate its curve with three planes.
  annexe.bay({id:'bow',x:.29,width:2.029,frontWidth:1.113,projection:.381,lights:1,
    surround:pale,trim:cream,tiers:[{y:5.102,height:2.49},{y:8.604,height:2.29}]})
  annexe.box(0,10.75,.153,annexe.w,.229,.62,cream)
  const cafe=block(c,'cornmarket/45-46',11.64,17,bath,'45–46, Cadena, HE CC72/00983',{roof:{rise:2.64}})
  pitch(cafe,0,11.64,-8.5,cafe.w,17,2.64,slate,bath)
  cafe.shop({name:'CADENA  CAFÉ',trade:'bread',tint:green,awning:true,style:'stone'})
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

export function ploughRow(){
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
  morton(next(7.34),next(3.84),next(6.36))
}

// 47–52 turn into Frewin Court. Both ranges are in frewinGate.js.
export function banks(){
  bankers(run(296.35,246.51,294.43,241.06),run(301.61,261.39,296.35,246.51))
}
export function crownRow(){
  const isons=grocers(run(306.43,274.56,301.61,261.39),run(308.94,281.24,306.43,274.56))
  const bank=metropolitan(run(314.31,296.23,309.81,283.7))
  crownGate(isons,bank)
}
export function* cornmarketWest(){
  ploughRow()
  yield
  banks()
  yield
  crownRow()
  yield
  cornmarketYards()
  yield
  eastCorner()
}

// Wilkinson's 1864 group. Jackson's Oxford Journal, 15 Oct 1864 at
// Oxford History 53–54 and 55–58, plus the photograph before clearance.
// Keep Twining's two gables (HE CC73/00513, caption) separate from the
// four bays of the former Shakespeare Hotel, before the 1922 extension.
function bankers(a,s){
  const twining=block(a,'cornmarket/53',8.879,12.476,pale,'53, HE CC73/00513 caption',{roof:{rise:2.274}})
  const attic=cased(twining.model,'gables',face(twining,0,.096),{base:8.879,top:11.153})
  gables(twining,8.879,12.476,2,2.274,pale)
  for(const k of sides){
    sash(twining,k*1.367,5.038,1.41,1.976)
    sash(twining,k*1.367,7.589,1.24,1.461)
    opening(attic,k*1.367,9.523,.688,.692,2,0,oak)
  }
  twining.shop({name:'FRANCIS TWINING',trade:'tea',tint:green,entry:1,awning:true})
  stack(twining,0,10.079,-7.41,2,brick)

  const f=block(s,'cornmarket/54',14.258,16,pale,'54, Gillett, Jackson’s Oxford Journal 15 Oct 1864',{roof:{rise:4.624}})
  const hall=elevation(f.model,'hall',face(f,0,.31),{top:4.04,skin:true,wall:buff})
  pitch(f,0,14.258,-8,f.w,16,4.624,slate,pale)
  f.box(0,1.786,.074,f.w,4.282,.156,buff)
  for(const y of [4.052,10.485,14.104,14.336])f.box(0,y,.18,f.w,.222,.666,bath)
  for(let i=0;i<4;i++){
    const u=(i-1.5)*f.w/4
    if(i===1)door(hall,u,1.857,3.131)
    else opening(hall,u,1.891,2.296,2.561,3,1,oak)
    // The four stone bays retain single wide sashes and panelled
    // aprons below balustrades. Oxford History 53–54, Barclays view.
    const faces=f.bay({id:f.key('oriel'),x:u,width:3.151,frontWidth:1.632,projection:.857,lights:1,surround:bath,
      trim:cream,brackets:true,tiers:[{y:5.734,height:2.398},{y:9.107,height:2.287}]})
    for(const side of faces){
      const w=side.w
      side.box(0,7.456,.009,w-.46,.374,.031,buff)
      side.box(0,7.456,.028,w-.529,.312,.026,bath)
      side.box(0,10.489,-.012,w+.124,.146,.279,bath)
      side.box(0,11.121,-.012,w+.124,.138,.259,bath)
      side.box(-w/2,10.803,-.012,.21,.531,.245,bath)
      const count=side===faces[0]?5:3
      for(let i=0;i<count;i++){
        const x=w*((i+.5)/count-.5)
        side.box(x,10.803,0,.107,.528,.107,{ornament:bath})
        side.box(x,10.712,0,.174,.164,.174,{ornament:bath})
      }
    }
    for(const k of [-1,0,1])sash(f,u+k*.819,12.586,.687,1.991,1,2)
    const dormer=elevation(f.model,'dormer-'+i,face(f,u,-.085),
      {width:2.208,base:14.258,top:16.22,skin:true,wall:bath})
    dormer.box(0,15.239,-1.847,2.208,1.962,3.374,bath)
    dormer.cyl(0,16.21,-.359,1.129,1.071,.39,bath,16,0,pi/2)
    arch(dormer,0,16.21,1.129,1.096,-.108,.163,{ornament:cream})
    dormer.box(0,16.21,-1.652,2.388,.142,3.646,bath)
    opening(dormer,0,15.386,1.492,1.414,2,1,cream)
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
function pointed(f,panes,x,y,r,h,z,weight){
  const path=new T.Shape()
  path.moveTo(-r,0)
  path.quadraticCurveTo(-r*.88,h*.71,0,h)
  path.quadraticCurveTo(r*.88,h*.71,r,0)
  // All twelve headed lights use the same two profiles. Keep them on
  // one sheet behind the granite shafts instead of twelve separate draws.
  const points=path.getPoints(7)
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i]
    panes.push(x,y,z-.106,x+b.x,y+b.y,z-.106,x+a.x,y+a.y,z-.106)
    f.beam(x+a.x,y+a.y,z,x+b.x,y+b.y,z,weight,bath)
  }
  f.box(x,y+h*.47,z-.049,.065,h*.947,.068,oak)
}

// Grimbly's 46 ft frontage, 60 ft to the gables, four ground arches,
// 17 ft shop, shafts of two stones and an iron balcony. The 1940s view
// shows the later combined business. Retain the separate ironmonger.
function grocers(s,a){
  const panes=[],w=s.w/4,red='#9e503b',granite='#726865',hornton='#a97e52'
  const f=block(s,'cornmarket/55-57',15.192,17.3,red,'55–58, Grimbly, Jackson’s Oxford Journal 15 Oct 1864',
    {role:'brick',roof:{rise:3.103}})
  const attic=cased(f.model,'gables',face(f,0,.104),{base:15.192,top:18.295})
  gables(f,15.192,17.3,2,3.103,bath,tile)
  for(const k of sides){
    // Break the fascias at the granite piers. The pair of doors
    // occupies the two inner arches beneath the balcony lettering.
    f.shop({id:f.key('shop'),x:k*w,width:2*w,name:'',trade:'tea',tint:green,entry:-k,style:'iron'})
    for(const j of [0,1]){
      const x=k*(j+.5)*w
      const label=k<0?['WINES','GROCERIES'][j]:['TEAS','PROVISIONS'][j]
      f.sign(label,x,3.24,.759,w-.61,.47,green,gilt)
    }
    opening(attic,k*w,15.99,2.019,1.565,2,1,cream)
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
    pointed(f,panes,u,3.492,w/2,1.74,.771,.204)
    for(const k of sides){
      f.beam(u,3.53,.812,u+k*.97,4.72,.812,.052,oak)
      f.beam(u,3.53,.812,u+k*1.46,4.09,.812,.052,oak)
    }
    for(const k of sides){
      const v=u+k*w*.224
      opening(f,v,6.799,1.211,2.026,2,1,cream)
      pointed(f,panes,v,7.763,.693,1.094,.269,.145)
      f.cyl(v+.678*k,6.668,.256,.083,.102,2.059,hornton,8)
    }
    f.cyl(u,6.688,.307,.108,.135,2.209,red,8)
    for(const y of [10.536,13.452]){
      opening(f,u,y,2.163,1.853,3,1,cream)
      arch(f,u,y+.953,1.246,.551,.212,.16,bath)
    }
  }
  const glass=new T.BufferGeometry()
  glass.setAttribute('position',new T.Float32BufferAttribute(panes,3))
  glass.computeVertexNormals()
  f.add(new T.Mesh(glass,new T.MeshLambertMaterial({color:pane})))
  for(const y of [5.314,9.094,12.017,15.028])f.box(0,y,.123,f.w,.17,.51,bath)
  balcony(f,0,5.32,.949,f.w)
  f.sign('GRIMBLY, HUGHES & CO.',0,5.862,1.008,7.294,.462,green,cream)
  const isons=block(a,'cornmarket/58',14.601,16.3,brick,'58, Isons, Kidman & Watts',{role:'brick',ends:[-1],roof:{rise:2.688}})
  pitch(isons,0,14.601,-8.15,isons.w,16.3,2.688,slate,brick)
  isons.shop({name:'ISONS, KIDMAN & WATTS',trade:'iron',tint:navy,entry:-1,awning:true})
  // The 1940s view back past Grimbly Hughes shows the flat arcade
  // at 57–58, between the bank's stone oriel and the pointed arches.
  // Assume this was retained from the 1864 rebuilding. No later signs.
  for(let i=-2;i<=2;i++){
    const x=i*isons.w/5
    isons.opening({id:isons.key('arcade'),kind:'segmental',x,y:5.803,width:1.111,
      height:3.094,lights:1,rows:3,bars:1,rise:.405,trim:bath})
    arch(isons,x,6.945,.612,.455,.114,.117,bath)
    for(const y of [9.274,12.692])sash(isons,x,y,.925,2.034,1,2)
  }
  for(const y of [3.934,7.693,11.038,14.439])isons.box(0,y,.091,isons.w,.178,.428,bath)
  stack(isons,-2.522,16.777,-8.762,3,brick)
  return isons
}

// Retain the narrow entry between the ironmonger and the bank.
function crownGate(isons,bank){
  const gate=run(309.81,283.7,308.94,281.24)
  const model=building(gate,{id:'cornmarket/crown-passage',period:1911,width:gate.w,depth:16.31,eaves:6.85,wall:pale,
    source:'Oxford History, The Crown, OS 25-inch passage between Nos. 58 and 59.'})
  elevation(model,'front',gate).part('passage',{kind:'passage',x:0,width:gate.w,height:2.81})
  gate.box(0,3.727,-.029,gate.w+.35,.229,.44,oak)
  gate.box(0,3.226,.093,gate.w+.052,.821,.243,green)
  gate.sign('THE  CROWN',0,3.231,.235,gate.w-.102,.676,green,gilt)
  for(const side of [isons.left,bank.right]){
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
    const room=cased(model,k>0?'inner':'yard',face(gate,0,-13.83+2.48*k,k>0?0:pi),{base:3.11})
    sash(room,0,5.21,1.26,1.51,2)
    room.box(0,3.44,.09,2.84,.69,.29,oak)
    room.sign('THE  CROWN',0,3.44,.251,2.41,.47,iron,gilt)
  }
}

// H. G. W. Drinkwater's Metropolitan Bank, Jackson's Oxford Journal
// 11 Oct 1890. Doulting stone, three attic gables and twin oriels.
// Lower banking hall inferred from the bay rhythm above the later shop.
function metropolitan(s){
  const f=block(s,'cornmarket/59-61',13.361,16.45,bath,'59–61, Metropolitan Bank, Jackson’s Oxford Journal 11 Oct 1890',
    {ends:[1],roof:{rise:2.98}})
  const w=f.w/3
  gables(f,13.361,16.45,3,2.98,bath,'#68564d')
  for(let j=-1;j<=1;j++){
    const u=j*w
    if(j){
      // Stone mullion and transom on each face (Oxford History 59–61,
      // Greggs photograph). The canted soffit sits on carved corbels.
      f.bay({id:f.key('oriel'),x:u,width:3.505,frontWidth:1.994,lights:2,projection:.79,
        joinery:'square',rows:2,trim:bath,surround:bath,
        tiers:[{y:5.903,height:2.426},{y:9.11,height:2.152}]})
      f.box(u,4.432,.362,2.109,.342,.805,bath)
      pediment(face(f,u,.661),0,10.388,2.138,.51,bath)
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
  return f
}

// Hare, 1896–7, HE 1186063. Oxford History 62–65, Frank East photograph
// and the two early Carfax views looking north. The display turns the
// corner under the canted oriel. Sun Vaults has its own entrance at 63.
export function eastCorner(){
  const d=6.267
  const f=block(run(320.02,313.91,314.31,296.23),'cornmarket/62-65',12.794,d,bath,
    '62–65, Frank East photograph and early Carfax views, HE 1186063',{ends:[-1],roof:{rise:3.273}})
  const w=f.w,sun=6.146,main=w-sun
  pitch(f,0,12.794,-d/2,w,d,2.899,'#63564a',bath)
  const u=elevation(f.model,'draper',face(f,-sun/2,0),{width:main})
  u.shop({id:u.key('shop'),width:main,name:'FRANK  EAST     •     DRAPER & OUTFITTER',trade:'cloth',tint:oak,entry:-1,handbills:true,style:'iron'})
  const right=elevation(f.model,'sun',face(f,main/2,0),{width:sun})
  const dormers=cased(f.model,'dormers',face(right,0,.088),{width:sun,base:12.63,top:14})
  right.shop({id:right.key('shop'),x:-.951,width:sun-1.902,name:'SUN WINE STORES',trade:'beer',tint:green,entry:-1,style:'iron'})
  door(right,2.11,1.392,2.769)
  arch(right,2.11,2.762,.778,.617,.317,.142)
  right.sign('SUN VAULTS',2.082,3.637,.318,1.91,.319,green,gilt)
  hanging(right,1.196,5.033,'SUN',green)
  for(const h of [3.693,7.83,12.62])f.box(0,h,.091,w,.227,.482,pale)
  for(const k of sides){
    const x=k*main/4
    // Cross roofs with stone gables above the long arched windows.
    const g=elevation(f.model,'arch-'+k,face(u,x,0),{width:main/2})
    const attic=cased(f.model,'gable-'+k,face(g,0,.105),{width:main/2,base:12.51,top:16})
    pitch(face(g,0,-1.657,pi/2),0,12.681,0,3.319,main/2,3.273,'#63564a',bath)
    for(const j of sides){
      g.beam(j*main/4,12.653,.136,0,16.016,.136,.173,pale)
      opening(g,j*1.414,9.685,1.668,1.996,2,1,pale)
      pediment(g,j*1.414,10.88,2.059,.775,bath)
    }
    g.box(0,15.989,0,.291,.477,.417,pale)
    g.ball(0,16.299,.053,.138,.149,.138,buff)
    opening(attic,0,13.222,2.422,1.354,3,0,pale)
    arch(g,0,13.911,.546,.465,.193,.142)
    g.cyl(0,13.872,.127,.453,.453,.101,pane,20,0,pi/2)
    // Continuous glazing across each arch spring.
    const a=-k*.486
    g.opening({id:'arcade',kind:'fan',x:a,y:5.728,width:3.706,height:3.62,lights:6,rows:3})
    arch(g,a,5.662,1.927,1.927,.197,.246,pale)
    arch(g,a,5.662,2.112,2.112,.097,.112,buff)
    g.box(a,3.918,.184,4.189,.126,.443,cream)
    g.cyl(-k*(main/4-.153),8.111,.135,.066,.089,9.152,iron,8)
    const q=k*1.533
    opening(right,q,5.861,1.691,2.475,2,1,pale)
    arch(right,q,6.63,.889,.791,.248,.169,bath)
    opening(right,q,9.674,1.71,2.074,2,1,pale)
    pediment(right,q,10.847,2.109,.797)
    right.box(q,13.299,-.991,1.855,1.28,2.11,bath)
    opening(dormers,q,13.273,1.491,.99,2,1,cream)
    pitch(face(right,q,-1.057,pi/2),0,13.937,0,2.426,2.034,.728,slate,bath)
  }
  // Return to St Martin's Gate.
  const side=f.left
  side.shop({id:side.key('shop'),width:d,name:'FRANK EAST',trade:'cloth',tint:oak,entry:-1,handbills:true,style:'iron'})
  for(const y of [3.68,7.832,12.646])side.box(0,y,.103,d,.242,.482,pale)
  opening(side,-.359,5.751,2.963,2.245,4,1,pale)
  opening(side,-.587,9.871,2.714,2.046,3,1,pale)
  opening(cased(f.model,'return-gable',face(side,0,.108),{width:d,base:12.79,top:15.75}),0,13.426,1.387,1.036,3,0,bath)
  for(const k of sides)side.beam(k*d/2,12.82,.122,0,15.751,.122,.169,pale)
  side.sign('CORN MARKET STREET',-.43,4.267,.294,3.45,.431,navy,cream)
  const corner=face(f,-w/2+.274,-.314)
  corner.cyl(0,7.984,0,1.582,1.582,8.426,bath,10)
  corner.cyl(0,3.642,0,1.591,.752,.568,buff,10)
  for(const y of [4.27,6.71,9.972,12.089])corner.cyl(0,y,0,1.711,1.661,.181,pale,10)
  for(let j=-4;j<=1;j++){
    const a=(j+.5)*pi/5
    const facet=cased(f.model,'turret-'+j,face(corner,1.526*Math.sin(a),1.526*Math.cos(a),a),
      {width:.954,base:3.8,top:12.197})
    for(const y of [5.461,11.059])opening(facet,0,y,.779,1.516,2,1,cream)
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
  const vaults=block(run(290.97,314.303,311.727,307.147),'cornmarket/sun-vaults',7.279,5.331,brick,
    '62–65, Sun Vaults, Oxford Journal Illustrated 17 Jan 1912 caption',{role:'brick',roof:{rise:2.09}})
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
