import {Color} from 'three'
import {axis,row,arc} from '../activity/coachMetal.js'
import {pitch,iron,cream,red,gold,elm,oak,both} from './boatGear.js'

const sage='#819848',leaf='#4e692f',scarlet='#ce4730',straw='#f2ce6d',navy='#27436a'
const aft=-8.49,fore=-5.29
const crown=z=>1.821-.144*z*z

// Friendship and Gifford, in IWA Historic Narrow Boat Features §§4–5.
// A small landscape over the flowers on each folded-back door, contrasting
// lines round the cabin panel. Borrow the treatment, never the identity.
// All paint lies on the tumblehome (or the door) in fine successive films.
function picture({face},surface){
  function dab(c,d,a,b,e,f){
    face(c,surface(...a,d),surface(...b,d),surface(...e,d),f&&surface(...f,d))
  }
  function patch(c,d,x,y,X,Y){
    dab(c,d,[x,y],[X,y],[X,Y],[x,Y])
  }
  function rose(x,y,r,yellow){
    const local=(a,b)=>[x+r*a,y+r*b]
    const shade=yellow?'#ab5723':'#87282b',tint=yellow?straw:'#fcaa78'
    for(let i=0;i<6;i++){
      const t=i*Math.PI/3
      const P=(a,b)=>local(Math.cos(t+a)*b,Math.sin(t+a)*b)
      dab(shade,.0015,local(0,0),P(-.54,.82),P(-.09,1),P(.54,.82))
      dab(yellow?gold:scarlet,.002,local(0,0),P(-.55,.72),P(-.1,.93),P(.55,.72))
      dab(tint,.0025,P(-.45,.76),P(-.07,.9),P(.34,.78),P(.03,.75))
    }
    for(const i of both){
      dab(shade,.003,local(-.51*i,0),local(-.14*i,.54*i),local(.46*i,.29*i),local(-.1*i,.3*i))
      dab(tint,.0035,local(-.37*i,.18*i),local(.23*i,.2*i),local(.44*i,-.27*i),local(.15*i,-.08*i))
    }
    patch(straw,.004,x-r*.1,y-r*.09,x+r*.1,y+r*.09)
  }
  function bouquet(x,y,r){
    for(const k of both){
      for(const [a,b,c,d] of [[.55,.1,1.41,1.76],[.91,-.33,1.73,-1.67],[1.62,.18,3.21,.83],[1.66,-.32,3.15,-.75]]){
        const p=(u,v)=>[x+k*u*r,y+r*v]
        const stem=p(a,b),tip=p(c,d),A=(a+c)/2,B=(b+d)/2
        dab(leaf,.0005,stem,p(A,B-.36),tip,p(A,B+.36))
        dab(sage,.001,stem,p(A,B+.36),tip)
      }
      rose(x+k*1.51*r,y+.04*r,r*.65,true)
    }
    rose(x,y,r,false)
  }
  function castle(x,y,w,h){
    const p=(a,b)=>[x+w*a,y+h*b]
    patch('#95b7c6',0,x,y,x+w,y+h)
    dab('#e3dbc0',.0005,p(0,.38),p(1,.38),p(1,.76),p(0,.84))
    dab('#6f837e',.001,p(0,.31),p(0,.54),p(.28,.64),p(.84,.31))
    dab('#697a67',.001,p(.32,.3),p(.78,.53),p(1,.47),p(1,.3))
    patch('#849995',.0015,x,y,x+w,y+.31*h)
    dab(leaf,.002,p(0,.31),p(1,.35),p(.95,.24),p(.12,.18))
    dab(straw,.0025,p(.15,.34),p(.77,.48),p(.96,.35),p(.35,.28))
    for(const [a,b,t] of [[.22,.17,.61],[.39,.22,.77],[.61,.16,.57]]){
      patch('#c58447',.003,x+w*a,y+h*.36,x+w*(a+b),y+h*t)
      patch('#875037',.0035,x+w*a,y+h*.36,x+w*(a+b*.31),y+h*t)
      dab(red,.004,p(a-.03,t),p(a+b*.5,t+.129),p(a+b+.03,t))
      patch('#513834',.0045,x+w*(a+.33*b),y+h*(t-.126),x+w*(a+.54*b),y+h*(t-.045))
    }
    dab(cream,.003,p(.19,.12),p(.59,.146),p(.86,.125),p(.35,.11))
  }
  return {patch,bouquet,castle}
}

function sides(s,colour){
  const {face,box,pipe}=s
  // Alternate painted layouts for the carriers. Palette and pattern
  // are paired design choices, not a fleet identification.
  const ink=new Color(colour),warm=ink.r>Math.max(ink.b,ink.g),blue=ink.b>Math.max(ink.r,ink.g)
  const wall=(y,d=0)=>.854-(y-.591)*.113+d
  for(const k of both){
    const at=(x,y,d=0)=>[x,y,k*wall(y,d)]
    const {patch}=picture(s,at)
    patch(colour,0,aft,.413,fore,1.699)
    patch(red,.001,aft,.663,fore,.708)
    patch(cream,.002,aft,.708,fore,.737)
    // Line framed panels with a fine dark quirk beside the ochre border.
    function panel(x,X,c){
      patch(gold,.001,x,.789,X,1.598)
      patch(pitch,.0015,x+.042,.831,X-.042,1.556)
      patch(cream,.002,x+.05,.839,X-.05,1.548)
      patch(c,.0025,x+.059,.848,X-.059,1.539)
    }
    const end=warm?navy:red
    panel(-8.38,-7.889,end)
    panel(-7.834,-5.949,colour)
    panel(-5.894,-5.403,end)
    const art=picture(s,(u,v,d)=>at(u,v,.003+d))
    for(const x of [-8.134,-5.648]){
      if(warm&&x<-7||blue&&x>-7)art.castle(x-.18,.857,.36,.673)
      else{
        for(const side of both)face(cream,at(x,1.479,.003),at(x+.152*side,1.191,.003),at(x,.906,.003))
        picture(s,(u,v,d)=>at(u,v,d+.0035)).bouquet(x,1.19,.045)
      }
    }
    if(warm){
      art.bouquet(-6.891,1.185,.132)
      for(const t of both){
        art.bouquet(-6.891+t*.582,1.185,.077)
        for(const a of both){
          const path=row(14,u=>at(-6.891+t*(.242+.484*u),1.185+a*(.183+.061*Math.sin(Math.PI*u)),.005))
          pipe(path,.004,gold,6,16)
        }
      }
    }else if(blue){
      for(const t of both)for(const a of both)art.bouquet(-6.891+t*.419,1.19+a*.164,.097)
      art.patch(straw,.001,-7.584,1.186,-6.198,1.198)
    }else{
      art.patch(gold,0,-7.277,.873,-6.505,1.512)
      picture(s,(u,v,d)=>at(u,v,d+.004)).castle(-7.259,.89,.736,.605)
      for(const t of both)for(const y of [1.025,1.195,1.365])art.bouquet(-6.891+t*.621,y,.06)
    }
    // Rounded cover strips follow the rake of both cabin corners.
    for(const x of [aft+.015,fore-.015]){
      patch(pitch,.004,x-.016,.629,x+.016,1.696)
      pipe([at(x,.632,.004),at(x,1.697,.004)],.007,red,7,1)
    }
    box(-6.885,1.749,k*.729,3.411,.063,.049,red)
    box(-6.885,1.785,k*.729,3.411,.014,.05,cream)
    pipe([[-8.59,1.792,k*.742],[-5.18,1.792,k*.742]],.008,cream,8,2)
    // Facias under the overhanging cabin top, with the drip turned down.
    box(-6.885,1.708,k*.805,3.391,.041,.017,red)
    pipe([[-8.58,1.695,k*.813],[-5.19,1.695,k*.813]],.006,pitch,7,2)
  }
  for(const x of [aft,fore]){
    for(const k of both){
      const at=(y,z)=>[x,y,k*z]
      const a=x===aft?.346:0
      face(colour,at(.425,a),at(.425,wall(.425)),at(1.699,wall(1.699)),at(1.699,a))
    }
  }
}

// The aft doors fold right back against the cheek panels. Leave a real
// entry behind the jambs, a tread below it and a shaded view into the cabin.
function doors(s,colour){
  const {box,turn,bar,pipe}=s
  box(-8.03,.271,0,1.062,.112,1.596,oak)
  box(-8.12,.401,0,.432,.144,.706,elm)
  box(-7.904,.596,0,.136,.284,.692,oak)
  box(-7.912,.748,0,.15,.036,.701,elm)
  box(-7.536,.965,0,.043,1.435,1.412,'#201916')
  box(-8.489,.469,0,.094,.088,.761,oak)
  box(-8.493,.516,0,.102,.008,.744,gold)
  box(-8.474,1.68,0,.066,.081,.741,elm)
  for(const k of both){
    const z=.545*k
    box(-8.025,1.016,k*.697,.909,1.338,.025,'#473125')
    box(-8.488,1.064,k*.353,.069,1.18,.047,elm)
    box(-8.526,1.064,k*.363,.009,1.157,.018,gold)
    box(-8.519,1.078,z,.048,1.087,.33,red)
    for(const a of both){
      box(-8.548,1.078,z+.147*a,.012,1.09,.036,gold)
      box(-8.555,1.078,z+.129*a,.01,1.09,.007,cream)
    }
    for(const y of [.562,1.115,1.595])box(-8.548,y,z,.012,.052,.302,gold)
    for(const y of [.842,1.354]){
      const h=y<1?.496:.423
      for(const a of both){
        box(-8.546,y,z+.122*a,.012,h,.011,oak)
        box(-8.546,y+a*(h/2-.004),z,.012,.01,.237,oak)
      }
    }
    const art=picture(s,(u,v,d)=>[-8.544-d,v,z+u*k])
    art.castle(-.115,1.149,.23,.409)
    art.patch(colour,0,-.115,.599,.115,1.08)
    art.bouquet(0,.843,.034)
    for(const a of both)art.bouquet(0,.843+.116*a,.025)
    for(const y of [.703,1.467]){
      turn([-8.552,y,.374*k],axis.y,gold,[[-.052,.011],[-.047,.014],[.043,.014],[.049,.011],[.049,0]],10)
      box(-8.562,y,.415*k,.006,.031,.084,iron)
      for(const h of [.397,.439])bar([-8.562,y,h*k],[-8.57,y,h*k],.006,gold,7)
    }
    // Paired closed forward doors into the hold with rebated glazing.
    const t=k*.19
    box(fore+.017,1.125,t,.031,1.063,.374,oak)
    box(fore+.034,1.335,t,.008,.456,.291,'#374446')
    box(fore+.034,.873,t,.008,.37,.291,colour)
    for(const a of both)box(fore+.039,1.125,t+a*.166,.022,1.061,.036,elm)
    for(const y of [.65,1.078,1.592])box(fore+.039,y,t,.022,.055,.303,elm)
    for(const y of [1.109,1.337,1.563])box(fore+.044,y,t,.011,.012,.294,cream)
    pipe([[fore+.046,.958,k*.081],[fore+.085,.972,k*.081],
      [fore+.085,1.047,k*.081],[fore+.046,1.051,k*.081]],.008,gold)
  }
}

function roof(s,colour){
  const {box,sheet,bar,turn}=s
  const roofEdge=x=>row(20,t=>[x,crown(1.628*t-.814),1.628*t-.814])
  sheet(cream,[roofEdge(aft-.09),roofEdge(fore+.1)])
  box(-6.885,1.686,0,3.385,.014,1.617,'#5c412c')
  for(const x of [aft-.09,fore+.1]){
    const edge=roofEdge(x)
    sheet(red,[edge,edge.map(([x,,z])=>[x,1.692,z])])
  }
  // Brass runners under a boarded slide with a pull on the aft edge.
  for(const k of both){
    box(-7.43,1.812,k*.392,2.266,.068,.067,oak)
    box(-7.43,1.849,k*.392,2.266,.008,.047,gold)
    for(const x of [-7.24,-6.831,-6.372])turn([x,1.852,.393*k],axis.y,pitch,[[0,.005],[.003,0]],7)
    box(-7.924,1.866,k*.422,1.25,.039,.026,colour)
  }
  box(-7.924,1.872,0,1.242,.039,.847,colour)
  for(let i=0;i<7;i++)box(-8.457+i*.1776,1.894,0,.175,.011,.847,colour)
  for(const k of both){
    box(-7.924,1.901,k*.4,1.248,.012,.037,red)
    bar([-8.486,1.899,k*.115],[-8.486,1.935,k*.115],.013,gold)
  }
  bar([-8.486,1.935,-.126],[-8.486,1.935,.126],.012,gold)
}

// A hollow stove pipe with rolled bands. Its socket stays in the roof
// when the loose length has been taken down for a bridge.
function chimney({turn,box,ring},low){
  const base=[-7.022,1.754,.441]
  turn(base,axis.y,iron,[[0,.14],[.067,.14],[.073,.117],[.1,.11],[.111,.106],[.111,.09],[.04,.09]],22)
  if(low){
    for(const x of [-6.822,-6.353])for(const k of both)box(x,1.828,-.228+.084*k,.078,.076,.044,oak)
    turn(base,axis.y,pitch,[[.044,.092],[.04,0]],20)
  }
  const at=low?[-6.972,1.93,-.228]:[-7.022,1.849,.441],dir=low?axis.x:axis.y
  turn(at,dir,pitch,[[0,.096],[0,.105],[.751,.088],[.755,.092],[.761,.088],
    [.761,.082],[.748,.081,.3],[0,.096,.18]],24)
  for(const y of [.077,.51,.677]){
    const r=.105-.017*y/.751
    turn(at,dir,gold,[[y,r-.002],[y,r+.002],[y+.004,r+.006],[y+.009,r+.005],
      [y+.029,r+.005],[y+.034,r+.006],[y+.038,r+.002],[y+.038,r-.002]],24)
  }
  if(!low)ring([-7.022,2.297,.529],axis.x,.032,.005,gold,18)
}

function waterCan(s,colour){
  const {bar,pipe,turn,ring}=s
  const x=-7.203,z=-.544,y=1.799
  const lathe=(colour,section)=>turn([x,y,z],axis.y,colour,section,24)
  lathe(colour,[[0,0],[0,.124],[.009,.149],[.026,.145],[.322,.128],
    [.351,.131],[.39,.079],[.405,.079],[.405,0]])
  for(const [h,r] of [[.021,.147],[.291,.132]]){
    lathe(red,[[h,r-.004],[h,r+.001],[h+.039,r],[h+.039,r-.005]])
    for(const u of [0,.039])ring([x,y+h+u,z],axis.y,r+.001,.003,gold,24,6)
  }
  lathe(gold,[[.391,.07],[.392,.084],[.399,.085],[.413,.06],[.417,.024],[.417,0]])
  lathe(red,[[.414,.013],[.438,.013],[.439,.027],[.446,.027],[.448,0]])
  for(const k of both){
    const u=x+.133*k
    turn([u,y+.308,z],[k,0,0],iron,[[0,.023],[.01,.023],[.015,.009],[.028,.009],[.031,0]],12)
    ring([x+.152*k,y+.309,z],axis.x,.016,.005,iron,14,6)
    const art=picture(s,(a,b,d)=>{
      const radius=.147-.057*b+d
      return [x+k*radius*Math.cos(a/.137),y+b,z+radius*Math.sin(a/.137)]
    })
    art.bouquet(0,.178,.033)
  }
  pipe(row(20,t=>[x+.153*Math.cos(Math.PI*t),y+.329+.202*Math.sin(Math.PI*t),z]),.006,iron,8,24)
  turn([x,y+.16,z-.088],[0,.72,-1],colour,[[0,.052],[.21,.027],[.224,.034],[.228,.027],
    [.225,.022],[.155,.021,.2],[.154,0,.18]],16)
  pipe([[x,y+.129,z+.126],[x,y+.135,z+.214],[x,y+.233,z+.233],
    [x,y+.298,z+.199],[x,y+.305,z+.13]],.009,iron)
  // A mop leant on the can leads a crossing towline over the cabin.
  // The broad head lies aft. Its strands fold round the binding.
  const head=[-7.727,2.383,z-.063],foot=[-5.325,1.793,z-.063]
  bar(foot,head,.017,cream,12)
  for(let i=0;i<7;i++){
    const a=.08+i*.231
    turn(foot,[-2.402,.59,0],i%2?red:navy,[[a,.0176],[a+.087,.0176]],12)
  }
  turn(head,[1,-.246,0],red,[[0,.051],[.043,.048],[.062,.018]],14)
  for(let i=0;i<19;i++){
    const t=2*Math.PI*i/19,u=Math.sin(t),v=Math.cos(t)
    pipe([[head[0],head[1]+u*.039,head[2]+v*.039],
      [-7.801,2.379+u*.074,z-.063+v*.076],[-7.89,2.34+u*.092,z-.063+v*.102],
      [-7.923,2.266+u*.093,z-.063+v*.127]],.014,i%3?cream:'#b29e79',6,7)
  }
}

export function cabin(s,colour,low){
  sides(s,colour)
  doors(s,colour)
  roof(s,colour)
  chimney(s,low)
  if(!low)waterCan(s,colour)
}
