// The bank of open louvres, central stack and unmatched window bars
// follow CEDBP 754, west elevation (Woolley 2010, fig. 11). The deck,
// boiler, refrigerator, stairs and yard doorway are reconstructions.
import {placed,retain} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {revolve,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {face,sides,pi} from '../../architecture/range.js'
import {lineWall,wallPiers} from '../../architecture/masonry/lining.js'
import {gutter,downpipe} from '../../architecture/roofs/rainwater.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {loadingSill} from '../../architecture/millFloor.js'
import {pipe,valve,gauge} from './hanleyPlant.js'
import {coolerOrigin,coolerWidth as w,coolerDepth as d,coolerBearing,coolerDoor,
  coolerFloor as floor,loft,flight,start,tread,steps,turn,stairX,rise} from '../../survey/cityBrewery.js'

const brick=material('brick','#9d533c'),clay=material('brick','#7f392f'),iron=material('iron','#313733')
const cream=material('render','#d7c7a5'),stone=material('ashlar','#b7ad98'),green=material('paint','#355045')
const brass=material('brass','#bf934a'),steel=material('iron','#898983'),copper=material('brass','#ae5f3d')
const oak=material('wood','#72503c'),coal='#302f30',slate=material('slate','#53595f'),eaves=10.92
const half=pi/2,gunmetal=material('brass','#8c6d42'),ash=material('wood','#b2885d')
const lip=material('brass','#d58d5e'),black=material('iron','#222526'),wax=material('paint','#e2d7b7')
const red=material('paint','#963c30'),water=material('paint','#758e8a'),plate=material('iron','#59605d')
const {cos,sin}=Math

// Rods bent in one heat, including the two opposed bends of each
// pull. The radial section keeps its diameter through the corners.
const rod=samples(10,t=>[cos(2*pi*t),sin(2*pi*t)],true)
function bend(f,c,r,path,loop=false){
  sweep(f,c,path,rod,{up:[0,0,1],scale:()=>r,loop,smooth:true,closed:true,caps:!loop,range:185})
}
function bead(f,x,y,z,r,t,c){
  bend(f,c,t,samples(36,a=>[x+r*cos(2*pi*a),y+r*sin(2*pi*a),z],true),true)
}
function stud(f,x,y,z,r=.014,c=steel){
  f.cyl(x,y,z+r*.11,r*1.35,r*1.35,r*.22,iron,12,0,half)
  f.cyl(x,y,z+r*.61,r,r,r*.78,c,6,0,half)
  f.cyl(x,y,z+r*1.16,r*.51,r*.51,r*.32,plate,10,0,half)
}
function joint(f,x,y,z,r){
  for(const k of sides)f.cyl(x,y+k*r*.26,z,r*1.74,r*1.74,r*.46,gunmetal,24)
  f.cyl(x,y,z,r*1.61,r*1.61,r*.083,black,24)
  for(let i=0;i<6;i++){
    const a=i*pi/3,u=x+1.39*r*cos(a),v=z+1.39*r*sin(a)
    f.cyl(u,y,v,r*.106,r*.106,r*1.51,steel,10)
    for(const k of sides)f.cyl(u,y+k*.592*r,v,r*.197,r*.197,.209*r,iron,6)
  }
}

// Split the flags either side of the gulleys. The cross bars seat in
// two iron angles, with the dark channel visible down between them.
function firingFloor(f){
  const a=w/2-.23,b=d-.23
  f.box(0,(floor-.917)/2,-d/2,2*a,floor+.809,d-.46,stone)
  const flags=[stone,material('ashlar','#a99f8c'),material('ashlar','#b4a894')]
  function field(x,X,z,Z){
    const nz=Math.max(1,Math.round((Z-z)/.573)),nx=Math.max(1,Math.round((X-x)/.782))
    const v=(Z-z)/nz,u=(X-x)/nx
    for(let j=0;j<nz;j++)for(let i=0;i<nx+j%2;i++){
      const left=x+(i-j%2/2)*u,l=Math.max(left,x),r=Math.min(X,left+u)
      f.box((l+r)/2,floor-.027,-z-v*(j+.5),r-l-.005,.054,v-.005,flags[(2*i+j)%3])
    }
  }
  function drain(x,z,width){
    const n=Math.round(width/.055),run=width/n
    field(-a,x-width/2,z-.091,z+.091)
    field(x+width/2,a,z-.091,z+.091)
    f.box(x,floor-.05,-z,width,.008,.182,black)
    for(const k of sides){
      f.box(x,floor-.019,-z+k*.083,width,.038,.016,iron)
      f.box(x,floor-.034,-z+k*.067,width,.008,.026,plate)
    }
    for(let i=0;i<n;i++)f.box(x+(i+.5-n/2)*run,floor-.015,-z,i%11?.021:.036,.03,.152,plate)
  }
  field(-a,a,.23,2.659)
  drain(0,2.75,3.694)
  field(-a,a,2.841,5.129)
  drain(4,5.22,3.279)
  field(-a,a,5.311,b)
}
function louvres(f,x,y,z,width,n,count){
  for(let i=0;i<=n;i++)f.box(x-width/2+i*width/n,y+count*.067,z,.081,count*.134,.163,green)
  for(let i=0;i<count;i++)f.box(x,y+.044+i*.134,z,width,.039,.238,oak,0,0,-.524)
  for(const v of [y,y+count*.134])f.box(x,v,z,width+.105,.087,.29,green)
}
function light(f,x,b,width,h,split,tag){
  const y=b+h/2
  f.opening({id:tag,x,y,width,height:h,lights:split?2:1,rows:2,kind:'fixed',trim:green},()=>{
    clearPane(f,x,y,width,h)
    for(const k of sides)f.box(x+k*(width/2-.036),y,-.147,.072,h,.106,green)
    for(const v of [b+.037,b+h*.619,b+h-.037])f.box(x,v,-.147,width,.073,.099,green)
    if(split)f.box(x,y,-.152,.053,h,.119,green)
    f.box(x,b-.061,-.092,width+.206,.122,.561,stone)
    f.box(x,b-.105,.193,width+.188,.049,.044,stone)
    for(let i=-6;i<=6;i++)f.box(x+i*(width+.164)/13,b+h+.162-.087*(i/6)**2,-.121,
      (width+.153)/13,.248,.316,clay,0,-i*.047)
  })
}
function walls(f,model){
  for(const [name,x,z,a] of [['west',0,0,0],['east',0,-d,pi],['north',-w/2,-d/2,-half],['south',w/2,-d/2,half]]){
    const side=!!x,span=side?d-.32:w
    const p=model.elevation(name,face(f,x,z,a),{width:span,skin:true})
    if(name==='west'){
      p.door({id:'firing-floor',x:coolerDoor,width:2.44,height:2.91,z:-.15,sill:floor,
        paired:true,walkThrough:'both',kind:'boarded',paint:oak,trim:green})
      p.box(coolerDoor,floor-.048,-.113,2.56,.099,.561,loadingSill)
      p.box(coolerDoor,floor-.314,.315,2.523,.308,.59,stone)
      p.box(coolerDoor,3.273,-.093,2.931,.304,.378,stone)
      for(const k of sides)p.obstacle(coolerDoor+k*1.21,-.718,.101,1.21)
      for(const x of [-5.63,-2.964,2.668])light(p,x,1.582,1.674,1.97,true,'yard-'+x)
    }
    if(!side){
      for(const k of sides){
        light(p,k*3.901,7.757,1.396,1.565,k<0,'cooling-'+k)
        p.aperture({x:k*4.06,width:6.88,base:9.681,top:10.886,part:'louvre-'+k})
        louvres(p,k*4.06,9.681,-.13,6.88,6,9)
      }
      gutter(p,{path:[[-w/2,10.811,.128],[w/2,10.811,.128]]})
      if(name==='west')downpipe(p,{path:[[-7.4,10.81,.147],[-7.4,.485,.147],[-7.4,.217,.298]]})
    }
    lineWall(p,{base:-.83,top:eaves,depth:.19,material:cream,width:side?span:w-.7})
    wallPiers(p,.35)
  }
}
function ventilation(f){
  const q=retain(f,'cooler-stack')
  // Batter the shaft through the iron hoops; carry the opening
  // through the projecting rings to a dark throat below the lip.
  const r=y=>.899-y*.013
  q.box(0,1.41,-.14,2.033,3.86,1.753,brick)
  q.box(0,3.312,-.14,2.121,.221,1.868,stone)
  q.cyl(0,13.515,-.14,r(23.71),r(3.32),20.39,brick,20)
  for(let y=4.2;y<22.8;y+=2.75)q.cyl(0,y,-.14,r(y)+.023,r(y)+.023,.065,iron,20)
  for(const [y,t,b,h] of [[22.68,.677,.614,.17],[22.835,.712,.671,.158],[23.159,.715,.712,.518],[23.512,.789,.711,.197],[23.714,.81,.81,.224]])
    q.cyl(0,y,-.14,t,b,h,clay,20)
  q.cyl(0,23.831,-.14,.501,.501,.027,coal,20)
  for(let i=0;i<24;i++){
    const a=i*pi/12
    q.box(.621*Math.sin(a),23.906,.621*Math.cos(a)-.14,.164,.167,.25,brick,a)
  }
  f.flue(0,23.973,-.14)
  // Stop the roof slopes short of the ventilator curb at the ridge.
  for(const k of sides){
    const a=3.91,b=1.873
    f.box(0,eaves+b/2,-d/2+k*2.742,w+.139,.139,Math.hypot(a,b)+.201,slate,0,0,k*Math.atan2(b,a))
    f.gable(k*(w/2-.12),eaves,-d/2,.244,2.23,d,brick)
    for(const side of sides)f.box(side*5.485,12.965,-d/2+k*.38,4.62,.132,.898,slate,0,0,k*.446)
    louvres(f,0,12.789,-d/2+k*.78,6.43,7,6)
    f.box(k*3.212,13.166,-d/2,.107,.836,1.59,oak)
    f.box(0,13.868,-d/2+k*.492,6.762,.122,1.178,slate,0,0,k*.44)
  }
  f.box(0,14.119,-d/2,6.882,.133,.181,iron)
}
function loftStair(f){
  const front=start,back=d-.31,low=(floor+loft)/2
  const slab=(x,X,u,U,y)=>{
    const rows=Math.round((U-u)/.171),board=(U-u)/rows,bays=Math.ceil((X-x)/1.111)
    const span=(X-x)/bays,deal=material('wood','#926f50')
    for(let i=0;i<=bays;i++)
      f.box(x+.06+i*(X-x-.12)/bays,y-.126,-(u+U)/2,.114,.145,U-u,oak)
    for(let j=0;j<rows;j++){
      const z=-u-(j+.5)*board
      for(let i=0;i<bays;){
        const to=Math.min(bays,i+(i===0?2+j%3:4))
        f.box(x+span*(i+to)/2,y-.028,z,(to-i)*span-.004,.056,board-.004,j%4===2?oak:deal)
        for(const a of [i*span+.054,to*span-.054])for(const k of sides)
          f.cyl(x+a,y-.003,z+k*board*.29,.005,.005,.007,iron,8)
        i=to
      }
    }
  }
  const a=stairX-flight,b=stairX+flight
  slab(-w/2+.31,w/2-.31,.31,front,loft)
  slab(-w/2+.31,a,front,back,loft)
  slab(b,w/2-.31,front,back,loft)
  slab(a,b,turn,back,low)
  for(const x of [a,b]){
    f.box(x,loft-.116,-(start+back)/2,.121,.234,back-start,oak)
    f.box(x,loft-.068,-(start+back)/2,.133,.136,back-start,green)
    f.box(x,loft+.067,-(start+back)/2,.053,.134,back-start,oak)
    // The stringer and the joists at the half landing share a post.
    f.cyl(x,(floor+loft)/2,-turn,.055,.071,loft-floor,green,14)
    for(const y of [floor+.051,low-.134,loft-.177])f.cyl(x,y,-turn,.107,.114,.117,iron,16)
    f.beam(x,low-.94,-turn,x,low-.168,-turn-.733,.112,oak)
    for(const v of [start,turn,back]){
      f.box(x,loft-.094,-v,.159,.204,.128,iron)
      f.cyl(x,loft+.984,-v,.055,.032,.073,brass,16)
    }
  }
  for(const v of [turn,back])f.box(stairX,low-.153,-v,2*flight+.194,.191,.142,green)
  for(const k of sides){
    const x=stairX+k*flight/2,h=k<0?floor:loft
    for(let i=0;i<steps;i++){
      const y=h-k*rise*(k<0?i+1:i),z=-start-(i+.5)*tread
      f.box(x,y-.04,z,flight,.08,tread+.009,oak)
      const edge=z-k*tread*.45
      f.box(x,y-.012,edge,flight,.025,.046,iron)
      f.box(x,y-.023,edge-k*.021,flight,.048,.009,plate)
      for(const j of sides){
        const u=x+j*.55
        f.cyl(x+j*.451,y+.001,edge,.009,.009,.003,brass,10)
        f.box(u,y-.124,z,.078,.103,.192,green)
        f.cyl(u+j*.033,y-.113,z,.021,.021,.042,steel,6,half)
        if(i%4===0){
          const rail=h+(low-h)*(i+.5)/steps+.951
          f.cyl(u,(y+rail)/2,z,.019,.023,rail-y+.16,green,12)
          for(const v of [y+.035,rail-.48,rail-.046])f.cyl(u,v,z,.032,.035,.052,iron,12)
          f.cyl(u,y+.009,z,.057,.057,.018,steel,16)
        }
      }
    }
    for(const j of sides)for(const off of [-.158,.47,.951])
      f.beam(x+j*.55,h+off,-start,x+j*.55,low+off,-turn,off<0?.126:.053,off<0?green:oak)
    for(const h of [.46,.96]){
      f.beam(stairX+k*flight,loft+h,-start,stairX+k*flight,loft+h,-back,.049,green)
      if(k<0)f.beam(a,loft+h,-start,stairX,loft+h,-start,.049,green)
      else f.beam(a,loft+h,-back,b,loft+h,-back,.049,green)
    }
    for(let j=0;j<=6;j++){
      const u=stairX+k*flight,z=-start-j*(back-start)/6
      f.cyl(u,loft+.45,z,.022,.022,.999,green,10)
      for(const v of [.024,.46,.941])f.cyl(u,loft+v,z,.037,.039,.056,iron,12)
    }
  }
  f.cyl(stairX,loft+.471,-start,.023,.035,1.027,green,14)
  f.ball(stairX,loft+1.004,-start,.043,.043,.043,brass)
}
// A scale folded over the rim of the copper pan. The bottom of
// the brass case dips below the wort, leaving the stem in view.
function thermometer(t,x){
  const a=placed(t,x,2.403,0,.731)
  a.box(0,.016,-.056,.107,.026,.151,gunmetal)
  a.box(0,-.052,.008,.107,.133,.027,brass)
  for(const k of sides)stud(a,k*.033,-.078,.022,.009)
  a.cyl(0,-.124,-.134,.014,.021,.292,brass,14)
  a.box(0,.206,-.121,.109,.402,.027,gunmetal)
  a.box(0,.209,-.105,.091,.369,.009,wax)
  for(let i=0;i<=30;i++)
    a.box(.026,.059+i*.01,-.099,i%5?.012:.027,.002,.004,black)
  a.cyl(-.009,.207,-.097,.008,.008,.361,water,12)
  a.cyl(-.009,.126,-.089,.003,.003,.201,red,8)
  a.cyl(-.009,.39,-.097,.013,.013,.019,brass,10)
  for(const k of sides){
    a.box(.048*k,.218,-.093,.009,.388,.034,brass)
    stud(a,.031*k,.381,-.099,.005)
  }
  clearPane(placed(a,0,.053,0,0),0,.211,.091,.363)
}

function pan(f){
  const tank=placed(f,1.5,-4.765,0,loft)
  tank.box(0,.242,0,9.28,.202,4.79,copper)
  for(let i=-4;i<=4;i++){
    tank.box(i,.07,0,.138,.141,4.997,oak)
    for(const k of sides){
      tank.box(i,.104,k*2.431,.142,.074,.151,iron)
      tank.box(i,.451,k*2.429,.072,.681,.085,iron)
      tank.box(i,.768,k*2.379,.081,.049,.185,plate)
      tank.cyl(i,.802,k*2.438,.034,.034,.038,brass,6)
      tank.cyl(i,.826,k*2.438,.016,.016,.017,steel,10)
    }
  }
  // Lapped copper sheets with a rolled edge and two lines of
  // rivets. The clamps bear on the ends of the timber sleepers.
  function rim(a,width,n){
    const pitch=width/n
    a.box(0,.521,0,width,.419,.084,copper)
    a.box(0,.714,0,width,.026,.106,gunmetal)
    a.cyl(0,.734,0,.021,.021,width+.023,lip,14,half)
    a.box(0,.341,.036,width,.044,.037,lip)
    a.box(0,.58,-.043,width,.009,.009,'#aa6333')
    for(let i=0;i<n;i++){
      const x=(i+.5)*pitch-width/2
      a.box(x,.52,.044,.043,.359,.009,lip)
      a.box(x,.645,-.044,.043,.129,.009,lip)
      for(let j=0;j<5;j++){
        a.cyl(x,.382+j*.075,.052,.009,.009,.011,gunmetal,10,0,half)
        for(const y of [.343,.677])a.cyl(x+(j-2)*pitch/5,y,.052,.009,.009,.008,gunmetal,10,0,half)
      }
    }
  }
  for(const k of sides){
    rim(placed(tank,0,k*2.359,k>0?0:pi,0),9.28,10)
    rim(placed(tank,k*4.604,0,k*half,0),4.79,5)
  }
  tank.box(0,.577,0,9.113,.007,4.636,'#874920')
  for(const x of [-3.4,2.2])thermometer(tank,x)
  // Bring the hot main over the rear walk, then down into a
  // shallow perforated receiver. A lip stands clear of the wort.
  pipe(tank,.06,copper,[-4.341,.832,0],[-4.341,2.402,0],[-4.341,2.402,-4.184],
    [-4.341,-2.381,-4.184],[-4.341,-2.381,-3.378])
  for(const z of [-1.05,-2.885]){
    tank.cyl(-4.341,2.402,z,.083,.083,.044,gunmetal,14,0,half)
    tank.cyl(-4.341,2.889,z,.012,.012,.989,iron,10)
    tank.box(-3.889,3.364,z,1.106,.046,.071,green)
    tank.beam(-4.313,3.348,z,-3.438,3.003,z,.041,iron)
    tank.box(-3.424,3.18,z,.067,.432,.097,green)
  }
  for(const y of [1.148,1.416])joint(tank,-4.341,y,0,.064)
  tank.cyl(-4.341,1.281,0,.094,.094,.213,green,16)
  valve(placed(tank,-4.341,0,-half,0),0,1.281,.19,.124)
  tank.cyl(-4.341,.841,0,.065,.116,.112,gunmetal,24)
  tank.cyl(-4.341,.783,0,.11,.11,.008,black,24)
  for(const k of sides){
    tank.box(-4.332,.623,k*.526,.499,.241,.023,copper)
    tank.box(-4.332,.749,k*.526,.534,.026,.033,brass)
    tank.box(-4.597,.745,k*.526,.126,.031,.097,iron)
  }
  tank.box(-4.08,.637,0,.027,.128,1.071,copper)
  for(let i=-12;i<=12;i++)tank.box(-4.08,.722,.042*i,.027,.047,.021,lip)
  // Removable slotted strainer directly above the refrigerator.
  const s=placed(tank,2.5,-1.235,0,.577)
  s.cyl(0,.019,0,.264,.279,.051,gunmetal,36)
  s.cyl(0,.083,0,.209,.217,.146,black,36)
  for(let i=0;i<36;i++){
    const a=i*pi/18
    s.box(.218*sin(a),.102,.218*cos(a),.024,.126,.021,brass,a)
  }
  s.cyl(0,.162,0,.249,.249,.024,copper,36)
  s.cyl(0,.18,0,.092,.229,.016,lip,36)
  s.cyl(0,.19,0,.092,.092,.012,copper,24)
  bend(s,gunmetal,.011,[[-.072,.188,0],[-.072,.24,0],[-.056,.254,0],[.056,.254,0],[.072,.24,0],[.072,.188,0]])
}

function vessel(f){
  // Thin-film refrigerator. The two header cheeks return the water
  // through the next tube; the wort falls from the perforated trough.
  const t=placed(f,4,-6,0,floor)
  for(const k of sides){
    t.box(k*1.373,1.325,0,.173,2.592,.267,green)
    t.box(k*1.373,.084,0,.421,.158,.946,iron)
    for(const j of sides){
      t.box(k*1.373,1.341,j*.148,.204,2.387,.029,plate)
      t.beam(k*1.373,.671,j*.137,k*1.373,.152,j*.432,.061,green)
      for(const u of sides){
        t.cyl(k*1.373+u*.137,.173,j*.387,.032,.032,.026,brass,6)
        t.cyl(k*1.373+u*.137,.189,j*.387,.018,.018,.022,steel,10)
      }
    }
    for(let j=0;j<13;j++){
      const x=k*1.368,y=.5185+.162*j
      t.cyl(x,y,.172,.036,.036,.039,gunmetal,16,0,half)
      stud(t,x,y,.194,.022,brass)
      for(const side of sides)stud(t,x+side*.073,y,.164,.009)
    }
  }
  for(let i=0;i<26;i++){
    const y=.478+i*.081
    t.cyl(0,y,0,.037,.037,2.686,copper,14,half)
    t.cyl(0,y,.031,.011,.011,2.67,brass,8,half)
    if(i<25){
      const k=i%2?-1:1
      bend(t,copper,.028,samples(14,u=>[k*(1.46+.0405*sin(u*pi)),y+.0405*(1-cos(pi*u)),0]))
      for(const h of [y,y+.081])t.cyl(1.459*k,h,0,.036,.036,.022,brass,12,half)
    }
  }
  for(const h of [.299,2.639]){
    t.box(0,h,0,2.94,.055,.592,copper)
    for(const k of sides){
      t.box(0,h+.091,k*.282,2.941,.167,.027,copper)
      t.cyl(0,h+.174,k*.282,.015,.015,2.982,lip,14,half)
      t.box(k*1.461,h+.094,0,.021,.163,.563,copper)
      t.box(0,h+.019,k*.294,2.951,.045,.017,gunmetal)
      for(let j=-14;j<=14;j++)t.cyl(.102*j,h+.019,k*.306,.009,.009,.01,brass,10,0,half)
    }
  }
  for(let i=-29;i<=29;i++){
    const x=i*.042
    t.cyl(x,2.593,0,.009,.013,.044,gunmetal,10)
    t.cyl(x,2.668,0,.009,.009,.006,black,10)
  }
  pipe(t,.049,copper,[-1.368,.511,0],[-1.368,.511,.552],[0,.511,.552],[0,1.35,.552],[0,1.35,.073])
  valve(t,0,1.067,.726)
  gauge(t,0,1.483,.534,.091)
  t.cyl(0,1.397,.552,.036,.036,.119,gunmetal,6)
  for(const h of [.919,1.215])joint(t,0,h,.552,.054)
  pipe(t,.044,green,[-1.367,2.504,0],[-1.367,2.504,-.58],[-1.367,6.764,-.58],[-1.367,6.764,-3.291])
  pipe(t,.063,copper,[0,2.728,0],[0,7.411,0])
  for(const h of [3.21,3.532,6.879])joint(t,0,h,0,.076)
  t.cyl(0,3.369,0,.106,.106,.207,green,20)
  valve(t,0,3.369,.206,.123)
  for(const k of sides)t.beam(0,3.064,0,k*1.359,2.57,0,.041,iron)
  pipe(t,.06,copper,[1.33,.31,.214],[1.57,.31,.214],[1.57,6.33,.214],[1.57,6.33,3.304],[3.93,6.33,3.304])
  for(const h of [.68,.964,5.786])joint(t,1.57,h,.214,.063)
  valve(t,1.57,.823,.397,.118)
  pan(f)
}
// On the front tube plate the inner ends of the two catches stop
// either side of the common valve. The hinges lift clear outwards.
function furnace(q,k){
  const a=placed(q,k*.58,0,0,1.242)
  for(const [r,z,h,c] of [[.492,.067,.161,green],[.413,.141,.047,black],
    [.393,.18,.066,plate],[.354,.208,.081,iron],[.316,.244,.021,green]])
    a.cyl(0,0,z,r,r,h,c,40,0,half)
  bead(a,0,0,.212,.377,.012,steel)
  bead(a,0,0,.252,.297,.009,plate)
  for(let i=0;i<16;i++){
    const t=(i+.5)*pi/8
    stud(a,.453*cos(t),.453*sin(t),.147,.019,plate)
  }
  // Rosette in the door. The dark pockets sit between a fixed pair
  // of ledges and the six webs of the sliding regulator.
  a.cyl(0,.056,.259,.191,.191,.019,black,32,0,half)
  bead(a,0,.056,.271,.179,.012,iron)
  for(let i=0;i<6;i++){
    const t=i*pi/3
    a.box(-.116*sin(t),.056+.116*cos(t),.27,.052,.117,.018,plate,0,t)
  }
  a.cyl(0,.056,.279,.067,.067,.029,plate,20,0,half)
  stud(a,0,.056,.294,.026)
  a.beam(0,.056,.293,k*.119,.204,.297,.033,steel)
  a.cyl(k*.119,.204,.326,.021,.017,.089,gunmetal,12,0,half)
  for(const side of sides){
    const y=side*.193
    a.box(k*.426,y,.19,.126,.112,.091,iron)
    a.box(k*.293,y,.265,.236,.064,.033,plate)
    a.box(k*.403,y,.245,.044,.063,.072,steel)
    a.cyl(k*.411,y,.258,.014,.014,.164,brass,12)
    for(let i=-1;i<=1;i++)
      a.cyl(k*.411,y+.044*i,.258,.029,.029,.039,i?iron:plate,14)
    for(const x of [.212,.305])stud(a,x*k,y,.282,.012)
  }
  const y=-.151
  a.box(-k*.391,y,.201,.091,.128,.115,iron)
  a.box(-k*.325,y,.246,.153,.043,.041,steel)
  a.beam(-k*.276,y,.268,-k*.197,y-.079,.277,.029,gunmetal)
  stud(a,-k*.277,y,.271,.024)
  a.cyl(-k*.194,y-.082,.294,.023,.028,.075,black,16,0,half)
  // Hinged ashpit louvres share one upright link. The link carries
  // the dog into a notched quadrant at the top edge.
  const b=placed(q,k*.58,0,0,.309)
  b.box(0,0,.106,.694,.343,.134,iron)
  b.box(0,0,.175,.614,.284,.012,black)
  for(let j=-2;j<=2;j++){
    b.box(0,j*.054,.198,.589,.021,.05,plate,0,0,.27)
    b.cyl(0,j*.054,.201,.009,.009,.657,steel,8,half)
    b.cyl(k*.256,j*.054,.232,.009,.009,.026,brass,10,0,half)
  }
  for(const x of sides)for(const y of sides)stud(b,x*.323,y*.139,.174,.012)
  b.box(k*.256,.038,.231,.027,.321,.012,green)
  b.beam(k*.256,.178,.232,k*.123,.225,.238,.018,steel)
  b.cyl(k*.122,.225,.251,.017,.017,.084,black,12,0,half)
  b.box(0,-.219,.14,.726,.045,.23,plate)
  b.box(0,-.186,.243,.726,.033,.024,steel)
  b.box(0,-.262,.09,.716,.046,.153,clay)
}

// Glass between two independently cocked bushes. The white witness
// strip, dark water line and guards are separate from the glass tube.
function waterGlass(q,k){
  const g=placed(q,k*1.014,0,0,1.881)
  g.box(0,0,.119,.145,.541,.031,black)
  g.box(0,0,.137,.092,.508,.011,wax)
  for(let i=-6;i<=6;i++)
    g.box(k*.031,i*.033,.144,i%3?.017:.029,.003,.003,black)
  for(const j of sides){
    const y=.263*j
    g.cyl(0,y,.126,.057,.057,.214,gunmetal,16,0,half)
    g.cyl(0,y,.033,.089,.089,.043,plate,20,0,half)
    g.cyl(0,y,.211,.043,.043,.116,brass,6)
    g.cyl(0,y,.247,.014,.014,.069,steel,12,0,half)
    g.box(0,y,.279,.124,.021,.019,brass)
    g.cyl(0,j*.215,.2,.033,.033,.055,gunmetal,12)
    g.cyl(0,j*.182,.2,.029,.029,.026,brass,6)
    g.cyl(.04*j,0,.226,.006,.006,.506,brass,10)
  }
  g.cyl(0,0,.201,.018,.018,.368,water,16)
  g.cyl(0,.102,.201,.0184,.0184,.151,wax,16)
  g.cyl(0,.026,.201,.019,.019,.006,black,14)
  g.cyl(-.008,0,.218,.002,.002,.354,wax,7)
  clearPane(placed(g,0,.379,0,0),0,0,.069,.392)
  pipe(g,.012,copper,[0,-.293,.199],[0,-.371,.199],[k*.211,-.447,.199],[k*.211,-1.789,.199])
  g.box(k*.21,-1.776,.203,.181,.061,.148,iron)
  g.box(k*.21,-1.74,.203,.133,.013,.112,black)
}

function steamHead(q){
  // Two springs hold the lifting beam down on the valves. A weighted
  // chain lets the fireman lift the far end from the flags.
  for(const k of sides){
    const x=k*.58,z=-1.172
    revolve(q,green,[[2.645,.212],[2.879,.208],[2.899,.246],[2.949,.246],
      [2.967,.161],[3.083,.161],[3.124,.196],[3.173,.196]],{x,z,steps:30,range:185})
    joint(q,x,3.179,z,.123)
    q.cyl(x,3.298,z,.129,.137,.137,brass,18)
    q.cyl(x,3.487,z,.031,.031,.302,steel,14)
    q.cyl(x,3.486,z,.07,.07,.065,gunmetal,6)
    const u=k*.278
    q.box(u,2.989,z,.14,.113,.152,green)
    q.cyl(u,3.309,z,.024,.024,.614,steel,14)
    for(const y of [3.046,3.48])q.cyl(u,y,z,.089,.089,.033,brass,20)
    // Twenty stations per turn, with the end turns captive in
    // the circular recesses on the two spring seats.
    bend(q,black,.011,samples(160,t=>[u+.059*cos(16*pi*t),3.069+.389*t,z+.059*sin(16*pi*t)]))
    q.cyl(u,3.604,z,.053,.053,.066,iron,6)
  }
  q.box(-.161,3.538,-1.172,1.829,.08,.093,green)
  for(const k of sides)q.box(-1.01,3.504,-1.172+.068*k,.059,.141,.026,steel)
  q.cyl(-1.01,3.465,-1.172,.017,.017,.18,brass,10,0,half)
  q.beam(-1.01,3.46,-1.172,-1.48,3.06,-1.172,.014,black)
  q.beam(-1.48,3.06,-1.172,-1.48,3.06,.164,.016,black)
  q.cyl(-1.48,3.053,.164,.053,.053,.049,brass,16,half)
  q.beam(-1.48,3.053,.164,-1.48,1.778,.164,.013,iron)
  bead(q,-1.48,1.727,.164,.051,.009,gunmetal)
  // Brackets below the two sheaves.
  for(const z of [-1.172,.164]){
    q.beam(-1.48,1.686,Math.min(z,0),-1.48,3.053,z,.044,green)
    q.beam(-1.48,2.638,z,-1.195,2.013,Math.min(z,0),.051,plate)
  }
}

function firingTools(q){
  // Flush with the end of the bunker, outside the shovel stroke.
  const rack=placed(q,-3.46,-.449,0,0)
  rack.box(0,1.18,0,1.421,.148,.061,oak)
  for(const k of sides){
    rack.box(.591*k,.681,-.046,.074,1.364,.077,oak)
    stud(rack,.591*k,1.18,.033,.018)
    rack.box(.59*k,.278,.053,.083,.463,.039,iron)
    for(const y of [.109,.387])stud(rack,.59*k,y,.072)
  }
  for(const x of [-.403,-.067,.227,.438]){
    for(const k of sides){
      const a=x+.036*k
      rack.box(a,1.18,.073,.018,.015,.096,black)
      rack.box(a,1.195,.117,.018,.044,.016,black)
    }
    if(x<-.1){
      rack.cyl(x,.797,.089,.024,.019,.908,ash,14)
      rack.cyl(x,.391,.089,.026,.038,.148,iron,14)
      rack.box(x,.217,.096,.281,.275,.019,plate,0,0,-.118)
      rack.box(x,.077,.114,.288,.036,.023,steel)
      for(const k of sides){
        rack.box(x+k*.132,.221,.125,.016,.271,.068,iron,0,0,-.118)
        rack.beam(x,1.187,.089,x+k*.085,1.334,.089,.023,steel)
      }
      rack.cyl(x,1.334,.089,.023,.023,.206,ash,14,half)
    }else{
      const end=x===-.067?.141:.201
      rack.cyl(x,(1.224+end)/2,.089,.014,.013,1.224-end,black,10)
      bead(rack,x,1.274,.089,.051,.012,plate)
      if(x===-.067)rack.box(x,end,.089,.218,.093,.024,steel)
      else rack.beam(x,end,.089,x-.092,end-.082,.089,.022,plate)
    }
  }
}

function boiler(f){
  const q=placed(f,0,-3.68,0,floor)
  q.box(0,.845,-2.27,3.29,1.69,4.56,brick)
  q.cyl(0,1.56,-2.265,1.336,1.336,4.58,iron,56,0,half)
  for(let j=0;j<=5;j++){
    const z=-.892*j
    q.cyl(0,1.56,z,1.366,1.366,.097,green,56,0,half)
    for(let i=1;i<28;i++){
      const a=i*pi/28
      q.ball(1.366*cos(a),1.56+1.366*sin(a),z,.022,.022,.022,steel)
    }
  }
  for(const r of [1.217,1.324])bead(q,0,1.56,.05,r,.011,iron)
  for(let i=0;i<44;i++){
    const a=i*pi/22
    stud(q,1.276*cos(a),1.56+1.276*sin(a),.05,.031)
  }
  for(const k of sides){
    q.box(k*1.506,1.708,-2.268,.298,.088,4.577,stone)
    q.box(k*1.593,.846,.022,.095,1.69,.063,iron)
    for(let i=0;i<6;i++){
      q.box(k*1.626,.843,-i*.888,.091,1.663,.077,plate)
      stud(q,k*1.593,.127+i*.276,.054,.021)
    }
    furnace(q,k)
    waterGlass(q,k)
  }
  steamHead(q)
  q.cyl(0,1.028,.077,.092,.092,.118,gunmetal,16,0,half)
  valve(q,0,1.028,.227,.119)
  // Pig-tail siphon below the pressure gauge. Start and end the
  // coil on different planes so the two legs miss one another.
  const coil=samples(36,t=>[-.082+.082*cos(2*pi*t),1.806+.082*sin(2*pi*t),.167-.063*t])
  bend(q,copper,.012,[[0,2.014,.167],...coil.reverse(),[.061,1.883,.167],[.287,1.883,.167]])
  q.cyl(.287,1.883,.105,.026,.026,.149,brass,12,0,half)
  q.cyl(0,1.994,.143,.036,.036,.083,brass,6)
  q.cyl(0,2.242,.092,.087,.087,.139,iron,20,0,half)
  gauge(q,0,2.242,.143,.233)
  // The live steam line has its own isolating valve aft of the
  // safety pair. Carry it through the south wall to the cylinder.
  pipe(q,.074,copper,[0,2.756,-2.271],[0,3.705,-2.271],[3,3.705,-2.271],
    [3,3.705,-1.17],[3,2,-1.17],[3,2,.44],[7.871,2,.44])
  for(const y of [3.063,3.383])joint(q,0,y,-2.271,.093)
  q.cyl(0,3.221,-2.271,.138,.138,.218,green,24)
  valve(placed(q,0,-2.271,half,0),0,3.221,.283,.153)
  for(const k of sides)q.cyl(k*.194,3.221,-2.271,.041,.041,.118,gunmetal,16,half)
  for(const x of [3.611,5.432,7.166]){
    q.cyl(x,2,.44,.099,.099,.064,gunmetal,18,half)
    q.cyl(x,4.356,.44,.013,.013,4.681,iron,10)
    q.cyl(x,6.672,.44,.044,.044,.065,steel,6)
  }
  // Coal is retained behind three lift-out boards. The upper
  // course breaks into angled lumps behind the top board.
  q.box(-3.45,.156,-2.28,1.36,.312,3.656,coal)
  for(let i=0;i<14;i++)for(let j=0;j<5;j++){
    const x=-3.98+j*.264,z=-.776-i*.246,h=.081+.056*cos(i*1.92+j)
    q.cyl(x,.294+h,z,.091,.213,.186+h,coal,5,.336*sin(i+j),.344*cos(i-j),i*.51+j)
    q.cyl(x+.062,.341+h,z+.096,.041,.109,.131,black,5,.338,.468,j+i*.821)
  }
  for(const x of [-4.151,-2.736])q.box(x,.313,-2.27,.104,.632,3.799,oak)
  for(let j=0;j<3;j++)q.box(-3.45,.092+j*.183,-.398,1.491,.179,.092,oak)
  firingTools(q)
}

function framing(f){
  // Cross girders receive the deck joists. Align the flanged
  // capitals with the shoes of the trusses in the room above.
  for(let i=0;i<7;i++){
    const z=-.47-i*1.385
    const left=i<2?-7.483:stairX+flight
    f.box((left+7.483)/2,loft-.264,z,7.483-left,.142,.118,oak)
  }
  for(const x of [-4.364,-1.924,2.054,6.632]){
    f.box(x,loft-.332,-d/2,.182,.342,d-.43,green)
    for(const y of [loft-.173,loft-.504])f.box(x,y,-d/2,.258,.034,d-.42,plate)
    for(const z of [-.493,-8.726]){
      const s=z< -4?1:-1
      f.cyl(x,3.666,z,.097,.121,7.03,green,14)
      f.box(x,floor+.033,z,.379,.066,.407,plate)
      for(const k of sides)for(const j of sides)
        f.cyl(x+k*.151,floor+.075,z+j*.163,.022,.022,.037,brass,6)
      revolve(f,green,[[.262,.166],[.301,.166],[.317,.148],[.521,.148],
        [.531,.159],[.56,.159],[.577,.133],[.654,.119]],{x,z,steps:20})
      revolve(f,green,[[6.477,.102],[6.539,.138],[6.553,.154],[6.591,.154],
        [6.605,.131],[6.715,.154],[6.804,.186],[6.851,.186]],{x,z,steps:20})
      f.box(x,6.863,z,.376,.067,.388,plate)
      f.beam(x,6.232,z,x,6.913,z+s*.666,.092,green)
      for(const k of sides){
        f.box(x+k*.103,6.97,z+s*.61,.034,.211,.171,green)
        for(const j of sides)
          f.cyl(x+k*.129,6.98+j*.053,z+s*.61,.023,.023,.027,steel,6,half)
      }
    }
    f.box(x,10.897,-d/2,.18,.182,d-.29,oak)
    for(const k of sides){
      f.beam(x,10.849,-d/2+k*4.489,x,13.047,-d/2,.154,oak)
      const z=-d/2+k*1.524
      f.cyl(x,11.576,z,.017,.017,1.538,iron,12)
      f.cyl(x,10.763,z,.041,.041,.06,steel,6)
      f.box(x,10.796,z,.157,.027,.158,plate)
      f.beam(x,10.989,z,x,11.61,-d/2+2.935*k,.103,oak)
      for(const side of sides){
        f.box(x+side*.093,12.239,z,.024,.244,.112,iron)
        f.cyl(x+side*.106,12.287,z,.022,.022,.038,brass,6,half)
      }
      const foot=-d/2+4.172*k
      f.box(x,10.813,foot,.211,.039,.339,iron)
      for(const side of sides){
        f.box(x+side*.093,10.941,foot,.022,.286,.153,plate)
        f.cyl(x+side*.11,10.945,foot,.033,.033,.035,black,6,half)
      }
    }
  }
  for(const k of sides)for(const off of [1.061,2.269,3.671])
    f.box(0,12.872-off*.479,-d/2+k*off,w-.587,.134,.121,oak,0,0,k*.446)
}

function pendants(f){
  pipe(f,.019,iron,[-7.46,6.605,-2.559],[4.27,6.605,-2.559],[4.27,6.605,-3.19])
  for(const [x,z] of [[4.27,-3.19],[-2.35,-2.559]]){
    f.cyl(x,5.461,z,.014,.014,3.645,iron,8)
    f.cyl(x,6.605,z,.032,.032,.074,gunmetal,12)
    revolve(f,green,[[3.622,.313],[3.641,.327],[3.655,.325],
      [3.667,.287],[3.788,.076],[3.821,.076],[3.837,.051]],{x,z,steps:28})
    f.cyl(x,3.647,z,.281,.308,.009,wax,28)
    f.cyl(x,3.832,z,.044,.067,.139,brass,16)
    for(const y of [3.891,3.921])f.cyl(x,y,z,.029,.029,.024,gunmetal,6)
    f.cyl(x,3.777,z,.03,.03,.253,black,12)
    for(let i=0;i<6;i++){
      const u=.122*sin(i*pi/3),v=.122*cos(i*pi/3)
      f.cyl(x+u,3.55,z+v,.005,.005,.195,brass,8)
      f.beam(x+u,3.453,z+v,x,3.414,z,.009,gunmetal)
    }
    f.cyl(x,3.409,z,.034,.019,.032,brass,12)
    f.ball(x,3.563,z,.092,.113,.092,{gas:'#ffe6b6',burner:3})
  }
}

export function hanleyCooler(district){
  const f=placed(district.level(...coolerOrigin),...coolerOrigin,-coolerBearing,0)
  const model=building(f,{id:'pembroke-street/hanley-cooler',width:w,depth:d,wall:brick,base:-.83,eaves,
    period:1914,workroom:true,source:'CEDBP 754 (1882), Woolley fig. 11. OS 25-inch plate.',
    inferred:'Lower wall, firing floor, stair, pans, boiler, internal ducts and piping.'})
  f.footprint(0,-d/2,w,d)
  walls(f,model)
  ventilation(f)
  firingFloor(f)
  framing(retain(f,'hanley-cooler-frame'))
  loftStair(retain(f,'hanley-loft-stair'))
  boiler(retain(f,'hanley-boiler'))
  vessel(retain(f,'hanley-refrigerator'))
  pendants(f)
}
