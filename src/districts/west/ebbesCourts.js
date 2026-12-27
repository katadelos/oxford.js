import {building} from '../../architecture/building.js'
import {crossGable} from '../../architecture/gable.js'
import {facingDepth} from '../../core/facade.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {pairedTerrace} from '../../architecture/terrace.js'
import {material} from '../../architecture/materials.js'
import {placed} from '../../core/placement.js'
import {brickHead,face,gradedSill,groundLevel,iron,oak,pi,slate,stone,pitch,stack} from '../../architecture/range.js'
import {light,plum,green,umber,clay,stock,lime,blue,paving} from './churchSouthFabric.js'

const plan='OS Oxford 25-inch XXXIX.3, revision of 1898'
const union=plan+'; POX0063874 (c.1935), numbered print of POX0102805, Friars St 65–67 and 1 Union St'
const grey=material('render','#b4a68f')

function line(s,x,z,X,Z){
  const a=(x+X)/2,b=(z+Z)/2
  const f=placed(s.level(a,b),a,b,Math.atan2(z-Z,X-x),0)
  f.w=Math.hypot(X-x,Z-z)
  return f
}

// Half-round iron on a fascia. The shoe discharges above the flags.
export function eavesDrain(f,h,...positions){
  f.box(0,h-.103,.035,f.w,.167,.092,'#564338')
  f.cyl(0,h-.133,.128,.077,.077,f.w,iron,8,pi/2)
  for(const x of positions){
    const b=groundLevel(f,x,.16)
    f.cyl(x,(h+b)/2,.112,.047,.05,h-b-.21,iron,7)
    for(let y=h-.34;y>b+.24;y-=2.31){
      f.box(x,y,.067,.169,.047,.136,iron)
      f.cyl(x,y,.112,.066,.061,.084,iron,7)
    }
    f.beam(x,b+.19,.112,x,b+.07,.26,.096,iron)
  }
}

export function stoop(f,id,x,paint,{width=.93,height=1.97,fan=.235,kind='panelled',round=false}={}){
  const sill=gradedSill(f,x,width+.19,.156,.21)
  f.door({id,x,width,height,sill,z:-.097,kind,fanlight:fan?(round?'round':'square'):null,fanHeight:fan,paint})
  f.box(x,sill-.154,.152,width+.19,.286,.415,stone)
  f.box(x,sill-.045,.154,width+.237,.088,.451,'#b6ac94')
  return sill+height+fan
}

// Lighter central lintels on No.66. Two sashes crowd together by
// the east end, leaving the last doorway tight against the blind gable.
function unionCorner(s){
  const f=line(s,-29.69,713.17,-16.45,708.2),h=5.83,d=6.69
  const {front,rear,plots}=pairedTerrace(f,{id:'st-ebbes/row--68-728-2',width:f.w,depth:d,eaves:h,
    period:1907,source:union,inferred:'Eaves scaled from doors. Rear lights, finish colours and court depth.',
    base:-1.32,roof:{rise:2.13,cover:slate},wall:plum,houses:3,doorInset:1,windowFraction:.21})
  for(const {id,index:i,x,door,window} of plots){
    const c=i===1?'#baa98b':'#694238',y=stoop(front,id+'-door',door,i===1?green:umber,{fan:0,width:.94,height:2.17})
    front.box(door,y+.159,.025,1.35,.304,.11,c)
    light(front,id+'-room',window,1.563,1.167,1.58)
    light(front,id+'-chamber',window,4.52,1.076,1.423)
    front.box(window,2.511,.025,1.541,.304,.11,c)
    front.box(window,5.37,.024,1.344,.24,.102,'#634333')
    light(rear,id+'-rear',-x,4.38,1,1.37)
    light(rear,id+'-kitchen',-window,1.49,.91,1.12)
    stoop(rear,id+'-yard',-door,oak,{kind:'boarded',fan:0})
  }
  front.course({y:-.127,z:.012,height:.99,depth:.066,material:grey})
  const cheek=face(f,f.w/2,-d/2,pi/2)
  cheek.box(0,2.395,.009,d,6.87,.037,grey)
  f.gable(f.w/2,h,-d/2,.054,2.134,d,grey)
  cheek.box(0,-.127,.033,d,.99,.055,'#a99c83')
  eavesDrain(front,h,f.w/2-1.94)
  eavesDrain(rear,h,-.16)
  for(const x of [-2.36,2.36])stack(face(f,x,-d/2,pi/2),0,h+1.88,0,3,plum)
}

export function ebbesCourts(s){
  gardens(s)
  newStreet(s)
  friarsStreet(s)
}

// Brick backs are set against the window side of each house. A pair of
// sculleries shares a wall. The yard door and the passage keep their own
// strips of open ground all the way to the boundary.
export function kitchen(rear,id,x,width,projection,wall,source){
  const end=face(rear,x,projection)
  end.w=width
  const {front}=streetRange({id,depth:projection,eaves:2.48,wall,period:1907,source,
    inferred:'Scullery use, casement, roof and exact depth',roof:{rise:.54,cover:slate}},end)
  light(front,'sink',0,1.5,Math.min(width-.41,1.03),.94,'casement',2,3)
  front.box(0,2.07,.02,1.23,.143,.128,plum)
  front.cyl(0,2.36,.145,.063,.063,width,iron,7,pi/2)
}

export function enclosure(f,x,z,X,Z,h=1.61,wall=plum){
  const d=Math.hypot(X-x,Z-z)
  if(d<.05)return
  const p=face(f,(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x))
  const b=groundLevel(p,0,0)
  p.box(0,h/2+b-.36,0,d,h+.72,.164,wall)
  p.box(0,h+b,0,d,.113,.235,'#775343')
  p.obstacle(0,0,d,.17)
}

// End gates are for service, independent of the entrances in the house.
export function yardGate(f,x,z,w,h=1.61){
  const b=groundLevel(f,x,z)
  f.box(x,b+h/2,z,w,h,.076,'#584736')
  for(const k of [-1,1]){
    f.box(x+k*w/2,b+h/2,z,.127,h+.17,.153,oak)
    f.box(x,b+h/2+k*h*.335,z-.065,w,.113,.081,umber)
  }
  f.beam(x-w*.46,b+.24,z-.061,x+w*.46,b+h-.24,z-.061,.083,umber)
  f.obstacle(x,z,w,.104)
}

function yard(rear,id,x,w,t,length,projection,wall,source,gated){
  const east=x+w/2,west=x-w/2
  enclosure(rear,west,0,west,length)
  if(gated){
    const left=x+.1*t-.54
    enclosure(rear,west,length,left,length)
    yardGate(rear,left+.54,length,1.08)
    enclosure(rear,left+1.08,length,east,length)
  }else enclosure(rear,west,length,east,length)
  if(projection){
    const width=Math.min(2.22,w*.463)
    kitchen(rear,id+'-scullery',x+t*(w-width)/2,width,projection,wall,source)
  }
}

// Upper storeys retain a regular head even where the threshold climbs.
function heads(f,x,y,w,kind){
  if(kind==='gauged')brickHead(f,x,y+.012,w,'#834431')
  else f.box(x,y+.118,.02,w+.284,.217,.102,kind==='stone'?'#c5b699':'#704632')
}
const plain={wall:plum,paint:green,head:'timber',fan:0,bars:3}
const newSt={wall:clay,paint:umber,head:'gauged',fan:.24,bars:3}
const norfolk={wall:stock,paint:blue,head:'stone',fan:.301,bars:2}
const court={wall:clay,paint:'#4c4437',head:'timber',fan:0,bars:2}
const white={wall:lime,paint:green,head:'stone',fan:.21,bars:3}

// Full-height piers either side of the covered way carry a short
// timber-bedded breast. Keep the flags and both mouths on its axis.
function entryRange(f,spec,axis){
  const {width:w,depth:d,eaves:h,base,wall,roof}=spec
  const model=building(f,spec),width=1.32,head=2.25
  for(const [l,r] of [[-w/2,axis-width/2],[axis+width/2,w/2]]){
    f.box((l+r)/2,(base+h)/2,-d/2,r-l,h-base,d-2*facingDepth,wall)
    f.block((l+r)/2,-d/2,r-l,d)
  }
  f.box(axis,(head+h)/2,-d/2,width,h-head,d-2*facingDepth,wall)
  f.box(axis,head-.015,-d/2,width,.03,d,umber)
  pitch(f,0,h,-d/2,w,d,roof.rise,roof.cover,wall)
  const front=model.elevation('front',f,{skin:true})
  const rear=model.elevation('rear',face(f,0,-d,pi),{skin:true})
  for(const p of [front,rear]){
    const x=p===front?axis:-axis
    p.aperture({x,width,top:head})
    p.part('passage',{kind:'passage',x,y:head/2,z:-d/2,width,height:head,depth:d})
    p.box(x,head+.11,.01,width+.4,.22,.16,umber)
  }
  return {model,front,rear}
}

// The gap occupies part of the two adjacent plots. Push the two doors
// out together and leave the party line open right through the shell.
function houses(f,{id,n,d,h,style,source,firstHand=1,pass=0,yardDepth=0,wings=[],gates=[],shop=-1,previous=0}){
  const {wall,paint,head,fan,bars}=style
  const w=f.w/n,rise=d*(style===plain?.348:.293),roof={rise,cover:slate}
  const spec={id,width:f.w,depth:d,base:-1.36,eaves:h,period:1907,wall,roof,source,
    inferred:'House divisions within ranges, heights, sash sizes, colours and service uses',
    houses:n,doorInset:Math.min(w*.231,.982),windowFraction:.201,firstHand}
  const axis=(pass-n/2)*w
  const {front,rear,plots,model}=pass?entryRange(f,spec,axis):pairedTerrace(f,spec)
  const drains=[],backs=[]
  for(let i=0;i<n;i++){
    const t=firstHand*(i%2?-1:1),x=(i-(n-1)/2)*w
    const name='house-'+(i+1),near=pass&&(i===pass||i===pass-1)
    const a=near?x+t*(w/2-1.48):plots?.[i].door??x+t*(w/2-spec.doorInset)
    const u=near?x-t*w*.251:plots?.[i].window??x-t*w*.201
    if(pass)model.part(name,{kind:'house',x,y:h/2,width:w,height:h,door:a,window:u})
    const wide=w>4.57,ww=wide?1.224:1.081,winH=style===court?1.231:1.451
    if(i===shop)front.shop({id:name+'-shop',x,width:w-.18,tint:paint,entry:t,name:''})
    else{
      const lintel=stoop(front,name+'-door',a,paint,{fan,width:w<4?.863:.942})
      heads(front,a,lintel,.967,head)
      light(front,name+'-room',u,1.528,ww,winH,'sash',bars,4)
      heads(front,u,1.528+winH/2,ww,head)
    }
    const y=h>7?4.242:h-1.15
    const chamber=i===shop?Math.max(y,4.49):y
    const ht=i===shop?Math.min(1.3,2*(h-chamber-.35)):1.268
    const upper=style===court?x:u
    light(front,name+'-chamber',upper,chamber,1.058,ht,'sash',bars,4)
    heads(front,upper,chamber+ht/2,1.058,head)
    if(h>7){
      light(front,name+'-upper',upper,h-1.049,1.037,1.126,'sash',bars,4)
      light(rear,name+'-attic',-x,h-1.053,.968,1.089)
    }
    if(w>5.28&&style===norfolk)light(front,name+'-stair',a,chamber,.794,1.19,'sash',2,4)
    light(rear,name+'-rear',-x,y,.972,1.21,'sash',2,4)
    stoop(rear,name+'-yard',-a,oak,{fan:0,width:.854,kind:'boarded'})
    const projection=wings[i]??0
    if(!projection)light(rear,name+'-kitchen',-u,1.44,.933,1.051,'casement',2,3)
    if(yardDepth){
      const length=Array.isArray(yardDepth)?yardDepth[i]:yardDepth
      if(length){
        const cut=near?.72:0,b=-x+t*cut/2
        yard(rear,id+'/'+name,b,w-cut,t,length,projection,wall,source,gates.includes(i))
        const prev=pass&&i===pass?0:!i?previous:Array.isArray(yardDepth)?yardDepth[i-1]:length
        if(prev<length)enclosure(rear,b+(w-cut)/2,prev,b+(w-cut)/2,length)
      }
    }
    // Fires back onto the party wall opposite the paired entrances.
    if(t<0||i===n-1){
      const single=t>0||i===n-1
      const q=x+(single?w/2-.523:w/2)
      stack(face(f,q,-d/2,pi/2),0,h+rise-.331,0,single?2:4,plum)
    }
    if(t>0&&i<n-1){
      const q=x+w/2-(near?.812:0)
      drains.push(q)
      backs.push(-q)
    }
  }
  if(!drains.length){drains.push(-f.w/2+.141);backs.push(f.w/2-.141)}
  eavesDrain(front,h,...drains)
  eavesDrain(rear,h,...backs)
  front.course({y:-.198,z:.006,height:1.044,depth:.072,material:style===plain?grey:plum})
  if(style===norfolk)front.course({y:h-.364,z:.019,height:.113,depth:.102,material:clay})
  if(pass)paving(...f.survey(axis,.187),...f.survey(axis,-d-yardDepth),1.265)
}

// Keep short ranges on rigid datums. Fractional starts are survey
// coordinates. The house number in the id resets at each roof break.
function street(s,x,z,X,Z,count,d,h,style,options={}){
  const {source=plan,breaks=Math.ceil(Math.hypot(X-x,Z-z)/26),
    yardDepth=0,firstHand=1,wings=[],gates=[],pass=0,shop=-1}=options
  const at=i=>[x+(X-x)*i/count,z+(Z-z)*i/count]
  for(let group=0;group<breaks;group++){
    const a=Math.round(count*group/breaks),b=Math.round(count*(group+1)/breaks)
    const f=line(s,...at(a),...at(b))
    houses(f,{id:'st-ebbes/row-'+x+'-'+z+'-'+group,n:b-a,d,h,style,source,
      firstHand:a%2?-firstHand:firstHand,pass:a<pass&&pass<b?pass-a:0,shop:shop-a,
      previous:a?(Array.isArray(yardDepth)?yardDepth[a-1]:yardDepth):0,
      yardDepth:Array.isArray(yardDepth)?yardDepth.slice(a,b):yardDepth,
      wings:wings.slice(a,b),gates:gates.map(i=>i-a)})
  }
}

// Penson’s Gardens, King's St, the short courts behind Charles St.
// POX0109140 (1909) gives local scale and the contrast between the
// outer houses and the low court roofs. Exact subdivisions inferred.
function gardens(s){
  street(s,-30.84,464.33,-52.38,480.68,5,4.44,5.41,newSt)
  street(s,-26.98,474.66,-43.57,487.86,4,3.69,5.19,plain)
  street(s,-54,499,-43,491,3,5.9,4.84,court)
  street(s,175,471,174.19,496,5,6.74,5.47,plain)
  street(s,96,552,77,546,4,6.22,5.29,norfolk)
  street(s,129,560,104,554,6,6.54,5.27,plain)
  street(s,153,547,178.6,555.7,6,6.8,5.32,newSt)
  street(s,179.4,556,212.2,560.5,7,6.82,5.46,norfolk)
  street(s,174,565,151,558,5,6.12,5.17,plain,{yardDepth:4.81,wings:[0,2.2,2.2]})
  street(s,210,570,182,567.2,6,7.55,5.43,newSt)
  street(s,180,578,175.23,598.18,5,6.12,5.21,norfolk,{yardDepth:[0,0,2.17,4.7,4.7],wings:[0,0,0,2.37,2.37]})
  street(s,166,604,173,572,7,7.09,5.32,newSt)
  street(s,149,573,143,595,5,6.91,5.29,court)
  street(s,123.2,594,129,578,4,6.22,5.12,norfolk)
  street(s,103,562,97,594,7,6.35,5.41,newSt,{yardDepth:7.89,wings:[0,2.49,2.49,0,0,2.88,2.88]})
  street(s,88,585,93,560,5,6.17,5.43,plain,{yardDepth:6.93,wings:[0,0,2.33,1.98]})
  street(s,68,586.5,81,585,3,5.43,5.41,court)
  street(s,68,557,70,579,4,6.23,5.67,court)
  street(s,95,605,123,600,6,6.72,5.17,court)
  street(s,208.5,600,210.6,579,4,8.21,5.48,plain)
  street(s,205,623,207,610,3,7.51,5.36,norfolk)
  street(s,183,612,197.5,616,3,6.73,5.29,newSt)
  street(s,188,521,214,526,5,6.14,5.27,plain)
  street(s,215.5,518,215,506,3,7.2,5.31,white)
  street(s,190,515,190,504,2,5.84,5.23,court)
  street(s,149,504,166,509,3,5.26,5.19,court)
  street(s,174,525.5,147,517.6,6,5.12,5.28,newSt)
  street(s,212,534,180,527,7,5.17,5.32,court)
  street(s,211,546,181,539,6,5.16,5.17,norfolk)
  street(s,170,537,154,532,3,5.71,5.28,court)
  street(s,52,569,55,545,5,4.35,4.72,court)
  street(s,152,594,160,595,2,4.93,5.03,court)
  street(s,191,589,191,579,2,4.47,5.13,court)
}

// New Street narrows into Norfolk Street at Bridge Street. Doors to
// the long north plots lead out to the lane, short south plots meet
// the backs on Friars Street. Paired projections and breaks read from
// XXXIX.3. The roof over the New Street entry is interpretive.
function newStreet(s){
  street(s,-76,584,-32.05,636.74,15,7.04,5.12,plain,{yardDepth:[6,9,10,10,9,8,8,8,9,10,10,9,8,7,5],
    wings:[0,0,0,2.42,2.42,0,0,2.6,0,0,0,0,0,1.96],gates:[1,4,8,10]})
  street(s,-62,616,-74,602,4,5.61,5.11,court)
  street(s,-26,639,-6,636.9,5,6.44,5.24,plain,{yardDepth:[5,9,13,15,17],gates:[3,4]})
  street(s,-5.8,636.9,30,632.6,8,7.37,5.4,newSt,{yardDepth:17.4,gates:[1,3,4,7],
    wings:[2.41,3.01,2.32,0,2.43,1.89,2.4,0]})
  street(s,30,632.6,66,628,8,7.83,5.3,norfolk,{yardDepth:16.8,gates:[0,2,5,7],
    wings:[0,2.34,2.34,0,0,3.17,3.17,2.66]})
  street(s,68,627,80,625.5,2,8.34,7.99,plain,{yardDepth:10.3,wings:[3.52,0]})
  street(s,34,640.9,2.6,645,7,7.03,5.4,newSt,{yardDepth:9.54,firstHand:-1,pass:2,
    wings:[2.54,2.54,0,0,1.79,2.13,3.47]})
  street(s,77,635,35,640.8,9,6.8,5.48,plain,{yardDepth:6,wings:[0,2.41,2.41,1.82,0,2.8,2.8]})
  street(s,92,623,127,616.2,8,6.92,5.45,plain,{yardDepth:5.23,wings:[0,0,0,2.89,2.89]})
  street(s,127,616.2,162,610,7,7.18,5.37,norfolk,{yardDepth:[5.62,5.62,5.62,5.62,5.62,2.4,0],wings:[0,2.89,2.89,0,2.42]})
  street(s,119,626.4,90,631.7,6,6.75,5.31,newSt,{yardDepth:6.7,wings:[0,2.62,2.62,0,2.17]})
  street(s,162,619,119,626.4,9,7.44,5.61,newSt,{yardDepth:6.4,wings:[0,2.44,2.44,0,0,2.81,2.81,0,1.89]})
  street(s,172,619,174.4,630,3,5.34,5.34,court)
  street(s,182,635,201,628.8,4,7.46,5.64,newSt)
}

// POX0102796, June 1967. The fascia turns square above a diagonal
// doorway. Follow the small pediments back past the paired house
// doors. The only upper light on Wood is well behind the display.
function woodCorner(s,source){
  const f=line(s,152,644.55,166,641.1),a=f.w/2,d=6.49,b=d/2,h=6.18
  const base=-1.36,cut=1.12,deck=2.71,wall=plum,paint='#4b4236'
  const model=building(f,{id:'st-ebbes/row-138-648-1',period:1907,width:f.w,depth:d,base,eaves:h,
    wall,roof:{rise:2.31,cover:slate},source:source+', POX0102796, June 1967',
    inferred:'Open display glazing before the later boarding, date of dormers, rear plan and yard divisions'})
  const u=a-cut,v=-b+cut
  f.footprintPolygon([[-a,0],[u,0],[a,-cut],[a,-d],[-a,-d]])
  f.obstacle(-cut/2,-b,f.w-cut,d)
  f.obstacle(a-cut/2,-b-cut/2,cut,d-cut)
  const diagonal=face(f,a-cut/2,-cut/2,pi/4)
  diagonal.obstacle(0,-.26,cut*Math.SQRT2,.52)
  f.box(-cut/2,(base+h)/2,-b,f.w-cut,h-base,d-2*facingDepth,wall)
  f.box(a-(cut+facingDepth)/2,(base+h)/2,-b-cut/2,cut-facingDepth,h-base,d-cut-2*facingDepth,wall)
  f.box(a-(cut+facingDepth)/2,(deck+h)/2,-cut/2-facingDepth,cut-facingDepth,h-deck,cut,wall)
  diagonal.box(0,(base+deck)/2,-.58,cut*Math.SQRT2,deck-base,.84,wall)
  f.box(a-cut/2,deck,-cut/2,cut,.071,cut,paint)
  pitch(f,0,h,-b,f.w,d,2.31,slate,wall)
  const front=model.elevation('front',f,{skin:true})
  const rear=model.elevation('rear',face(f,0,-d,pi),{skin:true})
  const side=model.elevation('wood',face(f,a,-b,pi/2),{width:d,skin:true})
  const door=model.elevation('corner',diagonal,{width:cut*Math.SQRT2,top:deck,skin:true})
  front.aperture({x:a-cut/2,width:cut,top:deck})
  side.aperture({x:-b+cut/2,width:cut,top:deck})
  stoop(door,'shop',0,paint,{kind:'glazed',width:1.079,fan:.38})
  for(const [p,x,w,extent] of [[front,u-1.878,2.94,5.05],[side,v+1.471,2.25,4.13]]){
    light(p,'display',x,1.612,w,1.712,'fixed',3,2)
    p.box(x,2.568,.05,w+.21,.166,.196,paint)
    for(const k of [-1,1])p.box(x+k*(w/2+.058),1.611,.033,.137,1.887,.143,paint)
    const end=p===front?{from:a-extent,mitres:[0,1]}:{to:-b+extent,mitres:[1,0]}
    p.moulding({...end,y:deck+.237,colour:paint,
      profile:[[0,-.23],[.172,-.23],[.107,-.157],[.107,.164],[.221,.193],[.221,.24],[0,.26]]})
    p.moulding({mitres:end.mitres,to:end.to,y:3.51,colour:'#c6b899',profile:[[0,-.069],[.108,-.069],[.107,.027],[0,.074]]})
  }
  light(side,'room',1.157,4.521,1.07,1.611)
  heads(side,1.157,5.327,1.07,'stone')
  heads(side,1.118,stoop(side,'private',1.118,umber,{fan:.341}),.966,'stone')
  for(const x of [-.841,.613])heads(front,x,stoop(front,'door-'+x,x,umber,{fan:.329}),.96,'stone')
  for(const x of [-5.09,-2.401]){
    light(front,'room-'+x,x,1.54,1.23,1.573)
    heads(front,x,2.326,1.23,'stone')
  }
  const w=f.w/3
  for(const i of [-1,0,1]){
    const x=i*w
    model.part('house-'+(i+2),{kind:'house',x,y:h/2,width:w,height:h})
    light(front,'chamber-'+i,x,4.521,1.137,1.611)
    heads(front,x,5.327,1.137,'stone')
    const g=crossGable(front,'dormer-'+i,{x,width:1.583,eaves:h+1.065,rise:.467,depth:2.187,
      base:h,z:-.113,wall,cover:slate})
    g.box(0,h+.515,-.923,1.582,1.06,1.522,wall)
    light(g,'attic',0,h+.571,.969,.895,'casement',2,2)
    light(rear,'upper-'+i,-x,4.419,1.131,1.362)
    light(rear,'kitchen-'+i,-x+1.013,1.481,.977,1.227)
    stoop(rear,'yard-'+i,-x-1.161,oak,{fan:0,kind:'boarded'})
    yard(rear,'',-x,w,1,5.93,0,wall,source,i===1)
    if(i<1)stack(face(f,x+w/2,-b,pi/2),0,h+1.99,0,4,plum)
  }
  enclosure(rear,a,0,a,5.93)
  eavesDrain(front,h,-w/2,w/2,u-.134)
  eavesDrain(rear,h,0)
}

function friarsStreet(s){
  const source=plan+', Kelly’s 1911 p.236, Friars Street. POX0102807; POX0105830 (1964), heights only'
  street(s,-23.2,651,-10.2,693,10,5.77,5.34,plain)
  street(s,-19,698,-25.1,687,3,4.75,5.13,newSt,{source:union})
  street(s,-68,728,-35.7,715.47,7,6.96,5.2,plain,{yardDepth:12,
    wings:[3.63,2.68,2.68,0,0,3.67,3.67],source:union})
  // A rough wall and a pair of plain gates between No.65 and the
  // lower building. The turn back up Union leaves a narrow court.
  const gap=line(s,-35.7,715.47,-29.69,713.17)
  yardGate(gap,1.33-gap.w/2,0,2.62,2.19)
  enclosure(gap,2.63-gap.w/2,0,gap.w/2,0,2.43,material('rubble','#aa9279'))
  unionCorner(s)
  const back=line(s,-18.79,701.94,-19,698)
  yardGate(back,back.w/2-.58,0,1.16,1.8)
  enclosure(back,-back.w/2,0,back.w/2-1.16,0,1.83)
  // Kelly lists 68–69 together at Union. Across Bridge Street the
  // stationer's shop at the other end turns onto Wood (POX0102796).
  street(s,-2,701,44,681.4,10,6.84,5.73,plain,{source,shop:0,yardDepth:8,wings:[0,2.4,2.4,2.17,0,2.45,2.45]})
  street(s,44,681.4,89.5,662.1,10,6.42,5.69,newSt,{source,shop:9,yardDepth:5.2,wings:[0,0,2.61,0,0,1.97]})
  street(s,101,656,138,648,8,6.7,5.72,norfolk,{source,shop:0,yardDepth:5.9,wings:[0,2.16,2.16,0,0,2.81,2.81]})
  street(s,138,648,152,644.55,3,6.49,5.83,newSt,{source,yardDepth:5.93,wings:[1.81,1.67,1.67]})
  woodCorner(s,source)
  street(s,166,652,148,655.8,4,6.63,5.31,plain)
  street(s,123,661.6,100,667,5,7.61,5.51,norfolk)
  street(s,96,668.4,51,688,10,7.13,5.28,plain,{source:source+', POX0110712 (1914), Trinity Buildings',
    yardDepth:11.45,pass:3,wings:[0,2.46,2.46,2.46,2.46,0,0,2.19,2.19,0]})
  street(s,51,688,0,710.6,11,6.51,5.53,white,{source:source+', POX0098029 (1930–40), Nos.27–29',
    yardDepth:13.43,wings:[0,2.87,2.87,0,0,3.04,3.04,0,1.96,2.03,0]})
  street(s,-15,718,-64,737,11,6.8,5.46,plain,{source,yardDepth:15.14,
    wings:[3.85,0,0,0,0,2.32,2.32,0,0,3.12,0]})
}
