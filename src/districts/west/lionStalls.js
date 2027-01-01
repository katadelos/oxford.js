// The rubble and the common arch remain on the older street line.
// Within the court take the red brick of Drinkwater's 1889 stables
// (Woolley p.79). The stalls, tack room, feed room and hay storage
// are inferred. Keep the cross-aisles behind both pairs of doors.
import {PlaneGeometry,Mesh,MeshLambertMaterial} from 'three'
import {setts} from '../../landscape/sett.js'
import {angle,world} from '../../survey/southRoads.js'
import {layFlag} from '../../survey/streetProfile.js'
import {placed,retain} from '../../core/placement.js'
import {face,run,pi,sides,groundLevel} from '../../architecture/range.js'
import {industrialRange} from '../../architecture/industrial.js'
import {lineWall,wallPiers} from '../../architecture/masonry/lining.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {samples,sweep,loft,revolve} from '../../architecture/geometry/surfaces.js'
import {gasPendant} from '../../architecture/sittingRoom.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {stoneTrough,sacks} from '../../architecture/farmStock.js'
import {door,light} from './lionWorks.js'
import {yardPlans,yardLevel,stableGate} from './lionYardLevels.js'

const wood=material('wood','#775235'),oak=material('wood','#563c2b')
const green=material('paint','#354638'),brass=material('brass','#c29d58'),iron=material('iron','#343735')
const leather=material('wood','#422919'),stone=material('ashlar','#ad9676'),wash=material('render','#d1c5ae')
const half=pi/2,tau=pi*2

function ring(f,x,y,z,w,h,r,c){
  sweep(f,reliefColour(c),samples(28,t=>[x+w*Math.sin(t*tau),y+h*Math.cos(t*tau),z],true),
    samples(8,t=>[r*Math.sin(t*tau),r*Math.cos(t*tau)],true),{loop:true,closed:true,smooth:true,up:[0,0,1],range:90})
}

// Each set hangs by its padded collar, with the trace buckles
// below the hames and the long reins coiled on a second peg.
function harness(frame,x){
  const g=retain(face(frame,x,0),'lion-hames')
  g.box(0,1.94,.037,.239,.259,.103,oak)
  g.cyl(0,1.92,.179,.043,.046,.266,wood,12,0,half)
  g.cyl(0,1.92,.31,.058,.058,.031,brass,12,0,half)
  ring(g,0,1.479,.157,.216,.402,.064,leather)
  ring(g,0,1.479,.223,.227,.407,.021,iron)
  ring(g,0,1.479,.211,.181,.358,.017,'#784e31')
  for(let i=0;i<44;i++){
    const a=tau*i/44
    g.beam(.194*Math.sin(a),1.479+.38*Math.cos(a),.216,
      .194*Math.sin(a+.057),1.479+.38*Math.cos(a+.057),.216,.003,'#b89667')
  }
  for(const k of sides){
    g.ball(k*.135,1.818,.239,.034,.041,.029,brass)
    g.beam(k*.201,1.293,.243,k*.129,.496,.166,.041,leather)
    ring(g,.214*k,1.362,.269,.038,.042,.008,brass)
    g.beam(k*.174,1.712,.249,k*.235,1.667,.253,.018,brass)
    for(let j=0;j<5;j++)g.ball(k*(.139+.004*j),.623+j*.032,.199,.006,.006,.005,'#231711')
    for(const y of [.559,.825]){
      const u=k*(.129+(y-.496)*.09)
      g.box(u,y,.208,.067,.054,.016,brass)
      g.box(u,y,.218,.046,.031,.018,leather)
      g.box(u,y,.229,.008,.043,.006,brass)
    }
  }
  g.cyl(.376,1.738,.122,.026,.029,.263,oak,10,0,half)
  for(let j=0;j<3;j++)ring(g,.376,1.267-j*.032,.118+j*.046,.087,.416+j*.032,.015,leather)
}

function feedBale(f,x,y,z){
  const p=retain(placed(f,x,z,0,y),'lion-fodder')
  // Bias the split ends towards the last turn of the baler's cord.
  // The layers bulge a little between the two ties.
  const edge=j=>{
    const w=.493+.009*Math.sin(3*j),d=.331+.013*Math.sin(j*1.24),h=j*.024
    return [[-w+.043,h,-d],[-w,h+.003,-d+.042],[-w,h+.002,d-.033],[-w+.039,h,d],
      [-.27,h+.001,d-.012],[0,h+.004,d+.012],[.27,h,d-.012],[w-.037,h,d],
      [w,h+.003,d-.022],[w,h,-d+.041],[w-.046,h,-d],[.27,h,-d+.013],[0,h,-d-.011],[-.27,h,-d+.013]]
  }
  loft(p,reliefColour('#b2964d'),Array.from({length:21},(_,j)=>edge(j)),{smooth:false,caps:true,range:185})
  for(const k of sides){
    for(let i=0;i<26;i++){
      const h=i*.0173+.013,v=Math.sin(i*1.834)*.031
      p.beam(-.485,h,k*(.329+v),.475,h+v,.34*k,.009,i%3?'#c9ad69':'#aa8748')
      p.beam(.492*k,h,-.323,.492*k,h+.014*Math.sin(i*3),.331,.013,i%4?'#c9ad69':'#9e8142')
      p.beam(-.474,.481+v*.228,h-.226,.474,.483+v*.197,h-.25,.009,'#c8a75e')
    }
    p.box(k*.271,.241,0,.019,.501,.686,'#77603b')
    p.cyl(k*.271,.416,.349,.019,.019,.042,'#584626',7,half)
  }
}

function groomingKit(rack){
  for(let j=-2;j<=2;j++){
    const x=j*.611
    rack.cyl(x,1.127,.033,.112,.108,.267,iron,24)
    for(const h of [1.012,1.226])rack.cyl(x,h,.033,.114,.114,.012,'#917f57',24)
    rack.cyl(x,1.259,.033,.119,.119,.023,brass,24)
    rack.cyl(x,1.274,.033,.085,.085,.011,oak,24)
    rack.cyl(x,1.292,.033,.029,.029,.026,brass,14)
    // Stiff grooming brushes, the strap fixed with four copper nails.
    const g=face(rack,x+.226,-.09,j*.19)
    for(let i=-6;i<=6;i++)for(let t=-2;t<=2;t++)
      g.cyl(i*.014,1.021,t*.018,.009,.006,.058,(t+i)%3?'#997347':'#57432c',6)
    g.box(0,1.054,0,.196,.028,.102,wood)
    g.box(0,1.111,0,.114,.008,.052,leather)
    for(const k of sides){
      g.beam(.083*k,1.068,0,.055*k,1.107,0,.019,leather)
      g.cyl(.083*k,1.069,0,.008,.008,.006,brass,8)
    }
    // Nested stable pails with wire bails folded down.
    const p=face(rack,x,.011)
    const ringY=[[.197,.119],[.212,.119],[.51,.161],[.521,.164],[.525,.155],[.208,.111]]
    revolve(p,reliefColour('#797871','iron'),ringY,{steps:24,range:90,caps:true})
    for(const y of [.228,.497])p.cyl(0,y,0,y<.3?.127:.164,y<.3?.127:.164,.015,iron,24)
    sweep(p,reliefColour(iron),samples(20,t=>[.164*Math.cos(t*pi),.474-.096*Math.sin(t*pi),-.155*Math.sin(t*pi)]),
      samples(8,t=>[.006*Math.cos(t*tau),.006*Math.sin(t*tau)],true),{closed:true,range:70,up:[0,1,0]})
  }
}

// The arch and court have different bearings. Carry the setts just
// inside each wall, across the turn and under the feet of the trough.
function horseSetts(s,z,w,d,clear=w,length=d){
  const plane=new PlaneGeometry(w,d,Math.ceil(w*2),Math.ceil(d*2))
  plane.rotateX(-half)
  plane.translate(w===clear?0:1.329,0,z)
  const {position,uv}=plane.attributes
  for(let i=0;i<position.count;i++){
    const a=position.getX(i),b=position.getZ(i)
    position.setY(i,groundLevel(s,a,b)+.037)
    uv.setXY(i,b/4,a/4)
  }
  plane.computeVertexNormals()
  const mesh=new Mesh(plane,new MeshLambertMaterial({map:setts(),color:'#e9dac2'}))
  mesh.receiveShadow=true
  s.add(mesh)
  layFlag(...world(...s.survey(0,z)),s.yaw-angle,clear,length,0,[s.survey(-clear/2,z),s.survey(clear/2,z)],.037)
}

export function stableWings(s,b,rubble,eaves){
  const {depth,width}=stableGate
  horseSetts(s,-depth/2+.54,3.696,depth+1.32)
  // The east wing runs east of the arch line. Only register the
  // width that is clear between walls for the entire run.
  horseSetts(run(-174.437,350.69,-165.04,349.947),-11.688,12.65,24.13,6.971,20.15)
  for(const k of sides){
    const span=(s.w-width)/2,x=k*(span+width)/2
    const floor=yardLevel[k<0?'tack':'feed']-s.datum,h=3.172
    const p=placed(s,x,0,0,floor)
    p.footprint(0,-depth/2,span,depth)
    p.box(0,-.216,-depth/2,span,.432,depth-.308,stone)
    p.box(0,(eaves-floor+h)/2,-depth/2,span,eaves-floor-h,depth-.32,rubble)
    for(const side of sides){
      p.box(side*(span/2-.143),h/2,-depth/2,.284,h,depth-.32,wash)
      p.obstacle(side*(span/2-.143),-depth/2,.284,depth-.32)
      const g=side>0?face(s,x,0):face(s,x,-depth,pi)
      const wing=b.elevation((k<0?'west':'east')+(side>0?'-street':'-yard'),g,{width:span,skin:true,base:-1.3})
      wing.floor=floor
      lineWall(wing,{base:-1.3,top:floor+h,depth:.158,material:wash})
      door(wing,'stable-door',k*.28,2.414,2.643,true)
      light(wing,'vent',k*.28,3.705,1.325,.712,'fixed',3,2)
      wallPiers(wing,.322)
      // Rubs against the jambs stop beneath the timber lintel.
      for(const j of sides){
        const a=k*.28+j*1.318
        wing.box(a,1.26,.055,.168,2.743,.141,oak)
        wing.box(a,.291,.102,.209,.656,.166,iron)
        for(const y of [.103,.512,1.521,2.241])wing.cyl(a,y,.168,.024,.024,.056,iron,6,0,half)
      }
    }
    for(let j=0;j<10;j++)p.box(0,h-.058,-.471-.657*j,span-.551,.116,.146,wood)
    gasPendant(p,0,-depth/2,h,2.465)
    // Carry the earlier tenement flank on its own bearing behind the
    // harness. The two street lines diverge by nearly a metre here.
    const back=k>0?face(p,span/2-.291,-depth/2,-half):face(p,-span/2+.571,-depth/2,half-.145)
    if(k<0){
      back.box(0,1.589,-.063,6.744,3.178,.157,oak)
      for(let j=-16;j<=16;j++)back.box(j*.201,1.573,.021,.192,3.145,.023,j%3?wood:oak)
      for(const h of [.187,1.919,2.968])back.box(0,h,.05,6.324,.174,.089,wood)
      for(let j=-2;j<=2;j++)harness(back,j*1.111)
      back.obstacle(0,.138,5.66,.294)
      const rack=face(p,span/2-.62,-depth/2,half)
      rack.obstacle(0,0,3.861,.621)
      for(const y of [.15,.947,1.681])rack.box(0,y,0,3.79,.092,.626,oak)
      for(const x of [-1.799,0,1.799])rack.box(x,.924,.242,.106,1.848,.103,wood)
      groomingKit(rack)
    }else{
      for(const j of [-1,0,1])for(let i=0;i<2;i++)feedBale(back,j*1.141,i*.497,.433)
      back.obstacle(0,.433,3.412,.736)
      const store=face(p,-1.448,-depth/2,half)
      sacks(placed(store,0,0,0,-1.005))
      store.obstacle(0,0,3.443,1.509)
    }
  }
  for(const j of sides){
    const p=j===1?s:face(s,0,-depth,pi)
    eavesGutter(p,s.w,eaves-.03,.192)
    for(const k of sides)fallPipe(p,k*(s.w/2-.208),eaves-.03,0,.192)
  }
}

// The rails rake out over the manger. Run each halter ring through
// its staple, leaving space between the feed and the iron rack above.
function stall(f,x,d,w){
  const p=retain(face(f,x,-d+.41),'lion-manger')
  for(const k of sides){
    p.box(.743*k,.394,.174,.112,.788,.117,oak)
    p.box(.743*k,.655,.047,.079,.251,.557,wood)
    p.beam(.739*k,.353,.189,.739*k,.649,.542,.061,oak)
    p.box(0,.648,.269+k*.268,1.451,.258,.068,wood)
    p.beam(k*.821,1.124,.119,k*.821,2.097,.573,.064,iron)
  }
  // As at Taylor's, 650 mm to the left of the horse, 990 mm
  // towards the manger and 1.04 m over the bed.
  p.box(-.65,.939,.491,.134,.381,.112,wood)
  p.box(-.65,1.049,.555,.102,.137,.032,iron)
  p.cyl(-.65,1.081,.569,.016,.016,.107,iron,9,0,half)
  ring(p,-.65,1.04,.58,.056,.056,.009,iron)
  p.box(0,.519,.265,1.548,.053,.552,wood)
  p.box(0,.79,.539,1.652,.071,.112,oak)
  p.box(0,.659,.275,1.383,.201,.453,'#c5a35d')
  for(let j=-17;j<=17;j++)for(let i=0;i<8;i++){
    const u=.039*j+.01*Math.sin(j*i),v=.082+i*.049,h=.761+.021*Math.sin(4*i+j)
    p.beam(u-.068,h,v-.006,u+.077,h+.021,v+.061,.012,j%3?'#ceb268':'#ac8847')
  }
  for(const k of sides){
    for(const h of [.591,.699,.805])p.cyl(.726*k,h,.589,.012,.012,.034,iron,6,0,half)
    p.box(k*.712,.657,.582,.069,.266,.016,iron)
    p.beam(k*.778,1.399,.191,k*.778,1.369,-.138,.043,iron)
  }
  for(let j=-6;j<=6;j++)p.beam(j*.117,1.131,.118,j*.117,2.093,.567,.029,iron)
  p.box(0,2.1,.566,1.713,.08,.072,iron)
  p.box(0,1.122,.12,1.714,.085,.095,iron)
  p.obstacle(0,.295,1.63,.711)
  // Level straw below the feet. Bank it up at the two heel posts.
  const side=w*.5-.359
  for(const k of sides){
    p.box(k*side,.051,1.729,.374,.102,2.277,'#ad884a')
    for(let j=0;j<72;j++){
      const z=.694+j*.029,u=k*(side+.174*Math.sin(j*.787))
      p.beam(u-.132,.112,z,u+.16,.114+.027*Math.sin(j*.362),z+.266,.019,j%3?'#c8a55d':'#ddbe74')
    }
  }
}

function looseBoxes(f,bays,depth,width){
  const step=width/bays
  for(let i=0;i<bays;i++)stall(f,(i+.5-bays/2)*step,depth,step)
  const span=depth-1.777,z=-.419-depth/2
  for(let i=1;i<bays;i++){
    const x=(i-bays/2)*step
    const g=retain(face(f,x,z),'lion-loose-box')
    g.box(0,.745,0,.093,1.49,span,oak)
    const n=Math.ceil(span/.168)
    for(let j=0;j<n;j++){
      const u=((j+.5)/n-.5)*span
      g.box(0,.827,u,.121,1.316,span/n-.005,wood)
      g.cyl(0,1.889,u,.014,.014,.749,iron,8)
    }
    for(const y of [.182,1.475,2.274])g.box(0,y,0,.146,.081,span,green)
    for(const k of sides){
      g.cyl(0,1.148,k*span/2,.067,.079,2.296,green,10)
      g.cyl(0,2.288,k*span/2,.092,.092,.103,iron,12)
      g.ball(0,2.397,k*span/2,.087,.105,.087,brass)
    }
    g.obstacle(0,0,.188,span+.146)
  }
}

export function stableCourtRooms(brick,source){
  for(const [name,id,bays,entries,floor,rise] of [
    ['east','east-stalls',5,[1,3],3.474,1.847],
    ['west','west-stalls',6,[1,4],3.276,1.567],
    ['loft','hay-loft',3,[1],3.63,1.742]
  ]){
    const [from,to,end]=yardPlans[name],level=yardLevel[name]
    const width=Math.hypot(to[0]-from[0],to[1]-from[1]),depth=Math.hypot(to[0]-end[0],to[1]-end[1])
    const station=i=>((i+.5)/bays-.5)*width
    const doors=entries.map(bay=>({bay,x:station(bay),z:0,width:2.211,length:1.288,level:level-.123,rear:false}))
    const {floorFrame:f}=industrialRange({period:1907,wall:brick,levels:1,graded:true,source,
      inferred:'Stall divisions, mangers, feed storage and roof heights inferred within the old plots.',
      id:'lion-brewery/'+id,from,to,depth,bays,doors:entries,rearDoors:[],floor,rise,segmental:name!=='east',
      ends:name==='east'?[-1]:sides,workroom:{level,doors,ceiling:floor-.082,openRoof:true,
        lamps:entries.map(i=>[station(i),2.646,-1.158])}})
    if(name==='loft'){
      for(const k of sides){
        const p=face(f,k*2.956,-2.362)
        for(let j=-1;j<=1;j++)for(let i=0;i<3;i++)for(let m=0;m<3-(j&&i===2?1:0);m++)
          feedBale(p,j*1.094,m*.506,(i-1)*.738)
        p.obstacle(0,0,3.309,2.249)
      }
    }else{
      looseBoxes(f,bays,depth,width)
      // Two occupied boxes. Keep the body clear of the head stall.
      f.obstacle(station(2),1.98-depth,.863,2.097)
    }
  }
  const [a,b]=yardPlans.west
  const bay=run(...a,...b)
  const f=placed(bay,0,.831,0,groundLevel(bay,0,.831))
  stoneTrough(f,2.447,.832,.761,.686,stone,'#586359')
  f.obstacle(0,0,2.467,.844)
}
