// Oxford History, Cornmarket 43–44 (Morton), 62–65 (Frank East) and
// 26–28 (the 1906 window). Use full-height displays, folded goods and
// cards in the glass. The merchandise and its colours are inferred from
// the trades in the directories, not transcriptions of the shop windows.
import {chair,boot,cigars} from './furnishings.js'
import {plane,hammer,pan} from './workshopStock.js'
import {books,stationery,showCard,prints} from './bookDisplay.js'
import {bottles,shaving,groceries,preserves,china,canister} from './shopVessels.js'
import {coat,hat,parcels} from './drapery.js'
import {bread,fish} from './foodDisplay.js'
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
  if(photo){
    f.box(x,y+h/2+.017,.407,.277,h-.14,.014,show('#af9071'))
    f.ball(x,y+h*.56,.425,.065,.085,.013,dark)
    f.box(x,y+h*.33,.424,.189,.089,.025,dark)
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
    f.ball(x,y+.325,.446,.029,.031,.029,'#895a39')
  }else{
    const r=.125+.011*Math.sin(14*i+j)
    f.cyl(x,y+.078,.445,.026,.073,.156,brass,10)
    f.cyl(x,y+.164,.445,r+.021,.066,.03,paper,8)
    f.cyl(x,y+.23,.445,r*.81,r*.88,.102,{ornament:i%2?'#98613d':'#af7647'},8)
    f.cyl(x,y+.294,.445,r*.843,r*.857,.026,{ornament:'#e9d8ad'},8)
    for(let l=-1;l<=1;l++)f.ball(x+l*.051,y+.31,.469,.026,.021,.026,'#843f32')
  }
}

const red='#71362d',blue='#365367',green='#294439',brown='#704530',old='#a9977a'

function paint(f,x,y,i,j){
  // Peattie's sample boards and tins.
  const shade={ornament:[red,blue,green,old,brown][(i+2*j)%5]}
  if(j){
    f.box(x,y+.28,.314,.407,.56,.084,paper)
    f.box(x,y+.28,.361,.35,.50,.018,shade)
    f.box(x,y+.087,.376,.183,.058,.018,paper)
  }else{
    canister(f,x,y,.358,i,.138,.297,shade.ornament)
  }
}

function post(f,x,y){
  f.box(x,y+.245,.306,.474,.49,.239,{ornament:red})
  f.box(x,y+.483,.328,.499,.045,.307,dark)
  f.box(x,y+.361,.438,.317,.039,.035,dark)
  f.box(x,y+.175,.435,.255,.212,.019,paper)
  for(const j of [-1,0,1])f.box(x,y+.175+j*.043,.45,j?.153:.197,.012,.012,dark)
}

export function goods(f,x,y,i,row,{trade,name='',handbills,hatsOnly}){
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
    case 'jars':case 'dairy':preserves(f,x,y,n);break
    case 'prints':prints(f,x,y,n);break
    case 'music':
      f.box(x,y+.219,.343,.308,.438,.055,show(n%2?navy:claret))
      f.box(x,y+.222,.381,.275,.404,.023,paper)
      f.box(x,y+.359,.398,.184,.026,.011,dark)
      for(let j=0;j<4;j++)f.box(x,y+.109+j*.041,.398,j===3?.163:.214,.009,.009,dark)
      break
    case 'china':china(f,x,y,.35,n);break
    case 'fish':fish(f,x,y,n);break
    case 'cigars':cigars(f,x,y,n);break
    case 'robes':
      if(row&&i%2)coat(f,x,y,n)
      else parcels(f,x,y,n,true)
      break
    case 'wool':case 'parcels':parcels(f,x,y,n);break
    case 'cloth':case 'tailor':
      if(row&&hatsOnly)hat(f,x,y,n)
      else if(row&&(i%3===0||trade==='tailor'&&i%3===2))coat(f,x,y,n)
      else if(row&&i%3===1)hat(f,x,y,n)
      else parcels(f,x,y,n)
      if(row&&i%4===1&&handbills)handbill(f,x,y+.637+.03*i,i%8===1?.16:-.12)
      break
    case 'hats':hat(f,x,y,n);break
    case 'boots':boot(f,x,y,n,leather[n%4]);break
    case 'trunks':trunk(f,x,y,n);break
    case 'agent':case 'photographs':mounted(f,x,y,n,trade==='photographs');break
    case 'beer':case 'pub':case 'drugs':bottles(f,x,y,n,trade==='drugs');break
    case 'barber':
      if(n%3)shaving(f,x,y,n)
      else bottles(f,x,y,n,true)
      break
    case 'tea':groceries(f,x,y,n);break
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
    case 'clock':
      f.box(x,y+.224,.37,.327,.427,.204,show(leather[n%4]))
      for(const h of [.033,.443])f.box(x,y+h,.37,.389,.062,.24,show(oak))
      f.cyl(x,y+.247,.488,.141,.141,.041,brass,8,0,pi/2)
      f.cyl(x,y+.247,.516,.119,.119,.026,paper,8,0,pi/2)
      f.box(x,y+.296,.535,.013,.099,.015,dark)
      f.box(x+(n%2?.035:-.035),y+.224,.535,.081,.016,.014,dark,0,n%2?-.53:.53)
      break
    case 'umbrellas':
      for(const k of [-1,0,1]){
        const u=x+k*.166,h=.886+.061*k,z=k?.33:.43
        f.cyl(u,y+h/2,z,.078,.015,h,show([teal,claret,navy][k+1]),8)
        f.box(u,y+h+.07,z,.035,.165,.035,show(tan))
        f.box(u+.043,y+h+.157,z,.121,.037,.037,brass)
        f.box(u+.086,y+h+.122,z,.033,.08,.036,brass)
      }
      f.box(x,y+.036,.37,.468,.072,.36,show(oak))
      for(const k of sides)f.box(x+k*.214,y+.262,.5,.033,.49,.033,brass)
      f.box(x,y+.499,.512,.457,.041,.041,brass)
      break
    case 'iron':
      if(n%4<2)pan(f,x,y,.358,n)
      else{
        plane(f,x,y,.257)
        if(n%2)hammer(f,x-.146,y,.416)
      }
      break
    case 'silver':
      f.cyl(x,y+.031,.37,.086,.121,.062,brass,8)
      f.box(x,y+.148,.37,.045,.216,.045,brass)
      f.cyl(x,y+.302,.37,.153,.073,.168,show('#d5d0bd'),8)
      f.cyl(x,y+.389,.37,.156,.156,.025,brass,8)
      break
    case 'saddles':
      f.box(x,y+.108,.36,.078,.216,.155,show(oak))
      f.ball(x,y+.24,.36,.225,.097,.157,show(leather[n%4]))
      f.box(x,y+.172,.47,.176,.192,.092,show(tan),0,.26)
      f.box(x,y+.18,.528,.036,.29,.03,dark)
      f.box(x,y+.054,.528,.118,.026,.055,brass)
      break
  }
  if(!row&&i%3===1&&(trade==='boots'||trade==='iron'||trade==='bread'||trade==='silver')){
    showCard(f,x+.104,y,.555)
  }
}
