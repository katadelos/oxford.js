import {placed} from '../../core/placement.js'
import {ironwork} from '../../architecture/railings.js'
import {parcel,path,gravel} from '../../landscape/cover.js'
import {eavesGutter} from '../../architecture/roofs/eavesIron.js'
import {pairedTerrace} from '../../architecture/terrace.js'
import {projection,streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {face,run,groundLevel,gradedSill,brickHead,stack,slate,iron,pi,sides} from '../../architecture/range.js'

// Iffley Road Freehold Building Estate, c.1910. Oxford City Council,
// Iffley Fields Character Statement pp.17–22, 25–26: 16 ft plots,
// building line, Chester's common pent roof and Argyle's basement areas.
// The 25-inch inset is displaced from the road survey. Register each
// frontage on the existing kerb rather than carrying the displacement
// of the Chester/Warwick crossing south through the bend.
const period=1910,plot=16*.3048
const source='OS 25-inch SP 5204/5205, Iffley inset. OCC Iffley Fields Character Statement pp.17–26. Street View March 2026.'
const inferred='Completion between mapped groups, roof and basement heights, rear joinery, garden partitions and colours.'
const red=material('brick','#a4553e'),buff=material('brick','#b3986d')
const stock=material('brick','#ab895e'),slates=material('slate',slate)
const dress=material('ashlar','#cdb991'),stone=material('ashlar','#ac9b7c')
const sash={kind:'sash',lights:2,rows:2,trim:material('paint','#e6dcc2'),sill:dress}
const paint='#38473f',claret='#643931'

// d measured along the street from the junction. Positive offset on
// the right, looking from the first station towards the second.
function axis(a,b,A,B){
  const w=Math.hypot(A-a,B-b),u=(A-a)/w,v=(B-b)/w
  return (d,offset)=>[a+d*u-offset*v,b+d*v+offset*u]
}
const chester=axis(1507,1446,1581,1401),east=axis(1581,1401,1663,1353)
const argyle=axis(1507,1446,1577,1548),warwick=axis(1581,1401,1627,1481)
const bend=axis(1627,1481,1665,1529),bedfordEnd=axis(1665,1529,1699,1581)

function light(f,id,x,y,width,height,trim,lights=2){
  f.opening({...sash,id,x,y,width,height,lights})
  if(!trim)return
  f.box(x,y+height/2+.088,.008,width+.29,.176,.134,trim)
  for(const k of sides)f.box(x+k*(width/2+.071),y,.007,.14,height,.073,trim)
}

function pipe(f,x,y,z=.14){
  const foot=groundLevel(f,x,z)+.17
  f.cyl(x,(y+foot)/2,z,.046,.046,y-foot,iron,7)
  f.beam(x,foot,z,x,foot-.1,z+.12,.088,iron)
  for(const h of [foot+.57,y-.53])f.box(x,h,z*.5,.136,.045,z+.115,iron)
}

// Keep the open gate, run of the steps and lower landing inside the plot.
function entrance(f,p,sill,gate,high,colour){
  const {id,door:x,hand:k,width:w}=p
  f.door({id:id+'-door',x,sill,width:1.01,height:2.04,fanHeight:.39,
    paint:colour,fanlight:'square'})
  const verge=groundLevel(f,x,gate)+.074
  const foot=groundLevel(f,x,Math.min(2.3,gate*.5))+.074
  const n=Math.max(1,Math.ceil((sill-foot)/.17))
  const d=Math.min(.273,(gate-.85)/n),end=.24+n*d
  for(let j=0;j<n;j++){
    const t=j?d:d+.24,top=sill-(sill-foot)*j/n
    f.box(x,(top+foot)/2-.28,j?.24+(j+.5)*d:t/2,1.16,top-foot+.56,t,stone)
  }
  if(high){
    const post=x-.632*k
    for(const z of [.24,end])f.box(post,(z===end?foot:sill)+.39,z,.068,.89,.068,iron)
    f.beam(post,foot+.84,end,post,sill+.84,.24,.061,iron)
    f.beam(post,foot+.25,end,post,sill+.25,.24,.043,iron)
  }
  const rise=foot-verge
  f.box(x,(foot+verge)/2-.131,(end+gate)/2,1.16,.26,Math.hypot(gate-end,rise)+.178,
    stone,0,0,Math.atan2(rise,gate-end))
  const outer=p.x-k*w/2,inner=x-k*.78,post=inner-.15*k
  const width=Math.abs(outer-inner),mid=(outer+inner)/2
  const base=groundLevel(f,mid,gate),coping=base+(high?.33:.64)
  f.box(mid,coping-.57,gate,width,1.11,.206,red)
  f.box(mid,coping,gate,width,.083,.254,stone)
  f.obstacle(mid,gate,width,.25)
  f.box(post,base+.33,gate,.314,1.34,.314,red)
  f.box(post,base+1.02,gate,.37,.092,.37,dress)
  if(k>0){
    const party=p.x+w/2
    f.box(party,base+.315,gate,.285,1.27,.285,red)
    f.box(party,base+.972,gate,.342,.093,.342,dress)
    f.obstacle(party,gate,.29,.29)
  }
  if(high)ironwork(placed(f,mid-width/2,gate,0,coping),{
    width,height:.61,rails:[.11,.495],spacing:.201})
  ironwork(placed(f,post+k*.14,gate-.1,0,base),{
    width:.94,height:.87,rails:[.125,.756],spacing:.18,fold:1})
}

function canted(f,p,y,high){
  const x=p.window,tiers=[{y:y+1.57,height:1.61}]
  if(high)tiers.unshift({y:y-.74,height:.91,columns:2})
  const top=y+2.63
  f.bay({id:p.id+'-bay',x,width:2.61,frontWidth:1.33,projection:.88,
    lights:1,returnLights:1,columns:2,aperture:1.04,returnAperture:.689,
    tiers,base:-1.15,top,trim:sash.trim,surround:dress,plinth:red.tint,
    courses:high?[y-.04]:[],roof:{colour:slates,out:.093,y:top+.055,
      ridge:[[-.572,top+.476,0],[.572,top+.476,0]]}})
  f.block(x,.44,2.21,.88)
}

// The doors face separate side yards. Keep the wash-house window above
// the bank even when the garden climbs away from the party line.
function yard(p,length,close,{frame:f,end,flank,x:u,side,width:wing,depth:d,eaves}){
  const {hand:k,width:w}=p
  const sill=Math.max(.93,gradedSill(end,0,1.14,.568,.15))
  light(end,'light',0,sill+.58,1.14,1.16)
  const door=-k*(d/2-.93),step=gradedSill(flank,door,1,.12)
  flank.door({id:'yard',x:door,sill:step,width:.91,height:1.94,kind:'boarded',paint})
  // Infer common brick heads in the scullery. On the high side of
  // the bank a short lintel under the plate replaces the deeper arch.
  for(const [face,x,width,head] of [[end,0,1.14,sill+1.16],[flank,door,.91,step+1.94]]){
    if(head+.294<eaves)brickHead(face,x,head,width,red.tint)
    else face.box(x,head+.059,-.046,width+.244,.118,.147,dress)
  }
  eavesGutter(flank,d+.105,eaves+.031,.126,-k*.1325)
  pipe(flank,k*(d/2-.41),eaves-.037,.099)
  const yardX=u+k*(wing+.76)/2
  path([f.survey(yardX,.48),f.survey(yardX,d+.88)],.97)
  const plotEnd=groundLevel(f,-p.x,length)
  f.box(-p.x,plotEnd+.37,length,w,2.11,.152,stock)
  f.box(-p.x,plotEnd+1.44,length,w,.071,.212,stone)
  f.obstacle(-p.x,length,w,.16)
  const left=-p.x-w/2
  boundary(f,left,k>0?d:0,length)
  if(close&&p.index===0)boundary(f,left+w,k>0?0:d,length)
}

function boundary(f,x,start,end){
  const count=Math.ceil((end-start)/6)
  for(let i=0;i<count;i++){
    const d=(end-start)/count,z=start+d*(i+.5),y=groundLevel(f,x,z)
    f.box(x,y+.28,z,.125,2.12,d,stock)
    f.box(x,y+1.36,z,.183,.076,d,stone)
  }
  f.obstacle(x,(start+end)/2,.14,end-start)
}

// Chester, 1544/1434 and 1594/1400. A square front with two
// independent boxes. The brickwork returns at each sheltered entry.
// Both doors share the narrow pier that carries the continuous roof.
function pentFront(model,f,p,y,wall){
  const {id,x,hand:k,width:w}=p,width=w-1.62,z=.74,m=x-k*.81
  const plane=face(f,m,z)
  const bay=projection(model,id+'-front',plane,{width,depth:z,base:-1.12,top:y+2.6,wall})
  plane.block(0,-z/2,width,z)
  for(const i of sides)light(bay,'parlour-'+i,i*.685,y+1.48,.902,1.46,wall===red?buff:red)
  if(y>.65)light(bay,'cellar',0,.314,1.27,.487)
  const edge=x+k*w/2
  if(k>0){
    f.box(edge,y*.5+1.17,z/2,.21,y+2.8,z,wall)
    f.box(edge,y+2.36,z/2,.283,.19,z+.048,dress)
    f.obstacle(edge,z/2,.21,z)
  }
  f.box(p.door,y+2.5,z/2,1.64,.154,z,dress)
}

// Warwick, 1654/1511: a broad oriel-like square front beside a single
// narrow stair light. The bargeboard returns to the outer bay corners.
function gabled(f,p,y,h,wall){
  const {window:x,id}=p,w=2.68
  f.bay({id:id+'-front',x,width:w,projection:.884,frontWidth:w,
    lights:3,returnLights:0,aperture:.696,base:-.94,top:h-.09,
    tiers:[{y:y+1.6,height:1.58},{y:h-1.256,height:1.59}],
    trim:sash.trim,surround:dress,plinth:wall.tint})
  f.box(x,y+3.004,.896,w-.16,.789,.041,wall)
  f.block(x,.442,w,.884)
  f.box(x,h-.046,.47,w+.13,.18,1.03,dress)
  for(const k of sides)f.box(p.door+k*.65,(y+2.28)/2,.19,.188,y+2.65,.41,wall)
  f.box(p.door,y+2.51,.212,1.49,.194,.568,dress)
}

function terrace(id,line,start,offset,n,form,{length=16,depth=8.1,wing=4.35,
  span=plot,wall=red,sill=.42,close=true,turn=false}={}){
  const a=line(start,offset),b=line(start+n*span,offset)
  const s=offset<0?run(...a,...b):run(...b,...a)
  const high=form==='raised',pent=form==='pent',gable=form==='gable'
  const y=Math.max(high?1.32:sill,groundLevel(s,-s.w/2)+.175,groundLevel(s,s.w/2)+.175)
  const h=y+5.67,rise=depth*.314
  // Argyle has a projecting two-storey bay. The raised group facing
  // 1613/1453 on Warwick has the attic lights set back at the wall.
  const peak=gable?p=>({id:p.id+'-gable',x:p.window,width:2.83,
    rise:1.39,z:.884,coping:material('paint','#d9ccb5')}):
    form==='attic'?p=>({id:p.id+'-roof',x:p.window,width:3.28,
      rise:2.31,coping:material('paint','#635642')}):null
  const {building:model,front:f,rear,plots,rearWings}=pairedTerrace(s,{id:'iffley-fields/'+id,width:s.w,houses:n,
    storeys:2,doorInset:.91,windowFraction:.156,depth,eaves:h,base:-1.42,wall,
    period,source,inferred,roof:{type:'pitched',rise,cover:slates}},peak)
  const garden=p=>Array.isArray(length)?length[p.index]:length
  // One slate pitch across each half. Keep the 2.89 m mid-slope datum
  // on the narrower plots and step the ridge between successive pairs.
  const width=plots[0].width*.48,angle=.142,thickness=.124,wingRise=width*Math.tan(angle)
  const wings=rearWings({id:'scullery',width,depth:p=>Math.min(wing,garden(p)-1.85),
    base:-1.2,groundInset:.93,eaves:2.89-wingRise/2-thickness/(2*Math.cos(angle)),wall:red,
    roof:{rise:wingRise,cover:slates,thickness,out:.105}})
  for(const plane of [f,rear])eavesGutter(plane,s.w,h-.054,.142)
  if(pent){
    f.box(0,y+2.63,.463,s.w,.118,1.047,slates,0,0,.246)
    f.box(0,y+2.465,.998,s.w,.13,.128,iron)
  }else if(!gable){
    f.course({y:y+2.486,height:.14,depth:.095,material:dress})
    f.course({y:y+3.47,height:.109,depth:.095,material:dress})
    f.course({y:h-.302,height:.196,depth:.103,material:dress})
  }
  if(turn){
    // Facing Warwick at 1588/1420: only the bay survives unambiguously.
    // OCC p.22 mentions converted shops but does not establish the
    // traders or whether the later corner display was present in 1910.
    const g=model.elevation('warwick-return',face(s,s.w/2,-depth/2,pi/2),{width:depth,base:-1.42})
    g.bay({id:'return-bay',x:1.42,width:2.62,frontWidth:1.41,projection:.82,lights:1,columns:2,
      aperture:1.12,returnAperture:.668,base:-1.13,top:h-.37,plinth:wall.tint,
      trim:sash.trim,surround:dress,tiers:[{y:y+1.57,height:1.68},{y:h-1.39,height:1.58}],
      roof:{colour:slates,out:.084,ridge:[[-.48,h+.097,0],[.48,h+.097,0]]}})
    g.block(1.42,.41,2.19,.82)
  }
  const gate=Math.abs(offset)-5
  parcel([[-s.w/2,0],[s.w/2,0],[s.w/2,gate],[-s.w/2,gate]].map(v=>f.survey(...v)),
    {colour:'#766342',height:.033,priority:8})
  for(const p of plots){
    const {id,window:x,door,hand:k}=p
    const trim=wall===red?buff:red
    if(pent)pentFront(model,f,p,y,wall)
    else if(gable)gabled(f,p,y,h,wall)
    else canted(f,p,y,high)
    if(form==='triplet'||form==='attic'){
      for(const i of [-1,0,1])light(f,id+'-room-'+i,x+.836*i,h-1.24,.727,1.52,dress,1)
    }else if(!gable)light(f,id+'-room',x,h-1.197,1.04,1.52,trim)
    light(f,id+'-landing',door,h-1.197,gable?.79:.94,1.52,trim)
    if(form==='attic')light(p.gable,'attic',0,h+.622,1.34,.914)
    entrance(f,p,y,gate,high,wall===stock?'#34404b':high||gable?claret:paint)
    const addition=wings[p.index],bed=h-1.32
    addition.rearOpening({...sash,id:id+'-kitchen',x:-x,width:1.07,height:1.42,
      level:y+.71,clearance:.568,at:.15,headLimit:bed-.71-.14})
    light(rear,id+'-bed',-x,bed,1.07,1.42)
    brickHead(rear,-x,bed+.71,1.07,wall.tint)
    addition.rearOpening({...sash,id:id+'-stair',x:-door,width:.72,height:1.15,
      level:h-2.245,roofGap:.14})
    yard(p,garden(p),close,addition)
    if(k>0){
      const party=p.x-p.width/2
      stack(f,party+(p.index===0?.752:0),h+rise-.22,-depth/2,p.index===0?3:4,wall)
      if(pent){
        pipe(f,party+.099,y+2.49,.857)
        f.beam(party+.099,y+2.427,.857,party+.099,y+2.46,.998,.107,iron)
      }else pipe(f,party+.099,h-.09)
      pipe(rear,-party-.099,h-.09)
    }
  }
}

// Chester Arms, OCC East Oxford Heritage Asset Nominations p.121 and
// Street View at 1518/1467. The Argyle gable ends the front range.
// A slight recess separates its brick quoins from the two bays behind.
// The single-storey modern garden extension is absent on the OS plan.
function chesterArms(){
  const h=6.18,s=run(...chester(18.65,5.56),...chester(8.45,5.56))
  const spec={period,source,inferred,storeys:2,eaves:h,wall:buff}
  const {front:f,ends}=streetRange({...spec,id:'iffley-fields/chester-arms',
    gableEnds:[1],depth:4.84,roof:{rise:1.87,cover:slates}},s)
  const r=face(s,s.w/2-.41,-8.27,pi/2)
  r.w=6.86
  const wing=streetRange({...spec,id:'iffley-fields/chester-arms-wing',
    gableEnds:[1],depth:8.64,roof:{rise:1.8,cover:slates}},r)
  for(const k of sides){
    const x=k*3.29
    light(f,'upper-'+k,x,4.58,1.19,1.61,red)
    for(const j of sides)light(f,'bar-'+k+'-'+j,x+j*.484,1.64,.802,1.75,red,1)
    f.box(k*(s.w/2-.13),2.86,.014,.259,6.3,.074,red)
  }
  light(f,'over-door',0,4.58,1.18,1.61,red)
  const sill=gradedSill(f,0,1.64,.14)
  f.door({id:'saloon',width:1.63,paired:true,kind:'glazed',height:2.06,
    sill,fanHeight:.368,fanlight:'square',paint})
  f.box(0,sill-.13,.228,1.9,.23,.55,stone)
  f.sign('CHESTER ARMS',0,3.046,.12,4.72,.53,paint,'#d4bb7d')
  f.box(0,3.343,.142,4.89,.083,.34,paint)
  const end=ends[1]
  for(const k of sides){
    end.box(k*2.29,2.91,.018,.255,6.25,.085,red)
    end.beam(k*2.44,h+.072,.104,0,h+1.958,.104,.164,'#753d2d')
  }
  for(const j of sides)light(end,'bar-'+j,j*.478,1.64,.795,1.75,red,1)
  light(end,'room',0,4.58,1.065,1.61,red)
  for(const x of [-2.13,1.096]){
    light(wing.front,'room-'+x,x,4.58,1.11,1.61,red)
    light(wing.rear,'yard-'+x,x,4.58,1.11,1.61,red)
  }
  light(wing.front,'side',-2.13,1.64,1.09,1.75,red)
  for(const j of sides)light(wing.front,'bar-'+j,1.096+j*.484,1.64,.802,1.75,red,1)
  light(wing.rear,'kitchen',-1.24,1.61,1.29,1.52,red)
  wing.rear.door({id:'garden',x:1.81,width:1.02,height:2.15,sill:gradedSill(wing.rear,1.81,1.1),paint})
  for(const k of sides)light(wing.ends[1],'back-'+k,k*1.92,4.58,1.07,1.44,red)
  for(const plane of [f,wing.front,wing.rear]){
    plane.box(0,h-.096,.135,plane.w,.138,.125,iron)
    pipe(plane,plane.w/2-.26,h-.12)
  }
  stack(s,-3.71,h+1.54,-2.42,3,stock)
  stack(r,2.52,h+1.56,-4.32,3,stock)
  parcel([chester(6.4,4.93),chester(19,4.93),chester(19,5.56),chester(8.45,5.56),
    chester(8.45,17.27),chester(6.4,17.27)],gravel)
  // Preserve the garden and its entrance east of the pub. The extent
  // of the enclosure on the big unbuilt plot is conjectural.
  const wall=run(...chester(20.74,5.22),...chester(41.35,5.22))
  const side=face(wall,wall.w/2,0,pi/2)
  boundary(side,0,-wall.w,0)
  boundary(wall,wall.w/2,0,12.49)
}

function chesterStreet(){
  // Counted from garden divisions, then checked against the nine pairs
  // of wings. The public house stands alone on the Argyle corner.
  terrace('chester-west',chester,-9,-8.3,6,'pent',{sill:.78,length:23.5})
  terrace('chester-middle',chester,-9+6*plot,-8.3,6,'pent',{sill:.78,length:23.5,close:false})
  terrace('chester-cross',chester,-9+12*plot,-8.3,4,'pent',{sill:.6,length:23.5,close:false})
  terrace('chester-rise',chester,-9+16*plot,-8.3,2,'pent',{sill:.56,length:23.5,close:false})
  terrace('chester-nursery',east,6.1,-8.28,2,'pent',{sill:.49,length:23.6})
  terrace('chester-nursery-rise',east,6.1+2*plot,-8.28,2,'pent',{sill:.49,length:23.6,close:false})
  terrace('chester-head',east,6.1+4*plot,-8.28,3,'pent',{sill:.45,length:23.6,close:false})
  for(let i=0;i<3;i++)terrace('chester-return-'+i,east,8.05+i*2*plot,8.63,2,'triplet',
    {sill:.36,length:13.28,wall:stock,close:i===2,turn:i===0})
}

// Argyle. On the west side (1542/1500 and 1565/1533) a run of lower
// bays gives way to raised doors over a full tier of basement windows.
// Count 24 divisions back from the southern break to the lane. The first
// four lots taper against Meadow Lane. East-side gable pairs seen at
// 1565/1533 and 1592/1572 may include later completions (OCC p.25).
function argyleStreet(){
  const d=n=>19.6+plot*n
  terrace('argyle-meadow',argyle,d(0),8.43,4,'low',{wall:stock,length:[17.4,14.3,12.2,9.16],close:false})
  terrace('argyle-lower',argyle,d(4),8.43,4,'low',{wall:stock,length:18,close:false})
  terrace('argyle-middle',argyle,d(8),8.43,4,'low',{sill:.57,length:18,close:false})
  terrace('argyle-area',argyle,d(12),8.87,4,'raised',{length:17.56,close:false})
  terrace('argyle-steps',argyle,d(16),8.87,4,'raised',{length:17.56,close:false})
  terrace('argyle-upper',argyle,d(20),8.87,4,'raised',{length:17.56})
  terrace('argyle-east',argyle,82.25,-8.85,4,'gable',{length:13.1,span:5.38})
  // The gardens climb across both pairs. Step at the party line and
  // lift the kitchen sill on the upper return clear of the bank.
  terrace('argyle-east-middle',argyle,105.72,-8.85,2,'gable',{length:13.1,span:5.38})
  terrace('argyle-east-bank',argyle,116.48,-8.85,2,'gable',{length:13.1,span:5.38,close:false})
  terrace('argyle-east-upper',argyle,129.38,-8.85,4,'triplet',{length:13.1,span:5.38})
}

// Follow the six pairs of outriggers and garden breaks around the bend.
// At 1613/1453 a triplet replaces the single upper sash. By 1654/1511
// two-storey gables interrupt that line and alternate with plain bays.
// The cross streets, yard gaps and visible, older pairs south of the
// mapped rows are the limits of the reconstruction here.
function warwickStreet(){
  terrace('warwick-north',warwick,38,-8.74,2,'triplet',{sill:.96,span:5.37,length:13})
  terrace('warwick-rise',warwick,53.3,-8.74,2,'triplet',{sill:.86,span:5.27,length:13})
  terrace('warwick-rise-upper',warwick,63.84,-8.74,2,'triplet',{sill:.86,span:5.27,length:13,close:false})
  terrace('warwick-stock',warwick,76.9,-8.74,2,'triplet',{sill:.8,span:5.38,length:13,wall:buff})
  terrace('warwick-bedrooms',bend,2.85,-8.69,4,'triplet',{sill:.59,span:5.04,length:12.34,wall:stock})
  terrace('warwick-eaves',bend,23.01,-8.69,2,'low',{sill:.52,span:5.04,length:12.34,close:false})
  terrace('warwick-east-gables',bend,34.7,-8.69,4,'gable',{span:5.4,length:12.34})
  terrace('warwick-end',bedfordEnd,3.2,-8.55,2,'gable',{span:5.4,length:13.4})
  terrace('warwick-bedford',bedfordEnd,25.42,-8.55,6,'low',{span:5.01,length:13.4})
  terrace('warwick-west-steps',warwick,45.8,8.83,2,'attic',{sill:1.12,span:5.44,length:19})
  terrace('warwick-west-gables',warwick,58.7,8.83,2,'gable',{sill:.9,span:5.44,length:19})
  terrace('warwick-west-stock',warwick,72.07,8.83,3,'low',{sill:.68,wall:stock,length:19})
  terrace('warwick-south',bend,10.95,8.75,2,'low',{wall:buff,length:13.6})
  terrace('warwick-west-window',bend,25.66,8.75,2,'gable',{span:5.24,length:13.6})
  terrace('warwick-west-plain',bend,40.4,8.75,3,'low',{span:5.21,length:13.6})
  terrace('warwick-yard',bedfordEnd,1.8,8.75,3,'low',{span:5.27,length:14.5})
  terrace('warwick-bedford-corner',bedfordEnd,38.4,8.75,2,'gable',{wall:buff,span:5.37,length:14.5})
}

export function iffleyNurseryStreets(){
  chesterStreet()
  chesterArms()
  argyleStreet()
  warwickStreet()
}
