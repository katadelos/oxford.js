import {placed,retain} from '../core/placement.js'
import {material,reliefColour} from '../architecture/materials.js'
import {sides,pi,face} from '../architecture/range.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {samples,loft} from '../architecture/geometry/surfaces.js'
import {archPath,section} from '../architecture/profiles.js'
import {carving,rosette,blade} from '../architecture/ornament/relief.js'
import {clearPane} from '../architecture/plateGlass.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {glassFaces} from '../architecture/masonry/deepOpening.js'
import {cantedPlan,projection} from '../architecture/masonry/facetedBay.js'
import {hinge} from '../architecture/craft/wrought.js'

const brass=material('brass','#d2a95f'),aged=material('brass','#8c683c')
const iron=material('iron','#333536'),black=material('wood','#261d19')
const ashlar=material('ashlar','#ccb995'),cream=material('ashlar','#e5d3b1')
const putty=material('paint','#e0d2b6'),shadow=material('paint','#9d9179')
const gauze=material('paint','#d1c4a5'),felt=material('paint','#736758')

function bead(f,path,profile,colour,z=0){
  const pen=mouldings(f,380)
  section(path,profile.map(([x,d])=>[x,z+d]),(...p)=>pen(colour,...p))
}
const rect=(x,a,b,r)=>[[x-r,(a+b)/2],[x-r,b],[x+r,b],[x+r,a],[x-r,a],[x-r,(a+b)/2]]
const fillet=[[0,-.024],[0,.002],[.012,.016],[.026,.016],[.035,.009],[.035,-.024]]
const glazing=[[-.016,-.016],[-.016,.002],[-.009,.012],[-.005,.023],[.005,.023],[.009,.012],[.016,.002],[.016,-.016]]

// Joiners' detail inferred. A blind travels behind both sashes. In a
// room with curtains the outer edge stays sewn to a straight drop,
// while the free edge and the depth of each fold turn into the tie.
function curtains(f,r,h,z,colour){
  const width=r*.783
  for(const k of sides){
    const drops=[[.028,.56],[.123,.567],[.279,.301],[.334,.256],[.431,.354],[.617,.653],[.826,.872],[.983,1]]
    const cloth=drops.map(([y,d])=>samples(26,t=>[k*(r-.016-width*t*d),
      h*y+.023*d*Math.sin(9*pi*t),z+.041*d*Math.sin(9*pi*t)-.011*t]))
    loft(f,colour,cloth,{closed:false,range:185})
    const x=k*(r-.173*width)
    const a=carving(f,{x,y:h*.33,z:z+.019,colour:aged,range:90})
    a.tube([[-k*.156*width,.012,-.028],[0,-.011,.029],[k*.156*width,0,-.028]],.013)
    a.tube([[0,-.011,.025],[.024,-.095,.021],[.012,-.154,.035]],.006)
    a.oval(.012,-.177,.035,.02,.046,.017)
  }
}

function venetian(f,r,h,z,drop){
  const count=Math.floor(h*drop/.061),pen=mouldings(f,185)
  for(let j=0;j<count;j++){
    const v=h-.06-j*.061
    pen(j%3?felt:material('paint','#8c7b61'),[-r,v,z-.028],[r,v,z-.028],[r,v-.045,z+.03],[-r,v-.045,z+.03])
    pen(material('paint','#ac9877'),[-r,v-.045,z+.03],[r,v-.045,z+.03],[r,v-.052,z+.03],[-r,v-.052,z+.03])
  }
  for(const k of sides){
    const x=r*k*.683
    pen(gauze,[x-.014,h,z+.034],[x+.014,h,z+.034],[x+.014,h-count*.061-.043,z+.034],[x-.014,h-count*.061-.043,z+.034])
  }
  f.box(0,h-count*.061-.044,z,2*r,.041,.088,black)
}

// The return of the stone sill runs back under the lower rail.
// An opening and its rails are always fitted from one pair of bounds.
function stoneSill(f,r,depth){
  const profile=[[-.104,-depth],[-.104,.013],[-.084,.047],[-.081,.075],[-.104,.079],
    [-.104,.131],[-.082,.164],[-.036,.164],[.013,.024],[.014,-depth]]
  loft(f,ashlar,sides.map(k=>profile.map(([h,d])=>[k*(r+.092),h,d])),{smooth:false,caps:true})
}

export function boxSash(f,x,y,width,height,lights=3,rows=4,{
    id='sash-'+x+'-'+y,paint='#ebdfc8',sill=true,room='domestic',lift=0,rail=false}={}){
  const depth=f.cut.leaf??.16
  f.opening({id,x,y,width,height,kind:'sash',lights,rows,trim:paint,sill},()=>{
    const g=placed(f,x,0,0,y-height/2),t=retain(g,'st-michael-sash',380)
    const deep=depth>.396,z=deep?-.129:-.022,r=width/2,a=r-.047,b=r-.099
    if(sill)stoneSill(g,r,-z+.088)
    const finish=material('paint',paint)
    const backdrop=room==='office'?'#40322a':room==='surgery'?'#253e39':'#343030'
    t.box(0,height/2,.019-depth,width,height,.034,material('paint',backdrop))
    // Recessed box, parting bead, running clearances and the painted
    // architrave. Only the outer sash has horns below the meeting rail.
    bead(g,[[-a,.018],[-a,height-.044],[a,height-.044],[a,.018]],
      [[0,-.106],[0,.014],[.011,.031],[.029,.031],[.041,.012],[.05,.012],[.05,-.106]],finish,z)
    for(const k of sides){
      t.box(k*(a-.009),height/2,z-.033,.018,height-.061,.024,shadow)
      t.box(k*(a-.024),height/2,z+.012,.018,height-.05,.041,finish)
    }
    const centre=height*.516
    for(const upper of [true,false]){
      const bottom=upper?centre-.026:.027+lift,top=upper?height-.058:centre+.022+lift
      const Z=z-(upper?.006:.056),low=bottom+(upper?.048:.071),high=top-(upper?.063:.048)
      const rungs=rows/2
      t.box(0,(bottom+low)/2,Z,2*a-.012,low-bottom,.048,finish)
      t.box(0,(high+top)/2,Z,2*a-.012,top-high,.048,finish)
      for(const k of sides){
        const u=k*(a-.029)
        t.box(u,(low+high)/2,Z,.049,high-low,.049,finish)
        if(upper&&lights<3&&height>1.5){
          const horn=carving(g,{x:u,y:bottom,z:Z,colour:finish})
          horn.slab([[-.022,.007],[.022,.007],[.022,-.061],[.014,-.079],[-.016,-.091],
            [-.021,-.071],[-.01,-.043]],-.024,.049,.004)
        }
      }
      clearPane(face(g,0,Z+.127),0,(low+high)/2,2*b+.027,high-low+.02)
      const lip=[[0,-.002],[.015,.018],[.02,.03],[.031,.031],[.038,.024]]
      bead(g,rect(0,low+.013,high-.013,b-.014),lip,finish,Z)
      for(let i=1;i<lights;i++){
        const u=b*(2*i/lights-1)
        bead(g,[[u,low],[u,high]],glazing,finish,Z)
      }
      for(let j=1;j<rungs;j++){
        const v=low+(high-low)*j/rungs
        bead(g,[[-b,v],[b,v]],glazing,finish,Z+.001)
      }
    }
    t.box(0,.024,z-.019,width,.049,.181,finish)
    t.box(0,height-.027,z-.05,width,.056,.158,finish)
    if(deep){
      const lining=z-.205
      if(room==='office'||room==='surgery')venetian(g,a,height,lining,room==='surgery'?.44:x>0?.28:.55)
      else if(room==='domestic')curtains(g,a,height,lining,y<6?gauze:felt)
      if(room==='surgery'){
        t.box(0,height*.31,lining,2*a,.039,.143,black)
        const positions=Array.from({length:7},(_,i)=>({x:(i-3)*.184,y:height*.31+.022,z:lining}))
        repeatRelief(g,positions,h=>{
          const bottle=carving(h,{colour:material('paint','#795135')})
          bottle.oval(0,.108,0,.061,.127,.058)
          bottle.block(0,.233,-.018,.049,.068,.047,.004)
          bottle.tint(gauze).block(0,.097,.049,.081,.079,.008,.002)
        })
      }
      if(!lift)t.box(0,centre+.033,z-.032,.071,.035,.061,brass)
    }
    if(rail)guard(g,r)
  })
}

function guard(g,r){
  const n=Math.round(r/.073),b=retain(g,'sill-guard',185)
  for(const y of [.045,.245])b.box(0,y,.125,2*r,.024,.028,iron)
  for(let i=0;i<=n;i++){
    const x=r*(2*i/n-1)
    b.box(x,.145,.125,.017,.219,.022,iron)
    if(i===0||i===n)b.box(x,.269,.054,.047,.046,.185,iron)
  }
  repeatRelief(g,Array.from({length:n},(_,i)=>({x:r*((2*i+1)/n-1),y:.146,z:.123})),f=>{
    const rose=carving(f,{colour:iron,range:185})
    rose.tube(samples(16,t=>[(r/n-.014)*Math.cos(2*pi*t),.084*Math.sin(2*pi*t),0],true),.007,{loop:true})
  })
}

export function cantedRooms(host,x,k){
  const bay=projection(face(host,x,0),cantedPlan({width:3.091,frontWidth:1.731,projection:.651}))
  const {leaves}=bay.storey(host,{id:'splay-'+k,base:-.43,top:6.031,wall:cream})
  host.part('splay-'+k,{kind:'bay',x,y:2.8,width:3.091,height:6.46,projection:.651})
  for(const [i,f] of leaves.entries()){
    const middle=i===1,w=middle?.723:.617
    for(const u of middle?[-.415,.415]:[i===0?.045:-.045]){
      for(const y of [1.861,4.837])boxSash(f,u,y,w,1.873,2,4,{sill:false})
    }
    for(const k of sides){
      const u=k*(f.w*.5-.034)
      for(const y of [1.862,4.837]){
        bead(f,[[u,y-.992],[u,y+.988]],[[-.036,-.017],[-.036,.017],[-.016,.038],[.016,.038],
          [.037,.017],[.037,-.017]],ashlar)
        f.box(u,y+.942,.028,.12,.113,.093,cream)
      }
    }
    const r=f.w*.5-.168
    bead(f,rect(0,3.134,3.583,r),fillet,ashlar,.009)
    if(middle)for(const y of [1.859,4.836])f.box(0,y,.033,.058,1.935,.094,cream)
    const panel=carving(f,{x:0,y:3.354,z:.012,colour:ashlar})
    for(const k of sides)blade(panel.child(k*.076,0,0,r-.129,-k*pi/2),{width:.526,lobes:3})
    rosette(f,{y:3.357,z:.028,size:.269,colour:cream})
  }
  for(const y of [.822,2.965,3.764,5.91])bay.band(y,ashlar,[[-.032,-.113],[.042,-.113],
    [.087,-.082],[.087,-.023],[.129,.016],[.129,.042],[.082,.068],[-.032,.089]])
  bay.weather({y:.565,rise:.069,out:.124,thickness:.11,colour:ashlar})
  bay.band(.312,ashlar,[[-.014,-.236],[.094,-.236],[.094,.109],[.121,.143],[-.014,.143]])
  for(const [i,f] of leaves.entries()){
    const a=f.w/2-.146
    bead(f,rect(0,.174,.366,a),fillet,cream,.111)
    if(i===1){
      const grille=retain(f,'bay-vent')
      grille.box(0,.266,.114,.688,.143,.031,iron)
      for(let n=-5;n<=5;n++)grille.box(n*.058,.266,.136,.017,.149,.029,shadow)
    }
  }
  bay.roof({y:6.07,bed:6.031,ridge:[[0,6.431,-.035]],colour:'#686664',out:.099,
    hip:{width:.032,material:iron}})
  host.obstacle(x,.311,1.731,.646)
  for(const j of sides)host.obstacle(x+j*1.174,.307,.946,.079,j*Math.atan2(.651,.68))
}

// One real catch, escutcheon and handle instead of a dot on the wood.
// The letter flap sits below its hinge bead. Both fixing screws stand
// proud of the frame. A ring striker turns on the two projecting ears.
function furniture(g,r,y,knocker){
  const c=carving(g,{colour:brass,range:120})
  c.tint(aged).block(0,y,0,.319,.089,.019,.006)
  c.block(0,y,.018,.258,.058,.027,.007)
  c.tube([[-.143,y+.033,.037],[.143,y+.033,.037]],.009,{caps:true})
  for(const k of sides)c.oval(k*.145,y,.02,.007,.007,.004)
  const x=r-.073
  c.tint(aged).block(x,y,.001,.071,.202,.017,.011)
  c.oval(x,y+.053,.022,.033,.035,.019)
  c.oval(x,y+.053,.066,.034,.033,.032)
  c.tint(black).oval(x,y-.042,.021,.009,.018,.007)
  if(!knocker)return
  const h=y+.586
  for(const k of sides){
    c.oval(k*.032,h,.009,.021,.026,.029)
    c.oval(0,h-.147,.019,.029,.031,.021)
  }
  c.tube(samples(20,t=>[.064*Math.sin(t*2*pi),h-.075+.068*Math.cos(t*2*pi),.037],true),.01,{loop:true})
  c.oval(0,h-.138,.042,.027,.019,.022)
  c.oval(0,h+.027,.018,.029,.052,.017)
  c.tube([[-.03,h,.036],[.03,h,.036]],.014)
}

function fieldedLeaf(g,r,height,finish,rows){
  const wide=rows===3
  const panels=wide?[[.178,.834],[1.056,1.626],[1.749,height-.113]]:[[.172,.831],[1.056,height-.117]]
  const caseTint=reliefColour(finish)
  const fieldTint=caseTint.clone().multiplyScalar(1.35)
  const groove=caseTint.clone().multiplyScalar(.58)
  const w=(r-.189)/2
  for(const [b,t] of panels)for(const k of sides){
    const x=k*(w+.063)
    const outline=rect(x,b,t,w)
    bead(g,outline,[[0,-.012],[.003,.014],[.011,.025],[.02,.027],[.033,.017],[.029,.01],[.041,.009],[.045,-.004]],caseTint)
    bead(g,outline,[[0,.009],[-.013,.004],[-.026,.004],[-.055,.022],[-.064,.022]],groove)
    carving(g,{colour:fieldTint}).block(x,(b+t)/2,.006,2*w-.113,t-b-.118,.017,.004)
  }
  g.box(0,.068,.007,r*2-.065,.087,.023,aged)
  furniture(g,r,.939,true)
}

function plankLeaf(g,r,h,finish,pair){
  const n=pair?18:9,s=2*r/n,p=retain(g,'lodge-planks',380)
  for(let j=0;j<n;j++){
    const x=(j+.5)*s-r
    carving(g,{colour:finish,range:380}).block(x,h/2,-.031,s-.004,h-.013,.06,.009)
    for(const y of [.322,h-.365])p.ball(x,y,.033,.012,.012,.009,iron)
  }
  for(const k of pair?sides:[-1]){
    const panel=face(g,k*(r-.024),.061,k<0?0:pi)
    for(const y of [.394,h-.407])hinge(panel,{length:r*(pair?.75:1.289),y,colour:iron})
  }
  const x=pair?.108:r-.088
  const c=carving(g,{x,y:.943,z:.038,colour:iron})
  c.block(0,0,0,.092,.234,.021,.009)
  c.tube([[0,-.068,.009],[0,-.068,.063],[0,.068,.063],[0,.068,.009]],.013)
  c.oval(0,-.068,.013,.028,.033,.026)
  if(pair){
    p.box(0,h/2,.055,.076,h-.013,.062,finish)
    p.box(0,.802,.124,.927,.064,.056,iron)
    for(const k of sides)for(const j of [1,2])
      p.box(k*j*.207,.802,.078,.046,.176,.15,iron)
    p.box(-.119,.402,.061,.036,.795,.043,iron)
    for(const y of [.134,.543])p.box(-.119,y,.061,.088,.046,.089,black)
  }
}

function fan(g,r,h,shape,colour){
  const b=.037,a=r-.016,t=h-.023,H=t-b
  const arc=shape==='round',swag=shape==='festoon'
  const draw=mouldings(g,380)
  const glazing=stoneTrace(glassFaces(g,381)),dark=reliefColour('#2d464a')
  const glass=arc?archPath(0,b,a,H,false,18):[[-a,b],[-a,t],[a,t],[a,b]]
  const trace=stoneTrace(draw)
  const lead=carving(g,{colour:brass,range:185})
  glazing.plane(dark,-.016,glass)
  if(arc){
    for(const k of sides){
      const corner=glass.filter(([x])=>x*k>=0)
      trace.plane(colour,.007,[...corner,[k*a,t]])
    }
    bead(g,glass,fillet,colour)
    for(const s of [.295,.793])bead(g,archPath(0,b,a*s,H*s,false),[[-.011,0],[-.011,.016],[.011,.016],[.011,0]],brass)
    for(let j=1;j<10;j++){
      const theta=pi*j/10
      const point=d=>[a*d*Math.cos(theta),b+H*d*Math.sin(theta),.01]
      lead.tube([point(.295),point(1)],.009)
      lead.oval(...point(.793),.017,.017,.011)
    }
    trace.plane(aged,.011,archPath(0,b,.283*a,.283*H,false))
  }else{
    const q=swag?4:shape==='diagonal'?3:5
    for(let j=0;j<q;j++){
      const u=a*((2*j+1)/q-1),r=a/q,y=b+H*.5
      if(swag){
        const loop=samples(26,s=>[u+r*Math.sin(2*pi*s),y+H*.485*Math.cos(2*pi*s),.004],true)
        lead.tube(loop,.009,{loop:true})
        lead.tube([[u,y,.003],[u,t,.004]],.007)
      }else{
        const pane=[[u-r,y],[u,t],[u+r,y],[u,b]]
        glazing.plane(reliefColour(j%2?'#874528':'#556442'),-.008,pane)
        lead.tube(pane.map(p=>[...p,.007]),.009,{loop:true})
      }
      lead.oval(u,y,.011,.016,.016,.011)
      if(j)lead.tube([[u-r,b,.007],[u-r,t,.007]],.01)
    }
  }
  g.box(0,.022,.009,2*r+.042,.07,.103,colour)
}

// The casing is deep enough for a full return in each panel. Its stop,
// raised leaf, fanlight, bell and threshold key off the same setback.
export function fittedDoor(f,{id='leaf',x=0,width,height,sill,paint,fanlight,fanHeight=0,
    trim='#d1b995',setback=.129,boards=false,pair=false,rows=2}){
  const r=width/2,h=height+fanHeight,top=sill+h,R=r+.104
  const wood=material('wood',paint),caseColour=material('paint',trim)
  const base=sill-.278
  if(!(f.aperture({part:id,x,width:2*R,base,top})<0))throw Error(id+' exceeds its jamb')
  f.part(id,{kind:'entrance',x,y:sill+h/2,z:-setback,width,height:h,sill,leafHeight:height,
    leaf:boards?'boarded':'panelled',paint,fanlight,fanHeight,paired:pair,depth:-setback})
  const outer=placed(f,x,0,0,sill),g=face(outer,0,-setback)
  const front=retain(g,'street-door',380)
  front.box(0,height/2,-.034,width,height,.067,boards?black:wood)
  const frame=[[-r,.001],[-r,h-.061],[r,h-.061],[r,.001]]
  bead(g,frame,[[0,-.044],[0,.019],[.016,.023],[.019,.041],[.041,.061],[.044,.069],[.065,.068],
    [.077,.043],[.106,.043],[.106,-.043]],caseColour)
  front.box(0,h-.023,-.008,2*R,.056,.114,caseColour)
  for(const k of sides){
    front.box(k*(r+.089),h/2,.046+setback/2,.041,h,setback-.031,caseColour)
    front.box(k*(r+.046),h/2,.061,.018,h,.022,shadow)
  }
  if(boards)plankLeaf(g,r,height,wood,pair)
  else fieldedLeaf(g,r,height,wood,rows)
  if(fanlight)fan(placed(g,0,0,0,height),r,fanHeight,fanlight,caseColour)
  outer.box(0,-.139,.074-setback/2,2*R,.278,setback+.199,ashlar)
  bead(outer,[[-R-.039,0],[R+.039,0]],[[-.074,.151],[-.074,.208],[-.041,.226],
    [-.011,.226],[.003,.193],[.003,-setback]],cream)
  if(!boards){
    const c=carving(outer,{x:r+.094,y:1.158,z:.038,colour:aged})
    c.block(0,0,-.023,.064,.181,.035,.005)
    c.oval(0,.046,.018,.023,.029,.013)
    c.tint(putty).oval(0,.046,.033,.016,.019,.012)
  }
  return top
}

export function porch(f,x,width,sill,paint,fanlight){
  const type=fanlight==='square'||fanlight==='festoon'?'fluted':'plain'
  const top=fittedDoor(f,{x,width,height:2.171,sill,paint,fanlight,fanHeight:fanlight==='round'?.647:.493,
    setback:type==='fluted'?.349:.281,rows:type==='fluted'?3:2})
  const g=face(f,x,0),r=width/2+.216
  for(const k of sides){
    const u=k*r
    const profile=[[-.117,-.051],[-.117,.076],[-.091,.103],[-.091,.117],[-.072,.117]]
    if(type==='fluted')for(let n=0;n<3;n++){
      const c=(n-1)*.048
      profile.push([c-.02,.117],[c-.016,.103],[c,.097],[c+.016,.103],[c+.02,.117])
    }
    profile.push([.072,.117],[.091,.117],[.091,.103],[.117,.076],[.117,-.051])
    bead(g,[[u,sill+.089],[u,top-.172]],profile,ashlar)
    g.box(u,sill+.046,.064,.261,.381,.241,ashlar)
    g.box(u,top-.096,.067,.262,.193,.231,cream)
    for(const y of [sill+.219,top-.226,top-.058]){
      bead(g,[[u-.155,y],[u+.155,y]],[[-.042,0],[-.042,.122],[-.024,.177],[-.019,.204],
        [.021,.204],[.037,.177],[.037,-.011]],cream)
    }
    if(type==='fluted')rosette(g,{x:u,y:top-.117,z:.182,size:.147,colour:ashlar,petals:6})
  }
  g.box(0,top+.091,.073,2*r+.289,.182,.247,ashlar)
  bead(g,[[-r-.161,top],[r+.161,top]],[[.147,-.016],[.147,.204],[.177,.206],[.211,.249],
    [.218,.302],[.263,.302],[.289,.165],[.289,-.031]],cream)
  if(type==='plain'){
    for(const k of sides){
      const q=carving(g,{x:k*r,y:top-.248,z:.109,colour:ashlar,size:.293,angle:-k*.223})
      blade(q,{width:.704,lobes:3,curl:.457})
    }
  }
  return top
}
