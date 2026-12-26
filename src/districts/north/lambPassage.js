import {Color,BufferGeometry,Float32BufferAttribute,Mesh,MeshLambertMaterial} from 'three'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {face,groundLevel,gradedSill,pi,pitch,run,sides} from '../../architecture/range.js'
import {quadRange} from '../../architecture/masonry/quadRange.js'
import {roofOnPlan} from '../../architecture/roofs/planRoof.js'
import {gutter,downpipe} from '../../architecture/roofs/rainwater.js'
import {loft,sweep} from '../../architecture/geometry/surfaces.js'
import {historicDoor} from '../../architecture/craft/historicDoor.js'
import {mouldings} from '../../architecture/nearby.js'
import {detailRanges,retain} from '../../core/placement.js'
import {site} from '../../core/site.js'
import {world} from '../../survey/southRoads.js'
import {mitres} from '../../survey/streetProfile.js'
import {heightAt} from '../../landscape/terrain.js'
import {setts} from '../../landscape/sett.js'
import {broadleaf,gardenTree,shrub} from '../../landscape/trees.js'
import {parcel,path,gravel,lawn} from '../../landscape/cover.js'
import {passageSections as sections} from './lambPassagePlan.js'
import {covered,paving} from './lambLevels.js'

const rough=material('rubble','#b6a589'),lime=material('render','#d1c2a5')
const brick=material('brick','#965d48'),stone=material('ashlar','#c0ad8d')
const oak='#634533',paint='#e0d4ba',green='#38443b',iron='#373631',lead='#555453'
const slates=material('slate','#595a58')
const evidence='POX0582097 (OS 1:500, 1876), OS north plate, POX0144747 (Minn c.1900). '
const inferred='1911 finishes, heights, stable doors and hidden elevations.'
const mix=([x,y],[a,b],u)=>[x+u*(a-x),y+u*(b-y)]
const length=([x,y],[a,b])=>Math.hypot(a-x,b-y)
const north=sections.map(pair=>pair[0]),south=sections.map(pair=>pair[1])

// SJCA BUNDLE12/210A, 1935 and 1936, as existing (22/02817/LBC,
// Appendix A1–2). Use the old kitchen sash, larder, store door and
// two small high lights. The new bank of lavatory windows and the
// replacement slate pitch in Crawley's 1967 and 1970 views are later.
function service(inn,id,start,end,eaves,rise,wall,cover){
  const w=end-start,d=4.64,f=face(inn,.34,-(start+end)/2,pi/2)
  const b=building(f,{id:'st-giles/east/12/'+id,period:1911,width:w,depth:d,eaves,
    from:f.survey(-w/2,0),to:f.survey(w/2,0),wall,roof:{kind:'pitched',rise,cover},
    blindWalls:{left:'Against the adjoining range.',right:'Party gable.',
      rear:'Blank service wall on the boundary of No 13.'},
    source:evidence+'SJCA BUNDLE12/210A. POX0108620, POX0105613 for retained openings.',inferred})
  f.box(0,eaves/2-.45,-(d+.16)/2,w,eaves+.9,d-.16,wall)
  f.block(0,-d/2,w,d)
  return b.elevation('front',f,{base:-.9,skin:true})
}

function rain(f,x,y){
  const colour=new Color(iron),h=groundLevel(f,x,.31)+.15
  gutter(f,{colour,path:[[-f.w/2,y+.022,.076],[f.w/2,y-.012,.076]]})
  downpipe(retain(f,'downpipe'),{colour,head:false,radius:.041,
    path:[[x,y-.046,.174],[x,y-.21,.174],[x,y-.35,.086],[x,h+.109,.086],[x,h,.265]]})
  const g=retain(face(f,x,.334),'gully')
  g.box(0,h-.109,0,.272,.044,.306,iron)
  for(let i=-2;i<=2;i++)g.box(i*.051,h-.08,0,.019,.015,.299,lead)
}

// The deep thatched brow stops either side of a projecting hay door.
// Its steep cheeks and narrow slate cap return into the pitch. Minn
// shows the shadow underneath and the shutter standing out to the left.
function loftDoor(f,x){
  f.part('loft',{x,y:3.48,width:1.36,height:2.12,kind:'hatch'})
  const g=retain(face(f,x,.37),'loft')
  g.box(0,2.486,-.22,1.36,.115,.52,oak)
  for(const k of sides){
    g.box(k*.639,3.334,-.164,.095,1.645,.372,oak)
    g.box(k*.626,3.34,-.567,.106,1.62,.855,lime)
    g.beam(k*.722,4.086,.072,0,4.556,.072,.078,oak)
  }
  g.gable(0,4.136,-.076,.162,.42,1.352,lime,pi/2)
  g.box(0,4.1,-.083,1.332,.106,.165,oak)
  const draw=mouldings(g,640),c=new Color(lime.tint)
  for(const k of sides){
    const u=k*.676
    draw(c,[u,2.51,-.37],[u,4.16,-.37],[u,4.16,-1.76])
    draw(c,[u,4.16,-.143],[u,4.16,-1.76],[0,4.56,-2.11],[0,4.56,-.143])
    g.box(k*.381,4.354,-1.02,.902,.092,2.35,slates,0,-k*.535)
    for(let j=0;j<4;j++)g.box(k*(.199+j*.15),4.532-j*.089,-.99,.042,.045,2.329,lead,0,-k*.535)
  }
  g.box(0,4.616,-.98,.139,.095,2.376,lead)
  // Recessed opening and a boarded leaf hung from the west jamb.
  g.box(0,3.334,-.327,1.194,1.589,.055,'#41362b')
  const leaf=face(g,-.585,-.026,-.36)
  for(let j=0;j<8;j++)leaf.box(.075+j*.147,3.32,0,.144,1.525,.054,'#75604a')
  for(const y of [2.78,3.89]){
    leaf.box(.57,y,-.038,1.129,.102,.049,oak)
    leaf.box(.351,y,.034,.767,.049,.018,iron)
    g.cyl(-.594,y,-.015,.021,.021,.146,iron,8)
  }
  leaf.beam(.08,2.83,-.051,1.07,3.84,-.051,.071,oak)
}

function storeRoof(f){
  const a=f.w/2,cut=.609
  // Roll the thatch down over the plate. An opening through the
  // outer slope lets the loft jambs continue to their sill.
  const straw=new Color('#90795a')
  function strip(l,r,k,short){
    const cross=short?[[1.36,3.75],[.53,4.57],[.12,5.04],[0,5.08],[0,4.85],[1.36,3.46]]:
      [[2.64,2.26],[2.62,2.47],[2.53,2.6],[.53,4.57],[.12,5.04],[0,5.08],[0,4.85],[2.37,2.32]]
    loft(f,straw,[l,r].map(x=>cross.map(([u,y])=>[x,y,-2.32+k*u])),{caps:true,smooth:false,range:1500})
  }
  strip(-a,a,-1,false)
  strip(-a,cut-.645,1,false)
  strip(cut-.645,cut+.645,1,true)
  strip(cut+.645,a,1,false)
  for(const k of sides)f.gable(k*(a-.084),2.52,-2.32,.168,2.477,4.64,lime)
  f.box(0,5.035,-2.32,f.w+.037,.173,.276,'#816e50')
  loftDoor(f,cut)
}

function oldKitchen(inn){
  const f=service(inn,'kitchen',18.55,23.15,3.07,2.28,lime,slates)
  f.opening({id:'kitchen-sash',x:-.35,y:1.62,width:1.05,height:1.44,lights:2,rows:4,kind:'sash'})
  f.opening({id:'scullery',x:1.26,y:1.71,width:.91,height:1.05,lights:2,rows:3,kind:'casement'})
  pitch(f,0,3.07,-2.32,f.w,4.64,2.28,slates,lime,[1])
  rain(f,1.973,2.969)
  const loft=service(inn,'store',23.15,30,2.62,2.45,material('render','#bfae90'),'thatch')
  loft.opening({id:'larder',x:-2.03,y:1.64,width:.654,height:.849,lights:2,rows:2,kind:'fixed'})
  for(const [i,x] of [1.26,2.47].entries())
    loft.opening({id:'light-'+i,x,y:1.535,width:.541,height:.835,lights:1,rows:2,kind:'fixed'})
  const x=-.39,sill=gradedSill(loft,x,1.08,.089)
  historicDoor(loft,{id:'store',x,sill,width:1.031,height:2.04,head:'square',paint:oak,
    trim:'#80694e',profile:[[-.021,-.114],[-.021,.018],[.055,.019],[.061,-.009]]})
  loft.box(x,sill-.089,.01,1.19,.178,.32,stone)
  // Six broad lower boards beneath the hoist.
  for(let i=0;i<6;i++)loft.box(.609,.198+i*.225,.018,.771,.23,.051,'#9e8769',0,0,.077)
  storeRoof(loft)
}

// Trace the two bands of pitchers and the low drainage channel through
// both bends. The middle is worn and paler in Minn's east-to-west view.
// Use a single continuous sett mesh on the same surface as the walker.
function pave(){
  const f=site(238,-280,238,-280),positions=[],uv=[],indices=[],colours=[]
  const tones=[.79,.81,.66,.6,.83,.97,1.08,1.08,1.08,.94,.76,.75]
  const scale=4*Math.hypot(.9,9.35),coveredTint=new Color('#d9caba')
  function course(A,B){
    const d=length(A,B)
    const cuts=[0,.33,.475,.526,.588,.632,.35*d,.52*d,.72*d,d-.41,d-.29,d]
    for(const [j,t] of cuts.entries()){
      const [x,z]=mix(A,B,t/d),y=heightAt(...world(x,z))+paving
      const i=positions.length/3,n=cuts.length,c=tones[j]
      positions.push(x,y-f.datum,z)
      const a=x-208.42,b=z+281.125,v=(.9*b-9.35*a)/scale
      uv.push((.9*a+9.35*b)/scale,v)
      // Same bedding, scale and tint as the last course under the inn.
      const fade=Math.max(0,Math.min(1,1+(4*v+covered)/2.84))
      colours.push(c*(1-fade)+coveredTint.r*fade,c*.92*(1-fade)+coveredTint.g*fade,c*.83*(1-fade)+coveredTint.b*fade)
      if(i>=n&&j)indices.push(i-n-1,i-n,i-1,i-1,i-n,i)
    }
  }
  course(...sections[0])
  for(let i=1;i<sections.length;i++){
    const [a,b]=sections[i-1],[c,d]=sections[i]
    const n=Math.ceil(Math.max(length(a,c),length(b,d))/.41)
    for(let k=1;k<=n;k++)course(mix(a,c,k/n),mix(b,d,k/n))
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(positions,3))
  g.setAttribute('uv',new Float32BufferAttribute(uv,2))
  g.setAttribute('color',new Float32BufferAttribute(colours,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  const road=new Mesh(g,new MeshLambertMaterial({map:setts(),vertexColors:true}))
  road.receiveShadow=true
  f.add(road)
}

// Wall coordinates are on the public face. The chamfer and the two
// sloping faces of the coping turn together, including the short splays.
function boundary(points,side,h,finish,depth=.39){
  const normals=mitres(points),half=depth/2
  const line=points.map(([x,z],i)=>[x+normals[i][0]*side*half,z+normals[i][1]*side*half])
  const [a,b]=line[0],f=site(a,b,a,b)
  for(let i=1;i<line.length;i++){
    const s=run(...line[i-1],...line[i]),top=h+f.datum-s.datum
    s.box(0,(top-.76)/2,0,s.w+.048,top+.76,depth,finish)
    s.block(0,0,s.w,depth)
  }
  const w=half+.043,course=line.map(([x,z])=>[x,h,z])
  if(finish===brick){
    const p=half+.019
    sweep(f,new Color('#784a3b'),course,[[-p,-.168],[-p,-.009],[p,-.009],[p,-.168]],
      {closed:true,caps:true,range:800})
  }
  sweep(f,new Color(finish===rough?'#b7a587':'#af987c'),course,
    [[-w,-.008],[-w,.068],[-w+.024,.091],[0,.142],[w-.024,.091],[w,.068],[w,-.008]],
    {closed:true,caps:true,range:800})
}

// P. and its small rectangle against the south wall, OS 1876. A
// wall-backed cast-iron lift pump is an interpretation of the symbol.
function pump(){
  const f=retain(run(...south[4],...south[5]),'pump')
  const y=groundLevel(f,0,-.23)+paving
  f.box(0,y+.023,-.274,.756,.063,.614,stone)
  f.cyl(0,y+.706,-.155,.103,.129,1.369,iron,12)
  for(const [v,r] of [[.113,.165],[.377,.132],[1.12,.118],[1.389,.123]])
    f.cyl(0,y+v,-.155,r,r,.069,iron,12)
  f.cyl(0,y+1.469,-.155,.027,.12,.126,iron,12)
  f.beam(0,y+.963,-.206,0,y+.89,-.437,.078,iron)
  f.cyl(0,y+.834,-.436,.041,.053,.16,iron,10)
  f.beam(0,y+1.39,-.155,.24,y+1.47,-.155,.037,iron)
  f.beam(.24,y+1.47,-.155,.446,y+.86,-.209,.043,iron)
  f.ball(.446,y+.84,-.209,.049,.068,.049,iron)
  f.obstacle(.085,-.204,.68,.433)
}

function gardens(s,inn){
  // Middleton's own blind lane wall continues beyond the coachway.
  // Close only the little return to that wall and start the garden at
  // its eastern arris. Crawley POX0105614 shows the brick and rubble
  // sides exchanging places on the turn towards Museum Road.
  inn.box(4.608,1.44,-6.181,.36,3.825,.122,lime)
  inn.obstacle(4.608,-6.181,.36,.122)
  const turn=[263.07,-263.67]
  boundary(south.slice(3,8),1,2.39,rough)
  boundary([...south.slice(7,14),turn],1,2.07,brick,.32)
  pump()
  // Single overhanging tree at the yard entrance, and the path around
  // the enclosed garden. Retain the low fork over the lane (POX0108620).
  parcel([south[3],...south.slice(4,14),turn,[237,-259.76],[226.2,-263]],lawn)
  path([[226,-276.57],[232.8,-276.96],[233.49,-272.66],[234.64,-270.67]],.91)
  path([[238.2,-269],[237.07,-275.93],[239.61,-277.31],[252,-277.82],[255.28,-277.31],
    [258.06,-274.41],[261.08,-264.12],[240.05,-261.48],[238.2,-269]],.97)
  broadleaf(s,238.78,-277.86,12.36,true)
  for(const p of [[235,-272,6],[237.63,-272.6,5.2],[249.8,-270.47,7.5],[256.47,-272.28,6.74],
    [242.26,-263.18,6.35],[253.88,-264.52,7.2],[244,-269.95,4.93]])gardenTree(s,...p)
  for(const p of [[236.42,-273,2.8],[237.92,-272.98,2.1],[257.19,-274.33,2.2],[242.71,-263.38,2.14]])shrub(s,...p)
}

// Jackson's Oxford Journal, 8 September 1849, lock-up coach houses
// (Oxford History, St Giles 12–13). The 1876 property lines divide four
// narrow stalls and a wider end bay beyond the gate. Keep their straight
// bearing before the curved arrangement on the later garage site.
function carriage(f,id,x,width){
  const sill=gradedSill(f,x,width,.073)
  historicDoor(f,{id,x,width,sill,height:2.607,paired:true,head:'square',
    trim:'#675140',paint:'#624634',boards:8,
    profile:[[-.017,-.115],[-.017,.017],[.019,.048],[.084,.048],[.095,-.017]]})
  const g=retain(face(f,x,0),id)
  g.box(0,sill-.111,-.038,width+.231,.222,.29,stone)
  g.box(0,sill+2.72,-.029,width+.413,.196,.192,oak)
  for(const k of sides){
    const u=k*(width/2+.133)
    g.cyl(u,sill+.073,.155,.053,.148,.385,iron,8,0,-.29)
  }
}

function stableDoor(f,id,x){
  const sill=gradedSill(f,x,1.29,.084)
  const width=1.222
  f.part(id,{kind:'entrance',x,y:sill+1.131,width,height:2.262,sill,leaf:'boarded',leafHeight:2.262})
  f.aperture({x,width,base:sill,top:sill+2.262,part:id})
  const g=retain(face(f,x,0),id)
  g.box(0,sill-.099,-.019,width+.151,.198,.294,stone)
  g.box(0,sill+2.333,-.062,width+.395,.145,.207,oak)
  for(const k of sides)g.box(k*.595,sill+1.13,-.072,.089,2.269,.166,oak)
  for(const u of [0,1.161]){
    const h=u?1.087:1.143,y=sill+u
    g.box(0,y+h/2,-.127,1.121,h,.073,green)
    for(let j=0;j<7;j++)g.box((j-3)*.158,y+h/2,-.082,.152,h-.017,.037,'#505848')
    for(const v of [y+.153,y+h-.153]){
      g.box(-.224,v,-.056,.694,.052,.027,iron)
      g.cyl(-.563,v,-.033,.024,.024,.178,iron,8)
    }
    g.box(.512,y+h-.241,-.024,.238,.052,.074,iron)
  }
  g.box(0,sill+1.126,-.036,1.113,.066,.119,oak)
}

function stables(inn){
  const a=north[6],b=[272.07,-293.08],back=inn.survey(-4.30,-30)
  const h=3.67,east=[270.71,-297.93]
  // The door lintels sit 76 mm above the window heads. Keep the
  // narrow remnants of the facing between them with their jambs.
  const wall={...rough,finish:rough,memberBand:detailRanges.indexOf(185)}
  const q=quadRange([a,b,east,back],{id:'st-giles/east/12/stables',period:1911,
    wall,eaves:h,roof:{kind:'pitched',rise:1.818,cover:slates},party:[3],
    blindWalls:{rear:'The continuous garden boundary on XXXIII.15.12.',left:'Joins the store.'},
    source:evidence+'Oxford History, livery stable keeper on 1901 census.',inferred})
  const gable={pitch:Infinity}
  roofOnPlan(q.s,{plan:q.plan,y:h,pitch:.749,edges:[{},gable,{},gable],wall:rough,
    colour:slates.tint,thickness:.141})
  const f=q.front,at=v=>v-f.w/2
  f.box(0,h-.097,.05,f.w,.188,.127,oak)
  rain(f,at(13.841),h-.104)
  function light(id,x,w){
    f.opening({id,x,y:1.897,width:w,height:.727,kind:'fixed',lights:3,rows:2,trim:paint})
    retain(f,id).box(x,2.309,.011,w+.154,.12,.114,oak)
  }
  stableDoor(f,'loose-box',at(1.23))
  light('box-light',at(3.414),1.135)
  carriage(f,'carriage',at(6.187),2.712)
  stableDoor(f,'tack',at(9.276))
  light('tack-light',at(11.184),1.232)
  const gate=length(a,north[8])
  for(const [i,d] of [5.21,7.79,10.66,13.59].entries()){
    const x=at(gate+d)
    stableDoor(f,'stall-'+i,x)
    light('stall-light-'+i,x-1.211,.748)
  }
  carriage(f,'end-bay',at(gate+16.594),2.782)
  q.right.opening({id:'yard-light',x:-.135,y:2.193,width:1.197,height:.841,kind:'fixed',lights:3,rows:2})
  const corner=[275.39,-289.74]
  boundary([b,corner],-1,2.15,brick)
  parcel([north[8],b,corner,...north.slice(9).reverse()],gravel)
}

// A break between two short heavy ends on XXXIII.15.12. Hang both
// leaves back into the private yard so the stall fronts can be seen
// through the gate from the public way. Leaf construction inferred.
function gates(){
  const g=run(...north[8],...north[9]),r=g.w/2-.453
  for(const k of sides){
    const x=k*(r+.112),y=groundLevel(g,x)
    g.box(x,y+.819,0,.224,2.807,.233,oak)
    g.box(x,y+2.221,0,.266,.061,.281,lead)
    g.box(k*(g.w/2-.115),y+.815,0,.236,2.484,.395,rough)
    g.box(k*(g.w/2-.115),y+2.088,0,.262,.101,.458,stone)
    g.block(k*(g.w/2-.226),0,.45,.39)
    const h=face(g,k*r,-.093,k*(-pi/2+.079))
    const leaf=retain(h,'yard-gate')
    // Local +x from the post on the left, -x on the right.
    const mid=-k*r/2
    for(let i=0;i<10;i++)leaf.box(-k*(i+.5)*r/10,y+1.008,0,r/10-.004,1.862,.051,oak)
    leaf.beam(-k*.09,y+.302,-.055,-k*(r-.09),y+1.689,-.055,.077,oak)
    for(const v of [y+.246,y+1.762]){
      leaf.box(mid,v,-.055,r,.104,.067,'#76513c')
      leaf.box(mid*.73,v,.041,r*.739,.063,.027,iron)
      leaf.cyl(0,v,.034,.032,.032,.215,iron,9)
    }
    leaf.obstacle(mid,0,r,.14)
  }
}

// L.P. on the Town Plan. The lantern profile is inferred from the
// central Oxford standard. Keep the narrow rails with the glass.
function passageLamp(){
  const f=retain(site(0,0,259.64,-280.50),'passage-lamp')
  const y=paving
  f.cyl(0,y+.16,0,.143,.21,1.06,iron)
  f.cyl(0,y+1.95,0,.057,.092,2.82,iron)
  for(const h of [.73,.86,2.81,3.28])f.cyl(0,y+h,0,.13,.13,.088,iron)
  f.cyl(0,y+3.29,0,.211,.14,.086,iron,4)
  f.cyl(0,y+3.62,0,.308,.19,.64,{gas:'#e3dabc'},4)
  for(const k of sides){
    f.beam(.19*k,y+3.30,0,.32*k,y+3.94,0,.031,iron)
    f.beam(0,y+3.30,.19*k,0,y+3.94,.32*k,.031,iron)
  }
  f.cyl(0,y+4.03,0,.12,.39,.218,iron,4)
  f.cyl(0,y+4.17,0,.082,.12,.11,'#977c45')
  f.obstacle(0,0,.36,.36)
}

function mouth(){
  gates()
  // Post and L.P. are both marked on the old Town Plan. The barrier
  // across the public path photographed in 1970 is omitted.
  boundary([...north.slice(9),[264.66,-283.026],[279,-291.92]],-1,2.173,rough)
  for(const p of [[257.23,-281.122],[257.238,-278.379]]){
    const f=retain(site(0,0,...p),'post')
    f.cyl(0,.409,0,.077,.103,1.116,iron,10)
    f.cyl(0,.917,0,.103,.103,.067,iron,10)
    f.ball(0,.987,0,.088,.08,.088,iron)
    f.obstacle(0,0,.211,.211)
  }
  passageLamp()
  // Short return to the western racquet court and the garden gate.
  const a=[259.41,-274.166],b=[262.24,-274.683]
  const end=run(...a,...b),w=end.w
  for(const k of sides){
    const x=k*(w/2-.135)
    end.box(x,.78,0,.31,2.569,.37,brick)
    end.box(x,2.105,0,.397,.124,.469,stone)
    end.block(x,0,.31,.37)
  }
  const leaf=retain(end,'court-gate'),r=w/2-.296
  leaf.box(0,.92,0,2*r,1.739,.092,material('paint',green))
  end.block(0,0,2*r,.113)
  for(let j=1;j<14;j++)leaf.box((j/7-1)*r,.921,-.049,.014,1.718,.011,'#262e27')
  for(const y of [.29,1.57]){
    leaf.box(0,y,-.078,2*r,.103,.071,oak)
    leaf.box(r-.317,y,-.119,.692,.055,.026,iron)
    leaf.cyl(r+.009,y,-.127,.024,.024,.189,iron,8)
  }
  leaf.beam(r-.051,.332,-.075,-r+.051,1.527,-.075,.093,oak)
  leaf.box(-r+.052,.969,-.067,.227,.048,.043,iron)
  parcel([south[13],a,b,south[14]],gravel)
}

export function lambPassage(s,inn){
  oldKitchen(inn)
  pave()
  gardens(s,inn)
  stables(inn)
  mouth()
}
