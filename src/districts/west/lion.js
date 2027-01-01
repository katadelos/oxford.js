import {site} from '../../core/site.js'
import {lionWheel,streamLevel} from '../../survey/backStream.js'
import {raceWalls,breweryBridge} from '../../water/backStream.js'
import {placed,retain} from '../../core/placement.js'
import {face,run,groundLevel,iron,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {building} from '../../architecture/building.js'
import {industrialFlue} from '../../architecture/industrial.js'
import {serviceYard} from './lionYard.js'
import {gates} from './lionGates.js'
import {drayYard} from './lionWorks.js'
import {lionStreet} from './lionStreet.js'

// Woolley, Oxoniensia 75 (2010), pl.7, Drinkwater drawing CEDBP 25
// (NS) dated 3 April 1901. The 50:431 plinth-to-height ratio gives
// 3.62 m at the estimated 31.2 m height. The retained base is visible
// on the Earth plan centred at -165,390. Iron straps follow the photo.
function chimney(){
  const s=site(0,0,-197,414.5),buff=material('brick','#c29d68'),red=material('brick','#90412e')
  const width=3.62,h=31.2
  const b=building(face(s,0,width/2),{id:'lion-brewery/chimney',period:1907,width,depth:width,eaves:h,wall:buff,
    source:'Woolley pl.7, Drinkwater CEDBP 25 (NS) and photograph, Earth L20 plan.',
    inferred:'Height from plate proportions, corner bonding and strap spacing, ironwork date uncertain.'})
  const front=b.elevation('front',face(s,0,width/2))
  front.part('shaft',{x:0,y:19.09,width:3.23,height:22.42,kind:'shaft'})
  front.part('panel',{x:0,y:5.657,width:1.938,height:2.8,kind:'panel'})
  s.block(0,0,width,width)
  s.box(0,1.422,0,width,5.24,width,buff)
  s.box(0,5.784,0,3.347,3.532,3.347,buff)
  for(const [y,w,d] of [[3.97,3.726,.183],[7.466,3.536,.164],[7.617,3.723,.155],[7.776,3.96,.177],[7.95,3.786,.176]])
    s.box(0,y,0,w,d,w,buff)
  for(let i=0;i<4;i++){
    const f=retain(face(s,0,0,i*pi/2),'chimney-panel')
    f.box(1.583,5.735,1.583,.234,3.416,.234,red)
    // Concave quadrants, not chamfered corners. Run the moulding
    // from the end of the horizontal course down to the jamb.
    for(const k of sides){
      f.box(0,5.712+1.264*k,1.688,.983,.15,.122,red)
      f.box(k*.892,5.712,1.688,.149,1.739,.122,red)
      for(const t of sides){
        const edge=a=>[k*(.892-.412*Math.cos(a)),5.712+t*(1.264-.412*Math.sin(a)),1.69]
        for(let j=0;j<4;j++)f.beam(...edge(j*pi/8),...edge((j+1)*pi/8),.156,red)
      }
    }
    f.gable(1.234,8.023,1.234,1.063,.388,.748,red,pi/4)
  }
  // Octagon A–B, with a flat (not a corner) over each panel.
  const radius=y=>1.682-(y-8)*.028,shaft=retain(face(s,0,0,pi/8),'chimney-hoops')
  shaft.cyl(0,19,0,radius(30),radius(8),22,buff,8)
  for(let i=0;i<8;i++){
    const f=face(shaft,0,0,i*pi/4)
    f.beam(0,8,radius(8)-.042,0,30,radius(30)-.042,.153,red)
  }
  for(const y of [11.19,14.72,18.27,21.8,25.24,27.88,29.42]){
    shaft.cyl(0,y,0,radius(y)+.073,radius(y)+.073,.098,iron,8)
    shaft.box(0,y,radius(y)+.063,.203,.126,.149,iron)
  }
  shaft.cyl(0,30.241,0,1.286,1.048,.521,buff,8)
  shaft.cyl(0,30.563,0,1.338,1.338,.142,iron,8)
  shaft.cyl(0,30.888,0,.995,1.068,.533,buff,8)
  industrialFlue(shaft,h,.736,8)
}

function backStream(s){
  raceWalls(s,17)
  breweryBridge(s)
  // POX0081074: open parcels 73a/b south of the service ranges,
  // bounded on the east by the race. The later deep warehouse here
  // would close the F.B. Use a light, inferred timber boundary either
  // side of the landing. Carry the rails down the fall to the meadow.
  for(const [a,z,A,Z] of [[-125.07,427.42,-123.3,440.3],[-122,444.6,-126.31,445.82],
    [-126.31,445.82,-115.81,459.03],
    [-115.81,459.03,-108.48,470.45],[-108.48,470.45,-93.52,499.41],
    [-108.48,470.45,-207.26,484.72]]){
    const f=run(a,z,A,Z),wood=retain(f,'back-stream-rails')
    const n=Math.ceil(f.w/2.61),step=f.w/n
    f.footprint(0,0,f.w,.145)
    f.obstacle(0,0,f.w,.145)
    for(let j=0;j<=n;j++){
      const x=j*step-f.w/2,y=groundLevel(f,x,0)
      wood.box(x,y+.5,0,.141,1.32,.145,'#695545')
      if(j)for(const v of [.44,1.01])
        wood.beam(x-step,groundLevel(f,x-step,0)+v,.06,x,y+v,.06,.102,'#887363')
    }
  }
}

// Woolley pl.8. The wheel sits in the west channel hard against the
// wheel house. The masonry nose separates its tailrace from the bypass.
// Diameter and exact station inferred. Keep the 24 boards of the model.
function wheel(){
  const {x,z,y,yaw}=lionWheel,base=site(0,0,x,z,-yaw)
  const s=placed(base,0,0,0,streamLevel(z)-base.datum),bearing=retain(s,'lion-wheel')
  const depth=1.67,axis=y-s.datum
  const stone=material('rubble','#8e8168'),red='#8e3931'
  const b=building(face(s,0,depth/2),{id:'lion-brewery/wheel',period:1907,width:4.12,depth,eaves:3.82,
    wall:material('wood','#685441'),source:'Woolley, Oxoniensia 75, pl.8.',inferred:'Position along the race, diameter and spacing of floats and form of bearings.'})
  b.elevation('front',face(s,0,depth/2)).part('wheel',{x:0,y:axis,width:3.924,height:3.924,kind:'wheel'})
  s.box(-.353,.448,.946,6.964,1.724,.384,stone)
  s.box(-.353,1.372,.946,7.063,.125,.438,'#ae9975')
  s.box(0,.418,-1.457,5.733,2.034,1.492,stone)
  for(const z of [-.941,.947]){
    s.box(0,axis-.123,z,1.127,.209,.444,'#69513b')
    s.cyl(0,axis,z,.218,.218,.417,red,12,0,pi/2)
    for(const k of sides)bearing.box(k*.292,axis-.015,z,.066,.284,.288,iron)
  }
  s.cyl(0,axis,-.766,.128,.128,3.999,red,12,0,pi/2)
  for(const k of sides)bearing.cyl(0,axis,k*.565,.194,.194,.24,red,10,0,pi/2)
}

// The paving follows the same cobbled court boundaries as the
// ground and wheel surfaces in survey/breweryCourts.js.
function gutters(){
  for(const [x,z,X,Z] of [[-156.47,365.43,-156.89,400.6],[-177.88,401.11,-157.48,401.27],
    [-185.966,366.23,-185.277,405.35],[-195.27,365,-194.53,405.07]]){
    const s=run(x,z,X,Z),f=retain(s,'yard-drains')
    const n=Math.ceil(s.w/.82),w=s.w/n
    for(let i=0;i<n;i++){
      const u=(i+.5-n/2)*w,h=groundLevel(s,u,0)
      const slope=Math.atan2(groundLevel(s,u+w/2,0)-groundLevel(s,u-w/2,0),w)
      const grate=i===Math.round(n*.13)||i===Math.round(n*.86)
      f.box(u,h+.017,0,w,.045,.424,grate?'#342e29':'#847666',0,slope)
      for(const k of sides){
        f.box(u,h+.026,k*.178,w-.006,.062,.099,'#aa967b',0,slope)
        f.box(u,h+.047,k*.116,w-.006,.014,.029,grate?iron:'#918471',0,slope)
      }
      if(!grate)continue
      for(let j=-6;j<=6;j++){
        const v=u+j*w/13
        f.box(v,groundLevel(s,v,0)+.051,0,.028,.019,.226,iron)
      }
      for(const k of sides)f.box(u+k*(w/2-.016),groundLevel(s,u+k*w/2,0)+.051,0,.031,.018,.226,iron)
    }
  }
}

export function lion(s){
  backStream(s)
  wheel()
  gates()
  drayYard()
  serviceYard()
  chimney()
  lionStreet()
  gutters()
}
