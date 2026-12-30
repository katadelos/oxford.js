import {placed,retain} from '../core/placement.js'
import {costs} from '../core/inspection.js'
import {ivy} from '../landscape/shoots.js'
import {face,pi,sides,gradedSill,groundLevel} from '../architecture/range.js'
import {streetRange} from '../architecture/stoneRange.js'
import {material,reliefColour} from '../architecture/materials.js'
import {mouldings} from '../architecture/nearby.js'
import {archPath,section} from '../architecture/profiles.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {glassFaces,openingContour} from '../architecture/masonry/deepOpening.js'
import {cantedPlan,projection} from '../architecture/masonry/facetedBay.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {cubicPath} from '../architecture/geometry/curves.js'
import {loft,revolve,samples,sweep} from '../architecture/geometry/surfaces.js'
import {perimeter} from '../architecture/geometry/perimeter.js'
import {gothicOrder,battlement} from '../architecture/gothic/orders.js'
import {cuspedHead} from '../architecture/gothic/traceryLayout.js'
import {vault} from '../architecture/gothic/vaults.js'
import {diamondQuarries} from '../architecture/craft/leaded.js'
import {stairs} from '../architecture/circulation/stairs.js'
import {rosette,consoleBracket} from '../architecture/ornament/relief.js'
import {drapedStatue} from '../architecture/ornament/figureRelief.js'
import {crown,headwear} from '../architecture/ornament/heraldry.js'
import {entablature,pediment} from '../architecture/classical/portico.js'
import {columnRow} from '../architecture/classical/completeOrder.js'
import {panel} from '../architecture/craft/oak.js'
import {stagedTower} from '../architecture/roofs/tower.js'
import {roofPlanes,roofWing,subtractPlan} from '../architecture/roofs/roofPlanes.js'
import {downpipe,flashing} from '../architecture/roofs/rainwater.js'
import {spec,wall,stone,ash,pale,buff,iron} from './pembrokeFabric.js'

const dress=reliefColour(ash,'ashlar'),edge=reliefColour(pale,'ashlar'),shadow=reliefColour(buff,'ashlar')
const metal=reliefColour(iron,'iron'),softLead=reliefColour('#716f69','lead')
const slate=material('slate','#626269')
const drip=profile(-.032,-.166,.0006).projection(.171).drip(.024,.009)
  .projection(.032).fillet(.054).projection(-.004).fillet(.007).projection(.004)
  .fillet(.026).weather(.185,.079).points
const headStrip=[[-.014,-.032],[-.014,.014],[.023,.069],[.045,.069],
  [.054,.063],[.058,.063],[.075,.091],[.113,.091],[.167,.024],[.167,-.022]]

function sill(f,x,y,width){
  const w=width/2
  course(f,edge,[[x-w,y,-.09],[x-w,y,0],[x+w,y,0],[x+w,y,-.09]],drip)
}

function surround(f,path,shape,c=dress){
  const draw=mouldings(f,640)
  section(path,shape,(...points)=>draw(c,...points))
}

// Three sizes of a common stone frame. Only the high table light has
// three registers. Keep the quarries, putty and iron behind the rebate.
function squareLights(f,id,x,sillY,w,h,cols,rows=1,cusp=false){
  if(costs)f=costs.part(f,id)
  f.opening({id,x,y:sillY+h/2,width:w,height:h,kind:'square',lights:cols,bars:rows-1},()=>{
    const g=placed(f,x,0,0,sillY)
    const r=w/2,bar=cols>2?.133:.106,rim=.136
    const dx=(w-2*rim+bar)/cols,dy=(h-2*rim+bar)/rows,half=(dx-bar)/2
    const outline=[[-r,0],[-r,h],[r,h],[r,0]],routes=[]
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const u=(i+.5-cols/2)*dx,a=u-half,b=u+half,y=rim+j*dy,top=y+dy-bar
      const head=cusp&&j===rows-1?cuspedHead(u,top-.32,half,.32,3):[[a,top],[b,top]]
      routes.push([[a,y],...head,[b,y]])
    }
    const trace=stoneTrace(mouldings(g,950)),glaze=stoneTrace(glassFaces(g,951))
    trace.plane(dress,.021,outline,routes)
    trace.bevel(shadow,outline,.021,outline,-.026)
    for(const path of routes){
      const bevel=insetContour(path,.033),rebate=insetContour(bevel,.011)
      trace.bevel(edge,path,.021,bevel,-.045)
      trace.bevel(dress,bevel,-.045,bevel,-.115)
      trace.bevel(shadow,bevel,-.115,rebate,-.115)
      trace.bevel(metal,rebate,-.115,rebate,-.131)
      const putty=insetContour(rebate,.006)
      trace.bevel(softLead,rebate,-.125,putty,-.134)
      glaze.plane(reliefColour('#414c50'),-.135,rebate)
      diamondQuarries(g,putty,{z:-.132,pitch:.191,gauge:.009})
      const [[a,b],[,t]]=putty
      const u=putty.at(-1)[0]
      const n=Math.ceil((t-b)/.57)
      for(let i=1;i<n;i++){
        const v=b+(t-b)*i/n
        g.box((a+u)/2,v,-.113,u-a+.01,.021,.024,iron)
        for(const k of sides)g.box((a+u)/2+k*(u-a)*.27,v,-.114,.009,.034,.039,iron)
      }
    }
    surround(g,outline,headStrip)
  })
  if(rows!==3)sill(f,x,sillY,w+.156)
}

// The west elevation on p.15 of Walters & Cohen's Dining Hall DAS
// gives the cuts even where the ivy in Taunt POX0095680 conceals them.
// Half profiles in drawing units. Each little shoulder turns back in
// before the next lobe. The same head comes down under the transom.
const scale=3.01/224,topY=96,footY=473
const halfHead=cubicPath([-112,173],[
  [[-112,149],[-99,130],[-69,117]],
  [[-47,107],[-23,101],[0,topY]]
],.08)
const halfFoil=cubicPath([-22.4,35],[
  [[-22.4,30],[-19.5,27.5],[-15,27.5]],
  [[-21.3,19],[-15.9,12.2],[-8.4,15.7]],
  [[-12.1,7.7],[-6.2,2.2],[0,0]]
],.085)
const pendant=cubicPath([0,0],[
  [[-5,0],[-6.7,5],[-4.7,10]],
  [[-14,6.4],[-19,20],[-7.2,20]],
  [[-8.2,26],[-2.7,31],[0,37]]
],.072)
const mirror=half=>[...half,...half.slice(0,-1).reverse().map(([u,v])=>[-u,v])]
const metres=path=>path.map(([u,v])=>[u*scale,(footY-v)*scale])

function greatWindow(g){
  const draw=mouldings(g,1120),trace=stoneTrace(draw),glass=stoneTrace(glassFaces(g,1121))
  const outline=metres([[-112,footY],...mirror(halfHead),[112,footY]])
  const holes=[],heads=[]
  for(const x of [-81,-27,27,81]){
    for(const [head,bottom] of [[145,300],[316,465]]){
      const crown=mirror(halfFoil).map(([u,v])=>[x+u,head+v])
      const light=metres([[x-22.4,bottom],...crown,[x+22.4,bottom]])
      holes.push(light)
      heads.push(light)
      // Each roll springs from the same moulded mullion and
      // intersects the opposite branch at the crown of its own light.
      const rib=cubicPath([-25,36],[[[-25,20],[-16,2],[0,-5]]],.087)
      const path=[[-25,bottom+4],...mirror(rib).map(([a,b])=>[a,head+b]),[25,bottom+4]]
      surround(g,metres(path.map(([a,b])=>[x+a,b])),
        [[-.017,-.015],[-.017,.003],[-.011,.012],[0,.016],[.011,.012],[.017,.003],[.017,-.015]])
    }
    for(const k of sides)holes.push(metres([[x+k*14,314],[x+k*22,314],[x+k*22,322]]))
  }
  // One full size and two smaller pendant lights. Leave a sliver of
  // daylight in each spandrel between the central kite and the arch.
  for(const x of [-54,0,54]){
    const s=x?.608:1,y=x?130:113
    holes.push(metres(mirror(pendant).slice(1).map(([u,v])=>[x+u*s,y+v*s])))
  }
  for(const k of sides)holes.push(metres([[k*21,119],[k*31,122],[k*24,126]]))
  trace.plane(dress,-.014,outline,holes)
  for(const k of sides){
    const cheek=outline.slice(1,-1).filter(([u])=>k*u>=0)
    trace.plane(shadow,0,[...cheek,[k*112*scale,(footY-topY)*scale]])
  }
  for(const path of holes){
    const tall=heads.includes(path)
    // The spandrel cut runs to a point. Its back is a smaller
    // drawing of the foil, so both arrises converge on the same tip.
    const inset=width=>{
      if(tall)return insetContour(path,width)
      const bounds=path.map(p=>p[0]),ys=path.map(p=>p[1])
      const l=Math.min(...bounds),r=Math.max(...bounds),u=(l+r)/2
      const t=Math.max(...ys),b=Math.min(...ys),v=t-(t-b)*.407
      return path.map(([x,y])=>[x+(u-x)*width*2/(r-l),y+(v-y)*width*2/(t-b)])
    }
    const throat=inset(tall?.026:.012),seat=inset(tall?.035:.018)
    trace.bevel(edge,path,-.014,throat,-.087)
    trace.bevel(dress,throat,-.087,throat,-.185)
    trace.bevel(softLead,throat,-.185,seat,-.197)
    glass.plane(reliefColour(tall?'#50575a':'#656055'),-.197,seat)
    if(!tall)continue
    diamondQuarries(g,seat,{z:-.193,pitch:.197,gauge:.009,range:185})
    const [[a,y],[,spring]]=seat,b=seat.at(-1)[0]
    for(let i=1;i<=2;i++){
      const h=y+(spring-y)*i/3
      const bar=[[a,h-.011],[a,h+.011],[b,h+.011],[b,h-.011]]
      trace.bevel(metal,bar,-.182,bar,-.157)
      trace.plane(metal,-.157,bar)
    }
  }
  const transom=(footY-306)*scale
  course(g,edge,[[-1.511,transom,0],[1.511,transom,0]],
    [[-.026,-.05],[.011,-.05],[.033,-.022],[.033,-.011],[.029,-.011],[.029,-.007],
      [.033,-.007],[.033,.026],[-.026,.061]])
  surround(g,outline,[[-.013,-.021],[-.009,.024],[.016,.059],[.039,.057],[.053,.039],
    [.074,.031],[.079,.031],[.081,.054],[.107,.071],[.123,.071],[.153,.051],[.166,-.013]])
}

function hallLight(order,f,i,x){
  const id='hall-'+i
  if(costs)f=costs.part(f,id)
  const width=3.01,height=(footY-topY)*scale,sillY=5.135,rise=(173-topY)*scale
  f.opening({id,x,y:sillY+height/2,width,height,kind:'tracery',lights:4,bars:1,rise},
    ()=>order.repeat(f,x,sillY,0,['dining-hall'],greatWindow))
  order.label(f,{x,spring:sillY+height-rise,width:width+.373,rise:rise+.224,drop:.048})
  sill(f,x,sillY,width+.25)
}

// Cant the end lights into the high table. One full opening through
// the parent facing, then independent glazed cheeks up to the lead cap.
function highTable(model,f,x){
  const width=4.79,projectionZ=1.18,frontWidth=3.18
  const bay=projection(face(f,x,0),cantedPlan({width,frontWidth,projection:projectionZ}))
  const base=2.813,top=10.99
  f.aperture({part:'oriel',x,width:width-.41,base,top:top-.17})
  const {leaves}=bay.storey(model,{id:'oriel',base,top,wall})
  for(const [i,g] of leaves.entries()){
    squareLights(g,i===1?'hall--3':'return',0,3.2,g.w-.41,6.96,i===1?4:1,3,true)
  }
  // Start the corbel above the label over the basement pair. Let the
  // weathered arris catch light all the way across both oblique faces.
  bay.support({colour:stone,strips:[[[2.353,.673,.044],[2.431,.744,.19],[2.556,.85,.63]],
    [[2.623,.946,.88],[2.67,.964,.926]],[[2.71,.964,.926],[2.772,1,1],[base,1,1]]]})
  bay.band(base,ash,[[-.035,0],[.024,0],[.106,.093],[.106,.159],[.016,.261]])
  bay.band(3.2,pale,drip)
  bay.band(top-.516,ash,[[-.01,0],[.063,.03],[.129,.122],[.133,.244],[.198,.296],[.198,.41],[0,.51]])
  bay.deck(top,softLead)
  bay.band(top,'#797772',[[-.03,.004],[.025,.004],[.025,-.061],[.033,-.061],[.033,.013],[-.03,.013]])
  for(const k of sides){
    const block=(y,w,d)=>[[-w,y,0],[-w,y,d],[w,y,d],[w,y,0]]
    loft(face(f,x+k*1.384,0),dress,[block(1.756,.123,.034),block(2.057,.161,.147),
      block(2.317,.193,.434),block(2.366,.238,.492),block(2.619,.238,.492)],{smooth:false,caps:true})
  }
}

const westWindow=[-11.15,-6.43,-2.18,2.07,6.32]
const towerStart=8.46

// Long unbroken pitches in POX0095680 and POX0076025. Inferred
// 12-inch Welsh slates in half bond. Each tail stands 6 mm clear of
// the preceding course. Keep the same octagonal cut as the lead apron.
function slateCourses(f,wing,curb){
  const draw=mouldings(f,640)
  const tones=['#666870','#60636a','#696a70','#63666e'].map(c=>reliefColour(c,'cutSlate'))
  const lip=reliefColour('#43474c','cutSlate')
  for(const [a,b,c,d=c] of roofWing(wing)){
    const span=Math.hypot(b[0]-a[0],b[2]-a[2])
    const dx=(b[0]-a[0])/span,dz=(b[2]-a[2])/span
    const cut=dx*(d[0]-a[0])+dz*(d[2]-a[2])
    const run=dx*(d[2]-a[2])-dz*(d[0]-a[0])
    const n=Math.round(Math.hypot(run,wing.rise)/.207),w=span/Math.round(span/.305)
    const point=(u,t)=>{
      const x=Math.max(t*cut,Math.min(span-t*cut,u))
      return [a[0]+dx*x-dz*t*run,a[2]+dz*x+dx*t*run]
    }
    for(let i=0;i<n;i++){
      const t=i/n,T=(i+1)/n
      const raised=([x,z])=>{
        const v=(dx*(z-a[2])-dz*(x-a[0]))/run
        return [x,wing.y+wing.rise*v+.008-.006*(v-t)*n,z]
      }
      for(let j=0;j*w<span+w/2;j++){
        const u=(j-i%2*.5)*w+.002,v=u+w-.004
        if(u>=span-t*cut||v<=t*cut)continue
        const bed=[point(u,t),point(v,t),point(v,T)]
        if(u<span-T*cut&&v>T*cut&&span-2*T*cut>.001)bed.push(point(u,T))
        const pieces=curb?subtractPlan(bed,curb).scraps:[bed]
        for(const piece of pieces){
          const face=piece.map(raised),paint=tones[(3*j+i+Math.floor(j/5))%4]
          for(let k=2;k<face.length;k++)draw(paint,face[0],face[k],face[k-1])
          for(const [l,r] of face.map((q,k)=>[q,face[(k+1)%face.length]])){
            if(Math.abs(r[1]-l[1])>.0001||l[1]>wing.y+t*wing.rise+.009)continue
            draw(lip,l,r,[r[0],r[1]-.007,r[2]],[l[0],l[1]-.007,l[2]])
          }
        }
      }
    }
  }
}

function hallRoof(p,{width,depth,eaves,rise}){
  // The turret sits one bay south of the centre of the whole block.
  // Its eight flats share the roof cut, upstand and turned lead collar.
  const x=-2.18,top=eaves+rise
  const lantern=stagedTower(p,{x,curb:{section:[[top-1.27,.888],[top+.129,.888],
    [top+.16,1.007],[top+.23,1.007],[top+.268,.928],[top+.37,.888]]},
    stages:[{radius:.888,y:top+.37,top:top+2.85,mode:'glass'}],
    crown:{section:[[top+3.04,.962],[top+3.105,1.039],[top+3.173,1.039],[top+3.22,.932],
      [top+3.47,.788],[top+3.83,.548],[top+4.07,.304],[top+4.33,.132],[top+4.48,.105]],
      seams:1},terminal:'finial'})
  const wing={width:width-.5,depth:depth-.79,rise:rise-.316,y:eaves+.316}
  roofPlanes(p,{wings:[wing],
    openings:[{plan:lantern.plan,apron:.197,upstand:.176}],thickness:.124,colour:slate})
  slateCourses(p,wing,lantern.plan)
  for(const k of sides){
    // Fold behind the merlons, across the watercourse and up under
    // the slate tails. Each side runs right into the raised verge.
    const edge=face(p,0,k*depth/2,k===1?0:pi)
    course(edge,softLead,[[-width/2+.252,eaves,0],[width/2-.252,eaves,0]],
      [[-.359,.239],[-.364,.241],[-.364,.022],[-.486,.022],[-.486,.304],[-.491,.303],
        [-.491,.016],[-.359,.016]])
    const u=k*(width/2-.246)
    flashing(p,{path:[[u,eaves+.316,-depth/2+.395],[u,top,0],[u,eaves+.316,depth/2-.395]],width:.139})
  }
}

function copedEnd(g,y,h){
  const a=g.w/2
  const path=[[-a,y-.13],[-a,y+.25],[0,y+h+.25],[a,y+.25],[a,y-.13]]
  surround(g,path,[[-.262,-.045],[-.262,-.306],[.089,-.306],[.102,-.358],[.22,-.358],
    [.253,-.145],[.197,.093],[.104,.093],[.068,.029],[-.186,.029],[-.262,-.045]])
  for(const k of sides){
    g.box(k*(a-.2),y-.147,-.128,.578,.483,.523,wall)
    g.box(k*(a-.2),y+.127,-.148,.637,.115,.612,ash)
  }
}

function rain(f,x,y){
  const low=groundLevel(f,x,.32)
  downpipe(f,{path:[[x,y-.533,.164],[x,y-.87,.164],[x,y-1.043,.125],
    [x,low+.986,.125],[x,low+.764,.228],[x,low+.211,.228],[x,low+.114,.385]]})
}

// A broad breast occupies the second bay. Retain the slope of the
// masonry shoulders at the junction with the lower service roof.
function breast(f,x){
  f.part('fireplace',{kind:'pier',x,y:5.86,height:14.12,width:3.18,projection:.59})
  f.block(x,.302,3.18,.604)
  const at=(y,w,d)=>[[-w/2+x,y,-.043],[-w/2+x,y,d],[w/2+x,y,d],[w/2+x,y,-.043]]
  loft(f,dress,[at(-1.33,3.18,.604),at(5.43,3.18,.604),at(5.77,2.71,.531),
    at(11.71,2.71,.531),at(12.38,2.54,.46),at(12.94,2.54,.46)],{smooth:false,caps:true})
  for(const [y,w,z] of [[5.424,3.18,.604],[12.67,2.54,.46]]){
    course(f,edge,[[x-w/2,y,0],[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y,0]],
      [[-.014,-.166],[.073,-.114],[.091,-.065],[.091,.009],[-.012,.044]])
  }
  for(let j=-1;j<=1;j++){
    const u=x+j*.694
    f.box(u,12.958,.219,.327,.041,.242,iron)
    for(const k of sides){
      f.box(u+k*.217,13.077,.221,.108,.286,.477,wall)
      f.box(u,13.077,.221+k*.179,.328,.286,.119,wall)
    }
    f.flue(u,13.22,.221)
  }
}

// The approach turns through a right angle. The porch arch is open in
// POX0095680. Reuse the surviving stone opening, landing and ceiling
// from Walters & Cohen pp 8–9. Omit the later glazing and handrails.
function approach(f){
  const x=5.906,z=5.48,base=groundLevel(f,x,z),landing=1.071,top=1.896
  const low=base-.48,centre=1.88
  stairs(face(f,x,4.355),{width:2.628,y:base,rise:landing-base,run:2.25,
    count:7,foundation:low,guards:[],colour:ash,nosing:.019})
  stairs(face(f,7.84,centre,-pi/2),{width:2.7,y:landing,rise:top-landing,run:1.24,
    count:5,foundation:low,guards:[],colour:ash,nosing:.019})
  f.box(x,(landing+low)/2,centre,2.628,landing-low,2.7,wall)
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
    f.box(x+(i-1.5)*.657,landing-.048,centre+(j-1)*.9,.651,.101,.894,ash)
  }
  f.obstacle(x,2.999,3.264,5.022)
  f.obstacle(7.935,centre,1.43,3.404)
  const cheek=[[-.147,0],[.154,0],[.182,.027],[.182,.09],[.046,.137],[-.146,.137]]
  function side(path){
    const edges=path.map(([u,y,v])=>[u,low,v])
    const plan=path.map(([u,y,v],i)=>{
      const [a,,b]=path[Math.max(0,i-1)],[c,,d]=path[Math.min(path.length-1,i+1)]
      const r=.136/Math.hypot(c-a,d-b)
      return [(b-d)*r,(c-a)*r]
    })
    for(const k of sides)loft(f,dress,[edges,path].map(row=>
      row.map(([u,y,v],j)=>[u+k*plan[j][0],y,v+k*plan[j][1]])),{closed:false,smooth:false})
    course(f,edge,path,cheek)
  }
  for(const k of sides){
    const u=x+1.45*k,v=base+.27
    const path=[[u,v,z],[u,v+.037,z-.194]]
    if(k<0)path.push([u,landing+.653,3.23],[u,landing+.653,.28])
    else path.push(...samples(8,t=>[u+.273*(1-Math.cos(t*pi/2)),landing+.54+.11*t,3.639-.273*Math.sin(t*pi/2)]),
      [8.46,top+.536,3.366])
    side(path)
    revolve(f,dress,[[low,.207],[v-.087,.207],[v-.062,.25],[v+.06,.25],[v+.113,.222],[v+.166,.031]],
      {x:u,z,steps:22,caps:true,creases:[1,2,3]})
  }
  f.box(5.94,(low+landing+.648)/2,.265,3.17,landing+.648-low,.53,wall)
  f.box(7.84,(low+top)/2,.265,1.24,top-low,.53,wall)
  return top
}

function porchArch(g,sillY){
  const spring=sillY+2.175,r=.981,rise=.611
  const head=archPath(0,spring,r,rise,true)
  const path=[[-r,sillY],...head,[r,sillY]]
  g.aperture({part:'porch',width:2*r,base:sillY,top:spring+rise})
  g.part('porch',{kind:'passage',x:0,y:(sillY+spring+rise)/2,width:2*r,height:spring+rise-sillY})
  const q=mouldings(g,850),trace=stoneTrace(q)
  for(const k of sides){
    const tri=[...head.filter(([u])=>u*k>=0),[k*r,spring+rise]]
    trace.plane(dress,0,tri)
    trace.plane(shadow,-.16,tri)
  }
  surround(g,path,[[0,-.16],[0,-.06],[.033,-.018],[.033,.04],[.061,.077],[.086,.077],
    [.113,.053],[.131,.033],[.154,.033],[.162,.042],[.162,.069],[.177,.094],[.205,.094],
    [.242,.059],[.259,.036],[.264,.036],[.267,.088],[.318,.122],[.351,.122],[.386,.066],[.386,-.025]])
  const h=spring+rise+.331
  surround(g,[[-1.422,spring-.08],[-1.422,h],[1.422,h],[1.422,spring-.08]],headStrip,edge)
  for(const k of sides){
    rosette(g,{x:k*1.16,y:h-.194,z:.034,size:.343,petals:5,colour:ash})
    for(const j of [.101,.298]){
      const x=k*(r+j)
      revolve(g,edge,[[sillY,.086],[sillY+.138,.086],[sillY+.194,.064],[sillY+.203,.07],
        [sillY+.224,.07],[sillY+.254,.043],[spring-.13,.043],[spring-.106,.056],
        [spring-.091,.046],[spring-.046,.073],[spring-.044,.084],[spring,.084]],
        {x,z:.073,steps:14,creases:[1,2,3,4,5,6,7,8,9,10],caps:true})
    }
  }
}

function king(g){
  // Niche on the east face. The college identifies the figure as
  // James I. The pose, folds and crown are conjectural at this scale.
  const y=6.456,h=2.889
  g.part('king',{kind:'niche',x:0,y:y+h/2,width:1.183,height:h})
  g.aperture({part:'king',width:1.183,base:y,top:y+h})
  const rect=[[-.5915,y],[-.5915,y+h],[.5915,y+h],[.5915,y]]
  const trace=stoneTrace(mouldings(g,820)),head=cuspedHead(0,y+h-.751,.534,.686,5)
  const cut=[[-.534,y+.104],...head,[.534,y+.104]]
  trace.plane(dress,0,rect,[cut])
  trace.bevel(shadow,cut,0,cut,-.526)
  trace.plane(shadow,-.526,cut)
  surround(g,cut,[[0,0],[.022,.081],[.053,.081],[.084,.009],[.084,-.014]])
  g.box(0,y+.029,-.029,1.391,.15,1.054,ash)
  const statue=drapedStatue(g,{x:0,y:y+.104,z:-.006,height:1.925,twist:.063,bow:.098,
    hands:[[-.233,1.136,.236],[.138,1.04,.238]],colour:'#c0ab85'})
  headwear(g,statue,m=>crown(m,{arches:true}),{size:.261,colour:ash})
  for(const k of sides)g.box(.626*k,y+1.41,.134,.148,2.877,.351,ash)
  course(g,edge,[[-.72,y+h,0],[-.72,y+h,.36],[.72,y+h,.36],[.72,y+h,0]],
    [[-.016,-.033],[.083,.003],[.121,.09],[.121,.165],[-.38,.326]])
}

function stairTower(model,f,order){
  const left=towerStart,width=5.62,x=left+width/2,d=4.06,h=14.858
  const sillY=approach(f)
  const outside=(id,u,z,yaw,w)=>model.elevation('porch-'+id,face(f,u,z,yaw),
    {width:w,base:-1.1,top:h,wall,skin:true})
  const a=outside('south',left,d/2,-pi/2,d)
  const b=outside('east',x,d,0,width)
  const c=outside('north',left+width,d/2,pi/2,d)
  f.block(x,d/2,width,d)
  f.abut(b,{base:-1.1,top:h})
  porchArch(a,sillY)
  f.box(x,(sillY-1.1)/2,d/2,width-.32,sillY+1.1,d-.32,wall)
  f.box(x,(h+5.888)/2,d/2,width-.32,h-5.888,d-.32,wall)
  // Looking through the open arch the diagonal ribs gather over the
  // tiled floor, between the sunlit side light and the screens door.
  vault(face(f,x,d/2),{style:'lierne',width:width-.31,depth:d-.31,y:4.63,rise:1.268,
    colour:'#e0d2b8',trim:ash,ribWidth:.121})
  for(let i=0;i<7;i++)for(let j=0;j<5;j++)f.box(x+(i-3)*.75,sillY-.034,d/2+(j-2)*.75,
    .742,.074,.742,j%2?ash:stone)
  f.door({id:'screens',x,sill:sillY,width:1.963,height:2.604,paired:true,kind:'boarded',z:-.129})
  c.door({id:'north-door',x:0,sill:sillY,width:1.815,height:2.526,paired:true,kind:'boarded'})
  squareLights(b,'porch-light',0,2.884,1.142,1.997,1,1,true)
  squareLights(b,'lower',0,.366,.834,.929,1)
  king(b)
  for(const g of [a,b,c]){
    const n=g===b?2:1,w=n===2?2.135:1.046
    squareLights(g,'upper',0,10.91,w,2.274,n,1,true)
    order.label(g,{width:w+.367,spring:13.424,drop:.28})
    battlement(g,{from:[-g.w/2,h],to:[g.w/2,h],count:g===b?5:4,low:.46,high:1.01,depth:.379,stone,trim:pale})
  }
  const back=face(f,x,0,pi)
  back.box(0,(h+11.77)/2,-.12,width,h-11.77,.24,wall)
  battlement(back,{from:[-width/2,h],to:[width/2,h],count:5,low:.46,high:1.01,depth:.379,stone,trim:pale})
  const wrap=perimeter([a,b,c],{closed:false})
  for(const y of [5.736,10.347,h-.185])wrap.moulding({y,colour:ash,
    profile:[[-.016,-.163],[.084,-.105],[.114,-.057],[.14,-.057],[.156,-.011],[.156,.077],[0,.178]]})
  f.box(x,h+.008,d/2,width-.58,.066,d-.594,softLead)
  ivy(b,[[-2.11,5.21,.13,.819,4.94],[1.88,6.61,.11,1.05,5.637],[.108,5.829,.208,1.69,.463]])
}

export function hall(p){
  const depth=9.32,h=11.89,rise=4.7
  const a=face(p,0,depth/2)
  a.w=p.w
  const {model,front,rear,ends}=streetRange({...spec('hall',depth,h,rise,
    'Taunt POX0095680 (1899), POX0076025. Walters & Cohen, Pembroke Dining Hall DAS (2022), pp 8–9,15 for surviving plan, stairs and west elevation.'),
    inferred:'1907. Roof and stair heights, undercroft returns, figure and stained glass treatment inferred. Later service additions omitted.',
    frontDepth:.408,rearDepth:.408,gableEnds:sides,endDepth:{[-1]:.26,[1]:.26},eavesTrim:false,
    roof:{kind:'pitched',rise,cover:slate}},
    a,(_,shape)=>hallRoof(p,shape))
  const order=gothicOrder(p,{stone,trim:ash,edge:buff})
  for(const g of [front,rear]){
    const rearSide=g===rear,k=rearSide?-1:1
    for(const [j,u] of westWindow.entries()){
      const i=j-3,x=k*u
      if(!j&&!rearSide)highTable(model,g,x)
      else if(j===1&&rearSide)breast(g,x)
      else hallLight(order,g,i,x)
      if((!rearSide&&j<4)||(rearSide&&j!==1)){
        squareLights(g,'undercroft-'+i,x,.678,1.422,1.284,2)
        order.label(g,{x,spring:2.159,width:1.809,drop:.21})
      }
    }
    const axes=rearSide?[-8.438,-4.195,.055]:[-4.305,-.055,4.195]
    order.buttresses(g,{axes,base:-1.144,stages:[
      {top:.716,width:.867,depth:.932},{top:4.994,width:.739,depth:.879,weather:.407},
      {top:8.633,width:.654,depth:.681,weather:.33},{top:10.921,width:.569,depth:.437,weather:.292},
      {top:11.104,width:.52,depth:.196,weather:.124}]})
    const left=rearSide?-g.w/2:-g.w/2+.27,right=rearSide?g.w/2-.27:towerStart
    g.moulding({from:left,to:right,y:h-.248,colour:ash,profile:[[-.014,-.244],[.124,-.169],
      [.173,-.139],[.173,-.084],[.267,-.014],[.267,.049],[.078,.243],[-.018,.243]]})
    battlement(g,{from:[left,h],to:[right,h],count:rearSide?23:18,depth:.359,low:.279,high:.757,
      fraction:.59,stone,trim:ash})
    rain(g,rearSide?-10.27:-8.549,h-.049)
    const vines=axes.flatMap(x=>[[x,2.61,.912,.461,2.123],[x,6.186,.726,.477,1.654],[x,9.619,.508,.52,1.21]])
    if(!rearSide)ivy(g,[...vines,[-8.61,6.14,.131,.807,5.15],[-5.283,10.882,.19,3.342,.817],[3.272,4.21,.127,1.39,.911]])
  }
  stairTower(model,front,order)
  for(const k of sides)copedEnd(ends[k],h,rise)
  const belt=perimeter([front,ends[1],rear,ends[-1]])
  belt.moulding({y:.396,colour:ash,profile:[[-.018,-.116],[.141,-.116],[.141,-.01],[.034,.064],[0,.064]]})
  order.finish()
}

// Oxford Almanack 1744 in Edgar / Oliver Architecture, Old Quadrangle,
// Chapel and SCR Staircase (2024), p.18 and RCHME 1939, pp.95–96.
// Five bays, the last taking a much shorter arch above the pediment.
// Keep the flat heads of the sunk panels on Brewer Street distinct
// from the windows. POX0411151 shows their later refaced condition.
const capitalBed=8.497,parapetBed=9.733
const archivolt=[[-.013,-.032],[-.013,.061],[.012,.089],[.033,.089],[.038,.084],
  [.044,.084],[.044,.078],[.094,.078],[.094,.094],[.122,.094],[.156,.113],
  [.168,.151],[.177,.156],[.197,.156],[.201,.152],[.201,-.012]]

function kempeGlass(g,mouth,plain){
  const z=-.238,draw=stoneTrace(glassFaces(g,1201)),lead=stoneTrace(mouldings(g,480))
  const clear=reliefColour(plain?'#566469':'#3c484f')
  // A narrow border in the coloured lights. The figures cannot be
  // read from POX0095847. Do not paint a conjectural pictorial cycle.
  let hole=mouth
  if(!plain)for(const [c,inset] of [['#775340',.052],['#827353',.031],['#405269',.074]]){
    const inner=insetContour(hole,inset)
    draw.plane(reliefColour(c),z,hole,[inner])
    lead.bevel(softLead,inner,z+.006,insetContour(inner,.009),z+.006)
    hole=inner
  }
  draw.plane(clear,z,hole)
  diamondQuarries(g,hole,{z:z+.007,pitch:plain?.223:.165,gauge:.009,range:185})
  const [[x,b],[,t]]=mouth,r=-x
  const frame=retain(g,'chapel-saddles')
  for(let j=1,n=Math.round((t-b)/.64);j<=n;j++){
    const h=b+(t-b)*j/n
    frame.box(0,h,z+.036,2*r+.021,.031,.031,iron)
    for(const k of sides)frame.box(k*r*.537,h,z+.025,.013,.049,.056,iron)
  }
  for(const k of sides){
    const a=r*.537,h=t+Math.sqrt(r*r-a*a)
    frame.box(k*a,(b+h)/2,z+.016,.021,h-b,.019,iron)
  }
}

function roundLight(f,id,x,base,plain=false,court=true){
  if(costs)f=costs.part(f,id)
  const g=face(f,x,0),r=.842,h=8.006,t=h-r
  f.opening({id,kind:'segmental',x,y:(base+h)/2,width:r*2,height:h-base,rise:r,
    bars:0,lights:1},()=>{
    const trace=stoneTrace(mouldings(g,1200)),head=archPath(0,t,r,r,false,32)
    for(const k of sides)trace.plane(dress,0,[...head.filter(([u])=>u*k>=0),[r*k,h]])
    const mouth=openingContour({width:2*r,sill:base,head:h,rise:r,steps:32})
    let path=mouth,z=0
    // The two narrow flats behind the splay are the retaining bead
    // and the putty bed. Carry them through the whole semicircle.
    for(const [inset,v,c] of [[.024,-.031,edge],[.024,-.097,dress],[.087,-.159,shadow],
      [.087,-.194,dress],[.104,-.194,metal],[.104,-.217,metal],[.11,-.217,softLead],[.116,-.238,softLead]]){
      const inner=insetContour(mouth,inset)
      trace.bevel(c,path,z,inner,v)
      path=inner
      z=v
    }
    kempeGlass(g,path,plain)
    surround(g,mouth,court?archivolt:headStrip,edge)
    const key=[[-.104,h-.012],[-.159,h+.298],[.159,h+.298],[.104,h-.012]]
    const faceZ=court?.211:.139
    trace.bevel(dress,key,.014,key,faceZ)
    const arris=insetContour(key,.008)
    trace.bevel(edge,key,faceZ,arris,faceZ+.009)
    trace.plane(dress,faceZ+.009,arris)
    if(court)for(const k of sides){
      const u=k*(r+.096)
      course(g,edge,[[u-.225,t,0],[u+.225,t,0]],
        [[-.024,-.094],[.124,-.072],[.186,-.016],[.186,.038],[.214,.042],[.214,.071],[.013,.097]])
    }
  })
  sill(g,0,base,2.106)
}

function fieldedDoors(f,x,sillY,w,h){
  const g=placed(f,x,0,0,sillY)
  const oak=material('wood','#60412c'),frame=material('wood','#543822')
  const brass=reliefColour('#977044','brass'),lock=retain(g,'chapel-brass')
  const depth=f.aperture({part:'chapel-door',x,width:w,base:sillY,top:sillY+h})
  f.part('chapel-door',{kind:'entrance',x,y:sillY+h/2,width:w,height:h,sill:sillY,
    leaf:'panelled',leafHeight:h,paired:true,depth})
  const path=[[-w/2,0],[-w/2,h],[w/2,h],[w/2,0]]
  surround(g,path,[[-.012,-.224],[-.012,-.013],[.018,.036],[.022,.063],[.061,.071],
    [.073,.071],[.073,.089],[.154,.089],[.188,.106],[.206,.133],[.208,.158],
    [.222,.16],[.226,.156],[.231,.156],[.231,-.015]])
  surround(g,path,[[-.081,-.202],[-.081,-.184],[-.069,-.17],[-.069,-.14],[-.076,-.132],
    [-.076,-.123],[-.072,-.119],[-.049,-.119],[-.041,-.105],[.007,-.105],[.007,-.222]],reliefColour(frame))
  for(const k of sides){
    const leaf=w/2-.076,u=k*(leaf/2+.003)
    g.box(u,h/2-.035,-.234,leaf,h-.085,.071,frame)
    for(const [bottom,top] of [[.167,.739],[.826,1.111],[1.226,h-.192]])
      panel(placed(g,u,-.182,0,bottom),{width:leaf-.118,height:top-bottom,style:'fielded',colour:oak})
    lock.box(k*.061,1.158,-.184,.017,2.207,.02,frame)
    for(const y of [.241,h-.297]){
      const a=k*(leaf-.084)
      lock.box(a,y,-.191,.119,.216,.014,iron)
      for(const j of sides)lock.cyl(a,y+j*.073,-.178,.009,.009,.015,brass,9,0,pi/2)
    }
  }
  const u=.128
  lock.box(u,1.162,-.182,.094,.189,.023,brass)
  lock.cyl(u,1.196,-.153,.019,.022,.059,brass,12,0,pi/2)
  lock.ball(u,1.196,-.104,.042,.042,.049,brass)
  lock.cyl(u,1.113,-.166,.012,.012,.014,iron,10,0,pi/2)
  lock.box(u,1.098,-.161,.009,.024,.009,iron)
  const ring=samples(32,t=>[-.209+.079*Math.sin(2*pi*t),1.487+.104*Math.cos(2*pi*t),-.142],true)
  const gauge=samples(10,t=>[.012*Math.sin(2*pi*t),.012*Math.cos(2*pi*t)],true)
  sweep(g,brass,ring,gauge,{loop:true,closed:true,up:[0,0,1],smooth:true})
  lock.box(-.209,1.59,-.167,.041,.069,.093,brass)
  lock.cyl(-.209,1.382,-.162,.039,.039,.045,brass,16,0,pi/2)
}

function chapelEntrance(f,x){
  const g=face(f,x,0),base=gradedSill(f,x,2.31,.322,.831)
  const height=2.872,bed=base+height+.348
  fieldedDoors(f,x,base,1.54,height)
  for(const k of sides)consoleBracket(g,{x:k*1.092,y:bed-.76,z:.011,size:.664,colour:ash})
  pediment(g,{y:bed,z:.449,width:2.619,rise:.58,depth:.477,colour:pale,stonework:stone})
  const ground=groundLevel(f,x,.862)
  stairs(face(g,0,.42),{width:2.372,count:2,rise:base-ground-.062,y:ground,foundation:ground-.3,
    run:.84,colour:ash,nosing:.024,guards:[]})
  course(g,edge,[[-.982,base,0],[.982,base,0]],
    [[-.29,-.085],[.291,-.085],[.312,-.067],[.312,-.034],[.292,-.021],[.049,0],[-.29,0]])
  f.obstacle(x,.407,2.372,.814)
  roundLight(f,'ante-chapel',x,bed+1.026,true)
}

function chapelRoof(c,{width,depth,eaves,rise}){
  const x=width/2,z=depth/2
  const y=parapetBed
  // The low hipped slopes gather behind the long raised parapet.
  // One folded lining runs through the corner of the box gutter.
  for(const k of sides){
    c.box(0,y+.292,k*(z-.158),width,.584,.316,wall)
    c.box(k*(x-.158),y+.292,0,.316,.584,depth-.632,wall)
  }
  c.box(0,y+.023,0,width-.62,.048,depth-.62,softLead)
  course(c,softLead,[[-x+.336,y,z-.336],[x-.336,y,z-.336],[x-.336,y,-z+.336],[-x+.336,y,-z+.336]],
    [[-.293,.069],[-.292,.042],[.005,.042],[.005,.31],[-.004,.317],[-.004,.058],[-.284,.058],[-.284,.069]],
    {loop:true,caps:false})
  const wing={width:width-1.21,depth:depth-1.21,hip:2.927,y:y+.107,rise:eaves+rise-y-.107}
  roofPlanes(c,{wings:[wing],thickness:.103,colour:slate})
  slateCourses(c,wing)
}

function chapelOrder(f,west){
  const step=(f.w-1.198)/5
  const places=samples(5,t=>({x:(t-.5)*step*5,z:-.127}))
  const plinth=profile(-.041,.172,.0006).projection(.447).fillet(.095).line(-.061,.056)
    .fillet(.028).torus(.047,.062).projection(.034).fillet(.053).points
  for(const [i,{x}] of places.entries()){
    f.part('respond-'+i,{kind:'pier',x,y:capitalBed/2,width:.682,
      height:capitalBed,projection:.22})
    f.box(x,-.445,.153,1.023,1.256,.421,wall)
    course(f,dress,[[x-.51,0,0],[x+.51,0,0]],plinth)
    f.box(x,.382,.122,1.004,.168,.502,wall)
    f.obstacle(x,.191,1.024,.382)
  }
  columnRow(f,places,{base:.466,bearing:capitalBed,radius:.339,pilaster:true,ratio:.962,
    order:'ionic',entasis:0,drums:13,joint:.006,colour:stone,trim:ash})
  const d=west.w,w=f.w
  entablature(f,{path:[[-w/2,capitalBed,0],[w/2,capitalBed,0],[w/2,capitalBed,-d]],
    depth:.244,height:parapetBed-capitalBed,dentils:.19,joints:places.map(p=>p.x),joint:.008,colour:ash})
  return step
}

export function collegeChapel(c){
  const depth=8.87,h=10.38,rise=13.41-parapetBed
  const g=face(c,0,depth/2)
  g.w=c.w
  const {front:street,rear:court,ends}=streetRange({...spec('chapel',depth,parapetBed,rise,
    '1744 Oxford Almanack and RCHME in Edgar/Oliver (2024), pp 18,34. POX0095847 (1899); POX0411151 (1987–89); Pembroke College Memorials, 1919 appeal.'),
    inferred:'North elevation proportions, hip, south blind panels, rear lighting and door furniture estimated. The shorter ante-chapel light is taken as the plain one. Glass colours stand for Kempe without reconstructing figures.',
    gableBase:-3.4,frontDepth:.402,rearDepth:.402,gableEnds:sides,eavesTrim:false,
    roof:{kind:'hipped',rise,cover:slate}},g,(_,shape)=>chapelRoof(c,shape))
  const step=chapelOrder(court,ends[-1]),rearStone=material('ashlar','#b5a183')
  for(let i=0;i<4;i++){
    const x=(i-2)*step
    roundLight(court,'light-'+i,x,3.078)
    roundLight(street,'light-'+(3-i),-x,3.078,false,false)
  }
  chapelEntrance(court,2*step)
  // The 1919 appeal describes one remaining plain ante-chapel light.
  // Leave the corresponding street-side head blind. The twentieth-
  // century refacing makes the pre-war cut lines uncertain.
  for(let i=-2;i<=2;i++){
    const x=i*step
    street.aperture({part:'recess-'+i,x,width:1.677,base:.137,top:2.618})
    street.box(x,1.3775,-.235,1.677,2.481,.284,rearStone)
  }
  street.box(0,-1.66,.018,g.w,3.514,.083,material('rubble','#98866e'))
  perimeter([street,ends[1]],{closed:false}).moulding({y:9.624,colour:ash,profile:[[-.02,-.219],
    [.033,-.18],[.138,-.132],[.138,-.012],[.275,.016],[.275,.084],[-.029,.125]]})
  const belt=perimeter([street,ends[1],court,ends[-1]])
  belt.moulding({y:h-.059,colour:ash,profile:[[-.373,-.157],[.073,-.157],[.117,-.096],
    [.117,-.067],[.133,-.067],[.133,-.061],[.114,-.061],[.114,.048],[-.124,.083],[-.373,.03]]})
  belt.moulding({y:parapetBed+.123,colour:buff,profile:[[-.021,-.103],[.091,-.066],[.091,-.029],
    [.131,.041],[.131,.078],[-.004,.084]]})
  for(let i=0;i<=5;i++)court.box((i-2.5)*step,10.005,.043,.724,.516,.114,ash)
  for(const x of [-1.5*step,1.5*step])rain(street,x,9.376)
}
