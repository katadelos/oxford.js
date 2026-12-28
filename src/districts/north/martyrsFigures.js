import {costs} from '../../core/inspection.js'
import {samples} from '../../architecture/geometry/surfaces.js'
import {carving} from '../../architecture/ornament/relief.js'
import {carvedFace} from '../../architecture/ornament/sculpture.js'

// Henry Weekes, 1842. Alden's Oxford Guide, p.118, and the photographs
// on Commons, Statue of Cranmer / Statue of Nicholas Ridley on the
// Martyr's Memorial, Oxford. Latimer from Magdalen St, June 2022
// (zaXTpG26k9R9Jsh3nJj5LA). Folds out of sight, hair and fingers inferred.
// The figures are set out in a 1.73 m body frame and cut at seven feet.
const {sin,cos,PI,abs,max}=Math,tau=PI*2,sides=[-1,1]
const stone='#e3d7bc',shade='#b8a98e',cloak='#d8caad'
const round=(n,fn)=>samples(n,t=>fn(t*tau),true)

// Cut the deeper channels at the hem. The advancing foot draws up
// a diagonal fold, the unsupported side falls to the bed of the stone.
function cassock(g,advance){
  const skirts=[[0,.217,.155],[.026,.222,.16],[.09,.214,.154],[.117,.221,.169],
    [.125,.2,.14],[.155,.211,.147],[.19,.217,.163],[.203,.199,.14],[.25,.204,.146],
    [.36,.198,.145],[.44,.196,.144],[.49,.198,.153],[.51,.187,.135],[.55,.191,.142],
    [.77,.183,.136],[.98,.164,.127],[1.13,.174,.139],
    [1.29,.207,.139],[1.36,.214,.113],[1.411,.14,.099],[1.46,.077,.081]]
  g.skin(skirts.map(([y,w,d])=>round(64,a=>{
    const drop=max(0,1-y/1.23),toe=max(0,cos(a-advance*.54))**12
    const t=a+.115*drop*sin(a*2)-.12*advance*y
    const r=drop*(.014*cos(13*t)+.006*sin(8*t)+.004*cos(26*t))
    return [(w+r)*sin(a),y+(.085*drop**5+.078*sin(3.8*y))*toe,
      (d+r)*cos(a)+.055*toe*drop+.023*advance*sin(a)*drop]
  })),true,true,true)
  for(const k of sides){
    const z=k===advance?.122:.069
    g.tint(shade).skin([[0,.058,.103],[.02,.06,.106],[.05,.056,.098],[.087,.043,.058]]
      .map(([y,w,d])=>round(16,a=>[k*(.097+w*sin(a)+.018*cos(a)),y,z+d*cos(a)])),true,true,true)
  }
}

// Open mantle, with a rolled return on both edges. The fastening
// stays high on Ridley's chest, leaving his hands free at the waist.
function mantle(g,ridley){
  const hem=ridley?.33:.258
  const rows=[[hem,.252,.198,.54],[hem+.024,.253,.198,.535],
    [.54,.243,.193,.58],[.82,.24,.18,.74],[1.03,.271,.195,.88],
    [1.17,.286,.202,.86],[1.265,.284,.183,ridley?.52:.76],
    [1.347,.257,.16,ridley?.14:.68],[1.405,.186,.129,.08],[1.452,.103,.108,.045]]
  const folds=rows.map(([y,w,d,opening],j)=>samples(54,u=>{
    const a=opening+(tau-2*opening)*u
    const fall=1-j/(rows.length-1),front=max(0,cos(a))
    const r=(.013*cos(10*a+.72*fall*sin(a))+.009*sin(6*a-.7*j))*(.42+.58*fall)
    const lift=(ridley?.103:.066)*front*(1-sin(a))+.041*sin(a*4)
    return [(w+r)*sin(a),y+lift*fall**3-.038*front*(1-fall),(d+r)*cos(a)-.026*fall]
  }))
  // The hem is deeply undercut, but its underside returns to the
  // cassock. From the street one sees right up into the lifted fold.
  const back=folds.map(row=>row.map(([x,y,z])=>[x*.67,y+.023,z*.64]))
  g.skin(folds)
  g.tint(shade).skin(back.slice().reverse())
  for(const edge of [0,-1]){
    g.skin([back.at(edge),folds.at(edge)])
    const lip=folds.map(row=>row.at(edge))
    g.skin([lip,back.map(row=>row.at(edge))])
    g.tube(lip,.009)
  }
}

// The long ends of Cranmer's fur facing finish at different heights.
// Give the bottom of each a return visible from the pavement.
function facing(g,k,hem){
  const edge=[[hem,.17,.207],[hem+.025,.171,.21],[.61,.164,.196],
    [.86,.141,.193],[1.08,.128,.178],[1.288,.144,.168],
    [1.375,.152,.135],[1.45,.121,.079],[1.49,.089,.018]]
  const rows=edge.map(([y,w,z])=>round(32,a=>{
    const u=(1+sin(a))/2,fold=.006*cos(3*PI*u)
    return [k*(.012+w*u),y+.026*(u-.5),z+.026*cos(a)-.033*u*u+fold]
  }))
  g.skin(rows,true,true,true)
}

// The turn of the head also carries the beard, the crown of hair and
// the soft corners of Cranmer's cap. The eye line is local y = 0.
function head(f,size,{look,nod,eye,lean,cap,long}){
  const g=carving(f,{colour:stone,range:460,scale:size,transform:([x,y,z])=>{
    const h=y*cos(nod)-z*sin(nod),d=z*cos(nod)+y*sin(nod)
    return [size*(x*cos(look)+d*sin(look)),size*(eye+h),size*(lean+d*cos(look)-x*sin(look))]
  }})
  carvedFace(g.child(0,0,0,cap?.3:long?.287:.317),{brow:long?-.022:cap?.006:.017})
  const hair=g.tint(cloak)
  hair.skin([[.015,.077,.064],[.063,.091,.085],[.097,.077,.078],[.121,.042,.052],[.126,.012,.016]]
    .map(([y,w,d])=>round(24,a=>[w*sin(a),y,d*cos(a)-.019])),true,true,true)
  for(const k of sides){
    if(!cap)for(let j=0;j<4;j++){
      const a=k*(1.49+.42*j)
      hair.tube([[.043*sin(a),.103,.052*cos(a)-.01],[.084*sin(a),.052,.088*cos(a)-.01],
        [.091*sin(a),-.026,.095*cos(a)-.024],[.078*sin(a),-.073,.098*cos(a)-.025]],.018,
        {scale:t=>.45+.55*sin(PI*t),caps:true})
    }
    hair.tube([[0,-.047,.09],[k*.021,-.051,.09],[k*.036,-.063,.081],[k*.054,-.084,.068]],
      .009,{scale:t=>1-.54*t})
  }
  const beard=long?.222:cap?.17:.146
  hair.skin([[-beard,.008,.012,.094],[-beard+.026,.042,.027,.09],
    [-.109,.066,.037,.065],[-.088,.072,.04,.055],[-.075,.063,.031,.046]]
    .map(([y,w,d,z])=>round(40,a=>{
      const r=.005*cos(11*a+y*18)
      return [(w+r)*sin(a),y,(d+r)*cos(a)+z]
    })),true,true,true)
  for(const k of sides)hair.tube([[k*.075,-.013,.026],[k*.07,-.059,.044],
    [k*.052,-.102,.079],[k*.024,-beard+.022,.098]],.015,{scale:t=>1-.44*t})
  if(!cap)return
  hair.skin([[.034,.091,.097],[.042,.127,.113],[.057,.132,.115],
    [.099,.1,.095],[.121,.074,.078],[.134,.034,.037]].map(([y,w,d])=>round(32,a=>{
      const r=1-.076*cos(4*a)
      return [r*w*sin(a),y-.062*abs(sin(a))**3*max(0,1-y/.123),r*d*cos(a)-.009]
    })),true,true,true)
  hair.tube(samples(18,t=>[.099*cos(PI*t),.003+.045*sin(PI*t),.11*sin(PI*t)-.008]),.008)
}

// Swept sleeves gather above the wrists. The lower folds hang below
// the elbow even when the forearm is raised.
function sleeve(g,k,elbow,wrist){
  const E=elbow,W=wrist,lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
  const shoulder=[k*.175,1.318,.003]
  g.oval(...shoulder,.091,.078,.095)
  g.tube([shoulder,lerp(shoulder,E,.46),E],.093,{steps:14,scale:t=>1+.08*sin(PI*t)})
  g.oval(...E,.099,.104,.095,14)
  const path=[0,.26,.48,.66,.74,.81,.89,.95,1].map(t=>lerp(E,W,t))
  g.tube(path,.089,{steps:16,scale:t=>1.06-.51*t+.065*sin(10*PI*t),caps:true})
  g.tube([path[5],path[6],path[7],W],.062,{steps:14,scale:t=>1+.095*cos(t*4*PI),caps:true})
}

// Knuckles and fingertips share the plane of the clasp or book edge.
function hand(g,[x,y,z],angle,turn){
  const h=g.child(x,y,z,1,angle)
  h.oval(.035,0,0,.062,.035,.029,14)
  for(let i=0;i<4;i++){
    const v=(i-1.5)*.0165,l=[.104,.126,.133,.118][i]
    h.tube([[.039,v,0],[.075,v,.009],[l-.02,v*1.06,.004],[l,v*1.1,-.014]],
      .01,{scale:t=>1-.24*t,caps:true})
  }
  h.tube([[.025,turn*.019,-.009],[.055,turn*.039,-.005],[.09,turn*.045,-.016]],.014,
    {scale:t=>1-.36*t,caps:true})
}

function cranmer(g){
  const robe=g.tint(cloak)
  mantle(robe,false)
  for(const k of sides)facing(g,k,k<0?.168:.321)
  const right=[-.232,.797,.207],left=[.215,1.09,.24]
  sleeve(g,-1,[-.245,.985,.069],right)
  hand(g,right,-.52,1)
  sleeve(g,1,[.258,1.026,.075],left)
  // The flat of the Bible turns towards the street. The boards stand
  // proud of the text block and the rounded back rests against the stole.
  const book=g.child(.19,1.206,.218,.92,.56)
  book.tint(shade).block(0,0,-.043,.326,.228,.062,.005)
  for(const z of [-.055,.019])book.tint(cloak).block(0,0,z,.343,.243,.013,.004)
  book.tube([[-.164,-.119,-.01],[-.164,.119,-.01]],.042,{steps:12,caps:true})
  hand(g,left,2.85,-1)
}

function ridley(g){
  mantle(g.tint(cloak),true)
  g.tint(cloak).skin([[1.358,.18,.142],[1.423,.167,.134],[1.48,.131,.101],[1.495,.081,.073]]
    .map(([y,w,d])=>round(26,a=>[w*sin(a),y-.053*max(0,cos(a)),d*cos(a)])),true,true,true)
  for(const k of sides){
    const e=[k*.21,1.026,.078],w=[k*.055,1.037-k*.027,.211-k*.012]
    sleeve(g,k,e,w)
    hand(g,w,k<0?-.55:3.48,k<0?1:-1)
    for(let i=0;i<3;i++)g.skin([[-.034,-.022],[-.021,.014],[0,.024],[.034,-.021]].map(([dy,r])=>
      samples(10,t=>[k*(.009+.277*t),1.33-(.091+i*.068)*t-.021*sin(PI*t)+dy,
        .135+.034*sin(PI*t)-.076*t**3+r])))
  }
}

function latimer(g){
  const robe=g.tint(cloak)
  mantle(robe,false)
  for(const k of sides){
    facing(robe,k,.28)
    const wrist=[k*.066,1.199-k*.031,.231]
    sleeve(g,k,[k*.227,1.04,.109],wrist)
    hand(g,wrist,k>0?2.52:.37,k>0?-1:1)
    robe.tube([[k*.09,1.457,.044],[k*.129,1.368,.118],[k*.061,1.222,.165]],.041)
  }
  robe.child(-.059,1.041,.213,1,-.22).block(0,0,-.047,.098,.21,.052,.008)
}

const sitters={
  cranmer:{look:-.102,nod:.084,eye:1.596,lean:.041,cap:true,advance:1,vest:cranmer},
  ridley:{look:.162,nod:-.173,eye:1.604,lean:.032,advance:-1,vest:ridley},
  latimer:{look:-.086,nod:.352,eye:1.577,lean:.099,long:true,advance:-1,vest:latimer}
}

export function martyrFigure(f,{name,height}){
  const pose=sitters[name],size=height/1.73
  costs?.joints.load(f,'statue',0,0,0,.132*size)
  const g=carving(f,{size,colour:stone,range:460})
  cassock(g,pose.advance)
  g.oval(0,1.428,.008,.104,.102,.102)
  g.oval(0,1.489,pose.lean*.7,.074,.1,.078)
  pose.vest(g)
  head(f,size,pose)
}
