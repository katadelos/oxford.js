import {manor,rectory,bellCloseHouses} from './duckManor.js'
import {retain} from '../../core/placement.js'
import {foldHead,foldBarns,woodLight} from './duckFold.js'
import {roadCloses} from './duckRoad.js'
import {square,pumpRow} from './duckSquare.js'
import {mill,tailCourt} from './duckMill.js'
import {gableFace} from '../../architecture/gable.js'
import {projection,streetRange} from '../../architecture/stoneRange.js'
import {church} from './duckChurch.js'
import {school,bell} from './duckSchool.js'
import {approach} from './duckApproach.js'
import {cartShed,cottage,store,villageRange,stack,light} from './duckRanges.js'
import {dryWall} from './duckWalls.js'
import {villageHedge as quickset} from './duckHedges.js'
import {building} from '../../architecture/building.js'
import {windrushLevel,dikeLevel} from '../../survey/windrush.js'
import {cow} from '../../activity/cattle.js'
import {pondPlants} from './pondPlants.js'
import {framedSash,casements} from '../../core/sash.js'
import {roofPlanes,roofWing} from '../../architecture/roofs/roofPlanes.js'
import {site} from '../../core/site.js'
import {facade} from '../../core/facade.js'
import {run,face,pi,sides,pitch,gradedSill} from '../../architecture/range.js'
import {masonry,material} from '../../architecture/materials.js'
import {tree,broadleaf,willow} from '../../landscape/trees.js'
import {path,parcel,lawn,pasture,gravel,oval} from '../../landscape/cover.js'
import {heightAt} from '../../landscape/terrain.js'
import {ducklingtonLanes} from '../../survey/ducklington.js'
import {ducklingtonPond,ducklingtonPondLevel} from '../../water/valley.js'
import {mitres} from '../../survey/streetProfile.js'
import {world} from '../../survey/southRoads.js'

const stone='#beae94',honey='#b8a07c',trim='#dbcca9',slab='#787164'
const thatch='#978565',tile='#86543e',slate='#54595e',ivory='#e7dcc5'
const glass='#39464c',oak='#56402c',iron='#373633',green='#354e41'

export function stoneGate(a,b,A,B){
  const f=run(a,b,A,B)
  for(const k of sides){
    const x=k*f.w/2
    masonry(f,x,.39,0,.493,1.96,.488,honey)
    f.box(x,1.41,0,.581,.123,.575,trim)
    f.cyl(x,1.619,0,.097,.388,.302,stone,4,0,0,pi/4)
    f.obstacle(x,0,.5,.5)
  }
}

// OS 25-inch, BM by School and parcels 180, 183, 239 and 246.
// Ridge orientation from the EA composite DSM. Where there is no
// surviving elevation, infer timber openings and end stacks locally.
function range(ends,d,h,r,roof){
  const f=run(...ends),w=f.w
  masonry(f,0,h/2-.86,-d/2,w,h+1.72,d-.32,stone)
  f.block(0,-d/2,w,d)
  f.back=face(f,0,-d,pi)
  for(const side of [f,f.back]){
    side.cut=facade(side,w,h,-1.72,(...args)=>masonry(side,...args,stone))
    side.box(0,.116,.026,w,.4,.114,honey)
    if(roof===thatch){
      side.box(0,h-.066,.148,w+.36,.394,.514,thatch)
      side.box(0,h-.233,.149,w+.33,.178,.412,'#776448')
    }else side.box(0,h-.086,.048,w,.124,.196,iron)
  }
  pitch(f,0,h,-d/2,w,d,r,roof,stone)
  if(roof===thatch){
    f.box(0,h+r+.057,-d/2,w+.28,.32,.52,'#af9970')
    for(const k of sides)f.box(0,h+r-.27,-d/2+k*.38,w+.31,.24,.79,'#aa9268',0,0,k*Math.atan2(2*r,d))
  }
  return f
}

function windowAt(f,x,y,w=1.27,h=1.06,sash=false){
  const z=f.cut?.(x,y,w,h)??.029
  const frame=sash?framedSash:casements
  frame(f.box,x,y,0,w,h,glass,ivory,trim,sash?2:4,sash?4:3,1,z)
  f.box(x,y+h/2+.094,.036,w+.4,.18,.164,oak)
}

function door(f,x,paint=green,w=.95,h=2.06){
  const z=f.cut(x,h/2+.086,w,h)
  f.box(x,h/2+.086,z,w,h,.062,{inset:paint})
  for(const k of sides){
    f.box(x+k*(w/2+.047),h/2+.086,.018,.094,h,.146,ivory)
    for(const y of [.51,1.11,1.76]){
      f.box(x+k*w*.217,y,z+.05,w*.38,.542,.043,iron)
      f.box(x+k*w*.217,y,z+.069,w*.334,.495,.045,y>1.5?glass:paint)
    }
  }
  f.box(x,h+.166,.028,w+.46,.173,.184,oak)
  f.box(x,.062,.169,w+.36,.156,.462,trim)
  f.ball(x+w*.36,1,z+.12,.053,.053,.053,'#a68b43')
}

export function house(ends,d,h,r,down,up,roof=slab,stacks='lr'){
  const f=range(ends,d,h,r,roof)
  for(const [y,row] of [[1.45,down],[h-(roof===thatch?1.17:1.01),up]]){
    for(let i=0;i<row.length;i++){
      const x=f.w*((i+.5)/row.length-.5),kind=row[i]
      if(kind==='-')continue
      if(kind==='d')door(f,x,i%2?green:oak)
      else{
        const sash=kind==='s'
        windowAt(f,x,y,Math.min(sash?1.08:1.32,f.w/row.length-.5),sash?1.41:1.05,sash)
        if(y>2)windowAt(f.back,-x,y,.98,.99)
      }
    }
  }
  for(const s of stacks){
    const x=(f.w/2-.57)*(s==='l'?-1:s==='r'?1:0)
    stack(f,x,h+r,-d/2,roof===thatch)
    if(roof!==thatch)f.cyl(x,h/2,.128,.057,.057,h,iron,8)
  }
  if(f.w>5)door(f.back,f.w/2-1.12,oak)
  return f
}

export function barn(ends,d,h=2.67,r=1.46,roof=tile){
  const f=range(ends,d,h,r,roof),n=Math.ceil(f.w/6.42)
  for(let i=0;i<n;i++){
    const x=f.w*((i+.5)/n-.5),w=Math.min(f.w/n-.63,h>3?2.79:1.58),y=h/2-.035
    const z=f.cut(x,y,w,h-.23)
    for(let j=0;j<8;j++)f.box(x+w*((j+.5)/8-.5),y,z,w/8-.012,h-.23,.083,oak)
    for(const v of [.38,h-.54])f.box(x,v,z+.054,w,.077,.067,iron)
    f.box(x,h-.114,.067,w+.41,.193,.22,honey)
  }
}

export function boundary(points,h=.98){
  for(let i=1;i<points.length;i++){
    const f=run(...points[i-1],...points[i])
    masonry(f,0,h/2-.49,0,f.w,h+.98,.382,honey)
    f.box(0,h,0,f.w+.086,.143,.457,stone)
    f.obstacle(0,0,f.w,.41)
  }
}

function pond(g){
  // POX0191358 and Elford POX0164549 (1904). The low bank opens
  // to the green. Use the same water level for the birds and rushes.
  const edge=ducklingtonPond,level=ducklingtonPondLevel
  const a=-15149,b=-1054,f=site(0,0,a,b)
  for(const [x,z,heading] of [[-7,2,.6],[-6.3,.8,.8],[-4.5,1.5,.4],[4,-6,2],[5,-5,2.3],[5.6,-6.3,2.14]]){
    const duck=face(f,x,z,heading),y=level-f.height
    duck.ball(0,y+.065,0,.297,.143,.153,ivory)
    duck.ball(.168,y+.179,0,.079,.136,.076,ivory)
    duck.ball(.203,y+.274,0,.098,.094,.082,ivory)
    duck.ball(.312,y+.255,0,.08,.021,.059,'#d99540')
    for(const k of sides)duck.ball(.247,y+.299,k*.068,.014,.014,.014,iron)
  }
  pondPlants(f,edge,a,b,level-f.height)
  parcel(edge,{colour:'#716548',priority:22,height:0})
  for(let i=0;i<edge.length;i++){
    const bank=run(...edge[i],...edge[(i+1)%edge.length])
    bank.obstacle(0,.05,bank.w,.3)
  }
  // The pond view in WODC p.3 has low bank growth extending over
  // the margin and a clear view to the school. Retain the open green.
  for(const [x,z,h] of [[-15131,-1063,1.59],[-15133,-1054.71,1.21],[-15134,-1052.45,.86],
    [-15137.96,-1036.88,.84],[-15135.98,-1043.8,.88]]){
    shrub(site(0,0,x,z),0,0,h)
  }
  // Garden hedge beside the long, straight bank, broken at the
  // cottage entrance. The trampled margin stays open to the green.
  const garden=[[-15130,-1064.8],[-15131.4,-1057.5],[-15135.2,-1042.1]]
  dryWall(garden,.61)
  quickset(garden,1.37,.96,{plinth:.57})
  quickset([[-15136.2,-1039.7],[-15137.7,-1033.1],[-15131,-1031.8]],1.24,.91)
  // Infer a wicket at the landward end of the hedge. Keep the
  // narrow path to the pool-side door outside the water margin.
  fieldGate(-15131,-1031.8,-15129.31,-1031.96,1.31)
  quickset([[-15129.31,-1031.96],[-15126.68,-1032.57],[-15124.41,-1033.71]],1.1,.678)
  path([[-15128.1,-1027.3],[-15130.1,-1030.4],[-15130.15,-1031.88],
    [-15130,-1034.97],[-15130.43,-1037.2]],.948)
  for(const p of [[-15174,-1076,6.67],[-15192.9,-1087,5.31],[-15173,-1013,6.94]]){
    broadleaf(g,...p,true)
  }
}

// The OS dotted lines bound the worn strip. Keep the gravel inside
// them and break up the grass at either edge. Cart gauge and patches
// of surviving grass in the middle of the drove are inferred.
function villageLanes(){
  const gravel={colour:'#ac997e',height:0,priority:19}
  const edge={colour:'#918958',height:.046,priority:17}
  const wheel={colour:'#928068',height:0,priority:20}
  const walk={colour:'#b4a383',height:0,priority:19}
  for(const [line,width,,sections] of ducklingtonLanes){
    if(width<2){
      path(line,width,walk)
      continue
    }
    const normals=mitres(line)
    const r=i=>(sections?sections[i].width:width)/2
    const wheelways=[[],[]]
    for(let i=1;i<line.length;i++){
      const [a,b]=line[i-1],[x,z]=line[i],n=Math.ceil(Math.hypot(x-a,z-b)/2.8)
      const left=[],right=[],grassL=[],grassR=[]
      for(let j=0;j<=n;j++){
        const u=j/n,A=a+(x-a)*u,B=b+(z-b)*u
        const dx=normals[i-1][0]*(1-u)+normals[i][0]*u
        const dz=normals[i-1][1]*(1-u)+normals[i][1]*u
        const point=d=>[A+dx*d,B+dz*d]
        const half=r(i-1)*(1-u)+r(i)*u
        const drift=.13*Math.sin(A*.71+B*.38)+.09*Math.sin(A*.25-B*.61)
        left.push(point(-half+.09+drift*.71))
        right.push(point(half-.08+drift*.62))
        grassL.push(point(-half-.37+drift))
        grassR.push(point(half+.34+drift))
        if(j||i===1)for(const k of sides)wheelways[(k+1)/2].push(point(k*.746+drift))
      }
      parcel([...grassL,...grassR.reverse()],edge)
      parcel([...left,...right.reverse()],gravel)
    }
    for(const way of wheelways)path(way,.34,wheel)
    if(!sections&&width>2.8&&width<3.7)path(line,.56,{...edge,priority:20})
  }
}

export function ducklington(g){
  roadCloses()
  villageLanes()
  parcel([[-15186,-1094],[-15131,-1073],[-15123,-1032],[-15159,-992],
    [-15183,-1043],[-15180,-1060]],lawn)
  pond(g)
  school()
  church(g)
  bell()
  churchStreet(g)
  approach(g)
  northYards(g)
  eastCloses(g)
  millLane(g)
  millFields(g)
  millMeadows(g)
  millFootbridge()
  villageBridges()
  farmCourts(g)
  eastMeadows(g)
  close(g)
}

// A small flowering shrub. Vary the sprays below the eaves and
// against walls. Varieties, colours and vigour are interpretive.
export function shrub(f,x,z,h,flower){
  for(let i=0;i<5;i++){
    const t=i*2.4+x,a=x+.28*h*Math.cos(t),b=z+.203*h*Math.sin(t)
    const y=h*(.56+.184*Math.sin(t*1.53))
    f.beam(x,-.069,z,a,y,b,.054,oak)
    f.ball(a,y,b,.293*h,.347*h,.291*h,['#627242','#465931','#70803d'][i%3])
    if(flower)for(const k of sides){
      f.ball(a+.176*h*k,y+.148*h,b+.213*h,.068,.047,.055,flower)
      f.ball(a+.137*h*k,y+.199*h,b+.226*h,.044,.061,.042,flower)
    }
  }
}

// WODC pp.4–5, NHLE 1052419 and Simms A2915 POX0191371. The plate has
// one small tiled head, a tiled porch and three unpotted stacks. Its
// exposure is undated. Assume the first attic light by 1913, before
// the second and the modern sweeping thatch. Stone slates on the return
// before replacement in concrete tile are conjectural.
function farmRoof(f,model,w,d,h,r){
  const left=-w/2-.19,right=w/2+.13,crest=h+r,cut=d/2
  const pitch=r/(cut+.2),x=2.79,y=h+.21,z=.2-.21/pitch
  const a=.85,shoulder=y+1.22,ridge=shoulder+.57
  const cheek=(shoulder-y)/pitch,end=(ridge-y)/pitch
  const head=face(f,x,z)
  gableFace(head,{width:2*a,base:y,eaves:shoulder,rise:.57,wall:material('rubble',stone)})
  const dormer=model.elevation('street-attic',head,{width:2*a,base:y,top:ridge})
  dormer.opening({id:'paired',x:0,y:y+.606,width:1.16,height:1,lights:2,rows:4,kind:'casement'})
  head.box(0,y+.045,0,1.5,.085,.27,trim)
  const cap=[]
  for(const k of sides){
    head.box(k*(a-.073),y+.61,-cheek/2,.146,1.22,cheek,material('rubble',stone))
    head.beam(k*(a+.1),shoulder-.04,.141,0,ridge+.06,.141,.114,oak)
    cap.push({colour:slab,points:[[x+k*a,shoulder,z+.21],[x+k*a,shoulder,z-cheek],
      [x,ridge,z-end],[x,ridge,z+.21]]})
  }
  // Dormer rakes terminate on the thatch plane. The intersecting
  // kitchen roof cuts both valleys on the yard side.
  const wing=run(...f.point(4.31,-16.11),...f.point(4.31,-d))
  const kitchenTop=4.29,wingRise=2.02
  const details={id:'ducklington/church-farm-wing',period:1913,depth:4.43,eaves:kitchenTop,
    wall:material('rubble',stone),roof:{rise:wingRise,cover:slab},gableEnds:[-1],
    source:'OS SP3507, C17 rear wing NHLE 1052419, POX0191371',
    inferred:'Attic floor, tile date, oven, interior of joint and service openings'}
  const kitchen=streetRange(details,wing,()=>{
    const a=wing.datum-f.datum+kitchenTop
    const faces=roofWing({x:6.525,z:-9.68,y:a,depth:4.67,width:13.26,rise:wingRise,yaw:-pi/2})
    roofPlanes(f,{faces:[...cap,...faces.map(points=>({points,colour:slab}))],
      wings:[{x:(left+right)/2,z:-cut,width:right-left,depth:d+.4,rise:r,y:h,hip:[cut+.04,0]}],
      thickness:.16,colour:thatch,lining:'#756045',flashing:'#887856',seams:j=>j.kind==='valley'})
  })
  f.box(-w/2,h-.06,-cut,.39,.377,d+.49,thatch)
  f.box(cut/2,crest+.032,-cut,w+.28-cut,.24,.48,'#aa9268')
  for(const k of sides)f.box(cut/2,crest-.27,-cut+k*.31,w+.31-cut,.174,.793,'#aa9268',0,0,k*Math.atan(pitch))
  const {front,rear,ends}=kitchen
  woodLight(front,'ground-3',-.45,1.37,1.19,1.08,2)
  for(const u of [-3.13,1.58])woodLight(front,'chamber-'+u,u,3.42,1.04,.91,2)
  rear.door({id:'lane',x:-2.18,width:.94,height:2.03,paint:oak,sill:gradedSill(rear,-2.18,.94),kind:'boarded'})
  rear.box(-2.18,2.188,.016,1.29,.182,.18,oak)
  woodLight(rear,'peg',-3.6,3.45,.61,.88,1)
  woodLight(rear,'mullions',-.98,3.46,1.11,.91,2)
  woodLight(rear,'later-bay',3.26,1.49,1.16,1.04,2)
  woodLight(ends[-1],'attic',.91,4.09,.86,.95,1)
  stack(wing,-4.81,kitchenTop+wingRise,-2.215)
  masonry(wing,3.22,.68,.71,2.32,1.954,1.523,honey)
  wing.box(3.22,1.899,.72,2.56,.16,1.91,slab,0,0,.314)
  wing.obstacle(3.22,.71,2.32,1.52)
  store('oven-store',[...f.point(1.34,-15.25),...f.point(1.34,-11.72)],2.97)
  path([wing.point(2.18,-4.57),wing.point(2.18,-6.14),f.point(10.9,-4.6)],1.06)
}

function churchFarm(g){
  const farm=run(-15099.38,-1132.73,-15086.55,-1119.75)
  const w=farm.w,d=5.12,h=3.04,r=3.91,wall=material('rubble',stone)
  const model=building(farm,{id:'ducklington/church-farm',period:1913,width:w,depth:d,
    eaves:h,wall,roof:{rise:r,cover:thatch},base:-1.2,source:'OS SP3507 by 256, NHLE 1052419, POX0191371',
    inferred:'Glazing before C20 replacements, first tiled dormer by 1913, earlier doors and ridge dressing'})
  farm.block(0,-d/2,w,d)
  farm.box(-.08,(h-1.2)/2,-d/2,w-.16,h+1.2,d-.32,wall)
  const front=model.elevation('street',farm,{skin:true})
  const back=model.elevation('yard',face(farm,0,-d,pi),{skin:true})
  farmRoof(farm,model,w,d,h,r)
  for(const side of [front,back]){
    side.box(0,h-.065,.133,w+.36,.39,.49,thatch)
    side.box(0,h-.22,.128,w+.28,.15,.41,'#776448')
  }
  parcel([farm.point(-w/2,0),farm.point(w/2,0),farm.point(w/2,2.29),
    farm.point(-w/2,2.29)],{colour:'#7d8447',height:.134,priority:14})
  for(const x of [-7.12,-3.17,2.79,6.14]){
    light(front,'casement-'+x,x,1.412,x<0?1.237:1.67,1.131,false,x<0?2:4)
    if(x<1)light(back,'yard-'+x,-x,1.46,1.219,1.041)
  }
  for(const x of [-5.28,.04]){
    front.door({id:'entry-'+x,x,width:.945,height:2.02,sill:gradedSill(farm,x,.945),paint:oak,kind:'boarded'})
    back.door({id:'gate-'+x,x:-x,width:.91,height:1.96,paint:green,kind:'boarded'})
    path([farm.point(x,.13),farm.point(x,3.21)],.967)
  }
  farm.box(.04,2.39,.45,1.73,.117,1.28,slab,0,0,.308)
  farm.box(.04,2.178,.994,1.79,.124,.153,oak)
  for(const k of sides)farm.beam(.04+k*.708,1.84,.07,.04+k*.708,2.157,.89,.101,oak)
  for(const [x,w,y,c] of [[.82,1.16,8.79,wall],[-5.06,.727,8.29,material('brick','#965638')]]){
    farm.box(x,y-1.47,-d/2,w,2.94,.757,c)
    farm.box(x,y,-d/2,w+.137,.143,.86,c)
  }
  const gable=face(farm,w/2,-d/2,pi/2)
  gableFace(gable,{width:d,base:-1.2,eaves:h,rise:r,wall})
  const end=model.elevation('stack-gable',gable,{width:d,top:h+r})
  for(const y of [1.48,4.11])end.opening({id:'mullion-'+y,x:-1.01,y,
    width:.91,height:.965,kind:'square',lights:2,bars:0,rows:3})
  // Broad flue base steps in above the inset drip. The wall stands
  // beyond the gable face and finishes with a single projecting course.
  for(const [lo,hi,w,depth] of [[-1,3.19,1.45,.84],[3.19,5.49,1.24,.72],[5.49,8.64,1.02,.64]]){
    end.box(.19,(lo+hi)/2,depth/2,w,hi-lo,depth,wall)
    end.box(.19,hi,depth/2,w+.11,.129,depth+.117,wall)
  }
  end.obstacle(.19,.42,1.45,.84)
  for(const [a,b] of [[-8.71,-5.93],[-4.62,-.638],[.716,8.59]]){
    const n=Math.ceil((b-a)/.168)
    for(let i=0;i<=n;i++){
      const x=a+(b-a)*i/n
      farm.box(x,.456,2.31,.119,1.217,.078,oak)
      farm.gable(x,1.056,2.31,.081,.082,.118,oak,pi/2)
    }
    for(const y of [.293,.812])farm.box((a+b)/2,y,2.243,b-a,.116,.081,oak)
    farm.obstacle((a+b)/2,2.289,b-a,.128)
  }
  for(const [x,h,c] of [[-7.95,1.36],[-6.45,.91,'#dca247'],[-3.72,1.41],[-1.71,2.08],
    [1.41,1.24,'#9a4145'],[3.08,.913,'#d98976'],[4.97,1.13],[7.45,1.68,'#f4e1b7']]){
    shrub(farm,x,1.049,h,c)
  }
  for(const x of [-7.97,-3.7,-1.67,4.72,7.43])broadleaf(g,...farm.point(x,1.33),1.71+.42*Math.cos(x),true)
  dryWall([farm.point(-w/2,.02),farm.point(-w/2,-11.87),[-15080.75,-1151.15]],1.117)
  for(const [x,z,h] of [[-7.62,-9.8,5.34],[-5.67,-15.84,6.14],[-.83,-18.04,5.81]]){
    broadleaf(g,...farm.point(x,z),h,true)
  }
}

// Lynden House, NHLE 1284118 (datestone 1661), and the service
// range east of it. The three bays face the street despite the
// original entrance being at the back. Stair glazing and roof
// finish are reconstructed before the C20 dormer and retiling.
function lynden(){
  const f=villageRange('lynden',[-15189.97,-1195.9,-15178.6,-1191.74],5.16,5.16,3.12,slab,
    {source:'NHLE 1284118, OS SP3507, Church Street 9–11',
      inferred:'Earlier roof finish, stair light and service range openings'})
  for(const k of sides){
    for(const y of [1.493,3.949]){
      const x=3.74*k
      light(f.front,'three-light-'+x+'-'+y,x,y,1.859,1.304,false,3)
      light(f.back,'casement-'+x+'-'+y,-x,y,1.321,1.097)
    }
    shrub(f,k*2.544,.773,1.113,k<0?'#d89962':null)
  }
  f.back.door({id:'entry',width:1.08,height:2.119,paint:green})
  light(f.back,'landing',0,3.921,1.234,1.138)
  stack(f,4.98,8.28,-2.58,true)
  const stair=face(f,0,1.47)
  const turret=projection(f.model,'stair',stair,{width:2.92,depth:1.47,
    base:-1,top:5.16,wall:material('rubble',stone)})
  stair.block(0,-.735,2.92,1.47)
  pitch(face(stair,0,-1.341,pi/2),0,5.16,0,2.682,2.92,1.846,slab,stone)
  light(turret,'stair-light',0,2.817,1.163,1.931)
  stair.box(0,4.37,.043,.82,.4,.11,trim)
  stair.sign('1661',0,4.37,.103,.59,.236,trim,oak)
  const service=cottage('church-11',[-15178.6,-1191.74,-15170.68,-1188.94],
    4.1,4.63,2.81,'wdw','ww',slab,'')
  stack(service,-.61,7.44,-2.05,true)
}

// POX0419151, 1987–89, and NHLE 1052420. All six 8-pane sashes
// face Church Street. The entrance is round the corner in the wing.
// Omit the C20 dormer and bay. Stone slates before retiling inferred.
function ducklingtonFarm(){
  const details={source:'OS SP3507, NHLE 1052420, POX0419151',
    inferred:'Earlier roof covering, outshut and yard openings'}
  const f=villageRange('church-7',[-15211.9,-1205.45,-15201.74,-1200.78],6.24,
    5.91,3.19,slab,details)
  for(const x of [-3.28,0,3.28]){
    for(const y of [1.61,4.27])light(f.front,'sash-'+x+'-'+y,x,y,1.16,1.51,true)
    if(x<1)light(f.back,'back-'+x,-x,4.21,1.62,1.28,false,3)
    if(x)stack(f,Math.sign(x)*(f.w/2-.56),9.1,-3.12)
  }
  const right=f.w/2
  const wing=villageRange('church-7-wing',[...f.point(right,-6.24),...f.point(right,-17.87)],
    4.79,5.23,2.61,slab,details)
  for(const x of [-2.57,2.57]){
    light(wing.front,'upper-'+x,x,4.05,1.57,1.19,false,3)
    light(wing.back,'yard-'+x,-x,1.51,1.36,1.16)
  }
  wing.front.door({id:'six-panel',x:-2.57,width:1,height:2.17,paint:green})
  light(wing.front,'lower',2.57,1.54,1.57,1.21,false,3)
  stack(wing,5.12,7.84,-2.39)
  dryWall([f.point(-right,1.22),f.point(right,1.22)],.49)
  path([wing.point(-2.57,.13),wing.point(-2.57,1.58),f.point(right+1.58,2.31)],1.22)
}

// SP3507 between the pumps and the Bell. The two parallel ranges
// have a narrow alley between them. The transverse range backs onto
// the inn. Court divisions, windows and garden gates are reconstructed.
function bellCloses(){
  bellCloseHouses()
  const row=run(-15180.2,-1174.8,-15157.8,-1165.24)
  pumpRow(row)
  store('well-store',[-15191.65,-1155.18,-15185.16,-1160],4.12)
  cottage('pump-cottage',[-15180.38,-1153.82,-15188.23,-1157.19],4.02,4.57,2.56,'wdw','ww',slab,'l')
  cottage('west-gate',[-15209.42,-1115.89,-15203.77,-1122.22],4.59,4.41,2.67,'dww','ww',tile,'l')
  // The backs of the Church Street row look into three small plots
  // divided at the party walls. The western gateway leads to the pump.
  dryWall([row.point(-row.w/2,0),[-15184.27,-1164.34],[-15180.38,-1162.56]],.94)
  dryWall([row.point(-3.84,.04),[-15176.86,-1160.2]],1.11)
  dryWall([row.point(3.54,.04),[-15166.35,-1161.28]],1.06)
  dryWall([[-15178.6,-1161.86],[-15176.86,-1160.2]],.86)
  dryWall([[-15171.07,-1158.08],[-15165.77,-1155.96],[-15164.33,-1158.68]],.86)
  // OS SP3507 and OSM ways 23157352 and 23157349. The path stays
  // to the left of the inn yard and turns past the end stack to the
  // cottages before rejoining Church Street. Clear width inferred.
  path([[-15184.8,-1103.2],[-15185.9,-1105],[-15178.2,-1114.7],[-15170.2,-1123.3],
    [-15162.7,-1132],[-15162.7,-1134.2],[-15154,-1142.7],[-15142,-1154.2],
    [-15134,-1162]],1.45)
  // Two leaves of dry limestone wall close the private gardens off
  // the public footway. Turn in to the plot behind the pump. Gate
  // positions and heights are inferred from POX0191359 and 2768701.
  dryWall([[-15171.618,-1124.677],[-15168.43,-1128.24],[-15164.11,-1133.28],
    [-15163.96,-1135.49]],1.08)
  dryWall([[-15160.96,-1133.49],[-15161.42,-1131.55],
    [-15164.18,-1128.4],[-15167.03,-1125.07]],.92)
  dryWall([[-15168.26,-1123.68],[-15172.09,-1119.17],[-15175.33,-1115.56]],.79)
  // Broken planting on the yard wall in Geograph 2768701.
  const verge=run(-15175.33,-1115.56,-15168.26,-1123.68)
  quickset([verge.point(-3.16,.09),verge.point(-1.34,.08),verge.point(.5,.08)],1.19,.5,{plinth:.82})
  shrub(verge,1.43,.22,.81,'#dcab68')
  dryWall([[-15168.43,-1128.24],[-15173.69,-1131.55]],.96)
  dryWall([[-15231,-1127],[-15215,-1115.7]])
  dryWall([[-15203,-1110.1],[-15197.34,-1108.64],[-15187,-1118.34]])
  dryWall([[-15176.3,-1128.65],[-15173.69,-1131.55],[-15170.21,-1135.4]],.89)
  parcel([[-15185,-1110],[-15170,-1128],[-15160,-1121],[-15173,-1111]],lawn)
}

function churchStreet(g){
  churchFarm(g)
  square()
  bellCloses()
  dryWall([[-15120,-1129],[-15114.61,-1122.53]],.86)
  dryWall([[-15113.31,-1120.97],[-15110,-1117],[-15117,-1107]],.86)
  ducklingtonFarm()
  // North side of Church Street, individual stone courts in plots
  // 242 and 256. Keep the farm lane and the breaks beside the wells.
  dryWall([[-15240.3,-1215.94],[-15234.52,-1233.48],[-15231.55,-1237],[-15225.22,-1248.02]],1.08)
  dryWall([[-15232.45,-1212.9],[-15236.89,-1214.39]],.82)
  dryWall([[-15213.67,-1209.14],[-15210.88,-1221.65],[-15204.14,-1240.63]],1.17)
  dryWall([[-15211.9,-1205.45],[-15213.67,-1209.14]],.87)
  dryWall([[-15192.22,-1209.17],[-15189.44,-1216.67]],1.03)
  dryWall([[-15189.44,-1216.67],[-15182.9,-1226.1],[-15178.38,-1230.68]],1.17)
  dryWall([[-15188.19,-1200.74],[-15185.31,-1207.27],[-15181.19,-1212.12]],1.01)
  dryWall([[-15176.84,-1196.6],[-15172.08,-1207.42]],1.06)
  dryWall([[-15170.68,-1188.94],[-15162.16,-1185.54]],.73)
  dryWall([[-15160.28,-1184.8],[-15154.17,-1182.41],[-15151.4,-1186.3]],.83)
  dryWall([[-15158.78,-1196.85],[-15155.6,-1199.49]],.98)
  dryWall([[-15144.4,-1192.46],[-15150.24,-1183.3],[-15151.4,-1186.3]],.93)
  cottage('west-thatch',[-15232.45,-1212.9,-15215.85,-1207.26],5.39,4.75,2.72,
    'wdwwdw','www',thatch)
  store('west-thatch-store',[-15220,-1218,-15215,-1216.3],2.58)
  store('church-7-store',[-15197.71,-1198.44,-15190.44,-1207.78],2.26)
  lynden()
  cottage('back-garden',[-15171.1,-1201.3,-15160.2,-1198.62],5.6,4.42,3.42,'dww','ww',thatch,'r')
  cottage('back-corner',[-15155.6,-1199.49,-15144.4,-1192.46],5.32,5.1,2.74,'sds','sss',slate)
  cottage('back-lane',[-15135.98,-1177.84,-15127.12,-1190.98],4.23,4.51,2.63,'wdww','ww',slab)
  store('fold-south',[-15138.5,-1195.4,-15131.35,-1207.14],5.81)
  store('smithy-yard',[-15130,-1205,-15120.62,-1200.72],4.32)
  store('smithy-return',[-15129.14,-1210.55,-15123.26,-1218.44],3.87)
  store('square-byre',[-15097,-1160,-15089,-1168],4.71)
  cottage('square-north',[-15065.85,-1183.57,-15059.61,-1199.84],5.81,4.87,2.69,'wdw','www',slate)
  store('square-store',[-15054.4,-1199.8,-15041,-1194.2],3.96)
  path([[-15138,-1186],[-15134,-1192],[-15131,-1197],[-15130.55,-1205],[-15129,-1209.5]],2.21)
  parcel([[-15147,-1182],[-15126,-1210],[-15106,-1200],[-15126,-1173]],gravel)
  for(const p of [[-15136,-1103,5],[-15046,-1185,9],[-15080,-1151,8],
    [-15113,-1143,7],[-15107,-1160,8],[-15174,-1181.46,5],[-15192,-1138,9],[-15214,-1157,8]])tree(g,...p)
}

function close(g){
  dryWall([[-15107.1,-1029.9],[-15090.9,-1023.5],[-15060,-1003.5],[-15053.07,-1015.05]])
  dryWall([[-15200,-1006.7],[-15186,-999],[-15171,-990],[-15165,-981]])
  // Simms POX0191358, Antona 2901. The two ridges meet at the
  // corner. Blank low gable to the water with light-coloured verges.
  const evidence={source:'OS SP3507 and Antona 2901 POX0191358',
    inferred:'Roadside entry, side lights, original yard openings and roof heights'}
  const house=villageRange('pond-cottage',[-15124.34,-1033.53,-15118.65,-1040.08],
    4.27,4.29,2.57,slab,{...evidence,gableEnds:[-1]})
  for(const k of sides){
    light(house.front,'street-'+k,k*2.74,1.47,1.39,1.16)
    light(house.front,'upper-'+k,k*2.31,3.42,1.19,.93)
    stack(house,k*(house.w/2-.58),6.86,-2.14,true)
  }
  house.front.door({id:'cottage',x:0,width:1.02,height:2.01,kind:'boarded',paint:green})
  house.back.door({id:'garden',x:-1.48,width:.94,height:1.97,kind:'boarded',paint:oak})
  light(house.back,'kitchen',-3.11,1.46,1.04,1.11)
  light(house.back,'chamber',-2.41,3.41,1.18,.966)
  light(house.back,'stairs',-.03,2.69,.693,1.179,false,1)
  light(house.gables[-1],'gable',0,1.5,1.09,1.19)
  const corner=-house.w/2+3.44
  const shed=villageRange('pond-return',[...house.point(corner,-4.27),...house.point(corner,-14.66)],
    3.44,2.76,1.84,slab,{...evidence,wall:material('rubble','#ac997d')})
  shed.back.door({id:'store',x:2.84,width:1.29,height:2.05,kind:'boarded',paint:oak})
  light(shed.back,'pool-side',-2.53,1.49,.94,1.08)
  light(shed.front,'yard',2.64,1.37,1.03,.98)
  const end=face(shed,shed.w/2,-1.72,pi/2)
  for(const k of sides)end.beam(0,4.67,.06,k*1.81,2.72,.06,.122,trim)
  dryWall([house.point(house.w/2,-4.27),[-15123.78,-1049.32],[-15129.17,-1055.35],
    [-15131.4,-1057.5]],.96)
  manor(g)
  cottage('churchyard-east',[-15067.18,-1078.42,-15053.28,-1065.6],4.05,4.56,2.47,'wdwwdw','wwww',slab)
  store('churchyard-store',[-15074.14,-1071.72,-15065.5,-1078.34],3.12)
  store('well-yard',[-15065.42,-1063.75,-15054.3,-1057.49],3.45)
  cottage('standlake-pair',[-15058.65,-1050.37,-15042.84,-1038.96],4.62,4.68,2.46,'wdwwdw','wwww',slab)
  store('manor-back',[-15038,-1049,-15047,-1061.24],3.87)
  store('manor-byre',[-15049.7,-1013.56,-15038.42,-1039.04],3.69,3.61,2.38)
  store('manor-stable',[-15035.2,-1026.4,-15018.87,-1043.01],4.54,3.61,2.32)
  store('manor-cart',[-15037,-1050,-15028,-1041],3.45)
  store('green-shed',[-15204.44,-1051.8,-15212.5,-1038.15],3.15)
  path([[-15131,-1073],[-15140,-1074.34],[-15151,-1074.45],[-15163,-1070.5],[-15176,-1064.1]],1.48)
  path([[-15124.5,-1031],[-15131.1,-1024.2],[-15147.56,-1033.45],[-15161.8,-1041.82],
    [-15172.1,-1052.4],[-15175,-1055.7]],1.81)
  parcel([[-15194,-1016],[-15181,-1038],[-15154,-1022],[-15167,-997]],pasture)
  for(const p of [[-15179,-1078,5],[-15122,-1058,6],[-15066,-1036,7],[-15071,-1006,8],
    [-15107,-1010,8],[-15145,-1002,7],[-15181,-1019,9],[-15116,-951,8],[-15101,-951,7],
    [-15072,-959,8],[-15192,-1106,6],[-15184,-1036,6]])tree(g,...p)
  rectory()
  mill(g)
}

function fence(points){
  for(let i=1;i<points.length;i++){
    const f=run(...points[i-1],...points[i]),n=Math.ceil(f.w/2.46)
    for(let j=0;j<=n;j++)f.box(f.w*(j/n-.5),.324,0,.14,1.74,.152,oak)
    for(const h of [.35,.667,.99])f.box(0,h,.048,f.w,.105,.067,'#84684a')
    f.obstacle(0,0,f.w,.147)
  }
}

export function beds(a,b,A,B,count){
  const f=run(a,b,A,B)
  for(let i=0;i<count;i++){
    const z=-i*1.61
    parcel([f.point(-f.w/2,z-.65),f.point(f.w/2,z-.65),
      f.point(f.w/2,z+.65),f.point(-f.w/2,z+.65)],{colour:'#836442',priority:12,height:0})
    for(let x=.43;x<f.w-.24;x+=.69){
      const p=site(0,0,...f.point(x-f.w/2,z+.17*Math.sin(x)))
      p.ball(0,.14,0,.314,.216,.381,i%2?'#5e7233':'#788747')
    }
  }
}

// Smithy at the head of the narrow lane behind Church Street,
// and the three-sided fold against the footpath to plot 246.
// Match the long parallel roof ridges in the EA 1 m DSM.
function northYards(g){
  foldHead()
  store('pump-yard',[-15146.76,-1211.1,-15139.35,-1223.6],4.71,3.21,1.88)
  store('pump-yard-west',[-15155.19,-1207.66,-15147.86,-1203.3],3.29,2.47,1.47,slab)
  const fold=[[-15157,-1235],[-15139,-1257],[-15120,-1245],[-15135,-1222]]
  parcel(fold,gravel)
  foldBarns()
  cartShed('fold-cart',[-15133.31,-1255.1,-15119.63,-1247.61],4.55,3.19)
  path([[-15130.55,-1205],[-15130.55,-1209.3],[-15133.66,-1213],
    [-15132.78,-1219],[-15135.8,-1224],[-15137,-1237]],1.69)
  path([[-15108,-1206],[-15106,-1211],[-15101,-1221],[-15097,-1245]],1.84)
  parcel([[-15121,-1210],[-15104,-1236],[-15095,-1230],[-15111,-1205]],gravel)
  dryWall([[-15154,-1234],[-15140,-1224]])
  dryWall([[-15133,-1223],[-15126.36,-1220.75]])
  fence([[-15118,-1249],[-15103,-1263],[-15097,-1257]])
  fence([[-15081,-1200],[-15090,-1209],[-15084,-1247]])
  // Long western crofts and orchard, OS parcel 242. The large
  // diagonal range beside the lane is gone on the modern LiDAR.
  store('orchard-north',[-15180.31,-1246,-15174.16,-1254.64],5.39,3.07,2.29,slab)
  store('orchard-barn',[-15171.69,-1228.63,-15165.02,-1236.52],4.17)
  store('orchard-store',[-15185.17,-1211.85,-15180.45,-1217.8],3.41)
  store('orchard-byre',[-15201.92,-1219.67,-15198.34,-1225.1],3.08)
  cartShed('orchard-cart',[-15204.14,-1240.63,-15191.47,-1234.07],4.42,2.97)
  store('croft-barn',[-15226.32,-1249.92,-15211.1,-1244.09],9.66,4.4,3.94,slab)
  store('croft-store',[-15211.72,-1268.6,-15204.57,-1265.51],4.86)
  dryWall([[-15214,-1221],[-15209,-1243],[-15205,-1262]])
  dryWall([[-15222.86,-1258.94],[-15216,-1266],[-15191,-1302]])
  dryWall([[-15202,-1226],[-15191.47,-1234.07]])
  dryWall([[-15189.44,-1238],[-15187,-1245],[-15173,-1236]])
  fence([[-15167,-1239],[-15158,-1235],[-15171,-1216]])
  fence([[-15220,-1224],[-15233,-1227],[-15236,-1223]])
  fence([[-15229,-1249],[-15222,-1260],[-15213,-1266]])
  parcel([[-15205,-1262],[-15175,-1307],[-15147,-1291],[-15179,-1248]],pasture)
  for(const p of [[-15200,-1264,6],[-15191,-1259,6],[-15184,-1253,7],[-15192,-1275,8],
    [-15182,-1269,6],[-15174,-1264,7],[-15184,-1286,7],[-15174,-1281,6],[-15164,-1276,6],
    [-15176,-1297,8],[-15166,-1292,7],[-15156,-1287,6],[-15217,-1234,7],[-15177,-1226,8]])tree(g,...p)
  beds(-15224,-1222,-15216,-1220,4)
  beds(-15189,-1224,-15181,-1221,5)
  beds(-15183,-1206,-15176,-1203,4)
}

// The cottages on parcel 247, the small eastern graveyard (248)
// and Church Farm paddock. The headstones show the extent of burial
// ground only. Neither epitaphs nor individual graves are identified.
// Antona A2915 (POX0191371): pales under the middle rail, two
// crossed braces above, tall shouldered piers. Use the break on
// plot 248 for this gate. Its location and opening angle are inferred.
function graveyardGate(){
  const f=run(-15071.64,-1103.7,-15068,-1100.3),a=f.w/2-.374
  for(const k of sides){
    const x=k*f.w/2
    masonry(f,x,.523,0,.694,1.96,.693,honey)
    for(const [y,w] of [[.16,.786],[1.49,.742],[1.61,.814]])f.box(x,y,0,w,.129,w,trim)
    f.cyl(x,1.801,0,.307,.541,.284,stone,4,0,0,pi/4)
    f.cyl(x,2.017,0,.062,.316,.192,stone,4,0,0,pi/4)
    f.obstacle(x,0,.76,.76)
    const leaf=retain(face(f,k*a,0,-k*1.284),'cemetery-gate'),u=-k*(a-.028)
    for(const y of [.187,.769,1.349])leaf.box(u/2,y,0,a,.103,.081,oak)
    for(const v of [.03,.97])leaf.box(u*v,.757,0,.116,1.367,.138,oak)
    for(let i=1;i<12;i++)leaf.box(u*i/12,.475,.067,.074,.636,.067,oak)
    for(const j of sides){
      leaf.beam(.06*u,1.055+j*.258,j*.039,.94*u,1.055-j*.258,j*.039,.076,oak)
      leaf.box(u*.145,.766+j*.577,.104,.566,.061,.039,iron)
      leaf.cyl(0,.766+j*.577,.098,.042,.042,.181,iron,7)
    }
    leaf.obstacle(u/2,0,a,.173)
  }
}

function eastCloses(g){
  store('east-yard',[-15008,-1182,-15005,-1188],3.86)
  store('east-close',[-15029,-1170,-15023,-1177],3.88,3.29,1.92,slab)
  store('back-lane-store',[-15068,-1170,-15061,-1168],3.01)
  cottage('back-lane-pair',[-15082,-1175,-15099,-1178],4.15,4.36,2.24,'wdwwd','www',tile)
  store('fold-store',[-15137,-1214,-15134,-1219],3.35)
  store('croft-byre',[-15175,-1208,-15170,-1214],3.31)
  dryWall([[-15128.51,-1163.36],[-15132,-1177]])
  dryWall([[-15111,-1166],[-15101,-1157],[-15090,-1153],[-15070,-1149]])
  dryWall([[-15079,-1151],[-15080,-1174]])
  dryWall([[-15061,-1171.2],[-15045,-1166.7],[-15042.25,-1164]])
  dryWall([[-15071.27,-1185.65],[-15079,-1189],[-15097,-1204]])
  dryWall([[-15079,-1189],[-15054,-1227],[-15051.31,-1226]])
  dryWall([[-15048.9,-1225.09],[-15038,-1221],[-15053,-1205]])
  // Tapered plots behind The Square and Back Lane, down to the
  // shared yard. Omit the cross fence through the western byre.
  dryWall([[-15021,-1186],[-15025.95,-1179.53]],1.13)
  dryWall([[-15030.94,-1191.21],[-15036.44,-1178.38],[-15041.02,-1172.6]],.94)
  dryWall([[-15039,-1195],[-15045.07,-1181.18],[-15047.66,-1175.87]],1.17)
  dryWall([[-15022,-1187],[-15013.12,-1183.21]],.89)
  dryWall([[-15040.25,-1155.26],[-15039.87,-1154.2],[-15034.5,-1153.63]],.78)
  dryWall([[-15031.67,-1153.15],[-15025.4,-1154.74]],.79)
  dryWall([[-15099,-1178],[-15101.06,-1171.86],[-15108.63,-1166.54]],.87)
  dryWall([[-15090.31,-1172.24],[-15092.33,-1171.33]],.98)
  dryWall([[-15110,-1194.58],[-15110.32,-1190.75],[-15106.71,-1189.93]],.84)
  dryWall([[-15099.08,-1198.19],[-15097.39,-1208.36]],1.14)
  dryWall([[-15128.44,-1189.06],[-15124.68,-1188.26],[-15117.35,-1186.89]],.87)
  dryWall([[-15114.56,-1185.47],[-15109.11,-1183.91],[-15099,-1178]],.9)
  dryWall([[-15117,-1134],[-15136,-1116]])
  dryWall([[-15124,-1172],[-15110,-1175.26],[-15101,-1177]],.91)
  beds(-15094,-1166,-15084,-1165,5)
  beds(-15048,-1180,-15038,-1175,5)
  beds(-15071,-1194,-15064,-1206,4)
  beds(-15105,-1136,-15099,-1141,4)
  // Separate yard entrances off Back Lane, clear of the two byres.
  path([[-15039,-1167],[-15036,-1173],[-15029,-1168.5],[-15022,-1169],[-15019,-1166]],1.53)
  path([[-15052.3,-1159.5],[-15055,-1167],[-15062,-1166.8],[-15069,-1167.72],[-15072,-1170]],1.71)
  const cemetery=[[-15079,-1110],[-15044.4,-1148.1],[-15032,-1146.6],[-15013,-1121.4],[-15052,-1085.44]]
  parcel(cemetery,lawn)
  dryWall([[-15079,-1110],[-15044.4,-1148.1],[-15032,-1146.6],[-15013,-1121.4],[-15052,-1085.44],[-15068,-1100.3]],.85)
  dryWall([[-15071.64,-1103.7],[-15079,-1110]],.85)
  graveyardGate()
  path([[-15072,-1099.61],[-15069.82,-1102],[-15063,-1109],[-15047,-1124],[-15030,-1139]],1.56)
  for(const k of sides){
    for(let j=0;j<10;j++){
      const a=-15060+j*3.27+k*3.4,b=-1112-j*2.94+k*4.06
      const f=site(0,0,a,b,.25),h=.83+.09*(j%4)
      f.box(0,h/2-.16,0,.19,h+.32,.68,stone)
      f.box(0,.067,0,.37,.21,.89,honey)
      if(j%3)f.cyl(0,h,0,.331,.331,.19,stone,12,pi/2)
      else f.box(0,h,0,.233,.099,.756,trim)
      f.obstacle(0,0,.24,.71)
    }
  }
  for(const point of [[-15056,-1103,8],[-15036,-1144,9],[-15028,-1133,7],[-15051,-1117,6],
    [-15029,-1168,6],[-15095,-1158,6],[-15042,-1211,9],[-15079,-1213,7],[-15005,-1187,9]])tree(g,...point)
}

function millLane(g){
  store('manor-shed',[-15053,-1005,-15049,-1013],4.25)
  store('manor-washhouse',[-15046,-1012,-15039,-1009],3.12)
  cartShed('manor-cart-shed',[-15058,-1078,-15047,-1067],4.46,2.95)
  dryWall([[-15012,-1036],[-14995,-1018],[-15018,-1001],[-15037,-1004],[-15043,-1007]])
  dryWall([[-15036,-1022],[-15020,-1008]])
  dryWall([[-15067.4,-1080.82],[-15073.49,-1085.14],[-15080.28,-1078.76]],1.09)
  dryWall([[-15068.18,-1063.9],[-15071.07,-1056.44],[-15060.29,-1048.31]],.91)
  dryWall([[-15058.65,-1050.37],[-15062.49,-1045.03],[-15058.56,-1042.08]],.84)
  dryWall([[-15055.84,-1040.17],[-15046.59,-1033.61],[-15044.28,-1036.82]],.84)
  dryWall([[-15050.71,-1044.62],[-15054.63,-1039.19]],1.02)
  dryWall([[-15122,-1019],[-15084,-995],[-15061,-989]])
  dryWall([[-15069,-985],[-15055,-955],[-15033,-920]])
  fence([[-15147,-976],[-15132,-961],[-15126.75,-958.38]])
  fence([[-15122.9,-955.68],[-15108,-938],[-15090,-922]])
  parcel([[-15133,-973],[-15114,-992],[-15070,-991],[-15047,-941],[-15097,-926]],lawn)
  beds(-15085,-965,-15072,-972,5)
  beds(-15072,-1042,-15058,-1030,4)
  // Plot 137. The diagonal garden division is taken as quickset.
  quickset([[-15101.6,-1006.12],[-15092.3,-978.99]],.97)
  beds(-15104,-1010,-15091,-1002,3)
  tailCourt()
  fence([[-14922,-817],[-14902,-797],[-14908,-790]])
  fence([[-14940,-809],[-14923,-822]])
  path([[-14814,-757],[-14814.4,-767]],1.32)
  parcel([[-14839,-763],[-14838,-779],[-14824,-778],[-14806,-773],[-14807,-764]],lawn)
  for(const p of [[-15125,-995,9],[-15104,-992,7],[-15083,-934,9],[-15121,-956,9],[-15054,-936,6],
    [-15022,-999,7],[-15005,-972,9],[-14987,-876,7],[-14956,-840,8],[-14937,-816,8],[-14831,-840,6],
    [-14827,-843,7],[-14819,-849,6],[-14825,-830,7],[-14820,-833,6],[-14811,-839,7],[-14818,-821,6],
    [-14813,-824,7],[-14804,-830,6],[-14828,-780,8],[-14846,-777,9]])broadleaf(g,...p)
}

// OS 25-inch, SP3507. The long divisions of 133, 133a, 134, 138
// and 139 run up to the open drove by the Rectory. The narrow strip
// round 136 is retained. Hedge species, gates, grazing and crops are
// conjectural. Keep gaps at the footpaths and field entrances.
function fieldGate(a,b,A,B,angle=0){
  const f=run(a,b,A,B),w=f.w-.29
  for(const k of sides){
    f.box(k*f.w/2,.483,0,.217,1.72,.221,oak)
    f.obstacle(k*f.w/2,0,.22,.22)
  }
  const leaf=face(f,-w/2,0,angle)
  for(const x of [.085,w-.085])leaf.box(x,.676,0,.128,1.092,.094,oak)
  for(let i=0;i<5;i++)leaf.box(w/2,.206+i*.232,.052,w,.092,.076,'#886440')
  leaf.beam(.11,.207,-.061,w-.11,1.125,-.061,.106,oak)
  for(const y of [.218,1.147])leaf.box(.193,y,.116,.543,.063,.045,iron)
  leaf.obstacle(w/2,0,w,.107)
}

// Pump marked against field 133a. Reconstruct an iron barrel,
// swinging handle and stone trough.
export function pump(a,b,turn){
  const f=site(0,0,a,b,turn)
  f.box(0,-.088,0,1.81,.351,1.24,honey)
  f.cyl(0,.201,0,.147,.184,.32,iron,12)
  f.cyl(0,.769,0,.109,.118,1.19,green,12)
  for(const y of [.32,1.06,1.29])f.cyl(0,y,0,.146,.146,.055,iron,12)
  f.cyl(0,1.395,0,.039,.159,.142,green,12)
  f.ball(0,1.486,0,.046,.046,.046,iron)
  f.cyl(.222,1.017,0,.052,.061,.401,iron,10,pi/2)
  f.cyl(.408,.957,0,.055,.049,.183,iron,10)
  f.beam(-.097,1.178,0,-.307,1.288,0,.057,iron)
  f.beam(-.307,1.288,0,-.506,.626,0,.049,iron)
  f.beam(-.506,.626,0,-.6,.462,0,.066,oak)
  f.box(.594,.204,0,.716,.359,.87,honey)
  f.box(.594,.387,0,.596,.024,.748,'#536058')
  for(const k of sides){
    f.box(.594+k*.331,.404,0,.078,.105,.873,trim)
    f.box(.594,.404,k*.402,.621,.105,.077,trim)
  }
  f.obstacle(.201,0,1.62,.947)
  oval(a,b,2.56,1.93,turn,gravel)
}

function millFields(g){
  const meadow={colour:'#899250',height:.245}
  const stubble={colour:'#b4a069',height:.097}
  const hay={colour:'#a39f58',height:.297}
  // The orchard across the Witney road (179) and its field gate.
  parcel([[-15276,-1138],[-15231,-1107],[-15255,-1079],[-15293,-1109]],pasture)
  quickset([[-15276,-1138],[-15230,-1106],[-15254,-1079],[-15294,-1108],[-15281,-1130]],1.04)
  fieldGate(-15281,-1130,-15278,-1134,-.91)
  for(const p of [[-15273,-1126,6],[-15259,-1119,6],[-15248,-1108,7],
    [-15282,-1111,6],[-15272,-1104,7],[-15260,-1097,6],[-15254,-1092,5]])broadleaf(g,...p)
  quickset([[-15317,-1167],[-15291,-1148],[-15285,-1143]],1.06)
  quickset([[-15228,-1104],[-15206,-1088],[-15202,-1081],[-15202,-1066]],1.09)
  parcel([[-15321,-1092],[-15294,-1108],[-15254,-1079],[-15229,-1105],
    [-15199,-1073],[-15269,-923],[-15322,-875]],meadow)
  parcel([[-15322,-873],[-15267,-915],[-15203,-1015],[-15168,-995],
    [-15127,-934],[-15165,-872],[-15243,-767],[-15322,-649]],hay)
  parcel([[-15242,-767],[-15165,-872],[-15125,-933],[-15089,-903],
    [-15063,-889],[-15182,-711]],pasture)
  parcel([[-15182,-711],[-15063,-889],[-15017,-863],[-14977,-817],
    [-15075,-646]],stubble)
  parcel([[-15243,-767],[-15182,-711],[-15075,-646],[-15128,-553],[-15321,-652]],meadow)
  quickset([[-15319,-872],[-15279,-906],[-15264,-921],[-15231,-977],[-15205,-1008.5]])
  quickset([[-15199,-1015],[-15177,-1004],[-15164.1,-998.7]])
  quickset([[-15161.6,-982],[-15145,-957],[-15128,-936]])
  quickset([[-15125,-926],[-15161,-870],[-15241,-767],[-15315,-657]],1.34)
  quickset([[-15121,-928],[-15093,-904],[-15068,-891]])
  quickset([[-15065,-880],[-15183,-712],[-15241,-767]])
  quickset([[-15059,-889],[-15020,-865],[-14977,-818],[-14958,-795],[-14915,-763]])
  quickset([[-14980,-809],[-15075,-645],[-15121,-555]],1.06)
  quickset([[-15179,-709],[-15075,-645]],1.39)
  fieldGate(-15128,-935,-15124,-930,-1.26)
  fieldGate(-15066,-890,-15061,-888,-1.03)
  fieldGate(-14977,-817,-14980,-812,-1.31)
  path([[-15203,-1019],[-15166,-997],[-15140,-957],[-15127,-935]],1.38)
  path([[-15124,-935],[-15082,-901],[-15054,-890],[-15025,-877],
    [-14999,-858],[-14961,-810],[-14937,-790]],1.78,{colour:'#af9b67',height:.034})
  pump(-15073.2,-870.6,-.977)
  path([[-15073,-871],[-15066,-881],[-15060,-895]],1.13)
  for(const p of [[-15289,-895,9],[-15230,-975,8],[-15184,-1006,8],[-15137,-949,8],
    [-15108,-918,8],[-15075,-898,7],[-15066,-879,10],[-15026,-863,7],[-15011,-855,8],
    [-14986,-828,7],[-14968,-807,10],[-15140,-907,9],[-15179,-844,7],[-15246,-763,9],
    [-15179,-711,7],[-14999,-778,8],[-15103,-828,10],[-15077,-650,9]])tree(g,...p)
  for(const [i,[x,z,yaw]] of [[-15127,-908,.6],[-15132,-901,.89],[-15119,-894,-.5],
    [-15113,-896,1.02],[-15121,-901,2.76],[-15101,-891,.93],[-15104,-898,.4]].entries()){
    cow(g,x,z,yaw,237+i,i*.537)
  }
}

// SP3507, FB from the smithy into 246, passage from the Square
// east between 249 and 339, and the narrow neck above the tail pool.
// The plate shows the crossings. Timber decks and piers are inferred.
const villageSpans=[
  [-15092,-1258,5,-13,1.75],
  [-14944,-1174,13,1,4.18],
  [-14850,-794,3,-11,3.27],
  // OS Oxfordshire XXXI.8/12. Crossing below The Crofts, Emma
  // Bridge (Oxfordshire Bridges Book, 1905, p.13 no.54), then the
  // F.B. across the dike at 320. The parapet and span types are inferred.
  [-15791,-2663,10,-5,5.38,dikeLevel,true],
  [-15525,-2133,10,-5,6.69,dikeLevel,true],
  // The path bends north at the final board of the Moors FB.
  // Stop the north handrail one stride short to clear the turn.
  [-15494,-2037,7.6,-3.8,1.66,dikeLevel,false,.84]
].map(([a,b,x,z,w,water=windrushLevel,stoneDeck=false,railCut=0])=>{
  const r=Math.hypot(x,z)
  const ground=k=>heightAt(...world(a+k*x,b+k*z))+.06
  return {a,b,c:x/r,s:z/r,r,w,ends:[ground(-1),ground(1)],level:water(b)+1.05,stoneDeck,railCut}
})
export {villageSpans as duckSpans}
function deckLevel({r,ends,level},x){
  return level+Math.max(0,(Math.abs(x)-r+4.6)/4.6)*(ends[Number(x>0)]-level)
}
function roadBridge(f,r,w,y){
  for(const [a,b] of [[-r,4.6-r],[4.6-r,r-4.6],[r-4.6,r]]){
    const slope=Math.atan2(y(b)-y(a),b-a)
    f.box((a+b)/2,(y(a)+y(b))/2-.17,0,Math.hypot(b-a,y(b)-y(a))+.01,.34,w,'#a89777',0,slope)
  }
  for(const k of sides){
    f.box(k*4.59,y(0)-1.59,0,1.48,2.79,w,stone)
    const z=k*(w/2-.23)
    f.box(0,y(0)+.23,z,9.18,1.02,.46,honey)
    f.box(0,y(0)+.78,z,9.29,.16,.58,trim)
    f.obstacle(0,z,9.33,.49)
    for(const j of sides){
      f.box(j*4.48,y(0)+.27,z,.61,1.37,.62,honey)
      f.box(j*4.48,y(0)+1,z,.78,.18,.8,trim)
    }
  }
}
function villageBridges(){
  for(const p of villageSpans){
    const {a,b,c,s,r,w}=p,f=site(0,0,a,b,Math.atan2(s,c))
    const y=x=>deckLevel(p,x)-f.height
    if(p.stoneDeck){
      roadBridge(f,r,w,y)
      continue
    }
    const n=Math.ceil(r/.27)
    for(let i=-n;i<n;i++){
      const x=r*i/n,u=x+r/n
      f.box((x+u)/2,(y(x)+y(u))/2-.072,0,Math.hypot(u-x,y(u)-y(x))-.008,.144,w,
        i%3?'#8e7454':'#81664b',0,Math.atan2(y(u)-y(x),u-x))
    }
    for(const k of sides){
      const z=k*(w/2-.082),end=r-(k<0?p.railCut:0)
      for(let j=-5;j<=5;j++){
        const x=j===5?end:j*r/5
        f.box(x,y(x)+.39,z,.135,1.4,.14,oak)
      }
      for(const [u,v] of [[-r,4.6-r],[4.6-r,r-4.6],[r-4.6,r]]){
        f.beam(u,y(u)-.2,z*.83,v,y(v)-.2,z*.83,.24,oak)
        const t=Math.min(v,end)
        for(const h of [.48,1.04])f.beam(u,y(u)+h,z,t,y(t)+h,z,.101,oak)
      }
      f.obstacle((end-r)/2,z,r+end,.15)
      const x=k*(r-5.22)
      f.box(x,y(x)-1.84,0,1.12,3.21,w+.31,honey)
      f.box(x,y(x)-.29,0,1.26,.24,w+.53,trim)
      for(const j of sides){
        f.box(k*2.56,y(0)-1.78,z*.79,.25,3.26,.28,oak)
        f.beam(k*2.56,y(0)-1.44,z*.79,k*(2.56+j*1.49),y(0)-.21,z*.79,.17,oak)
      }
    }
  }
}

// OS marks F.B. and Sl. at the head of the mill yard, beside 58.
// The bridge is aligned with the modelled eleven-metre reach. Timber
// trestles, lift screws and the planked approaches are interpretive.
const bridgeA=-14891.7,bridgeB=-845.5,bridgeTurn=-Math.atan(.24)
const c=Math.cos(bridgeTurn),s=Math.sin(bridgeTurn)
const water=windrushLevel(bridgeB)
export const millLevels={landing:[0,0],sill:water+1.21}
function bridgeHeight(x){
  const {landing,sill}=millLevels
  return sill+Math.max(0,(Math.abs(x)-6.5)/4.4)*(landing[Number(x>0)]-sill)
}

export function duckMillDeck(a,b){
  if(b< -2670||b> -780||a< -15803||a> -14842)return null
  for(const p of villageSpans){
    const u=a-p.a,v=b-p.b,x=p.c*u+p.s*v
    if(Math.abs(x)<=p.r&&Math.abs(v*p.c-u*p.s)<p.w/2)return deckLevel(p,x)
  }
  const A=a-bridgeA,B=b-bridgeB
  if(Math.abs(A)>12||Math.abs(B)>4)return null
  const x=c*A+s*B,z=c*B-s*A
  if(Math.abs(x)>10.9||Math.abs(z)>.97)return null
  return Math.max(heightAt(...world(a,b)),bridgeHeight(x))
}

function millFootbridge(){
  const f=site(0,0,bridgeA,bridgeB,bridgeTurn)
  for(const k of sides){
    millLevels.landing[Number(k>0)]=heightAt(...world(...f.point(k*10.9,0)))+.027
    millLevels.sill=Math.max(millLevels.sill,heightAt(...world(...f.point(k*6.5,0)))+.154)
  }
  const {landing,sill}=millLevels
  const y=sill-f.height
  for(let i=-25;i<25;i++){
    f.box((i+.5)*.26,y-.047,0,.253,.094,1.94,i%3?'#907051':'#80654b')
  }
  for(const k of sides){
    const end=landing[Number(k>0)]-sill
    const slope=Math.atan(k*end/4.4)
    f.box(k*5.98,y-1.57,0,1.39,2.33,2.84,honey)
    f.box(k*5.98,y-.384,0,1.52,.187,2.92,trim)
    f.box(k*8.7,y+end/2-.168,0,Math.hypot(4.4,end)+.051,.334,1.94,'#ab976f',0,slope)
    for(const side of sides){
      f.box(k*8.7,y+end/2-.046,side*.905,Math.hypot(4.4,end),.227,.122,oak,0,slope)
      f.obstacle(k*8.7,side*.905,4.4,.122)
      for(const u of [6.45,8.68,10.81])f.box(k*u,bridgeHeight(k*u)-f.height+.414,side*.905,.133,1.43,.135,oak)
      for(const h of [.55,1.059])f.beam(k*6.45,y+h,side*.905,k*10.81,y+h+end,side*.905,.084,oak)
    }
    f.box(0,y-.202,k*.697,13.02,.233,.211,oak)
    f.box(0,y+.036,k*.911,13.02,.149,.117,oak)
    f.obstacle(0,k*.911,13,.12)
    for(let j=-2;j<=2;j++)f.box(j*2.15,y+.416,k*.911,.131,1.42,.135,oak)
    for(const h of [.55,1.059])f.box(0,y+h,k*.911,12.9,.096,.107,oak)
    for(const u of [-2.15,2.15]){
      f.box(u,y-1.76,k*.723,.292,3.21,.289,oak)
      for(const sign of sides)f.beam(u,y-1.21,k*.72,u+sign*1.28,y-.221,k*.72,.15,oak)
    }
    f.box(k*2.15,y-.342,0,.293,.213,2.17,oak)
    f.box(k*4.2,y-.655,1.424,.252,4.42,.246,oak)
  }
  // Pair of stop gates below the footboard, facing the mill.
  f.box(0,y-.655,1.424,.262,4.42,.256,oak)
  f.box(0,y+1.46,1.424,8.93,.24,.264,oak)
  for(const k of sides){
    const x=k*2.1
    for(let j=0;j<6;j++)f.box(x,y-.57-j*.223,1.43,3.99,.213,.16,'#684e36')
    f.box(x,y-.483,1.43,3.92,.129,.206,iron)
    f.cyl(x,y+.746,1.43,.051,.051,2.52,iron,10)
    for(let j=0;j<12;j++)f.cyl(x,y+1.57+j*.029,1.43,.066,.066,.014,iron,10)
    f.cyl(x,y+1.99,1.43,.108,.108,.138,iron,10)
    f.box(x,y+2.06,1.43,.681,.069,.076,iron)
    f.cyl(x+.31,y+2.148,1.43,.04,.04,.221,oak,8)
  }
  path([[-14948,-813],[-14927,-831],[-14921,-848],f.point(-10.9,0)],1.59)
  path([f.point(10.9,0),[-14874,-847],[-14868,-836],[-14861.5,-831.28],
    [-14851.55,-835.96],[-14852.84,-838.01]],1.48)
}

// The water meadows on each side of the race. The sheet records an
// orchard enclosing the mill at 51 and a second in the Rectory garden
// at 136. Keep the back footway between plots 56 and 57 separate from
// the lane for carts. Mixed hedge, hurdle and ditch edges inferred.
function millMeadows(g){
  const bank={colour:'#687e42',height:.307}
  const track={colour:'#a49762',height:.066}
  parcel([[-15051,-941],[-15032,-923],[-15001,-934],[-14926,-924],
    [-14914,-928],[-14922,-974],[-14980,-983],[-15003,-1010]],pasture)
  parcel([[-15025,-885],[-15006,-907],[-14955,-913],[-14933,-892],[-14913,-825],
    [-14940,-811],[-14983,-862]],bank)
  parcel([[-14888,-957],[-14876,-873],[-14842,-877],[-14764,-912],[-14788,-977]],pasture)
  quickset([[-15005,-1009],[-14983,-985],[-14958,-977],[-14937,-973],[-14921,-972]],1.04)
  quickset([[-15030,-923],[-14993,-934],[-14965,-934],[-14952,-930]],1.17)
  quickset([[-14949,-929],[-14917,-922]],1.11)
  path([[-15031,-882],[-15014,-906],[-15003,-914],[-14986,-919],
    [-14955,-918],[-14949,-926],[-14918,-919],[-14911,-879],[-14909,-851]],1.35,track)
  fence([[-15027,-882],[-15010,-904],[-14998,-911],[-14957,-915]])
  fieldGate(-14957,-915,-14953,-918,-1.3)
  path([[-14955,-914],[-14940,-904],[-14929,-881],[-14923,-852],[-14915,-826]],1.95,bank)
  quickset([[-14937,-899],[-14929,-881],[-14922,-857]],.97)
  quickset([[-14921,-844],[-14914,-823]],.92)
  path([[-14874,-847],[-14842,-857],[-14798,-877],[-14768,-891]],1.43,track)
  // Island orchard between the overflow and the tailrace.
  parcel([[-14834,-861],[-14762,-898],[-14737,-864],[-14722,-841],
    [-14756,-842],[-14793,-820]],lawn)
  fence([[-14834,-862],[-14807,-828]])
  fieldGate(-14807,-828,-14804,-824,-1.17)
  path([[-14803,-827],[-14761,-853],[-14750,-871]],1.62,track)
  // Follow individual OS tree symbols where there is room between
  // banks. Canopies and the mix of standard fruit trees are inferred.
  for(const p of [[-14829,-866,7],[-14816,-872,6],[-14803,-881,7],[-14790,-888,7],
    [-14769,-896,6],[-14805,-861,6],[-14797,-871,6],[-14780,-878,7],[-14764,-883,6],
    [-14812,-851,7],[-14793,-848,6],[-14781,-863,6],[-14766,-864,6],[-14751,-872,6],
    [-14745,-857,7],[-14726,-853,7],[-14711,-849,6],[-14789,-834,7],[-14774,-842,6],
    [-14760,-852,7],[-15086,-934,6],[-15068,-929,6],[-15054,-943,6],[-15045,-932,7],
    [-15081,-914,6],[-15071,-909,7],[-15061,-919,5],[-15050,-917,7],[-15057,-904,6],
    [-15009,-920,8],[-14965,-930,8],[-14933,-902,9],[-14876,-917,8],[-14879,-932,9]])broadleaf(g,...p)
  // WODC pp.2,5,7. Willows and smaller scrub mark the course of
  // the Windrush in the pasture. Keep the bridge and millrace clear.
  for(const p of [[-14911,-865,9],[-14912,-834,8],[-14876,-875,8],[-14871,-831,6],[-14864,-877,8],
    [-14911,-930,7.47],[-14894,-901,8.73],[-14886,-805,7.63],[-14875,-792,5.23],
    [-14841,-798,5.77],[-14824,-801,6.72],[-14789,-802,8.91],[-14766,-839,7.26],
    [-14842,-876,9.24],[-14808,-892,7.16],[-14744,-896,8.53],[-14714,-878,8.47],
    [-14704,-842,6.68],[-14678,-842,8.7]])willow(g,...p)
  for(const [x,z,h] of [[-14896,-833,1.65],[-14895,-829,1.31],[-14881,-831,1.64],
    [-14881,-829,1.45],[-14884,-810,1.54],[-14884,-807,1.23],[-14876,-796,1.74],
    [-14870,-794,1.21],[-14843,-784,1.36],[-14840,-782,1.42],[-14840,-796,1.44],
    [-14802,-792,1.29],[-14891,-872,1.44],[-14881,-865,1.118],[-14872,-854,1.61],
    [-14870,-855,1.19],[-14854,-874,1.87],[-14853,-873,1.44]])shrub(site(0,0,x,z),0,0,h)
  for(const bank of [
    [[-14913,-947],[-14909,-911],[-14901,-863]],
    [[-14897,-834],[-14884,-807],[-14875,-796]],
    [[-14876,-875],[-14863,-876],[-14843,-873],[-14805,-891]],
    [[-14845,-798],[-14830,-800],[-14810,-806],[-14775,-831]],
    [[-14782,-809],[-14752,-830],[-14720,-827],[-14683,-828]]
  ])path(bank,2.81,{colour:'#697b3b',height:.356})
  quickset([[-15103,-931],[-15085,-937],[-15056,-950]],1.02)
  fence([[-15033,-922],[-15045,-898]])
  fieldGate(-15045,-898,-15047,-894,.91)
  parcel([[-15105,-925],[-15056,-949],[-15034,-922],[-15048,-895],[-15082,-905]],lawn)
  // The carriage drive enters through the gap in the roadside fence.
  path([[-15128,-947.2],[-15126,-953],[-15124.8,-957],[-15119,-960],[-15113,-964]],2.54)
  quickset([[-15099,-957],[-15096,-940]],.95)
  path([[-15088,-959],[-15079,-939],[-15068,-925],[-15054,-911]],1.24,track)
  dryWall([[-15071,-991],[-15056,-994],[-15045,-1004]],1.04)
  // 1899 sheet XXXII.13, south of road 251. Small L-shaped
  // field barn still present before its removal by 1921 (Cotswold
  // Archaeology, Land south of Standlake Road pp.30–31, fig.8).
  const field=villageRange('standlake-barn',[-14665.9,-708.6,-14658.8,-706.2],3.14,2.47,1.46,slab,
    {gableEnds:[1],source:'OS 1899 XXXII.13, Ashbrook A13 p.3',inferred:'Stable door and loft slit'})
  field.front.door({id:'yard-0',x:1.26,width:2.13,height:2.09,sill:gradedSill(field,1.26,2.13),paint:oak,kind:'boarded',paired:true})
  light(field.gables[1],'loft',0,2.68,.61,.702,false,1)
  const x=-field.w/2
  const shed=streetRange({id:'ducklington/standlake-store',period:1913,depth:2.32,eaves:2.13,
    from:field.point(x,2.32),to:field.point(x+2.31,2.32),roof:{rise:.81,cover:tile},wall:material('rubble',stone),
    source:'OS 1899 XXXII.13, Ashbrook A13 p.3',inferred:'Unlit store against field barn'})
  const sill=gradedSill(shed.front,0,1.19)
  shed.front.door({id:'yard-0',width:1.19,height:1.84,sill,paint:oak,kind:'boarded'})
  shed.front.box(0,sill-.21,.069,1.38,.278,.384,honey)
  path([[-14673,-725],[-14673,-713],[-14669,-706],[-14662,-705]],2.19)
  quickset([[-14894,-749],[-14899,-730],[-14934,-679],[-14965,-642],[-15002,-581]])
  quickset([[-14890,-749],[-14799,-748],[-14726,-735],[-14680,-719]])
  quickset([[-14669,-713],[-14667,-712]])
  quickset([[-14657,-709],[-14630,-699],[-14605,-683]])
  quickset([[-14708,-728],[-14730,-672],[-14765,-556]])
  quickset([[-14798,-764],[-14743,-757],[-14695,-744],[-14651,-727],[-14601,-703]])
  parcel([[-14888,-744],[-14796,-744],[-14711,-728],[-14769,-554],[-15008,-558]],
    {colour:'#ae9c64',height:.29})
  for(const p of [[-14894,-742,8],[-14935,-677,8],[-14816,-725,7],[-14753,-760,7],
    [-14719,-751,8],[-14707,-748,9],[-14692,-743,8],[-14678,-738,7],[-14626,-721,9]])tree(g,...p)
  // Both wells, the roadside pump and the detached store.
  parcel([[-14862,-765],[-14857,-786],[-14844,-782],[-14850,-766]],gravel)
  dryWall([[-14884,-787],[-14882,-778],[-14874.6,-774]],.81)
  stoneGate(-14874.6,-774,-14872.1,-772.68)
  dryWall([[-14872.1,-772.68],[-14857,-767]],.81)
  path([[-14873.3,-776.23],[-14873.35,-773.34],[-14877,-765]],1.416)
  for(const [x,z] of [[-14880,-777.8],[-14878,-776.6],[-14876.6,-776],[-14870,-772.9],[-14863,-770.4]]){
    shrub(site(0,0,x,z),0,0,1.013)
  }
  dryWall([[-14847,-767],[-14842,-776],[-14841,-781]],.93)
  beds(-14825,-767,-14817,-767,2)
  store('race-shed',[-14846.8,-775,-14844.8,-780],2.71,2.33,1.18,slab)
  windlass(-14809.7,-771.86,.156,true)
  pump(-14811.7,-739.7,-1.1)
  path([[-14812,-759],[-14811,-746],[-14812,-740]],1.21)
}

export function windlass(a,b,turn,covered=false){
  const well=site(0,0,a,b,turn)
  well.cyl(0,.317,0,.74,.78,1.17,honey,14)
  well.cyl(0,.91,0,.841,.841,.162,trim,14)
  well.cyl(0,.996,0,.61,.61,.017,'#332e29',14)
  well.obstacle(0,0,1.57,1.57)
  for(const k of sides)well.box(k*.703,1.64,0,.151,1.47,.149,oak)
  well.cyl(0,1.68,0,.121,.124,1.96,oak,12,pi/2)
  well.cyl(.16,1.68,0,.139,.139,.269,'#a18a60',14,pi/2)
  well.cyl(.131,1.292,.124,.017,.017,.782,'#a88b61',8)
  well.box(1.022,1.52,0,.073,.397,.065,iron)
  well.box(1.17,1.36,0,.297,.065,.066,oak)
  if(covered)pitch(well,0,2.24,0,2.04,1.79,.75,slab,oak)
}

// The sheet marks individual pumps and wells in the closes behind
// Church Street and the School. Set off the lettering into the open
// yard where obscured. Timber covers and paving are reconstructed.
function farmCourts(g){
  for(const p of [[-15273,-1205,.54],[-15182,-1165,.46],[-15162.61,-1123.49,-.66],
    [-15102,-1119,.76],[-15154.3,-1217,-.91],[-15119,-1230,-.91]])pump(...p)
  for(const p of [[-15289,-1325,.23],[-15274,-1257,-.67,true],[-15136,-1149,-.8],
    [-15143,-1105,-.84],[-15177,-1104,.72],[-15106,-1189.25,.21],
    [-15077,-1199,.29],[-15069,-1170,.24,true],[-15096,-1228,.39],
    [-15075.91,-1108.54,.72],[-15068,-1065,.75],[-15041.25,-1044.6,.79]])windlass(...p)
  // Plot 257. Recessed stable entrance and the returns of the two
  // inward-facing yards on the northern half of the bend.
  store('fork-store',[-15279.77,-1241.53,-15273.17,-1247.29],3.26,2.91,1.63,slab)
  store('fork-byre',[-15280,-1252.89,-15276.42,-1256.23],2.72,2.43,1.58)
  store('bend-yard',[-15292.77,-1352.48,-15290.5,-1357.42],3.36)
  store('bend-washhouse',[-15296.24,-1359.77,-15290.69,-1358.82],2.59)
  store('inn-pens',[-15302,-1314.22,-15296.65,-1312.62],2.63)
  dryWall([[-15286,-1357],[-15290.8,-1328.81]],.87)
  dryWall([[-15291.27,-1326.04],[-15294,-1310],[-15306,-1314]],.87)
  dryWall([[-15302,-1353],[-15295,-1351]])
  dryWall([[-15291,-1310],[-15258,-1298],[-15242,-1290]],.87)
  dryWall([[-15276,-1268],[-15270,-1263],[-15270,-1248],[-15275,-1240]],1.18)
  dryWall([[-15272,-1268],[-15260,-1295]])
  parcel([[-15302,-1351],[-15288,-1348],[-15294,-1314],[-15306,-1317]],gravel)
  parcel([[-15296,-1264],[-15274,-1280],[-15272,-1252],[-15283,-1246]],lawn)
  beds(-15285,-1330,-15280,-1347,4)
  beds(-15265,-1261,-15257,-1275,4)
  path([[-15313,-1319],[-15309.5,-1323],[-15301,-1322],[-15295,-1320.5],
    [-15293.32,-1327.84],[-15288.6,-1327.04],[-15286,-1349]],1.77)
  path([[-15305,-1270],[-15292,-1277],[-15281,-1275],[-15275,-1263]],1.76)
  dryWall([[-15258,-1232],[-15248.75,-1224.05]])
  parcel([[-15257,-1235],[-15246,-1246],[-15237,-1239],[-15248,-1226]],gravel)
  // The angled return of the court with a pump outside plot 180.
  cottage('lane-end',[-15295.12,-1191.31,-15289.41,-1187.77],4.92,4.28,2.55,'wdw','ww',slab,'l')
  store('lane-end-store',[-15294.23,-1198.78,-15297.4,-1194.27],3.09,2.74,1.64,slab)
  store('lane-end-shed',[-15280.45,-1202.41,-15276.9,-1206.47],3.39,2.53,1.56)
  dryWall([[-15277,-1182],[-15268.24,-1200.27]])
  dryWall([[-15296,-1189],[-15282,-1180],[-15273,-1179]])
  dryWall([[-15282,-1180],[-15289,-1163]])
  parcel([[-15295,-1197],[-15279,-1217],[-15257,-1210],[-15274,-1184]],gravel)
  path([[-15282,-1224],[-15279.5,-1222],[-15275.43,-1216.77],[-15275.74,-1214.36],
    [-15271,-1210],[-15275.1,-1205.5],[-15278,-1197]],1.77)
  quickset([[-15281,-1157],[-15240,-1129],[-15218,-1166],[-15211,-1179]],1.1)
  fieldGate(-15211,-1179,-15208,-1183,.96)
  quickset([[-15254,-1207],[-15229,-1196],[-15209,-1186]],.92)
  fence([[-15266,-1170],[-15241,-1147],[-15233,-1140]])
  // The broken range below Church Street and the Bell closes.
  // Small pig pens are inferred inside the enclosed yards.
  for(const [a,b,A,B] of [[-15268,-1183,-15262,-1190],[-15243,-1235,-15248,-1230]]){
    const f=run(a,b,A,B)
    parcel([f.point(-f.w/2,0),f.point(f.w/2,0),f.point(f.w/2,-3.1),f.point(-f.w/2,-3.1)],
      {colour:'#9c825a',priority:12,height:0})
    for(const x of [-f.w/2,0,f.w/2]){
      f.box(x,.374,-1.55,.261,1.124,3.11,honey)
      f.box(x,.94,-1.55,.321,.121,3.11,stone)
      f.obstacle(x,-1.55,.261,3.11)
    }
    f.box(0,.4,-3.11,f.w,1.23,.23,honey)
    f.box(0,1.058,-3.11,f.w+.29,.109,.31,stone)
    f.obstacle(0,-3.11,f.w,.23)
    for(const k of sides){
      for(const y of [.27,.61,.94])f.box(k*f.w/4,y,0,f.w/2,.113,.077,oak)
      f.box(k*f.w/4,.151,-.633,1.39,.291,.48,honey)
      f.box(k*f.w/4,.303,-.633,1.19,.019,.33,'#625444')
    }
    f.obstacle(0,0,f.w,.077)
  }
  store('close-shed',[-15201,-1174.8,-15196.46,-1182.42],3.57,2.58,1.62,slab)
  store('pump-shed',[-15178,-1157.42,-15174.30,-1155.90],3.0)
  store('west-gate-shed',[-15204,-1111,-15199,-1116.56],3.5,2.54,1.64,slab)
  dryWall([[-15200,-1172],[-15210,-1154],[-15231,-1127]])
  dryWall([[-15194.52,-1163.51],[-15197,-1159]])
  dryWall([[-15203.77,-1122.22],[-15194,-1133],[-15184.78,-1124.36]])
  dryWall([[-15196,-1135],[-15186,-1146],[-15179,-1140]])
  parcel([[-15199,-1171],[-15188,-1178],[-15160,-1164],[-15172,-1149],[-15192,-1158]],lawn)
  path([[-15141,-1169],[-15146.8,-1170.85],[-15150,-1167],[-15151.4,-1164.7],
    [-15152.96,-1162.34],[-15155.47,-1162.17],[-15159.8,-1163.7]],1.58)
  path([[-15180,-1186],[-15184.75,-1178.32],[-15195.75,-1158.32],[-15194,-1149],[-15216,-1120]],1.69)
  beds(-15214,-1138,-15202,-1158,5)
  beds(-15201,-1132,-15194,-1143,3)
  for(const p of [[-15278,-1356,8],[-15272,-1331,8],[-15284,-1316,7],[-15257,-1295,9],
    [-15267,-1251,7],[-15251,-1201,7],[-15266,-1176,6],[-15230,-1188,9],
    [-15204,-1163,7],[-15208,-1129,8],[-15190,-1144,6],[-15125,-1103,6]])tree(g,...p)
}

// East of the village. OS 25-inch plots 241–252, 338–340,
// 353–355. Use the mapped long boundaries of the floodplain and
// leave the rushy margins by the river. Field margins, planting
// colour and the treatment of unmarked gaps are interpretive.
function eastMeadows(g){
  const rough={colour:'#788949',height:.304}
  const field={colour:'#a39d56',height:.187}
  const earth={colour:'#ab9c62',height:.051}
  const wet={colour:'#657a42',height:.356}
  parcel([[-15289,-1314],[-15279,-1369],[-15216,-1394],[-15172,-1358],
    [-15225,-1282]],pasture)
  quickset([[-15283,-1374],[-15274,-1343],[-15237,-1329],[-15209,-1352]],.98)
  quickset([[-15266,-1304],[-15240,-1292],[-15229,-1287]],1.09)
  quickset([[-15197,-1340],[-15168,-1360],[-15151,-1342],[-15134,-1320]],1.27)
  parcel([[-15166,-1357],[-15131,-1319],[-15067,-1323],[-15042,-1289],
    [-15029,-1263],[-15074,-1256],[-15102,-1261],[-15139,-1301]],rough)
  path([[-15096,-1248],[-15060,-1238],[-15023,-1228],[-14976,-1212],[-14960,-1197]],1.62,earth)
  quickset([[-15162,-1324],[-15124,-1280],[-15102,-1259]],1.14)
  quickset([[-15088,-1250],[-15066,-1243],[-15034,-1233],[-15009,-1226]],.96)
  fence([[-15089,-1243],[-15048.75,-1230.92]])
  fence([[-15046.03,-1230.08],[-15023,-1223]])
  quickset([[-15069,-1223],[-15058,-1236]],.98)
  path([[-15046,-1233],[-15057,-1213],[-15063,-1205]],1.62,earth)
  parcel([[-15051,-1233],[-14956,-1212],[-14945,-1198],[-14969,-1192],
    [-15004,-1177],[-15021,-1192],[-15055,-1210]],pasture)
  quickset([[-15012,-1181],[-14986,-1195],[-14967,-1199],[-14946,-1199]],1.18)
  quickset([[-15003,-1155],[-14983,-1147],[-14965,-1134],[-14953,-1112],
    [-14952,-1076],[-14958,-1042],[-14977.25,-1013]],1.23)
  parcel([[-15027,-1150],[-15002,-1155],[-14967,-1135],[-14954,-1101],
    [-14964,-1044],[-14982,-1013],[-15012,-1046],[-15052,-1090],[-15015,-1135]],field)
  path([[-14938,-1184],[-14940,-1136],[-14932,-1100],[-14935,-1053],[-14929,-1015]],3.18,wet)
  path([[-14930,-1192],[-14917,-1168],[-14923,-1125],[-14922,-1080],[-14915,-993]],2.12,wet)
  for(const p of [[-15252,-1340,9],[-15234,-1332,6],[-15186,-1340,7],[-15153,-1331,9],
    [-15112,-1288,8],[-15090,-1257,9],[-15074,-1249,8],[-15059,-1232,8],
    [-15030,-1236,8],[-14965,-1204,9],[-14984,-1189,7],[-14995,-1149,9],
    [-14967,-1136,8],[-14956,-1112,8],[-14957,-1051,6],[-14973,-1019,9],
    [-14931,-1116,8],[-14934,-1069,7],[-14929,-1043,9],[-14926,-1009,7]])tree(g,...p)
  // Across the river. Narrow field strip by the eastern track and
  // the isolated hatched structure, interpreted as a small field shed.
  store('floodplain-store',[-14788,-1331,-14782,-1333],4.17,2.72,1.81,slab)
  parcel([[-14896,-1287],[-14811,-1315],[-14787,-1278],[-14883,-1208]],pasture)
  parcel([[-14886,-1193],[-14779,-1267],[-14762,-1232],[-14878,-1153]],field)
  parcel([[-14885,-1140],[-14740,-1184],[-14806,-1140],[-14776,-1071],
    [-14723,-982],[-14835,-947],[-14882,-1006]],rough)
  parcel([[-14803,-1137],[-14736,-1182],[-14702,-1123],[-14771,-1079]],pasture)
  parcel([[-14771,-1074],[-14699,-1122],[-14645,-1009],[-14721,-975]],field)
  quickset([[-14929,-1287],[-14810,-1327],[-14829,-1399]],1.15)
  quickset([[-14809,-1322],[-14796,-1280],[-14885,-1219]],1.03)
  quickset([[-14908,-1178],[-14841,-1220],[-14784,-1257]],1.12)
  quickset([[-14891,-1146],[-14876,-1141],[-14812,-1186],[-14765,-1232]],1.11)
  quickset([[-14760,-1224],[-14718,-1138],[-14695,-1091],[-14654,-1013]])
  quickset([[-14743,-1189],[-14807,-1141],[-14774,-1074],[-14722,-975]])
  quickset([[-14767,-1078],[-14706,-1123]],1.18)
  quickset([[-14841,-948],[-14725,-975],[-14657,-1008]],.94)
  path([[-14881,-1048],[-14851,-1046],[-14841,-1027],[-14808,-1015],
    [-14803,-989],[-14819,-971],[-14808,-959],[-14790,-963],[-14788,-927]],3.16,wet)
  for(const p of [[-14818,-1359,8],[-14801,-1313,7],[-14798,-1285,9],
    [-14832,-1254,9],[-14874,-1226,7],[-14868,-1179,8],[-14829,-1175,9],
    [-14789,-1210,9],[-14761,-1222,7],[-14740,-1182,9],[-14803,-1139,8],
    [-14775,-1088,9],[-14738,-1101,6],[-14708,-1126,9],[-14734,-997,8],
    [-14849,-1044,7],[-14812,-1018,9],[-14817,-969,7],[-14803,-958,7]])tree(g,...p)
}
