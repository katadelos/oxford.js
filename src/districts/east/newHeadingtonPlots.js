import {Color} from 'three'
import {retain} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {mouldings} from '../../architecture/nearby.js'
import {face,run,groundLevel,gradedSill,stack,brickHead,pitch,sides,pi,slate,iron,trim} from '../../architecture/range.js'
import {parcel,path,lawn,gravel} from '../../landscape/cover.js'

export const stock=material('brick','#b59a70'),red=material('brick','#994e38')
export const local=material('brick','#93604b'),rubble=material('rubble','#aa997e')
export const lime=material('render','#dacfb6'),dress=material('ashlar','#d4c4a6')
const cover=material('slate',slate),clay=material('brick','#7c4537'),board='#665440'
const paint=material('paint','#e0d7c2')

export function light(f,id,x,y,width,height,lights=2,rows=2,head=dress,kind='sash'){
  f.opening({id,x,y,width,height,lights,rows,kind,trim:paint})
  if(head===red)brickHead(f,x,y+height/2,width,red.tint)
  else if(head)f.box(x,y+height/2+.082,.012,width+.26,.164,.105,head)
}

export function rain(f,x,h){
  f=retain(f,'downpipe')
  const foot=groundLevel(f,x,.25)+.115
  f.beam(x,h-.09,.19,x,h-.31,.105,.086,iron)
  f.cyl(x,(h-.31+foot)/2,.105,.044,.044,h-.31-foot,iron,7)
  f.beam(x,foot,.105,x,foot-.06,.27,.083,iron)
  for(const y of [foot+.29,h-.44])f.box(x,y,.084,.148,.052,.145,iron)
}

function rail(f,x,z,X,Z){
  const n=Math.ceil(Math.hypot(X-x,Z-z)/2.7)
  let last
  for(let j=0;j<=n;j++){
    const u=x+(X-x)*j/n,v=z+(Z-z)*j/n,y=groundLevel(f,u,v)
    f.box(u,y+.452,v,.095,1.04,.095,board)
    if(last)for(const h of [.36,.88])f.beam(last[0],last[1]+h,last[2],u,y+h,v,.067,board)
    last=[u,y,v]
  }
}

// Fixed iron panels between returns. Keep both the stanchions and the
// narrow rails in touch geometry so the upper rail always has a bearing.
export function railedWall(from,to,height=.61){
  const line=run(...from,...to),panels=Math.ceil(line.w/6)
  for(let j=0;j<panels;j++){
    const w=line.w/panels,x=-line.w/2+j*w
    const panel=run(...line.survey(x,0),...line.survey(x+w,0)),f=retain(panel,'yard-rails')
    const n=Math.ceil(w/.183)
    f.box(0,(height-1)/2,0,w,height+1,.329,rubble)
    f.box(0,height,0,w,.11,.408,dress)
    panel.obstacle(0,0,w,.329)
    for(const h of [.231,.691])f.box(0,height+h,0,w,.055,.049,iron)
    for(let i=0;i<=n;i++){
      const width=i===0||i===n?.083:.031
      f.box(w*(i/n-.5),height+.391,0,width,.721,width,iron)
    }
  }
}

// The facing and coping step at the party line. The gap between gate
// posts stays centred on the door even on a left-handed end plot.
export function approach(f,x,span,door,setback,wall,railing){
  if(!setback)return
  const edge=span/2
  parcel([f.survey(x-edge,0),f.survey(x-edge,setback),f.survey(x+edge,setback),f.survey(x+edge,0)],lawn)
  path([f.survey(door,0),f.survey(door,setback+.24)],.99)
  const gate=groundLevel(f,door,setback)
  const ironwork=retain(f,'wicket')
  // Lay the flags on the slope up to the foot of the stone threshold.
  const n=Math.ceil(setback/.78),length=setback/n
  for(let i=0;i<n;i++){
    const z=(i+.5)*length
    const a=groundLevel(f,door,z-length/2),b=groundLevel(f,door,z+length/2)
    f.box(door,(a+b)/2-.035,z,.928,.126,length-.009,'#a89679',0,0,Math.atan2(a-b,length))
  }
  for(const k of sides){
    const u=door+k*.685,end=x+k*edge
    const len=(end-u)*k
    if(len<.09)continue
    const top=Math.max(gate,groundLevel(f,end,setback))+(railing?.41:.69)
    const mid=(end+u)/2
    f.box(mid,top-.59,setback,len,1.18,.205,wall)
    f.box(mid,top,setback,len,.088,.265,dress)
    f.box(u,gate+.31,setback,.29,1.5,.29,wall)
    f.box(u,gate+1.078,setback,.358,.084,.358,dress)
    f.obstacle(mid-k*.07,setback,len+.14,.29)
    if(railing&&len>.38){
      ironwork.box(mid,top+.43,setback,len,.042,.047,iron)
      const n=Math.ceil(len/.164)
      for(let j=1;j<n;j++)ironwork.box(u+k*len*j/n,top+.26,setback,.025,.46,.026,iron)
    }
  }
  // One leaf swung back inside the garden. Leave the whole wicket clear.
  if(setback>1.72){
    const hand=Math.sign(door-x)||1,p=door+hand*.53
    for(const h of [.23,.87])ironwork.box(p,gate+h,setback-.57,.057,.073,1.02,board)
    for(const d of [.095,.57,1.04])ironwork.box(p,gate+.53,setback-d,.057,.91,.064,board)
    ironwork.beam(p,gate+.22,setback-.12,p,gate+.87,setback-1.04,.053,board)
  }
}

// Two steps to the recessed leaf. On Lime Walk the outer ring of red
// brick runs through the reveal to the plane of the fixed overlight.
function porch(f,id,x,sill,colour,round){
  const width=1.19,top=sill+2.53
  f.aperture({x,width,base:sill-.12,top,part:id})
  const back=f.elevation(id+'-lobby',face(f,x,-.387),{width,base:sill-.12,top,skin:true,wall:local})
  back.door({id,width:.958,height:2.02,fanHeight:.356,fanlight:'square',sill,paint:colour})
  f.box(x,sill-.09,-.055,width,.16,.726,dress)
  f.box(x,sill-.25,.402,width+.085,.22,.28,dress)
  if(!round){
    f.box(x,top+.104,.018,width+.28,.208,.15,dress)
    return
  }
  const draw=mouldings(f),body=new Color(red.tint),shade=new Color('#693f33')
  const point=(i,r,d)=>[x-r*Math.cos(pi*i/15),top-width/2+r*Math.sin(pi*i/15),d]
  const radius=width/2
  for(let j=0;j<15;j++){
    const p=point(j,radius,.041),q=point(j+1,radius,.041)
    draw(shade,p,q,point(j+1,radius,-.39),point(j,radius,-.39))
    draw(body,p,q,[q[0],top,.002],[p[0],top,.002])
    draw(body,point(j+.04,radius,.046),point(j+.96,radius,.046),
      point(j+.96,radius+.188,.046),point(j+.04,radius+.188,.046))
  }
}

// POX0118912. The Windmill gable projects the full two storeys. Its
// ridge runs into the main pitch, with white boards along both rakes.
function parlour(f,id,x,width,eaves,depth,rise,style,wall){
  const tall=style==='gable',square=tall||style==='square'
  const projection=tall?.79:.83,frontWidth=square?width:width-.98
  const top=tall?eaves:2.66
  const tiers=[{y:1.586,height:1.59}]
  if(tall)tiers.push({y:eaves-1.12,height:1.61})
  f.bay({id,x,width,frontWidth,projection,tiers,lights:square?3:1,columns:square?1:2,
    returnLights:1,rows:2,base:-.47,top,plinth:wall.tint,surround:dress,trim:paint,
    courses:tall?[2.75]:[],roof:tall?undefined:{colour:slate,out:.077,
      ridge:[[-frontWidth*.31,3.04,0],[frontWidth*.31,3.04,0]]}})
  f.obstacle(x,projection/2,width,projection)
  if(!tall)return
  f.box(x,3.164,projection+.007,width,.612,.038,wall)
  for(const k of sides)f.box(x+k*width/2,3.164,projection/2,.041,.612,projection,wall)
  const r=width*.523,total=projection+r*depth/(2*rise),g=face(f,x,projection)
  g.gable(0,eaves,-.091,.19,r,width,wall,pi/2)
  pitch(face(g,0,-total/2,pi/2),0,eaves,0,total,width,r,slate,wall,[])
  for(const k of sides)g.beam(k*(width/2+.063),eaves+.01,.084,0,eaves+r+.104,.084,.108,trim)
  g.beam(0,eaves+.025,.048,0,eaves+r,.048,.081,trim)
}

// Each gabled scullery belongs to the rear plane of its own house. Face
// the casement into the yard and leave a clear strip to the back door.
function backPlot(f,id,x,span,hand,wall,yard,wing,last){
  if(!yard)return
  const w=Math.min(2.39,span*.46),u=x+hand*(span-w)/2
  const door=x-hand*(span*.24),sill=gradedSill(f,door,.91,.135)
  f.door({id:id+'-yard',x:door,width:.91,height:1.94,kind:'boarded',paint:board,sill})
  path([f.survey(door,.02),f.survey(door,yard)],.92)
  if(wing){
    const plane=face(f,u,wing),h=groundLevel(plane,0,0)+2.38
    const end=f.elevation(id+'-wash',plane,{width:w,base:-1,top:h,wall,skin:true})
    plane.box(0,(h-1)/2,-(wing+.16)/2,w,h+1,wing-.16,wall)
    plane.block(0,-wing/2,w,wing)
    light(end,'yard',0,h-.81,Math.min(1.08,w-.38),.99,2,2,null,'casement')
    pitch(face(plane,0,-wing/2,pi/2),0,h,0,wing,w,.68,slate,wall,[-1])
    plane.box(0,h-.036,.024,w+.107,.088,.127,board)
    for(const k of sides)plane.box(k*w/2,h-.041,-wing/2,.158,.098,wing,iron)
  }else light(f,id+'-kitchen',u,1.42,Math.min(1,w-.26),1.12,2,2,null,'casement')
  parcel([f.survey(x-span/2,0),f.survey(x+span/2,0),f.survey(x+span/2,wing+1.2),f.survey(x-span/2,wing+1.2)],gravel)
  const l=x-span/2,r=x+span/2
  rail(f,l,.08,l,yard)
  if(last)rail(f,r,.08,r,yard)
  rail(f,l,yard,r,yard)
}

// One measured roof and datum per build or level break. End points
// are ordered as seen from the road, including the west side reversals.
export function row(id,from,to,count,options){
  const {depth,eaves,wall=local,style='plain',setback=0,wing=0,yard=0,hand=1,
    source,period=1911,landing=true,shops,side,railing=false,paint:colour='#33483d'}=options
  const cottage=style==='cottage',bay=['bay','square','gable'].includes(style)
  const rise=options.rise??depth*(cottage?.298:.343)
  const host=run(...from,...to),span=host.w/count
  const wide=span>=7.8&&bay
  const {model,front,rear,ends}=streetRange({id,from,to,period,source,
    inferred:'Heights, paint, rear openings and exact positions of wicket gates and sculleries.',
    depth,eaves,wall,frontDepth:.56,storeys:2,roof:{kind:'pitched',rise,cover},
    gableEnds:side?[side]:undefined},host)
  for(const f of [front,rear])f.box(0,eaves-.12,.16,f.w+.058,.107,.16,iron)
  if(side)light(ends[side],'stairs',0,eaves-1.51,.76,1.05,2,4,null)
  if(!cottage){
    front.course({y:.081,height:.65,depth:.123,z:.017,material:clay})
    if(!shops)front.course({y:2.954,height:.124,depth:.093,z:.012,material:wall===stock?red:dress})
  }
  for(let i=0;i<count;i++){
    const k=hand*(i%2?-1:1),x=(i+.5)*span-host.w/2,part='house-'+(i+1)
    const inset=Math.min(span*.258,cottage?.79:1.013)
    const door=wide?x:x+k*(span/2-inset),window=x-k*span*(wide?.303:.176)
    const narrow=span<3.6
    model.part(part,{kind:'house',x,y:eaves/2,width:span,height:eaves,door,window})
    if(shops?.[i]){
      const {display,...spec}=shops[i]
      front.shop({id:part+'-case',x,width:span-.18,tint:colour,...spec})
      if(display)display(front,x,span-.18)
    }else{
      if(cottage||side||style==='plain'){
        const sill=gradedSill(front,door,1,.153)
        const height=cottage?1.944:2.04,fanHeight=cottage?0:.314
        front.door({id:part+'-entry',x:door,width:cottage?.859:.962,sill,height,
          z:-.094,paint:colour,fanlight:cottage?undefined:'square',fanHeight})
        front.box(door,sill-.147,.102,cottage?1:1.146,.241,.358,dress)
        if(cottage)front.box(door,sill+height+.083,.007,1.134,.166,.11,wall===rubble?dress:local)
        else brickHead(front,door,sill+height+fanHeight,.98,red.tint)
      }else porch(front,part+'-entry',door,gradedSill(front,door,1.2,.275),colour,wall===stock)
      if(bay)parlour(front,part+'-bay',window,Math.min(2.61,span*.543),eaves,depth,rise,style,wall)
      else light(front,part+'-parlour',window,1.419,narrow?.82:cottage?1.02:1.234,cottage?1.214:1.51,
        cottage?3:2,cottage?4:2,cottage?dress:red)
      if(wide){
        const other=2*x-window
        light(front,part+'-sitting-room',other,1.56,1.36,1.57,2,2,dress)
        light(front,part+'-bedroom',other,eaves-1.239,1.16,1.394,2,2,dress)
      }
      approach(front,x,span,door,setback,wall,railing)
    }
    const upper=eaves-(cottage?1.042:1.239)
    if(style!=='gable')light(front,part+'-chamber',narrow?x:window,upper,narrow?.793:cottage?.994:1.119,
      cottage?1.161:1.394,2,cottage?4:2,cottage?null:wall===stock?red:dress)
    if(landing&&!narrow)light(front,part+'-landing',door,upper,.83,1.27,2,2,cottage?null:dress)
    light(rear,part+'-rear',-window,upper,Math.min(1.04,span*.32),1.176,2,2,null)
    if(wide)light(rear,part+'-rear-chamber',window-2*x,upper,1.06,1.176,2,2,null)
    backPlot(rear,part,-x,span,k,wall,yard,wing,i===0)
    if(i%2===0){
      const shared=i+1<count,p=shared?x+span/2:x-k*(span/2-.73)
      stack(host,p,eaves+rise-.395,-depth/2,shared?4:2,clay)
      rain(front,shared?p:x-k*(span/2-.157),eaves)
      rain(rear,shared?-p:-x+k*(span/2-.157),eaves)
    }
  }
  return host
}
