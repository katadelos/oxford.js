// White Horse, 1910. CAMRA Oxford 157009 describes the long bar in
// the low panelled room today. Fittings, position and stock inferred.
// Compare the George, 1897 (NHLE 1395110), curved mahogany front,
// fluted pilasters and three mirrored bays on turned columns, and
// the Paul Pry, 1901 (NHLE 1390183), consoles under the counter.
import {placed} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {loft,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {panel} from '../../architecture/craft/oak.js'
import {beerEngine,tankard,goblet} from '../../architecture/innFittings.js'
import {aleGlass,bottle,syphon,whisky} from '../../architecture/barStock.js'
import {brass,old,steel,black,elm,nut,ebony,finish,pipe,turned,frame,edge,silver} from '../north/lambCabinet.js'
import {changeDish,matchStand} from '../north/eagleRoomDetails.js'

const mahogany=material('wood','#6c3120'),cedar=material('wood','#985435')
const enamel=material('paint','#24534a'),ivory=material('paint','#efe3ba')
const top=1.017,range=95

// One radius centre for the bent staves, rubbing strip and polished
// nosing. Let the brass inlay follow the turn to the keeper's edge.
function returnPath(r,y,back){
  const bend=k=>samples(12,t=>{
    const a=pi/2*(k<0?t:1-t)
    return [k*(1.47+r*Math.cos(a)),y,.5+r*Math.sin(a)]
  })
  return [[-1.47-r,y,back],...bend(-1),...bend(1),[1.47+r,y,back]]
}

function consoleBracket(p){
  p.box(0,.435,.668,.083,.87,.047,mahogany)
  for(const x of [-.021,0,.021]){
    p.box(x,.409,.693,.011,.444,.007,ebony)
    for(const k of sides)p.cyl(x,.409+k*.222,.693,.0055,.0055,.007,ebony,10,0,pi/2)
  }
  const cheek=[[.65,.65],[.692,.65],[.702,.663],[.701,.72],[.718,.773],
    [.741,.812],[.742,.848],[.73,.878],[.65,.878]]
  loft(p,finish(cedar),[-.036,.036].map(x=>cheek.map(([z,y])=>[x,y,z])),
    {range,smooth:false,caps:true})
  for(const [h,w,z] of [[.121,.107,.692],[.661,.095,.707],[.883,.115,.747]])
    p.box(0,h,(z+.65)/2,w,.032,z-.65,nut)
  p.cyl(0,.83,.744,.023,.026,.012,old,18,0,pi/2)
  p.ball(0,.83,.752,.015,.015,.009,brass)
}

function cabinet(p,w){
  p.box(0,.461,0,w,.91,.03,ebony)
  panel(placed(p,0,.032,0,.076),{width:w-.008,height:.601,colour:mahogany})
  for(const h of [.191,.571])p.cyl(-w/2+.02,h,.042,.008,.008,.059,old,10)
  p.ball(w/2-.046,.602,.054,.019,.019,.024,brass)
  p.box(0,.795,.024,w-.009,.203,.035,nut)
  frame(p,0,.795,.042,w-.081,.128,cedar,.011)
  for(const k of sides)p.cyl(.061*k,.805,.054,.015,.016,.022,old,16,0,pi/2)
  pipe(p,[[-.061,.805,.058],[-.06,.787,.077],[-.048,.78,.082],
    [.048,.78,.082],[.06,.787,.077],[.061,.805,.058]],.006,brass,[1,0,0])
}

function counter(f){
  f.obstacle(0,.57,3.44,.58)
  for(const [bottom,high,r,d,c] of [[0,.104,.173,.333,ebony],[.104,.909,.151,.38,mahogany],
    [.909,.948,.205,.325,nut],[.948,top,.24,.28,mahogany]])
    loft(f,finish(c),[returnPath(r,bottom,d),returnPath(r,high,d)],{range,smooth:false,caps:true})
  const lip=returnPath(.24,.947,.28)
  sweep(f,finish(cedar),lip,[[-.011,-.022],[0,-.022],[.011,-.011],[.009,.002],[.019,.009],
    [.019,.022],[.008,.03],[.008,.039],[.014,.047],[.014,.059],[.006,.069],[-.011,.069]],
    {closed:true,caps:true,range})
  sweep(f,finish(brass),lip,[[.007,.031],[.011,.031],[.011,.038],[.007,.038]],{closed:true,caps:true,range})
  sweep(f,finish(nut),returnPath(.19,.889,.329),[[-.049,0],[0,0],[.018,.013],
    [.022,.032],[.037,.046],[.037,.063],[-.049,.063]],{closed:true,caps:true,range})
  for(const k of sides){
    for(let i=1;i<9;i++){
      const a=i*pi/18
      f.box(k*(1.47+.151*Math.cos(a)),.497,.5+.151*Math.sin(a),.004,.778,.004,ebony)
    }
    f.box(k*1.579,.504,.354,.085,.808,.091,nut)
    // Bolt the foot rail to the last straight pilaster before each bend.
    const x=k*1.47
    pipe(f,[[x,.171,.84],[x+k*.046,.171,.832],[x+k*.08,.171,.803],
      [x+k*.098,.171,.749],[x+k*.086,.171,.62]],.019,brass)
  }
  f.cyl(0,.171,.84,.019,.019,2.94,brass,20,pi/2)
  for(let i=-3;i<=3;i++){
    const x=i*.49
    consoleBracket(face(f,x,0))
    if(i<3){
      const u=x+.245
      panel(placed(f,u,.655,0,.104),{width:.476,height:.773,colour:nut})
      cabinet(face(f,u,.373,pi),.49)
    }
    if(i%2){
      f.cyl(x,.171,.755,.014,.014,.166,old,12,0,pi/2)
      f.cyl(x,.171,.699,.033,.033,.022,brass,16,0,pi/2)
      f.cyl(x,.171,.84,.028,.028,.038,old,18,pi/2)
      f.cyl(x,.083,.84,.011,.013,.152,brass,12)
      f.cyl(x,.012,.826,.035,.035,.024,old,18)
    }
  }
  // Only the drip tray projects into the serving way. The second pivot
  // is (-.145,1.353,.49) from the keeper, the spout 208 mm nearer.
  f.box(-.0205,top-.02,.26,1.13,.04,.046,nut)
  beerEngine(f,-.0205,top,.449,4,1,.14)
}

function sconce(p){
  p.cyl(0,1.736,.28,.024,.028,.052,old,16,0,pi/2)
  p.cyl(0,1.736,.308,.056,.057,.019,old,24,0,pi/2)
  pipe(p,[[0,1.736,.311],[0,1.712,.353],[0,1.702,.398],[0,1.713,.443],
    [0,1.741,.462],[0,1.796,.462]],.011,brass,[1,0,0])
  p.cyl(0,1.75,.462,.009,.009,.071,old,12,pi/2)
  p.cyl(.038,1.75,.462,.005,.005,.049,ebony,10,0,pi/2)
  turned(p,0,1.779,.462,brass,[[0,.014],[.019,.023],[.027,.057],[.035,.061],[.041,.055]])
  p.ball(0,1.895,.462,.081,.102,.081,{gas:'#ffdfa6',burner:3})
  for(let i=0;i<4;i++){
    const a=face(p,0,.462,i*pi/2)
    pipe(a,[[0,1.813,.056],[0,1.854,.077],[0,1.904,.083],
      [0,1.951,.07],[0,1.985,.043]],.0025,old,[1,0,0])
  }
  turned(p,0,1.978,.462,old,[[0,.047],[.006,.046],[.009,.036],[.025,.033],[.027,.038]])
}

function upright(p,light){
  p.box(0,1.53,.124,.072,1.183,.224,mahogany)
  for(const h of [1.014,2.028]){
    p.box(0,h,.229,.121,.151,.153,nut)
    p.box(0,h,.308,.078,.077,.011,ebony,0,pi/4)
    p.ball(0,h,.32,.025,.025,.014,old)
  }
  turned(p,0,1.08,.241,cedar,[[0,.059],[.019,.064],[.038,.046],[.066,.049],
    [.078,.036],[.12,.043],[.178,.058],[.213,.055],[.276,.032],[.307,.04],[.325,.029],
    [.668,.036],[.687,.044],[.708,.038],[.755,.055],[.782,.054],[.814,.04],
    [.833,.058],[.857,.067],[.88,.068]],20)
  for(const h of [1.161,1.373,1.79,1.904])p.cyl(0,h,.241,.048,.048,.009,brass,20)
  if(light)sconce(p)
}

function bay(p,w,centre){
  const a=w/2-.064,spring=centre?1.814:1.862,rise=2.056-spring
  silver(p,0,1.509,.059,w-.084,1.142)
  const bow=z=>samples(28,t=>[-a*Math.cos(pi*t),spring+rise*Math.sin(pi*t),z])
  loft(p,finish(mahogany),[.08,.25].map(z=>[...bow(z),[a,2.12,z],[-a,2.12,z]]),
    {range,smooth:false,caps:true})
  const rail=[[-a,spring-.057,.251],...bow(.251),[a,spring-.057,.251]]
  sweep(p,finish(nut),rail,[[0,-.011],[0,.012],[.012,.022],[.024,.024],
    [.03,.018],[.045,.019],[.045,-.011]],{up:[0,0,1],closed:true,caps:true,range})
  pipe(p,bow(.266),.004,brass,[0,0,1])
  if(centre)return
  for(const h of [1.324,1.714]){
    p.box(0,h-.019,.152,w-.09,.038,.232,nut)
    edge(p,0,h-.044,.264,w-.1)
    for(const i of [-1,0,1]){
      const x=i*(a-.073)
      p.cyl(x,h+.041,.245,.006,.009,.089,brass,12)
      p.ball(x,h+.083,.245,.011,.011,.011,brass)
    }
    p.cyl(0,h+.071,.245,.005,.005,2*a-.121,brass,12,pi/2)
  }
}

// The little zinc well uses the space behind the drawer front. Fold
// the lip over the cut edges of the board on all four sides.
function rinse(p){
  const well=face(p,-.212,.151)
  well.box(0,.837,0,.389,.014,.141,steel)
  well.cyl(-.103,.845,0,.027,.027,.005,old,20)
  for(let i=-2;i<=2;i++)well.box(-.103,.848,i*.007,.042-i*i*.004,.002,.003,black)
  for(const k of sides){
    well.box(.192*k,.888,0,.009,.104,.145,steel)
    well.box(0,.888,.069*k,.389,.104,.008,steel)
    well.box(.195*k,.94,0,.023,.007,.16,steel)
    well.box(0,.94,.072*k,.371,.007,.017,steel)
  }
  // Bring the tap in from the side, clear of the bevelled mirror.
  const tap=face(well,-.254,0)
  turned(tap,0,.938,0,old,[[0,.034],[.009,.034],[.02,.023],[.117,.017],[.121,.027],[.173,.027]])
  pipe(tap,[[0,1.105,0],[0,1.173,0],[.01,1.195,0],[.03,1.206,0],
    [.125,1.206,0],[.147,1.197,0],[.154,1.175,0],[.154,1.143,0]],.012,brass,[0,0,1])
  tap.cyl(.154,1.14,0,.016,.016,.016,old,16)
  tap.cyl(0,1.082,.031,.014,.016,.076,brass,12,0,pi/2)
  tap.cyl(0,1.082,.071,.008,.008,.09,ebony,10,pi/2)
  for(const k of sides)tap.ball(.044*k,1.082,.071,.011,.011,.011,old)
  const drain=face(p,.251,.17)
  drain.box(0,.942,0,.445,.008,.201,steel)
  for(let j=-6;j<=6;j++)drain.box(j*.032,.95,0,.018,.011,.187,cedar)
  for(let j=0;j<3;j++)aleGlass(drain,.064-.123*j,.9555,-.017,0)
  // Carry the green stripes down the hanging end without flattening
  // out the folds at the table edge.
  const folds=[[.034,.962],[.087,.959],[.151,.957],[.168,.951],[.175,.934],
    [.179,.877],[.207,.792],[.218,.743]]
  const cloth=(left,right,c)=>loft(drain,finish(c),folds.map(([z,y])=>samples(10,t=>{
    const x=left+t*(right-left),a=6*pi*(x-.118)/.117
    return [x,y+.004*Math.sin(a),z+.006*Math.sin(a)]
  })),{range,closed:false})
  for(const [a,b,c] of [[.118,.131,ivory],[.131,.137,enamel],[.137,.216,ivory],
    [.216,.222,enamel],[.222,.235,ivory]])cloth(a,b,c)
}

function dresser(p){
  p.obstacle(0,.16,3.4,.32)
  p.box(0,.407,.114,3.362,.814,.228,mahogany)
  p.box(0,.049,.135,3.386,.098,.27,ebony)
  p.box(0,1.525,.023,3.344,1.19,.046,ebony)
  // Fit the worktop around the rinsing well.
  for(const [left,right,back,front] of [[-1.7,-.405,0,.32],[-.019,1.7,0,.32],
    [-.405,-.019,0,.082],[-.405,-.019,.22,.32]])
    p.box((left+right)/2,.922,(back+front)/2,right-left,.032,front-back,nut)
  p.box(0,.861,.029,3.36,.092,.058,mahogany)
  edge(p,0,.896,.316,3.40,cedar)
  for(const k of sides){
    for(const [x,w] of [[.305,.61],[.87,.52],[1.40,.54]])cabinet(face(p,k*x,.239),w)
    panel(placed(p,1.671*k,.136,k*pi/2,.092),{width:.258,height:.807,colour:mahogany})
    upright(face(p,k*.61,0),true)
    upright(face(p,k*1.628,0),false)
    const q=face(p,k*1.119,0)
    bay(q,1.018,false)
    for(let j=-3;j<=3;j++){
      const x=j*.114
      // Keep short bottles under the haunches of the mirror arch.
      const batch=(k<0?[6,5,3,0]:[1,3,0,4])[Math.abs(j)]
      bottle(q,x,1.714,.151,batch,k<0?'beer':'wine',.931)
      if(k===1){
        bottle(q,x,1.324,.161,j<1?0:3,'beer')
        whisky(q,x,.938,.237,0)
        goblet(q,x,.938,.127)
      }else if(j){
        bottle(q,x,1.324,.167,j<0?6:5)
      }
    }
    if(k<0){
      syphon(q,0,1.324,.145,.43)
      for(let i=-2;i<=2;i++)tankard(q,.164*i,.938,.184,false,.733)
    }
  }
  bay(p,1.22,true)
  rinse(p)
  p.box(0,2.115,.152,3.395,.052,.304,mahogany)
  p.box(0,2.173,.14,3.33,.074,.28,mahogany)
  // Project just the centre of the cornice. The narrow mirrors to
  // either side lose less light under the low ceiling.
  const rail=[[-1.677,2.112,0],[-1.677,2.112,.304],[-.659,2.112,.304],
    [-.659,2.112,.373],[.659,2.112,.373],[.659,2.112,.304],[1.677,2.112,.304],[1.677,2.112,0]]
  p.box(0,2.114,.335,1.318,.054,.076,mahogany)
  sweep(p,finish(nut),rail,[[-.064,.022],[.003,.022],[.013,.031],[.016,.044],
    [.032,.055],[.039,.074],[.043,.079],[.046,.098],[-.064,.098]],{range,closed:true,caps:true})
  p.box(0,2.22,.179,3.467,.02,.358,ebony)
  p.box(0,2.22,.392,1.425,.02,.071,ebony)
  for(let j=-6;j<=6;j++)p.box(.095*j,2.126,.383,.047,.042,.033,cedar)
}

function service(p){
  // Leave a clear handover one metre to the right of the keeper.
  changeDish(p,1.396,0,.446)
  matchStand(p,-.746,0,.609)
  tankard(p,-.951,0,.548,true,-.419)
  const tray=face(p,-1.353,.492,.26)
  turned(tray,0,0,0,steel,[[0,.154],[.004,.159],[.018,.173],[.021,.174],
    [.022,.171],[.008,.155],[.006,.132]],36)
  for(const k of sides){
    aleGlass(tray,k*.06,.006,.043,0)
    whisky(tray,k*.049,.006,-.063,0)
  }
  syphon(p,-.822,0,.371,.46)
}

export function whiteHorseBar(f){
  dresser(face(f,0,-.77))
  counter(f)
  service(placed(f,0,0,0,top))
}
