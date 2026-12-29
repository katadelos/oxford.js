// Oxford History, Cornmarket 43–44 (Morton), 62–65 (Frank East) and
// 26–28 (the 1906 window). Use full-height displays, folded goods and
// cards in the glass. The merchandise and its colours are inferred from
// the trades in the directories, not transcriptions of the shop windows.
import {chair,boot,cigars} from './furnishings.js'
import {plane,hammer,pan} from './workshopStock.js'
import {books,stationery,showCard,prints,faceOut} from './bookDisplay.js'
import {bottles,bottle,shaving,groceries,groceryStacks,preserves,china,canister,dressPlate} from './shopVessels.js'
import {coat,hat,parcels,umbrellas} from './drapery.js'
import {clothRolls,hatBox,hangingSample,pharmacySet} from './shopDisplays.js'
import {silverDisplay,clockDisplay} from './silverDisplay.js'
import {bread,fish} from './foodDisplay.js'
import {tradePrint} from './tradePrint.js'
import {material} from './materials.js'
import {pi,sides,oak,gilt,iron,cream} from './range.js'

const ivory='#efdeb6',claret='#8d3d38',navy='#30445b',teal='#405e54',tan='#b98050'
const cloth=[claret,'#ad795c',navy,'#a18d69',teal,'#836477']
const leather=['#63382b','#352b26','#935735','#422e29']
const show=ornament=>({ornament})
const brass=show(gilt),paper=show(ivory),dark=show(iron)

function trunk(f,x,y,n){
  const hide=leather[n%4],h=.294+.055*(n%3)
  f.box(x,y+h/2,.369,.528,h,.31,show(hide))
  f.box(x,y+h-.078,.371,.538,.025,.315,show(oak))
  for(const k of sides){
    f.box(x+k*.173,y+h/2,.369,.036,h+.005,.326,show('#aa7d50'))
    f.box(x+k*.173,y+h-.112,.541,.055,.049,.014,brass)
  }
  f.box(x,y+h-.108,.543,.13,.034,.046,dark)
  f.box(x,y+h-.072,.545,.045,.058,.023,gilt)
}

function mounted(f,x,y,n,photo){
  const h=.395+(n%2)*.104
  f.box(x,y+h/2,.359,.395,h,.056,show(oak))
  f.box(x,y+h/2,.392,.355,h-.043,.02,paper)
  for(const k of sides)f.beam(x+k*.088,y+h*.62,.334,x+k*.088,y,.17,.019,show(oak))
  if(photo){
    tradePrint(f,'portrait',x,y+h/2+.017,.404,.247,h-.115,n)
  }else{
    f.box(x,y+h-.103,.406,.23,.034,.02,dark)
    for(let j=0;j<3;j++)f.box(x,y+h-.176-j*.048,.406,j===2?.182:.263,.013,.015,dark)
  }
}

// Taunt's view of East at Carfax has paper strips across the window.
// Their lettering is indistinct. Hang them just inside the plate.
function handbill(f,x,y,roll){
  f.box(x,y,.584,.736,.149,.012,paper,0,roll)
  for(const [offset,width] of [[-.2,.141],[0,.187],[.2,.141]])
    f.box(x+offset*Math.cos(roll),y+offset*Math.sin(roll),.593,width,.022,.006,show(claret),0,roll)
  for(const k of sides)f.box(x-k*.05*Math.sin(roll),y+k*.05*Math.cos(roll),.593,.68,.009,.006,iron,0,roll)
}

function confectioner(f,x,y,i,j){
  if(j&&i%7===2){
    // Tiered cake on a footed stand.
    f.cyl(x,y+.064,.45,.039,.098,.128,brass,8)
    f.cyl(x,y+.149,.45,.149,.081,.043,paper,8)
    for(let k=0;k<3;k++){
      const r=.13-k*.032,level=y+.17+.112*k
      f.cyl(x,level+.056,.45,r,r,.112,paper,8)
      f.cyl(x,level+.023,.45,r+.003,r+.003,.023,{ornament:'#b37f71'},8)
    }
  }else if((i+2*j)%5===1){
    for(let k=0;k<2+i%3;k++)
      f.box(x,y+.042+k*.084,.461,.25,.084,.192,{ornament:k%2?'#7e4333':'#d3b17d'},.09*Math.sin(k+i))
  }else if((i+j)%3===0){
    f.cyl(x,y+.134,.446,.111,.102,.268,paper,8)
    f.cyl(x,y+.17,.446,.112,.109,.091,{ornament:'#a3613c'},8)
    f.cyl(x,y+.29,.446,.115,.115,.047,{ornament:gilt},8)
    f.ball(x,y+.325,.446,.029,.031,.029,show('#895a39'))
  }else{
    const r=.125+.011*Math.sin(14*i+j)
    f.cyl(x,y+.078,.445,.026,.073,.156,brass,10)
    f.cyl(x,y+.164,.445,r+.021,.066,.03,paper,8)
    f.cyl(x,y+.23,.445,r*.81,r*.88,.102,{ornament:i%2?'#98613d':'#af7647'},8)
    f.cyl(x,y+.294,.445,r*.843,r*.857,.026,{ornament:'#e9d8ad'},8)
    for(let l=-1;l<=1;l++)f.ball(x+l*.051,y+.31,.469,.026,.021,.026,show('#843f32'))
  }
}

const red='#71362d',blue='#365367',green='#294439',brown='#704530',old='#a9977a'

function paint(f,x,y,i,j){
  // Peattie's sample boards and tins.
  const shade={ornament:[red,blue,green,old,brown][(i+2*j)%5]}
  if(j){
    f.box(x,y+.28,.314,.407,.56,.084,paper)
    f.box(x,y+.28,.361,.35,.50,.018,shade)
    tradePrint(f,'paint',x,y+.095,.372,.183,.077,i)
  }else{
    canister(f,x,y,.358,i,.138,.297,shade.ornament,'paint')
  }
}

function post(f,x,y){
  f.box(x,y+.245,.306,.474,.49,.239,{ornament:red})
  f.box(x,y+.483,.328,.499,.045,.307,dark)
  f.box(x,y+.361,.438,.317,.039,.035,dark)
  f.box(x,y+.175,.435,.255,.212,.019,paper)
  tradePrint(f,'collection',x,y+.175,.446,.245,.203)
}

// A shallow case has just over eight inches between the lining and
// the glass. Put turned bowls and ranges of small cloth-bound volumes
// in front, reserving an entire light for plates or face-out books.
export function narrowGoods(f,x,y,i,row,trade,bay){
  const n=i+row*7+bay*3
  switch(trade){
    case 'china':
      if((row+i+bay)%3===0)dressPlate(f,x,y,.003,n,.208)
      else{
        china(f,x-.118,y,0,n,.567)
        china(f,x+.106,y,0,n+2,.546)
      }
      break
    case 'beer':case 'drugs':
      for(const k of [-1,0,1])bottle(f,x+k*.147,y,0,n+(k?1:0),trade==='drugs'?'chemist':'beer',k?.91:1.19)
      break
    case 'cloth':parcels(f,x,y,n,false,.167,0);break
    case 'paper':
      if(row){
        const wood=material('wood','#523826')
        f.box(x,y+.134,0,.454,.268,.088,wood)
        f.box(x,y+.043,.069,.466,.086,.044,wood)
        for(const k of sides){
          const u=x+k*.107
          f.box(u,y+.173,.059,.201,.262,.026,paper)
          tradePrint(f,'stationery',u,y+.195,.073,.184,.203,n+(k>0?1:0))
        }
        break
      }
      books(f,x,y,n,true)
      break
    case 'books':
      if(row&&(i+bay)%4===0){
        faceOut(f,x-.132,y,.05,n)
        faceOut(f,x+.132,y,.05,n+1)
      }else books(f,x,y,n,true)
      break
  }
}

export function goods(f,x,y,i,row,{trade,name='',handbills,hatsOnly,spacing,shelves}){
  if(trade==='antiques'&&i%2)trade='clock'
  if(trade==='paper')trade=row===1?'stationer':'books'
  if(trade==='post'&&(row||i%4))trade=row?'stationer':'agent'
  // Show a different face of the stock on the upper shelf. Place the
  // larger items behind the cards, clear of the glazed returns.
  const n=i+7*row+name.length
  switch(trade){
    case 'chair':case 'antiques':chair(f,x,y,i,name);break
    case 'paint':paint(f,x,y,i,row);break
    case 'post':post(f,x,y);break
    case 'confectioner':confectioner(f,x,y,i,row);break
    case 'grocer':groceryStacks(f,x,y,n,row);break
    case 'jars':preserves(f,x,y,n);break
    case 'dairy':
      if(n%2)china(f,x,y,.35,n)
      else{
        for(let j=0;j<2;j++){
          const u=x+(j-.5)*.194
          f.cyl(u,y+.078,.316,.094,.094,.156,show('#c38945'),16)
          f.cyl(u,y+.157,.316,.086,.086,.003,show('#e9ce82'),16)
        }
        showCard(f,x+.037,y,.514,'cheese',n)
      }
      break
    case 'prints':prints(f,x,y,n);break
    case 'music':
      f.box(x,y+.219,.343,.308,.438,.055,show(n%2?navy:claret))
      f.box(x,y+.222,.381,.275,.404,.023,paper)
      tradePrint(f,'music',x,y+.222,.394,.26,.388,n)
      for(const k of sides)f.beam(x+.08*k,y+.317,.321,x+.08*k,y,.18,.018,show(oak))
      break
    case 'china':
      // Wide stations at Summertown. Set the dinner plate up behind
      // the nested bowls, then show the matching jugs in two sizes.
      if(spacing>=.58&&n%5===3){
        dressPlate(f,x-.024,y,.257,n,row?.234:.205)
        china(f,x+.068,y,.444,1,.63)
      }else if(spacing>=.58&&n%5===0){
        china(f,x-.088,y,.31,0,1.18)
        china(f,x+.173,y,.412,0,.618)
      }else china(f,x,y,.35,n)
      break
    case 'fish':fish(f,x,y,n);break
    case 'cigars':cigars(f,x,y,n);break
    case 'robes':
      if(row&&i%2)coat(f,x,y,n)
      else parcels(f,x,y,n,true)
      break
    case 'wool':case 'parcels':parcels(f,x,y,n);break
    case 'cloth':case 'tailor':
      if(row&&hatsOnly)hat(f,x,y,n)
      else if(!row&&spacing>=.54&&n%3===0)clothRolls(f,x,y,n)
      else if(row===1&&shelves===2&&spacing>=.57&&trade==='cloth'&&i%3===2)hangingSample(f,x,y,n)
      else if(row&&(i%3===0||trade==='tailor'&&i%3===2))coat(f,x,y,n)
      else if(row&&i%3===1)hat(f,x,y,n)
      else parcels(f,x,y,n)
      if(row&&i%4===1&&handbills)handbill(f,x,y+.637+.03*i,i%8===1?.16:-.12)
      break
    case 'hats':
      if(!row&&i%2===0){
        const lid=hatBox(f,x,y,n)
        if(i%4===0)hat(f,x,y+lid,3)
      }else if(row===2&&i%2)hatBox(f,x,y,n+1)
      else hat(f,x,y,n)
      break
    case 'boots':boot(f,x,y,n,leather[n%4]);break
    case 'trunks':trunk(f,x,y,n);break
    case 'agent':case 'photographs':mounted(f,x,y,n,trade==='photographs');break
    case 'beer':case 'pub':bottles(f,x,y,n,/WINE/.test(name)||trade==='pub'&&row?'wine':'beer');break
    case 'drugs':
      if(/PERFUMER/.test(name))bottles(f,x,y,n,'scent')
      else if((n%2||!row)&&spacing>=.52)pharmacySet(f,x,y,n)
      else bottles(f,x,y,n,'chemist')
      break
    case 'barber':
      if(n%3)shaving(f,x,y,n)
      else bottles(f,x,y,n,'scent')
      break
    case 'tea':
      if(!name&&spacing>=.45&&(row===2||!row&&i%4===1))groceryStacks(f,x,y,n,row)
      else groceries(f,x,y,n)
      break
    case 'books':books(f,x,y,n);break
    case 'stationer':stationery(f,x,y,n);break
    case 'toys':
      if(n%2){
        f.box(x,y+.139,.375,.367,.136,.191,show(claret))
        f.box(x-.102,y+.265,.375,.162,.16,.191,show(teal))
        f.box(x+.103,y+.259,.375,.072,.123,.073,dark)
        for(const k of sides)f.cyl(x+k*.114,y+.075,.484,.076,.076,.04,dark,8,0,pi/2)
      }else{
        f.box(x,y+.146,.38,.352,.292,.264,show(cloth[n%cloth.length]))
        f.box(x,y+.289,.38,.368,.046,.28,brass)
        f.box(x,y+.139,.52,.182,.11,.022,paper)
      }
      break
    case 'bread':bread(f,x,y,n);break
    case 'optician':
      f.box(x,y+.202,.331,.43,.405,.058,show(teal))
      for(const k of sides){
        f.cyl(x+k*.092,y+.229,.385,.083,.083,.045,brass,8,0,pi/2)
        f.cyl(x+k*.092,y+.229,.413,.066,.066,.026,show(n%2?navy:cream),8,0,pi/2)
      }
      f.box(x,y+.248,.41,.059,.017,.02,brass)
      break
    case 'corn':
      f.ball(x,y+.217,.367,.187,.216,.162,show(n%2?ivory:'#bf9b6e'))
      f.box(x,y+.418,.367,.126,.092,.097,show(oak))
      f.box(x,y+.216,.525,.16,.091,.023,show(claret))
      break
    case 'clock':clockDisplay(f,x,y,i,row,name);break
    case 'umbrellas':umbrellas(f,x,y,n);break
    case 'iron':
      if(n%4<2)pan(f,x,y,.358,n)
      else{
        plane(f,x,y,.257)
        if(n%2)hammer(f,x-.146,y,.416)
      }
      break
    case 'silver':silverDisplay(f,x,y,i,row,name);break
    case 'saddles':
      f.box(x,y+.108,.36,.078,.216,.155,show(oak))
      f.ball(x,y+.24,.36,.225,.097,.157,show(leather[n%4]))
      f.box(x,y+.172,.47,.176,.192,.092,show(tan),0,.26)
      f.box(x,y+.18,.528,.036,.29,.03,dark)
      f.box(x,y+.054,.528,.118,.026,.055,brass)
      break
  }
  if(!row&&i%3===1&&(trade==='bread'||trade==='fish'))showCard(f,x+.094,y,.559,trade,trade==='bread'&&n%3===1?1:0)
}
