import {placed,retain} from '../core/placement.js'
import {material,reliefColour} from '../architecture/materials.js'
import {face,pi,sides} from '../architecture/range.js'
import {carving,rosette} from '../architecture/ornament/relief.js'
import {pew,panel,stall} from '../architecture/craft/oak.js'
import {timber,brace,pendant} from '../architecture/craft/timber.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {archPath} from '../architecture/profiles.js'
import {samples,revolve} from '../architecture/geometry/surfaces.js'
import {roundel,cuspedHead} from '../architecture/gothic/tracery.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {glassFaces} from '../architecture/masonry/deepOpening.js'
import {bath,lichen,shaft,mould} from './wesleyStone.js'

// Bell's published specification gives red and grey Aberdeen granite
// shafts 14 inches across. Wesley Memorial's Gallery, photographs 632280
// (1968) and 632400: the two passages flank a continuous bank of pews.
// Follow the gallery cornice round the east end, retain the open timber
// roof and the organ to the left of the chancel as seen from the door.
// Interpret the earlier fit-out conservatively. Stalls, rail, door swing,
// pew count, shades of the glass and hidden gallery access are estimates.
const oak=material('wood','#74482e'),walnut=material('wood','#4d3123')
const pine=material('wood','#a16940'),edge=material('wood','#875435')
const brown=material('wood','#613b29'),boards=material('floorboard','#a57650')
const bronze=material('brass','#c89e57'),iron=material('iron','#302a25')
const plaster=material('paint','#e9d9b8')
const rose=material('weatheredAshlar','#ac7160'),grey=material('ashlar','#938680')
const pewBase=.172,bay=5.28,first=4.21,last=first+4*bay
const run=4.541,top=7.303,seat=10.423
const edgePaint=material('wood','#98613c')
const order=[[-.088,-.153],[-.088,.108],[-.061,.157],[-.012,.177],[.023,.151],
  [.053,.123],[.088,.137],[.126,.203],[.173,.213],[.238,.138],[.291,.138],[.291,-.164]]

// Eight flower lights about the boss. The little coloured leaves are
// set into the lead on both sides of the stone and follow its outline.
export function roseWindow(f,x){
  const y=8.251,ring=roundel(x,y,1.579),holes=[roundel(x,y,.43,8)]
  for(let i=0;i<8;i++){
    const a=i*pi/4
    holes.push(roundel(x+Math.sin(a)*1.012,y+Math.cos(a)*1.012,.384,5,pi/2-a))
  }
  f.pierce(0,0,ring)
  f.opening({id:'chancel-rose',kind:'tracery',x,y,width:3.158,height:3.158,lights:9,rise:1.579},()=>{})
  const stone=stoneTrace(mouldings(f,900))
  const pane=stoneTrace(glassFaces(f,901)),quarries=['#783436','#444563','#9c7049','#375663']
  for(const z of [-.311,.021]){
    stone.plane(bath,z,ring,holes)
    const rim=samples(42,t=>[x+1.594*Math.sin(2*pi*t),y+1.594*Math.cos(2*pi*t)])
    mould(f,rim,[[-.062,z-.028],[-.062,z+.018],[.016,z+.074],[.124,z+.074],[.172,z-.043],[.177,z-.171]])
  }
  for(const [j,h] of holes.entries()){
    const cut=insetContour(h,.032)
    stone.bevel(bath,h,.021,cut,-.039)
    stone.bevel(lichen,cut,-.039,cut,-.248)
    stone.bevel(bath,cut,-.248,h,-.311)
    const centre=j?[x+Math.sin((j-1)*pi/4)*1.012,y+Math.cos((j-1)*pi/4)*1.012]:[x,y]
    const c=[...centre,-.132],draw=glassFaces(f,901)
    for(let i=0;i<cut.length;i++){
      const a=cut[i],b=cut[(i+1)%cut.length]
      draw(reliefColour(quarries[Math.floor(10*i/cut.length+j)%4]),c,[...a,-.132],[...b,-.132])
    }
    for(const z of [-.14,-.126])pane.plane(reliefColour('#b18853'),z,roundel(...centre,.126,5))
  }
}

function floor(g,half,length,axis){
  const t=retain(g,'chapel-tiles',380),n=38
  const width=2*half-.379,r=width/2
  t.box(-axis,-.257,-length/2,width,.768,length-.299,walnut)
  for(let j=0;j<n;j++){
    const l=(length-.61)/n
    t.box(-axis,.148,-.303-(j+.5)*l,width,.047,l-.001,boards)
  }
  // Diamond tile strip through the shadow of the porch. Turn the
  // same border into the side passages beyond the vestibule.
  t.box(0,.112,.072,2.112,.193,.658,lichen)
  for(let i=-6;i<=6;i++)for(let j=0;j<9;j++)
    t.box(i*.254,.174,-.412-j*.254,.252,.019,.252,(i+j)%2?lichen:plaster)
  for(const k of sides){
    const x=k*3.657
    t.box(x,.175,-13.321,1.034,.017,19.497,material('paint','#743b31'))
    for(const u of sides)t.box(x+u*.423,.186,-13.321,.024,.008,19.461,material('paint','#d6a962'))
  }
  // The exterior carries a plot footprint. Only the actual jambs,
  // walls, raised rostrum and occupied furniture block a walker.
  for(const k of sides){
    const wall=k*half-axis
    g.obstacle(wall-k*.119,-length/2,.272,length)
    const r=Math.abs(wall)
    g.obstacle(k*(r+.982)/2,-.156,r-.982,.318)
    g.obstacle(k*.983,-.731,.143,.989)
    t.box(k*1.128,1.101,-.346,.181,2.176,.121,walnut)
    t.box(k*(r-.323),.461,-length/2,.148,.656,length-.661,oak)
    t.box(k*(r-.376),.773,-length/2,.133,.086,length-.618,pine)
  }
  t.box(0,2.161,-.369,2.433,.198,.223,oak)
  g.obstacle(-axis,-length+.166,2*half,.338)
  g.obstacle(-axis,-27.398,2*half,6.273)
}

function seats(g){
  const w=5.964,n=17,back=6.165,step=.924
  for(const k of [-1,0,1]){
    const width=k?2.131:w,x=k*6.24
    const count=k<0?15:n
    const shells=[]
    for(let i=0;i<count;i++){
      const z=-back-i*step
      shells.push({x,y:pewBase,z,yaw:pi})
      // A narrow book-rest projects behind the seat, facing the row
      // following it. Do not close off the way round either end.
      if(!k&&i%3!==1){
        const u=i%3===0?.381:-1.04
        g.box(u,pewBase+.896,z+.062,.223,.049,.135,brown)
        g.box(u,pewBase+.904,z+.065,.227,.019,.143,plaster)
      }
    }
    for(const {x,y,z,yaw} of shells){
      const f=placed(g,x,z,yaw,y)
      pew(f,{width,colour:oak})
      f.box(0,.994,.017,width,.063,.127,pine)
      const divisions=Math.ceil(width/.861)
      for(let i=1;i<divisions;i++)f.box((i/divisions-.5)*width,.668,.001,.049,.514,.082,walnut)
      for(const side of sides){
        const end=face(f,side*width/2,.178,side*pi/2)
        rosette(end,{y:.854,z:.009,size:.134,colour:pine,petals:4})
      }
    }
    const depth=step*(count-1)+.707
    g.obstacle(x,-back+.098-depth/2,width,depth)
  }
}

// The arcades take the gallery on the projecting ring at the middle
// of each shaft. The gallery handrail stops on that same centreline.
function balustrade(f,w){
  const centres=Math.round(w/.273),step=w/centres
  const shade=retain(f,'chapel-gallery',380)
  shade.box(0,3.996,0,w,.343,.201,oak)
  shade.box(0,4.398,-.077,w,.765,.059,brown)
  for(const [y,d,h] of [[3.772,.271,.108],[3.839,.247,.061],[4.159,.264,.096],[4.811,.247,.097],[4.894,.277,.052]])
    shade.box(0,y,0,w,h,d,pine)
  const seats=Array.from({length:centres},(_,i)=>({x:step*(i+.5)-w/2,y:4.162}))
  repeatRelief(f,seats,h=>{
    const r=step/2
    const opening=[[-r+.034,.01],...cuspedHead(0,.429,r-.034,.154),[r-.034,.01]]
    const plate=[[-r,0],[-r,.625],[r,.625],[r,0]]
    const cut=stoneTrace(mouldings(h,280))
    cut.plane(oak,.072,plate,[opening])
    cut.bevel(pine,opening,.072,opening,-.051)
    mould(h,opening,[[-.014,.065],[0,.106],[.014,.106],[.025,.087]],pine)
    carving(h,{colour:edge,range:280}).block(-r,.302,.014,.037,.656,.101)
  })
}

function gallery(g,k,half,axis){
  const l=last-first,depth=half-axis*k-run-.233
  const centre=k*(run+depth/2)
  g.box(centre,3.79,-first-l/2,depth,.32,l,brown)
  for(let j=0;j<4;j++){
    const z=-first-bay*(j+.5)
    const f=face(g,k*run,z,-k*pi/2)
    const arch=archPath(0,top,bay/2,2.806,true,19)
    mould(f,arch,order)
    const trace=stoneTrace(mouldings(f,450))
    const outline=[...arch,[bay/2,seat+.158],[-bay/2,seat+.158]]
    trace.plane(plaster,-.008,outline)
    trace.bevel(bath,outline,-.008,outline,-.261)
    balustrade(f,bay)
    g.box(centre,3.564,z,depth,.153,.186,oak)
    for(const n of [0,1,2])g.box(centre,3.652,z+(n-1)*1.692,depth,.153,.131,pine)
    // The short blocks of benching in the gallery face inwards.
    for(let i=0;i<3;i++){
      const y=3.964+i*.163
      const h=placed(g,k*(run+1.171+i*.694),z,-k*pi/2,y)
      h.box(0,-i*.077,0,bay-.064,.228+i*.154,.762,brown)
      h.box(0,.46,.241,bay-.093,.073,.395,pine)
      h.box(0,.493,.049,bay-.141,.848,.089,oak,0,0,-.119)
    }
  }
}

function roof(g,half,axis,length){
  const pen=mouldings(g,850)
  for(const k of sides){
    const outer=half-k*axis
    // Bring the hipped shoulders of the street gable up to the underside
    // of the boarding. These stand behind, and outside, the six lights.
    const strip=(x,y)=>[k*x,y,-.378]
    pen(plaster,strip(1.235,13.269),strip(1.235,13.89),strip(3.841,11.367),strip(3.841,10.189))
    pen(plaster,strip(3.776,10.411),strip(3.776,11.469),strip(outer-.109,7.64),strip(outer-.109,7.367))
    pen(plaster,strip(3.822,7.383),strip(3.822,10.496),strip(outer-.109,7.415))
    g.box(k*3.871,7.413,-.419,.349,6.047,.268,plaster)
    // Chamfer the underside of the roof at the hammerbeam collar.
    const edge=[[0,13.604],[1.489,13.604],[run,10.618]]
    for(let i=0;i<2;i++){
      const [x,y]=edge[i],[u,h]=edge[i+1]
      const point=(t,z,d=0)=>[k*(x+(u-x)*t),y+(h-y)*t-d,z]
      const count=i===0?7:16
      for(let j=0;j<count;j++){
        const a=j/count,b=(j+1)/count
        pen(j%4===0?edgePaint:pine,point(a,-.273),point(a,-length+.271),point(b,-length+.271),point(b,-.273))
        if(j%4===0)g.beam(...point(a,-.32,.035),...point(a,-length+.309,.035),.098,oak)
      }
    }
    // Each cross pitch rises from its valley to the underside of the
    // main pitch. Trim along their actual shared diagonal so the crown
    // of a gallery light remains visible from below.
    const x=k*run,u=k*(outer-.244)
    pen(pine,[x,10.618,-.275],[u,7.498,-.275],[u,7.498,-first],[x,10.618,-first])
    for(let i=0;i<5;i++){
      const mid=-first-bay*(i+.5)
      for(const j of sides){
        const z=mid+j*bay/2,a=[x,10.618,z],b=[u,7.498,z],c=[x,10.618,mid],d=[u,10.618,mid]
        pen(edgePaint,a,b,c)
        pen(pine,b,c,d)
        g.beam(...b,...c,.093,oak)
        g.beam(...a,...b,.136,oak)
      }
      g.beam(x,10.57,mid,u,10.57,mid,.16,oak)
    }
  }
  for(let j=0;j<=4;j++){
    const z=-first-j*bay
    const f=face(g,0,z)
    for(const k of sides){
      const x=k*run
      shaft(f,x,0,pewBase,top,.184,j%2?rose:grey)
      f.obstacle(x,0,.546,.546)
      f.box(x,.417,0,.587,.514,.587,bath)
      revolve(f,bath,[[3.449,.194],[3.527,.282],[3.561,.282],[3.657,.337],[3.76,.345]],{x,steps:12,caps:true})
      f.box(x,(seat+top)/2,0,.247,seat-top,.377,plaster)
      f.box(x-k*.066,top,0,.511,.132,.572,bath)
      const draw=(a,b,w=.164)=>timber(f,[k*a[0],a[1],0],[k*b[0],b[1],0],{width:w,depth:.216,colour:oak})
      draw([run,top+.253],[run,seat])
      draw([run,seat],[1.49,13.431],.202)
      draw([run,seat],[2.824,seat],.269)
      draw([2.981,seat],[2.981,11.921])
      for(let n=1;n<4;n++)draw([2.971+n*.399,seat],[2.971+n*.399,11.922-n*.391],.085)
      brace(f,[x,8.033,0],[x*.943,9.793,0],[2.944*k,seat,0],{width:.193,depth:.189,colour:oak})
      pendant(f,2.951*k,seat-.069,0,{length:.383})
      for(const n of [0,1]){
        const r=run*.655+n*.138
        const bow=samples(18,t=>[k*(r*Math.cos(pi*t/2)),seat+(2.546+n*.139)*Math.sin(pi*t/2)])
        mould(f,bow,[[-.069,-.11],[-.069,.113],[-.047,.142],[.047,.142],[.069,.113],[.069,-.11]],n?pine:oak)
      }
    }
    timber(f,[-1.574,13.389,0],[1.574,13.389,0],{width:.213,colour:oak})
    pendant(f,0,13.369,0,{length:.391})
  }
}

// Restrained dark oak reredos. The surviving photograph has six
// traceried panels and a central pulpit below the circular light.
function platform(g){
  for(let j=0;j<3;j++)g.box(0,.19+.076*j,-27.21-.187*j,8.342-.128*j,.177+j*.152,5.885-.374*j,oak)
  const steps=face(g,0,-24.268)
  for(let j=0;j<3;j++)steps.box(0,.261+.149*j,-.377*j,8.375-.141*j,.044,.089,pine)
  const floor=.584
  for(const k of sides){
    const u=k*3.426
    for(let j=0;j<2;j++){
      const f=placed(g,u-k*.841*j,-27.645,-k*pi/2,floor+.129*j)
      f.box(0,-.024-j*.062,.291,3.825,.148+.123*j,.853,brown)
      stall(f,{width:3.619,height:1.493,seats:5,colour:oak})
    }
  }
  const rail=face(g,0,-24.942)
  for(const k of sides){
    rail.box(k*2.297,1.183,0,3.206,.071,.134,pine)
    for(let j=0;j<11;j++){
      const x=k*(.758+j*.308)
      revolve(rail,oak,[[.559,.058],[.691,.039],[.716,.051],[.778,.051],[.805,.026],
        [1.033,.025],[1.074,.046],[1.183,.046]],{x,steps:8,range:185})
    }
  }
  const screen=face(g,0,-30.051)
  screen.box(0,2.765,0,7.63,5.343,.187,brown)
  for(const y of [.826,1.291,5.028,5.323,5.527])screen.box(0,y,.091,7.764,.139,.263,oak)
  for(let j=-3;j<=3;j++){
    const f=face(screen,j*1.067,.112)
    panel(placed(f,0,0,0,.772),{width:.982,height:1.393,colour:oak})
    for(const k of sides){
      const x=k*.256
      mould(f,[[x-.236,2.02],...cuspedHead(x,4.303,.236,.347),[x+.236,2.02]],
        [[-.031,-.029],[-.031,.076],[.012,.103],[.027,.075],[.027,-.016]],pine)
    }
    mould(f,[[-.514,1.331],...archPath(0,4.242,.514,.722,true),[.514,1.331]],
      [[-.034,-.024],[-.034,.041],[-.013,.092],[.038,.092],[.049,-.019]],oak)
    rosette(f,{y:4.693,z:.017,size:.23,colour:pine})
  }
  const pulpit=placed(g,0,-27.445,0,floor)
  revolve(pulpit,walnut,[[0,.735],[.116,.735],[.168,.549],[.731,.517],[.928,.731],[.99,.762],
    [2.135,.762],[2.17,.831],[2.247,.831]],{steps:8,start:pi/8,caps:true,faceted:true})
  for(let i=0;i<8;i++){
    const f=placed(face(pulpit,0,0,i*pi/4),0,.709,0,1.028)
    panel(f,{width:.569,height:1.08,colour:oak})
    rosette(f,{y:.666,z:.077,size:.341,colour:pine})
  }
  for(let j=0;j<6;j++)pulpit.box(0,.076*(1+j),2.208-.275*j,1.126,.152*(j+1),.286,edge)
  const table=placed(g,0,-25.768,0,floor)
  table.box(0,.915,0,1.849,.088,.748,oak)
  for(const k of sides)for(const u of sides)
    revolve(table,brown,[[0,.082],[.116,.077],[.18,.046],[.66,.056],[.737,.091],[.922,.091]],
      {x:k*.75,z:u*.249,steps:12,caps:true})
  table.box(0,.965,0,.589,.014,.762,plaster)
  table.box(0,.79,.378,.587,.344,.019,plaster)
  table.cyl(0,1.118,.113,.039,.042,.263,bronze,10)
  table.box(0,1.39,.112,.049,.392,.048,bronze)
  table.box(0,1.464,.112,.247,.046,.048,bronze)
  const arch=archPath(0,6.618,4.214,5.642,true,24)
  const pen=stoneTrace(mouldings(g,650))
  const surround=[[-4.214,.17],...arch,[4.214,.17],[4.558,.17],[4.558,10.668],[1.472,13.57],
    [-1.472,13.57],[-4.558,10.668],[-4.558,.17]]
  pen.plane(plaster,-26.082,surround)
  pen.bevel(plaster,surround,-26.082,surround,-26.553)
  const f=face(g,0,-26.082)
  mould(f,arch,order)
  for(const k of sides)shaft(f,k*4.306,0,.533,6.618,.168,grey)
}

// The pipe front in 632280 is on the south, its tall centre broken
// into ranks beneath the end of the gallery. Each pipe has its own foot,
// languid, mouth and lip. This is a visual model of the case only.
function organ(g){
  const t=face(g,-4.311,-26.283,pi*.374)
  t.box(0,2.127,-1.744,4.148,4.103,2.973,walnut)
  t.box(0,5.492,-.716,4.197,5.291,1.164,brown)
  for(const y of [2.807,3.031,3.246])t.box(0,y,-.244,4.361,.132,.876,edge)
  const silver=material('lead','#afa99d')
  for(let j=-2;j<=2;j++){
    const x=.792*j,count=j%2?7:5
    const h=j===0?9.161:j%2?7.104:8.339
    const q=face(t,x,j%2?-.057:.182)
    for(const k of sides)q.box(k*.382,(h+3)/2,-.024,.074,h-3,.141,oak)
    for(let i=0;i<count;i++){
      const u=.691*((i+.5)/count-.5),r=.311/count
      const a=h-.119-Math.abs(i-(count-1)/2)*.233
      revolve(q,silver,[[3.282,r*.26],[3.611,r],[3.777,r],[a,r]],
        {x:u,steps:12,creases:[1],caps:true})
      q.box(u,3.692,r,.031+r,.147,.017,iron)
      q.box(u,3.783,r,.03+r,.027,.023,bronze)
    }
    q.box(0,h,.028,.868,.168,.291,pine)
    q.box(0,3.239,.042,.853,.221,.303,oak)
    q.box(0,3.382,.08,.883,.061,.217,pine)
    for(const k of sides)pendant(q,k*.371,3.113,.091,{length:.314})
  }
}

export function nave(s,{axis,half,length}){
  const g=face(s,axis,0)
  floor(g,half,length,axis)
  roof(g,half,axis,length)
  for(const k of sides)gallery(g,k,half,axis)
  const end=face(g,0,-first,pi)
  balustrade(end,2*run)
  g.box(0,3.791,-2.227,2*run,.329,3.918,oak)
  for(let j=0;j<7;j++)g.box(0,3.573,-.564-j*.533,2*run,.142,.163,pine)
  // Enclose the two stair volumes. Neither gallery stair is a public
  // route in this reconstruction. The side porches retain closed leaves.
  for(const k of sides){
    const w=half-k*axis-run
    g.obstacle(k*(run+w/2),-first/2,w,first)
    g.box(k*run,1.892,-first/2,.173,3.663,first,plaster)
    g.box(k*(run+w/2),1.893,-first,w,3.657,.185,plaster)
    g.box(k*(run+w/2),3.792,-first/2,w,.331,first,oak)
  }
  seats(g)
  platform(g)
  organ(g)
}
