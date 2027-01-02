// Taunt POX0103672 and POX0103683, Pantin pl V.A looking east:
// longitudinal moulded beam, knee off the original post, high-back
// side chairs, white cloths and a dresser between the service doors.
// Room use and long table taken back from that view. Kitchen breast
// from Montgomery 2232/03, 13/01685/LBC, June 2013. Fittings inferred.
import {face,sides,pi} from '../../architecture/range.js'
import {placed} from '../../core/placement.js'
import {stockSection,stockLoft} from '../../architecture/geometry/stock.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {loft,revolve,sweep,samples} from '../../architecture/geometry/surfaces.js'
import {drape,cushion} from '../../architecture/houseLinen.js'
import {gasPendant,picture} from '../../architecture/sittingRoom.js'
import {panel} from '../../architecture/craft/oak.js'
import {coffeePot,kettle} from '../../architecture/copperware.js'
import {bottle} from '../../architecture/barStock.js'
import {goblet} from '../../architecture/innFittings.js'
import {produce,bread} from '../../architecture/foodDisplay.js'
import {pan} from '../../architecture/workshopStock.js'
import {frame,pipe,turned,edge} from '../north/lambCabinet.js'
import {plateStack,cheese} from './marketProvisions.js'
import {joint,screens} from '../../survey/goldenNorth.js'
import {glass,mahogany,oak,brass,ivory,dado,glaze,joinery} from './goldenHotel.js'

const pale=material('wood','#c9a275'),elm=material('wood','#9e7047')
const iron=material('iron','#302e28'),steel=material('iron','#b6b4ac')
const china=material('paint','#f2ece0'),green=material('paint','#2f594f')
const slate=material('slate','#5e5d58'),brick=material('brick','#a95643')
const copper=material('brass','#b4754c'),peach=material('render','#edd7bc')
const porcelain=glaze('#f3eddd'),lustre=glaze('#2f594f')
const girder=stockSection('golden-cross-girder',[[-.5,.5],[-.5,-.18],[-.412,-.21],[-.39,-.32],
  [-.44,-.348],[-.44,-.41],[-.35,-.47],[-.27,-.46],[-.23,-.37],[-.14,-.36],[-.14,-.5],
  [.14,-.5],[.14,-.36],[.23,-.37],[.27,-.46],[.35,-.47],[.44,-.41],[.44,-.348],
  [.39,-.32],[.412,-.21],[.5,-.18],[.5,.5]])(mahogany)

function chair(p){
  for(const k of sides){
    const x=.203*k
    joinery(p,[x,0,-.193],[x,.41,-.193],.039,.043,mahogany)
    joinery(p,[x,.41,-.193],[x,1.023,-.247],.041,.041,mahogany)
    turned(p,x,0,.195,mahogany,[[0,.017],[.03,.021],[.056,.015],[.131,.018],
      [.176,.022],[.192,.017],[.301,.022],[.311,.018],[.316,.024],[.325,.027],[.339,.025]])
    p.box(x,.384,.195,.051,.092,.052,mahogany)
    joinery(p,[x,.392,-.175],[x,.392,.171],.051,.036,oak,[1,0,0])
    joinery(p,[-.19,.397,.188*k],[.19,.397,.188*k],.054,.03,mahogany)
    p.cyl(x,.178,0,.012,.012,.367,mahogany,12,0,pi/2)
    p.cyl(x,.364,0,.005,.005,.372,mahogany,12,0,pi/2)
    for(const j of sides){
      const z=.192*j
      p.cyl(k*.225,.395,z,.004,.004,.009,oak,12,pi/2)
      p.cyl(x,.392,z+j*.024,.004,.004,.008,oak,12,0,pi/2)
      p.cyl(x,.178,z,.017,.017,.042,mahogany,12,0,pi/2)
      p.beam(x,.387,j*.134,k*.139,.387,j*.187,.032,oak)
    }
    p.box(x,.964,-.267,.024,.044,.005,oak)
    p.cyl(x,.966,-.273,.005,.005,.011,mahogany,10,0,pi/2)
  }
  p.box(0,.432,0,.421,.021,.393,oak)
  // Raised slip seat. The piping follows the corner of the leather,
  // with a double row of upholstery nails into the two side rails.
  const rim=samples(40,t=>{
    const c=Math.cos(t*pi*2),s=Math.sin(t*pi*2)
    return [.215*Math.sign(c)*Math.abs(c)**.21,.2*Math.sign(s)*Math.abs(s)**.22]
  },true)
  const pad=(r,y)=>rim.map(([x,z])=>[x*r,y,z*r])
  loft(p,glaze('#81543a',23),[pad(.79,.46),pad(.954,.46),pad(1,.451),pad(1,.44),pad(.942,.433)],{caps:true,range:95})
  sweep(p,glaze('#503124',23),pad(1,.444),samples(8,t=>[.003*Math.sin(t*pi*2),.003*Math.cos(t*pi*2)],true),
    {loop:true,closed:true,smooth:true,range:95})
  for(const k of sides)for(let i=-4;i<=4;i++)p.ball(k*.216,.448,i*.033,.002,.003,.003,brass)
  p.cyl(0,.181,.166,.012,.012,.369,oak,14,pi/2)
  for(let i=-2;i<=2;i++){
    const x=i*.061
    joinery(p,[x,.522,-.201],[x,.941,-.242],.026,.013,oak)
    for(const y of [.523,.926])p.box(x,y,-.193-(y-.41)*.09,.031,.013,.019,mahogany)
  }
  joinery(p,[-.192,.496,-.201],[.192,.496,-.201],.062,.025,mahogany)
  joinery(p,[-.192,.971,-.241],[.192,.971,-.241],.092,.034,mahogany)
  p.cyl(0,1.018,-.238,.009,.009,.449,oak,12,pi/2)
  p.obstacle(0,0,.443,.443)
}

function setting(p){
  turned(p,0,0,0,porcelain,[[0,.063],[.006,.064],[.009,.052],[.022,.113],
    [.026,.125],[.03,.123],[.029,.103],[.012,.069]],36)
  revolve(p,lustre,[[.029,.111],[.03,.113],[.029,.117]],{steps:36,range:95})
  for(const k of sides){
    p.box(k*.157,.006,.056,.015,.011,.099,ivory)
    p.ball(k*.157,.006,.104,.008,.005,.011,ivory)
    p.box(k*.157,.006,-.026,.009,.006,.119,steel)
    if(k<0)for(let j=0;j<4;j++)p.box(-.165+j*.005,.009,-.093,.002,.003,.042,steel)
    else p.box(.156,.008,-.061,.016,.005,.102,steel)
  }
  goblet(p,.184,0,-.154)
  const roll=face(p,0,.016,.19)
  cushion(roll,{width:.035,depth:.161,height:.03,y:.024,tint:'#fff9ec',radius:.009,piping:'#c49568'})
  const band=z=>samples(20,t=>[.019*Math.sin(2*pi*t),.04+.019*Math.cos(2*pi*t),z],true)
  loft(roll,reliefColour(brass),[band(-.016),band(.016)],{range:95})
}

function tablecloth(p,width,depth){
  drape(p,{width,depth,y:.786,drop:.218,radius:.008,thickness:.0038,
    tint:'#f8f5eb',bands:[[.019,.004,'#c5b38f'],[.028,.002,'#d3c5ad']]})
}

function stand(p,width,d,h,colour){
  for(const k of sides){
    const x=k*(width/2-.101)
    for(const j of sides){
      const z=j*(d/2-.098)
      turned(p,x,0,z,colour,[[0,.029],[.027,.037],[.056,.031],[.07,.022],[.093,.024],
        [.229,.031],[.238,.036],[.291,.031],[.482,.036],[.509,.043],[.537,.03]])
      p.box(x,(h+.488)/2,z,.083,h-.487,.082,colour)
    }
    p.box(x,h-.116,0,.039,.131,d-.203,colour)
    p.box(0,h-.109,k*(d/2-.098),width-.195,.122,.039,colour)
  }
  p.box(0,h-.031,0,width,.062,d,colour)
  p.obstacle(0,0,width,d)
}

function meal(f,x,z,long){
  const p=face(f,x,z),w=long?7.392:1.139,d=long?.866:.976
  if(long)for(const k of sides)stand(face(p,k*w/4,0),w/2,d,.786,oak)
  else stand(p,w,d,.786,oak)
  tablecloth(p,w,d)
  for(const k of sides){
    for(let i=0;i<(long?9:1);i++){
      const q=long?face(p,(i-4)*.803,0,k===1?0:pi):face(p,0,0,k*pi/2)
      chair(face(q,0,long?.679:.89,pi))
      setting(placed(q,0,long?.232:.309,0,.791))
    }
  }
  for(const u of long?[-2.41,0,2.41]:[0]){
    turned(p,u,.79,0,lustre,[[0,.045],[.007,.046],[.019,.031],[.078,.049],
      [.121,.022],[.171,.019],[.182,.024],[.185,.021],[.181,.017],[.123,.014]])
    for(let i=0;i<5;i++){
      const a=i*2.399+x*.214,b=.047+.012*(i%3)
      const X=u+b*Math.cos(a),Z=b*Math.sin(a),y=1.046+.017*i
      const stem=[[u,.94,0],[u+.011*Math.cos(a),.979,.011*Math.sin(a)],[X,y,Z]]
      pipe(p,stem,.0023,green,[0,0,1])
      const flower=placed(p,X,Z,a,y)
      flower.ball(0,.003,0,.009,.008,.009,'#ac7943')
      for(let j=0;j<9;j++){
        const q=face(flower,0,0,j*2.399)
        const paint=glaze(i%2?'#a7493e':'#edd199',27)
        const v=.012+(j%3)*.009
        const petal=(t,d,h)=>samples(5,s=>[(s-.5)*d,h+.006*Math.abs(s-.5),t])
        loft(q,paint,[petal(.002,.005,-.006),petal(v*.665,.019,.002),
          petal(v,.013,.016-j*.0015),petal(v+.001,.005,.017-j*.0015)],{closed:false,range:95})
      }
      const leaf=face(p,u+.012*Math.cos(a),.012*Math.sin(a),pi/2-a)
      loft(leaf,glaze('#587439',27),[[[0,.981,0],[0,.981,.002],[0,.981,.004]],
        [[-.012,1.006,.033],[0,1.001,.034],[.012,1.006,.033]],
        [[-.001,1.013,.067],[0,1.012,.068],[.001,1.013,.067]]],{closed:false,range:95})
    }
  }
}

// Glazed earthenware. Turn a foot ring as well as the undercut lip,
// and lay the transfer in the dished face, standing clear of the rail.
function charger(f,x,y,z,r,i){
  const p=placed(f,x,z,0,y)
  const blue=glaze(['#344665','#547865','#634744'][i%3])
  const rings=(profile,paint)=>loft(p,paint,profile.map(([a,b])=>samples(44,t=>
    [a*r*Math.sin(2*pi*t),a*r*Math.cos(2*pi*t),b*r],true)),{range:95})
  rings([[.54,-.07],[.56,-.07],[.58,-.023],[.912,.092],[.994,.109],[1,.144],
    [.964,.172],[.847,.159],[.74,.117],[.567,.024],[.01,.017]],porcelain)
  rings([[.923,.174],[.937,.174],[.956,.171]],blue)
  rings([[.578,.034],[.602,.048]],blue)
  const count=[8,6,12][i%3]
  for(let j=0;j<count;j++){
    const t=j*2*pi/count
    p.ball(r*.822*Math.sin(t),r*.822*Math.cos(t),r*.148,.046*r,.057*r,.012*r,blue.tint??'#455774')
  }
  const rosette=u=>samples(48,t=>{
    const a=t*pi*2,R=r*(.274+.097*Math.cos(a*count)+u)
    return [R*Math.sin(a),R*Math.cos(a),r*(.024+u*.052)]
  },true)
  loft(p,blue,[rosette(0),rosette(.052)],{range:95})
  p.cyl(0,0,0,r*.546,r*.546,.037*r,china,32,0,pi/2)
  p.cyl(0,0,r*.027,.068*r,.068*r,.008*r,brass,12,0,pi/2)
}
function dresser(p){
  p.box(0,.473,.17,1.196,.898,.341,mahogany)
  p.obstacle(0,.203,1.23,.406)
  for(const k of sides){
    const x=k*.292
    panel(face(p,x,.366),{width:.564,height:.684,colour:oak})
    p.box(x,.792,.36,.573,.169,.049,oak)
    frame(p,x,.792,.381,.527,.113,mahogany,.014)
    p.ball(x,.792,.409,.019,.019,.026,brass)
    p.ball(k*.079,.586,.406,.016,.016,.023,brass)
    joinery(p,[.584*k,.941,.122],[.584*k,2.159,.122],.049,.226,oak)
    p.cyl(.593*k,1.562,.237,.012,.012,1.201,mahogany,12)
  }
  joinery(p,[-.627,.932,.213],[.627,.932,.213],.072,.429,oak)
  edge(p,0,.914,.429,1.245)
  for(let i=-4;i<=4;i++)p.box(i*.126,1.58,.03,.124,1.227,.046,mahogany)
  for(let j=0;j<=3;j++){
    const y=.99+j*.385
    joinery(p,[-.573,y,.141],[.573,y,.141],.028,.186,oak)
    p.box(0,y+.024,.217,1.101,.022,.018,mahogany)
    if(j===3)break
    const count=[3,4,5][j],spacing=1.097/count
    for(let i=0;i<count;i++){
      const x=spacing*(i+.5-count/2),r=spacing*.445
      charger(p,x,y+.014+r,.089,r,i+2*j)
      if(i>0&&j<2)turned(p,x-spacing/2,y+.014,.157,porcelain,[[0,.031],
        [.007,.034],[.011,.029],[.047,.03],[.069,.047],[.076,.045],[.017,.026]],20)
    }
  }
  joinery(p,[-.632,2.194,.123],[.632,2.194,.123],.072,.268,mahogany)
  edge(p,0,2.194,.257,1.264)
  for(const x of [-.427,.427])turned(p,x,2.23,.127,brass,[[0,.063],[.014,.065],
    [.022,.046],[.058,.041],[.11,.082],[.179,.064],[.195,.049],[.213,.057]])
}

function lantern(p){
  p.cyl(0,2.625,0,.011,.011,.225,brass,12)
  p.box(0,2.531,0,.231,.048,.231,iron)
  p.box(0,2.195,0,.223,.042,.223,iron)
  p.ball(0,2.332,0,.067,.092,.067,{gas:'#ffe6ac',burner:0})
  for(let j=0;j<4;j++){
    const q=face(p,0,0,j*pi/2)
    q.box(.096,2.358,.096,.021,.313,.021,iron)
    q.box(0,2.357,.092,.008,.314,.008,iron)
    q.box(0,2.372,.092,.189,.009,.009,iron)
    glass(q,0,2.357,.092,.189,.315)
  }
}

// Pantry 12 in the old screens passage. Keep the service line past
// the narrow end of the stair free for a server carrying a tray.
function pantry(p){
  p.obstacle(0,.162,1.442,.324)
  p.box(0,1.096,.028,1.397,2.192,.044,oak)
  p.box(0,.508,.153,1.394,.851,.291,mahogany)
  p.box(0,.077,.158,1.431,.139,.291,oak)
  for(const k of sides){
    const door=face(p,k*.344,.309)
    panel(door,{width:.673,height:.66,colour:oak})
    door.ball(-.231*k,.483,.033,.022,.02,.024,brass)
    p.box(k*.689,1.562,.136,.056,1.219,.236,oak)
    p.box(k*.344,.78,.312,.656,.13,.044,oak)
    frame(p,k*.344,.78,.328,.589,.079,mahogany,.012)
    p.ball(k*.344,.78,.35,.018,.018,.015,brass)
    p.box(0,1.515+k*.218,.26,1.32,.018,.017,brass)
  }
  p.box(0,.927,.184,1.439,.057,.367,ivory)
  for(const y of [1.276,1.724,2.151]){
    p.box(0,y,.148,1.375,.032,.234,pale)
    p.box(0,y,.266,1.387,.039,.016,oak)
  }
  for(let i=0;i<6;i++)bottle(p,-.571+i*.113,1.293,.154,i)
  for(let i=0;i<4;i++)goblet(p,.152+i*.116,1.293,.157)
  for(let i=0;i<3;i++){
    p.box(-.388,1.763+.069*i,.147,.457,.053,.215,ivory)
    p.box(-.388,1.763+.069*i,.253,.388,.014,.009,green)
  }
  for(const x of [.086,.347,.535])
    turned(p,x,1.741,.161,china,[[0,.053],[.009,.055],[.067,.074],[.203,.05],[.237,.055],[.245,.043]])
  coffeePot(p,.367,.956,.188,.246,.35)
  for(const x of [-.527,-.247,.034]){
    for(let i=0;i<5;i++)turned(p,x,.956+.023*i,.198,china,[[0,.063],[.01,.082],[.028,.119],
      [.034,.122],[.039,.116],[.01,.053]],26)
  }
}

// Plate V.A. The surviving window jamb has the stopped roll of an
// earlier sill and the back of its rebate visible inside the newer bay.
// Carry the same moulding into the underside of the head. A pegged
// haunch meets the transverse beam above, leaving an open spandrel.
function parlourPost(f,x,knee){
  const p=face(f,x,-5.898,pi)
  p.box(0,1.459,0,.17,2.918,.151,mahogany)
  for(const k of sides){
    const path=[[k*.076,.862,.068],[k*.076,2.784,.068],[k*.401,2.784,.068]]
    const section=[[-.036,-.021],[.034,-.021],[.034,.016],[.023,.023],[.016,.015],
      [.016,.009],[.003,.007],[-.002,.014],[.001,.024],[-.005,.031],[-.014,.035],
      [-.023,.033],[-.029,.025],[-.029,.012],[-.036,.011]]
    sweep(p,reliefColour(oak),path,section.map(([a,h])=>[a*k,h]),{up:[0,0,1],closed:true,caps:true})
    p.box(k*.063,.841,.075,.084,.062,.052,oak)
    p.box(k*.086,1.489,-.038,.028,2.633,.028,mahogany)
    p.box(k*.098,1.842,.013,.022,1.814,.041,oak)
  }
  if(!knee)return
  const arris=[[-.053,2.066],[.057,2.066],[.144,2.211],[.379,2.509],
    [.566,2.661],[.797,2.797],[.797,2.877],[.588,2.877],[-.053,2.318]]
  const section=(x,s)=>arris.map(([z,y])=>[x,(y-2.53)*s+2.53,(z-.376)*s+.376])
  loft(p,reliefColour(mahogany),[section(-.079,.981),section(-.072,1),section(.072,1),section(.079,.981)],
    {smooth:false,caps:true})
  for(const [h,z] of [[2.232,.025],[2.289,.044],[2.843,.661],[2.827,.588]])
    p.cyl(0,h,z,.012,.012,.184,oak,14,pi/2)
}

export function diningRoom(f){
  // Retain the service cupboard on the return in the old screens
  // passage, clear of the opening back to the dining room.
  pantry(face(f,21.635,-10.957))
  const end=screens-.058
  f.box((6.36+end)/2,2.84,-8.213,end-6.36,.265,.262,girder)
  for(const x of [7.247,10.671,joint,16.044,end-.093]){
    for(const [a,b] of [[-10.96,-8.344],[-8.082,-5.82]])
      f.box(x,2.889,(a+b)/2,b-a,.165,.152,girder,pi/2)
    for(const k of sides)f.cyl(x,2.884,-8.213+k*.134,.009,.009,.034,oak,10,0,pi/2)
  }
  for(const x of [9.435,12.35,joint,15.54,18.495,end-.093])parlourPost(f,x,x===joint||x===end-.093)
  for(const x of [8.292,11.815,14.347,17.813])lantern(face(f,x,-8.213))
  for(const x of [7.933,10.926,14.173,17.01])meal(f,x,x===17.01?-7.05:-6.674,false)
  meal(f,11.839,-8.799,true)
  dresser(face(f,end,-9.095,-pi/2))
  for(const k of sides)charger(face(f,end,-9.095,-pi/2),k*1.106,2.434,.042,.158,k+1)
  for(const [a,b] of [[12.3,15.6],[18.4,19.4]]){
    const p=face(f,(a+b)/2,-5.82,pi)
    const n=Math.round((b-a)/.53)
    for(let j=0;j<n;j++)panel(face(p,(b-a)*((j+.5)/n-.5),.031),{width:(b-a)/n,height:.929,colour:oak})
    p.box(0,.952,.06,b-a,.056,.125,mahogany)
    // Two small plate hooks and a rail of coat pegs in the interval
    // between the rebuilt windows, as in the eastward view.
    const u=a<15?-.104:-.024
    charger(p,u,1.818,.048,a<15?.151:.115,a<15?2:0)
    p.box(u,2.164,.036,.481,.066,.061,mahogany)
    for(const x of [-.181,0,.181]){
      p.beam(u+x,2.154,.058,u+x,2.216,.147,.019,brass)
      p.ball(u+x,2.216,.147,.015,.017,.014,brass)
    }
    p.box(0,2.586,.015,b-a,.051,.067,mahogany)
  }
  const west=face(f,6.36,-8.391,pi/2)
  dado(west,-3.03,2.569,2.974)
  picture(west,.014,1.765,.012,1,1.846,2.586)
  for(const k of sides){
    const x=k*1.731
    charger(west,x,1.83,.059,.179,k+1)
    charger(west,x-.282,1.467,.059,.123,1)
    charger(west,x+.282,1.467,.059,.123,k+2)
  }
}

function cookingRange(p){
  p.box(0,1.487,.238,1.97,2.974,.476,brick)
  p.box(0,.021,.553,2.31,.042,1.205,slate)
  p.box(0,.422,.655,1.854,.796,.442,iron)
  p.box(0,.862,.682,1.904,.073,.54,iron)
  p.box(0,.88,.956,1.924,.027,.021,steel)
  p.obstacle(0,.487,1.971,.977)
  for(const k of sides){
    const u=k*.598
    p.box(u,.463,.894,.582,.638,.053,iron)
    for(const [h,d] of [[.223,.207],[.535,.387]]){
      frame(p,u,h,.927,.491,d-.059,steel,.009)
      frame(p,u,h,.925,.437,d-.118,iron,.013)
      for(const a of sides){
        p.box(u+k*.257,h+a*d*.296,.938,.082,.029,.026,steel)
        p.cyl(u+k*.286,h+a*d*.296,.954,.011,.011,.043,brass,12)
      }
      p.cyl(u-k*.199,h,.956,.019,.019,.075,brass,16,0,pi/2)
      p.ball(u-k*.199,h,.997,.023,.023,.027,iron)
    }
    p.box(k*.273,.436,.907,.045,.653,.062,steel)
    p.box(k*.888,.256,.923,.054,.41,.049,steel)
    p.cyl(k*.808,.816,.985,.016,.016,.112,brass,14,0,pi/2)
    for(let j=0;j<3;j++)p.cyl(u,.901,.704,.176-j*.039,.176-j*.039,.006+j*.004,steel,28)
  }
  p.cyl(0,.817,1.044,.014,.014,1.767,brass,14,pi/2)
  p.box(0,.368,.879,.499,.401,.016,mahogany)
  for(let i=0;i<8;i++)p.ball((i-3.5)*.053,.375,.898,.039,.044,.024,i%3?iron:{gas:'#ec6e36'})
  for(let i=0;i<5;i++)p.cyl(0,.268+i*.06,.934,.015,.014,.541,steel,12,pi/2)
  p.box(0,.152,.911,.46,.115,.074,iron)
  p.ball(0,.16,.961,.024,.017,.013,brass)
  for(let i=-5;i<=5;i++)for(let j=0;j<5;j++)
    p.box(i*.161,.996+j*.161,.483,.159,.159,.019,j===4?green:ivory)
  p.box(0,1.767,.549,1.908,.091,.252,iron)
  p.box(0,1.827,.61,1.936,.041,.196,steel)
  kettle(p,-.588,.911,.721,23,-.41)
  pan(p,.587,.911,.707,1)
  coffeePot(p,.463,1.849,.586,.257,.23)
  pipe(p,[[-.723,1.529,.491],[-.723,1.529,.62],[.62,1.529,.62],[.62,1.529,.491]],.012,brass)
  for(let i=-2;i<=1;i++){
    // The hook slips over the rail and the rivets take the weight
    // on a flattened tang. Hang the open mouths towards the cook.
    const x=i*.323,r=.101+.01*(2-i),depth=.081+.008*(i+2)
    const q=placed(p,x,.524,0,1.251)
    const pan=(profile,paint)=>loft(q,reliefColour(paint),profile.map(([z,u])=>
      samples(36,t=>[u*Math.cos(2*pi*t),u*Math.sin(2*pi*t),z],true)),{range:95})
    pan([[0,.002],[0,r-.019],[.008,r-.004],[.024,r],[depth,r],[depth+.003,r+.004],
      [depth+.008,r+.002],[depth+.008,r-.004]],copper)
    pan([[depth+.008,r-.004],[depth,r-.005],[.024,r-.005],[.009,r-.02],[.009,.002]],steel)
    q.cyl(0,.002,.005,r-.018,r-.018,.011,copper,32,0,pi/2)
    q.box(0,r-.002,.071,.043,.008,.059,iron)
    q.box(0,(r+.252)/2,.078,.029,.252-r,.013,iron)
    for(const k of sides)q.cyl(k*.012,r,.056,.005,.005,.012,brass,10)
    pipe(q,[[0,.243,.077],[0,.256,.093],[0,.278,.117],[0,.297,.113],[0,.304,.094],
      [0,.295,.075],[0,.277,.074]],.006,iron,[1,0,0])
  }
}

function sink(p){
  for(const k of sides)for(const j of sides)p.box(k*.69,.379,j*.256,.082,.758,.084,oak)
  p.box(0,.734,0,1.592,.059,.661,elm)
  p.box(-.268,.74,0,.842,.096,.554,ivory)
  for(const k of sides){
    p.box(-.268+.401*k,.859,0,.047,.202,.554,china)
    p.box(-.268,.859,k*.255,.813,.202,.048,china)
  }
  p.cyl(-.351,.785,-.138,.033,.033,.012,iron,18)
  p.cyl(-.352,.367,-.137,.036,.036,.724,iron,15)
  pipe(p,[[-.314,.303,-.352],[-.314,1.187,-.352],[-.314,1.187,-.103],[-.314,1.133,-.103]],.018,brass,[1,0,0])
  p.cyl(-.314,1.207,-.28,.012,.012,.133,brass,14)
  p.cyl(-.314,1.261,-.28,.012,.012,.099,brass,12,pi/2)
  for(let j=0;j<9;j++)p.box(.475,.778,(j-4)*.065,.591,.034,.049,pale)
  plateStack(p,.54,.798,.047,4)
  p.obstacle(0,0,1.59,.694)
}

function kitchenPress(p){
  // Slide-out flour bins under a bread board, open back above the
  // worktop for drying crockery. A cock bead keeps drips off each bin.
  for(const k of sides){
    p.box(1.083*k,.455,.206,.077,.91,.422,green)
    p.box(1.069*k,1.589,.145,.046,1.35,.268,green)
  }
  p.box(0,.105,.223,2.174,.208,.389,green)
  p.box(0,.519,.191,2.174,.594,.348,pale)
  p.box(0,.884,.233,2.318,.078,.459,pale)
  p.obstacle(0,.234,2.318,.467)
  for(let j=-1;j<=1;j++){
    const x=.688*j
    p.box(x,.51,.394,.661,.613,.083,green)
    p.box(x,.823,.421,.665,.022,.074,pale)
    frame(p,x,.494,.439,.571,.474,elm,.021)
    pipe(p,[[x-.084,.713,.434],[x-.084,.713,.496],[x+.084,.713,.496],[x+.084,.713,.434]],.011,brass)
    for(const k of sides)p.box(x+k*.252,.211,.446,.054,.094,.019,iron)
  }
  for(const y of [1.358,1.77,2.195]){
    p.box(0,y,.112,2.212,.041,.211,green)
    p.box(0,y+.019,.22,2.23,.039,.02,oak)
  }
  for(let i=-5;i<=5;i++){
    const x=i*.179
    turned(p,x,1.378,.119,ivory,[[0,.042],[.008,.047],[.024,.048],[.107,.069],
      [.139,.071],[.145,.064],[.093,.055],[.029,.037]],22)
    turned(p,x,1.505,.119,green,[[0,.071],[.008,.072]],22)
    if(i%2)continue
    turned(p,x,1.79,.109,i%4?green:ivory,[[0,.053],[.01,.061],[.186,.067],[.205,.065],[.211,.052]])
    turned(p,x,2.001,.109,oak,[[0,.059],[.014,.06],[.021,.053],[.029,.012],[.045,.017]])
  }
  bread(face(p,0,-.117),-.712,.923,0)
  bread(face(p,0,-.117),-.193,.923,1)
  cheese(p,.322,.923,.206,2)
  plateStack(p,.791,.923,.241,5)
}

const quarry=stockLoft('cross-quarry',sides.map(y=>[[-.5,y/2,-.5],[.5,y/2,-.5],[.5,y/2,-.268],[.218,y/2,.5],[-.5,y/2,.5]]))
export function kitchen(f){
  f.box(28.475,-.092,-7.74,5.55,.172,6.44,slate)
  f.box(29.522,-.063,-4.044,3.456,.126,.954,quarry(brick))
  for(let i=0;i<27;i++)for(let j=0;j<31;j++){
    const x=25.7+(i+.5)*5.55/27,z=-10.96+(j+.5)*6.44/31
    f.box(x,-.008,z,.203,.016,.205,(i+j)%2?brick:peach)
  }
  const west=face(f,25.761,-6.503,pi/2)
  kitchenPress(west)
  // Returned slate skirtings and a glazed tiled splashback at the
  // sink, stopping short of the opening into the service passage.
  f.box(28.475,.078,-10.936,5.55,.156,.048,slate)
  f.box(25.781,.078,-6.786,.046,.156,4.559,slate)
  for(let j=0;j<5;j++)for(let i=-6;i<=6;i++)
    f.box(28.618+.157*i,.787+.157*j,-10.948,.155,.155,.025,j===4?green:china)
  f.box(28.617,1.504,-10.934,2.085,.033,.049,green)
  cookingRange(face(f,31.25,-7.953,-pi/2))
  sink(face(f,28.608,-10.597))
  stand(face(f,28.837,-5.621),2.093,.902,.841,pale)
  produce(f,28.134,.841,-5.514,1,true,'#617248')
  produce(f,29.499,.841,-5.61,2,false,'#974a34')
  f.box(28.864,.857,-5.596,.562,.033,.421,elm,.076)
  f.box(28.883,.886,-5.606,.271,.017,.041,steel,-.07)
  f.box(28.706,.888,-5.621,.105,.018,.036,mahogany,-.07)
  for(const x of [27.184,29.428])gasPendant(f,x,-7.346,2.974,2.232)
  f.box(28.51,2.851,-8.313,5.505,.231,.188,girder)
  f.box(27.85,2.896,-7.62,5.61,.154,.139,girder,pi/2)
}
