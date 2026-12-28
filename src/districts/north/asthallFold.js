import {barnRange,leaves,truss,vent} from '../../architecture/barn.js'
import {material} from '../../architecture/materials.js'
import {face,groundLevel,run,sides,slate,gradedSill} from '../../architecture/range.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {leadRolls} from '../../architecture/roofs/leadwork.js'
import {mouldings} from '../../architecture/nearby.js'
import {retain} from '../../core/placement.js'
import {parcel} from '../../landscape/cover.js'

// OS SP2811, west of Worsham Lane opposite orchard 94. The dashed
// sides face both field and fold. Infer a roof on posts there, a
// through cart bay in the long eastern arm and a double shelter south
// of the court. The division across the latter is the solid OS line.
const site={period:1908,source:'OS 25-inch SP2811 opposite orchard 94',
  inferred:'Access, open sides, use of ranges, stone and slate coverings, timber sections and heights',
  roof:'#82796c'}
const oak=material('wood','#694c34'),post=material('wood','#795e41')
const wall=material('rubble','#bbab90'),stone=material('weatheredAshlar','#b19b7c')
const lead=material('lead','#706c66')

// The post shoes stay on one axis with the trusses. Follow the local
// grade only as far up as the plinth, leaving the plate level.
function upright(f,x,z,h,splay=sides){
  const sole=groundLevel(f,x,z)+.267
  f.box(x,sole-.53,z,.428,1.058,.428,stone)
  f.box(x,sole+.034,z,.346,.092,.346,stone)
  f.box(x,(sole+h)/2,z,.202,h-sole,.215,post)
  f.obstacle(x,z,.428,.428)
  for(const k of splay)f.beam(x,h-.849,z,x+k*.781,h-.143,z,.131,oak)
}

// The solid cell between the dashed front and the west barn. The
// west eaves are lower, so take the sheet down off the north wall
// independently of the open bays. A store door is inferred here.
function westCell(f,left,reach,low){
  const edge=-f.w/2+.036,w=left-edge,h=2.724
  const faceplate=f.elevation('fold-store',face(f,(left+edge)/2,reach),{
    skin:true,width:w,base:-1.18,top:low,wall})
  const sill=gradedSill(faceplate,-.277,1.158)
  faceplate.door({id:'store',x:-.277,sill,width:1.158,height:1.913,paint:oak.tint,trim:oak.tint,kind:'boarded'})
  faceplate.box(-.277,sill+2.02,.012,1.625,.208,.236,oak)
  f.block((left+edge)/2,reach/2,w,reach)
  f.box(left-.106,low/2-.593,reach/2,.212,low+1.186,reach-.131,wall)
  f.beam(left-.104,h-.106,.018,left-.104,low-.115,reach-.032,.172,oak)
  const cheek=mouldings(f,380)
  cheek(oak,[left-.019,low-.047,0],[left-.019,h-.047,0],[left-.019,low-.047,reach])
  const roof=roofPlanes(f,{faces:[[[edge-.017,h,-.013],[left+.061,h,-.013],
    [left+.061,low,reach+.138],[edge-.017,low,reach+.138]]],colour:lead,thickness:.101})
  leadRolls(f,roof)
  f.box((edge+left)/2,h+.044,.019,w,.149,.131,lead)
  for(const x of [edge,left])f.beam(x,h+.04,.022,x,low+.041,reach+.139,.089,lead)
}

function barn(){
  const f=run(-22228.21,-4608.86,-22199.27,-4609.99),d=7.34,h=4.46,r=2.47
  const width=3.63,head=3.644
  const {front}=barnRange(f,'asthall/fold/north',d,h,r,[[0,width,head]],{...site,rear:false})
  leaves(front,0,width,head,true)
  const frames=[-10.564,-6.32,-2.086,2.086,6.141,10.131]
  for(const x of frames){
    upright(f,x,.154-d,h)
    truss(f,x,d,h,r)
    f.box(x,h-.418,-.123,.268,.477,.312,stone)
  }
  for(const k of sides){
    for(const y of [1.886,3.399])for(const t of [.192,.807]){
      if(k<0&&t>.8&&y<2.8)continue
      vent(front,k*f.w*t/2,y,'slit-'+k*t+'-'+y)
    }
    vent(front,k*7.899,2.417)
    for(const v of [.166,.333])f.box(0,h+r*(1-2*v)-.193,d*(k*v-.5),f.w-.28,.207,.176,oak)
  }
  f.box(0,h+r-.18,-d/2,f.w-.23,.236,.212,oak)
  const left=-10.683,right=10.139,reach=4.71,top=4.227,low=2.357,x=(left+right)/2
  westCell(front,left,reach,low)
  const timber=retain(front,'fold-shelter',380)
  // Leave a continuous cart opening from the gate (3.064 m high)
  // to the folded leaves. Infer a shallower sheeted lift under the
  // same ledger, with boarded cheeks returning the two lower pitches.
  const lift=3.519,half=frames[3]
  for(const [a,b,y] of [[left,-half,low],[-half,half,lift],[half,right,low]]){
    const roof=roofPlanes(front,{colour:y===lift?lead:slate,thickness:.109,
      faces:[[[a,top,-.023],[b,top,-.023],[b,y,reach],[a,y,reach]]]})
    if(y===lift)leadRolls(front,roof)
    timber.box((a+b)/2,y-.114,reach-.192,b-a,.174,.222,oak)
    timber.box((a+b)/2,(top+y)/2-.206,reach/2,b-a,.152,.144,oak)
  }
  for(const k of sides){
    const u=k*half
    timber.beam(u,top-.175,.014,u,lift-.116,reach-.105,.174,oak)
    timber.beam(u,lift-.616,reach-.191,u-k*.474,lift-.141,reach-.191,.128,oak)
    timber.beam(u,top+.011,-.003,u,low+.011,reach,.118,lead)
    const cheek=mouldings(front,380)
    for(const side of sides){
      const a=u+side*.046
      cheek(oak,[a,top-.075,0],[a,low-.069,reach],[a,lift-.069,reach])
    }
    timber.box(u,(lift+low)/2-.117,reach-.051,.104,lift-low,.146,oak)
  }
  const widthShed=right-left
  f.footprint(x,reach/2,widthShed,reach)
  timber.box(x,top+.042,.026,widthShed,.163,.122,lead)
  timber.box(x,top-.156,.071,widthShed,.196,.18,oak)
  for(const [i,u] of frames.entries()){
    const a=Math.max(left+.198,Math.min(right-.206,u))
    const cart=Math.abs(a)===half
    upright(f,a,reach-.192,cart?lift:low,cart?[]:i===0?[1]:i===frames.length-1?[-1]:sides)
    if(cart)timber.beam(a,low-.742,reach-.192,a+Math.sign(a)*.711,low-.116,reach-.192,.128,oak)
    timber.beam(a,top-.175,.014,a,low-.116,reach-.105,.174,oak)
    timber.beam(a,low-.621,reach-.197,a,low+.206,reach-.975,.114,oak)
  }
}

function court(){
  const east=run(-22203.57,-4609.641,-22202.882,-4592.713),d=4.353
  const gate=[3.161,3.691,3.064]
  const {front,back}=barnRange(east,'asthall/fold/east',d,3.475,1.874,[gate],
    {...site,rear:[[-gate[0],gate[1],gate[2]]],ends:[1]})
  for(const x of [-6.51,-3.097,-.36,6.69])vent(back,-x,2.094)
  for(const x of [-5.533,-.321,6.544]){
    const sill=gradedSill(front,x,1.161)
    front.door({id:'stall-'+x,x,width:1.161,sill,height:2.041,paint:oak,kind:'boarded'})
    front.box(x,sill+2.152,.02,1.623,.22,.259,oak)
  }
  for(const x of [-4.326,1.008,5.31])truss(east,x,d,3.475,1.874)
  for(const k of sides)east.box(0,4.211,(k*.25-.5)*d,east.w,.147,.168,oak)
  const south=run(-22202.882,-4592.713,-22215.45,-4592.412)
  const roof=8.517,eaves=2.482,rise=2.41
  barnRange(south,'asthall/fold/south',roof,eaves,rise,[],{...site,open:true,rear:false})
  south.box(0,1.075,-roof/2,south.w,6.41,.411,wall)
  south.obstacle(0,-roof/2,south.w,.411)
  for(const k of sides){
    const plane=face(south,0,k>0?0:-roof,k>0?0:Math.PI)
    for(const x of [-1.964,1.964]){
      upright(plane,x,-.16,eaves)
      plane.beam(x,eaves-.031,-.122,x,eaves+rise-.238,-roof/2,.182,oak)
      plane.beam(x,eaves-.638,-.143,x,eaves+.499,-1.221,.121,oak)
    }
    plane.box(0,eaves+rise/2-.193,-roof/4,south.w-.209,.186,.174,oak)
  }
}

export function asthallFold(){
  parcel([[-22232.9,-4608.4],[-22228,-4608.8],[-22228.45,-4616.2],[-22199.3,-4617.4],
    [-22198.25,-4592.6],[-22203.18,-4592.4],[-22203.4,-4584],[-22215.66,-4583.8],
    [-22215.86,-4592.4],[-22227.5,-4592.1],[-22227.63,-4597.4],[-22232.34,-4597.5]],
    {colour:'#998362',height:0,priority:19})
  barn()
  court()
  const f=run(-22227.645,-4597.551,-22228.207,-4608.84),d=4.349,h=2.961,r=1.825
  const {front,back}=barnRange(f,'asthall/fold/west',d,h,r,[[-1.567,2.769,2.533]],site)
  leaves(front,-1.567,2.769,2.533,false)
  for(const x of [-3.209,.181,3.309]){
    vent(back,x,1.792)
    truss(f,x,d,h,r)
  }
  for(const k of sides)f.box(0,h+r*.5-.184,(k*.25-.5)*d,f.w-.21,.172,.17,oak)
}
