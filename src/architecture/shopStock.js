// Oxford History, Cornmarket 43–44 (Morton), 62–65 (Frank East) and
// 26–28 (the 1906 window). Use full-height displays, folded goods and
// cards in the glass. The merchandise and its colours are inferred from
// the trades in the directories, not transcriptions of the shop windows.
import {pi,sides,oak,gilt,iron,cream} from './range.js'

const ivory='#efdeb6',claret='#8d3d38',navy='#30445b',teal='#405e54',tan='#b98050'
const cloth=[claret,'#ad795c',navy,'#a18d69',teal,'#836477']
const leather=['#63382b','#352b26','#935735','#422e29']
// Retain the silhouette and contrasting trim in compact geometry. Use
// the workshop's common box and octagon batches even for tiny fittings.
const show=ornament=>({ornament})
const brass=show(gilt),paper=show(ivory),dark=show(iron)

function hat(f,x,y,n){
  const h=.16+.04*(n%4),felt=n%3?iron:'#aa8961'
  f.box(x,y+h*.5,.374,.038,h,.038,brass)
  f.box(x,y+.014,.374,.194,.028,.132,show(oak))
  f.cyl(x,y+h,.374,.184,.184,.026,show(felt),8)
  f.cyl(x,y+h+.082,.374,.121,.121,n%2?.16:.203,show(felt),8)
  f.cyl(x,y+h+.036,.374,.125,.125,.046,brass,8)
}

function coat(f,x,y,n){
  const colour=show([navy,'#66534c','#484344',teal][n%4]),h=.874-.079*(n%3)
  f.box(x,y+.025,.36,.266,.05,.178,show(oak))
  f.box(x,y+.132,.36,.047,.231,.047,brass)
  const top=y+h+.196
  f.box(x,top-h/2,.36,.348,h,.21,colour)
  f.box(x,top-.035,.36,.44,.085,.188,colour)
  f.cyl(x,top+.065,.36,.077,.077,.107,paper,8)
  f.box(x,top-.077,.474,.17,.18,.021,paper)
  for(const k of sides){
    f.beam(x+k*.195,top-.04,.36,x+k*.235,top-h*.83,.425,.105,colour)
    f.box(x+k*.079,top-.114,.496,.092,.277,.039,colour,0,-k*.38)
  }
  f.box(x,top-.035,.517,.038,.145,.026,show(claret))
  for(let i=0;i<3;i++)f.box(x,top-.3-.105*i,.478,.022,.022,.023,brass)
}

function parcels(f,x,y,n){
  const count=3+n%3
  for(let j=0;j<count;j++){
    const w=.454-(j%3)*.042,tint=j===1?ivory:cloth[(j+n)%cloth.length]
    f.box(x,y+.047+j*.094,.367,w,.091,.307,show(tint),.035*(j-1))
    f.box(x,y+.042+j*.094,.526,w*.92,.021,.016,ivory)
  }
  f.box(x-.093,y+count*.047,.526,.021,count*.094,.022,brass)
  f.box(x-.093,y+count*.094,.368,.021,.012,.318,brass)
}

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

function boot(f,x,y,n){
  const k=n%2?1:-1,hide=show(leather[n%4]),h=n%3?.287:.447
  f.box(x,y+.061,.4,.362,.036,.162,dark)
  f.box(x-k*.113,y+.025,.4,.122,.05,.148,show(oak))
  f.box(x+k*.037,y+.121,.4,.164,.089,.157,hide)
  f.cyl(x+k*.112,y+.118,.4,.078,.078,.086,hide,8)
  f.box(x-k*.089,y+h*.5+.06,.4,.154,h,.153,hide)
  f.box(x-k*.089,y+h+.043,.4,.162,.03,.165,show(tan))
  for(let j=0;j<4;j++)f.box(x-k*.063,y+.172+j*.031,.48,.069,.01,.013,gilt,0,-k*.24)
}

function bottles(f,x,y,n,chemist){
  for(const k of n%3===0?sides:[0]){
    const h=.224+.061*((n+k+1)%4),u=x+k*.119
    const tint=show((chemist?['#a25636',navy,'#658c83']:[teal,'#593c31','#575c30'])[(n+k+1)%3])
    const r=k?.084:.115
    f.cyl(u,y+h*.5,.389,r,r,h,tint,8)
    if(chemist&&!k){
      f.box(u,y+h+.014,.389,.18,.031,.18,brass)
      f.box(u,y+h+.048,.389,.052,.045,.052,paper)
    }else{
      f.box(u,y+h+.065,.389,.069,.13,.069,tint)
      f.box(u,y+h+.127,.389,.079,.039,.079,chemist?paper:brass)
    }
    f.box(u,y+h*.49,.389+r,.112,.123,.015,paper)
    f.box(u,y+h*.49,.4+r,.08,.022,.008,n%2?teal:claret)
  }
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

// Low tier of stacked jars behind a few taller stoneware pots. Keep
// the lip and the broad paper label visible on compact tiles.
function preserves(f,x,y,n){
  const h=.21+.034*(n%4),jar=show(n%4===0?'#a4532a':ivory)
  const label=n%4===0?paper:show(claret)
  f.cyl(x,y+h/2,.358,.118,.106,h,jar,8)
  f.cyl(x,y+h+.012,.358,.124,.124,.038,n%3?paper:brass,8)
  f.box(x,y+h*.54,.474,.134,h*.58,.012,label)
  f.box(x,y+h*.64,.482,.095,.018,.006,jar)
  if(n%3===1){
    f.cyl(x,y+h+.126,.358,.084,.084,.192,jar,8)
    f.cyl(x,y+h+.23,.358,.095,.095,.026,brass,8)
  }
}

function landscape(f,x,y,n){
  // Mounted landscapes. Distinguish the hills, horizon and a church
  // tower at window scale without embedding reproductions of prints.
  const h=n%2?.405:.514
  f.box(x,y+h/2,.332,.448,h,.053,show(n%2?oak:gilt))
  f.box(x,y+h/2,.364,.412,h-.035,.016,paper)
  f.box(x,y+h/2,.38,.335,h-.132,.019,show(n%2?'#9aafa9':'#b9ab89'))
  f.box(x,y+h*.325,.398,.335,h*.27,.012,show(n%2?'#586a4e':'#735441'))
  f.box(x-.047,y+h*.54,.405,.044,h*.302,.009,show('#594731'))
  f.box(x+.047,y+h*.433,.406,.172,.045,.009,show(oak))
}

const red='#71362d',blue='#365367',green='#294439',brown='#704530',old='#a9977a'

// The two Minty showrooms and Brazier's have furniture full height in
// the cases. Vary the framing, back splats and seat fabric between them.
function chair(f,x,y,i,name){
  const tint=[red,blue,green][name.length%3]
  const wood={ornament:i%2?oak:brown}
  for(const k of sides){
    f.box(x+k*.251,y+.627,.223,.053,1.254,.061,wood)
    f.box(x+k*.251,y+.248,.498,.053,.496,.061,wood)
    f.box(x+k*.251,y+.211,.363,.038,.038,.31,wood)
  }
  f.box(x,y+.467,.36,.55,.091,.353,wood)
  f.box(x,y+.541,.36,.536,.06,.352,{ornament:i%2?tint:'#99753e'})
  f.box(x,y+1.216,.224,.588,.108,.075,wood)
  f.box(x,y+.738,.224,.522,.076,.063,wood)
  if(i%2)f.box(x,y+.97,.224,.157,.422,.047,wood)
  else for(const k of [-1,0,1])f.box(x+k*.139,y+.977,.224,.039,.431,.048,wood)
}

function paint(f,x,y,i,j){
  // Peattie's sample boards and tins.
  const shade={ornament:[red,blue,green,old,brown][(i+2*j)%5]}
  if(j){
    f.box(x,y+.28,.314,.407,.56,.084,paper)
    f.box(x,y+.28,.361,.35,.50,.018,shade)
    f.box(x,y+.087,.376,.183,.058,.018,paper)
  }else{
    f.cyl(x,y+.164,.358,.156,.156,.328,shade,8)
    f.cyl(x,y+.336,.358,.163,.163,.026,dark,8)
    f.box(x,y+.17,.508,.188,.161,.03,paper)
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
  if(trade==='paper')trade=row===1?'agent':'books'
  if(trade==='post'&&(row||i%4))trade=row?'hats':'agent'
  // Show a different face of the stock on the upper shelf. Place the
  // larger items behind the cards, clear of the glazed returns.
  const n=i+3*row+name.length
  switch(trade){
    case 'chair':case 'antiques':chair(f,x,y,i,name);break
    case 'paint':paint(f,x,y,i,row);break
    case 'post':post(f,x,y);break
    case 'confectioner':confectioner(f,x,y,i,row);break
    case 'jars':case 'dairy':preserves(f,x,y,n);break
    case 'prints':landscape(f,x,y,n);break
    case 'music':
      f.box(x,y+.219,.343,.308,.438,.055,show(n%2?navy:claret))
      f.box(x,y+.222,.381,.275,.404,.023,paper)
      f.box(x,y+.359,.398,.184,.026,.011,dark)
      for(let j=0;j<4;j++)f.box(x,y+.109+j*.041,.398,j===3?.163:.214,.009,.009,dark)
      break
    case 'china':
      f.cyl(x,y+.119,.361,.146,.073,.238,paper,8)
      f.cyl(x,y+.256,.361,.061,.146,.046,paper,8)
      f.cyl(x,y+.315,.361,.086,.055,.081,paper,8)
      f.cyl(x,y+.193,.361,.137,.121,.048,show(n%2?navy:teal),8)
      break
    case 'fish':
      f.box(x,y+.031,.355,.461,.062,.318,paper)
      f.ball(x,y+.117,.365,.158,.068,.092,show(n%2?'#768582':'#a9aba4'))
      f.box(x-.164,y+.122,.373,.077,.112,.021,show('#697572'),0,-.34)
      f.box(x+.099,y+.134,.439,.022,.022,.012,dark)
      break
    case 'cigars':
      for(let j=0;j<2+n%4;j++){
        const u=x+.022*Math.sin(n+j)
        const level=y+(j+.5)*.081
        f.box(u,level,.361,.38,.081,.261,show(j%2?tan:oak))
        f.box(u,level,.496,.118,.045,.012,brass)
      }
      break
    case 'robes':
      if(row&&i%2)coat(f,x,y,n)
      else for(let j=0;j<4;j++)f.box(x,y+.049+j*.093,.361,.41-.01*j,.09,.244,show(j===2&&i%3===0?claret:'#272528'))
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
    case 'boots':boot(f,x,y,n);break
    case 'trunks':trunk(f,x,y,n);break
    case 'agent':case 'photographs':mounted(f,x,y,n,trade==='photographs');break
    case 'beer':case 'pub':case 'drugs':case 'barber':bottles(f,x,y,n,trade==='drugs'||trade==='barber');break
    case 'tea':{
      // Lidded tea chests and canisters with pale lithographed labels.
      const h=.301+.052*(n%4),tint=show([teal,claret,tan,navy][n%4])
      if(n%2)f.box(x,y+h/2,.362,.35,h,.296,tint)
      else f.cyl(x,y+h/2,.362,.154,.154,h,tint,8)
      f.box(x,y+h,.362,.358,.038,.318,brass)
      f.box(x,y+h*.55,.514,.216,.127,.024,paper)
      f.box(x,y+h*.56,.531,.135,.044,.011,tint)
      break
    }
    case 'stationer':case 'books':
      for(let k=-1;k<=1;k++){
        const h=.241+.054*((n+k+1)%4),a=x+k*.114
        f.box(a,y+h/2,.359,.11,h,.232,show(cloth[(n+k+1)%cloth.length]))
        f.box(a,y+h*.703,.479,.1,.04,.013,brass)
        f.box(a,y+.05,.479,.1,.014,.013,gilt)
      }
      break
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
    case 'bread':
      f.box(x,y+.048,.369,.422,.096,.322,show('#8d6641'))
      if(n%2)f.ball(x,y+.165,.369,.176,.117,.129,show('#db9c53'))
      else{
        f.cyl(x,y+.177,.369,.137,.137,.191,show(tan),8)
        f.cyl(x,y+.277,.369,.138,.138,.052,paper,8)
        f.box(x,y+.336,.369,.059,.086,.059,show(claret))
      }
      break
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
      f.cyl(x,y+.146,.371,.139,.139,.25,show(n%2?'#967057':'#657070'),8)
      f.cyl(x,y+.275,.371,.151,.151,.03,brass,8)
      f.box(x,y+.307,.371,.083,.04,.042,dark)
      f.box(x+.19,y+.185,.371,.159,.04,.06,dark,0,.19)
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
    f.box(x+.104,y+.053,.554,.141,.101,.012,paper,0,0,-.25)
    f.box(x+.104,y+.057,.561,.078,.019,.009,dark,0,0,-.25)
  }
}
