import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {run,gradedSill,groundLevel,brickHead,trim,slate,iron,oak} from '../../architecture/range.js'
import {parcel,path,gravel} from '../../landscape/cover.js'
import {stone,brick,red,lime,green,tile,reed,hip} from './oldHeadingtonFabric.js'

// Quarry, c.1906. Taunt POX0112436 and POX0112447 show quite different
// backs. At Harwoods Pit the little two-light bedroom windows nearly
// touch the eaves. Across the allotments even the side lights are sashes.
// POX0631183 (undated) shows the thickness and rounded top of the walls.
// Particular doors, interior divisions, scullery use and paints inferred.
export const rubble=material('rubble',stone),wash=material('render',lime)
export const clay=material('brick',brick),dark=material('brick',red)
const flags=material('weatheredAshlar','#b5a483'),cap=material('rubble','#aa987a')
const frame=material('paint','#d4cbb5')
const source='OS 25-inch SP 54–55/06–07. Picture Oxon POX0112436, POX0112447, POX0631183.'

// Step the cap in beds on the gradient. A gate opening is left clear
// between the end stones, with its timber leaf swung into the plot.
export function gardenWall(points,h=1.1,wall=rubble){
  for(let i=1;i<points.length;i++){
    const line=run(...points[i-1],...points[i]),a=line.w/2
    const n=Math.max(1,Math.ceil(line.w/5),Math.ceil(Math.abs(groundLevel(line,-a)-groundLevel(line,a))/.18))
    const w=line.w/n,brickwork=wall.role==='brick',depth=brickwork?.24:.36
    for(let j=0;j<n;j++){
      const x=(j+.5)*w-a,y=groundLevel(line,x,0),head=y+h
      line.box(x,(head+y-.45)/2,0,w,h+.45,depth,wall)
      line.box(x,head+.055,0,w,.12,depth+.055,brickwork?flags:cap)
      if(!brickwork)line.box(x,head+.14,0,w,.072,.285,cap)
    }
    line.obstacle(0,0,line.w,depth)
  }
}

function entryGate(s,left,right,x,z,wall){
  path([s.survey(x,0),s.survey(x,z+.65)],1.08)
  const t=wall.role==='brick'?.85:1.02
  for(const k of [-1,1]){
    const u=x+k*.77,end=k===1?right:left
    if(Math.abs(end-u)>.08)gardenWall([s.survey(end,z),s.survey(u,z)],t,wall)
    const y=groundLevel(s,u,z)
    s.box(u,y+t/2-.12,z,.32,t+.46,.34,wall)
    s.box(u,y+t+.16,z,.397,.1,.41,flags)
    s.obstacle(u,z,.32,.34)
  }
  const k=x>(left+right)/2?1:-1,u=x+k*.614
  const y=Math.max(groundLevel(s,u,z),groundLevel(s,u,z-1.12))+.07
  for(const v of [.2,.72])s.box(u,y+v,z-.59,.065,.078,1.15,oak)
  for(let j=0;j<8;j++)s.box(u+k*.048,y+.45,z-.1-j*.14,.044,.9,.095,oak)
  s.beam(u,y+.2,z-.09,u,y+.72,z-1.1,.067,oak)
  s.obstacle(u,z-.59,.115,1.15)
}

export function drain(f,h,x,z){
  const foot=groundLevel(f,x,.18),y=h-.107
  f.box(0,y,z,f.w,.103,.134,iron)
  f.beam(x,y,z,x,y-.26,.117,.08,iron)
  f.cyl(x,(foot+y-.118)/2,.117,.045,.045,y-foot-.402,iron,7)
  f.beam(x,foot+.142,.117,x,foot+.057,.248,.082,iron)
  for(const v of [foot+.46,y-.45])f.box(x,v,.061,.125,.059,.163,iron)
}

export function hearth(f,x,peak,d,n){
  const w=n*.31+.15
  f.box(x,peak-.22,-d/2,w,2.26,.68,clay)
  for(const [y,out] of [[.72,.058],[.882,.096]])f.box(x,peak+y,-d/2,w+out*2,.111,.68+out*2,dark)
  for(let j=0;j<n;j++){
    const a=x+.31*(j-(n-1)/2)
    f.cyl(a,peak+1.197,-d/2,.105,.133,.544,'#985a43',8)
    f.cyl(a,peak+1.46,-d/2,.121,.121,.068,'#80442e',8)
    f.cyl(a,peak+1.497,-d/2,.085,.085,.008,iron,8)
  }
  f.flue(x+(n%2?0:.155),peak+1.5,-d/2)
}

function head(f,x,y,w,brickwork){
  if(brickwork)brickHead(f,x,y,w)
  else f.box(x,y+.085,.012,w+.32,.154,.138,flags)
}

export function windowLight(f,id,x,y,width,height,sash=false,lights=2,rows=3){
  f.opening({id,x,y,width,height,kind:sash?'sash':'casement',lights,rows:sash?2:rows,trim:frame,sill:flags})
  head(f,x,y+height/2,width,sash)
}

export function entrance(f,id,x,sill,brickwork=false,rear=false){
  const width=rear?.87:.946,height=brickwork?2.027:1.934,fanHeight=brickwork?.274:0
  f.door({id,x,sill,width,height,fanHeight,fanlight:brickwork?'square':null,
    z:-.071,kind:brickwork?'panelled':'boarded',paint:rear?oak:brickwork?green:'#57432f',trim:rear?oak:frame})
  head(f,x,sill+height+fanHeight,width,brickwork)
  const y=groundLevel(f,x,.27)
  f.box(x,(sill+y-.19)/2,.229,width+.233,sill-y+.129,.34,flags)
  if(sill-y>.235)f.box(x,y+.008,.536,width+.303,.235,.31,flags)
}

// Use the kitchen's outer end, rather than the house datum, for its
// step and low roof. Leave the strip beside it open to the back door.
function kitchen(rear,id,x,width,depth,wall){
  const f=run(...rear.survey(x-width/2,depth),...rear.survey(x+width/2,depth))
  const {front,ends}=streetRange({id,depth,eaves:2.24,wall,gableEnds:[-1,1],
    period:1906,source,inferred:'Use and joinery.',roof:{rise:.67,cover:slate}},f)
  front.opening({id:'sink',kind:'casement',x:0,y:1.433,width:1.036,height:.83,lights:2,rows:2})
  if(depth>2.05){
    const end=ends[x>0?-1:1]
    end.opening({id:'side',kind:'casement',x:0,y:1.42,width:.785,height:.81,lights:2,rows:2})
  }
}

// A complete roof with its own sill datum. Break at a party line or
// change in bearing, keeping a pair on a common plate.
export function cottages(name,from,to,count,depth,h,rise,options={}){
  const {wall=rubble,garden=0,yard=0,wings=[],ends=[],hand=1,bays=false,
    cover=wall===rubble?tile:slate,central=false,upperPair=false,hipped=false}=options
  const id='quarry/'+name,s=run(...from,...to),a=s.w/2,w=s.w/count,brickwork=wall.role==='brick'
  const {front,rear,ends:gables,model}=streetRange({id,period:1906,from,to,depth,eaves:h,wall,
    roof:{kind:hipped?'hip':'gable',rise,cover},gableEnds:ends,source,
    inferred:'House divisions where hatching merges, heights, stacks, joinery and doors.'},s,hipped?()=>hip(s,s.w,depth,h,rise,cover):undefined)
  if(cover===reed){
    for(const f of [front,rear])f.box(0,h-.019,.102,s.w+.17,.289,.421,reed,0,0,.39)
    s.box(0,h+rise,-depth/2,s.w+.24,.325,.526,reed)
  }else{
    drain(front,h,-a+.231,.181)
    drain(rear,h,-a+.217,.181)
  }
  for(const k of ends){
    const g=gables[k]
    windowLight(g,'stair',-.137*depth,h-.99,.822,.977,false,2)
    for(const j of [-1,1])g.beam(j*depth/2,h+.037,.041,0,h+rise+.037,.041,.097,cover)
  }
  for(let i=0;i<count;i++){
    const left=i*w-a,right=left+w,x=(left+right)/2,k=(i%2?-1:1)*hand
    const entry=central?x:x+k*(w/2-Math.min(1.164,.211*w))
    const light=x-k*w*.18,sill=gradedSill(front,entry,1.11,.126)
    const plot='plot-'+(i+1),high=h-(brickwork?1.161:.904)
    model.part(plot,{kind:'house',x,y:h/2,width:w,height:h,door:entry,window:light})
    entrance(front,plot+'-door',entry,sill,brickwork)
    if(central){
      for(const j of [-1,1])windowLight(front,plot+'-room-'+j,x+j*w*.315,sill+1.19,1.263,1.156,brickwork)
    }else if(bays){
      front.bay({id:plot+'-bay',x:light,width:2.141,frontWidth:1.514,projection:.86,
        lights:2,base:sill-.53,y:sill+1.269,height:1.384,top:sill+2.203,
        surround:trim,plinth:wall.tint,trim:frame})
      front.obstacle(light,.394,2.032,.827)
    }else{
      const width=brickwork?1.236:Math.min(1.537,w*.31)
      windowLight(front,plot+'-parlour',light,sill+1.237,width,brickwork?1.328:1.093,brickwork,width>1.34?3:2)
    }
    if(central){
      const columns=w>=8?3:2
      for(let j=0;j<columns;j++)
        windowLight(front,plot+'-bed-'+j,x+w*.302*(j-(columns-1)/2)*(columns===2?1.83:1),high,1.056,1.044,brickwork)
    }else{
      const both=upperPair||brickwork&&w>4.879
      windowLight(front,plot+'-bed',both?light:x-k*.208,high,brickwork?1.02:1.103,brickwork?1.236:.952,brickwork)
      if(hipped){
        if(i===0)windowLight(front,'centre',0,high,1.02,1.236,true)
      }else if(both)windowLight(front,plot+'-box',entry,high,.837,brickwork?1.236:.952,brickwork)
    }
    const rearDoor=central?-x-k*w*.294:-entry
    const wing=wings[i],backLevel=gradedSill(rear,rearDoor,.946,.109)
    entrance(rear,plot+'-yard',rearDoor,backLevel,false,true)
    if(wing)kitchen(rear,id+'/kitchen-'+(i+1),-light,Math.min(2.57,w*.491),wing,wall)
    else windowLight(rear,plot+'-back',-light,backLevel+1.195,1.04,1.031)
    windowLight(rear,plot+'-upper',-light,h-.955,1.062,.962)
    if(central||upperPair)windowLight(rear,plot+'-landing',rearDoor,h-.955,.782,.959)
    if(garden)entryGate(s,left,right,entry,garden,brickwork?clay:rubble)
    if(yard){
      const end=-depth-yard,u=-rearDoor
      path([s.survey(u,-depth),s.survey(u,end+.398)],.864)
      gardenWall([s.survey(left,-depth),s.survey(left,end),s.survey(right,end)],.834)
      if(i===count-1)gardenWall([s.survey(right,end),s.survey(right,-depth)],.834)
    }
    if(hipped){
      hearth(s,x,h+rise,depth,3)
    }else if(i%2===0)hearth(s,i+1<count?right:left+.486,h+rise,depth,brickwork&&i+1<count?4:2)
    if(central)hearth(s,right-.49,h+rise,depth,2)
  }
  if(garden)parcel([s.survey(-a,0),s.survey(a,0),s.survey(a,garden),s.survey(-a,garden)],
    {colour:'#918a65',height:.052,priority:6})
  else path([from,to],.98,gravel)
  if(brickwork){
    front.course({y:.024,z:.018,height:.553,depth:.075,material:dark})
    const string={y:h*.514,colour:flags,profile:[[0,-.064],[.052,-.064],[.052,.035],[0,.064]]}
    front.moulding({...string,mitres:[Number(ends.includes(-1)),Number(ends.includes(1))]})
    for(const k of ends)gables[k].moulding({...string,mitres:k===1?[1,0]:[0,1]})
  }
  return {front,rear}
}
