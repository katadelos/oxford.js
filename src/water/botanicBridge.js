import {Color} from 'three'
import {site} from '../core/site.js'
import {placed} from '../core/placement.js'
import {stoneBridge} from '../architecture/stoneBridge.js'
import {stoneBalustrade} from '../architecture/balustrade.js'
import {balustrade} from '../architecture/circulation/stairs.js'
import {material} from '../architecture/materials.js'
import {mouldings} from '../architecture/nearby.js'
import {profile,runMoulding} from '../architecture/geometry/moulding.js'
import {revolve} from '../architecture/geometry/surfaces.js'
import {collar} from '../architecture/craft/wrought.js'
import {face,sides as both,pi} from '../architecture/range.js'
import {recordFlag} from '../survey/streetProfile.js'
import {world,angle} from '../survey/southRoads.js'
import {botanicRoads,bridge,bridgeBearing,bridgeLength,deck,parapet} from '../survey/botanicSurvey.js'

const stone=material('weatheredAshlar','#bda889'),cap=material('ashlar','#d4c29f')
const dress=['#c9b897','#d1bd98','#bca987','#c4ae8c']
const foot=material('ashlar','#998768'),iron='#383937'
const paving=['#bbaa90','#c3b499','#bbaa8e','#b5a789'].map(c=>new Color(c))

// c.1901. Jaine, Oxoniensia 36, p.63, gives the five eyes over each
// branch and single island arch. POX0560741 (1904) shows the downstream
// silhouette. Spans and spring levels inferred from the channels and deck.
const eyes=[[4.4,2.04],[11.12,3.04],[20.33,3.735],[29.57,3.04],[36.27,2.04]]
const piers=eyes.slice(1).map(([x,r],i)=>(eyes[i][0]+eyes[i][1]+x-r)/2)
const left=[0,...piers,39.58,47.55,55.55],centre=[59.39,66.64,73.89]
const right=[77.73,87.19,...left.slice(0,-2).reverse().map(x=>bridgeLength-x)]
const joints=[...left,...centre,...right]

// The photographs show globe lights on the parapet dies. Keep the full
// footway clear, including the splayed entrances to the two refuges.
function globe(f){
  const colour=new Color(iron)
  revolve(f,colour,[[0,.162],[.061,.162],[.088,.115],[.37,.094],[.484,.062],
    [1.84,.042],[1.91,.062],[1.991,.071],[2.064,.159]],{steps:10,caps:true,range:250})
  for(const [y,r] of [[.421,.095],[1.873,.073],[2.032,.15]])collar(f,{y,r,colour:iron})
  f.ball(0,2.299,0,.261,.288,.261,{gas:'#f5e0af'})
  revolve(f,colour,[[2.53,.166],[2.562,.166],[2.61,.051],[2.704,.014]],{steps:10,caps:true,range:250})
}

// POX0070129 (1900–10), POX0064213 (c.1902) and POX0076801. Banded
// engaged shafts rise from rectangular cutwaters to the parapet posts.
function pier(f,h,water){
  const bottom=water+1.19,top=h-.365
  f.box(0,water-.65,.19,1.405,3.42,1.33,foot)
  f.box(0,water+.972,.21,1.49,.337,1.385,stone)
  f.box(0,water+1.164,.21,1.534,.102,1.445,cap)
  f.box(0,(top+bottom)/2,.114,.888,top-bottom,.325,stone)
  revolve(f,new Color('#b39d7b'),[[bottom,.454],[bottom+.083,.454],[bottom+.105,.385],
    [bottom+.181,.344],[top-.21,.298],[top-.164,.339],[top-.107,.342],[top-.04,.414]],
    {z:.24,steps:12,range:250})
  for(let j=0;j<3;j++)f.box(0,bottom+(top-bottom)*(j+.5)/3,.295,.885,.338,.831,stone)
  f.box(0,top-.027,.229,.942,.18,1.016,cap)
  f.box(0,h-.187,.219,1.054,.164,1.128,stone)
}

// Oxford History, Magdalen Bridge inscription and context photograph.
// The plaque occupies the spandrel immediately beside a banded shaft.
// Its exact position along the garden approach is estimated.
function tablet(f,y){
  f.box(0,y,0,.889,.664,.066,foot)
  const inscription=[
    'THE FOUNDATION STONE OF THE OLD PART',
    'OF THIS BRIDGE WAS LAID MARCH 26, 1773.',
    'ARCHITECT, JOHN GWYNN.',
    'BUILDER, JOHN RANDALL',
    'THE BRIDGE WAS WIDENED 20 FEET ON THE',
    'SOUTH-WEST SIDE AND BOTH PARAPETS WERE REBUILT',
    'BY THE OXFORD LOCAL BOARD 1882-3',
    'CHAIRMAN, REV. J. R. MAGRATH, D.D.',
    'PROVOST OF QUEENS COLLEGE.',
    'ENGINEER, W. H WHITE M.INST.C.E.',
    'CONTRACTOR, GEORGE MOSS, LIVERPOOL'
  ]
  f.sign(inscription.join('\n'),0,y,.035,.847,.623,'#d9cdb3','#635644')
}

function structure(f,level){
  const water=-9.14-f.height,base=water-2
  function span(a,b,openings){
    const x=(a+b)/2,width=2*(parapet(x)-.145)
    const arches=openings.map(([u,r])=>({x:u-x,span:2*r,spring:water+.42,
      rise:Math.min(r,3.55),stones:r>5?33:r>3?25:17}))
    stoneBridge(face(f,x,0),{length:b-a,width,base,bed:t=>level(t+x)-.18,
      wall:stone,dress,ringWidth:.406,arches})
    for(const d of both){
      const outer=(u,z=0)=>face(f,u,d*(width/2+z),d>0?0:pi)
      for(const [u,r] of openings){
        const h=water+.42+Math.min(r,3.55)
        const g=outer(u,.106)
        g.box(0,h+.224,0,.449,.488,.222,cap)
        g.box(0,h+.47,0,.534,.075,.274,stone)
      }
      for(const u of piers){
        const station=a===0?u:bridgeLength-u
        if(station>a&&station<b)pier(outer(station),level(station),water)
      }
    }
  }
  span(0,centre[0],eyes)
  span(centre[0],centre.at(-1),[[66.64,5.864]])
  span(centre.at(-1),bridgeLength,eyes.map(([x,r])=>[bridgeLength-x,r]).reverse())
  tablet(face(f,piers[0]+.924,7.095),level(piers[0])-.908)
  // The two changes of barrel width sit inside solid masonry. Close
  // the four triangular haunches up to the underside of the flags.
  const draw=mouldings(f,640),paint=new Color(stone.tint)
  for(const [a,b] of [[55.55,59.39],[77.73,73.89]])for(const d of both){
    const z=d*(parapet(a)-.145),v=d*(parapet(b)-.145)
    const A=[a,level(a)-.18,z],B=[b,level(b)-.18,v]
    draw(paint,[a,base,z],[b,base,v],B,A)
    draw(paint,A,B,[b,B[1],z])
  }
}

// Raised walks take their height from bridgeHeight. Clip each measured
// strip to the actual projecting post caps and the narrowest end of each
// diagonal slab, without indexing the riverbed as pavement.
function register(from,to,z,half){
  const a=Math.max(0,from),b=Math.min(bridgeLength,to)
  const d=Math.sign(z),width=Math.abs(z)-half-5.145
  recordFlag?.(...world(...bridge((a+b)/2,d*(5.145+width/2))),-angle-bridgeBearing,b-a,width,d,botanicRoads[1][0],true)
}

function parapets(f,d,level){
  const bed=x=>level(x)+.124
  for(const stations of [left,centre,right]){
    stoneBalustrade(f,{stations,z:d*parapet(stations[0]),bed,stone,cap,spacing:.385,edge:register})
  }
  for(const [a,b] of [[55.55,59.39],[73.89,77.73]]){
    const z=d*parapet(a),v=d*parapet(b),w=Math.hypot(b-a,v-z)
    const q=face(f,a,z,Math.atan2(z-v,b-a))
    const path=[0,.5,1].map(t=>[w*t,bed(a+t*(b-a))+.166,0])
    balustrade(q,{path,colour:stone,height:.834,spacing:.385})
    for(let x=a+.445;x<b-.445;){
      const next=Math.min(b-.445,x+.36)
      register(x,next,d*Math.min(parapet(x),parapet(next)),.305)
      x=next
    }
    const slope=Math.atan2(bed(b)-bed(a),w),y=(bed(a)+bed(b))/2
    q.box(w/2,y+.055,0,w,.312,.485,stone,0,slope)
    q.box(w/2,y+1.059,0,w,.106,.47,cap,0,slope)
    q.obstacle(w/2,0,w,.5)
  }
  const path=joints.map(x=>[x,level(x),d*parapet(x)])
  if(d<0)path.reverse()
  runMoulding(f,{path,colour:'#c9b591',section:profile(-.378,-.42)
    .projection(.688).fillet(.071).cavetto(.063,.079).fillet(.035)
    .projection(.074).fillet(.102).weather(.094,.062).fillet(.086).points})
  for(const x of [piers[1],47.55,87.19,bridgeLength-piers[1]]){
    globe(placed(f,x,d*parapet(x),0,bed(x)+1.226))
  }
}

// POX0066451: the horse tram rails and raised walks. Cut the flags
// to the actual refuge lines so neither edge steps out over the river.
function carriageway(f,level){
  const draw=mouldings(f,640),bed=new Color('#968673')
  for(let i=1;i<joints.length;i++){
    const a=joints[i-1],b=joints[i],count=Math.ceil((b-a)/.997),length=(b-a)/count
    for(let j=0;j<count;j++){
      const u=a+j*length,v=u+length,x=(u+v)/2
      const slope=Math.atan2(level(v)-level(u),length),h=(level(u)+level(v))/2
      f.box(x,h-.186,0,length+.003,.372,10.2,'#99866d',0,slope)
      for(const d of both){
        f.box(x,h+.014,d*.61,length+.003,.028,.104,'#443b33',0,slope)
        f.box(x,h+.031,d*.63,length+.003,.009,.037,{ornament:'#aaa9a1'},0,slope)
        f.box(x,h+.044,d*5.04,length-.006,.172,.207,cap,0,slope)
        const pt=(s,t,y)=>[s,level(s)+y,d*(5.125+t*(parapet(s)-5.125))]
        draw(bed,pt(u,0,.109),pt(u,1,.109),pt(v,1,.109),pt(v,0,.109))
        draw(bed,pt(u,0,.109),pt(v,0,.109),pt(v,0,-.216),pt(u,0,-.216))
        const rows=Math.ceil((parapet(x)-5.125)/1.21)
        for(let k=0;k<rows;k++){
          const l=k/rows+.003,r=(k+1)/rows-.003
          draw(paving[(j+k)%4],pt(u+.006,l,.124),pt(u+.006,r,.124),pt(v-.006,r,.124),pt(v-.006,l,.124))
        }
      }
    }
  }
  for(const d of both)parapets(f,d,level)
}

function boatHouse(){
  // Small roof against the wall on the OS, with a timber landing and
  // representative open skiffs. The present hire kiosks postdate the scene.
  const f=site(0,0,1110.92,366.84,.662)
  f.box(0,.412,0,7.692,4.156,3.03,'#806348')
  f.block(0,0,7.692,3.03)
  f.gable(0,2.486,0,7.692,1.229,3.03,'#73543b')
  for(const d of both){
    f.box(0,3.11,d*.844,8.02,.127,2.142,'#555452',0,0,d*.684)
    f.box(d*2.03,1.175,-1.542,2.843,2.45,.11,'#3b3024')
    for(let i=0;i<13;i++)f.box(d*(.716+i*.214),1.12,-1.609,.189,2.319,.047,'#80634b')
  }
  const dock=site(0,0,1120.69,369.76,.494)
  const water=-9.14-dock.height
  for(let i=0;i<48;i++)dock.box(0,water+.476,i*.253-6,2.378,.123,.239,'#937753')
  for(const d of both)for(const v of [-6,-2,2,6])dock.cyl(1.14*d,water+.089,v,.09,.102,1.784,'#514232',7)
  for(const z of [-3.38,3.74]){
    const q=placed(dock,2.16,z,0,water)
    for(let i=0;i<20;i++){
      const v=(i-9.5)*.278,w=.716*(1-(v/2.872)**2)
      q.box(0,.044,v,w*2,.107,.282,'#86552c')
      for(const d of both)q.box(d*w,.172,v,.061,.29,.308,'#633c21',-d*v*.168)
    }
    for(const v of [-1.35,-.13,1.22])q.box(0,.268,v,1.27-.16*v*v,.068,.244,'#be9153')
  }
}
export function magdalenBridge(){
  const f=site(0,0,...bridge(0,0),bridgeBearing)
  const level=x=>deck(x)-f.height
  structure(f,level)
  carriageway(f,level)
  boatHouse()
}
