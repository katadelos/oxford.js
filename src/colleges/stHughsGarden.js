import {placed,retain} from '../core/placement.js'
import {costs} from '../core/inspection.js'
import {doorcase} from '../architecture/doorcase.js'
import {face,groundLevel} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {stockLoft,stockSection} from '../architecture/geometry/stock.js'
import {loft,samples,sweep} from '../architecture/geometry/surfaces.js'
import {glassFaces} from '../architecture/masonry/deepOpening.js'
import {projection} from '../architecture/masonry/facetedBay.js'
import {sashDressings} from '../architecture/masonry/terraceMasonry.js'
import {bayDeck,bayEaves} from '../architecture/roofs/bayEaves.js'
import {fallPipe} from '../architecture/roofs/eavesIron.js'
import {balcony,diningStair} from './stHughsGardenSteps.js'

const paint=material('paint','#e0d8bd'),iron=material('iron','#393933'),landing=2.70
const shutter=material('paint','#665f47')

// The key extends into the brick pier. Chamfer the inner arris, easing
// the projecting end. Joints and section estimated from
// the surviving masonry beside the balcony door (W&W p.31, lower right).
const jambs=[-1,1].map(side=>stockLoft('hughs-jamb-'+side,[-.5,.5].map(y=>
  [[-.5,-.5],[.5,-.5],[.5,.466],[.46,.5],[-.29,.5],[-.5,.34]].map(([x,z])=>[side*x,y,z]))))
function jamb(f,x,side,base,top,stone,shared=false){
  const p=retain(f,'garden-reveal',380)
  const n=2*Math.round((top-base)/.62)+1,h=(top-base)/n
  p.box(x+side*.052,(base+top)/2,-.061,.104,top-base,.126,stone)
  for(let i=0;i<n;i++){
    const w=shared?.11:i===1||i===n-2?.18:.118
    p.box(x+side*w/2,base+(i+.5)*h,-.054,w,h-.005,.181,jambs[side>0?1:0](stone))
  }
}

function light(f,id,x,y,width,height,stone,{pitch=0,head=.15,use,centre=x}={}){
  const span=width+pitch,base=y-height/2,top=y+height/2
  for(const side of pitch?[-1,1]:[0]){
    const name=side?id+(side<0?'-left':'-right'):id
    const u=x+side*pitch/2
    f.opening({id:name,x:u,y,width,height,kind:'sash',lights:1,rows:2,trim:paint,sill:false,
      chamber:use&&{station:f.survey(centre,0),shift:u-centre,use}})
  }
  // The inner 104 mm of each jamb and the mullion replace the facing
  // through its depth. Cut them together so the paired sashes share a bed.
  f.aperture({x,width:span+.208,base,top})
  sashDressings(f,{x,base,top,width:span,stone,height:head,bearing:id==='dining'?.11:.12,
    mullions:pitch?[[x,pitch-width]]:[]})
  for(const k of [-1,1])jamb(f,x+k*span/2,k,base,top,stone,id==='dining'&&k>0)
}

// The leaves marked on p.32 occupy less wall than the width they
// have to cover. Read them as folding shutters, hung to the west on
// both singles. Number of folds, olive paint and hardware are choices.
const stile=stockLoft('hughs-shutter-stile',[-.5,.5].map(y=>
  [[-.5,-.5],[.5,-.5],[.5,.39],[.445,.5],[-.445,.5],[-.5,.39]].map(([x,z])=>[x,y,z])))(shutter)
const crossRail=stockSection('hughs-shutter-rail',[
  [-.5,-.5],[.32,-.5],[.5,-.44],[.5,.44],[.32,.5],[-.5,.5]
])(shutter)
function leaf(f,x,side,span,folds=2){
  const p=retain(f,'shutter-hinges'),w=span/folds
  const at=u=>x+side*u,mid=at(w/2+.018),edge=at(w+.018)
  const out=.054+folds*.033
  for(let i=0;i<folds;i++){
    const z=.069+i*.033
    for(const k of [-1,1])p.box(mid+k*(w/2-.032),8.34,z,.064,2.04,.03,stile)
    for(const y of [7.376,8.34,9.304])p.box(mid,y,z,w-.128,.112,.03,crossRail)
    for(const y of [7.858,8.822]){
      p.box(mid,y,z-.003,w-.128,.852,.014,shutter)
      if(i!==folds-1)continue
      const half=w/2-.064
      course(p,reliefColour(shutter),[[mid-half,y-.426,z],[mid+half,y-.426,z],
        [mid+half,y+.426,z],[mid-half,y+.426,z]],
        [[0,.003],[0,.014],[-.005,.014],[-.006,.009],[-.016,.004],[-.016,.003]],
        {up:[0,0,1],loop:true,caps:false,range:185})
    }
  }
  // Pintle let into the jamb. The knuckle bends round the pin and
  // throws each folded stack clear of the projecting key stones.
  for(const y of [7.386,9.294]){
    p.box(x,y,.055,.05,.118,.049,iron)
    p.cyl(x,y,(out+.06)/2,.013,.013,out-.053,iron,12,0,Math.PI/2)
    p.cyl(x,y,out-.006,.016,.016,.125,iron,12)
    for(const k of [-1,1])p.cyl(x,y+k*.047,out-.006,.021,.021,.027,iron,12)
    p.box(at(.127),y,out+.003,.254,.036,.006,iron)
    for(const u of [.045,.138,.232])p.cyl(at(u),y,out+.008,.005,.008,.005,iron,8,0,Math.PI/2)
    p.cyl(edge,y,out-.032,.009,.009,.088,iron,10)
  }
  p.cyl(edge,7.656,out/2,.008,.008,out+.016,iron,10,0,Math.PI/2)
  p.box(edge,7.656,out+.012,.102,.021,.008,iron)
}

// The rightmost dining light is labelled as a partly infilled door
// on p.32. Give both doors the window head at 65.68 m, keeping the
// glazed leaf seated behind the fixed case. A single field and plain
// top light follow the proportions in the Davis view. The water board,
// glazing rebate and fittings are inferred as at St Hilda's garden doors.
function gardenDoor(f,id,x,width,stone){
  if(costs)f=costs.part(f,id)
  const top=5.70,z=-.046,height=2.36,total=top-landing,fanHeight=total-height
  const y=landing+total/2,depth=f.cut(x,y,width,total)
  f.part(id,{kind:'entrance',x,y,z,width,height:total,sill:landing,leafHeight:height,depth,
    paint:paint.tint,trim:paint.tint,leaf:'glazed',paired:false,fanlight:'plain',fanHeight})
  doorcase(f,{x,z,width,height,sill:landing,trim:paint,fanlight:'plain',fanHeight})
  for(const k of [-1,1])jamb(f,x+k*width/2,k,landing,top,stone,id==='lawn-door'&&k<0)
  const head=profile(-.119,0).projection(.14).line(.026,.024)
    .fillet(.122).weather(.006,.004).points
  course(f,reliefColour(stone),[[x-width/2-.11,top,0],[x+width/2+.11,top,0]],head)
  const g=retain(placed(f,x,z,0,landing),'garden-door'),w=width/2-.004,r=w-.099
  for(const k of [-1,1])g.box(k*(w+r)/2,height/2,0,w-r,height-.01,.056,paint)
  for(const [a,b] of [[.005,.156],[.462,.583],[height-.106,height-.005]])
    g.box(0,(a+b)/2,0,2*r,b-a,.056,paint)
  const bead=(a,b,section)=>sweep(g,reliefColour(paint),[[-r,b,0],[r,b,0],[r,a,0],[-r,a,0]],
    section,{up:[0,0,1],closed:true,loop:true,range:380})
  bead(.156,.462,[[0,-.024],[0,.028],[.005,.034],[.012,.034],[.015,.027],
    [.019,.027],[.022,.007],[.029,.007],[.048,.019],[.052,.019],[.052,-.024]])
  g.box(0,.309,-.003,2*r-.102,.204,.044,paint)
  bead(.583,height-.106,[[0,-.01],[0,.028],[.005,.031],[.012,.031],[.012,.018],
    [.025,0],[.025,-.01]])
  const l=r-.023,h=height-.129
  glassFaces(g,640)(reliefColour('#43515a'),[-l,.606,0],[l,.606,0],[l,h,0],[-l,h,0])
  course(g,reliefColour(paint),[[-w+.014,.022,0],[w-.014,.022,0]],
    [[.028,0],[.062,0],[.065,.006],[.071,.006],[.074,0],[.086,0],[.086,.028],[.028,.067]])
  const brass=material('brass','#b08a4c'),lock=w-.052
  for(const y of [.198,1.17,height-.211]){
    for(const i of [-1,0,1])g.cyl(-w,y+i*.034,.028,.009,.009,.033,iron,10)
    g.cyl(-w,y+.055,.028,.011,.011,.006,brass,12)
  }
  g.box(lock,1.016,.031,.044,.167,.006,brass)
  for(const y of [.94,1.091]){
    g.cyl(lock,y,.035,.004,.004,.003,brass,10,0,Math.PI/2)
    g.box(lock,y,.037,.005,.001,.001,iron)
  }
  // The rose, neck and grip are turned about the spindle. Break the
  // curve at each collar so the 3 mm step casts its own shadow.
  const turned=points=>loft(g,reliefColour(brass),points.map(([d,r])=>samples(20,t=>{
    const a=t*2*Math.PI
    return [lock+r*Math.cos(a),1.053+r*Math.sin(a),d]
  },true)),{caps:true,range:185})
  turned([[.034,.021],[.038,.021],[.041,.017],[.042,.013]])
  turned([[.042,.013],[.047,.009],[.057,.009],[.058,.013],[.062,.013]])
  turned([[.062,.013],[.066,.022],[.074,.029],[.082,.032],[.091,.03],
    [.098,.024],[.102,.016],[.104,.004]])
  g.cyl(lock,.984,.035,.006,.006,.002,iron,10,0,Math.PI/2)
  g.box(lock,.977,.035,.005,.014,.002,iron)
}

function groundBay(f,spec){
  const {x,width,frontWidth,projection:d}=spec
  const a=width/2,b=frontWidth/2
  f.aperture({x,width,base:spec.base,top:spec.top,part:spec.id})
  const [,left,right]=f.bay(spec)
  f.footprintPolygon([[x-a,0],[x-b,d],[x+b,d],[x+a,0]])
  f.obstacle(x,d/2,frontWidth,d)
  for(const cant of [left,right])cant.obstacle(0,-.07,cant.w,.14)
}

// The lower photograph on p.31 shows a flat lintel stopping at the
// keys and a distinct weathered string two brick courses above it.
const flatHead=stockSection('hughs-bay-lintel',[[-.5,-.5],[.332,-.5],
  [.5,-.324],[.5,.472],[.476,.5],[-.5,.5]])

// The stock bay follows the unbroken perimeter. Here each table stone
// has two end beds. Take the cut at the mitre right through the throat.
function tableCourse(f,bay){
  const table=reliefColour('#a29071','weatheredAshlar')
  const cut=profile(0,-.069).projection(.041).drip(.015,.007)
    .projection(.015).line(.005,.006).fillet(.084).weather(.006,.006).weather(.07,.042)
  const corners=cut.points.map(([d,h])=>bay.rail(2.52+h,d))
  for(const [i,{width}] of bay.facets.entries()){
    const n=Math.round(width/.85),joint=.0025/width
    const ring=t=>corners.map(p=>p[i].map((v,k)=>v+t*(p[i+1][k]-v)))
    for(let j=0;j<n;j++)
      loft(f,table,[ring(j/n+joint),ring((j+1)/n-joint)],{smooth:false,caps:true})
  }
}

// Plan p25 shows two lights across the face and one on either cant.
// W&W p.31 records a small iron-railed balcony. The spiral stair
// annotated on p.32 cannot be distinguished in either lawn view.
// The basement lights are estimated from the altered elevation.
function drawingRoom(f,x,stone,wall){
  const lintel=flatHead(stone),ashlar=reliefColour(stone)
  const cant=face(f,x,0)
  groundBay(f,{id:'drawing-room',x,width:4.66,frontWidth:2.50,projection:1.56,
    surround:stone,base:-.65,top:6.49,trim:paint,plinth:wall,
    lights:2,aperture:.86,returnAperture:.85,mullion:.13,
    tiers:[{y:1.25,height:1.47,surround:wall,roomUse:'kitchen'},
      {y:4.37,height:2.66,surround:wall,roomUse:'sitting',apron:{wall}}],
    head:{height:.167,recess:.024,draw(g,u,y,w,h,span){
      const width=w-2*u+.236,wing=(span-width)/2
      g.box(0,y+h/2,-.049,width,h,.171,lintel)
      for(const k of [-1,1])g.box(k*(span-wing)/2,y+h/2,-.08,wing,h,.16,wall)
    }},
    compose(bay){
      // A continuous table catches both cant mitres. The stone parapet
      // above the room in Codd's first floor plan has a separate cap.
      tableCourse(cant,bay)
      course(cant,ashlar,bay.rail(5.866),profile().projection(.036).ovolo(.037,.047)
        .fillet(.009).projection(.023).fillet(.054).weather(.096,.021).points)
      course(cant,ashlar,bay.rail(6.39),profile().projection(.068).drip(.018,.007)
        .projection(.031).ovolo(.011,.012).fillet(.085).weather(.128,.031).points)
      course(cant,wall,bay.rail(.225),[[0,-.094],[.047,-.094],[.047,-.032],[.004,0],[0,0]])
      for(const [i,{plane,width}] of bay.facets.entries()){
        plane.box(0,6.18,-.033,width,.42,.076,wall)
        const span=i===1?1.85:.85
        for(const [bottom,head] of [[.515,1.985],[3.04,5.70]]){
          for(const side of [-1,1])jamb(plane,side*span/2,side,bottom,head,stone)
          if(i===1)plane.box(0,(bottom+head)/2,.006,.13,head-bottom,.053,stone)
        }
      }
    }})
  const door=x+3.42
  gardenDoor(f,'balcony-door',door,.87,stone)
  light(f,'below-balcony',door,1.25,.79,1.43,stone)
  balcony(f,door,landing,stone)
}

// Davis, W&W p26: a single hipped skirt across the two projections,
// lost on addition of the sun room. Cant angles and divisions estimated.
function doubleBay(f,stone,wall){
  for(const [id,x] of [['west',-2.325],['east',2.475]]){
    groundBay(f,{id:id+'-bay',x,width:4.26,frontWidth:2.37,projection:1.25,
      base:-.68,top:2.913,lights:2,aperture:.91,returnAperture:.78,
      y:1.59,height:2.34,surround:stone,trim:paint,plinth:wall,roomUse:'college',
      compose(bay){
        course(face(f,x,0),stone,bay.rail(.22),[[0,-.062],[.038,-.062],[.046,-.056],[.046,.04],[0,.064]])
        for(const [i,{plane}] of bay.facets.entries()){
          const half=i===1?.964:.39
          for(const k of [-1,1])jamb(plane,k*half,k,.42,2.76,stone)
        }
      }})
  }
  // Board under the shadow between the bays. Set the lead into the
  // last usable bed below the two sills, rather than covering their drip.
  const l=-4.455,r=4.605
  const skirt=projection(f,[[l,0],[l,1.28],[r,1.28],[r,0]])
  const roof={y:3.057,bed:2.932,out:.105,colour:bayDeck,lining:paint,
    ridge:[[l+1.28,3.486,0],[r-1.28,3.486,0]]}
  skirt.roof(roof)
  bayEaves(f,skirt,roof)
  for(let i=0;i<9;i++)f.box(.075,2.957,1.28*(i+.5)/9,r-l,.05,1.28/9-.003,paint)
  course(f,paint,skirt.rail(2.965),profile(.08,-.033).projection(.035).ovolo(.009,.009)
    .fillet(.018).projection(-.004).fillet(.004).projection(.004).fillet(.029).points)
  fallPipe(f,r+.154,3.039,groundLevel(f,r+.154),.142,.118)
}

export function gardenFront(p,villa,extension,{stone,wall,band}){
  // W&W pp25–26 (tennis photograph and Davis postcard) both look
  // towards the house from the garden. The surveyed levels on p32
  // distinguish the old floor lines from those of the 1894 addition.
  const v=villa.elevation('garden',placed(p,-6.4,5.9,0,0),{width:15.8,skin:true})
  drawingRoom(v,-5.05,stone,wall)
  // Three tall openings to the dining room. Two singles at service level.
  light(v,'dining',3.28,4.37,.86,2.66,stone,{pitch:1.08,use:'dining'})
  gardenDoor(v,'lawn-door',4.9,.86,stone)
  diningStair(v,4.9,landing,stone)
  for(const [i,u] of [2.74,4.90].entries())light(v,'service-'+i,u,1.25,.94,1.43,stone)
  // Codd's plan from the west: pair, two separate singles, pair.
  // Thin heads on the singles tuck up under the dormer gutter.
  light(v,'west-chamber',-5.05,8.34,.82,2.06,stone,{pitch:.98,head:.06,use:'chamber'})
  light(v,'dressing-room',.02,8.34,.82,2.06,stone,{head:.06,use:'chamber'})
  light(v,'east-chamber-single',2.44,8.34,.82,2.06,stone,{head:.06,use:'chamber'})
  light(v,'east-chamber',5.45,8.34,.82,2.06,stone,{pitch:.98,head:.06,use:'chamber'})
  leaf(v,-4.075,1,1.95,3)
  for(const u of [-.465,1.955])leaf(v,u,-1,.97)
  for(const k of [-1,1])leaf(v,5.45+k*.975,k,.975)
  fallPipe(v,1.18,9.41,groundLevel(v,1.18),.178,.122)
  for(const y of [2.52,6.64])v.course({y,height:.134,z:-.004,depth:.08,material:band})

  const link=extension.elevation('stair-link',placed(p,3.075,5.9,0,0),{width:3.15,top:11.78,skin:true})
  for(const [i,x] of [-.78,.78].entries()){
    light(link,'landing-'+i,x,5.22,.66,1.74,stone,{centre:0,use:'landing'})
    light(link,'upper-'+i,x,8.59,.66,1.44,stone,{centre:0,use:'landing'})
    light(link,'loft-'+i,x,11.05,.66,.89,stone,{centre:0,use:'loft'})
  }
  fallPipe(link,-.005,11.78,groundLevel(link,-.005),.178,.122)
  const twin=extension.elevation('garden',placed(p,9.475,5.9,0,0),{width:9.65,top:10.3,skin:true})
  for(const [id,x] of [['west',-2.325],['east',2.475]]){
    light(twin,id+'-lower',x,4.885,1.03,2.29,stone)
    light(twin,id+'-upper',x,8.325,1.03,2.15,stone)
  }
  doubleBay(twin,stone,wall)
  // P.32: six supports, with a longer pair beside the window. Return
  // the table on the wider gable only. Moulding and drip inferred.
  const support=stockSection('hughs-console',[[-.5,-.5],[-.15,-.5],[-.12,-.45],[-.12,-.37],
    [-.11,-.23],[-.05,-.1],[.045,0],[.17,.071],[.366,.102],[.405,.172],[.405,.24],
    [.5,.24],[.5,.47],[.46,.5],[-.5,.5]])(stone)
  for(const k of [-1,1])for(const offset of [.78,1.39,2.02]){
    const h=offset===.78?.346:.217
    twin.box(-2.325+k*offset,6.4-h/2,.072,.128,h,.276,support)
  }
  // Leave a clear chase at the east stop for the valley fall pipe.
  course(twin,reliefColour(stone),[[-4.54,6.4,-.016],[-4.54,6.4,.016],[-.195,6.4,.016],[-.195,6.4,-.016]],
    profile().projection(.176).ovolo(.036,.046).fillet(.019).projection(.031)
      .drip(.014,.007).projection(.027).fillet(.072).weather(.284,.038).points)
  for(const f of [link,twin])f.course({y:6.64,height:.115,z:-.004,depth:.08,material:band})
  twin.course({y:9.92,height:.115,z:-.004,depth:.08,material:band})
}
