import * as T from 'three'
import {paints,complexions} from './rig.js'

const coats=['#423934','#2c3441','#776454','#373739','#5d443a','#3c423d','#696968','#414d58']
const gowns=['#5a3036','#3c5452','#534357','#334357','#6d5033','#7f4242','#425542','#675777']
const hair=['#583826','#31231e','#765339','#3e2c21','#84776a','#a9a295','#79452e']
const eyes=['#445562','#5e5039','#654430','#3f3129','#536354','#353939']
const skin=['#c69272','#bc8664','#d3a485','#b78260','#95654b','#704a38']
const shirts=['#dfd4bc','#b7bdc5','#dbbdab','#b9b092']
const bands=['#68343b','#383544','#b69156','#394c4a']
const linen='#e5d9bc',black='#252222',white='#ffffff'

const styles=120

export const civilian=0,vendor=1,carrier=2,coachman=3,millHand=4,punter=5,cricketer=6,umpire=7,young=8,aviator=9
const roles=[civilian,vendor,carrier,coachman,millHand,punter,cricketer,umpire,young]
// Working clothes and pale aprons, Early POX0117015, 0117043 and
// 0117049. The photographs give tonal values but not fabric colours.
const workshirts=['#c4b9a4','#a1acaa','#ddd3bb','#a89a86']
const livery=[coats[0],coats[1],coats[3],coats[7]]
function pattern(index,role){
  const fitted=role===carrier||role===coachman||role>=punter&&role!==young
  return {seed:Math.imul(index+1,0x9e3779b1)>>>0,fitted,
    lady:!fitted&&index%5<2,scholar:role===civilian&&index%10===9}
}

// Stable identity shared by street, railway and vehicle occupants.
// A fitted seat fixes the distance to the footboard and hand grips.
export function character(id,role=civilian){
  const index=role===aviator?0:(id*37+Math.floor(id/17)*13)%styles
  const {seed,lady,scholar,fitted}=pattern(index,role)
  return {id,seed,lady,scholar,
    style:index+role*styles,phase:id*2.39,
    build:fitted?1:.89+.034*(seed>>20&7),
    scale:fitted?1:(lady?.87:.93)+(id*7%11)*.014}
}

export function childStyle(style){
  return young*styles+style%styles
}

function relative(colour,base){
  const c=new T.Color(colour),b=new T.Color(base)
  return c.setRGB(c.r/b.r,c.g/b.g,c.b/b.b)
}

// Every vertex identifies a fabric. Alpha selects optional geometry,
// keeping the same shape batches across occupations and colourways.
export function palette(){
  const rows=styles*roles.length+1
  const data=new Float32Array(rows*paints.length*4)
  let offset=0
  function row(colours,seed,age=0){
    for(const paint of paints){
      const colour=colours[paint]
      if(paint==='features'){
        // A single portrait mesh. Width, jaw, nose projection and rest
        // of the lips vary independently, including under facial hair.
        for(let k=0;k<4;k++)data[offset+k]=seed===undefined?0:((seed>>>(8*k))&255)/127.5-1
      }else if(paint==='portrait'){
        // Relative iris colour and age. Childhood changes the proportions
        // of the face under the hat as well as the height of the figure.
        relative(eyes[(seed>>>12)%eyes.length],'#5a4437').toArray(data,offset)
        data[offset+3]=age
      }else if(colour){
        new T.Color(colour).toArray(data,offset)
        data[offset+3]=1
      }
      offset+=4
    }
  }
  for(const role of roles)for(let style=0;style<styles;style++){
    const {seed,lady,scholar}=pattern(style,role),shop=role===vendor,mill=role===millHand
    const youth=role===young,official=role===umpire
    const river=role===punter,field=role===cricketer,sport=river||field
    const suit=role===coachman?livery[seed>>3&3]:scholar?'#24232a':
      shop?'#60707b':(lady?gowns:coats)[seed>>3&7]
    const blouse=lady&&!shop&&(seed&2)
    const top=official?'#e4ddca':sport?'#f2e9d7':mill?workshirts[seed>>10&3]:blouse?shirts[seed>>10&3]:suit
    const ordinary=role===civilian&&!scholar&&!lady
    const cap=field||youth&&!lady||role===carrier||mill&&!lady||ordinary&&(seed>>12&3)===0,boater=river||ordinary&&!cap&&(seed>>24&3)===0
    const bowler=official||ordinary&&!cap&&!boater&&!(seed>>10&1)
    const felt=!mill&&!shop&&!scholar&&!cap&&!boater&&!bowler
    const hat=lady?gowns[seed>>16&7]:black,band=bands[seed>>22&3]
    const face=relative(skin[(seed>>>17)%skin.length],complexions[+lady])
    const locks=(seed>>>10)%(sport||youth?4:hair.length),tint=hair[locks]
    const age=youth?-1:locks===5?.95:locks===4?.67:(seed>>8&7)*.045
    const hatColour=field?['#233656','#703232','#225542','#48395d','#334c6c'][style%5]:suit
    const jacket=!mill&&!shop&&!sport&&!blouse
    const trousers=official?'#302828':field?'#e4dbc4':river?'#414353':coats[seed>>6&7]
    row({
      fixed:white,skin:face,hair:tint,top,suit,trousers,breeches:!lady&&!jacket&&trousers,band:jacket&&band,
      facing:jacket&&top,finery:role===civilian&&!scholar&&(seed>>15&1)&&white,
      waistcoat:jacket&&['#66584c','#474440','#3f4243','#5b5148'][seed>>19&3],
      metal:white,leather:white,linen:white,
      whiskers:!lady&&!youth&&(seed&1)&&tint,beard:!lady&&!youth&&!sport&&(seed>>28&7)===0&&tint,
      hat:felt&&hat,hatband:felt&&(lady?band:'#36302a'),bowler:bowler&&black,
      straw:boater&&'#d5b880',strawBand:boater&&band,cap:cap&&hatColour,academic:scholar&&black,
      apron:mill?(lady?linen:seed&2?'#bba88b':'#6a6256'):shop&&linen,baker:(shop||mill&&lady)&&linen,flowers:lady&&felt&&white,
      rain:seed&1?'#36343b':'#253a40',distantHat:shop||mill&&lady?linen:boater?'#d5b880':cap?hatColour:hat
    },seed,age)
  }
  row({fixed:white,skin:white,hair:'#442e23',whiskers:'#442e23',top:'#74412a',trousers:'#494a43',leather:white,metal:white,linen:white})
  const texture=new T.DataTexture(data,paints.length,rows,T.RGBAFormat,T.FloatType)
  texture.needsUpdate=true
  return texture
}
