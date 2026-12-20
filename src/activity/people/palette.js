import * as T from 'three'
import {paints,complexions,locks} from './rig.js'

const coats=['#423934','#2c3441','#776454','#373739','#5d443a','#3c423d','#696968','#414d58']
const gowns=['#5a3036','#3c5452','#534357','#334357','#6d5033','#7f4242','#425542','#675777']
const hair=['#583826','#31231e','#765339','#3e2c21','#918474','#b6afa5','#974e31']
const skin=['#c69272','#bc8664','#d3a485','#b78260','#95654b','#704a38']
const shirts=['#dfd4bc','#b7bdc5','#dbbdab','#b9b092']
const bands=['#68343b','#383544','#b69156','#394c4a']
const linen='#e5d9bc',black='#252222',white='#ffffff'

const styles=120

export const civilian=0,vendor=1,carrier=2,coachman=3,millHand=4,aviator=5
const roles=[civilian,vendor,carrier,coachman,millHand]
// Working clothes and pale aprons, Early POX0117015, 0117043 and
// 0117049. The photographs give tonal values but not fabric colours.
const workshirts=['#c4b9a4','#a1acaa','#ddd3bb','#a89a86']
const livery=[coats[0],coats[1],coats[3],coats[7]]
function pattern(index,role){
  const fitted=role===carrier||role===coachman||role===aviator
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
  function row(colours){
    for(const paint of paints){
      const colour=colours[paint]
      if(colour){
        new T.Color(colour).toArray(data,offset)
        data[offset+3]=1
      }
      offset+=4
    }
  }
  for(const role of roles)for(let style=0;style<styles;style++){
    const {seed,lady,scholar}=pattern(style,role),shop=role===vendor,mill=role===millHand
    const suit=role===coachman?livery[seed>>3&3]:scholar?'#24232a':
      shop?'#60707b':(lady?gowns:coats)[seed>>3&7]
    const top=mill?workshirts[seed>>10&3]:lady&&!shop&&(seed&2)?shirts[seed>>10&3]:suit
    const ordinary=role===civilian&&!scholar&&!lady
    const cap=role===carrier||mill&&!lady||ordinary&&(seed>>12&3)===0,boater=ordinary&&!cap&&(seed>>24&3)===0
    const bowler=ordinary&&!cap&&!boater&&!(seed>>10&1)
    const felt=!mill&&!shop&&!scholar&&!cap&&!boater&&!bowler
    const hat=lady?gowns[seed>>16&7]:black,band=bands[seed>>22&3]
    const face=relative(skin[(seed>>>17)%skin.length],complexions[+lady])
    const tint=relative(hair[(seed>>>10)%hair.length],locks[+lady])
    row({
      fixed:white,skin:face,hair:tint,top,suit,trousers:coats[seed>>6&7],band,
      whiskers:!lady&&(seed&1)&&tint,beard:!lady&&(seed>>28&3)===0&&tint,
      hat:felt&&hat,hatband:felt&&(lady?band:'#36302a'),bowler:bowler&&black,
      straw:boater&&'#d5b880',strawBand:boater&&band,cap:cap&&suit,academic:scholar&&black,
      apron:mill?(lady?linen:seed&2?'#bba88b':'#6a6256'):shop&&linen,baker:(shop||mill&&lady)&&linen,flowers:lady&&felt&&white,
      rain:seed&1?'#36343b':'#253a40',distantHat:shop||mill&&lady?linen:boater?'#d5b880':cap?suit:hat
    })
  }
  row({fixed:white,skin:white,hair:white,whiskers:white,top:'#74412a',trousers:'#494a43'})
  const texture=new T.DataTexture(data,paints.length,rows,T.RGBAFormat,T.FloatType)
  texture.needsUpdate=true
  return texture
}
