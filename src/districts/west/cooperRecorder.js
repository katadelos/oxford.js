// 1907. A card recorder here is conjecture. The Rochester system,
// Scientific American, 24 Dec 1898, and D. M. Cooper's US 528223 (1894),
// figs. 1–3, supply the opposed racks, weekly card, ribbon, hammer and
// lift. Case, inspection glass, wheel train, hand and size are inferred.
import {placed,retain} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {carving} from '../../architecture/ornament/relief.js'
import {inscription} from '../../architecture/ornament/sculpture.js'
import {repeatRelief} from '../../architecture/nearby.js'
import {samples} from '../../architecture/geometry/surfaces.js'

const {PI,sin,cos}=Math,half=PI/2,both=[-1,1]
const mahogany=material('wood','#683722'),moulding=material('wood','#875330')
const ebony=material('wood','#3f251b'),brass=material('brass','#d39c4b')
const iron=material('iron','#323633'),steel=material('iron','#a29d88')
const paper='#f3e0b4',ink='#24251f',range=48

function screw(g,x,y,z){
  g.cyl(x,y,z,.0045,.0045,.002,brass,10,0,half)
  g.box(x,y,z+.001,.007,.001,.0008,ink,0,.63)
}

// Twelve rows, three files. Each successive pocket stands forward
// of the preceding one so the whole card can slide out past its lip.
// Keep the upper inner pair clear for the card in the worker's hand.
function cardRacks(f){
  const digits=Array.from({length:10},()=>[])
  for(const k of both){
    const rack=placed(f,k*.395,0,0,0)
    // The moving card rises to 1.586 m before coming forward over
    // the dividers. Leave the back plain through its full travel.
    for(const y of [.852,1.677]){
      rack.box(0,y,.028,.327,.033,.056,ebony)
      rack.box(0,y,.096,.353,.023,.098,moulding)
    }
    rack.box(0,1.2645,.064,.339,.825,.022,mahogany)
    rack.box(0,1.656,.093,.339,.063,.058,mahogany)
    rack.box(0,1.656,.124,.117,.041,.005,brass)
    inscription(rack,{text:k>0?'OUT':'IN',height:.022,y:1.645,z:.127,colour:ink,range})
    for(const side of both)screw(rack,side*.05,1.655,.127)
    for(let j=-1.5;j<=1.5;j++){
      rack.box(j*.105,1.153,.106,.016,.578,.067,ebony)
      rack.box(j*.105,1.153,.14,.017,.578,.005,moulding)
    }
    for(let i=0;i<12;i++){
      const y=1.421-i*.042
      for(let col=-1;col<=1;col++){
        const x=col*.105,z=.094+i*.0035,n=13+i+12*col*k
        const active=n===1
        // Folded metal lip and the short return that stops the card.
        rack.box(x,y-.0475,z+.002,.091,.095,.0016,iron)
        rack.box(x,y-.095,z-.003,.091,.001,.012,iron)
        rack.box(x,y-.002,z+.002,.092,.004,.0038,brass)
        if(active||((n%5===0)===(k>0))){
          const card=active?z-.007:z
          rack.box(x,y-.025,card,.085,.14,.001,paper)
          for(const h of [.013,.029,.036])
            rack.box(x,y+h,card+.00066,.078,.0008,.0003,h>.03?'#984e3b':'#616973')
          for(const b of [-.022,-.009,.016,.03])
            rack.box(x+b,y+.021,card+.00066,.0007,.016,.0003,'#697381')
          if(!active)rack.box(x+.004,y+.02,card+.0009,.014,.004,.0004,'#4f516e')
        }
        // Number the pockets, not the people.
        const strip=x+.0525
        rack.box(strip,y+.014,.143,.016,.012,.0018,brass)
        for(const j of both)digits[j<0?Math.floor(n/10):n%10].push({
          x:k*.395+strip+j*.0035,y:y+.0105,z:.1441})
      }
    }
  }
  digits.forEach((at,i)=>repeatRelief(f,at,g=>
    inscription(g,{text:String(i),height:.007,range,colour:ink})))
}

// Through-cut spokes under a narrow rim. Carry the brass wheel up
// to its steel pivot, leaving the dark wooden back visible between.
function wheel(f,x,y,n,phase){
  const r=n*.00175,step=2*PI/n
  const gear=carving(f,{x,y,z:.081,colour:brass,range})
  const path=samples(n*4,(_,i)=>{
    const a=phase+step*(i/4-.375),b=r+(i%4===0||i%4===3?-.0021:.0019)
    return [b*cos(a),b*sin(a)]
  },true)
  const bore=samples(n,t=>[(r-.009)*cos(2*PI*t),-(r-.009)*sin(2*PI*t)],true)
  gear.contour([0,.008].map(z=>({path,holes:[bore],z})))
  for(let j=0;j<3;j++)f.box(x,y,.085,2*r-.014,.006,.006,brass,0,phase+j*PI/3)
  f.cyl(x,y,.072,.008,.008,.054,steel,14,0,half)
  f.cyl(x,y,.092,.013,.013,.009,brass,18,0,half)
  screw(f,x,y,.1)
}

function movement(f){
  const g=placed(f,0,0,0,1.559)
  g.box(0,0,.048,.337,.55,.022,ebony)
  for(const k of both){
    g.box(k*.177,0,.078,.031,.561,.091,mahogany)
    g.box(k*.149,0,.11,.031,.546,.029,moulding)
    g.box(k*.133,0,.114,.008,.462,.009,brass)
    g.box(0,k*.25,.096,.302,.055,.058,mahogany)
    g.box(0,k*.221,.114,.264,.009,.009,brass)
    // Hinged glass inspection door, winding aperture and key escutcheon.
    g.cyl(-.179,k*.175,.119,.008,.008,.061,brass,10)
    g.box(-.163,k*.175,.125,.034,.032,.004,brass)
    screw(g,-.154,k*.175,.128)
  }
  g.cyl(.15,0,.127,.011,.011,.007,brass,16,0,half)
  g.cyl(.15,.003,.131,.004,.004,.002,ink,10,0,half)
  g.box(.15,-.004,.131,.004,.01,.002,ink)
  // Spring barrel drives the upper wheel. Two smaller wheels on
  // the same pitch touch the great wheel along 3:4 diagonals.
  g.cyl(-.054,.134,.069,.066,.066,.025,brass,28,0,half)
  g.cyl(-.054,.134,.083,.058,.058,.007,iron,28,0,half)
  g.cyl(-.054,.134,.09,.012,.012,.012,brass,16,0,half)
  g.box(-.054,.134,.103,.009,.009,.024,steel)
  const a=Math.atan2(4,3)
  wheel(g,-.037,0,48,a)
  for(const k of both)wheel(g,.0386,k*.1008,24,k*a+PI/24)
  g.cyl(.059,-.203,.073,.006,.006,.192,steel,10)
  for(const h of [-.147,-.211])g.cyl(.059,h,.073,.011,.011,.014,brass,14)
  clearPane(placed(g,0,.246,0,0),0,0,.268,.447)
  for(const [h,w,d] of [[.29,.391,.115],[.306,.422,.133],[.32,.401,.121]])
    g.box(0,h,d/2,w,.016,d,h===.306?moulding:mahogany)
}

function printer(f){
  const g=placed(f,0,0,0,1.22)
  // Stand the backboard clear of the handrail and bed it on two cleats.
  for(const y of [-.272,.048])g.box(0,y,.025,.365,.054,.052,ebony)
  g.box(0,-.091,.061,.376,.434,.028,mahogany)
  g.box(0,-.192,.139,.37,.218,.138,mahogany)
  for(const [y,w,d,c] of [[-.313,.418,.179,ebony],[-.297,.404,.168,moulding],[-.09,.389,.166,ebony]])
    g.box(0,y,.048+d/2,w,.018,d,c)
  for(const k of both){
    g.box(k*.168,-.185,.208,.018,.187,.015,moulding)
    g.box(0,-.189+k*.082,.208,.318,.013,.015,moulding)
    for(const j of both)screw(g,k*.168,-.189+j*.077,.216)
    g.box(k*.13,-.04,.139,.091,.086,.124,iron)
  }
  g.cyl(0,-.19,.212,.024,.024,.009,brass,24,0,half)
  g.cyl(0,-.184,.217,.006,.006,.004,ink,10,0,half)
  g.box(0,-.194,.217,.009,.018,.004,ink)
  // Card centre is 190 mm from the masonry. The two lips fold away
  // at the 95 by 11 mm throat. The stop is 75 mm below the mouth.
  g.box(0,-.077,.19,.109,.004,.034,steel)
  for(const k of both){
    g.box(k*.052,-.038,.19,.009,.076,.036,brass)
    g.box(0,-.009,.19+k*.009,.096,.018,.007,brass)
    g.box(0,-.003,.19+k*.014,.118,.005,.012,brass,0,0,-k*.37)
    g.cyl(k*.077,-.042,.166,.018,.018,.06,ebony,18)
    for(const y of [-.073,-.011])g.cyl(k*.077,y,.166,.022,.022,.003,brass,18)
    g.cyl(k*.015,-.041,.146,.033,.033,.027,steel,26,half)
    g.box(k*.106,-.041,.212,.043,.076,.012,iron)
  }
  g.cyl(0,-.041,.146,.006,.006,.186,iron,12,half)
  for(const k of both)g.box(0,-.041+k*.006,.183,.157,.012,.001,k<0?'#844236':'#262638')
  g.box(0,-.044,.204,.036,.03,.009,steel)
  g.box(0,-.064,.205,.011,.038,.008,iron)
  clearPane(placed(g,0,.346,0,0),0,-.041,.17,.076)
  // Brass palm button on the short printing lever. The upper face is
  // 409 mm ahead of the worker at 1.178 m above the passage flags.
  g.cyl(-.147,-.088,.203,.026,.026,.041,brass,16,0,half)
  g.beam(-.147,-.088,.221,-.147,-.061,.241,.017,iron)
  g.cyl(-.147,-.052,.241,.022,.018,.018,brass,24)
  g.cyl(-.147,-.044,.241,.021,.022,.004,brass,24)
  g.cyl(.147,-.062,.206,.024,.024,.019,brass,18,0,half)
  g.cyl(.147,-.062,.222,.013,.013,.023,ebony,14,0,half)
}

export function timeRecorder(ground){
  // Machine x runs back from the street, z into the passage. The
  // action in cooperPose.js faces the reverse way from 650 mm out.
  cardRecorder(placed(ground,-1.84,-6.12,half,0))
}

export function cardRecorder(frame){
  const f=retain(frame,'card-recorder')
  cardRacks(f)
  printer(f)
  movement(f)
}
