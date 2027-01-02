// Pantin figs 15–16 and pp 53, 85–86. The Prince's and the Crown
// chambers were papered over when the paintings were rediscovered.
// Keep their divided hotel use, not the exposed conservation surface.
// White iron bedsteads and the individual suites are interpretive.
import {placed} from '../../core/placement.js'
import {face,sides,pi} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {loft,samples} from '../../architecture/geometry/surfaces.js'
import {cushion,drape} from '../../architecture/houseLinen.js'
import {gasPendant,picture} from '../../architecture/sittingRoom.js'
import {turned,frame,silver,pipe} from '../north/lambCabinet.js'
import {stud,innerDoor,dado,mahogany,oak,brass,ivory,joinery,glaze} from './goldenHotel.js'
import {chamberPlan,gallery} from '../../survey/goldenNorth.js'

const china=glaze('#e4e6d8'),ink=material('paint','#366273')
const white=material('render','#f5ebd4'),metal=material('iron','#393837')
const wallpaper=['#e3d4b2','#d5d7bf','#e2c9a9','#d5cdac','#d1cfb4','#ecc9ab'].map(t=>material('render',t))
const blankets=['#5c7576','#934c40','#7d7543']
const h=2.77

function bedding(p,colour){
  cushion(p,{width:.934,depth:1.876,y:.416,height:.186,tint:'#f5ebd4',radius:.041})
  cushion(face(p,0,-.693),{width:.748,depth:.422,y:.602,height:.161,tint:'#f5ecd8',pillow:true})
  // The corners can hang clear of the side iron, but at either end
  // the cover must turn between mattress and bedposts. The folded-back
  // sheet lies over an extra thickness of wool at the head.
  drape(face(p,0,.226),{width:.937,depth:1.409,y:.602,radius:.012,
    drop:.231,head:.029,foot:.028,thickness:.009,tint:colour,
    bands:[[.026,.018,'#c4a36f'],[.049,.006,'#e2cf9d']]})
  drape(face(p,0,-.394),{width:.963,depth:.182,y:.611,drop:.236,head:.019,foot:.014,
    thickness:.004,tint:'#f8edd6',radius:.008,bands:[[.013,.004,'#bdab8b']]})
}

// Center the 1.04 x 2.03 frame on the floor, pillow at the -z end.
export function bedstead(p,colour=blankets[0]){
  for(const k of sides){
    const z=k*.973,b=k<0?1.182:.924
    for(const j of sides){
      const x=j*.478
      p.cyl(x,b/2+.029,z,.021,.021,b-.068,ivory,16)
      p.cyl(x,.043,z,.022,.022,.04,brass,14)
      p.cyl(x,.024,z,.023,.023,.022,metal,14,pi/2)
      p.cyl(x,.024,z,.009,.009,.044,brass,12,pi/2)
      for(const side of sides)p.box(x+side*.014,.033,z,.006,.029,.018,brass)
      turned(p,x,b-.084,z,brass,[[0,.024],[.008,.029],[.016,.03],[.024,.019],[.047,.018],[.057,.026]])
      p.ball(x,b,z,.041,.041,.041,brass)
      p.cyl(x,.384,z,.029,.029,.083,brass,14)
      p.box(x,.402,z-k*.039,.057,.059,.055,metal)
      p.ball(x,.41,z+k*.028,.007,.007,.007,brass)
    }
    for(const y of [.394,.567,b-.078])p.cyl(0,y,z,.014,.014,.956,y>.7?brass:ivory,16,pi/2)
    for(let i=-4;i<=4;i++){
      const x=i*.095
      p.cyl(x,(b+.317)/2,z,.007,.007,b-.474,ivory,10)
      for(const y of [.567,b-.078])p.ball(x,y,z,.015,.019,.016,brass)
      if(!(i%2))turned(p,x,(b+.483)/2-.041,z,brass,[[0,.008],[.014,.012],[.038,.017],[.081,.008]],12)
    }
    p.box(k*.473,.39,0,.031,.066,1.878,metal)
    p.box(k*.452,.382,0,.043,.013,1.88,metal)
  }
  for(let i=0;i<17;i++){
    const z=(i-8)*.111
    p.box(0,.403,z,.914,.026,.079,oak)
    for(const k of sides){
      p.box(.467*k,.401,z,.021,.018,.088,metal)
      p.cyl(.439*k,.404,z,.005,.005,.028,brass,9)
    }
  }
  bedding(p,colour)
}

function washstand(p){
  for(const k of sides)for(const j of sides){
    const x=.365*k,z=j*.173
    turned(p,x,0,z,oak,[[0,.025],[.043,.032],[.079,.023],[.253,.026],[.293,.033],
      [.314,.037],[.336,.03],[.515,.031],[.534,.042],[.561,.041]])
    p.box(x,.641,z,.062,.173,.062,oak)
  }
  joinery(p,[-.389,.225,0],[.389,.225,0],.029,.349,oak)
  for(const k of sides){
    p.cyl(.364*k,.642,.207,.004,.004,.009,mahogany,10,0,pi/2)
    p.cyl(.191*k,.658,.196,.022,.022,.009,brass,16,0,pi/2)
    p.cyl(.193*k,1.367,-.184,.016,.016,.056,brass,12,pi/2)
    joinery(p,[.365*k,.564,-.15],[.365*k,.564,.15],.031,.044,oak,[1,0,0])
  }
  p.box(0,.656,0,.747,.155,.342,mahogany)
  p.box(0,.654,.178,.653,.124,.034,oak)
  frame(p,0,.652,.189,.583,.08,oak,.009)
  for(const k of sides)p.ball(.19*k,.659,.21,.018,.018,.018,brass)
  p.box(0,.746,0,.842,.039,.424,ivory)
  p.cyl(0,.742,.211,.012,.012,.846,ivory,16,pi/2)
  p.box(0,.866,-.201,.84,.221,.027,ivory)
  p.box(0,.98,-.198,.853,.021,.041,ink)
  for(const k of sides){
    p.box(k*.193,1.32,-.184,.044,.737,.046,oak)
    p.ball(k*.193,1.704,-.184,.034,.034,.034,brass)
    p.cyl(k*.179,1.37,-.175,.014,.014,.113,brass,12,pi/2)
  }
  silver(p,0,1.349,-.165,.276,.487)
  // Glazed bowl with an exposed inside and rolled rim.
  const bowl=[[0,.074],[.008,.078],[.018,.074],[.051,.119],[.089,.165],
    [.104,.173],[.11,.172],[.11,.165],[.094,.156],[.056,.116],[.021,.068]]
  turned(p,-.116,.766,.015,china,bowl,42)
  turned(p,-.116,.863,.015,ink,[[0,.171],[.004,.173]],40)
  turned(p,.181,.766,.021,china,[[0,.046],[.009,.057],[.016,.052],[.054,.078],
    [.113,.084],[.151,.069],[.202,.045],[.24,.044],[.256,.057],[.26,.05],
    [.237,.038],[.202,.039],[.176,.049]],32)
  pipe(p,[[.23,1.006,.02],[.284,1.012,.02],[.307,.979,.02],[.301,.918,.02],[.252,.883,.02]],.009,china,[0,0,1])
  for(let i=0;i<4;i++){
    const q=face(p,-.084,.039)
    cushion(q,{width:.405,depth:.23,y:.24+i*.052,height:.052,radius:.017,
      tint:i%2?'#f5e9d4':'#e7dfd3',piping:'#557981'})
  }
}

function rail(p,x,z,sign){
  const f=face(p,x,z,sign*pi/2)
  f.box(0,1.826,.025,.92,.142,.059,oak)
  for(const u of [-.32,0,.32]){
    f.box(u,1.822,.066,.039,.095,.021,brass)
    pipe(f,[[u,1.815,.056],[u,1.783,.132],[u,1.808,.168],[u,1.844,.176]],.009,brass,[1,0,0])
    f.ball(u,1.844,.176,.015,.016,.015,brass)
    f.beam(u,1.842,.065,u,1.956,.127,.016,brass)
    f.ball(u,1.959,.127,.019,.019,.019,brass)
  }
}

function chest(p){
  for(const k of sides)for(const j of sides)
    turned(p,.347*k,0,.157*j,mahogany,[[0,.029],[.036,.045],[.059,.045],[.08,.032],[.106,.026]])
  p.box(0,.492,0,.851,.802,.398,mahogany)
  for(const [h,d] of [[.225,.226],[.441,.194],[.639,.184],[.8,.121]]){
    p.box(0,h,.217,.783,d,.041,oak)
    frame(p,0,h,.232,.711,d-.042,mahogany,.013)
    for(const k of sides){
      p.cyl(k*.229,h,.247,.023,.023,.018,brass,16,0,pi/2)
      p.ball(k*.229,h,.266,.015,.014,.021,brass)
    }
  }
  joinery(p,[-.455,.912,0],[.455,.912,0],.057,.461,oak)
  p.box(0,.945,0,.781,.011,.409,ivory)
  // Traveller's valise. The clasp and ends of the handle seat on
  // two riveted straps which pass underneath the leather case.
  const bag=face(p,.014,.011,.122)
  const hide=glaze('#783f2c',23)
  const ring=(scale,y)=>samples(56,t=>{
    const coord=v=>Math.sign(v)*Math.abs(v)**.174*scale
    return [.267*coord(Math.cos(t*pi*2)),y,.166*coord(Math.sin(t*pi*2))]
  },true)
  loft(bag,hide,[ring(.93,.953),ring(1,.965),ring(1,1.186),ring(.997,1.195),
    ring(1.016,1.199),ring(1.013,1.227),ring(.967,1.241)],{caps:true,range:95})
  for(const h of [.969,1.197,1.229])pipe(bag,[...ring(1,h),ring(1,h)[0]],.003,mahogany)
  for(const k of sides){
    bag.box(.173*k,1.235,0,.036,.018,.331,mahogany)
    for(const j of sides)bag.box(.173*k,1.093,.162*j,.037,.286,.013,mahogany)
    bag.box(.173*k,1.169,.174,.044,.065,.013,brass)
    bag.ball(.173*k,1.17,.184,.008,.008,.005,metal)
    bag.box(.074*k,1.248,0,.043,.021,.023,brass)
  }
  pipe(bag,[[-.071,1.255,0],[-.063,1.299,0],[.062,1.299,0],[.071,1.255,0]],.011,mahogany,[0,0,1])
}

function suite(p,i,[west,east,door,bed,stand]){
  const tint=wallpaper[i],back=gallery(west),part=face(p,0,back)
  stud(part,west,door-.534,h,tint)
  stud(part,door+.534,east,h,tint)
  innerDoor(face(part,door,0),.98,h,true)
  if(i!==0)stud(face(p,west,0,pi/2),5.43,-back,h,tint)
  if(i===3)stud(face(p,east,0,pi/2),5.43,9.627,h,tint)
  const q=face(p,(west+east)/2,-5.43,pi)
  const a=(east-west)/2-.056
  dado(q,-a,a,h)
  bedstead(face(p,bed,west<21?-7.167:-7.38),blankets[i%3])
  const sign=stand<bed?1:-1
  washstand(face(p,stand,-6.4,sign*pi/2))
  const side=sign>0?east-.058:west+.058
  const mount=face(p,side,-7.74,-sign*pi/2)
  rail(p,stand-sign*.239,-7.793,sign)
  if(i===5)picture(face(p,30.312,-7.953,-pi/2),0,1.722,0,1,.897,h-.394)
  else picture(mount,0,1.68,0,i%3,.72,h-.38)
  const rug=face(p,(bed+stand)/2-.11*sign,-7.299)
  const width=Math.min(.67,Math.abs(bed-stand)-.42)
  rug.box(0,.005,0,width,.01,1.534,blankets[(i+1)%3])
  for(const k of sides){
    rug.box(k*(width/2-.037),.011,0,.014,.002,1.487,ivory)
    rug.box(0,.011,k*.723,width-.057,.002,.013,ivory)
    for(let j=0;j<23;j++)rug.box(width*(j/23-.48),.004,k*.778,.009,.007,.024,white)
  }
  gasPendant(p,(west+east)/2,-7.9,h,2.191)
}

export function chambers(p){
  chamberPlan.forEach((plan,i)=>suite(p,i,plan))
  chest(face(p,19.381,-8.75))
  // The deep rear chimney breasts stand within the frame. Break
  // skirting and picture rail at their cheeks, turn the gallery
  // partitions south to give a full passage beside the grates.
  const q=face(p,0,-10.96)
  for(const [a,b] of [[6.36,8.24],[11.15,16.142],[18.84,31.25]])dado(q,a,b,h)
  for(const x of [23.47,26.75,29.15])picture(p,x,1.72,-10.952,2,1.024,h-.388)
  // The rear gallery continues over the cross passage.
  for(const x of [8.127,12.951,16.73,20.35,24.51,29.64])gasPendant(p,x,x<21?-9.68:-10.306,h,2.274)

}
