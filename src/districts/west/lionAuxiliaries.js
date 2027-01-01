// Woolley, Oxoniensia 75, p.79, pls 7–8. The manager's letter with
// the 1901 chimney plan calls for new boilers (plural). The two
// horizontal, twin-flued shells, their settings, all distribution
// and the shop equipment are interpretations, not surveyed plant.
import {lionWheel} from '../../survey/backStream.js'
import {face,pi,sides} from '../../architecture/range.js'
import {site} from '../../core/site.js'
import {placed,retain} from '../../core/placement.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {loft,sweep,samples,revolve} from '../../architecture/geometry/surfaces.js'
import {fireBed,smithsAnvil,smithsBench} from '../../architecture/forgeTools.js'
import {stoneTrough,sacks} from '../../architecture/farmStock.js'
import {hammer,plane} from '../../architecture/workshopStock.js'
import {gasPendant} from '../../architecture/sittingRoom.js'
import {valve,dial} from './lionInstruments.js'
import {union,socket,tube,suspender,drawOff,levelGlass} from './lionFittings.js'
import {slab} from './lionWorks.js'

const iron=material('iron','#373536'),steel=material('iron','#777772')
const green=material('paint','#40544d'),red=material('iron','#8e3931')
const brass=material('brass','#c19450'),wood=material('wood','#71503a')
const stone=material('ashlar','#ab967b'),brick=material('brick','#864130')
const dark='#282727',firebrick=material('brick','#915435')
const half=pi/2,tau=pi*2

function flanged(f,x,y,z,r,n=8){
  f.cyl(x,y,z,r,r,.079,steel,20,0,half)
  for(let i=0;i<n;i++){
    const a=i*tau/n,u=x+r*.814*Math.cos(a),v=y+r*.814*Math.sin(a)
    f.cyl(u,v,z,.019,.019,.112,iron,6,0,half)
  }
}

function wheelValve(f,x,y,z){
  f.cyl(x,y,z-.29,.031,.031,.24,brass,16,0,half)
  valve(f,x,y,z-.213)
}

function gauge(f,x,y,z){
  // The pointer is part of the running plant. A syphon drops below
  // the dial and comes back into the tapping just inside the stand.
  f.cyl(x,y,z-.219,.048,.048,.339,iron,18,0,half)
  tube(f,[[x,y-.179,z],[x,y-.343,z],[x-.161,y-.343,z],[x-.161,y-.343,z-.335]],.017,brass)
  socket(f,x,y-.282,z,'y',.019)
  dial(f,x,y,z)
}

function stud(f,x,y,z,r){
  f.cyl(x,y,z,r*1.35,r*1.35,r*.36,steel,16,0,half)
  f.cyl(x,y,z+r*.515,r,r,r*.742,iron,6,0,half)
  f.cyl(x,y,z+r*.944,r*.618,r*.618,r*.264,steel,12,0,half)
}

// Rosette air regulator. Leave a sliver of furnace between adjacent
// petals and a bright arc where the iron lever has rubbed the face.
function damper(p,x,y,z,k){
  const f=placed(p,x,z,0,y)
  f.cyl(0,0,0,.136,.136,.034,steel,36,0,half)
  f.cyl(0,0,.018,.123,.123,.014,'#4b251c',36,0,half)
  for(let j=0;j<8;j++){
    const a=tau*j/8,c=Math.cos(a),s=Math.sin(a)
    f.box(.079*c,.079*s,.03,.066,.027,.017,'#c85921',0,a)
    f.box(.078*c,.078*s,.042,.089,.048,.025,iron,0,a)
  }
  f.cyl(0,0,.045,.048,.048,.047,iron,24,0,half)
  f.beam(0,0,.059,.156*k,.09,.059,.024,iron)
  f.cyl(.156*k,.09,.103,.017,.017,.103,brass,14,0,half)
  stud(f,0,0,.072,.025)
}

// The stoker can stand between both furnace mouths. Put the hinge on
// the outside of each ring, with the coal door above the ash drawer.
function shell(f,fraction){
  f.box(0,1.033,-4.81,3.882,2.083,9.522,firebrick)
  f.obstacle(0,-4.81,3.882,9.524)
  for(const k of sides){
    f.box(1.674*k,2.484,-4.81,.538,1.087,9.522,brick)
    f.box(1.68*k,3.084,-4.81,.601,.122,9.612,stone)
    f.box(1.678*k,1.591,-.037,.181,3.182,.128,iron)
    f.box(1.678*k,.095,0,.351,.19,.296,steel)
    f.box(1.678*k,2.951,0,.302,.195,.277,iron)
  }
  f.cyl(0,1.786,-4.586,1.483,1.483,9.308,steel,44,0,half)
  for(let i=0;i<=6;i++){
    const z=-i*1.485
    f.cyl(0,1.786,z,1.516,1.516,.108,iron,48,0,half)
    for(let j=-5;j<=5;j++){
      const u=1.508*Math.sin(.184*j),y=1.786+1.508*Math.cos(.184*j)
      f.ball(u,y,z,.022,.022,.022,steel)
    }
  }
  const end=retain(f,'lion-furnace')
  end.cyl(0,1.786,.091,1.481,1.481,.112,green,48,0,half)
  for(let j=0;j<64;j++){
    const a=tau*j/64
    end.cyl(1.406*Math.sin(a),1.786+1.406*Math.cos(a),.153,.024,.024,.034,steel,10,0,half)
  }
  for(const k of sides){
    const u=k*.609
    flanged(end,u,1.309,.178,.586,16)
    damper(end,u,1.309,.36,k)
    for(const [z,r,c] of [[.228,.488,iron],[.273,.429,steel],[.314,.382,dark]])
      end.cyl(u,1.309,z,r,r,.069,c,32,0,half)
    for(const y of [1.108,1.507]){
      end.box(u+k*.133,y,.374,.635,.07,.056,steel)
      end.cyl(u+k*.459,y,.327,.047,.047,.184,iron,12)
      for(const x of [-.144,.079,.291])stud(end,u+k*x,y,.405,.021)
      end.box(u+k*.486,y,.249,.119,.158,.083,iron)
      for(const t of sides){
        end.cyl(u+k*.459,y+t*.092,.327,.056,.056,.024,steel,12)
        end.cyl(u+k*.459,y+t*.119,.327,.026,.026,.032,brass,8)
      }
    }
    end.cyl(u-k*.321,1.316,.411,.033,.038,.175,brass,12,0,half)
    end.beam(u-k*.321,1.316,.489,u-k*.449,1.158,.489,.038,steel)
    end.cyl(u-k*.449,1.158,.537,.037,.037,.159,wood,12,0,half)
    end.box(u,.436,.055,.834,.514,.204,iron)
    end.box(u,.432,.161,.672,.322,.041,'#79361d')
    for(let j=-4;j<=4;j++)end.box(u+j*.075,.439,.191,.044,.322,.048,steel)
    end.box(u,.196,.242,.744,.071,.334,iron)
    for(const j of sides){
      for(const v of [.268,.619])stud(end,u+j*.372,v,.157,.021)
      end.box(u+.221*j,.192,.421,.046,.087,.069,steel)
    }
    end.cyl(u,.195,.441,.022,.022,.501,iron,16,half)
    // Studded clamping rings and inner barrel of the fire mouth.
    for(let i=0;i<32;i++){
      const a=tau*i/32
      stud(end,u+.519*Math.sin(a),1.309+.519*Math.cos(a),.226,.018)
    }
    end.cyl(u-k*.449,1.158,.618,.042,.042,.012,brass,12,0,half)
  }
  gauge(f,0,2.684,.362)
  for(const y of [2.074,2.634]){
    f.cyl(.758,y,.212,.042,.042,.176,brass,14,0,half)
    socket(f,.758,y,.194,'z',.046)
  }
  levelGlass(f,.758,2.074,.278,.56,fraction)
  drawOff(f,-.77,2.228,.148)
  // Manhole with a pair of dogs bridging the cover.
  f.cyl(-.452,2.481,.172,.166,.166,.05,iron,36,0,half)
  for(const j of sides){
    f.box(-.452,2.481+.081*j,.202,.399,.038,.063,steel)
    for(const k of sides)stud(f,-.452+.123*k,2.481+.081*j,.237,.016)
  }
  for(const y of [3.331,4.25])f.cyl(0,y,-3.29,.213,.213,.093,iron,20)
  f.cyl(0,4.236,-3.29,.128,.128,2.018,steel,16)
  f.cyl(0,3.989,-3.29,.188,.188,.277,brass,16)
  wheelValve(f,0,3.989,-2.886)
}

export function boilers(f){
  for(const z of [-5.4,-10.16])shell(face(f,5.594,z,half),z===-5.4?.47:.73)
  // The main spans both shells. A smaller line drops through the
  // floor beside the distributing valve, clear of the firing gangway.
  f.cyl(2.304,5.245,-6.12,.159,.159,12.24,'#b6a88a',22,0,half)
  for(let i=0;i<9;i++)flanged(f,2.304,5.245,-.699-1.369*i,.239)
  for(const z of [-10.16,-5.4,-1.44]){
    suspender(f,2.304,5.245,z,7.68,.159,'z')
  }
  for(const x of [-6.91,-4.46]){
    if(x===-4.46)for(const z of [-5.112,-10.611])tube(f,[[x,2.86,z],[x,2.597,z],[-6.109,2.597,z]],.069,iron)
    tube(f,[[x,2.831,-5.112],[x,4.693,-5.112],[x,4.693,-10.611],[x,2.831,-10.611]],.069,iron)
    for(const z of [-5.112,-10.611])socket(f,x,2.857,z,'y',.069)
    for(const z of [-6.174,-9.412])suspender(f,x,4.693,z,7.68,.069,'z')
  }
  tube(f,[[-4.46,4.693,-7.883],[-4.46,5.245,-7.883],[2.304,5.245,-7.883]],.069,steel)
  f.ball(2.304,5.245,-12.239,.18,.18,.18,steel)
  f.cyl(2.304,2.608,-12.239,.119,.119,5.225,iron,16)
  f.obstacle(2.304,-12.239,.283,.283)
  wheelValve(f,2.304,1.127,-11.872)
  for(const z of [-6.34,-10.59]){
    const p=face(f,-6.697,z)
    p.obstacle(0,0,2.516,3.332)
    p.box(0,.512,0,2.531,1.025,3.372,brick)
    p.box(0,1.101,0,2.636,.163,3.492,stone)
    p.box(0,1.978,0,1.972,1.615,2.75,brick)
    p.box(0,1.699,1.413,.827,.733,.146,iron)
    p.box(0,1.704,1.506,.682,.571,.061,dark)
    for(const y of [1.511,1.896]){
      p.box(0,y,1.547,.772,.043,.045,steel)
      for(const k of sides)stud(p,.3*k,y,1.574,.018)
    }
    if(z===-6.34)damper(p,0,1.711,1.535,-1)
    for(const k of sides){
      p.box(.892*k,1.932,1.41,.079,1.582,.097,iron)
      for(const y of [1.242,2.428])stud(p,.892*k,y,1.466,.022)
    }
  }
  // Fuel lies behind the stoker. Lower boards on the shovelling side.
  const bank=face(f,8.303,-10.36,half)
  bank.obstacle(0,0,5.134,1.164)
  for(const k of sides){
    bank.box(0,k>0?.487:.166,.56*k,5.161,k>0?.974:.332,.074,wood)
    bank.box(2.546*k,.48,0,.081,.96,1.15,wood)
  }
  bank.box(0,.184,0,5.062,.368,1.106,dark)
  for(let i=-10;i<=10;i++)for(let j=-2;j<=2;j++)
    bank.box(.239*i,.539+j*.071+.047*Math.sin(i*2+j),.207*j,.286,.312,.255,
      i%2?'#393635':'#484647',i+j,.446*Math.sin(i),.53)
  bank.box(-1.618,.422,-.444,.284,.301,.053,iron,0,0,-.18)
  bank.beam(-1.618,.524,-.456,-1.644,1.498,-.717,.038,wood)
  bank.cyl(-1.644,1.498,-.717,.026,.026,.173,wood,12,half)
}

function bench(f,x,z,width){
  const g=face(f,x,z)
  g.box(0,.881,.358,width,.091,.927,wood)
  for(const k of sides){
    g.box(0,.791,.358+k*.375,width-.109,.121,.062,wood)
    for(const j of sides){
      g.box(j*(width/2-.115),.443,.358+k*.358,.126,.886,.115,wood)
      g.cyl(j*(width/2-.115),.796,.358+k*.409,.019,.019,.014,steel,8,0,half)
    }
  }
  g.obstacle(0,.358,width,.982)
  return g
}

// A cask trussed for hooping and one with the head already in.
// The upper hoop sits below the lip so the driver can bear on it.
function coopersCorner(f){
  for(const [x,z,open] of [[-2.39,-6.263,true],[-3.537,-7.791,false],[-4.454,-7.749,false]]){
    const g=retain(face(f,x,z),'lion-cooper')
    const r=y=>.389-.316*(y-.489)**2
    const planks=[[0,.31],[.21,.364],[.49,.389],[.77,.364],[.98,.31]]
    revolve(g,reliefColour(wood),[...planks,...planks.slice().reverse().map(([h,r])=>[h,r-.026])],
      {steps:26,faceted:true,caps:true,range:90})
    for(let i=0;i<26;i++){
      const t=i*tau/26
      for(let j=1;j<planks.length;j++){
        const [h,r]=planks[j-1],[H,R]=planks[j]
        g.beam(r*Math.sin(t),h,r*Math.cos(t),R*Math.sin(t),H,R*Math.cos(t),.006,'#462619')
      }
    }
    for(const y of [.074,.267,.713,.906]){
      revolve(g,reliefColour(iron),[[y-.026,r(y-.026)-.01],[y-.026,r(y-.026)+.009],
        [y+.026,r(y+.026)+.009],[y+.026,r(y+.026)-.01]],{steps:26,faceted:true,range:90})
      g.box(0,y,r(y)+.012,.096,.052,.012,iron)
      for(const k of sides)g.cyl(k*.027,y,r(y)+.021,.009,.009,.014,steel,9,0,half)
    }
    g.cyl(0,.037,0,.308,.308,.032,wood,26)
    if(!open)g.cyl(0,.951,0,.298,.298,.027,wood,26)
    g.obstacle(0,0,.778,.778)
  }
  const tools=bench(f,-2.242,-8.716,2.066)
  hammer(tools,.347,.927,.588)
  plane(tools,-.41,.927,.409)
  for(let i=0;i<7;i++)tools.box(0,.944+i*.033,.062,1.16,.033,.129,wood)
}

// A double-acting bellows in the dark angle between the chimney
// and the west wall. Each hide is gathered below its own leaf board.
function bellows(p){
  const f=retain(face(p,2.294,-.041),'lion-bellows')
  const plan=[[-.693,.081],[-.483,.194],[-.143,.357],[.302,.357],[.463,.277],[.532,.084]]
  const rim=(h,t)=>[...plan,...plan.slice().reverse().map(([x,z])=>[x,-z])].map(([x,z])=>[x,1.137+h*(.69+x*.374),z*t])
  for(const k of [-1,0,1]){
    loft(f,reliefColour(wood),[rim(.346*k-.034,1.07),rim(.346*k+.034,1.07)],{caps:true,smooth:false,range:120})
    for(const t of sides)for(const j of [0,1,2,3,4,5,6]){
      const x=-.124+j*.068
      f.cyl(x,1.137+.346*k*(.69+x*.374),t*.383,.009,.009,.018,brass,8,0,half)
    }
  }
  for(const k of sides){
    loft(f,reliefColour('#49291d','wood'),samples(13,t=>rim(k*t*.346,.96-.146*Math.sin(3*t*pi)**2)),
      {smooth:false,range:100})
    f.box(.222,.564,k*.274,.084,1.127,.082,wood)
    f.box(.222,.082,k*.274,.141,.164,.141,iron)
    f.beam(.227,.192,.274*k,-.454,1.031,.156*k,.062,wood)
  }
  f.cyl(-.981,1.137,0,.065,.118,.637,iron,18,half)
  f.box(.817,1.773,0,.073,3.546,.073,wood)
  f.beam(.228,1.292,0,.274,2.232,0,.018,'#be9e72')
  f.beam(.14,2.246,0,1.313,2.079,0,.041,wood)
  f.cyl(.817,2.143,0,.023,.023,.119,iron,12,0,half)
  f.beam(1.29,2.089,0,1.313,1.357,0,.023,'#be9e72')
  f.cyl(1.313,1.358,0,.026,.026,.294,wood,12,0,half)
  f.obstacle(.144,0,1.481,.756)
}

function toolWall(q){
  const f=retain(placed(q.rear,1.434,-.336,pi,q.floor),'lion-smith-tools')
  for(const h of [1.355,1.934]){
    f.box(0,h,.041,6.74,.129,.087,wood)
    for(let j=-3;j<=3;j++)stud(f,j*1.049,h,.087,.012)
  }
  // Striking faces and cross peins share the rack with the longer
  // top tools. A pin under each cheek leaves the handle free.
  for(let j=0;j<10;j++){
    const a=j*.293-3.012,d=.348+.132*(j%4)
    for(const k of sides)f.cyl(a+k*.055,1.936,.117,.013,.013,.18,steel,12,0,half)
    f.box(a,1.992,.141,.174,.087,.068,iron)
    f.box(a-.087,1.992,.141,.015,.081,.067,steel)
    f.cyl(a,2.048-d/2,.145,.026,.019,d,wood,10)
    f.cyl(a,1.997-d,.145,.022,.026,.109,wood,10)
  }
  for(let i=0;i<8;i++){
    const a=.224+i*.249
    f.cyl(a,1.944,.137,.015,.015,.197,steel,10,0,half)
    for(const k of sides){
      f.beam(a+k*.033,1.947,.154,a-k*.048,1.394,.123,.017,iron)
      f.beam(a-k*.048,1.394,.123,a-k*.071,1.067,.123,.019,iron)
      f.beam(a+k*.033,1.947,.154,a,1.981,.154,.017,steel)
    }
    f.cyl(a,1.706,.142,.024,.024,.057,steel,10,0,half)
  }
  for(let i=0;i<5;i++){
    const r=.264+i*.044
    if(i===0)f.cyl(2.678,1.934,.181,.018,.018,.311,iron,10,0,half)
    sweep(f,reliefColour(steel),samples(40,t=>[2.678+r*Math.sin(t*tau),1.95-r+r*Math.cos(t*tau),.107+.046*i],true),
      [[-.006,-.018],[.006,-.018],[.006,.018],[-.006,.018]],{up:[0,0,1],closed:true,loop:true,range:90})
  }
}

export function forgeShop(q){
  const f=placed(q.s,0,0,0,q.floor)
  coopersCorner(f)
  toolWall(q)
  // The hearth is in the western bay. Work from the cart opening
  // past the water trough to the anvil without crossing the fire.
  const p=face(f,5.217,-6.973)
  p.box(0,.392,0,2.76,.794,1.48,brick)
  p.box(0,.819,0,2.863,.061,1.508,iron)
  p.obstacle(0,0,2.865,1.583)
  p.box(0,1.425,-.533,2.711,1.204,.367,brick)
  p.box(0,1.425,-.338,2.312,1.172,.039,dark)
  for(const k of sides)p.box(1.175*k,1.425,-.066,.271,1.192,1.323,brick)
  fireBed(p,.849,1.726,.73)
  bellows(p)
  for(let j=0;j<18;j++){
    const u=j*.09-.76
    stud(p,u,2.086,.801,.016)
    if(j%2===0)p.box(.217*Math.sin(j*2),.996+.013*Math.cos(j),.208+.119*Math.cos(j),.067,.031,.053,
      {gas:j%3?'#f49944':'#ba4323'}, j,.195,.336)
  }
  const hood=(a,y,b)=>[[-a,y,-.697],[a,y,-.697],[a,y,b],[-a,y,b]]
  loft(p,reliefColour(iron),[hood(1.45,2.019,.797),hood(1.45,2.163,.797),hood(.464,3.39,.206)],{smooth:false})
  p.box(0,5.509,-.248,.904,4.461,.908,brick)
  for(const y of [7.438,7.698])p.box(0,y,-.248,1.052,.116,1.054,brick)
  p.flue(0,7.754,-.248)
  const anvil=face(f,4.214,-3.424,half)
  smithsAnvil(anvil,.909)
  anvil.obstacle(-.049,0,.907,.679)
  stoneTrough(face(f,1.808,-5.127),1.714,.9,.738,.671,stone,'#4e615d')
  f.obstacle(1.808,-5.127,1.714,.902)
  smithsBench(bench(f,-5.223,-2.107,3.644))
  for(const z of [-2.963,-6.864]){
    f.box(0,4.224,z,17.814,.275,.203,wood)
    for(const x of [-4.612,0,4.612])gasPendant(f,x,z,4.122,2.923)
  }
  // The brick plinth continues below the tool rack. Return it into
  // the corner behind the bellows, with a timber ledge for the stock.
  for(const side of [q.rear,q.right,q.left]){
    side.box(0,q.floor+.494,-.338,side.w-.631,.99,.061,brick)
    side.box(0,q.floor+1.006,-.351,side.w-.637,.044,.113,wood)
    side.box(0,q.floor+3.939,-.361,side.w-.65,.209,.121,wood)
  }
  const bar=face(f,7.941,-3.287,-half)
  for(const x of [-1.147,1.147]){
    bar.box(x,.638,.047,.091,1.272,.103,wood)
    for(const y of [.232,.644,1.053]){
      bar.box(x,y,.277,.071,.057,.462,iron)
      bar.beam(x,y-.176,.054,x,y,.404,.043,iron)
      bar.box(x,y+.059,.479,.068,.11,.048,iron)
    }
  }
  for(let i=0;i<3;i++)for(let j=0;j<4;j++){
    const len=3.098+.083*Math.sin(i*4+j)
    bar.cyl(.145*Math.sin(i*4+j),.297+i*.411,.171+j*.079,.036,.036,len,i===1?steel:iron,i===2?6:12,half)
  }
  bar.obstacle(0,.235,3.323,.485)
  for(const z of [-2.963,-6.864])for(const k of sides){
    f.beam(k*8.567,3.942,z,k*7.159,4.17,z,.118,wood)
    for(const x of [-4.612,4.612]){
      f.beam(x,4.338,z,x,6.337,z,.143,wood)
      f.beam(x,6.27,z,x+k*3.931,4.748,z,.127,wood)
      f.beam(x,4.453,z,x+k*2.213,5.344,z,.111,wood)
      f.box(x,4.441,z,.224,.513,.22,iron)
      stud(f,x,4.408,z+.113,.021)
    }
  }
  // Hoops cooled off the mandrel stand beside the work bench.
  for(let j=0;j<6;j++){
    const x=-6.17+j*.127,r=.351+.021*(j%3)
    sweep(f,reliefColour(steel),samples(32,t=>[x,r+.025+r*Math.cos(t*tau),-5.973+r*Math.sin(t*tau)],true),
      [[-.01,-.033],[.01,-.033],[.01,.033],[-.01,.033]],{closed:true,loop:true,up:[1,0,0],range:90})
  }
  f.obstacle(-5.866,-5.973,.806,.821)
}

function steep(p){
  const oak=reliefColour(wood)
  revolve(p,oak,[[0,1.414],[.099,1.481],[1.446,1.552],[1.469,1.54],
    [1.469,1.473],[1.436,1.457],[.162,1.381]],{steps:48,range:185,caps:true})
  for(let j=0;j<56;j++){
    const g=face(p,0,0,j*tau/56)
    g.beam(0,.017,1.414,0,1.445,1.55,.009,'#51321f')
    g.box(0,1.465,1.512,.008,.008,.08,'#583d27')
  }
  for(const y of [.198,.689,1.272]){
    const r=1.488+y*.052
    revolve(p,reliefColour(iron),[[y-.061,r],[y-.058,r+.018],[y+.058,r+.025],[y+.063,r]],{steps:48,range:185})
    p.box(0,y,r+.029,.307,.141,.042,iron)
    for(const k of sides)p.cyl(k*.094,y,r+.059,.021,.023,.044,steel,6,0,half)
  }
  p.cyl(0,1.099,0,1.435,1.435,.039,'#907246',42)
  tube(p,[[0,.014,-1.619],[0,2.357,-1.619],[0,2.357,-.765],[0,2.077,-.765]],.054,iron)
  socket(p,0,2.357,-1.099,'z',.057)
  for(let j=0;j<9;j++)p.cyl(.314*Math.sin(j*2.39),1.126,.379*Math.cos(j*2.39),.051,.057,.017,'#be9b62',7)
  drawOff(p,.365,.482,1.417)
  levelGlass(p,-.216,.297,1.505,.92,.81)
  p.cyl(0,2.072,-.765,.074,.074,.067,brass,12)
  wheelValve(p,0,1.861,-1.329)
  p.obstacle(0,0,3.118,3.215)
}

export function maltFloor(q){
  const f=placed(q.s,0,0,0,q.floor),h=4.11
  slab(q.s,q.bed,h+q.floor+.215,.215,material('wood','#806148'))
  for(let i=-3;i<=3;i++){
    const x=q.s.w*i/8
    f.box(x,h-.149,-8.064,.212,.306,15.697,wood)
    for(const z of [-4.618,-11.421]){
      f.cyl(x,1.923,z,.089,.123,3.842,green,14)
      f.cyl(x,.124,z,.168,.196,.248,iron,12)
      f.cyl(x,3.654,z,.202,.101,.336,green,14)
      f.obstacle(x,z,.292,.292)
    }
    if(i%2)gasPendant(f,x,-8.064,h-.27,3.071)
  }
  // The shallow joists sit on the heavy north-south bearers.
  // Spring the iron knees off each column cap below the tie bolts.
  for(let j=0;j<18;j++){
    const depth=.743+.853*j,extra=(q.rear.w-q.s.w)*depth/16.15
    f.box(-extra/2,h-.071,-depth,q.s.w+extra-.476,.147,.096,wood)
  }
  for(let i=-3;i<=3;i++){
    const x=q.s.w*i/8
    for(const z of [-4.618,-11.421])for(const k of sides){
      f.beam(x,3.198,z+.067*k,x,3.803,z+.978*k,.057,green)
      if(k===1){
        f.box(x,3.228,z,.255,.105,.267,green)
        stud(f,x,3.228,z+.139,.017)
      }
    }
  }
  for(const x of [-15.92,-11.592])steep(face(f,x,-7.937))
  tube(f,[[-15.92,2.34,-9.556],[-15.92,3.263,-9.556],[-11.592,3.263,-9.556],[-11.592,2.34,-9.556]],.054,iron)
  for(const x of [-15.021,-12.284])suspender(f,x,3.263,-9.556,h,.054,'x')
  tube(f,[[-13.756,3.263,-9.556],[-13.756,3.263,-14.963],[-13.756,.025,-14.963]],.054,iron)
  valve(f,-13.756,1.289,-14.963)
  for(const z of [-10.526,-13.86])suspender(f,-13.756,3.263,z,h,.054,'z')
  for(const side of [q.right,q.left]){
    side.box(0,q.floor+.289,-.342,side.w-.641,.578,.053,brick)
    side.box(0,q.floor+.612,-.346,side.w-.624,.078,.086,stone)
  }
  // Leave a full rake width between the spread grain and the steeps.
  // The ridges die into the level bed a little before the end boards.
  for(const [x,w] of [[-6.926,3.361],[.019,3.214],[7.127,3.33],[12.788,4.438]]){
    f.box(x,.064,-8.037,w,.128,5.776,'#bea066')
    for(const k of sides)f.box(x+w*k/2,.083,-8.037,.038,.166,5.866,wood)
    const n=Math.ceil(w/.199)
    for(let j=0;j<n;j++){
      const u=x+w*((j+.5)/n-.5)
      const section=(z,t)=>samples(9,v=>[u+.165*(v-.5)+t*.021*Math.cos(z*4),
        .127+t*.037*Math.sin(pi*v)**2,z])
      loft(f,reliefColour(j%3?'#cbb276':'#c8ad6d'),
        [-10.836,-10.604,-9.713,-8.102,-6.52,-5.454,-5.256].map((z,i)=>section(z,i&&i!==6?1:.08)),
        {closed:false,range:90})
    }
    for(let j=0;j<175;j++){
      const u=x+w*.464*Math.sin(j*13.43),z=-5.159-.213*Math.sin(j*.513)
      f.box(u,z< -5.151?.131:.006,z,.017,.01,.007,j%2?'#e0c581':'#b8965d',j*.613)
    }
    f.obstacle(x,-8.037,w,5.776)
  }
  const rake=face(f,1.569,-7.111)
  rake.box(0,.197,0,.069,.127,.812,wood)
  for(let i=-4;i<=4;i++)rake.box(0,.152,i*.091,.042,.134,.019,wood)
  rake.beam(0,.214,0,.52,1.246,0,.037,wood)
  for(const k of sides)rake.beam(0,.219,.309*k,.139,.494,0,.021,iron)
  rake.cyl(.521,1.246,0,.026,.026,.256,wood,12,0,half)
  const stand=placed(q.rear,1.91,-.349,pi,q.floor)
  for(const y of [.38,1.178])stand.box(0,y,.037,4.48,.179,.088,wood)
  for(let j=-3;j<=3;j++){
    const p=face(stand,j*.601,.139)
    p.cyl(0,.887,0,.021,.026,1.766,wood,12)
    p.cyl(0,1.765,0,.027,.027,.248,wood,12,half)
    for(const k of sides)p.cyl(k*.047,1.175,-.027,.017,.017,.154,iron,10,0,half)
    if(j%2){
      p.box(0,.092,0,.497,.077,.063,wood)
      for(let i=-4;i<=4;i++)p.box(i*.056,.044,0,.014,.086,.023,wood)
    }else{
      p.box(0,.159,0,.302,.313,.043,wood)
      p.box(0,.031,.018,.311,.051,.014,steel)
      for(const k of sides)p.box(k*.136,.152,.021,.027,.261,.06,wood)
    }
  }
  for(const [x,z] of [[-15.21,-2.52],[-10.38,-13.04],[6.81,-13.362],[15.93,-6.131]]){
    const p=face(f,x,z)
    for(const dz of [-.537,.537])p.box(0,.062,dz,3.622,.124,.139,wood)
    p.box(0,.133,0,3.643,.046,1.674,wood)
    sacks(placed(p,0,0,0,.156-1.005))
    p.obstacle(0,0,3.653,1.689)
  }
}

// Plate 8 gives the wheel and masonry only. Carry the same axle
// through the river wall onto a pair of standards. The flywheel turns
// clear between them, behind an iron fence.
export function wheelShop(q){
  const f=placed(q.right,0,0,0,q.floor),h=3.429
  slab(q.s,q.bed,h+q.floor+.186,.186,material('wood','#795842'))
  const axis=site(0,0,lionWheel.x,lionWheel.z,-lionWheel.yaw)
  const p=placed(axis,0,0,0,f.datum-axis.datum),y=lionWheel.y-f.datum
  p.cyl(0,y,-4.743,.129,.129,4.021,red,20,0,half)
  for(const z of [-3.339,-5.284,-6.402]){
    p.box(0,.242,z,1.425,.486,.713,brick)
    p.box(0,.529,z,1.464,.089,.766,stone)
    for(const k of sides){
      p.beam(k*.555,.573,z,k*.139,y,z,.147,green)
      p.box(k*.552,.622,z,.258,.098,.447,green)
      p.box(k*.179,y+.048,z,.045,.312,.396,steel)
      for(const t of sides){
        p.cyl(k*.179,y+.193,z+t*.143,.016,.016,.127,steel,12)
        p.cyl(k*.179,y+.229,z+t*.143,.032,.032,.031,brass,6)
        p.cyl(k*.562,.689,z+t*.154,.029,.029,.052,steel,6)
      }
    }
    p.cyl(0,y,z,.211,.211,.356,green,18,0,half)
    revolve(p,reliefColour(brass),[[.189,.027],[.249,.026],[.261,.054],[.326,.053],
      [.337,.057],[.348,.047],[.355,.021],[.366,.011]].map(([h,r])=>[h+y,r]),{z,steps:20,range:64,caps:true})
    for(const k of sides)p.cyl(0,y,z+.177*k,.178,.178,.028,brass,18,0,half)
  }
  p.obstacle(0,-4.72,3.421,4.688)
  for(const z of [-6.895,-2.792]){
    for(const x of [-1.664,0,1.664])p.cyl(x,.622,z,.031,.047,1.244,iron,10)
    for(const v of [.36,.824,1.209])p.cyl(0,v,z,.031,.031,3.356,green,12,half)
  }
  for(const k of sides)for(const v of [.36,.824,1.209])p.cyl(k*1.664,v,-4.838,.031,.031,4.107,green,12,0,half)
  // A covered take-off at the inboard journal carries the drive down
  // to the pump below the floor. Valve stems stand on the delivery side.
  p.box(0,(y+.138)/2,-5.828,.774,y+.138,.633,green)
  p.cyl(0,y,-5.828,.386,.386,.648,green,24,0,half)
  p.cyl(0,.22,-5.828,.159,.159,.46,iron,12)
  for(const k of sides){
    const g=face(f,1.427+2.287*k,-3.98)
    g.box(0,.155,0,1.626,.311,1.245,stone)
    g.cyl(0,1.062,0,.468,.468,1.587,green,28)
    for(const v of [.332,1.54,1.811])g.cyl(0,v,0,.516,.516,.096,iron,24)
    g.cyl(0,2.458,0,.137,.137,1.274,steel,18)
    g.cyl(0,2.131,.087,.082,.082,.232,brass,16,0,half)
    g.cyl(0,1.24,.521,.11,.11,.45,brass,12,0,half)
    wheelValve(g,0,1.24,.863)
    gauge(g,0,2.131,.427)
    union(g,0,.785,0,'y',.269)
    for(const h of [.386,1.59,1.861]){
      for(let j=0;j<16;j++){
        const x=.485*Math.sin(j*tau/16),z=.485*Math.cos(j*tau/16)
        g.cyl(x,h,z,.016,.016,.041,steel,6)
        g.cyl(x,h+.02,z,.008,.008,.016,brass,9)
      }
    }
    tube(g,[[.415,1.443,0],[.616,1.443,0],[.616,.479,0],[.415,.479,0]],.039,brass)
    valve(g,.616,.911,0)
    levelGlass(g,-.332,.659,.339,.636,k<0?.39:.58)
    for(const h of [2.514,2.836])union(g,0,h,0,'y',.137)
    for(const x of [-.693,.693])for(const z of [-.462,.462])g.cyl(x,.336,z,.034,.034,.061,iron,6)
    g.obstacle(0,0,1.626,1.341)
  }
  f.cyl(1.427,3.017,-3.98,.117,.117,8.631,iron,16,half)
  for(const u of [-2.843,1.427,5.688])suspender(f,u,3.017,-3.98,h,.117,'x')
  for(const u of [-1.827,.448,2.521,4.612])union(f,u,3.017,-3.98,'x',.117)
  for(const u of [-2.8885,5.7425]){
    f.cyl(u,1.511,-3.98,.093,.093,3.022,iron,16)
    f.ball(u,3.017,-3.98,.127,.127,.127,iron)
    for(const y of [.112,2.769])f.cyl(u,y,-3.98,.148,.148,.051,steel,18)
    f.obstacle(u,-3.98,.307,.307)
  }
  for(const u of [-12.269,-6.659,7.723,12.227]){
    f.box(u,h-.139,-4.661,.185,.237,9.177,wood)
    gasPendant(f,u,-3.4,h-.229,2.523)
  }
  smithsBench(bench(f,9.139,-1.497,3.435))
}
