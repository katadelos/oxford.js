import {Color} from 'three'
import {material} from '../../architecture/materials.js'
import {building} from '../../architecture/building.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {cottages,rain,flags} from './stClementsHouses.js'
import {pairedTerrace} from '../../architecture/terrace.js'
import {brickHead,face,groundLevel,gradedSill,pitch,run,slate,stack,iron,trim,sides,pi} from '../../architecture/range.js'
import {mouldings} from '../../architecture/nearby.js'

const stocks=material('brick','#b49a68'),clay=material('brick','#9f6148'),blue=material('brick','#554843')
const bathStone=material('ashlar','#d7c6a2'),dress=material('paint','#e4d8bc')
const leaf='#36443a',lake='#592f28',creosote='#594432'
const tile=new Color('#ae5638'),edge=new Color('#753627')

function drain(f,x,eaves){
  const foot=groundLevel(f,x)+.16
  f.cyl(x,(foot+eaves)/2,.091,.046,.046,eaves-foot,iron,6)
  f.beam(x,foot,.091,x,foot-.09,.24,.088,iron)
  for(const y of [foot+.25,eaves/2,eaves-.21])f.cyl(x,y,.091,.061,.061,.085,iron,6)
}

function yardWall(f,x,z,w,d,h,wall){
  const y=groundLevel(f,x,z)+h
  f.box(x,y-h/2-.32,z,w,h+.64,d,wall)
  f.box(x,y+.036,z,w+.054,.084,d+.054,blue)
  f.obstacle(x,z,w,d)
}

// The cooking wing occupies the party side away from the back step.
// The two cut leaves meet against the solid corner, inside the roof drip.
function scullery(rear,{id,x,hand,width},d){
  const w=Math.min(1.92,width*.45),u=-x+hand*(width/2-w/2-.11),top=2.77
  const end=rear.elevation(id+'-wash',face(rear,u,d),{width:w,base:-1,top,skin:true,wall:clay})
  const flank=face(rear,u-hand*w/2,d/2,-hand*pi/2)
  const side=rear.elevation(id+'-yard',flank,{width:d,base:-1,top,skin:true,wall:clay})
  end.opening({id:'pantry',kind:'casement',x:0,y:1.49,width:.98,height:.99,lights:2,rows:2})
  side.door({id:'yard-door',x:hand*(d/2-.83),width:.84,sill:gradedSill(side,hand*(d/2-.83),.84),height:1.97,
    kind:'boarded',paint:creosote})
  rear.box(u+hand*.08,(top-1)/2,(d-.16)/2,w-.16,top+1,d-.16,clay)
  rear.block(u,d/2,w,d)
  rear.box(u,top+.24,d/2,w+.18,.123,Math.hypot(d,.55)+.18,slate,0,0,Math.atan(.55/d))
  for(const k of sides)rear.box(u+k*(w/2-.06),top+.085,d/2-.07,.12,.291,d-.14,clay,0,0,Math.atan(.55/d))
  rear.box(u,top-.06,d+.078,w+.17,.113,.132,iron)
  drain(end,hand*(w/2-.145),top)
}

function backRoom(rear,plot,d){
  const {x,hand,width,id}=plot
  rear.opening({id:id+'-back',x:-x-hand*.5,y:4.11,width:1.09,height:1.32,kind:'sash',lights:2,rows:2})
  rear.opening({id:id+'-kitchen',x:-x-hand*width*.215,y:1.49,width:1.04,height:1.19,kind:'sash',lights:2,rows:2})
  if(d)scullery(rear,plot,d)
}

function path(f,x,length,width){
  const step=groundLevel(f,x,.16),gate=groundLevel(f,x,length),slope=Math.atan2(step-gate,length)
  f.box(x,(gate+step)/2-.044,length/2,width,.138,length,'#b59d7b',0,0,slope)
  for(const k of sides)f.box(x+k*(width/2-.042),(gate+step)/2+.027,length/2,.084,.02,length,blue,0,0,slope)
}

function forecourt(f,{x,door,width,hand},d){
  const open=1.45
  yardWall(f,x-hand*open/2,d,width-open,.196,.67,stocks)
  yardWall(f,x+hand*(width/2-open),d,.278,.278,.938,stocks)
  if(hand>0)yardWall(f,x-width/2,(d+.1)/2,.122,d-.11,.46,stocks)
  path(f,door,d,.983)
  // Hinge at the brick pier. Leave the leaf open along the garden.
  const u=x+hand*(width/2-open+.159),base=groundLevel(f,u,d-.63)
  for(const y of [.16,.82])f.box(u,y+base,d-.63,.043,.057,1.055,iron)
  for(let j=0;j<=7;j++)f.box(u,.524+base,d-.11-.148*j,.026,.897,.026,iron)
  f.obstacle(u,d-.63,.046,1.055)
}

// POX0104289 (Crawley, July 1967) and September 2024 panoramas from
// (1580,556), (1588,606) and (1592,626). The oversailing red cheeks
// sit over both canted windows. The glazed upper square returns into a
// dentil course. Slates die into the main slope at the centre valley.
function tileGable(f,x,h){
  const p=face(f,x,0),z=1.132,r=1.116,a=1.36
  p.gable(0,h,z-.139,.136,r,2*a,'#994c36',pi/2)
  p.box(0,h-.042,.526,2*a,.128,1.146,iron)
  for(const k of sides){
    p.beam(k*a,h,z,0,h+r,z,.139,iron)
    p.beam(k*(a-.13),h,z,0,h+r-.103,z,.035,trim)
    p.box(k*a/2,h+r/2+.047,-.341,Math.hypot(a,r)+.117,.113,3.019,slate,0,-k*Math.atan(r/a))
  }
  p.box(0,h+r+.071,-.34,.148,.142,3.04,iron)
  p.cyl(0,h+r+.173,z,.04,.081,.229,iron,6)
  // A few courses of fish-scale tile hanging in the shadow of the barge.
  const quad=mouldings(p,90),v=z-.062
  for(let i=0;i<6;i++){
    const y=h+.065+i*.154,n=11-2*i
    for(let j=0;j<n;j++){
      const u=.203*(j-(n-1)/2)
      quad(tile,[u-.1,y,v],[u-.1,y+.154,v],[u+.1,y+.154,v],[u+.1,y,v])
      quad(edge,[u-.101,y,v],[u+.101,y,v],[u,y-.074,v])
      quad(tile,[u-.097,y+.014,v+.007],[u+.097,y+.014,v+.007],[u,y-.052,v+.007])
    }
  }
}

function kingBay(f,plot,h,garden){
  const {door,x,width,window,id,hand}=plot
  f.bay({id:id+'-bay',x:window,width:2.53,frontWidth:1.58,projection:.935,lights:1,columns:1,
    aperture:1.23,returnAperture:.614,surround:bathStone,trim:dress,plinth:stocks.tint,
    tiers:[{y:1.645,height:1.76},{y:4.52,height:1.64}],base:-.53,top:h-.105,courses:[2.698,5.54]})
  f.block(window,.438,2.563,.874)
  tileGable(f,window,h)
  const sill=gradedSill(f,door,1,.138)
  f.door({id:id+'-porch',x:door,z:-.113,width:1.014,sill,height:2.126,paint:hand>0?leaf:lake,fanlight:'square',fanHeight:.388})
  f.box(door,sill-.12,.21,1.219,.194,.54,bathStone)
  f.box(door,2.875,.072,1.39,.238,.235,bathStone)
  for(const k of sides){
    const u=door+k*.594
    f.box(u,1.388,.016,.168,2.733,.181,bathStone)
    f.box(u,2.612,.072,.235,.222,.262,bathStone)
  }
  f.box(door,3.314,.017,.986,.412,.13,bathStone)
  f.box(door,3.314,.088,.768,.224,.036,trim)
  f.opening({id:id+'-landing',kind:'sash',x:door,y:4.595,width:.798,height:1.544,lights:1,rows:2})
  f.box(door,5.475,.036,1.038,.196,.17,bathStone)
  f.box(door,5.684,.048,1.386,.103,.193,trim)
  for(let j=-4;j<=4;j++)f.box(door+j*.151,5.607,.063,.087,.074,.109,bathStone)
  drain(f,x+hand*(width/2-1.543),h)
  forecourt(f,plot,garden)
}

function kingRow(group,start,end,runs,garden,depth){
  const n=runs.reduce((a,b)=>a+b),at=i=>start.map((u,k)=>u+(end[k]-u)*i/n)
  let i=0
  for(const count of runs){
    kingRange(group+'-'+(i+1),at(i),at(i+count),count,garden,depth,i+count===n)
    i+=count
  }
}

function kingRange(group,from,to,houses,garden,depth,last){
  const s=run(...from,...to),eaves=5.96,rise=2.22
  const {front,rear,plots}=pairedTerrace(s,{id:'jeune-street/'+group,from,to,width:s.w,
    depth,eaves,wall:stocks,roof:{rise,cover:slate},base:-1.28,houses,doorInset:.79,windowFraction:.161,
    period:1909,source:'L. Woolley, Kingerlee 150 (2018) p.34. POX0104289. Earth L20 (1580,594).',
    inferred:'Plot division, original sashes, colours, wing lengths and boundaries.'})
  for(const p of [front,rear])p.box(0,eaves-.064,.096,s.w,.128,.166,iron)
  for(const plot of plots){
    const {x,width,party}=plot
    kingBay(front,plot,eaves,garden)
    backRoom(rear,plot,3.52)
    yardWall(rear,-x,7.21,width,.184,1.695,clay)
    yardWall(rear,-x+width/2,3.61,.163,7.15,1.61,clay)
    if(party!=null){
      const stackFrame=face(s,party,-depth/2,pi/2)
      stack(stackFrame,0,eaves+rise-.47,0,4,clay)
      drain(rear,-party,eaves)
    }
  }
  if(last){
    yardWall(front,front.w/2,(garden+.1)/2,.122,garden-.11,.46,stocks)
    yardWall(rear,-rear.w/2,3.61,.163,7.15,1.61,clay)
  }
}

export function jeuneStreet(){
  // The 25-inch East and Headington insets both precede the street.
  // Keep the school yard after the west 12, the 20 opposite and the open
  // stable yard before the 1910 cinema submission (POX0080884).
  kingRow('west',[1570.87,598.53],[1557.12,548.57],[4,4,4],2.16,7.17)
  kingRow('east-north',[1571.47,548.82],[1583.37,594.07],[6,4],2.19,7.16)
  kingRow('east-south',[1583.37,594.07],[1598.34,635.36],[4,6],2.16,7.08)
}

// NLS East 25-inch, SP 525 061. The north-west corner is a hip,
// the ground storey alone cut back across the angle (POX0100788,
// October 1971 and POX0120874, April 1967). Keep both lintels level
// above the sloping shop threshold. Trade and lettering unknown.
const russet=material('brick','#955f48'),band=material('brick','#725044')
function angleShop(model,f,end,x,id,splay){
  const a=f.w/2
  const join=model.elevation('shop-entry',face(f,a-splay/2,-splay/2,pi/4),
    {width:splay*Math.SQRT2,base:-1.28,top:2.581,skin:true,wall:bathStone})
  join.door({id:'door',x:0,sill:gradedSill(join,0,1,.095),width:1.003,height:2.02,
    fanHeight:.313,fanlight:'square',paint:leaf})
  const xi=x-.49,w=2.267
  f.opening({id:id+'-plate',kind:'fixed',x:xi,y:1.47,width:w,height:1.565,lights:4,rows:1})
  f.box(xi,.607,.067,w+.238,.15,.197,bathStone)
  f.box(xi,1.953,.025,w,.061,.094,dress)
  for(const k of sides)f.box(xi+k*(w/2+.058),1.422,.012,.118,1.885,.184,bathStone)
  for(const [p,u,width] of [[f,x,2*(a-x)],[end,1.075-end.w/2,2.15]]){
    p.box(u,2.442,.036,width,.289,.191,bathStone)
    p.box(u,2.631,.06,width+.151,.098,.22,trim)
  }
  f.box(a-splay/2,2.508,-splay/2,splay,.15,splay,bathStone)
  const arch=mouldings(join),stone=new Color(bathStone.tint)
  for(const k of sides){
    // The two small knees carry the return fascia across the diagonal.
    for(let i=0;i<5;i++){
      const a=i/5,b=(i+1)/5,arc=t=>[k*(.27+.254*t),2.385-.222*t*t,.148]
      const l=arc(a),r=arc(b)
      arch(stone,l,r,[r[0],2.444,.148],[l[0],2.444,.148])
      arch(stone,l,r,[r[0],r[1],.002],[l[0],l[1],.002])
    }
    join.box(k*.619,1.161,.038,.199,2.393,.202,bathStone)
    join.box(k*.619,2.265,.059,.265,.169,.224,trim)
  }
  for(const [u,h] of [[0,1.55],[.76,4.17]]){
    end.opening({id:h<3?'side':'stair',kind:'sash',x:u,y:h,width:.924,height:1.392,lights:2,rows:2})
    brickHead(end,u,h+.696,.924,h<3?'#c5b388':'#9d674c')
  }
}

function bands(f){
  for(const [y,h] of [[.486,.128],[1.149,.088],[2.952,.202],[3.287,.079],[4.291,.081],[5.13,.105]])
    f.course({y,height:h,z:-.029,depth:.094,material:band})
}

function bathEnd(){
  const from=[1538.34,345.09],to=[1524.62,325.17],s=run(...from,...to)
  const width=s.w,d=6.19,eaves=5.587,rise=1.795,w=width/6,a=width/2
  const model=building(s,{id:'bath-street/square-corner',from,to,width,depth:d,wall:russet,eaves,
    period:1899,roof:{rise,cover:slate},source:'NLS 25-inch East, Bath Street. POX0100788, POX0120874, POX0120878.',
    inferred:'The corner case is assumed to pre-date 1900. Shop use, paint, sashes and rear wings uncertain.'})
  const cut=1.084
  // Stop the main wall and collision at the two arrises of the shop.
  s.box(-cut/2,2.149,-d/2,width-cut,6.88,d-.32,russet)
  s.box(a-cut/2-.08,2.149,-(d+cut)/2,cut-.16,6.88,d-cut-.32,russet)
  s.box(a-cut/2-.08,4.085,-cut/2,cut-.16,3.008,cut-.32,russet)
  s.block(-cut/2,-d/2,width-cut,d)
  s.block(a-cut/2,-(d+cut)/2,cut,d-cut)
  const f=model.elevation('front',s,{base:-1.28,skin:true})
  const rear=model.elevation('rear',face(s,0,-d,pi),{base:-1.28,skin:true})
  const end=model.elevation('north',face(s,a,-d/2,pi/2),{base:-1.28,skin:true,width:d})
  f.aperture({x:a-cut/2,width:cut,top:2.581,part:'shop-entry'})
  end.aperture({x:(cut-d)/2,width:cut,top:2.581,part:'shop-entry'})
  bands(f)
  bands(end)
  roofPlanes(s,{wings:[{width:width+.177,depth:d+.213,z:-d/2,y:eaves,rise,hip:[0,d/2]}],
    colour:slate,thickness:.091})
  s.gable(-a+.085,eaves-.072,-d/2,.17,rise,d,russet)
  rain(f,eaves,[w-a,3*w-a])
  rain(rear,eaves,[.155-a,2*w-a,4*w-a])
  rain(end,eaves,[d/2-.156])
  for(let i=0;i<6;i++){
    const x=w*(i-2.5),k=i%2?1:-1,id='house-'+(i+1),door=x+k*(w/2-.81)
    model.part(id,{kind:'house',x,y:eaves/2,width:w,height:eaves})
    for(const side of sides){
      const u=x+side*.643
      f.opening({id:id+'-upper-'+side,x:u,y:4.196,width:.919,height:1.492,kind:'sash',lights:2,rows:2})
      if(i>=4){
        f.box(u,5.039,.023,1.208,.193,.116,bathStone)
        for(const side of sides)for(let j=0;j<6;j++)
          f.box(u+side*(j%2?.532:.566),3.575+j*.248,.028,j%2?.14:.209,.247,.088,bathStone)
      }else brickHead(f,u,4.942,.919,'#935d49')
    }
    if(i===5)angleShop(model,f,end,x,id,cut)
    else{
      const u=x-k*.756,sill=gradedSill(f,door,.923,.083)
      f.door({id:id+'-door',x:door,z:-.103,sill,width:.923,height:2.011,fanlight:'square',
        fanHeight:.268,paint:i===4?leaf:lake})
      f.opening({id:id+'-parlour',x:u,y:1.574,width:1.136,height:1.521,kind:'sash',lights:2,rows:2})
      brickHead(f,u,2.335,1.136,'#935d49')
      brickHead(f,door,sill+2.279,.923,'#935d49')
    }
    backRoom(rear,{id,x,hand:k,width:w},i===2||i===4?2.415:0)
    if(i!==2&&i!==4)rear.door({id:id+'-rear',x:-x+k*.963,sill:gradedSill(rear,-x+k*.963,.884),
      width:.884,height:1.965,kind:'boarded',paint:creosote})
    if(i%2===0)stack(face(s,x+w/2,-d/2,pi/2),0,eaves+rise-.315,0,4,russet)
  }
}

// Bath Square's back-to-back runs lie across the route to Boulter
// Street. Set out the two mouths from the lane, never from the houses.
// A covered entry through the outline and the room above are conjectural.
function throughRow(id,station,hand,depth,eaves){
  const passage=2.82,n=hand>0?5:4,bay=4.142,left=passage/2+2*bay,right=passage/2+(n-2)*bay
  const point=t=>[1479+.8295*station+hand*.5586*t,345-.5586*station+hand*.8295*t]
  const from=point(-left),to=point(right),s=run(...from,...to),axis=(left-right)/2
  const width=s.w,rise=depth*.304,wall=hand>0?clay:russet,base=-1.28,head=2.544
  const model=building(s,{id:'bath-square/'+id,from,to,width,depth,eaves,wall,roof:{rise,cover:slate},
    period:1899,source:'NLS East 25-inch. POX0108195 (17 October 1962).',
    inferred:'Boulter link and floor over entry, sash pattern, colours and plot count.'})
  const front=model.elevation('front',s,{base,skin:true})
  const rear=model.elevation('rear',face(s,0,-depth,pi),{base,skin:true})
  for(const side of sides){
    const w=(side>0?right:left)-passage/2,x=axis+side*(w+passage)/2
    s.box(x,(eaves+base)/2,-depth/2,w,eaves-base,depth-.32,wall)
    s.block(x,-depth/2,w,depth)
    const f=side>0?front:rear,u=axis*side
    f.part('lane',{kind:'passage',x:u,y:head/2,width:passage,height:head,depth})
    f.aperture({x:u,width:passage,top:head,part:'lane'})
    f.opening({id:'over-entry',x:u,y:eaves-1.381,kind:'sash',width:1.074,height:1.269,lights:2,rows:2})
    brickHead(f,u,head,passage,'#854937')
    for(const k of sides)f.box(u+k*(passage/2+.055),.159,.062,.211,1.046,.202,blue)
    rain(f,eaves,[-width/2+.158,u-passage/2-.175,width/2-.158])
  }
  s.box(axis,(eaves+head)/2,-depth/2,passage,eaves-head,depth-.32,wall)
  for(const z of [.25,.5,.75])s.box(axis,head-.046,-depth*z,passage,.137,.157,creosote)
  pitch(s,0,eaves,-depth/2,width,depth,rise,slate,wall)
  if(hand<0)bands(front)
  for(let i=0;i<n;i++){
    const x=axis+bay*(i-1.5)+(i<2?-1:1)*passage/2,k=i%2?-1:1,name='house-'+(i+1)
    const door=x+k*(bay/2-.824),u=x-k*.681,sill=gradedSill(front,door,.945,.091)
    model.part(name,{kind:'house',x,y:eaves/2,width:bay,height:eaves,door,window:u})
    front.door({id:name+'-door',x:door,z:-.093,sill,width:.94,height:1.996,fanlight:'square',fanHeight:.279,paint:leaf})
    brickHead(front,door,sill+2.275,.94)
    front.opening({id:name+'-parlour',kind:'sash',x:u,y:1.516,width:1.105,height:1.412,lights:2,rows:2})
    brickHead(front,u,2.222,1.105)
    for(const j of sides){
      const v=x+j*.648
      front.opening({id:name+'-upper-'+j,kind:'sash',x:v,y:eaves-1.337,width:.872,height:1.358,lights:2,rows:2})
      brickHead(front,v,eaves-.658,.872)
    }
    rear.door({id:name+'-yard',x:-door,sill:gradedSill(rear,-door,.821),width:.821,height:1.928,
      paint:creosote,kind:'boarded'})
    backRoom(rear,{id:name,x,hand:-k,width:bay},0)
    if(i%2===0)stack(face(s,x+(i+1===n?.997:bay/2),-depth/2,pi/2),0,eaves+rise-.404,0,i+1===n?2:4,wall)
  }
}

function bathSquare(){
  throughRow('boulter',0,1,5.505,5.513)
  throughRow('western-arm',13.824,-1,5.556,5.482)
  const {front}=cottages({id:'bath-square/south',from:[1514.45,331.658],to:[1496.27,343.907],
    depth:6.12,eaves:5.366,count:5,wall:russet,upper:2,hand:-1,wing:[0,1.82,0,1.82,0],yard:3.7,
    source:'NLS 25-inch East. POX0108195 Bath Square, 17 October 1962.',period:1899,
    inferred:'Five divisions, two low rear offices. End wall and paint uncertain.'})
  bands(front)
}

function row(id,from,to,count,depth,eaves,wall,options){
  return cottages({id:'st-clements/'+id,from,to,count,depth,eaves,wall,period:1899,
    source:'OS 25-inch East, SP 525 061, before Morrell Avenue. Local joinery after POX0108195.',
    inferred:'Roof sections, door hands and sash pattern. Rear offices and uncertain subdivisions under lettering.',
    ...options})
}

// Three sides of Phelps Place. The north line of cottages sits just
// south of the lane. Its returns stop before the open path to the next
// court. The two other breaks are through to the long Boulter plots.
function phelps(){
  const p=(u,v)=>[1532+.8295*u+.5586*v,363-.5586*u+.8295*v]
  const n=p(-8.36,6.53),s=p(-8.36,14.84)
  // One flag deep along the walls, leaving the middle of the court open.
  for(const [a,b,inset] of [[n,p(5.06,6.53),0],[s,n,.76],[p(5.06,14.84),s,0]]){
    const f=run(...a,...b),way=face(f,0,.381,pi/2)
    flags(way,0,-f.w/2+inset,f.w/2-inset,.758)
  }
  row('phelps-north',n,p(5.06,6.53),3,4.828,5.079,clay,{ends:[1],head:'plain',rows:4})
  row('phelps-west',s,n,2,5.098,5.186,russet,{hand:-1,rows:4})
  row('phelps-south',p(5.06,14.84),s,3,4.784,5.093,clay,{ends:[-1],head:'plain',rows:4})
  // The plot at the head turns the corner into the square. Leave the
  // narrow break after No 16 and a broader entrance at the court.
  row('bath-west-pair',p(15.78,-1.967),p(15.66,-10.056),2,6.193,5.412,russet,
    {upper:2,ends:[-1],wing:[2.18,0],hand:-1,head:'stone'})
  row('bath-west-phelps',p(15.03,20.934),p(15.66,8.15),3,6.121,5.496,clay,
    {hand:-1,wing:[0,1.42,0],yard:2.794,upper:2,ends:[-1,1]})
  row('bath-west-court',p(14.18,37.365),p(14.78,24.773),3,6.335,5.472,russet,
    {hand:-1,wing:[2.06,0,2.13],yard:5.114,ends:[1],upper:[2,1,1]})
  row('bath-west-end',[1568.2,391.65],p(14.131,40.281),1,6.455,5.57,russet,
    {hand:-1,upper:2,ends:[1],head:'stone'})
  row('bath-east-phelps',[1559.8,357.3],[1568.33,372.06],4,6.521,5.604,stocks,
    {wing:[2.49,0,0,2.55],yard:4.55,band:'buff',upper:[2,2,1,1],ends:[-1]})
}

// Six short divisions on New Street face the single long workshop.
// The inset places its kerb north of the existing carriageway. Use
// that count on the south face clear of the built walking line.
function newAndGeorge(){
  const {rear}=row('new-street-south',[1587.45,329.96],[1569.45,342.26],6,4.687,5.21,clay,
    {yard:3.614,hand:-1,head:'plain',ends:[-1,1],rows:4})
  // Two little groups of paired service structures on the rear line.
  for(const x of [-rear.w/6,rear.w/6]){
    rear.box(x,1.027,2.945,2.079,2.364,1.31,russet)
    rear.box(x,2.21,2.945,2.263,.097,1.533,slate,0,0,-.178)
    rear.block(x,2.945,2.079,1.31)
    for(const k of sides)rear.box(x+k*.48,1,2.261,.785,1.973,.094,creosote)
  }
  row('george-east-river',[1585.82,280.21],[1595.58,294.26],3,6.216,5.51,clay,
    {wing:[2.54,2.22,0],hand:-1,ends:[-1,1],rows:4})
  row('george-east-new',[1584.85,305.3],[1598.79,324.61],5,6.96,5.78,stocks,
    {hand:-1,upper:2,wing:[0,2.33,0,2.29,0],yard:4.683,ends:[-1,1]})
  row('george-west-malt',[1609.7,357.95],[1596.21,337.93],5,7.26,5.95,clay,
    {hand:1,upper:2,head:'stone',ends:[-1,1],wing:[2.75,0,2.75,0,2.48],yard:4.715})
  row('george-return',[1633.44,362.13],[1642.52,356.11],2,6.465,5.849,stocks,
    {hand:-1,upper:2,ends:[1]})
  row('george-brewery-yard',[1644.81,328.94],[1653.03,341.23],3,6.38,5.687,russet,
    {rows:4,head:'plain',hand:-1,ends:[1]})
}

export function bathHouses(){
  bathEnd()
  bathSquare()
  phelps()
  newAndGeorge()
}
