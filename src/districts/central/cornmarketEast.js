import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {streetHouse,slateRoof,sash as doubleHung} from '../../architecture/streetHouse.js'
import {face,run,pitch,arch,stack,pediment,cream,oak,gilt,trim,slate,iron,brick,pi,sides} from '../../architecture/range.js'
import {block,elevation,cased,opening,sash,door,buolCorner} from './cornmarket.js'

// Oxford History, Cornmarket east, directory tables 2–20 and Old Views
// 8288, 7799 S and the southward view past Margetts. Choose 1908 below
// Market Street (Shepherd still at 7) and 1911 above it. The later City
// plate combines holdings. Use the 1876 block plan on the 13–20 page,
// checking the earlier divisions against HE CC72/02299 (1907).
const ink='#273734',wine='#662e30',navy='#293946',pale='#d9ccb0',ochre='#bba787'
const plaster=tint=>material('render',tint)
const small={...doubleHung,lights:2},short={...small,height:1.29,rows:3}
const narrow=[
  {id:'cornmarket/20',width:5.16,depth:15.35,eaves:10.03,bays:2,wall:plaster('#d5c4a6'),
    storeys:[small,short],dormers:[0],shop:{name:'STAR & GARTER',trade:'pub',tint:wine,entry:-1}},
  {id:'cornmarket/19',width:4.14,depth:13.91,eaves:8.16,bays:1,wall:plaster('#bea989'),
    storeys:[{kind:'bay',width:3.03,height:2.13,frontWidth:1.91,projection:.47,returnLights:1}],
    shop:{name:'E. ORPWOOD   •   SADDLER',trade:'saddles',tint:oak,entry:1}},
  // The directory lists Chavasse in 1911 but the census describes
  // the Bell as closed. Retain its sign at the start of the year.
  {id:'cornmarket/18',width:3.58,depth:13.6,eaves:10.95,bays:1,wall:plaster('#d3c9ae'),
    storeys:[{...doubleHung,width:1.68},small],shop:{name:'THE BELL INN',trade:'pub',tint:ink,entry:1}},
  {id:'cornmarket/17',width:4.5,depth:11.91,eaves:9.87,bays:2,wall:material('brick','#965b48'),
    storeys:[small,short],shop:{name:'OXFORD GOLDSMITHS',trade:'silver',tint:navy,awning:true,entry:-1}},
  {id:'cornmarket/16',width:4.3,depth:12.36,eaves:11.65,bays:1,wall:plaster('#d2bc98'),
    storeys:[{kind:'square',width:3.11,height:2.37,lights:4},{...doubleHung,width:1.99}],
    shop:{name:'HILLS & SAUNDERS',trade:'photographs',tint:oak,entry:1}},
  {id:'cornmarket/15',width:4.14,depth:12.12,eaves:10.48,bays:2,wall:material('ashlar','#cdb993'),
    storeys:[small,short],shop:{name:'G. E. WEEKS & CO.',trade:'bread',tint:ink,awning:true,entry:-1}}
]
function upper(plot,from,to){
  const {front:f}=streetHouse({...plot,from,to,period:1911,hoods:true,cornice:true,
    roof:{...slateRoof,rise:2.29,dormers:plot.dormers,parapet:plot.id!=='cornmarket/19'},
    source:'Oxford History, Cornmarket east 13–20, 1876 plan, 1772 widths and directory entries. HE CC72/02299, 1907.',
    inferred:'Earlier widths apportioned from the Buol party wall. Rear ranges, lost window divisions, colours and stock.'})
  if(plot.id==='cornmarket/16'){
    f.box(0,7.454,.102,f.w,.53,.318,oak)
    f.sign('PHOTOGRAPHIC ARTISTS',0,7.454,.27,f.w-.31,.367,oak,gilt)
  }
  if(plot.id==='cornmarket/18'||plot.id==='cornmarket/20'){
    const x=f.w/2-.26
    f.box(x,6.21,.641,.069,.076,1.54,iron)
    f.beam(x,6.91,.06,x,6.21,1.12,.054,iron)
    f.box(x,5.51,.892,.098,1.133,.934,plot.shop.tint)
    for(const k of sides)f.sign(plot.id==='cornmarket/18'?'BELL':'STAR',x+k*.056,5.55,.892,.846,.441,plot.shop.tint,gilt,k*pi/2)
  }
}

// Both corners of Market Street turn across a rounded light. Keep the
// radius off the walking line. The short central chord takes the glass.
function corner(s,spec,k,merchant,trade,tint){
  const {depth:d,eaves:h,wall}=spec,w=s.w,r=1.55,base=-1.1
  const model=building(s,{...spec,width:w,base})
  const x=-k*r/2,u=k*(w/2-r)
  s.box(x,(h+base)/2,-(d+.16)/2,w-r,h-base,d-.16,wall)
  s.box(k*(w-r-.16)/2,(h+base)/2,-(d+r)/2,r-.16,h-base,d-r,wall)
  s.block(x,-d/2,w-r,d)
  s.block(k*(w-r)/2,-(d+r)/2,r,d-r)
  s.box(0,h-.12,-d/2,w,.22,d-r,slate)
  pitch(s,0,h,-d/2-.76,w,d-r,2.23,slate,wall)
  const front=elevation(model,'front',face(s,x,0),{width:w-r,skin:true})
  const side=elevation(model,'market',face(s,k*w/2,-(d+r)/2,k*pi/2),{width:d-r,skin:true})
  const curves=[]
  for(let j=0;j<3;j++){
    const width=2*r*Math.tan((j===1?.76:.405)/2)
    const mid=j===1?k*pi/4:k*(j===0?.2025:pi/2-.2025)
    const p=face(s,u+r*Math.sin(mid),-r+r*Math.cos(mid),mid)
    p.box(0,(h+base)/2,-.726,width+.03,h-base,1.14,wall)
    const f=elevation(model,'bend-'+j,p,{width,skin:true})
    if(j===1){
      for(const y of [1.71,5.21,8.31,11.14])sash(f,0,y,.964,y<9?1.976:1.218,2)
    }
    curves.push(f)
  }
  for(const f of [front,side,...curves])for(const y of [3.709,6.948,9.881,h-.177,h+.096]){
    f.box(0,y,.064,f.w+.104,.131,y>h-.2?.414:.235,trim)
  }
  for(const [f,n] of [[front,1],[side,4]]){
    for(let i=0;i<n;i++){
      const x=f.w*((i+.5)/n-.5)
      sash(f,x,11.14,1.21,1.22,2)
      sash(f,x,8.31,1.36,2.01,2)
      if(f===front){
        f.opening({id:'venetian',kind:'fan',x,y:5.132,width:1.488,height:2.653,lights:3,rows:4})
        for(const j of sides)opening(f,x+j*1.154,4.831,.64,1.835,1,1,trim)
        arch(f,0,5.747,.947,.953,.159,.13)
      }else{
        sash(f,x,5.21,1.305,1.932)
        if(i===1)door(f,x,1.33,2.803)
        else opening(f,x,1.674,1.69,2.12,3,1,oak)
      }
    }
  }
  front.shop({name:merchant,trade,tint,entry:-k,awning:'striped'})
  for(const f of [...curves,side]){
    f.box(0,3.257,.109,f.w+.058,.57,.298,tint)
    f.box(0,3.598,.165,f.w+.106,.132,.384,oak)
  }
  side.sign(merchant,0,3.256,.271,side.w-.43,.479,tint,gilt)
  side.sign('MARKET STREET',-k*(side.w/2-1.63),4.02,.103,2.84,.338,iron,cream)
  stack(s,-k*(w/2-.663),h+2.247,-d/2,3,brick)
}
const chambers={id:'cornmarket/13-14',period:1911,depth:11.97,eaves:12.36,wall:plaster('#d6c4a5'),
  source:'Oxford History, Clarendon Chambers 13–15. Postcard 7799 S and Market Street entrance, JOJ 7 Sep 1867.',
  inferred:'Radius of the bend, glazing, depth and pitch of roof.'}
const margetts={id:'cornmarket/12',period:1908,depth:12,eaves:12.387,wall:plaster('#cabca4'),
  source:'Oxford History, 11–12, Margetts view south and advert of 3 Apr 1880. Private Market Street door.',
  inferred:'Corner radius and return fenestration. Before the 1912 move to No. 2.'}
function agent(s){
  const f=block(s,'cornmarket/11',12.803,11.8,'#ccc6b5','11–12, Hamlet & Dulake 1903–11. Photograph looking south past Margetts',
    {role:'render',period:1908})
  pitch(f,0,12.803,-5.9,f.w,11.8,2.26,slate,pale)
  f.shop({name:'HAMLET & DULAKE',trade:'agent',tint:navy,entry:1})
  // In the Margetts photograph the upper pair shares an apron. The
  // lower window projects separately just above the iron balcony.
  const bay={x:0,width:2.75,frontWidth:1.261,projection:.61,lights:1,columns:3,returnColumns:2,
    rows:6,surround:'#c7bdaa',trim:'#d9d0bb'}
  f.bay({...bay,id:'lower',y:5.124,height:2.524})
  f.bay({...bay,id:'upper',brackets:true,tiers:[{y:8.38,height:2.23},{y:11.39,height:2.23}]})
  f.box(0,12.871,0,f.w+.17,.263,.456,trim)
  f.box(0,3.741,.46,f.w,.151,1.38,oak)
  f.box(0,4.56,1.11,f.w,.066,.077,iron)
  for(let i=-11;i<=11;i++)f.box(i*f.w/23,4.124,1.111,.028,.868,.038,{ornament:iron})
}

// Hotel photographs show paired lights, a first-floor balcony and
// pedimented hotel door. The 1920s Boots frontage is a later remodelling.
function roebuck(s){
  const f=block(s,'cornmarket/8-10',10.41,10.8,'#ddceb3','8–10, Roebuck Hotel. Old views, 8288 and the southward postcard',
    {role:'render',period:1908,roof:{rise:2.84,kind:'pitched'}})
  pitch(f,0,10.41,-5.4,f.w,10.8,2.84,slate,pale)
  const lower=elevation(f.model,'hotel',face(f,0,.173),{base:0,top:3.69,skin:true,wall:material('wood',oak)})
  for(const x of [-9.04,-6.74,-5.08,-1.87,-.21,3.32,6.54,8.2]){
    sash(f,x,5.332,1.287,2.46,2)
    sash(f,x,8.585,1.247,1.77,2)
    f.box(x,6.697,.084,1.615,.136,.272,trim)
    if(x!==3.32)opening(lower,x,1.71,1.382,2.196,2,2,oak)
  }
  door(lower,3.32,1.84,2.827,ink)
  pediment(lower,3.32,2.846,2.69,.501)
  for(const x of [-10.33,-7.92,-3.46,1.51,5.07,9.96])f.box(x,1.75,.215,.234,3.55,.381,ink)
  f.box(0,3.589,.311,f.w,.488,.722,ink)
  f.sign('R O E B U C K    H O T E L',2.19,3.596,.688,9.26,.402,ink,gilt)
  for(const y of [3.86,4.441])f.box(0,y,.503,f.w,.045,.061,iron)
  for(let i=-48;i<=48;i++)f.box(i*.215,4.144,.502,.026,.574,.04,iron)
  for(const x of [-7.93,-3.87,.21,4.287,8.338]){
    const dormer=face(f,x,-.498)
    dormer.box(0,11.042,-.909,1.654,1.603,1.896,pale)
    dormer.box(0,11.883,-.92,1.891,.111,2.271,slate)
    const light=cased(f.model,'dormer-'+x,dormer,{width:1.654,base:10.26,top:11.88})
    sash(light,0,11.122,1.304,1.181,2)
  }
  for(const x of [-9.49,1.78,9.52])stack(f,x,13.32,-5.4,4,brick)
}
function marlborough(s){
  const f=block(s,'cornmarket/6-7',11.015,10,'#d4c19a','6–7, Wilkins rebuild of 1907, HT13827 caption and 1908 directory',
    {period:1908,roof:{rise:3.108,kind:'cross gables'}})
  const w=f.w/2
  f.shop({id:'shepherd',x:-f.w*.215,width:f.w*.57,name:'ARTHUR SHEPHERD',trade:'tailor',tint:ink,entry:-1,awning:true})
  f.shop({id:'civet-cat',x:f.w*.285,width:f.w*.43,name:'GOODALL & SHERRATT',trade:'toys',tint:wine,entry:1,awning:true})
  for(const k of sides){
    const x=k*w/2
    pitch(face(f,x,-5,pi/2),0,11.015,0,10,w,3.108,slate,pale)
    for(const j of sides){
      const u=x+j*w*.214
      f.opening({id:f.key('arch'),kind:'segmental',x:u,y:5.479,width:w*.369,height:3.18,lights:3,bars:2,rise:1.126})
      opening(f,u,9.11,w*.364,2.526,3,1,oak)
      f.beam(x+j*w/2,11.02,.133,x,14.19,.133,.218,trim)
    }
    const g=cased(f.model,k<0?'north-gable':'south-gable',face(f,x,.115),{width:w,base:11,top:14.19})
    opening(g,0,11.94,2.296,1.535,3,1,trim)
    f.box(x,14.29,.095,.244,.471,.28,trim)
  }
  for(const y of [3.792,7.427,10.79])f.box(0,y,.118,f.w+.111,.184,.429,trim)
  f.box(0,7.462,.295,6.382,.544,.204,oak)
  f.sign('THE  CIVET  CAT',0,7.458,.412,6.221,.478,oak,gilt)
  f.box(0,8.953,.653,.066,.067,1.417,iron)
  for(const k of sides)f.sign('CIVET CAT',k*.038,8.405,.962,1.363,.751,ink,gilt,k*pi/2)
}

const lower=[
  {id:'cornmarket/4',width:4.07,depth:10.16,eaves:10.088,wall:plaster('#d5c3a6'),bays:1,
    storeys:[{kind:'fan',width:1.734,height:2.64,lights:3},small],dormers:[0],
    shop:{name:'CITY RESTAURANT',tint:oak,entry:1,trade:'bread'}},
  {id:'cornmarket/3',width:6.79,depth:10.14,eaves:13.423,wall:material('brick','#9c614b'),bays:4,
    storeys:[{...small,height:2.272},{...small,height:1.938},short],shop:{name:'HOOKHAM, GADNEY & EMBLING',tint:ink,trade:'tailor',entry:-1,awning:true}},
  {id:'cornmarket/2',width:4.77,depth:10.54,eaves:12.941,wall:plaster('#cbbb9e'),bays:2,
    storeys:[small,small,short],shop:{name:'DAVIS’S FANCY STORES',tint:wine,trade:'toys',entry:1,awning:true}}
]
function carfax(plot,from,to){
  const {front:f}=streetHouse({...plot,period:1908,from,to,hoods:true,cornice:true,
    roof:{...slateRoof,rise:2.432,dormers:plot.dormers,parapet:false},
    source:'Oxford History, east 2–4 and old view 8288, c.1908, north from Carfax.',
    inferred:'Widths divided from OS frontage and visible bays. Sash divisions and rear depths.'})
  if(plot.id==='cornmarket/3'){
    f.box(0,3.78,.594,f.w,.137,1.33,oak)
    for(const y of [3.94,4.49])f.box(0,y,1.204,f.w,.042,.052,iron)
    for(let i=-17;i<=17;i++)f.box(i*f.w/35,4.139,1.204,.031,.697,.044,iron)
    for(const y of [6.974,10.01,13.156])f.box(0,y,0,f.w,.149,.404,trim)
  }
}
export const cornmarketEastIds=[...narrow.map(p=>p.id),chambers.id,margetts.id,
  'cornmarket/11','cornmarket/8-10','cornmarket/6-7',...lower.map(p=>p.id)]
export function cornmarketEast(only){
  const wants=id=>!only||id===only
  // Salter's 1772 frontages in yards, feet and inches, converted to
  // metres. The remainder at Market Street belongs to the rebuilt corner.
  const [a,b]=buolCorner,length=Math.hypot(307-a,224-b)
  // The road turns gradually south of Buol's. Carry its party wall
  // into the first plot, losing about eight inches halfway along the row.
  // Each individual house still has a straight, rigid frontage.
  const point=x=>{
    const t=x/length,offset=.21*Math.sin(Math.PI*t)
    return [a+(307-a)*t-.926*offset,b+(224-b)*t+.376*offset]
  }
  let edge=0
  for(const plot of narrow){
    if(wants(plot.id))upper(plot,point(edge),point(edge+plot.width))
    edge+=plot.width
  }
  if(wants(chambers.id))corner(run(...point(edge),307,224),chambers,1,'TWINING  •  WINES','beer',ink)
  if(wants(margetts.id))corner(run(311,232,313.07,237.78),margetts,-1,'MARGETTS','hats',wine)
  if(wants('cornmarket/11'))agent(run(313.07,237.78,314.8,242.6))
  if(wants('cornmarket/8-10'))roebuck(run(314.8,242.6,322,262.5))
  if(wants('cornmarket/6-7'))marlborough(run(322,262.5,326.5,276.9))
  // Leave the Golden Cross entry open between 6 and 4.
  const total=lower.reduce((n,p)=>n+p.width,0)
  const foot=x=>[327.6+5*x/total,280.2+14.8*x/total]
  edge=0
  for(const plot of lower){
    if(wants(plot.id))carfax(plot,foot(edge),foot(edge+plot.width))
    edge+=plot.width
  }
}
