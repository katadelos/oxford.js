import {pi,both,row,arc,axis,sky,enamel,lip,shade,brass,gold,patina,iron,steel,
  tar,hide,cloth,welting,ash,silver} from './bullnoseMetal.js'

// The dished elbow rail falls away from the back of the screen. Setting
// the heel of the door in from its top leaves space for the board brackets.
const flanks=[[-.306,.297,1.011],[-.242,.324,1.031],[-.149,.355,1.063],[-.081,.368,1.073],
  [-.04,.374,1.02],[.003,.386,.963],[.061,.396,.934],[.139,.406,.931],
  [.42,.427,.946],[.583,.436,.973],[.704,.438,.995],[.827,.431,1.024],
  [.893,.402,1.037],[.957,.356,1.052],[.994,.285,1.067],[1.01,.192,1.072],[1.011,0,1.072]]

function scuttle(b){
  // The bonnet ends in a raised beaded seam just before the expanding
  // toe board. The shoulder of the dash is almost square by the screen.
  const bows=flanks.slice(0,4).map(([z,w,y],i)=>row(40,t=>{
    const u=2*t-1
    return [w*u,y+(1.145+i*.016-y)*(1-u**(4+i*2))**.52,z]
  }))
  b.sheet(sky,bows)
  b.pipe(bows[0],.0048,enamel,8,48)
  b.sheet(sky,[bows[0],row(40,t=>[(2*t-1)*.297,.518,-.306])])
  b.box(0,.716,-.139,.534,.41,.09,tar)
  b.box(0,.961,-.133,.617,.182,.096,sky)
  b.box(0,.491,.406,.646,.044,1.053,iron)
  for(let j=-17;j<=17;j++)b.box(.018*j,.515,.111,.012,.009,.404,tar)
  b.sheet(iron,[[-.294,.267],[-.09,.289],[.02,.307],[.314,.32]].map(([z,w])=>
    [[-w,.521,z],[-w,.532,z],[w,.532,z],[w,.521,z]]),true)
  for(const k of both){
    const edge=flanks.slice(3).map(([z,w,h])=>[k*w,h,z])
    b.pipe(edge,.007,lip,9,56)
    const ribs=flanks.map(([z,w,h])=>{
      const y=z>.64?Math.min(.803,.535+(z-.64)*.86):.535
      const foot=w*(z<-.3?.98:.855)
      const inside=z-.024*Math.max(0,1-w/.415)**2
      return [[k*Math.max(0,foot-.017),y-.012,z,.56],[k*Math.max(0,foot),y-.007,z,.84],
        [k*foot,y+.013,z],[k*(w*.971),y+(h-y)*.61,z],[k*w,h-.022,z],[k*w,h,z],
        [k*Math.max(0,w-.029),h-.001,inside],[k*Math.max(0,w-.034),h-.02,inside,.61],
        [k*Math.max(0,foot-.029),y+.022,inside,.52]]
    })
    b.sheet(sky,ribs)
    b.pipe(ribs.slice(0,14).map(r=>r[1]),.0067,enamel,9,40)
    b.sheet(shade,ribs.map(r=>[r[8],r[0]]))
    b.sheet(sky,ribs.slice(0,13).map(([u])=>[u,[k*.246,.496,u[2]]]))
    b.sheet(sky,ribs.slice(12).map(([u])=>[u,[k*.23,.718,u[2]]]))
    b.sheet(shade,[[[k*.32,.53,-.081],[k*.34,1.004,-.081]],[[0,.53,-.081],[0,1.004,-.081]]])
    b.sheet(sky,[[[k*.288,.525,-.306],[k*.288,.953,-.306]],
      [[k*.286,.516,-.316],[k*.29,.953,-.316]]])
    b.sheet(sky,[[[k*.352,1.166,-.08],[k*.368,1.068,-.08],[k*.37,1.019,-.08]],
      [[k*.353,1.17,-.064],[k*.366,1.061,-.063],[k*.37,1.014,-.063]]])
    // Leather pockets on the door cards, with a piped upper seam.
    b.slab(hide,[[k*.337,.59,.027],[k*.359,.587,.314],[k*.38,.778,.33],[k*.366,.748,.035]],
      [-k*.013,0,0])
    b.pipe([[k*.354,.75,.036],[k*.348,.738,.163],[k*.367,.78,.328]],.004,welting)
    for(const z of [.063,.325]){
      const end=z>.1
      const x=end?.42:.396,h=end?.94:.934
      b.pipe([[k*x,h-.004,z],[k*(x-.005),h-.11,z],[k*(x-.012),h-.18,z],
        [k*(end?.36:.344),.54,z-.022]],.0018,shade)
      for(const y of [.614,.803]){
        const u=end?y<.7?.379:.412:y<.7?.356:.388
        b.turn([k*u,y,z-.012],axis.y,sky,[[-.023,.007],[.023,.007]],10)
      }
    }
    b.turn([k*.419,.872,.339],[k,0,0],brass,[[-.017,.009],[.002,.014],[.009,.013],
      [.012,.009],[.031,.007],[.031,0]],20)
    b.bar([k*.45,.872,.339],[k*.45,.864,.394],.0046,brass)
    b.ball([k*.45,.864,.394],.006,gold,10)
    b.bar([k*.418,.886,.329],[k*.373,.886,.329],.007,brass)
    b.bar([k*.379,.886,.329],[k*.373,.87,.391],.006,brass)
    for(const [z,w,h] of flanks.slice(7,14)){
      b.turn([k*(w-.009),h+.004,z],axis.y,brass,[[0,.005],[.004,.005],[.006,.003],[.006,0]],10)
    }
  }
}

// Horsehair pleats. The rolls die into the narrow piping where the
// upholstery turns back round the timber seat frame.
function leather(b){
  b.box(0,.55,.525,.677,.079,.384,hide)
  const bead=t=>Math.cos(t*20*pi)
  for(const k of both){
    const centre=.181*k
    b.sheet(hide,row(40,t=>{
      const taper=.985-.111*(2*t-1)**6
      return row(100,u=>{
        const a=(u-.5)*2,r=Math.sqrt(Math.max(0,1-a*a)),q=bead(u)
        return [centre+.18*a*taper,.641+r*.033-.035*(2*t-1)**6+.005*q*(1-a**8),.328+t*.474,.91+.081*q]
      })
    }))
    b.sheet(hide,row(24,t=>row(72,u=>{
      const a=u*2-1,v=2*t-1
      return [centre+.18*a,.647+t*.374,.703+.085*t+.03*a*a+.037*v**6-.008*bead(u),.88+.11*bead(u)]
    })))
    b.sheet(hide,row(32,t=>[[centre+(2*t-1)*.158,.572,.345],[centre+(2*t-1)*.158,.608,.326],
      [centre+(2*t-1)*.16,.627-.019*(2*t-1)**6,.34],[centre+(2*t-1)*.16,.646,.358]]))
    b.pipe([[centre-.164,.621,.361],[centre-.146,.631,.332],[centre,.636,.323],
      [centre+.146,.631,.332],[centre+.164,.621,.361]],.003,welting)
    for(let j=-4;j<=4;j++){
      b.ball([centre+.036*j,.833,.741+.02*(.25*j)**2],.006,welting,8)
    }
  }
  for(const k of both){
    b.sheet(hide,row(16,t=>row(20,u=>{
      const angle=pi*u
      return [k*(.34+.029*Math.sin(angle)),.654+t*.34,.749+.037*t-.052*Math.cos(angle)]
    })))
  }
  b.sheet(hide,row(44,t=>{
    const x=(t-.5)*.704
    return [[x,1.006,.804],[x,1.032,.819],[x,1.058,.93],[x,.986,.939],[x,.686,.838],[x,.651,.71]]
  }))
  b.pipe([[-.369,.976,.792],[-.334,1.024,.804],[0,1.027,.816],
    [.334,1.024,.804],[.369,.976,.792]],.014,welting)
}

// Folded hood. Each hoop carries its own turned-back welt and follows
// the U-shaped rail down towards the pivots on the body, above the locker.
function hood(b){
  function bow(t,i){
    const a=t*pi,w=.453+.014*i,z=1.01+.061*i
    const s=Math.sin(a),c=Math.cos(a)
    return [w*Math.sign(c)*Math.abs(c)**.42,1.009+.024*i+.034*s+.005*Math.cos(a*8),
      .566+(z-.566)*s**.51]
  }
  for(let i=0;i<3;i++){
    b.sheet(cloth,row(96,t=>{
      const [x,y,z]=bow(t,i)
      const q=2*t-1
      const crease=.01*Math.sin(42*t)*Math.sin(t*21)
      return [[x,y,z,.6],[x*1.012,y+.016,z+.013],[x*1.012,y+.009,z+.027],
        [x*.998,y-.018,z+.034],[x*.932,y-.065,z+.021+crease,.7],
        [x*.903,y-.103+.012*q*q,z+.006],[x*.88,y-.126+.014*q*q,z-.013,.62]]
    }))
    b.pipe(row(68,t=>bow(t,i)),.005,welting,7,90)
    if(i<2)b.sheet(cloth,row(72,t=>[bow(t,i),bow(t,i+1)]))
  }
  for(const k of both){
    for(let j=0;j<3;j++){
      const [x,y,z]=bow(k>0?0:1,j)
      b.pipe([[x,y,z],[k*.463,.994,.567],[k*.446,.963,.546]],.0105,cloth,10,9)
    }
    b.bar([k*.416,.962,.55],[k*.47,.962,.55],.014,brass)
    b.bar([k*.457,.975,.533],[k*.489,1.081,1.06],.013,ash,14)
    b.bar([k*.456,.958,.522],[k*.489,1.026,.995],.012,ash,14)
    for(const [z,y,x] of [[.531,.959,.45],[.589,.976,.456],[.956,1.047,.49]]){
      b.slab(patina,[[k*x,y-.012,z-.012],[k*x,y-.003,z+.067],
        [k*x,y+.022,z+.067],[k*x,y+.015,z-.012]],[k*.006,0,0])
      for(const u of [0,.056])b.turn([k*x,y+.123*u,z+u],[k,0,0],gold,[[-.025,.005],
        [.009,.005],[.011,.004],[.012,0]],10)
    }
    b.pipe([[k*.438,.949,.54],[k*.46,.977,.543],[k*.462,.992,.563]],.009,brass)
    b.sheet(cloth,row(10,t=>{
      const z=.926+.144*t
      return [[k*.473,1.045,z],[k*.501,1.048,z],[k*.503,1.084,z],[k*.47,1.094,z],[k*.411,1.094,z]]
    }))
    b.pipe([[k*.478,1.058,.965],[k*.49,1.082,.986],[k*.497,1.069,1.013]],
      .018,cloth,10,14)
  }
}

function locker(b){
  b.sheet(sky,[[.824,.32,.519,.849],[1.004,.326,.523,.814],[1.094,.294,.519,.771],
    [1.384,.27,.508,.716],[1.478,.267,.502,.695]].map(([z,w,y,h])=>
    [[-w+.009,y,z,.61],[-w,y+.008,z,.7],[-w,h-.012,z],[-w+.006,h,z],
      [w-.006,h,z],[w,h-.012,z],[w,y+.008,z,.7],[w-.009,y,z,.61]]),true)
  b.box(0,.596,1.48,.534,.188,.012,sky)
  b.box(0,.686,1.487,.528,.006,.003,shade)
  b.slab(enamel,[[-.319,.786,1.024],[.319,.786,1.024],[.272,.699,1.497],[-.272,.699,1.497]],[0,-.009,0])
  b.pipe([[-.32,.784,1.023],[-.291,.744,1.246],[-.272,.697,1.484],[-.261,.697,1.497],
    [0,.697,1.497],[.261,.697,1.497],[.272,.697,1.484],[.291,.744,1.246],[.32,.784,1.023]],.0035,lip,7,60)
  for(const k of both){
    b.bar([k*.225,.783,1.062],[k*.123,.783,1.062],.004,steel)
    for(const x of [.142,.204])b.ball([k*x,.785,1.076],.0032,steel,8)
    b.bar([k*.247,.416,1.415],[k*.247,.507,1.348],.009,iron)
    b.turn([k*.247,.415,1.399],axis.z,iron,[[0,.027],[.034,.028],[.045,.021]],24)
    b.turn([k*.247,.415,1.399],axis.z,'#b52f20',[[.036,.022],[.048,.022],[.052,.013],[.053,0]],24)
    b.ring([k*.247,.415,1.444],axis.z,.021,.0024,steel)
  }
  b.turn([0,.653,1.486],axis.z,enamel,[[0,.017],[.003,.016],[.004,0]],28)
  b.box(0,.652,1.491,.003,.012,.002,iron)
}

// White registration characters are raised from the black metal plates.
export function registration(b,k){
  const y=k>0?.427:.342,z=k>0?1.428:-1.396
  b.box(0,y,z,.408,.106,.012,tar)
  for(const a of both){
    b.bar([a*.174,y,z],[a*.174,.479,z-k*.125],.009,iron)
    b.turn([a*.19,y,z],[0,0,k],steel,[[.006,.004],[.009,.004],[.009,0]],8)
  }
  function stroke(x0,y0,w,h){
    b.box(k*x0,y+y0,z+k*.0068,w,h,.0024,silver)
  }
  for(const [i,char] of [...'EL 1001'].entries()){
    const x=(i-3)*.052
    if(char===' ')continue
    if(char==='1'){
      stroke(x,0,.011,.072)
      stroke(x-.004,.031,.017,.009)
    }else if(char==='0'){
      b.sheet(silver,[[.021,.036,.006],[.021,.036,.008],[.011,.026,.008],[.011,.026,.006]].map(([w,h,d])=>
        arc(24,t=>[k*(x+w*Math.sign(Math.cos(t))*Math.abs(Math.cos(t))**.66),
          y+h*Math.sign(Math.sin(t))*Math.abs(Math.sin(t))**.66,z+k*d])),true)
    }else{
      stroke(x-.014,0,.011,.072)
      stroke(x,-.031,.039,.01)
      if(char==='E')for(const h of [0,.031])stroke(x,h,.039,.01)
    }
  }
}

export function coachwork(b){
  scuttle(b)
  leather(b)
  hood(b)
  locker(b)
}
