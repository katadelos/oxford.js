import {Color} from 'three'
import {facade} from '../../core/facade.js'
import {placed} from '../../core/placement.js'
import {gableFace} from '../../architecture/gable.js'
import {building} from '../../architecture/building.js'
import {streetRange,projection} from '../../architecture/stoneRange.js'
import {roofFootprint,roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {dormer} from '../../architecture/roofs/assembly.js'
import {archPath,section} from '../../architecture/profiles.js'
import {mouldings} from '../../architecture/nearby.js'
import {site} from '../../core/site.js'
import {run,face,gradedSill,pitch,pi,sides,iron,oak,trim} from '../../architecture/range.js'
import {boundary,rubble,tile,stoneSlate} from './wolvercotHouses.js'
import {material,masonry} from '../../architecture/materials.js'
import {hip} from './woodstockCentre.js'
import {hedge} from './duckWest.js'
import {cart} from './yarntonSands.js'
import {tree,broadleaf,willow} from '../../landscape/trees.js'
import {cow} from '../../activity/cattle.js'
import {path,parcel,pasture,gravel,clay} from '../../landscape/cover.js'

const honey='#c8b38f',slab='#837c6c',board='#65503a',grey='#747567',dark='#2d271f'

// OS 25-inch, parcel 135, c.1905. The farm straddles two levels, the
// eastern threshing barn some 4 m below the house. EA 1 m SP3211
// surface minus terrain gives surviving ridges of 8.0, 8.3 and 8.7 m.
function planks(f,x,w,h,split=false){
  f.box(x,h/2,.05,w,h,.1,board)
  f.box(x,h+.088,.048,w+.56,.176,.21,oak)
  const n=Math.ceil(w/.18)
  for(let i=1;i<n;i++)f.box(x+w*(i/n-.5),h/2,.106,.022,h,.023,oak)
  const count=w>2?2:1
  for(let i=0;i<count;i++){
    const u=x+(i-.5*(count-1))*w/count,l=w/count
    for(const t of (split?[.11,.42,.59,.91]:[.2,.82])){
      f.box(u,h*t,.12,l*.93,.074,.032,iron)
      f.cyl(u-l*.4,h*t,.153,.044,.044,.06,iron,6,0,pi/2)
    }
    if(split)f.box(u,h*.5,.12,l,.063,.04,dark)
    if(i)f.box(x,h/2,.11,.044,h,.032,dark)
  }
}

// NHLE 1053432, Manor Farmhouse. South openings and attic lights
// after D. Hitchborne, Geograph 3692481, looking north across graves.
// Earlier stone slates and north eaves inferred beneath the C20 changes.
const root='minster-lovell/manor-farm/'
const wall=material('rubble',honey),paint=material('paint',grey)
function farmRange(id,from,to,depth,eaves,rise,cover,source,buildRoof){
  return streetRange({id:root+id,from,to,depth,eaves,wall,gableEnds:[-1,1],
    period:1905,source:'OS SP3211/135, '+source,inferred:'Unrecorded doors and secondary lights',
    roof:{kind:'pitched',rise,cover:material(cover===tile?'tile':'slate',cover)}},undefined,buildRoof)
}

function casement(f,id,x,y,width,height,lights,rows=3){
  f.opening({id,kind:'casement',x,y,width,height,lights,rows,trim:paint})
  f.box(x,y+height/2+.067,.014,width+.336,.134,.163,trim)
  if(lights>1)f.box(x-width/2+width/lights,y-.023,-.025,.021,.151,.048,iron)
}

function boarded(f,id,x,w,h,split=false,sill=gradedSill(f,x,w)){
  f.aperture({x,width:w,base:sill,top:sill+h})
  f.part(id,{kind:'entrance',x,width:w,y:sill+h/2,height:h,sill})
  const q=placed(f,x,-.144,0,sill)
  planks(q,0,w,h,split)
  q.box(0,-.086,.19,w+.123,.177,.433,trim)
  for(const k of sides)q.box(k*(w/2-.034),h/2,.065,.067,h,.154,oak)
  return q
}

const attic=[-4.85,-.67,3.55]
function houseRoof(f,{width,depth,eaves,rise}){
  const pitch=rise/(depth/2+.09)
  const openings=attic.map(x=>dormer(f,{x,z:-1.338,y:eaves+pitch*1.428,pitch,opening:1.282,
    lift:1.031,rise:.691,headRise:0,colour:new Color('#c8b990')}))
  for(const k of sides){
    const x=k*(width/2-.43)
    openings.push({plan:roofFootprint({x,z:-depth/2,width:.76,depth:1.02})})
    masonry(f,x,7.58,-3.825,.76,2.45,1.02,honey)
    if(k>0)masonry(f,x,8.58,-3.825,.71,.91,.91,'#975b44',0,'brick')
    f.box(x,k>0?9.04:8.84,-3.825,.92,.16,1.14,trim)
    f.cyl(x,k>0?9.36:9.16,-3.825,.15,.19,.61,'#986348',8)
    f.flue(x,k>0?9.66:9.46,-3.825)
  }
  roofPlanes(f,{wings:[{width:width+.148,depth:depth+.18,z:-depth/2,y:eaves,rise},
    {x:5.42,z:-depth+.028,width:2.66,depth:4.014,y:5.038,rise:1.606,yaw:pi/2}],
    colour:slab,thickness:.095,openings})
  for(const z of [0,-depth]){
    const plane=face(f,0,z,z?pi:0)
    plane.cyl(0,4.927,.114,.059,.059,width+.058,iron,8,pi/2)
    plane.cyl(6.39,2.44,.114,.045,.045,4.923,iron,8)
    plane.cyl(6.39,4.864,.114,.114,.052,.148,iron,8)
  }
}

function farmhouse(){
  const {front:f,rear:n,model}=farmRange('house',[-18610,-4901.4],[-18594.8,-4906.4],
    7.65,5.03,2.96,slab,'NHLE 1053432, Geograph 3692481',houseRoof)
  for(const [i,[x,y,w,h,m]] of [
    [-5.16,1.63,1.41,1.24,3],[-5.16,3.92,1.36,.99,3],
    [-2.26,1.61,.83,1.09,2],[-.24,1.58,.53,1.02,1],[-.79,3.58,.87,.97,2],
    [1.37,2.92,.88,1.1,2],[4.74,1.57,1.42,1.24,3],[4.74,3.92,1.38,1.04,3],
  ].entries())casement(f,'churchyard-'+i,x,y,w,h,m,m===1?3:2)
  // Shallow blocking set behind the old semicircular arch. The stone
  // rolls run right to the ground beside the westernmost casement.
  const gate=face(f,-6.91,0)
  f.aperture({x:-6.91,width:1.358,base:-.07,top:2.38})
  masonry(gate,0,1.155,-.113,1.358,2.45,.09,'#b5a383')
  const draw=mouldings(gate,520),stone=new Color(trim)
  section([[-.68,-.062],...archPath(0,1.685,.68,.68,false),[.68,-.062]],
    [[-.043,-.107],[-.043,.014],[0,.078],[.074,.078],[.123,.023],[.169,.023],[.169,-.047]],
    (...q)=>draw(stone,...q))
  for(const k of sides)gate.box(k*.758,1.694,.049,.266,.105,.189,trim)
  attic.forEach((x,i)=>f.part('dormer-'+i,{kind:'dormer',x,y:6.625,width:1.282,height:1.033}))
  const bay=projection(model,'projecting-bay',face(n,-5.42,1.04),{
    width:3.86,depth:1.04,base:-1.11,top:5.038,wall})
  bay.block(0,-.519,3.86,1.038)
  bay.gable(0,5.038,-.091,.221,1.606,3.864,wall,pi/2)
  for(const [i,y] of [1.64,3.79].entries()){
    bay.opening({id:'sash-'+i,kind:'sash',x:0,y,width:1.36,height:1.63,lights:3,rows:4})
    for(const k of sides)bay.box(k*.638,y-.074,.014,.054,.166,.066,trim)
  }
  for(const [i,[u,v,w,m]] of [[.63,1.47,1.41,3],[1.26,3.67,1.04,2],[4.97,1.46,1.85,3],[5.33,3.71,1.3,2]].entries())
    casement(n,'yard-'+i,u,v,w,1.32,m)
  const p=face(n,-1.8,0)
  const leaf=boarded(n,'ribbed',-1.8,1.58,2.16)
  for(let i=-3;i<=3;i++)leaf.box(i*.212,1.08,.137,.057,2.12,.07,oak)
  leaf.cyl(.544,1.121,.191,.079,.079,.067,iron,10,0,pi/2)
  for(const k of sides){
    masonry(p,k*1.12,1.01,1.66,.37,2.83,.39,honey)
    p.obstacle(k*1.12,1.66,.37,.39)
    p.box(k*1.12,2.39,1.66,.53,.15,.54,trim)
    p.box(k*1.12,2.51,.97,.19,.14,2,oak)
    p.beam(k*1.12,1.91,1.64,k*.58,2.48,1.64,.11,oak)
  }
  hip(face(p,0,1.95),2.66,2.04,2.57,1.01,slab)
  p.box(0,.015,.55,2.27,.23,1.1,'#a89a81')
  // Attached low kitchen, then a dog-leg along the churchyard wall.
  const wing=farmRange('kitchen',[-18594.8,-4906.4],[-18587.4,-4909.3],5.35,3.21,2.04,stoneSlate,'Geograph 3692481')
  casement(wing.front,'kitchen',-1.11,1.33,1.44,1.25,3)
  boarded(wing.rear,'door',-1.7,1,2.02)
  casement(wing.rear,'pantry',1.48,1.51,.796,.838,2,2)
  const elbow=farmRange('back-wing',[-18593.3,-4903.8],[-18590.2,-4896],4.377,2.764,1.821,stoneSlate,'S side of house')
  casement(elbow.front,'low',-1.986,1.306,.814,1.027,2,2)
  boarded(elbow.rear,'wash-door',.88,1.04,1.964)
  const leg=farmRange('return',[-18586.15,-4897.55],[-18583.5,-4898.5],2.48,2.26,1.045,stoneSlate,'S side of house')
  boarded(leg.rear,'store',0,.888,1.845)
}

// NHLE 1367717 and RCHME SP 31 SW 43. Keep a cart-width route
// through the projecting midstrey and opposed doors. The sliding doors
// in the northern half postdate this reconstruction. Bay spacing inferred.
function threshingBarn(){
  const f=run(-18531.7,-4907,-18520.7,-4876.1),w=f.w,d=8.57,h=4.63,r=4.04
  const centre=4.13,gap=3.93
  const rear=face(f,0,-d,pi),a=centre-gap/2,b=centre+gap/2
  const outline=[[-w/2,0],[a-.5,0],[a-.5,4.64],[b+.5,4.64],[b+.5,0],
    [w/2,0],[w/2,-d],[-w/2,-d]]
  const model=building(f,{id:root+'threshing-barn',width:w,depth:d,eaves:h,wall,period:1905,
    outline:outline.map(p=>f.survey(...p)),source:'OS SP3211/135, NHLE 1367717, RCHME SP31 SW 43',
    inferred:'Bay spacing, vent heights and extent of surviving roof'})
  const cut=(g,id,width,depth)=>{
    g.cut=facade(g,width,h,-1.67,wall,depth)
    return model.elevation(id,g,{width,base:-1.67})
  }
  function slit(p,id,x,y,width,height){
    p.aperture({x,width,base:y-height/2,top:y+height/2})
    p.part(id,{kind:'vent',x,y,width,height})
    p.box(x,y+height/2+.059,.008,width+.237,.112,.18,trim)
  }
  f.footprint(0,-d/2,w,d)
  for(const [k,g] of [[1,f],[-1,rear]]){
    const p=cut(g,k>0?'yard':'field',w,.6)
    p.aperture({x:centre*k,width:gap,base:-1.67,top:h})
    p.part('cartway',{kind:'passage',x:centre*k,y:2.02,width:gap,height:4.04})
    for(const [x,X] of [[-w/2,a],[b,w/2]]){
      p.obstacle(k*(x+X)/2,-.3,X-x,.6)
      p.box(k*(x+X)/2,4.582,.016,X-x,.169,.169,stoneSlate)
    }
    p.box(centre*k,h-.291,-.289,gap+.397,.582,.578,board)
    // Clear of the pre-Romanesque rear spurs. Keep daylight from
    // the long slit to the inside of the open threshing floor.
    for(const [i,x] of [-14.26,-9.61,-4.84,-.333,9.184,13.676].entries()){
      if(k<0&&i===2)continue
      for(const y of [1.617,3.477])slit(p,'vent-'+i+'-'+y,k*x,y,.142,.742)
    }
    const q=face(f,k*w/2,-d/2,k*pi/2)
    const end=cut(q,'gable-'+k,d-1.21,.56)
    end.obstacle(0,-.28,d-1.21,.56)
    for(const u of [-2,0,2])for(const y of [1.86,3.72])slit(end,'vent-'+u+'-'+y,u,y,.14,.81)
    const upper=face(q,0,0)
    gableFace(upper,{width:d,eaves:h,base:h,rise:r,wall})
    const head=model.elevation('loft-'+k,upper,{width:d,base:h,top:h+r})
    slit(head,'owl-hole',0,6.05,.47,.89)
  }
  roofPlanes(f,{wings:[{width:w+.23,depth:d+.32,z:-d/2,y:h,rise:r},
    {x:centre,z:.794,width:8.614,depth:gap+1.294,y:4.245,rise:2.42,yaw:pi/2,hip:[2.523,0]}],
    colour:slab,thickness:.133,lining:'#65503a'})
  for(const k of sides)for(const u of [.31,.68])
    f.box(0,h+u*r-.21,-d/2+k*(d/2)*(1-u),w,.2,.21,oak)
  for(let i=1;i<7;i++){
    const x=(i/7-.5)*w
    f.box(x,6.16,-d/2,.18,.22,4.79,oak)
    f.box(x,7.52,-d/2,.156,.136,2.087,oak)
    for(const k of sides){
      const z=-d/2+k*(d/2-.36)
      f.beam(x,4.47,z,x,h+r-.22,-d/2,.2,board)
      f.beam(x,3.97,z,x,6.07,-d/2+k*1.44,.15,oak)
    }
  }
  for(const x of [-13.89,-9.41,-6.95,-1,7.12,11.63,15.46]){
    const early=x<0,b=early?1.21:.82
    masonry(rear,x,1.16,b/2,early?1.13:.85,3.37,b,honey)
    rear.box(x,2.91,b/2,.99,.18,b+.12,stoneSlate,0,0,.27)
    rear.obstacle(x,b/2,1.09,b)
  }
  const m=face(f,centre,4.64)
  for(const k of sides){
    const u=k*(gap/2+.25)
    if(k<0){
      const q=face(m,u-.25,-2.32,-pi/2)
      q.cut=facade(q,4.64,4.235,-1.42,wall,.5)
      const p=model.elevation('midstrey',q,{width:4.64,base:-1.42,top:4.235})
      boarded(p,'wicket',-.46,1.02,2.07)
      p.box(-.46,1.119,-.436,1.021,2.391,.128,board)
    }else masonry(m,u,1.62,-2.32,.5,5.2,4.64,honey)
    m.block(u,-2.32,.5,4.64)
    // Doors folded against the inside wall, iron straps on each face.
    for(const q of [face(m,k*1.81,-1.02,-k*pi/2),face(f,centre+k*1.81,1.08-d,-k*pi/2)]){
      planks(q,0,1.97,3.83)
      q.obstacle(0,0,1.97,.23)
    }
  }
  m.box(0,4.05,-.19,gap+.44,.32,.4,oak)
  for(const k of sides){
    m.beam(k*1.931,3.431,-.367,k*1.373,3.926,-.367,.143,oak)
    m.box(k*1.967,2.01,-.213,.2,4.201,.258,oak)
    m.beam(k*2.349,4.184,-2.115,0,6.426,-2.115,.194,oak)
  }
  m.box(0,5.362,-2.115,2.42,.142,.165,oak)
  const annexe=farmRange('barn-north',[-18533.4,-4911.8],[-18531.7,-4907],8.62,3.04,2.51,stoneSlate,'North lean-to')
  boarded(annexe.front,'store',-.394,1.736,2.539)
  casement(annexe.ends[-1],'gable',1.97,1.705,.917,.844,2,2)
}

// NHLE 1053433. Four-bay tile shed, medieval barn and lofted stable,
// stepped down the diagonal side of the yard. NHLE 1367718 granary.
function stableYard(){
  const shed=farmRange('tile-shed',[-18580.1,-4952.3],[-18571.15,-4940.65],4.31,2.82,1.62,tile,'NHLE 1053433')
  for(let i=0;i<4;i++){
    const u=(i-1.5)*shed.front.w/4
    if(i===1)boarded(shed.front,'door',u,1.82,2.33)
    else casement(shed.front,'light-'+i,u,1.51,1.22,1,2,2)
  }
  const n=farmRange('west-barn',[-18572.65,-4939.6],[-18565.1,-4929.2],7.23,4.54,3.68,stoneSlate,'NHLE 1053433')
  for(const p of [n.front,n.rear]){
    boarded(p,'threshing',0,3.33,3.86)
    for(const k of sides)for(const y of [1.72,3.39]){
      p.aperture({x:4.2*k,width:.147,base:y-.355,top:y+.355})
      p.box(4.2*k,y,-.131,.147,.71,.037,dark)
    }
  }
  const s=farmRange('stable',[-18565.1,-4929.2],[-18559.7,-4921.93],8.97,3.33,4.34,slab,'NHLE 1053433')
  boarded(s.front,'split',0,1.46,2.41,true)
  for(const k of sides)casement(s.front,'light-'+k,k*2.81,1.64,1.14,1.03,2,2)
  const end=s.ends[1]
  boarded(end,'stable-end',0,1.16,2.15)
  const hatch=boarded(end,'loft',0,1.26,1.53,false,3.38)
  hatch.box(0,-.056,.19,1.48,.084,.475,oak)
  const tack=farmRange('stable-return',[-18558.2,-4919.8],[-18554.9,-4922.1],2.701,2.525,1.219,tile,'Stable return')
  boarded(tack.front,'stable-store',-.453,1.107,2.03)
  const g=farmRange('granary',[-18563,-4908.8],[-18556.7,-4910.7],5.36,3.35,2.81,stoneSlate,'NHLE 1367718')
  boarded(g.ends[1],'granary-end',0,1.25,2.27)
  g.front.aperture({x:-1.45,width:1.23,base:1.405,top:2.275})
  g.front.box(-1.45,1.84,-.135,1.23,.87,.034,dark)
  for(const x of [-2.019,-1.45,-.881])g.front.box(x,1.84,-.039,.091,.98,.166,board)
  g.front.box(-1.45,2.33,.04,1.66,.17,.17,oak)
}

// Missing ranges follow the stippled outlines. Open bays, doors, yard
// surfaces, loose equipment and the pump at P are interpretations.
function sheds(id,a,b,A,B,d,h){
  const p=run(a,b,A,B),w=p.w,n=Math.round(w/3.75)
  const range=building(p,{id:root+id,width:w,depth:d,eaves:h,wall,period:1905,
    source:'OS SP3211 135',inferred:'Open front and bay span'})
  const g=range.elevation('cart-side',p)
  for(const k of sides){
    const x=k*(w/2-.135)
    masonry(p,x,h/2-.476,-d/2,.271,h+.952,d-.206,rubble)
    p.obstacle(x,-d/2,.271,d-.206)
  }
  pitch(p,0,h,-d/2,w,d,d*.38,stoneSlate,rubble)
  masonry(p,0,h/2-.6,-d+.23,w,h+1.2,.46,honey)
  p.obstacle(0,-d+.23,w,.46)
  p.footprint(0,-d/2,w,d)
  p.box(0,h-.11,-.16,w,.26,.24,board)
  for(let i=0;i<=n;i++){
    const x=(i/n-.5)*(w-.32)
    if(i<n)g.part('bay-'+i,{kind:'passage',x:x+(w-.32)/n/2,y:(h-.28)/2,width:(w-.32)/n-.22,height:h-.28})
    p.box(x,h/2-.43,-.16,.22,h+.86,.21,oak)
    p.obstacle(x,-.16,.24,.23)
    p.box(x,.11,-.16,.39,.52,.38,trim)
    for(const k of sides)if(i+(k+1)/2>0&&i+(k+1)/2<=n)
      p.beam(x,h-.9,-.16,x+.69*k,h-.18,-.16,.14,board)
  }
}
// SP3211 plot 135. The little western buildings are separated by
// a length of garden wall. The strip south of the granary divides
// into short enclosures, with one conspicuously narrow central cell.
// Their use as pens and the covered feeding bays are conjectural.
function serviceCourts(){
  const small=farmRange('garden-store',[-18614.8,-4936.3],[-18611.2,-4937.4],3.52,2.31,1.224,tile,'West wall')
  boarded(small.front,'garden',.39,.904,1.829)
  const store=farmRange('yard-loft',[-18604.8,-4938.6],[-18599.3,-4940.5],4.893,3.177,1.838,stoneSlate,'North wall')
  boarded(store.front,'cart',-.217,2.566,2.661)
  boarded(store.ends[-1],'loft',0,1.023,1.104,false,3.043)
  sheds('west-shed',-18589.8,-4929.2,-18595.2,-4941.9,4.18,2.97)
  const north=farmRange('north-store',[-18591.8,-4939.2],[-18583.8,-4942.8],4.03,2.7,1.572,tile,'North wall')
  boarded(north.front,'door',-2.436,1.115,2.111)
  casement(north.front,'light',.536,1.566,1.382,.872,2,2)
  // Cover facing the upper yard, with a second, lower eaves line
  // towards the open paddock. Keep the lane to the Hall clear.
  sheds('south-shed',-18568.5,-4909,-18577.5,-4905.8,4.973,2.86)
  const feed=farmRange('feed-store',[-18564.55,-4910.42],[-18568.5,-4909],4.89,3.43,1.866,slab,'South range')
  boarded(feed.front,'feed-door',.126,1.463,2.134)
  casement(feed.front,'light',-1.363,1.712,.576,.736,1,2)
  const wing=farmRange('east-store',[-18561.7,-4905.2],[-18557.3,-4906.8],3.682,2.705,1.361,slab,'Granary annexe')
  boarded(wing.ends[1],'end',.109,1.153,2.022)
  const line=run(-18574.3,-4897.9,-18560.8,-4903.2)
  const divisions=[0,3.114,5.472,6.906,10.438,line.w]
  const z=-1.868
  line.footprint(0,z,line.w,3.736)
  masonry(line,0,.917,-3.594,line.w,3.633,.29,honey)
  line.obstacle(0,-3.594,line.w,.29)
  line.box(0,2.429,z,line.w+.24,.114,4.143,tile,0,0,.248)
  line.box(0,1.871,-.124,line.w,.173,.168,oak)
  for(const [i,t] of divisions.entries()){
    const x=t-line.w/2
    masonry(line,x,.117,1.451,.241,1.669,2.909,rubble)
    line.box(x,.965,1.451,.271,.108,2.952,stoneSlate)
    line.obstacle(x,1.451,.241,2.909)
    line.box(x,.707,-.14,.195,2.533,.187,oak)
    line.obstacle(x,-.14,.195,.187)
    if(!i)continue
    const span=t-divisions[i-1],u=x-span/2
    for(const y of [.282,.641,.901])line.box(u,y,2.863,span,.091,.117,board)
    line.beam(x-.216,.821,2.924,x-span+.203,.294,2.924,.076,oak)
    line.obstacle(u,2.863,span,.136)
    line.box(u,.078,-2.871,span-.251,.508,.581,rubble)
    line.box(u,.338,-2.871,span-.426,.021,.451,dark)
    line.obstacle(u,-2.871,span-.251,.581)
  }
  sheds('pump-shed',-18526,-4950,-18511.9,-4926.8,4.41,2.83)
}

function pump(){
  const p=site(0,0,-18519.1,-4938,.99)
  p.cyl(0,.73,0,.139,.173,1.68,iron,10)
  for(const y of [.29,1.13,1.51])p.cyl(0,y,0,.18,.18,.08,grey,10)
  p.beam(0,1.45,0,-.48,1.36,0,.09,iron)
  p.beam(-.48,1.36,0,-.78,.93,0,.07,iron)
  p.cyl(.23,.98,0,.072,.072,.46,iron,9,pi/2)
  p.cyl(.44,.91,0,.081,.081,.21,iron,9)
  p.box(.94,.07,0,1.41,.53,.78,rubble)
  p.box(.94,.34,0,1.14,.03,.56,'#657971')
  p.obstacle(.49,0,2.39,.85)
}

// OS SP3211 plots 137 and 133. Dotted edges, small stools and marsh
// tufts west of the ruins. Reserve the clear water surface for the
// fishpond east of the brook. Species and fringe widths inferred.
function pondMeadow(g){
  parcel([[-18663,-4817],[-18590,-4846],[-18571,-4803],[-18615,-4781],[-18648,-4752]],pasture)
  parcel([[-18652,-4802],[-18650,-4808],[-18597,-4813],[-18590,-4807],[-18590,-4800],
    [-18643,-4781],[-18650,-4788]],{colour:'#687042',height:.44,priority:2})
  hedge([[-18650,-4753],[-18663,-4817],[-18616,-4835]],1.17)
  for(const p of [[-18655,-4813,9.7],[-18628,-4821,8],[-18601,-4837,8.2],[-18587,-4821,7.6],
    [-18582,-4798,7],[-18604,-4789,8.5],[-18624,-4775,7.9],[-18643,-4774,9.3],
    [-18636,-4780,5.5],[-18589,-4805,4.1],[-18476,-4845,6.7],[-18422,-4763,5.6]])broadleaf(g,...p,true)
  for(const p of [[-18633,-4807,5.8],[-18646,-4784,7.7],[-18486,-4811,6.2],
    [-18445,-4777,7.4],[-18387,-4762,6.2]])willow(g,...p)
  for(const [a,b,n] of [[-18637,-4793,9],[-18604,-4808,11],[-18631,-4806,8],
    [-18435,-4786,9],[-18434,-4769,13],[-18395,-4782,7],[-18390,-4764,8]]){
    for(let i=0;i<n;i++){
      const f=site(0,0,a+i*.52,b+1.18*Math.sin(i*2.4),i*1.6)
      const h=.8+.23*Math.sin(i*4)
      for(const k of sides){
        f.beam(0,-.32,0,k*.13,h,.18*k,.052,'#848043')
        f.beam(.12,-.24,.13,k*.36,h*.64,.37,.073,'#777937')
      }
      f.cyl(.13,h-.08,.18,.042,.045,.17,'#695235',5)
    }
  }
}

// OS 25-inch 117, 131–134 and 173–175. The drive crosses the
// orchard boundary at the bend. The double line of trees by Doctor's
// Ditch ends short of the footpath. Crops and grazing are illustrative.
function homeFields(g){
  const hay={colour:'#a19e60',height:.34,priority:-3}
  const meadow={colour:'#80934f',height:.26,priority:-2}
  parcel([[-18637,-5001],[-18583,-5038],[-18527,-4952],[-18581,-4947],
    [-18635,-4942]],meadow)
  parcel([[-18577,-5045],[-18530,-5087],[-18471,-5133],[-18330,-5217],
    [-18257,-5100],[-18349,-4966],[-18467,-4869]],hay)
  parcel([[-18464,-4867],[-18350,-4957],[-18253,-5093],[-18186,-5025],
    [-18244,-5015],[-18320,-4901],[-18387,-4871],[-18463,-4852]],meadow)
  parcel([[-18456,-4842],[-18423,-4846],[-18349,-4872],[-18313,-4894],
    [-18243,-5004],[-18184,-5012],[-18131,-4841],[-18245,-4801],
    [-18335,-4802],[-18470,-4838]],meadow)
  parcel([[-18773,-4750],[-18717,-4764],[-18653,-4732],[-18581,-4773],
    [-18403,-4726],[-18360,-4639],[-18495,-4601],[-18584,-4602],
    [-18766,-4571]],hay)
  for(const line of [
    // Leave openings for the diagonal public path towards Curbridge.
    // Field edge stations at the two crossings are inferred.
    [[-18578,-5045],[-18563.4,-5021.48]],
    [[-18560.9,-5017.45],[-18524,-4958]],
    [[-18466,-4867],[-18355,-4960],[-18260.44,-5086.7]],
    [[-18249,-5092],[-18190,-5022],[-18130,-4847]],
    [[-18772,-4570],[-18701,-4574],[-18587,-4599],[-18500,-4599],[-18359,-4634]],
    [[-18359,-4634],[-18390,-4738]],
    [[-18482,-5134],[-18508,-5152],[-18674,-5212]],
  ])hedge(line,1.09)
  for(let i=0;i<9;i++){
    const a=-18184+i*6.88,b=-5004+i*19.23
    broadleaf(g,a,b,10.7+1.8*Math.sin(i*4.1),true)
    tree(g,a+4.1,b+2.24,8.6+1.1*Math.cos(i*3.65))
  }
  for(let i=0;i<7;i++)broadleaf(g,-18518+i*7.14,-5113-i*5.54,8.3+2.8*Math.sin(i),true)
  for(const [i,[a,b]] of [[-18418,-4819],[-18410,-4816],[-18401,-4815],[-18393,-4820],
    [-18376,-4832],[-18367,-4830],[-18363,-4836]].entries())cow(g,a,b,1.64*i,823+i,.56*i)
}

function stackyard(){
  cart(-18550,-4893,-18549.3,-4891)
  cart(-18594,-4928,-18592,-4927.9)
  // Circular ricks set back from the north entrance of the barn.
  for(const [x,z,h,r] of [[-18542,-4916,3.6,2.27],[-18537,-4918,2.84,1.75]]){
    const f=site(0,0,x,z)
    f.cyl(0,h*.38,0,r,r*.91,h*1.24,'#aa884d',15)
    f.cyl(0,h+.97,0,.36,r+.22,2.14,'#997345',15)
    f.obstacle(0,0,r*1.75,r*1.75)
    for(let j=0;j<10;j++){
      const u=Math.cos(j*pi/5),v=Math.sin(j*pi/5)
      f.beam(.29*u,h+2.09,.29*v,(r+.25)*u,h-.09,(r+.25)*v,.043,board)
    }
  }
}

export function minsterFarm(g){
  farmhouse()
  threshingBarn()
  stableYard()
  homeFields(g)
  pondMeadow(g)
  stackyard()
  serviceCourts()
  pump()
  parcel([[-18598,-4927],[-18581,-4947],[-18560,-4920],[-18579,-4906],[-18598,-4908]],clay)
  parcel([[-18560,-4901],[-18531,-4909],[-18521,-4876],[-18545,-4867]],pasture)
  parcel([[-18556,-4950],[-18529,-4951],[-18513,-4926],[-18535,-4914]],pasture)
  path([[-18618,-4907],[-18608,-4915],[-18593,-4920],[-18581,-4925],[-18569,-4934]],3.17)
  path([[-18624,-5009],[-18601,-4975],[-18584,-4949],[-18581,-4925],[-18576,-4917],
    [-18565,-4918.2],[-18559.3,-4918],[-18554,-4916],[-18553,-4910],
    [-18543,-4881],[-18529,-4886.1],[-18513,-4891.9]],3.21,{...gravel,colour:'#ac9874'})
  path([[-18609,-4916],[-18603,-4912]],1.47)
  path([[-18544,-4880],[-18528,-4886.4],[-18515,-4891]],3.87,clay)
  path([[-18553,-4910],[-18543,-4912],[-18528,-4924],[-18519,-4937]],2.42)
  boundary([[-18636,-4940],[-18615,-4940]],1.23)
  hedge([[-18636,-4940],[-18637,-4971],[-18640,-4999]],1.21)
  boundary([[-18619,-4910.2],[-18624,-4926],[-18596.56,-4936.1]],1.32)
  boundary([[-18615,-4940],[-18587,-4948]],1.43)
  boundary([[-18593.8,-4927.7],[-18591.95,-4923.08]],1.44)
  boundary([[-18590.15,-4918.59],[-18587.39,-4911.56]],1.44)
  boundary([[-18588,-4896.2],[-18573.9,-4860.5]],1.56)
  boundary([[-18573.6,-4895.4],[-18570.5,-4887],[-18568.4,-4860.6]],1.48)
  boundary([[-18559.4,-4900.4],[-18545,-4867],[-18521,-4876]],1.14)
  boundary([[-18566.4,-4946],[-18545,-4958.2],[-18540,-4949.9]],1.21)
  boundary([[-18533,-4947],[-18526,-4950]],1.15)
  boundary([[-18511,-4926],[-18525,-4917],[-18525,-4913]],1.11)
  hedge([[-18522,-4953],[-18466,-4867],[-18466,-4834.4]],1.14)
  hedge([[-18521,-4899],[-18493,-4908]],1.1)
  hedge([[-18516,-4884],[-18484,-4896]],1.2)
  for(const p of [[-18635,-5002,9],[-18631,-5004,7],[-18625,-4974,6],[-18630,-4960,6],
    [-18623,-4948,5],[-18546,-4948,6],[-18529,-4916,7],
    [-18491,-4899,7],[-18489,-4903,5],[-18467,-4855,8]])tree(g,...p)
}
