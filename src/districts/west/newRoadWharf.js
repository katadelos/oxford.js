// New Road offices, c.1907. POX0102615 and the OS divisions fix
// the street shell. These are deductions from the six yard doors,
// the short depth and the weighing platform. Furniture, partitions,
// fitted shelves and glass are conjectural.
import {placed,retain} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {lineWall,wallPiers} from '../../architecture/masonry/lining.js'
import {floorboards,loadingBoards,loadingSill} from '../../architecture/millFloor.js'
import {gasPendant,writingDesk} from '../../architecture/sittingRoom.js'
import {tradePrint} from '../../architecture/tradePrint.js'
import {coalFloors,officeFloors,hallHalf,yardSteps} from './newRoadWharfLevels.js'

const cream=material('paint','#dfd1b1'),lime=material('paint','#dbd2b6'),green=material('paint','#505c4a')
const oak=material('wood','#754e32'),pine=material('wood','#a5794e'),dark=material('wood','#493225')
const brass=material('brass','#c09b56'),iron=material('iron','#403b32'),glass=material('paint','#d0c1a3')
const paper='#e4d5ae',book=['#63332a','#535233','#623f2e','#234448','#813924']
const room=(f,x,z,y=0,angle=0)=>placed(f,x,z,angle,y-f.datum)

// Unlike the painted interior backgrounds above shops, both sides
// of these sashes look into a real room. The upper meeting rail sits
// over the lower one and the little finger lifts face the clerk.
export function daylight(f,id,x,y,w=1.16,h=1.65,lights=3,rows=4,fixed=false){
  const g=retain(f,'office-joinery'),b=y-h/2,t=b+h
  f.opening({id,x,y,width:w,height:h,kind:fixed?'fixed':'sash',lights,rows},()=>{
    clearPane(f,x,y,w-.065,h-.069)
    for(const k of sides){
      const u=x+k*(w/2-.038)
      g.box(u,y,-.117,.074,h,.177,cream)
      g.box(u-.033*k,y,-.047,.023,h,.034,glass)
      g.box(u,y,-.194,.081,h,.056,green)
      g.box(u,y,-.288,.097,h+.05,.168,cream)
      g.box(x,y+k*(h/2-.04),-.119,w-.121,.078,.174,cream)
      g.box(x,y+k*(h/2-.023),-.295,w-.106,.056,.153,cream)
      if(!fixed){
        const a=x+k*w*.268
        for(const n of sides)g.cyl(a+n*.042,b+.054,-.211,.007,.008,.048,brass,8,0,pi/2)
        g.cyl(a,b+.054,-.233,.008,.008,.089,brass,8,pi/2)
      }
    }
    const v=w-.121
    for(let j=1;j<rows;j++){
      const meeting=!fixed&&j===rows/2,a=b+.067+(h-.134)*j/rows
      g.box(x,a,-.128,v,meeting?.064:.024,meeting?.119:.071,cream)
      g.box(x,a+.002,-.086,v,.012,.024,glass)
      if(meeting){
        g.box(x,a+.032,-.182,.075,.017,.033,brass)
        g.cyl(x,a+.051,-.179,.016,.022,.025,brass,10)
      }
    }
    for(let i=1;i<lights;i++){
      const u=x+v*(i/lights-.5)
      g.box(u,y,-.129,.024,h-.118,.064,cream)
      g.box(u,y,-.089,.012,h-.128,.018,glass)
    }
    f.box(x,b-.045,-.064,w+.158,.095,.312,'#b69f7e')
    g.box(x,b-.044,-.301,w+.192,.067,.249,oak)
    g.box(x,b-.079,-.395,w+.173,.031,.044,dark)
  })
}

export function officeDoor(f,id,x,width,level,hand='left'){
  const sill=level-f.datum
  f.door({id,x,width,height:2.106,sill,paint:'#434638',trim:'#d7c4a1',
    fanlight:'square',fanHeight:.361,walkThrough:hand})
  f.box(x,sill-.082,-.226,width+.151,.156,.377,'#a79274')
  for(const k of sides){
    const u=x+k*(width/2+.008)
    f.box(u,sill+1.234,-.248,.052,2.468,.221,oak)
    f.box(u,sill+1.234,-.368,.093,2.47,.038,green)
  }
  // Return the transom through the lining to the inside architrave.
  f.box(x,sill+2.149,-.204,width+.056,.084,.339,green)
  f.box(x,sill+2.105,.002,width+.023,.03,.032,cream)
  f.box(x,sill+2.127,-.377,width+.053,.016,.025,oak)
  f.box(x,sill+2.483,-.282,width+.128,.071,.226,green)
}

// Lining, plinth and collision share the host cuts. Exclude the
// shallow sockets cut for the rubbed brick heads from the plaster.
function shell(range,d,eaves,ceiling,attic=false){
  const f=range.front,w=f.w,top=ceiling-f.datum
  for(const g of [f,range.rear,range.ends[1],range.ends[-1]]){
    if(!g)continue
    const openings=g.cut.openings.filter(o=>o.head-o.bottom>.33)
    const lined={...g,cut:{leaf:g.cut.leaf,openings}}
    lineWall(lined,{base:-.58,top:eaves-.051,depth:.176,material:lime})
    lineWall(lined,{base:-.5,top:.257,depth:.054,back:.387,material:dark})
    lineWall(lined,{base:.242,top:1.041,depth:.036,back:.369,material:green})
    lineWall(lined,{base:1.041,top:1.084,depth:.061,back:.395,material:oak})
    wallPiers(g,.377)
  }
  f.box(0,top+.079,-d/2,w-.636,.158,d-.636,lime)
  if(attic)f.box(0,eaves-.049,-d/2,w-.624,.103,d-.624,lime)
  const n=Math.ceil(w/2.24)
  for(let j=1;j<n;j++)f.box((j/n-.5)*w,top-.061,-d/2,.119,.139,d-.649,oak)
  return top
}

function boards(f,width,d,store=false){
  const n=Math.ceil(d/.203),step=d/n,paint=store?loadingBoards:floorboards
  f.box(0,-.417,0,width,.734,d,dark)
  for(let j=0;j<n;j++){
    const z=(j+.5)*step-d/2
    f.box(0,-.024,z,width-.004,.048,step-.002,paint[(3*j+Math.floor(j/5))%paint.length])
  }
}

function desk(f,x,z,angle){
  const g=face(f,x,z,angle)
  writingDesk(g,0,0,0)
  g.obstacle(0,0,1.577,.81)
  g.obstacle(.071,.651,.47,.426)
}

// Ledgers with leather backs, shelf labels, ties on the folded
// vouchers and a wider bottom drawer for filing the weigh tickets.
function files(f,x,z,yaw,index,solid=true){
  const g=retain(face(f,x,z,yaw),'ledger-press')
  if(solid)g.obstacle(0,0,1.186,.399)
  g.box(0,1.026,-.175,1.152,2.052,.043,dark)
  for(const k of sides)g.box(k*.552,1.029,0,.056,2.051,.377,oak)
  for(let row=0;row<5;row++){
    const y=.444+row*.401
    g.box(0,y-.028,.006,1.12,.055,.387,oak)
    if(row===4)break
    for(let i=-1;i<=1;i++){
      const u=i*.341
      if((i+row+index)%3===0){
        for(let j=0;j<3;j++){
          g.box(u,y+.041+.081*j,0,.286,.078,.281,paper)
          for(const k of sides)g.box(u+k*.081,y+.041+.081*j,0,.007,.08,.285,dark)
        }
      }else for(let j=-2;j<=2;j++){
        const a=u+j*.064,h=.288+.009*((j+index+2)%4),c=book[(row+index+i+6)%5]
        g.box(a,y+h/2,.004,.062,h,.255,c)
        g.box(a,y+h/2,-.006,.053,h+.002,.231,paper)
        g.box(a,y+h*.66,.133,.044,.046,.005,paper)
        for(const v of [.043,h-.026])g.box(a,y+v,.133,.06,.005,.004,brass)
      }
    }
  }
  g.box(0,.197,.013,1.061,.376,.381,dark)
  for(const k of sides){
    g.box(k*.254,.204,.199,.489,.339,.037,oak)
    g.box(k*.254,.227,.225,.109,.055,.017,brass)
    g.box(k*.254,.227,.236,.094,.041,.006,paper)
    g.ball(k*.254,.139,.247,.023,.022,.031,brass)
  }
  g.box(0,2.058,0,1.204,.069,.428,dark)
  g.box(0,2.103,0,1.232,.032,.442,oak)
}

// A clock above the filing trays in the rear wing. Leave the
// workplace faces anonymous. No merchant names survive in the views.
function timepiece(f,x,y,z,yaw){
  const g=retain(face(f,x,z,yaw),'dial')
  for(const [r,h,d,colour] of [[.314,.071,.029,dark],[.298,.068,.075,oak],[.274,.028,.115,brass],
    [.257,.026,.127,iron],[.245,.016,.138,'#d9d1b8']])g.cyl(0,y,d,r,r,h,colour,48,0,pi/2)
  for(let i=0;i<60;i++){
    const t=i*pi/30,long=i%5===0,r=long?.207:.228
    g.box(r*Math.sin(t),y+r*Math.cos(t),.148,long?.011:.004,long?.046:.013,.004,iron,0,-t)
  }
  for(const [t,r,d] of [[.592,.135,.157],[-1.12,.187,.167]]){
    g.beam(-.03*Math.sin(t),y-.03*Math.cos(t),d,r*Math.sin(t),y+r*Math.cos(t),d,.011,iron)
  }
  g.cyl(0,y,.173,.019,.019,.034,brass,12,0,pi/2)
}

function slips(f,x,y,z,yaw,index){
  const g=retain(face(f,x,z,yaw),'tickets')
  g.box(0,y,.021,1.026,.736,.042,oak)
  for(const k of sides){
    g.box(k*.498,y,.049,.04,.739,.048,dark)
    g.box(0,y+k*.353,.049,.976,.032,.048,dark)
  }
  for(const i of [-1,0,1]){
    const u=i*.293
    g.box(u,y+.197,.072,.257,.229,.037,paper)
    tradePrint(g,'stationery',u,y+.198,.093,.238,.214,i+index)
    g.cyl(u,y+.293,.099,.008,.011,.025,brass,9,0,pi/2)
    for(let j=0;j<3;j++){
      const a=u+.017*j,b=y-.087-.034*j
      g.box(a,b,.079+.017*j,.216,.131,.009,paper)
      tradePrint(g,'card',a,b,.085+.017*j,.203,.117,i+index+j)
    }
  }
  g.box(0,y-.173,.138,.958,.061,.031,oak)
  for(let i=-3;i<=3;i++)g.box(i*.149,y-.246,.083,.021,.29,.113,dark)
}

// Small coal samples displayed by the weighing window. The pivot
// and load trays share their axis with the ebonised beam.
function sampleBalance(f,x,z){
  const g=retain(face(f,x,z,pi/2),'balance')
  g.box(0,.938,0,1.293,.084,.493,oak)
  g.obstacle(0,0,1.269,.468)
  for(const k of sides){
    g.box(k*.478,.449,0,.11,.902,.328,dark)
    g.beam(k*.478,.654,0,k*.19,.904,0,.061,oak)
  }
  g.box(0,1.008,0,1.148,.056,.373,iron)
  g.cyl(0,1.281,0,.022,.042,.521,brass,18)
  for(const y of [1.063,1.45,1.502])g.cyl(0,y,0,.061,.061,.027,brass,18)
  g.box(0,1.453,.061,.782,.024,.039,iron)
  g.cyl(0,1.454,.091,.035,.035,.081,brass,16,0,pi/2)
  for(const k of sides){
    const u=k*.373
    g.cyl(u,1.132,.061,.172,.133,.046,brass,24)
    for(let i=0;i<3;i++){
      const a=i*2*pi/3
      g.beam(u,1.451,.061,u+.154*Math.cos(a),1.146,.061+.154*Math.sin(a),.006,iron)
    }
    if(k===1)for(let j=0;j<7;j++){
      const a=j*pi/3
      g.ball(u+(j?.073:0)*Math.cos(a),1.168+(j===0?.031:0),.063+.073*Math.sin(a),.049,.041,.037,iron)
    }
    else for(const v of [-.05,.048]){
      g.cyl(u+v,1.188,.065,.039,.045,.077,brass,16)
      g.cyl(u+v,1.235,.065,.019,.017,.019,brass,12)
    }
  }
}

function partition(f,x,d,base,h,gap){
  const g=face(f,x,-d/2-.317,pi/2)
  const spans=gap?[[-d/2,-gap/2],[gap/2,d/2]]:[[-d/2,d/2]]
  for(const [a,b] of spans){
    const u=(a+b)/2
    g.box(u,(base+h)/2,0,b-a,h-base,.124,lime)
    g.box(u,base+.445,0,b-a,1.062,.152,green)
    g.box(u,base+.994,0,b-a,.049,.178,oak)
    g.box(u,base+.069,0,b-a,.195,.171,dark)
    g.obstacle(u,0,b-a,.161)
  }
  if(gap){
    const top=base+2.442
    g.box(0,(top+h)/2,0,gap,h-top,.124,lime)
    g.box(0,top,0,gap+.191,.114,.204,oak)
    for(const k of sides)g.box(k*gap/2,base+1.207,0,.109,2.428,.201,oak)
  }
}

export function coalClerks(range){
  const f=range.front,w=f.w,pitch=w/6,ceiling=f.datum+3.337
  const h=shell(range,3.85,3.93,ceiling)
  for(const [i,level] of coalFloors.entries()){
    const x=(i-2.5)*pitch,g=room(f,x,-1.925,level)
    if(i)partition(f,x-pitch/2,3.221,level-f.datum-.123,h)
    boards(g,pitch,3.522)
    gasPendant(g,-.189,-.124,ceiling-level,2.284)
    desk(g,-.438,i%2?.971:.898,pi)
    files(g,-1.405,-.658,pi/2,i)
    if(i%3===2)timepiece(g,1.637,1.994,.603,-pi/2)
    else slips(g,1.637,1.688,.447,-pi/2,i)
    g.box(-.619,.861,-1.487,1.47,.057,.23,oak)
    g.box(-.84,.918,-1.457,.331,.053,.161,paper)
    tradePrint(g,'card',-.84,.948,-1.457,.314,.143,i,{pitch:-pi/2})
  }
}

function link(f,x,width,y){
  f.aperture({x,width,base:y-f.datum,top:y-f.datum+2.249,through:true})
  f.box(x,y-f.datum+2.266,-.171,width+.179,.124,.364,oak)
  for(const k of sides)f.box(x+k*width/2,y-f.datum+1.118,-.176,.073,2.244,.376,oak)
}

function crates(f){
  // Offset the inner pair to leave a handcart's width at the doors.
  const paint=retain(f,'packing-boxes')
  for(const [x,z,n] of [[1.718,.342,2],[1.738,-.357,1],[-.597,.563,1]]){
    f.obstacle(x,z,.801,.576)
    for(let i=0;i<n;i++){
      const y=.551*i
      paint.box(x,y+.266,z,.779,.521,.55,dark)
      for(let j=-2;j<=2;j++)paint.box(x+j*.152,y+.271,z,.15,.528,.572,pine)
      for(const k of sides){
        const u=x+k*.267
        paint.box(u,y+.272,z,.044,.546,.584,iron)
        for(const j of sides)for(const h of [.086,.462])
          paint.cyl(u,y+h,z+j*.296,.009,.013,.015,brass,6,0,pi/2)
        paint.box(x+k*.39,y+.28,z,.022,.503,.552,pine)
        paint.box(x+k*.405,y+.28,z,.024,.065,.548,iron)
      }
    }
  }
}

export function wharfRooms(east,back,store){
  const f=east.front,w=f.w,half=hallHalf,{accounts,hall,manager,store:yard}=officeFloors
  const ceiling=f.datum+2.91
  for(const {x,z,w,d,y} of yardSteps){
    f.box(x,y-f.datum-.135,z-d/2,w,.27,d,'#baa783')
    f.box(x,y-f.datum-.029,z-d+.007,w+.011,.052,.051,'#c8b899')
  }
  link(east.rear,3.663,1.311,accounts)
  link(east.ends[1],-1.421,1.258,yard)
  const top=shell(east,5.3,5.96,ceiling,true)
  for(const k of sides){
    partition(f,k*half,4.641,-.052,top,1.411)
    const u=(w/2+half)/2
    const g=room(f,k*u,-2.65,k<0?accounts:manager)
    boards(g,w/2-half,4.981)
    gasPendant(g,0,0,ceiling-g.datum,2.273)
  }
  const centre=room(f,0,-2.65,hall)
  boards(centre,2*half,4.981)
  gasPendant(centre,0,.395,ceiling-hall,2.341)
  const clerks=room(f,0,0,accounts),office=room(f,0,0,manager)
  desk(clerks,-3.812,-.914,pi)
  files(clerks,-1.724,-.984,-pi/2,3)
  slips(centre,0,1.596,-2.239,0,0)
  timepiece(centre,0,2.324,-2.253,0)
  desk(office,2.934,-.962,pi)
  files(office,4.206,-4.717,0,4)
  // Keep the second floor lit through the upper sashes. Its stair
  // is beyond this walkable floor and the upper room is seen only
  // from outside. No obstacle is projected from the upper room.
  const attic=room(f,0,0,ceiling+.158)
  for(const x of [-3.645,-.841,3.625])files(attic,x,-4.635,0,2,false)
  gasPendant(attic,0,-2.368,5.895-top-.158,1.849)
  const wing=back.front
  clerks.box(-3.663,-.087,-5.3,1.371,.174,.724,oak)
  link(wing,-.92,1.311,accounts)
  shell(back,5.86,5.54,f.datum+2.79,true)
  const tally=room(wing,0,-2.93,accounts)
  boards(tally,wing.w-.326,5.532)
  gasPendant(tally,0,0,f.datum+2.79-accounts,2.248)
  desk(tally,1.354,-.417,-pi/2)
  files(tally,1.347,2.319,pi,3)
  sampleBalance(tally,-2.107,-1.103)
  slips(tally,2.346,1.637,-.476,-pi/2,4)
  timepiece(tally,2.339,1.948,.515,-pi/2)
  // One internal passage across the two abutting wall leaves.
  office.box(w/2,-.008,-1.229,.792,.286,1.261,oak)
  link(store.ends[-1],0,1.258,yard)
  const s=store.front
  store.rear.aperture({x:0,width:2.617,base:yard-s.datum,top:yard-s.datum+2.429,through:true})
  store.rear.part('cart',{kind:'passage',x:0,y:yard-s.datum+1.214,width:2.617,height:2.429})
  shell(store,2.31,2.82,s.datum+2.612)
  const shed=room(s,0,-1.155,yard)
  boards(shed,4.653,1.988,true)
  crates(shed)
  const head=room(store.rear,0,0,yard)
  head.box(0,-.041,-.099,2.613,.108,.235,loadingSill)
  head.box(0,2.49,-.078,2.936,.144,.432,oak)
  for(const k of sides){
    const u=k*1.343
    head.box(u,1.211,-.016,.113,2.429,.278,oak)
    const leaf=face(head,u-k*.055,.158,k*1.095)
    for(let j=0;j<8;j++)leaf.box(0,1.207,.076+j*.16,.046,2.324,.156,green)
    leaf.obstacle(0,.631,.067,1.269)
    for(const y of [.352,2.034]){
      leaf.box(.033,y,.579,.026,.062,1.119,iron)
      leaf.cyl(0,y,.006,.048,.047,.141,iron,10)
      for(let i=0;i<4;i++)leaf.ball(.049,y,.154+i*.285,.011,.013,.013,iron)
    }
  }
}
