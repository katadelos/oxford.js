import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {crossGable} from '../../architecture/gable.js'
import {bed,gravel} from '../../landscape/cover.js'
import {facingDepth} from '../../core/facade.js'
import {retain} from '../../core/placement.js'
import {face,stack,gradedSill,groundLevel,brickHead,trim,iron,oak,slate,sides,pi} from '../../architecture/range.js'

const tile='#864638',red='#9c513a',green='#304c40',wine='#622f29',blue='#354759'
const white=material('render','#e4dcc9')

// February 1914. OS 25-inch SP 507 089. The three red-brick plots
// south of the gap read as one range: canted, square, canted. Only
// the middle one breaks the eaves. North of it the light timbered
// gables start over dressed stone. Street View (-194.05,-2500.63),
// March 2026, looking west and along both returns. Disregard new
// glazing, fascias and tenants. Conversion dates, colours, case widths
// and the continuation beyond the first timbered group are inferred.
//
// Ordinary stock for the converted front rooms. POX0106825 and
// POX0070115 give local precedents for dressed cases and deep blinds,
// not a trade directory for this row. Keep the fascias unassigned.
// Entry, upper work, paint, stock, shelves, spacing, blind. South first.
const cases=[
  [[1,'sash',green,'parcels',1,.76],[-1,'sash',green,'paper',2,.54]],
  [[1,'cant',blue,'china',2,.61],[-1,'tile',blue,'tea',3,.457,true]],
  [[1,'cant',green,'cloth',2,.63]],
  [[-1,'timber',wine,'stationer',2,.589],[1,'timber',wine,'parcels',1,.701]],
  [[-1,'timber',oak,'bread',1,.504]],
  [[1,'cant',green,'jars',2,.432,true],[-1,'cant',green,'china',1,.585]],
  [[0,'tile',blue,'parcels',2,.74]],
  [[1,'sash',oak,'tea',2,.465],[-1,'sash',oak,'wool',1,.633]],
  [[0,'timber',green,'paper',2,.547],[0,'timber',green,'bread',1,.552]]
]

export function rain(f,h,stops){
  const r=retain(f,'eaves-drain')
  r.cyl(0,h-.1,.163,.076,.076,f.w,iron,8,pi/2)
  for(const x of stops){
    const toe=groundLevel(f,x,.2)+.13
    r.cyl(x,(h+toe-.25)/2,.098,.05,.05,h-toe-.25,iron,8)
    r.cyl(x,h-.176,.119,.103,.056,.235,iron,8)
    r.beam(x,toe,.098,x,toe-.096,.256,.09,iron)
    for(let y=toe+.46;y<h-.45;y+=1.84)f.cyl(x,y,.098,.066,.066,.052,iron,8)
  }
}

// The door is behind the old wall line. Leave the full case opening
// through the brick facing, including the splayed returns to the leaf.
export function shopCase(f,id,x,w,recess,spec){
  bed(f,x,.8,w,1.69,gravel)
  f.aperture({x,width:w,base:-.31,top:3.51,part:id})
  const casework=f.elevation(id,face(f,x,-recess),{width:w,base:-.31,top:3.73})
  casework.shop({id:'case',width:w,...spec})
  return casework
}

// Inferred use of the converted houses' front rooms. Keep some as
// living quarters, others for the shop books and dry storage.
const upstairs={china:'sitting',tea:'accounts',cloth:'chamber',stationer:'sitting',
  parcels:'store',bread:'kitchen',jars:'chamber',paper:'accounts'}
function oriel(f,id,x,w,h,d,r,type,trade){
  if(type==='sash'){
    f.opening({id,x,y:h-1.41,width:1.32,height:1.47,kind:'sash',lights:2,rows:2})
    brickHead(f,x,h-.675,1.32)
    return
  }
  const cant=type==='cant',timber=type==='timber',width=Math.min(w*.68,3.65)
  const top=h-.245,projection=cant?.67:.73
  f.bay({id,x,width,frontWidth:cant?width-1.14:width,projection,base:3.742,top,roomUse:upstairs[trade],
    y:(top+3.99)/2,height:top-3.99,joinery:timber?'sash':'casement',
    lights:cant?2:3,rows:2,bars:1,returnLights:1,brackets:false,
    surround:timber?'#b8976d':'#e0d7c4',courses:[top]})
  if(cant)return
  const span=width+.27,height=Math.min(r*.82,span*.55)
  const g=crossGable(f,id+'-gable',{x,width:span,eaves:h-.1,rise:height,
    depth:d*height/(2*r)+.96,z:projection+.055,wall:timber?white:material('brick',red),
    cover:tile,coping:timber?oak:trim,base:top})
  g.box(0,h-.16,.028,span,.145,.18,timber?oak:trim)
  if(timber){
    for(const k of sides){
      g.box(k*span/4,h+height*.25-.1,.033,.098,height*.5,.106,oak)
      g.beam(k*span*.37,h+.036,.035,0,h+height*.61,.035,.097,oak)
    }
    g.box(0,h+height*.5-.1,.047,.133,height,.138,oak)
    g.box(0,h+height*.54-.1,.039,span*.47,.101,.112,oak)
  }else for(const k of sides)
    g.beam(k*span*.39,h+.03,.054,0,h+height-.26,.054,.073,trim)
}

export function backRooms(model,rear,id,x,width,depth,h,wall,hand){
  const wing=face(rear,x,depth)
  wing.w=width
  // The inner face abuts the original back wall. Only the outward
  // face and the exposed flank need lights.
  const cover=slate,room=depth-facingDepth,base=-1.42
  wing.block(0,-depth/2,width,depth)
  wing.box(-hand*facingDepth/2,(h+base)/2,-depth+room/2,width-facingDepth,h-base,room,wall)
  const end=model.elevation(id,wing,{width,wall,base,top:h,skin:true})
  const flank=face(wing,hand*width/2,-depth+room/2,hand*pi/2)
  const side=end.elevation('court',flank,{width:room,wall,base,top:h,skin:true})
  side.opening({id:'sink',x:0,y:1.632,width:Math.min(room*.55,1.273),height:1.178,
    kind:'casement',lights:2,rows:3})
  if(depth>3.75&&h>4.9)side.opening({id:'stair',x:-hand*room*.214,y:h-1.208,
    width:.861,height:1.276,kind:'sash',lights:1,rows:2})
  const sill=gradedSill(end,0,.85)
  end.door({id:'yard',x:0,width:.85,height:2.04,sill,paint:green,kind:'boarded'})
  if(h>4.3)end.opening({id:'chamber',x:0,y:h-1.19,width:1.06,height:1.29,kind:'sash',lights:2,rows:2})
  const rise=Math.min(1.28,width*.31)
  for(const k of sides){
    wing.box(k*width/4,h+rise/2,-depth/2,Math.hypot(width/2,rise)+.12,.105,depth+.22,cover,0,-k*Math.atan2(2*rise,width))
    wing.box(k*width/2,h-.048,-depth/2,.126,.124,depth+.09,iron)
  }
  wing.gable(0,h,-.092,.184,rise,width,wall,pi/2)
  wing.box(0,h+rise,-depth/2,.143,.143,depth+.21,cover)
}

export function banburyShops(rows){
  for(const [index,[a,b,A,B,d,n,h,c,,extension]] of rows.entries()){
    const wall=material('brick',c),rise=Math.min(d*.39,3.77)
    const {front:f,rear,model}=streetRange({id:'summertown/banbury/shops-'+(index+1),
      from:[a,b],to:[A,B],depth:d,eaves:h,frontDepth:.48,wall,roof:{rise,cover:tile},
      period:'February 1914',source:'OS SP 507 089, west elevation and return March 2026',
      inferred:'Conversion dates, upper lights beyond the timbered gables and displays'})
    const w=f.w/n
    for(const [i,[entry,type,tint,trade,shelves,spacing,awning]] of cases[index].entries()){
      const x=w*(i+.5-n/2),id='plot-'+(i+1)
      shopCase(f,id,x,w-.071,.285,{entry,tint,awning,return:type==='sash'?'square':'splay',
        lights:entry?3:1,trade,shelves,spacing})
      oriel(f,id+'-upper',x,w,h,d,rise,type,trade)
      const y=h-1.47
      rear.opening({id:id+'-landing',x:-x-entry*w*.245,y,width:1.12,height:1.48,kind:'sash',lights:2,rows:2})
      const hand=entry||1
      rear.opening({id:id+'-workroom',x:-x-hand*w*.262,y:1.57,width:1.31,height:1.54,kind:'sash',lights:2,rows:4})
      backRooms(model,rear,id+'-store',-x+hand*w*.191,w*.547,extension,h-2.84,wall,-hand)
    }
    stack(f,n===1?-w*.285:0,h+rise-.32,-d/2,n===1?2:4,red)
    rain(f,h,[-f.w/2+.105])
    rain(rear,h,[f.w/2-.12])
  }
}
