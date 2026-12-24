import {Color} from 'three'
import {building} from '../architecture/building.js'
import {run,face,sides,pi,pitch,stack} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {facingDepth as skin} from '../core/facade.js'
import {block} from '../architecture/geometry/solids.js'
import {masonryAssembly} from '../architecture/geometry/assembly.js'
import {perimeter} from '../architecture/geometry/perimeter.js'
import {samples,loft} from '../architecture/geometry/surfaces.js'
import {mouldings,patch,repeatRelief} from '../architecture/nearby.js'
import {archPath,section} from '../architecture/profiles.js'
import {carving} from '../architecture/ornament/relief.js'
import {shield} from '../architecture/ornament/sculpture.js'
import {cartouche as armorial} from '../architecture/ornament/heraldry.js'

// The Grand Dormitory in 1901, before the Clipsham rebuild of 1902–06
// (NHLE 1046761). POX0066464 & 0066466, 11 May 1897: five bays each
// side, three lights between the stairs, bench below the central window.
// POX0064490 and ASC Great Quad DJI_0290: panelled spandrels and returns.
// Commons All Souls College Towers (5647178741), 2011: octagon sections.
const source='OS 25-inch, EA DSM. OHC POX0066464, POX0066466, POX0064490. NHLE 1046761. ASC Great Quad DJI_0290. Commons 5647178741.'
const wall=material('weatheredAshlar','#bda886'),dress=material('ashlar','#cfbb98')
const pale='#d8c6a5',shade='#9d8a70',lead=material('lead','#635f59')
const limestone=new Color(pale),iron='#453f37'
const depth=7.76,base=-1.42,eaves=12.28,tower=5.23,projection=3.965,spacing=5.91
const ledge=[[-.015,0],[.09,0],[.12,.045],[.18,.073],[.18,.141],[.044,.203],[-.015,.203]]
const cornice=[[-.01,0],[.12,0],[.12,.049],[.24,.12],[.29,.14],[.29,.228],[.34,.228],[.34,.314],[.169,.39],[-.01,.39]]
function band(f,y,profile=ledge,options={}){
  f.moulding({y,profile,colour:dress,range:950,...options})
}
function label(f,path,scale=1){
  // Share vertices around the sweep while keeping each fillet sharp.
  const draw=patch(f,460)
  const profile=[[0,-.016],[0,.071],[.043,.102],[.082,.102],[.104,.154],[.167,.154],[.173,-.013]]
  const strips=profile.slice(1).map(()=>[])
  let i=0
  section(path,profile.map(([d,z])=>[d*scale,z*scale]),(a,b,c,d)=>{
    const strip=strips[i++%strips.length]
    if(!strip.length)strip.push([a,d])
    strip.push([b,c])
  })
  for(const strip of strips)draw(limestone,strip)
}

// Segmental heads on the rooms, lancets only in the upper stair and
// lantern. The label stops at the spring, with a returned stone at each end.
function light(f,id,x,sill,width,head,rise,hood=false,n=1){
  const pointed=rise>width/2,kind=rise?(pointed?'pointed':'segmental'):'square'
  f.opening({id,x,y:(sill+head)/2,width,height:head-sill,kind,rise,lights:n,bars:0,
    trim:dress,rows:Math.round((head-sill)/.34),pattern:'y'})
  const r=width/2,spring=head-rise
  if(n===1&&width>1){
    const columns=width>1.19?4:3
    for(let i=1;i<columns;i++){
      const u=2*i/columns-1,h=spring+rise*Math.sqrt(1-u*u)-sill-.086
      f.box(x+u*r,sill+.043+h/2,-.095,.026,h,.034,iron)
    }
    f.box(x,(sill+spring)/2,-.086,width-.079,.045,.047,iron)
  }
  if(!hood)return
  const b=r+.093,stop=spring-(rise?.116:.22)
  if(Array.isArray(hood))hood.push({x,y:spring})
  else hoodMoulding(f,x,spring,b,rise,pointed)
  for(const k of sides)f.box(x+k*(b+.07),stop,.047,.192,.089,.214,dress)
}

function hoodMoulding(f,x,y,r,rise,pointed){
  const path=rise?archPath(x,y,r,rise+.093,pointed,8):[[x-r,y+.09],[x+r,y+.09]]
  const stop=y-(rise?.116:.22)
  label(f,[[x-r,stop],...path,[x+r,stop]],.79)
}

function ogee(f,x,y,r,h){
  const half=samples(9,t=>[r*(1-.45*t-.55*Math.sin(t*pi/2)**2),h*(1-(1-t)**2+t**3)*.5])
  const path=[...half.map(([u,v])=>[x-u,y+v]),...half.slice(0,-1).reverse().map(([u,v])=>[x+u,y+v])]
  label(f,path,.84)
  f.cyl(x,y+h+.122,.103,.065,.161,.27,pale,8)
  f.ball(x,y+h+.24,.107,.11,.113,.111,pale)
  for(const k of sides)f.box(x+k*r,y,.061,.215,.104,.233,dress)
}

// One stone pattern for each size of crocketed pinnacle. Four triangular
// gablets rise from its collar. The crockets spring from the arrises.
function pinnacles(f,places,r,h){
  function stone(g,detail){
    const square=(t,w)=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([x,z])=>[x*r*w,t*h,z*r*w])
    const stations=[[0,1.07],[.045,1.07],[.085,.83],[.47,.83],[.495,1.04],[.525,1.04],
      [.55,.831],[.89,.215],[.92,.213],[.93,.35],[.98,.35],[1,.12]]
    loft(g,limestone,stations.map(([t,w])=>square(t,w)),{smooth:false,caps:true,range:1600})
    if(!detail)return
    for(let j=0;j<4;j++){
      const a=face(g,0,0,j*pi/2),draw=mouldings(a,1600)
      const p=[[-r,h*.525],[0,h*.63],[r,h*.525]]
      draw(limestone,...p.map(([x,y])=>[x,y,r*.87]))
      section(p,[[0,r*.46],[0,r*1.03],[r*.135,r*1.03],[r*.135,r*.28]],(...q)=>draw(limestone,...q))
      for(let i=0;i<5;i++){
        const t=.58+i*.068,u=r*(.83-(t-.55)*1.81)
        const leaf=(v,b,d)=>[[0,1],[1,0],[0,-1],[-1,0]].map(([x,z])=>[u+r*(b+x*d),t*h+r*v,u+r*(b+z*d)])
        loft(a,limestone,[leaf(0,-.035,.138),leaf(.12,.126,.194),leaf(.296,.176,.128),leaf(.37,.093,.028)],
          {range:1600,caps:true})
      }
    }
  }
  repeatRelief(f,places,g=>stone(g,true),g=>stone(g,false))
}

function wing(f,from,to,sign,hoods){
  const w=to-from,bay=w/5,mid=(from+to)/2
  const axis=i=>mid+sign*(i-2.5)*bay
  const piers=[]
  for(let i=0;i<5;i++){
    const x=axis(i+.5),id=(sign<0?'north-':'south-')+(i+1)
    light(f,id+'-lower',x,.93,1.433,3.54,.487,hoods.lower)
    light(f,id+'-middle',x,4.81,1.369,7.31,.366)
    light(f,id+'-upper',x,8.57,1.369,11.56,.476,hoods.upper)
    f.box(x,7.937,.026,1.335,.992,.102,shade)
    for(let j=-2;j<=2;j++)f.box(x+j*.24,7.937,.085,.2,.818,.066,wall)
    if(i===2)f.box(x,7.94,.134,1.46,.81,.115,dress)
    const u=axis(i+1)-(i===4?sign*.32:0)
    for(const [a,b,d,width] of [[-.49,.63,.59,.86],[.63,4.19,.46,.674],[4.19,12.26,.359,.52],[12.26,13.48,.383,.537]]){
      f.box(u,(a+b)/2,d/2,width,b-a,d,dress)
      f.box(u,b-.08,d/2,width+.132,.168,d+.138,pale)
    }
    f.obstacle(u,.295,.86,.59)
    piers.push({x:u,y:13.48,z:.187})
  }
  for(const y of [.51,4.025,12.064])band(f,y,ledge,{from,to})
  f.box(mid,12.61,-.147,w,.68,.338,wall)
  f.box(mid,12.948,-.142,w,.109,.454,dress)
  for(let i=0;i<10;i++){
    const x=axis((i+.5)/2)
    f.box(x,13.239,-.147,bay*.258,.511,.337,wall)
    f.box(x,13.521,-.147,bay*.284,.104,.453,dress)
  }
  return piers
}

// A blind quatrefoil frieze beneath the pierced parapet. The centre
// pinnacle divides the openings into two equal groups.
function centre(f){
  for(const k of sides){
    light(f,'side-'+k,k*1.83,.91,.791,3.58,0)
    f.box(k*1.83,3.66,.026,1.16,.179,.222,dress)
    f.box(k*2.88,7.83,.142,.106,15.81,.101,iron)
    shield(f,{x:k*1.835,y:4.94,z:.058,colour:pale,size:.707})
    for(let i=0;i<5;i++)f.box(k*2.88,i*3.11+1.262,.151,.164,.09,.152,lead)
  }
  light(f,'hall',0,.89,1.844,4.265,.767)
  ogee(f,0,3.948,1.125,1.353)
  for(let j=-1;j<=1;j++){
    const x=j*1.947
    light(f,'piano-'+(j+2),x,6.205,1.489,9.197,.47,true)
    light(f,'upper-'+(j+2),x,9.991,1.368,12.657,.41)
    ogee(f,x,12.448,.86,.777)
  }
  for(const y of [.598,5.803,9.5,13.952,14.839])band(f,y)
  for(let i=-4;i<=4;i++){
    const g=carving(f,{x:i*.661,y:14.49,z:.018,colour:pale,range:390})
    g.tube(samples(28,t=>{
      const r=.196+.052*Math.cos(t*8*pi)
      return [r*Math.sin(t*2*pi),r*Math.cos(t*2*pi),.042]
    },true),.036,{loop:true,steps:4})
    label(f,archPath(i*.661,13.536,.297,.262,false,5),.43)
  }
  for(let i=-6;i<=6;i++){
    f.box(i*.474,15.489,-.128,.195,.913,.327,wall)
    f.cyl(i*.474,15.883,-.128,.204,.105,.23,pale,8)
  }
  f.box(0,16.069,-.131,f.w,.191,.467,dress)
  f.box(0,15.538,-.087,.676,1.249,.562,dress)
  pinnacles(f,[{x:0,y:16.15,z:-.072}],.351,4.337)
  for(const k of sides){
    f.box(k*1.062,.266,.716,.115,.558,.499,'#50412e')
    f.box(k*1.062,.638,.533,.103,.893,.089,'#50412e')
  }
  for(let i=0;i<4;i++)f.box(0,.55,.56+i*.129,2.617,.066,.111,'#735c42')
  f.box(0,.977,.546,2.56,.186,.069,'#664f36')
  f.obstacle(0,.738,2.6,.58)
}

// Commons 5647178741 resolves a checked fess beneath a red bend on
// the north tower, three roses and flanking beasts on the south. The
// crest silhouettes and weathered paint are interpretive for 1901.
function bird(g){
  g.oval(0,.175,.101,.318,.151,.123,8)
  g.tube([[-.158,.136,.087],[-.292,.269,.094],[-.264,.442,.111],[-.343,.479,.124],
    [-.496,.431,.122]],.066,{steps:6,scale:t=>1-t*.72})
  g.oval(-.322,.469,.119,.085,.067,.062,6)
  g.slab([[-.091,.141],[.036,.467],[.158,.69],[.281,.625],[.437,.463],[.364,.241],[.155,.149]],
    .072,.114,.019)
  for(let i=0;i<4;i++)g.tube([[-.06,.18,.193],[.053+.06*i,.286,.209],[.151+i*.116,.68-i*.091,.208]],
    .047,{steps:4,scale:t=>1-t*.7})
  g.block(0,.032,-.061,.824,.096,.261,.018)
}
function rampant(g){
  g.slab([[-.195,.407],[-.042,.459],[.016,.497],[.127,.42],[.134,.336],[.069,.216],
    [.098,.141],[.035,.155],[.071,.031],[-.02,.083],[.093,-.123],[.057,-.25],
    [.105,-.387],[.006,-.46],[-.144,-.438],[-.076,-.378],[-.059,-.252],
    [-.169,-.312],[-.224,-.357],[-.24,-.273],[-.113,-.198],[-.156,-.105],
    [-.074,-.021],[-.119,.116],[-.214,.071],[-.246,.269],[-.173,.248],
    [-.159,.17],[-.043,.276],[-.167,.3],[-.094,.342],[-.207,.347]],0,.086)
  g.tube([[.032,-.176,.051],[.174,-.092,.039],[.182,.042,.048],[.148,.147,.054],
    [.183,.235,.051],[.231,.166,.05]],.023,{steps:4})
}
function cartouche(f,k){
  const north=k<0,y=18.633
  f.part('arms',{x:0,y:y+.298,z:.152,width:1.182,height:2.28,depth:.409,kind:'cartouche'})
  const spec={y,z:.027,size:.834,colour:pale,range:375,crest:bird}
  if(north)return armorial(f,{...spec,field:'#cbb684',
    outline:[[-.5,.52],[0,.487],[.5,.52],[.456,.112],[.512,-.332],[.447,-.506],
      [.198,-.489],[0,-.552],[-.198,-.489],[-.447,-.506],[-.512,-.332],[-.456,.112]],
    charges:[{kind:'fess',width:.293,colour:['#456272','#98a3a8']},
      {kind:'bend',width:.197,colour:'#9f4847'}]})
  const blue='#538887',red='#995440'
  armorial(f,{...spec,field:'#cfac85',helm:true,mantle:red,charges:[
    {kind:'pale',width:.296,colour:'#c29b78'},
    ...sides.map(i=>({kind:rampant,x:i*.286,y:.119,size:.56,colour:red})),
    ...[-1,0,1].map(i=>({kind:'rose',y:i*.284,size:.236,colour:'#dbd8c6'}))]})
  for(const i of sides){
    const g=carving(f,{x:i*.497,y,z:.079,colour:i<0?'#3e4144':blue,range:375})
    g.tube([[0,-.583,0],[i*.06,-.246,.041],[i*.049,.267,.061],[-i*.063,.439,.082]],
      .101,{steps:6,scale:t=>.62+.45*Math.sin(pi*t)})
    g.oval(-i*.087,.432,.124,.083,.101,.062,7)
    g.oval(-i*.127,.449,.171,.016,.016,.017,6)
    g.tube([[-i*.089,.432,.13],[-i*.143,.426,.144],[-i*.188,.396,.142]],.034,
      {steps:4,scale:t=>1-.88*t})
    g.oval(i*.049,-.023,.106,.106,.311,.097,7)
    for(let j=0;j<4;j++)g.tube([[0,.176,.139],[i*.104,-.16,.104],[i*(.16-.068*j),-.494,.119]],
      .04,{steps:4,scale:t=>1-t*.81})
  }
  const ribbon=carving(f,{y:y-.657,z:.189,colour:blue,range:375})
  ribbon.tube(samples(23,t=>[1.123*(t-.5),.044*Math.cos(t*pi*4),.038*Math.sin(t*pi*3)]),
    .077,{section:[[-.97,-.27],[.97,-.27],[.97,.27],[-.97,.27]],caps:true})
}

// Only four faces of each octagon carry traceried lancets.
function lantern(f,id,y,top,apothem,upper){
  const radius=apothem/Math.cos(pi/8),width=2*apothem*Math.tan(pi/8)
  const core=(apothem-skin)/Math.cos(pi/8)
  f.cyl(0,(top+y)/2,0,core,core,top-y,wall,8,0,0,pi/8)
  const planes=[],points=[]
  for(let j=0;j<8;j++){
    const turn=j*pi/4,a=face(f,0,0,turn)
    const wallFace=f.elevation(id+'-'+(j+1),face(a,0,apothem),{width,base:y,top,skin:true})
    planes.push(wallFace)
    if(j%2)continue
    const w=upper?.508:.802
    light(wallFace,'lancet',0,y+.271,w,top-.407,w*.744,false,upper?1:2)
    if(!upper)ogee(wallFace,0,top-.893,w*.66,.619)
    else label(wallFace,archPath(0,top-.82,.371,.527,true,7),.53)
    for(const sign of sides){
      const x=sign*(width/2-.053)
      wallFace.box(x,(top+y)/2,.038,.164,top-y,.206,dress)
      wallFace.cyl(x,top+.093,.013,.021,.208,.294,pale,4,0,0,pi/4)
    }
    const theta=turn+pi/8
    points.push({x:radius*Math.sin(theta),y:top+.124,z:radius*Math.cos(theta)})
    if(upper){
      for(let i=-2;i<=2;i++)wallFace.box(i*.205,top+.443,-.012,.089,.647,.148,dress)
      wallFace.box(0,top+.794,-.012,width,.112,.198,dress)
    }
  }
  band(perimeter(planes),top-.075)
  f.cyl(0,top+.071,0,radius+.028,radius+.028,.109,lead,8,0,0,pi/8)
  if(upper)pinnacles(f,points,.165,2.151)
}

function corbels(f,c){
  const places=[]
  for(const k of sides)for(let j=0;j<4;j++)for(let i=0;i<10;i++){
    const yaw=j*pi/2,a=Math.cos(yaw),b=Math.sin(yaw),u=(i-4.5)*tower/10,v=tower/2+.019
    places.push({x:c+k*spacing+a*u+b*v,y:20.354,z:projection-tower/2+a*v-b*u,yaw})
  }
  repeatRelief(f,places,g=>{
    label(g,archPath(0,-.254,tower/20,.239,true,5),.51)
    for(const k of sides){
      const draw=mouldings(g,460)
      const x=k*tower/20
      draw(limestone,[x-.06,-.231,.121],[x+.06,-.231,.121],[x,-.43,0])
    }
  })
}

function towerFace(f,j,k){
  const front=j===0,outer=j===(k<0?3:1)
  if(front){
    f.door({id:'stair',sill:.292,width:1.42,height:2.495,fanlight:'round',fanHeight:.708,
      paint:'#403126',trim:pale})
    label(f,archPath(0,2.787,.827,.827,false,9))
    for(let i=0;i<3;i++)f.box(0,.05+i*.097,.839-i*.314,2.677,.113,.333,dress)
    light(f,'middle',0,4.851,1.342,7.284,.331)
    light(f,'upper',0,8.549,1.342,10.446,.369,true)
    for(let i=-2;i<=2;i++)f.box(i*.249,7.913,.024,.19,.705,.095,dress)
    cartouche(f,k)
  }
  for(const i of sides){
    const x=i*.965
    if(front||outer)light(f,'lancet-'+i,x,11.593,.798,15.609,.556,true)
    light(f,'attic-'+i,x,17.718,.735,19.61,0,true)
    for(const [y,h,w,d] of [[.388,4.223,.846,.666],[4.175,10.915,.732,.512],[10.904,16.71,.543,.374]]){
      if(j===2&&h<eaves)continue
      const u=i*(tower/2-w/2)
      f.box(u,(y+h)/2,d/2,w,h-y,d,wall)
      f.box(u,h-.111,d/2,w+.095,.171,d+.081,dress)
      f.gable(u,h-.035,d/2,d+.079,w*.47,w+.068,dress,pi/2)
      if(y<1){
        f.box(u,.184,d/2,w+.18,.707,d+.179,dress)
        f.obstacle(u,d/2,w+.18,d+.179)
      }
    }
  }
  if(front||outer){
    f.box(0,13.784,.067,.334,5.721,.28,dress)
    f.gable(0,16.646,.068,.304,.279,.368,dress,pi/2)
  }
  for(let j=-4;j<=4;j++)f.box(j*.356,21.648,-.319,.154,.904,.207,dress)
  f.box(0,22.147,-.319,3.431,.145,.312,dress)
}

function pavilion(quad,x,k,cores){
  const name=k<0?'north':'south',z=projection-tower/2,top=21.13
  quad.part(name+'-tower',{kind:'tower',x,y:15.6,z,width:tower,height:31.2,depth:tower})
  const p=quad.elevation(name,face(quad,x,z),{width:tower,base,top:31.2})
  const d=tower-2*skin
  cores.add(name,p,block(0,0,d,d,base,top),wall)
  p.block(0,(tower-projection)/2,tower,projection)
  const planes=[]
  for(let j=0;j<4;j++){
    const side=face(p,0,0,j*pi/2)
    const f=p.elevation(['west','south','east','north'][j],face(side,0,tower/2),{width:j%2?d:tower,base,top,skin:true})
    planes.push(f)
    towerFace(f,j,k)
    side.box(1.98,21.977,1.98,1.012,1.778,1.012,wall)
    side.box(1.98,22.899,1.98,1.085,.169,1.085,dress)
    for(let i=-1;i<=1;i++){
      side.box(i*.317,22.479,1.769,.239,.793,.045,shade)
      side.box(i*.317+.157,22.479,1.802,.067,.836,.12,pale)
    }
    side.box(0,22.917,1.752,1.174,.109,.233,dress)
    for(const t of sides)side.box(1.98+t*.284,21.99,2.466,.129,1.694,.133,dress)
  }
  const edge=perimeter(planes)
  for(const y of [.455,4.068,10.792,16.721])band(edge,y)
  band(edge,20.435,cornice)
  band(edge,20.958)
  p.box(0,21.113,0,tower-.064,.121,tower-.064,lead)
  const points=sides.flatMap(a=>sides.map(b=>({x:a*1.98,z:b*1.98,y:22.971})))
  pinnacles(p,points,.376,3.26)
  p.cyl(0,22.125,0,1.918,1.918,2.021,wall,8,0,0,pi/8)
  p.cyl(0,23.151,0,1.995,1.995,.167,dress,8,0,0,pi/8)
  lantern(p,'lantern',23.21,26.611,1.639,false)
  lantern(p,'crown',26.731,28.925,1.18,true)
}

export function allSoulsTowers(ground){
  const s=run(663.66,118.22,677.59,168.66),width=s.w,half=width/2,c=25.5-half
  const m=spacing+tower/2,d=spacing-tower/2
  const outline=[[-half,0],[c-m,0],[c-m,projection],[c-d,projection],[c-d,.78],
    [c+d,.78],[c+d,projection],[c+m,projection],[c+m,0],[half,0],[half,-depth],[-half,-depth]]
  const model=building(s,{id:'all-souls/towers',period:1901,width,depth,eaves,base,source,wall,
    outline:outline.map(([x,z])=>s.survey(x,z)),
    inferred:'Garden elevation and roof stacks, heraldic devices, back of towers, carving and weathering.'})
  const quad=model.elevation('quad',s,{skin:true})
  const east=model.elevation('east',face(s,0,-depth,pi),{skin:true})
  s.block(0,-depth/2,width,depth)
  const cores=masonryAssembly(s)
  cores.add('dormitory',s,block(0,-depth/2,width,depth-2*skin,base,eaves),wall)
  pitch(s,0,eaves,-depth/2,width,depth,1.48,lead,wall)
  const points=[],hoods={lower:[],upper:[]}
  for(const k of sides){
    const a=k<0?-half:c+m,b=k<0?c-m:half
    points.push(...wing(quad,a,b,k,hoods))
    pavilion(quad,c+spacing*k,k,cores)
    stack(s,c+k*4.76,13.25,-4.17,3,wall)
    stack(s,(a+b)/2,13.126,-4.17,3,wall)
  }
  repeatRelief(quad,hoods.lower,g=>hoodMoulding(g,0,0,1.433/2+.093,.487,false))
  repeatRelief(quad,hoods.upper,g=>hoodMoulding(g,0,0,1.369/2+.093,.476,false))
  corbels(quad,c)
  pinnacles(quad,points,.287,3.433)
  const mid=face(s,c,.78),h=15.032
  mid.block(0,-.39,2*d,.78)
  cores.add('common-room',mid,block(0,-(depth+.78)/2,2*(d+skin),depth+.78-2*skin,base,h),wall)
  cores.finish()
  centre(quad.elevation('common-room',mid,{width:2*d,top:h,base,skin:true}))
  mid.box(0,h,-4.235,2*d,.117,8.452,lead)
  // The plain rear rooms and stack positions are inferred, distinct
  // from the richly hooded and panelled west face in the photographs.
  for(let j=0;j<15;j++){
    const x=(j-7)*width/15
    for(const [i,y] of [1.096,5.016,8.687].entries()){
      const height=[2.548,2.639,2.354][i]
      east.opening({id:'room-'+(j+1)+'-'+(i+1),x,y:y+height/2,width:1.416,height,
        kind:'sash',lights:3,rows:6,trim:'#655b4e'})
      east.box(x,y+height+.115,.038,1.681,.178,.156,dress)
    }
  }
  for(const y of [.542,4.104,11.963])band(east,y)
}
