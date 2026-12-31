import * as T from 'three'
import {Garb} from '../../engine/simulation/protocol.js'
import {paints,complexions,headTypes} from './rig.js'

const coats=['#423934','#2c3441','#776454','#373739','#5d443a','#3c423d','#696968','#414d58']
const gowns=['#5a3036','#3c5452','#534357','#334357','#6d5033','#7f4242','#425542','#675777']
const goods=['#735842','#4e5654','#584e49','#655e4c','#414a52','#5c6573','#58433d','#353945']
const worsted=['#3d3936','#252738','#393641','#373636','#473539','#293132','#4f4a42','#313949']
const hair=['#583826','#31231e','#765339','#3e2c21','#79452e','#917452','#241e1b','#463124']
const greys=['#84776a','#a9a295','#74665b','#c2bbab']
const eyes=['#445562','#5e5039','#654430','#3f3129','#536354','#353939']
const skin=['#c69272','#c38a6a','#d3a485','#b78260','#deb095','#cd977e','#ce9e7d','#d5a992']
const shirts=['#e3d9c4','#b7bdc5','#dbbdab','#b9b092','#d1c8b8','#bcbbad','#b9c6c1','#d7d0c2']
const bands=['#68343b','#383544','#b69156','#394c4a','#765548','#75627b','#344155','#896c46']
const linen='#e5d9bc',black='#252222',white='#ffffff'
const workshirts=['#c4b9a4','#a1acaa','#ddd3bb','#a89a86']
const livery=[coats[0],coats[1],coats[3],coats[7]]

export const civilian=0,vendor=1,carrier=2,coachman=3,millHand=4,punter=5,cricketer=6,umpire=7,young=8,boatman=9,aviator=10
const styles=Garb.BASE/aviator
export const photographer=Garb.BASE+(Garb.CONSTABLE+1)*8*Garb.VARIANTS
const tramDriver=photographer+1,conductor=tramDriver+1,pilot=conductor+1
export function tramCrew(id,collecting=false){
  return {...character(id,coachman),style:collecting?conductor:tramDriver}
}

// Service actors have individually fitted seats, reins and tools. Residents
// arrive from the simulation with their cut, age group and fitting already set.
function pattern(style){
  const seed=Math.imul(style+1,0x9e3779b1)>>>0
  if(style<Garb.BASE){
    const role=Math.floor(style/styles)
    const fitted=role===carrier||role===coachman||role>=punter&&role!==young
    const sport=role===punter||role===cricketer
    const age=role===young?0:sport?1:[1,2,1,2,1,3,2,2][seed>>>29]
    return {seed,age,role,fitted,lady:!fitted&&style%5<2}
  }
  const set=Math.floor((style-Garb.BASE)/Garb.VARIANTS)
  return {seed,age:set%4,lady:!!(set&4),garb:set>>3}
}

export function character(id,role=civilian){
  const style=role===aviator?pilot:role*styles+(id*37+Math.floor(id/17)*13)%styles
  const {seed,lady,fitted}=role===aviator?{seed:0,lady:false,fitted:true}:pattern(style)
  return {id,seed,lady,style,phase:id*2.39,
    build:fitted?1:.89+.034*(seed>>20&7),
    scale:fitted?1:(lady?.87:.93)+(id*7%11)*.014}
}

// The two extra swatches are an artistic choice. No nationality, student
// status or occupation determines facial structure or hair.
function appearance(style,{seed,age}){
  const variant=(style-Garb.BASE)%Garb.VARIANTS
  const tone=variant===30?'#986548':variant===31?'#714b39':skin[seed>>17&7]
  const cut=age===0?3:age===3?2:[0,4,1,0,1,4,0,1][seed>>21&7]
  const locks=age===3||age===2&&(seed>>14&3)===0?greys[seed>>9&3]:hair[seed>>10&7]
  return {tone,locks,cut}
}

const portraits=Uint8Array.from({length:pilot},(_,style)=>{
  if(style===photographer)return 2
  if(style===tramDriver)return 4
  if(style===conductor)return 1
  const p=pattern(style)
  return +p.lady*headTypes+appearance(style,p).cut
})
export function portraitIndex(style){return portraits[style]}

function relative(colour,base){
  const c=new T.Color(colour),b=new T.Color(base)
  return c.setRGB(c.r/b.r,c.g/b.g,c.b/b.b)
}

// Dark work coats and pale aprons, Early's POX0117015, 0117043 and
// 0117049. Compare the hats and contrasting blouses in POX0095846 (1909),
// and suits alongside gowns, New College POX0311808 (c.1900–10).
// The plates give tonal contrasts. Dyes, weaves and frequencies are inferred.
function outfit(style,p,row){
  const {seed,role,garb,lady,age,fitted}=p
  const {tone,locks}=appearance(style,p)
  const child=age===0,old=age===3,youngAdult=age===1
  const shop=role===vendor,mill=role===millHand,crew=role===boatman
  const river=role===punter,field=role===cricketer,sport=river||field
  const uniform=garb===Garb.CONSTABLE||garb===Garb.RAILWAY
  const service=garb===Garb.SERVICE,trade=garb===Garb.SHOP
  const affluent=garb===Garb.AFFLUENT,student=garb===Garb.UNDERGRADUATE,don=garb===Garb.DON
  const office=don||student||affluent||garb===Garb.CLERK
  const rural=garb===Garb.RURAL,work=garb===Garb.MANUAL||rural
  const apron=mill||shop||!child&&!uniform&&(
    service&&lady&&(seed&3)!==0||trade&&!(seed&1)||work&&(seed&7)===1)
  const shawl=lady&&!child&&!apron&&!office&&!sport&&(work||old)&&(seed&2)
  const blouse=lady&&!shop&&!uniform&&(child||shawl||apron||seed&2)
  const braces=!lady&&work&&!child&&!apron&&!(seed&3)
  const jacket=!crew&&!mill&&!shop&&!sport&&!blouse&&!child&&!braces&&!apron
  const academic=!lady&&don&&(seed&1)===0
  const commoner=!lady&&student&&!!(seed&1)
  const storm=role===coachman||!lady&&jacket&&!academic&&!commoner&&!uniform&&
    (old||affluent||don)&&(seed&3)===1
  const sailor=child&&!!(seed&1)
  const lace=lady&&!child&&!shawl&&!apron&&!uniform&&(office||role===civilian)&&(seed>>13&1)
  const bow=!lace&&!storm&&!uniform&&!shawl&&!apron&&!sailor&&
    (child||office||lady)&&(seed>>8&3)===0
  const scarf=!lady&&(crew||work&&!child&&!apron&&!(seed>>7&1))
  const bag=!apron&&!shawl&&((child&&(seed&2))||!uniform&&!affluent&&!don&&
    (student||garb===Garb.CLERK||garb===Garb.MANUAL)&&!(seed>>15&3))
  const colour=seed>>3&7,band=bands[seed>>22&7]
  const ribbon=role===coachman?(colour&1?'#4a494f':'#53483c'):'#36302a'
  const suit=uniform?'#242c3c':role===coachman?livery[colour%4]:shop?'#60707b':
    service?worsted[colour]:(work?goods:lady?gowns:office?worsted:coats)[colour]
  const shirt=workshirts[seed>>10&3]
  const top=role===umpire?'#e4ddca':sport?['#f2e9d7','#e8e2d5','#f2eddf','#ebdfc5'][seed>>8&3]:mill||braces||apron&&!lady&&!shop?shirt:
    blouse?shirts[seed>>10&7]:sailor?'#ddd6c4':suit
  const trousers=role===umpire?'#302828':field?'#e4dbc4':river?'#414353':
    uniform||office&&(seed>>5&1)?suit:(work?goods:coats)[seed>>6&7]

  // Choose one crown. An open head leaves the hair visible. Neither
  // a top hat nor a mortarboard is a default for an unclassified walker.
  const h=seed>>24&7
  let hat
  if(garb===Garb.CONSTABLE)hat='helmet'
  else if(garb===Garb.RAILWAY)hat='peaked'
  else if(river)hat='straw'
  else if(role===coachman)hat='hat'
  else if(role===umpire)hat='bowler'
  else if(shop||service&&apron)hat='baker'
  else if(lady){
    if(work&&!child&&h<4||service&&h<3)hat='bonnet'
    else if(rural||child&&h<3||!apron&&(student||!office)&&h<3)hat='country'
    else if(!mill&&!child&&!apron||child&&h===3)hat='hat'
  }else if(academic&&h<3||commoner&&h===0)hat='board'
  else if(crew)hat=h<7?'cap':undefined
  else if(field||role===carrier||mill||child&&h<6||work&&h<5||!office&&h<2)hat='cap'
  else if(rural||work&&h===5)hat='country'
  else if(!child&&(student&&h<4||!don&&h===6))hat='straw'
  else if(affluent&&h<4)hat='hat'
  else if(!child&&(!student||h<7))hat='bowler'
  const hatColour=hat==='cap'?(crew?goods[seed>>14&7]:field?['#233656','#703232','#225542','#48395d','#334c6c'][style%5]:suit):
    hat==='country'?(lady?'#d4b890':goods[seed>>14&7]):hat==='bonnet'?(h&1?band:linen):
    hat==='baker'?linen:hat==='straw'?'#d5b880':uniform?suit:lady?gowns[seed>>16&7]:black
  const beard=!lady&&!child&&!sport&&!uniform&&!youngAdult&&(seed>>26&3)===0
  const glasses=!child&&!sport&&!uniform&&(seed>>18&7)<(old||don?3:office?2:1)
  const ageMark=child?-1:(old?.8:youngAdult?.04:.37)+(seed>>8&7)*.027
  const wool=storm||academic||mill||sport||uniform?1:2+(seed>>>11)%3
  const weave=crew||shop?5:mill||braces?1+(seed>>21&1)*4:blouse?6:wool
  const stout=fitted?0:child?-.37:(seed>>5&7)*.2-.62
  const chest=fitted?0:(seed>>16&7)*.2-.71
  row({
    fixed:white,skin:relative(tone,complexions[+lady]),hair:locks,top:crew?worsted[colour]:top,sleeve:crew?shirt:top,
    suit:!child&&suit,trousers,breeches:!lady&&!jacket&&trousers,band:jacket&&!bow&&!uniform&&!scarf&&band,
    neckerchief:scarf&&(crew&&seed&2?'#8d3325':band),bow:bow&&band,
    facing:jacket&&top,finery:!uniform&&!bow&&!bag&&!child&&(office||role===civilian)&&(seed>>15&1)&&white,
    waistcoat:jacket&&!uniform&&['#66584c','#474440','#3f4243','#5b5148'][seed>>19&3],
    metal:white,tack:white,leather:white,linen:white,eye:white,storm:storm&&top,stud:storm&&white,
    longCoat:storm&&role!==coachman&&top,tunic:uniform&&white,
    garter:(mill||shop||braces||apron&&!lady)&&band,fichu:lace&&linen,edging:lady&&!child&&!apron&&!work&&band,
    knickers:child&&!lady&&trousers,sailor:sailor&&'#344057',frock:child&&lady&&suit,
    whiskers:!lady&&!child&&(beard||seed>>10&1)&&locks,beard:beard&&locks,
    spectacles:glasses&&white,sideburns:!lady&&!youngAdult&&!child&&!beard&&(seed>>25&1)&&locks,
    braces:braces&&band,satchel:bag&&white,shawl:shawl&&band,
    [hat]:uniform?white:hatColour,hatband:hat==='hat'&&(lady?band:ribbon),strawBand:hat==='straw'&&band,
    commoner:commoner&&black,academic:academic&&black,
    apron:apron&&(work||mill)&&!lady?(seed&2?'#bba88b':'#6a6256'):apron&&linen,
    flowers:lady&&hat==='hat'&&!child&&(affluent||office&&h>4)&&white,
    rain:seed&1?'#36343b':'#253a40',distantHat:hat?hatColour:locks
  },seed,ageMark,{
    top:crew?1:weave,suit:wool,sleeve:weave,waistcoat:6,trousers:!uniform&&seed&2?2:1,
    cap:3,apron:!lady&&seed&1?5:1,fichu:6,edging:6
  },[stout,chest,ageMark,+child])
}

// Alpha zero hides a layer. Positive values select the weave, in
// the same garment coordinates for both drawing paths.
export function palette(){
  const rows=pilot+1
  const data=new Float32Array(rows*paints.length*4)
  let offset=0
  function row(colours,seed,age=0,cloth={},figure=[0,0,0,0]){
    colours.enamel=['#263c31','#253346','#592b32','#242020','#573e2c'][seed%5]
    colours.fur=['#fff8ee','#e2b898','#c5aaa1','#73635c','#99837b'][(seed>>>8)%5]
    for(const paint of paints){
      const colour=colours[paint]
      if(paint==='features'){
        for(let k=0;k<4;k++)data[offset+k]=seed===undefined?0:((seed>>>(8*k))&255)/127.5-1
      }else if(paint==='portrait'){
        relative(eyes[(seed>>>12)%eyes.length],'#5a4437').toArray(data,offset)
        data[offset+3]=age
      }else if(paint==='build'){
        data.set(figure,offset)
      }else if(colour){
        new T.Color(colour).toArray(data,offset)
        data[offset+3]=cloth[paint]??1
      }
      offset+=4
    }
  }
  for(let style=0;style<photographer;style++)outfit(style,pattern(style),row)
  // Taunt's supplied portrait. The long beard and the ribbon over
  // the revers travel with both configurations of the field camera.
  const dark='#302e33',silver='#dad3c3'
  row({fixed:white,skin:white,eye:white,hair:silver,beard:'#f0e9d9',whiskers:silver,
    top:dark,sleeve:dark,suit:dark,facing:dark,trousers:'#423d3b',band:'#4a3637',
    waistcoat:'#403a38',leather:white,linen:white,metal:white,distantHat:silver},
  0x6a91ad93,.86,{top:2,sleeve:2,suit:2,waistcoat:3})
  // Oxford No 18, Sept 1906, and the late company crews in Tramway
  // Systems of the British Isles, City of Oxford and District Tramways.
  // Civilian jackets, conductor's badged peak, driver's leather apron.
  // Dye, bag cut and the driver's flat cap are choices within that period.
  for(const collecting of [false,true]){
    const suit=collecting?'#2d343c':'#53493b',hair=collecting?'#422d21':'#736354'
    row({fixed:white,skin:white,eye:white,hair,whiskers:hair,linen:white,leather:white,metal:white,
      top:suit,sleeve:suit,suit,facing:suit,waistcoat:'#564b3c',trousers:'#373638',
      band:collecting?'#833a2e':'#383532',peaked:collecting&&white,satchel:collecting&&white,
      cap:!collecting&&'#453e37',apron:!collecting&&'#653f2b',distantHat:suit},
    collecting?0xb3e5ad29:0xaba94256,collecting?.24:.53,{top:2,suit:2,sleeve:2,waistcoat:3,trousers:2,cap:1})
  }
  row({fixed:white,skin:white,hair:'#442e23',whiskers:'#442e23',eye:white,top:'#74412a',trousers:'#494a43',leather:white,metal:white,linen:white})
  const texture=new T.DataTexture(data,paints.length,rows,T.RGBAFormat,T.FloatType)
  texture.needsUpdate=true
  return texture
}
