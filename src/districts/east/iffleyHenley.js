import {run,face,pi,sides,slate,trim,stone,iron,stack,groundLevel,gradedSill} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {crossGable} from '../../architecture/gable.js'
import {building} from '../../architecture/building.js'
import {facingDepth} from '../../core/facade.js'
import {hip} from './oldHeadingtonFabric.js'
import {retain} from '../../core/placement.js'
import {path,parcel,gravel} from '../../landscape/cover.js'

// Iffley Road c.1911. Oxford History, Iffley Road: Nineteenth-century
// terraces identified pp.3–5 gives the divisions, cross streets and names.
// OS 25-inch SP5205/5305 (Iffley inset) for wings and breaks. Set out
// from the kerbs at each junction, not one chord through the bends.
const evidence={period:1911,source:'OS 25-inch Iffley. Oxford History, Iffley Road numbering pp.3–5.',
  inferred:'Ridge and sill levels, rear rooms, kitchen wings, paint and garden iron.'}
const red=material('brick','#a4523e'),stock=material('brick','#b39a6c')
const clay=material('brick','#90523d'),white=material('render','#d8c9ac')
const sillStone=material('ashlar','#ceba95')
const roof=material('slate',slate),green='#32493d',wine='#693b30'

function light(f,id,x,y,width,height,n=1){
  f.opening({id,kind:'sash',x,y,width,height,lights:n,rows:2})
  f.box(x,y+height/2+.087,.025,width+.236,.174,.163,sillStone)
}
function drain(f,x,h){
  const foot=groundLevel(f,x,.2)+.117
  f.cyl(x,(foot+h-.37)/2,.133,.053,.053,h-.37-foot,iron,8)
  f.beam(x,h-.37,.133,x,h-.135,.231,.105,iron)
  f.beam(x,foot,.133,x,foot-.092,.305,.109,iron)
  for(let y=foot+.48;y<h-.4;y+=2.05)f.cyl(x,y,.133,.071,.071,.059,iron,8)
}
function eaves(f,h,gables=[]){
  f.box(0,h-.28,.033,f.w,.117,.187,stock)
  let u=-f.w/2
  for(const [x,w] of [...gables,[f.w/2,0]]){
    const end=x-w/2
    if(end-u>.12)f.cyl((u+end)/2,h-.118,.19,.088,.088,end-u,iron,10,pi/2)
    u=x+w/2
  }
}

// Gates stand open against the return. Both gateposts follow the ground
// while a level stone landing sets out the door, transom and flight.
function gate(f,x,z){
  const bottom=groundLevel(f,x,z)
  for(const k of sides){
    const u=x+k*.842,y=groundLevel(f,u,z)
    f.box(u,y+.396,z,.294,1.33,.294,clay)
    f.box(u,y+1.088,z,.364,.112,.364,sillStone)
    f.obstacle(u,z,.294,.294)
  }
  const u=x+.692
  for(const y of [.22,.845])f.box(u,bottom+y,z-.52,.043,.046,1.107,iron)
  const leaf=retain(f,'garden-gate')
  for(let i=0;i<8;i++)leaf.box(u,bottom+.534,z-i*.146,.028,.796,.027,iron)
  f.obstacle(u,z-.52,.05,1.06)
  const rise=groundLevel(f,x,0)-bottom
  f.box(x,bottom+rise/2-.038,z/2,1.134,.171,Math.hypot(z,rise),stone,0,0,Math.atan2(rise,z))
  path([f.survey(x,.16),f.survey(x,z+.24)],1.19)
}
function fence(f,l,r,z,rails){
  if(r-l<.15)return
  const x=(l+r)/2,w=r-l,y=groundLevel(f,x,z),top=y+(rails?.52:.81)
  f.box(x,top-.58,z,w,1.16,.207,clay)
  f.box(x,top+.045,z,w,.09,.272,sillStone)
  f.obstacle(x,z,w,.217)
  if(rails){
    for(const dy of [.17,.613])f.box(x,top+dy,z,w,.042,.042,iron)
    const n=Math.ceil(w/.146)
    const bars=retain(f,'garden-rail')
    for(let i=0;i<n;i++)bars.box(l+w*(i+.5)/n,top+.405,z,.027,.61,.027,iron)
  }
}
function entrance(f,id,x,sill,z,paint){
  f.door({id,x,width:1.025,height:2.155,sill,z:-.098,paint,fanlight:'square',fanHeight:.425})
  const top=sill+2.58
  for(const k of sides){
    f.box(x+k*.6,(sill+top)/2,.053,.156,2.58,.231,sillStone)
    f.box(x+k*.6,top-.062,.084,.23,.132,.281,trim)
  }
  f.box(x,top+.089,.086,1.512,.18,.319,sillStone)
  f.box(x,top+.219,.113,1.615,.085,.39,trim)
  const foot=groundLevel(f,x,Math.min(2.24,z-.3))
  const n=Math.max(1,Math.ceil((sill-foot)/.176)),step=(sill-foot)/n
  const going=.244,landing=.584,length=landing+(n-1)*going
  for(let j=0;j<n;j++){
    const top=sill-j*step,d=j?going:landing,v=j?landing+(j-.5)*going:landing/2
    f.box(x,(top+foot)/2-.146,v,1.177,top-foot+.16,d,clay)
    f.box(x,top-.045,v,1.21,.084,d+.018,stone)
  }
  if(n>2){
    for(const k of sides){
      const u=x+k*.646
      f.box(u,(foot+sill)/2,.247,.154,sill-foot+.55,.63,clay)
      f.beam(u,sill+.27,landing,u,foot+.28,length,.169,clay)
      f.beam(u,sill+.367,landing,u,foot+.377,length,.091,stone)
      for(const [y,v] of [[sill,.57],[foot,length]])f.box(u,y+.62,v,.046,.66,.046,iron)
      f.beam(u,sill+.94,.57,u,foot+.94,length,.048,iron)
    }
    f.obstacle(x,length/2,1.39,length)
  }
}

// A continuous canted front. The cellar sash is inside the same splays
// as the two rooms above it. The band returns beneath the upper sill.
function bay(f,id,x,w,levels,wall){
  const top=levels.at(-1).y+levels.at(-1).height/2+.289
  f.bay({id,x,width:w,frontWidth:w*.534,projection:1.014,lights:1,
    base:-.51,top,plinth:wall.tint,tiers:levels,columns:2,returnColumns:1,
    surround:'#cbb692',courses:levels.slice(1).map(t=>t.y-t.height/2-.32)})
  f.obstacle(x,.48,w-.33,.96)
}
function pointedRoof(f,id,x,w,h,rise,wall,count,pointed=false){
  f.box(x,h-1.366,.154,w,.068,.34,stone)
  for(const k of sides)f.box(x+k*(w/2-.062),h-.674,.114,.124,1.345,.23,wall)
  const g=crossGable(f,id,{x,width:w,base:h-1.38,eaves:h,rise,depth:3.85,
    wall,cover:roof,coping:'#51433c',z:.36})
  const span=count===3?.676:.82
  for(let i=0;i<count;i++){
    const x=(i-(count-1)/2)*span
    if(pointed)g.opening({id:'attic-'+i,x,kind:'pointed',y:h-.256,width:span-.105,
      height:1.612,lights:1,bars:0,rows:2})
    else light(g,'attic-'+i,x,h-.362,span-.164,1.386)
  }
}

function rearPlot(rear,id,x,hand,w,depth,wall,eave){
  const high=eave>8
  // Looking back from the gardens reverses the plan. Paired sculleries
  // back up to the party fence, leaving the other side open to the yard.
  const wing=Math.min(w*.466,2.79),length=high?4.81:3.92
  const u=x+hand*(w-wing)/2,b=face(rear,u,length)
  b.w=wing
  const h=(high?4.76:2.73)+Math.max(0,groundLevel(b,0,.12))
  const kitchen=streetRange({...evidence,id:id+'/scullery',eaves:h,wall,depth:length,roof:{rise:1.11,cover:roof}},b)
  const s=gradedSill(b,-hand*.612,.84)
  kitchen.front.door({id:'yard',x:-hand*.612,width:.83,height:1.923,sill:s,paint:green,kind:'boarded'})
  light(kitchen.front,'kitchen',hand*.537,s+1.29,.839,1.036,2)
  if(high)light(kitchen.front,'landing',0,3.542,1.14,1.269,2)
  const a=x-hand*wing/2
  light(rear,id+'-back',a,1.57,1.187,1.512,2)
  light(rear,id+'-bedroom',a,4.532,1.183,1.395,2)
  if(high)light(rear,id+'-upper',x,eave-1.279,1.168,1.345,2)
  parcel([[a-1.02,0],[a+1.02,0],[a+1.02,length],[x+w/2,length],[x+w/2,length+1.96],
    [x-w/2,length+1.96],[x-w/2,length],[a-1.02,length]].map(p=>rear.survey(...p)),gravel)
  const end=x+w/2,start=hand>0?length:0
  const n=Math.ceil((depth-start)/5.7),span=(depth-start)/n
  for(let i=0;i<n;i++){
    const z=start+span*(i+.5),y=groundLevel(rear,end,z)
    rear.box(end,y+.3,z,.146,1.77,span,clay)
    rear.box(end,y+1.197,z,.205,.084,span,stone)
  }
  rear.obstacle(end,(depth+start)/2,.15,depth-start)
  // Stop the end wall a gate-width short of the path.
  const gate=x-hand*(w/2-.73)
  fence(rear,hand>0?gate+.63:x-w/2,hand>0?x+w/2:gate-.63,depth,false)
  path([rear.survey(-hand*.612+u,length+.18),rear.survey(gate,length+1.416),
    rear.survey(gate,depth+.16)],.914)
}

// Google Street View June 2008, looking across the last gabled group
// north of Henley and back from its return. The paint and garden iron
// are inferred. The later cladding and enclosed side porch are omitted.
function houses(first,from,to,hands,wall,{h=6.21,d=9.14,rise=2.81,z=3.15,yard=12,
    ends=[],basement=false,attic=0,tiers=2,shops=[],rails=true,pots=4}={}){
  const f=run(...from,...to),n=hands.length,w=f.w/n,high=h>8
  const step=first%2?2:-2,last=first+step*(n-1)
  const id='iffley-road/'+first+(n>1?'-'+last:'')
  const host=streetRange({...evidence,id,from,to,wall,depth:d,eaves:h,
    gableEnds:ends.length?ends:undefined,roof:{rise,cover:roof}},f)
  const {front,rear,model}=host,gables=[]
  for(const [i,k] of hands.entries()){
    const no=first+step*i,name=String(no),x=(i+.5-n/2)*w
    const door=x-k*(w/2-1.164),window=x+k*Math.min(w*.159,.975)
    const sill=basement?1.312:gradedSill(front,door,1.21,.205)
    const span=Math.min(w*.547,3.265),top=basement?5.95:4.68
    model.part(name,{kind:'house',x,y:h/2,width:w,height:h,door,window})
    if(shops[i]){
      front.shop({id:name,x,width:w-.086,tint:i?green:wine,entry:-k,
        trade:shops[i],awning:shops[i]==='jars'?'striped':false})
      light(front,name+'-room',x,4.893,1.432,1.648,2)
      parcel([[x-w/2,0],[x+w/2,0],[x+w/2,z],[x-w/2,z]].map(p=>f.survey(...p)),gravel)
    }else{
      const levels=[{y:basement?2.943:1.74,height:1.735}]
      if(basement)levels.unshift({y:.619,height:.877})
      if(tiers===2)levels.push({y:top,height:1.695})
      else light(front,name+'-bedroom',window,top,1.33,1.551,2)
      bay(front,name+'-bay',window,span,levels,wall)
      if(!attic||high)light(front,name+'-landing',door,top-.07,.884,1.59)
      entrance(front,name,door,sill,z,k<0?wine:green)
      gate(front,door,z)
      fence(front,x-w/2,door-.842,z,rails)
      fence(front,door+.842,x+w/2,z,rails)
    }
    if(attic){
      const width=Math.min(w*.656,4.08)
      pointedRoof(front,name+'-gable',window,width,h,1.937,wall,attic)
      gables.push([window,width])
    }else if(high){
      light(front,name+'-top',window,h-1.092,1.32,1.24,2)
      light(front,name+'-stair',door,h-1.092,.875,1.24)
    }
    rearPlot(rear,'iffley-road/'+name,-x,k,w,yard,wall,h)
    if(i%2===0){
      const u=i===n-1?x:x+w/2
      stack(f,u,h+rise-.288,-d/2,pots,clay)
      const pipe=i===n-1?x+w/2-.184:u
      drain(front,pipe,h)
      drain(rear,-pipe,h)
    }
  }
  eaves(front,h,gables)
  eaves(rear,h)
  for(const k of ends){
    const g=host.ends[k]
    for(const y of basement?[2.943,5.88]:[1.71,4.67])light(g,'return-'+y,k*.81,y,1.003,1.503)
    light(g,'attic',0,h+.56,.853,1.188)
    const side=face(f,k*f.w/2,0,k*pi/2)
    fence(side,k<0?0:-z,k<0?z:0,0,false)
  }
}

function henley(){
  houses(177,[1588,1202],[1593.6667,1212],[-1,1],red,
    {h:8.87,ends:[-1],basement:true,attic:2,z:2.95})
  houses(181,[1593.6667,1212],[1605,1232],[-1,1,-1,1],stock,
    {h:8.613,ends:[1],basement:true,attic:2,z:3.28,d:9.06,yard:9.21})
}

// All four faces of a hipped house have a return out of the rain.
// For the inn that means two independent entrance fronts.
function hipped(id,from,to,d,h,rise,wall){
  const f=run(...from,...to),w=f.w
  const b=building(f,{...evidence,id:'iffley-road/'+id,from,to,width:w,depth:d,eaves:h,
    wall,roof:{type:'hipped',rise,cover:roof}})
  f.box(0,h/2-.68,-d/2,w-2*facingDepth,h+1.36,d-2*facingDepth,wall)
  f.block(0,-d/2,w,d)
  hip(f,w,d,h,rise)
  function elevation(id,s,width){
    const p=b.elevation(id,s,{width,base:-1.36,skin:true})
    eaves(p,h)
    return p
  }
  return {f,front:elevation('front',f,w),rear:elevation('rear',face(f,0,-d,pi),w),
    left:elevation('left',face(f,-w/2,-d/2,-pi/2),d-2*facingDepth),
    right:elevation('right',face(f,w/2,-d/2,pi/2),d-2*facingDepth)}
}
function porch(f,x,sill,wall){
  for(const k of sides){
    const u=x+k*.868
    f.box(u,sill+1.157,1.167,.248,3.226,.271,wall)
    f.box(u,sill+2.664,1.167,.34,.153,.354,sillStone)
    f.obstacle(u,1.167,.248,.271)
    f.box(u,sill+2.842,.609,.147,.203,1.413,trim)
    f.beam(u,sill+2.228,1.168,u,sill+2.767,.612,.116,trim)
    f.box(x+k*.562,sill+3.228,.693,1.365,.103,1.569,slate,0,-k*.552)
  }
  f.gable(x,sill+2.91,1.325,.148,.632,2.11,wall,pi/2)
  f.box(x,sill+2.879,1.35,2.17,.134,.23,trim)
}

// Double-fronted houses stand back from the terrace. The porch lies
// between the bays. At No.189 it is on Henley Street itself (June 2008).
function villa(no,from,to,wall,z,yard,{h=6.64,d=10.14,sideDoor=false,gable=false,
    flat=false,pointed=false,pots=4}={}){
  const {f,front,left,right,rear}=hipped(no,from,to,d,h,3.47,wall)
  const id=String(no),entry=sideDoor?left:front
  const sill=gradedSill(entry,0,1.273,.184)
  entrance(entry,'entrance',0,sill,z,green)
  porch(entry,0,sill,wall)
  const distance=sideDoor?3.21:z
  gate(entry,0,distance)
  for(const k of sides){
    const p=k<0?left:right,u=k*f.w*.302
    if(!flat)bay(front,'bay-'+k,u,Math.min(f.w*.336,3.56),[{y:1.838,height:1.876},{y:4.983,height:1.739}],wall)
    else for(const y of [1.91,4.925])light(front,'room-'+k+'-'+y,u,y,1.527,1.872,2)
    if(gable&&k===-1){
      f.box(u,h+.456,-1.91,3.89,1.178,3.829,wall)
      pointedRoof(front,'gable',u,3.891,h+1.05,2.097,wall,2,pointed)
      if(no===217)front.sign('1886',u,h+1.982,.396,.936,.264,trim,iron)
    }
    const end=k<0&&sideDoor?-2.591:1.607
    for(const y of [1.69,4.69])light(p,'side-'+y,end,y,1.064,1.462,2)
    if(p===entry)light(p,'stair',0,4.816,1.14,1.533,2)
    drain(front,k*(f.w/2-.215),h)
    stack(f,k*f.w*.284,h+2.451,-d/2,k===-1?pots:3,clay)
    fence(entry,k<0?-entry.w/2:.842,k<0?-.842:entry.w/2,distance,true)
  }
  if(sideDoor){
    fence(front,-f.w/2-distance,f.w/2,z,true)
    fence(left,left.w/2,z+d/2,distance,true)
    light(front,'hall',0,1.72,.77,1.484)
  }
  if(no===295){
    const turn=face(f,f.w/2,0,pi/2)
    fence(turn,-z,d+yard,0,true)
  }
  if(pointed){
    for(const k of sides)front.opening({id:'stair-'+k,kind:'pointed',x:k*.465,y:4.937,
      width:.816,height:1.816,lights:1,bars:0,rows:3})
  }else light(front,'landing',0,4.822,1.064,1.527,2)
  rearPlot(rear,'iffley-road/'+id,0,1,f.w,yard,wall,h)
  for(const y of [1.643,4.637])light(rear,'rear-'+y,-f.w*.316,y,1.34,1.52,2)
  light(rear,'bedroom',f.w*.292,4.694,1.41,1.47,2)
  drain(rear,-f.w/2+.264,h)
}

function aston(){
  // The corner has a side entry and arched lights. The high red group
  // south of Cranham has a three-light attic over the two-storey bay
  // (Street View 1631.89,1289.48, July 2026). Its neighbour loses the
  // gables but retains the tall stairs. Heights and rear divisions inferred.
  villa(189,[1615.36,1245.62],[1620.09,1253.92],stock,4.85,9.38,
    {sideDoor:true,gable:true,pointed:true,h:7.04,d:9.08})
  houses(191,[1620.78,1254.96],[1628.89,1269.21],[-1,1,-1],stock,
    {h:8.119,z:5.06,yard:15.2,attic:2,ends:[1]})
  houses(197,[1629.123,1270.506],[1635.24,1280.62],[-1,1],red,
    {h:8.85,z:4.72,yard:12.4,basement:true,attic:3})
  // The table calls 201–215 seven but lists eight addresses. Use
  // eight between Cranham and the break at Aston Street.
  houses(201,[1635.24,1280.62],[1645.99,1298.395],[1,-1,1,-1],red,
    {h:8.87,z:5.03,yard:14.49,basement:true,attic:3})
  houses(209,[1645.99,1298.395],[1656.74,1316.17],[-1,1,-1,1],clay,
    {h:9.041,z:4.852,yard:12.52,basement:true,ends:[1]})
  villa(217,[1670.94,1338.68],[1677.23,1349.55],stock,6.8,9.43,{gable:true,h:6.805})
  houses(219,[1681,1355],[1691,1368],[1,-1,1],red,
    {h:8.981,d:9.7,basement:true,z:6.13,yard:12.9,ends:[-1,1]})
  villa(225,[1697.12,1374.2],[1703.91,1382.58],stock,7.28,13.1,{flat:true})
  villa(227,[1712.29,1387.04],[1719.21,1395.59],clay,10.46,13.34,{gable:true})
  // Stanley Road POX0027671 (1913), masonry garden walls. Oxford History
  // records neither 229 nor 231. Leave the mouth of the street open.
  houses(233,[1738.34,1421.23],[1749.92,1436.09],[-1,1],stock,
    {h:8.24,attic:2,z:9.65,d:11.61,rise:3.51,ends:[-1,1],yard:15.67})
  villa(237,[1752.47,1438.53],[1760.07,1450.44],white,9.24,12.7,{flat:true})
  villa('239-241',[1766.5,1464.08],[1774.22,1476.94],stock,8.19,10.64,
    {h:7.09,d:11.24,flat:true})
}

// One continuous building line from the inn to the end of Calcutta
// Villas. Changing bearing at the narrow link would pinch off the yard.
const magdalen=[1781,1500],calcutta=[1819.29,1560.89]
const herefordStation=t=>magdalen.map((v,i)=>v+t*(calcutta[i]-v))
const innEnd=herefordStation(.235),shopEnd=herefordStation(.5213)
const linkStart=herefordStation(.7342),linkEnd=herefordStation(.7896)

// The hipped main block and the low return are still legible from the
// mouth of Magdalen Road (July 2026). OS marks PH. Keep the sign from
// the original model, without later brewery boards or modern extensions.
function magdalenArms(){
  const {f,front,left,rear}=hipped(243,magdalen,innEnd,11.41,6.98,3.28,stock)
  for(const p of [front,left]){
    const n=p===front?5:3
    for(let i=0;i<n;i++){
      const x=p.w*((i+.5)/n-.5)
      if(i===(n-1)/2){
        p.door({id:'bar',x,width:1.32,height:2.214,paint:green,kind:'glazed',
          sill:gradedSill(p,x,1.36,.12),fanlight:'square',fanHeight:.517})
        for(const k of sides)p.box(x+k*.819,1.468,.073,.214,2.82,.244,sillStone)
      }else{
        p.opening({id:'public-'+i,kind:'fixed',x,y:1.726,width:2.02,height:1.84,lights:3,rows:3})
        for(const k of sides)p.box(x+k*1.087,1.46,.06,.143,2.845,.203,green)
        p.box(x,.326,.048,2.14,.787,.142,green)
      }
      light(p,'lodging-'+i,x,5.035,1.314,1.735,2)
    }
    p.box(0,3.203,.089,p.w,.665,.247,green)
    p.box(0,3.567,.146,p.w+.29,.137,.364,sillStone)
    p.sign('MAGDALEN ARMS',0,3.192,.226,Math.min(9.3,p.w-.8),.496,green,trim)
    drain(p,p.w/2-.27,6.98)
  }
  rear.door({id:'cellar',width:1.264,height:2.18,paint:green,kind:'boarded'})
  for(const k of sides){
    stack(f,4.96*k,9.51,-5.71,4,clay)
    for(const y of [1.71,4.89])light(rear,'yard-'+k+'-'+y,k*4.16,y,1.523,1.716,2)
  }
  parcel([[-10.39,2.15],[8.4,2.15],[8.4,0],[-8.49,0],[-8.49,-11.41],
    [8.34,-11.41],[8.34,-17.72],[-10.39,-17.72]].map(p=>f.survey(...p)),gravel)
  fence(rear,-f.w/2,f.w/2,6.24,false)
}
function hereford(){
  // Grocer and locksmith at the head of Hereford Terrace, numbering
  // concordance p.4. Shop cases, stock and blind are interpretations.
  // July 2026 view from 1792.91,1527.54 shows paired heads in the attics.
  houses(245,innEnd,shopEnd,[1,-1,1,-1],stock,
    {h:8.49,z:2.13,yard:12.81,shops:['jars','iron'],d:8.7})
  houses(253,shopEnd,linkStart,[1,-1,1],stock,
    {h:8.49,z:2.13,yard:11.97,d:8.7})
  // The little link to Calcutta Villas is only one storey.
  const link=streetRange({...evidence,id:'iffley-road/calcutta-link',from:linkStart,
    to:linkEnd,wall:stock,eaves:2.871,depth:5.41,roof:{rise:1.27,cover:roof}})
  link.front.door({id:'service',width:1.472,height:2.208,kind:'boarded',paired:true,paint:green})
  light(link.rear,'window',0,1.53,1.087,1.279,2)
  houses(259,linkEnd,calcutta,[-1,1],clay,
    {h:6.603,z:2.056,yard:11.81,d:8.95,rise:3.243,tiers:1,ends:[1]})
  villa(263,[1825,1566],[1832,1576],stock,2.83,14.21,{h:6.7,d:10.71})
  // Elm Villas, lost c.1960. Eight divisions on the Percy–Charles plot.
  // The return, porch and bay type are inferred from the adjacent runs.
  houses(265,[1850,1606],[1863.5,1628],[-1,1,-1,1],stock,
    {z:2.33,d:8.9,yard:10.93,tiers:1,ends:[-1]})
  houses(273,[1863.5,1628],[1877,1650],[-1,1,-1,1],stock,
    {h:6.34,z:2.08,d:8.9,yard:9.44,tiers:1,ends:[1]})
}

// Oxford History, East Oxford: Iffley Road, postcard towards town
// from Howard Street. The six pots, arched gable pair, wall and rails
// at 295 precede the projecting shop. The directory's date for the
// conversion is uncertain. Use the domestic front at the corner.
// The other first-floor bays survive over later shops (July 2026).
function howardCorner(){
  houses(281,[1891.57,1667.41],[1901.02,1686.74],[1,-1,1,-1],red,
    {h:8.168,d:8.44,z:5.95,yard:6.71,attic:3,ends:[-1]})
  villa(289,[1901.02,1686.74],[1905.29,1695.48],clay,6.036,6.65,
    {h:6.448,gable:true,d:8.63})
  houses(291,[1905.29,1695.48],[1909.69,1705.99],[1,-1],stock,
    {h:8.17,z:5.74,attic:2,yard:6.68,d:8.49})
  villa(295,[1909.69,1705.99],[1913.95,1716.28],stock,5.49,6.68,
    {h:6.967,gable:true,pointed:true,pots:6,d:9.23})
  villa(297,[1926.79,1743.26],[1931.77,1754.18],clay,7.06,8.16,{h:6.12,d:9.75})
  houses(299,[1936,1761.04],[1939.32,1768.32],[1],stock,
    {h:6.149,z:8.52,d:7.98,yard:11.27,tiers:1,ends:[-1,1]})
}

// OCC, Iffley Fields Character Statement pp.17–18: 32-foot lots
// facing the road, double the Chester frontage. Keep the passages
// between the pairs and a deeper break where the street turns.
// The 25-inch sheet precedes completion. The infilling between the
// mapped groups follows the numbering concordance p.5, including the
// dated pairs at 236/238 (1901) and the Limes (1903). Exact completion
// dates are uncertain for 190–204 and the last houses before Fairacres.
function fields(){
  villa(184,[1590,1258],[1584,1249],clay,5.92,15.5,{h:5.99,d:11.44,flat:true})
  const pair=(no,a,b,wall,h,yard,options={})=>
    houses(no,a,b,[-1,1],wall,{h,z:6.56,d:9.54,yard,ends:[-1,1],...options})
  pair(188,[1600.1,1274.34],[1593.21,1262.24],red,6.82,14.72,{tiers:1})
  pair(192,[1609.51,1290.85],[1603.07,1279.55],stock,6.22,15.22,{tiers:1})
  pair(196,[1619.48,1307.49],[1612.72,1296.39],stock,6.22,15.7,{tiers:1})
  pair(200,[1628.84,1322.87],[1622.08,1311.77],red,6.37,14.24)
  pair(204,[1637.15,1336.54],[1630.4,1325.43],red,6.37,14.24)
  pair(208,[1646.12,1351.79],[1638.71,1339.1],clay,6.826,13.81,{d:10.53})
  pair(212,[1666.5,1380.99],[1658.1,1369.79],stock,6.74,13.53,{d:10.37})
  pair(216,[1677.35,1394.74],[1668.9,1384.19],clay,6.58,14.47,{tiers:1})
  villa(218,[1690.39,1410.84],[1682.01,1400.49],red,6.64,17.51,{gable:true})
  // Red pairs opposite Stanley have prominent transverse gables and
  // stairs on the inner axis (Street View 1728.48,1433.44, July 2026).
  pair(222,[1703.15,1426.61],[1691.82,1412.62],red,8.03,16.7,{attic:2,rise:3.25})
  pair(226,[1715.95,1442.95],[1704.86,1428.77],red,8.03,16.3,{attic:2,rise:3.25})
  pair(230,[1725.18,1454.77],[1717.79,1445.32],clay,6.49,15.79)
  pair(234,[1736.66,1472.65],[1729.46,1460.65],clay,6.49,15.79)
  pair(238,[1745.41,1487.23],[1738.21,1475.22],red,8.114,16.83,{attic:3})
  pair(242,[1756.42,1505.47],[1747.98,1491.52],red,8.114,17.48,{attic:3})
  pair(246,[1767.6,1523.24],[1759.08,1509.7],clay,6.94,16.61,{tiers:1})
  pair(250,[1778.26,1540.16],[1769.74,1526.62],clay,6.94,16.61,{tiers:1})
  pair(254,[1789.7,1558.29],[1780.92,1544.39],red,8.032,14.64,{attic:2})
  pair(258,[1801.44,1575.7],[1792.5,1562.43],red,8.032,14.64,{attic:2})
  houses(264,[1814.58,1595.2],[1803.11,1578.19],[1,-1,1],red,
    {h:6.629,d:9.466,z:6.42,yard:12.69,ends:[-1,1]})
  // The Daubeny return has its own forecourt. Keep the angle clear.
  pair(268,[1832.51,1623],[1825.02,1611.16],clay,6.68,14.4)
  pair(272,[1845.33,1643.28],[1835.71,1628.07],red,8.14,16.5,{attic:3})
  villa(274,[1856.49,1660.92],[1849.18,1649.36],red,6.14,18.9,{gable:true})
  pair(278,[1865.76,1677],[1859.23,1665.26],red,6.32,17.22,{tiers:1})
  pair(282,[1876.72,1699.47],[1867.96,1681.49],stock,6.673,15.9)
  // OS SP5204, Donnington Lodge. Keep the drive inside the angle
  // formed with the pre-bridge lane. Rear arrangement conjectural.
  villa(290,[1931,1839],[1920,1822],clay,11.32,9.42,{d:9.44,h:6.21,flat:true})
}
export function iffleyHenley(){
  henley()
  aston()
  magdalenArms()
  hereford()
  howardCorner()
  fields()
}
