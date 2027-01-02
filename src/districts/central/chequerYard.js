// Chequers 1911. The 25-inch OS and Hall’s Oxford Brewery drawing
// 67/C/6/2, 52/02279/A_H. Keep the lavatories dotted for removal,
// the broken line of the eastern boundary, the store doors and the
// short run of steps at the south end of the club room. Heights,
// construction, fittings and store loft inferred. The back exit on
// the plan led down to the passage north of the Town Hall.
import {placed} from '../../core/placement.js'
import {face,sides,pi,run,groundLevel,gradedSill,brickHead} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {brickPanel} from '../../architecture/masonry/brickwork.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {sweep,samples} from '../../architecture/geometry/surfaces.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {yardPoint,kitchenPoint} from '../../survey/chequersKitchen.js'
import {cask} from './hanleySquares.js'
import {turned,pipe,brass,black,steel} from '../north/lambCabinet.js'

const brick=material('brick','#95533c'),stock=material('brick','#985e49')
const stone=material('weatheredAshlar','#c1ad8b'),rubble=material('rubble','#b8ab92')
const green=material('paint','#3a5749'),ivory=material('paint','#dbd0b8')
const slate=material('slate','#595b61'),deal=material('wood','#885c3b'),oak=material('wood','#523b2b')
const cap=stockSection('chequers/coping',[[-.5,-.48],[-.421,-.48],[-.406,-.3],[-.39,-.48],
  [.39,-.48],[.406,-.3],[.421,-.48],[.5,-.48],[.5,.1],[.05,.5],[-.05,.5],[-.5,.1]])(stone)
const line=(a,b)=>run(...yardPoint(...a),...yardPoint(...b))

// Keep the ledges and the compression brace on the inside of the
// yard gates. The two leaves in the store hang on opposed pintles.
function leaf(f,w,h,k,paint){
  const n=Math.ceil(w/.153)
  f.box(0,h/2,-.031,w,h,.026,oak)
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*w/n
    f.box(x,h/2,-.01,w/n-.003,h,.02,paint)
    for(const y of [.189,h-.193])f.ball(x,y,.004,.005,.005,.005,steel)
  }
  for(const y of [.189,h/2,h-.193])f.box(0,y,-.071,w-.049,.136,.054,deal)
  for(const y of [.258,h/2+.068])f.beam(k*(w/2-.078),y,-.069,-k*(w/2-.08),y+h/2-.339,-.069,.076,deal)
  for(const y of [.189,h-.193]){
    f.box(k*.245*w,y,.01,w*.549,.046,.018,black)
    f.box(k*(w/2+.034),y-.049,.014,.048,.183,.024,black)
    f.cyl(k*(w/2+.018),y,.039,.018,.018,.108,black,12)
    f.cyl(k*(w/2+.018),y+.061,.039,.013,.013,.017,steel,12)
    for(const u of [0,.198,.437])f.ball(k*u*w,y,.021,.011,.011,.008,steel)
  }
  const x=-k*(w/2-.103)
  f.box(x,.992,.009,.064,.184,.019,black)
  pipe(f,[[x,.939,.018],[x,.939,.064],[x,.972,.081],[x,1.039,.081],[x,1.056,.018]],.009,black,[1,0,0])
  f.box(x,.993,-.113,.29,.033,.018,black)
  f.ball(x,1.049,.024,.009,.009,.009,brass)
}
function frame(f,w,h,paint,pair=false){
  for(const k of sides)f.box(k*(w/2+.041),h/2,-.058,.082,h,.154,paint)
  f.box(0,h+.051,-.058,w+.164,.102,.154,paint)
  if(pair)for(const k of sides)leaf(face(f,k*w/4,0),w/2-.008,h-.008,k,paint)
  else leaf(f,w-.008,h-.009,-1,paint)
}

function enclosure(f,h,wall,gate,width=1.024){
  const limit=f.w/2
  function panel(a,b){
    const w=b-a,x=(a+b)/2,n=Math.ceil(w/.784)
    const top=h-.131,bottom=top-.076*Math.ceil((top+.18)/.076)
    if(wall.role==='brick'){
      // Shared bed under alternating headers and stretchers. The top
      // course has a separate proud oversailing course under the cap.
      f.box(x,(top+bottom)/2,-.156,w,top-bottom,.312,material('render','#9a836b'))
      brickPanel(f,{width:w,rows:Math.round((top-bottom)/.076),positions:[{x,y:bottom}],
        pattern:['AAAB','aAABa'],palette:{a:wall,b:brick},joint:.009,surface:true})
      f.box(x,(bottom-.92)/2,-.156,w,bottom+.92,.312,wall)
    }else f.box(x,(top-.92)/2,-.156,w,top+.92,.312,wall)
    f.box(x,h-.093,-.154,w,.076,.353,brick)
    f.box(x,h-.024,-.154,w,.062,.379,stock)
    for(let j=0;j<n;j++)f.box(a+w*(j+.5)/n,h+.069,-.156,w/n-.004,.138,.45,cap)
  }
  f.block(0,-.156,f.w,.312)
  if(gate===undefined)return panel(-limit,limit)
  const rise=gradedSill(f,gate,width,.081)
  panel(-limit,gate-width/2);panel(gate+width/2,limit)
  f.box(gate,rise-.128,-.131,width+.136,.256,.517,stone)
  for(const k of sides){
    const u=gate+k*(width/2+.169)
    f.box(u,h/2-.036,-.153,.338,h+.34,.477,brick)
    f.box(u,h+.168,-.153,.418,.092,.509,stock)
    f.box(u,h+.289,-.153,.476,.154,.588,cap)
  }
  frame(placed(f,gate,-.074,0,rise),width-.159,h-rise-.116,green)
}

function store(){
  const {front,right:f,left}=streetRange({id:'high-street/131a/store',period:1911,
    from:yardPoint(-26.12,-11.9),to:yardPoint(-26.12,-2.84),eaves:4.615,depth:3.97,
    wall:stock,gableEnds:sides,roof:{kind:'pitched',rise:1.872,cover:slate},
    source:'Hall’s Oxford Brewery 67/C/6/2, ground plan and OS.',
    inferred:'Loft, openings above the doors and towards the Town Hall, construction.'})
  const ground=gradedSill(f,0,1.991,.071)
  const light=(p,id,x,y,w,h,n=2)=>{
    p.opening({id,x,y,width:w,height:h,lights:n,rows:3,kind:'square',trim:ivory})
    brickHead(p,x,y+h/2,w)
  }
  for(const [id,w,h,y] of [['cart',1.747,2.334,ground],['loft',1.184,1.58,ground+2.797]]){
    const at=placed(f,0,-.037,0,y)
    // Deep plank arrises sit in front of the frame rebate.
    f.aperture({x:0,width:w+.164,base:y,top:y+h+.102,part:id})
    f.box(0,y+h/2,-.152,w+.164,h+.21,.101,oak)
    frame(at,w,h,green,true)
    brickHead(f,0,y+h+.102,w+.164)
    f.box(0,y-.063,.043,w+.242,.126,.291,stone)
  }
  for(const [j,x] of [-3.374,-.678,2.847].entries()){
    light(front,'loft-'+j,x,3.614,1.056,.994)
    if(j!==1)light(front,'vent-'+j,x,1.903,1.056,.577,3)
  }
  light(left,'west',0,3.411,1.172,1.156,3)
  eavesGutter(front,9.108,4.55)
  fallPipe(front,3.974,4.55,.11)
  // A projecting bearer carries the hoisting sheave under the ridge.
  f.box(0,5.147,.254,.154,.204,1.649,oak)
  for(const k of sides)f.beam(k*.38,4.891,.013,k*.052,5.083,.528,.081,oak)
  for(const k of sides){
    f.box(k*.086,5.149,.889,.019,.25,.149,black)
    f.box(k*.079,4.938,.889,.022,.236,.081,black)
  }
  f.cyl(0,4.863,.889,.136,.136,.133,black,16,pi/2)
  f.cyl(0,4.863,.889,.022,.022,.211,steel,12,pi/2)
  for(const k of sides)f.cyl(k*.058,4.863,.889,.151,.151,.018,steel,16,pi/2)
  pipe(f,[[0,4.267,1.028],[0,4.873,1.028],[0,4.976,.978],[0,5.006,.889],
    [0,4.979,.805],[0,4.863,.746],[0,4.243,.746]],.012,deal,[1,0,0])
  pipe(f,[[0,4.293,1.028],[0,4.181,1.028],[0,4.128,1.061],[0,4.12,1.114],
    [0,4.164,1.148],[0,4.214,1.147]],.013,black,[1,0,0])
  f.box(.616,5.234,.031,.361,.498,.078,oak)
  for(let j=0;j<4;j++)f.box(.616,5.062+j*.114,.076,.343,.067,.149,black,0,0,-.37)
  const threshold=placed(f,1.374,.056,0,ground+.88)
  frame(threshold,.681,1.892,green)
  threshold.box(0,-.025,.017,.857,.087,.212,stone)
  brickHead(f,1.374,ground+2.874,.845)
  const corner=placed(f,1.798,.448,pi/2,ground)
  corner.obstacle(0,.543,.754,1.173)
  for(let i=0;i<5;i++)corner.box(0,.088*(i+1),1.043-i*.232,.724,.176*(i+1),.239,stone)
  corner.box(0,.427,-.441,.776,.906,.902,stock)
  corner.box(0,.817,-.441,.801,.126,.908,stone)
  corner.obstacle(0,-.441,.776,.902)
  for(const k of sides){
    corner.cyl(k*.364,.523,1.064,.019,.019,.971,black,12)
    corner.cyl(k*.364,1.267,-.071,.019,.019,.974,black,12)
    pipe(corner,[[k*.364,1.005,1.064],[k*.364,1.74,.071],[k*.364,1.74,-.071]],.024,black,[1,0,0])
  }
}

// A shallow shed fits the skew behind the south gable. Leave the
// kitchen drain accessible between the corner and the first stall.
function privy(){
  const f=line([-20.985,2.35],[-20.985,6.65])
  f.block(0,-.587,4.3,1.174)
  f.box(0,.743,-.112,4.3,3.106,.224,stock)
  const ends=[-2.15,2.15]
  for(const [i,x] of ends.entries()){
    const d=i?1.072:1.383
    f.box(x-Math.sign(x)*.114,.937,-d/2,.228,3.412,d,brick)
    f.box(x-Math.sign(x)*.094,2.628,-d/2,.191,.096,d,deal,0,0,.229)
  }
  for(const x of [-1.36,-.161,1.172]){
    const y=gradedSill(f,x,.867,.09)
    f.box(x,y+1.174,.031,.99,2.348,.073,oak)
    frame(placed(f,x,.11,0,y),.824,1.937,green)
    f.box(x,y-.118,.087,1.017,.236,.342,stone)
    for(const k of sides)f.box(x+k*.451,y+2.167,.061,.072,.261,.094,green)
    f.box(x,y+2.342,.061,.974,.086,.093,green)
    for(let j=0;j<5;j++)f.box(x,y+2.074+j*.058,.092,.838,.022,.084,ivory,0,0,.528)
  }
  // The lead soaker follows the angle of the kitchen. Each rafter
  // butts against that line, preserving a level gutter on the yard.
  for(let i=0;i<10;i++){
    const x=-2.039+i*.453,d=1.235-.0721*x
    f.box(x,2.563+.118*d,-d/2+.066,.078,.123,d+.202,deal,0,0,.232)
  }
  const at=(x,d)=>[x,2.695+.236*(d+.066),-d]
  const abut=x=>at(x,1.232-.0721*x)
  roofPlanes(f,{faces:[[at(-2.19,-.174),at(2.19,-.174),abut(2.19),abut(-2.19)]],
    colour:slate,thickness:.095})
  sweep(f,reliefColour('#686c74','lead'),[abut(-2.19),abut(2.19)],
    [[.146,-.022],[.018,.009],[.018,.161],[-.014,.19],[-.023,.174],[.009,.151],[.009,.002],[.146,-.029]],
    {closed:true,caps:true})
  f.box(0,2.523,.119,4.372,.147,.047,green)
  eavesGutter(f,4.37,2.562,.183)
  fallPipe(f,1.877,2.562,.123,.183)
  const end=face(f,-2.15,-.645,-pi/2)
  end.box(0,1.927,.012,.869,.486,.062,oak)
  for(const k of sides){
    end.box(k*.408,1.927,.062,.065,.486,.078,green)
    end.box(0,1.927+k*.212,.062,.814,.058,.078,green)
  }
  for(let j=0;j<6;j++)end.box(0,1.759+j*.065,.079,.749,.029,.096,ivory,0,0,.513)
  // A cast soil vent rises above the slates outside the first stall.
  end.cyl(-.532,1.763,.131,.058,.058,3.578,black,16)
  for(const h of [.19,1.61,2.852,3.496]){
    end.cyl(-.532,h,.131,.071,.074,.108,black,16)
    if(h<2.86)end.box(-.532,h,.039,.173,.086,.078,black)
  }
  for(let j=0;j<3;j++)end.cyl(-.532,3.578+.049*j,.131,.082,.112,.034,black,24)
  for(let i=0;i<4;i++){
    const a=pi*i/2
    end.cyl(-.532+.074*Math.sin(a),3.609,.131+.074*Math.cos(a),.007,.007,.154,black,10)
  }
}

function barrels(){
  const f=line([-20.985,6.65],[-26.12,6.65])
  enclosure(f,2.361,rubble)
  for(const x of [-1.412,1.811]){
    f.box(x,.869,.047,.371,2.942,.182,brick)
    f.box(x,2.358,.055,.431,.114,.269,stone)
  }
  for(const [j,x] of [-.932,-.276,.378,1.04].entries()){
    const floor=groundLevel(f,x,.551)+.062
    cask(placed(f,x,.551,j*.607,.395+floor))
    f.obstacle(x,.551,.634,.635)
  }
  const p=face(f,-1.091,0)
  for(const y of [1.134,1.95]){
    p.box(0,y,.042,.253,.043,.074,black)
    p.cyl(0,y+.034,.126,.022,.022,.092,steel,12)
  }
  // One hanging coil. Advance by the outside diameter per turn,
  // leaving both free ends visible and a brass ferrule at the outlet.
  const spiral=samples(320,t=>[.212*Math.sin(10*pi*t),1.617+.316*Math.cos(10*pi*t),.079+.145*t])
  const hose=[[-.354,.973,.079],[-.345,1.487,.079],[-.284,1.72,.079],[-.163,1.883,.079],
    ...spiral,
    [.135,1.919,.224],[.222,1.832,.224],[.306,1.648,.224],[.324,1.46,.224],[.324,1.327,.224]]
  sweep(p,reliefColour('#664630','paint'),hose,samples(14,t=>[.014*Math.cos(2*pi*t),.014*Math.sin(2*pi*t)],true),
    {up:[0,0,1],closed:true,smooth:true,caps:true,range:95})
  for(const [y,r,h] of [[1.31,.017,.053],[1.293,.02,.011],[1.28,.012,.016]])
    p.cyl(.324,y,.224,r,r,h,brass,16)
}

// The sale notice transcribed by Oxford History, 131 High Street,
// names a paved court with a wash-house and a pump. Their position
// here at the back of the smaller, private court is conjectural.
function washHouse(){
  const {front:f}=streetRange({id:'high-street/131/wash',period:1911,
    from:yardPoint(-8.971,7.235),to:yardPoint(-8.971,4.749),eaves:2.709,depth:2.171,
    wall:brick,gableEnds:sides,roof:{kind:'pitched',rise:.912,cover:slate},
    source:'Oxford History, The High, no. 131, freehold sale particulars.',
    inferred:'Survival in 1911, dimensions and siting.'})
  f.opening({id:'light',x:-.596,y:1.573,width:.782,height:1.061,kind:'square',lights:2,rows:3,trim:ivory})
  const sill=gradedSill(f,.527,1.008,.158)
  frame(placed(f,.527,.083,0,sill),.815,1.972,green)
  brickHead(f,.527,sill+2.074,.985)
  f.box(.527,sill-.137,.089,1.07,.274,.348,stone)
  f.box(-.823,3.738,-1.222,.494,1.087,.555,brick)
  f.box(-.823,4.205,-1.222,.611,.146,.661,stock)
  f.cyl(-.823,4.471,-1.222,.109,.139,.429,brick,12)
  f.cyl(-.823,4.657,-1.222,.126,.126,.074,brick,12)
  eavesGutter(f,2.518,2.623)
  fallPipe(f,-1.116,2.623,.119)
  enclosure(line([-6.456,7.252],[-7.334,7.252]),2.303,brick)
  const pump=placed(f,-.579,1.405,0,groundLevel(f,-.579,1.405)+.093)
  pump.obstacle(0,.261,1.171,1.019)
  turned(pump,0,0,0,green,[[0,.191],[.05,.191],[.139,.129],[.172,.113],[1.226,.103],
    [1.234,.145],[1.367,.141],[1.396,.166],[1.428,.166],[1.499,.069],[1.531,.029]])
  for(const h of [.207,.241,1.072,1.264])pump.cyl(0,h,0,.127,.126,.023,black,16)
  pipe(pump,[[0,1.011,.08],[0,1.011,.267],[0,.963,.346],[0,.851,.353]],.045,black,[1,0,0])
  pipe(pump,[[.062,1.213,0],[.238,1.378,0],[.321,1.362,0],[.468,.946,0],[.649,.754,0]],.026,black,[0,0,1])
  pump.cyl(.196,1.338,0,.043,.042,.129,steel,14,0,pi/2)
  pump.beam(.647,.758,0,.741,.671,0,.064,oak)
  pump.box(0,.066,.432,.601,.135,.52,stone)
  for(const k of sides){
    pump.box(k*.311,.121,.432,.073,.242,.551,stone)
    pump.box(0,.121,.432+k*.237,.552,.242,.078,stone)
  }
  for(let i=0;i<6;i++){
    const v=.342+.666*i,a=i<2?-2.018:-.77,b=i===5?2.193:4.093
    const n=Math.ceil((b-a)/.738)
    for(let j=0;j<n;j++){
      const x=(j+.5)*(b-a)/n+a
      f.box(x,groundLevel(f,x,v)+.011,v,(b-a)/n-.005,.134,.662,(i+j)%3?stone:rubble)
    }
  }
}

export function chequerYard(){
  washHouse()
  store()
  privy()
  barrels()
  enclosure(line([-26.12,6.65],[-26.12,-2.84]),2.15,brick,-1.915,1.274)
  enclosure(line([-4.87,1.983],[-7.72,1.983]),2.32,stock)
  enclosure(line([-7.686,1.983],[-10.34,3.29]),2.303,brick,-.637,1.144)
  enclosure(run(...yardPoint(-10.313,3.29),...kitchenPoint(-4.274,1.682)),2.294,brick)
}
