import {Color} from 'three'
import {site} from '../../core/site.js'
import {placed,retain} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {gothicOrder,blindPanel} from '../../architecture/gothic/orders.js'
import {section,archPath} from '../../architecture/profiles.js'
import {mouldings} from '../../architecture/nearby.js'
import {revolve} from '../../architecture/geometry/surfaces.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {carving} from '../../architecture/ornament/relief.js'
import {parcel,path,lawn} from '../../landscape/cover.js'
import {tree,broadleaf} from '../../landscape/trees.js'
import {dryWall} from './duckWalls.js'
import {churchSite,churchFace,light,passage,wallRun,churchGate,ridge,slope,
  rubble,ash,bed,timber,slates} from './widfordChurch.js'

const warm=new Color(ash),soft=new Color(bed)
const west=-7.1,east=6.74,end=12.93,aisle=5.695,nave=2.983,door=-3.813

const length=east-west-.56*2,centre=(east+west)/2,bay=length/3
function finial(g,x,y,z,ring=false){
  g.box(x,y,z,.112,.682,.134,ash)
  g.box(x,y+.047,z,.108,.127,.516,ash)
  g.box(x,y-.269,z,.239,.192,.313,bed)
  if(ring){
    const tube=carving(face(g,x,z,pi/2),{y:y+.047,colour:ash,range:280})
    tube.tube(Array.from({length:16},(_,i)=>[.208*Math.cos(i*pi/8),.208*Math.sin(i*pi/8),0]),.041,{loop:true})
  }
}

// Kelly 1911 pp.331–2 describes the west window in the shadow
// under the tower. Stand both piers forward of the nave on the
// little unroofed recess in the return, one on each side of the arch.
function belfry(f,model){
  const floor=6.679,bedY=11.823,dx=2.75,w=3.904
  const base=face(f,west-dx,0,-pi/2)
  const span=2.331,spring=5.025
  const arch=archPath(0,spring,span/2,1.311,true,13)
  const mouth=churchFace(model,'west-arch',base,w,floor,0,dx,spring,{soffit:arch})
  mouth.part('tower-span',{kind:'passage',x:0,y:3.167,width:span,height:6.336})
  const draw=mouldings(base,890)
  section(arch,[[.011,-.047],[.011,.038],[.086,.078],[.165,.067],[.166,-.068]],(...p)=>draw(warm,...p))
  for(const k of sides){
    const x=k*(w+span)/4,width=(w-span)/2
    base.box(x,(spring-1.074)/2,-dx/2,width,spring+1.074,dx,rubble)
    base.obstacle(x,-dx/2,width,dx)
    base.box(x,.417,-dx/2,width+.11,.168,dx+.117,bed)
    base.box(x,spring-.063,-dx/2,width+.096,.128,dx+.109,ash)
  }
  // One small, unglazed sound opening per face.
  const tower=face(f,west-dx/2,0)
  for(let i=0;i<4;i++){
    const side=i%2===0,breadth=side?dx:w
    const g=face(face(tower,0,0,i*pi/2),0,(side?w:dx)/2)
    const wall=churchFace(model,'bells-'+i,g,breadth,bedY,0,.348,floor)
    const head=archPath(0,10.466,.301,.173,true,10)
    const cut=[[-.301,9.55],...head,[.301,9.55]]
    wall.pierce(cut)
    wall.part('sound-hole',{kind:'passage',x:0,y:10.094,width:.602,height:1.089})
    const q=mouldings(g,510)
    section(cut,[[0,-.346],[0,-.053],[.032,.017],[.112,.017],[.142,-.008]],(...p)=>q(soft,...p))
    g.box(0,9.498,-.113,.85,.122,.499,bed)
    g.box(0,bedY-.079,-.119,breadth+.114,.227,.47,ash)
    g.box(0,bedY+.065,-.098,breadth+.251,.098,.513,bed)
    model.order.battlement(g,{from:[-breadth/2,bedY+.086],to:[breadth/2,bedY+.086],
      count:1,low:.418,high:.891,depth:.342,fraction:.223})
    g.box(breadth/2-.281,bedY+.723,-.264,.562,.494,.529,rubble)
    g.box(breadth/2-.281,bedY+1.009,-.264,.632,.121,.624,ash)
  }
  tower.box(0,floor+.053,0,dx,.11,w,'#766b58')
  tower.box(0,bedY-.021,0,dx,.176,w,'#65605a')
  // The tower itself escaped the DSM. The rise above the ridge,
  // and two crenels each side, use POX0009609 and the parish view.
  for(const x of [-.62,0,.62]){
    const g=face(tower,x,0)
    g.cyl(0,9.4,0,.146,.311,.604,'#544835',11)
    g.cyl(0,9.102,0,.347,.364,.093,'#685843',11)
  }
  tower.box(0,9.811,0,dx-.491,.217,.235,timber)
}

function arcade(f,model,k){
  const spring=2.536,rise=1.882,r=(bay-.727)/2
  const frame=face(f,centre,k*nave,k>0?0:pi)
  const soffit=[]
  for(const x of [-bay,0,bay])soffit.push(...archPath(x,spring,r,rise,true,13))
  const g=churchFace(model,k>0?'south-clerestory':'north-clerestory',frame,length,6.456,0,.586,spring,{soffit})
  for(let i=0;i<4;i++){
    const x=(i-1.5)*3.371
    light(g,'light-'+i,x,5.466,.548,.737,.192)
    const u=(i-1.5)*bay
    const pier=face(g,u,-.293)
    if(i===0||i===3)pier.box(0,spring/2,-.007,.575,spring,.595,rubble)
    // The slight inward gather beneath the square tablet stays
    // visible looking along the aisle, directly below each spring.
    g.order.repeat(g,u,0,-.293,['shaft',k],p=>{
      const plan=k<0?12:8
      revolve(p,warm,[[.071,.414],[.246,.414],[.279,.389],[.306,.356],[.362,.344],[.39,.307],
        [2.095,.307],[2.127,.338],[2.183,.326],[2.253,.337],[2.367,.42],[2.419,.42]],
        {steps:plan,faceted:k>0,caps:true})
    })
    pier.box(0,2.465,0,.896,.153,.831,ash)
    pier.obstacle(0,0,.814,.82)
    if(i===3)continue
    const axis=u+bay/2
    g.part('arch-'+i,{x:axis,y:(rise+spring)/2,width:2*r,height:rise+spring,kind:'passage'})
    g.order.repeat(g,axis,spring,0,['arch'],p=>{
      const draw=mouldings(p,850)
      const path=archPath(0,0,r,rise,true,13)
      for(const z of [0,-.586]){
        const shape=[[0,-.057],[0,.047],[.062,.081],[.157,.081],[.169,.044],[.251,.044],[.251,-.018]]
        section(path,shape.map(([d,a])=>[d,z?z-a:a]),(...q)=>draw(warm,...q))
      }
    })
  }
  g.box(0,6.346,.042,g.w+.211,.146,.25,bed)
}

function aisleReturn(f,model,k,side){
  const breadth=aisle-nave
  const frame=face(f,side>0?east:west,k*(nave+breadth/2),side*pi/2)
  const g=churchFace(model,(k>0?'south-':'north-')+(side>0?'east':'west'),frame,breadth,
    4.385,0,.56,-1.2,{rake:.754*k*side})
  wallRun(g)
  if(side>0){
    for(const j of sides)light(g,j>0?'right':'left',j*.415,1.596,.592,1.784,.239)
  }else light(g,'west-light',0,1.573,1.173,1.682,0,2)
  g.beam(-k*side*breadth/2,3.648,0,k*side*breadth/2,5.252,0,.164,ash)
}

// The four little upper lights are set independently of the three
// arcades below. In the Burford Church parish photograph IMG_2644 the
// two lancets are separate, the next opening is sealed, and the high
// east window on the south has three blind, distinctly cusped lights.
function aisles(f,model){
  for(const k of sides){
    const side=k>0?'south':'north'
    const g=churchFace(model,side,face(f,centre,k*aisle,k>0?0:pi),length,3.631)
    for(const j of sides)aisleReturn(f,model,k,j)
    const x=door-centre
    if(k>0){
      wallRun(g,1.429,x)
      passage(g,'south-door',x,1.429,2.432,.571,'door')
      for(const j of sides)light(g,j>0?'east-lancet':'west-lancet',.158+j*.439,1.344,.616,1.761,.224)
      passage(g,'sealed',2.278,1.016,2.141,0,'blind')
      light(g,'mullion',4.359,1.365,1.483,1.798,0,2,'plain',true)
    }else{
      wallRun(g)
      passage(g,'north-door',4.019,1.281,2.389,.492,'blind')
      light(g,'north-west',1.296,1.42,1.46,1.667,0,2,'cusp',true)
      light(g,'north-east',-3.186,1.42,1.956,1.667,0,3,'cusp',true)
    }
    arcade(f,model,k)
    if(k<0)slope(f,west,east,-nave,-aisle-.126,5.139,3.561)
    g.cyl(-5.898,1.798,.117,.049,.051,3.588,bed,8)
    if(k<0)g.cyl(0,3.55,.167,.077,.078,length,bed,8,pi/2)
    else for(const [a,b] of [[-length/2,x-1.147],[x+1.147,length/2]])
      g.cyl((a+b)/2,3.55,.167,.077,.078,b-a,bed,8,pi/2)
    for(let i=0;i<5;i++){
      const x=(i-2)*2.391
      g.beam(x,3.483,-.293,x,4.873,-2.754,.157,timber)
    }
  }
}

// Resolve the two valleys where the porch cuts into the aisle roof.
// The ends at the wall and the falling eaves share the same station.
function porch(f,model){
  const w=3.85,front=8.86,depth=front-aisle
  const g=churchFace(model,'porch',face(f,door,front),w,2.695,1.986,.452)
  wallRun(g,1.871)
  passage(g,'outer-arch',0,1.871,3.046,1.117)
  for(const k of sides){
    const x=k*(w/2-.228)
    const wall=churchFace(model,k<0?'porch-west':'porch-east',
      face(f,door+k*w/2,(front+aisle-.454)/2,k*pi/2),depth-.452,2.695,0,.456)
    wallRun(wall)
    g.box(k*1.022,1.912,.085,.227,.146,.286,ash)
    g.box(k*1.022,1.789,.061,.169,.129,.21,bed)
    g.box(x-k*.424,.485,-1.802,.506,.112,2.41,bed)
    g.box(x-k*.407,.222,-1.802,.435,.46,2.271,rubble)
    g.obstacle(x-k*.424,-1.802,.496,2.398)
    g.beam(0,4.811,.006,k*2.016,2.729,.006,.212,ash)
  }
  const roof=roofPlanes(f,{faces:[[[west,5.247,nave],[east,5.247,nave],[east,3.676,aisle+.133],[west,3.676,aisle+.133]]],
    wings:[{x:door,z:(front+3.025)/2,y:2.698,width:front-3.025,depth:4.072,rise:2.103,yaw:pi/2}],
    thickness:.176,colour:slates.tint,lining:'#836e56',flashing:'#807765'})
  // Read each course back from the clipped panels. On each side
  // the diminishing slates die into the lead, never across it.
  const draw=mouldings(f,49),edge=new Color('#605949')
  for(const panel of roof.panels){
    const levels=panel.map(p=>p[1])
    const top=Math.max(...levels),low=Math.min(...levels)
    const lateral=panel.some(([x,y,z],i)=>Math.abs(z-panel.at(i-1)[2])<.001&&Math.abs(y-panel.at(i-1)[1])<.001)
    const n=Math.round((top-low)/(lateral?.094:.127))
    for(let j=1;j<n;j++){
      const y=top-(top-low)*(j/n)**1.19,points=[]
      for(const [i,[x,v,z]] of panel.entries()){
        const [u,h,t]=panel.at(i-1)
        if((v<y)===(h<y))continue
        const a=(y-v)/(h-v)
        points.push([x+(u-x)*a,y+.004,z+(t-z)*a])
      }
      if(points.length===2){
        const [a,b]=points
        draw(edge,a,b,[b[0],y+.021,b[2]],[a[0],y+.021,a[2]])
      }
    }
  }
  finial(f,door,5.155,front)
  f.box(door,-.083,(front+aisle)/2,w-.082,.26,depth,'#af9e85')
}

function choir(f,model){
  const glass=churchFace(model,'east',face(f,end,0,pi/2),2*nave,4.569,2.567)
  light(glass,'east-window',0,1.076,3.954,4.755,1.939,5,'panel',true)
  wallRun(glass)
  const length=end-east-.56
  for(const k of sides){
    const g=churchFace(model,k>0?'choir-south':'choir-north',
      face(f,east+length/2,k*nave,k>0?0:pi),length,4.569)
    wallRun(g)
    if(k>0){
      light(g,'lower',-1.803,1.17,.57,1.347,0,1,'plain')
      light(g,'sealed',.869,1.132,2.21,2.475,0,3,'blocked',true)
    }
  }
  const arch=churchFace(model,'chancel-arch',face(f,east,0,pi/2),2*nave,6.456,2.833)
  passage(arch,'chancel',0,3.82,5.399,2.424)
  wallRun(arch,3.82)
  for(const k of sides){
    const p=face(arch,k*1.914,-.271)
    p.cyl(0,1.436,0,.276,.308,2.786,ash,12)
    p.cyl(0,2.751,0,.408,.279,.291,bed,12)
    p.box(0,2.945,0,.86,.141,.827,ash)
    p.obstacle(0,0,.708,.644)
  }
  ridge(f,east,end,nave*2,4.569,2.567,3,[1])
  finial(f,end,7.562,0,true)
  finial(f,east,9.732,0)
  f.box((east+end)/2,-.019,0,end-east,.213,nave*2-.056,'#b1a288')
}

// 1913. The transverse nave hatch and two supporting piers at the
// west end are clear on SP2712, between the dotted southern and NE
// paths. BM 341.2. EA DSM sets the two ridges and the fall over the
// aisles. Ignore the later projecting vestry and the flat roof behind it.
export function swinbrookChurch(s){
  const outline=[[west,-aisle],[east,-aisle],[east,-nave],[end,-nave],[end,nave],
    [east,nave],[east,aisle],[door+1.925,aisle],[door+1.925,8.86],[door-1.925,8.86],
    [door-1.925,aisle],[west,aisle],[west,1.952],[-9.85,1.952],[-9.85,-1.952],[west,-1.952]]
  const f=churchSite(-23014.2,-5643.82,.014,(x,z)=>Math.min(
    Math.max(west-x,x-east,Math.abs(z)-aisle),Math.max(Math.abs(x-door)-1.925,Math.abs(z-7.28)-1.58),
    Math.max(east-x,x-end,Math.abs(z)-nave),Math.max(Math.abs(x+8.45)-1.4,Math.abs(z)-1.95)))
  const points=outline.map(p=>f.survey(...p))
  const model=building(f,{id:'swinbrook/church',width:east-west,depth:aisle+8.86,eaves:6.456,wall:rubble,period:1913,
    source:'SP2712 plot 63, NHLE 1053441, Kelly 1911 p.331, Taunt POX0118811 (1897), Vernon POX0550327',
    inferred:'Arcade spacing, roof framing, tower height, glazing colours and exact positions of monuments',
    outline:[[west,-aisle],[east,-aisle],...outline.slice(6,12)].map(p=>f.survey(...p))})
  const towerFrame=face(f,west-1.375,1.952)
  const tower=building(towerFrame,{id:'swinbrook/tower',width:2.75,depth:3.904,eaves:11.823,
    wall:rubble,period:1913,source:'SP2712, Kelly 1911 p.331, NHLE 1053441, POX0009609',
    inferred:'Tower absent from DSM. Arch and bell heights estimated from the ridge.'})
  const chancelFrame=face(f,(east+end)/2,nave)
  const chancel=building(chancelFrame,{id:'swinbrook/chancel',width:end-east,depth:nave*2,eaves:4.569,
    wall:rubble,period:1913,source:'NHLE 1053441, POX0076512 (1826), POX0118811 (1897), POX0550327',
    inferred:'Panel profile, monuments in section and choir stall spacing.'})
  f.footprintPolygon(outline)
  for(const [group,frame] of [[model,f],[tower,towerFrame],[chancel,chancelFrame]]){
    group.order=gothicOrder(frame,{stone:ash,trim:ash,edge:bed})
    group.walls=[]
  }
  const westFrame=face(towerFrame,1.375-west,-1.952)
  const eastFrame=face(chancelFrame,-(east+end)/2,-nave)
  const facade=churchFace(model,'west',face(f,west,0,-pi/2),nave*2,6.456,2.833)
  passage(facade,'west-door',0,1.28,2.145,.55,'blind')
  light(facade,'west-window',0,2.729,1.684,2.715,1.06,2,'mesh')
  wallRun(facade)
  f.box(centre,-.071,0,east-west-.117,.266,aisle*2-.077,'#aca38f')
  belfry(westFrame,tower)
  aisles(f,model)
  ridge(f,west,east,nave*2,6.456,2.833,4,[1])
  choir(eastFrame,chancel)
  porch(f,model)
  memorials(eastFrame,chancel)
  stalls(eastFrame)
  furnish(f)
  parcel(points,{colour:'#958365',height:0,priority:25})
  for(const group of [model,tower,chancel]){
    for(const wall of group.walls)wall()
    group.order.finish()
  }
  graveyard(s,f)
}

// POX0144657 (Minn 1930) shows the great rolled lids east of
// the chancel, the nearer one deeply carved on the end and the
// next one ribbed. POX0009609 confirms the fall down to the walk.
function bale(a,b,ribbed){
  const f=site(0,0,a,b,.014),cover='#a69a83'
  f.obstacle(0,0,2.178,1.08)
  f.box(0,.217,0,1.956,.953,.867,material('weatheredAshlar','#a3977c'))
  for(const [y,w,h,d] of [[.093,2.197,.164,1.081],[.209,2.024,.074,.962],
    [.681,2.057,.087,.969],[.768,2.198,.117,1.093]])f.box(0,y,0,w,h,d,bed)
  for(const k of sides)for(const sign of sides){
    const x=.843*k,z=.416*sign
    f.box(x,.441,z,.139,.478,.111,ash)
    if(ribbed)f.beam(x-.051,.268,z*1.134,x+.049,.619,z*1.134,.048,bed)
  }
  f.cyl(0,.847,0,.389,.389,1.94,cover,16,pi/2)
  for(const x of ribbed?[-.921,-.496,-.16,.16,.496,.921]:[-.921,.921])
    f.cyl(x,.847,0,.425,.425,.106,bed,16,pi/2)
  const cap=carving(face(f,.983,0,pi/2),{range:65,colour:ash})
  for(const k of sides){
    cap.tube([[k*.024,.87,0],[k*.163,.924,.027],[k*.213,1.02,.028],
      [k*.116,1.072,.028],[k*.091,.979,.037]],.038,{steps:5})
  }
}

function stone(a,b,i){
  const f=retain(site(0,0,a,b,-pi/2+.014),'swinbrook-headstone')
  const w=[.459,.756,.581,.693,.673][i%5],h=[.631,.512,.723,.864,.436,.588,.752][i%7]
  const colour=['#9a9079','#aa9d82','#b0a48a','#938a79'][i%4]
  f.box(0,h/2-.154,0,w,h+.31,.139,material('weatheredAshlar',colour))
  f.obstacle(0,0,w,.138)
  if(i%4){
    f.cyl(0,h,0,w*.331,w*.331,.139,colour,12,0,pi/2)
    for(const k of sides)f.cyl(k*w*.362,h,0,w*.138,w*.138,.139,colour,9,0,pi/2)
  }else f.box(0,h+.039,0,w+.033,.091,.164,colour)
}

// SP2712. Thin double dots converge below the porch. The second
// path skirts the head of the chancel then climbs to Manor Farm.
// The long line at -5672 is a sheet seam. The real boundary sweeps
// behind the west tower then angles towards the NE gate. The lower
// enclosure measures about .81 acre against .815 on the print.
// Grave distribution and gate leaves estimated. No later family plots.
function graveyard(s,f){
  const se=[-22970.2,-5638.1],ne=[-22974.4,-5684.55],nw=[-23074.6,-5672]
  const east=[[-22978.73,-5636.8],[-22978.73,-5633.52],[-22982.98,-5633.52],
    [-22982.98,-5628.25],[-23004.2,-5623.7],[-23004.2,-5618.6],[-23039.84,-5626.19]]
  const west=[[-23051.1,-5631.6],[-23082.8,-5641.7],[-23076.1,-5672]]
  const [a,b]=churchGate(...se,-pi/2,2.18)
  const [c,d]=churchGate(...ne,-2.646,1.925)
  const wicket=[-23062.35,-5647.37]
  const [e,g]=churchGate(...wicket,pi-.052,1.863,false,1)
  dryWall([a,...east],1.058)
  dryWall([east.at(-1),...west],1.193)
  dryWall([[-23081.72,-5646.34],g],1.048)
  dryWall([e,[-23029.65,-5649.28],[-23003.14,-5666.02],d],1.003)
  dryWall([c,[-22970.21,-5682.6],b],1.219)
  parcel([a,...east,...west,[-23032,-5672.6],[-22981.8,-5672.87],d,c,[-22970.21,-5682.6],b],lawn)
  const fork=[-22999.07,-5635.12],entrance=f.survey(door,10)
  path([se,[-22978,-5637.41],fork,[-23007,-5633.98],entrance,f.survey(door,8.31)],1.563)
  path([entrance,[-23037.7,-5634.13],[-23051.2,-5634.25],[-23055.11,-5636.49],
    [-23061.2,-5645.25],wicket,[-23070.22,-5662],nw],1.384)
  path([fork,[-22994.7,-5642.47],[-22985.6,-5660.38],[-22980.15,-5673.16],ne],1.312)
  for(const [x,z,r] of [[-22998.74,-5641.51,true],[-22998.93,-5644.21,false],
    [-22998.62,-5646.23,true],[-23002.87,-5639.25,false],[-23006.78,-5639.04,true]])
    bale(x,z,r)
  let index=0
  for(const [a,b,n] of [[-23057,-5661,7],[-23052.1,-5658.91,7],[-23048.14,-5665,11],
    [-23038.12,-5654,3],[-23035.16,-5660.55,7],[-23029.53,-5664.13,9],
    [-23025.84,-5662.21,5],[-23015.85,-5664.42,4],[-23009.27,-5659.09,6],
    [-23001.42,-5660.09,6],[-22995.33,-5660.29,6],[-22991.43,-5667.6,7],
    [-23054.21,-5644.95,4],[-23043.7,-5643.9,5],[-23037.44,-5644.82,4],
    [-23025.28,-5640.58,2],[-23021.65,-5637.25,2],[-23014.16,-5637.06,2],
    [-23010.42,-5637.19,2],[-23039.5,-5630.9,2],[-23025.98,-5631.8,4],
    [-23020.33,-5631.81,4],[-23014.19,-5628.05,3],[-23006.79,-5631.1,4],
    [-22998.88,-5632.4,3],[-22987.62,-5646.19,3],[-22983.29,-5651.27,4]]){
    for(let i=0;i<n;i++)stone(a+.119*(i%3),b+i*1.531,index++)
  }
  tree(s,-23065.97,-5651.16,9.61,5,true)
  broadleaf(s,-23039.87,-5658.12,11.31)
  broadleaf(s,-23033.14,-5644.78,8.36)
}

// POX0076512 (1826), Taunt POX0118811 (1897), Comrie POX0009614,
// 617 and 618. In the western group the upper hand rests on the sword
// and the other supports the head. In the eastern group the knee lifts
// up into the opposite hand. Keep daylight inside each folded arm.
const alabaster='#d9cbb9',shadow='#a9917d',gild='#b3935e'
function effigy(f,late){
  const g=carving(f,{colour:alabaster,range:38})
  const armour=g.tint('#c6b59f'),edge=g.tint(late?gild:shadow)
  function plates(part,points,z){
    part.skin(points.map(([x,y,r,d])=>Array.from({length:8},(_,i)=>{
      const angle=pi*i/4
      return [x,y+r*Math.cos(angle),z+d*Math.sin(angle)]
    })),true,true,true)
  }
  plates(armour,[[-.671,.419,.052,.089],[-.526,.412,.147,.156],[-.432,.369,.154,.151],
    [-.219,.239,.14,.127],[-.115,.205,.111,.113],[.026,.173,.153,.142],[.178,.152,.128,.122]],0)
  plates(g,[[-.037,.144,.126,.088],[.188,.122,.104,.102],[.346,.102,.088,.086],
    [.455,.091,.078,.066],[.691,.068,.041,.048],[.794,.084,.055,.051],[.828,.113,.024,.041]],.086)
  const knee=late?.454:.183
  plates(armour,[[.01,.221,.109,.105],[.182,(knee+.193)/2,.098,.113],[.371,knee,.095,.077],
    [.481,.706*knee,.076,.065],[.694,.092,.056,.054],[.771,.122,.056,.059],[.808,.159,.025,.052]],-.061)
  for(let i=0;i<5;i++){
    const u=.012+i*.056
    edge.tube([[u,.034,.145],[u+.016,.123,.191],[u+.057,.22,.134]],.008,{steps:4})
  }
  edge.tube([[-.217,.131,.103],[-.127,.201,.139],[-.009,.339,.039]],.018)
  g.oval(-.608,.071,.046,.221,.057,.163,8)
  g.tube([[-.486,.419,.114],[-.704,.175,.144],[-.723,.146,.137],
    late?[-.488,.121,.16]:[-.763,.337,.132]],.062,{steps:7})
  if(late)g.oval(-.395,.134,.149,.106,.046,.072,6)
  else g.oval(-.757,.407,.126,.042,.09,.053,6)
  const elbow=late?[-.049,.449,-.055]:[-.294,.668,-.046]
  g.tube([[-.447,.489,-.096],elbow,late?[.313,.513,.022]:[.013,.347,.021]],.06,{steps:7})
  if(late){
    g.oval(.347,.508,.05,.083,.051,.067,7)
    for(let j=0;j<4;j++)g.tube([[.289+j*.025,.505,.096],[.331+j*.024,.469,.128]],.012,{steps:4})
  }else{
    g.oval(.048,.336,.053,.078,.041,.066,6)
    g.tint(shadow).tube([[-.083,.391,.076],[.616,.156,.103]],.018)
  }
  g.oval(-.659,.485,.028,.123,.143,.122,8)
  g.oval(-.673,.466,.134,.081,.102,.048,8)
  g.oval(-.66,.453,.181,.018,.032,.017,5)
  const hair=g.tint(shadow)
  if(late){
    for(let i=0;i<7;i++){
      const p=-.19+i*.544
      hair.oval(-.67-.107*Math.cos(p),.488+.113*Math.sin(p),.093,.036,.044,.048,5)
    }
    for(let j=0;j<4;j++)edge.tube([[-.628+j*.036,.394,.13],[-.486+j*.038,.331,.161]],.011,{steps:5})
  }else{
    hair.tube([[-.741,.478,.119],[-.675,.572,.118],[-.606,.556,.089]],.038)
    hair.oval(-.638,.393,.147,.047,.056,.029,6)
    edge.tube([[-.621,.342,.11],[-.541,.395,.162],[-.488,.525,.126]],.016)
  }
}

function memorials(f,model){
  const north=model.elevation('fettiplace',face(f,(east+end-.56)/2,-nave+.56),{width:end-east-.56,top:4.57})
  for(const k of sides){
    const late=k>0,x=k*1.382
    const g=face(north,x,.009)
    const base=late?.764:.277,step=late?.855:.989
    north.part(late?'east-tomb':'west-tomb',{kind:'statue',x,y:2.228,width:2.664,height:4.284})
    g.obstacle(0,.301,2.652,.622)
    g.box(0,1.659,.047,2.487,3.177,.126,material('ashlar','#756551'))
    g.box(0,(base-.112)/2,.271,2.423,base-.112,.553,bed)
    for(let j=0;j<3;j++){
      const y=base+j*step
      const t=j&&!late?.182:.109
      g.box(0,y-t/2,.296,2.082,t,.597,alabaster)
      g.box(0,y-.014,.296,2.133,.049,.646,ash)
      g.box(0,y-t,.291,2.126,.035,.629,shadow)
      model.order.repeat(g,0,y,.331,['reclining',late],p=>effigy(p,late))
      if(j&&!late){
        const shield=carving(g,{y:y-.1,z:.61,colour:ash,range:46})
        shield.slab([[-.102,.091],[-.094,-.031],[0,-.123],[.096,-.031],[.105,.091]],0,.061,.013)
        shield.tint(shadow).tube([[0,-.095,.063],[0,.077,.063]],.01)
      }
    }
    for(const sign of sides){
      const u=sign*1.104
      g.box(u,.401,.282,.373,.713,.569,bed)
      for(const y of [.187,.708,3.021,3.158])g.box(u,y,.272,.399,.097,.614,alabaster)
      g.cyl(u,1.861,.419,.111,.132,2.176,alabaster,12)
      g.cyl(u,2.914,.419,.175,.113,.191,ash,10)
      g.cyl(u,.859,.419,.129,.185,.148,ash,10)
      if(!late)g.cyl(u,3.562,.354,.022,.105,.481,ash,8)
      for(const y of [1.188,2.215]){
        g.cyl(.939*sign,y,.443,.042,.043,.928,ash,8)
        g.box(.939*sign,y-.351,.443,.117,.102,.113,alabaster)
      }
    }
    const draw=mouldings(g,85)
    const arch=archPath(0,3.188,.981,late?.806:.921,false,16)
    section(arch,[[0,.114],[0,.376],[.039,.417],[.092,.406],[.109,.507],
      [.176,.536],[.211,.491],[.239,.04]],(...p)=>draw(warm,...p))
    g.box(0,3.138,.223,2.636,.11,.436,ash)
    if(late){
      const a=carving(g,{y:3.583,z:.361,colour:alabaster,range:46})
      a.slab([[-.194,.221],[-.163,-.039],[0,-.23],[.169,-.039],[.197,.22]],0,.094,.016)
      for(const k of sides)a.tube([[k*.224,.18,.043],[k*.251,-.042,.048],[k*.127,-.238,.061]],.037)
    }
  }
}

// The turned-back ledges in the stalls are below the main rail.
// Comrie POX0009622 shows a face and two arms carved across one of
// these misericords. The other blades are left plain.
function stalls(f){
  const g=face(f,8.504,2.331,pi)
  g.obstacle(0,.424,3.388,.885)
  g.box(0,.884,0,3.36,1.611,.112,timber)
  g.box(0,1.701,.012,3.442,.104,.261,timber)
  for(let i=-2;i<=2;i++){
    const x=i*.828
    g.box(x,.506,.407,.101,.884,.772,timber)
    g.box(x,.982,.379,.114,.121,.839,timber)
    g.ball(x,1.009,.766,.084,.112,.078,timber)
    g.box(x,1.386,.087,.069,.699,.124,timber)
    if(i===2)continue
    const u=x+.414
    if(i===0){
      g.box(u,.794,.211,.719,.549,.073,timber,0,0,-.134)
      g.box(u,.912,.279,.61,.074,.178,timber)
      const c=carving(g,{x:u,y:.782,z:.281,range:23,colour:'#805337'})
      c.oval(0,.022,0,.066,.083,.068,7)
      c.oval(0,.008,.063,.014,.029,.019,5)
      for(const sign of sides){
        c.tube([[sign*.031,.001,.013],[sign*.206,.029,.019],[sign*.267,-.062,.034]],.024)
        c.oval(sign*.266,-.078,.042,.032,.031,.026,6)
      }
    }else g.box(u,.542,.379,.765,.073,.547,timber)
  }
  // Annis memorial, 1743. Broken pediment, a draped ground and
  // a marble bust between two flanking supports (POX0009620/21).
  const m=face(f,10.784,2.342,pi)
  const c=carving(m,{y:2.469,z:.047,colour:'#dad1c1',range:51})
  c.tint('#584c41').block(0,.062,-.061,1.39,1.485,.137)
  for(const k of sides){
    m.cyl(.674*k,2.604,.172,.063,.077,1.507,ash,10)
    m.beam(.811*k,3.417,.154,.237*k,3.737,.154,.139,ash)
    c.tube([[k*.42,.717,.064],[k*.282,.582,.124],[k*.468,.262,.119],
      [k*.413,-.23,.092],[k*.463,-.492,.109]],.062)
    c.oval(k*.117,.489,.139,.078,.095,.068,6)
  }
  for(const y of [1.851,3.378])m.box(0,y,.115,1.598,.113,.333,bed)
  c.oval(0,-.166,.201,.234,.123,.143,8)
  c.oval(0,.021,.219,.113,.152,.113,8)
  c.oval(.021,.018,.327,.027,.043,.021,5)
  c.block(0,-.382,.126,.361,.191,.163,.021)
  m.box(0,1.323,.117,1.373,.918,.216,material('ashlar','#bdb5a3'))
  m.obstacle(0,.171,1.59,.352)
}

function furnish(f){
  const oak=material('wood','#78553a')
  const pew=face(f,0,0,pi/2)
  for(const k of sides){
    for(let i=0;i<6;i++){
      const x=k*1.391,z=i*1.015-1.564
      pew.box(x,.592,z,1.393,1.014,.078,timber)
      pew.box(x,1.126,z,1.465,.074,.148,oak)
      pew.box(x,.512,z+.211,1.369,.075,.433,oak)
      for(const sign of sides){
        const u=x+sign*.655
        pew.box(u,.537,z+.273,.089,.916,.518,timber)
        pew.box(u,.988,z+.212,.104,.076,.469,oak)
      }
    }
    pew.obstacle(k*1.391,1.277,1.412,5.742)
  }
  // C15 font, C17 wooden pulpit. Keep the west crossing entirely
  // open between the south door and the two westernmost piers.
  const font=face(f,-5.644,-1.234)
  for(const [y,r,d,h] of [[.179,.584,.614,.241],[.311,.352,.454,.114],
    [.553,.232,.272,.417],[.867,.429,.22,.243],[1.129,.443,.446,.309],
    [1.308,.459,.455,.071]])font.cyl(0,y,0,r,d,h,ash,8,0,0,pi/8)
  font.cyl(0,1.345,0,.324,.324,.027,bed,16)
  font.obstacle(0,0,1.231,1.21)
  const pulpit=face(f,5.552,-1.832)
  pulpit.cyl(0,.522,0,.416,.418,.877,timber,8)
  pulpit.cyl(0,1.451,0,.637,.629,1.034,timber,8)
  pulpit.obstacle(0,0,1.267,1.279)
  for(let j=0;j<8;j++){
    const g=placed(pulpit,0,0,j*pi/4,.991)
    blindPanel(face(g,0,.579),{width:.409,height:.846,rise:.204,depth:.047,
      stone:'#8d6348',recess:'#54402c'})
    g.box(0,.977,.583,.55,.074,.177,oak)
  }
  f.box(11.921,.991,0,.824,.102,2.466,timber)
  f.box(11.921,.593,0,.773,.738,2.31,oak)
  f.obstacle(11.921,0,.829,2.468)
  for(const k of sides)f.box(11.92,.205,k*1.119,.831,.307,.174,timber)
  // The brasses occur in Kelly's account. Preserve their different
  // proportions, without conjectural lettering or heraldry.
  for(const [x,z,w,d] of [[7.669,-.363,1.231,.494],[9.485,.232,1.556,.782],
    [10.711,-.398,.435,.227]])f.box(x,.093,z,w,.012,d,'#a68756')
}
