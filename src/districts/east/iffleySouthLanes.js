import {streetRange,projection} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {run,face,gradedSill,groundLevel,brickHead,arch,iron,slate,trim,oak,sides,stack} from '../../architecture/range.js'
import {crossGable} from '../../architecture/gable.js'
import {ironwork} from '../../architecture/railings.js'
import {mouldings} from '../../architecture/nearby.js'
import {placed} from '../../core/placement.js'
import {path,parcel,gravel} from '../../landscape/cover.js'
import {Color} from 'three'

// OS 25-inch SP 527–533 045–052, Iffley and Cowley plates. Plot order,
// gaps and plot depths are read along each street. The OS grid drifts
// across the sheet join near Catherine Street. Keep setbacks relative to
// the surveyed road, including the kink at the foot of Howard Street.
const plan='OS 25-inch Iffley and Cowley, SP527–533 045–052. '
const inferred='Completion dates, party divisions under hatching, ridge levels, joinery before alterations, colours, garden walls, service gates and kitchen wings.'
const red=material('brick','#a95e42'),stock=material('brick','#b7986d'),clay=material('brick','#91543d')
const cream=material('ashlar','#d8c7a2'),blue=material('brick','#594940')
const green=material('paint','#3c5248'),lake=material('paint','#6a3931')
const loam={colour:'#796245',height:0,priority:9}

function axis(a,b,A,B,start=0){
  const length=Math.hypot(A-a,B-b),c=(A-a)/length,s=(B-b)/length
  return (u,v)=>[a+c*(u-start)-s*v,b+s*(u-start)+c*v]
}

function sash(f,id,x,y,width,height,lights=2){
  f.opening({id,x,y,width,height,kind:'sash',lights,rows:2})
}

// Three narrow sash boxes, the two outside boxes set in the splays.
// The roof dies against the wall between the parlour and bedroom lintels.
function parlour(f,id,x,w,wall,eaves,stacked){
  const width=Math.min(stacked?2.96:2.45,w*(stacked?.56:.51))
  const projection=stacked?1.037:.87,frontWidth=width*.524
  const tiers=[{y:stacked?2.035:1.59,height:1.63}]
  if(stacked)tiers.push({y:eaves-1.301,height:1.59})
  const top=stacked?eaves-.235:2.61
  f.bay({id,x,width,frontWidth,projection,lights:1,columns:2,base:-.56,tiers,top,
    plinth:wall.tint,surround:stacked?wall:cream,courses:stacked?[top]:[],
    compose(bay){
      if(stacked)for(const y of [1.098,3.183,top-.191]){
        bay.band(y,cream,[[0,-.114],[.072,-.114],[.102,-.071],[.102,.057],[0,.093]])
      }
    },
    roof:stacked?null:{out:.094,ridge:[[-.44,3.026,0],[.44,3.026,0]],colour:slate,thickness:.07}})
  f.obstacle(x,projection/2,width-.36,projection)
  if(stacked){
    const g=crossGable(f,id+'-gable',{x,width:width+.235,eaves:eaves-.129,
      rise:1.57,depth:3.54,wall,cover:slate,z:projection+.078,coping:trim})
    g.opening({id:'attic',x:0,y:eaves+.284,width:.766,height:.619,kind:'casement',lights:2,rows:2})
    for(const k of sides)g.beam(k*width*.506,eaves-.101,.049,0,eaves+1.467,.049,.086,trim)
  }
}

function entrance(f,id,door,paint,porch){
  const tall=porch==='raised',round=porch==='round',recess=porch==='deep'||tall
  const steps=tall?4:1,sill=gradedSill(f,door,1.12,steps*.148)
  f.door({id,x:door,z:recess?-.346:-.078,width:1.016,height:2.018,sill,paint,
    trim,fanlight:round?'round':'square',fanHeight:round?.561:.364})
  if(round)arch(f,door,sill+2.078,.566,.555,.028,.145,cream)
  else f.box(door,sill+2.47,.032,1.348,.176,.174,cream)
  if(recess)for(const k of sides){
    f.box(door+k*.574,sill+1.196,.053,.142,2.392,.149,cream)
    f.box(door+k*.574,sill+2.285,.078,.217,.182,.222,cream)
  }
  if(porch==='hood'){
    f.box(door,sill+2.608,.312,1.599,.129,.753,slate,0,0,.21)
    for(const k of sides)f.beam(door+k*.621,sill+2.077,.059,door+k*.621,sill+2.516,.531,.079,trim)
  }
  for(let j=0;j<steps;j++){
    const height=(steps-j)*.148
    f.box(door,sill-.095-j*.148-height/2,.102+j*.291,1.207,height+.124,.334,cream)
  }
}

// A yard window on the end wall of the low kitchen. The adjacent
// back door leaves a straight path down the open half of the yard.
function kitchen(model,rear,id,x,w,hand,wall,length){
  const width=Math.min(w*.49,2.43),u=x+hand*(w-width)/2
  const f=face(rear,u,length),eaves=2.564,rise=.526
  const g=projection(model,id,f,{width,depth:length,base:-.84,top:eaves,wall})
  sash(g,'kitchen',0,1.504,1.034,1.057)
  f.block(0,-length/2,width,length)
  f.box(0,eaves+rise/2-.04,-length/2,width+.114,.126,Math.hypot(length,rise)+.217,
    slate,0,0,Math.atan2(rise,length))
  const draw=mouldings(f),tone=new Color(wall.tint)
  for(const x of [-width/2,width/2]){
    draw(tone,[x,eaves-.04,0],[x,eaves-.04,-length],[x,eaves+rise-.04,-length])
  }
  f.box(0,eaves-.102,.105,width+.103,.109,.137,iron)
}

// Break the long party fences into level lengths as the gardens fall.
function fence(f,x,from,to){
  const count=Math.ceil((to-from)/6)
  for(let i=0;i<count;i++){
    const d=(to-from)/count,z=from+(i+.5)*d,h=groundLevel(f,x,z)
    f.box(x,h+.46,z,.092,1.54,d,oak)
    f.box(x,h+1.237,z,.14,.072,d,oak)
  }
  f.obstacle(x,(from+to)/2,.108,to-from)
}
function yard(f,x,w,door,depth,back,first,wing,access){
  const a=-depth,b=-back
  const ground=groundLevel(f,x,b)
  f.box(x,ground+.508,b,w,1.67,.174,clay)
  f.box(x,ground+1.38,b,w,.112,.218,cream)
  f.obstacle(x,b,w,.19)
  if(first){
    const u=x-w/2,near=a-(door>x?wing:0)
    if(access){
      // The gate folds back against the yard side of the fence. The
      // path passes behind the kitchen without crossing the wing.
      const z=a-wing-1.46
      fence(f,u,b,z-.635)
      fence(f,u,z+.635,near)
      const y=groundLevel(f,u,z),leaf=z-1.234
      f.box(u+.087,y+.598,leaf,.069,1.192,1.197,oak)
      for(const h of [.256,1.056])f.box(u+.131,y+h,leaf,.043,.108,1.18,iron)
      f.obstacle(u+.087,leaf,.069,1.197)
      path([f.survey(u-.91,z),f.survey(door,z)],.918,gravel)
    }else fence(f,u,b,near)
  }
  fence(f,x+w/2,b,a-(door<x?wing:0))
  path([f.survey(door,a),f.survey(door,b+1)],.82,gravel)
  if(back-depth>8){
    const k=Math.sign(door-x),u=door-k*.65,v=x-k*(w/2-.37)
    parcel([[u,b+.7],[u,a-5.24],[v,a-5.24],[v,b+.7]].map(([x,z])=>f.survey(x,z)),loam)
  }
}

function garden(f,x,door,w,length,wall,first,rails){
  const h=groundLevel(f,x,length),clear=1.26,pier=.253
  const flag=groundLevel(f,door,0),end=groundLevel(f,door,length)
  f.box(door,(flag+end)/2-.038,length/2,1.095,.152,Math.hypot(length,end-flag),
    '#b7a68c',0,0,Math.atan2(flag-end,length))
  for(const k of sides){
    const post=door+k*(clear+pier)/2,edge=x+k*w/2
    const span=Math.abs(edge-post)-pier/2,u=edge-k*span/2
    f.box(u,h+.127,length,span,.857,.224,wall)
    f.box(u,h+.591,length,span,.096,.274,cream)
    f.obstacle(u,length,span,.228)
    f.box(post,h+.306,length,pier,1.236,pier,wall)
    f.box(post,h+.954,length,pier+.086,.113,pier+.086,cream)
    f.obstacle(post,length,pier,pier)
    if(rails&&span>.5){
      const railing=placed(f,u-span/2,length,0,h+.626)
      ironwork(railing,{width:span,height:.651,rails:[.083,.562],lattice:true})
    }
  }
  for(const edge of first?[x-w/2,x+w/2]:[x+w/2]){
    f.box(edge,h+.117,length/2,.141,.696,length,wall)
    f.box(edge,h+.491,length/2,.192,.079,length,cream)
    f.obstacle(edge,length/2,.146,length)
  }
  const side=Math.sign(door-x)
  ironwork(placed(f,0,0,0,end),{x:door+side*(clear/2+.026),z:length-.12,width:1.124,height:.854,
    rails:[.146,.767],spacing:.174,fold:1})
}

function drain(f,x,h){
  const foot=groundLevel(f,x,.21)
  f.cyl(x,(foot+h)/2,.125,.052,.052,h-foot-.12,iron,6)
  f.beam(x,foot+.214,.125,x,foot+.108,.304,.11,iron)
  for(const y of [foot+.48,h*.51,h-.36])f.box(x,y,.099,.156,.055,.173,iron)
}

// Stations increase towards Cowley on transverse streets. Reverse
// the stations to build the opposite side. Each campaign steps only
// on a party wall, never through the middle of a room or its bay.
function terrace(line,id,start,end,offset,count,wall,source,{
  eaves=5.91,depth=7.82,back=26,front=3.27,wing=3.67,firstHand=1,
  plain=false,arched=false,porch,stacked=false,rails=false,blind=false,gable=-1,
  joined=false,access=false
}={}){
  const side=Math.sign(start-end)
  const from=line(start,side*offset),to=line(end,side*offset)
  const f=run(...from,...to),w=f.w/count,rise=depth*.318
  const frontDepth=porch==='deep'||porch==='raised'?.446:.16
  const {model,front:street,rear,ends}=streetRange({id:'iffley/'+id,period:1911,source:plan+source,inferred,frontDepth,
    gableEnds:access?[-1]:undefined,
    from,to,depth,eaves,wall,back,frontGarden:front,storeys:2,roof:{type:'pitched',rise,cover:material('slate',slate)}},f)
  if(access){
    const end=ends[-1]
    sash(end,'stair',-depth*.249,3.048,.752,1.25,1)
    brickHead(end,-depth*.249,3.673,.752,clay.tint)
    for(const y of [.184,eaves-.292])end.box(0,y,.026,depth,.143,.117,blue)
  }
  for(const p of [street,rear])p.box(0,eaves-.101,.117,f.w,.117,.146,iron)
  street.course({y:.154,height:.39,depth:.12,material:blue})
  if(!arched)street.course({y:stacked?3.183:2.785,height:.166,depth:.104,material:cream})
  else street.course({y:eaves-.373,height:.134,depth:.094,material:wall===stock?clay:stock})
  for(let i=0;i<count;i++){
    const x=(i+.5-count/2)*w,hand=i%2?-firstHand:firstHand,n='house-'+(i+1)
    const door=x+hand*(w/2-.991),light=x-hand*w*.163
    model.part(n,{kind:'house',x,y:eaves/2,width:w,height:eaves,door,window:light})
    entrance(street,n+'-door',door,hand>0?green:lake,porch)
    if(plain){
      sash(street,n+'-parlour',light,1.59,1.231,1.58)
      brickHead(street,light,2.38,1.231,red.tint)
    }else parlour(street,n+'-bay',light,w,wall,eaves,stacked)
    for(const [name,u,width] of [['bedroom',light,1.146],['landing',door,.944]]){
      if(u===light?stacked:blind)continue
      const y=eaves-1.301
      sash(street,n+'-'+name,u,y,width,1.487)
      if(arched)brickHead(street,u,y+.744,width,clay.tint)
      else street.box(u,y+.83,.032,width+.231,.173,.132,cream)
    }
    if(i===gable){
      const top=crossGable(street,n+'-attic',{x,width:w-.16,eaves:eaves-.19,rise:2.261,
        depth:3.87,wall,cover:slate,z:.197,coping:clay})
      sash(top,'garret',0,eaves+.596,1.055,1.129)
    }
    if(i%2===0){
      const shared=i+1<count,station=x+(shared?.5:.227)*w
      stack(f,station,eaves+rise-.244,-depth/2,shared?4:2,clay)
      const pipe=shared?station:x-hand*(w/2-.169)
      drain(street,pipe,eaves)
      drain(rear,-pipe,eaves)
    }
    rear.door({id:n+'-scullery',x:-door,width:.904,height:1.971,
      sill:gradedSill(rear,-door,.96,.092),kind:'boarded',paint:oak})
    sash(rear,n+'-upper',-light,eaves-1.486,1.086,1.384)
    kitchen(model,rear,n+'-wing',-x,w,hand,wall,wing)
    garden(f,x,door,w,front,wall,!i&&!joined,rails)
    yard(f,x,w,door,depth,back,!i&&!joined,wing,access)
  }
}

// Each number counts the houses under one length of ridge. Keep the
// kitchen walls and the divisions at the garden ends on these same axes.
function campaign(line,source){
  return (id,start,end,offset,sections,wall,details={})=>{
    const step=(end-start)/sections.reduce((a,b)=>a+b)
    let u=start
    for(const [i,count] of sections.entries()){
      const v=u+step*count
      terrace(line,id+'-'+(i+1),u,v,offset,count,wall,source,
        {...details,joined:i>0||details.joined,access:!i&&details.access})
      u=v
    }
  }
}

// The old corner postcard shows a shop, two small upper lights and a
// single light on the return. The corner itself is not securely located.
function charlesStreet(){
  const source='POX0027649 (1890–1910) for local lintels and two-over-two sashes. Street View Charles Street, September 2024, red pairs near No. 4 and stock brick near No. 84.'
  const row=campaign(axis(1875,1664,2137,1491),source)
  // The first west-end group is isolated. Open garden on both sides,
  // then the long return towards Catherine Street opposite the Mission.
  row('charles/south-west',74.4,59,8.46,[3],red,{access:true})
  row('charles/south-middle',135.6,90.4,8.67,[4,5],stock,{porch:'round',arched:true,back:28})
  row('charles/south-east',191.6,137.1,8.53,[4,4,3],clay,{back:27.1,porch:'deep',joined:true})
  row('charles/catherine',214.6,191.6,8.53,[5],stock,{eaves:5.98,back:27.1,arched:true})
  row('charles/north-west',43.6,74.2,8.67,[2,4],stock,{back:27.9,arched:true})
  row('charles/north-middle',82.6,115.1,8.44,[3,4],red,{porch:'deep',eaves:6.1,back:24.3})
  row('charles/north-east',138.4,182.8,8.48,[4,5],red,{porch:'deep',back:26.8})
  // Keep the mission church plot free, and cross Catherine before
  // resuming on the short arm in the direction of Golden Road.
  row('charles/golden-north',246,292.4,8.66,[4,6],stock,{eaves:5.94,back:23.8,arched:true})
  row('charles/golden-south',297.8,253,8.5,[5,5],clay,{plain:true,back:26.7})
}

function percyStreet(){
  const source='Street View Percy Street, March 2026, Nos. 9 and 79. Hooded and flush houses beside bay-fronted pairs. Oxford History, Iffley Road, p. 4, junction at Elm Villas.'
  const first=campaign(axis(1832,1596,1949,1518),source)
  const middle=campaign(axis(1949,1518,2022,1472,140.6),source)
  const last=campaign(axis(2022,1472,2108,1413,226.9),source)
  // Facing the little pieces of building on the north, an almost
  // unbroken line of narrower houses. The OS stops Sidney at Percy.
  // Reserve the surveyed link to Charles across the gardens opposite.
  first('percy/north-west',43.1,50.4,8.96,[1],stock,{plain:true,depth:8.66,back:29})
  first('percy/north-pair',87,98,8.64,[2],red,{arched:true,back:23.5})
  first('percy/north-single',109.2,114.9,8.67,[1],red,{porch:'hood',back:18.1})
  first('percy/elm',67.1,37.4,8.6,[3,3],stock,{arched:true,porch:'hood',eaves:5.84,back:26.6,joined:true})
  first('percy/plain',100.3,67.1,8.6,[4,3],red,{plain:true,depth:7.47,back:26.6,joined:true})
  first('percy/south-west',128.3,100.3,8.6,[3,3],clay,{porch:'hood',eaves:6.02,back:26.6,access:true})
  middle('percy/south-middle',163.7,145.3,8.5,[4],stock,{arched:true,back:26.7})
  middle('percy/south-pair',198.3,187.4,8.7,[2],red,{arched:true,back:17.8})
  middle('percy/north-middle',159.6,174.6,8.6,[3],stock,{back:20,porch:'deep'})
  middle('percy/catherine',180.6,215,8.6,[4,3],clay,{back:20,porch:'round'})
  last('percy/church-room',250.6,262.5,8.61,[2],red,{depth:8.56,back:23})
  last('percy/eastern-pair',269,289.4,8.91,[4],clay,{plain:true,back:21})
  last('percy/south-east',309.1,272.4,8.54,[4,4],stock,{porch:'deep',back:27.3})
}

function magdalenRoad(){
  const source='Street View Magdalen Road, April 2026. Industrial rebuilding south of the road. Plain houses there are conjectural. Oxford History, Iffley Road, p. 4, Magdalen Arms.'
  const first=campaign(axis(1767,1496,1892,1401),source)
  const last=campaign(axis(1892,1401,1942.256,1354.722,157),source)
  first('magdalen-road/arms',79.6,36.8,9,[4,4],stock,{plain:true,depth:7.33,back:28.3,joined:true})
  first('magdalen-road/south',123.6,79.6,9,[4,4],clay,{plain:true,back:28.3,eaves:6.04,arched:true})
  first('magdalen-road/north-pair',33.9,45.7,9.5,[2],clay,{depth:8.66,back:25.4})
  first('magdalen-road/north-west',71,92,9.39,[4],red,{back:23,arched:true})
  first('magdalen-road/north-east',107.7,148.5,9.18,[4,4],stock,{back:22.4,porch:'deep'})
  last('magdalen-road/east',210.8,170.4,8.94,[4,4],red,{back:16.54,plain:true,depth:7.56})
  last('magdalen-road/upper',172,192,8.66,[4],clay,{back:16.5,arched:true})
}

function crossStreets(){
  const source='Street View Sidney Street, September 2024, paired round heads by No. 6. Catherine Street details follow the Charles Street junction, September 2024.'
  const sidney=campaign(axis(1892,1401,1949,1518),source)
  sidney('sidney/east',33.7,68.1,8.46,[3,4],red,{porch:'round',back:21.7})
  sidney('sidney/west',98.4,78.8,8.46,[4],clay,{porch:'round',back:22.7})
  const catherine=campaign(axis(1942.256,1354.722,1984,1423),source)
  catherine('catherine/west',76.2,33.6,8.53,[5,4],stock,{back:18.4,plain:true,blind:true})
  catherine('catherine/east',12.3,37.2,8.85,[5],red,{back:22.5,arched:true})
  const bend=campaign(axis(1984,1423,2022,1472),source)
  bend('catherine/bend',5,24.6,8.7,[4],clay,{back:22,porch:'round'})
  const middle=campaign(axis(2022,1472,2061,1541),source)
  middle('catherine/middle',13.8,38.8,8.41,[5],red,{back:20.8,plain:true})
  const south=campaign(axis(2061,1541,2098,1608),source)
  south('catherine/south',10.2,43.1,8.91,[3,4],stock,{back:19.7,arched:true})
}

function howardStreet(){
  const source='Street View Howard Street, April 2026 near Nos. 21 and 68, May 2015 near No. 162. Retain the low gable amongst the early plain houses and gaps beside the pairs. Omit the modern garage infill.'
  const west=campaign(axis(1911,1734,2002,1672),source)
  const middle=campaign(axis(2002,1672,2137,1576,110.1),source)
  const east=campaign(axis(2137,1576,2352,1437,275.7),source)
  west('howard/north-west',40.3,73.6,8.88,[3,4],red,{back:21.8,porch:'deep'})
  west('howard/north-pair',89.6,104.5,8.71,[3],clay,{back:22.6,plain:true})
  middle('howard/north-middle',114,148,8.64,[3,4],red,{back:23.5,porch:'deep'})
  middle('howard/north-end',161.8,205.1,8.64,[4,5],red,{back:24.3,plain:true})
  // Wide intervals at the side streets beyond Catherine. Keep these
  // routes vacant even where the surveyed carriageways finish short.
  // The P.H. on the later plate belongs to the 1935 Donnington Arms
  // (Oxford City Council 24/01356/FUL, p.5). Leave its site clear.
  middle('howard/north-return',260.5,272.1,8.4,[2],stock,{back:18.7})
  east('howard/golden',308.7,350.4,8.7,[4,5],stock,{back:25.7,arched:true})
  const outer=campaign(axis(2209,1528,2276,1483,362.2),source)
  const cricket=campaign(axis(2276,1483,2352,1437,443),source)
  outer('howard/donnington',365.3,414.9,8.49,[5,5],clay,{back:25.7,porch:'round'})
  cricket('howard/cricket',434.1,500.2,8.74,[4,6,4],stock,{back:24.9,arched:true})
  // Southern limit of the built-up area. The long back fences, with
  // only one small break east of Catherine, face the allotment ground.
  west('howard/lodge',65.3,42.2,8.63,[5],clay,{plain:true,back:31.7,joined:true})
  west('howard/garret',86.7,65.3,8.63,[4],red,{plain:true,gable:2,porch:'hood',back:31.7,joined:true})
  west('howard/south-west',103,86.7,8.63,[3],stock,{back:31.7,arched:true})
  middle('howard/south-middle',156.5,111.8,8.87,[5,4],clay,{back:30.6,porch:'round'})
  middle('howard/middle-pair',171,159.2,8.87,[2],red,{back:30.6,porch:'deep',joined:true})
  middle('howard/low',214.2,171,8.87,[3,6],stock,{eaves:5.763,back:30.6,arched:true})
  middle('howard/catherine',260.6,216.9,8.71,[5,4],red,{porch:'deep',back:28.4,joined:true})
  middle('howard/turn',274,260.6,8.71,[3],clay,{plain:true,back:28.4})
  east('howard/fields',309.5,276.6,8.67,[3,4],stock,{back:29.6,arched:true,joined:true})
  east('howard/south-east',341,309.5,8.67,[3,4],red,{back:29.6,porch:'deep'})
  east('howard/allotments',397.6,357.7,8.72,[4,4],stock,{back:25.7,arched:true,joined:true})
  east('howard/outer',439.9,397.6,8.72,[4,5],clay,{back:25.7,porch:'round',joined:true})
  east('howard/east-end',490.4,439.9,8.72,[4,6],stock,{back:25.7,porch:'round',arched:true})
}

function fairacres(){
  const source='POX0027693, Parker Street (1890–1910). Oxford City Council, Iffley Fields Character Statement pp. 23–24, 31. Street View Parker Street and Fairacres Road, March 2026.'
  // Nos 2–14. Seven surviving iron fronts west of the street and
  // the high steps to the doors. The northern bookend climbs the
  // last rise alone. Keep the convent gardens open.
  const parker=campaign(axis(1745,1639,1761,1694),source)
  parker('parker/railings',45.3,8.15,8.58,[4,2,1],red,{depth:8.77,eaves:6.64,
    stacked:true,rails:true,front:3.56,back:23,blind:true,porch:'raised'})
  const road=campaign(axis(1782,1755,1895,1705),source)
  road('fairacres/east',58.8,16.8,8.63,[4,4],red,{front:3.71,rails:true,porch:'deep',back:26.3})
  road('fairacres/bookend',16.8,11.3,8.63,[1],clay,{stacked:true,blind:true,rails:true,joined:true,
    eaves:6.54,depth:8.71,front:3.71,back:26.3,porch:'raised'})
  const west=campaign(axis(1782,1755,1717,1788),source)
  west('fairacres/pair',22.1,9.6,8.7,[2],red,{porch:'deep',back:21.6})
  // West View Cottages face their own short approach off the later
  // Donnington Bridge Road. The old lane is offset from the OS line.
  const cottages=campaign(axis(1745,1938,1777,2005),'West View Cottages. Street View July 2026 shows the widened road. Plain elevations and rear service strip inferred.')
  cottages('west-view/cottages',12.6,73.8,6.37,[4,4,4],clay,{plain:true,blind:true,
    eaves:5.473,depth:6.95,front:2.47,back:12.3,wing:2.45,arched:true})
}

export function iffleySouthLanes(){
  charlesStreet()
  percyStreet()
  magdalenRoad()
  crossStreets()
  howardStreet()
  fairacres()
}
