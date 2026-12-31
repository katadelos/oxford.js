import {Color} from 'three'
import {run,face,groundLevel,pi,sides} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {mouldings} from '../../architecture/nearby.js'
import {carving} from '../../architecture/ornament/relief.js'
import {revolve} from '../../architecture/geometry/surfaces.js'
import {spray} from '../../architecture/beddingPlants.js'
import {flowerBox} from './cornmarketEastJoinery.js'
import {ivy} from '../../landscape/shoots.js'
import {standard,shrub} from '../../landscape/trees.js'
import {parcel,gravel} from '../../landscape/cover.js'
import {world,angle} from '../../survey/southRoads.js'
import {layFlag} from '../../survey/streetProfile.js'
import {layPaving} from '../../survey/flagstones.js'
import {pitchedCobbles} from '../../survey/pitchedCobbles.js'

const timber=material('wood','#4a392c'),rail=material('paint','#413c33')
const iron=material('iron','#383631'),ash=material('weatheredAshlar','#b7aa8a')
const bark=material('wood','#63513a'),cream='#e8dbc1',dark='#3a4234'
const earth={colour:'#564932',height:.067,priority:27}
const flags=[0,5,3,2,6,4,1,2,7]
const clay=reliefColour('#925839','tile')

// A clay rim over a narrower foot. Keep the surface of the soil below
// the lip so that the pots on the further step can be seen from above.
function pot(f,x,z,r,seed){
  const h=1.82*r,y=groundLevel(f,x,z)+.059
  const profile=[[0,.633],[.077,.697],[.72,.922],[.744,.99],[.918,1],[.956,.983],
    [.965,.884],[.923,.857],[.825,.84]]
  revolve(f,clay,profile.map(([v,w])=>[y+h*v,w*r]),{x,z,steps:20,range:110,creases:[1,2,3,4,6]})
  f.cyl(x,y+h*.817,z,.854*r,.823*r,h*.047,'#534432',18)
  for(let i=0;i<3;i++){
    const t=seed+2.084*i
    spray(f,x+.47*r*Math.cos(t),y+h*.824,z+.47*r*Math.sin(t),seed+i,['#9e392e','#d4b079','#bc6552'][i])
  }
  f.obstacle(x,z,r*1.59,r*1.59)
}

// Taunt's low green fringe on the right of POX0089657 has arching
// fronds. Alternate the pinnae along a stem which droops at its tip.
const green=['#3a5933','#62763f','#566f3a','#475d2d'].map(c=>new Color(c))
function fern(f,x,z,h){
  const y=groundLevel(f,x,z)
  const draw=mouldings(f,75)
  for(let i=0;i<10;i++){
    const a=2.4*i,u=Math.sin(a),v=Math.cos(a),reach=h*(.87-.061*i)
    const mid=t=>[x+u*t*reach,y+h*((1.72+i*.064)*t-1.413*t*t),z+v*t*reach]
    const rachis=carving(f,{colour:'#737732',range:75})
    rachis.tube(Array.from({length:11},(_,j)=>mid(j/10)),.0036,{steps:4})
    for(let j=0;j<21;j++){
      const t=.154+.039*j,k=j%2?1:-1,[a,b,c]=mid(t)
      const width=.162*h*Math.sin(pi*(t+.064))**.529
      const p=(s,q,d)=>[a+width*(v*k*s+u*q),b+width*d,c+width*(-u*k*s+v*q)]
      const l=p(0,0,0),m=p(.544,.098,.169),n=p(1,.479,-.087),r=p(.478,.433,.143)
      for(const row of [[l,m,n,r],[r,n,m,l]])draw(green[(i+j)%4],...row)
    }
  }
}

function tendril(f,x,y,z,r,points){
  const g=carving(f,{x,y,z,range:135,colour:bark})
  g.tube(points,r,{steps:7,scale:t=>1-.87*t})
}

// Pale flags, rubbed cobble heads and a sunken watercourse. Register
// each walking surface in the same frame and at the same rise as its mesh.
function paving(f,start,end,apron=.061){
  const data=[],line=[f.survey(0,start),f.survey(0,end)]
  const rise=z=>.047+apron*Math.max(0,1-(z-start)/1.271)
  function strip(l,r,a,b,kind='flag'){
    const channel=kind==='drain',level=z=>rise(z)-(channel?.009:0)
    const top=(x,z)=>groundLevel(f,x,z)+level(z)
    layFlag(...world(...f.survey((l+r)/2,(a+b)/2)),f.yaw-angle,r-l,b-a,0,line,level(a),level(b))
    if(kind==='cobble')return pitchedCobbles(f,l,r,a,b,top,Math.round(172*l+219*b))
    const n=Math.max(1,Math.round((b-a)/(channel?.314:.777)))
    const p=(x,z)=>[x,top(x,z),z]
    for(let j=0;j<n;j++){
      const u=a+j*(b-a)/n,v=a+(j+1)*(b-a)/n
      if(channel)data.push(...p(l,v),...p(l,u),...p(r,u),...p(r,v),9)
      else data.push(...p(l,u),...p(r,u),...p(r,v),...p(l,v),flags[j%flags.length])
    }
  }
  return {strip,finish:()=>layPaving(f,data)}
}

function palings(f,width,h){
  for(const y of [h*.228,h*.751])f.box(0,y,-.041,width,.083,.061,timber)
  const n=Math.round(width/.137),pitch=width/n
  for(let i=0;i<n;i++){
    const x=pitch*(i+.5)-width/2
    f.box(x,h/2,.014,.091,h,.046,rail)
    f.gable(x,h,.014,.046,.055,.091,rail,pi/2)
    for(const y of [h*.228,h*.751])f.ball(x,y,.039,.007,.007,.005,iron)
  }
  for(const k of sides){
    f.box(k*(width/2-.061),h*.506,0,.119,h+.152,.132,timber)
    f.box(k*(width/2-.061),h+.097,0,.144,.039,.161,timber)
  }
  f.obstacle(0,0,width,.142)
}

function board(f,x){
  // Taunt, both 1913 views. A small projecting board above the side
  // door. Typewriting is recorded. Lettering and colour are inferred.
  const g=face(f,x,.472,pi/2)
  g.box(0,3.063,0,.963,.049,.051,iron)
  g.beam(.472,2.824,0,.067,3.063,0,.032,iron)
  for(const k of sides){
    g.box(k*.28,2.991,0,.026,.163,.024,iron)
    g.box(k*.416,2.787,0,.034,.375,.064,timber)
    g.box(0,2.787+.164*k,0,.807,.029,.063,timber)
    g.sign('TYPEWRITING',0,2.787,k*.023,.805,.308,dark,cream,k<0?pi:0)
  }
  g.box(0,2.787,0,.783,.314,.039,timber)
}

// Brooks' Yard, 1913. OS north, the east boundary and end of the
// cottage. Taunt POX0116736 looks out from the coachway, POX0089657
// looks back from the wicket. Keep the hanging curtain at the entrance
// well in front of the trees, with light behind the thinner stems.
export function brooksGarden(drive,end,office,back){
  const f=drive.rear,edge=run(709.475,-10.438,708.319,2.546)
  const wall=edge.w
  parcel([[-1.84,-7.48],[1.659,-7.48],[1.649,15.94],[-2.015,16.05]].map(p=>f.survey(...p)),
    {...gravel,colour:'#a0927b'})
  const {strip,finish}=paving(f,-7.48,15.8)
  for(const [l,r] of [[-1.296,-.782],[-.782,.797],[.797,1.304]]){
    for(const [a,b] of [[-7.48,-6.206],[-6.206,-.047]])strip(l,r,a,b,l<-.78&&r>0?'cobble':'flag')
  }
  for(const [a,b,l,r] of [[0,1.828,-1.183,-.791],[1.828,3.888,-1.181,-.529],
    [3.888,5.214,-1.168,-.717],[5.214,6.348,-1.112,-.413],[6.348,9.287,-1.1,-.782],
    [9.287,10.593,-1.117,-.561]])strip(l,r,a,b)
  finish()

  edge.box(0,.861,0,wall,2.994,.302,material('rubble','#a18d71'))
  edge.box(0,2.371,0,wall,.124,.343,ash)
  edge.obstacle(0,0,wall,.303)
  parcel([[-wall/2,.11],[wall/2,.11],[wall/2,.642],[1.71,.707],[-1.846,.555],[-wall/2,.472]]
    .map(p=>edge.survey(...p)),earth)
  edge.box(0,.021,.576,wall,.137,.063,timber)
  for(const [x,h] of [[-5.19,.373],[-4.36,.526],[-2.731,.477],[-1.699,.544],[.385,.529],[1.04,.673],
    [2.823,.619],[4.213,.486],[5.418,.675],[5.977,.438]])fern(edge,x,.431,h)
  for(const [x,h] of [[-5.433,1.02],[-4.154,1.285],[-3.418,1.075],[-1.971,1.469],
    [-.534,1.785],[.276,1.343],[1.688,1.532],[2.754,1.071],[3.671,1.882],[5.781,1.142]])
    shrub(edge,x,.284,h,{level:true})
  for(const [x,height,spread] of [[-2.694,4.35,.587],[1.246,4.867,.623],[4.692,4.359,.699]])
    standard(edge,x,.299,height,'orchard',{spread,diameter:.025})
  for(const [x,hand] of [[-5.89,1],[-3.41,-1],[.21,1],[3.91,-1],[5.84,-1]]){
    tendril(edge,x,0,.177,.036,[[0,0,0],[.077,.44,0],[-.05,1.203,.032],[hand*.23,1.894,.019],
      [hand*.46,2.32,.061],[hand*1.133,2.56,0]])
  }
  ivy(edge,[[-5.683,1.376,.19,.847,1.395],[-5.241,2.219,.26,1.231,1.083],[-4.572,1.274,.174,.551,1.231],
    [-3.212,2.096,.202,1.264,.789],[-2.711,.889,.18,.855,.839],[-1.186,1.788,.209,1.263,.847],
    [.331,1.906,.172,1.07,.877],[1.848,2.318,.147,1.484,.793],[3.24,1.111,.223,.736,1.109],
    [3.936,2.312,.217,1.267,.978],[5.741,1.448,.189,.838,1.387]])
  // Strands trail from the beam almost to the ground. The second
  // tier sits out over the planting bed, leaving the walk clear.
  const near=face(edge,-wall/2+.118,0,-pi/2)
  for(const [x,h] of [[.268,2.834],[.412,2.27],[.613,1.721],[.827,.976]]){
    tendril(near,x,3.07,.094,.011,[[0,0,0],[.04,-.426,.028],[-.056,-h*.78,.061],[-.034,-h,.086]])
    ivy(near,[[x,3.07-h/2,.107,.139,h/2]])
  }
  ivy(f,[[-1.56,3.157,.048,.346,2.794],[-1.316,5.933,.061,.632,2.492],
    [.974,3.882,.042,.452,.871],[1.531,3.884,.044,.346,3.167],[1.24,7.139,.083,.505,1.897],
    [.277,6.171,.055,1.253,.49],[-.147,8.574,.073,1.612,.487]])
  ivy(end,[[-1.618,2.264,.056,.464,2.22],[-.761,4.611,.049,.918,3.531],[-2.556,4.736,.056,.536,2.346],
    [-3.691,2.786,.086,1.587,.431],[-5.256,2.534,.073,.549,2.525],[-4.717,6.653,.049,1.371,1.816]])

  board(office,2.052)
  office.box(.606,.542,.127,3.044,.113,.313,timber)
  office.box(.592,2.287,.099,3.056,.104,.249,timber)
  office.box(2.714,2.392,.267,1.284,.075,.622,timber,0,0,0,.125)
  for(const k of sides)office.beam(2.713+k*.544,2.033,.018,2.713+k*.544,2.377,.454,.052,timber)
  ivy(office,[[-3.657,2.495,.048,.629,2.527],[-2.415,2.491,.083,1.341,.438],
    [-1.322,1.963,.086,.414,1.962],[-.401,3.711,.032,1.158,1.823],
    [.736,2.554,.111,1.175,.295],[1.937,2.097,.111,.243,.647],
    [3.579,2.41,.053,.517,2.406],[2.855,4.88,.048,1.01,.502]])
  tendril(office,-1.326,0,.124,.033,[[0,0,0],[-.072,.65,0],[.023,1.677,.017],[.18,2.222,.068],
    [.937,2.4,.062],[1.72,2.497,.032],[2.776,2.366,.06]])
  for(const [x,r,i] of [[3.526,.208,3],[1.921,.171,5],[-1.156,.186,4],[-1.573,.131,2]])
    pot(office,x,.261,r,i)
  // Garden break behind the last step. Retain a way round to the
  // service door and give the gable a dark foreground in both views.
  palings(face(f,-.847,12.793,pi),1.244,1.193)
  palings(face(f,1.213,12.957,pi),.761,1.193)
  shrub(f,-1.067,13.622,1.312,{level:true})
  shrub(f,1.247,13.459,.921,{level:true})
  standard(f,1.157,14.382,5.58,'maple',{diameter:.036,spread:.635})
  ivy(back,[[6.041,3.177,.04,1.465,3.214],[5.164,5.626,.05,1.667,.994],
    [4.183,3.167,.057,1.464,.743],[2.832,4.718,.058,.669,2.814],
    [2.042,2.143,.041,.667,2.152],[2.601,5.91,.041,1.631,.759]])
  ivy(office,[[-3.393,2.244,.137,.562,2.26],[-3.261,4.423,.147,.719,1.086],
    [-2.801,2.603,.168,.937,.331],[3.655,1.796,.173,.429,1.74]])
  ivy(end,[[-5.045,1.815,.186,.509,1.749],[-2.297,3.186,.115,1.022,.51],
    [-1.194,1.187,.092,.716,1.137]])
}

// Bath Place, Taunt POX0143783, August 1908. The paving doesn't run
// down the middle. A strip of flags on the tenement side, cross slabs
// to each door, pitched stones and the little gutter along the west
// range. The flags swing back to the middle at the Turf (POX0103878).
function bathWalk(){
  const f=run(650.375,-18.875,655.1,-18.594)
  const {strip,finish}=paving(f,0,40.3)
  parcel([[-2.67,0],[1.682,0],[2.48,22],[1.83,35.1],[1.932,40.375],[-1.743,40.471]]
    .map(p=>f.survey(...p)),{...gravel,colour:'#918376'})
  for(const [l,r,a,b] of [[-1.86,1.072,0,6.812],[-1.69,1.716,6.812,11.688],[-.991,1.823,11.688,16.232],
    [-1.187,1.86,16.232,21.302],[-.466,.464,21.302,21.984],[-1.113,1.52,21.984,26.12],
    [-1.411,1.491,26.12,34.172],[-.775,.782,34.172,37.958],[-1.235,1.257,37.958,40.3]]){
    const doors=[2.096,7.909,12.636,16.941].filter(z=>a<z&&z<b)
    const narrow=a===21.302||a===34.172
    const mid=a<21.302?.376:0
    const x=mid-.295,u=mid+.295
    strip(x,u,a,b)
    const edge=narrow?l:-.871
    if(!narrow){
      strip(edge,edge+.152,a,b,'drain')
      strip(l,edge,a,b,'cobble')
    }
    strip(narrow?l:edge+.152,x,a,b,'cobble')
    let cursor=a
    for(const z of doors){
      strip(u,r,cursor,z-.489,'cobble')
      strip(u,r,z-.489,z+.489)
      cursor=z+.489
    }
    strip(u,r,cursor,b,'cobble')
  }
  finish()
  // Turn at the end of the arch and take the pale walk to the inn.
  // Keep the north edge back from the cellar and step. Paving in
  // this short return is inferred from Minn's north entrance.
  const front=run(649.244,20.246,649.159,22.29)
  const yard=paving(front,0,9.287,0)
  yard.strip(-1.738,-.309,0,7.039,'cobble')
  yard.strip(-.309,.309,0,9.287)
  yard.strip(.309,.476,0,9.287,'drain')
  yard.strip(.476,1.157,0,9.287,'cobble')
  yard.finish()
  parcel([[638.913,19.164],[649.117,19.24],[650.233,22.875],[639.524,22.45]],
    {...gravel,colour:'#8f846f'})
}

function lantern(f,x){
  // POX0143783, the dark lantern on the west corner, clear of the
  // lower window and over the drain. Iron stay and dimensions inferred.
  const q=face(f,x,.471)
  q.box(0,3.128,-.246,.042,.047,.578,iron)
  q.beam(0,3.361,-.476,0,3.134,.001,.025,iron)
  q.cyl(0,3.037,.026,.021,.021,.192,iron,8)
  q.cyl(0,2.898,.026,.061,.283,.129,iron,4,0,0,pi/4)
  q.cyl(0,2.646,.026,.246,.173,.381,{gas:'#ecd59f'},4,0,0,pi/4)
  for(const k of sides)for(const j of sides)q.beam(k*.174,2.843,.026+j*.174,k*.122,2.456,.026+j*.122,.018,iron)
  for(const [y,w] of [[2.84,.405],[2.456,.303]])q.box(0,y,.026,w,.024,w,iron)
  q.cyl(0,2.407,.026,.196,.024,.107,iron,4,0,0,pi/4)
  q.ball(0,2.333,.026,.033,.042,.033,iron)
}

// 1913. POX0116741 shows an open gate and climber trained over the
// near door. POX0143783 adds the two pots, hanging boxes and a much
// leafier garden behind the palings. POX0103877, reversed, separates
// the gate from the long fence. Plant types and colours are choices.
export function bathGarden(f,west,fence,flank,bridge){
  bathWalk()
  for(const [i,x] of [-5.72,-1.012,3.293].entries()){
    const g=face(f,x,0)
    g.box(0,2.129,.189,1.112,.056,.474,timber,0,0,0,.123)
    g.box(0,2.161,.178,1.173,.034,.492,material('lead','#656465'),0,0,0,.123)
    for(const k of sides){
      g.beam(k*.461,1.913,.018,k*.461,2.076,.329,.049,timber)
      g.box(k*.461,2.079,.151,.052,.074,.329,timber)
    }
    if(i===0){
      pot(g,.695,.312,.201,4)
      pot(g,1.197,.221,.152,2)
    }
  }
  const near=run(654.077,-18.913,654.052,-16.283)
  ivy(near,[[.839,1.754,.073,.442,1.704],[.113,2.58,.116,.721,.483],
    [-.737,2.046,.102,.301,.592],[.123,3.047,.132,.522,.286]])
  tendril(near,.813,0,.066,.023,[[0,0,0],[-.051,.694,.027],[.054,1.873,.049],
    [-.02,2.321,.062],[-.282,2.553,.058],[-1.087,2.723,.047]])
  ivy(f,[[5.951,2.836,.067,.613,2.724],[5.188,4.653,.044,.562,1.145],[4.652,2.582,.055,.953,.342],
    [3.11,2.903,.064,.601,1.281],[5.919,5.886,.092,.572,1.209]])
  for(const x of [3.377,4.954])flowerBox(f,x,2.785,.196,1.002)
  lantern(west,-6.872)

  for(const posts of [[650.783,2.632,649.747,2.554],[653.61,2.781,652.159,2.691]]){
    const gate=run(...posts)
    palings(gate,gate.w,1.078)
  }
  // A cleft between the trees shows the facing windows behind the
  // garden. At the end of the fence the last bough masks just one
  // light of the projecting room over the way.
  const half=fence.w/2
  parcel([[653.564,2.903],[653.752,4.679],[653.052,15.353],[652.347,15.197],[652.979,5.187],[652.253,3.007]],earth)
  for(const [x,z,h,spread] of [[-half-1.541,.262,3.712,.692],[-3.118,-.176,4.747,.599],
    [.244,-.233,3.961,.582],[3.047,-.173,4.275,.692]])standard(fence,x,z,h,'orchard',{diameter:.025,spread})
  for(const [x,z,h] of [[-half-1.441,.634,1.187],[-half-1.193,.08,1.662],[-half-.652,-.141,1.039],
    [-4.872,-.147,1.71],[-3.233,-.116,1.31],[-1.274,-.113,1.864],[1.082,-.136,1.881],
    [2.381,-.173,1.352],[3.779,-.241,1.576],[4.637,-.193,1.494]])shrub(fence,x,z,h,{level:true})
  ivy(fence,[[-4.687,1.264,.092,.782,.514],[-3.81,1.419,.086,.944,.31],
    [-1.187,1.418,.084,1.18,.571],[1.849,1.426,.093,.587,.348],[3.128,1.583,.1,.669,.531]])
  for(let i=0;i<8;i++){
    const q=face(fence,fence.w*(i/7-.5),0)
    q.box(0,.723,-.068,.102,1.716,.134,timber)
    q.box(0,1.589,-.068,.137,.047,.154,timber)
  }
  for(const x of [1.071,4.089])for(const k of sides){
    flank.box(x+k*.871,1.411,.081,.346,1.358,.057,rail)
    for(const y of [.927,1.847])flank.box(x+k*.871,y,.114,.318,.049,.018,iron)
  }
  // A small oak frame round the existing fascia over the passage.
  for(const k of sides){
    bridge.front.box(k*.947,3.158,.21,.047,.79,.049,timber)
    bridge.front.box(0,3.158+k*.384,.21,1.916,.04,.049,timber)
  }
}
