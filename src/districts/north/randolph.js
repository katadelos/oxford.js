import {districtPlan} from '../../architecture/districtPlan.js'
import {building} from '../../architecture/building.js'
import {framedSash} from '../../core/sash.js'
import {placed} from '../../core/placement.js'
import {masonry,material} from '../../architecture/materials.js'
import {mitredRange} from '../../architecture/mitredRange.js'
import {recessedShop} from '../../architecture/shopfront.js'
import {face,pi,sides as K} from '../../architecture/range.js'
import {half,centre,wing,recess,east,west,back,porch,tower,cornice,lower,first,second,third,wall,
  stone as dress,base,courses,eaves,drain,bay,roundel} from './randolphFabric.js'
import {randolphLight as light,randolphDoor,randolphDetail} from './randolphLights.js'
import {hotelRoofs} from './randolphRoof.js'
import {balconies,carriageShelter} from './randolphIron.js'
import {randolphPorch as entry,randolphPoint} from '../../survey/randolph.js'

// Wilkinson's original hotel with Moore's 1889 additions, before the
// post-war extension over the west yard. Taunt's 1908 view fixes the date.
// Work in one rigid frame on the OS north plate. Widths from the surviving
// wings and the cut over the reading rooms, aligned on the porch axis.
function hotel(s){
  const p=placed(s.level(entry.east,entry.south),entry.east,entry.south,entry.yaw,0)
  const outline=[[-half,0],[half,0],[half,-west],[centre,-west],[centre,-21.98],
    [-centre,-21.98],[-centre,-east],[-half,-east]]
  const model=building(p,{id:'north/randolph',period:1908,base:-.77,width:2*half,
    depth:east,eaves:cornice,wall,outline:outline.map(q=>p.survey(...q)),
    source:'Taunt POX0104924 (1908), POX0146869 and POX0146872 (1890 coach and porch), POX0146874 (1915 corner), POX0131849 (1870s), Minn POX0102990 (west and rear). Historic England 1369325. Earth plan, LiDAR and Street View July 2026 and June 2022.',
    inferred:'Yard and ballroom fabric, flue counts, ironwork sections, glazing, colours and small carvings. Sign letters from 1915.'})
  entrance(p,model)
  for(const k of K){
    const name=k<0?'east':'west',depth=k<0?east:west
    const end=face(p,k*(half+centre)/2,0)
    end.block(0,-depth/2,wing,depth)
    end.box(0,(cornice-.77)/2,-depth/2,wing-.32,cornice+.77,depth-.32,wall)
    const g=model.elevation('beaumont-'+name,end,{skin:true,width:wing})
    wingFront(model,g,name)
    const cheek=model.elevation('recess-'+name,face(p,k*centre,-recess/2,-k*pi/2),
      {width:recess,skin:true})
    courses(cheek,[4.28,first,8.57,second,12.66,third],k<0?[1,-1]:[-1,1])
    eaves(cheek,cornice,-recess/2,recess/2,k<0?[1,0]:[0,1])
    // Above the lower pitched range the inner return continues to the court.
    const neck=back-recess,span=depth-back,n=k<0?4:3
    const blind=model.elevation('return-'+name,face(p,k*centre,-recess-neck/2,-k*pi/2),
      {width:neck,skin:true,base:lower})
    eaves(blind,cornice,-neck/2,neck/2,[0,0])
    const inner=model.elevation('court-'+name,face(p,k*centre,-back-span/2,-k*pi/2),
      {width:span,skin:true})
    for(let i=0;i<n;i++)rearLights(inner,span*((i+.5)/n-.5),i,6.9)
    courses(inner,[second,third],k<0?[-1,1]:[1,-1])
    drain(inner,-k*(span/2-.745),cornice-.11,k<0?.008:6.828)
    eaves(inner,cornice,-span/2,span/2,k<0?[0,1]:[1,0])
    const south=model.elevation('south-'+name,face(end,0,-depth,pi),{width:wing,skin:true})
    // The hotel attic clears the adjoining gable, the floor below does not.
    for(let i=-1;i<=1;i++)rearLights(south,i*2.72,i+1,k<0?14:1.27)
    const corner=k<0?[0,1]:[1,0]
    base(south,corner)
    courses(south,[4.28,first,8.57,12.66],corner)
    courses(south,[second,third])
    eaves(south,cornice)
  }
  magdalen(p,model)
  yard(p,model)
  hotelRoofs(p,model)
}

function wingFront(model,g,name){
  for(const k of K){
    const side=k<0?'left':'right'
    randolphDetail(g,'dining-'+side,k*2.548)
    randolphDetail(g,'first-'+side,k*2.984)
    light(g,'second-'+side,k*2.984,10.823,1.078,2.629,'lancet',1,12.66,true)
    for(let i=0;i<2;i++)light(g,'attic-'+side+i,k*(.973+1.94*i),14.395,.825,1.833,'attic')
    drain(g,k*(wing/2-.172),cornice-.114)
  }
  bay(model,g,'oriel-'+name,0,'wing')
  base(g,name==='east'?[1,0]:[0,1])
  courses(g,[4.28,first,8.57,second,12.66,third])
  eaves(g,cornice)
}

// The reading-room roof hides the feet of the mezzanine lights. The
// asymmetric stair on the west rises through both upper storeys.
function entrance(p,model){
  const depth=back-recess
  p.block(0,-recess-depth/2,2*centre,depth)
  p.box(0,(lower-.77)/2,-recess-depth/2,2*centre,lower+.77,depth-.32,wall)
  p.box(0,(lower+17.82)/2,-recess-depth/2,tower,17.82-lower,depth-.32,wall)
  const g=model.elevation('front',face(p,0,-recess),{width:centre*2,skin:true,top:lower})
  for(const k of K){
    const name=k<0?'east':'west',w=centre-porch/2,x=k*(centre+porch/2)/2
    const ground=face(p,x,0)
    ground.block(0,-recess/2,w,recess)
    ground.box(0,1.497,-1.4,w,4.534,recess-.16,wall)
    const r=model.elevation('reading-'+name,ground,{width:w,top:3.824,skin:true})
    base(r,[0,0])
    // The later door in the west reading room cuts the middle pair.
    const row=k<0?[[-1.196,2.498,3],[1.778,2.498,3]]:[[-2.318,1.531,2],[0,1.588,2],[2.318,1.531,2]]
    for(const [i,[u,a,n]] of row.entries())light(r,'light-'+i,u,1.171,a,2.019,'flat',n)
    r.box(0,3.809,-recess/2,w,.114,recess+.018,'#67635e')
    r.box(0,3.714,.049,w,.141,.321,dress)
    r.box(0,3.945,-.145,w,.223,.293,wall)
    r.box(0,4.067,-.069,w,.103,.423,dress)
    r.box(0,4.138,-.069,w,.057,.441,'#a59980')
    for(let j=0;j<2;j++){
      const u=k*(8.223-j*3.132),id=name+'-'+j
      light(g,'mezzanine-'+id,u,3.997,k<0?2.421:1.887,1.572,'lancet',k<0?3:2,4.851)
      if(k>0&&j===1){
        randolphDetail(g,'stair',u)
      }else{
        light(g,'first-'+id,u,6.642,1.927,2.879,'lancet',2,8.57)
        light(g,'second-'+id,u,10.827,1.882,2.107,'segmental',2,12.658)
      }
    }
    // Two unusually narrow lights by the stair-side corner of the oriel.
    if(k>0)for(const [i,u] of [2.668,3.479].entries())
      light(g,'landing-'+i,u,6.827,.459,2.365,'narrow',1,8.57)
    drain(g,k*6.657,lower-.08,4.036)
    eaves(g,lower,Math.min(k*centre,k*tower/2),Math.max(k*centre,k*tower/2),[0,0])
    const jamb=face(p,k*(porch+entry.width)/4,entry.front)
    jamb.obstacle(0,-entry.depth/2,(porch-entry.width)/2,entry.depth)
    // The round plinths pinch the opening only at the first two risers.
    p.obstacle(k*(entry.width/2+.091),entry.front-.012,.467,.467)
    const exposed=model.elevation('porch-'+name,face(p,k*porch/2,entry.front-entry.depth/2,k*pi/2),
      {width:entry.depth,top:6.42,skin:true})
    exposed.box(0,6.362,-.021,entry.depth,.126,.224,dress)
  }
  bay(model,g,'hall',0,'hall')
  courses(g,[4.28,first,8.57,second,12.66,third],[-1,-1])
  const front=face(p,0,entry.front)
  front.footprint(0,-entry.depth/2,porch,entry.depth)
  front.obstacle(0,-entry.depth+entry.screen/2,entry.width,entry.screen)
  const door=model.elevation('porch',front,{width:porch,top:6.42,skin:true})
  randolphDetail(door,'entrance',0)
  front.box(0,6.351,-entry.depth/2,porch,.151,entry.depth,dress)
  front.box(0,6.388,.016,porch,.121,.24,dress)
  balconies(g,front)
  carriageShelter(door)
}

function magdalen(p,model){
  const g=model.elevation('magdalen',face(p,-half,-east/2,-pi/2),{width:east,skin:true})
  bay(model,g,'north-bay',10.7,'north')
  bay(model,g,'south-bay',-11.1,'south')
  randolphDoor(g,'service',-7.922,1.4,4.78,'magdalen')
  for(const [i,x] of [-4.205,.772,5.62].entries()){
    light(g,'dining-'+i,x,1.18,1.956,3.997,'dining',2,4.28)
    roundel(g,x+2.415)
  }
  roundel(g,-6.469)
  for(const [i,[x,w,n]] of [[-7.922,1.017,1],[-4.205,3.01,3],[.772,1.051,1],[2.374,.546,1],[5.62,1.965,2]].entries()){
    light(g,'first-'+i,x,6.673,w,2.876,'lancet',n,8.57)
    if(i===3)light(g,'winder',x,11.584,w,1.635,'narrow',1,12.66)
    else light(g,'second-'+i,x,10.827,w,2.625,'lancet',n,12.66,true)
  }
  light(g,'over-bay',10.7,10.827,1.954,2.625,'lancet',2,12.66,true)
  for(const [i,x] of [-11.91,-10.73,-7.938,-5.916,-4.205,-2.555,.772,5.023,6.219,10.7].entries())
    light(g,'attic-'+i,x,14.395,.825,1.833,'attic')
  for(const x of [-6.82,-1.30])drain(g,x,cornice-.11)
  base(g)
  courses(g,[4.28,first,8.57,second,12.66,third])
  eaves(g,cornice,-east/2,2.95,[1,0])
  eaves(g,cornice,8.29,east/2,[0,1])
  balconies(g)
}

function rearLights(g,x,i,low,high=cornice){
  for(const [j,[sill,height]] of [[1.27,2.417],[4.38,1.31],[7.025,2.292],[10.88,2.131],[14.431,1.762]].entries()){
    if(sill<low||sill+height>high)continue
    const width=j===1?.756:1.034
    g.opening({id:'room-'+i+'-'+j,x,y:sill+height/2,width,height,kind:'sash',lights:2,rows:4})
    g.box(x,sill+height+.071,.012,width+.31,.134,.163,dress)
  }
}

function yard(p,model){
  // Minn's view past the fire station catches two trios and a stair
  // light above the wall where the post-war west wing stands today.
  const g=model.elevation('west',face(p,half,-west/2,pi/2),{width:west,skin:true})
  for(const [i,[x,n]] of [[-5.91,3],[-1.773,1],[2.397,3],[7.328,2]].entries()){
    const w=n*.994
    light(g,'upper-'+i,x,10.82,w,2.624,'lancet',n,12.66,true)
    light(g,'first-'+i,x,6.614,w,2.837,'lancet',n,8.57)
    light(g,'lower-'+i,x,1.25,w,3.837,'dining',n,4.28)
    for(let j=0;j<n;j++)light(g,'attic-'+i+'-'+j,x+(j-(n-1)/2)*1.24,14.395,.838,1.832,'attic')
  }
  base(g)
  courses(g,[4.28,first,8.57,second,12.66,third])
  eaves(g,cornice)
  for(const x of [-2.94,4.91])drain(g,x,cornice-.11)
  const rear=model.elevation('court',face(p,0,-back,pi),{width:centre*2,top:lower,skin:true})
  for(let i=-3;i<=3;i++)rearLights(rear,i*2.74,i+3,6.9,lower)
  courses(rear,[second,third],[-1,-1])
  eaves(rear,lower,-centre,centre,[0,0])
  for(const k of K)drain(rear,k*6.861,lower-.08,6.822)
  const hall=face(p,0,-back,0)
  hall.block(0,-5.06,centre*2,10.12)
  hall.box(0,2.976,-4.98,centre*2,7.492,9.96,wall)
  const end=model.elevation('hall-yard',face(hall,0,-10.12,pi),{width:centre*2,top:6.722,skin:true})
  for(let j=-3;j<=3;j++)light(end,'hall-'+(j+3),j*2.748,1.138,1.56,3.732,'lancet',2,4.28)
  end.box(0,6.612,.046,centre*2,.161,.244,dress)
}

const buff='#b99b6d',stone='#d7c5a3',pale='#e5d6b6'
const red='#925039',lead='#635e57',glass='#35444b',iron='#293632',oak='#503b2d'
function body(p,x,z,w,d,h,col=buff){
  masonry(p,x,(h-.92)/2,z,w,h+.92,d,col,0,'brick')
  p.block(x,z,w,d)
}
function roof(p,w,d,h,r,col){
  p.gable(0,h,0,w,r,d,buff)
  for(const k of K)p.box(0,h+r/2,k*d/4,w+.23,.18,Math.hypot(r,d/2)+.43,col,0,0,k*Math.atan2(r,d/2))
  p.box(0,h+r,0,w+.28,.19,.26,lead)
}
function stack(p,x,z,y,n=3){
  const cap=2.41
  p.box(x,y,z,.92,2*(cap-.08),n*.49+.29,buff)
  for(const h of [1.74,2.18,cap])p.box(x,y+h,z,1.25,.16,n*.49+.54,stone)
  for(let j=0;j<n;j++)p.cyl(x,y+cap+.37,z+(j-(n-1)/2)*.49,.155,.19,.63,red,9)
}
function sash(p,x,y,w,h,lights=2){
  framedSash(p.box,x,y,0,w,h,glass,pale,stone,lights,4)
}
function yardFace(p,w,n,h){
  for(let j=0;j<n;j++){
    const x=((j+.5)/n-.5)*w
    for(let y=2.2;y<h-.75;y+=3.95)sash(p,x,y,1.44,1.91)
  }
  p.box(0,h,.09,w,.23,.29,lead)
}

// The two plots against the south gable share a skew party wall.
// POX0131849 and POX0146874 show the shallow setback at the end of
// the dining room, before the cinema on Friars Entry.
function adjoining(s){
  const party=randolphPoint(-half+.68,-east),join=[221.47,3.91],end=[221.89,9.71]
  for(const [i,from,to,depth,h,col,paint] of [
    [1,join,party,12.17,10.01,'#cfc0a6','#3f4b44'],
    [2,end,join,10.11,9.24,'#af8665','#704536']
  ]){
    const [a,b]=from,[A,B]=to,x=(a+A)/2,z=(b+B)/2
    const f=placed(s.level(x,z),x,z,Math.atan2(b-B,A-a),0)
    f.w=Math.hypot(A-a,B-b)
    const edges=i===1?{previous:end,rightBoundary:randolphPoint(-centre,-east)}:
      {leftBoundary:[end[0]-7.41,end[1]+.53],next:party}
    const {front,rear,ridge}=mitredRange({id:'north/randolph/shops-'+i,from,to,...edges,
      period:1908,frontDepth:.60,source:'OS north plate, POX0131849 and POX0146874',
      inferred:'Shop fit, windows and yard depth. Tenant unknown.',depth,eaves:h,
      wall:material(i===1?'render':'brick',col),roof:{rise:depth*.29,cover:lead}},f)
    for(const k of K){
      for(const [j,y] of [5.07,h-1.53].entries())
        front.opening({id:'sash-'+k+'-'+j,x:k*f.w*.235,y,width:Math.min(1.39,f.w*.32),height:1.78,kind:'sash',lights:2,rows:4})
      for(let j=0;j<2;j++)rear.opening({id:'yard-'+k+'-'+j,x:k*rear.w/4,y:2.2+3.95*j,width:1.34,height:1.91,kind:'sash',lights:2,rows:4})
    }
    recessedShop(front,{id:'case',setback:.44,shop:{tint:paint,entry:0,lights:2}})
    front.box(0,h-.29,.13,f.w,.17,.46,stone)
    stack(f,ridge[1]-.584,-depth/2,h+depth*.28-.72,2)
  }
}

function shop(f,w,h,paint){
  for(const k of K){
    f.box(k*w*.48,1.67,.08,.24,3.46,.46,stone)
    const W=w/2-1
    f.box(k*(W/2+.72),1.81,.13,W,2.12,.21,glass)
    f.box(k*(W/2+.72),1.81,.27,.068,2.12,.09,paint)
    f.box(k*(W/2+.72),.41,.15,W,.72,.29,paint)
  }
  f.box(0,1.47,.08,1.41,3,.31,paint)
  f.box(0,1.96,.27,1.09,1.56,.11,glass)
  for(const y of [.75,2.93,3.67,h-.29])f.box(0,y,.13,w,.17,.46,stone)
  f.box(0,3.29,.18,w,.56,.41,paint)
}

// The remaining frontage and the yard ranges follow plot divisions.
function returns(s){
  function plot(a,b,A,B,d,h,col){
    const w=Math.hypot(A-a,B-b),x=(a+A)/2,z=(b+B)/2
    const f=placed(s.level(x,z),x,z,Math.atan2(b-B,A-a),0)
    body(f,0,-d/2,w,d,h,col)
    roof(placed(f,0,-d/2,0,0),w,d,h,d*.29,lead)
    return {f,w}
  }
  for(const [x,z,X,Z,d,h,col,paint] of [
    [222.42,17.12,221.89,9.71,10.97,11.31,buff,'#314648'],
    [222.91,21.27,222.42,17.12,11.03,9.54,red,'#5a4030']
  ]){
    const {f,w}=plot(x,z,X,Z,d,h,col)
    for(const k of K)for(const y of [5.07,h-1.53])sash(f,k*w*.235,y,Math.min(1.39,w*.32),1.78)
    shop(f,w,h,paint)
    stack(f,w/2-.52,-d/2,h+d*.28-.72,2)
    yardFace(placed(f,0,-d,pi,0),w,2,h)
    if(z>20)yardFace(placed(f,-w/2,-d/2,-pi/2,0),d,4,h)
  }
  const {f,w}=plot(161.11,21.74,185.78,9.17,10.34,9.16,red)
  for(let j=0;j<6;j++){
    const x=w*((j+.5)/6-.5)
    sash(f,x,6.74,1.62,2.03)
    f.box(x,1.77,.08,3.47,3.52,.16,oak)
    for(let i=-4;i<=4;i++)f.box(x+i*.37,1.76,.19,.048,3.43,.061,'#6c523b')
    for(const k of K){
      f.box(x+1.79*k,1.79,.13,.24,3.58,.42,buff)
      for(const y of [.71,2.92])f.box(x+.98*k,y,.24,1.47,.11,.067,iron)
    }
    f.box(x,3.71,.14,3.89,.27,.38,stone)
  }
  yardFace(placed(f,0,-10.34,pi,0),w,7,9.16)
  for(const k of K)stack(f,k*9.81,-5.13,11.77)
  const rear=plot(191.45,32.64,207.74,26.39,6.06,6.33,'#a97752')
  yardFace(rear.f,rear.w,5,6.33)
}

export function randolph(s){
  hotel(s)
  adjoining(s)
  districtPlan(s,'north/randolph',drawDistrict)
}

export function drawDistrict(s){
  returns(s)
}
