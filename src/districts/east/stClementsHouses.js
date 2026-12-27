import {retain} from '../../core/placement.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {run,face,brickHead,gradedSill,groundLevel,stack,slate,iron,oak,pi} from '../../architecture/range.js'

// Construction shared by the small builders' runs on either side of
// St Clement's. The party lines, kitchen lengths and fronts are set out
// in street order. Hand is the side of the door as seen from outside.
export const common=material('brick','#985943'),red=material('brick','#a44f38')
export const stock=material('brick','#b09169'),washed=material('render','#d3c6ad')
export const dress=material('ashlar','#d8c6a3'),blue=material('brick','#604e42')
const lead='#514d44',straw=material('brick','#c19c68'),flag='#b2a48a'

export function rain(f,h,stations){
  f.cyl(0,h-.074,.14,.075,.075,f.w,lead,8,pi/2)
  for(const x of stations){
    const foot=groundLevel(f,x,.2)+.125
    f.cyl(x,(h+foot-.12)/2,.088,.047,.047,h-foot-.12,iron,7)
    f.cyl(x,h-.173,.104,.059,.101,.19,lead,7)
    for(const y of [foot+.47,h*.58,h-.51])f.box(x,y,.075,.147,.052,.161,iron)
    f.beam(x,foot+.04,.089,x,foot-.09,.221,.096,iron)
    f.box(x,foot-.148,.23,.24,.064,.32,blue)
  }
}

// Each flag follows its own patch of ground. The door and the gate use
// the same station, even where the garden wall tapers into the bend.
export function flags(f,x,z,end,width){
  const n=Math.ceil(Math.abs(end-z)/.67),d=(end-z)/n
  for(let i=0;i<n;i++){
    const u=z+(i+.5)*d,y=groundLevel(f,x,u)
    f.box(x,y-.053,u,width,.149,Math.abs(d)-.01,flag)
  }
}

export function forecourt(f,x,w,k,door,z,rails){
  const opening=1.41,u=x-k*opening/2,length=w-opening
  flags(f,door,.18,z+.08,.98)
  const y=groundLevel(f,u,z),pier=x+k*(w/2-opening)
  f.box(u,y-.01,z,length,.872,.215,common)
  f.box(u,y+.47,z,length,.1,.286,dress)
  f.obstacle(u,z,length,.215)
  f.box(pier,y+.285,z,.288,1.236,.29,common)
  f.box(pier,y+.952,z,.354,.116,.357,dress)
  const guard=rails?retain(f,'forecourt'):null
  if(rails){
    guard.box(u,y+1,z,length,.044,.047,iron)
    const count=Math.ceil(length/.162)
    for(let i=0;i<count;i++)guard.box(u+length*((i+.5)/count-.5),y+.782,z,.025,.556,.029,iron)
  }
  // Open iron leaf folded against the return, out of the gate throat.
  const edge=x+k*(w/2-.081)
  f.box(edge,y-.006,z/2,.145,.818,z,common)
  f.box(edge,y+.446,z/2,.187,.091,z,dress)
  f.obstacle(edge,z/2,.145,z)
  if(rails){
    for(const h of [.21,.97])guard.box(edge-k*.121,y+h,z-.63,.041,.046,1.085,iron)
    for(let i=0;i<=6;i++)guard.box(edge-k*.121,y+.61,z-.097-.177*i,.024,.86,.026,iron)
  }
}

export function kitchen(model,rear,id,x,k,w,d,wall){
  const width=Math.min(w*.455,2.31),u=x+k*((w-width)/2-.114)
  const ground=groundLevel(rear,u,d),base=Math.min(-.92,ground-.35)
  const h=2.71+Math.min(0,ground*.75),rise=.577
  // The lean-to falls into the yard, leaving the back door in the
  // unbuilt half of the plot. Keep its inlet below the upstairs sill.
  rear.box(u,(h+base)/2,(d-.16)/2,width,h-base,d-.16,wall)
  rear.block(u,d/2,width,d)
  const end=model.elevation(id+'-end',face(rear,u,d),{width,base,top:h,wall,skin:true})
  end.opening({id:'light',kind:'casement',x:0,y:h-1.23,width:Math.min(1.04,width-.45),height:1.12,lights:2,rows:2})
  rear.box(u,h+rise/2,d/2,width+.11,.11,Math.hypot(d,rise)+.18,slate,0,0,Math.atan2(rise,d))
  rear.gable(u,h,0,width,rise,2*d,wall)
  end.cyl(0,h-.04,.087,.053,.053,width+.08,lead,7,pi/2)
}

function head(f,x,y,w,style){
  if(style==='gauged')brickHead(f,x,y,w,'#994630')
  else if(style==='stone'){
    f.box(x,y+.1,.018,w+.289,.2,.174,dress)
    f.box(x,y+.207,.043,w+.345,.04,.207,dress)
  }
}

function window(f,id,x,y,width,height,lights,rows,style){
  f.opening({id,x,y,width,height,kind:'sash',lights,rows})
  head(f,x,y+height/2,width,style)
}

function bow(f,id,x,span,bay,wall,upper){
  const width=Math.min(span-1.98,2.43),frontWidth=width*.53
  const top=bay==='double'?upper+.976:2.63
  const tiers=[{y:1.604,height:1.68}]
  if(bay==='double')tiers.push({y:upper,height:1.51})
  const roof=bay==='square'||bay==='double'?undefined:{out:.103,thickness:.071,colour:slate,
    ridge:[[-frontWidth*.37,top+.446,0],[frontWidth*.37,top+.446,0]]}
  f.bay({id,x,width,frontWidth:bay==='square'?width:frontWidth,lights:bay==='square'?2:1,
    projection:.71,base:-.59,top,tiers,columns:bay==='square'?1:2,plinth:wall.tint,
    surround:dress,roof,courses:bay==='double'?[2.84]:[]})
  f.obstacle(x,.324,width-.21,.648)
}

export function cottages(spec){
  const {id,from,to,count,depth,eaves:h,wall=common,rise=depth*.296,hand=1,
    garden=0,yard=0,wing=0,bays=[],upper=1,head:style='gauged',bars=2,rows=2,
    paint='#31443e',band,rails=false,ends=[],cover=slate}=spec
  const s=run(...from,...to),w=s.w/count
  const {front:f,rear,model,ends:gables}=streetRange({id,from,to,period:spec.period,source:spec.source,
    inferred:spec.inferred,depth,eaves:h,wall,roof:{kind:'pitched',rise,cover},
    gableEnds:ends.length?ends:undefined,gableBase:spec.gableBase},s)
  const outlets=[-s.w/2+.121]
  for(let i=0;i<count;i++){
    const x=(i+.5-count/2)*w,k=Array.isArray(hand)?hand[i]:i%2?-hand:hand
    const name='house-'+(i+1),bay=bays[i],inset=Math.min(w*.22,.889)
    const wide=w>7.75
    const door=wide?x:x+k*(w/2-inset),light=x-k*(bay ? .803 : wide?w*.323:w*.183)
    const sill=gradedSill(f,door,.958,.108),fan=h>5.45 ? .348 : .275
    model.part(name,{kind:'house',x,y:h/2,width:w,height:h,door,window:light})
    const side=spec.sideEntry===i?(i===0?-1:1):0
    const entry=side?gables[side]:f,station=side?-side*depth*.31:door
    const step=side?gradedSill(entry,station,.958,.108):sill
    entry.door({id:name+'-door',x:station,z:-.09,sill:step,width:.958,height:2.04,fanHeight:fan,
      fanlight:'square',paint})
    head(entry,station,step+2.04+fan,.96,style)
    if(garden&&!side)forecourt(f,x,w,k,door,typeof garden==='number'?garden:garden[i],rails)
    const high=h-1.297,n=typeof upper==='number'?upper:upper[i]
    if(bay)bow(f,name+'-bay',side?x:light,w,bay,wall,high)
    else window(f,name+'-front',light,1.566,Math.min(w*.345,1.41),1.578,bars,rows,style)
    if(wide)window(f,name+'-second',2*x-light,1.566,1.41,1.578,bars,rows,style)
    if(bay==='double'){
      const centre=side?x:light
      f.gable(centre,high+.978,.36,.72,.722,2.45,dress,pi/2)
      for(const j of [-1,1]){
        f.beam(centre,high+1.733,.777,centre+j*1.318,high+.878,.777,.12,dress)
        f.box(centre+j*.655,high+1.29,.327,1.59,.116,.941,slate,0,-j*.576)
      }
    }else{
      const pitch=n===2?(wide?w*.646:Math.min(1.88,w*.41)):0
      for(let j=0;j<n;j++)window(f,name+'-bed-'+j,x+(j-(n-1)/2)*pitch-k*(n===1 ? .342 : 0),
        high,Math.min(n===2?w*.244:w*.332,1.24),1.376,bars,rows,style)
    }
    if(h>7.4){
      for(const p of [-1,1])window(f,name+'-middle-'+p,x+p*w*.217,4.292,1.196,1.507,bars,rows,style)
      window(rear,name+'-landing',-x,4.29,1.157,1.337,2,2)
    }
    const length=Array.isArray(wing)?wing[i]:wing
    const rx=-x+k*w*.23
    rear.door({id:name+'-yard',x:rx,sill:gradedSill(rear,rx,.914),width:.914,
      height:1.982,kind:'boarded',paint:oak})
    window(rear,name+'-back',-x-k*.32,high,1.054,1.249,2,2)
    if(length)kitchen(model,rear,name,-x,-k,w,length,wall)
    else window(rear,name+'-kitchen',-x-k*w*.217,1.47,1.04,1.267,2,2)
    const end=Array.isArray(yard)?yard[i]:yard
    if(end){
      const edge=-x+w/2
      rear.box(edge,.252,end/2,.165,2.02,end,common)
      rear.box(edge,1.306,end/2,.216,.102,end,dress)
      rear.obstacle(edge,end/2,.165,end)
      flags(rear,rx,.213,Math.min(end,Math.max(1.33,length+.265)),.925)
    }
    if(i&&i%2===0)outlets.push(x-w/2)
    if(i%2===0)stack(s,x+(i+1<count?w/2:-w/2+.654),h+rise-.291,-depth/2,i+1<count?4:2,common)
  }
  if(band){
    const colour=band==='pale'?dress:straw
    f.course({y:2.981,height:.118,depth:.146,z:-.018,material:colour})
    f.course({y:h-.332,height:.099,depth:.116,z:-.01,material:colour})
  }
  for(const k of ends){
    const end=gables[k]
    window(end,'stair',-k*depth*.175,3.185,.834,1.382,2,rows,style)
    if(band)end.box(0,h-.332,-.01,depth,.099,.116,band==='pale'?dress:straw)
  }
  rain(f,h,outlets)
  rain(rear,h,[-rear.w/2+.119])
  return {front:f,rear,model}
}
