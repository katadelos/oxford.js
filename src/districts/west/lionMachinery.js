// Woolley, Oxoniensia 75 p.79 and pl.8 establish the brewing shed,
// fermenting room and the two sources of power, not the surviving plant.
// Infer a pumped works from Encyclopaedia Britannica (1911), Brewing,
// Operations, figs 1–6. Follow the grist down to the tun, the wort back
// up to the cooler and through the glazed link. All fittings estimated.
import {valve,dial,pumpDetails,millDetails,rakeBearing} from './lionInstruments.js'
import {placed,retain} from '../../core/placement.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {revolve,samples,sweep,loft} from '../../architecture/geometry/surfaces.js'
import {tube,union,socket,suspender,drawOff,levelGlass} from './lionFittings.js'
import {bottleGlass} from '../../architecture/plateGlass.js'
import {stockLoft} from '../../architecture/geometry/stock.js'
import {sacks} from '../../architecture/farmStock.js'
import {pi,sides} from '../../architecture/range.js'
import {storey,mill,copper,pump,maltStacks,squares,tunYaw,tunAxis,caskStacks} from '../../survey/lionPlant.js'

const {sin,cos}=Math,half=pi/2,tau=pi*2
const oak=material('wood','#815332'),ash=material('wood','#ae8051'),dark=material('wood','#513725')
const iron=material('iron','#343633'),lead=material('iron','#777a76'),paint=material('paint','#375446')
const rim=material('brass','#d89e54'),fire=material('brick','#884433'),cream=material('paint','#ede1bd')
const orange=material('brass','#b75b31'),burnish=reliefColour('#dc8248','polishedBrass')
const copperSkin=reliefColour('#b86038','brass'),brass=reliefColour('#d7a457','polishedBrass')
const ring=samples(12,t=>[sin(t*tau),cos(t*tau)],true)
function pipe(f,path,r=.048,metal=copperSkin){
  tube(f,path,r,metal)
}

function mash(f){
  f.obstacle(0,0,3.55,3.55)
  const g=retain(f,'lion-mash')
  for(const k of sides){
    g.box(0,.177,k*.88,2.81,.354,.347,fire)
    g.box(0,.381,k*.88,2.94,.086,.394,iron)
  }
  g.cyl(0,.483,0,1.644,1.626,.172,iron,48)
  revolve(f,copperSkin,[[.555,1.627],[1.637,1.627],[1.672,1.639],[1.69,1.623],
    [1.69,1.565],[1.676,1.54],[.573,1.54]],{steps:72,range:185,creases:[1,4],caps:true})
  for(let i=0;i<76;i++){
    const a=i*tau/76
    g.box(sin(a)*1.645,1.095,cos(a)*1.645,.131,1.071,.042,i%3?oak:ash,a)
    for(const y of [.676,1.127,1.536])
      g.cyl(sin(a)*1.693,y,cos(a)*1.693,.014,.018,.022,lead,6,0,half,a)
  }
  for(const y of [.676,1.127,1.536])
    revolve(f,reliefColour(iron),[[y-.058,1.658],[y-.052,1.687],[y+.052,1.687],[y+.059,1.658]],{steps:76,range:90})
  revolve(f,burnish,[[1.618,1.66],[1.658,1.698],[1.684,1.683],[1.694,1.621],[1.688,1.563]],
    {steps:72,range:185})
  f.cyl(0,1.247,0,1.538,1.538,.045,'#a26728',56)
  for(let i=0;i<125;i++){
    const a=i*2.41,r=1.487*Math.sqrt(i/125)
    f.ball(r*sin(a),1.267,r*cos(a),.021+.012*sin(a),.009,.034,i%3?'#d8a356':'#bf843d')
  }
  // Forged ears pull up the three bands over the stave joints. The
  // filling side carries a thermometer and a separate sample cock.
  for(const a of [1.101,3.819]){
    const join=placed(f,0,0,a,0)
    for(const y of [.676,1.127,1.536]){
      join.cyl(0,y,1.749,.016,.016,.261,lead,10,half)
      for(const k of sides){
        join.box(.072*k,y,1.723,.028,.11,.122,iron)
        join.cyl(.094*k,y,1.749,.028,.028,.031,rim,6,half)
      }
    }
  }
  drawOff(placed(f,0,0,2.178,0),0,.913,1.663)
  levelGlass(placed(f,0,0,1.894,0),0,.769,1.675,.658,.737)
  const thermometer=placed(f,0,0,1.311,0)
  thermometer.cyl(0,1.382,1.719,.053,.053,.176,orange,16,0,half)
  dial(thermometer,0,1.382,1.815,true)
  rakeBearing(f)
  // The service bridge carries the rotating spindle over the mash.
  // Drop the feed spout short of the sparge ring, clear of the rake.
  for(const k of sides){
    const x=k*1.61
    g.box(x,2.26,0,.127,1.165,.199,paint)
    g.box(x,1.711,0,.202,.044,.339,iron)
    g.box(x,2.819,0,.186,.061,.431,iron)
    for(const t of sides){
      g.box(x,2.445,t*.107,.072,.681,.028,paint)
      g.box(x,2.931,t*.193,.14,.186,.032,iron)
      for(const y of [2.885,2.984])g.cyl(x,y,t*.222,.022,.022,.042,rim,6,0,half)
      g.cyl(x,1.751,t*.142,.021,.021,.044,rim,6)
      g.beam(x,2.328,t*.088,k*1.125,2.828,t*.152,.061,paint)
    }
    for(const j of sides)g.beam(x,1.674,j*.317,x,2.233,j*.047,.048,iron)
    g.box(0,2.945,k*.152,3.439,.218,.071,paint)
    g.box(0,3.058,k*.152,3.473,.028,.162,iron)
  }
  for(let i=-6;i<=6;i++)for(const k of sides){
    const x=i*.23
    g.cyl(x,2.947,k*.193,.019,.019,.031,lead,8,0,half)
    if(i%3===0)g.box(x,2.944,0,.057,.166,.306,paint)
  }
  g.cyl(0,2.944,0,.181,.146,.237,iron,24)
  g.cyl(0,2.848,0,.102,.136,.072,rim,16)
  g.cyl(0,3.21,0,.074,.074,.412,iron,14)
  const sparge=samples(48,t=>[1.343*sin(t*tau),1.869,1.343*cos(t*tau)],true)
  sweep(f,brass,sparge,ring,{up:[0,1,0],loop:true,closed:true,smooth:true,scale:()=>.026,range:90})
  for(let j=0;j<12;j++){
    const a=tau*j/12
    g.cyl(1.343*sin(a),1.825,1.343*cos(a),.017,.011,.06,rim,8)
    if(!(j%3))g.beam(1.343*sin(a),1.87,1.343*cos(a),1.596*sin(a),1.687,1.596*cos(a),.035,iron)
  }
  g.cyl(0,2.85,-.907,.166,.125,1.9,orange,18)
  for(const y of [1.968,2.347,3.403])g.cyl(0,y,-.907,.188,.188,.06,iron,20)
  g.box(.147,2.331,-.907,.353,.038,.377,lead)
  g.box(.367,2.331,-.907,.137,.044,.082,oak)
  for(const k of sides){
    g.box(.073,2.32,-.907+k*.183,.441,.104,.045,paint)
    for(const x of [-.104,.256])g.cyl(x,2.326,-.907+k*.216,.016,.016,.041,rim,6,0,half)
    g.beam(.037*k,2.354,-1.05,.061*k,2.812,-1.09,.022,lead)
  }
  g.cyl(0,storey-.202,-.907,.237,.237,.041,iron,24)
  for(let i=0;i<8;i++){
    const a=i*pi/4
    g.cyl(.204*sin(a),storey-.231,-.907+.204*cos(a),.016,.016,.023,rim,6)
  }
  pipe(f,[[1.343,1.869,0],[1.786,1.869,0],[1.786,1.066,0],[1.561,1.066,0]])
  valve(f,1.786,1.321,0,half)
}

// Two plummer blocks stand either side of the flywheel. The crank,
// crosshead and piston rod share the same setting out as the animation.
function wortPump(f){
  pumpDetails(f)
  f.obstacle(-.155,.688,1.346,3.352)
  const g=retain(f,'lion-wort-pump')
  g.box(-.102,.074,.78,1.223,.147,3.429,fire)
  g.box(-.102,.173,.78,1.251,.051,3.47,lead)
  for(const x of [-.122,.179]){
    g.box(x,.26,0,.127,.122,.914,paint)
    for(const k of sides){
      g.beam(x,.287,k*.367,x,1.06,k*.078,.099,paint)
      g.cyl(x,.326,k*.39,.019,.021,.043,rim,6)
    }
    g.cyl(x,1.12,0,.129,.141,x<0?.086:.145,paint,20,half)
    g.box(x,1.12,0,x<0?.086:.157,.038,.371,lead)
    for(const k of sides)g.cyl(x,1.145,k*.152,.024,.024,.058,rim,6)
  }
  g.cyl(.109,1.12,0,.063,.063,.61,iron,16,half)
  const x=-.26
  for(const z of [.68,1.829,2.256]){
    g.box(x,.567,z,.281,.737,.122,paint)
    g.box(x,.901,z,.43,.116,.19,paint)
    g.box(x,.261,z,.489,.116,.176,paint)
  }
  for(const k of sides){
    g.box(x,1.12+k*.112,1.05,.24,.024,.711,lead)
    g.box(x+k*.13,1.004,1.05,.092,.104,.739,lead)
    g.box(x+k*.159,1.128,1.05,.036,.184,.725,paint)
  }
  g.cyl(x,1.12,1.946,.205,.205,.843,paint,24,0,half)
  g.cyl(x,1.12,1.489,.105,.1,.129,rim,16,0,half)
  for(const z of [1.544,2.349]){
    g.cyl(x,1.12,z,.232,.232,.058,iron,20,0,half)
    for(let i=0;i<8;i++)g.cyl(x+.197*sin(i*pi/4),1.12+.197*cos(i*pi/4),z,.019,.019,.087,rim,6,0,half)
  }
  for(const z of [1.78,2.164]){
    g.cyl(x,1.415,z,.103,.111,.379,rim,16)
    g.cyl(x,1.612,z,.134,.134,.041,lead,16)
    g.cyl(x,1.684,z,.057,.073,.109,paint,12)
  }
  g.cyl(x,1.791,2.164,.111,.086,.326,orange,18)
  g.ball(x,1.971,2.164,.113,.108,.113,orange)
  dial(placed(f,x,1.778,-half,1.837),0,0,.154)
  valve(f,x,1.525,2.164,-half)
}

function gristMill(f){
  millDetails(f)
  const g=retain(f,'lion-grist')
  for(const k of sides)for(const j of sides){
    g.box(k*.935,.667,j*.764,.139,1.333,.153,paint)
    g.box(k*.935,.045,j*.764,.253,.091,.257,iron)
    g.beam(k*.935,1.279,j*.764,k*.475,1.773,j*.362,.094,iron)
  }
  for(const k of sides){
    g.box(0,1.247,k*.74,2.17,.188,.153,iron)
    for(const j of sides)g.cyl(k*.26,1.433,j*.792,.08,.08,.339,iron,14,0,half)
    g.box(0,1.447,k*.786,1.281,.221,.097,paint)
  }
  const rows=[[.174,.21,.166],[1.237,.641,.63],[1.752,.201,.58],[2.509,1.019,.761],[2.86,1.019,.761]]
  const section=([y,x,z])=>[[-x,y,z],[x,y,z],[x,y,-z],[-x,y,-z]]
  loft(f,reliefColour(oak),rows.slice(0,2).map(section),{range:90,smooth:false})
  loft(f,reliefColour(ash),rows.slice(2).map(section),{range:90,smooth:false})
  g.box(0,2.719,0,1.998,.016,1.466,'#b79759')
  for(const y of [2.493,2.807])for(const k of sides){
    g.box(0,y,k*.775,2.136,.075,.04,iron)
    g.box(k*1.047,y,0,.041,.075,1.524,iron)
  }
  g.box(0,.093,-.453,.421,.396,1.189,oak)
  g.box(0,.249,-.61,.341,.036,.821,iron)
  valve(f,.945,1.247,-.423,half)
}

// Steam-heated closed copper. Leave the riveted manway open towards the
// tap and take the vapour pipe up through the clear side of the ridge.
function boilingCopper(f){
  f.obstacle(0,0,3.74,3.74)
  const g=retain(f,'lion-copper')
  g.cyl(0,.498,0,1.733,1.786,.996,fire,52)
  for(const y of [.131,.973])g.cyl(0,y,0,1.802,1.803,.124,'#6d3427',52)
  revolve(f,copperSkin,[[.971,1.653],[1.109,1.678],[1.721,1.678],[1.892,1.634],[2.17,1.487],
    [2.483,1.198],[2.685,.809],[2.793,.501],[2.89,.331],[3.24,.32]],{steps:72,range:185,caps:true})
  for(const y of [1.124,1.647]){
    revolve(f,burnish,[[y-.061,1.664],[y-.052,1.695],[y+.052,1.695],[y+.061,1.665]],{steps:72,range:185})
    for(let i=0;i<70;i++){
      const a=i*tau/70
      g.ball(1.695*sin(a),y,1.695*cos(a),.016,.016,.016,rim)
    }
  }
  // A folded standing joint follows each gore up to the vapour collar.
  // Leave room for the manway in the second course of plate.
  const dome=[[1.681,1.678],[1.721,1.678],[1.892,1.634],[2.17,1.487],[2.483,1.198],
    [2.685,.809],[2.793,.501],[2.885,.337]]
  for(let i=0;i<12;i++){
    const p=placed(f,0,0,(i+.5)*tau/12,0)
    const seam=dome.map(([v,d])=>[0,v,d+.008])
    sweep(p,burnish,seam,ring,{up:[1,0,0],closed:true,smooth:true,scale:()=>.013,range:90})
    for(let j=0;j<dome.length-1;j++){
      const [h,r]=dome[j],[H,R]=dome[j+1]
      const n=Math.ceil(Math.hypot(h-H,r-R)/.12)
      for(let m=0;m<n;m++){
        const t=(m+.5)/n
        p.ball(.035,h+(H-h)*t,r+(R-r)*t,.012,.012,.012,rim)
      }
    }
  }
  for(const [y,r] of [[2.17,1.487],[2.483,1.198],[2.884,.345]]){
    revolve(f,burnish,[[y-.021,r+.019],[y-.008,r+.025],[y+.012,r+.011],[y+.023,r-.017]],
      {steps:72,range:90})
  }
  const door=placed(g,0,0,half,0)
  // Roll a hollow lip round the mouth. Leave the shadow of the
  // inside shell well behind the out-turned gasket seat.
  const neck=(z,r)=>samples(36,t=>[r*sin(t*tau),1.407+r*cos(t*tau),z],true)
  const flange=(c,...rows)=>loft(door,c,rows.map(row=>neck(...row)),{range:90,smooth:true})
  flange(reliefColour(iron),[1.618,.336],[1.784,.337],[1.789,.319])
  flange(brass,[1.769,.321],[1.796,.321],[1.813,.305],[1.813,.261],[1.798,.248])
  flange(reliefColour('#572f20','brass'),[1.803,.249],[1.716,.244],[1.687,.241])
  door.cyl(0,1.407,1.686,.253,.253,.007,'#301e13',36,0,half)
  for(let i=0;i<20;i++){
    const a=tau*i/20
    door.cyl(.287*sin(a),1.407+.287*cos(a),1.817,.014,.014,.021,lead,6,0,half)
  }
  for(const k of sides){
    door.cyl(k*.344,1.404,1.781,.053,.046,.186,iron,12)
    door.box(k*.319,1.404,1.779,.141,.062,.121,rim)
  }
  const hatch=placed(door,-.344,1.781,.683,1.407)
  hatch.cyl(-.314,0,0,.316,.316,.083,orange,28,0,half)
  hatch.cyl(-.314,0,.048,.262,.262,.026,iron,24,0,half)
  for(const k of sides){
    hatch.box(-.314+k*.074,0,.115,.029,.046,.153,lead)
    hatch.box(-.105,k*.081,.02,.222,.039,.076,rim)
  }
  hatch.box(-.314,0,.183,.189,.042,.042,oak)
  hatch.cyl(-.314,0,.063,.218,.218,.014,orange,32,0,half)
  for(let j=0;j<12;j++){
    const a=j*pi/6
    hatch.cyl(-.314+.24*sin(a),.24*cos(a),.073,.015,.015,.029,rim,6,0,half)
  }
  for(const k of sides){
    door.cyl(-.344,1.407+k*.094,1.781,.037,.037,.056,rim,14)
    hatch.cyl(-.314+k*.092,0,.182,.032,.032,.026,rim,12,half)
  }
  door.cyl(.358,1.407,1.813,.019,.019,.204,lead,10,0,half)
  door.cyl(.358,1.407,1.907,.037,.037,.041,rim,6,0,half)
  door.box(.358,1.407,1.923,.144,.025,.025,iron,0,.42)
  drawOff(placed(f,0,0,.937,0),0,.816,1.754)
  levelGlass(placed(f,0,0,.756,0),0,1.098,1.697,.612,.579)
  // Cut-off at the foot of the steam jacket. The condensate tube
  // disappears into a trapped floor drain on the rear side.
  const jacket=placed(f,0,0,2.919,0)
  pipe(jacket,[[0,.542,1.698],[0,.542,1.947],[0,.034,1.947]],.044)
  socket(jacket,0,.211,1.947,'y',.044)
  jacket.cyl(0,.041,1.947,.126,.14,.057,iron,16)
  valve(jacket,0,.414,1.947)

  pipe(door,[[.613,1.401,1.463],[.613,1.401,1.749],[.613,2.169,1.749]],.033,brass)
  dial(door,.613,2.196,1.752)
  valve(door,.613,1.691,1.749)
  // Seal the edge of the deal floor with a sheet-metal curb. The
  // access side of the copper lies beneath this one run of flashing.
  for(const y of [3.116,3.804,5.975,7.325])g.cyl(0,y,0,.391,.391,.088,iron,26)
  g.cyl(0,6.227,0,.31,.319,6.161,orange,28)
  g.cyl(0,storey+.047,0,.472,.561,.094,lead,28)
  for(const y of [3.116,3.804,5.975,7.325])for(let i=0;i<12;i++){
    const a=tau*i/12,x=.356*sin(a),z=.356*cos(a)
    g.cyl(x,y,z,.013,.013,.15,lead,8)
    for(const k of sides)g.cyl(x,y+.056*k,z,.023,.023,.024,rim,6)
  }
  for(const k of sides){
    const x=k*.318
    g.box(x,5.451,0,.019,2.931,.056,rim)
    for(let i=0;i<16;i++)g.cyl(x*1.041,4.102+i*.18,0,.011,.011,.021,iron,8,half)
  }
  g.cyl(0,9.57,0,.368,.391,1.243,lead,24)
  g.cyl(0,10.278,0,.479,.327,.403,iron,24)
  for(const k of sides)g.box(k*.351,10.612,0,.047,.469,.041,iron)
  g.cyl(0,10.862,0,.089,.653,.336,lead,28)
}

// Stacked horizontal tubes form the sloping film refrigerator. Feed
// at the perforated top lip, intercept the cooled wort in a copper trough.
function refrigerator(f){
  const g=retain(f,'lion-refrigerator')
  for(const k of sides){
    g.box(0,1.435,k*1.633,.144,2.87,.167,paint)
    g.box(0,.051,k*1.633,.874,.103,.31,iron)
    for(const j of sides){
      g.box(j*.084,1.471,k*1.633,.026,2.377,.234,paint)
      for(const v of [-.106,.106]){
        g.cyl(j*.339,.117,k*1.633+v,.024,.024,.038,rim,6)
        g.cyl(j*.339,.139,k*1.633+v,.013,.013,.028,iron,10)
      }
      for(const y of [.409,2.582]){
        g.box(j*.122,y,k*1.633,.217,.042,.193,iron)
        g.beam(j*.021,y-.171,k*1.633,j*.204,y,k*1.633,.035,paint)
      }
    }
    for(const side of sides)g.beam(side*.351,.062,k*1.633,0,.755,k*1.633,.067,paint)
  }
  for(let j=0;j<18;j++){
    const y=.637+j*.102,k=j%2?1:-1
    g.cyl(0,y,0,.048,.048,3.407,orange,14,0,half)
    g.cyl(0,y,k*1.689,.064,.064,.13,rim,14,0,half)
    for(const end of sides){
      g.cyl(0,y,end*1.531,.052,.052,.048,rim,14,0,half)
      g.cyl(0,y,end*1.729,.052,.052,.044,iron,8,0,half)
      g.cyl(.108,y,end*1.633,.016,.016,.035,lead,6,half)
    }
    if(j<17)pipe(f,[[0,y,1.718*k],[0,y,1.809*k],[0,y+.102,1.809*k],[0,y+.102,1.718*k]],.042)
  }
  for(const y of [.426,2.623]){
    g.box(0,y,0,.483,.039,3.3,orange)
    for(const k of sides){
      g.box(k*.22,y+.095,0,.04,.191,3.325,orange)
      g.box(0,y+.095,k*1.641,.478,.191,.041,orange)
      g.box(k*.22,y+.207,0,.048,.023,3.316,rim)
    }
  }
  for(let i=-16;i<=16;i++){
    const z=i*.092
    g.cyl(0,2.573,z,.011,.015,.071,rim,9)
    for(const k of sides)for(const y of [.501,2.731])g.cyl(k*.243,y,z,.009,.009,.015,lead,8,half)
  }
  for(const k of sides){
    const y=k<0?.637:2.371
    pipe(f,[[0,y,k*1.714],[0,y,k*1.879],[-.37,y,k*1.879],[-.37,3.169,k*1.879],
      [-.37,3.169,k*1.438]],.033)
    valve(f,-.37,1.733,k*1.879,half)
  }
  pipe(f,[[-.37,3.169,-1.438],[-.37,3.169,1.438]],.035)
  pipe(f,[[-.37,3.169,0],[-2.753,3.169,0]],.033)
  socket(f,-2.331,3.169,0,'x',.033)
  drawOff(placed(f,0,0,half,0),.39,.517,.228)
  f.box(0,.478,0,.411,.024,3.20,'#8f4f1f')
  f.box(0,2.692,0,.411,.024,3.20,'#853a16')
}

export function brewing(f){
  mash(placed(f,...mill,0,0))
  wortPump(placed(f,...pump,0,0))
  boilingCopper(placed(f,...copper,0,0))
  gristMill(placed(f,...mill,0,storey))
  refrigerator(placed(f,-165.19,388.12,0,storey))
  for(const [x,z] of maltStacks)sacks(placed(f,x,z,0,storey-1.005))
  sacks(placed(f,-164.44,398.61,0,storey-1.005))
  // The high service pipe along the back of the refrigerator carries
  // cooling water. The larger product lines pass below it on hangers.
  for(const x of [-163.623,-161.149])suspender(f,x,2.814,383.76,storey-.184,.061,'x')
  for(const z of [388.201,391.36,394.329])suspender(f,-160.28,2.632,z,storey-.184,.062,'z')
  suspender(f,-162.109,2.632,395.15,storey-.184,.062,'x')
  for(const x of [-163.305,-160.549,-158.626]){
    suspender(f,x,6.125,387.632,7.12,.066,'x')
    suspender(f,x,5.917,389.316,7.12,.041,'x')
  }
  for(const z of [389.98,392.87])suspender(f,-166.83,6.642,z,7.12,.067,'z')
  for(const y of [storey+.021,storey-.198])f.cyl(-166.83,y,395.15,.136,.145,.042,iron,18)
  for(const z of [387.632,389.316]){
    f.box(-161.315,7.147,z,7.738,.089,.153,oak)
    for(const x of [-164.96,-162.282,-159.851]){
      f.box(x,7.149,z,.184,.137,.176,iron)
      for(const k of sides)f.cyl(x,7.146,z+k*.092,.021,.021,.025,rim,6,0,half)
    }
  }
  f.box(-166.83,7.142,391.293,.161,.078,9.226,oak)
  // The wort pump returns the underback liquor to the copper. Keep
  // working valves by the inspection side, above head level at crossings.
  pipe(f,[[-164.7,.668,383],[-164.7,.668,383.76],[-164.7,2.814,383.76],
    [-159.91,2.814,383.76],[-159.91,2.814,386.58],[-159.91,1.68,386.58]],.061)
  pipe(f,[[-159.91,1.562,386.964],[-160.28,1.562,386.964],[-160.28,2.632,386.964],
    [-160.28,2.632,395.15],[-163.75,2.632,395.15],[-163.75,2.18,395.15]],.062)
  pipe(f,[[-165.84,1.138,395.15],[-166.83,1.138,395.15],[-166.83,6.642,395.15],
    [-166.83,6.642,388.12],[-165.19,6.642,388.12],[-165.19,6.395,388.12]],.067)
  pipe(f,[[-165.19,4.177,388.12],[-164.61,4.177,388.12],[-164.61,6.125,388.12],
    [-164.61,6.125,387.632],[-157.52,6.125,387.632]],.066)
}

// The tun-room light falls across an open fermenting square. Return the
// tie bolts around each corner and keep the copper coil inside the line
// of the wall, clear of the skimming tool on its two rests.
function square(f,k,index){
  const g=retain(f,'lion-square')
  const liquid=index%4
  const curb=material('wood','#bc8b5d')
  for(const side of sides){
    g.box(side*.951,.136,0,.282,.272,3.194,fire)
    g.box(0,.353,side*1.524,3.123,.2,.117,dark)
    for(let i=-8;i<=8;i++){
      const u=i*.176,c=(i+index)%4?oak:ash
      g.box(u,.897,side*1.534,.175,1.218,.093,c)
      g.box(side*1.543,.897,u,.104,1.218,.175,c)
    }
    g.box(0,1.525,side*1.547,3.265,.077,.194,ash)
    g.box(side*1.547,1.525,0,.194,.077,2.906,ash)
    g.box(side*1.461,1.564,0,.019,.011,2.934,curb)
    g.box(0,1.564,side*1.461,2.934,.011,.019,curb)
    for(let i=-4;i<=4;i++){
      g.cyl(i*.352,1.565,side*1.541,.013,.013,.006,dark,8)
      g.cyl(side*1.541,1.565,i*.352,.013,.013,.006,dark,8)
    }
    for(const t of sides){
      g.box(t*1.543,1.572,side*1.547,.167,.022,.164,iron)
      g.box(t*1.543,.981,side*1.545,.115,1.159,.119,dark)
      for(const u of sides)g.cyl(t*1.543+u*.041,1.591,side*1.547,.018,.018,.021,lead,6)
    }
    g.box(0,.256,side*1.351,3.175,.091,.101,dark)
    for(const y of [.423,.881,1.339]){
      g.box(0,y,side*1.599,3.337,.082,.042,iron)
      g.box(side*1.619,y,0,.043,.082,3.354,iron)
      for(const t of sides){
        g.box(side*1.634,y,t*1.607,.031,.128,.12,iron)
        g.cyl(side*1.656,y,t*1.607,.043,.047,.066,lead,6,half)
        g.cyl(t*1.613,y,side*1.645,.032,.032,.037,lead,6,0,half)
        g.cyl(t*1.613,y,side*1.673,.016,.016,.031,rim,10,0,half)
        g.cyl(side*1.68,y,t*1.607,.021,.021,.056,iron,10,half)
      }
    }
  }
  g.box(0,.301,0,3.086,.076,3.093,dark)
  for(let j=0;j<4;j++){
    const y=.632+j*.226
    pipe(f,[[k*1.19,y,-1.411],[k*1.19,y,1.072],[k*.957,y,1.072],[k*.957,y,-1.411]],.034)
  }
  const front=placed(f,0,0,-k*half,0)
  drawOff(front,-.431,.641,1.586)
  levelGlass(front,.917,.523,1.644,.745,[.94,.79,.9,.14][liquid])
  for(const side of sides){
    const x=side*.668
    front.box(x,.944,1.599,.082,1.052,.039,dark)
    for(const y of [.423,.881,1.339])front.cyl(x,y,1.651,.022,.022,.033,lead,6,0,half)
  }
  // Carry both ends of every coil out over the curb and across to a
  // separate water main. The third pipe, higher up, brings in wort.
  for(const [u,offset] of [[1.19,3.737],[.957,3.169]]){
    const x=u*k
    pipe(f,[[x,.615,-1.408],[x,1.729,-1.408],[x,1.729,-1.78],[x,3.161,-1.78],
      [(offset-2.4)*cos(tunYaw)*k,3.161,-1.78]],.039)
    valve(f,x,1.877,-1.78,pi)
    g.box(x,1.64,-1.547,.101,.153,.112,iron)
    g.cyl(x,1.712,-1.547,.051,.051,.055,rim,14,0,half)
    for(let j=0;j<4;j++)g.cyl(x,.632+j*.226,-1.409,.053,.053,.055,rim,12)
  }
  if(liquid!==3){
    const h=[1.361,1.123,1.29][liquid]
    f.box(0,h-.012,0,2.974,.024,2.977,liquid?'#ac6b2d':'#cf9d5c')
    // The high heads touch at their edges, with a dark seam between
    // them. A younger square has only a broken collar of yeast.
    for(let a=-6;a<=6;a++)for(let b=-6;b<=6;b++){
      if(liquid===1&&Math.abs(a)<5&&Math.abs(b)<5)continue
      const x=.219*a,z=.219*b,n=a*11+b*3+index
      if(liquid===2&&sin(n)>.382)continue
      const r=.152+.025*cos(n*4.35)
      f.ball(x,h,z,r,.054+.023*sin(n*5.23),r*1.06,(n%3?'#dec698':'#edd8ac'))
    }
  }
  if(index%2){
    for(const t of sides){
      g.box(t*.978,1.619,.791,.082,.123,1.694,oak)
      g.box(t*.978,1.681,.791,.09,.025,.137,iron)
      for(const u of sides)g.cyl(t*.978,1.692,.791+u*.048,.011,.011,.017,rim,8)
    }
    g.beam(-1.461,1.714,.729,1.143,1.714,.821,.049,ash)
    for(let i=0;i<7;i++)g.cyl(.763+.014*i,1.715,.808,.033,.033,.013,i%2?dark:iron,12,half)
    for(const k of sides)g.box(1.103,1.751,.828+k*.138,.544,.044,.017,rim,-.037)
    g.box(1.105,1.725,.828,.537,.043,.289,orange,-.037)
    for(let j=-3;j<=3;j++)g.box(1.124+j*.062,1.755,.827,.013,.009,.156,iron,-.037)
  }
}

function conditioning(f){
  f.obstacle(0,0,2.81,2.81)
  const g=retain(f,'lion-conditioning')
  for(const k of sides)g.box(0,.213,k*.756,2.361,.426,.251,fire)
  g.cyl(0,1.46,0,1.328,1.359,2.093,oak,44)
  g.cyl(0,2.539,0,1.337,1.366,.074,ash,44)
  // Taper every stave. The iron hoops follow that same batter and
  // their ends overlap a pair of headed rivets beside the manway.
  for(let j=0;j<46;j++){
    const a=tau*j/46
    g.box(1.346*sin(a),1.456,1.346*cos(a),.011,2.079,.016,dark,a,0,-.015)
    const r=1.343
    g.box(r*sin(a+pi/46),1.466,r*cos(a+pi/46),.174,2.075,.026,
      [oak,'#90603f','#875936','#7f5131'][j%4],a+pi/46,0,-.015)
  }
  for(let j=-7;j<=7;j++)g.box(j*.173,2.579,0,.008,.008,2*Math.sqrt(1.303**2-(j*.173)**2),dark)
  g.cyl(0,2.586,.418,.113,.123,.061,oak,22)
  g.cyl(0,2.619,.418,.072,.072,.022,iron,16)

  for(const y of [.485,.747,1.529,2.193,2.431]){
    const r=1.403-.014*y
    g.cyl(0,y,0,r,r,.086,iron,44)
    g.box(0,y,r,.181,.123,.039,lead)
    for(const k of sides)g.cyl(k*.067,y,r+.024,.021,.021,.026,iron,6,0,half)
  }
  const lid=placed(f,0,0,-.347,0)
  for(const [r,z,d,c] of [[.278,1.342,.146,iron],[.237,1.422,.048,oak],[.196,1.451,.016,ash]])
    lid.cyl(0,1.116,z,r,r,d,c,28,0,half)
  for(let i=0;i<12;i++){
    const a=i*pi/6
    lid.cyl(.252*sin(a),1.116+.252*cos(a),1.425,.016,.016,.031,lead,6,0,half)
  }
  lid.box(0,1.116,1.497,.488,.051,.041,iron)
  lid.cyl(0,1.116,1.524,.041,.041,.066,rim,6,0,half)
  levelGlass(placed(f,0,0,.383,0),0,.799,1.393,1.238,.822)
  drawOff(f,.041,.912,1.358)
  valve(f,0,1.49,1.363)
  for(const k of sides)g.box(k*.929,.388,0,.183,.096,1.853,dark)
  pipe(f,[[0,2.47,0],[0,3.335,0],[0,3.335,1.019],[0,storey,1.019]],.064)
  union(f,0,2.757,0,'y',.064)
  g.cyl(0,storey-.209,1.019,.14,.14,.069,iron,16)
}

export function fermentation(f){
  const high=placed(f,0,0,0,storey)
  for(const [i,[x,z,k]] of squares.entries()){
    const g=placed(high,x,z,tunYaw,0)
    square(g,k,i)
    const feed=k*1.04*cos(tunYaw)
    pipe(g,[[0,2.293,-.993],[0,2.802,-.993],[feed,2.802,-.993],[feed,3.72,-.993]],.054)
    socket(g,0,2.334,-.993,'y',.054)
    g.cyl(0,2.289,-.993,.041,.041,.008,'#351b0f',12)
    union(g,feed,3.475,-.993,'y',.054)
  }
  pipe(high,[[-145.97,2.395,387.632],[-143.71,2.395,387.632],[-143.71,3.72,387.632],
    [tunAxis(387.632)+3.44,3.72,387.632]],.068)
  pipe(high,[[-145.97,2.187,389.316],[-141.211,2.187,389.316],[-141.211,-.55,389.316]],.041)
  for(const k of sides){
    const offset=k*3.44
    high.beam(tunAxis(365.04)+offset,4.659,365.04,tunAxis(390.913)+offset,4.659,390.913,.124,oak)
    for(const [d,y,r] of [[offset,3.72,.072],[k*3.737,3.161,.046],[k*3.169,3.161,.046]]){
      const a=tunAxis(365.176)+d,b=tunAxis(389.61)+d
      pipe(high,[[a,y,365.176],[b,y,389.61]],r)
      for(const [x,z] of [[a,365.176],[b,389.61]]){
        high.cyl(x,y,z,r*1.34,r*1.34,r*.972,rim,14,0,half,tunYaw)
      }
      for(const z of [367.73,372.312,376.834,381.32,386.023]){
        const x=tunAxis(z)+d
        const joint=placed(high,x,z,tunYaw,0)
        if(r>.05)union(joint,0,y,0,'z',r)
        else socket(joint,0,y,0,'z',r)
      }
    }
    for(const z of [367.73,372.312,376.834,381.32,386.023]){
      const clamp=placed(high,tunAxis(z)+offset,z,tunYaw,0)
      clamp.box(0,3.091,0,.831,.048,.074,iron)
      for(const j of sides){
        clamp.cyl(.349*j,3.852,0,.012,.012,1.572,lead,8)
        clamp.cyl(.349*j,3.052,0,.024,.024,.033,rim,6)
      }
      clamp.box(0,4.632,0,.904,.074,.234,oak)
    }
  }
  for(const z of [367.86,375.83,380.62,385.84,389.69]){
    for(const k of sides){
      if(k<0&&z>373&&z<382)continue
      const x=tunAxis(z)+k*2.585
      conditioning(placed(f,x,z,tunYaw-k*half,0))
    }
  }
  // Sample stand under the bare wall beyond the dray door.
  const t=placed(f,-145.83,373.77,tunYaw,0)
  t.obstacle(0,0,1.52,.626)
  t.box(0,.958,0,1.523,.084,.603,ash)
  for(const k of sides){
    t.box(0,.858,k*.221,1.344,.142,.039,oak)
    t.box(k*.641,.252,0,.058,.079,.471,oak)
    t.box(k*.641,.847,0,.065,.146,.47,oak)
    t.box(0,1.013,k*.279,1.509,.026,.023,oak)
    for(const j of sides)t.cyl(k*.64,.862,j*.249,.013,.013,.029,iron,6,0,half)
  }
  t.box(0,.256,0,1.303,.07,.063,dark)
  for(let i=-3;i<=3;i++)t.box(i*.167,.378,0,.161,.042,.434,oak)
  for(const k of sides){
    t.box(0,.335,k*.188,1.326,.052,.046,dark)
    const c=placed(t,k*.369,0,0,.399)
    c.cyl(0,.113,0,.116,.091,.226,lead,20)
    c.cyl(0,.23,0,.123,.123,.014,rim,20)
    c.cyl(0,.238,0,.106,.106,.004,dark,20)
    c.cyl(0,.108,0,.104,.104,.026,iron,20)
    c.box(.133,.125,0,.016,.131,.018,rim)
    for(const y of [.066,.181])c.box(.108,y,0,.057,.016,.019,rim)
  }
  t.box(0,1.013,.049,.998,.026,.206,lead)
  for(const k of sides)t.box(0,1.037,.049+k*.096,.999,.031,.012,rim)
  for(let i=0;i<3;i++){
    const x=.568+i*.065
    t.cyl(x,1.071,.102,.028,.028,.141,oak,16)
    t.cyl(x,1.154,.102,.014,.022,.026,orange,14)
    t.cyl(x,1.179,.102,.014,.014,.032,oak,14)
    t.cyl(x,1.203,.102,.012,.012,.019,ash,12)
    t.box(x,1.087,.073,.034,.048,.004,cream)
  }
  t.box(-.611,1.019,-.043,.192,.038,.319,dark,.122)
  t.box(-.611,1.044,-.043,.169,.013,.287,cream,.122)
  for(let i=-5;i<=5;i++)t.box(-.611+i*.002,1.052,-.043+i*.022,.13,.002,.002,lead,.122)
  t.cyl(-.518,1.064,-.12,.006,.006,.202,oak,8,0,half,.276)
  for(const k of sides)for(const j of sides)t.box(k*.633,.473,j*.209,.081,.946,.079,oak)
  for(let j=0;j<5;j++){
    const x=(j-2)*.184
    t.cyl(x,1.148,.046,.042,.041,.224,j%2?'#a77434':'#785123',16)
    bottleGlass(t,x,1.026,.046,[[0,.057],[.017,.048],[.269,.048],[.281,.056]],18)
    t.cyl(x,1.275,.046,.016,.031,.076,cream,14)
    t.cyl(x,1.312,.046,.061,.061,.016,rim,16)
    t.cyl(x,1.414,.046,.009,.013,.215,cream,10)
    for(let i=0;i<6;i++)t.cyl(x,1.358+i*.021,.046,.014,.014,.005,iron,9)
  }
}

// Each stave is sprung through the same mould. The crooked scallop at
// the top is the croze for the head, with a small chamfer on the chime.
// Reuse the curved solid, changing the oak at each stave boundary.
const stave=stockLoft('lion-stave',[
  [-.405,.255],[-.398,.272],[-.311,.293],[-.17,.321],[0,.333],
  [.17,.321],[.311,.293],[.398,.272],[.405,.255]
].map(([y,r])=>[[-1,r],[-.918,r+.003],[.918,r+.003],[1,r],[.963,r-.023],[-.963,r-.023]].map(
  ([k,v])=>[k*v*sin(pi/20)*.99/.108,y/.81,(v*cos(pi/20)-.283)/.128])))
const cooperOak=['#875936','#92623c','#895635','#805031','#94613a'].map(c=>stave(material('wood',c)))
function cask(f,x,y,z,open=false){
  const g=placed(f,x,z,0,y)
  for(let i=0;i<20;i++){
    const a=i*tau/20
    g.box(.283*sin(a),0,.283*cos(a),.108,.81,.128,cooperOak[(i*2+(i%3))%5],a)
  }
  for(const k of sides){
    g.cyl(0,.157*k,0,k>0?.263:.312,k>0?.312:.263,.424,dark,20)
    for(const [h,r] of [[.094,.341],[.264,.319],[.361,.298]]){
      g.cyl(0,k*h,0,r,r,.043,iron,20)
      const a=h*18*k
      g.box(r*sin(a),k*h,r*cos(a),.094,.043,.009,iron,a)
      for(const t of sides){
        const v=a+t*.096
        g.cyl(r*sin(v),k*h,r*cos(v),.008,.008,.02,lead,8,0,half,v)
      }
    }
    g.cyl(0,.377*k,0,.248,.248,.033,ash,20)
  }
  for(let i=-2;i<=2;i++)g.box(i*.081,.394,0,.004,.003,2*Math.sqrt(.239**2-(i*.081)**2),dark)
  g.cyl(.101,.397,0,.039,.039,.013,dark,14)
  if(!open)g.cyl(.101,.404,0,.028,.033,.015,oak,14)
  g.cyl(-.151,.399,0,.022,.022,.014,oak,12)
}

function rackLine(f,n){
  const g=retain(f,'lion-racking')
  for(const z of [-.364,.365])g.box(0,.157,z,n*.814,.311,.091,oak)
  // A slotted drip board in front of each pair of chocks, and a
  // short vent beside the filling tube through the soft wooden shive.
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*.814
    const q=placed(g,x,0,0,0)
    for(let j=-2;j<=2;j++)q.box(0,.333,j*.167,.796,.044,.158,ash)
    cask(q,0,.76,.041,true)
    q.box(0,.367,.404,.806,.016,.105,iron)
    q.box(0,.397,.449,.806,.064,.014,lead)
    for(const k of sides){
      q.box(k*.327,.49,.043,.058,.183,.632,dark)
      q.box(k*.327,.387,.043,.121,.072,.687,iron)
      q.box(k*.32,.157,.391,.048,.312,.068,iron)
      for(const y of [.066,.257])q.cyl(k*.32,y,.437,.016,.016,.028,lead,6,0,half)
      for(const z of [-.243,.306])q.cyl(k*.361,.417,z,.016,.016,.026,rim,6)
      q.box(k*.23,1.177,-.396,.064,1.721,.077,paint)
      q.beam(k*.23,1.711,-.399,k*.096,1.936,-.399,.043,iron)
    }
    pipe(q,[[.101,1.147,.041],[.101,1.573,.041],[.101,1.573,-.378],[.101,1.948,-.378]],.029,brass)
    pipe(q,[[.064,1.17,.041],[.064,1.301,.041],[-.069,1.301,.041],[-.069,1.398,.041]],.011,brass)
    q.cyl(.101,1.19,.041,.069,.04,.073,oak,16)
    q.cyl(.101,1.276,.041,.046,.046,.117,lead,14)
    socket(q,.101,1.391,.041,'y',.027)
    q.cyl(.101,1.793,-.378,.046,.046,.208,orange,14)
    socket(q,.101,1.875,-.378,'y',.033)
    valve(q,.101,1.746,-.34)
    q.box(0,1.486,-.398,.451,.077,.061,paint)
    for(const k of sides)q.cyl(.206*k,1.486,-.356,.016,.016,.033,rim,6,0,half)
    q.box(.101,1.489,-.179,.047,.037,.385,iron)
    q.cyl(.101,1.488,.041,.044,.044,.041,iron,14)
    // Spring clip and a ruled racking slip against the upright.
    if(i%2){
      q.box(-.124,1.371,-.346,.175,.211,.013,oak)
      q.box(-.124,1.378,-.336,.149,.17,.007,'#d8c798')
      for(let r=0;r<4;r++)q.box(-.125,1.33+.024*r,-.33,.122,.003,.004,'#836843')
      q.box(-.124,1.449,-.321,.074,.043,.017,iron)
      q.cyl(-.124,1.465,-.313,.008,.008,.092,rim,10,half)
    }
  }
  g.cyl(0,1.944,-.378,.068,.068,n*.815,orange,16,half)
  for(const k of sides){
    const x=(n*.407-.047)*k
    g.box(x,1.11,-.409,.077,2.218,.111,paint)
    g.box(x,1.945,-.377,.124,.204,.17,rim)
    g.box(x,.06,-.395,.169,.12,.173,iron)
    g.beam(x,1.482,-.391,x-k*.392,1.919,-.391,.057,iron)
    g.beam(x,.589,-.395,x,.053,.378,.061,paint)
    union(g,x-k*.144,1.944,-.378,'x',.062)
  }
  g.cyl(0,2.659,-.378,.061,.061,1.463,iron,14)
  for(const h of [2.409,3.116])union(g,0,h,-.378,'y',.061)
  g.cyl(0,2.113,-.31,.039,.039,.159,rim,14,0,half)
  dial(f,0,2.113,-.251)
  f.obstacle(0,0,n*.815,.9)
}

function rackStock(f){
  for(const k of sides){
    for(const x of [.911,.434]){
      f.box(k*x,.072,0,.11,.144,6.163,oak)
      for(const j of sides){
        f.box(k*x,.074,2.987*j,.12,.15,.103,iron)
        f.cyl(k*x,.15,2.987*j,.017,.019,.023,lead,6)
      }
    }
    for(let i=-3;i<=3;i++)for(const y of [.547,1.356])cask(f,.653*k,y,i*.81)
    for(const j of [-3,-1,1,3]){
      f.box(k*.666,.039,j*.81,.781,.065,.172,dark)
      f.box(k*.666,.951,j*.81,.634,.03,.161,oak)
    }
  }
}

function cistern(f){
  const g=retain(f,'lion-cistern')
  for(const k of sides){
    g.box(k*.391,.107,0,.144,.214,3.615,dark)
    g.box(k*.586,.815,0,.093,1.211,3.466,oak)
    for(let i=-9;i<=9;i++){
      g.box(k*.618,.826,i*.183,.068,1.221,.179,i%3?oak:ash)
    }
    for(let i=-3;i<=3;i++)g.box(i*.173,.826,k*1.778,.169,1.221,.112,i%3?oak:ash)
    for(const h of [.303,.734,1.288]){
      g.box(k*.661,h,0,.039,.081,3.802,iron)
      g.box(0,h,k*1.849,1.41,.081,.037,iron)
      for(const t of sides)g.cyl(k*.692,h,t*1.849,.037,.037,.078,rim,6,half)
    }
    g.box(k*.607,1.456,0,.132,.069,3.726,ash)
    g.box(0,1.456,k*1.777,1.112,.069,.172,ash)
  }
  g.box(0,.223,0,1.231,.085,3.614,dark)
  g.box(0,1.181,0,1.091,.02,3.488,'#995328')
  for(let i=0;i<7;i++)g.box(0,1.518,-1.731+i*.195,1.344,.056,.19,i%2?oak:ash)
  g.box(-.597,1.564,-1.171,.042,.038,1.363,iron)
  const face=placed(f,0,0,-half,0)
  levelGlass(face,.094,.398,.676,.849,.905)
  drawOff(face,.683,.498,.658)
  valve(face,-.891,.903,.649)
  for(const h of [.213,1.712])union(g,0,h,0,'y',.041)
}

export function racking(f){
  for(const [x,z] of caskStacks)rackStock(placed(f,x,z,0,storey))
  rackLine(placed(f,-174.765,388.17,half,0),6)
  rackLine(placed(f,-170.535,393,-half,0),7)
  for(const [x,z] of [[-177.12,381.25],[-170.88,381.25],[-176.103,394.353]]){
    const g=placed(f,x,z,0,0)
    rackStock(g)
    g.obstacle(0,0,2.045,6.14)
  }
  // Receiving cistern and the return line from the fermenting room.
  cistern(placed(f,-170.21,388.12,0,storey))
  pipe(f,[[-170.21,storey+1.393,388.12],[-170.21,storey+2.187,388.12],
    [-170.21,storey+2.187,389.316],[-157.6,storey+2.187,389.316]],.041)
  pipe(f,[[-170.21,storey+.66,388.12],[-170.21,3.31,388.12],[-175.143,3.31,388.12],
    [-175.143,3.31,388.17]],.058)
  pipe(f,[[-170.21,3.31,388.12],[-170.157,3.31,388.12],[-170.157,3.31,393]],.058)
  for(const x of [-171.316,-173.14,-174.294])suspender(f,x,3.31,388.12,storey-.18,.058,'x')
  for(const z of [389.253,391.855])suspender(f,-170.157,3.31,z,storey-.18,.058,'z')
  f.cyl(-170.21,storey-.207,388.12,.117,.132,.069,iron,18)
}
