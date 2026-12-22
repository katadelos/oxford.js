// Oxford History, 95–101 High Street, Pegram figures. Right and left
// are as seen from the street. Poses of the outer academics, reverse
// of the robes and small insignia are interpretations.
import {Color,Vector3} from 'three'
import {posedBody} from '../activity/people/posedBody.js'
import {mouldings} from '../architecture/nearby.js'
import {carving} from '../architecture/ornament/relief.js'
import {carvedFace} from '../architecture/ornament/sculpture.js'
import {samples} from '../architecture/geometry/surfaces.js'

const stone='#e2dbca',crease='#c6baa4',tau=Math.PI*2,sides=[-1,1]
const poses={
  suit:[[[-.225,.751,.178],[.217,.827,.211]]],
  king:[[[-.17,1.04,.218],[.105,1.067,.222]],[[-.146,1.012,.218],[.132,1.088,.221]]],
  gown:[[[-.143,1.202,.192],[.068,1.012,.208]],[[-.115,1.018,.192],[.079,1.145,.205]],
    [[-.089,1.103,.217],[.148,1.228,.201]],[[-.148,1.098,.203],[.059,.983,.217]]]
}

// Cut the cloth over the posed pedestrian's elbow and wrist. The outer
// pleats compress inside the elbow and open at the end of the sleeve.
function sleeve(g,points,rest,side,suit){
  const centre=height=>{
    const ring=points.filter((_,i)=>Math.abs(rest.getY(i)-height)<.006)
    // Discard the seam copy of the first point in this wardrobe section.
    ring.pop()
    return ring.reduce((v,p)=>v.add(new Vector3(...p)),new Vector3()).multiplyScalar(1/ring.length)
  }
  const shoulder=new Vector3(side*.17,1.329,0),elbow=centre(1.034),cuff=centre(.815)
  elbow.x=side*(suit?.239:.25)
  const arm=elbow.clone().sub(shoulder).normalize(),wrist=cuff.clone().sub(elbow).normalize()
  const bisect=arm.clone().add(wrist).normalize()
  const rings=[
    [shoulder.clone().add(new Vector3(-side*.039,.066,0)),arm,.038,.048,.001],
    [shoulder.clone().add(new Vector3(.004*side,.037,0)),arm,.082,.095,.002],
    [shoulder,arm,.098,.107,.003],
    [shoulder.clone().lerp(elbow,.36),arm,.086,.093,.003],
    [shoulder.clone().lerp(elbow,.72),arm,.074,.084,.005],
    [elbow.clone().addScaledVector(arm,-.049),bisect,.075,.086,.005],
    [elbow,bisect,.073,.081,.007],
    [elbow.clone().lerp(cuff,.27),wrist,.071,.076,.004],
    [elbow.clone().lerp(cuff,.66),wrist,.064,.07,.003],
    [cuff.clone().addScaledVector(wrist,-.009),wrist,.061,.064,.001],
    [cuff.clone().addScaledVector(wrist,.01),wrist,.062,.065,.001],
    [cuff.clone().addScaledVector(wrist,.015),wrist,.045,.047,.001]
  ]
  const u=new Vector3(1,0,0)
  g.skin(rings.map(([centre,axis,w,d,r],i)=>{
    u.projectOnPlane(axis).normalize()
    const v=new Vector3().crossVectors(axis,u)
    return samples(16,t=>{
      const a=t*tau,fold=r*Math.sin(5*a+i*.47)
      return centre.clone().addScaledVector(u,(w+fold)*Math.cos(a))
        .addScaledVector(v,(d+fold)*Math.sin(a)).toArray()
    },true)
  }),true,true,true)
}

function shoes(g,step){
  for(const k of sides){
    const x=k*.092,z=k*step
    const sole=g.child(x,0,z,1,0,.74)
    cloth(sole,[[0,0,.057,.061,.151],[.013,0,.057,.065,.155],[.026,0,.057,.065,.155]],0,20)
    cloth(g,[[.022,x,z+.054,.064,.149],[.043,x,z+.053,.063,.148],
      [.062,x,z+.049,.06,.134],[.073,x,z+.022,.056,.111],
      [.108,x,z,.056,.074],[.164,x,z,.05,.071]],0,18)
    for(let i=0;i<3;i++)sole.block(0,.067+.007*i,.117-i*.011,.057,.006,.016,.001)
  }
}

// Fit attributes to the actual posed palms, rather than the IK targets.
function limbs(f,g,targets,suit){
  const draw=mouldings(f,210),hands=[]
  const light=new Color(stone)
  for(const {geometry,joint,dye,rest} of posedBody(false,targets,0)){
    const part=Math.abs(joint)
    if(part!==1&&part!==9)continue
    const p=geometry.attributes.position,i=geometry.index.array
    const points=Array.from({length:p.count},(_,n)=>{
      const x=p.getX(n),y=p.getY(n),z=p.getZ(n)
      // Bring the elbows into the mantle without flattening the cuffs.
      const r=Math.abs(x)
      return [r>.208?Math.sign(x)*(.208+.117*Math.tanh((r-.208)/.117)):x,y,z]
    })
    if(part===1&&dye==='top'){
      sleeve(g,points,rest,joint<0?1:-1,suit)
      continue
    }
    if(part===1&&dye==='skin'){
      const row=points.filter((_,j)=>Math.abs(rest.getY(j)-.728)<.001)
      hands[+(joint<0)]=[0,1,2].map(k=>row.reduce((v,q)=>v+q[k],0)/row.length)
    }
    for(let j=0;j<i.length;j+=3)draw(light,points[i[j]],points[i[j+1]],points[i[j+2]])
  }
  return hands
}

// Horizontal sections in metres. Fold depth and azimuth follow the
// weight shift from foot to hip and the gathering at the shoulders.
function cloth(g,rows,folds=0,n=folds?36:14){
  g.skin(rows.map(([y,x,z,w,d,a=0,phase=0])=>samples(n,t=>{
    const u=t*tau,v=u*folds+phase
    const r=a*(Math.cos(v)+.27*Math.sin(2*v))
    return [x+(w+r)*Math.sin(u),y,z+(d+r)*Math.cos(u)]
  },true)),true,true,true)
}

function portrait(g,role,index){
  const king=role==='king',academic=role==='gown'
  const head=g.child(0,1.605,.036,king&&index?.363:.345,(index%2?1:-1)*.045)
  carvedFace(head,{gaze:index%2?-.014:.012,brow:king?.024:-.009})
  const hair=head.child(0,0,0,1,0,.8)
  cloth(hair,[[.058,0,-.087,.282,.18],[.239,0,-.039,.306,.268,.009],
    [.358,-.027,-.032,.23,.21,.012,.4],[.418,-.012,-.024,.109,.103,.006,.8]],9)
  for(const k of sides){
    head.child(0,0,0,1,0,.41).oval(k*.108,.024,.263,.022,.02,.008,7)
    hair.oval(k*.243,.116,-.077,.071,.173,.149,8)
    if(!academic){
      const lip=hair.child(k*.077,-.181,.239,1,-k*.232)
      lip.oval(0,0,0,.101,.045,.041,9)
    }
  }
  if(king)cloth(hair,[[-.428,0,.129,.095,.065,.009],[-.364,0,.137,.162,.111,.011],
    [-.26,0,.117,.213,.146,.007],[-.172,0,.083,.247,.117]],8,26)
  if(academic){
    const brim=index===0?.121:.106
    cloth(g,[[1.668,0,.027,brim,.127],[1.692,0,.027,brim,.124],[1.701,0,.027,.092,.099],
      [1.742,0,.019,.093,.102],[1.768,0,.014,.061,.062]],0,index%2?8:14)
  }
}

function trousers(g,step,king){
  cloth(g,[[.707,0,.001,.084,.076],[.763,0,0,.145,.112],[.813,0,0,.162,.127],
    [.932,0,0,.165,.121]])
  for(const k of sides){
    const x=k*.092,z=step*k
    cloth(g,[[.063,x,z,.071,.094,.005],[.089,x,z,.077,.102,.006,.41],
      [.114,x,z+.004,.068,.086,.007,.78],[.138,x,z,.075,.088,.007,1.11],[.153,x,z,.066,.082,.005,1.54],[.284,x,z*.8,.069,.078],[.409,x,z*.78,.073,.08],[.435,x,.009+z*.75,.077,.084,.006,.7],
      [.472,x,.017+z*.67,.074,.089,.004],[.533,x,.019+z*.64,.077,.093,.003],
      [.703,x,.012,.083,.104],[.77,x*.9,0,.094,.127],[king?.979:.929,x*.85,0,.094,.12]],5,18)
  }
}

// A shaped, open-front coat. The two edges run out from the waistcoat
// over the hips, then turn under the collar. Each lapel has a folded
// triangular section sunk into the breast of the coat.
function jacket(g,hands){
  const waist=g.child(0,0,0,1,0,.86)
  cloth(waist,[[.766,0,0,.143,.125],[.853,0,0,.17,.126],[.935,0,0,.169,.132],[1.131,0,0,.158,.135],
    [1.291,0,0,.182,.146],[1.403,0,0,.124,.104],[1.454,0,.008,.084,.09]])
  for(const k of sides){
    const coat=g.child(0,0,0,1,0,k===1?.98:.931)
    cloth(coat,[[.778,k*.153,0,.062,.108],[.811,k*.136,.004,.087,.137],
      [.977,k*.112,0,.093,.148],[1.118,k*.108,0,.081,.149],
      [1.255,k*.118,0,.081,.151],[1.35,k*.131,0,.081,.133],
      [1.39,k*.118,-.004,.067,.107],[1.438,k*.072,0,.05,.076]])
    g.skin([[1.046,.033,.038,.111],[1.286,.056,.143,.15],[1.317,.061,.118,.151],
      [1.324,.062,.159,.143],[1.424,.072,.103,.088]].map(([y,l,r,z])=>
      [[k*l,y,z+.014],[k*r,y,z+.007],[k*r,y,z-.061],[k*l,y,z-.047]]),true,false,true)
    g.slab([[k*.011,1.397],[k*.04,1.337],[k*.083,1.418],[k*.051,1.45]],.052,.072,.004)
  }
  waist.slab([[0,1.187],[-.024,1.222],[-.011,1.361],[-.027,1.387],[0,1.41],
    [.027,1.387],[.011,1.361],[.024,1.222]],.103,.052,.005)
  for(let i=0;i<4;i++)g.oval(0,.936+i*.062,.135,.009,.009,.009,6)
  const [x,y,z]=hands[0]
  const hat=waist.child(x+.006,y-.097,z-.02,1,.137)
  hat.oval(0,0,0,.019,.138,.131,12)
  hat.oval(-.041,0,0,.063,.11,.102,10)
}

function mantle(g,academic,index){
  const coat=g.child(0,0,0,1,0,.892)
  for(const k of sides){
    const side=k*(index%2?1:-1)
    cloth(coat,[[.062+.033*side,k*.221,-.072,.086,.108,.011],
      [.126,k*.209,-.043,.097,.125,.016,.21],[.413,k*.194,-.056,.079,.138,.013,.53],
      [.739,k*.174,-.061,.075,.15,.01,.81],[1.086,k*.163,-.036,.077,.148,.014,1.21],
      [1.274,k*.172,-.004,.103,.132,.009,1.63],[1.365,k*.137,0,.107,.121,.006],
      [1.433,k*.083,.004,.059,.089]],6,22)
  }
  cloth(g,[[academic?.04:.799,0,0,academic?.212:.188,.146,.013],[.91,0,0,.19,.145,.009,.63],
    [1.113,0,0,.165,.132,.007,.97],[1.289,0,0,.193,.149,.005,1.44],
    [1.353,0,0,.209,.126],[1.418,0,0,.112,.104],[1.455,0,.013,.081,.081]],10)
  cloth(coat,[[1.387,0,.011,.106,.109],[1.408,0,.013,.117,.104],
    [1.442,0,.016,.083,.079],[1.465,0,.014,.079,.076]])
}

function regalia(g,hands,index){
  const [x,y,z]=hands[0],[u,v,w]=hands[1]
  const gold=g.child(0,0,0,1,0,.81)
  // Rod rising through the left palm, orb resting in the other.
  cloth(gold,[[.105,x,z,.021,.021],[.147,x,z,.019,.019],
    [y+.264,x,z,.014,.014],[y+.302,x,z,.029,.029],[y+.323,x,z,.018,.018]],0,8)
  gold.oval(x,y+.34,z,.034,.046,.034,7)
  gold.oval(u,v+.042,w+.014,.071,.073,.071,10)
  gold.block(u,v+.125,w,.014,.061,.022,.003)
  gold.block(u,v+.14,w,.045,.012,.022,.002)
  const breast=g.child(0,0,0,1,0,.883)
  breast.skin([[1.37,-.117,.088],[1.299,-.082,.137],[1.196,.015,.152],[1.103,.122,.102],
    [1.073,.14,.089]].map(([a,b,c])=>[[b-.037,a,c],[b+.037,a,c+.009],
      [b+.037,a,c-.047],[b-.037,a,c-.052]]),true,false,true)
  for(const k of sides){
    g.oval(k*.169,1.374,.059,.068,.033,.064,7)
    for(let i=0;i<(index?3:2);i++)gold.oval(k*(.059+i*.022),1.309,.142-.009*i,.013,.021,.013,6)
  }
  for(let i=-5;i<=5;i++)gold.oval(.023*i,1.274+.004*i*i,.162-.003*i*i,.014,.014,.011,5)
  const medal=gold.child(0,1.229,.166)
  medal.oval(0,0,0,.034,.035,.012,8)
  for(let i=0;i<8;i++)medal.child(0,0,0,1,i*tau/8).slab([[-.012,.022],[0,.059],[.012,.022]],0,.008)
}

function scholar(g,hands,index){
  const [x,y,z]=hands[index%2]
  const shadow=g.child(0,0,0,1,0,.846)
  if(index===0||index===2){
    const [a,b,c]=hands[1-index%2]
    const book=shadow.child(a,b+.018,c,1,index?.22:-.11)
    book.block(0,0,-.072,.161,.214,.064,.005)
    book.block(0,0,.004,.165,.226,.016,.004)
    book.block(-.08,0,-.069,.017,.221,.082,.005)
    const roll=shadow.child(x,y,z,1,index?-.21:.196)
    cloth(roll,[[-.155,0,0,.031,.031],[.074,0,0,.027,.027],[.14,0,0,.033,.033]],0,9)
  }else{
    const [a,b,c]=hands[1-index%2]
    const book=shadow.child((x+a)/2,(b+y)/2,(c+z)/2,1,index===1?.104:-.174)
    book.block(0,0,-.061,.247,.274,.076,.007)
    book.block(0,0,.014,.25,.278,.012,.003)
    book.block(0,0,.025,.201,.234,.008,.003)
  }
  for(const k of sides){
    cloth(shadow,[[.415,k*.138,.074,.047,.041],[.456,k*.138,.073,.051,.057],
      [.95,k*.108,.084,.032,.052],[1.256,k*.103,.092,.04,.051],[1.406,k*.082,.043,.043,.057]],3,12)
  }
}

export function rhodesFigure(f,role,index){
  const g=carving(f,{colour:stone,range:210})
  const step=role==='suit'?.056:index%2?-.028:.03
  const hands=limbs(f,g,poses[role][index],role==='suit')
  shoes(g,step)
  cloth(g,[[1.355,0,0,.106,.086],[1.45,0,.01,.063,.061],[1.555,0,.027,.067,.068]])
  portrait(g,role,index)
  if(role!=='gown')trousers(g,step,role==='king')
  if(role==='suit')jacket(g,hands)
  else{
    mantle(g,role==='gown',index)
    if(role==='king')regalia(g,hands,index)
    else scholar(g,hands,index)
  }
}
