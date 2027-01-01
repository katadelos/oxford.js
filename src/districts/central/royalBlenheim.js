// 1914. Oxford Heritage Walks 5 p.6, Quinton. Taunt POX0105789
// (HWT 14748, 1907) from the Cape corner for the entrance, glazed
// dado, relieving arches, lamp and upper light. Oxford Drinker,
// "Tales from the Royal Blenheim" (2023), opening photograph for
// the surviving paired jetties, rakes, tile hanging and sash groups.
// Keep Hanley's square room and the last boot shop as party lines.
import {bearing,origin,plan,rise} from '../../survey/royalBlenheim.js'
import {placed} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {face,pi,sides,stack} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {gableFace} from '../../architecture/gable.js'
import {masonryAssembly} from '../../architecture/geometry/assembly.js'
import {prism} from '../../architecture/geometry/solids.js'
import {roofPlanes,roofFootprint} from '../../architecture/roofs/roofPlanes.js'
import {gutter,downpipe,tiles} from '../../architecture/roofs/rainwater.js'
import {timber,brace,bressummer,corbel,pendant} from '../../architecture/craft/timber.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {picture} from '../../architecture/sittingRoom.js'
import {settleBack} from '../north/lambRooms.js'
import {frontage} from './royalBlenheimFront.js'
import {royalBlenheimBar} from './royalBlenheimBar.js'

const brick=material('brick','#ab553a'),cream=material('paint','#eee0c5')
const lime=material('render','#ebdec1'),plaster=material('render','#dfc294')
const oak=material('wood','#36241d'),walnut=material('wood','#683c26')
const iron=material('iron','#383334'),clay='#834636'
const eaves=7.92,peak=11.61,base=3.886
const [A,B,C,D,E,F,G]=plan
const mid=([x,z],[u,v])=>[(x+u)/2,(z+v)/2]
const width=([x,z],[u,v])=>Math.hypot(u-x,v-z)
function plane(f,a,b){
  const q=face(f,...mid(a,b),Math.atan2(a[1]-b[1],b[0]-a[0]))
  q.w=width(a,b)
  return q
}

function sash(p,id,x,y,w,h){
  p.opening({id,x,y,width:w,height:h,kind:'sash',lights:3,rows:4,trim:cream,sill:false})
  p.box(x,y-h/2-.027,.051,w+.187,.088,.226,oak)
  p.box(x,y+h/2+.035,.057,w+.18,.085,.193,oak)
  for(const k of sides)p.box(x+k*(w/2+.039),y,.029,.079,h,.14,oak)
  course(p,reliefColour(cream),[[x-w/2-.049,y-h/2+.011,.104],[x+w/2+.049,y-h/2+.011,.104]],
    profile(0,-.022).projection(.06).drip(.011,.005).projection(.009).fillet(.021).weather(.08,.013).points)
}

// The outer principals meet over a tall single sash. The sunk braces
// return to that same pair of jambs below the first-floor windows.
function jetty(model,p,name,x){
  const g=face(p,x,.352),a=2.205,h=peak-eaves
  gableFace(g,{width:2*a,base:4.198,eaves,rise:h,wall:lime,thickness:.43})
  const q=model.elevation(name+'-jetty',g,{width:2*a,base:4.198,top:peak,wall:lime})
  for(const i of [-1,0,1])sash(q,'room-'+(i+1),i*1.287,6.387,1.006,1.976)
  sash(q,'loft',0,8.996,1.09,1.798)
  const tie=(x,y,X,Y,w,z=.078)=>timber(q,[x,y,z],[X,Y,z],{width:w,depth:.137,colour:oak,chamfer:.012})
  for(const y of [5.223,7.501,7.953])tie(-a,y,a,y,.143)
  bressummer(q,{width:2*a+.114,y:4.251,z:.065,height:.212,colour:oak})
  for(const k of sides){
    const l=k*(a-.102)
    tie(l,4.22,l,7.97,.19)
    tie(k*.645,4.286,k*.645,7.9,.141)
    tie(k*.661,8.015,k*.661,10.408,.137)
    tie(k*2.286,7.738,0,11.586,.19,.205)
    tie(k*2.289,7.806,0,11.656,.047,.291)
    for(const y of [4.392,5.211,7.535,7.908])q.cyl(l,y,.157,.019,.019,.023,walnut,10,0,pi/2)
    brace(q,[k*1.978,8.013,.069],[k*1.1,8.247,.069],[k*.657,9.693,.069],{width:.131,colour:oak})
    brace(q,[k*.662,10.193,.065],[k*.281,10.24,.065],[0,10.903,.065],{width:.111,colour:oak})
    for(const u of [.645,2.099]){
      corbel(q,{x:k*u,y:4.155,z:-.352,depth:.468,height:.641,width:.194,colour:oak})
      pendant(q,k*u,4.149,.067,{radius:.091,length:.305,colour:oak})
    }
    for(const t of [.4,.82,1.27,1.75])q.box(k*t,4.154,-.136,.107,.172,.527,oak)
    for(const j of [0,1]){
      const u=k*(.05+j*.646)
      brace(q,[u,4.345,.07],[u+k*.14,4.954,.07],[u+k*.591,5.194,.07],{width:.104,colour:oak})
    }
    tie(k*1.394,4.289,k*1.394,5.19,.109)
    tie(k*1.374,4.32,l,5.167,.1)
  }
  tie(0,4.331,0,5.213,.104)
  tie(-.944,10.019,.944,10.019,.126)
  tie(0,10.026,0,11.418,.146)
  q.cyl(0,11.701,.244,.039,.124,.425,oak,8)
  q.ball(0,11.925,.244,.071,.074,.071,oak)
  q.cyl(0,12.041,.244,.008,.052,.174,oak,8)
}

function upper(model,f,name,hand,wings){
  const a=f.w/2
  const p=model.elevation(name+'-rooms',f,{width:f.w,base,top:eaves,skin:true,wall:lime})
  const post=x=>timber(p,[x,4.149,.057],[x,eaves,.057],{width:.147,depth:.129,colour:oak})
  const room=(id,x,w)=>sash(p,id,x,6.216,w,2.181)
  for(const y of [4.291,5.02,7.468,7.891])p.box(0,y,.055,f.w+.093,.153,.146,oak)
  for(const k of sides)post(k*(a-.073))
  if(!hand)room('corner',0,1.247)
  else{
    const at=d=>hand*(d-a)
    room('return',at(.685),.815)
    for(const d of [5.597,7.66,9.641])post(at(d))
    for(const [i,d] of [6.63,8.65,10.698].entries()){
      room('rear-'+i,at(d),1.134)
      for(const k of sides)brace(p,[at(d),4.333,.073],[at(d+k*.219),4.8,.073],[at(d+k*.877),5.025,.073],{width:.118,colour:oak})
    }
    const x=at(3.373)
    jetty(model,p,name,x)
    const [u,v]=f.point(x,-1.623)
    wings.push({x:u,z:v,yaw:f.yaw+bearing+pi/2,width:4.85,depth:4.78,y:7.754,rise:3.998})
    // Stop the gutter each side of the projecting truss.
    for(const [l,r] of [[-a,x-2.267],[x+2.267,a]]){
      if(r>l)gutter(p,{path:[[l,7.813,.154],[r,7.798,.154]]})
    }
    const d=at(7.76)
    downpipe(p,{path:[[d,7.541,.209],[d,4.53,.209],[d,4.322,.357],[d,3.658,.357],[d,3.478,.143],
      [d,.251,.143],[d,.16,.223]],radius:.047})
  }
  // Fish-scale hanging at the low eaves above the corner windows.
  for(let j=0;j<4;j++){
    const n=Math.ceil(f.w/.182),w=f.w/n
    for(let i=0;i<n+j%2;i++){
      const x=(i+.5-(n+j%2)/2)*w
      if(hand&&Math.abs(x-hand*(3.373-a))<2.182)continue
      const u=Math.max(-a,x-w/2),v=Math.min(a,x+w/2)
      const t=(u+v)/2,y=7.536+j*.106
      p.box(t,y+.035,.139,v-u-.003,.127,.032,clay,0,0,-.118)
      p.cyl(t,y-.017,.147,(v-u)/2-.002,(v-u)/2-.002,.021,'#924937',8,0,pi/2)
    }
  }
  const w=f.w
  p.box(0,3.893,.08,w+.09,.56,.283,'#48241e')
  for(const y of [3.593,4.179])course(p,reliefColour(oak),[[-a-.064,y,.148],[a+.064,y,.148]],
    profile(-.056,-.059).projection(.149).ovolo(.021,.026).fillet(.014).astragal(.009).weather(.091,.047).points)
  for(const y of [3.669,4.102])p.box(0,y,.226,w,.009,.009,'#dbb471')
  const label=hand?'THE ROYAL BLENHEIM':'ROYAL BLENHEIM'
  p.sign(label,hand?hand*((7.859+w)/2-a):.119,3.884,.226,hand?w-8.184:2.194,.384,'#48241e','#f0cf87')
  for(const k of sides){
    p.box(k*(a-.044),3.884,.226,.077,.483,.016,oak)
    for(const y of [3.693,4.075])p.cyl(k*(a-.044),y,.238,.011,.011,.009,'#c39c5f',8,0,pi/2)
  }
}

function roof(f,wings){
  const point=([x,z],y=eaves+.079)=>[x,y,z]
  const joint=mid([-6.895,0],F),end=mid(D,E),tail=mid(A,G)
  const h=11.325,j=point(joint,h),r=point(end,h),s=point(tail,h)
  const [a,b,c,d,e,g,t]=plan.map(p=>point(p))
  const stacks=[[5.844,-3.473,3],[-4.509,-4.045,3],[-7.801,-11.814,2]]
  roofPlanes(f,{faces:[[a,b,j,s],[b,c,j],[c,d,r,j],[e,g,j,r],[g,t,s,j],
    // A little extra cover at the wall plate.
    [a,b,[b[0]-.224,7.792,b[2]+.094],[a[0]-.224,7.792,a[2]+.094]],
    [c,d,[d[0],7.792,.246],[c[0],7.792,.246]]],
    wings,colour:clay,thickness:.13,openings:stacks.map(([x,z,n])=>({
      plan:roofFootprint({x,z,width:n*.388+.17,depth:.736}),apron:.131,upstand:.169}))})
  for(const [x,z,n] of stacks)stack(f,x,h-.085,z,n,brick)
  for(const [start,stop] of [[D,E],[G,A]]){
    const p=plane(f,start,stop)
    p.gable(0,eaves,-.114,.229,h-eaves,p.w,brick,pi/2)
  }
  for(const [a,b] of [[s,j],[j,r]])tiles(f,{path:[a,b],radius:.127})
}

function room(f){
  const p=placed(f,0,0,0,rise)
  // Board ends stop on the two distinct angles of the window wall.
  const edge=z=>z>B[1]?C[0]+z*(B[0]-C[0])/B[1]:B[0]+(z-B[1])*(A[0]-B[0])/(A[1]-B[1])
  const shades=['#a1744f','#926342','#a47552','#976d47','#966744'].map(c=>material('floorboard',c))
  for(let i=0;i<50;i++){
    const z=-.16*(i+.5),l=edge(z)+(z>B[1]?.424:.197)
    let x=l
    for(let j=0;x<6.475;j++){
      const u=Math.min(6.485,x+(j?3.78:1.188+(i*7%5)*.518))
      p.box((x+u)/2,-.023,z,u-x-.002,.046,.158,shades[(i+3*j)%5])
      for(const k of sides)p.cyl(u-.038,.0002,z+k*.047,.003,.003,.001,iron,8)
      x=u
    }
  }
  const west=edge(-8.13)+.28
  p.box((west+F[0])/2,1.775,-7.97,F[0]-west,3.55,.32,plaster)
  p.obstacle((west+F[0])/2,-7.97,F[0]-west,.32)
  // The service rooms at the back are closed. A door faces down
  // the open strip past the west table rather than into the dresser.
  const back=face(p,0,-7.809)
  for(const [l,r] of [[west+.314,-8.477],[-7.257,-2.594],[2.594,6.36]]){
    const n=Math.ceil((r-l)/.536),d=(r-l)/n
    for(let i=0;i<n;i++){
      const x=l+(i+.5)*d
      back.box(x,.515,.017,d-.003,1.03,.035,walnut)
      back.box(x,.524,.036,d-.097,.813,.017,oak)
      back.box(x,.524,.044,d-.126,.784,.016,walnut)
    }
    back.box((l+r)/2,1.04,.056,r-l,.073,.114,oak)
  }
  for(const k of sides)picture(back,k*4.648,1.998,0,k<0?2:0,1.527,2.858)
  back.box(-7.866,1.109,.026,1.164,2.218,.077,oak)
  for(const k of sides){
    for(const y of [.606,1.616])back.box(-7.866+k*.246,y,.074,.4,.883,.031,walnut)
    back.box(-7.866+k*.567,1.131,.072,.09,2.263,.071,walnut)
  }
  back.ball(-7.471,1.106,.128,.038,.038,.046,'#c29953')
  for(const [a,b] of [[A,B],[B,C],[C,D],[D,E]]){
    const q=plane(p,a,b)
    q.box(0,3.464,-.339,q.w,.164,.105,oak)
    q.box(0,3.404,-.367,q.w,.043,.117,walnut)
    q.box(0,3.317,-.329,q.w,.048,.059,oak)
    if(a===B)continue
    for(const y of [.087,.942])q.box(0,y,-.343,q.w,y<.1?.174:.074,.063,walnut)
    const n=Math.ceil(q.w/.44)
    for(let i=0;i<n;i++){
      const x=q.w*((i+.5)/n-.5)
      q.box(x,.54,-.333,q.w/n-.002,.764,.032,walnut)
      q.box(x,.54,-.351,q.w/n-.078,.641,.011,oak)
      q.box(x,.54,-.359,q.w/n-.096,.623,.014,walnut)
    }
  }
  for(const x of [-6.37,-2.748,2.731,5.927]){
    const t=x<C[0]?(x-C[0])*B[1]/(B[0]-C[0])-.344:-.331
    p.box(x,3.464,(t-7.81)/2,.198,.172,t+7.81,walnut)
    p.box(x,3.376,(t-7.81)/2,.224,.032,t+7.81,oak)
  }
  // A low settle fits below the west lights, facing the game table.
  const seat=face(plane(p,A,B),width(A,B)/2-4.103,-.371,pi)
  settleBack(seat,2.997)
  seat.obstacle(0,.277,2.997,.554)
  seat.box(0,.751,.054,2.997,.678,.078,oak)
  seat.box(0,.425,.282,2.997,.056,.526,walnut)
  seat.box(0,.23,.423,2.994,.36,.046,oak)
  seat.box(0,.056,.444,2.994,.107,.067,walnut)
  seat.box(0,1.11,.06,2.997,.063,.145,walnut)
  for(const k of sides){
    seat.box(k*1.459,.322,.239,.077,.644,.422,walnut)
    seat.box(k*1.459,.682,.286,.097,.066,.482,oak)
  }
  const end=face(p,D[0]-.321,-5.594,-pi/2)
  picture(end,0,1.984,0,3,1.627,2.818)
  end.box(-.104,2.841,.021,4.327,.073,.049,walnut)
  back.box((west+6.36)/2,2.855,.021,6.36-west,.073,.049,walnut)
  royalBlenheimBar(p)
}

export function royalBlenheim(district){
  const f=placed(district.level(...origin),...origin,-bearing,0)
  const model=building(f,{id:'pembroke-street/royal-blenheim',width:2*D[0],depth:8.13,
    outline:plan.map(p=>f.survey(...p)),wall:brick,base:-.71,eaves,period:1914,
    source:'OS 25-inch. Taunt POX0105789, 1907. Oxford Heritage Walks 5 p.6. Oxford Drinker, Tales from the Royal Blenheim, 2023.',
    inferred:'Splay width, paint, side doors and far bays, roof behind jetties, back rooms, service, fittings and room divisions.'})
  f.footprintPolygon(plan)
  const slab=(id,b,t,c)=>masonryAssembly(f).add(id,f,prism(plan,b,t),c).finish()
  slab('floor',-.676,rise-.046,oak)
  slab('ceiling',rise+3.55,base,lime)
  const wings=[]
  for(const [name,a,b,hand] of [['ebbes',A,B,-1],['splay',B,C,0],['pembroke',C,D,1]]){
    const p=plane(f,a,b)
    const wall=model.elevation(name,p,{width:p.w,skin:true,top:base})
    frontage(wall,hand)
    upper(model,p,name,hand,wings)
  }
  for(const [a,b] of [[D,E],[E,F],[F,G],[G,A]]){
    const q=plane(f,a,b)
    q.box(0,(eaves-.71)/2,-.08,q.w,eaves+.71,.16,brick)
    q.box(0,(eaves-.71)/2,-.24,q.w,eaves+.71,.16,plaster)
    q.obstacle(0,-.16,q.w,.32)
  }
  roof(f,wings)
  model.part('servery',{x:0,y:rise+.5085,z:-5.85,width:5.2,height:1.017,depth:.45})
  room(f)
}
