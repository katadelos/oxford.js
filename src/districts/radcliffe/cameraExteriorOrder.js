import {mobile} from '../../core/device.js'
import {reliefColour} from '../../architecture/materials.js'
import {loft,revolve,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {mouldings,patch,repeatRelief} from '../../architecture/nearby.js'
import {ash,colour,lead,lip,soffit,stone} from './cameraExteriorStone.js'

// Gibbs, Bibliotheca Radcliviana IV, VI, X and XXI A. In VI the modillions
// line up with the shafts. Nine pitches across the window, three across
// the pair, seven across the niche, three across the next pair. Check
// Mols, Georgian Group Journal XXVII fig. 6, and the south face, August
// 2018 (jq7IISveE7Z2HMlbx9R5ow). The bases stand proud of the round wall.
const pi=Math.PI,pitch=pi/88,axis=14.005,sky=6400
const bed=7.794,soffitY=16.85,r=(soffitY-bed)/20
const sides=[-1,1]
const light=colour(lip),bath=colour(stone),body=colour(ash),under=colour(soffit)
const cream=colour('#dec395')
const polar=(a,d,y)=>[d*Math.sin(a),y,d*Math.cos(a)]
const station=(yaw,d)=>({x:d*Math.sin(yaw),z:d*Math.cos(yaw),yaw})

function square(f,c,profile){
  loft(f,c,profile.map(([y,w])=>[[-w,y,w],[w,y,w],[w,y,-w],[-w,y,-w]]),
    {caps:true,smooth:false,range:sky})
}

// A plain, diminishing shaft. The bottom third holds its diameter. Follow
// the horizontal beds in Sullivan's north view (Bluffton, whole2det).
function shaft(f,far){
  const arc={steps:far?8:mobile?12:18,start:-2.33,angle:4.66,range:sky}
  square(f,cream,[[bed,.602],[7.941,.602],[7.956,.585]])
  if(far){
    revolve(f,bath,[[7.956,.56],[bed+r,r],[10.65,r],[15.72,.378],[16.7,.57],[soffitY,.63]],arc)
    return
  }
  // Two tori separated by the sunk scotia. Split the fillets, keeping
  // soft normals round the rolls and the neck of the shaft.
  revolve(f,bath,[[7.956,.554],[8.007,.586],[8.055,.531],
    [8.055,.511],[8.074,.511],[8.095,.475],[8.134,.467],[8.157,.499],
    [8.175,.499],[8.207,.523],[8.234,.504],[8.237,.472],[bed+r,r]],
    {...arc,creases:[2,3,4,7,8,10,11]})
  const drums=[[bed+r,r],[8.81,r],[10.12,r],[11.36,.45],[11.98,.445],[12.58,.439],
    [13.86,.42],[15.13,.394],[15.69,.378]]
  // Keep the measured bed heights. The small weathered arris is estimated.
  for(let i=1;i<drums.length;i++){
    const [y,a]=drums[i-1],[h,b]=drums[i],last=i===drums.length-1
    const profile=[[i===1?y:y+.004,a],[last?h:h-.004,b]]
    if(i>1)profile.unshift([y,a-.004])
    if(!last)profile.push([h,b-.004])
    revolve(f,i%2?cream:bath,profile,{...arc,creases:profile.slice(2).map((_,j)=>j+1)})
  }
  revolve(f,bath,[[15.69,.378],[15.719,.392],[15.727,.41],[15.758,.422],[15.79,.416],
    [15.806,.385],[15.821,.385],[15.821,.366]],{...arc,creases:[1,5,6]})
  revolve(f,under,[[15.821,.366],[16.12,.385],[16.455,.441],[16.64,.469],[16.725,.45]],arc)
}

// The two ranks are half a leaf out of phase. A folded blade has a stout
// central rib, two cuts down each edge and a hooked tip, seen from below.
function acanthus(f){
  const skin=patch(f,90)
  for(const upper of [false,true]){
    const blade=upper?
      [[16.012,.046,.371],[16.184,.116,.418],[16.204,.086,.424],[16.33,.166,.442],
        [16.352,.11,.452],[16.441,.145,.502],[16.467,.086,.577],[16.391,.054,.613]]:
      [[15.822,.042,.359],[15.94,.106,.389],[15.96,.079,.392],[16.048,.135,.407],
        [16.072,.089,.409],[16.146,.118,.438],[16.167,.073,.498],[16.093,.045,.53]]
    for(let i=-2;i<=(upper?3:2);i++){
      const a=(i-(upper?.5:0))*pi/4,s=Math.sin(a),c=Math.cos(a)
      const rows=blade.map(([y,w,d],j)=>(mobile?[-1,0,1]:[-1,-.28,0,.28,1]).map(k=>{
        const u=k*w,v=d+(k===0?.034:Math.abs(k)===1?.009:-.013)
        return [s*v+c*u,y+Math.abs(k)*w*(j>5?-.21:.21),c*v-s*u]
      }))
      skin(upper?bath:cream,rows)
      // Turn back into the bell under the overhang.
      skin(under,rows.slice(4).map((row,j)=>{
        const [x,y,z]=row[(row.length-1)/2]
        return [row.at(-1),[x-.052*s,y-(j===3?0:.036),z-.052*c],row[0]]
      }))
    }
  }
}

function capital(f){
  // The abacus is hollowed along the three exposed sides. The corner
  // scrolls spread on the diagonals, the two inner helices meet face on.
  const rim=(y,w)=>{
    const points=[]
    for(const k of [-1,0,1]){
      const a=k*pi/2,s=Math.sin(a),c=Math.cos(a)
      for(let j=-1;j<=(k===1?1:2);j++){
        const u=j*w/2,v=w*(.795+.205*j*j/4)
        points.push([u*c+v*s,y,v*c-u*s])
      }
    }
    return points
  }
  loft(f,bath,[rim(16.708,.566),rim(16.756,.607),rim(16.789,.582),rim(16.806,.623),rim(soffitY,.623)],
    {smooth:false,caps:true,range:sky})
  acanthus(f)
  for(const d of sides){
    const curl=(outer,side)=>{
      const w=outer?.127:.075
      const point=(x,y)=>{
        if(!outer)return [x*d,y,.478]
        return side?[d*(.313+x*.47),y,x]:[d*x,y,.313+x*.47]
      }
      const stem=outer?[point(.148,16.238),point(.364,16.545)]:
        [[d*.266,16.372,.316],point(.216,16.579)]
      const spiral=samples(mobile?10:15,t=>{
        const a=t*2.56*pi-.58,k=w*(1-.87*t)
        return point((outer?.51:.091)+(outer?1:-1)*k*Math.sin(a),(outer?16.597:16.622)+k*Math.cos(a))
      })
      sweep(f,light,[...stem,...spiral],[[-.56*w,-.25*w],[0,.42*w],[.56*w,-.25*w]],
        {closed:true,range:90,mitre:false,up:side?[1,0,0]:[0,0,1],scale:t=>1-.53*t})
    }
    curl(true,false);curl(true,true);curl(false,false)
  }
  // Flower over the central helices, set into the recessed lip.
  const petals=samples(10,(t,i)=>{
    const a=t*2*pi,k=i%2?.05:.092
    return [Math.sin(a)*k,16.758+Math.cos(a)*k,.445]
  },true)
  const head=mouldings(f,90)
  for(let i=0;i<10;i++)head(bath,petals[i],petals[(i+1)%10],[0,16.758,.579])
}

// Taunt POX0110019 (1901) and Hall POX0119058 show the paired vases.
// The other Taunt print POX0110237, also catalogued 1901, has bare dies.
function pedestal(f,far){
  if(far){
    square(f,body,[[18.827,.445],[20.82,.445]])
    revolve(f,bath,[[20.82,.215],[21.151,.12],[21.51,.335],[21.724,.304],
      [21.818,.135],[21.938,.18],[22.1,.011]],{steps:7,range:sky})
    return
  }
  square(f,body,[[18.827,.445],[19.524,.445],[19.547,.415],[19.72,.415],
    [19.756,.431],[19.813,.431],[19.84,.391],[20.613,.391]])
  square(f,bath,[[20.613,.398],[20.684,.452],[20.738,.49],[20.797,.49],[20.82,.442]])
  square(f,cream,[[20.82,.367],[20.942,.367],[20.968,.235]])
  revolve(f,bath,[[20.968,.226],[21.011,.226],[21.127,.108],[21.197,.149],
    [21.29,.208],[21.449,.319],[21.555,.343],[21.654,.322],[21.757,.166],
    [21.853,.121],[21.87,.185],[21.908,.185],[21.977,.135],[22.014,.048],
    [22.062,.057],[22.093,.019]],
    {steps:mobile?8:12,creases:[1,2,3,8,9,10,11,13],caps:true,range:sky})
}

// Plate VI shows seven turned balusters over the niches and ten over
// the lights. The returns beside and between the dies are solid.
function baluster(f,far){
  const slab=far?[[19.788,.104],[20.08,.094],[20.42,.062],[20.597,.101]]:
    [[19.788,.103],[19.865,.103],[19.934,.066],[20.064,.112],
      [20.349,.048],[20.372,.079],[20.433,.065],[20.477,.103],[20.597,.103]]
  revolve(f,bath,slab,{steps:far?5:mobile?6:8,creases:far?[]:[1,2,4,5,7]})
}

// XXI A. The lower and upper scrolls of each modillion are different
// sizes. The long S between them scoops away from the corona.
function modillion(f){
  const flank=[[14.625,18.344],[14.636,18.282],[14.675,18.247],[14.727,18.239],
    [14.789,18.256],[14.855,18.3],[14.907,18.314],[14.934,18.294],[14.991,18.307],
    [14.997,18.354],[14.97,18.397],[14.631,18.397]]
  loft(f,cream,sides.map(d=>flank.map(([z,y])=>[d*.081,y,z])),
    {range:90,smooth:false,caps:true})
  const leaf=patch(f,90)
  leaf(bath,flank.slice(0,9).map(([z,y],j)=>{
    const w=j%2?.068:.047
    return [[-w,y+.016,z],[0,y-.029,z],[w,y+.016,z]]
  }))
  if(!mobile)for(const d of sides){
    for(const [y,z,k] of [[18.315,14.698,.053],[18.341,14.955,.031]]){
      leaf(bath,samples(7,t=>{
        const a=2.5*pi*t
        return [0,.014].map(b=>[d*(.09-b),y+((1-.85*t)*k+b)*Math.cos(a),z+((1-.85*t)*k+b)*Math.sin(a)])
      }))
    }
  }
  // Catte Street, August 2024 (r9LWSl_mgqmSoa2LTF1S6Q). The face
  // beneath the blocks carries egg and dart. The flower sits back in
  // the intervening soffit. Finer repeats estimated from that oblique.
  const draw=mouldings(f,90)
  const flower=samples(10,(t,i)=>{
    const a=t*2*pi,k=i%2?.063:.116
    return [.264+k*Math.sin(a),18.39,14.828+k*Math.cos(a)]
  },true)
  for(let i=0;i<10;i++)draw(cream,flower[i],flower[(i+1)%10],[.264,18.328,14.828])
  const bands=mobile?[[18.037,14.526,4]]:
    [[16.947,14.373,5],[17.158,14.414,4],[18.037,14.526,4]]
  for(const [y,z,n] of bands){
    const w=pitch*z/(2*n)
    for(let i=0;i<n;i++){
      const u=(2*i-n+1)*w
      const root=[u,y,z-.015],l=[u-w*.71,y+.072,z-.015],top=[u,y+.086,z+.005]
      const face=[u,y+.054,z+.042],right=[u+w*.71,y+.072,z-.015]
      draw(bath,root,l,face)
      draw(cream,root,face,right)
      draw(light,l,top,right,face)
      draw(cream,[u+w,y,z-.015],right,[u+w,y+.079,z+.023])
    }
  }
}

function cornice(f,far){
  const arc={start:-6*pitch,angle:pi/4,steps:far?6:mobile?11:22,range:sky}
  function turn(c,section){
    revolve(f,c,section,{...arc,creases:section.slice(2).map((_,i)=>i+1)})
  }
  // A thin horizontal lip behind the necks returns over each niche.
  turn(cream,[[15.63,13.73],[15.674,13.825],[15.71,13.825],[15.71,13.73]])
  turn(under,[[soffitY,13.08],[soffitY,14.373]])
  if(far){
    turn(cream,[[soffitY,14.373],[17.311,14.5],[17.311,14.36],[17.928,14.36],
      [18.267,14.64],[18.387,15.063],[18.728,15.24]])
  }else{
    turn(bath,[[soffitY,14.373],[16.947,14.373]])
    turn(under,[[16.947,14.373],[17.033,14.373],[17.038,14.414]])
    turn(bath,[[17.038,14.414],[17.158,14.414]])
    turn(under,[[17.158,14.414],[17.245,14.414]])
    turn(bath,[[17.245,14.414],[17.26,14.449],[17.307,14.46],[17.345,14.513],[17.397,14.513]])
    turn(cream,[[17.397,14.513],[17.397,14.365],[17.935,14.365]])
    turn(bath,[[17.935,14.365],[17.948,14.399],[17.981,14.415],[18.003,14.455],
      [18.034,14.455],[18.034,14.526]])
    turn(under,[[18.034,14.526],[18.126,14.526]])
    turn(bath,[[18.126,14.526],[18.126,14.554],
      [18.153,14.554],[18.172,14.61],[18.212,14.634],[18.245,14.64],[18.387,14.64]])
    turn(under,[[18.387,14.64],[18.387,15.063]])
    turn(light,[[18.387,15.063],[18.515,15.063],[18.515,15.083],[18.542,15.121],
      [18.58,15.121],[18.599,15.16],[18.67,15.201],[18.681,15.24],[18.728,15.24]])
  }
  // The apron runs up under the buttresses. The stone curb is continuous
  // down to the slope, including the empty spaces behind the pedestals.
  turn(colour(lead),[[18.728,15.24],[18.772,15.24],[19.974,8.12]])
  turn(body,[[18.854,14.282],[19.525,14.282],[19.525,14.236],[19.715,14.236],
    [19.734,14.269],[19.788,14.269],[19.788,13.742],[18.97,13.742]])
  turn(cream,[[20.595,13.818],[20.595,14.192],[20.654,14.243],[20.71,14.243],
    [20.753,14.185],[20.753,13.818],[20.595,13.818]])
  for(const [centre,half] of [[0,4.5],[11,3.5]]){
    for(const side of sides){
      const end=(centre+side*half)*pitch
      const start=end-side*(centre?.049:.053)
      const section=[[19.762,14.171],[20.643,14.171],[20.643,13.822],
        [19.762,13.822],[19.762,14.171]]
      const rows=[start,end].map(a=>section.map(([y,d])=>polar(a,d,y)))
      loft(f,cream,rows,{smooth:false,caps:true,closed:false,range:sky})
    }
  }
  for(const k of [-6,6])revolve(f,body,[[19.753,14.173],[20.625,14.173],[20.625,13.84],[19.753,13.84]],
    {start:(k-1.5)*pitch,angle:3*pitch,steps:2,creases:[1,2],range:sky})
}

// Gibbs VI and POX0119058. The garlands hang against the wall above
// the niches only. Their bow ends turn down outside the bunch of leaves.
function nicheDetails(f){
  // Lead rolls run down the fall between the drum and the rail.
  for(let i=-5;i<=5;i++){
    const a=i*2*pitch
    const roll=(d,y)=>[d*Math.sin(a),y,d*Math.cos(a)-13.78]
    sweep(f,reliefColour('#90989b','lead'),[roll(8.22,19.922),roll(8.58,19.896),roll(13.86,19.002)],
      [[-.024,0],[0,.039],[.024,0]],{range:90})
  }
  const relief=patch(f,90)
  const garland=x=>[x,16.137+.412*x*x,.116-.046*x*x]
  sweep(f,under,samples(12,t=>garland((t-.5)*1.62)),
    [[0,-.129],[.088,-.023],[.069,.071],[-.08,.104],[-.175,.032],[-.175,-.083]],
    {closed:true,range:90,scale:t=>1-.27*Math.abs(t*2-1)})
  for(let i=-5;i<=5;i++){
    const [x,y,z]=garland(i*.115)
    for(const d of sides){
      const s=Math.sign(i),u=x-.058*s
      relief(i%2?cream:bath,[
        [[x+.034,y,z+.051],[x,y,z+.098],[x-.034,y,z+.051]],
        [[u+.079,y+.093*d,z+.09],[u,y+.097*d,z+.138],[u-.079,y+.093*d,z+.09]],
        [[u+.015,y+.17*d,z+.081],[u,y+.187*d,z+.086],[u-.015,y+.17*d,z+.081]]
      ])
    }
  }
  for(const [u,v,k] of [[0,16.087,.115],[.126,16.172,.084],[-.126,16.172,.084],
    [.427,16.212,.091],[-.427,16.212,.091],[0,15.958,.069]]){
    const rows=[[-.9,.3],[-.53,.88],[.36,1],[.9,.44],[1,.09]]
    revolve(f,cream,rows.map(([h,r])=>[v+k*h,r*k]),{x:u,z:.232,range:90,steps:6,caps:true})
  }
  for(const d of sides){
    const tie=[[.798,16.316],[.653,16.548],[.731,16.621],[.802,16.532],
      [.813,16.425],[.934,16.546],[.97,16.467],[.908,16.429],[.768,16.395],
      [.84,16.252],[.758,16.155],[.845,16.069],[.805,15.985]]
    sweep(f,bath,tie.map(([u,y],j)=>[u*d,y,j===8?.241:.16]),
      [[-.042,-.14],[.053,-.163],[.047,.021],[0,.062],[-.046,.021]],
      {up:[0,0,1],range:90,closed:true,caps:true})
  }
}

export function* cameraOrder(m){
  const axes=[],posts=[],ornament=[],bays=[],niches=[]
  for(let i=0;i<8;i++){
    const a=i*pi/4
    bays.push({yaw:a})
    niches.push(station(a+pi/8,13.78))
    for(const d of sides){
      axes.push(station(a+d*4.5*pitch,axis),station(a+pi/8+d*3.5*pitch,axis))
    }
    for(const j of [0,1]){
      const n=j?7:10
      for(let k=0;k<n;k++)posts.push(station(a+j*pi/8+(k-(n-1)/2)*.301/axis,axis))
    }
    for(let j=-6;j<16;j++)ornament.push({yaw:a+(j+.5)*pitch})
  }
  repeatRelief(m,axes,f=>{shaft(f,false);capital(f);pedestal(f,false)},f=>{shaft(f,true);pedestal(f,true)})
  yield
  repeatRelief(m,bays,f=>cornice(f,false),f=>cornice(f,true))
  repeatRelief(m,posts,f=>baluster(f,false),f=>baluster(f,true))
  repeatRelief(m,ornament,modillion)
  repeatRelief(m,niches,nicheDetails)
}
