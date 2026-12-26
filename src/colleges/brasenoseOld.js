import {Color} from 'three'
import {building} from '../architecture/building.js'
import {run,face,sides,pi,gradedSill} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {facingDepth as skin} from '../core/facade.js'
import {facetedBay} from '../architecture/masonry/facetedBay.js'
import {portals} from '../architecture/portal.js'
import {registerWindow} from '../architecture/windows/registers.js'
import {cuspedHead,roundel} from '../architecture/gothic/traceryLayout.js'
import {hoodMould} from '../architecture/hood.js'
import {carving,rosette} from '../architecture/ornament/relief.js'
import {carvedFace} from '../architecture/ornament/sculpture.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {dormer,roofStack} from '../architecture/roofs/assembly.js'
import {gutter,downpipe} from '../architecture/roofs/rainwater.js'
import {drapedStatue,seatedStatue} from '../architecture/ornament/figureRelief.js'
import {armorialShield,headwear,crown,mitre} from '../architecture/ornament/heraldry.js'
import {groundSection} from '../architecture/circulation/groundSection.js'
import {vault} from '../architecture/gothic/vaults.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {glassFaces} from '../architecture/masonry/deepOpening.js'
import {parcel,surround,lawn,gravel} from '../landscape/cover.js'

// 1914. The statue in Minn's POX0145283 predates the catalogue estimate:
// the College Archives' Explore Your Archive account puts its removal in 1881.
// Minn 17/61B shows the open lawn, three northern dormers and the lodge stair.
const ash='#c1a984',stone='#d2bd99',pale='#e0cead',deep='#927657',lead='#67635e',iron='#393736'
const wall=material('ashlar',ash),depth=7.73,width=5.56
const record={period:1914,wall,base:-1.32,
  source:'OS 25-inch, EA DSM, Minn POX0101253/54, POX0145283, Taunt POX0072162, E M Howes, The Carved Figures of Brasenose College (2025).',
  inferred:'Levels, roof pitches, hidden openings, carving profiles and surviving paint projected back to 1914.'}
const bead=[[0,-.081],[.087,-.045],[.109,.041],[.07,.083],[0,.085]]
function trefoil({x,width,sill,head,rise}){
  return [[x-width/2,sill],...cuspedHead(x,head-rise,width/2,rise),[x+width/2,sill]]
}
const cusps={contour:trefoil,rise:.19,grid:{columns:[],rows:[.25,.5,.75]}}
function lights(f,id,x,base,w,n,rows){
  return registerWindow(f,{id,x,base,width:w,groups:[n],rows,glass:'#465055',
    profiles:{rebate:[[.018,.042,'pale'],[.038,-.021,'bed']]},
    colours:{pale:stone,panel:'#b69a70',bed:ash,deep}})
}

function parapet(f,w,y,n){
  f.box(0,y+.23,-.139,w,.5,.393,wall)
  f.box(0,y+.49,-.139,w,.103,.487,stone)
  const dx=w/(n-.54)
  for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*dx
    f.box(x,y+.777,-.139,.46*dx,.538,.393,wall)
    f.box(x,y+1.068,-.139,.46*dx+.064,.09,.498,stone)
  }
}

// The full bay stands on a spreading stool. One or two lights turn
// on each splay, at the same spring as those in the projecting face.
function oriel(f,id,x,base,top,w,d,n,tower=false){
  const g=face(f,x,0),a=w/2,b=a*(tower?.46:.64)
  f.part(id,{kind:'bay',x,y:(base+top)/2,width:w,height:top-base,projection:d})
  const bay=facetedBay(f,g,{id,base,top,wall,front:1,plan:[[-a,0],[-b,d],[b,d],[a,0]],
    support:{strips:[[[base-.92,.43,.07],[base-.78,.64,.27],[base-.53,.82,.52]],
      [[base-.431,.88,.78],[base-.32,.94,.89]],[[base-.26,.916,.86],[base-.095,1.032,1.04],[base,1,1]]]}})
  for(const p of bay.leaves){
    const count=p===bay.front?n:tower?2:1
    lights(p,'lights',0,base+.13,p.w-.086,count,[{...cusps,head:top-.171,rise:.23}])
  }
  for(const y of [base+.042,top-.096])bay.band(y,new Color(stone),bead)
  bay.weather({y:top,rise:.079,out:.097,thickness:.077,colour:pale})
}

// The twelve panel axes run through three storeys of carving. Only
// two pairs open through to the square, four on the court side.
function gallery(f,front){
  const positions=Array.from({length:12},(_,i)=>({x:(i-5.5)*.4}))
  const levels=[4.83,5.89,7.32,8.84,9.21,10.34]
  const bays=[[0,1],[1,2],[2,3],[4,5]]
  for(const [id,base,top] of [['gallery',4.83,8.84],['blind-arcade',9.21,10.34]]){
    f.opening({id,x:0,y:(base+top)/2,width:4.8,height:top-base,kind:'tracery',rise:.194,lights:12,bars:base<5?2:0},()=>{})
    for(const y of [base,top])f.box(0,y,.059,4.94,.093,.217,stone)
  }
  // A single repeating stone panel, with the glazed and blind fillings
  // set separately. The rebate turns into both cusps and back to the sill.
  repeatRelief(f,positions,g=>{
    const trace=stoneTrace(mouldings(g,620)),trim=new Color(stone)
    for(const [a,b] of bays){
      const low=levels[a],high=levels[b],outline=[[-.2,low],[-.2,high],[.2,high],[.2,low]]
      const path=trefoil({x:0,width:.323,sill:low+.057,head:high-.054,rise:.194})
      const inner=insetContour(path,.029)
      trace.plane(trim,.073,outline,[path])
      trace.bevel(trim,path,.073,inner,.012)
      trace.bevel(new Color(deep),inner,.012,inner,-.083)
    }
  })
  const shade=new Color('#bca077'),glass=new Color('#39424b')
  const blank=stoneTrace(mouldings(f,540)),glaze=stoneTrace(glassFaces(f,540))
  for(const [i,{x}] of positions.entries())for(const [a,b] of bays){
    const base=levels[a],top=levels[b]
    const lit=(a===1||a===2)&&(front?[2,3,8,9].includes(i):i>=2&&i<=9)
    const path=[[x-.198,base],[x-.198,top],[x+.198,top],[x+.198,base]]
    if(lit){
      glaze.plane(glass,-.083,path)
      for(const t of [.25,.5,.75])f.box(x,base+(top-base)*t,-.069,.321,.023,.026,iron)
    }else blank.plane(shade,-.083,path)
  }
  for(let i=-6;i<=6;i++)for(const [y,h] of [[6.835,4.01],[9.766,1.13]])
    f.box(i*.4,y,.095,i%3?.044:.076,h,.059,stone)
  for(const y of [5.89,7.32])f.box(0,y,.097,4.85,.052,.065,stone)
  oriel(f,'tower-oriel',0,10.41,12.54,2.51,.681,2,true)
  if(front){
    for(const k of sides)lights(f,'attic-'+k,k*1.12,12.91,.826,2,[{...cusps,head:14.04}])
  }else lights(f,'attic',0,12.91,1.89,4,[{...cusps,head:14.04}])
  for(const y of [4.68,9.036,10.409,14.32]){
    f.box(0,y,.054,width,.161,.346,stone)
    f.box(0,y+.083,.082,width,.059,.413,pale)
  }
  for(const k of sides){
    f.cyl(k*2.503,11.29,.113,.281,.281,4.52,stone,8)
    for(const y of [9.1,10.41,13.53])f.cyl(k*2.503,y,.113,.327,.327,.154,pale,8)
    f.cyl(k*2.503,13.93,.113,.027,.318,.728,stone,8)
  }
}
function squareGate(s,portal){
  const h=14.45,m=building(s,{...record,id:'brasenose/square-gate',width,depth,eaves:h})
  const front=m.elevation('square',s,{skin:true})
  const rear=m.elevation('court',face(s,0,-depth,pi),{skin:true})
  const r=1.62,head=4.07
  s.box(0,(h+head)/2,-depth/2,width,h-head,depth-2*skin,wall)
  for(const k of sides){
    const a=(width/2+r)/2
    s.box(k*a,(head-1.32)/2,-depth/2,width/2-r,head+1.32,depth-2*skin,wall)
    s.block(k*a,-depth/2,width/2-r,depth)
  }
  portal(front,{id:'gate',cut:true,rear,width:2*r,height:head,spring:3.19,depth,gates:true})
  // RCHME 1939 plan reproduced in Oxford Archaeology 2012 fig. 7.
  // Two cells in the lodge, foliage bosses in the College archive account.
  for(const z of [-depth*.25,-depth*.75]){
    const g=face(s,0,z)
    vault(g,{style:'quadripartite',width:2*r,depth:depth/2,y:2.889,rise:1.044,drop:.108,
      ribWidth:.117,colour:ash,trim:stone})
    rosette(g,{ceiling:true,y:3.851,size:.332,colour:pale,range:74})
  }
  for(const k of sides){
    s.box(k*1.592,1.32,-depth/2,.131,3.312,.272,stone)
    s.box(k*1.592,2.945,-depth/2,.199,.119,.387,pale)
    s.box(k*1.592,.216,-depth/2,.213,.412,.421,stone)
  }
  parcel([[-r,.63],[r,.63],[r,-depth-.64],[-r,-depth-.64]].map(p=>s.survey(...p)),gravel)
  gallery(front,true)
  gallery(rear,false)
  achievement(front)
  bosses(front)
  for(const k of [-1,0,1])niche(front,k)
  // The octagonal stair projects on the northern court arris, above
  // the three gables in Minn 17/61B.
  const stair=face(rear,-2.56,.057)
  stair.cyl(0,12.509,0,.717,.717,5.91,wall,8)
  for(const y of [10.463,12.88,15.394])stair.cyl(0,y,0,.796,.796,.146,stone,8)
  for(let j=0;j<8;j++){
    const a=pi*j/4
    stair.box(.607*Math.sin(a),15.653,.607*Math.cos(a),.263,.387,.152,stone,a)
  }
  for(const f of [front,rear]){
    parapet(f,width,h,5)
    hoodMould(f,{spring:4.584,radius:2.079,drop:4.814,colour:stone})
  }
  for(const k of sides)parapet(face(s,k*width/2,-depth/2,k*pi/2),depth-.67,h,7)
  s.box(0,h+.017,-depth/2,width-.53,.074,depth-.54,lead)
}
export function oldQuad(ground){
  const s=run(568.4,185.6,557.1,144.54),g=19.18-s.w/2
  const portal=portals({stone,trim:pale})
  squareGate(face(s,g,0),portal)
  squareRooms(s,portal)
  laneAndWest(portal)
  parcel([[517,157],[551.6,152.7],[559.2,179.4],[521.6,185.7]],surround)
  parcel([[521,160.25],[548.53,156.56],[553.91,176.33],[524.26,181.63]],lawn)
}

// Howes, Old Tower photograph. The three restored figures of the 1860s
// stand clear of the masonry under separate polygonal canopies. Attributes
// and grip on the crozier are partly lost in the shadow of the returns.
function niche(f,k){
  const x=k*1.83,y=k?10.58:12.921,h=k?1.42:1.002,w=k?.727:.64
  f.part(k?'bishop-'+k:'virgin-child',{kind:'statue',x,y:y+h/2,width:w,height:h})
  const g=face(f,x,0),top=y+h+.27
  g.box(0,(top+y)/2,.036,w,top-y,.103,deep)
  g.cyl(0,y-.16,.187,.375,.196,.258,stone,8)
  g.box(0,y-.184,.209,.475,.368,.474,stone)
  g.cyl(0,y-.044,.187,.362,.362,.088,pale,8)
  for(const s of sides)g.cyl(s*w/2,(top+y)/2,.141,.054,.054,top-y,pale,6)
  g.cyl(0,top+.179,.204,.136,.447,.373,stone,8)
  for(let i=-2;i<=2;i++){
    const a=i*pi/4,u=.369*Math.sin(a),z=.204+.369*Math.cos(a)
    g.cyl(u,top+.097,z,.013,.064,.326,pale,6)
    if(i<2){
      const q=a+pi/8,b=face(g,.348*Math.sin(q),.204+.348*Math.cos(q),q)
      const rim=carving(b,{y:top-.145,colour:pale,range:95})
      rim.tube(cuspedHead(0,0,.139,.15).map(([u,v])=>[u,v,0]),.028)
    }
  }
  g.cyl(0,top+.413,.204,.023,.139,.258,pale,8)
  const hands=k<0?[[-.258,1.31,.228],[.183,.96,.254]]:
    k?[[-.232,1.11,.24],[.249,.87,.221]]:[[.052,1.026,.341],[.214,1.027,.268]]
  const figure=drapedStatue(g,{x:0,y,z:.273,height:h,colour:pale,lady:!k,hands,
    bow:k?.081:.23,twist:k*-.082,look:k?-.12*k:.27,step:k*.066,folds:5,cope:k?1.17:.9,range:167})
  if(k){
    headwear(g,figure,mitre,{colour:pale,range:167})
    if(k>0){
      const [u,v,z]=figure.hands[0],staff=carving(g,{x:u,y:v,z,colour:stone})
      staff.tube([[0,y-v,0],[0,.508,0],[-.03,.589,0],[-.084,.604,0],[-.125,.562,0],[-.089,.52,0]],.019)
    }else{
      const [u,v,z]=figure.hands[1]
      g.box(u,v+.126,z-.041,.158,.233,.061,stone)
    }
  }else{
    headwear(g,figure,crown,{colour:pale,range:141})
    seatedStatue(g,{x:.076,y:y+.598,z:.414,height:.46,colour:pale,folds:3,
      bow:.066,look:-.35,hands:[[-.395,1.249,.043],[.297,1.03,.223]],range:126})
  }
}
const gold='#bf9959',red='#8f4535',blue='#344653'
function lilies(g){
  for(const [x,y] of [[-.216,.216],[.216,.216],[0,-.114]]){
    const a=g.child(x,y,0,.368)
    a.slab([[0,.5],[-.119,.252],[0,-.428],[.119,.252]],0,.093)
    for(const k of sides)a.tube([[0,-.22,0],[.154*k,.106,0],[.289*k,.119,0],[.309*k,-.086,0]],.069,{steps:4})
  }
}
function lions(g){
  for(const y of [.343,.053,-.237]){
    const a=g.child(0,y,0)
    a.tube([[-.329,.078,0],[-.23,.017,0],[.196,.029,0],[.338,.113,0]],.069,{steps:4})
    for(const x of [-.23,.172])a.tube([[x,.016,0],[x-.117,-.094,0]],.057,{steps:4})
  }
}
function achievement(f){
  f.part('tudor-arms',{kind:'relief',x:0,y:5.427,width:1.08,height:1.153})
  armorialShield(f,{y:5.376,z:.297,size:.344,division:'quarterly',field:[blue,red],colour:gold,
    charges:sides.flatMap(k=>sides.map(s=>({x:.203*s,y:.18*k,kind:s===k?lions:lilies,size:.359})))})
  crown(carving(f,{y:5.642,z:.294,size:.287,colour:gold,range:101}),{arches:true})
  for(const k of sides){
    // The red dragon faces the slender greyhound. Feet bear on the
    // lower sill, forepaws on the rim, tails turn back on themselves.
    const g=carving(f,{x:.258*k,y:5.281,z:.318,colour:k<0?red:'#b5b6a6',range:108})
    g.oval(0,.013,0,.061,.126,.048)
    g.oval(-.058*k,.194,.012,.065,.045,.052)
    g.tube([[0,.059,0],[-.024*k,.175,0],[-.116*k,.187,.031]],.036)
    g.tube([[0,.201,0],[.024*k,.282,0]],.023,{scale:t=>1-.94*t})
    for(const j of sides){
      g.tube([[0,.084,j*.03],[-.082*k,.098+j*.058,j*.021],[-.129*k,.181+j*.06,.041]],.018)
      g.tube([[0,-.05,j*.024],[.045*k*j,-.118,j*.022],[.032*k*j,-.233,.043],[k*(.033*j-.035),-.239,.041]],.023)
    }
    g.tube([[0,-.059,0],[.074*k,-.111,0],[.097*k,-.208,0],[.145*k,-.194,0],[.119*k,-.165,0]],.016)
    if(k<0)g.slab([[-.013,.082],[-.147,.199],[-.103,.074],[-.146,.021],[-.022,-.065]],-.046,.036,.007)
    f.box(k*.271,5.307,.123,.146,.348,.271,deep)
    f.box(k*.271,5.511,.163,.143,.06,.327,stone)
    f.box(k*.271,5.003,.179,.203,.082,.358,stone)
    const angel=carving(f,{x:k*.268,y:5.716,z:.192,colour:pale,range:96})
    for(let i=0;i<4;i++)angel.tube([[0,-.107,0],[k*(.117+i*.018),.025-i*.046,0],
      [k*(.106+i*.022),.215-i*.064,0]],.032,{scale:t=>1-.88*t})
    drapedStatue(f,{x:k*.271,y:5.541,z:.233,height:.381,colour:stone,range:84,folds:3,cope:0,
      look:-.461*k,bow:.17,hands:[[-k*.491,.79,.233],[-k*.528,1.21,.153]]})
    const field=carving(f,{x:k*1.73,y:4.067,z:.06,colour:stone})
    field.tube(roundel(0,0,.267,4,pi/4).map(([u,v])=>[u,v,0]),.034,{loop:true})
    armorialShield(f,{x:k*1.73,y:4.067,z:.109,size:.236,colour:gold,field:k>0?blue:red,
      charges:k>0?[{kind:'bend',colour:pale,width:.132}]:[{kind:'fess',colour:gold,width:.19}]})
  }
}
function bosses(f){
  const faces=[],shields=[],flowers=[]
  for(const y of [4.68,9.036])for(let i=-5;i<=5;i++){
    const x=i*.499
    if(i===0&&y<5)continue
    const positions=i%2?shields:y>5?faces:flowers
    positions.push({x,y})
  }
  repeatRelief(f,faces,g=>carvedFace(carving(g,{z:.247,size:.258,colour:stone,range:65})))
  repeatRelief(f,shields,g=>armorialShield(g,{z:.231,size:.132,colour:stone,range:62}))
  repeatRelief(f,flowers,g=>rosette(g,{z:.223,size:.175,colour:stone,range:64}))
  // Taunt POX0072162 III, the brass face on the gates, not I, the
  // ring-bearing Stamford knocker in Hall. Central stop position inferred.
  f.part('brass-face',{kind:'relief',x:0,y:4.676,z:.323,width:.312,height:.316,depth:.176})
  const mask=carving(f,{y:4.676,z:.247,size:.317,colour:'#97733e',range:118})
  carvedFace(mask,{smile:.12})
  mask.oval(0,-.062,.294,.087,.197,.11)
  for(const k of sides){
    mask.oval(k*.077,-.134,.301,.062,.052,.069)
    mask.oval(k*.112,.063,.242,.056,.056,.039)
    for(let j=0;j<3;j++)mask.oval(k*(j+.5)*.086,.304-j*.034,.166,.056,.068,.062,7)
  }
}

// The third storey is carried up to a continuous flat parapet outside,
// but breaks into deep separate gables facing the grass. Cut the pentagonal
// cheek plans through the steeper inner roof before trimming the chimney beds.
function lodgings(s,id,w,d,attics,stacks){
  const h=9.66,y=7.43,ridge=11.78
  const m=building(s,{...record,id,width:w,depth:d,eaves:h})
  s.block(0,-d/2,w,d)
  s.box(0,(y-1.32)/2,-d/2,w,y+1.32,d-2*skin,wall)
  const outer=m.elevation('street',s,{skin:true})
  const inner=m.elevation('court',face(s,0,-d,pi),{skin:true,top:y,wall:material('rubble','#ad9877')})
  for(const k of sides){
    const u=k*w/2,draw=mouldings(s,920),colour=new Color(ash)
    draw(colour,[u,y,0],[u,h,0],[u,ridge,-d/2],[u,y,-d/2])
    draw(colour,[u,y,-d/2],[u,ridge,-d/2],[u,y,-d])
  }
  const openings=[]
  for(const [x,b] of attics){
    const cut=dormer(inner,{x,y,opening:b,lift:1.761,rise:b*.503,lights:4,pitch:2*(ridge-y)/d,
      headRise:.053,colour:new Color(stone)})
    openings.push({...cut,plan:cut.plan.map(([u,v])=>[-u,-d-v])})
    inner.part('gable-'+x,{kind:'dormer',x,y:y+1.72,width:b,height:3.55})
    inner.cyl(x,y+1.846+b*.503,0,.035,.079,.258,pale,6)
  }
  for(const [x,n] of stacks)openings.push(roofStack(s,{x,z:-d*.41,width:.44*n,depth:.797,
    base:9.86,shoulder:11.41,sill:11.76,top:13.286,flues:n,pots:false,colour:new Color(ash)}))
  const l=-w/2,r=w/2
  roofPlanes(s,{faces:[[[l,h,0],[r,h,0],[r,ridge,-d/2],[l,ridge,-d/2]],
    [[l,ridge,-d/2],[r,ridge,-d/2],[r,y,-d],[l,y,-d]]],openings,thickness:.065,colour:lead})
  parapet(outer,w,h,Math.round(w/1.36))
  for(const v of [.583,7.134,8.04,9.641])outer.course({y:v,z:.015,height:.151,depth:.318,material:stone})
  for(const v of [.452,7.163,7.358])inner.course({y:v,z:.043,height:.153,depth:.355,material:stone})
  gutter(inner,{path:[[l,y,.133],[r,y,.133]]})
  return [outer,inner]
}
function pipe(f,x,h){
  downpipe(f,{path:[[x,h-.32,.213],[x,h-.627,.213],[x,h-.81,.161],[x,.327,.161],[x,.182,.328]]})
}
function room(f,id,x,y,n,h=1.74,label=true){
  const w=n*.46+.105
  f.opening({kind:'square',id,x,y,width:w,height:h,lights:n,bars:0,rows:h>1.4?5:3,trim:wall})
  if(label)hoodMould(f,{x,spring:y+h/2+.09,radius:w/2+.105,drop:.219,colour:stone})
}
function stair(f,portal,x){
  const sill=gradedSill(f,x,1.246,.097,.24)
  const step=groundSection({x,z:-.011,run:.437,count:1,halfWidth:.721})
  step.masonry(f,sill,sill-.097,{base:sill-.62,wall,stone})
  portal(f,{id:'stair-'+x,x,width:1.062,height:2.357+sill,spring:1.944+sill,cut:true})
  hoodMould(f,{x,spring:2.69+sill,radius:.794,drop:.466,colour:stone})
}

// Preserve the unequal Square schedule. POX0065195 and POX0250646 show
// the interrupted lower row. POX0064982 and POX0070120 resolve the return:
// three gables north of the gate and two south, with one oriel each side.
function squareRooms(s,portal){
  const l=19.18-width/2,r=19.18+width/2
  const schedule=[
    [[4.1,2],[7.39,2],[9.47,2],[13.1,2],[15.52,1],[24.3,2],[30.3,1],[32.4,1],[34.66,1],[38.1,2]],
    [[4.1,2],[8.02,2],[15.52,1],[27.23,1],[30.3,1],[33,1]],
    [[1.45,2],[3.63,2],[5.37,2],[7.46,2],[9.08,2],[12.8,2],[15.26,2],
      [22.91,3],[26.03,2],[27.98,3],[31.33,3],[33.58,2],[35.66,2],[39.15,4]]]
  for(const north of [false,true]){
    const a=north?r:0,b=north?s.w:l,c=(a+b)/2
    const attics=north?[32.89,28.743,24.409]:[14.29,10.104]
    const stacks=north?[26.54,35.52,40.11]:[3.8,12.22]
    const [outer,inner]=lodgings(face(s,c-s.w/2,0),north?'brasenose/square-north':'brasenose/square-south',
      b-a,depth,attics.map(x=>[c-x,3.369]),stacks.map(x=>[x-c,3]))
    for(const [i,row] of schedule.entries())for(const [x,n] of row)if(x>a&&x<b){
      if(i===2)room(outer,'attic-'+x,x-c,8.86,n,1.014,false)
      else lights(outer,'room-'+i+'-'+x,x-c,i?4.461:1.32,.484*n+.078,n,
        [{...cusps,rise:.167,head:i?6.24:3.116,grid:{columns:[.5],rows:[.2,.4,.6,.8]}}])
    }
    for(const x of north?[24.3,36.23]:[1.5,11.46]){
      oriel(outer,'oriel-'+x,x-c,3.846,6.691,x===36.23?1.718:2.341,.622,x===36.23?2:3)
      if(x===1.5)oriel(outer,'oriel-base',x-c,.968,3.497,2.341,.622,3)
    }
    pipe(outer,(north?22.162:16.176)-c,8.056)
    pipe(outer,(north?29.57:6.292)-c,8.056)
    if(north){
      stair(inner,portal,c-33.589)
      for(const [x,n] of [[28.57,2],[25.46,1],[22.676,1]])room(inner,'ground-'+x,c-x,1.79,n)
      room(inner,'upper-left',c-33.314,4.986,2)
      room(inner,'upper-right',c-23.653,4.986,3)
      oriel(inner,'lodge-oriel',c-28.751,3.642,6.393,2.305,.655,2)
      pipe(inner,c-30.964,7.143)
    }else{
      stair(inner,portal,c-15.191)
      room(inner,'lodge',c-15.1,5.085,2)
      oriel(inner,'corner-oriel',c-10.612,3.337,6.519,2.598,.829,3)
      pipe(inner,c-13.708,7.143)
    }
  }
}

// Google Street View, Aug 2018 at 523.08,144.30. Isolated narrow
// ground lights under pairs, a blank length of rubble on the east.
// The west court spacing and most upper lane stations are estimates.
// POX0076359 gives the low stair doors and broken groups in the NE corner.
function laneAndWest(portal){
  const lane=run(550.006,145.375,509.01,150.67)
  // Square range is skew to the Lane. Close the triangular gap at
  // the courtyard arris without carrying the lane core across its face.
  const closure=face(lane,-lane.w/2,-6.44,-pi/2)
  closure.box(0,3.1,.026,3.19,8.57,.282,wall)
  closure.box(-1.521,3.1,.218,.206,8.57,.596,wall)
  const [north,quad]=lodgings(lane,'brasenose/lane',lane.w,8.03,
    [-11.34,-7.364,-3.24,1.041,5.219,9.353,13.641,17.687].map(x=>[x,3.384]),
    [[-15.611,3],[-7.297,3],[1.147,4],[9.395,3],[17.727,4]])
  for(const [i,[x,n]] of [[-18.43,2],[-15.67,1],[-13.568,1],[-6.33,2],[-3.34,2],[-.709,1],
    [1.046,1],[3.153,1],[5.251,1],[7.413,1],[11.305,1],[13.083,1],[15.37,2],[17.57,2],[19.67,1]].entries())
    room(north,'low-'+i,x,1.92,n,1.494,false)
  for(const [x,n] of [[-18.07,2],[-14.956,2],[-11.489,1],[-6.619,2],[-3.221,2],[.971,2],
    [4.03,2],[7.4,2],[11.18,2],[14.35,2],[16.814,2],[19.521,2]])
    room(north,'mid-'+x,x,5.176,n,1.794)
  for(const x of [-19.106,-15.936,-12.107,-9.811,-6.132,-3.289,.634,4.037,6.596,9.14,12.397,15.831,19.061])
    room(north,'top-'+x,x,8.861,2,1.05,false)
  for(const x of [-8.211,2.644,9.149,18.667])pipe(north,x,8.024)
  // RCHME 1939 gives two stairs in this face at about 447 and 620
  // on the plate. The third entrance turns the NW corner onto the west run.
  for(const x of [1.15,15.276])stair(quad,portal,x)
  for(const [x,n] of [[-10.66,2],[-8.25,1],[-6.32,1],[-3.52,2],[-1.21,1],
    [3.868,2],[6.692,2],[8.02,1],[11.78,2],[13.81,1],[18.07,2]])room(quad,'low-'+x,x,1.987,n)
  for(const [x,n] of [[-11.301,2],[-7.494,3],[-3.67,2],[.61,2],[4.93,3],[9.365,2],[13.1,2],[17.158,2]])
    room(quad,'mid-'+x,x,5.081,n,2.083)
  for(const x of [-9.24,-2.827,9.11,16.504])pipe(quad,x,7.12)

  const west=run(510.818,158.562,514.65,186.3)
  const [outside,court]=lodgings(west,'brasenose/old-west',west.w,7.228,
    [-11.42,-7.324,-3.042,1.17,5.47,9.596].map(x=>[x,3.387]),[[-11.887,3],[-3.371,3],[5.124,3],[12.228,3]])
  for(const x of [-12.806,.145,12.376])stair(court,portal,x)
  for(const [x,n] of [[-9.256,2],[-6.618,2],[-3.469,2],[-1.883,1],[2.53,2],[5.43,2],[8.321,1],[10.243,1]])
    room(court,'low-'+x,x,1.841,n)
  for(const x of [-11.62,-7.28,-2.98,1.541,5.382,9.987]){
    room(court,'upper-'+x,x,5.112,3,1.94)
    room(outside,'top-'+x,-x,8.83,2,1.07,false)
    if(x<5.38)room(outside,'mid-'+x,-x,5.291,2)
  }
  for(const x of [-8.091,4.22,10.972])pipe(court,x,7.12)
}
