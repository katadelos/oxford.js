import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {Color} from 'three'
import {building} from '../../architecture/building.js'
import {mouldings} from '../../architecture/nearby.js'
import {material} from '../../architecture/materials.js'
import {gableFace} from '../../architecture/gable.js'
import {returnWall} from '../../architecture/stoneRange.js'
import {rubbleCorners} from '../../architecture/masonry/rubble.js'
import {roofPlanes,roofFootprint} from '../../architecture/roofs/roofPlanes.js'
import {dormer} from '../../architecture/roofs/assembly.js'
import {plateGlass} from '../../architecture/plateGlass.js'
import {caseLining} from '../../architecture/shopJoinery.js'
import {shopBlind} from '../../architecture/shopBlind.js'
import {goods} from '../../architecture/shopStock.js'
import {portals} from '../../architecture/portal.js'
import {jointedPassage} from '../../architecture/masonry/jointedPassage.js'
import {facingDepth} from '../../core/facade.js'
import {placed,retain} from '../../core/placement.js'
import {run,face,gradedSill,groundLevel,pediment,pi,sides,oak,iron,trim,cream} from '../../architecture/range.js'
import {ashlar,rubble,honey,ochre,wash,green,stoneRoof,darkRoof} from './burfordStone.js'

const dress=material('ashlar',trim),stone=material('rubble',rubble)
const lime=material('render',wash),brick=material('brick','#955c45')
const fabric=new Map([[wash,lime],[rubble,stone],[honey,material('rubble',honey)],
  [ashlar,material('ashlar',ashlar)],[ochre,material('weatheredAshlar',ochre)]])

export function caseBlind(f,x,width,head=[2.91,.671],rail=[2.456,1.747],pivot=[1.99,.584]){
  // The iron cheeks carry the roller and the arm pins back to the piers.
  for(const k of sides)for(const [y,z] of [head,pivot])
    f.box(x+k*(width/2-.094),y,z/2-.017,.067,.085,z+.046,iron)
  shopBlind(f,{id:'canvas',x,width,head,rail,pivot})
}

// Each station is a distance from the left arris in metres, looking in.
// The sill belongs to the opening, not to the centre of the house.
export function entry(f,id,x,w,paint,kind='panelled',height=2.05,fan=0,rise=.11){
  const sill=gradedSill(f,x,w+.16,rise,.2)
  const low=Math.min(...sides.map(k=>groundLevel(f,x+k*(w/2+.09),.35)))
  const n=Math.max(1,Math.ceil((sill-low)/.185))
  for(let j=0;j<n;j++){
    const top=sill-j*.15
    f.box(x,top-.19,.14+j*.29,w+.2+.055*j,.38,.342,dress)
    f.box(x,top-.029,.291+j*.29,w+.235+.055*j,.057,.086,trim)
  }
  f.door({id,x,width:w,sill,height,paint,kind,paired:w>1.31,fanHeight:fan,fanlight:fan?'radial':undefined})
  return sill+height+fan
}

export function light(f,id,x,y,w,h,kind='s',paint=cream){
  const mullion=kind==='m'||kind==='M',casement=kind==='c'
  const n=kind==='M'?4:kind==='m'?w<1.54?2:3:casement?2:w<.89?2:3
  f.opening({id,x,y,width:w,height:h,kind:mullion?'square':casement?'casement':'sash',
    lights:n,rows:h<1.38?3:4,bars:mullion&&h>1.25?1:0,trim:mullion?dress:material('paint',paint)})
  if(mullion){
    const top=y+h/2+.127
    f.box(x,top,.06,w+.357,.099,.224,dress)
    for(const k of sides)f.box(x+k*(w/2+.124),top-.085,.06,.101,.126,.223,dress)
  }else if(casement)f.box(x,y+h/2+.09,.019,w+.25,.163,.141,oak)
}

function casework(f,id,x,w,tint,trade,turn,head){
  const base=head-2.88,d=placed(f,x,-.085,0,base)
  const {centre,span}=plateGlass(d,0,w,{tint,return:turn},true,true)
  const n=Math.max(2,Math.round(span/(turn==='square'?.59:.88)))
  f.part(id,{kind:'shop',x,y:head-1.39,width:w,height:2.78,z:.52})
  f.aperture({x,width:w-.14,base:base+.66,top:head-.08})
  d.box(0,1.734,.05,w-.08,2.316,.059,{inset:'#352c26'})
  d.box(centre,.037,.328,span,1.116,.595,tint)
  d.obstacle(centre,.32,span,.568)
  for(let j=0;j<=n;j++){
    const u=centre+span*(j/n-.5)
    d.box(u,1.723,.608,j===0||j===n?.093:.048,2.39,.089,tint)
    if(j<n)d.box(u+span/n/2,.285,.635,span/n-.119,.373,.032,oak)
  }
  for(const [y,h,z] of [[.574,.137,.65],[2.397,.072,.643],[2.833,.105,.66]])
    d.box(centre,y,z,span+.067,h,.121,tint)
  d.box(0,2.972,.337,w,.222,.72,tint)
  d.box(0,3.104,.332,w+.075,.087,.802,trim)
  for(const k of sides){
    d.box(k*(w/2-.047),1.161,.092,.128,3.492,.201,tint)
    d.box(k*(w/2-.047),2.74,.144,.177,.143,.31,trim)
  }
  if(trade){
    const count=Math.max(1,Math.floor((span-.14)/.53))
    d.box(centre,.648,.34,span,.065,.514,oak)
    for(let j=0;j<count;j++)goods(d,centre+(j-(count-1)/2)*.53,.68,j,0,{trade})
    if(trade==='paper'||trade==='drugs'||trade==='pub'||trade==='cloth'){
      const n=Math.floor((span-.14)/.715)
      d.box(centre,1.174,.289,span,.061,.484,oak)
      for(let j=0;j<n;j++)goods(d,centre+(j-(n-1)/2)*.715,1.204,j,1,{trade})
    }
  }else caseLining(d,centre,span,n,true,true,'oak')
}

function bay(f,id,x,y,w,h,upper,paint,rect){
  const projection=rect?.45:upper?.531:.634
  f.bay({id,x,y,height:h,width:w,projection,frontWidth:rect?w:w*.686,lights:w<2.25?1:2,
    rows:4,columns:2,returnColumns:1,base:upper?y-h/2-.221:-.83,brackets:upper,
    surround:paint,trim:cream,courses:[y+h/2+.122]})
  if(!upper)f.obstacle(x,projection/2,w*.87,projection)
}

// Short front hip, with both cheeks cut off by the long roof.
function hipDormer(f,model,id,x,z,y,pitch,w,cover){
  const g=face(f,x,z),a=w/2,top=y+1.234,rise=.664,run=(top-y)/pitch,end=run+rise/pitch
  const cheek=mouldings(g,1600),colour=new Color(honey)
  const endFace=model.elevation('hip-'+id,g,{width:w,base:y,top,wall:stone,skin:true})
  light(endFace,'casements',0,y+.623,w-.253,.958,'c',oak)
  const peak=[0,top+rise,-.562]
  const faces=[[[-a,top,.118],[a,top,.118],peak]]
  for(const u of [-a,a]){
    cheek(colour,[u,y,0],[u,top,0],[u,top,-run])
    faces.push([[u,top,.118],[u,top,-run],[0,top+rise,-end],peak])
  }
  roofPlanes(g,{faces,colour:cover,thickness:.072})
  return {plan:[[x-a,z],[x+a,z],[x+a,z-run],[x,z-end],[x-a,z-run]],upstand:.072}
}

// Flush street gables meet the main pitch in real valleys. Interrupt
// the eaves at their feet. Dormer cheeks die on the slope.
export function roofscape(f,model,d,h,r,wall,s={}){
  const {jet=0,hip=[0,0],gables=[],attic=[],cover=stoneRoof,stacks=[]}=s
  const front=jet+.135,depth=d+.115+front,z=front-depth/2,half=f.w/2
  const wings=[{width:f.w+.033,depth,z,y:h,rise:r,hip}],openings=[]
  const pitch=2*r/depth
  for(const k of sides){
    if(!hip[k===-1?0:1]&&s.end!==k){
      f.gable(k*(half-.108),h-.074,z,.201,r,depth-.24,wall)
      if(s.verge===k||s.verge===true)for(const j of sides)
        f.beam(k*(half-.093),h+.03,z+j*depth/2,k*(half-.093),h+r+.097,z,.215,dress)
    }
  }
  let edge=-half
  function eaves(a,b){
    if(b-a<.09)return
    f.box((a+b)/2,h-.091,jet+.033,b-a,.151,.197,wall)
    eavesGutter(f,b-a,h-.057,jet+.186,(a+b)/2)
  }
  for(const [i,[station,w,rise,window]] of gables.entries()){
    const x=station-half
    eaves(edge,x-w/2)
    edge=x+w/2
    const len=depth/2+.13
    wings.push({x,z:front+.093-len/2,width:len,depth:w+.11,y:h,rise,yaw:pi/2})
    const plane=face(f,x,jet+.017)
    gableFace(plane,{width:w,base:h-.03,eaves:h,rise,wall})
    const end=model.elevation('gable-'+i,plane,{width:w,base:h-.03,top:h+rise})
    if(window)light(end,'attic',0,h+.82,window,1.09,'c')
    for(const k of sides)f.beam(x+k*w/2,h,jet+.202,x,h+rise+.02,jet+.202,.127,s.barge??trim)
  }
  eaves(edge,half)
  for(const [station,w=1.54,inset=.64] of attic){
    const x=station-half,z=front-inset,y=h+pitch*inset
    openings.push(s.hipDormers?hipDormer(f,model,openings.length,x,z,y,pitch,w,cover):
      dormer(f,{x,z,y,pitch,opening:w,lift:1.14,rise:.61,lights:2,headRise:0}))
  }
  for(const [station,n=2,lift=1.49,shift=0,clay=false] of stacks){
    const x=station-half,w=n*.38+.163,top=h+r+lift,u=z+shift
    const finish=clay?brick:stone,head=retain(f,'stack-head',380)
    openings.push({plan:roofFootprint({x,z:u,width:w,depth:.69}),apron:.08,upstand:.112})
    f.box(x,(top+h)/2,u,w,top-h,.69,finish)
    for(const [drop,out] of [[.321,.07],[.126,.155],[.027,.098]])
      head.box(x,top-drop,u,w+out,.102,.69+out,clay?brick:dress)
    for(let j=0;j<n;j++){
      const a=x+.38*(j-(n-1)/2)
      head.cyl(a,top+.228,u,.092,.133,.473,material('tile','#9e6144'),8)
      head.cyl(a,top+.455,u,.121,.121,.074,material('tile','#935739'),8)
      head.cyl(a,top+.493,u,.08,.08,.003,'#382e27',8)
      f.flue(a,top+.51,u)
    }
  }
  roofPlanes(f,{wings,openings,colour:cover,thickness:.105})
  if(s.pipe!==undefined){
    const x=s.pipe-half
    fallPipe(f,x,h-.057,groundLevel(f,x,jet+.14),jet+.186,jet+.115)
  }
}

function hood(f,y,w,depth){
  const fall=.492*depth
  f.box(0,y-fall*.5,depth*.5,w,.11,Math.hypot(depth,fall),stoneRoof,0,0,Math.atan(.492))
  f.box(0,y-fall-.041,depth,w,.087,.085,iron)
  for(const k of sides){
    const x=k*(w/2-.172)
    f.beam(x,y-fall-.534,.04,x,y-fall+.018,depth-.102,.082,oak)
    f.box(x,y-fall,.416*depth,.104,.123,depth*.927,oak)
  }
}

function openings(f,items,upper,h,s){
  for(const [i,[kind,u,w,v,H]] of items.entries()){
    const x=u-f.w/2,id=(upper?'upper-':'ground-')+i,paint=s.paint??green
    if(kind==='d'||kind==='p'||kind==='l'||kind==='t'){
      const top=entry(f,id,x,w,paint,kind==='l'?'boarded':kind==='t'?'glazed':'panelled',v??2.06,kind==='p'?.33:0,H)
      if(kind==='p')pediment(f,x,top+.128,w+.542,.34)
    }else if(kind==='w'){
      casework(f,id,x,w,paint,s.trade,v??'splay',s.head??2.66)
    }else if(kind==='g'){
      const head=entry(f,id,x,w,oak,'boarded',v??2.64)
      const foot=head-(v??2.64)
      const frame=retain(f,'stable-posts'),timber=material('wood',oak)
      frame.box(x,head+.124,.028,w+.415,.212,.251,timber)
      for(const k of sides){
        const u=x+k*(w/2+.059)
        frame.box(u,(head+foot)/2,-.031,.12,head-foot,.234,timber)
        frame.box(u,foot+.038,-.012,.176,.366,.296,dress)
        frame.box(u,head-.149,-.013,.17,.309,.265,timber)
      }
    }else{
      const y=v??(upper?h-1.24:1.537+groundLevel(f,x)),height=H??(kind==='s'?1.58:1.315)
      if(kind==='b'||kind==='q')bay(f,id,x,y,w,height,upper,s.bayPaint??paint,kind==='q')
      else light(f,id,x,y,w,height,kind,s.sash??cream)
    }
  }
}

// Door types d panelled, t glazed, l ledged, p with hood, g double gates.
// s sash, m/M stone lights, c casement, w display, b canted, q box bay.
// Window station and width are followed by centre height and clear height.
export function house(f,id,d,h,r,tint,ground,upper,s={}){
  const wall=fabric.get(tint),w=f.w,base=Math.min(-1.42,groundLevel(f,-w/2,-d)-.36,groundLevel(f,w/2,-d)-.36)
  const jet=s.jet??0,soffit=s.soffit??2.843
  const cover=s.cover??(tint===rubble?darkRoof:stoneRoof)
  const model=building(f,{id:'burford/'+id,width:w,depth:d,base,period:1913,
    source:s.source??'OS 25-inch SP2512/2511 and EA profiles',inferred:'Undocumented fenestration, paint and yard thresholds',eaves:h,wall,roof:{rise:r,cover}})
  const cut=s.end?facingDepth:0
  f.box(-(s.end??0)*cut/2,(h+base)/2,-d/2,w-cut,h-base,d-2*facingDepth,wall)
  const ends={}
  if(s.end){
    const plane=face(f,s.end*w/2,-d/2,s.end*pi/2)
    const width=d-2*facingDepth
    const rise=s.roof||s.hip?.[s.end<0?0:1]?0:r
    // The front and back take the lower corners. Once over their
    // plates the rake continues the full way out to both roof edges.
    const facing={depth:facingDepth,left:facingDepth,right:facingDepth}
    returnWall(plane,{width:d,base,eaves:h,rise,wall},facing)
    const end=model.elevation('return',plane,{width:d,base,top:h+rise})
    ends[s.end]=end
    end.facing=facing
    s.returnFace?.(end,width)
    if(rise)for(const k of sides)end.beam(k*(d/2+.061),h,.021,0,h+r,.021,.132,dress)
  }
  f.block(0,-d/2,w,d)
  const front=model.elevation('front',f,{base,top:jet?soffit:h,skin:true})
  const rear=model.elevation('rear',face(f,0,-d,pi),{base,skin:true})
  if(!jet)rubbleCorners({front,rear,ends},wall,h)
  let floor=front
  if(jet){
    floor=model.elevation('jetty',face(f,0,jet),{base:soffit,wall:s.render?lime:wall,skin:true})
    f.box(0,(h+soffit)/2,jet/2-facingDepth,w,h-soffit,jet,wall)
    f.box(0,soffit+.076,jet/2,w,.151,jet+.163,oak)
    const n=Math.floor((w-.37)/.432)
    for(let j=0;j<=n;j++)f.box((w-.37)*(j/n-.5),soffit-.076,jet/2,.102,.162,jet+.043,oak)
  }
  openings(front,ground,false,h,s)
  openings(floor,upper,true,h,s)
  if(s.pent)hood(front,s.pent[0],w-.03,s.pent[1])
  if(s.blind)caseBlind(front,s.blind[0]-w/2,s.blind[1])
  if(s.name)front.sign(s.name,0,s.signY??2.769,s.signZ??.649,s.signW??w-.41,.317,s.paint??green,cream)
  if(s.parapet){
    floor.box(0,h+.238,-.077,w,.694,.395,wall)
    for(const [y,t] of [[h-.26,.241],[h+.587,.165]])floor.box(0,y,.05,w+.036,t,.402,dress)
  }
  if(s.rear!==false){
    const x=(s.back??.246)*w-w/2
    entry(rear,'yard',x,.888,oak,'boarded',1.968)
    if(w>4.15)light(rear,'kitchen',-x,groundLevel(rear,-x)+1.421,1.163,1.143,'c')
    if(h>=4.29)for(const [j,u] of (s.loft??[.27,.711]).entries())
      light(rear,'loft-'+j,(u-.5)*w,h-1.105,1.064,1.168,'c')
  }
  if(s.roof)s.roof(f,model,d,h,r,wall)
  else roofscape(f,model,d,h,r,wall,{...s,cover})
  s.detail?.(front,floor,rear,model)
  if(!s.roof&&!jet&&s.rear!==false){
    eavesGutter(rear,w,h-.067,.164)
    const cuts=[...rear.courseStops(base,h)]
    for(const side of sides){
      const x=side*(w/2-.196)
      if(cuts.some(o=>Math.abs(o.x-x)<o.width/2+.171))continue
      fallPipe(rear,x,h-.067,groundLevel(rear,x))
      break
    }
  }
  return {front,floor,rear,model}
}

// Curved coach heads and the much smaller, pointed College entry.
export function alley(f,id,d,h,r,tint,width,spring){
  const wall=fabric.get(tint),w=f.w
  const model=building(f,{id:'burford/'+id,width:w,depth:d,eaves:h,period:1913,
    source:spring===2.365?'NHLE 1224322, POX0117532':spring?'Gretton VIII, POX0005939':'OS SP2512/2511',wall,roof:{rise:r,cover:stoneRoof}})
  let front
  if(spring){
    const a=width/2,top=3.02
    for(const k of sides){
      const x=k*(w/2+a)/2
      f.box(x,h/2-.631,-d/2,w/2-a,h+1.262,d-2*facingDepth,wall)
      f.block(x,-d/2,w/2-a,d)
    }
    f.box(0,(h+top)/2,-d/2,width,h-top,d-2*facingDepth,wall)
    front=model.elevation('front',f,{base:-1.33,skin:true})
    const rear=model.elevation('rear',face(f,0,-d,pi),{base:-1.33,skin:true})
    portals({stone:honey,trim})(front,{id:'arch',width,height:top,spring,depth:d,rear,cut:true})
  }else{
    front=jointedPassage(model,f,{depth:d,wall,eaves:h,width,spring:2.415,rise:.553,
      ring:{band:.234,depth:.438,count:11,rows:6,base:-.53}})[0]
  }
  light(front,'chamber',0,h-1.067,1.121,1.295)
  roofscape(f,model,d,h,r,wall)
  return front
}

export function plots(a,b,A,B,rows){
  const x=z=>-a-(z-b)*(A-a)/(B-b)
  let start=b
  for(const [end,recipe,...args] of rows){
    const f=run(x(start),-start,x(end),-end)
    if(typeof recipe==='function')recipe(f,...args)
    else house(f,recipe,...args)
    start=end
  }
}
