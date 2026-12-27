// Orchard's school, c.1905. W. H. St John Hope, Archaeological Journal
// 71 (1914), fig. 1 and pls I–XVI, seen from the floor, east on the left.
// Set out along the 26 m hall, west to east. Vertical fit from Potter,
// Monumentum 6 fig. 4 and Diliff's two interior views. Web camber and
// moulding depths are inferred between the measured deck and window heads.
import {Color} from 'three'
import {mobile} from '../core/device.js'
import {mouldings,patch,repeatRelief} from '../architecture/nearby.js'
import {samples,sweep} from '../architecture/geometry/surfaces.js'
import {vaultRib} from '../architecture/gothic/vaults.js'
import {divinityHead} from './divinityLightsArch.js'
import {lanterns,keys} from './divinityVaultCarving.js'

const sides=[-1,1],wall=4.75,pendant=2.5,span=2.39,half=2.6
const centre=(wall+pendant)/2,flank=(wall-pendant)/2
const web=new Color('#c2ac8e'),stone=new Color('#d4be98'),fillet=new Color('#e1cda8')
const crown=7.585,range=48

// The east-west ridge in each oblong ends *above* a transverse arch,
// leaving an open tympanum. Three pairs of cross vaults share the same
// formeret section. Keep their creases at the horizontal ridge ribs.
function bed(x,z){
  const v=Math.abs(z)
  const t=v<=pendant?v/pendant:Math.abs(v-centre)/flank
  const u=Math.min(1,Math.abs(x)/span)
  return [x,crown-1.27*(7.16-divinityHead(2.12*u*t)),z]
}
function middle(i,k){
  return (x,z)=>bed(i*x*span,k*z*pendant)
}
function outer(i,k,j){
  return (x,z)=>bed(i*x*span,k*(centre+j*z*flank))
}
function panel(f){
  const draw=patch(f,range),n=mobile?7:10
  const s=t=>Math.sin(t*Math.PI/2)
  for(const i of sides)for(const k of sides){
    for(const j of [-1,0,1]){
      const rows=samples(j?n-2:n,t=>{
        const z=k*(j?centre+j*flank*s(t):pendant*s(t))
        return [...samples(n,u=>bed(i*span*s(u),z)),bed(i*half,z)]
      })
      draw(web,rows)
    }
  }
}

// All members follow the web. Near a springing the first few centimetres
// turn very fast. Use closer stations there than at the crown.
function ribs(f){
  const draw=mouldings(f,26)
  // Small cusps cut back towards the web between two raised fillets.
  // Each root is on the underside of the lierne, the tip curls free.
  function cusp(point,from,to,hand){
    const a=point(...from),b=point(...to)
    const dx=b[0]-a[0],dz=b[2]-a[2],d=Math.hypot(dx,dz)
    const at=(u,v,h)=>[a[0]+u*dx-v*hand*dz/d,a[1]+u*(b[1]-a[1])-h,a[2]+u*dz+v*hand*dx/d]
    const root=at(.51,.011,.012),tip=at(.56,.124,.061)
    for(const k of sides){
      const end=at(.51+.29*k,.01,.016),knee=at(.51+.069*k,.075,.036)
      draw(stone,root,end,knee)
      draw(fillet,root,knee,tip)
    }
  }
  function rib(point,w,path,steps=1){
    const rail=[]
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[u,v]=path[i]
      const n=i===1?steps:1
      for(let t=0;t<n;t++){
        const a=steps>1&&i===1?(t/n)**2:t/n
        rail.push(point(x+(u-x)*a,z+(v-z)*a))
      }
    }
    rail.push(point(...path.at(-1)))
    if(!mobile&&w>.085)vaultRib(f,rail,stone,w,[0,1,0],range)
    else sweep(f,fillet,rail,[[-.5,.18],[-.30,-.49],[.30,-.49],[.5,.18]]
      .map(([x,y])=>[x*w,y*w]),{mitre:false,range})
  }
  const corner=[1,1],axis=[[0,0],[1,0]],n=mobile?6:9
  for(const k of sides){
    rib((x,z)=>bed(x,k*z),.143,[[0,0],[0,wall]])
    for(const z of [0,centre,-centre])rib((x,d)=>bed(k*x*half,d+z),z?.109:.14,axis)
    // The small rolls beside the broad transverse respond rise past
    // its haunch to meet the higher springing of each window.
    const head=samples(2*n+4,t=>{
      const [x,y,z]=bed(-span*Math.cos(Math.PI*t),k*wall)
      return [x,y-.127*Math.sin(Math.PI*t),z]
    })
    const jamb=[[-span,.10,k*wall],...head,[span,.10,k*wall]]
    sweep(f,stone,k>0?jamb:jamb.reverse(),[[-.17,.01],[-.15,-.051],[-.084,-.058],[-.069,-.1],
      [-.026,-.117],[.024,-.117],[.065,-.087],[.089,-.026],[.144,.008]],
      {up:[0,0,k],range})
    for(const i of sides){
      const p=middle(i,k)
      rib(p,.166,[corner,[0,0]],n)
      // Diagonal, two tiercerons and the short forks that converge
      // on the eight bosses round the central shield (Hope, pl. II).
      for(const turn of [false,true]){
        const q=turn?(x,z)=>p(z,x):p
        const leg=[.595,0],near=[.794,.49],fork=[.433,.174]
        rib(q,.145,[corner,leg],n)
        rib(q,.077,[leg,fork,[.264,.264]])
        rib(q,.067,[[.318,0],fork,[.616,.453],near])
        rib(q,.065,[[.603,.603],[.616,.453]])
        rib(q,.066,[[.805,0],[.867,.34],near])
        rib(q,.063,turn?[[.867,.34],[1,.44]]:[[.867,.34],[1,.44],[half/span,.44]])
        const hand=(turn?-1:1)*i*k
        cusp(q,leg,fork,hand)
        cusp(q,fork,[.616,.453],-hand)
        cusp(q,[.805,0],[.867,.34],hand)
      }
      rib(x=>bed(i*x*span,k*pendant),.163,[[1,0],[0,0]],n)
      for(const j of sides){
        const a=outer(i,k,j)
        // Split diagonals: the pairs arrive either side of the principal
        // key. The narrow interval disappears under its carved rim.
        rib(a,.14,[corner,[0,.125]],n)
        rib(a,.13,[corner,[.795,0]],n)
        rib(a,.129,[corner,[.582,.168]],n-1)
        rib(a,.073,[[0,.585],[.146,.253],[.254,0]])
        rib(a,.062,[[.254,0],[.425,.22],[.582,.168]])
        rib(a,.061,[[.425,.22],[.474,.54],[.34,.718],[0,.585]])
        rib(a,.061,[[.34,.718],[.44,1]])
        cusp(a,[.254,0],[.425,.22],i*j*k)
        cusp(a,[.34,.718],[0,.585],-i*j*k)
      }
    }
  }
}

// Follow the filleted roll down to the seat of the wall shaft. The
// haunch is a circle tangent to the flatter upper portion at z=3.48.
const shoulder=3.48
const soffit=z=>6.91-.16*z-.053*z*z
const join=Math.atan(.16+.106*shoulder)
const radius=(4.36-shoulder)/(1-Math.sin(join))
const spring=soffit(shoulder)-radius*Math.cos(join)
function transverse(f){
  const side=[
    ...samples(mobile?6:9,t=>[0,soffit(shoulder*t),shoulder*t]),
    ...samples(mobile?6:9,t=>{
      const a=join+t*(Math.PI/2-join)
      return [0,spring+radius*Math.cos(a),4.36+radius*(Math.sin(a)-1)]
    }).slice(1),
    [0,.08,4.36]
  ]
  const rail=[...side.slice(1).reverse().map(([x,y,z])=>[x,y,-z]),...side]
  const trace=mobile?[[.053,0],[.087,.066],[.18,.108],[.227,.151],[.239,.23],
    [.165,.324],[.165,.382],[.21,.418],[.21,.486],[.131,.493],[.131,.685]]:
    [[.053,0],[.083,.024],[.087,.066],[.142,.105],[.185,.113],
    [.228,.153],[.239,.215],[.218,.275],[.168,.317],[.165,.39],
    [.208,.418],[.21,.486],[.131,.493],[.131,.685]]
  const opposite=trace.slice().reverse().map(([x,y])=>[-x,y])
  sweep(f,stone,rail,[...opposite,...trace],{up:[0,0,-1],closed:true,range})
  for(const k of sides){
    // The ashlar bed returns around the projecting shaft.
    const foot=[[-.28,.38],[-.28,.113],[-.195,-.056],[-.09,-.112],
      [.09,-.112],[.195,-.056],[.28,.113],[.28,.38]]
    const base=[[.07,1],[.34,1],[.402,.85],[.43,.87],[.46,.82],[.49,.75]]
    const rows=base.map(([y,w])=>foot.map(([x,z])=>[w*x,y,k*(4.4+w*z)]))
    patch(f,range)(stone,rows)
    const arc=t=>bed(half,k*(centre+t*flank))
    const path=samples(mobile?12:16,t=>arc(Math.sin(Math.PI*(t-.5))))
    // Hollow over the low arch, with two narrow branching mullions.
    // There is light between them right through to the following bay.
    const rim=path.map(([,y,z])=>[0,y-.039,z])
    const profile=mobile?[[-.5,-.35],[0,-.55],[.5,-.35],[.5,.4],[-.5,.4]]:
      [[-.5,-.35],[-.29,-.55],[.29,-.55],[.5,-.35],[.5,.35],[0,.54],[-.5,.35]]
    const bar=(path,w)=>sweep(f,stone,path,profile.map(([d,h])=>[d*w,h*w]),
      {up:[1,0,0],closed:true,range})
    bar(rim,.153)
    for(const j of sides){
      const z=centre+j*.34,y=j<0?6.28:5.84
      const stem=[[0,y,k*z],[0,6.66,k*z]]
      const head=(end,h)=>samples(mobile?5:7,t=>{
        const a=t*Math.PI/2
        return [0,6.66+(h-6.66)*Math.sin(a)*(1-.33*Math.cos(a)),
          k*(z+(end-z)*(1-Math.cos(a)))]
      })
      bar([...stem,...head(centre,7.22).slice(1)],.116)
      bar(head(centre+j*.82,arc(.82/flank)[1]-.025),.119)
    }
  }
}

export function divinityVault(f){
  const bays=[-2,-1,0,1,2].map(i=>({x:2*half*i}))
  repeatRelief(f,bays,g=>{panel(g);ribs(g)})
  repeatRelief(f,[...bays.map(({x})=>({x:x-half})),{x:13}],transverse)
  const drops=[]
  for(const {x} of bays)for(const i of sides)for(const k of sides)
    drops.push({x:x+i*span,z:k*pendant,yaw:-i*Math.PI/2})
  lanterns(f,drops)
  keys(f,bays,middle,outer)
}
