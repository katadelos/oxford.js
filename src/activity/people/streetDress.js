import {tint} from './figure.js'

const {sin,cos,PI,abs}=Math
const tau=2*PI,sides=[-1,1]
const white='#ffffff',navy='#242c3c',brass='#b09256',leather='#37281f'

// POX0101602, Turl Street, 1907, shows the rounded helmet above the
// collar. POX0087638 at Rewley Road and the later Charlbury group,
// POX0051779 (1917), suggest the low railway cap. Bands, badge outlines,
// tunic fittings and colours are estimates. Omit lettering and insignia.
function uniforms({loft,joint,surface,oval,line},front,fine){
  const n=fine?32:16
  joint(3,'helmet')
  loft([[1.616,.088,.107],[1.619,.124,.153],[1.626,.128,.156],[1.63,.127,.155],
    [1.641,.104,.123],[1.664,.105,.122],[1.724,.099,.117],[1.78,.078,.086,-.006],
    [1.807,.046,.049,-.01],[1.814,.014,.015,-.011],[1.815,0,0,-.011]],navy,n,
    (p,t,j)=>{
      p[1]+=(j<4?.023:j<6?.011:0)*sin(t)**2
      p[3].multiplyScalar(.97+.1*cos(t*6))
    },true)
  loft([[1.812,.029,.03,-.01],[1.823,.021,.022,-.01],[1.826,0,0,-.01]],brass,18)
  loft([[1.654,.107,.125],[1.676,.107,.124]],'#1e2027',n,null,true)
  oval('#adaba0',0,1.701,.119,.022,.03,.005,18,12,[-.1,0,0])
  for(const d of sides)line('#16181b',.005,[[d*.105,1.657,.022],[d*.089,1.674,.074],
    [d*.046,1.665,.116],[0,1.662,.127]])
  joint(3,'peaked')
  loft([[1.643,.091,.106],[1.648,.099,.114],[1.699,.098,.115],[1.715,.116,.135],
    [1.733,.12,.139],[1.739,.112,.132],[1.74,.001,.001]],navy,n,
    (p,t,j)=>{p[1]+=.011*cos(t)*j/6},true)
  loft([[1.659,.101,.116],[1.687,.101,.117]],'#14161f',n,null,true)
  surface(fine?18:8,3,(u,v,i,j)=>{
    const a=2*u-1,h=1-a*a,edge=j===1||j===2
    return [.093*a,1.656+.006*h-(edge?.026*h:0)+.005*v,
      .041+h*(edge?.133:.068),j===1?'#171819':'#343334']
  })
  oval(brass,0,1.68,.12,.02,.011,.003,18,10)
  joint(0,'tunic')
  // Close the jacket over the shirt and return a high band round the neck.
  const rows=[[.867,.091],[.996,.094],[1.151,.107],[1.274,.115],[1.351,.148],[1.392,.087],[1.422,.055]]
  surface(fine?12:6,rows.length-1,(u,v,i,j)=>{
    const [y,w]=rows[j],x=w*(2*u-1)
    return [x,y,front(x,y)+.034-.04*(2*u-1)**8,tint(navy,.91+.17*sin(PI*u))]
  })
  loft([[1.381,.085,.109,.014],[1.414,.087,.103,.011],[1.452,.076,.082,.012],
    [1.454,.056,.063,.011]],navy,n,null,true)
  for(let i=0;i<7;i++){
    const y=.915+.077*i
    oval(brass,0,y,front(0,y)+.037,.009,.009,.005,12,10)
  }
  loft([[.972,.198,.182],[1.024,.197,.179]],'#24201c',n,null,true)
  oval(brass,0,.999,.181,.031,.023,.006,20,12)
}

function headwear({loft,joint,line,surface},lady,fine){
  const n=fine?32:16
  joint(3,'country')
  // A soft crown with a hollow along the ridge, the brim bent up
  // slightly over the ears. Straw is a quieter alternative to flowers.
  const width=lady?.181:.161
  loft([[1.645,.09,.107],[1.644,width,width+.012],[1.652,width,width+.012],
    [1.656,.108,.124],[1.679,.105,.122],[1.73,.094,.111],[1.747,.083,.099],
    [1.753,.063,.08],[1.743,.032,.051],[1.739,0,0]],white,n,(p,t,j)=>{
      if(j<4)p[1]-=.014*cos(2*t)+.006*cos(t)+.005*sin(3*t)
      if(j>4)p[1]-=.015*cos(t)**2
      p[3].multiplyScalar(.93+(lady?.07*cos(21*t):.13*sin(2*t)))
    },true)
  loft([[1.661,.109,.126],[1.687,.108,.125]],'#705e53',n,null,true)
  if(!lady)return
  joint(3,'bonnet')
  loft([[1.515,.035,.024,-.093],[1.536,.087,.073,-.075],[1.584,.101,.095,-.048],
    [1.65,.11,.117,-.025],[1.702,.088,.102,-.011],[1.727,.041,.052,-.005],
    [1.729,0,0]],white,n,(p,t,j)=>{
      const fold=cos(13*t+j*.3)
      p[2]+=.006*fold*cos(t)
      p[3].multiplyScalar(.87+.14*fold)
    },true)
  // The projecting front edge shades the temples. Tie ends lie
  // against the back of the coif so they turn with the head.
  surface(n,4,(u,v)=>{
    const a=(u-.5)*3.65,fold=cos(24*a),r=.104+.012*v+.006*v*fold
    return [r*sin(a),1.567+r*cos(a)+.021*v,.013+.121*v-.038*v*abs(sin(a)),
      tint(white,.76+.16*v+.18*v*fold)]
  },false,true)
  for(const d of sides)line(white,.011,[[0,1.56,-.14],[.037*d,1.578,-.151],
    [.047*d,1.552,-.153],[0,1.56,-.14]],0,4,16)
}

// A girl in a short frock wears dark stockings above the boots. In
// POX0105912 (Rewley Road, 1907) the contrast with an adult hem is
// striking. The double braid, ribbing and disposition of pleats are chosen.
function frock({joint,loft},level){
  const n=[36,18,10,6][level]
  joint(4,'frock')
  const rows=[[.392,.21,.232,-.024,0,.48],[.37,.234,.249,-.024],
    [.384,.234,.251,-.024],[.39,.233,.25,-.024,0,.54],[.396,.232,.249,-.024],
    [.406,.231,.248,-.024],[.412,.23,.247,-.024,0,.55],[.421,.23,.245,-.024],
    [.566,.215,.221,-.023],[.744,.181,.171,-.013],[.913,.159,.131,-.003],[1.035,.143,.12]]
  loft(level>1?[rows[1],rows[9],rows[11]]:rows,white,n,(p,t)=>{
    const fold=(1.06-p[1])*(.014*cos(12*t)+.01*sin(6*t))
    p[0]+=fold*sin(t)
    p[2]+=fold*cos(t)
    p[3].multiplyScalar(.95+18*fold)
  },true)
  for(const d of sides){
    joint(d*2,'frock')
    const x=d*.092
    loft([[.087,.035,.043,0,x],[.294,.049,.058,-.007,x],[.44,.052,.06,0,x],
      [.657,.064,.067,0,x]],'#726d68',level>1?5:14,(p,t)=>p[3].multiplyScalar(.93+.13*cos(8*t)),true)
  }
}

// Open gowns over suits as in POX0311808 (New College, c.1900–10).
// The commoner's shorter back and trailing shoulder strips distinguish
// it from a full gown even when neither man wears a board.
function gowns({joint,loft,surface},front,fine){
  joint(0,'commoner')
  loft([[.755,.246,.09,-.135],[.77,.247,.092,-.135],[.996,.224,.087,-.101],
    [1.246,.216,.097,-.072],[1.371,.222,.081,-.064],[1.418,.1,.066,-.044]],
    white,fine?28:12,(p,t)=>{
      const fold=.011*sin(13*t+.47*p[1])
      p[2]+=fold
      p[3].multiplyScalar(.98+21*fold)
    },true)
  for(const d of sides){
    joint(-d,'commoner')
    surface(fine?6:3,8,(u,v)=>{
      const y=.983+.396*v
      return [d*(.304-.073*v**3+.009*sin(PI*u)),y,-.054+.08*u+.026*sin(5*v),
        tint(white,.74+.32*sin(PI*u))]
    },false,d<0)
    for(const full of [false,true]){
      joint(0,full?'academic':'commoner')
      const hem=full?.55:.813
      surface(fine?7:4,fine?18:10,(u,v)=>{
        const y=hem+v*(1.422-hem)
        const x=d*(.087+.042*(1-v)+.018*sin(PI*v)+u*(full?.071:.052))
        const lift=.021+.019*sin(PI*u)+.008*cos(4*PI*u+v)
        return [x,y,front(x,y)+lift-.021*v**9,tint(white,.88+.2*sin(3*PI*u))]
      },false,d<0)
    }
  }
}

function wraps({joint,loft,surface,line,oval},lady,front,fine){
  if(lady){
    joint(0,'shawl')
    // A triangle on the back, drawn high beneath the arms. The stripe
    // and knotted fringe follow the falling edge across the folds.
    function drape(t,v){
      const c=cos(t),radius=1-v**5,fold=radius*cos(14*t+.51*v)
      const edge=1.172+.075*c-.212*c**4
      const y=edge*(1-v)+(1.427-.009*c)*v
      const width=.095+.189*radius-.063*(1-v)**3
      const deep=.112+.075*radius+.009*fold
      return [width*sin(t),y,c*deep,tint(white,.93+.19*fold)]
    }
    surface(fine?48:20,9,(u,v,i,j)=>{
      const p=drape((u-.5)*tau,v)
      if(j===1)p[3].multiplyScalar(.53)
      return p
    },true)
    if(fine)for(let i=0;i<44;i++){
      const t=i*tau/44,[x,y,z]=drape(t,0)
      line(white,.003,[[x,y,z],[x+.004*sin(t),y-.04,z+.008*cos(t)]],.6)
    }
  }else{
    joint(0,'braces')
    for(const d of sides){
      const path=[[.132,.923,1],[.112,1.082,1],[.103,1.238,1],[.117,1.356,1],
        [.108,1.409,1],[.105,1.43,0],[.106,1.405,-1],[.092,1.362,-1],
        [.057,1.286,-1],[.012,1.18,-1],[-.029,1.087,-1],[-.083,.922,-1]]
      surface(fine?5:2,path.length-1,(u,v,i,j)=>{
        const [a,y,s]=path[j],x=d*(a+.037*(u-.5))
        return [x,y,s?front(x,y,s)+s*(.013+.003*d):0,tint(white,.87+.22*sin(PI*u))]
      },false,d<0)
      oval('#675142',d*.132,.943,front(.132,.943)+.014,.021,.023,.006,14,8)
    }
  }
  joint(0,'bow')
  for(const d of sides)surface(fine?10:5,fine?8:4,(u,v)=>{
    const x=d*(.008+.049*v),y=1.38+(.009+.018*v)*sin(tau*u)+d*.004*v
    return [x,y,front(x,y)+.033+.011*cos(tau*u),tint(white,.89+.19*cos(3*tau*u))]
  },true,d>0)
  oval(white,0,1.38,front(0,1.38)+.035,.016,.015,.013,16,10)

  joint(0,'satchel')
  // Rounded corners, two short tongues crossing the flap and a strap
  // on the opposite shoulder. Pull the strap clear of the lapels.
  const path=[[-.148,.881,-1],[-.069,1.076,-1],[.023,1.233,-1],[.106,1.371,-1],
    [.109,1.428,0],[.109,1.384,1],[.072,1.295,1],[-.011,1.177,1],
    [-.101,1.049,1],[-.173,.945,1],[-.195,.901,0],[-.175,.883,-1]]
  surface(fine?6:3,path.length-1,(u,v,i,j)=>{
    const [a,y,s]=path[j],x=a+.039*(u-.5)
    const lift=.035+.003*sin(PI*u)+.059*(j===0)
    return [x,y,s?front(x,y,s)+s*lift:0,tint(leather,.74+.29*sin(PI*u))]
  },false,true)
  const ax=-.124
  loft([[.704,0,0,-.221,ax],[.707,.14,.057,-.221,ax],[.723,.146,.059,-.221,ax],
    [.864,.146,.061,-.221,ax],[.871,.151,.068,-.223,ax],[.928,.151,.068,-.223,ax],
    [.945,.138,.059,-.223,ax],[.946,0,0,-.223,ax]],'#79472e',fine?24:12,(p,t)=>{
      p[0]=ax+(p[0]-ax)*(1+.4*cos(t)**2)
      p[2]=-.222+(p[2]+.222)*(1+.4*sin(t)**2)
    },true)
  for(const d of sides){
    const x=ax+d*.081
    line(leather,.012,[[x,.934,-.272],[x,.872,-.292],[x,.783,-.285]])
    oval(brass,x,.833,-.297,.014,.009,.004)
  }
}

// Retain the altered outlines through the intermediate and shadow meshes.
function silhouettes({joint,loft},lady,level){
  const n=level===2?10:5
  joint(3,'country')
  loft([[1.631,.173,.179,.034],[1.646,.178,.184,.034],[1.649,.109,.127,.034],
    [1.735,.082,.094,.034],[1.736,0,0,.034]],white,n,null,true)
  if(lady){
    joint(3,'bonnet')
    loft([[1.511,.072,.08,-.034],[1.636,.113,.131,.016],[1.719,.065,.07,.012]],white,n,null,true)
    joint(0,'shawl')
    loft([[.986,.19,.174],[1.232,.272,.173],[1.42,.098,.103]],white,n,null,true)
  }else{
    joint(3,'helmet')
    loft([[1.611,.128,.162,.034],[1.637,.114,.131,.034],[1.738,.099,.113,.034],
      [1.791,.021,.025,.034]],navy,n,null,true)
    joint(3,'peaked')
    loft([[1.621,.097,.101,.034],[1.643,.103,.143,.064],[1.714,.118,.132,.034],
      [1.721,0,0,.034]],navy,n,null,true)
    for(const [dye,y] of [['academic',.448],['commoner',.755]]){
      joint(0,dye)
      loft([[y,.256,.106,-.132],[1.303,.221,.119,-.069],[1.412,.097,.078,-.059]],white,n,null,true)
    }
    joint(0,'longCoat')
    loft([[.548,.246,.209],[.917,.202,.156]],white,n,null,true)
  }
  joint(0,'satchel')
  loft([[.702,.142,.068,-.221,-.124],[.946,.141,.068,-.221,-.124]],'#79472e',6,null,true)
}

export function streetDress(b,lady,level,front){
  const fine=level===0
  if(level===4){
    if(lady){
      b.joint(4,'frock')
      b.surface(1,1,(u,v)=>[(2*u-1)*(.255-.057*v),.369+.405*v,0,white])
      for(const d of sides){
        b.joint(2*d,'frock')
        b.surface(1,1,(u,v)=>[d*.093+(2*u-1)*.05,.38*v,0,'#726d68'])
      }
    }
    return
  }
  if(lady)frock(b,level)
  if(level>1)return silhouettes(b,lady,level)
  headwear(b,lady,fine)
  if(!lady){
    uniforms(b,front,fine)
    gowns(b,front,fine)
  }
  wraps(b,lady,front,fine)
}
