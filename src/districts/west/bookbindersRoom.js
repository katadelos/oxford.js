// CAMRA, Old Bookbinders (157133), describes two rooms served by one
// bar. The date of the division is unknown. The screen, furnishings
// and objects here are an interpretation for 1911. Let the daylight
// from Canal Street through into the front of the smaller room.
import {placed} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {loft,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {picture} from '../../architecture/sittingRoom.js'
import {panel} from '../../architecture/craft/oak.js'
import {tradePrint} from '../../architecture/tradePrint.js'
import {tankard} from '../../architecture/innFittings.js'
import {aleGlass,bottle,whisky} from '../../architecture/barStock.js'
import {matchStand} from '../north/eagleRoomDetails.js'
import {black,old,brass,ebony,nut,elm,steel,edge,frame,finish,turned,pipe} from '../north/lambCabinet.js'
import {bookbindersBar} from './bookbindersBar.js'

const green=material('paint','#32594c'),pale=material('paint','#b9c091')
const bone=material('paint','#ebdcb8'),wine=material('paint','#883a2b')
const red=material('wood','#743621'),ash=material('wood','#b88352')
const range=95,rail=2.363

// A 22 mm rail above each light takes the bottom of the fan. Leave
// room between the curving bars to see the figures through both panes.
function screen(f,left,right,n){
  const w=right-left,p=face(f,(right+left)/2,-2.28),pitch=(w-.097)/n
  p.obstacle(0,0,w,.156)
  p.box(0,.496,0,w,.992,.052,ebony)
  p.box(0,.997,0,w,.045,.154,nut)
  p.box(0,1.862,0,w,.022,.056,red)
  p.box(0,2.16,0,w,.103,.096,red)
  for(let i=0;i<=n;i++){
    const x=pitch*(i-n/2),end=i===0||i===n
    p.box(x,1.116,0,end?.097:.043,2.232,end?.128:.08,nut)
    if(end){
      for(const y of [.094,.947,1.07,2.123,2.218])p.box(x,y,0,.104,.052,.149,ebony)
      turned(p,x,2.231,0,red,[[0,.067],[.014,.063],[.03,.047],[.057,.026],
        [.069,.036],[.079,.029],[.102,.044],[.13,.044],[.158,.03],[.173,.006]])
    }
    if(i===n)break
    const u=x+pitch/2
    for(const k of sides){
      const q=face(p,u,0,k>0?0:pi)
      panel(placed(q,0,.011,0,.091),{height:.845,width:pitch-.048,colour:green})
      clearPane(face(q,0,.132),0,1.566,pitch-.043,1.103)
      frame(q,0,1.435,.009,pitch-.054,.824,red,.014)
      for(const j of sides){
        q.box(j*(pitch/2-.049),1.398,.004,.004,.684,.002,bone)
        q.box(0,1.398+.342*j,.004,pitch-.098,.004,.002,bone)
      }
    }
    for(const k of sides){
      const curve=samples(10,t=>[u+k*(pitch-.051)*.5*Math.sin(pi*t/2),1.861+.25*(1-Math.cos(pi*t/2)),0])
      pipe(p,curve,.009,old,[0,0,1])
    }
    p.box(u,1.985,0,.009,.242,.021,nut)
    p.box(u,2.033,0,.062,.062,.014,green,0,pi/4)
  }
  for(const k of sides){
    const q=face(p,0,0,k>0?0:pi)
    q.box(0,.065,.048,w,.13,.037,ebony)
    edge(q,0,.942,.04,w,red)
    edge(q,0,2.142,.044,w,elm)
  }
}

// The backs are stopped short of the window sill on Canal Street.
// At each end a brass pin secures a raised hand rest. All seat datums
// below coincide with the appointments in town/bookbinders.rs.
function bench(p,window){
  const w=window?2.3:2.36,h=window?.7:1.104
  p.obstacle(0,-.026,w,.548)
  p.box(0,.209,-.018,w-.056,.418,.416,ebony)
  p.box(0,h/2,-.258,w,h,.084,green)
  for(let i=-1;i<=1;i++){
    const x=i*w/3
    panel(placed(p,x,.169,0,.069),{width:w/3-.015,height:.333,colour:green})
    if(!window)panel(placed(p,x,-.205,0,.442),{width:w/3-.009,height:.62,colour:nut})
  }
  for(let i=-1;i<=1;i++)p.box(0,.435,.015+i*.154,w,.042,.152,i===0?elm:ash)
  edge(p,0,.393,.218,w,nut)
  p.box(0,h-.018,-.238,w,.036,.118,nut)
  edge(p,0,h-.056,-.196,w,elm)
  for(const k of sides){
    const x=k*(w/2-.033)
    p.box(x,.518,-.201,.06,.278,.065,nut)
    turned(p,x,.456,.171,nut,[[0,.028],[.01,.032],[.02,.022],[.052,.018],
      [.089,.022],[.104,.028],[.126,.023],[.142,.028],[.167,.031]])
    p.box(x,.639,-.013,.066,.036,.394,nut)
    p.ball(x,.638,.182,.033,.018,.031,nut)
    p.cyl(x,.657,.171,.007,.007,.002,brass,12)
    p.box(x,.658,.171,.011,.001,.001,black,.4)
  }
}

function chair(p){
  p.obstacle(0,0,.44,.44)
  const rim=(h,w,d)=>samples(32,t=>{
    const a=2*pi*t,x=Math.sin(a),z=Math.cos(a)
    const rounded=v=>Math.sign(v)*Math.pow(Math.abs(v),.67)
    return [w*rounded(x)*(1+.078*z),h,d*rounded(z)]
  },true)
  loft(p,finish(elm),[rim(.412,.183,.184),rim(.421,.21,.208),rim(.449,.21,.208),
    rim(.456,.202,.201)],{caps:true,range})
  for(const k of sides){
    for(const j of sides){
      const x=.146*k,z=.144*j
      p.beam(x*1.209,.009,z*1.234,x,.433,z,.032,nut)
      p.ball(x*1.209,.021,z*1.234,.022,.021,.022,red)
    }
    p.cyl(k*.165,.164,0,.012,.012,.333,red,10,0,pi/2)
    pipe(p,[[k*.15,.4,-.148],[k*.152,.56,-.173],[k*.174,.861,-.212],
      [k*.193,.943,-.222]],.017,nut,[1,0,0])
    p.ball(k*.193,.942,-.222,.019,.019,.019,red)
  }
  p.cyl(0,.164,0,.01,.01,.341,nut,10,pi/2)
  for(let i=0;i<3;i++){
    const h=.592+.149*i
    const path=samples(16,t=>{
      const u=2*t-1
      return [u*(.157+.015*i),h+.039*(1-u*u),-.211-.02*i+.034*u*u]
    })
    sweep(p,finish(nut),path,[[.009,-.031],[.014,-.023],[.012,.022],[.006,.03],[-.009,.03],[-.009,-.031]],
      {closed:true,caps:true,range})
    pipe(p,path.map(([x,y,z])=>[x,y+.017,z+.012]),.004,elm)
  }
}

// A cast pedestal leaves space for knees on the two short tables.
// Return the working surface so the game and papers follow its height.
function table(p,w){
  const r=w/2-.023
  p.obstacle(0,0,w,w)
  for(let i=0;i<4;i++){
    const q=face(p,0,0,pi/4+i*pi/2)
    pipe(q,[[0,.241,.035],[0,.161,r*.342],[0,.087,r*.751],[0,.053,r]],.019,black,[1,0,0])
    pipe(q,[[0,.121,.031],[0,.091,r*.381],[0,.11,r*.625]],.009,black,[1,0,0])
    q.cyl(0,.033,r,.024,.033,.066,black,14)
    q.beam(0,.592,.028,0,.686,r,.028,black)
  }
  turned(p,0,.081,0,black,[[0,.052],[.021,.058],[.032,.043],[.106,.052],[.152,.05],
    [.17,.039],[.452,.031],[.469,.045],[.483,.04],[.493,.046],[.518,.034],[.569,.055],[.603,.102]])
  p.box(0,.694,0,w-.037,.032,w-.037,ebony)
  for(let i=-1;i<=1;i++)p.box(0,.728,i*w/3,w,.044,w/3-.0015,i===0?ash:elm)
  for(const k of sides){
    for(const j of sides)p.cyl(k*r*.727,.75,j*r*.68,.006,.006,.001,nut,10)
    p.cyl(0,.717,k*(w/2-.003),.007,.007,w,nut,10,pi/2)
  }
  return placed(p,0,0,0,.75)
}

// An unbound gathering left open at the centre fold. The waxed thread
// goes through two stations and lies loose at the head. The bone folder
// is broad at the heel, easing down to a thin point at the fore-edge.
function papers(p){
  const q=face(p,-.02,-.021,.123)
  for(const k of sides){
    for(let j=0;j<4;j++){
      const x=k*(.067-.001*j),y=.0013*j
      q.box(x,y+.0006,0,.133-.002*j,.0012,.191,j===3?bone:'#d1b989')
    }
    // A small cut on the recto. Stop each paragraph short of the
    // measure and keep the centre fold free for the sewing thread.
    const x=k*.064
    if(k===1)tradePrint(q,'landscape',x,.0055,-.042,.092,.056,2,{pitch:-pi/2})
    for(let j=k===1?16:0;j<34;j++){
      const last=j%9===6,indent=j%9===7?.007:0
      const w=(last?.061:.092)-indent
      q.box(x-.046+indent+w/2,.0053,-.076+.0045*j,w,.0004,.0018,'#786144')
    }
  }
  for(const z of [-.071,-.03,.03,.071])q.ball(0,.005,z,.002,.0005,.002,ebony)
  pipe(q,[[0,.005,-.071],[0,.006,-.03],[0,.004,-.029]],.0007,red,[1,0,0])
  pipe(q,[[0,.005,.03],[0,.006,.071],[.006,.006,.096],[.033,.002,.114],[.048,.002,.112],
    [.063,.002,.096],[.08,.002,.103],[.118,.002,.129]],.0007,red,[1,0,0])
  const tool=face(p,.162,-.016,-.21)
  loft(tool,finish(bone),[[-.087,.002,.001],[-.061,.009,.002],[.024,.014,.003],[.068,.014,.004],
    [.083,.01,.003],[.089,.003,.002]].map(([z,w,r])=>samples(16,t=>[w*Math.sin(2*pi*t),r*(1+Math.cos(2*pi*t)),z],true)),
    {range,caps:true})
  aleGlass(p,-.179,0,.178,.36)
  bottle(p,.167,0,.174,3,'beer')
}

// Double six played crosswise. Set the pip counts in play explicitly
// so both ends can be followed from the two opposing seats.
function game(p){
  function domino(x,z,a,b,yaw=0,down=false){
    const q=face(p,x,z,yaw)
    q.box(0,.004,0,.028,.008,.056,ebony)
    if(down)return
    q.box(0,.009,0,.027,.004,.055,bone)
    q.box(0,.011,0,.025,.001,.0016,black)
    q.ball(0,.012,0,.002,.001,.002,brass)
    for(const [n,v] of [[a,-.014],[b,.014]]){
      const pip=(x,z)=>q.cyl(x,.011,v+z,.002,.002,.001,black,9)
      if(n%2)pip(0,0)
      if(n>1)for(const k of sides)pip(.008*k,.008*k)
      if(n>3)for(const k of sides)pip(-.008*k,.008*k)
      if(n===6)for(const k of sides)pip(.008*k,0)
    }
  }
  domino(0,0,6,6)
  for(const k of sides){
    domino(.044*k,0,6,k>0?4:2,k*pi/2)
    domino(.103*k,0,k>0?4:2,k>0?1:5,k*pi/2)
    for(let i=-2;i<=2;i++)domino(i*.039,.238*k,0,0,.043*i,true)
    tankard(p,k*.264,0,-k*.219,true,-.96*k)
  }
  matchStand(p,.278,0,.109)
  whisky(p,-.205,0,-.224)
}

// One run of five six-inch tiles each side of the register. A flower
// straddles each bed joint, the stem stops against the arch springing.
function tiles(p){
  const glaze=material('tile','#38644f')
  p.box(0,.466,.006,.173,.789,.012,ebony)
  for(let i=0;i<5;i++){
    const h=.161+.1524*i
    p.box(0,h,.018,.15,.15,.014,glaze)
    p.box(0,h,.026,.074,.074,.003,pale,0,pi/4)
    for(const k of sides){
      p.box(k*.066,h,.026,.005,.15,.003,bone)
      p.box(k*.027,h,.028,.026,.049,.004,green,0,k*.732)
    }
    if(i===0)continue
    const q=placed(p,0,.028,0,h-.0762)
    for(let j=0;j<8;j++){
      const a=j*pi/4
      q.box(.018*Math.cos(a),.018*Math.sin(a),0,.026,.011,.005,bone,0,a)
    }
    q.cyl(0,0,.004,.012,.012,.007,wine,14,0,pi/2)
  }
}

// An open iron register. The bars sit ahead of the coal, clear of
// both the draught slide below it and the rolled edge of the hood.
function grate(p){
  const soot=material('iron','#211e1b')
  p.box(0,.505,.03,.946,.872,.06,soot)
  p.box(0,.479,.055,.542,.817,.075,black)
  p.box(0,.447,.097,.474,.743,.017,soot)
  for(const k of sides){
    p.box(.252*k,.441,.127,.044,.723,.154,black)
    tiles(face(p,.367*k,.071))
    p.box(.216*k,.281,.236,.031,.33,.031,black)
    p.ball(.216*k,.451,.236,.021,.027,.021,old)
  }
  p.box(0,.128,.179,.441,.112,.127,black)
  p.box(0,.124,.248,.412,.065,.013,steel)
  for(let i=-4;i<=4;i++)p.box(.041*i,.123,.257,.019,.042,.007,soot)
  p.cyl(.107,.125,.271,.008,.008,.038,old,10,0,pi/2)
  p.ball(.107,.125,.295,.013,.013,.012,brass)
  p.box(0,.18,.187,.479,.015,.161,steel)
  for(let i=0;i<5;i++)p.box(0,.216+.05*i,.244,.43,.019,.023,black)
  p.ball(0,.297,.167,.189,.085,.04,{gas:'#f8772c',burner:3})
  for(let i=0;i<7;i++){
    const x=.057*(i-3)
    for(let j=0;j<3;j++){
      const h=.219+.069*j+.015*Math.cos(i*3+j*5)
      p.box(x,h,.198-.019*(j%2),.057,.048,.044,(i+j)%4?black:'#7f341d',.73*i,.321*i+.47*j,.49)
    }
    p.ball(x,.281+.02*Math.cos(i*2),.207,.026,.038,.014,i%3?'#c34016':'#ee7721')
  }
  const arc=h=>samples(24,t=>[(t-.5)*.534,h+.101*Math.sin(t*pi),.213])
  sweep(p,finish(black),arc(.627),[[0,0],[.03,.008],[-.056,-.116],[-.128,-.121],[-.128,-.14],[-.067,-.135]],
    {closed:true,caps:true,up:[0,0,1],range})
  for(const y of [.608,.625])pipe(p,arc(y),.008,steel,[0,0,1])
}

function hearth(p,height){
  const plaster=material('render','#dfc392')
  p.obstacle(0,.41,1.55,.82)
  p.box(0,height/2,.168,1.505,height,.336,plaster)
  p.box(0,.034,.542,1.55,.068,.554,material('slate','#524d44'))
  grate(face(p,0,.335))
  p.box(0,.961,.408,1.389,.178,.144,red)
  frame(p,0,.959,.48,.905,.129,nut,.016)
  for(const k of sides){
    const x=.586*k
    p.box(x,.516,.419,.205,.897,.151,nut)
    p.box(x,.163,.45,.234,.193,.187,ebony)
    p.box(x,.96,.47,.242,.167,.112,ebony)
    p.box(x,.961,.527,.087,.087,.011,nut,0,pi/4)
    p.ball(x,.961,.531,.027,.027,.013,brass)
    turned(p,x,.255,.493,red,[[0,.072],[.027,.074],[.043,.059],[.053,.068],[.078,.051],
      [.145,.062],[.239,.042],[.506,.033],[.529,.046],[.547,.039],[.606,.071],[.628,.063]])
    p.box(k*.562,.099,.631,.016,.065,.307,black)
    turned(p,k*.562,.068,.784,old,[[0,.023],[.012,.027],[.034,.021],[.111,.013],[.139,.021],[.162,.009]])
  }
  p.box(0,.098,.784,1.139,.058,.019,black)
  pipe(p,[[-.562,.182,.491],[-.562,.182,.784],[.562,.182,.784],[.562,.182,.491]],.011)
  for(let i=-8;i<=8;i++)p.cyl(.064*i,.153,.784,.006,.006,.06,old,10)
  p.box(0,1.065,.461,1.45,.071,.252,nut)
  edge(p,0,1.059,.586,1.451,red)
  p.box(0,1.125,.478,1.527,.051,.286,red)
  // Tapered paper spills in a stoneware jar.
  const q=placed(p,.526,.466,0,1.151)
  turned(q,0,0,0,bone,[[0,.052],[.01,.054],[.094,.058],[.14,.04],[.154,.046],[.16,.041],[.158,.035],[.027,.035]])
  for(const y of [.02,.11,.15])q.cyl(0,y,0,y===.15?.046:.056,y===.15?.046:.056,.005,green,18)
  for(let i=0;i<12;i++){
    const a=i*2.4,x=.053*Math.sin(a),z=.053*Math.cos(a)
    q.beam(.4*x,.09,.4*z,x,.24+.039*Math.sin(i*4),z,.007,i%2?bone:'#ccb283')
  }
  matchStand(p,-.516,1.151,.496)
  const breast=face(p,0,.337)
  breast.box(0,rail,.022,1.502,.04,.048,nut)
  picture(breast,0,1.813,0,2,1.087,rail)
  clearPane(face(breast,0,.222),0,1.813,.943,.684)
}

// Hanging gas globe with a shut-off lever at the foot of the drop
// pipe. Four wires take the weight of the lower cup on the gallery.
function pendant(p,height){
  const h=2.18
  turned(p,0,height-.106,0,old,[[0,.016],[.039,.019],[.057,.054],[.074,.067],[.093,.085],[.106,.087]])
  p.cyl(0,(height-.052+h+.164)/2,0,.012,.012,height-.052-h-.164,brass,12)
  p.cyl(.028,h+.246,0,.013,.013,.077,old,10,pi/2)
  p.box(.067,h+.222,0,.012,.058,.018,ebony)
  p.ball(.067,h+.19,0,.009,.017,.015,ebony)
  turned(p,0,h+.089,0,brass,[[0,.124],[.012,.126],[.019,.11],[.029,.112],[.038,.085],
    [.047,.072],[.052,.064],[.082,.04],[.091,.044],[.103,.023],[.117,.019]],24)
  p.ball(0,h,0,.15,.157,.15,{gas:'#ffe1a6',burner:3})
  for(let j=0;j<4;j++){
    const q=face(p,0,0,j*pi/2+pi/4)
    pipe(q,[[0,h-.146,.064],[0,h-.107,.118],[0,h-.048,.149],[0,h,.157],
      [0,h+.041,.154],[0,h+.095,.124]],.003,old,[1,0,0])
    q.cyl(0,h+.084,.121,.007,.007,.023,brass,10)
  }
  turned(p,0,h-.207,0,old,[[0,.007],[.017,.021],[.024,.019],[.035,.014],[.05,.054],[.067,.072]])
}

function dado(p,w,height=.98){
  const n=Math.round(w/.103),d=w/n
  p.box(0,height/2,.011,w,height,.022,green)
  for(let i=1;i<n;i++){
    const x=(i-n/2)*d
    p.box(x,height/2,.021,.004,height,.005,ebony)
    p.cyl(x+.006,height/2,.023,.004,.004,height,nut,8)
  }
  p.box(0,.071,.024,w,.142,.047,ebony)
  p.box(0,height-.035,.026,w,.07,.054,nut)
  edge(p,0,height-.057,.049,w,elm)
}

function frieze(p,w,height,ends=[[-w/2,w/2]]){
  for(const [a,b] of ends){
    p.box((a+b)/2,rail,.019,b-a,.041,.038,nut)
    edge(p,(a+b)/2,rail-.019,.031,b-a,red)
  }
  const n=Math.round(w/.143)
  for(let i=0;i<n;i++)tradePrint(p,'paper',((i+.5)/n-.5)*w,rail+.188,.003,w/n,.281,0)
  p.box(0,height-.052,.016,w,.106,.031,green)
  p.box(0,height-.014,.042,w,.029,.056,bone)
}

function hooks(p){
  p.box(0,1.78,.024,1.51,.122,.047,red)
  edge(p,0,1.812,.045,1.51,nut)
  for(let i=-2;i<=2;i++){
    const x=.294*i
    p.box(x,1.779,.053,.038,.078,.008,old)
    for(const k of sides)p.cyl(x,1.779+k*.026,.057,.005,.005,.006,brass,10,0,pi/2)
    pipe(p,[[x,1.78,.056],[x,1.791,.102],[x,1.829,.131],[x,1.887,.135]],.009,old,[1,0,0])
    p.ball(x,1.887,.135,.016,.016,.016,brass)
    pipe(p,[[x,1.768,.067],[x,1.741,.093],[x,1.748,.133],[x,1.764,.145]],.007,brass,[1,0,0])
  }
  const hat=face(p,.294,.147)
  const ring=(z,r)=>samples(32,t=>[.919*r*Math.sin(2*pi*t),1.799+r*Math.cos(2*pi*t),z+.016*Math.cos(4*pi*t)],true)
  loft(hat,finish(black),[ring(-.015,.149),ring(-.008,.153),ring(.003,.145),
    ring(.012,.099),ring(.073,.094),ring(.109,.074),ring(.119,.04),ring(.121,.005)],{range})
  loft(hat,finish(ebony),[ring(.013,.1),ring(.037,.099)],{range})
}

function walls(f,height){
  const front=face(f,0,-.3,pi),back=face(f,0,-7.78)
  frieze(front,9.23,height,[[-4.615,1.783],[2.897,4.615]])
  frieze(back,9.23,height)
  for(const [a,b] of [[-4.6,1.777],[2.897,4.6]])dado(face(front,(a+b)/2,0),b-a,.902)
  for(const k of sides){
    const q=face(f,4.615*k,-4.04,-k*pi/2)
    if(k<0)frieze(q,7.48,height)
    else frieze(q,7.48,height,[[-3.74,2.204],[3.516,3.74]])
    dado(face(back,k*3.331,0),2.55)
  }
  for(const [a,b] of [[.35,2.2],[2.355,2.744],[4.258,7.734]])dado(face(f,-4.615,-(a+b)/2,pi/2),b-a)
  for(const [a,b] of [[1.874,2.2],[2.36,3.704],[6.598,7.74]])dado(face(f,4.615,-(a+b)/2,-pi/2),b-a)
  for(const [p,x,y,n,w] of [[front,0,1.687,1,.951],[back,3.327,1.667,0,1.16],
    [face(f,-4.615,-6.03,pi/2),0,1.705,3,1.159]]){
    picture(p,x,y,0,n,w,rail)
    clearPane(face(p,0,.223),x,y,w-.129,.763*w-.129)
  }
  hooks(face(front,-2.759,0))
}

export function bookbindersRoom(f,height){
  bookbindersBar(f)
  walls(f,height)
  screen(f,-4.615,-.98,5)
  screen(f,2.33,4.615,3)
  hearth(face(f,-4.615,-3.5,pi/2),height)
  bench(face(f,.07,-.6,pi),false)
  bench(face(f,4.315,-5.15,-pi/2),true)
  papers(table(face(f,.07,-1.22),.524))
  const canal=table(face(f,3.694,-5.15),.54)
  tankard(canal,0,0,.157,true,.03)
  matchStand(canal,-.113,0,.019)
  aleGlass(canal,.071,0,-.117,.57)
  const play=face(f,-3.552,-6.03)
  for(const k of sides)chair(face(play,0,k*.74,k>0?pi:0))
  game(table(play,.82))
  for(const [x,z] of [[.07,-1.22],[3.694,-5.15],[-3.552,-6.03],[-1.45,-5.94],[1.45,-5.94]])
    pendant(face(f,x,z),height)
}
