import {quatrefoil} from './stPeterNave.js'
import {vault} from '../architecture/gothic/vaults.js'
import {ironBar} from '../architecture/craft/wrought.js'
import {panel} from '../architecture/craft/oak.js'
import {placed} from '../core/placement.js'
import {Color} from 'three'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {face,pi} from '../architecture/range.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {openingContour} from '../architecture/masonry/deepOpening.js'
import {glazedLight} from '../architecture/windows/lights.js'
import {samples,sweep,revolve,loft} from '../architecture/geometry/surfaces.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {sill} from '../architecture/classical/portico.js'
import {facade} from '../core/facade.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'

const facingDepth=.66,both=[-1,1]
const length=12.53,depth=7.99,eaves=9.17,half=length/2
const rubble=material('rubble','#b29978'),stone=material('ashlar','#c8b593')
const trim=new Color('#d4c2a1'),ash=new Color('#c8b593'),shade=new Color('#998466')

export function stPeterChancel(root){
  const s=face(root,24.34+half,-.37)
  const model=building(s,{id:'st-peter-east/chancel',period:1910,width:length,depth,eaves,base:-1.2,wall:rubble,
    source:'Taunt POX0096135 (1907) plan, POX0077113 (1910) and POX0079247 south view, POX0552904 and POX0552015 east and north. CRSBI 7077. POX0096202 (1907) exterior. POX0096268 (1909), POX0076904, POX0108864 and POX0108866 interior. Earth 853,141.',
    inferred:'Tracery detail, turret slit positions, worn corbels, choir layout, altar textiles, glass colours and roof profiles.'})
  const south=model.elevation('front',s)
  const north=model.elevation('north',face(s,0,-depth,pi))
  const east=model.elevation('east',face(s,half,-depth/2,pi/2),{width:depth})
  for(const f of [south,north,east])f.cut=facade(f,f.w,eaves,-1.2,rubble,facingDepth)
  s.footprint(0,-depth/2,length,depth)
  s.obstacle(half-.33,-depth/2,.66,depth)
  for(const [x,w] of [[24.7,.72],[32.84,8.06]])s.obstacle(x-30.605,-depth+.33,w,.66)
  for(const [a,b] of [[24.34,31.72],[32.87,36.87]])s.obstacle((a+b)/2-30.605,-.33,b-a,.66)
  gothicLight(east,'east-window',0,2.31,6.93,3.83,4)
  gothicLight(south,'priest-window',-3.19,2.78,7.06,2.71,3)
  chapelArch(north)
  norman(south,3.623)
  norman(north,-3.22)
  south.door({id:'priest-door',x:-3.19,width:1.08,sill:.42,height:2.02,paint:'#523b2e'})
  south.box(-3.19,1.43,-.63,1.07,2.02,.065,'#573f31')
  for(const k of both)south.box(-3.19+k*.603,1.45,.042,.14,2.11,.175,stone)
  sill(south,{x:-3.19,width:1.47,y:2.51,style:'continuous'})
  for(let i=0;i<3;i++)south.box(-3.19,-.126+.07*i,.51-.15*i,1.43,.51+.14*i,1.02-.3*i,stone)
  cryptStair(south)
  eastEnd(s,east)
  cornices(south,north,east)
  const choir=model.elevation('choir',face(s,half-.66,-depth/2,-pi/2),{width:6.67,top:8.35,base:.42})
  choir.part('altar',{x:0,y:1.704,z:.84,width:3.2,height:2.64,kind:'altar'})
  choir.part('vault',{x:0,y:6.28,z:3,width:5.73,height:4.19,kind:'vault'})
  interior(face(s,-30.605,.37))
  const ridge=10.75,z=-3.81
  roofPlanes(s,{faces:[[[-half,9.31,0],[half,9.31,0],[half,ridge,z],[-half,ridge,z]],
    [[-half,eaves,-depth],[half,eaves,-depth],[half,ridge,z],[-half,ridge,z]]],colour:'#77797b'})
  for(let i=0;i<17;i++){
    const x=-half+i*length/17
    for(const [a,y] of [[0,9.31],[-depth,eaves]])s.beam(x,y+.016,a,x,ridge+.016,z,.037,'#666963')
  }
  s.box(0,ridge+.044,z,length,.111,.228,'#898a89')
}

// June 2015 panoramas N8Lg3ZTf3ZZI7BiB-1u2fA and b5svvHitJRgzPlORotcdHw.
// The east window pairs its four cinquefoil lights under two sub-arches.
// The southern insertion has three lights and upright tracery above.
function foiled(x,b,t,r,h){
  const side=k=>[[0,1],[.25,.936],[.446,.77],[.39,.62],[.596,.647],
    [.798,.48],[.735,.283],[.906,.302],[.981,.162],[1,0]].map(([u,v])=>[x+k*u*r,t+(v-1)*h])
  return [[x-r,b],...side(-1).reverse(),...side(1).slice(1),[x+r,b]]
}

function reveal(g,width,base,top,rise,pointed,offset){
  const opening=d=>openingContour({width:width-2*d,sill:base+d,head:top-d,rise:rise-d,pointed})
  const mouth=opening(0),arc=mouth.slice(1,-1)
  const trace=stoneTrace(mouldings(g,960))
  for(const k of both){
    const haunch=[...arc.filter(([x])=>x*k>=0),[k*width/2,top]]
    for(const z of [0,-facingDepth])trace.plane(ash,z,haunch)
  }
  const throat=opening(offset)
  trace.bevel(trim,mouth,0,opening(.062),-.073)
  trace.bevel(ash,opening(.062),-.073,throat,-.266)
  trace.bevel(ash,throat,-.436,mouth,-facingDepth)
  sweep(g,trim,mouth.map(([x,y])=>[x,y,0]),[[0,-.014],[0,.051],[.036,.09],
    [.088,.09],[.103,.038],[.152,.032],[.152,-.012]],{up:[0,0,1],range:900})
  return {trace,throat,arc}
}

function gothicLight(f,id,x,base,top,width,n){
  const g=face(f,x,0),east=n===4,rise=east?1.92:1.69,spring=top-rise
  f.opening({id,x,y:(base+top)/2,width,height:top-base,rise,kind:'tracery',lights:n,bars:0,rows:8},()=>{
    const {trace,throat,arc}=reveal(g,width,base,top,rise,true,.211)
    // The hood and the return at each stop follow the outer archivolt.
    sweep(g,trim,arc.map(([x,y])=>[x,y,0]),[[.146,-.013],[.146,.07],[.176,.099],
      [.206,.096],[.236,.151],[.307,.153],[.307,.082],[.26,-.014]],{up:[0,0,1],caps:true})
    for(const k of both)g.box(k*(width/2+.243),spring-.065,.069,.199,.168,.243,stone)
    const span=width-.52,step=span/n,r=step/2-.049,holes=[]
    for(let i=0;i<n;i++){
      const u=(i-(n-1)/2)*step
      holes.push(foiled(u,base+.286,spring+.31,r,r*.98))
    }
    if(east){
      for(const k of both){
        // The fork springs from the central mullion. The outer pair
        // encloses two narrow pointed lights under a single hood.
        const patch=pts=>holes.push(pts.map(([u,v])=>[k*u,spring+v]))
        patch([[.062,.23],[.095,.604],[.21,.92],[.44,1.223],[.33,1.324],[.062,1.59]])
        patch([[.147,.31],[.31,.423],[.557,.365],[.722,.19],[.722,.765],[.53,1.07],[.34,.854]])
        patch([[.906,.195],[1.083,.36],[1.264,.401],[1.463,.287],[1.35,.62],[1.123,.887],[.907,.785]])
      }
    }else{
      for(let i=-2;i<=2;i++){
        const u=i*step*.5,h=[1.337,1.136,.824][Math.abs(i)]
        holes.push(foiled(u,spring+(i%2?.218:.409),spring+h,.153,.271))
      }
    }
    trace.plane(ash,-.266,throat,holes)
    const panes=holes.map((path,i)=>insetContour(path,i<n?.041:.022))
    trace.plane(ash,-.436,throat,panes)
    for(const [i,inner] of panes.entries()){
      trace.bevel(trim,holes[i],-.266,inner,-.331)
      trace.bevel(shade,inner,-.331,inner,-.436)
      const glass=east?'#634961':'#758795'
      if(i>=n){
        glazedLight(g,inner,-.392,{glass,device:'clear'},960)
        continue
      }
      const b=inner[0][1],step=(inner[1][1]-b)/8
      const bars=Array.from({length:7},(_,j)=>b+step*(j+1))
      const grid=east?{columns:[.49],rows:Array.from({length:8},(_,j)=>(j+1)*.103),
        tints:[['#763744','#465172'],['#43507c','#82413a'],['#674467','#798491'],
          ['#973f42','#50647e'],['#494f6f','#82494a'],['#836483','#505675']]}:undefined
      glazedLight(g,inner,-.392,{device:'quarries',pitch:.172,glass,grid,bars},960)
      for(const y of bars)ironBar(g,[[inner[0][0],y,-.411],[inner.at(-1)[0],y,-.411]],{width:.025})
    }
  })
  sill(g,{y:base,width:width+.33,style:'gothic',colour:ash})
}

function chapelArch(north){
  const x=30.605-(25.06+28.81)/2,r=1.875,head=5.63
  const f=face(north,x,0)
  north.part('lady-chapel',{kind:'passage',x,y:head/2,width:2*r,height:head})
  north.cut(x,(head-1)/2,2*r,head+1)
  const line=openingContour({width:r*2,sill:-1,head,rise:2.23,pointed:true})
  const trace=stoneTrace(mouldings(f,960))
  for(const z of [0,-.66])for(const k of both){
    trace.plane(ash,z,[...line.slice(1,-1).filter(([u])=>u*k>=0),[k*r,head]])
  }
  trace.bevel(trim,line,0,line,-.66)
  for(const [z,k] of [[0,1],[-.66,-1]])
    sweep(f,trim,line.map(([u,y])=>[u,y,z]),[[0,0],[.069,.093*k],[.128,.093*k],
      [.177,.035*k],[.231,.104*k],[.27,.087*k],[.27,0]],{up:[0,0,1]})
}

// The double chevron on the round heads is carved across each voussoir.
// Use the same sequence for the smaller inner order, seen from the choir.
function norman(f,x){
  const base=4.16,r=.61,head=6.68,spring=head-r,g=face(f,x,0)
  f.opening({id:'norman',kind:'segmental',x,y:(base+head)/2,width:2*r,height:head-base,
    rise:r,lights:1,bars:2,rows:7},()=>{
    const {trace,throat}=reveal(g,2*r,base,head,r,false,.121)
    trace.bevel(shade,throat,-.266,throat,-.436)
    glazedLight(g,throat,-.353,{device:'quarries',pitch:.136,bars:[4.84,5.49],glass:'#7a7576'},960)
    for(const [z,k] of [[0,1],[-.66,-1]]){
      for(let j=0;j<2;j++){
        const band=samples(48,t=>{
          const a=t*pi,d=r+.108+j*.117+.052*Math.cos(24*a)
          return [d*Math.cos(a),spring+d*Math.sin(a),z+.139*k]
        })
        sweep(g,trim,band,[[-.056,-.154*k],[-.056,.017*k],[0,.071*k],[.056,.023*k],
          [.056,-.154*k]],{up:[0,0,1],caps:true})
      }
      for(const sign of both)shaft(g,sign*(r+.151),z+k*.115,base,spring,.085)
    }
  })
  for(const side of [g,face(g,0,-facingDepth,pi)]){
    sill(side,{y:base-.048,width:1.93,style:'continuous'})
    side.box(0,base-.024,.126,1.93,.052,.276,stone)
  }
}

function shaft(g,x,z,b,t,r){
  const v=t-b
  revolve(g,ash,[[0,1.61],[.55,1.61],[.68,1.18],[.97,1.33],[1.28,1],
    [v/r-2.05,1],[v/r-2,1.2],[v/r-1.77,1.2],[v/r-1.73,1],
    [v/r-.65,1.68],[v/r-.5,1.68]].map(([h,d])=>[b+h*r,d*r]),{x,z,steps:12})
  g.box(x,t-r*.23,z,3.62*r,r*.56,3.62*r,stone)
  for(const k of [-1,0,1])g.ball(x+k*r*.88,t-r*1.11,z+(z>0?1:-1)*r*1.15,.46*r,.61*r,.47*r,stone)
}

// Taunt's 1907 southern elevation: two independent sloping weatherings
// above the crypt stair. Leave the entire stair width free below them.
function cryptStair(f){
  const x=32.295-30.605,g=face(f,x,2.12),r=.575
  f.footprint(x,1.06,1.81,2.12)
  // The recess opens below the choir, under a deep stone lintel.
  // Keep the sill exactly at the facade base (-1.20).
  f.cut(x,-.2,2*r,2)
  f.box(x,.96,-.33,2*r,.32,.66,stone)
  f.part('crypt-stair',{kind:'passage',x,y:1.24,z:2.12,width:1.81,height:2.48,projection:2.12})
  for(const k of both){
    g.box(k*.74,.63,-1.06,.33,3.62,2.12,rubble)
    g.block(k*.74,-1.06,.33,2.12)
  }
  // Side walls continue until they meet the chancel. Do not span
  // the stairwell with masonry below the doorway springing.
  const ring=openingContour({width:2*r,sill:-1.18,head:2.19,rise:.52,pointed:true})
  const arc=ring.slice(1,-1),trace=stoneTrace(mouldings(g,960))
  for(const z of [0,-.242])trace.plane(ash,z,[...arc,[r,2.44],[-r,2.44]])
  trace.bevel(shade,ring,0,ring,-.242)
  sweep(g,trim,ring.map(([u,y])=>[u,y,0]),[[0,-.023],[.074,.061],[.131,.061],[.131,-.03]],{up:[0,0,1]})
  sweep(g,ash,arc.map(([u,y])=>[u,y,0]),[[.161,0],[.161,.106],[.21,.173],[.267,.153],[.267,0]],{up:[0,0,1]})
  const rows=[[2.44,0],[4.47,-.98],[4.92,-.98],[7.05,-2.12]]
  const draw=mouldings(g,960)
  for(const k of both){
    const u=k*.903
    draw(ash,[u,2.44,-2.12],[u,2.44,0],[u,4.47,-.98],[u,4.47,-2.12])
    draw(ash,[u,4.47,-2.12],[u,4.47,-.98],[u,4.92,-.98],[u,7.05,-2.12])
  }
  g.box(0,2.39,-1.06,1.81,.098,2.12,stone)
  g.box(0,4.695,-1.55,1.81,.45,1.14,stone)
  for(const i of [0,2]){
    const [b,z]=rows[i],[t,d]=rows[i+1]
    roofPlanes(g,{faces:[[[-.986,b,z+.078],[.986,b,z+.078],[.986,t,d],[-.986,t,d]]],
      thickness:.082,colour:'#665e58',seams:false})
  }
  // The west pier marks the break between the tall mesh of the nave
  // and the two chancel bays.
  const end=face(f,-half,.37)
  end.box(0,2.79,.49,1.01,7.91,1.056,rubble)
  end.block(0,.49,1.01,1.056)
  roofPlanes(end,{faces:[[[-.586,6.72,1.1],[.586,6.72,1.1],[.586,8.53,-.24],[-.586,8.53,-.24]]],
    thickness:.09,colour:'#777471'})
  for(const k of both)draw(ash,[-x-half+k*.502,6.71,-.72],[-x-half+k*.502,8.53,-1.99],[-x-half+k*.502,6.71,-1.99])
}

function eastEnd(s,east){
  // The gable is a screen, standing well above the shallow lead roof.
  east.gable(0,9.13,-.334,.64,3.12,depth-.46,rubble,pi/2)
  const rake=[[-3.79,9.19,0],[0,12.39,0],[3.79,9.19,0]]
  course(east,trim,rake,[[-.71,-.135],[.043,-.135],[.1,-.054],[.1,0],[-.71,0]])
  east.box(0,8.13,-.621,.438,.573,.089,'#352b25')
  east.opening({id:'chamber',x:0,y:8.13,width:.374,height:.504,kind:'fixed',lights:1,rows:1})
  // The surviving shutter in the high east gable is blind from below.
  const slot=openingContour({width:.482,sill:9.95,head:11.14,rise:.241})
  stoneTrace(mouldings(east,900)).plane(shade,.014,slot)
  sweep(east,trim,slot.map(([u,v])=>[u,v,.012]),[[0,0],[.069,.083],[.156,.083],[.156,-.032]],{up:[0,0,1]})
  for(const k of both){
    const x=half-.526,z=k<0?-depth+.738:-.565
    const g=face(s,x,z)
    g.box(0,4.045,0,1.667,10.45,1.466,rubble)
    g.block(0,0,1.667,1.466)
    for(const sign of both){
      g.box(.781,4.05,sign*.613,.175,10.45,.265,stone)
      g.box(sign*.77,4.05,k*.666,.25,10.45,.182,stone)
    }
    g.box(0,9.364,0,1.93,.21,1.97,stone)
    revolve(g,ash,[[9.43,.923],[9.54,.955],[9.67,.876],[11.09,.876],[11.13,.949],
      [11.21,.98],[11.29,.98]],{steps:24,range:1600})
    revolve(g,new Color('#8c8373'),[[11.28,.945],[12.89,.061],[12.98,.013]],{steps:24,range:1600})
    for(let i=1;i<=8;i++){
      const y=11.28+i*.176,r=.945-(y-11.28)*.549
      revolve(g,shade,[[y-.029,r+.022],[y,r+.017]],{steps:20,range:185})
    }
    for(const a of [pi/2,k>0?0:pi]){
      const wall=face(face(g,0,0,a),0,.88)
      const hole=openingContour({width:.187,sill:10.02,head:10.54,rise:.094})
      stoneTrace(mouldings(wall,640)).plane(shade,0,hole)
      sweep(wall,trim,hole.map(([u,v])=>[u,v,.003]),[[0,-.01],[.045,.034],[.102,.034],[.102,-.041]],{up:[0,0,1]})
    }
  }
}

// POX0108829: the parapet quatrefoils are slightly broader than the
// modillion spacing below. Worn heads are simplified to tapered blocks.
function arcadedBed(g){
  const arc=samples(9,t=>[-.165*Math.cos(pi*t),.165*Math.sin(pi*t)])
  const trace=stoneTrace(mouldings(g,380))
  trace.plane(ash,.244,[...arc,[.222,0],[.222,.258],[-.222,.258],[-.222,0]])
  const draw=mouldings(g,380)
  for(let i=1;i<arc.length;i++){
    const a=arc[i-1],b=arc[i]
    draw(shade,[...a,0],[...a,.244],[...b,.244],[...b,0])
  }
  loft(g,ash,[[0,.31,.085],[-.11,.29,.075],[-.23,.158,.065],[-.26,.049,.045]].map(([y,z,r])=>
    [[.222-r,y,0],[.222-r,y,z],[.222+r,y,z],[.222+r,y,0]]),{smooth:false,range:380,caps:true})
}

function cornices(south,north,east){
  const drip=profile(-.334,0,.005).projection(.521).fillet(.049).ovolo(.038,.05)
    .fillet(.041).weather(.153,.062).points
  for(const [f,lo,hi] of [[south,-half,4.93],[north,-4.93,half]]){
    const w=hi-lo,centre=(lo+hi)/2
    f.box(centre,9.217,-.1,w,.59,.36,stone)
    for(const y of [8.767,9.5])course(f,trim,[[lo,y,0],[hi,y,0]],drip)
    if(f===south)repeatRelief(f,Array.from({length:17},(_,i)=>({x:lo+(i+.5)*w/17,y:9.21,z:.083})),quatrefoil)
    const n=f===south?25:13
    repeatRelief(f,Array.from({length:n},(_,i)=>({x:lo+.222+.444*i,y:8.522})),arcadedBed)
  }
  // Billets turn the corner beneath the Norman lancets and stop at
  // either spring of the later east window.
  for(const [g,a,b,y] of [[south,2.61,5.95,4.13],[north,-5.94,-2.07,4.13],
      [east,-3.92,-2.02,5.01],[east,2.02,3.92,5.01]]){
    const z=g===east?.33:.118
    g.box((a+b)/2,y,z/2,b-a,.108,z+.02,stone)
    for(let x=a+.069;x<b;x+=.178)g.box(x,y-.034,z,.09,.118,.118,stone)
  }
  // Remnants of the blind arches immediately flanking the priest's bay.
  for(const k of both){
    const x=-3.19+1.994*k
    const path=openingContour({width:.43,sill:4.41,head:5.66,rise:.27,pointed:true})
    sweep(south,ash,path.map(([u,y])=>[u+x,y,0]),[[0,0],[.044,.082],[.119,.081],[.119,0]],{up:[0,0,1]})
    sill(south,{x,y:4.43,width:.73,style:'plain'})
  }
}

const oak='#613e2a',walnut='#473022',brass='#bb9451'
function interior(f){
  // Establish the east end in the same church coordinates as the nave
  // and crypt. The floor leaves an opening over the descending stair.
  const x0=24.61,x1=36.21
  const flags=material('ashlar','#afa18b')
  f.box(24.475,.18,-4.18,.27,.18,4.4,flags)
  function pavement(a,b,c,d){
    f.box((a+b)/2,.34,(c+d)/2,b-a,.16,d-c,flags)
  }
  pavement(x0,x1,-7.7,-1.78)
  pavement(x0,31.72,-1.78,-1.03)
  pavement(32.87,x1,-1.78,-1.03)
  for(const [x,z,w,d] of [[31.63,-1.405,.18,.75],[32.96,-1.405,.18,.75],[32.295,-1.855,1.51,.15]]){
    f.box(x,.714,z,w,.944,d,stone)
    f.box(x,1.212,z,w+.056,.122,d+.056,flags)
    f.obstacle(x,z,w,d)
  }
  f.box(32.295,1.18,-1.41,1.275,.164,.81,stone)
  f.obstacle(32.295,-1.41,1.275,.81)
  // Paving inside the brass rail and the choir aisle share the floor level.
  const tile=mouldings(f,185)
  const colours=['#8c583c','#ac815e','#775246','#c29d76'].map(c=>new Color(c))
  for(let i=0;i<30;i++)for(let j=-3;j<3;j++){
    const x=24.612+i*.385,z=-4.365+j*.385,d=.379
    tile(colours[(i+j+34)%2+(Math.abs(j+.5)>2?2:0)],[x,.424,z],[x+d,.424,z],[x+d,.424,z+d],[x,.424,z+d])
  }
  const z=-4.365,bay=5.935
  for(const x of [24.34+bay/2,36.21-bay/2]){
    const g=face(f,x,z)
    vaultOrnament(g,bay/2,x>30)
    vault(g,{style:'quadripartite',width:bay,depth:6.67,y:4.06,rise:4.29,
      ribWidth:.319,drop:.28,colour:'#c7b799',trim:'#d8c5a5'})
  }
  for(const x of [24.58,30.275,35.94])for(const side of both){
    const g=face(f,x,z+side*3.335,side>0?pi:0)
    for(const k of [-1,0,1])shaft(g,k*.23,.129,.42,4.08,k===0?.143:.093)
    g.box(0,4.042,.176,.949,.114,.564,stone)
    g.obstacle(0,.138,.79,.286)
  }
  chapelScreen(f)
  furnishings(f)
}

// POX0108866, view towards Lady Chapel. Keep the eastern opening clear.
function chapelScreen(f){
  for(const x of [25.19,27.315,28.704]){
    f.box(x,1.637,-8.029,.166,2.54,.173,oak)
    f.cyl(x,3.011,-8.029,.042,.085,.22,walnut,8)
    f.obstacle(x,-8.029,.17,.18)
  }
  for(const y of [2.59,2.86])f.box(26.93,y,-8.029,3.741,.091,.158,oak)
  const crest=stoneTrace(mouldings(face(f,26.93,-8.03),185))
  const cuts=Array.from({length:17},(_,i)=>foiled((i-8)*.21,2.627,2.813,.076,.087))
  const rail=[[-1.846,2.59],[1.846,2.59],[1.846,2.86],[-1.846,2.86]]
  const timber=new Color(oak)
  for(const z of [-.05,.05])crest.plane(timber,z,rail,cuts)
  for(const cut of cuts)crest.bevel(timber,cut,-.05,cut,.05)
  for(let i=0;i<3;i++)panel(placed(f,25.569+i*.682,-8.03,0,.42),{width:.685,height:.877})
  for(let i=0;i<12;i++)revolve(f,timber,[[1.27,.05],[1.38,.042],[1.418,.026],
    [2.354,.026],[2.41,.045],[2.57,.042]],{x:25.38+i*.166,z:-8.03,steps:6})
  f.obstacle(26.25,-8.03,2.19,.115)
  const wall=face(f,33.825,-7.7)
  wall.box(0,1.471,.014,1.065,2.111,.076,walnut)
  wall.box(0,2.93,.064,.059,.576,.079,oak)
  wall.box(0,2.99,.064,.382,.062,.079,oak)
  for(const x of [-1.106,0]){
    const arc=openingContour({width:1.05,sill:.464,head:2.68,rise:.178,pointed:true})
    sweep(wall,trim,arc.map(([u,y])=>[u+x,y,.041]),[[0,0],[.058,.072],[.116,.046],[.116,-.054]],{up:[0,0,1]})
  }
}

// POX0096268 (April 1909) shows low panelled stalls, a slender rail,
// a light embroidered frontal and a dark gradine below the glass.
function furnishings(f){
  for(const k of both){
    const stalls=face(f,26.94,-4.365+k*2.083,k>0?pi:0)
    for(const [j,x] of [-1.224,-.612,0,.612,1.224].entries()){
      panel(placed(stalls,x,-.47,0,.424),{width:.616,height:.98,colour:oak})
      panel(placed(stalls,x,.518,0,.424),{width:.616,height:.792,colour:oak})
      if(j<4)stalls.box(x+.306,.855,-.215,.048,.865,.55,walnut)
    }
    for(const [y,z,h,d] of [[.899,-.273,.08,.428],[1.408,-.47,.081,.11],[1.254,.521,.076,.23]])
      stalls.box(0,y,z,3.156,h,d,oak)
    stalls.obstacle(0,0,3.12,1.12)
    stalls.box(0,.438,0,3.21,.052,1.26,walnut)
    const z=-4.365+k*1.948
    f.box(33.016,1.297,z,.082,.073,2.361,oak)
    for(let i=-3;i<=3;i++)revolve(f,new Color(brass),[[.42,.043],[.485,.033],[.844,.018],[1.23,.028],[1.28,.048]],{x:33.016,z:z+i*.372,steps:7})
    f.obstacle(33.016,z,.081,2.369)
  }
  const g=face(f,35.431,-4.365,-pi/2)
  g.box(0,1.006,0,2.728,1.172,.93,oak)
  g.obstacle(0,0,2.73,.93)
  // A folded linen fall, with contrasting orphreys applied over it.
  loft(g,new Color('#dfcc9e'),[.486,1.585].map(y=>samples(88,t=>
    [(t-.5)*2.767,y,.484+.019*Math.cos(t*44*pi)])),{closed:false,range:185})
  g.box(0,1.61,0,2.875,.066,1.019,'#ece0c0')
  for(const y of [.61,1.373])g.box(0,y,.515,2.75,.079,.021,material('paint','#743733'))
  for(const x of [-.94,0,.94]){
    g.box(x,1.006,.525,.187,1.058,.019,material('paint','#66302d'))
    cross(g,x,1.006,.551,.36,.027)
  }
  g.box(0,1.783,-.387,2.87,.283,.315,walnut)
  cross(g,0,2.422,-.361,1.08,.062)
  for(const x of [-1.11,-.77,.77,1.11]){
    revolve(g,new Color(brass),[[1.912,.111],[1.974,.086],[2.023,.03],[2.202,.027],[2.229,.073],[2.267,.072]],{x,z:-.367,steps:8})
    revolve(g,new Color('#e8d9b7'),[[2.253,.032],[2.662,.031]],{x,z:-.367,steps:8,caps:true})
  }
}

function cross(f,x,y,z,h,w){
  const arms={width:w,depth:w,colour:brass}
  ironBar(f,[[x,y-h/2,z],[x,y+h/2,z]],arms)
  ironBar(f,[[x-.26*h,y+.17*h,z],[x+.26*h,y+.17*h,z]],arms)
}

// CRSBI 7077 and POX0079257. Follow the quarter-ellipse of the actual
// diagonal rib, turning the ornament from vertical to horizontal as
// it climbs. Rings on the eastern pair, double chevron on the west.
function vaultOrnament(f,a,east){
  const b=3.335,d=Math.hypot(a,b),draw=mouldings(f,185)
  for(const i of both)for(const k of both){
    function station(t,u,depth){
      const angle=t*pi/2,v=Math.cos(angle),h=Math.sin(angle)
      const r=v*(d-depth),y=4.06+h*(4.29-depth)
      return [i*(r*a+u*b)/d,y,k*(r*b-u*a)/d]
    }
    function band(path,w){
      let prev
      for(const [t,u,dt,du] of path){
        const pair=[station(t-dt*w/6.9,u-du*w,.187),station(t+dt*w/6.9,u+du*w,.187)]
        if(prev)draw(trim,prev[0],prev[1],pair[1],pair[0])
        prev=pair
      }
    }
    for(let j=1;j<17;j++){
      const mid=j/18
      if(east)band(samples(12,t=>{
        const angle=2*pi*t
        return [mid+.027*Math.cos(angle),.092*Math.sin(angle),Math.cos(angle),Math.sin(angle)]
      }),.021)
      else for(const shift of [-.012,.012])band([[mid-.026+shift,-.109,1,0],[mid+shift,0,1,0],[mid-.026+shift,.109,1,0]],.023)
    }
  }
}
