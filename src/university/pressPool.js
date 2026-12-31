import {placed} from '../core/placement.js'
import {reliefColour,material} from '../architecture/materials.js'
import {cap,revolve,samples} from '../architecture/geometry/surfaces.js'
import {mouldings,patch} from '../architecture/nearby.js'
import {random} from '../landscape/v2/random.js'
import {ivy} from '../landscape/shoots.js'
import {pressPool} from './pressPlan.js'

const {PI,sin,cos}=Math,tau=2*PI
const iron=material('iron','#3c3931'),strap=material('iron','#4b4639')
const paint=material('wood','#50523d'),soil=material('render','#433829')
const buff=material('weatheredAshlar','#c4b597'),pale=material('ashlar','#d6c8a9')

// Minn POX0109506, water right across the view, joints in a shallow
// coping, a dark line at the water. The OS fountain dot is consistent
// with a low nozzle. Its fittings and the submerged course are inferred.
export function pool(datum){
  const {x,r,level}=pressPool
  const f=placed(datum,x,0,0,level-datum.datum)
  const wall=reliefColour('#887964','weatheredAshlar')
  revolve(f,wall,[[-.68,r+.393],[.043,r+.393],[.043,r],[-.68,r]],{steps:144,creases:[1,2]})
  revolve(f,reliefColour('#525548','rubble'),[[-.126,r-.003],[.018,r-.003],[.033,r]],
    {steps:144})
  const draw=mouldings(f,380),n=48,step=tau/n
  for(let i=0;i<n;i++){
    const stone=reliefColour(buff).multiplyScalar([.97,1.015,.95,1,.91,1.04,.99][i%7])
    // True radial joints. Keep a 6 mm arris and a 4 mm quirk
    // sheltered behind the outer lip.
    const course=revolve(f,stone,[[.044,r-.018],[.044,r+.405],[.053,r+.414],
      [.063,r+.414],[.063,r+.431],[.155,r+.431],[.163,r+.423],
      [.177,r+.319],[.177,r-.023],[.171,r-.029],[.055,r-.029],[.044,r-.018]],
      {start:i*step+.00055,angle:step-.0011,steps:4,creases:[1,2,3,4,5,6,7,8,9,10],range:380})
    for(const j of [0,4])cap(draw,stone,course.slice(1).map(row=>row[j]))
    const a=(i+.5)*step
    f.obstacle((r+.21)*sin(a),(r+.21)*cos(a),2*(r+.43)*Math.tan(step/2),.437,a)
  }
  const brass=reliefColour('#706847','brass')
  revolve(f,reliefColour(iron),[[-.32,.171],[.019,.171],[.024,.157],[.024,.119],
    [.053,.119],[.065,.071],[.094,.066]],{steps:20,creases:[1,3,4,5]})
  revolve(f,brass,[[.078,.072],[.092,.072],[.102,.053],[.125,.039],[.127,.022],[.092,.022]],
    {steps:20,creases:[1,3,4]})
  for(let i=0;i<6;i++)f.cyl(.142*sin(i*PI/3),.03,.142*cos(i*PI/3),.013,.013,.012,iron,6)
  // A low mat has grown across the coping on the photographer's side.
  // Follow the inner side over the lip but stop short of the waterline.
  for(let i=32;i<=43;i++){
    const a=(i+.5)*step,frame=placed(f,(r+.202)*sin(a),(r+.202)*cos(a),a,0)
    const runners=[[0,.015,.207,.572,.177],[.094,.185,.161,.464,.098]]
    if(i%5!==2)runners.push([-.16,.187,.063,.358,.121])
    if(i%4<2)runners.push([.11,.202,-.071,.32,.087],[-.06,.204,-.248,.27,.042])
    ivy(frame,runners)
  }
}

// The middle plant in Minn POX0109490 stands higher, in a square tub
// with a pale foot. Its neighbours have tapering sides and wide rims.
function container(f,tub){
  const h=tub?.558:.392
  if(tub){
    f.box(0,.032,0,.516,.066,.516,buff)
    f.box(0,.081,0,.478,.037,.478,pale)
    for(let i=0;i<4;i++){
      const side=placed(f,0,0,i*PI/2,0)
      for(let j=-2;j<=2;j++)
        side.box(j*.088,.319,.229,.085,.436,.022,paint)
      for(const y of [.14,.492]){
        side.box(0,y,.243,.494,.033,.009,strap)
        for(const x of [-.195,-.088,.088,.195])
          side.cyl(x,y,.251,.006,.008,.009,iron,8,0,PI/2)
      }
      side.box(0,.536,.239,.524,.038,.046,paint)
    }
    f.box(0,.506,0,.438,.028,.438,soil)
  }else{
    const clay=reliefColour('#91553b','tile')
    revolve(f,clay,[[-.023,.139],[.018,.153],[.032,.153],[.038,.146],
      [.302,.205],[.307,.217],[.368,.225],[.382,.222],[.388,.214],
      [.388,.193],[.382,.191],[.293,.182]],{steps:32,creases:[2,3,4,5,8,9],range:185})
    f.cyl(0,.332,0,.19,.19,.025,soil,32)
  }
  const d=tub?.506:.38
  f.obstacle(0,0,d,d)
  return h-.046
}

// Interpret the streaked, arching leaves as variegated agaves. The
// youngest blades stay folded around the bud. A channel down the face
// opens wider with age and the cream margins turn down into a spine.
export function agave(f,size,seed,tub=false){
  const y=container(f,tub),sample=random(seed)
  const leaf=patch(f,95),draw=mouldings(f,48)
  const margin=reliefColour('#d9d094'),tip=reliefColour('#69472e')
  for(let j=0;j<24;j++){
    const age=(j+.5)/24,a=j*2.4+sample()*.31,twist=sample()-.5
    const w=size*(.056+.039*sin(PI*age)),reach=size*(.048+.654*age**1.16)
    const rise=size*(.42+.51*sin(PI*(.91*age+.065))-.22*age)
    const green=reliefColour(age<.24?'#91a25f':'#557867').multiplyScalar(.78+.36*sample())
    function blade(t,u){
      const side=a+twist*t*t*.32,out=.066*age+reach*t**1.32
      const width=w*(.479+.65*sin(PI*t))*(1-t**5),sign=u*width
      const fold=(.27+.45*(1-age))*width*u*u
      const r=out+fold*(1-.84*age),h=rise*t-size*age**2*t**3*.586
      return [r*sin(side)+sign*cos(side),y+h+fold*age+.39*sign*twist*t,r*cos(side)-sign*sin(side)]
    }
    for(const k of [-1,1]){
      leaf(green,samples(13,t=>[0,.28,.86].map(u=>blade(t,k*u))))
      leaf(margin,samples(13,t=>[.86,1].map(u=>blade(t,k*u))))
      for(let i=2;i<=11;i++){
        const t=i*.073
        draw(tip,blade(t,k),blade(t+.014,1.067*k),blade(t+.026,k))
      }
    }
    const [x,h,z]=blade(1,0)
    draw(tip,blade(.973,-.66),[x+.019*sin(a),h+.018*(1-age*2),z+.019*cos(a)],blade(.973,.66))
  }
}

// A flared vase on a small die appears at a turn of the walk on
// the 1921 plate. Its presence as early as 1900 is uncertain.
export function urn(f){
  f.box(0,.044,0,.423,.136,.423,buff)
  f.box(0,.303,0,.344,.388,.344,buff)
  f.box(0,.518,0,.404,.046,.404,pale)
  const stone=reliefColour(buff)
  revolve(f,stone,[[.541,.136],[.558,.141],[.586,.126],[.603,.083],[.644,.068],
    [.68,.074],[.713,.128],[.746,.193],[.797,.225],[.888,.242],[.94,.276],
    [.949,.294],[.97,.295],[.981,.28],[.982,.249],[.942,.231],[.837,.196],[.786,.009]],
    {steps:48,creases:[1,3,6,10,11,13,14]})
  f.cyl(0,.901,0,.222,.222,.031,soil,32)
  f.obstacle(0,0,.43,.43)
}
