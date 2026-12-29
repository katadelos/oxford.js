import {brickHead,pi,stack,groundLevel} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {mitredRange} from '../../architecture/mitredRange.js'
import {material} from '../../architecture/materials.js'
import {downpipe,gutter} from '../../architecture/roofs/rainwater.js'
import {streetDormer} from '../../architecture/roofs/streetDormer.js'
import {joinedGable} from '../../architecture/gable.js'
import {archBand} from '../../architecture/geometry/stock.js'
import {samples,sweep} from '../../architecture/geometry/surfaces.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {mouldings} from '../../architecture/nearby.js'
import {retain} from '../../core/placement.js'
import {bath,red,buff,metal,slate,cream,lime,ink,band,crown,shop,sash,service,clock} from './queenJoinery.js'

// A late 1914 street. The City plate includes later rebuilding.
// Keep the registered mouths, changing bearings and stops at the fork.
// Names where undated follow Kelly's 1907 p.252, Leicester p16445coll4/49309.
// A name establishes a business here, not a transcription of its fascia.
export function plot(id,from,to,depth,eaves,rise,wall,source,options={}){
  return {id:'queen-street/'+id,period:1914,from,to,depth,eaves,base:-1.42,wall,frontDepth:.94,
    roof:{kind:'pitched',rise,cover:slate},source:'OS city plate. Kelly’s 1907 p.252. '+source,
    inferred:'Lease widths, continuation of earlier trades, paint, fittings, rear rooms, heights and roof pitches estimated.',
    ...options}
}

// The underside and the recessed back of a head must be visible even
// from the centre of a passage. Follow the clear arc down to its springs.
export function shoulders(f,x,spring,r,rise,head,z,depth,colour,flat=0){
  const trace=stoneTrace(mouldings(f,800))
  const points=samples(24,t=>[r-(r-flat)*(1-Math.cos(t*pi/2)),spring+rise*Math.sin(t*pi/2)])
  const line=[...points,...points.slice(0,flat?undefined:-1).reverse().map(([u,y])=>[-u,y])]
  const outline=[[x+r,head],[x-r,head],...line.reverse().map(([u,y])=>[x+u,y])]
  trace.plane(colour,z,outline)
  trace.plane(colour,z-depth,outline.slice().reverse())
  trace.bevel(colour,outline,z,outline,z-depth)
}

export function bullseye(f,y,r,tint=bath){
  const cut=samples(64,t=>[r*Math.cos(t*2*pi),y+r*Math.sin(t*2*pi)],true)
  const a=r+.043
  f.aperture({part:'oculus',x:0,width:2*a,base:y-a,top:y+a})
  f.part('oculus',{kind:'roundel',x:0,y,width:2*r,height:2*r})
  const trace=stoneTrace(mouldings(f,800))
  trace.plane(tint,0,[[-a,y-a],[a,y-a],[a,y+a],[-a,y+a]],[cut])
  trace.bevel(tint,cut,0,cut,-.128)
  trace.plane(material('glass','#394347'),-.127,cut)
  sweep(f,tint,cut.map(([u,v])=>[u,v,0]),[[0,0],[.023,.045],[.038,.045],[.038,.056],
    [.05,.061],[.061,.056],[.073,.023],[.095,.023],[.107,.008],[.107,-.031],[0,-.031]],
    {loop:true,closed:true,up:[0,0,1]})
  for(const j of [-1,0,1]){
    const d=.468*j*r,h=Math.sqrt(r*r-d*d)
    f.box(d,y,-.097,.017,2*h,.032,metal)
    f.box(0,y+d,-.105,2*h,.017,.022,metal)
  }
}

export function balusters(f,width,x,y,z,n,stone=bath){
  const g=retain(f,'pierced-parapet')
  const pitch=width/n
  g.box(x,y+.059,z,width,.118,.289,stone)
  for(let i=0;i<=n;i++){
    const u=x+pitch*(i-n/2)
    for(const [level,h,w] of [[.151,.082,.139],[.603,.074,.116]])g.box(u,y+level,z,w,h,w,stone)
    for(const [level,a,b,h] of [[.214,.082,.065,.056],[.294,.071,.09,.11],[.374,.09,.04,.05],[.479,.04,.053,.166]])
      g.cyl(u,y+level,z,b,a,h,stone,10)
  }
  g.box(x,y+.671,z,width+.097,.115,.238,stone)
  band(f,y+.704,stone,undefined,width+.097,x,z+.029)
}

export function waters(f,h,hand=1,base=.132){
  const x=hand*(f.w/2-.142)
  gutter(f,{path:[[-f.w/2,h-.053,.03],[f.w/2,h-.053,.03]]})
  downpipe(f,{head:false,radius:.042,path:[[x,h-.121,.127],[x,h-.323,.127],
    [x,h-.441,.078],[x,base+.162,.078],[x,base+.097,.138],[x,base,.162]]})
}
export function coping(f,y,wall,h=.68){
  f.box(0,y+h/2,-.128,f.w,h,.276,wall)
  band(f,y+h-.073,bath,[[0,0],[.378,0],[.391,.021],[.391,.091],[.211,.127],[0,.093]],f.w,0,-.329)
  gutter(f,{parapet:true,path:[[-f.w/2,y+.118,-.593],[f.w/2,y+.118,-.593]]})
}

export function yard(r,spec,n,door=-1){
  const {eaves:h}=spec,step=r.w/n
  for(let i=0;i<n;i++){
    const x=step*(i+.5-n/2),width=Math.min(1.08,step-.537)
    if(i===door)service(r,x)
    else sash(r,'store-'+i,x,1.62,width,1.45,3,3,{kind:'fixed'})
    if(h>6.31)sash(r,'chamber-'+i,x,4.83,width,1.591,2,4)
    if(h>=8.45)sash(r,'loft-'+i,x,7.381,width*.89,1.406,2,3,{kind:'casement'})
    if(h>11.77)sash(r,'upper-'+i,x,10.628,width,1.555,2,4)
    if(h>14.04)sash(r,'cutting-'+i,x,13.384,width,1.63,2,3,{kind:'fixed'})
  }
  waters(r,h,-1,groundLevel(r,-r.w/2+.142)+.11)
}

// Opposite sides of a bend share a party line. Straight ranges carrying
// intersecting roofs instead give their neighbours the end bearing.
export function range(spec,{dormers=[],gable,flues=2,hand=1,rooms,serviceDoor=0}={}){
  const {eaves:h,roof,depth:d}=spec
  const lights=dormers.map(([x,width],i)=>streetDormer(x,spec,{width,id:'garret-'+i}))
  const cross=gable&&joinedGable(spec,gable)
  if(cross||lights.length)roof.crossings=[...lights.map(p=>p.wing),...cross?[cross.wing]:[]]
  const q=roof.crossings||spec.square?streetRange(spec):mitredRange(spec)
  const {front:f,rear:r,model}=q
  if(cross)q.attic=cross.build(f)
  lights.forEach((p,i)=>p.build(model,f,i))
  if(flues){
    const edge=q.ridge?.[hand<0?0:1]??hand*f.w/2
    stack(f,edge-hand*(.222+.194*flues),h+roof.rise-.23,-d/2,flues,red)
  }
  yard(r,spec,rooms??Math.max(1,Math.round(r.w/3.08)),serviceDoor)
  return q
}

export function bow(f,id,width,base,tiers,{projection=.61,x=0,frontWidth=width*.68,lights=2,
    surround=lime,trim=cream,joinery='sash',rows=2}={}){
  const top=tiers.at(-1)[0]+tiers.at(-1)[1]/2+.204
  f.bay({id,x,width,frontWidth,projection,lights,joinery,rows,surround,trim,
    aperture:joinery==='sash'?(frontWidth-.21-.108*(lights-1))/lights:frontWidth-.21,base,top,
    tiers:tiers.map(([y,height])=>({y,height})),courses:tiers.slice(1).map(([y,h])=>y-h/2-.294),
    compose:bay=>{
      bay.support({colour:surround,strips:[[[base-.24,.61,.01],[base-.106,.893,.865]],
        [[base-.067,.918,.898],[base-.053,.969,.971],[base,1]]]})
      bay.weather({y:top+.015,rise:.041,out:.071,thickness:.064,colour:buff})
    }})
}

// Keep the actual jamb positions at a skew corner. The broadest case
// faces the side street. Further back are smaller lights and a stock door.
export function turn(f,h,shopSpec,n,upper,street){
  const width=shopSpec.width,side=shopSpec.side
  const x=side*(width-f.w)/2
  shop(f,{...shopSpec,id:'flank',x,width,displayOnly:true,blind:null,awning:false})
  if(street)f.sign(street,side*(2.482-f.w/2),3.991,.099,2.921,.301,ink,cream)
  for(let i=0;i<n;i++){
    const d=(i+.5)*f.w/n
    const u=Math.max(f.facing.left-f.w/2+.676,Math.min(f.w/2-f.facing.right-.676,side*(d-f.w/2)))
    sash(f,'room-'+i,u,h>8.35?5.412:h-1.644,1.082,1.683,2,4)
    if(upper)sash(f,'upper-'+i,u,h-1.244,1.067,1.314,2,4)
    if(d<width+.66)continue
    if(i===n-1)service(f,u)
    else sash(f,'work-'+i,u,1.737,1.425,1.65,3,2,{kind:'fixed'})
  }
  band(f,h-.27,bath,crown)
}

export function house(spec,tenant,levels,details={}){
  const {front:f,ends,attic}=range(spec,details)
  const {eaves:h,wall}=spec
  shop(f,tenant)
  for(const [j,[y,height,width,axes,lights=2,rows=2,kind='sash']] of levels.entries()){
    for(const [i,x] of axes.entries()){
      sash(f,'floor-'+j+'-'+i,x,y,width,height,lights,rows,{kind,trim:details.trim??cream})
      if(wall.role==='brick'&&kind==='sash')brickHead(f,x,y+height/2,width)
      if(kind==='segmental')archBand(f,x,y+height/2-.23,.036,width/2+.054,.286,.109,bath)
    }
  }
  if(details.bay)bow(f,'rooms',...details.bay)
  if(details.clock!=null)clock(f,details.clock)
  if(attic)sash(attic,'garret',0,h+.744,details.atticWidth??1,1.148,2,3,{kind:'casement'})
  if(details.parapet){
    coping(f,h,wall,details.parapet)
    band(f,h-.271,bath,crown)
  }else if(!attic)waters(f,h,details.hand??1,(tenant.top??3.724)+.031)
  return {front:f,ends}
}
