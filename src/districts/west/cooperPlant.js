// Cooper's boiling house, 1907. Taunt POX0106035 (HWT 51543, also in
// the 1905 guide POX0081543) shows three tilting coppers, light-coloured
// splayed feet, a dark glazed dado, stoneware, two ranks of filled tubs
// and a two-tier truck. RGS Industrial Oxford §11 identifies steam jackets.
// Dimensions, colours, balance, pipe routes and fittings are inferred.
import {placed,retain} from '../../core/placement.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {cap,loft,revolve,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {mouldings,patch,repeatRelief} from '../../architecture/nearby.js'
import {panX,pans,scaleTable,potTruck,landing,washBench,looseTubs,crocks} from '../../survey/cooperPlant.js'
import {fruitBox} from '../../survey/cooperCrate.js'
import {boilerHouse} from './cooperBoiler.js'
import {fruitCrates,oranges} from './cooperStock.js'

const {sin,cos,PI}=Math,half=PI/2,both=[-1,1]
const iron=material('iron','#343432'),pewter=material('iron','#959384')
const white=material('paint','#d2c8a8'),oak=material('wood','#92643f')
const brass=material('brass','#cb974d'),bronze=material('brass','#90492d')
const rubbed=reliefColour('#e29a5a','polishedBrass'),copper=reliefColour('#c06c40','brass')
const tube=samples(10,t=>[sin(t*PI*2),cos(t*PI*2)],true)
const range=90
function pipe(f,path,r,paint=iron,up=[0,1,0]){
  sweep(f,paint,path,tube,{closed:true,smooth:true,up,range,scale:()=>r})
}

// A narrow light on the meniscus and little bent strips of peel.
// Keep the strips inside the mouth, even on the small filling tubs.
function marmalade(f,y,r,raw=false){
  const syrup=reliefColour(raw?'#dc781b':'#a83d0b','glaze')
  const cut=raw?'#ffc548':'#f5861d',edge=raw?'#e5850a':'#ce5809'
  revolve(f,syrup,[[y-.022,r],[y+.008,r],[y+.002,r-.008],[y,r-.019]],
    {range,steps:36,caps:true,creases:[1]})
  const draw=patch(f,48)
  for(let i=0;i<r*174;i++){
    const a=i*2.4,d=(r-.064)*Math.sqrt(i/(r*174)),b=a+sin(i*3.34)*1.8
    const rows=samples(5,t=>{
      const u=(t-.5)*(.068+.023*sin(i)),h=.003+.004*cos(5*t+i)
      return [-.009,0,.009].map(v=>{
        const z=v+(.01+.012*cos(i))*cos(4*t)
        return [d*sin(a)+u*cos(b)+z*sin(b),y+h-.45*Math.abs(v),d*cos(a)+z*cos(b)-u*sin(b)]
      })
    })
    draw(reliefColour(i%3?cut:edge,'glaze'),rows)
  }
}

// The empty tub beneath the delivery lip shows its inside. Carry
// the edge of the sheet over a wire at the mouth.
function tub(f,r,h){
  revolve(f,bronze,[[0,r*.745],[.008,r*.787],[.026,r*.798],[h-.026,r-.011],
    [h-.017,r+.003],[h-.009,r+.006],[h-.001,r],[h,r-.009],[h-.012,r-.018],
    [.037,r*.762],[.019,r*.72]],{range,steps:28,caps:true,creases:[2,3,8]})
  revolve(f,rubbed,[[h-.016,r+.004],[h-.009,r+.007],[h-.002,r+.003],[h,r-.006]],
    {range,steps:28})
}

function crock(f){
  const glaze=reliefColour('#dbcfaf','glaze'),lip=reliefColour('#70452a','glaze')
  revolve(f,glaze,[[0,.146],[.009,.173],[.032,.181],[.379,.181],[.397,.178]],
    {steps:24,range,caps:true})
  revolve(f,lip,[[.37,.1815],[.4,.18],[.414,.172],[.442,.136],[.453,.133],
    [.467,.147],[.49,.147],[.496,.136],[.496,.112],[.439,.112],[.418,.137]],
    {steps:24,range,creases:[5,7,8]})
  revolve(f,reliefColour('#352215','glaze'),[[.406,.14],[.42,.14]],{steps:24,range,caps:true})
}

// Trunnions stay level. Turn every ring of the jacket, the hammered pan
// and its pinched pouring lip about that one line. The third is empty,
// tipped to drain into the tub below it as on the right edge of the plate.
const pivot=.83
function copperPan(f,tip){
  function turn(colour,profile){
    const rows=profile.map(([y,r])=>samples(64,t=>{
      const a=2*PI*t
      const flare=.093*Math.max(0,cos(a))**72*Math.max(0,Math.min(1,(y-.9)/.07))
      const z=r*cos(a)+flare
      return [r*sin(a),pivot+(y-pivot)*cos(tip)-z*sin(tip),(y-pivot)*sin(tip)+z*cos(tip)]
    },true))
    return loft(f,colour,rows,{range})
  }
  const jacket=turn(bronze,[[.198,.073],[.212,.188],[.253,.303],[.31,.407],[.379,.49],
    [.465,.558],[.56,.604],[.655,.629],[.753,.64],[.778,.64],[.799,.631],[.8,.624]])
  const pan=turn(copper,[[.778,.624],[.915,.63],[.963,.636],[.984,.646],[1,.646],
    [1.007,.636],[1,.627],[.963,.62],[.785,.61],[.658,.597],[.546,.559],
    [.451,.49],[.37,.39],[.297,.237],[.263,.128],[.258,.06]])
  const draw=mouldings(f,range)
  cap(draw,bronze,jacket[0].slice().reverse())
  cap(draw,copper,pan.at(-1))
  turn(rubbed,[[.97,.632],[.985,.655],[.994,.661],[1.004,.655],
    [1.01,.643],[1.008,.627],[.999,.619],[.975,.622]])
  turn(iron,[[.729,.636],[.737,.662],[.76,.665],[.769,.643]])
  for(const k of both){
    // Cast cheeks fork out from a split bearing to a pair of feet.
    for(const j of both){
      const x=k*.731
      f.box(x,.025,j*.364,.135,.05,.183,white)
      f.cyl(x,.053,j*.426,.017,.017,.015,iron,6)
      f.beam(x,.048,j*.371,x,.456,j*.193,.068,white)
      f.beam(x,.456,j*.193,x,pivot,j*.037,.082,white)
    }
    f.box(k*.731,.308,0,.048,.059,.539,white)
    f.cyl(k*.732,pivot,0,.097,.097,.134,iron,20,half)
    f.cyl(k*.712,pivot,0,.052,.052,.245,brass,16,half)
    f.box(k*.733,pivot,0,.144,.023,.251,pewter)
    for(const j of both)f.cyl(k*.73,pivot+.018,j*.105,.014,.014,.048,iron,6)
  }
  // Hollow journal on the supply side. The return passes through
  // the opposite one so neither pipe fouls the movement of the pan.
  for(const k of both){
    const a=k*.82,y=k<0?2.72:.228
    pipe(f,[[k*.77,pivot,0],[a,pivot,0],[a,pivot,-.81],[a,y,-.81],[a,y,-.886]],.027,iron)
    f.cyl(a,pivot,-.055,.046,.046,.089,brass,12,0,half)
    for(const h of [y,pivot])f.ball(a,h,-.81,.037,.037,.037,iron)
  }
  f.cyl(-.82,1.183,-.81,.061,.054,.152,brass,12)
  f.cyl(-.82,1.183,-.71,.021,.021,.222,brass,12,0,half)
  const wheel=samples(24,t=>[-.82+.107*sin(2*PI*t),1.183+.107*cos(2*PI*t),-.604],true)
  sweep(f,iron,wheel,tube,{range,loop:true,smooth:true,closed:true,scale:()=>.012,up:[0,0,1]})
  for(let i=0;i<3;i++)f.box(-.82,1.183,-.604,.208,.011,.013,iron,0,i*PI/3)
}

// Dark glazed stretcher courses, thin pale joints. Turn alternate courses
// into the wall behind the pots. Let the supply run over the store door.
function dado(f,width,columns){
  const tiles=material('tile','#38584e')
  f.box(0,.89,.005,width,1.78,.032,'#cabda6')
  const step=width/columns
  for(let j=0;j<16;j++)for(let i=0;i<columns+j%2;i++){
    const a=Math.max(0,i-j%2*.5),b=Math.min(columns,i+1-j%2*.5)
    f.box(((a+b)*step-width)/2,(j+.5)*.11,.028,(b-a)*step-.004,.106,.022,tiles)
  }
  f.box(0,1.77,.041,width,.052,.044,tiles)
  for(const k of both)f.box(k*(width-.015)/2,.881,.036,.015,1.762,.024,tiles)
}

function battery(f){
  dado(placed(f,4.03,-19.59,-half,0),6.32,22)
  dado(placed(f,2.59,-22.79,0,0),2.81,10)
  const begin=16.52,end=21.94,length=end-begin
  for(const y of [.228,2.72]){
    const r=y>1?.046:.033
    f.cyl(3.886,y,-(begin+end)/2,r,r,length,iron,16,0,half)
    f.cyl(3.886,y,-begin,r+.021,r+.021,.025,pewter,12,0,half)
    for(const d of pans){
      f.cyl(3.886,y,-d,r+.014,r+.014,.086,pewter,16,0,half)
      f.box(3.948,y,-d,.127,.045,.064,iron)
    }
  }
  for(const [i,d] of pans.entries()){
    const pan=placed(f,panX,-d,-half,0)
    copperPan(pan,i===2?.76:0)
    if(i<2)marmalade(pan,i?.9:.818,.619,!i)
    if(i===1){
      // A little froth collected against the sides, beyond the
      // paddle's sweep. Leave the middle clear to see the peel.
      for(const a of [-2.18,-1.57,.576,1.34,2.74]){
        for(let j=-5;j<=5;j++){
          const r=.582+.02*sin(a+j*1.4),b=a+.037*j
          const s=.017+.007*cos(a-2*j)
          pan.ball(r*sin(b),.902,r*cos(b),s,s*.61,s,j%2?'#f5b94d':'#e28d2c')
        }
      }
    }
    if(!i){
      // Handle left across the first copper. The second is tended.
      pan.beam(.194,.706,.113,-.34,1.126,-.826,.042,oak)
      pan.box(-.33,1.119,-.802,.11,.041,.088,oak,.56)
    }
  }
  repeatRelief(f,crocks.map(([x,d])=>({x,z:-d})),crock)
  tub(placed(f,2.18,-21.1,0,0),.273,.413)
  for(const [i,[x,d]] of looseTubs.entries()){
    const p=placed(f,x,-d,0,0)
    tub(p,.268,.409)
    if(i!==2)marmalade(p,.364,.247,i<2)
  }
}

function truck(f){
  const [x,d,w,l]=potTruck,g=placed(f,x,-d,0,0)
  for(const k of both){
    g.cyl(0,.093,k*.339,.022,.022,w-.074,iron,10,half)
    for(const j of both){
      g.cyl(j*.32,.093,k*.339,.093,.093,.059,iron,16,half)
      g.cyl(j*.32,.093,k*.339,.043,.043,.067,pewter,12,half)
      g.box(j*.242,.149,k*.339,.052,.139,.057,iron)
      g.box(j*.344,.522,k*.391,.03,.602,.03,iron)
    }
    pipe(g,[[-.344,.793,k*.391],[-.344,.889,k*.391],[-.327,.916,k*.391],
      [-.3,.924,k*.391],[.3,.924,k*.391],[.327,.916,k*.391],[.344,.889,k*.391],[.344,.793,k*.391]],
      .018,iron,[0,0,1])
  }
  for(let i=-2;i<=2;i++)g.box(0,.209,i*l/5,w,.05,l/5-.003,oak)
  for(const k of both)g.box(k*.357,.179,0,.087,.055,l,iron)
  const lower=placed(g,0,0,0,.234),upper=placed(g,0,0,0,.688)
  tub(lower,.296,.415)
  g.box(0,.667,0,.666,.042,.657,oak)
  tub(upper,.296,.415)
  marmalade(upper,.307,.267,true)
}

// Taunt's small rail in front of the opening and two hanging carriages.
// The hook and terminations are inferred from the free end of the bar.
function hoist(f){
  const d=-21.24
  f.box(-6.82,2.77,d,4.33,.074,.042,iron)
  for(const k of both)f.box(-6.82,2.77+k*.042,d,4.33,.012,.1,iron)
  f.box(-8.934,2.77,d,.071,.243,.234,iron)
  f.box(-4.92,3.39,d,.055,1.2,.055,iron)
  f.box(-4.92,3.957,d,.26,.065,.197,iron)
  for(const x of [-6.73,-5.23]){
    for(const j of both){
      f.cyl(x+j*.087,2.861,d,.044,.044,.148,pewter,16,0,half)
      for(const k of both)f.box(x+j*.087,2.77,d+k*.074,.041,.237,.021,iron)
    }
    f.box(x,2.661,d,.213,.025,.172,iron)
    const path=samples(15,t=>[x+.063*cos(half+t*4.87),2.52+.063*sin(half+t*4.87),d])
    pipe(f,[[x,2.66,d],[x,2.598,d],...path],.011,iron,[0,0,1])
  }
}

// Keep the end nearest the cartway free for a 46 cm box.
function receiving(f){
  const [x,d,w,l]=landing,g=placed(f,x,-d,0,0)
  for(const k of both){
    const u=k*(w/2-.103)
    for(const j of both){
      g.box(u,.387,j*.345,.099,.774,.099,oak)
      g.cyl(u,.688,j*.396,.012,.012,.008,iron,6,0,half)
    }
    g.box(u,.227,0,.07,.078,.77,oak)
    g.box(u,.709,0,.067,.136,.758,oak)
    g.box(0,.704,k*.342,w-.135,.149,.07,oak)
    g.beam(u,.447,.344,u-k*.224,.637,.344,.067,oak)
  }
  g.box(0,.23,0,w-.043,.085,.076,oak)
  for(let i=-2;i<=2;i++){
    g.box(0,.807,i*l/5,w,.066,l/5-.002,oak)
    for(const k of both)g.cyl(k*(w/2-.11),.84,i*l/5,.006,.006,.002,iron,8)
  }
  // The same case as the one on the truck, half emptied into the tubs.
  fruitCrates(g,[[-.036,.84,-.149]])
  const open=placed(g,-.526,-.149,0,.84),fruit=[]
  fruitBox((c,...p)=>open.box(...p,c),(c,...p)=>open.ball(...p,c))
  for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)
    if(j<0||i+j<0)fruit.push({x:i*.082,y:.064,z:j*.082})
  oranges(open,fruit)
  // Loose cleats, a nail pot and a hammer for lifting the lids.
  for(let i=0;i<3;i++)g.box(-.51,.851+i*.022,.246,.53,.022,.093,oak,-.04*i)
  const p=placed(g,.091,.254,-.21,.84)
  p.box(0,.024,0,.36,.036,.032,oak)
  p.box(-.158,.027,0,.061,.054,.142,iron)
  p.cyl(-.158,.027,.087,.028,.028,.043,pewter,14,0,half)
  tub(placed(g,-.171,.259,0,.84),.081,.12)
  for(let i=0;i<9;i++)g.beam(-.17,.915,.259,-.17+.051*cos(i*2),.96+.035*sin(i),.259+.05*sin(i*2),.005,iron)
}

// The rail and long thin wall service in Taunt are distinct. Carry
// the latter round to a wash place beside the store. The sink, tap
// positions, utensils and draining boards here are inferred.
function washing(f){
  const [x,d,w,l]=washBench
  const g=placed(f,x,-d,0,0),tile=material('tile','#ddd3ba')
  dado(placed(f,x,-22.79,0,0),3.38,12)
  // Recess the plug and strainer below the rounded rim of the sink.
  const sink=placed(g,.68,0,0,0)
  sink.box(0,.588,0,1.36,.072,l,tile)
  sink.cyl(.377,.628,.204,.055,.055,.011,brass,20)
  for(let i=0;i<9;i++){
    const a=2*PI*i/9
    sink.cyl(.377+.034*sin(a),.634,.204+.034*cos(a),.006,.006,.003,iron,9)
  }
  for(const k of both){
    sink.box(0,.762,k*.378,1.36,.286,.054,tile)
    sink.box(k*.652,.762,0,.056,.286,.702,tile)
    sink.cyl(0,.899,k*.378,.027,.027,1.305,tile,14,half)
    sink.cyl(k*.652,.899,0,.027,.027,.759,tile,14,0,half)
    for(const j of both){
      sink.ball(k*.652,.899,j*.378,.027,.027,.027,tile)
      sink.box(k*.524,.269,j*.295,.088,.538,.083,white)
      sink.box(k*.524,.029,j*.295,.13,.058,.121,iron)
    }
    sink.box(k*.524,.531,0,.117,.042,l-.086,white)
    sink.box(0,.273,k*.295,1.02,.041,.059,white)
  }
  pipe(sink,[[.377,.572,.204],[.377,.395,.204],[.377,.336,.167],[.377,.325,.114],
    [.377,.367,.055],[.377,.442,.03],[.377,.456,-.013],[.377,.456,-.498]],.034,iron,[1,0,0])
  sink.cyl(.377,.521,.204,.046,.046,.064,brass,14)
  const supply=placed(f,0,-22.64,0,0),high=2.64
  supply.cyl(-2.46,high,0,.025,.025,13.02,iron,12,half)
  for(const u of [-8.15,-5.84,-3.68,-1.48,1.47,3.44]){
    supply.cyl(u,high,0,.032,.032,.041,pewter,12,half)
    supply.box(u,high,-.076,.022,.036,.152,iron)
  }
  // Offset the downpipes from the rear edge of the sink to make room
  // behind the cross handles. Leave the outlets well inside the basin.
  for(const u of [x+.399,x+.974]){
    const tap=placed(supply,u,0,0,0)
    tap.ball(0,high,0,.039,.039,.039,brass)
    tap.cyl(0,(high+1.242)/2,0,.021,.021,high-1.242,iron,12)
    tap.box(0,1.574,-.063,.023,.072,.101,iron)
    tap.cyl(0,1.574,0,.03,.03,.081,brass,12)
    pipe(tap,[[0,1.26,0],[0,1.218,.014],[0,1.206,.055],[0,1.206,.21],
      [0,1.196,.248],[0,1.162,.266],[0,1.099,.266]],.024,brass,[1,0,0])
    tap.cyl(0,1.224,.138,.036,.041,.082,brass,12)
    tap.cyl(0,1.29,.138,.012,.012,.083,pewter,10)
    tap.cyl(0,1.334,.138,.011,.011,.133,brass,10,half)
    for(const k of both)tap.ball(.069*k,1.334,.138,.017,.017,.017,brass)
    revolve(tap,brass,[[1.109,.016],[1.079,.016],[1.079,.029],[1.117,.028]],
      {z:.266,steps:18,range,creases:[1,2]})
    tap.cyl(0,1.107,.266,.016,.016,.003,iron,14)
  }
  // Shallow fall from the slatted draining board to the lip.
  for(const u of [-1.31,-.076]){
    g.box(u,.824-u*.043,0,.066,.139,.758,oak)
    for(const k of both)g.box(u,(.77-u*.043)/2,.301*k,.076,.77-u*.043,.072,oak)
  }
  for(let j=-4;j<=4;j++)g.box(-.696,.969,j*.087,1.394,.053,.079,oak,0,-.043)
  for(let j=0;j<3;j++){
    const u=-1.103+.39*j
    crock(placed(g,u,.024,0,.966-u*.043))
  }
  // Wall rack with skimmers hung by the little eye in each handle.
  const rack=placed(f,-6.46,-22.694,0,0)
  rack.box(0,1.72,0,2.429,.118,.197,oak)
  rack.box(0,1.971,.072,2.512,.044,.342,oak)
  for(const k of both){
    rack.box(k*1.076,1.758,.028,.046,.409,.185,iron)
    rack.beam(k*1.076,1.715,.026,k*1.076,1.928,.216,.037,iron)
    rack.cyl(k*1.076,1.692,.129,.012,.012,.036,brass,8,0,half)
  }
  for(let i=-2;i<=2;i++){
    const p=placed(rack,i*.411,.142,0,0),h=i%2?.877:.953
    p.cyl(0,1.724,-.016,.009,.009,.137,iron,12,0,half)
    pipe(p,samples(24,t=>[.024*sin(2*PI*t),1.707+.024*cos(2*PI*t),0]),.006,brass,[0,0,1])
    p.cyl(0,(h+1.758)/2,0,.017,.013,1.612-h,oak,12)
    p.cyl(0,h+.111,0,.021,.022,.083,brass,12)
    if(i%2){
      p.box(0,h-.056,0,.146,.284,.021,oak)
      p.box(0,h-.191,0,.146,.018,.024,bronze)
    }else{
      p.cyl(0,h,0,.118,.108,.021,pewter,28,0,half)
      for(let j=-3;j<=3;j++)for(let k=-3;k<=3;k++)if(j*j+k*k<12)
        p.cyl(j*.029,h+k*.029,.0105,.007,.007,.002,iron,8,0,half)
    }
    p.cyl(0,2.095,0,.089,.106,.204,bronze,20)
    p.cyl(0,2.003,0,.111,.111,.017,brass,20)
  }
}

// Inferred gulley covers at the two wet stations. The drain lies
// below the flags. Only the cast bars break the surface.
function gulley(f,x,d){
  const g=placed(f,x,-d,0,0)
  g.box(0,.001,0,.339,.003,.339,'#181714')
  for(const k of both){
    g.box(k*.163,.003,0,.028,.006,.354,iron)
    g.box(0,.003,k*.163,.298,.006,.028,iron)
    for(const j of both)g.cyl(k*.163,.0065,j*.163,.008,.008,.002,pewter,8)
  }
  for(let j=-5;j<=5;j++)g.box(0,.004,j*.027,.301,.005,.014,iron)
  g.box(0,.005,0,.013,.004,.301,iron)
}

function sugar(f){
  const [x,d,w,l]=scaleTable
  const g=placed(f,x,-d,half,0)
  for(const j of both){
    for(const k of both)g.box(j*(l/2-.092),.298,k*(w/2-.099),.083,.596,.082,oak)
    g.box(j*(l/2-.092),.516,0,.072,.142,w-.076,oak)
    g.box(0,.267,j*.405,l-.117,.076,.066,oak)
  }
  for(let i=-2;i<=2;i++)g.box(0,.616,i*w/5,l,.049,w/5-.003,oak)
  const pile=placed(g,-.26,.28,0,.64),mix=placed(g,.26,.28,0,.64)
  for(const h of [pile,mix])tub(h,.214,.34)
  const sugar=reliefColour('#efe3c8','glaze')
  revolve(pile,sugar,[[.255,.194],[.272,.196],[.298,.106],[.305,.039]],{range,steps:24,caps:true})
  marmalade(mix,.29,.194,true)

  // Brass equal-arm balance at the end of the bench. Suspend both
  // dished pans from three wires and carry the beam on one knife edge.
  const b=placed(g,-.713,-.17,0,.64)
  b.box(0,.029,0,.77,.058,.445,iron)
  b.cyl(0,.387,0,.022,.033,.668,brass,16)
  b.cyl(0,.71,.021,.046,.046,.079,iron,16,0,half)
  b.box(0,.71,.068,.562,.029,.021,brass)
  b.beam(0,.704,.072,0,.5,.072,.012,iron)
  for(const k of both){
    const u=k*.261
    revolve(b,brass,[[.094,.056],[.104,.113],[.132,.145],[.148,.157],[.151,.15],
      [.127,.126],[.105,.061]],{x:u,z:.066,range,steps:24,caps:true})
    for(let i=0;i<3;i++){
      const a=i*2*PI/3
      b.beam(u,.711,.066,u+.153*sin(a),.147,.066+.153*cos(a),.006,iron)
    }
  }
  for(let i=0;i<4;i++){
    const r=.057-.008*i,z=-.18
    g.cyl(.544+i*.145,.716-.01*i,z,r,r*1.09,.152-.02*i,iron,16)
    g.cyl(.544+i*.145,.798-.02*i,z,r*.42,r*.42,.034,brass,12)
  }
  crock(placed(g,.769,.219,0,.64))
}

export function cooperPlant(frame){
  const f=retain(frame,'cooper-plant')
  battery(f)
  // Fill runs from boiled peel in the near tubs to the darker preserve.
  for(const k of both){
    const tubs=samples(9,(t,i)=>({x:-8.26+k*.302,z:-15.78-5.34*t,yaw:i*.79}))
    repeatRelief(f,tubs,g=>{
      tub(g,.277,.403)
      marmalade(g,.363,.257,k>0)
    })
  }
  truck(f)
  receiving(f)
  sugar(f)
  hoist(f)
  washing(f)
  gulley(f,-3.12,21.43)
  gulley(f,1.331,20.613)
  boilerHouse(f)
}
