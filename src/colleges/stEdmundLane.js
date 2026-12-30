import {casement} from './stEdmundCasement.js'
import {passage} from './stEdmundGate.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {samples,sweep,revolve,loft,cap} from '../architecture/geometry/surfaces.js'
import {quarterRoll} from '../architecture/profiles.js'
import {facingDepth} from '../core/facade.js'
import {retain} from '../core/placement.js'
import {mouldings,profiledSupport} from '../architecture/nearby.js'
import {Color} from 'three'
import {hall,belt,garret} from './stEdmundHall.js'
import {ranges} from './stEdmundRanges.js'
import {building} from '../architecture/building.js'
import {material,reliefColour} from '../architecture/materials.js'
import {face,run,pi,sides,gradedSill,groundLevel} from '../architecture/range.js'
import {streetRange} from '../architecture/stoneRange.js'
import {projection} from '../architecture/masonry/facetedBay.js'
import {stoneBed} from '../architecture/masonry/jointedStone.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {openingContour,glassFaces} from '../architecture/masonry/deepOpening.js'
import {diamondQuarries} from '../architecture/craft/leaded.js'
import {scroll,castLeaf} from '../architecture/craft/wrought.js'
import {dormer,roofStack} from '../architecture/roofs/assembly.js'
import {roofPlanes,subtractPlan} from '../architecture/roofs/roofPlanes.js'
import {downpipe,gutter} from '../architecture/roofs/rainwater.js'
import {parcel,gravel,lawn} from '../landscape/cover.js'
import {layFlag} from '../survey/streetProfile.js'
import {layPaving,kerb,channel,pavingColours} from '../survey/flagstones.js'
import {world,angle} from '../survey/southRoads.js'

const wall=material('ashlar','#bfad8d'),dress='#d8c49f',cover='#5c5954'
const metal='#3e3831',limestone=reliefColour(dress,'ashlar'),lead=reliefColour('#716e69','lead')
const depth=7.73,eaves=10.35,rise=3.23,axis=16.38
const source='OS 25-inch mosaic, Blackall St Edmund Hall (Victorian Web 1), RCHME Oxford pp100–103 W range. Google Queen’s Lane July 2022 for surviving mouldings.'
const spec={period:1914,source,wall,depth,eaves,roof:{rise,cover},
  inferred:'Bay stations, springing, vault, door pocket, hinge ironwork and returns inferred. Court oriel present by RCHME, installation date uncertain.'}

function light(f,id,x,y,width,height,lights,rows,meeting){
  const square=id==='watch'||id==='court-watch'
  casement(f,id,x,y,width,height,lights,{split:y>=7||height<=2,square,rows,meeting,
    hood:!square,pointed:id.startsWith('lower-'),spandrels:true})
}

// Blackall, Charm of Oxford pl. XXV, shows the canted oriel with
// battlements. Queen's Lane July 2022 from (837.56,192.77) resolves
// the narrower pointed flank, the roll under the apron and five merlons
// across the face, counting both corners. The support steps out from
// the width of the opening below. Bed heights from relative projection.
function oriel(f,x,court=false){
  const base=court?3.628:3.703,top=court?5.99:6.386,a=court?1.12:1.38,b=court?.58:.74
  const nose=court?.672:.83
  f.part('oriel',{kind:'bay',x,y:(base+top)/2,width:2*a,height:top-base,projection:nose})
  f.aperture({x,width:2*a-.5,base,top})
  f.abut(f,{x,width:2*a,base,top})
  const g=face(f,x,0)
  const support=[
    [[base-.483,.597,.125],[base-.456,.613,.168],[base-.423,.613,.168]],
    [[base-.416,.622,.181],[base-.416,.634,.202]],
    quarterRoll([base-.416,.634,.202],[base-.312,.792,.611],10).slice(1),
    [[base-.289,.806,.645],[base-.289,.839,.689],[base-.272,.839,.689]],
    quarterRoll([base-.272,.839,.689],[base-.194,.945,.909],9).slice(1),
    [[base-.172,.945,.909],[base-.166,.95,.918],[base-.166,.966,.952]],
    [[base-.135,.991,.991],[base-.126,1,1],[base,1,1]]]
  const bay=projection(g,[[-a,0],[-b,nose],[b,nose],[a,0]])
  bay.deck(top,wall)
  if(court)bay.support({colour:limestone,strips:support})
  else{
    // Two joints can be followed through both rolls, near the middle
    // and on the right. Infer the matching joint on the left. Run the
    // recessed fillet up under the soffit and back into the upright.
    function bed(y,w,d){
      const z=nose*d
      const joints=[-.376,.021,.398].flatMap(u=>{
        const x=u*(.65+.35*w)
        return [[x-.005,y,z],[x-.003,y+.004,z-.004],[x+.003,y+.004,z-.004],[x+.005,y,z]]
      })
      return [[-a*w,y,0],[-b*w,y,z],...joints,[b*w,y,z],[a*w,y,0]]
    }
    cap(mouldings(g,900),limestone,bed(...support[0][0]).reverse())
    const draw=profiledSupport(g,bed,900)
    for(const [i,strip] of support.entries())draw(limestone,i?[support[i-1].at(-1),...strip]:strip)
  }
  const {leaves,front:centre}=bay.storey(f,{id:'oriel',base,top,wall})
  const head=top-.153,sill=base+(court?.187:.265)
  for(const leaf of leaves){
    const front=leaf===centre
    casement(leaf,'casement',0,(sill+head)/2,leaf.w-.181,head-sill,front?2:1,
      {hood:false,sill:false,pointed:!court,spandrels:!court,rows:6,meeting:3})
  }
  const foot=profile(0,-.048).projection(.061).drip(.012,.007).projection(.018)
    .line(.006,.005).fillet(.034).weather(.074,.029).projection(-.023)
  bay.band(base-.061,limestone,foot.points)
  bay.band(sill-.037,limestone,profile(-.006,-.061).projection(.059).cavetto(.025,.032)
    .fillet(.012).projection(.011).fillet(.024).weather(.065,.027).projection(-.03).points)
  bay.band(top-.093,limestone,profile(0,-.051).projection(.048).ovolo(.03,.049)
    .projection(.009).fillet(.012).cavetto(.041,.055).fillet(.033).weather(.103,.015).projection(-.025).points)
  if(court){
    bay.roof({y:top+.014,bed:top,out:.073,ridge:[[0,top+.264,0]],colour:'#656363',
      hip:{width:.022,material:lead},thickness:.026})
    return
  }
  // Mitre the coping and the low continuous wall through the arris.
  // The short lead return inside it turns up against the parent wall.
  bay.band(top,limestone,[[-.165,0],[.018,0],[.018,.171],[-.165,.171]])
  bay.band(top+.157,lead,[[-.184,.006],[.043,-.012],[.048,-.026],[.054,-.026],
    [.054,-.003],[.048,.003],[-.182,.025]])
  bay.deck(top+.011,lead)
  g.box(0,top+.092,.012,2*a-.33,.17,.024,lead)
  for(const leaf of leaves){
    const front=leaf===centre,n=front?5:2
    for(let i=0;i<n;i++){
      const u=front?(leaf.w-.193)*(i/(n-1)-.5):(.329*i-.181)*(leaf===leaves[0]?1:-1)
      const w=front&&(i===0||i===n-1)?.229:.176
      const merlon=retain(face(leaf,u,0),'battlement')
      merlon.box(0,top+.264,-.072,w,.192,.181,wall)
      course(merlon,lead,[[-w/2-.013,top+.35,0],[w/2+.013,top+.35,0]],
        [[-.18,-.012],[-.18,.028],[.04,.008],[.04,-.019],[.032,-.019],[.032,-.004],[-.173,.016],[-.173,-.012]])
    }
  }
}

// Seh1957's detail (Victorian Web 6). The head is set into a
// shallow field under the raking cornice. The scrolls turn out from
// opposite sides of the shield, above the hanging swag. Omit the
// chronogram, undated and called modern in the inventory.
function pediment(front){
  const f=retain(front,'pediment')
  front.part('pediment',{kind:'relief',x:0,y:3.807,z:.29,width:3.73,height:2.05})
  const {block}=stoneBed(f,{arris:.004})
  block([[-1.536,3.041],[-1.536,3.388],[1.536,3.388],[1.536,3.041]],.156,.166,limestone)
  course(f,limestone,[[-1.584,3.349,0],[1.584,3.349,0]],
    profile(-.014,-.035).projection(.209).ovolo(.029,.039).fillet(.031).weather(.214,.003).points)
  const rake=[[-1.743,3.301,0],[0,4.633,0],[1.743,3.301,0]]
  const cornice=profile(-.035,-.012).projection(.222).fillet(.027).cavetto(.055,.057)
    .fillet(.014).projection(.019).fillet(.037).weather(.208,.023).points
  block(rake.map(([u,v])=>[u,v]),.116,.121,limestone)
  sweep(f,limestone,rake,cornice.map(([d,y])=>[-y,d]),{closed:true,up:[0,0,1],caps:true,range:800})
  sweep(f,lead,rake,[[-.163,-.016],[-.137,.257],[-.129,.317],[-.098,.319],
    [-.098,.313],[-.123,.313],[-.131,.255],[-.157,-.016]],{up:[0,0,1],closed:true,caps:true})
  const fill=[[-.705,3.385,0],[-.705,3.997,0],[.705,3.997,0],[.705,3.385,0]]
  sweep(f,limestone,fill,[[0,.115],[0,.142],[-.01,.162],[-.058,.162],[-.058,.115]],
    {up:[0,0,1],closed:true,caps:true})
  const g=face(f,0,.174)
  const gold=material('paint','#af843e'),red=material('paint','#943b35'),gilt=reliefColour(gold)
  const shield=[[-.157,4.15],[.157,4.15],[.148,3.913],[.117,3.857],[0,3.784],[-.117,3.857],[-.148,3.913]]
  const badge=stoneBed(g,{arris:.006})
  badge.block(shield,.124,.168,gold)
  g.box(0,3.97,.135,.037,.362,.026,red)
  g.box(0,3.988,.135,.302,.036,.026,red)
  for(const k of sides){
    for(const y of [3.909,4.07]){
      const x=k*.078
      g.ball(x,y,.145,.036,.023,.022,metal)
      g.ball(x-.032,y+.024,.147,.015,.016,.015,metal)
      g.beam(x,y,.15,x+.056,y-.021,.148,.012,metal)
      g.beam(x-.044,y+.022,.146,x-.056,y+.023,.146,.008,gold)
      for(let j=0;j<3;j++)
        g.beam(x-.018,y+.011,.165,x+.036,y+.001-.007*j,.163,.006,'#817d6f')
    }
    const side=[[0,4.274],[.173,4.256],[.231,4.167],[.212,4.003],[.186,3.853],[.121,3.739],[0,3.623]]
    const back=side.map(([x,y])=>[k*x,y,.026])
    sweep(g,limestone,back,[[-.034,-.088],[-.051,.041],[0,.067],[.062,.033],[.046,-.084]],
      {up:[0,0,1],closed:true,caps:true})
    for(const [cx,cy,r,turn] of [[.133,4.249,.107,1],[.216,4.049,.082,1],[.211,3.823,.058,-1],[.094,3.591,.053,1]]){
      const path=samples(42,t=>[k*(cx+r*(1-t*.93)*Math.cos(t*pi*2.77)),
        cy+turn*r*(1-t*.93)*Math.sin(t*pi*2.77),.092+.044*t])
      sweep(g,gilt,path,[[-.022,-.048],[-.022,.008],[-.016,.015],[.013,.015],[.019,.009],[.019,-.048]],
        {up:[0,0,1],closed:true,caps:true,scale:t=>1-.63*t})
    }
    for(let i=0;i<7;i++){
      const u=i*.021+.011
      g.ball(k*u,3.706+2.45*u*u,.121,.019,.028,.023,i%2?'#848169':'#555844')
    }
  }
  revolve(g,limestone,[[3.416,.01],[3.529,.074],[3.555,.074],[3.566,.108],[3.578,.108],[3.614,.073],[3.713,.093]],
    {z:.04,steps:14,creases:[1,2,3,4,5],caps:true})
}

function gateway(s){
  s.w=4.96
  const model=building(s,{...spec,id:'st-edmund-hall/queens-lane',width:s.w})
  const [front,court]=passage(model,s,spec)
  for(const f of [front,court])courses(f)
  pediment(front)
  light(front,'over-pediment',1.02,5.87,1.28,2.27,2,6,3)
  light(front,'garret',-.17,8.21,1.94,1.72,3)
  light(court,'garret',.21,8.21,1.73,1.72,3)
  oriel(court,-.81,true)
}

function courses(f){
  for(const [y,h,span] of [[.38,.31,.16],[.57,.1,.24],[6.16,.18,.22],[9.22,.18,.22],[10.18,.19,.22]])
    belt(f,y,h,span,[0,0])
}

export function lane(ground){
  hall(ground)
  ranges(ground)
  const west=run(843.98,180.14,836.04,211.98)
  const s=face(west,axis-west.w/2,0)
  gateway(s)
  lodge(s)
  southernEnd(s)
  paving(s)
}

// From the gateway southwards: the narrow watch light, the oriel axis,
// one tall pair, then the raised, embattled return of the lodgings.
function lodge(s){
  const start=2.48,end=8.57
  const g=face(s,(start+end)/2,0)
  g.w=end-start
  // The neighbouring High Street return starts under this roof. The
  // stepped back wall and its collision line stop at its NW arris.
  const turn=6.62-start,short=5.99
  const plan=[[start,0],[end,0],[end,-short],[start+turn,-short],[start+turn,-depth],[start,-depth]]
  const b=building(g,{...spec,id:'st-edmund-hall/lodge',width:g.w,base:-1,
    outline:plan.map(v=>s.survey(...v))})
  const f=b.elevation('front',g,{skin:true})
  const r=b.elevation('court',face(s,start+turn/2,-depth,pi),{width:turn,skin:true})
  for(const [x,w,d,skin] of [[start,turn,depth,facingDepth],[start+turn,g.w-turn,short,0]]){
    s.box(x+w/2,(eaves-1)/2,(skin-d-facingDepth)/2,w,eaves+1,d-skin-facingDepth,wall)
    s.block(x+w/2,-d/2,w,d)
  }
  light(f,'watch',-2.494,1.784,.621,1.13,1)
  light(f,'under-oriel',-.855,1.984,1.39,2.042,2,6,4)
  light(f,'south-pair',1.732,1.984,1.34,2.042,2,6,4)
  light(f,'chamber',1.732,4.938,1.34,2.31,2,6,3)
  light(f,'upper-south',1.732,8.21,1.34,1.72,2)
  light(f,'upper-north',-.855,8.21,1.94,1.72,3)
  oriel(f,-.855)
  light(r,'court-watch',turn/2-.555,1.827,.632,1.26,1)
  light(r,'landing',turn/2-.635,8.21,.726,1.72,1)
  for(const p of [f,r])courses(p)
  // Over the party return the back roof plate bears on a raised cheek.
  const overhang=depth-short
  s.box((start+turn+end)/2,9.535,-depth+overhang/2,end-start-turn,1.63,overhang,wall)
  const cheek=face(s,start+turn,-(short+depth)/2,pi/2)
  course(cheek,limestone,[[-overhang/2,8.744,0],[overhang/2,8.744,0]],
    [[-.02,-.051],[.072,-.051],[.084,-.044],[.084,.011],[.014,.046],[-.02,.046]])
  const pitch=rise/(depth/2),mid=-depth/2,top=eaves+rise,left=-2.48
  const stoneGable=garret(f,-.855,3.18,'garret-lodge')
  stoneGable.plan=stoneGable.plan.map(([x,z])=>[x+(start+end)/2,z])
  const back=dormer(face(s,0,-depth,pi),{x:-1.73,y:eaves+.43*pitch,z:-.43,pitch,
    opening:1.19,lift:1.18,rise:.65,colour:new Color('#816956')})
  back.plan=back.plan.map(([x,z])=>[-x,-depth-z])
  const chimney=roofStack(retain(s,'gate-stack'),{x:.19,z:mid,width:1.31,depth:.854,base:12.68,
    shoulder:13.78,sill:14.07,top:14.908,flues:3})
  roofPlanes(s,{colour:cover,openings:[stoneGable,back,chimney],thickness:.084,
    faces:[0,-depth].map(z=>[[left,eaves,z],[end,eaves,z],[end,top,mid],[left,top,mid]])})
  s.gable(end-.09,eaves,mid,.18,rise,depth,wall)
  for(const z of [0,-depth]){
    const p=z===0?s:face(s,0,z,pi),k=z===0?1:-1
    // Interrupt the gutter at the wall gable. Tuck the court outlet
    // against the return below the raised plate instead of leaving a
    // freestanding pipe over the High Street party wall.
    for(const [a,b] of (z===0?[[left,3.08],[6.26,end]]:[[-end,-left]]))
      gutter(p,{path:[[a,eaves-.027,.019],[b,eaves-.027,.019]]})
    const x=k*(z===0?8.313:6.349)
    downpipe(retain(p,'rainwater'),{path:[[x,10,.198],[x,8.981,.198],[x,8.834,.113],
      [x,6.45,.113],[x,6.325,.217],[x,6.004,.217],[x,5.88,.113],[x,.903,.113],
      [x,.737,.222],[x,.279,.222],[x,.147,.336]]})
  }
}

// The two Queen’s Lane views (July 2022, southing 202.66 and 212.57)
// show two pointed panels in the same frame as the leaf, and the low
// projecting step. Keep the surviving arched panels and brass boss.
// The pattern of lead, iron scrolls, paint and tread depths is inferred.
function principalDoor(f,x){
  const sill=gradedSill(f,x,1.28,.368),width=1.214,spring=2.426,head=3.057
  const id='principal-door',g=retain(face(f,x,0),id)
  const rim=openingContour({sill,width,head,rise:head-spring,pointed:true,steps:18})
  const frame=[[-.844,sill],[-.844,3.167],[.844,3.167],[.844,sill]]
  f.aperture({x,width:1.688,base:sill,top:3.167,part:id})
  f.part(id,{x,kind:'entrance',width,y:(head+sill)/2,height:head-sill,sill,spring,depth:-.124,
    courseContour:frame})
  const trace=stoneTrace(mouldings(g,640)),wood=reliefColour('#352d28','wood')
  trace.plane(limestone,.014,[...frame,...rim.slice().reverse()])
  trace.bevel(limestone,rim,.014,rim,-.13)
  const section=[[0,-.127],[0,-.086],[.006,-.079],[.013,-.079],[.018,-.083],[.028,-.083],
    [.053,-.044],[.074,-.025],[.101,-.014],[.105,.013],[.112,.019],[.112,.034],
    [.138,.034],[.145,.027],[.159,.027],[.171,.042],[.192,.042],[.197,.033],[.197,.009]]
  sweep(g,limestone,rim.map(p=>[...p,0]),section.map(([d,z])=>[-d,z]),{up:[0,0,1],caps:true,closed:true})
  trace.plane(wood,-.124,rim)
  const brass=material('brass','#b59252'),bead=reliefColour('#503e2e','wood')
  // Foliate work in the frieze between the two rows of lancets.
  const rail=sill+1.025
  for(const k of sides){
    for(const j of [0,1]){
      const a=k*(.138+j*.267)
      for(const [b,h] of [[sill+.11,rail-.151],[rail+.137,head-.263-j*.231]]){
        const path=openingContour({x:a,sill:b,head:h,width:.228,rise:.132,pointed:true,steps:9})
        sweep(g,bead,path.map(p=>[...p,-.124]),[[0,0],[0,.014],[.004,.022],[.012,.025],[.019,.018],[.023,0]],
          {closed:true,loop:true,up:[0,0,1],range:185})
      }
      scroll(g,{x:a,y:rail-.006,z:-.107,radius:.064,width:.012,depth:.014,hand:k,
        start:-k*pi/2,to:[a-k*.118,rail-.079,-.116]})
      for(const side of sides)castLeaf(g,{x:a+side*.044,y:rail-.074,z:-.108,length:.083,
        width:.035,angle:side*.85,colour:metal})
    }
  }
  for(const v of [-.108,.094])course(g,bead,[[-.57,rail+v,-.124],[.57,rail+v,-.124]],
      [[0,-.015],[.019,-.015],[.024,-.009],[.024,.009],[.019,.014],[0,.014]])
  for(const k of sides){
    const u=k*.391
    f.opening({id:'overlight-'+k,x:x+u,y:3.665,width:.782,height:.996,kind:'tracery',
      rise:.226,lights:1,bars:0},()=>{
      const cut=openingContour({x:u,sill:3.248,width:.647,head:4.084,rise:.226,pointed:true})
      const glass=insetContour(cut,.061)
      trace.plane(limestone,.021,[[u-.391,3.167],[u-.391,4.163],[u+.391,4.163],[u+.391,3.167]],[cut])
      trace.bevel(limestone,cut,.021,glass,-.044)
      trace.bevel(limestone,glass,-.044,glass,-.109)
      stoneTrace(glassFaces(g,640)).plane(new Color('#6f6856'),-.109,glass)
      diamondQuarries(g,glass,{z:-.098,pitch:.124,gauge:.008})
      sweep(g,limestone,cut.map(p=>[...p,0]),[[0,.016],[0,.038],[-.009,.048],[-.019,.051],
        [-.028,.046],[-.032,.022]],{up:[0,0,1]})
    })
  }
  for(const [y,r,z,h] of [[rail+.019,.065,-.109,.022],[rail+.019,.023,-.084,.04],
    [rail+.019,.042,-.061,.023],[rail+.019,.036,-.044,.008]])
    g.cyl(0,y,z,r,r,h,brass,20,0,pi/2)
  for(const y of [rail-.108,rail+.094])g.box(0,y,-.096,.261,.019,.016,brass)
  course(g,limestone,[[-.845,3.167,0],[.845,3.167,0]],
    [[-.018,-.036],[.071,-.036],[.094,-.024],[.094,.003],[.054,.028],[-.018,.028]])
  const label=[[-.831,sill,0],[-.831,4.177,0],[.831,4.177,0],[.831,sill,0]]
  sweep(g,limestone,label,[[.051,-.014],[.051,.044],[.043,.051],[.043,.057],
    [.036,.061],[.018,.072],[.018,.077],[-.011,.077],[-.011,.051],[-.037,.031],[-.037,-.014]],
    {up:[0,0,1],caps:true,closed:true})
  sweep(g,limestone,[[-.981,3.915,0],[-.981,4.309,0],[.981,4.309,0],[.981,3.915,0]],
    [[.098,0],[.098,.071],[.08,.081],[.064,.126],[.042,.126],[.042,.141],[.026,.146],
      [.026,.16],[0,.16],[-.029,.046],[-.029,0]],{up:[0,0,1],closed:true,caps:true})
  // Tie the top joint to the leaf, and seat the bottom tread at the
  // same fall as the two rows of flags beyond the nosing.
  const last=groundLevel(f,x,.954)+.055,step=(sill-last)/3
  for(let i=0;i<3;i++){
    const depth=.311*(i+1)
    course(g,limestone,[[-.83,sill-i*step,depth],[.83,sill-i*step,depth]],
      [[-.324,-step-.009],[-.024,-step-.009],[-.024,-.048],[-.017,-.041],[.004,-.041],
        [.012,-.034],[.012,-.013],[.004,-.006],[-.324,0]])
  }
}

function battlement(p,h){
  const g=retain(p,'parapet')
  const w=p.w,stone=material('ashlar','#b1a186')
  g.box(0,h+.187,-.122,w,.394,.293,stone)
  const capping=[[-.321,.009],[-.313,.063],[.031,.087],[.063,.072],
    [.063,.018],[.057,.012],[.039,.012],[.033,.022],[.024,.022],[.022,.009]]
  course(p,limestone,[[-w/2,h+.371,0],[w/2,h+.371,0]],capping)
  for(let j=0;j<9;j++){
    const x=(w-.534)*(j/8-.5)
    g.box(x,h+.566,-.122,.534,.286,.293,stone)
    course(p,limestone,[[x-.283,h+.697,0],[x+.283,h+.697,0]],capping)
  }
  // Continuous back gutter at the foot of the shallow pitch.
  gutter(p,{path:[[-w/2+.022,h+.097,-.616],[w/2-.022,h+.097,-.616]],parapet:true})
}

// The retained Queen’s Lane house turns behind the Principal’s door.
// Its return consumes 1.7 m of the back of this range, then stops short
// of the party line. Keep that little court open on the east.
function southernEnd(s){
  const start=8.57,end=16.08,w=end-start,d=6.02,h=10.92
  const g=face(s,(start+end)/2,0)
  g.w=w
  const {front:f,rear:r}=streetRange({...spec,id:'st-edmund-hall/principal',gableEnds:[1],
    depth:d,eaves:h,eavesTrim:false,roof:{rise:.78,cover},inferred:'Rear lights, steps, door panels, 1826 return and roof behind crenels.'},g,()=>{})
  const x=-2.392
  principalDoor(f,x)
  for(const [i,u] of [x,.12,2.611].entries()){
    if(i)light(f,'lower-'+i,u,2.41,1.527,2.53,2,4)
    light(f,'first-'+i,u,5.84,1.504,1.973,2,4,2)
    light(f,'second-'+i,u,9.067,i===1?.688:1.474,1.727,i===1?1:2,4,2)
  }
  for(const y of [.582,7.34,h-.143])f.moulding({y,profile:[[0,-.109],[.124,-.071],[.14,.033],[0,.114]],colour:dress})
  // The yard is pinched off below the neighbouring High Street roof.
  // No evidence for a door on this return. Keep the lower courses blind,
  // with only the two high room lights inferred over that roof.
  for(const [i,u] of [-2.44,.138].entries())casement(r,'yard-'+i,u,9.247,1.167,1.303,2,{rows:4,meeting:2})
  for(const p of [f,r])battlement(p,h)
  const stack=roofStack(retain(g,'lodging-stack'),{x:1.853,z:-d/2,width:1.584,depth:.678,
    base:11.18,shoulder:11.97,sill:12.241,top:13.041,flues:4})
  roofPlanes(g,{wings:[{width:w,depth:d-1.132,y:h+.103,z:-d/2,rise:.677}],
    openings:[stack],colour:cover,thickness:.093})
  g.gable(-w/2+.117,h,-d/2,.226,.78,d,wall)
  for(const k of sides){
    const a=k*(w/2-.048)
    // Carry the same drip round the ridge, folded down the outer
    // face of each verge. The section's first axis is across the slate.
    sweep(g,lead,[[a,h+.112,-.569],[a,h+.794,-d/2],[a,h+.112,-d+.569]],
      [[-.082,-.014],[-.082,.004],[.057,.004],[.063,-.003],[.063,-.069],
        [.071,-.076],[.077,-.076],[.077,-.082],[.068,-.082],[.057,-.072],[.057,-.002]].map(([u,v])=>[k*u,v]),
      {range:380})
  }
}

// Blackall pl. XXV shows a continuous kerb, the lane widening towards
// the churchyard. Carry the metalling out from the surveyed central
// setts to the water channel. The material of this margin and the
// fall beside the kerb are estimates. Stop at the college boundary.
function laneEdge(s){
  const start=-16.26,end=16.01,edge=1.863,data=[]
  parcel([[834.91,179.69],[834.45,184.71],[831.75,206.73],[831.27,211.1],
    s.survey(end,1.04),s.survey(start,1.04)],{...gravel,colour:'#9e9486'})
  const corner=(x,z,h)=>[x,groundLevel(s,x,z)+h,z]
  for(const [z,width,h,n,colour] of [[edge,.19,.055,32,kerb],[edge+.19,.213,.018,96,channel]]){
    const line=[s.survey(start,z+width/2),s.survey(end,z+width/2)],pitch=(end-start)/n
    for(let i=0;i<n;i++){
      const x=start+pitch*i,u=x+pitch
      data.push(...corner(u,z+width,h),...corner(x,z+width,h),...corner(x,z,h),...corner(u,z,h),
        pavingColours.indexOf(colour))
      layFlag(...world(...s.survey((x+u)/2,z+width/2)),s.yaw-angle,pitch,width,0,line,h)
    }
  }
  layPaving(s,data)
}

// OS dotted walks turn at the south-west corner of the grass. The
// transverse modern path and raised wellhead postdate Emden's 1927
// rediscovery (SEH, New gilding for Teddy Hall’s historic well).
function paving(s){
  laneEdge(s)
  parcel([[847,186],[884,187],[882,209],[844,202]],{...gravel,colour:'#b29e7f'})

  // Narrow flush edgings keep the cut lawn legible on the sloping
  // ground, including where the south walk swings towards the gate.
  const turf=[[851.59,190.01],[880.27,190.64],[878.86,202.726],[850.31,197.284]]
  parcel(turf,{...lawn,priority:21,colour:'#708043'})
  // The lane's gravel drive fans into the grass on the coarse soil
  // map. Cut each strip between the surveyed walks, following the fall.
  const bed=run(851,190,880,190),draw=mouldings(bed,380)
  const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
  function point(i,j){
    const [x,z]=mix(mix(turf[0],turf[1],i/24),mix(turf[3],turf[2],i/24),j/9)
    const u=x-865.5,v=z-190
    return [u,groundLevel(bed,u,v)+.047,v]
  }
  for(let i=0;i<24;i++){
    const colour=new Color(i%2?'#798a47':'#7c8d48')
    for(let j=0;j<9;j++)draw(colour,point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j))
  }
  // A slab follows the local fall at its four corners. Ease the exposed
  // arris by 4 mm and leave 8 mm for the narrow joint. Rises in the
  // walking surface refer to that finished face, including both sills.
  const stone=['#b5a791','#b7a68c','#c0ae95','#b5a38c'].map(c=>reliefColour(c,'ashlar'))
  const edging=reliefColour('#978671','ashlar'),slabs=[]
  const rect=(x,z,w,d)=>[[x-w/2,z-d/2],[x-w/2,z+d/2],[x+w/2,z+d/2],[x+w/2,z-d/2]]
  function slab(p,plan,colour,height){
    const ring=(inset,drop)=>insetContour(plan,inset).map(([u,v])=>[u,groundLevel(p,u,v)+height-drop,v])
    loft(p,colour,[ring(.004,.147),ring(.004,.004),ring(.008,0)],{caps:true,smooth:false,range:800})
  }
  for(const [i,a] of turf.entries()){
    const p=run(...a,...turf[(i+1)%4]),n=Math.ceil(p.w/1.26),step=p.w/n
    for(let j=0;j<n;j++)slab(p,rect((j+.5)*step-p.w/2,0,step,.127),edging,.059)
  }
  function flags(a,b,A,B,rows,width,sill=false){
    const line=[[a,b],[A,B]],p=run(a,b,A,B),n=Math.ceil(p.w/1.03),step=p.w/n,d=width/rows
    // Cut the end flags against completed strips instead of passing
    // two paving surfaces through one another at the oblique corners.
    const c=Math.cos(p.yaw),t=Math.sin(p.yaw),[e,s]=p.survey(0,0)
    const stops=slabs.map(quad=>quad.map(([u,v])=>[(u-e)*c-(v-s)*t,(v-s)*c+(u-e)*t]))
      .filter(quad=>sides.every(k=>quad.some(([x])=>k*x<p.w/2-.001)&&quad.some(([,z])=>k*z<width/2-.001)))
    for(let row=0;row<rows;row++)for(let i=0;i<n+row%2;i++){
      const l=Math.max(0,i-row%2/2),r=Math.min(n,i+1-row%2/2)
      const x=(l+r-n)*step/2,z=(row-(rows-1)/2)*d,w=(r-l)*step
      const height=sill?.067:.055
      let pieces=[rect(x,z,w,d)]
      for(const mask of stops)pieces=pieces.flatMap(poly=>subtractPlan(poly,mask).scraps)
      for(const poly of pieces){
        const cut=poly.filter(([u,v],j)=>Math.hypot(u-poly.at(j-1)[0],v-poly.at(j-1)[1])>.016)
        if(cut.length>=3)slab(p,cut,sill?edging:stone[(row*2+i)%4],height)
      }
      layFlag(...world(...p.survey(x,z)),p.yaw-angle,w,d,0,line,height)
    }
    slabs.push(rect(0,0,p.w,width).map(pt=>p.survey(...pt)))
  }
  for(const [a,b] of [[-16.26,-.957],[.957,9.1],[10.76,16.01]])
    flags(...s.survey(a,.938),...s.survey(b,.938),3,1.85)
  flags(...s.survey(9.1,1.391),...s.survey(10.76,1.391),2,.944)
  // Two through stones break the running bond under the jambs.
  for(const [a,b,through] of [[1.863,.147],[.147,-.347,true],[-.347,.367-depth],
    [.367-depth,-.127-depth,true],[-.127-depth,-depth-2.08]])
    flags(...s.survey(0,a),...s.survey(0,b),through?1:3,1.905,through)
  flags(850.02,189.01,882.22,189.65,3,1.882)
  flags(881.44,189.19,879.52,205.51,3,1.89)
  flags(847.18,200.35,853.17,201.43,3,1.913)
  flags(848.57,197.918,880.43,203.956,3,1.776)
  flags(848.39,200.05,851.01,188.99,3,1.832)
}
