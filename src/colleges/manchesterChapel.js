import {manchesterFrame} from './manchesterFrame.js'
import {flashing,gutter} from '../architecture/roofs/rainwater.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {laidEaves,pitchSection,ridgeCap} from '../architecture/roofs/cover.js'
import {eavesGutter,fallPipe,pipeShoe,pipeSocket} from '../architecture/roofs/eavesIron.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {loft,revolve,sweep} from '../architecture/geometry/surfaces.js'
import {building} from '../architecture/building.js'
import {face,pi,pitch,sides} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {gableFace} from '../architecture/gable.js'
import {gothicOrder} from '../architecture/gothic/orders.js'
import {historicDoor} from '../architecture/craft/historicDoor.js'
import {greatWindow,pair,choir} from './manchesterChapelWindows.js'
import {facingDepth} from '../core/facade.js'
import {retain} from '../core/placement.js'

// Manchester College, 1901. HMC 'Shock of the New': the court plate
// before the glass, the street plate before the garden railings and
// Chapel Interior 1894. The court resolves the lower flights of the
// buttresses and plain parapet. Only on the garden side do the gabled
// spurs break above it. Harris-47 confirms the corner has two faces.
const source='HE 1046676, HMC Shock of the New (tate_quad_1890s, hmc_1890s, chapel_interior_1894), Design & History (chapel section and glazing dates), Commons Harris-47, Harris Manchester south, Harris Manchester College from Mansfield Road, Chapel Interior 1 & 2 (Diliff), Stained Glass 1–6 (April 2022)'
const wall=material('ashlar','#d1bb95'),dress=material('ashlar','#decaab'),edge=material('ashlar','#ae987a')
const base=-1.4,roof=material('slate','#56545a'),lead=material('lead','#71736f')
const dark=material('iron','#41413c')
const roll=profile(-.021,-.061).projection(.059).ovolo(.016,.017)
  .fillet(.005).projection(.011).fillet(.033).weather(.064,.034).points
const string=profile(-.024,-.097).projection(.074).astragal(.012)
  .fillet(.005).projection(.021).drip(.014,.007).line(.006,.005).fillet(.038)
  .line(-.004,.004).weather(.094,.078).points
const cornice=profile(-.017,-.181).projection(.073).astragal(.017)
  .projection(.007).fillet(.006).cavetto(.083,.059).projection(.013)
  .drip(.019,.012).line(.008,.006).fillet(.045).weather(.178,.041).points

// The two end planes own the triangular infill. Return the roof into
// the parapet where the court photograph shows a hidden eave. Keep
// the organ chamber's lower, unguarded eave with its own gutter.
function range(p,id,width,depth,eaves,rise,inferred){
  const model=building(p,{id:'manchester/'+id,width,depth,eaves,base,wall,period:1901,source,inferred})
  p.block(0,-depth/2,width,depth)
  const a=face(p,0,-depth/2,pi/2),chapel=id==='chapel'
  if(chapel)pitch(a,0,eaves-.755,0,depth-.23,width-.99,rise+.755,roof,wall,[])
  else{
    // Stop the north slates over the lead channel. Both slopes still
    // meet the centred gable and the south slates clear the cornice.
    const {fall,thickness,reach}=pitchSection(width,rise)
    const peak=eaves+rise+thickness/2,r=depth/2-.055
    const faces=[]
    for(const z of [width/2-.212,-width/2-reach]){
      const y=peak-fall*Math.abs(z)
      const a0=[-r,y,z],a1=[r,y,z]
      faces.push([a0,a1,[r,peak,0],[-r,peak,0]])
      if(z>0)laidEaves(a,a0,a1,fall,roof)
      else laidEaves(a,a1,a0,fall,roof)
    }
    roofPlanes(a,{faces,colour:roof,thickness,seams:false})
    ridgeCap(a,0,peak,0,depth-.06,fall,roof)
  }
  const end=(name,g)=>model.elevation(name,gableFace(g,{base,width,eaves,rise,wall}),{top:eaves+rise})
  const side=(name,k)=>model.elevation(name,face(a,0,k*width/2,k>0?0:pi),{skin:true,width:depth-2*facingDepth})
  const front=end('east',face(p,0,0)),back=end('west',face(p,0,-depth,pi))
  for(const f of [front,back]){
    f.part('coping',{kind:'coping',x:0,y:eaves+rise/2,width,height:rise+.26})
    // Square drip under the weathered coping. The verge has a deep
    // back lip for the stepped chase following the steeper slate pitch.
    const r=width/2
    sweep(f,reliefColour(edge),[[-r,eaves,0],[0,eaves+rise,0],[r,eaves,0]],
      [[.062,-.26],[-.087,-.26],[-.145,-.167],[-.154,-.077],[-.152,.073],
        [-.139,.082],[-.04,.082],[-.034,.064],[-.026,.064],[-.024,.082],[.021,.082],[.062,.016]],
      {up:[0,0,1],closed:true,caps:true,range:1450})
    if(chapel){
      const back=face(f,0,-facingDepth,pi)
      flashing(back,{path:[[-4.86,10.096,0],[0,16.68,0],[4.86,10.096,0]],step:.29,width:.119})
    }
  }
  return {front,back,north:side('north',1),south:side('south',-1)}
}

// Following one spur up from the ground: a deep rectangular foot,
// steep setback below the springing string, and a second, shallower
// shoulder, or a gablet on the exposed corners and garden piers.
function gablet(f,x,y,w,h,d){
  const a=w/2
  f.gable(x,y,(d-.08)/2,d+.08,h,w,dress,pi/2)
  sweep(f,edge,[[x-a,y,d],[x,y+h,d],[x+a,y,d]],
    [[0,-d-.08],[-.051,-d-.08],[-.051,.046],[-.044,.052],[-.012,.052],
      [-.008,.045],[-.004,.045],[0,.052],[.018,.052],[.018,.008],[0,.003]],
    {closed:true,caps:true,up:[0,0,1]})
  f.cyl(x,y+h+.061,d/2-.014,.054,.054,d+.169,edge,16,0,pi/2)
}

function pier(order,f,axes,projection,form){
  const upper=.54*projection
  for(const [index,x] of axes.entries()){
    const high=form!=='court'||index===axes.length-1
    const top=high?10.14:9.49
    f.part('buttress-'+index,{kind:'pier',x,width:.747,height:top-base,y:(top+base)/2,projection})
    f.obstacle(x,projection/2,.747,projection)
    order.repeat(f,x,0,0,['chapel-spur',high,projection],g=>{
      const bed=(y,w,d)=>[[-w,y,-.045],[-w,y,d-.012],[.012-w,y,d],
        [w-.012,y,d],[w,y,d-.012],[w,y,-.045]]
      const foot=bed(base,.3735,projection)
      const blocks=[foot,bed(2.776,.3735,projection),bed(2.841,.3425,.952*projection),
        bed(5.478,.3425,.952*projection)]
      // Four stones on the slope. Relieve the bottom of each bed by
      // 5 mm and leave the top edge sharp against the shadow line.
      for(let i=0;i<4;i++){
        const y=5.478+i*.233,d=(.952-i*.0765)*projection,w=.3425-i*.00775
        blocks.push(bed(y+.005,w,d-.005),bed(y+.233,w-.00775,d-.0765*projection))
      }
      blocks.push(bed(6.957,.3115,.646*projection),bed(7.024,.292,upper))
      if(high)blocks.push(bed(9.4,.292,upper),bed(top,.282,upper))
      else blocks.push(bed(8.181,.292,upper),bed(9.227,.282,.094),bed(top,.282,.094))
      loft(g,wall,blocks,{smooth:false,caps:true,range:1450})
    })
    const wrap=(y,w,d,cut)=>course(f,edge,[[x-w,y,0],[x-w,y,d],[x+w,y,d],[x+w,y,0]],cut)
    wrap(.619,.3735,projection,roll)
    wrap(2.781,.3735,projection,string)
    wrap(5.451,.3425,.952*projection,roll)
    wrap(6.975,.3115,.646*projection,string)
    if(!high)continue
    wrap(9.40,.292,upper,string)
    gablet(f,x,10.14,.564,.734,upper)
    if(form==='garden'){
      // The street plate shows another row of steeper gables on the
      // parapet behind the little terminals on the projecting faces.
      f.box(x,10.84,-.039,.553,1.294,.308,wall)
      gablet(f,x,11.483,.553,.767,.123)
      const tipZ=upper+.028
      revolve(f,dress,[[10.88,.033],[10.976,.049],[10.991,.073],[11.043,.073],
        [11.069,.036],[11.158,.045],[11.211,.008]],{x,z:tipZ,steps:8,faceted:true,caps:true})
    }
  }
}

// The long iron drops stand just clear of the string. Model the short
// lead outlet through the parapet and the eared joints down to the shoe.
// Hopper and outlet section, exact joints and the concealed gutter chosen.
function rainHead(f,x){
  const g=retain(f,'chapel-rainwater'),z=.167
  const ring=(y,r,d)=>[[x-r,y,z-d],[x+r,y,z-d],[x+r,y,z+d],[x-r,y,z+d]]
  const lip=9.71
  loft(g,dark,[ring(9.39,.049,.049),ring(9.439,.067,.067),ring(9.58,.139,.133),
    ring(lip-.043,.139,.133),ring(lip-.038,.151,.145),ring(lip,.151,.145),
    ring(lip,.136,.13),ring(9.60,.129,.121),ring(9.44,.042,.042)],{smooth:false})
  course(g,lead,[[x-.065,9.774,-.072],[x-.065,9.774,.21],[x+.065,9.774,.21],[x+.065,9.774,-.072]],
    [[-.008,-.048],[.006,-.048],[.006,.044],[-.008,.044]])
  g.box(x,9.728,.066,.129,.009,.257,lead)
  g.cyl(x,4.789,z,.046,.046,9.222,dark,20)
  for(const y of [.181,1.894,3.473,5.216,6.716,8.1,9.378])pipeSocket(g,x,y,z,.046,dark)
  pipeShoe(g,x,.181,z,.046,dark)
}

function parapet(f,north){
  const r=f.w/2
  const length=2*r
  gutter(f,{path:[[-r,9.993,-.492],[r,9.993,-.492]],parapet:true})
  f.box(0,10.413,-.17,length,.719,.025,lead)
  f.box(0,10.329,.024,length,1.039,.103,wall)
  f.moulding({y:9.928,profile:cornice,colour:edge})
  course(f,edge,[[-r,10.838,0],[r,10.838,0]],[
    [-.241,-.049],[.117,-.049],[.117,.034],[.111,.039],[-.056,.078],
    [-.24,.043],[-.251,.032],[-.251,-.047]])
  if(north){
    // At the chapel junction the stair hides the two east pairs.
    // HMC's entrance is visible from inside in Diliff Interior 2.
    historicDoor(f,{id:'chapel-door',x:-5.49,width:1.4,sill:.374,height:2.64,
      paired:true,rise:.727,kind:'panelled',paint:'#573c2a',trim:dress,projection:.088})
    f.box(-5.49,.336,-.051,1.556,.076,.254,edge)
  }
}

function flank(order,f,north){
  const sign=north?1:-1
  // 13 ft scale on Worthington's section and the court plate: the
  // two narrow choir apertures continue the same bay as the three pairs.
  const station=i=>sign*(3.55+i*3.14-12.525)
  const start=north?2:0
  const axes=[]
  for(let i=start;i<5;i++){
    pair(order,f,station(i),i,north)
    if(i>start)axes.push(station(i-.5))
  }
  axes.push(station(4.5))
  if(north){
    choir(order,f,station(5),'miriam')
    choir(order,f,station(6),'david')
    axes.push(station(5.5),12.125)
    pier(order,f,axes,.82,'court')
  }else{
    axes.unshift(12.125)
    pier(order,f,axes,.82,'garden')
  }
  const from=north?-4.115:-6.225
  for(const [y,cut] of [[.619,roll],[2.781,string],[6.975,roll]]){
    const corner=north&&y<3
    f.moulding({y,profile:cut,colour:edge,from,to:corner?12.525:f.w/2,mitres:[!north&&y===.619?-1:0,corner?1:0]})
  }
  parapet(f,north)
  if(north)rainHead(f,-3.958)
  for(const i of north?[3.5,5.5]:[.5,2.5,4.5])rainHead(f,station(i)+.495*sign)
}

// The pierced wheel and four flared terminals are distinct against
// the sky beyond the garden. Edges and side of the shaft are inferred.
function cross(f){
  const y=16.645,z=-.072
  f.part('cross',{kind:'finial',x:0,y:y+.695,width:.903,height:1.521})
  revolve(f,dress,[[y-.086,.167],[y+.083,.199],[y+.097,.244],[y+.134,.244],
    [y+.157,.211],[y+.239,.14],[y+.345,.125],[y+.352,.137],[y+.409,.137],
    [y+.438,.116],[y+.54,.104]],{z,steps:8,faceted:true,caps:true})
  const wheel=Array.from({length:48},(_,i)=>[.273*Math.sin(i*pi/24),y+1.014+.273*Math.cos(i*pi/24),z])
  sweep(f,dress,wheel,[[-.036,-.048],[-.031,-.054],[.03,-.054],[.036,-.048],
    [.036,.048],[.03,.054],[-.03,.054],[-.036,.048]],{up:[0,0,1],loop:true,closed:true})
  for(let i=0;i<4;i++){
    const t=i*pi/2
    const at=(u,v,d)=>[v*Math.sin(t)+u*Math.cos(t),y+1.014+v*Math.cos(t)-u*Math.sin(t),d+z]
    const limb=(v,r)=>[at(-r,v,-.078),at(r,v,-.078),at(r,v,.078),at(-r,v,.078)]
    loft(f,edge,[limb(0,.069),limb(.312,.069),limb(.357,.094),limb(.389,.094),
      limb(.42,.059),limb(i===2?.547:.459,i===2?.074:.023)],{smooth:false,caps:true})
  }
  f.cyl(0,y+1.014,z,.093,.093,.179,dress,12,0,pi/2)
}

function gable(order,f,east){
  greatWindow(order,f,east)
  pier(order,f,[-4.86,4.86],east?.76:.59,'return')
  cross(f)
  if(!east){
    f.moulding({y:.619,profile:roll,colour:edge,mitres:[1,0]})
    f.moulding({y:2.781,profile:string,colour:edge,mitres:[1,0]})
    return
  }
  // The battered base in HMC's Mansfield Road plate has a plain
  // staining field. Each of the four sloping courses stops at a bed.
  // The grounded roll turns round the corner spurs, meeting the
  // vestibule's central weathering at .54 m projection.
  const foot=[[-5.252,0],[-5.252,.779],[-4.468,.779],[-4.468,.47],
    [4.468,.47],[4.468,.779],[5.252,.779],[5.252,0]]
  course(f,edge,foot.map(([x,z])=>[x,.68,z]),profile(-.02,-1.67)
    .projection(.02).fillet(1.519).ovolo(.057,.064).fillet(.009)
    .projection(.012).fillet(.018).astragal(.013).fillet(.017).weather(.089,.069).points)
  f.obstacle(0,.235,8.98,.47)
  const bed=(y,points)=>course(f,edge,[[-4.545,y,0],[4.545,y,0]],points)
  for(let i=0;i<4;i++){
    const z=.54-.133*i
    bed(.68+.296*i,[[-.017,0],[z-.01,0],[z,.007],[z,.037],[z-.128,.286],[z-.137,.296],[-.017,.296]])
  }
  // Harris Manchester from Mansfield Road, corbel table. Deep noses
  // project beyond the lower roll. Leave the bays between them open.
  bed(3.19,profile(-.017,0).projection(.21).drip(.024,.012).ovolo(.042,.031)
    .fillet(.009).astragal(.013).projection(.009).fillet(.028).weather(.081,.048).points)
  for(let i=-24;i<=24;i++){
    const x=i*.182
    order.repeat(f,x,3.276,0,['corbel-table'],g=>{
      course(g,dress,[[-.067,0,0],[.067,0,0]],
        [[-.015,0],[.231,0],[.24,.013],[.251,.052],[.305,.079],[.312,.089],
          [.312,.121],[.306,.129],[.242,.152],[-.015,.152]])
    })
  }
  bed(3.409,[[0,-.008],[.287,-.008],[.287,.009],[.206,.141],[0,.141]])
  bed(3.55,[[0,0],[.207,0],[.217,.012],[.133,.159],[0,.159]])
  bed(3.709,[[0,0],[.132,0],[.143,.011],[.064,.149],[0,.149]])
  bed(3.858,profile(-.017,-.004).projection(.093).fillet(.017).astragal(.021)
    .projection(.031).fillet(.031).weather(.117,.035).points)
}

function organ(order,p){
  // The OS projection south of the communion end aligns with the
  // organ arch. Exterior openings and the gabled roof are provisional.
  // Keep a service threshold on the garden and the lane end passable.
  const g=face(p,-19.975,-18.75)
  const {front,back,south}=range(g,'vestry',4.83,6.30,6.42,2.85,
    'Garden door, rear light, pitch and fittings inferred from the chapel.')
  order.window(front,{id:'organ',x:0,sill:1.71,width:2.35,height:3.68,rise:1.08,
    design:{lights:[{rise:.43,cusps:3},{rise:.51,cusps:3},{rise:.43,cusps:3}]},glass:'#51616b'})
  order.label(front,{spring:4.31,width:2.51,rise:1.16})
  order.window(back,{id:'lane',x:0,sill:2.525,width:1.53,height:2.67,rise:.81,
    design:{lights:[{rise:.38,cusps:3},{rise:.38,cusps:3}]},glass:'#627177'})
  order.label(back,{spring:4.385,width:1.67,rise:.903})
  for(const [f,w,y] of [[front,2.56,1.71],[back,1.74,2.525]]){
    course(f,dress,[[-w/2,y,0],[w/2,y,0]],profile(-.028,-.16)
      .projection(.153).drip(.022,.009).line(.012,.007).fillet(.058).weather(.167,.095).points)
    f.moulding({y:.619,profile:roll,colour:edge,mitres:f===front?[1,-1]:[0,1]})
  }
  historicDoor(south,{id:'vestry-door',x:0,sill:.16,width:1.23,height:2.42,paint:'#564032',
    trim:dress,rise:.466,head:'segmental',boards:9,hardware:'strap',projection:.095})
  south.moulding({y:.619,profile:roll,colour:edge,clearance:.114,from:-3.15,to:3.15,mitres:[1,1]})
  south.moulding({y:6.197,profile:string,colour:edge})
  // One eased nosing with a shallow drip. The step finishes on the
  // gravel instead of projecting into the line of the west walk.
  course(south,edge,[[-.79,.16,0],[.79,.16,0]],
    [[-.153,-.352],[.311,-.352],[.311,-.079],[.337,-.079],[.348,-.067],[.348,-.019],
      [.34,-.011],[.04,0],[-.153,0]])
  eavesGutter(south,6.108,6.327,.162)
  for(const k of sides)fallPipe(south,k*2.787,6.327,0,.162,.13)
  // The low roof is parallel to the chapel. Turn a lead gutter up the
  // blank wall of the last bay. Cast shoe and outlet position inferred.
  const cheek=face(g,2.415,-3.15,-pi/2)
  gutter(cheek,{path:[[-3.15,6.653,0],[3.15,6.653,0]],parapet:true})
  course(cheek,lead,[[-3.15,6.85,0],[3.15,6.85,0]],[
    [-.013,.048],[.012,.048],[.012,.009],[.025,-.014],[.036,-.014],[.036,-.022],[-.013,-.022]])
  front.box(2.193,6.563,.049,.139,.16,.24,lead)
  fallPipe(front,2.193,6.591,0,.148,.13)
}

export function manchesterChapel(lots){
  const p=manchesterFrame(lots)
  const g=face(p,-12.32,0),order=gothicOrder(g,{stone:wall,trim:dress,edge,style:'decorated'})
  const {front,back,north,south}=range(g,'chapel',10.48,25.05,10.87,5.68,
    'End proportions, entrance leaf, pier setbacks, colour seen from outside, order of the two musicians and figure details estimated.')
  gable(order,front,true)
  gable(order,back,false)
  flank(order,north,true)
  flank(order,south,false)
  organ(order,p)
  order.finish()
}
