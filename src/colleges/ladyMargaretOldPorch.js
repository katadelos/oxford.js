import {retain} from '../core/placement.js'
import {costs} from '../core/inspection.js'
import {face,groundLevel,pi,sides} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {course} from '../architecture/geometry/moulding.js'
import {loft,revolve,sweep} from '../architecture/geometry/surfaces.js'
import {carving,blade} from '../architecture/ornament/relief.js'
import {glassFaces} from '../architecture/masonry/deepOpening.js'
import {archPath,section} from '../architecture/profiles.js'
import {doorcase} from '../architecture/doorcase.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'

// LMH Brown Book 2019, 1879 group on cover. The little shaft stands
// on a square cheek stone with the first broad roll carried right out
// to its edge. Plate on p.46 for the stair, pointed head and centre bar.
// Keep the paired leaves. The original pattern and colour are uncertain.
const stone=material('ashlar','#d7c39e'),dress=reliefColour(stone)
const slate=material('slate','#56606a'),lead=reliefColour('#777980','lead')
const landing=.91,going=.254,sill=1.344,spring=3.125,shaft=1.077
export const end=landing+7*going,porchWidth=2.57,doorAxis=-1.22

// Two tall fields under the transom and two shorter pairs below.
// Allow the meeting stile to close onto the passive leaf, carrying
// just one latch. Field sections and furniture are chosen.
function leaves(g,r,leaf,paint){
  const colour=reliefColour(paint),brass=material('brass','#ba9258')
  const rails=[[.128,.464],[.55,.872],[1.018,leaf-.104]]
  for(const k of sides){
    const centre=k*r/2
    g.box(centre,sill+leaf/2,-.088,r-.007,leaf-.009,.049,paint)
    for(const j of sides)g.box(centre+j*(r/2-.048),sill+leaf/2,-.043,.089,leaf-.009,.042,paint)
    let foot=.005
    for(const [bottom,top] of rails){
      g.box(centre,sill+(foot+bottom)/2,-.043,r-.185,bottom-foot,.042,paint)
      const outline=(d,z)=>{
        const a=r/2-.0925-d,l=centre-a,h=centre+a,b=sill+bottom+d,t=sill+top-d
        return [[l,b,z],[l,t,z],[h,t,z],[h,b,z]]
      }
      loft(g,colour,[[0,-.022],[.004,-.017],[.006,-.011],[.012,-.008],[.017,-.01],
        [.023,-.018],[.026,-.018],[.03,-.022],[.03,-.033],[.035,-.04],
        [.037,-.054],[.046,-.054],[.076,-.031],[.081,-.031],[.085,-.036]]
        .map(([d,z])=>outline(d,z)),{smooth:false})
      g.box(centre,sill+(bottom+top)/2,-.05,r-.349,top-bottom-.163,.028,paint)
      foot=top
    }
    g.box(centre,sill+(foot+leaf-.004)/2,-.043,r-.185,leaf-.004-foot,.042,paint)
    course(g,colour,[[centre-r/2+.019,sill,0],[centre+r/2-.019,sill,0]],
      [[-.023,.021],[.016,.021],[.022,.015],[.031,.015],[.036,.021],[.036,.053],
        [.03,.06],[-.023,.084]])
  }
  const u=.061,y=sill+.938
  g.box(.008,sill+leaf/2,-.015,.031,leaf-.014,.016,paint)
  g.cyl(u,y,-.014,.043,.043,.018,brass,24,0,pi/2)
  g.cyl(u,y,.021,.017,.022,.052,brass,16,0,pi/2)
  g.ball(u,y,.062,.035,.035,.028,brass)
  for(const k of sides)g.cyl(u,y+k*.032,-.004,.004,.004,.004,brass,8,0,pi/2)
}

function doorway(f,x){
  const g=retain(face(f,x,0),'entrance')
  const trim='#554336',wood=reliefColour(trim,'paint')
  const leaf=1.883,transom=sill+leaf+leaf*.093/2.4,r=.645,rise=.772
  const paint=material('paint','#37443c'),height=transom+rise-sill,y=sill+height/2
  f.part('entrance',{kind:'entrance',x,y,z:-.052,width:2*r,height,sill,paint,trim,
    leaf:'panelled',leafHeight:leaf,paired:true,fanlight:'pointed',fanHeight:height-leaf,
    depth:f.cut(x,y,2*r,height)})
  doorcase(costs?costs.part(f,'entrance'):f,{x,z:-.052,width:2*r,height:leaf,sill,trim})
  leaves(g,r,leaf,paint)
  const draw=mouldings(g),trace=stoneTrace(draw)
  const arc=archPath(0,transom,r,rise,true,20)
  for(const k of sides){
    const path=k===1?arc.slice(20):arc.slice(0,21).reverse()
    trace.plane(dress,0,[[k*r,transom+rise],...path])
  }
  section(arc,[[0,-.083],[0,.015],[.012,.031],[.021,.031],[.024,.026],
    [.034,.026],[.038,.031],[.064,.031],[.071,.025],[.071,-.006]],(...q)=>draw(wood,...q))
  section(arc,[[-.043,-.062],[-.033,-.039],[-.023,-.033],[-.023,-.019],
    [-.018,-.015],[-.012,-.015],[0,-.03]],(...q)=>draw(wood,...q))
  stoneTrace(glassFaces(g,380)).plane(reliefColour('#627e89'),-.061,arc)
  section([[0,transom],[0,transom+rise]],[
    [-.031,-.062],[-.023,-.043],[-.023,-.014],[-.019,-.009],
    [.019,-.009],[.023,-.014],[.023,-.043],[.031,-.062]
  ],(...q)=>draw(wood,...q))
  // Return the dressed inner lining to the timber case.
  const inner=archPath(0,transom,r+.072,rise+.084,true,20)
  section([[-r-.072,sill],...inner,[r+.072,sill]],[
    [0,0],[0,.03],[.012,.056],[.046,.056],[.053,.049],[.053,.046],
    [.067,.046],[.083,.057],[.109,.057],[.117,.046],[.117,0]
  ],(...q)=>draw(dress,...q))
}

// Eight risers. The tread and its nosing share a bed, with a throat
// cut 6 mm into the underside. The first visible tread varies with the
// gravel. The landing stays level with the threshold.
function stair(g){
  const low=groundLevel(g,0,end),rise=(sill-low)/8,base=low-.39
  const tread=[[-.016,-.084],[.008,-.084],[.012,-.078],[.019,-.078],
    [.022,-.084],[.028,-.084],[.033,-.078],[.033,-.021],[.031,-.014],
    [.026,-.009],[.019,-.006],[-.016,0]]
  for(let i=0;i<8;i++){
    const y=sill-i*rise,z=i===7?end-.033:landing+i*going
    const back=i?landing+(i-1)*going:0
    g.box(0,(y+base-.084)/2,(z+back)/2,1.905,y-.084-base,z-back,stone)
    const section=[[back-z,-.084],...tread,[back-z,0]]
    course(g,dress,[[-.954,y,z],[.954,y,z]],section)
  }
  g.block(0,end/2,porchWidth,end)
  for(const k of sides){
    const x=k*shaft
    // The pier behind the shaft takes the inner end of the soffit.
    // The foot of the sloping coping dies on a square terminal.
    const seat=1.936,nose=1.072,foot=end-.24,toe=low+.61
    g.box(x,(base+seat)/2,nose/2,.362,seat-base,nose,stone)
    g.box(x,(spring+seat)/2,.184,.366,spring-seat,.368,stone)
    g.box(x,(toe+base)/2,(foot+end)/2,.354,toe-base,end-foot,stone)
    const side=[[nose,base],[nose,seat],[foot,toe],[foot,base]]
    loft(g,dress,[-.156,.156].map(dx=>side.map(([z,y])=>[x+dx,y,z])),
      {caps:true,smooth:false})
    // One profile through the two mitres. The small ovolo below
    // the weathering continues along the rake without a box end.
    sweep(g,dress,[[x,seat,0],[x,seat,nose],[x,toe,foot],[x,toe,end]],[
      [-.177,-.024],[-.184,-.017],[-.184,.009],[-.19,.016],[-.196,.018],
      [-.202,.025],[-.203,.04],[-.193,.055],[-.193,.062],[-.204,.062],
      [-.204,.096],[-.194,.107],[.194,.107],[.204,.096],[.204,.062],
      [.193,.062],[.193,.055],[.203,.04],[.202,.025],[.196,.018],
      [.19,.016],[.184,.009],[.184,-.017],[.177,-.024]
    ].map(([u,v])=>[v,u]),{up:[1,0,0],closed:true,caps:true})
  }
}

// Short engaged shafts, carved capitals (HE 1046698). The undercut
// leaves are a reading of the lobed silhouette in POX0423112. Their
// precise carving, the necking and the abacus section are inferred.
function column(g,x){
  const z=.598
  revolve(g,dress,[
    [2.043,.191],[2.06,.191],[2.067,.183],[2.067,.165],
    [2.074,.164],[2.08,.178],[2.093,.185],[2.104,.185],[2.117,.18],
    [2.13,.168],[2.134,.151],[2.14,.147],[2.149,.147],[2.154,.153],
    [2.164,.155],[2.174,.15],[2.178,.135],[2.863,.134],
    [2.868,.139],[2.868,.151],[2.877,.158],[2.888,.158],[2.897,.148],
    [2.901,.14],[2.927,.142],[2.983,.163],[3.017,.19],[3.029,.19]
  ],{x,z,tolerance:.0007,creases:[1,3,4,10,12,16,17,19,23,26]})
  for(let i=0;i<10;i++){
    const a=i*pi/5
    const cut=carving(face(g,x,z,a),{y:2.899,z:.145,size:.135,colour:stone})
    blade(cut,{width:.68,curl:.49,lobes:2})
  }
  const abacus=[[.179,0],[.184,.008],[.184,.021],[.201,.021],[.212,.031],[.212,.04],
    [.209,.044],[.209,.052],[.218,.052],[.218,.089],[.211,.096]]
  loft(g,dress,abacus.map(([r,h])=>[[-r,-r],[-r,r],[r,r],[r,-r]]
    .map(([u,v])=>[x+u,3.029+h,z+v])),{caps:true,smooth:false})
}

export function porch(f,x){
  const g=retain(face(f,x,0),'porch')
  f.part('porch',{kind:'portal',x,y:2.59,width:porchWidth,height:5.18,projection:end})
  stair(g)
  doorway(f,x)
  for(const k of sides)column(g,k*shaft)
  const arch=archPath(0,spring,.862,1.121,true,22),front=.768,rake=1.306,h=2.027
  // A continuous stone intrados bears across the abaci. Return the
  // roll under itself at the spring and leave the soffit clear of
  // the slender pointed fanlight behind.
  const outline=[[-rake,spring],[0,spring+h],[rake,spring],...arch.slice().reverse()]
  loft(g,dress,[.004,front].map(z=>outline.map(([u,y])=>[u,y,z])),{caps:true,smooth:false})
  const draw=mouldings(g)
  section(arch,[[0,.006],[0,.766],[.013,.782],[.03,.788],[.037,.795],
    [.042,.812],[.053,.826],[.067,.832],[.079,.832],[.094,.823],[.105,.812],
    [.108,.798],[.108,.788],[.116,.784],[.123,.784],[.128,.798],[.143,.798],
    [.149,.793],[.149,.771],[.168,.763]],(...q)=>draw(dress,...q))
  const ridge=spring+h
  section([[-rake,spring],[0,ridge],[rake,spring]],[[-.082,.754],[-.082,.797],
    [-.07,.807],[-.064,.811],[-.056,.827],[-.037,.837],[-.018,.837],[0,.818],[0,.751]],
    (...q)=>draw(dress,...q))
  const span=rake+.07,rise=span*h/rake
  roofPlanes(g,{wings:[{z:.428,width:.856,depth:2*span,y:ridge+.084-rise,rise,yaw:pi/2}],
    thickness:.083,colour:slate})
  // The cover flashing follows both pitches. Fold the lower edge
  // out over the slates and turn the top back into a bed joint.
  sweep(g,lead,[[-span,ridge+.084-rise,0],[0,ridge+.084,0],[span,ridge+.084-rise,0]],
    [[.006,.126],[-.007,.126],[-.016,.031],[-.083,.031],[-.091,.021],
      [-.094,-.01],[-.08,-.01],[-.08,.017],[.006,.017]],
    {up:[0,0,1],closed:true,caps:true})
}
