import {placed,retain} from '../../core/placement.js'
import {facade} from '../../core/facade.js'
import {building} from '../../architecture/building.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {face,groundLevel,gradedSill,pi,sides} from '../../architecture/range.js'
import {fallPipe,eavesGutter} from '../../architecture/roofs/eavesIron.js'
import {mouldings} from '../../architecture/nearby.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {section,archPath} from '../../architecture/profiles.js'
import {revolve,samples} from '../../architecture/geometry/surfaces.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {jointedArch} from '../../architecture/masonry/jointedStone.js'
import {historicDoor} from '../../architecture/craft/historicDoor.js'
import {gardenIron} from '../../architecture/railings.js'
import {scroll,gate} from '../../architecture/craft/wrought.js'
import {stoneBalustrade} from '../../architecture/balustrade.js'
import {carving,rosette,garland,leaf,scroll as volute} from '../../architecture/ornament/relief.js'
import {ledge,fillet,cornice,light,stone,old,dress,iron} from '../../union/streetFabric.js'
import {recordFlag,laidFlags} from '../../survey/streetProfile.js'
import {world,angle} from '../../survey/southRoads.js'
import {parcel,lawn} from '../../landscape/cover.js'
import {standard,shrub} from '../../landscape/trees.js'

// Oxford Chronicle 11 October 1879 via Oxford History, Boys' High
// School, OXWOCPBA fig 10, NHLE 1047304, POX0202559 looking north.
// Google 2024-09 from [73.79,143.63] and [93.74,139.53] for surviving
// window orders, railings, steps, clock and lantern. Leave out the
// west additions of 1915 and 1935 and the later plaques on the porch.
const source='George Street, Oxford History, Boys’ High School. NHLE 1047304. OS 1900. POX0202559. Google September 2024.'
const inferred='Junction with the 1895 classrooms, stair lighting, porch doors, colours, glazing subdivisions, carving and garden.'
const tile=material('tile','#855445'),lead=material('lead','#555b5c'),bronze=material('brass','#be9b59')
const glass=material('glass','#3f4d51'),oak=material('wood','#4d342a'),ash=reliefColour(dress)
const archivolt=[[-.018,-.019],[-.018,.017],[.015,.049],[.041,.049],[.055,.033],
  [.074,.033],[.074,.064],[.092,.077],[.112,.077],[.128,.094],[.159,.094],[.181,.061],[.181,-.017]]

function surround(f,x,y,w,h,rise=0,z=0){
  const draw=mouldings(f)
  const b=y-h/2,t=y+h/2-rise,r=w/2
  const path=[[x-r,b],...(rise?archPath(x,t,r,rise):[[x-r,t],[x+r,t]]),[x+r,b]]
  section(path,archivolt.map(([a,b])=>[a,b+z]),(...p)=>draw(ash,...p))
}

// The school casements sit behind moulded stone jambs, with the
// transom running only as far as the next mullion. The lower row has
// a second, much larger arch over the whole window.
function classroom(f,id,x,y,w,h,n=3,lower=false,front=false){
  const t=y+h/2,b=y-h/2,step=w/n
  for(let i=0;i<n;i++){
    const u=x-w/2+step*(i+.5)
    light(f,id+'-'+i,u,y,step-.071,h,2,front?'segmental':'casement',6,iron)
    const rise=front?.23:0
    surround(f,u,y,step-.068,h,rise,-.024)
    if(i)f.box(u-step/2,y,.031,.124,h+.028,.251,dress)
    const v=y+h*.128
    f.box(u,v,.041,step+.019,.126,.256,dress)
    ledge(f,u,v-.04,step,fillet,.074,dress,.079)
  }
  ledge(f,x,b-.172,w+.382,fillet,.117,old,.196)
  f.box(x,b-.049,.055,w+.36,.074,.24,dress)
  if(lower){
    const r=w/2+.256,spring=t-.427
    const g=face(f,x,.148)
    jointedArch(g,{width:2*r,base:b-.159,spring,rise:r,band:.224,depth:.187,
      joint:.008,arris:.007,count:13,rows:5,palette:[ash,reliefColour(stone)]})
    if(x>0){
      g.box(0,t+.285,-.009,w+.094,.47,.064,old)
      for(const k of sides)rosette(g,{x:k*.745,y:t+.269,z:.032,size:.198,colour:dress})
    }
  }else if(front)surround(f,x,y,w+.101,h+.15)
}

function urn(f,x,y,z,r){
  revolve(f,ash,[[0,.93],[.17,.96],[.24,.76],[.45,.57],[.6,.68],[.68,.71],[.72,.567],
    ...samples(13,t=>[1.53-.94*Math.cos(.62+2.48*t),.953*Math.sin(.62+2.48*t)])]
    .map(([h,v])=>[y+h*r,v*r]),{x,z,steps:20,caps:true,creases:[1,4,6]})
}
function parapet(f,stations){
  stoneBalustrade(f,{stations,bed:()=>10.238,z:.012,stone,cap:dress,pierWidth:.643,
    collision:false,spacing:.314,pierFitting:(p,b,i)=>{
      const x=stations[i]
      urn(p,x,11.46,0,.165)
      rosette(p,{x,y:10.872,z:.329,size:.315,colour:dress})
    }})
  ledge(f,(stations[0]+stations.at(-1))/2,10.018,stations.at(-1)-stations[0]+.742,cornice,.097,old,.186)
}

function buttress(f,x,front){
  const dim=front?.577:.474
  f.box(x,4.54,.17,dim,10.961,.47,stone)
  f.box(x,.405,.267,dim+.134,1.632,.62,old)
  for(const y of [1.17,5.186,5.323,9.787])ledge(f,x,y,dim+.224,fillet,.467,dress,.418)
  if(front){
    f.box(x,7.233,.419,.32,2.341,.105,old)
    surround(f,x,7.26,.345,2.496,.172,.434)
    for(const k of sides)f.box(x+k*.254,8.759,.412,.607,.125,.273,dress,0,-k*.513)
    ledge(f,x,8.468,1.008,cornice,.271,dress,.25)
    ledge(f,x,9.217,.799,fillet,.44,dress,.382)
  }else f.box(x,9.315,.335,dim+.063,.181,.784,old,0,0,1.003)
}

// A single two-flight school stair in the projecting bay. The hall
// windows behind the porch are omitted, as is the hidden rear wall
// where the classrooms return from the SW corner.
function hall(p){
  const h=10.246,d=10.1,w=27.48
  const room=(id,x,z,width,depth,eaves,rise,wall)=>{
    const f=face(p,x,z)
    f.w=width
    return streetRange({id:'george/high-school/'+id,period:1907,source,inferred,depth,eaves,
      wall,frontDepth:.447,rearDepth:.437,gableEnds:sides,roof:{rise,cover:tile},eavesTrim:false},f)
  }
  const {front,rear,left,right}=room('hall',0,-5.56,w,d,h,4.55,stone)
  for(const k of sides){
    for(const v of [6.816,11.345]){
      const x=v*k
      classroom(front,'class-'+x,x,2.911,2.345,2.417,3,true,true)
      classroom(front,'hall-'+x,x,7.736,2.437,3.118,3,false,true)
    }
    const xs=[4.623*k,9.081*k,13.504*k]
    for(const u of xs)buttress(front,u,true)
    parapet(front,xs.sort((a,b)=>a-b))
    const x=k*9.139
    for(const y of [1.11,5.083,5.328])
      ledge(front,x,y,9.17,fillet,.113,y===1.11?old:dress,.114)
    if(k<0)fallPipe(front,-13.236,10,.043,.355)
    // Broad weathered chimney stacks break into the end gables.
    for(let j=-1;j<=1;j++)p.box(k*13.497,13.493,-10.61+j*.473,.686,5.703,.456,stone)
    for(const y of [15.981,16.259])p.box(k*13.497,y,-10.61,.86,.179,1.66,dress)
  }
  const end=left
  for(const x of [-3.017,0,3.017]){
    classroom(end,'class-'+x,x,2.897,1.784,2.32,2)
    classroom(end,'stair-'+x,x,7.491,1.824,3.116,2)
  }
  for(const y of [1.11,5.083,5.328,9.976])ledge(end,0,y,d,fillet,.113,dress,.142)
  end.cyl(0,11.618,.068,.841,.841,.184,dress,36,0,pi/2)
  end.cyl(0,11.618,.177,.633,.633,.094,glass,36,0,pi/2)
  for(const k of sides)end.box(0,11.618,.222,1.385,.092,.174,dress,0,k*pi/4)
  // The 1895 classrooms interrupt the rear rhythm of five bays.
  for(let i=-2;i<=2;i++){
    const x=3.892*i-.537
    classroom(rear,'lower-'+i,x,2.813,2.283,2.68)
    classroom(rear,'upper-'+i,x,7.429,2.412,3.523)
  }
  for(let i=0;i<=5;i++)buttress(rear,-10.269+i*3.892,false)
  for(const y of [.957,4.876])ledge(rear,0,y,w,fillet,.069,old,.078)
  eavesGutter(rear,w,h-.084)
  for(const x of [-12.712,4.64,13.425])fallPipe(rear,x,h-.084,.098)
  for(const y of [2.24,4.904,7.604])classroom(right,'landing-'+y,-3.478,y,1.856,1.962,2)
  const rooms=room('classrooms',14.93,-15.66,8.814,5.267,9.572,2.471,old)
  for(const x of [-2.177,2.177])for(const y of [2.735,7.013])
    classroom(rooms.rear,'classroom-'+x+'-'+y,x,y,2.592,2.793)
  for(const x of [-4.12,0,4.12])buttress(rooms.rear,x,false)
  for(const k of sides)for(const y of [2.735,7.013])
    classroom(rooms.ends[k],'end-'+y,0,y,2.135,2.793)
  eavesGutter(rooms.rear,8.814,9.471)
  fallPipe(rooms.rear,3.688,9.471,.12)
  const stair=room('west-stair',16.178,-10.653,4.876,5.007,9.572,2.59,old)
  for(const y of [2.054,4.483,6.951])classroom(stair.right,'landing-'+y,0,y,1.873,1.83,2)
  historicDoor(stair.front,{id:'west-entry',x:-.965,sill:gradedSill(stair.front,-.965,1.36),
    width:1.36,height:2.75,paint:oak,trim:dress,head:'segmental'})
  classroom(stair.front,'stair',.927,6.71,1.581,2.613,2)
  const ins=face(rear,10.86,.212)
  ins.box(0,1.467,0,1.51,.973,.218,old)
  for(const [i,line] of ['THIS STONE WAS LAID BY','H.R.H. PRINCE LEOPOLD','APRIL 13 1880',
    'IN THE MAYORALTY OF','JOHN GALPIN'].entries())
    ins.sign(line,0,1.783-i*.154,.113,1.328,.129,'#bcaa8d','#574731')
}

// Three independent rings. Stone fills the entire thickness down to
// each intrados. Thin cut V joints follow radii, including the key.
function arcade(p,model,level){
  const spring=level+2.642,top=5.379
  const widths=[[-2.937,.849],[0,1.196],[2.937,.849]]
  const q=mouldings(p),trace=stoneTrace(q)
  const back=face(p,0,-3.174)
  back.cut=facade(back,9.12,top,-1.13,stone,.41)
  const doors=model.elevation('porch',back,{width:9.12,base:-1.13,top})
  p.box(0,2.071,-4.522,9.12,6.611,2.076,stone)
  p.block(0,-4.367,9.12,2.386)
  for(const [i,[x,r]] of widths.entries()){
    const k=face(p,x,.123)
    const arch=jointedArch(k,{width:2*r,base:level-.03,spring,band:.255,count:i===1?17:13,
      rows:7,depth:.962,joint:.007,arris:.006,tolerance:.0015})
    const l=i===0?-4.56:(x-r+widths[i-1][0]+widths[i-1][1])/2
    const a=i===2?4.56:(x+r+widths[i+1][0]-widths[i+1][1])/2
    const opening=arch.intrados.map(([u,y])=>[u+x,y])
    const outline=[[l,level-.07],[x-r,level-.07],...opening,[x+r,level-.07],[a,level-.07],[a,top],[l,top]]
    for(const z of [.016,-.788])trace.plane(reliefColour(stone),z,outline)
    trace.bevel(reliefColour(stone),outline,.016,outline,-.788)
    section(opening,archivolt.map(([u,z])=>[u,z+.128]),(...a)=>q(ash,...a))
    historicDoor(doors,{x,id:'entrance-'+i,sill:level+.031,width:r*1.648,height:2.857,
      paired:i===1,kind:'panelled',head:'round',paint:oak,trim:dress,z:-.247,hardware:'brass'})
    for(const t of [-1,1])p.box(x+t*(r+.213),level+.11,-.361,.393,.254,.986,old)
  }
  for(const x of [-4.17,-1.65,1.65,4.17]){
    p.obstacle(x,-.345,.799,1.097)
    for(const y of [level+.288,spring-.249])ledge(p,x,y,.864,fillet,.239,dress,.371)
    p.box(x,spring-.142,.212,.808,.105,.12,dress)
    p.box(x,(5.155+spring)/2,.114,.354,5.155-spring,.238,stone)
    rosette(p,{x,y:4.767,z:.242,size:.247,colour:dress})
  }
  for(const k of sides){
    p.box(k*4.25,(top-.76)/2,-1.72,.62,top+.76,3.44,stone)
    p.obstacle(k*4.25,-1.72,.621,3.44)
    for(const y of [level+.117,spring-.21])p.box(k*4.25,y,-1.63,.847,.12,3.23,dress)
  }
  for(let j=-3;j<=3;j++)p.box(j*1.353,5.14,-1.938,.151,.34,2.599,oak)
  for(let i=0;i<21;i++)p.box(0,5.319,-.771-i*.119,8.165,.111,.116,oak)
}

function dial(f){
  const y=13.356,z=.433
  f.box(0,y,.186,2.631,2.447,.39,dress)
  f.box(0,y,.389,2.278,2.192,.061,material('paint','#465868'))
  for(const k of sides)for(const j of sides)rosette(f,{x:k*.882,y:y+j*.835,z:.448,size:.209,colour:bronze})
  for(const [r,d,c] of [[1.024,.017,dress],[.954,.063,'#e5dac1'],[.723,.092,bronze],[.666,.108,'#3f5762']])
    f.cyl(0,y,z+d,r,r,.042,c,72,0,pi/2)
  const ring=retain(f,'clock-dial')
  for(let i=0;i<60;i++){
    const t=i*pi/30,d=i%5?.022:.041
    ring.box(.934*Math.sin(t),y+.934*Math.cos(t),z+.094,.009,d,.012,iron,0,-t)
    if(i%5===0){
      const n=i/5
      const numeral=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][n]
      for(let j=0;j<numeral.length;j++){
        const u=(j-(numeral.length-1)/2)*.064,c=numeral[j]
        for(const k of c==='I'?[0]:sides){
          const a=t+(c==='X'?0:u*.092)+(c==='V'?k*.039:0)
          const v=u+(c==='V'?k*.029:0)
          ring.box(.823*Math.sin(t)+v*Math.cos(t),y+.823*Math.cos(t)-v*Math.sin(t),z+.101,
            .014,.143,.022,iron,0,-a-k*.307)
        }
      }
      ring.box(.438*Math.sin(t),y+.438*Math.cos(t),z+.146,.047,.317,.031,bronze,0,-t)
    }
  }
  for(const [x,h,d] of [[-.737,-.406,.033],[.323,.464,.049]]){
    ring.beam(0,y,z+.177,x,y+h,z+.177,d,iron)
    ring.cyl(x*.69,y+.69*h,z+.186,.064,.064,.034,bronze,12,0,pi/2)
  }
  ring.cyl(0,y,z+.208,.096,.096,.107,bronze,24,0,pi/2)
  for(const k of sides){
    f.box(k*1.391,12.786,.187,.213,3.411,.417,dress)
    for(let j=0;j<11;j++)f.box(k*1.179,12.34+j*.197,.422,.106,.106,.089,old)
    for(let j=0;j<3;j++)volute(f,{x:k*1.846,y:11.84+j*.78,z:.079,size:.612,colour:dress,angle:k*j*pi})
    f.sign(k>0?'80':'18',k*1.637,11.078,.311,.526,.41,'#d9c4a2','#6c563e')
  }
  for(const y of [11.013,12.007,14.409])ledge(f,0,y,3.091,fillet,.374,dress,.26)
  // The city ox stands over the water on a small shield under the dial.
  const relief=carving(f,{y:11.592,z:.127,colour:ash})
  relief.slab([[-.806,.362],[.806,.362],[.695,-.183],[0,-.478],[-.695,-.183]],0,.092,.038)
  for(const k of sides){
    relief.tube(samples(15,t=>[t*1.14-.57,-.208+.069*k+.024*Math.sin(4*pi*t),.12]),.023)
    for(const j of sides)relief.tube([[.291*k,.066,.119],[.317*k+j*.063,-.12,.144]],.029)
  }
  relief.oval(.014,.105,.13,.396,.154,.096,16)
  relief.oval(-.401,.162,.132,.131,.118,.073,12)
  relief.tube([[.337,.171,.12],[.472,.219,.134],[.501,-.019,.138]],.02)
  for(const k of sides)relief.tube([[-.426,.173,.134],[-.437+.122*k,.281,.149],[-.433+.152*k,.322,.168]],.017)
  rosette(f,{y:14.923,z:.171,size:.491,colour:dress})
}

// The square leaded curb masks the intersection with the valley.
// Two successively smaller octagons, a rolled cap and a weathercock.
function lantern(p){
  const g=face(p,0,-8.721)
  g.box(0,14.299,0,2.089,2.419,2.089,lead)
  for(const [foot,r,h] of [[15.214,1.087,1.683],[17.469,.777,1.256]]){
    const width=2*r*Math.tan(pi/8)
    for(let i=0;i<8;i++){
      const t=i*pi/4
      const side=face(g,r*Math.sin(t),r*Math.cos(t),t)
      side.box(0,foot+h/2,-.057,width,h,.112,glass)
      for(const k of sides)side.box(k*(width/2-.024),foot+h/2,.023,.093,h,.149,lead)
      for(const y of [foot,foot+.118,foot+h-.093,foot+h])side.box(0,y,.036,width+.073,.103,.158,lead)
      for(const x of [-.22,0,.22])side.box(x,foot+h/2,.027,.016,h-.177,.021,iron)
    }
    revolve(g,reliefColour(lead),[[h-.031,1.091],[h+.063,1.194],[h+.119,1.194],
      [h+.13,1.078],[h+.24,1.034],[h+.52,.706],[h+.617,.647]].map(([a,b])=>[a+foot,b*r]),
      {steps:8,start:pi/8,faceted:true,caps:true})
  }
  revolve(g,reliefColour(lead),[[19.205,.583],[19.342,.438],[19.487,.233],[19.693,.09],[19.843,.123],
    [19.932,.119],[20.049,.051],[20.312,.041]],{steps:16,caps:true})
  g.cyl(0,20.525,0,.029,.035,1.369,iron,12)
  g.box(0,20.593,0,1.315,.047,.052,iron)
  g.box(0,20.594,0,.052,.047,1.199,iron)
  const vane=carving(g,{y:20.994,colour:bronze})
  vane.slab([[-.49,.067],[-.176,.141],[.066,.029],[.522,.169],[.474,0],[.552,-.164],
    [.065,-.024],[-.183,-.14]],-.019,.038,.007)
}

function stairTower(p,level){
  const width=9.12,eaves=10.431,depth=5.56
  p.w=width
  const model=building(p,{id:'george/high-school/porch',period:1907,width,depth,eaves,
    wall:stone,roof:{rise:5.176,cover:tile},source,inferred})
  arcade(p,model,level)
  p.box(0,7.905,-2.998,width-.782,eaves-5.379,depth-.436,stone)
  const high=face(p,0,0)
  high.cut=facade(high,width,eaves,5.379,stone,.443)
  const f=model.elevation('stair-window',high,{base:5.379})
  // The tall centre light interrupts the second transom. Its upper
  // segment is separate from the little pair above the spring.
  for(const k of sides){
    const cheek=face(p,k*width/2,-2.998,k*pi/2)
    cheek.cut=facade(cheek,depth-.436,eaves,5.379,stone,.398)
    model.elevation('cheek-'+k,cheek,{base:5.379,width:depth-.436})
    parapet(cheek,[-2.263,2.27])
    for(const y of [5.013,5.237])ledge(cheek,0,y,5.547,fillet,.058,dress,.166)
    for(let j=0;j<2;j++)classroom(f,'stair-'+k+'-'+j,k*(.913+j*.663),7.793,.662,3.712,1)
    f.box(k*2.238,7.791,.086,.301,4.535,.393,dress)
    for(let j=0;j<4;j++)f.box(k*(2.134+j*.065),7.502,.302,.014,3.324,.052,old)
    const x=k*3.404
    f.box(x,7.707,.051,1.168,1.447,.198,old)
    surround(f,x,7.722,.953,1.363,0,.139)
    for(const j of sides)f.box(x+.332*j,8.727,.158,.813,.127,.189,dress,0,-j*.492)
    ledge(f,x,8.426,1.481,fillet,.21,dress,.217)
    ledge(f,x,6.891,1.325,fillet,.207,dress,.2)
    garland(f,{x,y:9.591,width:1.681,drop:.352,count:13,colour:dress})
    rosette(f,{x,y:8.975,z:.125,size:.252,colour:dress})
    leaf(f,{x,y:6.9,z:.217,size:.61,angle:pi,colour:dress})
    for(let j=-1;j<=1;j++)rosette(f,{x:x+j*.233,y:7.772,z:.167,size:.184,colour:dress})
  }
  light(f,'centre',0,7.517,1.118,3.193,4,'fan',8,iron)
  surround(f,0,7.517,1.118,3.193,.559)
  for(const k of sides)light(f,'overlight-'+k,k*.263,9.433,.435,.393,2,'fixed',2,iron)
  surround(f,0,7.807,4.096,3.945)
  f.box(0,5.731,.097,4.813,.245,.432,dress)
  ledge(f,0,5.484,4.742,fillet,.305,dress,.296)
  for(const y of [5.034,5.228,9.892,10.189])ledge(f,0,y,9.378,y>10?cornice:fillet,.242,dress,.315)
  p.gable(0,eaves,-4.692,9.384,5.176,width,stone,pi/2)
  for(const k of sides){
    p.box(k*2.318,13.05,-4.661,7.096,.146,9.461,tile,0,-k*.845)
    p.box(k*2.301,13.108,.087,7.178,.226,.387,old,0,-k*.845)
    for(const x of [2.307,4.119]){
      const h=(4.56-x)*1.131
      p.box(k*x,eaves+h/2,-.093,.254,h+.129,.536,dress)
      urn(p,k*x,eaves+h+.067,-.093,.131)
    }
  }
  dial(f)
  lantern(p)
}

function gateway(f,x,y,tall=false){
  const top=y+(tall?2.688:2.252)
  const n=tall?6:5,w=tall?.857:.71,h=(top-y)/n
  f.box(x,y-.235,0,w+.112,.89,w+.113,old)
  f.box(x,(y+top)/2,0,w-.06,top-y,w-.06,stone)
  for(let j=0;j<n;j++){
    const d=j%2?.011:.036
    f.box(x,y+(j+.5)*h,0,w+d,h-.007,w+d,dress)
    f.box(x,y+(j+.5)*h,(w+d)/2,w-.135,h-.077,.046,stone)
  }
  for(const [u,t,r] of [[-.061,.087,.122],[.076,.119,.21],[.171,.062,.277]])
    f.box(x,top+u,0,w+r,t,w+r,old)
  f.cyl(x,top+.33,0,.151,(w+.15)/Math.SQRT2,.316,old,4,0,0,pi/4)
  urn(f,x,top+.489,0,tall?.231:.182)
  f.obstacle(x,0,w+.061,w+.061)
}
function railing(p){
  const rail=face(p,0,8.7836)
  for(const [i,stations] of [[0,[-26.404,-18.534,-10.06,-2.1]],[1,[2.1,7.04,11.31]]]){
    for(const [j,x] of stations.entries()){
      gateway(rail,x,groundLevel(rail,x,0)+.09,Math.abs(x)===2.1)
      if(!j)continue
      const a=stations[j-1],w=x-a,u=(x+a)/2,b=groundLevel(rail,u,0)+.707
      rail.box(u,b/2-.544,0,w,b+1.088,.406,stone)
      rail.box(u,b+.018,0,w,.116,.479,old)
      rail.obstacle(u,0,w,.418)
      for(let side=0;side<2;side++){
        gardenIron(rail,{x:a+w*(side+.5)/2,width:w/2-.38,bed:b+.078,top:b+1.426,hand:i?1:-1})
      }
      // Riveted returns take the two short rails straight into the
      // piers, past the scroll panel between them.
      for(const y of [b+.132,b+1.312]){
        rail.box(u,y,0,.572,.023,.039,iron)
        for(const k of sides)rail.box(u+k*(w/2-.289),y,0,.138,.024,.043,iron)
      }
      rail.box(u,b+.723,0,.039,1.205,.057,iron)
      for(const k of sides)for(const j of sides){
        const y=b+.723+j*.206
        scroll(rail,{x:u+k*.121,y,z:.052,radius:.102,start:pi*(1-k)/2,hand:k*j,to:[u,b+.733,.052]})
        scroll(rail,{x:u+k*.119,y:y+j*.227,z:.052,radius:.118,hand:-k*j,to:[u,y,.052]})
      }
    }
  }
  for(const k of sides)rail.obstacle(k*1.57,-.796,.168,1.545)
  gate(placed(rail,0,0,0,groundLevel(rail,0,0)+.491),{width:3.134,height:1.906,open:-pi/2})
}

// Register each landing and tread in the same position as its nosing.
// Rise follows the measured local ground at the two ends of each stone.
// The side bays beside the broad upper flight have their own level feet.
function steps(f,line,x,a,b,w,y){
  f.box(x,y/2-.454,(a+b)/2,w,y+.81,b-a,old)
  const n=Math.ceil(w/1.186),m=Math.ceil((b-a)/.769),u=w/n,d=(b-a)/m
  for(let i=0;i<n;i++){
    const X=x-w/2+u*(i+.5)
    for(let j=0;j<m;j++){
      const z=a+d*(j+.5)
      f.box(X,y-.045,z+.01,u-.004,.09,d+.017,dress)
      const [A,B]=world(...f.survey(X,z)),yaw=f.yaw-angle,rise=y-groundLevel(f,X,z-d/2),back=y-groundLevel(f,X,z+d/2)
      laidFlags.push([A,B,Math.cos(yaw),Math.sin(yaw),u/2+.007,d/2,0,rise,back])
      recordFlag?.(A,B,yaw,u-.006,d,0,line,true,rise,back)
    }
    f.box(X,y-.027,b+.019,u-.004,.038,.037,old)
  }
}
function forecourt(s,p){
  const foot=groundLevel(p,0,8.967)+.114,top=foot+.292
  const landing=Math.max(top+.748,groundLevel(p,0,0)+.857)
  const line=[p.survey(0,9.723),p.survey(0,-3.163)]
  steps(p,line,0,9.017,9.723,2.971,foot)
  for(let j=0;j<2;j++)steps(p,line,0,8.291+j*.363,8.654+j*.363,2.971,top-.146*j)
  const rise=(landing-top)/5
  for(let j=0;j<5;j++)steps(p,line,0,.136+j*.338,.474+j*.338,8.109,landing-rise*j)
  steps(p,line,0,-3.163,-.858,7.747,landing)
  for(const [x,w] of [[-2.937,1.685],[0,2.384],[2.937,1.685]])steps(p,line,x,-.858,.136,w,landing)
  steps(p,line,0,1.826,8.291,3.148,top)
  for(const k of sides){
    p.box(k*4.178,landing/2-.421,.98,.293,landing+1.018,1.916,stone)
    p.box(k*4.178,landing+.143,.98,.349,.127,1.953,old)
    p.obstacle(k*4.178,.98,.328,1.95)
    p.box(k*1.638,top/2-.136,5.059,.113,top+.326,6.532,old)
  }
  for(const [lo,hi] of [[-26.9,-1.707],[1.707,11.315]]){
    parcel([[lo,-5.53],[hi,-5.53],[hi,8.715],[lo,8.715]].map(q=>p.survey(...q)),lawn)
  }
  // The east garden has room for the high crown seen over the gate.
  // Keep a clear view between the end bay and the neighbouring inn.
  for(const [x,z,h,t] of [[-18.36,2.735,13.071,'lime'],[-21.34,-2.069,6.8,'holly'],[10.63,2.136,5.357,'yew']])
    standard(s,...p.survey(x,z),h,t,{spread:.86})
  for(const k of sides){
    for(let j=0;j<8;j++)shrub(s,...p.survey(k*(5.334+j*.993),-3.628+.213*Math.cos(j)),1.269+.41*Math.cos(j*1.73))
    for(let j=0;j<9;j++)shrub(s,...p.survey(k*(2.839+j*.798),6.938+.38*Math.sin(j)),.681+.16*Math.cos(j*1.46))
  }
  for(let j=0;j<11;j++)shrub(s,...p.survey(-23.14,-3.614+j*.912),1.341+.394*Math.cos(j*.86))
  railing(p)
  return landing
}

export function georgeHighSchool(s){
  const p=face(s.level(73,159.8),73,159.8,Math.atan2(145.76-153.571,59.8-97.4))
  const level=forecourt(s,p)
  hall(p)
  stairTower(p,level)
}
