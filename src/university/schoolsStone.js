import {approach,landing} from '../survey/examinationPorch.js'
import {stairs} from '../architecture/circulation/stairs.js'
import {flutedRespond} from '../architecture/classical/pilaster.js'
import {placed} from '../core/placement.js'
import {schoolsArms} from './schoolsArms.js'
import {scholars} from './schoolsScholars.js'
// Jackson's Examination Schools. Street View July 2026, 861.96,251.34 and
// 871.75,253.30. The High has paired lights in the hall, 1+3+1 in the bays.
// March 2026, 905.42,302.86 for the court. Profiles and lead spacing inferred.
import {Color} from 'three'
import {face,pi,sides,trim,stone,ash} from '../architecture/range.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {glassFaces,openingContour} from '../architecture/masonry/deepOpening.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {samples,revolve,sweep,loft} from '../architecture/geometry/surfaces.js'
import {sill,entablature,profiledCornice,pediment} from '../architecture/classical/portico.js'
import {acanthus,column} from '../architecture/classical/orders.js'
import {finial} from '../architecture/roofs/crowns.js'
import {carving,blade,scroll} from '../architecture/ornament/relief.js'
import {downpipe} from '../architecture/roofs/rainwater.js'
import {boss,shield} from '../architecture/ornament/sculpture.js'

const pale=new Color('#decba7'),bed=new Color('#b39a77')
const glass=new Color('#809194'),leadColour=new Color('#55585a')
const rect=(x,b,t,w)=>[[x-w/2,b],[x-w/2,t],[x+w/2,t],[x+w/2,b]]
const round=(x,b,t,w,h)=>openingContour({x,width:w,sill:b,head:t,rise:h,steps:4})

export function string(f,w,y,z=0,back=0){
  const r=w/2,p=profile(-.04,0,.004).projection(.168).fillet(.041).ovolo(.06,.057)
    .projection(.042).fillet(.068).weather(.23,.057)
  course(f,pale,back?[[-r,y,-back],[-r,y,z],[r,y,z],[r,y,-back]]:[[-r,y,z],[r,y,z]],p.points)
}

// Registers run upwards. Blind panels are rebated in the same stone plate
// as the glazed lights, so the thick piers remain continuous across them.
export function lights(f,id,x,w,n,base,rows,group='pairs'){
  const top=rows.at(-1)[0],h=top-base,bay=group==='bay'
  const gaps=Array.from({length:n-1},(_,i)=>bay?(i===0||i===n-2):group==='pairs'&&i%2===1)
  const bar=.103,extra=.131,d=(w-bar*(n+1)-extra*gaps.filter(Boolean).length)/n
  f.opening({id,x,y:(base+top)/2,width:w,height:h,lights:n,bars:rows.length-1,kind:'tracery',
    rise:rows.at(-1)[1]||0},()=>{
    const g=face(f,x,0),trace=stoneTrace(mouldings(g,900)),glaze=stoneTrace(glassFaces(g,900))
    const lead=mouldings(g,100),outline=rect(0,base,top,w),holes=[],piers=[]
    let u=-w/2+bar+d/2
    for(let i=0;i<n;i++){
      let low=base+.083
      for(const [t,rise,blind] of rows){
        const path=rise?round(u,low,t-.067,d,rise):rect(u,low,t-.067,d)
        holes.push(path)
        const inner=insetContour(path,.034),back=blind?.011:-.106
        trace.bevel(pale,path,.113,inner,.067)
        trace.bevel(bed,inner,.067,inner,back)
        if(blind)trace.plane(bed,back,inner)
        else{
          glaze.plane(glass,back,inner)
          const [[a,b],[,spring]]=inner,c=inner.at(-1)[0]
          for(let v=b+.262;v<spring-.045;v+=.262)
            lead(leadColour,[a,v,-.092],[a,v+.021,-.092],[c,v+.021,-.092],[c,v,-.092])
          for(let j=1;j<4;j++){
            const m=a+(c-a)*j/4
            lead(leadColour,[m,b,-.09],[m,spring,-.09],[m+.021,spring,-.09],[m+.021,b,-.09])
          }
        }
        low=t+.067
      }
      if(gaps[i])piers.push(u+(d+bar+extra)/2)
      u+=d+bar+(gaps[i]?extra:0)
    }
    trace.plane(pale,.113,outline,holes)
    trace.bevel(bed,outline,.113,outline,-.14)
    for(const m of [-w/2,...piers,w/2]){
      sweep(g,pale,[[m,base,.098],[m,top,.098]],[[-.093,0],[-.093,.042],[-.066,.059],
        [-.052,.089],[.052,.089],[.066,.059],[.093,.042],[.093,0]],{up:[0,0,1],caps:true})
    }
    sill(g,{width:w+.32,y:base,style:'victorian'})
    string(g,w+.32,top-.015)
  })
}

export {highLights,returnLight} from './schoolsWindows.js'

export function order(f,positions,height,radius,flutes=0){
  const spec={height,radius,order:'corinthian',flutes}
  repeatRelief(f,positions,g=>column(g,spec),g=>column(g,{...spec,distant:true}))
}

export function arcade(f,width,y,height,count,depth=.237,colour=pale){
  const trace=stoneTrace(mouldings(f,960)),outline=rect(0,y,y+height,width),pitch=width/count
  const holes=Array.from({length:count},(_,i)=>round((i+.5-count/2)*pitch,y+.083,y+height-.076,
    pitch*.708,Math.min(pitch*.354,height*.38)))
  for(const z of [0,-depth])trace.plane(colour,z,outline,holes)
  for(const path of [outline,...holes])trace.bevel(colour,path,0,path,-depth)
  for(let i=1;i<count;i++)f.box((i-count/2)*pitch,y+height-.072-Math.min(pitch*.354,height*.38),
    -depth/2,pitch*.415,.078,depth+.088,trim)
}

export function frieze(f,width,y,z,centres=[0]){
  const n=Math.round(width/.41)
  for(const x of centres)f.box(x,y,z-.044,width,.354,.108,stone)
  const positions=centres.flatMap(x=>Array.from({length:n},(_,i)=>({x:x+width*((i+.5)/n-.5),y,z:z+.01})))
  repeatRelief(f,positions,g=>{
    const sprig=carving(g,{size:.35,range:85})
    for(const k of sides)sprig.slab([[0,0],[.16*k,.32],[.46*k,.39],[.33*k,.16],[.5*k,.05],
      [.28*k,-.117],[.373*k,-.35],[.13*k,-.29]],0,.129,.027)
  })
}

// The arch soffit carries four longitudinal rows of sunk panels. Work in
// angle and depth so that the ribs meet the spring and both arch orders.
function vault(p){
  const r=1.185,h=3.772
  const point=(a,z,d=0)=>[-(r+d)*Math.cos(a),h+(r+d)*Math.sin(a),z]
  const arc=samples(32,t=>point(t*pi,0))
  const path=[...arc.map(([x,y])=>[x,y]),[3.12,h],[3.12,5.243],[-3.12,5.243],[-3.12,h]]
  const trace=stoneTrace(mouldings(p,900))
  trace.plane(pale,0,path)
  trace.plane(bed,-2,path)
  trace.bevel(bed,path,0,path,-2)
  sweep(p,pale,arc,[[0,0],[0,.129],[-.041,.154],[-.092,.154],[-.12,.094],[-.177,.094],
    [-.204,.158],[-.25,.175],[-.25,0]],{up:[0,0,1],caps:true})
  for(let i=0;i<10;i++)for(let j=0;j<4;j++){
    const ring=(m,d)=>[[i+m,j+m],[i+m,j+1-m],[i+1-m,j+1-m],[i+1-m,j+m]]
      .map(([u,v])=>point(u*pi/10,-v/2,d))
    loft(p,bed,[ring(0,-.051),ring(.069,-.051),ring(.118,-.019)],{smooth:false,range:110})
  }
  carving(p,{y:4.981}).slab([[-.081,-.123],[-.143,.26],[.143,.26],[.081,-.123]],0,.228,.021)
}

export function scholarPanel(f,k){
  const p=face(f,0,2),x=k*2.21,y=4.492
  f.part(k<0?'examination':'graduation',{kind:'relief',x,y,z:2,width:1.436,height:1.229})
  const path=rect(x,y-.488,y+.488,1.19).map(([u,v])=>[u,v,0])
  const mould=profile(0,0,.003).line(-.024,.102).ovolo(-.021,.018)
    .projection(-.013).fillet(.026).cavetto(-.028,.036).projection(-.031).fillet(-.182)
  sweep(p,pale,path,mould.points,{up:[0,0,1],loop:true})
  scholars(p,k)
}

// Keep the small teeth in the relief batch. Isolated boxes this small
// are culled by the touch renderer even when the viewer is close.
function dentilBand(p,edge,spacing,height){
  const placements=[]
  return {
    band:{edge,spacing,emit(g,y){
      const [x,z]=g.point(0,0)
      placements.push({x,y,z,yaw:g.yaw-p.yaw})
    }},
    finish(){
      repeatRelief(p,placements,g=>carving(g,{range:85}).block(0,height/2,-.006,spacing*.57,height,.053))
    }
  }
}

// High Street, west oblique. The lower bed rolls out over the columns,
// breaks forward over the pier, then returns round the console plinth.
function impost(p,k){
  const plan=[[1.18,-2],[1.18,.224],[2.693,.224],[2.693,.283],[3.241,.283],
    [3.241,.051],[3.684,.051],[3.684,-.771],[3.241,-.771],[3.241,-2]]
  if(k<0)plan.reverse()
  const bed=profile(-.037,0).projection(.066).fillet(.041).projection(.023).fillet(.046)
    .projection(.021).fillet(.034).astragal(.012).torus(.057,.201).fillet(.025)
    .ovolo(.032,.032).fillet(.021)
  const teeth=dentilBand(p,bed.points.length-1,.069,.068)
  bed.fillet(.069).projection(.054).fillet(.019).cymaReversa(.057,.055)
    .fillet(.023).projection(.041).fillet(.043).weather(.139,.027)
  profiledCornice(p,{path:plan.map(([x,z])=>[k*x,3.112,z]),section:bed.points,
    bands:[teeth.band]})
  teeth.finish()
}

// The carved bed and the dentil course follow the same projecting ends.
// Set the stalks into the recessed frieze so the relief casts its own shadow.
function porchCornice(p){
  const half=[[1.47,.061],[1.47,.012],[3.12,.012],[3.12,-1.476],[3.47,-1.476],[3.47,-2]]
  const plan=[...half.slice().reverse().map(([x,z])=>[-x,z]),...half]
  const mould=profile(-.034,0).projection(.112).fillet(.046).projection(.038).fillet(.048)
    .projection(.024).fillet(.024).astragal(.012).ovolo(.038,.037).fillet(.018).projection(-.073)
  const leaves=mould.points.length-1
  mould.fillet(.286).projection(.068).fillet(.019)
  const teeth=dentilBand(p,mould.points.length-1,.067,.056)
  mould.fillet(.057).projection(.052).fillet(.019)
  const blocks=mould.points.length-1
  mould.fillet(.07).projection(.09).fillet(.024).cymaRecta(.035,.035).fillet(.021).weather(.174,.027)
  const vines=[]
  profiledCornice(p,{path:plan.map(([x,z])=>[x,5.215,z]),section:mould.points,bands:[
    {edge:leaves,spacing:.292,emit(g,y){
      const [x,z]=g.point(0,0)
      vines.push({x,y:y+.143,z,yaw:g.yaw-p.yaw})
    }},
    teeth.band,
    {edge:blocks,spacing:.233,emit(g,y){
      course(g,pale,[[-.044,y,0],[.044,y,0]],profile(-.009,0).projection(.061)
        .cymaReversa(.041,.045).fillet(.025).points)
    }}
  ]})
  teeth.finish()
  repeatRelief(p,vines,g=>{
    const v=carving(g,{range:85,colour:'#e1c799'})
    v.tube(samples(12,t=>[.302*(t-.5),.056*Math.sin(t*2*pi),.032]),.016,{steps:5})
    for(const k of sides){
      const a=k<0?pi:0
      blade(v.child(-.108*k,-.019*k,.023,.184,a-.72),{width:.69,lobes:3,veins:false,curl:.34})
      blade(v.child(.119*k,-.026*k,.024,.159,a+.348),{width:.71,lobes:3,veins:false,curl:.25})
      blade(v.child(-.022*k,.023*k,.041,.137,a-.415),{lobes:2,veins:false})
    }
    v.oval(0,0,.064,.033,.031,.031,6)
  })
  for(const k of sides)p.box(k*3.284,5.561,-1.74,.389,.692,.525,ash)
}

// Extrude the S cheek and carry raised rolls along the depth of the
// double volute. Mirror the signed section with the path at the east end.
function consoleStone(p,k){
  const x=3.105,y=3.769
  const lower=samples(27,t=>{
    const a=pi*(1.156*t-.5)
    return [.373+.284*Math.cos(a),.302+.302*Math.sin(a)]
  })
  const upper=samples(16,t=>{
    const a=pi*(1.24*t-.43)
    return [.101+.113*Math.cos(a),1.182+.113*Math.sin(a)]
  })
  const spine=[...lower,[.185,.681],[.143,.788],[.126,.907],...upper]
  const outline=[[0,0],...spine,[-.027,1.231],[-.027,0]]
  const g=carving(p,{x:k*x,y,z:-.676,colour:'#c6ad87'})
  g.slab(outline.map(([a,b])=>[a*k,b]),0,.664,.014)
  const path=spine.map(([u,v])=>[k*(x+u),y+v,-.012])
  const roll=profile(-.012,-.666,.003).projection(.031).fillet(.034)
    .torus(.021,.048).fillet(.016).torus(.028,.188).fillet(.016)
    .torus(.018,.063).fillet(.016).torus(.028,.188).fillet(.016)
    .torus(.021,.048).fillet(.034).projection(-.031)
  sweep(p,pale,path,roll.points.map(([d,h])=>[k*d,h]),{up:[0,0,1],caps:true,closed:true,range:185})
  const cheek=carving(p,{x:k*x,y,z:-.011,range:115})
  for(const [u,v,r,start] of [[.373,.302,.276,.5],[.101,1.182,.103,-.5]]){
    cheek.tube(samples(54,t=>{
      const a=pi*(start+3.46*t),d=r*(1-.92*t)
      return [k*(u+d*Math.cos(a)),v+d*Math.sin(a),.024]
    }),r*.105,{steps:7,scale:t=>1-.53*t,caps:true})
    cheek.oval(k*u,v,.028,r*.112,r*.112,.024)
  }
  cheek.tube([[k*.036,.067,.022],[k*.114,.347,.023],[k*.078,.558,.027],
    [k*.101,.739,.024],[k*.041,1.082,.023]],.018)
  for(const [u,v,l,a] of [[.047,.038,.236,-.47],[.095,.315,.195,.18],[.073,.503,.234,-.422],
    [.083,.684,.198,.25],[.068,.76,.263,-.194],[.154,.559,.167,-1.07]])
    blade(cheek.child(k*u,v,.021,l,a*k),{width:.545,lobes:3,curl:.209})
  // A foliate outlet feeds a swan neck between the console and the
  // back step. Keep the pipe behind the plinth's projecting return.
  const side=face(p,k*3.12,-1.147,k*pi/2)
  boss(side,{y:5.366,z:.129,size:.455,mask:true,range:85})
  const iron=new Color('#414039')
  const neck=samples(9,t=>[0,5.188+.102*Math.cos(t*pi/2),.306+.159*Math.sin(t*pi/2)])
  downpipe(side,{head:false,colour:iron,radius:.049,path:[
    ...neck,...samples(10,t=>[0,5.188-.311*t,.411+.054*Math.cos(pi*t)]).slice(1),
    [0,4.667,.357],[0,4.467,.413],[0,.202,.413],[0,.114,.526]
  ]})
  for(const h of [4.819,4.857])side.cyl(0,h,.357,.064,.064,.021,iron,14)
  const post=face(p,k*3.431,-.128)
  post.box(0,1.306,-.231,.507,3.612,.824,ash)
  for(const h of [.084,.432])string(post,.514,h,.169,.597)
  impost(p,k)
  for(const u of [1.497,2.925]){
    const s=face(p,k*u,.124)
    // Curved side cheeks and two raised ribs meet the projecting tablet.
    const stem=profile(-.125,0,.003).projection(.172).fillet(.048)
      .cymaRecta(.124,.392).ovolo(.031,.075).fillet(.061).projection(-.327)
    course(s,pale,[[-.089,4.575,0],[.089,4.575,0]],stem.points)
    for(const j of sides){
      const rib=stem.points.slice(1,-1).map(([d,y])=>[j*.043,4.575+y,d])
      sweep(s,bed,rib,[[-.016,0],[-.012,.019],[.012,.019],[.016,0]],{up:[1,0,0]})
      scroll(face(s,j*.091,.132,j*pi/2),{y:5.044,size:.183,range:96})
      blade(carving(s,{x:.044*j,y:4.575,z:.052,size:.173,angle:pi+j*.23,range:95}),{lobes:3})
    }
    s.box(0,5.229,.047,.222,.189,.239,trim)
  }
}

function porchScreen(p,k){
  const x=k*2.154
  arcade(face(p,x,.169),1.467,5.906,.849,4)
  const end=face(p,k*2.979,-.033)
  end.box(0,6.334,0,.442,.983,.57,stone)
  end.box(0,6.322,.286,.302,.621,.029,'#937c60')
  end.cyl(0,6.345,.311,.103,.103,.053,trim,16,0,pi/2)
  for(const j of sides)end.box(.169*j,6.322,.305,.042,.699,.072,trim)
  string(end,.478,6.655,.265,.231)
  finial(end,{y:6.846,height:1.143})
  // The return arcade dies into a tall stepped respond against the
  // hall. The middle window starts behind the parapet between them.
  const respond=face(p,k*3.142,-1.791)
  respond.box(0,7.296,0,.693,2.869,.473,ash)
  arcade(face(respond,0,.31),.698,5.906,.849,3,.091)
  for(const y of [6.697,8.416,8.881])string(respond,.808,y,.305,.224)
  respond.box(0,8.758,0,.733,.377,.54,stone)
  loft(respond,pale,[[9.061,.379,.302],[9.341,.307,.171],[9.914,.264,.212]]
    .map(([y,r,z])=>[[-r,y,-.213],[-r,y,z],[r,y,z],[r,y,-.213]]),{smooth:false,caps:true})
  const side=face(p,k*3.056,-1.157,k*pi/2)
  arcade(side,1.69,5.906,.849,4)
  string(side,1.69,6.696)
  for(let i=-1;i<=1;i++){
    const u=x+i*1.467/4
    for(const j of [-1,0,1])p.cyl(u+.029*j,6.271,.174,.011,.011,.566,stone,6)
    p.box(u,6.03,.139,.138,.096,.109,trim)
  }
}

// July 2026, 871.75,253.30. The round columns stand at the front.
// The panelled back wall has a pair of broad square fluted responds.
function porchLanding(f){
  const {front,tread,count,width,rise}=approach
  const sections=Array.from({length:count+1},(_,i)=>sides.map(k=>[k*width/2,front-tread*i]))
  stairs(f,{sections,rise,guards:[],colour:trim,thickness:rise})
  f.box(0,rise/2-.088,landing/2,width,rise+.176,landing,stone)
  const draw=mouldings(f,120)
  for(let i=-7;i<=7;i++)for(let j=0;j<5;j++){
    const x=i*.344,z=.174+j*.344
    draw(bed,[x-.089,rise+.003,z],[x,rise+.003,z-.089],[x+.089,rise+.003,z],[x,rise+.003,z+.089])
  }
}

function respond(f,k){
  const x=k*1.514
  const g=face(f,x,0)
  f.obstacle(x,.205,.565,.414)
  g.box(0,.546,.202,.566,.174,.437,stone)
  const path=y=>[[-.244,y,0],[-.244,y,.372],[.244,y,.372],[.244,y,0]]
  course(g,pale,path(.618),profile(-.053,0).projection(.106).fillet(.034)
    .ovolo(-.035,.044).astragal(.016).fillet(.032).points)
  flutedRespond(placed(f,x,0,0,.75),{width:.467,depth:.371,height:2.023})
  course(g,bed,path(2.761),profile(-.071,0).projection(.109).fillet(.026)
    .projection(-.023).fillet(.082).ovolo(.068,.146).fillet(.047).projection(.036).fillet(.052).points)
  for(const j of [-1,0,1]){
    const side=face(g,j*.251,.371-Math.abs(j)*.187,j*pi/2)
    const pitch=j?.091:.113
    for(let i=-1;i<=1;i++){
      const leaf=face(side,i*pitch,0)
      acanthus(leaf,{y:2.855,radius:.062,height:.182,width:pitch*1.16})
      acanthus(leaf,{y:2.833,radius:.042,height:.114,width:pitch*.78,colour:trim})
      leaf.cyl(0,2.811,.027,.019,.019,.021,trim,8,0,pi/2)
    }
    for(const a of sides)scroll(side,{x:pitch*1.61*a,y:3.026,z:.104,size:.119,range:96})
  }
  roundPanel(face(f,k*2.235,.013),.885)
  roundPanel(face(f,k*2.687,1.045,-k*pi/2),1.908)
}

function roundPanel(panel,w){
  for(const j of sides){
    const y=1.904+j*.565
    panel.box(0,y,.019,w,.038,.048,trim)
    panel.box(0,y+j*.047,.016,w,.026,.038,stone)
    panel.box(j*(w/2-.032),1.904,.019,.042,1.156,.048,trim)
    panel.box(j*(w/4+.154),1.904,.022,w/2-.308,.048,.062,stone)
    panel.box(0,1.904+j*.433,.022,.052,.272,.062,trim)
  }
  panel.cyl(0,1.904,.048,.277,.277,.054,'#55695e',28,0,pi/2)
  const boss=carving(panel,{y:1.904,z:.077,size:.439,colour:'#778671',range:65})
  for(let i=0;i<8;i++)blade(boss.child(0,0,0,.45,i*pi/4),{lobes:2,veins:false,curl:.063})
  const ring=samples(28,t=>[.289*Math.cos(2*pi*t),1.904+.289*Math.sin(2*pi*t),.036],true)
  sweep(panel,pale,ring,[[-.079,-.036],[-.079,.027],[-.046,.029],[-.038,.068],[-.014,.074],[.022,.013]],
    {loop:true,up:[0,0,1]})
}

export function porch(f){
  const p=face(f,0,2)
  f.part('portico',{kind:'porch',x:0,y:4.79,z:2,width:6.65,height:9.58})
  f.door({id:'main-door',x:0,width:2.356,height:3.31,sill:.462,kind:'panelled',paint:'#57402e',
    trim:'#a99372',paired:true,fanlight:'round',fanHeight:1.185})
  f.footprint(0,1,6.38,2)
  porchLanding(f)
  const shafts=[]
  for(const k of sides){
    f.obstacle(k*3.189,1,.99,2.37)
    respond(f,k)
    p.box(k*2.967,1.402,-.877,.548,3.42,2.32,ash)
    p.box(k*2.156,3.452,-.894,1.955,.628,2.235,stone)
    for(const m of [1.436,2.517]){
      const x=k*m
      p.box(x,.144,.011,.586,.673,.608,trim)
      shafts.push({x,y:.464,z:.043})
      f.obstacle(x,2.043,.586,.608)
    }
    scholarPanel(f,k)
    f.part(k<0?'east-console':'west-console',{kind:'console',x:k*3.392,y:4.553,z:1.78,width:2.61,height:3.41})
    consoleStone(p,k)
    p.box(k*3.013,4.482,.07,.221,1.449,.271,trim)
    porchScreen(p,k)
    const side=face(p,k*3.249,-1.325,k*pi/2)
    string(side,1.353,.411)
  }
  order(p,shafts,2.648,.167)
  vault(p)
  p.box(0,5.565,-.994,6.273,.661,2.014,ash)
  porchCornice(p)
  for(const i of [-2,-1,0,1,2]){
    const x=i*1.469
    p.box(x,5.563,.191,.267,.288,.098,stone)
    p.cyl(x,5.563,.249,.111,.111,.062,trim,14,0,pi/2)
    p.ball(x,5.563,.284,.078,.078,.048,ash)
  }
  for(const k of sides)string(face(p,k*2.312,0),1.702,6.696,.126)
  armorial(f)
}

export function armorial(f){
  f.part('arms',{kind:'relief',x:0,y:7.925,z:2,width:3.36,height:4.04})
  schoolsArms(face(f,0,2))
}

export function roundel(f,x,y,r){
  const g=carving(f,{x,y,z:.041,size:r})
  const ring=samples(22,t=>[Math.cos(2*pi*t),Math.sin(2*pi*t),.103],true)
  g.slab(ring.map(([u,v])=>[u,v]),0,.107)
  g.tube(ring,.094,{loop:true})
  shield(f,{x,y,z:.041+r*.112,size:r*1.246})
}

export function gable(f){
  const w=f.w
  for(const y of [.687,1.168,4.787,5.126,12.644])string(f,w,y)
  for(const i of [-1,0,1])lights(f,'ground-'+(i+2),i*w*.237,1.971,2,1.583,[[3.217],[4.256]])
  lights(f,'great-window',0,5.633,6,6.415,[[8.284],[10.234],[12.089,.331]])
  lights(f,'attic',0,1.796,3,15.352,[[16.996,.205]],'single')
  entablature(f,{y:12.273,width:6.267,depth:.253,height:.541,dentils:.164})
  pediment(f,{y:12.944,z:.338,width:6.643,rise:1.855})
  shield(f,{y:13.667,z:.318,size:.973})
  for(let i=-2;i<=2;i++)roundel(f,i*1.069,5.857,.346)
  const rake=[[-w/2,13.134,.064],[0,18.976,.064],[w/2,13.134,.064]]
  course(f,pale,rake,[[-.386,0],[.126,0],[.126,.086],[.213,.141],[.213,.226],[-.386,.226]])
  for(const k of sides){
    roundel(f,k*w*.337,10.955,.662)
    finial(face(f,3.086*k,.194),{y:13.074,height:1.021,radius:.139})
    const x=k*(w/2-.418)
    revolve(f,pale,[[.02,.657],[4.745,.657],[4.873,.778],[5.231,.778],[5.414,.647],
      [12.583,.647],[12.823,.767],[13.149,.767],[13.269,.563],[14.586,.563],
      [14.696,.642],[14.788,.642],[14.914,.509],[15.38,.509],[15.49,.58],[16.257,.116]],
      {x,z:-.236,steps:8,start:pi/8,faceted:true,caps:true})
    finial(face(f,x,-.236),{y:16.191,height:1.239,radius:.146})
  }
  finial(f,{y:19.039,height:1.476})
}
