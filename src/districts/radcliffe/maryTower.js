import {maryStone as tone} from './maryStone.js'
import {towerSteps as steps} from '../../survey/maryDeck.js'
import {Color} from 'three'
import {historicDoor} from '../../architecture/craft/historicDoor.js'
import {stairs} from '../../architecture/circulation/stairs.js'
import {building} from '../../architecture/building.js'
import {face} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {compoundPier} from '../../architecture/masonry/compoundPier.js'
import {glassFaces} from '../../architecture/masonry/deepOpening.js'
import {diamondQuarries} from '../../architecture/craft/leaded.js'
import {mouldings,repeatRelief} from '../../architecture/nearby.js'
import {stoneTrace,insetContour} from '../../architecture/stoneTrace.js'
import {section,archPath} from '../../architecture/profiles.js'
import {course} from '../../architecture/geometry/moulding.js'
import {revolve} from '../../architecture/geometry/surfaces.js'
import {spire} from '../../architecture/roofs/crowns.js'
import {carving} from '../../architecture/ornament/relief.js'
import {inscription} from '../../architecture/ornament/sculpture.js'
import {statue} from '../../activity/people/statue.js'

const {sin,cos,PI}=Math,sides=[-1,1]
const wall=material('weatheredAshlar',tone.tower),stone=new Color(tone.wall),pale=new Color(tone.edge)
const weather=new Color(tone.drip),shade=new Color('#746450'),dark=new Color('#292622'),glass=new Color('#34444a')
const lip=[[-.02,0],[.06,0],[.06,.048],[.117,.083],[.117,.14],[-.02,.198]]
const lancet=(x,b,r,s,h)=>[[x-r,b],...archPath(x,s,r,h,true,7),[x+r,b]]
const diamond=(x,y,w,h)=>[[x-w,y],[x,y+h],[x+w,y],[x,y-h]]
const ring=(x,y,r,n=20)=>Array.from({length:n},(_,i)=>[x+r*cos(2*PI*i/n),y+r*sin(2*PI*i/n)])
const oct={steps:8,start:PI/8,faceted:true,range:1600}
function order(f,path,profile,c=pale){
  const draw=mouldings(f,640)
  section(path,profile,(...p)=>draw(c,...p))
}

// The north lights rise in two pairs to three roundels. At the belfry
// three pierced heads and the lozenges above share a single outer order.
function opening(f,north){
  const [b,r,s,h]=north?[4.16,1.7,7.8,2.72]:[14.64,1.44,21.4,2.38]
  const lights=north?4:3,top=s+h
  f.opening({id:north?'stair-window':'belfry',kind:'tracery',x:0,y:(b+top)/2,
    width:r*2,height:top-b,lights,rise:h,bars:0},o=>{
    const t=stoneTrace(mouldings(f,900)),head=lancet(0,b,r,s,h),cuts=[]
    const pane=north&&stoneTrace(glassFaces(f,450))
    for(let i=0;i<lights;i++){
      const x=(2*i+1-lights)*r/lights,w=r/lights-.085
      const p=lancet(x,b+.053,w,s,north?.94:.99)
      cuts.push(p)
      if(!north){
        t.plane(weather,o.depth,[[x-w,b],[x+w,b],[x+w,18.46],[x-w,18.46]])
        for(let j=0;j<16;j++)f.box(x,18.53+j*.176,-.038,w*2,.073,.151,'#958672',0,0,.34)
        order(f,[[x-w,s-.08],[x,s+.39],[x+w,s-.08]],[[-.04,-.093],[-.03,.038],[.03,.038],[.04,-.093]])
      }
    }
    if(north){
      for(const k of sides)cuts.push(ring(.81*k,8.83,.328))
      cuts.push(ring(0,9.49,.457))
      for(const k of sides)order(f,archPath(k*.81,s,.81,1.73,true),[[-.054,-.013],[0,.098],[.05,.013]])
    }else{
      for(const k of sides)cuts.push(diamond(.53*k,22.58,.415,.622))
      cuts.push(diamond(0,23.176,.43,.299))
    }
    t.plane(stone,.006,head,cuts)
    for(const p of cuts){
      const q=insetContour(p,.045)
      t.bevel(pale,p,.006,q,-.047)
      t.bevel(shade,q,-.047,q,o.depth)
      if(north){
        pane.plane(glass,o.depth,q)
        diamondQuarries(f,q,{z:o.depth+.009,pitch:.159,gauge:.012,range:120})
      }else t.plane(dark,o.depth-.012,q)
    }
    const arch=head.slice(1,-1)
    t.plane(stone,.001,[[-r,top],...arch.slice(0,8)])
    t.plane(stone,.001,[[r,top],...arch.slice(7)])
    order(f,head,[[-.07,-.026],[-.05,.045],[0,.082],[.041,.082],[.087,.023],
      [.119,.093],[.17,.123],[.227,.078],[.253,.163],[.318,.171],[.414,-.002]],stone)
    order(f,arch,[[.303,.076],[.341,.218],[.419,.218],[.508,-.003]],weather)
    for(const [l,u] of north?[[-r-.45,-1.24],[1.24,r+.45]]:[[-r-.45,r+.45]])
      course(f,weather,[[l,b-.28,0],[u,b-.28,0]],
      [[0,0],[.21,.054],[.21,.108],[.302,.157],[.302,.216],[0,.32]])
  })
}

function northEntry(f){
  const tread=(z,w)=>[[-w/2,z],[w/2,z]]
  for(const [start,end,w] of [[0,2,steps.lower],[2,steps.count,steps.width]]){
    const sections=Array.from({length:end-start+1},(_,i)=>{
      const j=start+i
      return tread(j===steps.count?0:steps.front-j*steps.tread,w)
    })
    stairs(f,{sections,y:steps.base+start*steps.rise,rise:(end-start)*steps.rise,foundation:-.6,guards:[],colour:weather})
  }
  f.part('north-steps',{kind:'stairs',x:0,y:.532,z:1.78,width:8.41,height:1.064,depth:3.56})
  f.footprint(0,1.23,8.34,2.46)
  // Radcliffe Square, Aug 2018, 170° from 604.83,197.86. The open
  // entrance shows a low pointed head inside a square frame and a broad
  // weathered cap. The closed boarded leaves and ironwork are inferred.
  const sill=steps.base+steps.count*steps.rise,spring=3.36,top=3.934
  historicDoor(f,{id:'north-door',sill,width:1.63,height:top-sill,head:'pointed',rise:top-spring,
    paired:true,paint:'#5c3d2d',boards:6,hardware:'scroll',trim:tone.dress,projection:.411,
    profile:[[-.019,-.113],[-.019,.171],[.011,.204],[.011,.267],[.041,.308],[.051,.367],
      [.083,.4],[.116,.4],[.128,.367],[.152,.345],[.188,.345],[.188,-.008]]})
  const t=stoneTrace(mouldings(f,640))
  const arch=archPath(0,spring,.815,top-spring,true,16)
  for(const k of sides){
    const arc=k>0?arch.slice(16):arch.slice(0,17).reverse()
    // Return the panel inside the square surround, including the small
    // stone shoulders between the arch and the window sill.
    const cheek=[[0,top+.134],[k*1.052,top+.134],[k*1.052,spring],...arc.slice().reverse()]
    t.plane(stone,.334,cheek)
    t.bevel(weather,cheek,.334,cheek,-.014)
    const plan=(w,d)=>[[-w,-.023],[-w,d-.054],[-w+.054,d],[w-.054,d],[w,d-.054],[w,-.023]]
    compoundPier(face(f,k*1.127,0),{colour:weather,stages:[
      {y:sill,plan:plan(.212,.572)},{y:1.315},{y:1.458,plan:plan(.158,.505)},{y:4.102}],
      courses:[{y:1.307,section:[[0,0],[.037,.024],[.037,.061],[-.041,.12]]}]})
    revolve(f,pale,[[sill,.099],[1.338,.099],[1.414,.073],[1.45,.096],[1.489,.096],
      [1.529,.061],[spring-.102,.061],[spring-.091,.076],[spring-.058,.076],
      [spring-.047,.063],[spring+.012,.099],[spring+.047,.099]],
      {x:k*.939,z:.363,steps:12,creases:[1,3,4,5,6,7,8,9,10],caps:true})
  }
  order(f,[[-1.029,sill],[-1.029,4.041],[1.029,4.041],[1.029,sill]],
    [[-.035,.318],[-.035,.379],[.014,.423],[.042,.423],[.073,.369],[.073,.278]],stone)
  const rail=[[-1.255,4.03,-.038],[-1.255,4.03,.456],[1.255,4.03,.456],[1.255,4.03,-.038]]
  course(f,stone,rail,[[-.435,0],[-.036,0],[.031,.043],[.031,.08],[.126,.116],
    [.126,.159],[.154,.173],[.154,.208],[-.435,.208]])
  // Two sloping slabs with a central joint. The water table projects
  // out over the arch and runs back to the foot of the mullions.
  for(const k of sides)course(f,weather,[[k<0?-1.302:.006,4.238,0],[k<0?-.006:1.302,4.238,0]],
    [[-.059,0],[.591,0],[.591,.064],[.526,.127],[.465,.34],[.294,.593],
      [.197,.746],[.041,.746],[-.059,.681]])
  revolve(f,stone,[[4.177,.078],[4.197,.101],[4.252,.094],[4.317,.056],[4.352,.021]],
    {z:.584,steps:8,caps:true})
  f.part('north-porch',{kind:'portal',x:0,y:3.025,z:.304,width:2.82,height:3.97,depth:.61})
}

function dial(f){
  const y=25.97,colour='#26231f',gold='#dbb665'
  f.part('clock',{x:0,y,z:.59,width:2.41,height:2.41,kind:'dial'})
  const iron=carving(f,{y,z:.56,colour,range:640}),gilt=carving(f,{y,z:.64,colour:gold,range:640})
  for(const r of [.738,1.155])iron.tube(ring(0,0,r,48).map(p=>[...p,0]),r>1?.063:.027,{loop:true})
  for(const [i,text] of ['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'].entries()){
    const a=i*PI/6
    inscription(f,{text,x:.759*sin(a),y:y+.759*cos(a),z:.604,height:.34,advance:.455,angle:-a,colour:gold,range:450})
    if(i%3===0)iron.tube([[0,0,0],[1.15*sin(a),1.15*cos(a),0]],.02)
  }
  for(const a of [-.48,2.94]){
    const h=a<0?.72:1
    gilt.child(0,0,a*.009,1,-a).slab([[-.043,-.22],[-.028,.45],[-.077,.54],[0,h],[.077,.54],[.028,.45],[.043,-.22]],0,.035)
  }
  gilt.oval(0,0,.072,.086,.086,.047)
}

function buttress(f,x){
  const plan=d=>[[-.645,-.01],[-.645,d],[.645,d],[.645,-.01]]
  const pier=face(f,x,0)
  let bottom=-.5,depth=1.54
  for(const [y,d] of [[6.95,1.32],[11.9,1.09],[16.6,.91],[21.54,.71],[26.26,.71]]){
    // Ashlar shafts end just below the projecting lip. Its three returns
    // follow the change of section at the weathered offset.
    const top=y-.18
    pier.box(0,(bottom+top)/2,depth/2,1.29,top-bottom,depth,wall)
    bottom=d===depth?y:y+.235
    compoundPier(pier,{plan:plan(depth),stages:[{y:top},{y:y-.008},{y:bottom,plan:plan(d)}],
      courses:[{y:y-.145,section:lip,colour:weather}],colour:stone,range:1600})
    depth=d
  }
  f.obstacle(x,.77,1.29,1.54)
}

function rail(f,w,count){
  const t=stoneTrace(mouldings(f,850)),b=26.26,u=w/count
  const path=[[-w/2,b],[-w/2,b+.65],[w/2,b+.65],[w/2,b]]
  const cuts=Array.from({length:count},(_,i)=>{
    const x=(i+.5)*u-w/2
    return [[x-.405*u,b+.075],[x-.405*u,b+.213],[x-.246*u,b+.324],
      [x-.26*u,b+.395],[x,b+.552],[x+.26*u,b+.395],[x+.246*u,b+.324],[x+.405*u,b+.213],[x+.405*u,b+.075]]
  })
  for(const z of [0,-.201])t.plane(stone,z,path,cuts)
  for(const p of [path,...cuts])t.bevel(weather,p,0,p,-.201)
  course(f,pale,[[-w/2,b+.605,0],[w/2,b+.605,0]],[[-.222,0],[.06,0],[.06,.06],[.018,.105],[-.222,.105]])
}

// Hood drawn in its own plane. The shaft orders carry through the spring,
// with recessed ball-flower work along each jamb and crockets on the rakes.
function hood(f,w,b,s,h,d,holes){
  const t=stoneTrace(mouldings(f,1600)),outer=[[-w,b],[-w,s],[0,s+h],[w,s],[w,b]]
  if(w>.5){
    const x=w*.157,y=s+h*.531
    holes.push(diamond(0,y+h*.11,x,h*.103))
    for(const k of sides)holes.push(diamond(k*x,y-h*.056,x*.84,h*.091))
  }
  t.plane(stone,0,outer,holes)
  t.bevel(weather,outer,0,outer,-d)
  t.plane(shade,-d,outer)
  for(const p of holes){
    const q=insetContour(p,.042)
    t.bevel(pale,p,0,q,-.062)
    t.bevel(shade,q,-.062,q,-d)
  }
  const rake=outer.slice(1,4)
  order(f,rake,[[-.102,.002],[-.063,.087],[0,.112],[.05,.112],[.05,-.196],[-.06,-.196]])
  const g=carving(f,{colour:tone.bed,range:225}),draw=mouldings(f,225)
  function boss(x,y,z){
    const p=diamond(x,y,.053,.063)
    for(let i=0;i<4;i++)draw(pale,[...p[i],z],[...p[(i+1)%4],z],[x,y,z+.061])
  }
  for(const k of sides){
    const x=k*(w-.124)
    order(f,[[x,b],[x,s]],[[-.114,0],[-.08,.072],[-.055,.041],[.056,.041],[.084,.072],[.112,0]])
    for(let y=b+.137;y<s;y+=.218)boss(x,y,.042)
    if(w>.5){
      for(let i=0;i<6;i++)boss(x*(1-i/6),s+i*h/6,.112)
      // A square skewback with a tapered stone crest, set across the
      // return at the spring, rather than a cut-off vertical fillet.
      const crest=face(f,k*w,-.122)
      revolve(crest,pale,[[s-.26,.101],[s-.182,.145],[s-.079,.145],[s,.117],[s+.322,.025]],oct)
    }
    for(let i=0;i<6;i++){
      const p=(i+.44)/6,u=k*w*(1-p),y=s+p*h
      g.tube([[u,y,0],[u+k*.139,y+.062,.06],[u+k*.166,y+.192,.034]],.062,{steps:5,caps:true})
    }
  }
  revolve(f,pale,[[s+h-.146,.086],[s+h,.142],[s+h+.14,.086],[s+h+.214,.151],[s+h+.39,.024]],oct)
}

function lucarne(f){
  const cuts=sides.map(k=>lancet(k*.391,27.13,.327,31.22,.972))
  cuts.push(diamond(0,32.151,.276,.373))
  hood(f,1.079,26.26,31.903,2.393,1.61,cuts)
  const t=stoneTrace(glassFaces(f,640))
  for(const p of cuts){
    t.plane(glass,-.147,p)
    diamondQuarries(f,p,{z:-.138,pitch:.132,gauge:.021,range:225})
  }
  order(f,lancet(0,27,.777,31.22,1.54),[[-.025,0],[.023,.07],[.061,.07],[.108,0]])
  course(f,pale,[[-.789,29.18,0],[.789,29.18,0]],[[-.142,0],[.035,0],[.062,.093],[-.142,.142]])
}

// Four intermediate turrets behind the outer niches. Blind gabled panels
// alternate with angle rolls, under the smaller crocketed octagonal spires.
function turret(f){
  revolve(f,stone,[[26.26,1.04],[33.48,1.04],[33.62,1.102],[33.74,1.102],[33.905,1.003]],oct)
  for(let i=0;i<8;i++){
    const a=i*PI/4,g=face(f,sin(a)*.972,cos(a)*.972,a)
    hood(g,.397,27.09,33.076,1.417,.188,[lancet(0,27.263,.267,32.88,.91)])
    const x=1.04*sin(a+PI/8),z=1.04*cos(a+PI/8)
    revolve(f,pale,[[26.71,.089],[33.32,.089],[33.42,.133],[33.68,.034]],{x,z,steps:6})
  }
  spire(f,{y:33.63,height:5.426,radius:1.144,sides:8,crockets:9})
}

function crown(s){
  const corners=[],niches=[],poses=[[],[],[]]
  for(const i of sides)for(const k of sides){
    corners.push({x:2.69*i,z:2.69*k})
    const a=Math.atan2(i,k)
    revolve(s,weather,[[26.26,1.19],[30.052,1.19],[31.95,.388]],{...oct,x:i*3.36,z:k*3.36})
    for(let j=0;j<3;j++){
      const yaw=a+(j-1)*PI/4,x=i*3.36+sin(yaw)*1.428,z=k*3.36+cos(yaw)*1.428
      niches.push({x,z,yaw})
      poses[j].push({x:x-.221*sin(yaw),z:z-.221*cos(yaw),yaw})
    }
  }
  repeatRelief(s,corners,turret)
  repeatRelief(s,niches,f=>{
    hood(f,.637,26.907,30.14,2.058,.692,[lancet(0,27.213,.479,29.404,1.081)])
    course(f,pale,[[-.673,26.942,0],[.673,26.942,0]],[[-.71,0],[.086,.08],[.086,.155],[.148,.216],[-.71,.277]])
    order(f,lancet(0,27.214,.471,29.404,1.081),[[-.03,0],[0,.075],[.052,.075],[.081,0]])
  })
  // Robe and attribute types only. No individual identification assumed.
  for(const [i,role] of ['fell','frideswide','wolsey'].entries())
    repeatRelief(s,poses[i],f=>statue(f,role,0,27.215,0,2.129))

  // Alternating lengths and tints break the bedding of the taper. Every
  // joint sits on the same octagon as the hips, even near the vane.
  const draw=mouldings(s,1600),radius=y=>3.856-(y-26.24)*3.715/30.394
  const palette=['#907956','#9f835c','#a58963','#8f795d','#ab9067'].map(c=>new Color(c))
  const point=(a,y)=>[sin(a)*radius(y),y,cos(a)*radius(y)]
  for(let j=0;j<8;j++){
    const a=(j+.5)*PI/4,b=a+PI/4
    const at=(t,y)=>point(a,y).map((v,i)=>v+(point(b,y)[i]-v)*t)
    for(let i=0;i<78;i++){
      const y=26.24+i*30.394/78,top=y+30.394/78,n=Math.ceil(radius(y)*.92)
      let t=0
      for(let m=1;t<1;m++){
        const u=Math.min(1,(m-(i%2)*.5)/n)
        draw(palette[(i*i+j*3+m*2+i*m)%5],at(t,y),at(u,y),at(u,top),at(t,top))
        t=u
      }
    }
    carving(s,{range:1600,colour:tone.bed}).tube([point(a,26.24),point(a,56.634)],.054)
  }
  revolve(s,weather,[[56.48,.146],[56.591,.226],[56.68,.22],[56.764,.105],[56.89,.04],[58.121,.024]],oct)
  const vane=carving(s,{y:58,colour:'#dbaf54',range:1600})
  vane.oval(0,-1.07,0,.161,.161,.161)
  vane.slab([[-.45,.119],[-.334,.267],[-.127,.142],[.074,.15],[.176,.324],[.324,.329],[.416,.234],
    [.325,.202],[.317,.058],[.169,-.071],[.038,-.084],[.032,-.185],[-.046,-.185],[-.049,-.063],[-.204,.051],
    [-.321,-.01],[-.435,-.101],[-.369,.097]],-.023,.054)
}

export function maryTower(s){
  // Radcliffe Square north and oblique views at (604.83,197.86),
  // (581.59,196.07), and the NE corner at (626.73,193.00) show the
  // stepped double buttresses and the blind panels behind the niches.
  const model=building(face(s,0,4.16),{id:'st-mary/tower',width:8.2,depth:8.32,eaves:26.26,period:1900,wall,
    outline:[[-4.1,4.16],[4.1,4.16],[4.1,-6.62],[-4.1,-6.62]].map(p=>s.survey(...p)),
    source:'25-inch plan, Oxford History St Mary postcard, Street View Radcliffe Square 2018-08 and Catte Street 2024-08',
    inferred:'Post-Jackson arrangement. Pier setbacks, upper sculpture, face depths and joints estimated.'})
  s.block(0,0,8.2,8.32)
  s.box(0,12.65,0,7.88,27.22,8,wall)
  for(const [i,id] of ['front','east','north','west'].entries()){
    const a=i*PI/2,w=i%2?8.32:8.2
    const f=model.elevation(id,face(s,4.1*sin(a),4.16*cos(a),a),{width:i%2?w-.32:w,base:-.96,skin:true})
    if(i===2){
      opening(f,true)
      northEntry(f)
    }
    opening(f,false)
    for(const k of sides){
      buttress(f,3.41*k)
      rail(face(f,3.41*k,.756),1.397,2)
      rail(face(f,2.76*k,.374,-k*PI/2),.757,1)
      rail(face(f,k*w/2,.377,k*PI/2),.755,1)
      for(const y of [13.64,20.88,24.975]){
        const g=carving(f,{x:k*2.29,y,colour:'#383332'})
        g.block(0,0,.034,.082,.48,.063)
        for(const v of [-.19,.19])g.slab(diamond(0,v,.15,.096),0,.08)
      }
    }
    course(f,weather,[[-w/2,26.01,0],[w/2,26.01,0]],[[0,0],[.123,.064],[.123,.14],[.27,.182],[.27,.25],[0,.25]])
    rail(face(f,0,.214),5.52,9)
    if(!(i%2))dial(f)
    f.part('lucarne',{x:0,y:30.36,z:-.1,width:2.23,height:8.275,kind:'tracery'})
    lucarne(face(f,0,-.107))
    if(!i)f.part('spire',{x:0,y:42.29,z:-4.16,width:10,height:32.106,kind:'spire'})
  }
  crown(s)
}
