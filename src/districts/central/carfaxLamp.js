import {site} from '../../core/site.js'
import {placed,retain} from '../../core/placement.js'
import {refuge} from '../../survey/marketSurvey.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {loft,revolve,samples,sweep} from '../../architecture/geometry/surfaces.js'

// Oxford History, Nineteenth-century lampposts, Carfax, and the
// Cornmarket postcard street_views/carfax_lamppost. Compare the single
// drop in POX0561796 (1900) and POX0103584 (1907). The side frames carry
// a broad circular shade above the globe. The saucer and finial read
// against the sky through the gap between the two sides.
const iron=material('iron','#343935'),rim=material('iron','#505449')
const casting=reliefColour(iron),edge=reliefColour(rim)
const brass=material('brass','#a68a51')
const tau=2*Math.PI

function plinth(f){
  // Separate ring stones. Ease just the exposed arris, leaving
  // a narrow open joint through to the darker bedding course.
  const r=refuge.radius
  f.cyl(0,-.152,0,r-.009,r-.009,.272,'#716854',64)
  f.cyl(0,-.024,0,r-.187,r-.187,.046,'#b3a794',64)
  for(let i=0;i<12;i++){
    const ring=samples(6,t=>{
      const a=(i+.008+.984*t)*tau/12,c=Math.cos(a),s=Math.sin(a)
      return [[r-.182,-.204],[r,-.204],[r,-.008],[r-.009,0],[r-.182,0]]
        .map(([d,y])=>[d*s,y,d*c])
    })
    loft(f,reliefColour(['#a99d8b','#b0a28e','#b2a592'][i%3],'ashlar'),ring,
      {smooth:false,caps:true,range:185})
  }
  // Octagonal foot with a raised panel and a boss on alternate faces.
  revolve(f,casting,[[0,.268],[.044,.268],[.052,.251],[.071,.247],[.084,.231],
    [.372,.226],[.387,.248],[.423,.248],[.437,.231],[.458,.207]],
    {steps:8,start:tau/16,faceted:true})
  for(let i=0;i<8;i++){
    const p=placed(f,0,0,i*tau/8,0)
    p.box(0,.227,.212,.141,.226,.013,rim)
    p.box(0,.227,.218,.118,.205,.009,iron)
    if(i%2)continue
    p.cyl(0,.231,.226,.047,.047,.012,rim,12,0,Math.PI/2)
    p.ball(0,.231,.235,.033,.033,.014,iron)
    for(const k of [-1,1])p.cyl(0,.228+k*.081,.226,.008,.008,.008,brass,6,0,Math.PI/2)
  }
  revolve(f,casting,[[.444,.188],[.462,.199],[.475,.211],[.494,.211],[.51,.187],
    [.566,.167],[.598,.167],[.617,.196],[.637,.196],[.651,.18],[.681,.173],
    [1.033,.149],[1.056,.156],[1.064,.18],[1.088,.18],[1.101,.155],
    [1.147,.132],[1.219,.103],[1.235,.119],[1.251,.119],[1.262,.098],[1.551,.091],
    [1.568,.103],[1.591,.103],[1.603,.091],[6.372,.061]],
    {steps:48,creases:[4,7,10,11,14,17,20,24],radius:(r,a,y)=>
      y>=.681&&y<=1.033?r-.006*(1+Math.cos(12*a)):r})
}

// Only the two legible boards are lettered. Spacing, pointed ends,
// clamp bolts and the profiles seen edge-on are inferred.
function directions(f){
  for(const [bearing,label,length] of [[0,'LONDON',1.074],[Math.PI,'WITNEY   FARINGDON',1.472]]){
    const p=placed(f,0,0,bearing,4.486)
    const x=.082+length/2
    p.box(x,0,0,length,.158,.035,iron)
    p.box(.082+length,0,0,.11,.11,.033,iron,0,Math.PI/4)
    for(const k of [-1,1]){
      p.box(x,k*.077,0,length,.011,.049,rim)
      p.sign(label,x,0,k*.019,length-.066,.12,'#303431','#efdfb3',k<0?Math.PI:0,{font:'roman'})
      p.cyl(.124,k*.048,k*.022,.009,.009,.011,brass,6,0,Math.PI/2)
    }
  }
  for(const y of [2.156,3.092,4.391,4.58,5.773,6.214]){
    const r=y<4.6?.106:.089
    revolve(f,edge,[[y-.043,r*.76],[y-.021,r],[y+.011,r],[y+.027,r*.82],[y+.042,r*.82]],
      {steps:20,creases:[1,2]})
  }
}

function lantern(f){
  revolve(f,casting,[[6.299,.062],[6.337,.116],[6.356,.12],[6.366,.094],[6.408,.105],
    [6.488,.163],[6.509,.211],[6.535,.21],[6.552,.074],[6.564,.026]],{steps:32,creases:[3,6,7]})
  for(const k of [-1,1]){
    const arm=[[.069,6.351],[.11,6.43],[.22,6.537],[.288,6.62],[.314,6.72],
      [.322,6.846],[.324,7.244],[.36,7.296],[.401,7.334]]
    sweep(f,casting,arm.map(([x,y])=>[k*x,y,0]),
      [[-.015,-.012],[.015,-.012],[.015,.012],[-.015,.012]],
      {up:[0,0,1],closed:true,caps:true,range:380})
    for(const [x,y] of [[.31,6.713],[.324,7.176]]){
      f.cyl(k*x,y,0,.036,.036,.042,rim,12)
      f.ball(k*x,y,0,.026,.044,.026,iron)
    }
  }
  f.ball(0,6.852,0,.166,.181,.166,{gas:'#ede5cd',burner:2})
  f.ball(0,6.669,0,.019,.026,.019,brass)
  f.cyl(0,7.151,0,.094,.082,.292,iron,16)
  revolve(f,casting,[[6.969,.084],[6.981,.115],[7.004,.115],[7.016,.094],
    [7.229,.097],[7.247,.344],[7.276,.431],[7.314,.442],[7.337,.419],[7.357,.385]],
    {steps:48,creases:[2,4,6,7]})
  revolve(f,reliefColour('#c3baa1','paint'),[[7.347,.407],[7.393,.372],[7.464,.267],
    [7.555,.189],[7.74,.132],[7.993,.12],[8.037,.147]],{steps:40})
  for(let i=0;i<24;i++){
    const p=placed(f,0,0,i*tau/24,0)
    p.ball(0,7.361,.408,.032,.042,.027,rim)
    p.ball(0,7.406,.402,.014,.018,.014,iron)
  }
  revolve(f,casting,[[7.962,.129],[7.986,.158],[8.014,.158],[8.038,.147],
    [8.054,.183],[8.081,.183],[8.109,.133],[8.146,.036],[8.191,.018],
    [8.217,.032],[8.243,.027],[8.362,.002]],{steps:24,creases:[1,2,4,5,7]})
}

export function carfaxLamp(){
  const s=site(0,0,refuge.east,refuge.south,-.316)
  s.obstacle(0,0,.497,.497)
  const f=retain(placed(s,0,0,0,refuge.rise),'carfax-arc',380)
  plinth(f)
  directions(f)
  lantern(f)
}
