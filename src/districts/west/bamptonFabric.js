import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {Color} from 'three'
import {sweep} from '../../architecture/geometry/surfaces.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {retain} from '../../core/placement.js'
import {mouldings} from '../../architecture/nearby.js'
import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {mitredRange} from '../../architecture/mitredRange.js'
import {rubbleCorners} from '../../architecture/masonry/rubble.js'
import {run,face,pi,sides,iron,slate,stack,trim,gradedSill,groundLevel} from '../../architecture/range.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {roofStack} from '../../architecture/roofs/assembly.js'
import {gravel,path} from '../../landscape/cover.js'

export const rubble=material('rubble','#b9a98f'),honey=material('rubble','#caba9e')
export const ashlar=material('ashlar','#d1c4aa'),wash=material('render','#e1d7c4')
export const brick=material('brick','#995e4c'),tile='#807566',reed='#94805f'
export const green='#30493f',umber='#604737',blue='#46545a'
const plan='OS 1899 25-inch BCA 2022.3831/2, registered to later SP3003/3103'
const inference='Roof pitch, joinery, paint, rear lights and divisions where obscured.'

// Facing stations left to right. A surveyed party line bisects each
// actual turn, including the small kinks between the High Street shops.
export function plot(name,line,depth,eaves,rise,wall=rubble,cover=tile,
    {source=plan,inferred=inference,ends,previous,next,leftBoundary,rightBoundary,roof,hip}={}){
  const spec={id:'bampton/'+name,period:1905,source,inferred,from:line.slice(0,2),to:line.slice(2),
    depth,eaves,wall,roof:{rise,cover},gableEnds:ends,previous,next,leftBoundary,rightBoundary}
  if(previous||next||leftBoundary||rightBoundary)return mitredRange(spec)
  if(roof)spec.gableEnds??=sides
  if(hip)roof=(f,{width})=>roofPlanes(f,{colour:cover,thickness:.115,
    wings:[{width:width+.21,depth:depth+.22,y:eaves,z:-depth/2,rise,hip}]})
  if(roof)spec.gableEnds??=[]
  return streetRange(spec,run(...line),roof)
}

export function light(f,id,x,y,width=1.14,height=1.38,kind='sash',lights=3,rows=4,use,axis=x){
  const chamber=use&&{use,station:f.survey(axis,0),shift:x-axis}
  f.opening({id,kind,x,y,width,height,lights,rows,chamber})
}

export function entry(f,id,x,paint=green,width=.99,height=2.08,fanHeight=0,kind='panelled'){
  const sill=gradedSill(f,x,width,.116)
  f.door({id,x,width,height,paint,sill,kind,fanHeight,fanlight:fanHeight>.45?'round':'square'})
  // The narrow step supplied with the lining sits on a stone sleeper.
  f.box(x,sill-.235,.083,width+.29,.294,.414,'#a99c86')
  path([f.survey(x,0),f.survey(x,1.94)],width+.32,gravel)
  return sill+height+fanHeight
}

export function rail(f,left,right,z,gate=0){
  f=retain(f,"bampton-rail")
  const width=right-left,n=Math.round(width/.185)
  const y=x=>groundLevel(f,x,z)
  for(const h of [.19,1.03])f.beam(left,y(left)+h,z,right,y(right)+h,z,.052,iron)
  for(let i=0;i<=n;i++){
    const x=left+width*i/n,post=i===0||i===n||!(i%13)
    f.box(x,y(x)+.625,z,post?.078:.031,1.14,post?.078:.031,iron)
    if(post)f.ball(x,y(x)+1.23,z,.073,.084,.073,iron)
  }
  if(!gate)f.obstacle((left+right)/2,z,width,.11)
}

export function board(f,x,y,label,w=1.12){
  f.box(x,y+.76,.71,.072,.073,1.64,iron)
  f.beam(x,y-.14,0,x,y+.76,1.02,.054,iron)
  const panel=face(f,x,1.01)
  for(const k of sides){
    panel.box(0,y+.57,k*.34,.042,.41,.042,iron)
    const side=face(panel,0,0,k*pi/2)
    side.sign(label,0,y-.2,.063,w,1.12,green,'#f3e4bf')
  }
  panel.box(0,y-.2,0,.12,1.26,w+.09,green)
}

// Paired timber casements and glazed cheeks. The hips of the two
// little roof planes die into the parent pitch at different stations.
export function attic(f,x,eaves,depth,rise,width=1.49,lift=1.19,z=-.67){
  const pitch=2*rise/depth,y=eaves-z*pitch,top=y+lift,peak=top+.39
  const g=face(f,x,z),a=width/2,l=lift/pitch,r=(lift+.39)/pitch
  g.box(0,y+lift/2,-.207,width,lift,.09,umber)
  for(const k of sides){
    g.box(k*(a-.045),y+lift/2,-.09,.09,lift,.18,umber)
    g.box(0,y+lift/2+k*(lift-.09)/2,-.09,width,.09,.18,umber)
  }
  const cheek=mouldings(g,380)
  g.box(0,y+lift/2,0,width-.18,lift-.18,.06,{window:{kind:'casement',lights:2,rows:3,
    width:width-.18,height:lift-.18,depth:-.12,sill:ashlar,trim:material('paint',trim),glass:material('glass','#415058')}})
  g.gable(0,top,-.073,.16,.39,width,umber,pi/2)
  const faces=[]
  for(const k of sides){
    cheek(new Color('#495557'),[k*a,y,0],[k*a,top,0],[k*a,top,-l])
    g.beam(k*a,y,0,k*a,top,-l,.103,umber)
    g.beam(k*a,top,0,k*a,top,-l,.093,umber)
    g.beam(k*a,top,.11,0,peak,.11,.099,trim)
    faces.push([[k*a,top,.14],[k*a,top,-l],[0,peak,-r],[0,peak,.14]])
  }
  roofPlanes(g,{faces,colour:slate,thickness:.081})
  return {plan:[[-a,0],[a,0],[a,-l],[0,-r],[-a,-l]].map(([u,v])=>[x+u,z+v]),upstand:.08}
}

export function atticRoof(stations,flues=[],width=1.49){
  return (f,{width:span,depth,eaves,rise,colour})=>{
    const openings=stations.map(x=>attic(f,x,eaves,depth,rise,width))
    for(const x of flues)openings.push(roofStack(f,{x,z:-depth/2,width:1.08,depth:.67,flues:3,
      base:eaves+rise-1.2,shoulder:eaves+rise-.43,sill:eaves+rise+.15,top:eaves+rise+1.09}))
    roofPlanes(f,{wings:[{width:span+.09,depth,y:eaves,z:-depth/2,rise}],openings,colour,thickness:.096})
  }
}

export function roundHead(f,x,y,r,out=.126){
  const curve=Array.from({length:19},(_,i)=>[x+r*Math.cos(i*pi/18),y+r*Math.sin(i*pi/18),0])
  sweep(f,new Color(trim),curve,[[-.069,-.026],[-.069,out-.021],[-.052,out],[.043,out],
    [.043,out+.021],[.079,out+.021],[.079,-.026]],{closed:true,caps:true,up:[0,0,1]})
}

// Lower stone heads turn into the lining at the soffit and have a
// shallow throat behind the nose. Above, allow only a thin bed under
// the eaves. The concealed lintels on the yard side are inferred oak.
const lintel=stockSection('bampton-lintel',[[-.5,-.5],[.32,-.5],[.36,-.433],[.4,-.5],
  [.465,-.5],[.5,-.458],[.5,.377],[.443,.433],[.12,.5],[-.5,.5]])
function cottageHead(f,x,top,width,height,paint){
  const front=height>.14?.077:.041
  f.box(x,top+height/2,(front-.132)/2,width+.283,height,front+.132,lintel(paint))
}

// OS divisions in frontage order, negative for a left entrance. Door
// hands, party stacks and back doors inferred unless specified on site.
export function cottages(name,line,depth,h,rise,widths,wall=rubble,cover=tile,options={}){
  const host=plot(name,line,depth,h,rise,wall,cover,options)
  const {front:f,rear,ends,model}=host
  rubbleCorners(host,wall,h)
  const scale=f.w/widths.reduce((a,w)=>a+Math.abs(w),0)
  const sash=options.sash??(wall===ashlar||wall===wash||cover===slate)
  let left=-f.w/2
  for(const [i,w] of widths.entries()){
    const id='house-'+(i+1),span=Math.abs(w)*scale,x=left+span/2,k=Math.sign(w)
    const double=span>8.3,hand=double?0:k
    const door=x+hand*(span/2-.966),room=x-span*hand*.168
    const paint=options.paint??(wall===wash?blue:wall===ashlar?green:umber)
    model.part(id,{kind:'house',x,y:h/2,width:span,height:h})
    const top=entry(f,id+'-entry',door,paint,double?1.08:.91,double?2.15:2.02,sash&&span>6?.29:0,sash?'panelled':'boarded')
    if(wall===brick||cover===reed)f.box(door,top+.116,.047,1.31,.157,.199,cover===reed?umber:trim)
    else if(double||options.hood){
      const hood=retain(f,id+'-hood')
      hood.box(door,top+.22,.275,1.61,.113,.72,material('slate',slate),0,0,.23)
      for(const j of sides){
        const at=door+j*.648
        hood.box(at,top+.108,.26,.096,.098,.588,paint,0,0,.23)
        hood.beam(at,top-.21,.041,at,top+.063,.52,.096,paint)
      }
    }
    const bays=double?[x-span*.319,x+span*.319]:[room]
    const chamber=h-(sash?1.22:.971),height=sash?1.43:1.064
    const level=sash?1.46:1.324,lowHeight=sash?1.51:1.146
    for(const [j,v] of bays.entries()){
      const key=id+'-'+j,width=Math.min(sash?1.25:1.48,span*.313)
      light(f,key+'-low',v,level,width,lowHeight,sash?'sash':'casement',span>5?3:2,sash?4:3,
        double?(j?'kitchen':'sitting'):'cottage')
      cottageHead(f,v,level+lowHeight/2,width,.157,cover===reed?umber:trim)
      light(f,key+'-chamber',v,chamber,Math.min(width,1.12),height,sash?'sash':'casement',sash&&span>6?3:2,sash?4:3,'chamber')
      if(wall.role==='rubble'&&cover!==reed)cottageHead(f,v,chamber+height/2,Math.min(width,1.12),.131,ashlar.tint)
    }
    if((double||span>6.44)&&h>=5.04)light(f,id+'-stairs',door,chamber-.075,double?1.06:.77,height-.13,sash?'sash':'casement',2,4,'landing')
    const q=rear.w/f.w
    if(!options.blind?.includes(i)){
      entry(rear,id+'-scullery',-(double?x+span*.23:door)*q,umber,.82,1.896,0,'boarded')
      const yard=-(double?x-span*.19:room)*q
      light(rear,id+'-yard',yard,1.34,.978,1.031,'casement',2,3,'kitchen')
      if(wall.role==='rubble')cottageHead(rear,yard,1.34+1.031/2,.978,.133,umber)
    }
    light(rear,id+'-loft',-x*q,h-1.096,.91,1.03,'casement',2,3,'loft')
    if(!options.stacks){
      if(double)for(const j of sides)stack(f,x+j*(span/2-.702),h+rise-.273,-depth/2,3,brick.tint)
      else if(i%2||i===widths.length-1)stack(f,i%2?left:x-k*(span/2-.59),h+rise-.31,-depth/2,i%2?3:2,brick.tint)
    }
    left+=span
  }
  for(const x of options.stacks??[])stack(f,x,h+rise-.29,-depth/2,3,brick.tint)
  for(const k of options.ends??[]){
    const end=ends[k]
    light(end,'loft',0,h+.44,.73,.84,'casement',2,2)
    if(depth>6.41)light(end,'side',k*1.56,1.45,1.04,1.31,sash?'sash':'casement',2,3)
  }
  if(cover===reed)for(const z of [0,-depth])f.box(0,h-.118,z,f.w+.2,.387,.524,reed)
  else for(const plane of [f,rear]){
    eavesGutter(plane,plane.w,h-.083)
    // Keep the pipe on a full pier. The rear follows the mitre and
    // may have a very different last station from the street.
    const cuts=[...plane.courseStops(0,h)]
    for(const k of sides){
      const u=k*(plane.w/2-.199)
      if(cuts.some(o=>Math.abs(o.x-u)<o.width/2+.183))continue
      fallPipe(plane,u,h-.083,groundLevel(plane,u))
      if(plane.w<13)break
    }
  }
  return f
}

// A ledged hatch on an oak sill. Keep the boards outside the wet
// edge and use the top gap for air. Dimensions and use are inferred.
const barnOak=material('wood','#68503c')
function hayHatch(f,x,sill,top){
  const w=1.167,h=top-sill,y=(top+sill)/2
  const ironwork=retain(f,'loft-iron')
  f.aperture({part:'hay',x,width:w,base:sill,top})
  f.part('hay',{kind:'hatch',x,width:w,height:h,y})
  f.box(x,sill-.059,-.032,w+.21,.118,.357,barnOak)
  f.box(x,top+.087,.019,w+.359,.174,.243,barnOak)
  for(const k of sides)f.box(x+k*.533,y,-.029,.101,h,.178,barnOak)
  for(let i=-3;i<=3;i++)f.box(x+i*.136,y-.033,-.061,.132,h-.102,.079,barnOak)
  for(const v of [sill+.182,top-.241]){
    ironwork.box(x-.172,v,-.008,.754,.063,.032,iron)
    ironwork.cyl(x-.491,v,.022,.031,.031,.136,iron,9)
    for(const u of [-.353,-.123,.107])ironwork.ball(x+u,v,.011,.016,.016,.016,iron)
  }
  ironwork.box(x+.454,y,.009,.163,.074,.04,iron)
}

// Stable faces open towards their yard. Separate cart leaves and
// narrow ledged doors. Only the taller lofts have a loading hatch.
export function yard(name,line,d,h=3.16,r=d*.39,doors=[0],wall=rubble,options={}){
  const host=plot(name,line,d,h,r,wall,options.cover??tile,options)
  const {front:f,rear}=host
  rubbleCorners(host,wall,h)
  for(const [i,x] of doors.entries()){
    const cart=!i&&!options.stall,width=cart?Math.min(f.w*.592,3.07):1.09
    const sill=gradedSill(f,x,width,.057)
    // One section through the lintel and loft sill. The head of the
    // paired gate has to drop a little in the lower hay sheds.
    const loft=!i&&h>=4.38,head=Math.min(sill+(cart?3.21:2.09),h-(loft?1.64:.397))
    const height=head-sill
    f.door({id:'gate-'+i,x,width,height,sill,kind:'boarded',paint:umber,trim:'#796042',paired:cart})
    f.box(x,head+.119,.022,width+.439,.217,.238,barnOak)
    f.box(x,sill-.153,.059,width+.271,.251,.414,ashlar)
    for(const k of sides){
      const u=x+k*(width/2+.062)
      f.box(u,(head+sill)/2,-.016,.118,height,.211,barnOak)
      f.box(u,sill+.086,-.007,.169,.28,.274,ashlar)
    }
    if(loft)hayHatch(f,x,h-1.283,h-.354)
  }
  let i=0
  for(let x=-f.w/2+1.29;x<f.w/2-.75;x+=4.52){
    if(doors.some((v,j)=>Math.abs(v-x)<(j?1.32:2.31)))continue
    const y=Math.min(1.91,h-.718)
    light(f,'stall-'+i++,x,y,1.21,.78,'fixed',3,2)
    f.box(x,y+.471,.021,1.52,.162,.174,barnOak)
  }
  if(d>6.25){
    const y=h-.71
    rear.aperture({part:'vent',x:0,base:y-.277,top:y+.277,width:.706})
    rear.part('vent',{kind:'vent',x:0,y,width:.706,height:.554})
    for(const k of sides)rear.box(k*.321,y,-.062,.064,.554,.171,barnOak)
    for(let j=-2;j<=2;j++)rear.box(0,y+.102*j,-.045,.593,.028,.17,barnOak,0,0,.66)
    rear.box(0,y+.342,.021,1.041,.13,.193,barnOak)
  }
  if(h>3||options.stall)for(const plane of [f,rear]){
    eavesGutter(plane,plane.w,h-.081)
    const x=plane.w/2-.221
    if([...plane.courseStops(0,h)].every(o=>Math.abs(o.x-x)>o.width/2+.186))
      fallPipe(plane,x,h-.081,groundLevel(plane,x))
  }
  return f
}
