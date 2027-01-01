// Picture Oxon POX0136238, 1910. Five bar lights in a 2|1|2 rhythm,
// entrance to the left, brewery fascia below the first-floor flowers.
// The name is a separate board *above* the broad three-light sash.
// See also Minn POX0101368, 13 Sep 1904, for the very shallow eaves.
// NHLE 1185470, Oxford History /broad/buildings/north/52.html. The
// 1951 refacing and the later mounted policeman sign postdate this view.
// Neither plate shows the modern pair of lanterns beside the windows.
import {placed} from '../../core/placement.js'
import {run,face,pi,sides,slate,stack,brick,groundLevel} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {lineWall,wallPiers} from '../../architecture/masonry/lining.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {bottle} from '../../architecture/barStock.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {profile,course} from '../../architecture/geometry/moulding.js'
import {revolve,samples,sweep,loft} from '../../architecture/geometry/surfaces.js'
import {carving} from '../../architecture/ornament/relief.js'
import {insetContour} from '../../architecture/stoneTrace.js'
import {pitchSection} from '../../architecture/roofs/cover.js'
import {flowerBox} from '../central/cornmarketEastJoinery.js'
import {trailing} from '../../architecture/beddingPlants.js'
import {frame,edge,brass,old,black,nut,ebony} from '../north/lambCabinet.js'
import {west,books,depth,door,step,rise} from '../../survey/whiteHorse.js'
import {whiteHorseRoom} from './whiteHorseRoom.js'

const coat=material('render','#e4d6bd'),chalk=material('paint','#f1e8d3')
const paint=material('paint','#46322a'),claret=material('paint','#622722')
const stone=material('ashlar','#baac92'),inside=material('render','#e7d8b6')
const ceiling=2.38
const lead=material('lead','#777370'),iron=material('iron','#494138')
const dull=material('brass','#886539'),putty=material('paint','#9e8463')
const edgeWood=material('wood','#85533a'),drain=material('iron','#534b40')

// The screws are slotted. Work from the face of the fitting so heads
// remain proud when the thickness of a collar or hinge leaf changes.
function fixing(p,x,y,z,r=.005,c=brass,a=0){
  p.cyl(x,y,z+.001,r*.85,r,.003,c,10,0,pi/2)
  p.box(x,y,z+.0027,r*1.39,.0013,.0009,black,0,a)
}

function band(p,x,y,z,w,d,section,colour){
  const a=x-w/2,b=x+w/2
  course(p,reliefColour(colour),[[a,y,z-d],[a,y,z],[b,y,z],[b,y,z-d]],section,{range:185})
}

const plinth=profile(-.005,0,.0005).projection(.042).fillet(.038).weather(.007,.006)
  .fillet(.007).ovolo(-.012,.018).fillet(.005).weather(.018,.013).points
const cap=profile(-.005,0,.0005).projection(.011).fillet(.006).astragal(.005)
  .fillet(.004).cymaReversa(.022,.027).fillet(.006).projection(.009)
  .fillet(.014).weather(.004,.003).points

function pilaster(f,x,w){
  const p=face(f,x,0)
  p.box(0,1.239,.066,w,2.024,.165,paint)
  p.box(0,.159,.073,w+.019,.318,.187,paint)
  band(p,0,.302,.146,w,.149,plinth,paint)
  band(p,0,2.126,.146,w,.149,cap,paint)
  p.box(0,2.229,.092,w+.075,.061,.206,paint)
  // The bead is planted on the arris of the post. A small flat is
  // left beside it for the lugs on the two corners of the case.
  p.box(0,1.253,.152,w-.046,1.708,.021,claret)
  frame(p,0,1.252,.163,w-.064,1.666,edgeWood,.009)
  for(const k of sides){
    const a=k*(w/2-.01)
    p.cyl(a,1.254,.148,.007,.007,1.74,nut,10)
    for(const v of [.409,2.101])fixing(p,a,v,.155,.004,dull,k*.71)
  }
  for(const y of [.093,.278]){
    p.box(0,y,.169,w-.021,.027,.007,black)
    for(const k of sides)fixing(p,k*(w/2-.029),y,.172,.005,iron,.35*k)
  }
}

function entrance(f){
  const width=1.02
  f.door({id:'bar',x:door,sill:rise,width,height:2.095,kind:'clear',
    paint:paint.tint,trim:paint.tint,walkThrough:'left'})
  for(const k of sides){
    const u=door+k*(width/2+.038)
    f.box(u,1.19,-.188,.084,2.12,.339,nut)
    f.box(u,1.199,-.364,.121,2.137,.053,ebony)
    pilaster(f,u,.139)
  }
  // The hinge pin is on the inside of the reveal. The keeper on the
  // opposite lining has a folded lip at the mouth of the mortice.
  const lock=face(f,door+width/2-.004,-.055,-pi/2)
  lock.box(0,1.062,0,.078,.178,.005,old)
  lock.box(.001,1.064,.003,.031,.067,.003,black)
  lock.cyl(.039,1.064,.002,.005,.005,.083,dull,10)
  for(const k of sides)fixing(lock,0,1.062+k*.068,.003,.005,brass,k*.334)
  for(const y of [.438,1.997]){
    const hinge=face(f,door-width/2+.004,-.053,pi/2)
    hinge.box(0,y,0,.064,.143,.004,dull)
    for(let j=-2;j<=2;j++)
      hinge.cyl(.032,y+j*.028,.008,.008,.008,.026,j%2?old:dull,14)
    for(const k of sides)fixing(hinge,-.012,y+k*.049,.002,.0045,brass,.76*k)
  }
  f.box(door,2.292,-.175,1.22,.094,.402,ebony)
  course(f,reliefColour(stone),[[door-.615,rise,0],[door+.615,rise,0]],
    [[-.34,-.30],[step-.009,-.30],[step-.009,-.071],[step-.005,-.065],
      [step-.005,-.052],[step,-.047],[step,0],[-.34,0]],{range:185})
  f.box(door,rise+.003,-.052,width,.006,.093,old)
  for(let i=-3;i<=3;i++){
    f.cyl(door+.146*i,rise+.007,-.052,.006,.006,.002,brass,10)
    f.box(door+.146*i,rise+.008,-.052,.009,.001,.0015,dull,.74*i)
  }
  for(const k of sides)for(const a of [.016,.026,.036])
    f.box(door,rise+.006,-.052+k*a,width-.005,.002,.003,brass)
  for(let i=-2;i<=2;i++)
    f.box(door,rise+.0005,.187+i*.016,width-.095,.001,.005,'#8b7a61')
  f.obstacle(door-width/2+.036,-.547,.064,1.012)
}

// The back of the bevel sits against the outside face of the plate.
// Each return is mitred. Stop separately against the heavy uprights
// and against the much narrower sash bars in the flanking pairs.
function light(p,a,b,low,high,etched){
  const rail=(x,y,u,v,z)=>[[x,y,z],[u,y,z],[u,v,z],[x,v,z]]
  const border=(path,section,c)=>sweep(p,reliefColour(c),path,section,
    {up:[0,0,1],closed:true,loop:true,range:95})
  border(rail(a,low,b,high,-.104),
    [[-.016,0],[-.007,.017],[-.002,.019],[.002,.018],[.002,-.002]],putty)
  border(rail(a,low,b,high,-.104),
    [[-.008,.016],[-.008,.021],[-.006,.024],[-.009,.026],[-.01,.03],
      [-.008,.034],[0,.037],[.004,.036],[.004,.016]],nut)
  if(!etched)return
  // Clipped corners leave a diamond clear at each turn of the rule.
  // The fine ground lines are an interpretation of the light band.
  const g=carving(p,{x:(a+b)/2,y:(low+high)/2,z:-.102,colour:'#f4e9c3',range:95})
  for(const k of sides){
    const w=(b-a)/2-.032,h=(high-low)/2-.036
    for(const t of [0,.011]){
      const u=w-t,v=h-t,d=.047
      for(const j of sides)
        g.tube([[0,k*v,0],[j*(u-d),k*v,0],[j*u,k*(v-d),0],[j*u,0,0]],
          t?.0013:.0026,{section:[[-1,-.4],[1,-.4],[1,.4],[-1,.4]]})
    }
    for(const j of sides)g.child(k*(w-.013),j*(h-.013),0,1,pi/4).block(0,0,0,.013,.013,.002)
    g.slab([[0,.008*k],[.013,.032*k],[0,.059*k],[-.013,.032*k]],0,.002)
    g.block(0,.081*k,0,.005,.019,.001)
  }
}

function barPost(p,u){
  p.box(u,1.537,-.109,.093,1.382,.257,paint)
  const facing=(c,points)=>revolve(p,reliefColour(c),points,{x:u,z:.023,steps:18,range:120})
  for(const [bottom,top] of [[.911,1.322],[1.384,2.176]]){
    facing(nut,[[bottom,.032],[bottom+.031,.03],[top-.042,.026],[top,.031]])
    for(const k of sides){
      const y=k>0?bottom:top
      const ring=[[0,.047],[.006,.047],[.009,.044],[.014,.044],[.016,.04],[.021,.04],
        [.033,.034],[.039,.033],[.041,.037],[.047,.037],[.051,.03],[.056,.028]]
      facing(old,ring.map(([v,r])=>[y+v*k,r]))
      facing(brass,[[y+.009*k,.044],[y+.012*k,.0455],[y+.014*k,.044]])
    }
    for(const k of sides)
      p.cyl(u+k*.037,(bottom+top)/2,.021,.004,.004,top-bottom-.042,edgeWood,8)
  }
  p.box(u,1.353,-.012,.11,.063,.169,nut)
  p.box(u,1.353,.074,.079,.044,.005,old)
  for(const k of sides)fixing(p,u+k*.027,1.353,.076,.004,brass,k*.47)
}

// The heavier uprights take the head, the intermediate glazing bars
// stop at a smaller rail. Keep both faces clear above the etched band.
function barGlass(f){
  const x=.635,width=2.49,y=1.537,height=1.382
  f.opening({id:'public-bar',kind:'fixed',x,y,width,height,lights:5,rows:2,trim:paint,sill:false},()=>{
    const p=face(f,x,0)
    for(const k of sides){
      clearPane(face(p,0,-.104+.13*k,k<0?pi:0),0,y,width-.084,height-.082)
      p.box(k*1.228,y,-.122,.076,height,.292,paint)
      p.box(0,y+k*.665,-.118,width,.072,.297,paint)
      p.box(k*1.256,y,-.32,.095,1.517,.116,nut)
      p.box(0,y+k*.708,-.313,width+.132,.081,.158,ebony)
    }
    p.box(0,1.352,-.105,width,.071,.115,nut)
    edge(p,0,1.324,-.044,width,paint)
    for(const k of sides){
      barPost(p,.303*k)
      p.box(k*.773,y,-.099,.039,height,.094,nut)
      p.box(k*.773,y,-.051,.02,height,.014,paint)
      for(const j of sides)p.cyl(k*.773+j*.012,y,-.048,.003,.003,height-.093,nut,8)
    }
    for(const [a,b] of [[-1.19,-.7925],[-.7535,-.3495],[-.2565,.2565],[.3495,.7535],[.7925,1.19]]){
      light(p,a,b,.908,1.3165,true)
      light(p,a,b,1.3875,2.166,false)
    }
    for(const h of [1.045,1.184]){
      p.cyl(0,h,-.269,.012,.012,width,brass,12,pi/2)
      for(const u of [-1.19,-.303,.303,1.19])p.cyl(u,h,-.214,.019,.019,.124,old,10,0,pi/2)
    }
    // The narrow shelf between glass and guard takes a few bottles,
    // leaving the middle pane clear above the window seat.
    p.box(0,.915,-.194,2.386,.033,.153,nut)
    for(const [u,n] of [[-1.051,4],[-.924,6],[-.596,0],[.904,2],[1.042,3]])
      bottle(p,u,.932,-.184,n,'beer')
  })
  stallboard(face(f,x,0))
  pilaster(f,1.986,.164)
}

function stallboard(p){
  p.box(0,.389,.019,2.584,.791,.101,paint)
  const posts=[-1.246,-.303,.303,1.246]
  for(const [i,u] of posts.entries()){
    p.box(u,.431,.083,.088,.721,.084,paint)
    if(!i)continue
    const a=posts[i-1],x=(a+u)/2,w=u-a-.086
    p.box(x,.444,.076,w,.583,.035,claret)
    frame(p,x,.444,.094,w-.043,.556,edgeWood,.024)
    frame(p,x,.444,.095,w-.083,.513,paint,.023)
    frame(p,x,.444,.096,w-.099,.497,old,.004)
    for(const y of [.212,.672])for(const k of sides)
      fixing(p,x+k*(w-.125)/2,y,.094,.004,dull,k*.56)
  }
  p.box(0,.074,.059,2.593,.148,.151,paint)
  band(p,0,.099,.118,2.538,.109,plinth,paint)
  p.box(0,.754,.073,2.582,.056,.127,paint)
  band(p,0,.711,.113,2.533,.112,cap,paint)
  // Beneath the weathering the last 17 mm turn up into a throat.
  // End grain stops against the pilasters with the nose just proud.
  course(p,reliefColour(nut),[[-1.301,.78,0],[1.301,.78,0]],
    [[-.033,0],[.151,0],[.155,.008],[.164,.008],[.168,0],[.19,0],[.196,.006],
      [.196,.028],[.192,.035],[.019,.089],[-.033,.089]],{range:185})
  for(const k of sides)for(const i of [-1,1]){
    const x=k*.78+i*.219
    p.box(x,.157,.15,.313,.048,.029,iron)
    for(let j=-6;j<=6;j++)p.box(x+j*.019,.157,.165,.011,.031,.005,black)
    for(const a of sides)fixing(p,x+a*.142,.157,.165,.005,dull,a*.51)
  }
}

// POX0136238: the W is wide, I occupies little more than a paint stroke,
// the terminal S finishes just inside the rule. The shaded edge is drawn
// as a small chamfer. The plate cannot distinguish paint from applied type.
function lettering(p,shelf){
  const ivory=material('paint','#f2e9cf')
  const oval=(w,h)=>samples(28,t=>[50+w*Math.cos(t*pi*2),50+h*Math.sin(t*pi*2)],true)
  const caps={
    W:[.996,[[0,100],[23,100],[35,37],[45,100],[58,100],[69,37],[80,100],[100,100],
      [79,0],[58,0],[50,54],[41,0],[21,0]]],
    H:[.836,[[0,0],[0,100],[25,100],[25,62],[75,62],[75,100],[100,100],
      [100,0],[75,0],[75,42],[25,42],[25,0]]],
    I:[.228,[[0,0],[0,100],[100,100],[100,0]]],
    T:[.829,[[0,100],[100,100],[100,79],[63,79],[63,0],[37,0],[37,79],[0,79]]],
    E:[.749,[[0,0],[0,100],[100,100],[100,81],[28,81],[28,61],[87,61],[87,42],
      [28,42],[28,19],[100,19],[100,0]]],
    O:[.918,oval(50,51),oval(25,31)],
    R:[.857,[[0,0],[0,100],[61,100],[79,98],[90,93],[97,85],[99,73],[97,62],[91,54],
      [79,47],[71,45],[100,0],[70,0],[44,40],[26,40],[26,0]],
      [[26,81],[26,59],[56,59],[66,61],[71,65],[72,72],[68,78],[59,81]]],
    A:[.91,[[0,0],[34,100],[66,100],[100,0],[73,0],[67,20],[33,20],[27,0]],
      [[39,39],[61,39],[50,76]]],
    L:[.714,[[0,100],[29,100],[29,21],[100,21],[100,0],[0,0]]],
    D:[.879,[[0,0],[0,100],[51,100],[69,98],[82,92],[92,82],[98,69],[100,52],
      [99,34],[94,21],[86,11],[75,5],[59,1],[48,0]],
      [[25,20],[47,20],[61,23],[70,31],[74,42],[74,61],[70,72],[60,78],[47,80],[25,80]]],
    G:[.94,[[98,69],[73,69],[66,77],[54,81],[41,80],[30,72],[25,60],[25,39],
      [31,27],[43,20],[56,19],[66,22],[75,27],[75,38],[51,38],[51,56],[99,56],
      [99,15],[86,7],[69,1],[51,-1],[35,0],[20,6],[9,16],[2,30],[0,48],
      [2,67],[8,81],[20,93],[35,99],[53,101],[72,98],[86,90],[94,81]]],
    M:[1.027,[[0,0],[0,100],[32,100],[50,36],[68,100],[100,100],[100,0],
      [80,0],[80,64],[61,0],[39,0],[20,64],[20,0]]],
    '’':[.212,[[0,100],[100,100],[100,81],[86,73],[60,68],[16,65],[10,70],
      [48,75],[54,80],[0,80]]],
    S:[.8,[[0,29],[25,30],[29,23],[37,19],[52,18],[65,20],[71,25],[71,31],
      [66,35],[26,46],[12,52],[5,60],[2,71],[5,82],[12,91],[24,97],[40,101],
      [59,101],[76,98],[88,91],[95,82],[97,73],[73,71],[66,79],[56,82],[39,82],
      [30,78],[29,72],[33,68],[75,57],[89,51],[97,42],[100,31],[98,21],[92,12],
      [81,5],[68,1],[49,-1],[29,1],[15,6],[6,14]]]
  }
  function word(g,line,x,span,h,tracking){
    const scale=(span-(line.length-1)*tracking)/[...line].reduce((w,c)=>w+caps[c][0],0)
    for(const c of line){
      const [aspect,outline,hole]=caps[c],w=scale*aspect
      const shape=path=>path.map(([u,v])=>[x+u*w/100,(v-50)*h/100])
      const base=shape(outline),holes=hole?[shape(hole)]:[]
      const bevel=.006*h
      g.contour([{path:base,holes,z:-.003},{path:base,holes,z:.002},
        {path:insetContour(base,bevel),holes:holes.map(path=>insetContour(path,-bevel)),z:.002+bevel}])
      x+=w+tracking
    }
  }
  const title=carving(p,{y:5.093,z:.174,colour:ivory,range:380})
  word(title,'WHITE',-1.177,1.327,.306,.047)
  word(title,'HORSE',.298,1.435,.306,.047)
  const brewers=carving(shelf,{y:2.573,z:.174,colour:'#f4dfae',range:380})
  word(brewers,'HALL’S',-1.862,1.128,.194,.031)
  word(brewers,'GOLD',-.644,.71,.159,.023)
  word(brewers,'MEDAL',.151,.847,.159,.023)
  word(brewers,'ALES',1.098,.764,.194,.031)
  // The fine return of the downstroke curls back under the loop of the T.
  const pen=title.child(-1.727,-.106,0,1.17)
  const stroke=(path,r)=>pen.tube(path.map(([a,b])=>[a,b,.002]),r,
    {steps:9,caps:true,section:[[-1,-.44],[1,-.44],[1,.17],[.79,.34],[-.79,.34],[-1,.17]]})
  stroke([[.02,.166],[.006,.183],[.008,.207],[.026,.224],[.057,.229],[.111,.219],
    [.177,.209],[.207,.214],[.223,.228]],.008)
  stroke([[.131,.214],[.091,.076],[.071,.027],[.053,.011],[.032,.012],[.018,.022],[.021,.038]],.013)
  stroke([[.211,.201],[.151,.004]],.012)
  stroke([[.174,.069],[.223,.129],[.241,.136],[.252,.125],[.248,.098],
    [.222,.029],[.224,.009],[.246,.011],[.298,.066],[.347,.087],[.365,.112],
    [.358,.132],[.338,.134],[.309,.114],[.29,.072],[.286,.036],[.3,.011],
    [.332,.011],[.377,.037]],.009)
}

const bed=profile(-.01,0,.0006).projection(.026).fillet(.005).astragal(.005)
  .fillet(.007).cymaReversa(.024,.034).projection(.011).fillet(.009).points
const crown=profile(-.007,0,.0006).projection(.019).ovolo(.018,.016).fillet(.008)
  .projection(.005).cavetto(.029,.023).fillet(.006).projection(.016).fillet(.014)
  .weather(.006,.009).points

function signboards(f){
  // The wall pipe clears the west end of the fascia. The longer return
  // to the east finishes against Blackwell's first blind box.
  const shelf=face(f,.093,0)
  for(const [p,w,y,h,bg] of [[shelf,3.965,2.573,.335,claret],[f,3.737,5.093,.492,paint]]){
    const a=y-h/2,b=y+h/2
    p.box(0,y,.081,w,h,.181,bg)
    frame(p,0,y,.172,w-.031,h-.022,paint,.021)
    frame(p,0,y,.172,w-.065,h-.056,old,.006)
    frame(p,0,y,.172,w-.081,h-.072,dull,.003)
    band(p,0,a-.072,.143,w-.027,.145,bed,paint)
    band(p,0,b-.007,.15,w-.023,.15,crown,paint)
    for(const k of sides){
      const x=k*(w/2-.024)
      p.box(x,y,.016,.038,h+.04,.036,ebony)
      for(const d of sides){
        const u=x-k*.035,v=y+d*(h/2-.062)
        p.cyl(u,v,.174,.014,.014,.006,dull,16,0,pi/2)
        fixing(p,u,v,.177,.008,brass,k*.38+d*.88)
      }
    }
    // Lead cap with a folded edge. The last joint runs round each end
    // and dies into the turned-up chase at the wall.
    const z=.248,top=b+.082
    course(p,reliefColour(lead),[[-w/2-.063,top,0],[w/2+.063,top,0]],
      [[0,0],[z-.004,-.015],[z-.004,-.036],[z+.003,-.036],[z+.003,-.012],
       [0,.006],[-.002,.051],[-.006,.051],[-.006,0]],{range:185})
    for(const x of [-w/2-.056,-w/6,w/6,w/2+.056])
      p.box(x,top-.005,z/2,.017,.007,z+.005,lead,0,0,.061)
  }
  lettering(f,shelf)
  shelf.box(0,2.297,.064,4.018,.098,.288,paint)
  band(shelf,0,2.252,.18,3.948,.177,bed,paint)
}

// The eaves run just above the short attic casement. The slender iron
// half-round has a rolled leading edge and falls to the party wall.
// The shoes, straps and fittings at the back are inferred.
function eaves(p,a,b,x,paving){
  const line=u=>9.172+.006*Math.abs(u-x)
  const metal=reliefColour(drain)
  const arc=(r,d=0)=>samples(18,t=>[.164-r*Math.cos(pi*t),d-r*Math.sin(pi*t)])
  const trough=[...arc(.057),...arc(.063).reverse()]
  const axis=(a,b)=>[[a,line(a),0],[b,line(b),0]]
  const roll=samples(12,t=>[.224+.007*Math.cos(pi*2*t),.007*Math.sin(pi*2*t)],true)
  const drip=profile(-.016,0,.0006).projection(.048).fillet(.01).astragal(.006)
    .cymaRecta(.032,.021).projection(.012).fillet(.058).points
  course(p,reliefColour(ebony),[[a,9.045,0],[b,9.045,0]],drip,{range:380})
  p.box((a+b)/2,9.147,.044,b-a,.091,.108,paint)
  for(const side of sides){
    const t=side<0?a:b
    sweep(p,metal,axis(t-.004,t+.004),arc(.064),{closed:true,caps:true,range:185})
  }
  const joints=[a,a+(b-a)*.489,b]
  for(let i=0;i<2;i++){
    const path=axis(joints[i],joints[i+1])
    sweep(p,metal,path,trough,{closed:true,range:380,smooth:true})
    sweep(p,metal,path,roll,{closed:true,range:185,smooth:true})
  }
  const n=Math.round((b-a)/.584)
  for(let i=0;i<=n;i++){
    const u=a+.239+(b-a-.478)*i/n,v=line(u)
    p.box(u,v-.022,.1,.028,.088,.014,iron)
    sweep(p,reliefColour(iron),axis(u-.015,u+.015),[...arc(.063),...arc(.07).reverse()],
      {closed:true,caps:true,smooth:true,range:120})
    p.box(u,v-.002,.228,.03,.025,.012,iron)
    fixing(p,u,v-.004,.234,.0045,black)
  }
  const seam=joints[1]
  sweep(p,metal,axis(seam-.023,seam+.023),[...arc(.063),...arc(.071).reverse()],
    {closed:true,caps:true,range:185})
  for(const k of sides)fixing(p,seam+k*.013,line(seam)-.019,.233,.004,iron)
  rainPipe(face(p,x,0),line(x)-.055,paving)
}

function rainPipe(p,top,paving){
  const bottom=groundLevel(p,0,.223)+paving+.115
  const ring=samples(18,t=>[.04*Math.sin(t*2*pi),.04*Math.cos(t*2*pi)],true)
  // Swing back to the stucco under the eaves, not through the fascia.
  const path=[[0,top,.164],[0,top-.071,.164],[0,top-.09,.158],[0,top-.159,.095],
    [0,top-.179,.086],[0,bottom+.17,.086],[0,bottom+.147,.093],[0,bottom+.125,.111],
    [0,bottom+.066,.198],[0,bottom+.033,.22],[0,bottom,.22]]
  sweep(p,reliefColour(drain),path,ring,{up:[1,0,0],closed:true,smooth:true,range:380})
  for(const [y,z] of [[top-.044,.164],[bottom,.22],[bottom+.168,.086]]){
    p.cyl(0,y+.014,z,.048,.049,.028,iron,20)
    for(const h of [.003,.024])p.cyl(0,y+h,z,.051,.051,.006,drain,20)
  }
  p.cyl(0,bottom-.002,.22,.036,.036,.005,black,20)
  for(const [i,h] of [.637,2.906,5.128,7.275,8.783].entries()){
    revolve(p,reliefColour(drain),[[h-.056,.04],[h-.049,.045],[h-.033,.048],[h+.022,.048],
      [h+.024,.053],[h+.033,.053],[h+.038,.05],[h+.04,.04]],{steps:18,z:.086,range:185})
    p.box(0,h-.014,.026,.155,.04,.051,iron)
    for(const k of sides){
      p.cyl(k*.077,h-.014,.025,.021,.021,.052,iron,12,0,pi/2)
      p.cyl(k*.074,h-.014,.056,.012,.012,.01,black,6,0,pi/2)
      fixing(p,k*.074,h-.014,.061,.007,drain,k*.57+i*.17)
    }
  }
  const y=bottom-.113
  p.box(0,y,.22,.208,.018,.193,black)
  for(const k of sides)p.box(k*.097,y+.013,.22,.019,.011,.198,iron)
  for(let j=-4;j<=4;j++)p.box(0,y+.013,.22+j*.022,.183,.012,.013,iron)
}

// No.53 closes in from the west. At the other side the bookshop hip
// rises across the end of the ridge. Dress a wider saddle over the
// centre of the joint, turning back into soakers below the hip.
function roofs(f,rear){
  const house=run(458.72,32.83,...west),shop=run(...books,479.21,28.38)
  const left=d=>-f.w/2+d*Math.tan(f.yaw-house.yaw)
  const right=d=>f.w/2+d*Math.tan(f.yaw-shop.yaw)
  // Broad Street flags rise from the kerb towards the shop fronts.
  eaves(f,left(0)+.015,right(0)-.026,-2.022,.123)
  eaves(rear,-right(depth)+.024,-left(depth)-.019,-left(depth)-.213,0)
  const {fall,thickness}=pitchSection(depth,1.47)
  const height=d=>9.19+thickness/2+fall*Math.min(d,depth-d)
  const sheet=reliefColour(lead)
  for(const side of sides){
    const wall=side<0?left:right
    const shoe=d=>{
      const x=wall(d),h=height(d)
      return [[x+side*.015,h+.114,-d],[x-side*.011,h+.114,-d],[x-side*.011,h+.019,-d],
        [x-side*.133,h+.006,-d],[x-side*.133,h-.008,-d],[x+side*.015,h-.012,-d]]
    }
    const limits=side<0?[0,4.5,9]:[0,2.49,6.51,9]
    for(let i=1;i<limits.length;i++){
      if(side>0&&i===2)continue
      const a=limits[i-1],b=limits[i],n=Math.ceil((b-a)/.36)
      loft(f,sheet,[shoe(a),shoe(b)],{smooth:false,range:380,caps:true})
      for(let j=0;j<n;j++){
        const u=a+j*(b-a)/n,v=u+(b-a)/n+.012
        const h=Math.max(height(u),height(v))+.144
        const step=d=>[[wall(d)-side*.022,h,-d],[wall(d)-side*.022,height(d)+.087,-d],
          [wall(d)+side*.012,height(d)+.073,-d],[wall(d)+side*.012,h,-d]]
        loft(f,sheet,[step(u),step(v)],{smooth:false,range:185,caps:true})
      }
    }
  }
  const hip=shop.datum-f.datum+10.21,slope=3.44/4.66
  const drape=d=>{
    const x=right(d),h=height(d),top=h+.125
    const end=Math.max(x+.05,x+(top-hip)/slope-.11)
    return [[x-.159,h-.014,-d],[x-.159,h+.011,-d],[x-.035,h+.029,-d],
      [x-.035,top-.011,-d],[x-.019,top,-d],[end,top,-d],[end,h-.029,-d]]
  }
  for(const [a,b] of [[2.49,4.5],[4.5,6.51]]){
    const span=samples(8,t=>a+(b-a)*t)
    loft(f,sheet,span.map(drape),{smooth:false,range:380,caps:true})
    for(let i=1;i<span.length-1;i++){
      const row=drape(span[i])
      f.beam(...row[4],...row[5],.012,lead)
    }
  }
}

// A small face mould returns from the stucco into the sash box. Stop
// at the weathered sill, so the nose and throat run past both cheeks.
function casing(f,x,sill,head,w){
  const a=x-w/2,b=x+w/2
  sweep(f,reliefColour(chalk),[[b,sill,-.023],[b,head,-.023],[a,head,-.023],[a,sill,-.023]],
    [[-.009,0],[-.009,.009],[-.005,.012],[0,.013],[0,.026],[.003,.03],[.007,.031],
      [.009,.027],[.012,.026],[.014,.03],[.019,.03],[.019,.017],[.012,0]],
    {up:[0,0,1],closed:true,caps:true,range:185})
  for(const k of sides)for(const h of [sill+.164,head-.153]){
    const u=x+k*(w/2-.015)
    fixing(f,u,h,-.023,.0045,iron,k*.62)
  }
}

function weatherSill(f,y,w,c){
  course(f,reliefColour(c),[[-w/2,y,0],[w/2,y,0]],
    [[-.108,-.066],[.091,-.066],[.095,-.056],[.101,-.056],[.106,-.066],
      [.132,-.066],[.138,-.06],[.138,-.026],[.134,-.021],[.008,-.002],
      [0,.002],[-.108,.002]],{range:185})
}

function lintel(f,y,w){
  // Fold the cover down over the lipping. Stop the drip short of the
  // wall so there is daylight behind it when looking up the jamb.
  band(f,0,y,.017,w,.021,bed,chalk)
  course(f,reliefColour(lead),[[-w/2-.052,y,0],[w/2+.052,y,0]],
    [[-.006,.07],[.093,.059],[.093,.047],[.098,.047],[.098,.064],
      [.001,.076],[.001,.088],[-.006,.088]],{range:185})
}

function trough(f,x,y,w,k){
  // In 1910 the flowers stand in front of the signboard caps.
  // Leave the channel between the back of the boards and the glass.
  const p=face(f,x,0),z=.292
  flowerBox(p,0,y,z,w)
  for(const side of sides){
    const u=side*w*.32
    p.box(u,y-.015,.117,.044,.029,.244,iron)
    p.box(u,y-.068,.026,.041,.149,.058,iron)
    p.beam(u,y-.125,.046,u,y-.035,.211,.025,iron)
    p.box(u,y+.069,z+.141,.041,.173,.011,iron)
    for(const h of [.023,.128])fixing(p,u,y+h,z+.148,.005,black,.61*side)
    const end=face(p,side*(w/2+.002),z,side*pi/2)
    for(const v of [-.089,.089])for(const h of [.054,.126])
      fixing(end,v,y+h,.001,.0045,iron,v*7)
  }
  for(const h of [.028,.105])p.box(0,y+h,z+.137,w,.004,.003,ebony)
  trailing(p,.288*k,y+.205,z+.044,z+.151,.098,.091*k,k>0?'#e7bd91':'#ac4038')
}

function yard(f){
  // Return the brick footing into the corners. The 1910 and 1904
  // plates do not see the yard. Retain the three upper lights and
  // leave the public room's blind wall behind the high settle.
  const brickwork=material('brick','#895c48'),grate=material('iron','#635448')
  f.box(0,.187,.016,3.337,.741,.044,brickwork)
  course(f,reliefColour(stone),[[-1.644,.534,0],[1.692,.534,0]],
    [[0,-.022],[.059,-.022],[.063,-.017],[.063,.019],[.009,.064],[-.006,.064]],{range:185})
  for(const x of [-.947,.877]){
    const p=face(f,x,.038)
    p.box(0,.302,.006,.472,.179,.02,grate)
    p.box(0,.302,.017,.433,.141,.004,black)
    for(let i=-9;i<=9;i++)p.box(i*.022,.302,.023,.007,.14,.011,grate)
    for(const h of [.266,.338])p.box(0,h,.025,.429,.008,.012,grate)
    for(const k of sides)for(const j of sides)fixing(p,k*.222,.302+j*.071,.016,.006,iron,k*j)
  }
  for(const [i,y] of [3.95,6.25,8.4].entries()){
    const h=i===2?1.06:1.56
    f.opening({kind:'sash',trim:chalk,sill:false,rows:4,id:'yard-'+i,x:0,y,width:1.17,lights:3,height:h})
    casing(f,0,y-h/2,y+h/2,1.17)
    weatherSill(f,y-h/2,1.313,stone)
    lintel(f,y+h/2+.013,1.207)
  }
}

function upper(f,rear){
  const sash={kind:'sash',trim:chalk,rows:4,sill:false}
  for(const [k,x] of [-.693,0,.693].entries()){
    const width=k===1?.933:.363
    f.opening({...sash,id:'chamber-'+k,x,y:3.844,width,height:1.756,lights:k===1?3:1})
    casing(f,x,2.966,4.722,width)
  }
  for(const k of sides){
    for(const [x,w] of [[.489,.044],[.9,.05]]){
      f.box(k*x,3.844,.019,w,1.756,.046,chalk)
      for(const j of sides)f.cyl(k*x+j*(w/2-.007),3.844,.042,.005,.005,1.756,chalk,10)
    }
  }
  weatherSill(f,2.966,1.897,chalk)
  lintel(f,4.722,1.844)
  f.opening({...sash,id:'second',x:0,y:6.371,width:.968,height:1.611,lights:3})
  f.opening({...sash,id:'attic',x:0,y:8.536,width:1.013,height:.977,kind:'casement',lights:2,rows:2})
  casing(f,0,5.5655,7.1765,.968)
  casing(f,0,8.0475,9.0245,1.013)
  lintel(f,7.188,1.024)
  weatherSill(f,5.5655,1.14,stone)
  weatherSill(f,8.0475,1.14,stone)
  trough(f,.012,2.892,1.146,1)
  trough(f,0,5.459,1.034,-1)
  yard(rear)
  roofs(f,rear)
  stack(f,-1.429,10.524,-4.39,2,brick)
}

export function whiteHorse(){
  const s=run(...west,...books)
  const inn=streetRange({id:'broad-street/52',period:1910,from:west,to:books,depth,eaves:9.19,
    wall:coat,roof:{kind:'pitched',rise:1.47,cover:slate},eavesTrim:false,
    workroom:{level:s.datum+rise,ceiling:ceiling+.056},gableEnds:sides,
    source:'POX0136238 (1910), POX0101368 (1904). Oxford History, 52 Broad Street, Albert Charles Rawlins 1909–12. NHLE 1185470.',
    inferred:'Rear elevation, colours, glazing divisions, ironwork, roof drainage, chimney and heights. Public room inferred from later CAMRA description, level floor and fittings conjectural.'},s)
  const {front:f,rear,left,right}=inn
  entrance(f)
  barGlass(f)
  signboards(f)
  upper(f,rear)
  for(const [wall,d] of [[f,.34],[rear,.34],[left,s.w/2-1.83],[right,s.w/2-1.83]]){
    lineWall(wall,{base:rise,top:rise+ceiling,depth:d-wall.cut.leaf,material:inside})
    wallPiers(wall,d)
  }
  whiteHorseRoom(placed(f,0,0,0,rise),ceiling)
}
