import {placed} from '../../core/placement.js'
import {tree} from '../../landscape/trees.js'
import {building} from '../../architecture/building.js'
import {roofFootprint,roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {facade,facingDepth} from '../../core/facade.js'
import {material} from '../../architecture/materials.js'
import {run,groundLevel,face,pitch,arch,sides,pi,stack as chimney,brickHead,gradedSill} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {historicDoor} from '../../architecture/craft/historicDoor.js'
import {fallPipe} from '../../architecture/roofs/eavesIron.js'
import {rail} from '../west/newRoadEdges.js'
import {gutter,ledge,dress,old} from '../../union/streetFabric.js'
import {cellar,guard,entry,domestic} from './johnDoors.js'
import {gardens,sharedWalls} from './johnGardens.js'
import {divide} from './beaumontGardens.js'
import {institute} from './clarendonInstitute.js'
import {beaumontNorthEast} from './beaumont.js'
import {beaumontYards} from './beaumontReturn.js'

export {institute}

// Worlledge, Pusey Lane Heritage Report (Dec 2022), pp 7–12, 22.
// Compare the St John's estate plan, OS 1:500 (survey 1874), 1898 and
// 1919–21 revisions, then the roof sequence in EPW022533 (1928,
// looking south). Divisions and offsets traced on the north OS plate.
// Street-width change between the early blocks and the later leases.
// EA 1m DSM minus DTM, profiles at N206610, 206640 and 206670, and
// Earth obliques across the street at 76° and 256°. Typical ridges
// 13–15m here, 8–10m in Beaumont Buildings. Individual dormers, door
// pairings, grilles, service wings and garden layouts are interpretive.
const brick='#9d5a43',red='#984d38',stone='#cebb97',light='#e0cda9'
const iron='#343836',slate='#50535b'
const paint=['#33423b','#473434','#2d393e','#574037','#343331']
const bath=['#d2c19f','#cdb693','#d6c5a4','#cdbb9b','#c6b594']

function frontage(s,a,b,A,B){
  const x=(a+A)/2,z=(b+B)/2
  const f=placed(s.level(x,z),x,z,Math.atan2(b-B,A-a),0)
  f.w=Math.hypot(A-a,B-b)
  return f
}

function stack(f,x,h,z,n){
  chimney(face(f,x,z,pi/2),0,h-.234,0,n,backWall)
}

function attic(f,w,d,h,r,c,dormer,model){
  if(!dormer)return pitch(f,0,h,-d/2,w,d,r,slate,c)
  const bend=d/2-1.18
  for(const k of sides){
    for(const [a,b,y,Y] of [[0,bend,h+r,h+2.12],[bend,d/2,h+2.12,h]]){
      f.box(0,(y+Y)/2,-d/2+k*(a+b)/2,w,.14,Math.hypot(b-a,Y-y)+.07,slate,0,0,k*Math.atan2(y-Y,b-a))
    }
    const x=k*(w/2-.082)
    f.box(x,h+1.06,-d/2,.165,2.12,bend*2,c)
    f.gable(x,h+2.12,-d/2,.165,r-2.12,bend*2,c)
    for(const t of sides)f.gable(x,h,-d/2+t*bend,.165,2.12,2.36,c)
    // A narrow lead cheek on the mansard, with the apron thrown
    // clear of the parapet. Bring the lower lights ahead of the slate.
    const u=face(f,k*w*.236,-.229),lead=material('lead','#696763')
    u.cut=facade(u,1.388,h+2.268,h+.562,lead,.391)
    const front=model.elevation('attic-'+(k>0?'right':'left'),u,{width:1.388,base:h+.562,top:h+2.268,wall:lead})
    domestic(front,'sash',0,h+1.521,.967,1.218,k+3,2)
    for(const side of sides){
      u.box(side*.632,h+1.416,-.786,.124,1.703,.79,lead)
      u.box(side*.555,h+1.457,.011,.087,1.468,.099,dress)
    }
    u.box(0,h+2.292,-.556,1.574,.102,1.46,lead)
    ledge(u,0,h+2.164,1.554,undefined,.08,dress)
    u.box(0,h+.717,.062,1.46,.113,.237,lead,0,0,.16)
    u.box(0,h+2.352,-.645,1.592,.041,1.667,lead,0,0,-.017)
    for(const x of [-.718,0,.718])u.box(x,h+2.384,-.637,.022,.036,1.628,lead,0,0,-.017)
  }
}

// September 1909. NHLE 1047113, OS north plate. Stations count from
// the first survey point in each run, not the historical house numbers.
// Google Street View, survey metres, looking across the street at 75/255°:
// (70.68,-58.19) Mar 2026: coupled pediments, off-axis upper pairs,
// curled guards opposite. (54.09,-118.56), (27.46,-218.11) Jan 2021:
// single upper stacks, pavement gratings, square overlights. (59.96,-97.67)
// Jan 2021 and (62.88,-77.49) July 2015: mixed round and pedimented
// entries. Handing between views, sash divisions, paint and cellars
// above the uncut ground plane are reconstructions.
const cornice=[[0,-.24],[.058,-.24],[.058,-.207],[.082,-.207],[.097,-.171],
  [.148,-.133],[.148,-.109],[.231,-.109],[.231,-.038],[.254,-.025],[.254,.015],[0,.04]]
const stock=material('brick','#b69a70'),backWall=material('brick',brick)

// Cut all three exposed elevations back to the same structural core.
// The return takes the full width of the bed between the two reveals.
function elevation(model,name,p,width,top,wall,depth){
  p.cut=facade(p,width,top,-.84,wall,depth)
  const f=model.elevation(name,p,{width,top,base:-.84,wall})
  f.facing={depth,left:0,right:0}
  return f
}

function backRooms(rear,i,h,wing,small=false){
  const w=rear.w,k=i%2?1:-1,x=wing?k*(w/2-1.05):k*w*.235
  const sill=gradedSill(rear,x,.903,.126)
  historicDoor(rear,{id:'kitchen',x,width:.91,height:2.068,sill,paint:paint[(i+2)%5],head:'square',z:-.221})
  brickHead(rear,x,sill+2.068,.91)
  if(!wing)domestic(rear,'scullery',-x,1.609,.915,1.242,i,2)
  for(const side of sides){
    if(!wing||side===k||i%3===0){
      const y=h*(small?.684:.536)
      domestic(rear,'first-'+side,side*w*.225,y,.961,small?1.447:1.66,i,2)
      brickHead(rear,side*w*.225,y+(small?.7235:.83),.961)
    }
    if(!small)domestic(rear,'second-'+side,side*w*.225,h*.839,.923,1.37,i+1,2)
  }
  gutter(rear,h,k*(w/2-.146))
}

function townHouse(f,d,i,east,h,r,mansard,wing){
  const w=f.w,id='st-john-street/'+(east?'east-':'west-')+i
  const northEnd=east?i===23||i===24:i<=33
  const wall=northEnd?stock:material('ashlar',bath[east&&i===5?4:i%5])
  // One set of bed joints across the paired doorcases. Take the shared
  // party datum instead of two independently sampled pavement levels.
  if(east&&(i===4||i===5))f=placed(f,0,0,0,groundLevel(f,i===4?w/2:-w/2,0))
  if(i===24&&east)h+=.98
  const model=building(f,{id,width:w,depth:d,eaves:h,wall,period:'1909',
    source:'OS north, NHLE 1047113, Street View 2008–26 (stations in source)',
    inferred:'Door handing between views, basement levels, rear lights and roofs'})
  f.block(0,-d/2,w,d)
  const end=east?([2,7].includes(i)?-1:[6,22,33].includes(i)?1:0):
    [35,48,61].includes(i)?-1:[47,60].includes(i)?1:0
  const depth=.521,core=d-2*depth
  f.box(-end*depth/2,(h-.84)/2,-d/2,w-Math.abs(end)*depth,h+.84,core,northEnd?stock:backWall)
  // Jan 2021 (36.95,-156.25), both approaches. The pediments face
  // Beaumont Place and Alfred Street, not the long street.
  const sideEntry=east?i===33:i===35
  if(end){
    const side=elevation(model,'lane',face(f,end*w/2,-d/2,end*pi/2),core,h,
      sideEntry?material('render',light):backWall,depth)
    // Beaumont Lane: a single low light and small vents in the common
    // brickwork. The opposite Alfred Lane wall has two service lights.
    if(sideEntry){
      entry(side,-end*.85,i,'hood')
      for(const [j,y] of [5.83,8.88].entries())
        domestic(side,'stairs-'+j,-end*.85,y,.92,1.4,i,2)
      for(const [j,y] of [2.35,5.83,8.88].entries())
        domestic(side,'room-'+j,end*2,y,1.09,j===2?1.4:1.86,i)
    }else if(i===61||i===48||i===22||i===2){
      domestic(side,'service',0,1.8,.84,1.44,i,2)
      brickHead(side,0,2.52,.84)
      for(const y of [4.34,7.48])for(const x of [-.81,.82]){
        side.box(x,y,.006,.236,.53,.024,iron)
        for(let j=-4;j<=4;j++)side.box(x,y+j*.054,.019,.219,.022,.044,'#64564c',0,0,-.383)
        for(const k of sides)side.box(x+k*.112,y,.018,.019,.529,.038,iron)
      }
      fallPipe(side,-core/2+.164,h-.057,groundLevel(side,-core/2+.164)+.087)
    }else if(i!==6&&i!==60){
      for(const [j,y] of [2.4,5.75,8.8].entries())
        domestic(side,'landing-'+j,end*1.6,y,1.08,j===2?1.31:1.78,i)
    }
  }
  const front=elevation(model,'front',f,w,h+.49,wall,depth)
  const rear=elevation(model,'rear',face(f,0,-d,pi),w,h,northEnd?stock:backWall,depth)
  if(!northEnd)attic(f,w,d,h,r,sideEntry?material('render',light):backWall,mansard,model)
  stack(f,w/2-.352,h+r,-d*.52,4)
  backRooms(rear,i,h,wing)
  if(northEnd)return gabledHouse(front,i,east,h,d,r)
  const south=east?i<=6:i>=61
  const handed=east?[2,4,6,8,9,10,11,13,14,15,16,17,18,19,21,25,27,28,30,32]:
    [35,37,39,41,43,45,47,48,49,51,53,55,57,59,62]
  const k=handed.includes(i)?1:-1
  const hood=east?[4,5,19,20].includes(i):[48,50,51,52,53].includes(i)
  const round=east?[7,16,17].includes(i):[49,54,55].includes(i)
  const door=k*(w/2-(hood?.94:1.04))
  if(!sideEntry)entry(front,door,i,hood?'hood':round?'round':'square')
  front.moulding({y:.72,colour:stone,profile:[[0,-.07],[.057,-.07],[.057,.043],[0,.071]]})
  front.moulding({y:4,colour:stone,profile:[[0,-.124],[.092,-.124],[.092,.083],[.113,.11],[0,.137]]})
  front.moulding({y:h+.28,profile:cornice})
  front.moulding({y:h+.49,colour:stone,profile:[[0,-.09],[.081,-.09],[.081,.01],[0,.04]]})
  const wide=w>6.8,room=-k*w*(wide?.31:.176)
  const ground=sideEntry?[-w*.29,0,w*.29]:wide?[room,0]:[room]
  for(const [j,x] of ground.entries()){
    domestic(front,'parlour-'+j,x,2.32,1.255,2.22,i+j)
    cellar(front,x,1.16,j)
  }
  // In the paired southern houses the two windows lie over the parlour
  // and its inner jamb. The axis of the door is left blank.
  const upper=sideEntry?ground:south?[room-k*.68,room+k*1.28]:wide?[...ground,door]:
    (east?[8,9,28,29,33]:[37,38,40,44,46,53,54]).includes(i)?[room,door]:[room]
  for(const [j,x] of upper.entries()){
    const tall=south||hood||round,y=tall?5.36:5.63,H=tall?2.38:2.09
    // Jan 2021 (48.55,-138.58), looking east. The canted oriel
    // stops above the string. Its installation date is uncertain.
    if(east&&i===11){
      front.bay({id:'oriel',x,y:5.72,width:2.48,frontWidth:1.34,projection:.72,
        height:2.42,base:4.19,top:7.16,lights:1,columns:2,rows:4,returnColumns:1,
        surround:light,brackets:true,courses:[4.32,7.13]})
    }else domestic(front,'drawing-'+j,x,y,1.175,H,i+j+2)
    domestic(front,'bedroom-'+j,x,h-1.39,1.1,1.48,i+j+1)
    if(east?[4,6,10,15,22].includes(i):i===61)guard(front,x,y-H/2,i===61)
  }
  if(!hood||k<0){
    const x=w/2-.092
    fallPipe(f,x,h+.275,groundLevel(f,x)+.119)
    f.box(x,h+.202,.112,.136,.144,.191,iron)
  }
}

// Wellington Square end. Google Street View (16.90,-255.11) June 2008,
// (20.32,-243.17) July 2015. Six gables opposite a two-storey canted
// bay and a wider arched pair. Attic and end junctions estimated.
function gabledHouse(f,i,east,h,d,r){
  const k=east?(i===23?1:-1):(i%2?1:-1)
  const x=-k*.68,w=f.w
  if(i!==24){
    const door=k*(w/2-.858)
    entry(f,door,i,'round',.95,3.301)
    if(east)for(const [j,y] of [5.83,9.03].entries())
      domestic(f,'stair-'+j,door,y,.69,1.67,i,1,2)
  }
  const tiers=[{y:2.33,height:2.24}]
  if(east&&i===23)tiers.push({y:5.91,height:2.25})
  if(east&&i===24){
    for(const y of [2.33,5.91]){
      for(const sign of sides)domestic(f,'paired-'+y+'-'+sign,x+sign*.559,y,.956,2.24,i,2,2)
      arch(f,x,y+1,1.24,.61,.125,.17,{ornament:stone})
      for(const k of sides)f.box(x+1.23*k,y,.101,.19,2.19,.221,stone)
      f.box(x,y-1.176,.066,2.81,.19,.31,light)
    }
    cellar(f,x,1.54)
  }else{
    f.bay({id:'bay',x,width:2.66,frontWidth:1.55,projection:.72,lights:1,columns:2,tiers,
      base:-.32,top:tiers.at(-1).y+1.49,courses:[tiers.at(-1).y+1.39],surround:stone})
    f.block(x,.36,2.66,.72,false)
  }
  for(const [level,y,n] of [['first',5.91,3],['second',9.46,2]]){
    if(level==='first'&&east)continue
    for(let j=0;j<n;j++)domestic(f,level+'-'+j,x+(j-(n-1)/2)*.82,y,.706,level==='first'?2.17:1.83,i,1,2)
    f.box(x,y+(level==='first'?1.18:1.014),.04,n*.82+.2,.158,.196,stone)
  }
  f.moulding({y:4.1,colour:stone,profile:[[0,-.08],[.086,-.08],[.105,.053],[0,.088]]})
  const span=i===24?1.86:Math.min(w-1.44,3.25)
  // The paired lights straddle the top of the parapet. Give the
  // gable its own leaf down to the lintel of the pair below. At 23
  // that lintel stands above the eaves, leaving a shorter sash.
  const base=Math.max(h,10.56),top=h+1.52,sill=base+.1,head=top-.18
  f.aperture({x,width:span,base,top:h+.49})
  const attic=f.elevation('attic',face(f,x,0),{width:span,skin:true,base,top,wall:stock})
  // Stop the near slope behind the reveal. Keep slate out of
  // both window linings down to the sill.
  const cut=roofFootprint({x,z:-.61,width:span-.04,depth:1.4})
  roofPlanes(f,{wings:[{y:h+.077,z:-d/2,width:w+.12,depth:d+.12,rise:r}],
    openings:[cut],colour:slate,thickness:.154})
  for(const sign of sides)f.gable(sign*(w/2-.096),h,-d/2,.2,r,d,stock)
  attic.box(0,(base+top)/2,-.72-facingDepth/2,span,top-base,1.44-facingDepth,stock)
  pitch(face(attic,0,-d*.19,pi/2),0,h+1.52,0,d*.38,span,1.47,slate,stock)
  for(const sign of sides){
    attic.opening({id:sign<0?'left':'right',kind:'sash',x:sign*.419,y:(sill+head)/2,
      width:.712,height:head-sill,lights:1})
    attic.beam(sign*span/2,h+1.52,.092,0,h+3,.092,.116,stone)
  }
  if(!east){
    rail(f,x-1.41,x+1.41,.227,1.07,.824,'bay-rail')
    for(const k of sides)rail(face(f,x+k*1.401,.535,k*pi/2),-.54,.54,.227,0,.824,'bay-return')
    f.box(x,.065,1.07,2.82,.33,.215,stone)
    f.block(x,1.07,2.82,.215,false)
  }
}

function house(f,d,i,kind,h,r,dormer,wing,b){
  const w=f.w,walton=kind==='walton',small=!walton,buff=walton&&i>=20
  const wall=buff?material('render',['#dbceae','#dcc6a6','#d4c8af'][i%3]):
    material('brick',[brick,'#91503e','#a8654e'][i%3])
  const id=small?'beaumont-buildings/'+i:'walton-east/'+Math.round(-b)
  const {model,front,rear}=streetRange({id,depth:d,eaves:h,wall,period:'1909',
    source:small?'Worlledge pp 9–11, 22, OS 25-inch':'OS 25-inch, 1895 photograph in 32–42 Wellington Square p.2.19',
    inferred:'Joint positions, entry handing, window divisions and yard doors',
    frontDepth:.529,rearDepth:.387,roof:{rise:r,cover:slate},eavesTrim:!dormer},f,dormer?()=>{}:undefined)
  if(dormer)attic(f,w,d,h,r,wall,true,model)
  stack(f,w/2-.379,h+r,-d*.52,small?3:4)
  const k=i%2?-1:1,door=k*(w/2-(small?.887:1.084))
  entry(front,door,i,small?'mews':i%4<2?'round':'square',small?.842:1.017,small?2.764:3.23)
  if(small||!buff)brickHead(front,door,small?2.764:3.23,small?1.024:1.236,red)
  if(buff)front.moulding({y:3.66,colour:stone,profile:[[0,-.074],[.069,-.074],[.069,-.041],[.092,-.034],[.097,.032],[.061,.061],[0,.064]]})
  // Two floors in the little red brick street. Keep the Walton storeys
  // above their basement rail and the projecting lower bow in the north.
  const room=-k*(small?w*.18:w*.214)
  if(small||buff){
    const y=small?1.692:2.205,H=small?1.581:1.977,width=small?.971:1.155
    domestic(front,'parlour',room,y,width,H,i,small?2:3)
    if(small)brickHead(front,room,y+H/2,width,red)
    else cellar(front,room,1.042)
  }else{
    const width=Math.min(2.359,w*.493)
    front.bay({id:'parlour',x:room,width,frontWidth:1.432,projection:.749,lights:2,columns:1,
      base:-.25,top:4.14,y:2.343,height:2.091,courses:[.736,4.14],surround:stone,rows:2})
    front.box(room,4.249,.392,width+.018,.128,.958,slate,0,0,.119)
  }
  for(const [j,x] of [room,door].entries()){
    const first=small?h-2.16:h*.561,H=small?1.441:1.932
    const width=small?.899:1.122
    domestic(front,'first-'+j,x,first,width,H,i+j,small?2:3)
    if(!buff)brickHead(front,x,first+H/2,width,red)
    if(!small){
      domestic(front,'attic-'+j,x,h-1.432,1.021,1.393,i+j+2)
      if(!buff)brickHead(front,x,h-.7355,1.021,red)
    }
  }
  gutter(front,h,-k*(w/2-.087))
  backRooms(rear,i,h,wing,small)
  if(small)return
  const span=w/2+Math.abs(door)-.826
  const x=-k*(w-span)/2,y=groundLevel(f,x,1.044)+.245
  f.block(x,.584,span,1.168,false)
  rail(f,x-span/2,x+span/2,y,1.087,.966,'area-rail')
  f.box(x,y-.195,1.087,span,.39,.213,old)
  for(const t of sides){
    const end=face(f,x+t*(span/2-.038),.537,t*pi/2)
    rail(end,-.538,.538,y,0,.966,'area-return')
    end.box(0,y-.192,0,1.062,.384,.103,old)
  }
}

function service(f,w,d,h,kind='coach'){
  f.w=w
  const wing=kind==='wing',id='st-john-street/'+kind+'-'+f.survey(0,0).map(x=>Math.round(x*10)).join('-')
  const {front,rear}=streetRange({id,depth:d,eaves:h,wall:backWall,period:'1909',
    source:'OS 25-inch shaded buildings and Worlledge pp 7–12, 22',
    inferred:'Scullery wings, stable doors, openings and eaves heights',
    frontDepth:.414,rearDepth:.377,roof:{rise:Math.min(3.55,d*.31),cover:slate}},f)
  const n=Math.max(1,Math.round(w/3.66))
  for(let j=0;j<n;j++){
    const x=w*((j+.5)/n-.5)
    if(!j){
      const pair=!wing&&w>3.31,W=pair?Math.min(w/n-.413,2.624):.864
      const sill=gradedSill(front,x,W,.089)
      const H=pair?2.498:2.067
      historicDoor(front,{id:'yard',x,width:W,height:H,sill,paint:paint[wing?3:0],
        paired:pair,head:'square',boards:pair?9:7,z:-.173})
      brickHead(front,x,sill+H,W,red)
      if(pair)for(const k of sides){
        const a=x+k*(W/2+.11)
        front.box(a,sill+.163,.076,.192,.444,.214,old)
        front.cyl(a,sill+.396,.089,.042,.094,.069,iron,8)
      }
    }else{
      domestic(front,'work-'+j,x,1.531,.927,1.171,j,2)
      brickHead(front,x,2.1165,.927,red)
    }
    if(h>4.81){
      domestic(front,'hay-'+j,x,h-1.235,.909,1.267,j+1,2)
      brickHead(front,x,h-.6015,.909,red)
    }
  }
  gutter(front,h)
  if(!wing){
    gutter(rear,h)
    if(h>4.81)for(let j=0;j<n;j++)domestic(rear,'loft-'+j,w*((j+.5)/n-.5),h-1.177,.936,1.173,j,2)
  }
}

// Frontages run left to right. Break at each cross lane. Each list of
// southings gives the individual party walls along a straight survey line.
function row(s,a,A,bounds,depths,kind,first,h,r,ends,attics=[]){
  const start=bounds[0],stop=bounds.at(-1),plots=[]
  const east=b=>a+(A-a)*(b-start)/(stop-start)
  for(let j=0;j<bounds.length-1;j++){
    const b=bounds[j],B=bounds[j+1],i=j+first
    const f=run(east(b),b,east(B),B),d=depths[j]
    const wing=kind!=='mews'&&ends[j]-d>6&&f.w>4.23
    if(kind==='john')townHouse(f,d,i,B>b,h,r,attics.includes(i),wing)
    else house(f,d,i,kind,h,r,attics.includes(i),wing,b)
    plots.push({f,d,i,end:ends[j],wing})
  }
  gardens(s,plots,kind,start,service)
}

export function stJohn(s){
  // East side from Wellington Square down to Alfred Street, then the
  // long middle terrace (22 at the corner), then the original five.
  row(s,23.5,42.1,[-244.5,-239,-233.4,-228,-222.5,-216.8,-210.4,-204.7,-198.8,-192.6,-187,-177.4],
    [7.3,6.7,10.2,9.9,9.2,8.9,9.1,8.8,8.4,9.5,10.7],'john',23,10.24,3.22,
    [19,19,19.4,20,20,20.6,21.4,22,22.4,22.7,15],[23,24,28,29,30,32,33])
  row(s,45.3,69.1,[-169,-161.4,-155.2,-149.2,-143.4,-138,-133.1,-128.7,-124,-118.3,-112.7,-107,-101.1,-96.1,-91.3,-86.6,-81.4],
    [10.3,10.15,9.53,9.51,10.6,9.86,8.6,8.79,8.68,9.21,9.04,9.26,8.83,8.44,8.2,9.23],
    'john',7,10.74,3.63,[15,24,24,24,24.5,24.8,25.1,25.5,26,26.1,26.5,26.8,27,27,27.4,27.6],
    [7,8,9,11,12,15,16,17,18,19,20])
  row(s,70,77.5,[-74.5,-69.7,-64.9,-60.2,-55.4,-49.8],
    [10.8,9.86,10.32,9.47,8.8],'john',2,10.32,3.26,[27,27,26,25.5,25],[2,3,5,6])
  // West side, partitioned by Beaumont Lane, Place and the passage
  // which returns towards the north end of Beaumont Buildings.
  row(s,63.9,59.7,[-57,-62.66,-67.23,-71.7],[9.2,9.21,9.47],'john',61,10.35,3.32,[21.9,24.46,24.21],[62])
  row(s,57.4,37,[-77.6,-82.6,-88.1,-93.8,-99,-104.3,-111.1,-117.4,-123.7,-129.8,-135.4,-140.4,-145.6,-150.4],
    [8.1,8.3,8.5,8.7,8.93,9.5,9.32,8.73,8.65,8.27,8.46,8.81,8.94],
    'john',48,10.41,3.53,[30.6,30.74,30.96,31,30.8,30.9,26.2,27.6,25.8,25.51,25,25.3,25.4],[49,50,51,52,53,54,56,57,58,59,60])
  row(s,34.6,14.7,[-157.4,-163.9,-169.1,-174.5,-180.6,-185.6,-190.6,-195.7,-201.2,-206.4,-210.9,-216.4,-221.9,-229.1],
    [10.21,8.78,9.42,9.17,9.23,9.02,8.9,9.04,8.87,8.63,8.28,8.26,7.34],
    'john',35,10.17,3.17,[27.66,27.95,29.26,29.36,26.31,26.41,30,30,29,26,23,20,12],[35,36,37,38,40,42,44,45,46])
  row(s,10.8,3,[-233,-238.1,-243.5,-249.7,-254.3,-260,-265.5],
    [7.44,8.22,8.3,8.6,9.32,9.19],'john',28,11.37,3.75,[30,35,36,36,36,35],[28,29,30,31,32,33])
  // Mews and coach houses facing Alfred Lane.
  for(const [a,b,A,B] of [[101,-84.7,103,-77.5],[103.1,-77.4,104.8,-69.7],[104.9,-69.4,107,-57.8],
       [92.6,-111,95,-103],[87,-132,89.5,-122.3],[83.6,-143.4,85.1,-137.2],
       [76,-166,78,-159],[51,-228,53.2,-221],[46,-244,48.5,-235]]){
    service(frontage(s,A,B,a,b),Math.hypot(A-a,B-b),4.35,3.14)
  }
}

export function beaumontBuildings(s){
  // 1820s–40s red brick service street, broken at the former stable
  // yards. Worlledge pp 9–11, 22. The smaller sheds and the rear of
  // Beaumont Street are reconstructed from the shaded yard buildings.
  row(s,12.6,-4.5,[-98.4,-102.1,-107,-111.4,-115.7,-120.3,-124.7,-129.1,-133.5,-137.7,-142.6,-147.2,-151.9,-156.5,-161,-165.8],
    [7.6,6.9,6.95,6.81,6.79,6.65,6.73,6.58,6.69,6.46,6.67,6.72,6.77,6.53,6.82],
    'mews',1,7.12,2.03,[15,15,15,15,15,15,15,15,15,15,15,15,13,12,11])
  row(s,-7.6,-11.1,[-170.6,-175.6,-181.4,-185.4],[7.7,8.5,8.42],'mews',16,7.14,2.26,[11,11,11])
  row(s,27.4,25.5,[-54.4,-59.6,-64],[6.82,6.33],'mews',19,6.89,2.02,[10,10])
  for(const [a,b,A,B,d,h] of [
    [7.9,-141.7,11,-130.7,6.31,5],[11,-130.7,14.45,-118.3,5,4.81],
    [16.5,-111.3,18.6,-103.1,3.03,3.31],[17.4,-66,14.5,-76.2,6.25,5.18],
    [29.9,-62.9,32.8,-51.1,3.78,5.62],[36.97,-51.91,42.6,-53.21,3.03,5.14],
    [12.79,-151.31,16.32,-152.289,2.782,3.01],
    [2,-157,3.8,-151,3.38,3.14],[-3,-180.1,-1.1,-172,3.7,3.97],
    [8.1,-41.8,-1,-39.1,4.6,4.79],[19.7,-44.8,15,-43.6,5.8,3.56],
    [39.6,-48.3,35,-47.3,4.3,4.54],[54.7,-49.65,45.6,-47.4,5.23,4.33],
    [65.24,-52.22,59.21,-50.72,5.13,5.24],[68.12,-41.6,66.49,-47.2,2.84,4.09],
    [-36.4,-40.1,-29.8,-42.4,14.8,5.05],[-29.9,-42.4,-1,-51.6,3.74,3.12],
    [6.8,-66,6.3,-86.2,4.71,4.4],[-16.1,-66,-7.4,-66.4,18.71,5.34],
    [-7.4,-66.4,1.22,-66.66,18.47,5.34],[-21,-72.9,-16,-73.3,4.31,3.5],
    [-10,-107.6,-2.94,-107.91,4.75,3.71],[-4.77,-126,-6.02,-132,4.79,3.88],
    [-8,-57.85,-16,-54.69,3.17,3.11],[7,-56,13,-58,4.52,3.65]
  ]){
    const f=frontage(s,a,b,A,B)
    service(f,f.w,d,h)
  }

  for(const [a,b,A,B,d,h] of [[91.8,-32,95.4,-32.3,13.5,6.28],
    [97.1,-45,102,-46,4.7,4.6],[100.6,-33.8,104.6,-34.25,10.72,5.97],[109.5,-35,114.8,-35.42,14.72,5.31]]){
    const f=frontage(s,a,b,A,B)
    service(f,f.w,d,h)
  }
}

// 1895 photograph looking north along Walton Street, reproduced in
// Stanton Williams, 32–42 Wellington Square (2025), p 2.19. Rendered
// southern range, iron boundaries, then the repeated brick bays.
// Front and rear lines taken from OS. No modern shop names adopted.
export function walton(s){
  row(s,-67.1,-58.7,[-332.6,-326,-320,-314.8,-309.8,-304.9,-299.9,-294.9,-289.8,-284.5,-279.1,-273.8],
    [9.2,9.5,9.57,9.31,9.47,9.64,9.78,9.84,10,9.84,9.8],
    'walton',0,10.66,3.31,[15,15,15,15,16,16,16,17,17,18,18])
  row(s,-58.7,-48.7,[-273.8,-268.5,-263.8,-258.2,-252.8,-247.6,-242.1,-237.3,-231.8,-226.6,-221.7,-216.1,-210.8],
    [9.57,9.67,9.75,9.99,10.09,9.47,9.67,9.53,9.69,9.5,10,9.73],
    'walton',4,10.25,3.14,[19,20,21,21,22,23,24,25,26,27,27,26],[13,14,15])
  row(s,-46.9,-44.1,[-176.5,-170.8,-164.9,-160,-154.45,-149,-144,-139.2,-134.1,-129.3,-124.2,-119.5],
    [8.7,9.1,8.94,8.55,8.87,8.84,8.81,8.84,8.95,8.85,9.16],
    'walton',20,9.29,2.84,[24,25,26,27,28,29,30,31,33,35,36])
  row(s,-44.1,-40.4,[-117.2,-112,-106.7,-100.3,-95,-89.5,-84.4,-79.2,-74.4,-69.8,-64.7],
    [10.39,10.2,11,9.88,9.71,9.61,9.6,9.4,9.65,9.44],
    'walton',31,10.08,3.16,[37,38,39,40,40,23,23,23,23,23],[31,32,36,37,38,39,40])

  // Garden boundaries and the stable yard north of Beaumont Lane.
  sharedWalls()
  for(const line of [[-40,-62,-5,-64],[-5,-64,-4,-54],[5,-54,9,-62],[8,-66,16,-65],
      [-18,-87,9,-88],[-17,-87,-17,-69],
      [-22.39,-215.44,9,-233],[-8,-215,12,-227],
      [-22.39,-215.44,-25.08,-209.44],[-25.08,-209.44,-14,-210],
      [-14,-210,-10.41,-184.986],[-10.41,-184.986,-22.4,-184.7]]){
    divide([line.slice(0,2),line.slice(2)],1.783,true)
  }
  for(const [x,z,h] of [[-18,-274,7],[-30,-238,8],[-29,-229,6],[-13,-241,7],[-12,-216,5],
    [6,-183,7],[15,-167,9],[-14,-117,6],[-11,-96,7],
    [-24,-60,6],[-19,-56,5],[4,-59,6],[43,-59,6],[95,-69,5]])tree(s,x,z,h)
}

export function stJohnStreet(s){
  stJohn(s)
  beaumontBuildings(s)
  beaumontNorthEast(s)
  beaumontYards()
  walton(s)
  institute(s)
}
