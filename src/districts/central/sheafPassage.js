// Wheatsheaf Yard, 1913. Oxford History 127/129 (2026 frontal view
// and date), POX0094658, July 2026 Street View from 433,297. The LOWER
// window projects under its lead hood. The one above is almost flush.
// August 2024 walk from pano at 425,319 for plaster, transverse beams,
// painted brick, offset pipe and the short cover at the High end.
// The exact length of cover, rear lights and gas fittings are inferred.
import {placed} from '../../core/placement.js'
import {run,face,pi,sides,pitch} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {building} from '../../architecture/building.js'
import {bondRun} from '../../architecture/masonry/brickwork.js'
import {gableFace} from '../../architecture/gable.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {gasLantern} from '../../architecture/lampStandards.js'
import {loft,samples} from '../../architecture/geometry/surfaces.js'
import {profile,runMoulding} from '../../architecture/geometry/moulding.js'
import {archBand} from '../../architecture/geometry/stock.js'
import {downpipe,gutter} from '../../architecture/roofs/rainwater.js'
import {roofStack} from '../../architecture/roofs/assembly.js'
import {scroll} from '../../architecture/craft/wrought.js'
import {sheafWest,sheafEast,sheafDepth} from './highShops.js'
import {shopPair} from './sheafShops.js'

const oak=material('wood','#403129'),ink=material('paint','#302f2f')
const blue=material('brick','#423f3b'),wash=material('brick','#eae3d4')
const lime=material('render','#e1d6c0'),ashlar=material('ashlar','#c9b088')
const iron=material('iron','#393734'),lead=material('lead','#777779')
const gold=material('brass','#caa963'),tile=material('tile','#884739')
const source='Oxford History, 127 and 129 High Street, photograph and Jackson’s Oxford Journal, 16 Oct 1897. OS city plate. Street View Aug 2024 and July 2026.'
const cornice=profile(-.018).projection(.071).astragal(.009).fillet(.021)
  .cavetto(.044,.041).projection(.024).drip(.017,.009).fillet(.032).weather(.11,.018).points

function shelf(f,y,w,d,tint=oak){
  runMoulding(f,{path:[[-w/2,y,d],[w/2,y,d]],section:cornice,colour:tint,returns:[d,d]})
}

// A heavy transom, four separate casements and the small square
// leaded panes above. Turn the two projecting boxes back to the reveal.
function light(f,id,bottom,h,w,d,n=4){
  const y=bottom+h/2,upper=bottom+h,spring=upper-h*.318
  f.opening({id,kind:'casement',x:0,y,width:w,height:h,lights:n,rows:2,trim:ink},()=>{
    f.box(0,y,-.136,w,h,.047,{inset:'#47423c'})
    function panel(p,width,count){
      const step=(width-.074)/count
      for(let j=0;j<=count;j++){
        const a=(j-count/2)*step
        p.box(a,y,-.035,.081,h,.119,ink)
        p.box(a,y,.031,.053,h,.018,ink)
        for(const k of sides)p.box(a+.029*k,y,.04,.009,h,.013,oak)
      }
      for(const b of [bottom+.036,spring,upper-.036]){
        p.box(0,b,-.033,width,.075,.122,ink)
        p.box(0,b-.012,.036,width+.018,.027,.037,ink)
      }
      for(let j=0;j<count;j++){
        const x=(j+.5-count/2)*step
        for(const [a,b] of [[bottom+.068,spring-.034],[spring+.034,upper-.068]]){
          const v=(a+b)/2
          p.box(x,v,-.062,step-.076,b-a,.022,material('glass','#586365'))
          clearPane(face(p,0,.082),x,v,step-.078,b-a)
          for(const k of sides){
            p.box(x+k*(step/2-.055),v,-.021,.026,b-a,.055,ink)
            p.box(x,v+k*((b-a)/2-.014),-.021,step-.095,.028,.055,ink)
          }
          if(a>spring){
            const cols=Math.round((step-.12)/.087),rows=Math.round((b-a)/.09)
            for(let m=1;m<cols;m++)p.box(x+(m/cols-.5)*(step-.118),v,-.045,.009,b-a-.053,.012,iron)
            for(let m=1;m<rows;m++)p.box(x,a+(b-a)*m/rows,-.045,step-.119,.009,.012,iron)
          }
        }
      }
    }
    panel(face(f,0,d),w,n)
    if(d>.15)for(const k of sides)panel(face(f,k*(w/2-.035),d/2,k*pi/2),d+.035,1)
    for(const v of [upper-.021,bottom+.021])f.box(0,v,d/2-.04,w+.065,.054,d+.167,oak)
    f.box(0,bottom+.007,d+.043,w+.067,.029,.075,ink)
    shelf(f,upper,w,d)
  })
}

// The lead cap curves up from the lip of the bay to the bedding
// chase. Each raised roll follows that same changing section.
function hood(p,y,w){
  const rows=samples(14,t=>[y+t*.446,.557*(1-t)**2+.014,w/2-.338*t])
  const shade=reliefColour(lead)
  loft(p,shade,rows.map(([h,d,r])=>[[-r,h,-.009],[-r,h,d],[r,h,d],[r,h,-.009]]),{smooth:false,caps:true})
  for(const k of [-1,-.5,0,.5,1])for(let i=1;i<rows.length;i++){
    const a=([h,d,r])=>[k*r,h,d+.004]
    p.beam(...a(rows[i-1]),...a(rows[i]),.021,lead)
  }
}

function frieze(f,n){
  const span=(f.w-.176)/n
  for(let i=0;i<n;i++){
    const x=span*(i+.5-n/2)
    archBand(f,x,10.166,.111,span/2-.04,.29,.077,oak)
    for(const k of sides){
      f.box(x+k*(span/2-.021),10.155,.105,.044,.317,.152,oak)
      f.box(x+k*(span/2-.047),10.147,.162,.064,.074,.106,oak)
    }
  }
  f.box(0,10.609,.121,f.w,.235,.247,oak)
  shelf(f,9.876,f.w,.024)
  shelf(f,10.69,f.w,.195)
}

// The first-floor hood is round, the next triangular.
function centre(f){
  light(f,'first',4.276,2.122,.992,.034,1)
  light(f,'second',7.463,1.925,.992,.034,1)
  archBand(f,0,6.534,.095,.552,.363,.102,oak)
  f.sign('1897',0,6.641,.082,.646,.195,'#493d30','#d3bb80')
  for(const k of sides)scroll(f,{x:k*.362,y:6.622,z:.103,radius:.066,hand:k,start:pi/2,colour:oak})
  for(const k of sides){
    f.beam(k*.611,9.506,.092,0,9.84,.092,.096,oak)
    f.box(k*.938,7.05,.034,.26,5.69,.1,ashlar)
    for(const x of [-.073,0,.073])f.box(k*.938+x,6.612,.099,.035,.503,.031,ashlar)
    for(const j of sides)f.beam(k*.938+j*.086,7.118,.105,k*.938-j*.086,6.971,.105,.032,ashlar)
    f.box(k*.938,6.325,.088,.272,.062,.093,ashlar)
  }
  f.gable(0,9.5,.038,.092,.321,1.164,oak,pi/2)
  shelf(f,7.226,f.w,0,ashlar)
  frieze(f,2)
}

// CAMRA OXF/C/50, published Nov 2020, blade projecting from the
// west jamb. The pierced stay, pins, lettering and paint are inferred.
function blade(f){
  const p=placed(f,.864,.168,-pi/2,2.795)
  p.box(.029,.381,0,.061,.743,.123,iron)
  p.box(-.033,.368,.101,.153,.75,.104,oak)
  p.box(.122,.525,0,.157,.043,.052,iron)
  p.beam(.044,.721,0,.839,1.124,0,.032,iron)
  p.beam(.839,1.124,0,1.241,.721,0,.032,iron)
  p.beam(.839,1.124,0,-.053,1.124,0,.028,iron)
  p.box(.785,.715,0,1.542,.042,.076,iron)
  for(const x of [.194,1.361])scroll(p,{x,y:.609,radius:.092,start:pi/2,hand:x<1?1:-1})
  p.box(.814,.249,0,1.342,.328,.052,ink)
  for(const x of [.239,1.392]){
    p.cyl(x,.538,0,.014,.014,.358,iron,12)
    for(const y of [.402,.704])p.cyl(x,y,0,.024,.024,.071,gold,12)
  }
  for(const k of sides){
    p.box(.814,.249+k*.162,0,1.383,.03,.072,oak)
    p.sign('WHEATSHEAF',.814,.249,k*.029,1.296,.237,ink.tint,'#f1d694',k<0?pi:0)
    for(const y of [.026,.654])p.ball(.014,y,k*.083,.017,.019,.009,gold)
  }
  p.ball(1.54,.715,0,.044,.044,.044,gold)
}

// Dark glazed courses on the two returns visible below the lettered
// board in Taunt POX0102028. The tablet is too dark to transcribe.
function tiles(wall,x){
  const p=face(wall,x,0)
  const dark=material('paint','#35433c'),pale=material('paint','#99926d')
  p.box(0,.291,.011,1.524,.693,.018,edgeMortar)
  for(let i=0;i<10;i++)for(let j=0;j<4;j++){
    const q=face(p,.1524*(i-4.5),.021)
    const y=.038+.151*j
    q.box(0,y,0,.148,.147,.012,dark)
    for(const k of sides){
      q.box(.061*k,y,.007,.006,.122,.004,pale)
      q.box(0,y+.061*k,.007,.128,.006,.004,pale)
    }
    q.box(0,y,.009,.048,.048,.008,pale,0,pi/4)
  }
  p.box(0,.606,.021,1.524,.053,.061,dark)
  p.box(0,.644,.024,1.524,.025,.043,pale)
}

const edgeMortar=material('render','#998775')
function cheeks(model,f,width,height,d){
  for(const k of sides){
    const plane=face(f,k*width/2,-d/2,-k*pi/2)
    const wall=model.elevation(k>0?'west':'east',plane,{width:d,base:-.7,top:height,wall:wash,skin:true})
    const bed=(f.w-width)/2-.16
    f.box(k*(f.w-bed)/2,(height-.7)/2,-d/2,bed,height+.7,d,wash)
    f.block(k*(f.w+width)/4,-d/2,(f.w-width)/2,d)
    // The plinth ends on a whole bed. Stretchers and headers end
    // separately at the painted timber lintel.
    bondRun([{f:wall}],{pattern:['AB','bAa'],palette:{a:wash,b:'#e5ddcb'},
      mortar:'#c4bda9',beds:Array.from({length:18},(_,i)=>.608+i*.152)})
    bondRun([{f:wall}],{pattern:['AB','bAa'],palette:{a:blue,b:'#413e39'},
      mortar:'#564e44',beds:Array.from({length:6},(_,i)=>-.304+i*.152)})
    tiles(wall,k*(d/2-.762))
    const z=k*(d/2-.348)
    if(k>0){
      const notice=face(wall,d/2-.868,.036)
      notice.box(0,2.576,0,1.175,.611,.069,oak)
      notice.sign('WHEATSHEAF',0,2.575,.039,1.079,.293,oak.tint,'#e4ca87',0,{font:'roman'})
      for(const k of sides){
        notice.box(k*.568,2.573,.047,.052,.63,.053,ink)
        notice.box(0,2.573+k*.291,.047,1.156,.042,.053,ink)
        for(const v of [2.327,2.813])notice.ball(k*.568,v,.081,.009,.009,.009,gold)
      }
    }
    downpipe(wall,{path:[[-z,height,.089],[-z,.181,.089],[-z,.084,.184]],head:false,radius:.04})
    const at=k*(d/2-(k>0?5.23:10.93))
    const lamp=face(wall,at,0,-pi/2)
    lamp.box(.022,2.407,0,.043,.339,.132,iron)
    lamp.box(.147,2.48,0,.298,.03,.047,iron)
    scroll(lamp,{x:.113,y:2.392,radius:.073,hand:1,start:pi/2,to:[.268,2.472,0]})
    gasLantern(face(wall,at,.259,pi/4),{y:2.792,h:.289,r:.147,base:.094,tint:'#ffdda3'})
  }
  for(const at of [.27,2.6,5.76,8.93,12.10,d-.243]){
    const p=face(f,0,-at)
    p.box(0,height-.106,0,width+.16,.212,.144,oak)
    for(const k of sides){
      p.box(0,height-.19,k*.079,width,.025,.019,oak)
      p.box(k*(width/2-.059),height-.235,0,.143,.061,.205,iron)
      for(const side of sides)p.ball(k*(width/2-.092),height-.237,side*.105,.009,.009,.007,gold)
    }
  }
}

export function wheatsheaf(){
  const f=run(...sheafEast,...sheafWest),depth=sheafDepth
  const eaves=10.78,height=3.365,width=f.w-.396
  const model=building(f,{width:f.w,id:'high-street/wheatsheaf',period:1913,depth,eaves,
    source:source+' CAMRA OXF/C/50, High Street entrance.',
    inferred:'Cover length and height, plaster and beam section, rear joinery, sign and gas brackets.',
    wall:ashlar,base:height+.066})
  // The cheeks run right to the court. Record the opening between
  // their finished arrises, including the beam seats overhead.
  const front=model.elevation('front',f,{skin:true})
  const rear=model.elevation('rear',face(f,0,-depth,pi),{skin:true,wall:wash})
  for(const wall of [front,rear])wall.part('passage',{kind:'passage',x:0,z:-depth/2,
    y:height/2,width,height,depth,clearance:height-.266})
  f.footprint(0,-depth/2,width,depth)
  f.box(0,height+.033,-depth/2,f.w,.066,depth,lime)
  f.box(0,(eaves+height+.066)/2,-depth/2,f.w,eaves-height-.066,depth-.32,wash)
  cheeks(model,f,width,height,depth)
  centre(front)
  blade(front)
  for(const k of sides){
    const a=k*(width/2+.099)
    f.box(a,1.698,.061,.198,3.395,.13,ashlar)
    f.box(a,.235,.065,.214,.682,.155,ashlar)
  }
  for(const [y,h,c] of [[3.408,.111,ink],[3.79,.663,oak],[4.153,.073,ink]])
    f.box(0,y,.081,f.w,h,.183,c)
  shelf(front,4.155,width,.073)
  for(const [i,y] of [5.567,8.538].entries())
    rear.opening({id:'stair-'+i,kind:'sash',x:0,y,width:1.07,height:1.727,lights:3,rows:4,trim:ink})
  rear.box(0,3.532,.016,f.w,.21,.205,ashlar)
  f.box(0,eaves+.039,-depth/2,f.w,.104,depth+.26,lead)
  gutter(rear,{path:[[-f.w/2,eaves,.08],[f.w/2,eaves,.08]]})
  for(const k of sides){
    const x=k*(width/2-.089)
    downpipe(rear,{path:[[x,eaves,.165],[x,10.49,.165],[x,10.385,.093],
      [x,3.84,.093],[x,3.757,.172],[x,3.565,.172],[x,3.48,.171],
      [x,3.433,-.348],[x,height,-.348]],head:false,radius:.04})
  }
}

function attic(model,s,w,{eaves:y,rise,depth}){
  // The jetty survives over both lodging houses, including the two
  // short framing posts that stop against the sides of the box.
  const g=face(s,0,.243)
  gableFace(g,{base:y,eaves:y,width:w,rise,wall:lime,thickness:.326})
  const f=model.elevation('gable',g,{width:w,base:y,top:y+rise,wall:lime})
  light(f,'attic',y+.025,1.31,2.61,.392)
  const h=y+rise
  for(const k of sides){
    for(const [z,t] of [[.193,.191],[.292,.073],[.341,.024]])f.beam(k*w/2,y,z,0,h,z,t,ink)
    f.box(k*1.761,y+.557,-.015,.104,1.114,.17,oak)
    f.beam(k*1.76,y+.247,.014,k*1.333,y+.745,.014,.093,oak)
    for(const x of [.548,1.087]){
      const top=h-x*rise*2/w
      f.box(k*x,(top+y+1.411)/2,.021,.087,top-y-1.411,.113,oak)
    }
  }
  f.box(0,(h+y+1.405)/2,.025,.107,rise-1.405,.123,oak)
  f.box(0,y+1.414,.036,3.161,.132,.179,oak)
  for(const x of [-1.196,-.42,.42,1.196]){
    f.box(x,y-.062,.173,.12,.118,.506,oak)
    f.beam(x,y-.448,.031,x,y-.104,.336,.092,oak)
    f.box(x,y-.42,.05,.143,.091,.124,ink)
    f.ball(x,y-.467,.058,.042,.06,.042,oak)
  }
  for(const k of sides){
    const x=k*(w/2-.087)
    f.box(x,y-.193,.005,.193,.583,.386,oak)
    f.beam(x,y-.42,-.062,x,y-.124,.242,.126,oak)
    f.box(x,y-.124,.106,.239,.148,.368,oak)
    for(const h of [y-.397,y-.137])f.ball(x,h,.202,.017,.017,.012,iron)
  }
  const roof=face(s,0,(.553-depth)/2,pi/2)
  pitch(roof,0,y,0,depth+.553,w,rise,tile,ashlar,[])
  s.gable(0,y,-depth+.097,.194,rise,w,wash,pi/2)
  const chimney=face(s,-w/2+.445,-6.366,pi/2)
  roofStack(chimney,{width:1.41,depth:.631,flues:3,base:y-.081,shoulder:y+1.22,
    sill:y+2.33,top:y+3.088,colour:reliefColour('#98573f','brick')})
  for(const a of [-.47,0,.47])chimney.flue(a,y+4.06,0)
}

export function lodgingHouse(frame,w,plot){
  // Keep the shared courses and roof valleys level across the passage.
  const s=placed(frame,0,0,0,run(...sheafEast,...sheafWest).datum-frame.datum)
  const {depth:d,eaves:h,wall,shop}=plot,tailor=shop.trade==='tailor'
  const model=building(s,{...plot,width:w,base:-.7,storeys:4,tenant:shop.name,
    roof:{kind:'pitched',rise:plot.rise,cover:tile},
    source:source+' Taunt POX0102028 (1911), Savage POX0094658 (1946), POX0600132 (1949).',
    inferred:'Purnell entrance after the later Gill photographs. Lobby depth, lettering detail, roof backs, glass and goods.'})
  const sill=4.201
  s.box(0,(h+sill)/2,-d/2,w,h-sill,d-.32,wall)
  s.box(0,(sill-.7)/2,-(d+1.267)/2,w,sill+.7,d-1.587,wall)
  s.block(0,-(d+1.267)/2,w,d-1.267)
  const rear=model.elevation('rear',face(s,0,-d,pi),{skin:true,wall:wash})
  // The lodge gable butts against 129. The lower workshop leaves
  // space above its eaves and a narrow strip of sky to the east.
  if(tailor)for(const [i,[x,y,w,h]] of [[1.927,5.65,.962,1.746],
    [1.927,8.992,.962,1.648],[-1.884,9.185,1.017,1.373]].entries()){
    rear.opening({id:'room-'+i,x,y,width:w,height:h,kind:'sash',lights:3,rows:4,trim:ink})
  }
  const f=model.elevation('front',s,{skin:true,base:sill})
  light(f,'floor-1-bay-1',4.265,2.288,3.27,.428)
  hood(f,6.678,3.486)
  shelf(f,7.226,w,0,ashlar)
  light(f,'oriel',7.463,1.925,2.936,.048)
  frieze(f,7)
  attic(model,s,w,plot)
  const x=(tailor?-1:1)*(w/2-.157)
  f.box(x,7.069,.036,.274,5.653,.091,ashlar)
  for(const u of [-.076,0,.076])f.box(x+u,6.612,.093,.037,.551,.039,ashlar)
  for(const k of sides)f.beam(x+k*.083,7.129,.104,x-k*.083,6.986,.104,.027,ashlar)
  shopPair(model,s,w,shop,sill)
}
