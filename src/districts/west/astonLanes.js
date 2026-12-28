import {building} from '../../architecture/building.js'
import {loft} from '../../architecture/geometry/surfaces.js'
import {Color} from 'three'
import {retain} from '../../core/placement.js'
import {run,face,gradedSill,pitch,iron,slate,trim,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {rubbleCorners} from '../../architecture/masonry/rubble.js'
import {gableFace} from '../../architecture/gable.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {mouldings} from '../../architecture/nearby.js'
import {archPath,section} from '../../architecture/profiles.js'
import {boundary,belt} from '../east/oldHeadingtonFabric.js'
import {path,parcel} from '../../landscape/cover.js'
import {tree} from '../../landscape/trees.js'

export const rubble=material('rubble','#c4b59b'),grey=material('rubble','#ada38f'),
  lime=material('render','#e1d8c4'),red=material('brick','#9d5c45'),
  dress=material('ashlar','#d9c8a8'),flags='#837968',straw='#94805f'
const chalk=material('paint','#e2dbc6'),dark=material('paint','#4b463d')
const plate='OS 25-inch SP3403, NLS Oxfordshire mosaic. Elford POX0007644'

// Each baseline is the outside face, including for the ranges looking into a
// yard. Stations below are measured from the left jamb end, in metres.
export function range(id,line,depth,eaves,rise,wall=rubble,cover=flags,options={}){
  const [a,b,A,B]=line,{ends,source=plate,inferred='Roof heights, joinery and unseen returns',roof,gableWall}=options
  // A closed perimeter, without a buried solid the size of the entire
  // house. The front and back cut through their own 160 mm skin.
  const f=run(a,b,A,B),width=f.w,base=-.87,stone=gableWall??wall
  const model=building(f,{id:'aston/'+id,period:'1905',source,inferred,from:[a,b],to:[A,B],
    width,depth,eaves,wall,roof:{rise,cover}})
  f.block(0,-depth/2,width,depth)
  const front=model.elevation('front',f,{skin:true,base})
  const rear=model.elevation('rear',face(f,0,-depth,Math.PI),{skin:true,base})
  const gables={}
  for(const k of sides){
    const g=face(f,k*width/2,-depth/2,k*Math.PI/2)
    if(ends?.includes(k)){
      gableFace(g,{width:depth,base,eaves,rise,wall:stone})
      gables[k]=model.elevation(k<0?'left-gable':'right-gable',g,{width:depth,base,top:eaves+rise,wall:stone})
    }else{
      g.box(0,(base+eaves)/2,-.09,depth-.28,eaves-base,.18,stone)
      g.gable(0,eaves,-.09,.18,rise,depth,stone,Math.PI/2)
    }
    if(cover!==straw)f.box(0,eaves-.076,(k-1)*depth/2,width+.107,.17,.17,'#73624e')
  }
  if(roof)roof(f,{width,depth,eaves,rise,colour:cover})
  else if(cover===straw)reed([],wall)(f,{width,depth,eaves,rise})
  else pitch(f,0,eaves,-depth/2,width,depth,rise,cover,stone,[])
  return {model,front,rear,ends:gables}
}

export function light(f,id,x,y,width,height,lights=2,kind='casement',rows=3,paint=chalk){
  f.opening({id,x,y,width,height,lights,kind,rows,trim:paint})
}

export function entry(f,id,x,width=.96,height=1.94,paint='#374239',kind='boarded',extra={}){
  const sill=gradedSill(f,x,width,.095)
  f.door({id,x,width,height,sill,kind,paint,paired:width>1.46,...extra})
  f.box(x,sill-.145,.094,width+.19,.244,.285,grey)
  return sill+height
}

export function chimney(f,x,y,z,n=2,wall=red,top=1.15){
  const w=n*.322+.16
  f.box(x,y+top/2-.54,z,w,top+1.08,.635,wall)
  f.box(x,y+top-.23,z,w+.11,.095,.73,wall)
  f.box(x,y+top-.046,z,w+.17,.132,.81,wall)
  for(let j=0;j<n;j++){
    const u=x+.322*(j-(n-1)/2)
    f.cyl(u,y+top+.22,z,.098,.132,.46,'#9a634c',8)
    f.cyl(u,y+top+.455,z,.123,.123,.085,'#ad7860',8)
    f.cyl(u,y+top+.5,z,.08,.08,.01,'#413730',8)
  }
  f.flue(x,y+top+.49,z)
}

// Gabled timber cheeks scribed to the parent roof. The five-sided mask
// runs to the same two valleys as the slates. No slope through the glass.
export function attic(stations,opening=1.32,lift=1.25){
  return (s,{width,depth,eaves,rise,colour})=>{
    const pitch=2*rise/depth,a=opening/2,z=-.32,y=eaves-z*pitch
    const top=y+lift,h=opening*.31,foot=z-lift/pitch,apex=foot-h/pitch
    const openings=[],faces=[],draw=mouldings(s,900),paint=new Color('#c8bca5')
    for(const station of stations){
      const x=station-width/2
      openings.push({plan:[[x-a,z],[x+a,z],[x+a,foot],[x,apex],[x-a,foot]],upstand:.054})
      draw(paint,[x-a,top,z],[x+a,top,z],[x,top+h,z])
      for(const k of sides){
        const u=x+k*a
        draw(paint,[u,y,z],[u,top,z],[u,top,foot])
        faces.push([[u,top,z+.12],[u,top,foot],[x,top+h,apex],[x,top+h,z+.12]])
        s.beam(u,top,z+.13,x,top+h,z+.13,.087,trim)
      }
      s.box(x,y+lift/2,z-.074,opening,lift,.14,grey)
      s.box(x,y+lift/2,z+.008,opening-.15,lift-.13,.06,{window:{kind:'casement',
        lights:2,rows:3,bars:0,depth:.01,rise:0,wall:grey,trim:chalk,sill:dress,glass:material('glass','#354043')}})
      s.box(x,top-.02,z+.09,opening+.12,.089,.17,trim)
    }
    roofPlanes(s,{wings:[{width:width+.12,depth,z:-depth/2,y:eaves,rise}],colour,openings,thickness:.09})
    roofPlanes(s,{faces,colour,thickness:.065})
  }
}

// Closed field and side gates. The braces run back to the heel posts.
export function gate(line,h=1.19){
  const f=run(...line),a=f.w/2
  for(const k of sides){
    f.box(k*a,h/2-.19,0,.2,h+.62,.2,'#66513b')
    f.box(k*a,h+.13,0,.185,.095,.185,'#94816a',0,0,.16)
    f.beam(k*a,.19,0,0,h-.13,0,.078,'#917857')
  }
  for(let i=0;i<5;i++)f.box(0,.19+(h-.24)*i/4,.066,f.w,.089,.056,'#a48c68')
  f.box(0,h/2+.064,0,.129,h-.08,.09,'#846e50')
  f.obstacle(0,0,f.w,.22)
}
export function rails(line,h=1.03){
  const f=run(...line),n=Math.ceil(f.w/.152)
  f.box(0,-.24,0,f.w,.82,.28,grey)
  f.obstacle(0,0,f.w,.28)
  for(const y of [.24,h-.067])f.box(0,y,0,f.w,.042,.053,iron)
  for(let j=0;j<=n;j++){
    const x=f.w*(j/n-.5)
    retain(f,'forecourt').box(x,h/2+.07,0,.024,h-.095,.024,iron)
    if(j%12===0||j===n){
      f.box(x,h/2,0,.07,h+.23,.07,iron)
      f.ball(x,h+.134,0,.11,.11,.11,iron)
    }
  }
}

function keyedHead(f,x,y,w){
  const draw=mouldings(f),c=new Color('#decdac'),r=w/2+.018
  const arc=archPath(x,y,r,.18,false)
  for(let i=1;i<arc.length;i++)draw(c,[arc[i-1][0],y,.012],[arc[i][0],y,.012],[...arc[i],.012],[...arc[i-1],.012])
  section([[x-r,y-1.72],...arc,[x+r,y-1.72]],
    [[.01,-.02],[.01,.072],[.07,.086],[.089,.143],[.13,.143],[.15,-.014]],(...p)=>draw(c,...p))
  f.box(x,y+.24,.092,.237,.363,.195,dress)
}

// Aston History Group (AHG), Aston House North Street c1905 and North
// Street Aston House and Chapel. NHLE 1052473. The ashlar stacks carry
// no crown of red pots. Only the front is red brick, even at the gable.
function astonHouse(){
  const {front:f,rear}=range('north/aston-house',[-16934,3420.2,-16934.35,3408.1],5.86,6.28,2.94,red,flags,{
    ends:sides,gableWall:rubble,roof:attic([3.08,6.05,9.02],1.44,1.34),
    source:'AHG Aston House c1905, NHLE 1052473, EA 1m DSM 9 m ridge',inferred:'Rear service openings, rail spacing and paint'})
  const a=f.w/2
  for(let j=-2;j<=2;j++){
    const x=j*2.38
    for(const i of [0,1]){
      if(!j&&!i)continue
      const y=1.64+i*2.92
      light(f,(i?'chamber-':'parlour-')+(j+2),x,y,1.04,1.72,1,'sash',2)
      keyedHead(f,x,y+.86,1.04)
    }
  }
  const y=entry(f,'hall',0,1.13,2.27,'#514332','panelled')
  const draw=mouldings(f),c=new Color('#e0d2b4')
  for(const k of sides){
    for(let i=0;i<16;i++){
      const w=i%2?.53:.38
      f.box(k*(a-w/2+.035),.196+i*.393,.018,w,.376,.153,dress)
    }
    f.box(k*.682,y/2,.064,.18,y,.23,dress)
    f.box(k*.69,y-.038,.18,.2,.32,.36,dress)
    f.beam(k*a,6.37,0,k*a,9.31,-2.93,.17,trim)
    f.beam(k*a,6.37,-5.86,k*a,9.31,-2.93,.17,trim)
    const x=k*(a-.45)
    f.box(x,9.31,-2.93,.78,2.85,1.12,dress)
    f.box(x,10.72,-2.93,.91,.19,1.25,dress)
    f.box(x,10.52,-2.93,.84,.1,1.18,dress)
  }
  const head=archPath(0,y+.21,.94,.45,false)
  section(head,[[0,0],[0,.43],[.07,.438],[.092,.48],[.153,.48],[.153,0]],(...p)=>draw(c,...p))
  for(let j=1;j<head.length;j++)draw(c,[0,y+.21,.18],[...head[j-1],.18],[...head[j],.18])
  f.box(0,y+.166,.194,2.02,.154,.51,dress)
  for(const [level,h,d,wall] of [[.24,.45,.12,rubble],[3,.173,.155,dress],[5.97,.18,.21,dress],
    [6.13,.115,.39,dress],[6.28,.16,.49,dress],[6.67,.6,.235,red],[7,.106,.35,dress]])
    f.course({y:level,height:h,depth:d,z:.014,material:wall})
  for(const x of [0,2.38,4.76])light(rear,'rear-'+x,-x,4.52,1.01,1.48,2,'sash',4)
  for(const k of sides)rails([-16931,3414.15+k*.86,-16931,3414.15+k*6.06],1.15)
  path([[-16929,3414.15],[-16934.5,3414.15]],1.55)
  boundary([[-16931,3408.1],[-16948,3408.5]],1.39)
}

// AHG Aston Chapel, North Street. Two Y heads on the road, another
// pair in the exposed gable. The arch over the central leaf is blind.
function chapel(){
  const {front:f,ends}=range('north/baptist',[-16930.6,3403.45,-16930.9,3394.55],6.28,5.13,2.11,grey,slate,{
    ends:[-1],source:'AHG Aston Chapel North Street, POX0007644, EA DSM',inferred:'Paint, rear vestry and tablet detail'})
  for(const [g,x] of [[f,2.77],[ends[-1],1.38]]){
    for(const k of sides)g.opening({id:'chapel-'+k,x:k*x,y:2.99,width:1.22,height:3.01,kind:'tracery',
      pattern:'y',rise:.75,lights:2,bars:2,rows:3,trim:chalk})
  }
  const head=entry(f,'meeting',0,1.35,2.36,'#504637','boarded',{paired:true})
  const arc=archPath(0,head,.735,.94,true),draw=mouldings(f),c=new Color('#b9ac94')
  section([[-.735,0],...arc,[.735,0]],[[0,-.01],[0,.05],[.11,.107],[.18,.107],[.18,-.01]],(...p)=>draw(c,...p))
  for(let j=1;j<arc.length;j++)draw(new Color('#504637'),[0,head,.071],[...arc[j-1],.071],[...arc[j],.071])
  f.box(0,4.15,.043,1.02,.64,.141,dress)
  f.box(-1.64,1.47,.078,.78,.91,.106,'#42392e')
  boundary([[-16930.8,3394.55],[-16930,3376],[-16927,3355]],1.05)
  gate([-16930.6,3403.45,-16930.9,3406.15],1.52)
}

export function northLane(s){
  chapel()
  astonHouse()
  chapelRow(s)
  northFolds(s)
  duckend(s)
  backLane()
}

// In the North Street view the reed lifts just enough to admit a
// small square light. Each brow dies away before the ridge. Carry the
// return underneath the eaves without a separate triangular dormer.
function reed(stations,wall){
  return (s,{width,depth,eaves:h,rise:r})=>{
    const a=width/2+.15,b=depth/2,c=new Color(straw),cut=new Color('#77644c')
    const fill=mouldings(s,1600)
    for(const k of sides){
      const points=[[-a,0]]
      if(k>0)for(const u of stations){
        const x=u-width/2
        for(const v of [-1.19,-.86,-.54,-.37,0,.37,.54,.86,1.19])
          points.push([x+v,.97*Math.min(1,Math.max(0,(1.19-Math.abs(v))/.82))])
        s.box(x,h+.336,0,1.056,.872,.187,wall)
        s.box(x,h+.328,.098,.82,.686,.06,{window:{kind:'casement',lights:2,rows:2,
          depth:.01,rise:0,bars:0,trim:chalk,sill:dark,wall,glass:material('glass','#344045')}})
      }
      points.push([a,0])
      const rows=points.map(([x,t])=>[[x,h-.35+t,-b+k*(b-.12)],[x,h-.36+t,-b+k*(b+.31)],
        [x,h-.18+t,-b+k*(b+.46)],[x,h+.039+t,-b+k*(b+.39)],
        [x,h+.29*r+t*.54,-b+k*.8*b],[x,h+r+.21,-b+k*.2],[x,h+r+.27,-b]])
      loft(s,cut,rows.map(row=>row.slice(0,3)),{closed:false,range:1600})
      loft(s,c,rows.map(row=>row.slice(2)),{closed:false,range:1600})
      for(const row of [rows[0],rows.at(-1)])for(let i=1;i<row.length;i++)
        fill(c,[row[0][0],h,-b],row[i-1],row[i])
      for(let i=1;i<points.length;i++){
        const [x,y]=points[i-1],[X,Y]=points[i]
        if(y+Y>0)fill(new Color(wall.tint),[x,h,-.01],[X,h,-.01],[X,h+Y,-.01],[x,h+y,-.01])
      }
    }
    s.cyl(0,h+r+.19,-b,.204,.204,width+.24,'#8c7556',9,Math.PI/2)
  }
}

// Ground lights, doors, chambers and flues are set out separately. A
// missing first-floor light, particularly over a stair, matters here.
export function home(id,line,d,h,r,ground,doors,upper,flues,options={}){
  const {wall=rubble,cover=flags,windows='casement',paint='#3f483a',rearLights=[],rearDoor,
    left,right,attics,source,roomHeight=1.28}=options
  const ends=[...(left?[-1]:[]),...(right?[1]:[])]
  const group=range(id,line,d,h,r,wall,cover,{ends:attics||cover===straw?sides:ends.length?ends:undefined,
    roof:cover===straw?reed(attics??[],wall):attics?attic(attics,1.23,1.15):undefined,source})
  // Only carry the dressed stones round a known open return. The
  // long terrace walls and blind party ends continue in their own bond.
  if(ends.length)rubbleCorners({...group,ends:{[-1]:left&&group.ends[-1],1:right&&group.ends[1]}},wall,h)
  const {front:f,rear:g}=group,a=f.w/2,sash=windows==='sash'
  function windowsAt(frame,row,name,y,up=false,back=false){
    for(const [i,bay] of row.entries()){
      const [x,n=sash?3:up?2:3,w=sash?1.04:n*.414,H=sash?roomHeight:up?.93:1.09]=Array.isArray(bay)?bay:[bay]
      const u=(back?-1:1)*(x-a)
      light(frame,name+i,u,y,w,H,n,windows,sash?4:3)
      if(!sash)frame.box(u,y+H/2+.084,.017,w+.32,.14,.1,wall===lime?dark:dress)
    }
  }
  windowsAt(f,ground,'room-',sash?1.46:1.32)
  windowsAt(f,upper,'loft-',h-(sash?1.075:.89),true)
  for(const [i,station] of doors.entries()){
    const x=station-a,head=entry(f,'entry-'+i,x,.935,sash?2.08:1.92,paint,sash?'panelled':'boarded')
    f.box(x,head+.139,.037,1.38,.157,.146,sash?dress:dark)
    path([f.survey(x,.06),f.survey(x,1.87)],1.18)
  }
  if(rearDoor!=null)entry(g,'yard',a-rearDoor,.91,1.87,'#5e5140')
  windowsAt(g,rearLights,'back-',1.34,false,true)
  if(h>4.25)windowsAt(g,rearLights,'back-upper-',h-1.03,true,true)
  for(const [j,row] of [[-1,left],[1,right]])if(row)
    for(const [i,[x,y,w=.82,H=.94,n=2]] of row.entries())light(group.ends[j],'return-'+i,x,y,w,H,n)
  for(const station of flues){
    const [x,n=2]=Array.isArray(station)?station:[station]
    chimney(f,x-a,h+r,-d/2,n)
  }
  return group
}

// Doors face the fold. The high narrow slits and a loft hatch are kept
// distinct from domestic glazing. The drier paved strip stops at the jambs.
export function farm(id,line,d,h,r,bays,{wall=grey,cover=flags,vents=[],loft,back,source}={}){
  const {front:f,rear:g,ends}=range(id,line,d,h,r,wall,cover,{ends:loft?[loft]:undefined,source})
  function cart(frame,x,w,i){
    const H=Math.min(3.51,h-.56,w>1.6?w*1.17:1.91),sill=gradedSill(frame,x,w,.049)
    entry(frame,'gate-'+i,x,w,H,'#66503b','boarded',{sill,trim:'#48382d',z:-.088})
    frame.box(x,H+.165,.006,w+.42,.21,.22,'#594330')
    if(w>1.6)for(const k of sides){
      for(const y of [.28,H-.29])frame.box(x+k*w*.353,y,-.031,w*.28,.055,.037,iron)
      frame.beam(x+k*(w/2-.1),.27,-.039,x+k*.116,H-.23,-.039,.069,'#927453')
    }
    path([frame.survey(x,.15),frame.survey(x,1.47)],w+.31)
  }
  for(const [i,[u,w]] of bays.entries())cart(f,u-f.w/2,w,i)
  if(back)cart(g,g.w/2-back[0],back[1],0)
  for(const x of vents){
    const u=x-f.w/2
    for(const [frame,v] of [[f,u],[g,-u]]){
      frame.aperture({x:v,width:.145,base:h-.98,top:h-.36,part:'vent'})
      frame.box(v,h-.67,-.136,.146,.62,.036,'#302f26')
    }
  }
  if(loft)ends[loft].door({id:'hay',x:0,sill:h-.64,width:1.11,height:1.37,kind:'boarded',paint:'#5e4532',trim:'#493523'})
}

// An open cart lodge. Only the rear wall, posts and cheeks obstruct the yard.
export function lodge(id,line,d,h,r){
  const f=run(...line),w=f.w,n=Math.ceil(w/3.78)
  const model=building(f,{id:'aston/'+id,period:'1905',source:plate,inferred:'Post spacing and truss section',
    depth:d,width:w,eaves:h,wall:grey,roof:{rise:r,cover:flags}})
  model.elevation('front',f)
  f.box(0,h/2-.53,-d+.19,w,h+1.06,.38,grey)
  f.block(0,-d+.19,w,.38)
  for(const k of sides){
    const x=k*(w/2-.17)
    f.box(x,h/2-.53,-d/2,.34,h+1.06,d,grey)
    f.block(x,-d/2,.34,d)
  }
  pitch(f,0,h,-d/2,w,d,r,flags,grey)
  f.box(0,h-.12,-.14,w,.23,.24,'#54422f')
  for(let i=1;i<n;i++){
    const x=w*(i/n-.5)
    f.box(x,h/2,-.14,.185,h,.185,'#695039')
    f.box(x,-.16,-.14,.32,.9,.32,dress)
    f.obstacle(x,-.14,.32,.32)
    f.box(x,h-.15,-d/2,.161,.173,d,'#695039')
    for(const k of sides)f.beam(x,h-.84,-.14,x+.74*k,h-.18,-.14,.122,'#695039')
  }
  path([f.survey(-w/2,-d/2),f.survey(w/2,-d/2)],d+.28)
}

// North Street looking north (AHG). Thatch runs down over the upper
// casements, then gives way to the tall brick front behind the railings.
// The small building across the road has a single light in the end wall.
function chapelRow(s){
  home('north/kitchen',[-16949,3413.6,-16940.47,3414.07],5.7,5.19,2.51,
    [1.5,7.25],[4.3],[1.67,6.58],[.56],{left:[[0,4.12]],rearLights:[2.21,5.54]})
  farm('north/vestry',[-16951.6,3400.6,-16937.1,3400.1],4.6,3.08,1.87,[[11.18,1.01]],{vents:[1.6,5.9,8]})
  home('north/thatched',[-16929.85,3439,-16930.81,3424.5],6.65,3.48,3.53,
    [1.74,5.77,10.34,[13.2,2]],[3.82,8.24],[],[.54,7.13,13.88],
    {cover:straw,wall:lime,attics:[2.47,6.21,10.22,12.93],left:[[0,3.85,.8,.86],[-1,1.28]],
      rearLights:[3,7.31,12.66],rearDoor:9.96,source:'AHG North Street Aston House and Chapel, OS 25-inch'})
  farm('north/gable',[-16929.73,3443,-16929.92,3439.18],4.45,2.38,1.88,[[1.86,1.21]],{wall:rubble})
  farm('north/byre',[-16942,3424.35,-16931.4,3423.8],3.42,2.23,1.52,[[2.1,1.49],[7.48,1.91]])
  gate([-16931,3420.3,-16931,3423.71],1.96)
  home('north/east-end',[-16902.62,3396.4,-16916.7,3400.7],4.54,3.58,2.16,
    [1.72,5.02,9.48],[7.28,12.36],[],[.49,8.57],{wall:lime,right:[[0,1.55,.69,.58]],
      rearLights:[2,5.84,11.2]})
  boundary([[-16918,3442],[-16921,3425],[-16920.4,3400]],.94)
  boundary([[-16919.9,3396],[-16919.5,3389],[-16917,3360]],.94)
  boundary([[-16921,3406],[-16897,3399.1],[-16859,3384.2]],1.09)
  path([[-16926,3398],[-16918,3398],[-16902,3393.5],[-16871,3387]],1.8)
  for(const p of [[-16975,3354,8],[-16966,3376,7],[-16971,3390,6],[-16984,3380,7],[-16955,3368,11],
    [-16914,3429,8],[-16945,3382,7],[-16941,3406,6]])tree(s,...p)
}

// The two ranges of 104 stand at different angles, behind the narrow
// house under the hedge. The lean buildings close the *back* of the yard.
function northFolds(s){
  const h=id=>'north/'+id
  home(h('104'),[-16928,3284,-16928.05,3272.6],6.01,3.56,3.34,
    [[1.69,4],6.22,9.4],[4.12],[],[.6,8.1],{attics:[2.23,6.31],cover:straw,
      left:[[0,3.72,.91,.88]],rearLights:[1.77,8.33],rearDoor:4.93,source:'AHG North Street Aston, position inferred from OS 104'})
  gate([-16919.23,3289,-16919.07,3285.3])
  boundary([[-16919,3285],[-16920.9,3257],[-16955,3257]],.82)
  farm(h('104-south'),[-16951.9,3287.65,-16977.3,3294.6],5.92,3.83,2.68,[[3,1.3],[12.9,3.24],[22.2,2]],
    {back:[12.9,2.9],loft:1,vents:[6.2,17.56]})
  farm(h('104-west'),[-16972.2,3292.9,-16975.06,3283.79],5.12,2.67,2.31,[[2.15,1.52],[6.64,2.44]])
  lodge(h('104-north'),[-16980,3283.85,-16959,3277.22],4.5,2.62,1.98)
  home(h('104-cottage'),[-16946.8,3312,-16949.16,3299.32],5.24,4.36,2.42,
    [1.45,6.57,10],[4.43],[1.41,6.78,10.42],[.58,12.06],{rearLights:[2,5.8]})
  path([[-16915,3291],[-16940,3291],[-16955,3283],[-16970,3289]],3.46)
  path([[-16941,3291],[-16944,3308]],2.31)
  home(h('108'),[-16912.4,3330.3,-16916.1,3356.9],5.42,4.53,2.45,
    [1.58,5.3,10.65,[15.46,2],20.93,24.9],[3.46,8.01,17.92,23.15],[1.78,5.43,10.26,15.53,20.43,24.8],
    [.59,[6.88,3],[19.97,3],25.88],{wall:rubble,rearLights:[2.56,9.7,16.2,23.1],rearDoor:12.13})
  farm(h('108-barn'),[-16910.9,3321.7,-16893.35,3326],4.21,3.21,2.11,[[4.68,2.13],[12.76,2.85]],{vents:[8,15.8]})
  farm(h('108-return'),[-16894.84,3343,-16894.97,3354],5.42,2.37,1.72,[[4.88,3.1]],{cover:slate})
  farm(h('allotments'),[-16859,3365,-16841,3358.25],4.25,2.36,1.76,[[2,1.63],[9,1.35],[15.56,1.23]])
  path([[-16915,3327],[-16888,3331],[-16867,3327]],2.42)
  boundary([[-16915.83,3356.89],[-16894.3,3354.8]],1.24)
  belt(s,[[-16942,3342],[-16973,3341]],8)
}

function duckend(s){
  const h=id=>'duckend/'+id
  // OS 83 and 107. POX0007644 calls this Duckend Farm. The public
  // footpath is threaded between the granary and the west barn.
  home(h('farm'),[-16843.52,3097.84,-16848.6,3085.1],6.12,5.12,2.93,
    [2.26,5.02,11.24],[7.87],[2.28,5.1,8,11.25],[.74,12.94],
    {windows:'sash',rearLights:[1.74,6.13,11.23],rearDoor:8.4,left:[[.11,4.06]]})
  home(h('service'),[-16865,3097.04,-16854.8,3091.98],4.86,4.07,2,
    [2,7.82],[5.78],[2,7.6],[1.36],{wall:grey,rearLights:[2.11]})
  farm(h('cart-barn'),[-16879.71,3121.51,-16855.54,3109.48],6.57,4.48,3.04,
    [[2.56,1.38],[12.9,3.96],[23.21,1.19]],{back:[12.9,3.89],vents:[5.39,7.74,18.5,20.9],loft:-1})
  lodge(h('lodge'),[-16865.9,3124.33,-16884.63,3133.28],7,2.69,2.23)
  farm(h('granary'),[-16852,3118.69,-16845.44,3131.53],6.25,3.84,2.63,[[2.26,1.23],[9.31,2.44]],{loft:1,wall:red})
  farm(h('east'),[-16826.1,3099.04,-16826.37,3090.12],7.17,3.54,2.92,[[4.12,2.93]],{vents:[1.16,7.87]})
  path([[-16879,3054],[-16859,3080],[-16849,3081],[-16842,3094],[-16841,3109],[-16831,3139]],3.02)
  path([[-16907,3110],[-16893,3124],[-16878,3128],[-16857,3115],[-16839,3157],
    [-16819,3227],[-16829,3286],[-16824,3330],[-16818,3406],[-16815.2,3429.5],[-16795.3,3468.6],[-16792.9,3472]],1.54)
  parcel([[-16887,3125],[-16862,3112],[-16846,3118],[-16840,3137],[-16882,3141]],{colour:'#ac986d',height:0})
  belt(s,[[-16884,3084],[-16870,3068]],7)
  home(h('85'),[-16973.18,3057.8,-16931.14,3044.65],6.28,4.23,2.86,
    [2,7.36,11.93,17.78,21.48,[25.4,2],31.94,36.86,42.03],
    [4.59,14.29,23.45,29.22,39.67],[2.15,7.38,12,17.64,22.63,26,31.9,36.7,42.12],
    [.71,9.05,20.01,28.25,35.52,43.39],{wall:grey,rearLights:[3.44,14.77,22.5,32.67,39.17]})
  farm(h('85-court'),[-16948,3063.2,-16936.79,3060.29],5.96,2.55,1.98,[[3.4,1.8],[8.55,2.09]])
  farm(h('85-shed'),[-16965,3070,-16955,3067.87],4.25,2.45,1.78,[[3.4,1.64],[7.63,1.99]])
  home(h('84'),[-16940.56,3085,-16957,3088.6],5.37,3.73,2.86,
    [1.77,6.16,10.28,14.9],[4.02,12.76],[],[.64,8.11,16.07],{wall:lime,cover:straw,attics:[2,6.1,10.52,14.72]})
  farm(h('84-end'),[-16918.3,3093.76,-16918.2,3088.21],9.89,2.66,1.64,[[2.82,2.38]],{loft:1})
  path([[-16922,3144],[-16929,3104],[-16943,3096]],2.16)
  boundary([[-16913,3054],[-16929,3056],[-16961,3069],[-16973,3073]],.87)
}

function backLane(){
  home('back/90',[-17034.53,3107.1,-17020.37,3107.2],4.86,4.4,2.15,
    [1.73,5.26,11.38],[3.61,8.72],[1.71,5.18,11.54],[.65,8.2],{wall:lime,right:[[0,4,.75,.9]]})
  farm('back/90-fold',[-17036,3115.08,-17050.59,3111.93],4.1,2.66,1.89,[[5.81,2.07],[11.7,1.31]])
  home('back/93',[-17147,3197.24,-17126.6,3226.49],5.01,4.26,2.22,
    [1.66,5.45,11.61,15.6,20.16,23.82,29.72,33.75],[3.62,13.6,21.9,31.48],
    [1.82,5.7,11.61,15.66,20.52,24.39,29.56,33.85],[.52,[8.12,4],[17.65,3],[26.88,4],34.92],
    {wall:red,cover:slate,rearLights:[3.45,13.41,21.93,31.73]})
  home('back/94',[-17104.42,3235,-17116.87,3247.14],5.29,4.67,2.27,[2.3,6.18,11.12,15.4],
    [4.23,13.08],[2.3,6.1,11.08,15.4],[.63,9.77,16.72],{cover:slate,rearLights:[1.78,13.37]})
  farm('back/94-return',[-17113.14,3251.16,-17104.14,3260.46],4.49,2.56,1.8,[[2,1.51],[8,2.12]])
  home('back/96',[-17162,3326,-17162.65,3313.7],5.9,3.35,3.26,[2.24,6.68,10.8],[4.5],[],[.57,9.67],
    {cover:straw,attics:[2.1,6.5,10.38],left:[[0,3.58]]})
  farm('back/95',[-17172,3277,-17162,3278.42],5.55,2.39,1.93,[[4.75,3.02]])
  path([[-17114,3231],[-17129,3232],[-17148,3205]],2.32)
  boundary([[-17159,3305],[-17158.54,3333],[-17147.3,3371],[-17136,3394]],1.17)
}
