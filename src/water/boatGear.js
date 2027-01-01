import {axis,row,arc} from '../activity/coachMetal.js'

export const pitch='#232627',tar='#302e2c',iron='#3e413d',cream='#f3e5bf',red='#ad3629'
export const gold='#e1ab46',elm='#ad7d4e',oak='#735034',rope='#aa9068',both=[-1,1]
const white='#f5eacc',hemp='#806344',blue='#27456d'

// Gifford, IWA Historic Narrow Boat Features §5. The timber elum has a
// broad, flat cheek, an iron pintle strap and a detachable curved tiller.
// Shown down to meet the moving steerer at the same grip on every boat.
export function elum({face,box,turn,sheet,pipe,bar},colour){
  const stock=-9.925
  for(const k of both){
    const z=.054*k
    face(tar,[-10.6,-.81,z],[stock,-.81,z],[stock,.676,z],[-10.54,.42,z])
    face(colour,[-10.54,.42,z],[stock,.676,z],[stock,.921,z],[-10.36,.742,z])
    face(cream,[-10.53,.434,z+k*.002],[stock,.695,z+k*.002],
      [stock,.731,z+k*.002],[-10.51,.477,z+k*.002])
    for(const y of [.181,-.463]){
      box(-10.22,y,z+k*.007,.577,.062,.015,iron)
      for(const x of [-10.464,-10.242,-10.036])
        turn([x,y,z],[0,0,k],pitch,[[.011,.017],[.019,.017],[.026,.012],[.028,0]],8)
    }
  }
  const edges=[[-10.6,-.81],[-10.54,.42],[-10.36,.742],[stock,.921]]
  for(let i=1;i<edges.length;i++)sheet([tar,red,cream][i-1],
    edges.slice(i-1,i+1).map(([x,y])=>both.map(k=>[x,y,.054*k])))
  turn([stock,0,0],axis.y,iron,[[-.8,.064],[.948,.064]],14)
  for(const y of [.181,-.463]){
    turn([stock,y,0],axis.y,pitch,[[-.09,.063],[-.084,.083],[-.033,.083],[-.031,.071],
      [-.028,.082],[.031,.082],[.04,.065]],14)
    box(-9.851,y-.056,0,.122,.049,.098,iron)
  }
  // The cheeks flare out below a rounded head. Carry the contrasting
  // stripes over the front, around both corners and down the back.
  const cheek=(y,x,w,d)=>[[-w+.012,-d],[w-.012,-d],[w,-d+.012],[w,d-.012],
    [w-.012,d],[-w+.012,d],[-w,d-.012],[-w,-d+.012]].map(([u,v])=>[x+u,y,v])
  const sections=[[.865,-9.982,.122,.075],[1.03,-10.014,.137,.082],[1.204,-10.056,.137,.089],
    [1.324,-10.056,.117,.094],[1.397,-10.029,.114,.094],[1.464,-9.995,.112,.094],
    [1.49,-9.992,.107,.089],[1.498,-9.992,.1,.082]]
  const rings=sections.map(a=>cheek(...a))
  for(let i=1;i<rings.length;i++)sheet([null,colour,red,cream,blue,cream,red,red][i],
    rings.slice(i-1,i+1),true)
  sheet(red,[rings.at(-1),rings.at(-1).map(()=>[-9.992,1.498,0])],true)
  for(const k of both){
    turn([-10.034,1.186,.089*k],[0,0,k],gold,[[0,.046],[.006,.048],[.01,.041],[.013,0]],16)
    turn([-10.034,1.186,.1*k],[0,0,k],iron,[[0,.013],[.008,.012],[.01,0]],6)
  }
  // Flat-sided stock through the mortice, rising clear of the aft deck.
  const tiller=(x,y,r)=>arc(12,t=>[x,y+r*Math.sin(t),.78*r*Math.cos(t)])
  const sweep=[[-10.166,1.396,.048],[-9.913,1.396,.053],[-9.815,1.396,.05],
    [-9.666,1.4,.047],[-9.469,1.426,.043],[-9.228,1.477,.04],
    [-9.031,1.514,.036],[-8.895,1.528,.032],[-8.828,1.532,.031]]
  sheet(blue,sweep.slice(0,4).map(p=>tiller(...p)),true)
  sheet(white,sweep.slice(3,6).map(p=>tiller(...p)),true)
  sheet(red,sweep.slice(5).map(p=>tiller(...p)),true)
  turn([-10.166,1.396,0],axis.x,blue,[[0,0],[0,.046],[.01,.046]],12)
  pipe(arc(16,t=>[-9.993+.131*Math.cos(t),1.467,.116*Math.sin(t)]),.013,rope,7,24,true)
  const handle=(c,section)=>turn([-8.834,1.532,0],[1,.04,0],c,section,16)
  handle(gold,[[0,.03],[.003,.035],[.009,.035],[.01,.032],[.043,.031],[.045,.032],[.049,.031],[.052,.023]])
  handle(elm,[[.05,.024],[.057,.025],[.065,.023],[.071,.021],[.176,.021],[.201,.023],
    [.211,.027],[.226,.028],[.239,.021],[.244,0]])
  bar([-9.821,1.336,0],[-9.821,1.451,0],.01,gold)
}

// Turn the rope around its core in staggered courses. The whipping at
// each end belongs on the fender, never on the iron band behind it.
function button({sheet,turn},at,direction,r,length){
  const a=at,along=(x,y,z)=>direction===axis.x?[a[0]+x,a[1]+y,a[2]+z]:[a[0]+y,a[1]+x,a[2]+z]
  const breadth=t=>r*(.78+.22*Math.sin(t*Math.PI))
  turn(a,direction,hemp,[[0,0],[0,r*.76],[length*.5,r*.94],[length,r*.76],[length,0]],14)
  for(let i=0;i<8;i++){
    sheet(i%2?'#937654':rope,row(4,u=>arc(24,t=>{
      const v=(i+u+.06*Math.sin(12*t))/8,loft=Math.sin(Math.PI*u)
      const R=breadth(v)*(.94+.06*loft+.018*Math.sin(12*t+u*3))
      return [...along(length*v,R*Math.cos(t),R*Math.sin(t)),.63+.37*loft]
    })),true)
  }
}

export function foredeck(s,colour){
  const {box,bar,pipe,ring,turn}=s
  box(8.92,.626,0,.621,.133,1.164,oak)
  box(8.92,.71,0,.696,.046,1.24,colour)
  for(let i=-2;i<=2;i++)box(8.92+.132*i,.735,0,.129,.012,1.191,i%2?elm:'#a4764e')
  for(const k of both){
    const z=k*.487
    box(8.898,.746,z,.599,.009,.049,iron)
    bar([8.578,.74,z-.05],[8.578,.74,z+.05],.012,pitch)
    for(const x of [8.649,8.988,9.152])turn([x,.75,z],axis.y,pitch,[[0,.009],[.004,.009],[.008,0]],8)
  }
  // One continuous flaked line. The free end returns over the turns.
  const coil=row(84,t=>{
    const a=t*9*Math.PI,r=.046+t*.217
    return [8.935+r*Math.sin(a),.76,-.073+r*1.39*Math.cos(a)]
  })
  coil.push([8.8,.779,-.428],[8.716,.802,-.268],[8.753,.803,.063],[8.932,.8,.202])
  pipe(coil,.018,rope,9,142)
  // T stud, recessed crosspiece and button-fender bridles.
  turn([9.66,.666,0],axis.y,iron,[[0,.107],[.05,.107],[.057,.104],[.061,.075],
    [.071,.063],[.245,.053],[.284,.066],[.31,.068],[.354,.05],[.359,0]],16)
  for(const k of both)turn([9.66,.975,0],[0,0,k],pitch,
    [[0,.04],[.126,.034],[.166,.041],[.173,.04],[.182,.029],[.185,0]],12)
  turn([10.244,.63,0],axis.y,red,[[0,.076],[.34,.066],[.376,.074],[.423,.055],[.425,0]],14)
  ring([10.244,1.018,0],axis.y,.068,.008,cream,16)
  button(s,[10.319,.704,0],axis.x,.146,.277)
  for(const k of both){
    pipe([[10.454,.832,0],[10.323,.872,k*.128],[10.121,.861,k*.292],[9.89,.756,k*.457]],.015,rope)
    ring([9.89,.756,k*.457],axis.x,.031,.008,iron,14)
    const z=k*.471
    turn([-9.15,.661,z],axis.y,iron,[[0,.085],[.036,.085],[.045,.06],[.211,.052],[.235,.066]],16)
    turn([-9.15,.891,z],axis.y,cream,[[0,.066],[.008,.081],[.028,.081],[.038,.074],[.043,0]],16)
    // Short transverse knees seat the two stern dollies on the cant.
    box(-9.15,.651,z,.217,.087,.242,oak)
  }
}

export function bankGear(s,bank,postHeight){
  const {pipe,turn,ring}=s,k=Math.sign(bank)
  for(const [x,y,z,X,r] of [[-9.15,.84,k*.471,-11.04,.071],[9.66,.904,0,11.04,.074]]){
    const h=postHeight??.655,dir=Math.sign(x)
    if(postHeight==null){
      turn([X,h,bank],axis.y,oak,[[-1.02,.111],[-.19,.091],[.091,.084],[.099,.077],[.099,0]],12)
      ring([X,h+.068,bank],axis.y,.085,.007,iron,14)
    }
    const hitch=row(20,t=>[x-r*dir*Math.cos(3*Math.PI*t),y+.041*t,z+k*r*Math.sin(3*Math.PI*t)])
    const span=row(11,t=>[x+dir*r+t*(X-x-dir*(r+.113)),y+.041+t*(h-y-.041)-.48*t*(1-t),z+t*(bank-z)])
    const turns=row(30,t=>[X-dir*.113*Math.cos(4*Math.PI*t),h-.071*t,bank+.113*k*Math.sin(4*Math.PI*t)])
    pipe([...hitch,...span.slice(1),...turns.slice(1),[X-dir*.182,h-.09,bank+k*.183]],.016,rope,8,100)
  }
  for(const x of [-4.98,5.437]){
    pipe([[x,.411,k*.911],[x,.464,k*.959],[x,.453,k*1.041],[x,.356,k*1.126]],.014,rope)
    button(s,[x,.081,k*1.126],axis.y,.079,.281)
  }
}
