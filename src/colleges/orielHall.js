import {Color} from 'three'
import {building} from '../architecture/building.js'
import {run,face,pi,sides,ash,trim,stone,iron,lead,gradedSill} from '../architecture/range.js'
import {gableFace} from '../architecture/gable.js'
import {material} from '../architecture/materials.js'
import {stoneLight} from '../architecture/stoneRange.js'
import {gothicOrder} from '../architecture/gothic/orders.js'
import {traceryLayout,piercedTracery,roundel,cuspedHead} from '../architecture/gothic/tracery.js'
import {facetedBay} from '../architecture/masonry/facetedBay.js'
import {openingContour,wallOpening} from '../architecture/masonry/deepOpening.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {archPath,section} from '../architecture/profiles.js'
import {profile} from '../architecture/geometry/moulding.js'
import {sample,through} from '../architecture/geometry/sketch.js'
import {revolve} from '../architecture/geometry/surfaces.js'
import {finial,dome} from '../architecture/roofs/crowns.js'
import {drapedStatue,seatedStatue} from '../architecture/ornament/figureRelief.js'
import {arms,inscription,shield} from '../architecture/ornament/sculpture.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {carving,rosette} from '../architecture/ornament/relief.js'
import {stairs,balustrade} from '../architecture/circulation/stairs.js'
import {placed} from '../core/placement.js'
import {hallFrom,hallTo,porchX,orielApproach,orielYardStair,hallDepth,yardBase} from '../survey/orielPorch.js'

const source='OS city sheet. Picture Oxon POX0064457, POX0064458 (1900–10), POX0075998 (1890–1900), POX0594207. Taunt HT00116 catalogue. Geograph 1325069.'
const wall=material('ashlar',ash),dress=material('ashlar',trim),roof=material('slate','#706c64')
const pale=new Color(trim),buff=new Color(ash),metal=new Color(lead)
const lip=profile(-.01,-.044).projection(.081).ovolo(.072,.057).fillet(.034).weather(.145,.043).points
const base=-1.24
function spec(id,depth,eaves,rise,inferred){
  return {id:'oriel/'+id,period:1900,wall,base,depth,eaves,roof:{rise,cover:roof},source,inferred}
}

// POX0064458. A pointed oval and two small curved triangles sit above
// three cusped lights. The little crosses are cut through the spandrels.
function plate(){
  const layout=traceryLayout({width:2.58,height:4.42,rise:1.68,design:{blind:true}})
  layout.holes.length=0
  const add=(mouth,glass='#394249',maxBevel=.016)=>layout.holes.push({mouth,glass,maxBevel})
  for(let i=-1;i<=1;i++){
    const x=i*.808
    add([[x-.345,.116],...cuspedHead(x,2.596,.345,.418,5),[x+.345,.116]])
  }
  const lens=parts=>sample(parts.map(p=>through(...p)),.003)
  const top=[0,4.186],bottom=[0,3.162]
  add(lens([[top,[-.31,3.67],bottom],[bottom,[.31,3.67],top]]),'#52606b')
  for(const k of sides){
    const a=[k*.416,3.885],b=[k*.578,3.326],c=[k*1.062,3.073]
    add(lens([[a,[k*.45,3.59],b],[b,[k*.827,3.186],c],[c,[k*.797,3.545],a]]))
    add(roundel(k*.401,3.048,.162,4),'#495563',.009)
  }
  return layout
}

function windows(f,order){
  const axes=[-9.14,-5.68,-2.21,2.21,5.68,9.14].map(a=>a+porchX)
  const layout=plate(),sill=3.972
  repeatRelief(f,axes.map(x=>({x,y:sill})),g=>piercedTracery(g,layout,{stone:dress,wall,pitch:0}))
  for(const [i,x] of axes.entries()){
    f.opening({id:'court-'+i,kind:'tracery',x,y:sill+2.21,width:2.58,height:4.42,rise:1.68,lights:3,bars:0},()=>{})
    order.label(f,{x,spring:sill+2.74,width:2.854,rise:1.844})
    f.box(x,sill-.046,.054,2.959,.149,.381,dress)
    const bars=carving(f,{x,y:sill,z:-.111,colour:iron,range:410})
    for(const u of [-.808,0,.808]){
      for(let j=1;j<=7;j++)bars.block(u,.097+j*.314,0,.688,.032,.042)
      for(const k of sides)bars.block(u+k*.115,1.35,0,.015,2.54,.026)
    }
    bars.block(0,3.673,0,.604,.034,.039)
    bars.block(0,3.673,0,.03,1.019,.037)
  }
}

// Stepped ogees in POX0064457, also shown in POX0075998. The other
// photograph POX0064458 shows the bare triangular pitches behind them.
function gablet(f){
  const edge=[[1.449,0],[1.449,.41],[1.21,.41],[1.21,.591],[1.135,.798],[.971,.953],
    [.882,.976],[.882,1.342],[.568,1.342],[.524,1.532],[.426,1.697],[.218,1.889],[.108,2.117]]
  const path=[...edge.map(([x,y])=>[-x,y]),...edge.slice().reverse()]
  const draw=mouldings(f,930),trace=stoneTrace(draw)
  trace.plane(buff,.026,path)
  trace.plane(buff,-.26,path)
  trace.bevel(buff,path,.026,path,-.26)
  section(path,lip,draw.bind(null,pale))
  finial(f,{y:2.14,height:.63,radius:.132,colour:pale})
}

function lantern(f,x){
  const g=face(f,x,-5.02)
  revolve(g,metal,[[12.92,1.171],[13.96,1.04],[14.03,1.141],[14.119,1.141],[14.2,.966],
    [15.31,.966],[15.36,1.124],[15.47,1.124]],{steps:8,start:pi/8,caps:true,faceted:true})
  for(let i=0;i<8;i++){
    const a=i*pi/4,p=face(g,.967*Math.sin(a),.967*Math.cos(a),a)
    p.box(0,14.725,-.028,.779,1.173,.074,'#2e353b')
    for(const u of [-.389,0,.389])p.box(u,14.74,.034,.069,1.251,.076,stone)
    for(const y of [14.157,14.734,15.324])p.box(0,y,.018,.848,.091,.134,lead)
  }
  dome(g,{y:15.463,radius:1.142,rise:.79,style:'ogee',seams:8,oculus:.088})
  finial(g,{y:16.198,radius:.123,height:1.182,colour:metal})
}

function bay(model,f,order,k){
  const x=porchX+k*12.168,g=face(f,x,0)
  const plan=[[-1.771,0],[-1.771,.23],[-1.051,1.47],[1.051,1.47],[1.771,.23],[1.771,0]]
  const bay=facetedBay(model,g,{id:k<0?'dais':'chapel-bay',plan,front:2,base,top:9.32,wall})
  g.block(0,.701,2.636,1.402)
  for(const y of [2.376,3.621,5.941,8.235,9.244])bay.band(y,pale,lip)
  bay.front.door({id:'door',kind:'boarded',width:1.273,height:2.094,sill:.078,paint:'#412f26'})
  // The blue chevron beneath the chapel bay is visible from the
  // north walk in Aug 2015. Smaller heraldic charges are unresolved.
  arms(bay.front,{y:3.013,z:.027,size:.685,colour:trim,crest:null})
  if(k>0)carving(bay.front,{y:3.013,z:.142,colour:'#324a76'})
    .slab([[-.275,-.055],[0,.089],[.275,-.055],[.294,.084],[0,.241],[-.294,.084]],0,.019,.004)
  for(const p of bay.leaves.slice(1,4)){
    const n=p===bay.front?3:2,w=(p.w-.187)/n
    for(let i=0;i<n;i++){
      const u=w*(i+.5-n/2)
      for(const [j,y] of [3.837,6.133].entries()){
        order.window(p,{x:u,sill:y,id:'light-'+j+'-'+i,width:w-.024,height:2.046,rise:.267,
          design:{rise:.247,cusps:3},jamb:.058,bevel:.013,glass:'#35424a',pitch:.177})
        for(const v of [.641,1.287])p.box(u,y+v,-.057,w-.119,.04,.044,iron)
      }
      const eye=roundel(u,9.729,w*.389,4)
      const tr=stoneTrace(mouldings(p,490)),rim=[[u-w/2,9.363],[u-w/2,10.094],[u+w/2,10.094],[u+w/2,9.363]]
      tr.plane(pale,.023,rim,[eye])
      tr.plane(buff,-.136,rim,[eye])
      tr.bevel(buff,eye,.023,eye,-.136)
      finial(face(p,u,-.062),{y:10.087,radius:.076,height:.341,colour:pale})
    }
    p.box(0,10.088,-.057,p.w,.073,.232,dress)
  }
}

function niche(f,k){
  const x=k*.619,y=k?5.884:9.074,h=k?1.94:2.243
  const p=face(f,x,.309),top=y+h+.385,z=.216
  const outline=openingContour({width:1.063,sill:y,head:top,rise:.422})
  const draw=mouldings(p,630),trace=stoneTrace(draw)
  trace.plane(new Color('#826f56'),0,outline)
  section(outline,[[0,.004],[0,.11],[.043,.154],[.094,.131],[.112,-.021]],draw.bind(null,pale))
  p.box(0,y-.253,.027,.566,.177,.572,wall)
  p.box(0,y-.083,.088,1.094,.166,.672,dress)
  revolve(p,pale,[[y-.553,.096],[y-.432,.228],[y-.28,.421],[y-.157,.494]],
    {z:.071,steps:12,caps:true})
  const hands=k<0?[[-.252,1.131,.227],[.241,.892,.194]]:
    k>0?[[-.127,.926,.257],[.188,1.185,.187]]:[[-.208,1.054,.288],[.117,1.216,.232]]
  drapedStatue(p,{x:0,y,z,height:h,colour:trim,lady:!k,look:-k*.154,twist:k*.098,step:k*.115,hands,folds:13})
  if(k){
    revolve(p,pale,[[y+h-.089,.143],[y+h-.022,.161],[y+h+.033,.132],[y+h+.119,.068]],
      {z,steps:12,caps:true})
    p.ball(k*.267,y+h*.59,z+.28,.112,.112,.112,stone)
  }else{
    seatedStatue(p,{x:-.187,y:y+1.348,z:.475,height:.934,colour:trim,look:.152,
      hands:[[-.262,1.261,.144],[.118,1.053,.247]]})
  }
  revolve(p,pale,[[top-.195,.532],[top-.067,.576],[top+.031,.546],[top+.065,.593],
    [top+.161,.502],[top+.289,.384],[top+.421,.131]],{steps:10,caps:true,faceted:true})
  for(let j=-2;j<=2;j++){
    const t=j*pi/5,q=face(p,.552*Math.sin(t),.552*Math.cos(t),t)
    rosette(q,{y:top-.032,z:.036,size:.136,colour:trim})
    finial(q,{y:top+.044,radius:.052,height:.312,colour:pale})
    q.cyl(0,top-.237,0,.072,.019,.239,trim,6)
  }
}

function crown(f){
  const draw=mouldings(f,920),trace=stoneTrace(draw)
  f.box(0,8.901,.029,1.75,7.752,.54,wall)
  f.box(0,11.652,-.217,3.163,3.411,.572,wall)
  for(const k of sides){
    f.box(k*1.357,11.963,.064,.41,2.901,.45,dress)
    for(const y of [10.547,13.283])f.box(k*1.357,y,.072,.674,.215,.644,dress)
    finial(face(f,k*1.627,.063),{y:13.414,radius:.136,height:.508,colour:pale})
    niche(f,k)
  }
  niche(f,0)
  const arch=archPath(0,13.429,1.621,1.021,false)
  trace.plane(buff,.145,arch)
  trace.plane(buff,-.519,arch)
  trace.bevel(buff,arch,.145,arch,-.519)
  section(arch,[[0,-.533],[.126,-.529],[.132,.194],[.071,.313],[.016,.211]],draw.bind(null,pale))
  f.box(0,13.401,.016,3.716,.197,.741,dress)
  shield(f,{x:0,y:13.712,z:.369,size:.77,colour:trim})
  finial(f,{y:14.532,radius:.141,height:.538,colour:pale})
}

// Three arch openings on a canted plan. The pierced frieze sits between
// courses rather than being painted across a continuous stone panel.
function porch(f){
  const {rise,sections,landing,width}=orielApproach
  stairs(f,{sections,rise,guards:[],foundation:-.32,colour:'#c2b091'})
  f.box(0,(rise-.42)/2,landing/2,width,rise+.42,landing,wall)
  const plan=[[-2.86,0],[-2.86,1.527],[-1.32,2.476],[1.32,2.476],[2.86,1.527],[2.86,0]]
  for(const [i,[a,b]] of plan.slice(0,-1).entries()){
    const [x,z]=plan[i+1],w=Math.hypot(x-a,z-b),p=face(f,(x+a)/2,(z+b)/2,Math.atan2(b-z,x-a))
    const middle=i===2,side=i===0||i===4
    if(side){
      p.box(0,(4.31+rise)/2,-.167,w,4.31-rise,.334,wall)
      p.obstacle(0,-.167,w,.334)
    }else{
      const clear=middle?1.831:.932
      const layers=[[0,.185],[.084,.185],[.133,.098],[.216,0],[.392,0]].map(([depth,gain])=>({
        depth,cut:openingContour({width:clear+gain,sill:rise,head:(middle?4.011:3.737)+gain/2,rise:.367})}))
      wallOpening(p,{width:w,base:rise,top:4.31,depth:.392,layers,front:buff,lining:pale,back:buff})
      for(const k of sides){
        const u=k*(w+clear)/4
        p.obstacle(u,-.182,(w-clear)/2,.363)
        p.box(u,1.421,-.157,.361,.494,.498,dress)
        p.box(u,1.686,-.156,.39,.082,.557,dress)
      }
    }
    if(!side)inscription(p,{y:4.449,z:.051,height:.49,advance:.757,colour:trim,
      transform:([x,y,z])=>[x,y,.04+(z-.051)*7],
      text:['','REGN','ANTE CA','ROLO',''][i]})
    else p.box(0,4.671,-.107,w,.583,.234,wall)
    p.box(0,4.373,-.127,w+.117,.126,.467,dress)
    p.box(0,5.012,-.128,w+.138,.172,.489,dress)
    const count=middle?5:3
    for(let j=0;j<count;j++){
      const u=w*((j+.5)/count-.5),q=face(p,u,-.124)
      const rail=carving(q,{colour:trim,range:710})
      for(const k of sides){
        rail.tube([[k*.21,5.076,0],[k*.207,5.233,0],[k*.071,5.287,0],[0,5.451,0]],.049)
        rail.oval(k*.187,5.252,0,.077,.086,.071)
      }
      rail.oval(0,5.454,0,.085,.085,.085)
      finial(q,{y:5.451,radius:.059,height:.156,colour:pale})
    }
  }
  carving(f,{colour:ash,ceiling:true,y:4.479,range:650}).slab(plan,-.001,.166,.021)
  const frame=carving(f,{colour:iron})
  frame.tube([[0,4.227,2.226],[0,4.29,2.694],[0,3.98,2.694]],.035)
  for(let i=0;i<6;i++){
    const u=Math.cos(i*pi/3),v=Math.sin(i*pi/3)
    frame.tube([[.122*u,3.572,2.694+.122*v],[.174*u,3.895,2.694+.174*v]],.013)
  }
  revolve(f,new Color(iron),[[3.461,.026],[3.518,.069],[3.565,.153],[3.604,.148]],
    {z:2.694,steps:6,caps:true})
  f.cyl(0,3.736,2.694,.173,.122,.314,{gas:'#e4d7b5'},6)
  f.cyl(0,3.959,2.694,.041,.216,.141,{ornament:iron},6)
  crown(f)
}

// Oxford Archaeology, Conservation Statement pp.20–21. The kitchen
// occupied the basement. The yard flight starts at the passage door.
// Lower lights, iron guard and the size of the landing are inferred.
function yardSteps(back,x){
  const {width,rise,landing,sections,front}=orielYardStair
  const f=face(back,x-landing/2,width/2,pi/2)
  back.door({id:'cross-passage',x,sill:rise,width:1.276,height:2.283,kind:'boarded',paint:'#44372c'})
  f.box(0,(rise-.126-.67)/2,landing/2,width,rise-.126+.67,landing,rubbleBed)
  f.box(0,rise-.063,landing/2,width+.042,.126,landing,dress)
  const y=yardBase(),step=(rise-y)/(sections.length-1)
  stairs(f,{sections,y,rise:rise-y,foundation:-.67,colour:'#bbaa92',guards:[0],railColour:iron,railStyle:'iron'})
  for(let i=1;i<sections.length;i++){
    const z=sections[i][0][1],d=sections[i-1][0][1]-z,h=y+step*i-.117
    f.box(-width/2,(h-.67)/2,z+d/2,.068,h+.67,d,rubbleBed)
  }
  const edge=-width*.454
  balustrade(f,{path:[[width*.41,rise,.055],[edge,rise,.055],[edge,rise,landing]],
    style:'iron',colour:iron,spacing:.166})
  f.obstacle(0,.055,width,.065)
  f.obstacle(edge,front/2,.065,front)
  for(const [i,u] of [-3.18,5.66,9.12,12.56].entries())
    stoneLight(back,'kitchen-'+i,x+u,1.316,1.316,1.209,2,0)
  const sill=gradedSill(back,x+7.31,1.084,.113)
  back.door({id:'kitchen',x:x+7.31,sill,width:1.084,height:2.133,kind:'boarded'})
  back.box(x+7.31,sill-.114,.184,1.37,.208,.305,dress)
}
const rubbleBed=material('rubble','#bba681')

function hall(){
  const s=run(...hallFrom,...hallTo),d=hallDepth,h=10.59,rise=3.22,north=2.529
  const b=building(s,{...spec('hall',d,h,rise,'Roof levels, rear and south windows, sculptural poses, lantern glazing and porch recess.'),width:s.w})
  // The returning Second Quad range occupies the north-west corner.
  const width=s.w-north
  s.box((north-.16)/2,(h+base)/2,-d/2,width-.16,h-base,d-.32,wall)
  s.block(north/2,-d/2,width,d)
  for(const k of sides)s.gable(north/2+k*(width/2-.096),h,-d/2,.2,rise,d,wall)
  const front=b.elevation('front',s,{skin:true})
  front.cut(-s.w/2+north/2,(base+h)/2,north,h-base)
  const back=b.elevation('rear',face(s,north/2,-d,pi),{width,skin:true})
  yardSteps(back,north/2-porchX)
  const order=gothicOrder(s,{stone:wall,trim:dress})
  const south=b.elevation('south',face(s,s.w/2,-d/2,pi/2),{width:d,skin:true})
  order.window(south,{id:'antechapel',x:-.245,width:3.046,height:5.338,sill:3.569,rise:1.811,
    design:{lights:Array(3).fill({rise:.513,cusps:5})},glass:'#41404a'})
  // Three lights in the sill below the great south window, seen
  // behind the garden from Merton St, June 2022 (648.70,405.31).
  stoneLight(south,'low-light',-.245,2.453,2.012,1.154,3,0)
  order.label(south,{x:-.245,width:3.27,spring:7.096,rise:1.956})
  for(const k of sides)south.beam(k*d/2,h,.034,0,h+rise,.034,.218,dress)
  for(const y of [1.52,3.401,10.401])south.box(0,y,.013,d,.143,.348,dress)
  windows(front,order)
  const f=face(front,porchX,0)
  front.door({id:'hall-doors',x:porchX,sill:1.177,height:2.77,width:1.978,paired:true,paint:'#432a1e'})
  front.part('porch',{kind:'porch',x:porchX,y:7.48,height:14.96,width:5.74,projection:4.79})
  porch(f)
  const positions=[]
  for(const k of sides){
    bay(b,front,order,k)
    for(const v of [4.42,8.46]){
      stoneLight(front,'cellar-'+k+'-'+v,porchX+k*v,.823,1.294,.893,2,0)
      order.label(f,{x:k*v,spring:1.346,width:1.539,drop:.239})
    }
    for(const x of [3.649,6.91,10.171,13.432])positions.push({x:k*x,y:h})
    const u=k*7.417
    f.cyl(u,5.136,.246,.071,.071,10.297,iron,10)
    f.cyl(u,10.174,.245,.227,.091,.424,iron,8)
    for(const y of [.612,3.78,6.86,9.98])f.cyl(u,y,.246,.104,.104,.077,lead,10)
    lantern(f,k*8.36)
    for(const v of [2.271,4.96,8.43,11.243,14.123]){
      f.box(k*v,10.239,.111,.328,.331,.417,dress)
      f.ball(k*v,10.067,.218,.106,.144,.119,stone)
    }
  }
  const wings=[{x:north/2,z:-d/2,y:h,width,depth:d,rise}]
  for(const {x,y} of positions){
    gablet(placed(f,x,0,0,y))
    wings.push({x:x+porchX,z:-1.78,y:h,width:3.21,depth:2.832,rise:1.917,yaw:pi/2})
  }
  roofPlanes(s,{wings,colour:roof,thickness:.084})
  for(const y of [10.401,10.574])s.box(north/2,y,.013,width,.143,.348,dress)
  for(const k of sides)f.box(k*6.628,1.52,.012,7.657,.143,.348,dress)
  for(const [i,axis] of [1.94,-2.21,-5.67,-9.13,-12.561,-16.03].entries()){
    const x=north/2-porchX-axis
    order.window(back,{id:'service-'+i,x,width:2.17,height:4.13,rise:1.371,sill:4.423,
      design:{lights:Array(3).fill({rise:.473,cusps:5})},glass:'#465059'})
    order.label(back,{x,spring:7.182,width:2.395,rise:1.499})
  }
  order.finish()
}

// June 2022 Street View from 657.934,403.139 and 664.474,389.893.
// Three arches on Merton Street below the battlement, one on Magpie
// Lane. The east light has a pierced upper eye above the three heads.
function chapel(){
  const s=run(647.02,400.257,659.143,398.562),d=7.98,h=10.91,rise=3.29
  const b=building(s,{...spec('chapel',d,h,rise,
    'North lights, glass palette, roof pitch and angled abutment. Street View June 2022 from Merton Street and Magpie Lane.'),
    width:s.w})
  const half=s.w/2
  // The gable runs slightly obliquely into the antechapel. Stop the
  // square shell at the short return and close the taper on the south.
  s.box(-.08,(base+h)/2,-d/2,s.w-.16,h-base,d-.32,wall)
  s.block(0,-d/2,s.w,d)
  s.box(-half-.608,(base+h)/2,-.08,1.216,h-base,.16,wall)
  s.box(-half-.078,(base+h)/2,.08-d,.156,h-base,.16,wall)
  s.footprintPolygon([[-half,0],[-half-1.216,0],[-half-.156,-d],[-half,-d]])
  s.obstacle(-half-.33,-1.875,.66,3.75)
  const front=b.elevation('front',s,{skin:true})
  const rear=b.elevation('rear',face(s,0,-d,pi),{skin:true})
  const end=b.elevation('right-gable',face(s,half,-d/2,pi/2),{width:d,top:h+rise})
  gableFace(end,{width:d,eaves:h,base,rise,wall})
  roofPlanes(s,{wings:[{x:-1.69,z:-d/2,y:h,width:s.w+3.38,depth:d,rise}],thickness:.133,colour:roof})
  const order=gothicOrder(s,{stone:wall,trim:dress})
  for(const g of [front,rear,end]){
    const east=g===end,width=east?3.427:2.55,height=east?6.325:4.841
    const spring=east?8.8:7.667,sill=east?4.139:4.158,rise=sill+height-spring
    const design={tiers:[{head:spring-sill-.163,lights:Array(3).fill({rise:east?.561:.418,cusps:5})},
      {blind:true}]}
    const layout=traceryLayout({width,height,rise,design})
    layout.holes.pop()
    const cx=east?.537:.399,cy=spring-sill+rise*.447
    layout.holes.push({mouth:Array.from({length:48},(_,i)=>[cx*Math.cos(i*pi/24),cy+cx*Math.sin(i*pi/24)]),maxBevel:.024})
    for(const k of sides){
      const a=[k*.43*width,spring-sill+.034],b=[k*.041*width,spring-sill+.034],c=[k*.18*width,cy+.167*rise]
      const boundary=[through(a,[k*.341*width,cy-.013],c),through(c,[k*.16*width,cy-.17*rise],b),
        through(b,[k*.237*width,cy-.353*rise],a)]
      layout.holes.push({mouth:sample(boundary,.004),maxBevel:.012})
    }
    const axes=east?[0]:g===front?[-4.29,-.458,3.374]:[-3.374,.458,4.29]
    for(const [i,x] of axes.entries()){
      g.opening({id:'chapel-'+i,x,width,height,rise,y:sill+height/2,lights:3,bars:0,kind:'tracery'},
        ()=>piercedTracery(placed(g,x,0,0,sill),layout,{wall,stone:dress,glass:'#30374d',pitch:.168}))
      order.label(g,{x,spring,width:width+.301,rise:rise+.188,stops:false})
      g.box(x,sill-.084,.089,width+.306,.178,.365,stone)
      for(let j=1;j<6;j++)g.box(x,sill+(spring-sill)*j/6,-.048,width-.21,.035,.04,iron)
    }
    if(!east){
      order.battlement(g,{from:[-half,h],to:[half,h],count:12,low:.437,high:.953,depth:.474})
      g.box(0,2.471,.021,s.w,2.993,.067,material('rubble','#a49375'))
      const cuts=[-half,...axes.flatMap(x=>[x-width/2-.164,x+width/2+.164]),half]
      for(let i=1;i<cuts.length;i+=2)
        g.box((cuts[i]+cuts[i-1])/2,spring,.03,cuts[i]-cuts[i-1],.134,.263,dress)
      const pipe=(axes[0]+axes[1])/2
      g.cyl(pipe,5.062,.244,.069,.069,10.389,lead,9)
      g.cyl(pipe,10.329,.246,.23,.079,.421,lead,8)
      for(const y of [1.54,4.53,7.44,9.91])g.cyl(pipe,y,.244,.103,.103,.092,iron,9)
    }
    for(const y of [.612,1.046])g.box(0,y,.051,g.w,.174,.41,dress)
  }
  order.buttresses(end,{axes:[-3.524,3.524],base,stages:[{width:.827,depth:.594,top:3.166},
    {width:.718,depth:.501,top:8.97},{width:.603,depth:.433,top:10.827}]})
  for(const k of sides)end.beam(k*3.99,10.91,.063,0,14.24,.063,.22,dress)
  end.beam(0,14.14,.013,0,15.18,.013,.127,dress)
  end.beam(-.309,14.865,.013,.309,14.865,.013,.123,dress)
  order.finish()
}

export function orielHall(){
  hall()
  chapel()
}
