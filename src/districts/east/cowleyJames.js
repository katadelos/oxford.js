import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {material} from '../../architecture/materials.js'
import {ironwork} from '../../architecture/railings.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {crossGable} from '../../architecture/gable.js'
import {mouldings} from '../../architecture/nearby.js'
import {Color} from 'three'
import {run,face,groundLevel,gradedSill,brickHead,stack,slate,iron,sides} from '../../architecture/range.js'
import {cowleyWest as w} from '../../survey/eastStreetSurvey.js'

// OS 25-inch Headington, SP5205–5305. At Denmark Street the older grid
// is almost perpendicular to James. Its x increases towards the sharp
// bend, y towards Regent Street. Keep its slight skew to the road axes.
const d=(x,y)=>w(82+.6*x+.8*y,228-.8*x+.6*y)
const red=material('brick','#a45138'),stock=material('brick','#b39668')
const clay=material('brick','#934e3a'),brown=material('brick','#834d39')
const stone=material('ashlar','#d8c6a5'),dress=material('ashlar','#c5ad87')
const cream='#e5dbc2',green='#344739',wine='#633831',blue='#2d4049'
const cover=material('slate',slate)
const plan='OS 25-inch Headington SP5205–5305, plot divisions and rear projections.'
const inferred='Occupation c.1905, divisions under joined hatching, heights, sash bars, thresholds, finishes and back rooms inferred.'
const james='POX0027702 (1908) and POX0027650 (1911), James Street. Street View Sep 2024 and Mar 2026 for surviving bays and roof breaks.'

function sash(f,id,x,y,width=1.06,height=1.45,lights=1,use,axis=x){
  const chamber=use&&{use,station:f.survey(axis,0),shift:x-axis}
  f.opening({id,kind:'sash',x,y,width,height,lights,rows:2,sill:stone,chamber})
}

function entrance(f,id,x,paint,round=false,rise=.18){
  const sill=gradedSill(f,x,1.1,rise),fanHeight=round?.53:.4
  f.door({id,x,sill,width:.94,height:2.02,paint,trim:cream,z:-.105,
    fanlight:round?'round':'square',fanHeight})
  f.box(x,sill-.14,.161,1.12,.26,.44,dress)
  f.box(x,sill+2.02+fanHeight+.09,.04,1.28,.18,.236,stone)
  return sill
}

function bay(f,id,x,width,y,wall,{high=false,projection=.81,second=4.57}={}){
  const tiers=[{y,height:1.66}]
  if(high)tiers.push({y:second,height:1.51})
  const top=tiers.at(-1).y+(high?1.314:1.06)
  f.bay({id,x,width,projection,frontWidth:width*.54,lights:1,tiers,base:-.68,
    top,surround:stone,plinth:wall.tint,courses:high?[y+1.15]:[],
    roof:high?undefined:{colour:slate,y:top+.083,out:.102,ridge:[[-.42,top+.45,0],[.42,top+.45,0]]}})
  f.block(x,projection/2,width,projection)
}

// POX0027650. The rail springs from a low wall between square piers.
// Hinge the leaf inside the opening and keep the flag clear of both.
function fence(f,x,width,door,z,wall,rail=false,flags=true){
  const k=door<x?-1:1,y=groundLevel(f,door,z),height=rail?.61:.91
  const post=door-k*.84,edge=x-k*width/2,len=Math.abs(edge-post),centre=(edge+post)/2
  f.box(centre,y+height/2-.19,z,len,height+.38,.205,wall)
  f.box(centre,y+height,z,len,.086,.266,coping)
  f.box(post,y+.36,z,.323,1.52,.323,wall)
  f.box(post,y+1.16,z,.397,.112,.397,stone)
  f.obstacle(centre,z,len+.22,.26)
  if(rail){
    f.box(centre,y+1.07,z,len,.04,.046,iron)
    const n=Math.ceil(len/.168)
    for(let j=1;j<n;j++)f.box(edge+k*len*j/n,y+.884,z,.026,.52,.026,{ornament:iron})
    ironwork(f,{x:post+k*.22,z,width:1.03,height:1.049,fold:1,rails:[.232,.948],spacing:.168})
  }
  if(!flags)return
  const start=groundLevel(f,door,.36),end=groundLevel(f,door,z+.51),span=z+.15
  f.box(door,(start+end)/2-.026,.36+span/2,1.068,.105,Math.hypot(span,start-end),dress,0,0,Math.atan2(start-end,span))
}

function discharge(f,x,eaves){
  fallPipe(f,x,eaves-.075,groundLevel(f,x,.22))
}

function gutters(f,eaves){
  eavesGutter(f,f.w,eaves-.075)
}

// The rounded nose throws the drip clear of the wall beneath the rail.
// POX0027650 shows the raised bed. Its precise section is inferred.
const coping=stockSection('james-garden-cope',[
  [-.5,-.5],[.5,-.5],[.5,.14],[.38,.41],[.28,.5],[-.28,.5],[-.38,.41],[-.5,.14]
])(dress)
const apron=stockSection('james-roof-apron',[
  [-.5,-.5],[.5,-.5],[.5,-.36],[-.31,-.11],[-.36,.5],[-.5,.5]
])(material('lead','#706d69'))

function gardenReturn(a,b,wall){
  const corner=run(...a,...b)
  corner.box(0,.148,0,corner.w,.918,.203,wall)
  corner.box(0,.624,0,corner.w,.094,.261,coping)
  corner.obstacle(0,0,corner.w,.24)
  ironwork(corner,{x:-corner.w/2,width:corner.w,height:1.113,rails:[1.049]})
}

// POX0027702, 1908. Pale springers and keys interrupt the darker rings
// above the paired boxes and the single attic light. The shallow rise,
// number of wedges and depth back to the square head are inferred.
function denmarkHead(g,x,y,w){
  const draw=mouldings(g),buff=new Color(dress.tint),dark=new Color(clay.tint)
  const r=w/2+.023,rise=.137,rad=(r*r+rise*rise)/(2*rise)
  const angle=Math.asin(r/rad)
  function point(u,bed,z){
    const a=u*angle,R=rad+bed
    return [x+Math.max(-.526,Math.min(.526,R*Math.sin(a))),y+rise-rad+R*Math.cos(a),z]
  }
  for(let i=0;i<9;i++){
    const a=2*i/9-1,b=a+2/9
    const p=point(a,0,.014),q=point(b,0,.014)
    draw(dark,[p[0],y,.014],[q[0],y,.014],q,p)
    const c=i%2?dark:buff,out=i===4?.056:i%2?.035:.043
    const u=a+.008,v=b-.008,h=i===4?.226:.185
    const face=z=>[point(u,0,z),point(v,0,z),point(v,h,z),point(u,h,z)]
    const front=face(out),back=face(-.012)
    draw(c,...front)
    for(let j=0;j<4;j++){
      const k=(j+1)%4
      draw(c,back[j],back[k],front[k],front[j])
    }
  }
}

// Looking back along James from Denmark, the entrance is round the
// corner. The two pale pointed lights in POX0027702 still open on the
// return (Mar 2026, 1562.70,982.48). Keep the lower wing to their left.
function denmarkCorner(id){
  const from=d(-20.4,54.8),to=d(-29.45,54.8),s=run(...from,...to)
  const depth=7.93,eaves=6.46,rise=2.65
  const {front:f,ends,rear}=streetRange({id,period:1905,from,to,depth,eaves,wall:red,
    source:plan+' '+james,inferred,gableEnds:[1],roof:{kind:'pitched',rise,cover}},s)
  const g=ends[1]
  for(const k of sides){
    g.opening({id:'lancet-'+k,x:-1.33+k*.735,y:1.91,width:.85,height:1.96,kind:'pointed',
      rise:.39,lights:1,rows:2,bars:0,trim:stone,
      chamber:{use:'sitting',station:g.survey(-1.33,0),shift:k*.735}})
    sash(g,'pair-'+k,-1.33+k*.53,4.79,.835,1.57,1,'chamber',-1.33)
    denmarkHead(g,-1.33+k*.53,5.575,.835)
  }
  sash(g,'attic',0,7.44,.918,1.313)
  denmarkHead(g,0,8.097,.918)
  entrance(g,'denmark-door',1.35,green,true)
  fence(g,0,depth,1.35,1.67,red)
  bay(f,'east-bay',-2.28,2.46,1.81,red)
  bay(f,'corner-bay',2.44,2.79,1.87,red)
  entrance(f,'james-door',-.11,wine)
  for(const x of [-2.28,-.11,1.92,2.96]){
    sash(f,'bedroom-'+x,x,4.82,.882,1.53,1,x===-.11?'landing':'chamber',x>0?2.44:x)
    brickHead(f,x,5.585,.882,clay.tint,x>0?1.036:undefined)
  }
  const loft=crossGable(f,'loft',{x:2.44,z:.077,width:3.75,eaves,rise:2.38,depth:3.69,
    wall:red,cover,coping:iron})
  sash(loft,'sash',0,7.21,.896,1.27)
  fence(f,-1.825,5.398,-.11,2.51,red,true)
  f.box(2.628,.237,2.51,3.787,1.18,.216,red)
  f.box(2.628,.855,2.51,3.82,.106,.282,dress)
  f.obstacle(2.628,2.51,3.787,.25)
  gardenReturn(f.survey(s.w/2,2.51),g.survey(-depth/2,1.67),red)
  for(const k of sides){
    yard(rear,'wing-'+k,k*s.w/4,k,s.w/2,15.47)
    divider(rear,k*s.w/2,15.47)
    stack(s,k*1.4-.22,eaves+rise-.13,-depth/2,3,clay)
  }
  divider(rear,0,15.47)
  gutters(f,eaves)
  gutters(rear,eaves)
  discharge(f,-.887,eaves)
}

// The taller houses sit over half-basements. Their stair occupies
// most of the path, which the shallow courts of Hurst Street cannot fit.
const plain={wall:clay,eaves:5.67,depth:6.8,flat:true,paint:green}
const brick={wall:red,eaves:5.93,depth:7.33,paint:blue}
const yellow={wall:stock,eaves:6.09,depth:7.61,paint:green}
const gauged={...yellow,round:true,band:red}
const arches={...brick,round:true,head:stock,rail:true}
const raised={...yellow,eaves:8.59,depth:8.11,raised:true,rail:true,paint:wine}
const coupled={...yellow,eaves:6.24,twin:true,head:red,round:true}
const high={...brick,eaves:6.41,depth:8.2,gable:true,high:true,band:stock,paint:green}
const rendered={...brick,wall:material('render','#d9cbae'),head:stone,rail:true}
const pointed={...coupled,lancets:true,head:stone}
const attic={...brick,eaves:6.21,loft:true,depth:8.24,rail:true}
const dormers={...yellow,eaves:6.29,dormer:true,depth:8.13}

function yard(f,id,x,hand,width,length){
  const w=Math.min(width*.45,2.27),wing=x-hand*(width-w)/2,light=x+hand*w/2
  sash(f,id+'-chamber',light,4.17,1.04,1.35,2,'chamber')
  sash(f,id+'-kitchen',light,1.54,1.07,1.27,2,'kitchen')
  // The fall is away from the house. Carry the brick cheek up to
  // the slate at the high end, leaving a sill above the lead chase.
  const depth=Math.min(length-1.38,length<10?3.23:4.45),rise=depth*.153
  const h=2.67,span=depth-.16
  sash(f,id+'-stair',wing,h+rise+.93,.736,1.139,2,'landing')
  f.block(wing,depth/2,w,depth)
  f.box(wing-hand*.08,1.03,span/2,w-.16,3.28,span,brown)
  const side=face(f,wing+hand*w/2,span/2,hand*Math.PI/2)
  const returnWall=f.elevation(id+'-scullery',side,{width:span,base:-.61,top:h,wall:brown,skin:true})
  const door=-hand*(span/2-.706),sill=gradedSill(returnWall,door,.89,.096)
  returnWall.door({id:'yard',x:door,width:.821,height:1.965,sill,kind:'boarded',paint:green})
  returnWall.box(door,sill-.105,.165,1.04,.21,.467,dress)
  returnWall.box(door,sill+2.044,-.013,1.16,.158,.217,material('wood','#6e503d'))
  returnWall.opening({id:'light',x:hand*.53,y:1.43,width:.858,height:.97,kind:'casement',lights:2,rows:2})
  const end=f.elevation(id+'-wash',face(f,wing,depth),{width:w,base:-.61,top:h,wall:brown,skin:true})
  end.opening({id:'light',x:0,y:1.701,width:Math.min(.919,w*.53),height:.861,kind:'casement',lights:2,rows:2})
  // One stock wedge closes the two cheeks including the last brick
  // behind the end fascia. The old tilted board left daylight below it.
  f.box(wing,h+rise/2,depth/2,w,rise,depth,cheek)
  f.box(wing,2.73+rise/2,depth/2+.031,w,.132,Math.hypot(depth,rise)+.15,cover,0,0,.152)
  // The lean-to stops short of the upstairs sill. Fold a lead apron
  // against the house and take each outlet at the party end, away
  // from the turn into the scullery door.
  f.box(wing,2.85+rise,.086,w,.162,.222,apron)
  const lip=2.661,pipe=wing-hand*(w/2-.176)
  f.box(wing,2.607,depth,w,.166,.072,material('wood','#776450'))
  eavesGutter(f,w,lip,depth+.119,wing)
  fallPipe(f,pipe,lip,groundLevel(f,pipe,depth+.14),depth+.119,depth+.091)
  const base=groundLevel(f,x,length)
  f.box(x,base+.53,length,width,1.79,.152,brown)
  f.box(x,base+1.46,length,width,.093,.196,coping)
  f.obstacle(x,length,width,.16)
}

const cheek=stockSection('james-scullery-head',[[-.5,-.5],[.5,-.5],[-.5,.5]])(brown)

function divider(f,x,length){
  const y=groundLevel(f,x,length/2)
  f.box(x,y+.447,length/2,.135,1.97,length,clay)
  f.box(x,y+1.461,length/2,length,.084,.168,coping,Math.PI/2)
  f.obstacle(x,length/2,.144,length)
}

function house(front,rear,i,x,span,hand,type,length,garden){
  const {wall,eaves,paint,high,flat,raised,round,head,twin,gable,rail}=type
  const id='house-'+(i+1),door=x+hand*(span/2-.914),light=x-.831*hand
  const sill=entrance(front,id+'-door',door,paint,round,raised?.805:.17)
  if(raised){
    for(let j=1;j<=4;j++)front.box(door,sill-.142-j*.159,.261+j*.238,1.14,.271,.274,dress)
    for(const k of sides){
      front.box(door+k*.633,sill-.386,.619,.118,1.25,1.21,wall)
      front.box(door+k*.633,sill+.236,.635,.166,.095,1.47,stone,0,0,.5)
    }
  }
  if(flat){
    sash(front,id+'-parlour',light,1.53,1.21,1.51,2,'sitting')
    brickHead(front,light,2.285,1.21,red.tint)
  }else{
    const width=Math.min(span-2.045,high?2.812:2.59)
    bay(front,id+'-bay',light,width,raised?2.31:1.613,wall,{high,second:eaves-1.461})
    if(gable){
      const g=crossGable(front,id+'-gable',{x:light,z:.88,width:width+.176,eaves,rise:1.325,
        depth:3.11,wall,cover,coping:cream})
      g.box(0,eaves-.125,-.436,width+.197,.273,.923,stone)
    }
    if(raised)front.box(light,.354,.825,1.09,.421,.052,iron)
  }
  function upper(name,x,width){
    const y=(raised?6.595:eaves)-1.423
    const axis=name==='stair'?door:light
    sash(front,id+'-'+name,x,y,width,1.418,flat?2:1,name==='stair'?'landing':'chamber',axis)
    if(head===red||head===stock)brickHead(front,x,y+.709,width,head.tint)
    else front.box(x,y+.8,.022,width+.268,.174,.144,head??stone)
    if(raised)sash(front,id+'-attic-'+name,x,eaves-1.092,width,1.136,2,'loft',axis)
  }
  if(type.lancets){
    for(const k of sides)front.opening({id:id+'-pair-'+k,x:light+.5*k,y:eaves-1.46,
      width:.823,height:1.715,kind:'pointed',rise:.419,lights:1,rows:2,bars:0,
      chamber:{station:front.survey(light,0),shift:k*.5,use:'chamber'}})
  }else if(!high){
    if(twin)for(const k of sides)upper('pair-'+k,light+.474*k,.789)
    else upper('main',light,1.093)
  }
  if(!flat||span>4.62)upper('stair',door,.88)
  if(type.loft){
    const g=crossGable(front,id+'-loft',{x:light,z:.03,width:Math.min(3.11,span-1.97),
      eaves,rise:2.132,depth:3.47,wall,cover,coping:iron})
    sash(g,'sash',0,eaves+.65,.83,1.058)
  }
  if(type.dormer){
    const base=eaves+.41
    const g=crossGable(front,id+'-dormer',{x:light,z:-.66,width:1.49,base,eaves:base+1.185,
      rise:.532,depth:2.792,wall:rendered.wall,cover})
    sash(g,'sash',0,base+.61,.985,1.006,2)
    for(const k of sides)g.box(k*.701,base+.583,-.94,.078,1.18,1.885,cover)
  }
  if(garden)fence(front,x,span,door,garden,wall,rail)
  yard(rear,id,-x,hand,span,length)
  if(raised)sash(rear,id+'-loft',-x,7.119,1,1.234,2)
}

// Split long roofs at party lines. Carry the handing through a step.
// Each row is the frontage as seen from the roadway, plot count,
// construction, clear yard behind the main house and private forecourt.
function terraces(prefix,map,source,rows){
  let last
  for(const [name,u,v,U,V,n,type,length,garden=2,first=1] of rows){
    const {depth,eaves,wall,band}=type,rise=depth*.309
    const pt=i=>map(u+(U-u)*i/n,v+(V-v)*i/n)
    for(let i=0;i<n;i+=4){
      const end=Math.min(n,i+4),from=pt(i),to=pt(end)
      const id=prefix+name+(n>4?'-'+(i+1):''),f=run(...from,...to),span=f.w/(end-i)
      const {front,rear}=streetRange({id,from,to,period:1905,source:plan+' '+source,inferred,
        depth,eaves,frontDepth:.291,wall,roof:{kind:'pitched',rise,cover}},f)
      for(const a of [front,rear])gutters(a,eaves)
      if(band){
        front.box(0,eaves-.372,.015,f.w,.157,.103,band)
        front.box(0,3.195,.017,f.w,.138,.094,band)
      }
      for(let j=i;j<end;j++){
        const hand=j%2?-first:first,x=(j-i+.5)*span-f.w/2
        house(front,rear,j,x,span,hand,type,length,garden)
        if(j||!last||last[0]!==u||last[1]!==v)divider(rear,-x+span/2,length)
        if(j===n-1)divider(rear,-x-span/2,length)
        if(j%2===0){
          const party=j+1<n?x+span/2:x
          stack(f,party,eaves+rise-.23,-depth/2,j+1<n?4:2,brown)
          discharge(front,j+1<n?party:x-span/2+.124,eaves)
          discharge(rear,j+1<n?-party:-x+span/2-.124,eaves)
          if(j+1<n&&hand>0){
            const y=groundLevel(front,party,garden)
            front.box(party,y+.174,garden/2,.13,.816,garden,wall)
            front.box(party,y+.606,garden/2,.181,.089,garden,dress)
            front.obstacle(party,garden/2,.141,garden)
          }
        }
      }
    }
    last=[U,V]
  }
}

// NHLE 1047075, SP52632 05582. The shallow red cottage interrupts
// the bays. Three barred upper sashes, central door and rectangular
// light. Leave off the later plaque and the bicycle business (to 1904).
function morris(id){
  const from=d(53.61,37.04),to=d(63.58,36.986),s=run(...from,...to)
  const depth=6.56,eaves=5.714,rise=2.09
  const {front,rear}=streetRange({id,period:1905,from,to,depth,eaves,wall:red,
    source:plan+' NHLE 1047075. Street View Mar 2026 from 1639.84,926.13.',inferred,
    roof:{kind:'pitched',rise,cover}},s)
  for(const x of [-2.865,0,2.865]){
    front.opening({id:'chamber-'+x,kind:'sash',x,y:4.392,width:1.02,height:1.445,lights:3,rows:4})
    brickHead(front,x,5.115,1.02,red.tint)
    if(x){
      front.opening({id:'parlour-'+x,kind:'sash',x,y:1.536,width:1.13,height:1.656,lights:3,rows:4})
      brickHead(front,x,2.364,1.13,red.tint)
      stack(s,x,7.75,-3.28,2,brown)
      sash(rear,'chamber-'+x,x,4.22,1.04,1.315,2)
      sash(rear,'kitchen-'+x,x,1.46,1.1,1.26,2)
    }
  }
  entrance(front,'entry',0,wine)
  entrance(rear,'rear',0,green)
  const y=groundLevel(front,0,3.84)
  for(const k of sides){
    const u=k*(s.w/4+.372),width=s.w/2-.744
    front.box(u,y+.221,3.84,width,1.043,.226,red)
    front.box(u,y+.774,3.84,width,.097,.273,dress)
    front.box(k*.802,y+.425,3.84,.308,1.331,.332,red)
    front.box(k*.802,y+1.123,3.84,.373,.106,.386,dress)
    front.obstacle(u,3.84,width+.12,.25)
    divider(rear,k*s.w/2,20.15)
  }
  ironwork(front,{x:-.607,z:3.84,width:1.083,height:1.036,fold:1,rails:[.26,.923]})
  const a=groundLevel(front,0,.361),b=groundLevel(front,0,4.856)
  front.box(0,(a+b)/2-.021,2.608,1.143,.098,Math.hypot(4.495,b-a),dress,0,0,Math.atan2(a-b,4.495))
  rear.box(0,.46,20.15,s.w,2,.164,brown)
  rear.obstacle(0,20.15,s.w,.17)
  gutters(front,eaves)
  gutters(rear,eaves)
  discharge(front,-s.w/2+.128,eaves)
}

// Two cream lancets and a narrow slit in the gable survive on the east
// face. Street View Sep 2024 from 1728.99,819.76. Earlier use uncertain.
function twinLights(id){
  const from=w(202.42,68.35),to=w(202.36,77.12),s=run(...from,...to)
  const depth=7.83,eaves=6.12,rise=2.56
  const {front,rear}=streetRange({id,from,to,period:1905,depth,eaves,wall:red,
    roof:{kind:'pitched',rise,cover},source:plan+' '+james,inferred},s)
  const g=crossGable(front,'gable',{x:0,z:.092,width:5.48,eaves,rise,depth:4.05,
    wall:red,cover,coping:stone})
  g.opening({id:'vent',x:0,y:eaves+.945,width:.416,height:.857,kind:'pointed',lights:1,rows:1,bars:0,rise:.196})
  for(const k of sides){
    front.opening({id:'lancet-'+k,x:k*.893,y:4.72,width:1.592,height:2.16,kind:'pointed',
      rise:.672,lights:1,rows:2,bars:0,trim:stone})
    sash(front,'ground-'+k,k*.893,1.591,1.429,1.83,2)
    sash(rear,'first-'+k,k*2.04,4.431)
    sash(rear,'ground-'+k,k*2.04,1.57)
  }
  entrance(front,'entry',-3.196,green,true)
  fence(front,0,s.w,-3.196,2.543,red,true)
  entrance(rear,'yard',0,green)
  rear.box(0,.45,14.83,s.w,1.914,.164,brown)
  rear.obstacle(0,14.83,s.w,.17)
  for(const k of sides)divider(rear,k*s.w/2,14.83)
  stack(s,-3.45,eaves+rise-.532,-depth/2,2,clay)
  for(const f of [front,rear])gutters(f,eaves)
  discharge(front,s.w/2-.12,eaves)
}

export function cowleyJames(){
  denmarkCorner('james-street/denmark')
  morris('james-street/16')
  twinLights('james-street/twin-lights')
  terraces('james-street/',d,james,[
    // East of Denmark, then the lane up to St John's Mission House.
    ['mission-west',-22.45,37.5,-10.3,37.439,2,rendered,7.8,2.94],
    ['mission',-10.3,37.439,10.24,37.336,4,brick,14.1,2.94],
    ['lane-end',10.24,37.336,15.31,37.31,1,plain,18.3,2.9,-1],
    ['lane-east',26.44,37.27,32.2,37.242,1,raised,17.6,2.95],
    ['arched-pair',33.14,37.23,44.2,37.127,2,arches,18.39,2.95],
    ['cottages',44.2,37.127,53.61,37.04,2,plain,19.89,2.87],
    ['terrace',66.91,36.98,82.32,36.842,3,brick,18.25,2.71],
    ['upper',82.32,36.842,110.32,36.59,5,yellow,17.68,2.74,-1],
    // Opposite. Retain the access lanes between the first short pairs.
    ['villa',-11.04,54.79,-18.4,54.79,1,high,16.64,2.47],
    ['high-pair',7.49,54.73,-2.44,54.79,2,raised,16.43,2.51,-1],
    ['gables',20.16,54.705,8.37,54.73,2,high,16.51,2.42],
    ['south-red',36.19,54.66,20.16,54.705,3,arches,17.19,2.44],
    ['basements',55.33,54.49,36.19,54.66,4,raised,16.31,2.46],
    ['south-brick',76.87,54.265,55.33,54.49,5,brick,13.83,2.28,-1],
    ['hurst-end',97.02,54.01,76.87,54.265,5,plain,7.16,2.08]
  ])
  terraces('james-street/',w,james,[
    ['chapel-wall',186.02,87,186.154,76.38,2,yellow,16.08,2.19],
    ['chapel-pair',186.154,76.38,186.284,66.09,2,rendered,16.08,2.19],
    ['chapel-stock',186.284,66.09,186.48,50.63,3,yellow,16.08,2.19],
    ['chapel-end',185.94,99.32,186.02,87,2,plain,17.4,2.43],
    ['school',184.48,138.44,186.02,121.55,4,brick,9.55,1.89],
    ['east',202.429,55.61,202.42,68.35,2,plain,17.02,2.72],
    ['st-marys',202.36,77.12,202.219,97.71,4,brick,7.16,2.46],
    ['bend',202,116.92,200.82,138.58,4,plain,12.72,2.23],
    ['hurst',200,145,193.44,160.92,3,yellow,8.66,1.82]
  ])
}

// The end house turns its bay towards St Mary's Road. One narrow sash
// sits between that tall stack and the corner. Keep the south wall
// independent of the roof line northwards on Crown Street.
function crownEnd(id,source){
  const from=w(247.68,111.945),to=w(252.18,102.34),s=run(...from,...to)
  const depth=8.46,eaves=6.426,rise=2.78
  const {front,ends,rear}=streetRange({id,period:1905,from,to,depth,eaves,wall:stock,
    gableEnds:[-1],roof:{kind:'pitched',rise,cover},source:plan+' '+source,inferred},s)
  bay(front,'road-bay',-2.753,2.792,1.694,stock,{high:true,second:4.875})
  const end=ends[-1]
  bay(end,'return-bay',1.592,2.66,1.694,stock,{high:true,second:4.875})
  sash(end,'end',-1.31,4.812,.863,1.41)
  sash(end,'top',0,7.25,.801,1.127)
  entrance(end,'return',-1.31,green,true)
  sash(front,'stair',-.378,4.812,.898,1.411)
  sash(front,'pair',2.94,4.812,1.412,1.451,2)
  bay(front,'parlour',2.94,2.51,1.625,stock)
  entrance(front,'entry',.178,green,true)
  // Low coping and railings follow both windows into the corner.
  // A short wall connects the two changes of direction at the gate.
  fence(end,.774,7.19,-1.31,3.12,stock,true)
  fence(front,-2.61,5.49,.178,1.847,stock,true)
  fence(front,2.922,4.773,.178,1.847,stock,false,false)
  gardenReturn(front.survey(-s.w/2,1.847),end.survey(depth/2,3.12),stock)
  for(const k of sides){
    yard(rear,'rear-'+k,k*s.w/4,k,s.w/2,5.24)
    divider(rear,k*s.w/2,5.24)
  }
  divider(rear,0,5.24)
  stack(s,-.44,eaves+rise-.26,-depth/2,4,clay)
  gutters(front,eaves)
  discharge(front,-1.166,eaves)
}

export function cowleyCrown(){
  const source='Street View Sep 2024, 1783.71,859.47 and 1765.76,884.19. Crown Street towards Cowley, and splayed end at St Mary’s Road.'
  terraces('crown-street/',w,source,[
    ['west-low',253.36,97.66,253.723,76.15,4,plain,14.37,2.044],
    ['west-bays',253.723,76.15,254.15,50.812,5,rendered,15.64,2.058],
    ['east-roofs',268.94,50.12,268.341,78.46,5,dormers,20.14,2.18],
    ['east-red',268.341,78.46,268.007,94.26,3,brick,20.27,1.894,-1],
    ['east-end',268.007,94.26,267.71,108.33,3,plain,19.14,1.91]
  ])
  crownEnd('crown-street/bend',source)
}

// South of Regent Street the last five two-storey projections carry
// little gables. Opposite them the heads are in red, in a stock wall,
// with a pair rather than a single chamber light over each low bay.
export function cowleyRegent(){
  const source='Street View Mar 2026, 1641.79,1001.55 and 1676,980.59 along Regent Street, 1584.57,1017.38 on Denmark Street.'
  terraces('regent-street/',d,source,[
    ['north-west',-25.71,105.71,-3.91,105.434,5,brick,17.16,2.01],
    ['north',-3.91,105.434,35.87,104.93,8,yellow,16.63,2.01],
    ['north-pairs',35.87,104.93,57.36,104.658,4,coupled,16.51,1.94],
    ['north-east',57.36,104.658,72.21,104.47,3,coupled,16.48,1.99],
    ['south-east',72.24,119.65,47.36,119.932,5,high,14.83,2],
    ['south',47.36,119.932,6.86,120.392,9,brick,15.25,2.12],
    ['south-west',6.86,120.392,-20.03,120.697,6,brick,15.34,1.94],
    ['denmark-turn',-20.03,120.697,-27.32,120.78,1,plain,16.24,2.08,-1]
  ])
  terraces('denmark-street/',d,source,[
    ['yard',-43.112,114.52,-43.274,91.96,4,brick,7.09,1.45],
    ['regent',-27.205,145.18,-27.488,154.19,2,plain,11.64,1.67],
    ['west-side',-43.62,165.31,-43.26,138.84,6,plain,10.19,1.68]
  ])
}

export function cowleyBullingdon(){
  const source='Street View Mar 2026, 1849.17,908.01 and 1818.58,960.31 above St Mary’s, 1738.99,1030.79 and 1625.77,1114.58 along Bullingdon Road.'
  // A break between the two western groups and another opposite it.
  // Keep the unbuilt plots on the nursery side.
  terraces('bullingdon-road/',w,source,[
    ['west-north',329.35,87.37,330.52,66.46,4,gauged,18.54,2.11],
    ['west-pair',328.28,108.68,329.35,87.37,4,yellow,18.34,1.94,-1],
    ['west-south',326.16,138.73,327.72,115.05,5,brick,16.07,2.12],
    ['west-end',325.29,157.964,326.16,138.73,4,dormers,9.33,1.9],
    ['nursery',347.8,69.74,346.015,96.15,5,gauged,23.24,2.11],
    ['nursery-pair',346.015,96.15,345.42,104.96,2,yellow,21.67,2.05],
    ['nursery-south',345.14,110.17,344.16,126.41,3,brick,21.42,2.02],
    ['eastern-court',343.94,138.85,342.73,157.63,4,plain,16.97,2.21]
  ])
  terraces('bullingdon-road/',d,source,[
    // Denmark to Hurst. The north side stops well short of the corner.
    ['north-villa',-8.91,186.91,2.31,185.48,2,arches,21.64,2.63],
    ['north-stock',9.24,184.56,36.12,181.04,6,yellow,22.43,2.68],
    ['north-red',37.51,180.92,64.41,178.457,6,gauged,19.87,2.06],
    ['north-end',64.41,178.457,81.74,176.87,4,brick,18.17,1.87],
    ['south-east',80.83,193.13,53.57,195.76,6,brick,14.69,2.11],
    ['south-pairs',53.57,195.76,14.18,199.56,8,yellow,18.97,2.46],
    ['south-rise',12.97,199.71,-20.02,203.72,7,arches,19.67,2.45],
    // Open return at the Iffley Road inn. The first complete plots
    // are set well back from that triangular parcel.
    ['lower-north',-84.62,197.66,-52.12,192.58,6,gauged,13.24,2.16],
    ['lower-south',-52.882,208.95,-86.22,214.179,7,brick,23.12,2.44],
    ['lower-end',-86.22,214.179,-108.86,217.73,4,rendered,19.63,2.61]
  ])
  terraces('bullingdon-road/',d,source,[
    ['upper-turn',116.71,173.41,141.21,170.027,5,yellow,13.83,2.14],
    ['upper',141.21,170.027,170.66,165.96,6,brick,12.62,2.12],
    ['upper-south',158.84,183.724,136.382,186.847,5,plain,8.97,1.73],
    ['upper-south-end',136.382,186.847,119.01,189.263,4,gauged,8.86,2.31]
  ])
}

// A second bearing after the Bullingdon junction. St Mary's Road and
// Hurst Street close up by ten metres through the first block.
const m=(a,b)=>w(329+.89821*a-.43955*b,187+.43955*a+.89821*b)

export function cowleyHurst(){
  const source='Street View Mar 2026 from 1729.81,988.75, 1832.07,1138.79 and 1960.63,1284.42 along Hurst Street.'
  terraces('hurst-street/',d,source,[
    ['west',96.031,104.628,95.47,70.89,7,plain,8.29,1.91],
    ['regent',97.81,172.73,96.21,119.96,11,brick,7.56,1.93],
    ['east',111.25,88.16,112.98,142.87,11,yellow,16.48,2.03]
  ])
  terraces('hurst-street/',m,source,[
    ['north-pairs',22.61,71.847,34.91,74.02,2,yellow,10.78,1.89],
    ['north-villas',36.41,74.28,58.31,78.14,4,coupled,22.11,2.05],
    ['north-end',59.44,78.36,76.66,81.402,4,gauged,21.48,2.06],
    ['henley',81.79,82.4,117.48,81.853,7,gauged,22.23,2.45],
    ['north-brick',117.48,81.853,145.31,81.426,6,brick,21.5,2.36],
    ['aston',145.31,81.426,174.44,80.98,6,yellow,22.34,2.27],
    ['leopold',194.63,80.21,217.42,79.11,5,plain,14.66,1.84],
    // Beyond Leopold the map has four breaks before Magdalen Road.
    ['council',232.59,78.921,265.78,78.424,7,yellow,20.95,2.04],
    ['lower-stock',265.78,78.424,306.15,77.82,8,coupled,20.6,2.09],
    ['lower-pair',309.87,77.724,320.07,77.495,2,gauged,20.98,2.21],
    ['lower-end',324.24,77.456,335.32,77.32,2,yellow,21.52,2.16],
    ['upper-south',65.09,95.83,40.19,91.414,5,plain,11.28,1.94],
    ['south-pair',35.26,90.587,19.71,87.868,3,brick,8.57,2.05],
    ['south',164.42,97.27,128.71,97.837,8,yellow,20.14,2.09],
    ['south-brick',128.71,97.837,100.14,98.29,6,gauged,13.26,2.01],
    ['south-aston',218.24,94.84,207.31,95.48,2,yellow,19.32,2.13],
    ['south-leopold',272.16,93.849,232.94,94.32,8,gauged,26.72,2.11],
    ['south-coupled',303.99,93.467,272.16,93.849,7,coupled,26.96,2.15],
    ['south-end',332.95,93.12,303.99,93.467,6,yellow,26.68,2.23]
  ])
  // Henley opposite 1688.11,1178.24. A single high red gable divides
  // pointed pairs from square-headed ones across the same party line.
  const h=(x,y)=>w(211+.53*x+.848*y,367-.848*x+.53*y)
  const cross='Street View Mar 2026, Henley Street at 1688.11,1178.24. Aston Street Sep 2024 at 1785.99,1226.79. Roof and projection types beyond these groups inferred.'
  terraces('henley-street/',h,cross,[
    ['north-corner',-73.15,98.68,-60.33,97.925,3,brick,20.2,2.47],
    ['north',-60.33,97.925,-9.63,94.94,10,yellow,21.94,2.31],
    ['north-arches',-8.4,94.9,1.21,94.546,2,pointed,20.34,2.11],
    ['north-gable',1.21,94.546,6.62,94.346,1,{...attic,twin:true},21.36,2.12],
    ['north-pairs',6.62,94.346,36.38,93.249,6,coupled,20.34,2.11],
    ['north-east',36.38,93.249,89.63,91.286,11,coupled,20.1,2.14],
    ['east-end',89.63,91.286,103.36,90.78,3,gauged,20.52,2.21],
    ['south-east',104.15,106.92,55.03,108.615,10,yellow,20.72,2.11],
    ['south',55.03,108.615,-1.61,110.57,11,coupled,21.64,1.91],
    ['south-west',-2.91,110.65,-43.27,113.0,9,gauged,19.15,2.09],
    ['south-end',-43.27,113.0,-66.2,114.335,5,brick,18.29,2.14]
  ])
  terraces('aston-street/',h,cross,[
    ['north-west',-12.81,196.245,13.19,194.364,5,yellow,18.22,2.07],
    ['north-central',13.19,194.364,44.21,192.12,6,high,18.86,2.34],
    ['north',45.49,192.01,78.99,189.147,7,attic,18.74,2.25],
    ['north-east',78.99,189.147,102.47,187.14,5,gauged,17.87,1.95],
    ['south-east',103.46,203.32,73.63,205.817,6,brick,19.32,2.19],
    ['south',73.63,205.817,41.289,208.524,6,yellow,19.45,2.28],
    ['south-west',41.289,208.524,-9.92,212.81,10,coupled,19.17,2.11]
  ])
}

export function cowleyMarys(){
  const source='Street View Mar 2026, St Mary’s Road at 1727.66,856.38, 1774.81,920.67 and 1889.49,1069.17. Leopold Street at 1933.67,1165.72.'
  terraces('st-marys-road/',w,source,[
    ['west',217.21,102.829,227.54,107.181,2,yellow,4.89,1.52]
  ])
  terraces('st-marys-road/',d,source,[
    ['crown-east',187.46,80.292,187.796,101.14,4,rendered,9.36,1.96],
    ['crown-east-end',187.796,101.14,188.01,114.41,3,plain,17.67,1.85],
    ['west-south',171.65,129.68,171.27,96.21,6,plain,10.17,2.12],
    ['west-north',171.08,88.56,170.94,79.26,2,yellow,9.16,2.13]
  ])
  terraces('st-marys-road/',m,source,[
    ['nursery',12.72,-8.153,33.03,-8.224,4,yellow,11.67,2.26],
    ['nursery-end',37.41,-8.246,57.36,-8.373,4,plain,10.94,2.17],
    ['south-west',54.97,7.818,22.459,8.033,7,brick,10.93,2.17],
    ['south-low',91.23,7.072,59.76,7.79,6,plain,17.23,2.19],
    ['south-gardens',115.66,6.543,96.13,6.94,4,arches,21.16,2.23],
    ['leopold-west',162.67,5.58,127.26,6.28,7,gauged,21.49,2.12],
    ['leopold',198.36,5.94,163.87,5.54,7,yellow,22.6,2.26],
    ['leopold-end',217.02,6.137,198.36,5.94,4,plain,19.25,1.94],
    // The narrow link itself is mainly garden walls on the OS.
    // Keep the breaks beside the only two short returns.
    ['link-west',218.19,51.48,218.56,36.71,3,plain,5.62,1.97],
    ['link-east',235.368,31.11,234.99,46.51,3,brick,6.44,2.01]
  ])
}
