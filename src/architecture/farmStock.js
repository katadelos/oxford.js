import {placed} from '../core/placement.js'
import {groundLevel} from './range.js'
import {loft,revolve,samples,sweep} from './geometry/surfaces.js'
import {material,reliefColour} from './materials.js'
import {churn} from './workshopStock.js'

const fitting=(role,tint)=>({...material(role,tint),ornament:tint})
const board=fitting('wood','#896340'),oak=fitting('wood','#634328'),iron=fitting('iron','#42423c')
const metal=reliefColour('#9a9a8c','iron'),steel=reliefColour('#c5c1ab','iron')
const tau=2*Math.PI,range=95,sides=[-1,1]
const wire=(r,n=8)=>samples(n,t=>[r*Math.sin(t*tau),r*Math.cos(t*tau)],true)

// Victorian milking stool, Islington Education Library Service handling
// collection, 225 high × 214 mm diameter. Ash legs wedged into elm.
function stool(f){
  revolve(f,reliefColour('#ad7a47','wood'),[[.189,.095],[.197,.107],[.218,.107],[.225,.102]],
    {range,caps:true,steps:20})
  for(let i=0;i<3;i++){
    const a=tau*i/3,c=Math.cos(a),s=Math.sin(a)
    const leg=placed(f,0,0,a,0)
    loft(leg,reliefColour('#986336','wood'),[[0,.119,.013],[.019,.114,.016],[.137,.08,.014],
      [.183,.068,.019],[.19,.066,.014],[.226,.057,.014]]
      .map(([h,z,r])=>wire(r,10).map(([u,v])=>[u,h,z+v])),{range,caps:true})
    f.box(.057*s,.226,.057*c,.023,.003,.003,oak,a)
  }
}

// Rolled lip and wired bail, cf. 1900 Ross Brothers dairy catalogue
// (Common Sense milk pail, p. 69 scan). U.K. fittings and sizes inferred.
function pail(f){
  revolve(f,metal,[[0,.106],[.005,.113],[.015,.113],[.024,.11],[.278,.156],[.29,.156],
    [.29,.149],[.276,.149],[.02,.104],[.018,.006]],{range,steps:24,caps:true,creases:[2,5,6]})
  revolve(f,steel,[[.279,.154],[.281,.159],[.289,.159],[.293,.154],[.293,.15],[.286,.149]],
    {range,steps:24})
  for(const k of sides){
    f.box(k*.149,.236,0,.019,.061,.049,iron,0,-k*.175)
    f.cyl(k*.164,.246,0,.013,.013,.029,iron,10,Math.PI/2)
    f.cyl(k*.159,.221,0,.005,.005,.01,iron,8,Math.PI/2)
  }
  const bail=samples(20,t=>{
    const a=t*Math.PI,h=.176*Math.sin(a)
    return [.164*Math.cos(a),.246+.87*h,-.493*h]
  })
  sweep(f,steel,bail,wire(.006),{range,up:[0,0,1],smooth:true,closed:true})
  f.cyl(0,.398,-.086,.013,.013,.094,board,10,Math.PI/2)
}

// A low removable strainer with an open throat inside the bowl.
function sieve(f){
  revolve(f,steel,[[0,.081],[.042,.082],[.054,.142],[.093,.147],[.098,.151],
    [.104,.146],[.103,.14],[.059,.137],[.048,.076],[.006,.075],[0,.081]],
    {range,steps:22,creases:[1,2,6,7,8]})
  for(let i=-7;i<=7;i++){
    const y=i*.01,w=Math.sqrt(.076*.076-y*y)*2
    f.box(0,.01,y,w,.002,.002,iron)
    f.box(y,.012,0,.002,.002,w,iron)
  }
}

export function dairyStage(f){
  // Grade four feet independently. The centre bearers land on both
  // long rails. Leave one end free to set a pail down between loads.
  for(const k of sides){
    const x=1.236*k
    for(const j of sides){
      const z=j*.372,base=groundLevel(f,x,z)-.08
      f.box(x,(.411+base)/2,z,.129,.411-base,.123,oak)
      f.beam(x,.106,z,x-k*.32,.318,z,.048,board)
      f.cyl(x,.349,j*.447,.014,.014,.034,iron,8,0,Math.PI/2)
    }
    f.box(0,.358,.386*k,2.94,.106,.094,oak)
  }
  for(const x of [-1.236,-.409,.409,1.236])f.box(x,.372,0,.093,.078,.844,board)
  for(let j=-2;j<=2;j++){
    f.box(0,.435,j*.19,3,.05,.186,j%2?board:oak)
    for(const x of [-1.236,-.409,.409,1.236])f.cyl(x,.46,j*.19,.007,.004,.005,iron,8)
  }
  for(const [x,z,a] of [[-1.19,.066,.08],[-.619,-.009,-.27],[-.031,.141,.37],[.516,-.121,.18]]){
    churn(placed(f,x,z,a,0),0,.46)
  }
  pail(placed(f,1.094,-.151,.36,.46))
  stool(placed(f,1.257,.267,.09,.46))
  sieve(placed(f,.845,.201,.2,.46))
  f.obstacle(0,0,3,.95)
}

// Tied grain sacks. Pinch the folds of the neck onto the string and
// bring the selvedge up the side. Bag contents and count are inferred.
export function sacks(wagon){
  const seam=reliefColour('#8d703f','wood')
  for(const [i,x] of [-1.281,-.461,.378,1.214].entries())for(const k of sides){
    const f=placed(wagon,x,k*.384,(i%2?.07:-.066)*k,1.005)
    const h=[.83,.741,.875,.792][(i+(k===1?1:0))%4]
    const outline=[[0,.309,.242],[.086,.354,.296],[.293,.39,.34],[.58,.378,.316],
      [.787,.297,.263],[.898,.176,.16],[.975,.068,.065],[1,.048,.048],
      [1.026,.056,.052],[1.112,.101,.092]]
    const rings=outline.map(([t,w,d])=>samples(24,s=>{
      const a=s*tau,r=1+Math.pow(t*.91,5)*(.182*Math.sin(a*8)+.071*Math.sin(a*5))
      return [w*r*Math.sin(a)+.056*k*t*t,h*t,d*r*Math.cos(a)]
    },true))
    loft(f,reliefColour(i%2?'#c4ab7c':'#bc9d68'),rings,{range:185,caps:true})
    sweep(f,seam,rings.map(row=>row[k===1?0:12]),wire(.006),{range,closed:true,smooth:true,up:[1,0,0]})
    f.cyl(k*.056,h,0,.059,.06,.024,oak,14)
    for(const j of sides)f.beam(k*.056,h,.055*k,k*.056+j*.061,h-.072,.184*k,.008,oak)
  }
}

// Hewn stone within the mapped rectangle. Keep a continuous wet band
// inside the basin and stop the rim 12 mm short of its squared arris.
export function stoneTrough(f,w,d,h,water,stone,shade){
  const lip=d*.128
  function ring(y,margin){
    const x=w/2-margin,z=d/2-margin,r=margin>.05?.071:.03
    return [[x-r,z],[x,z-r],[x,r-z],[x-r,-z],[r-x,-z],[-x,r-z],[-x,z-r],[r-x,z]].map(([u,v])=>[u,y,v])
  }
  const stonework=reliefColour(stone?.tint??stone,'weatheredAshlar')
  loft(f,stonework,[[-.29,.016],[h-.135,.016],[h-.119,0],[h-.021,0],
    [h,.012],[h,lip-.022],[h-.014,lip],[water+.035,lip]].map(p=>ring(...p)),{range:185,smooth:false})
  const edge=ring(water+.035,lip)
  loft(f,reliefColour('#7f7960','weatheredAshlar'),[edge,ring(water-.018,lip+.008)],{range,smooth:false})
  loft(f,reliefColour(shade),[ring(water-.05,lip),ring(water,lip)],{range:185,smooth:false,caps:true})
  if(w>3)for(const k of sides){
    // Iron dogs joining the two stones across the top bed.
    f.box(0,h-.061,k*(d/2-.001),.008,.119,.006,iron)
    f.box(0,h-.002,k*(d/2-lip/2),.219,.012,.024,iron)
    for(const j of sides)f.cyl(.093*j,h+.005,k*(d/2-lip/2),.012,.012,.009,iron,8)
  }
  f.cyl(w/2-.014,.213,0,.057,.067,.024,iron,16,-Math.PI/2)
  f.cyl(w/2-.008,.213,0,.04,.04,.038,oak,12,-Math.PI/2)
}
