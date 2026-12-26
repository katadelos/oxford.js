import {Color} from 'three'
import {mouldings} from '../../architecture/nearby.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {run,face,sides,pi,trim,iron,oak,groundLevel,stack} from '../../architecture/range.js'
import {gableFace} from '../../architecture/gable.js'
import {parcel,path,gravel} from '../../landscape/cover.js'
import {boundary} from './newMarstonEdges.js'

const lime=material('render','#e0d8c3'),tile='#914835',paint='#304136'
const casement=(f,id,x,y,width,height,lights,rows)=>
  f.opening({id,kind:'casement',x,y,width,height,lights,rows})

// Peto and Whiting, 1913. NMSRA, The Scout Hall, describes the missing
// railings, square turret, Whitechapel bell and integral 90 by 12 ft range.
// OS Headington, Hall at BM 208.4. March 2026 William Street and July
// 2026 Marston Road Street View: three hips, outer lights cross the
// eaves, central light sits above the porch. Omit later service additions.
// The bell's station, bench layout and the original east end are inferred.
export function scoutHall(id){
  const from=[1874.48,-503.45],to=[1845.85,-500.67],f=run(...from,...to)
  const w=f.w,d=9.41,h=3.24,x=w/2-9.68
  const b=building(f,{id,period:1913,from,to,width:w,depth:d,eaves:h,
    source:'OS SP528070. New Marston Residents Association, The Scout Hall. Kelly 1914, Marston.',
    inferred:'Bell position, range partition and benches, rear lights and finish.',wall:lime,roof:{kind:'hip',rise:3.98,cover:tile}})
  const floor=Math.max(.09,groundLevel(f,x,0)+.083)
  f.footprint(0,-d/2,w,d)
  const timber=new Color('#88654a'),floorboard=mouldings(f,800)
  floorboard(timber,[-w/2+.15,floor,-.15],[w/2-.15,floor,-.15],
    [w/2-.15,floor,.15-d],[-w/2+.15,floor,.15-d])
  const front=b.elevation('front',f,{base:-.95,skin:true})
  const rear=b.elevation('back',face(f,0,-d,pi),{base:-.95,skin:true})
  const west=b.elevation('marston',face(f,w/2,-d/2,pi/2),{width:d,base:-.95,skin:true})
  const end=b.elevation('east',face(f,-w/2,-d/2,-pi/2),{width:d,base:-.95,skin:true})
  for(const p of [front,rear,west,end]){
    p.course({y:.06,height:.68,z:.005,depth:.044,material:iron})
    if(p!==front)p.obstacle(0,-.09,p.w,.18)
    p.box(0,h-.12,.29,p.w+.56,.105,.118,iron)
    const count=Math.ceil(p.w/.63)
    for(let j=0;j<count;j++)p.box(p.w*((j+.5)/count-.5),h-.12,.153,.084,.145,.31,oak)
  }
  // Paired independent hinged leaves share one threshold. Leave a clear
  // porch and keep the partition south of the two tall studio casements.
  for(const k of sides){
    const a=k<0?-w/2:x+1.12,c=k<0?x-1.12:w/2
    f.obstacle((a+c)/2,-.09,c-a,.18)
    front.door({id:'leaf-'+k,x:x+.56*k,width:1.12,height:2.49,sill:floor,
      walkThrough:k<0?'left':'right',paint,trim:paint,kind:'glazed'})
    f.box(x+k*1.34,1.49,.58,.213,3.32,.23,oak)
    f.box(x+k*1.34,1.39,.27,.152,3.05,.56,lime)
    f.obstacle(x+k*1.34,.34,.225,.72)
    f.beam(x+k*1.34,2.46,.58,x+k*.86,2.96,.58,.114,oak)
    casement(west,'outer-'+k,k*2.86,2.38,1.53,.89,3,3)
    casement(west,'small-'+k,k*.64,1.87,.44,.77,1,3)
    casement(front,'side-'+k,x+k*6.64,2.38,1.56,.87,3,3)
  }
  f.box(x,2.945,.417,2.96,.35,.76,oak)
  f.box(x,3.075,.438,2.95,.084,.96,oak)
  f.box(x,3.449,.49,1.62,.78,1.06,lime)
  f.box(x,3.829,.956,1.84,.107,.279,trim)
  f.box(x,floor-.125,.415,2.41,.25,1.17,'#a7947b')
  west.box(0,2.645,.035,2.4,.49,.088,trim)
  west.sign('ENGLAND EXPECTS',0,2.744,.086,2.24,.165,trim,iron)
  west.sign('EVERY MAN TO DO HIS DUTY',0,2.544,.086,2.24,.165,trim,iron)
  for(const u of [-11,-7])casement(front,'east-'+u,u,2.27,1.52,.975,3,3)
  for(let j=0;j<7;j++)casement(rear,'range-'+j,(j-3)*3.82,2.37,1.33,.74,3,3)
  casement(end,'loft',0,2.33,1.71,.91,3,3)
  const wings=[
    {x,z:-d/2,y:3.14,width:20.06,depth:d+.71,rise:4.18,hip:5.12},
    {x:-8.72,z:-d/2,y:3.15,width:w-15.64,depth:d+.54,rise:2.78,hip:[0,2]},
    {x,z:-.43,y:3.08,width:2.99,depth:2.73,rise:.82,hip:1.36}
  ]
  function light(id,u,base,head,width,z,side=false){
    const faceAt=side?face(west,u,z):face(f,u,z)
    const bay=b.elevation(id,faceAt,{width,base,top:head,skin:true})
    const split=base<h
    if(split){
      front.aperture({x:u,base,top:h,width,part:id})
      casement(bay,'lower',0,3.055,width-.145,1.39,4,5)
      bay.box(0,1.22,.029,width-.21,1.67,.06,lime)
      for(const k of sides)bay.box(k*(width/2-.053),1.09,.055,.095,2.37,.11,trim)
    }
    casement(bay,'upper',0,(3.94+head-.12)/2,width-.145,head-4.06,side?3:4,side?3:5)
    const depth=(head-3.14)/.825+z-.35
    for(const k of sides){
      const cheek=face(faceAt,k*(width/2-.047),0)
      if(split)cheek.box(0,1.56,-z/2,.094,3.39,z,lime)
      const reach=depth+.06
      // Clip the cedar cheek to the parent roof pitch.
      const draw=mouldings(cheek,800),cedar=new Color('#694431')
      const lower=side?3.52:3.09
      const points=[[0,lower,0],[0,head,0],[0,head,-reach],[0,lower,Math.min(0,.35-z)]]
      draw(cedar,...points)
      if(!split)cheek.box(0,(base+lower)/2,-.33,.094,base-lower,.66,'#694431')
      cheek.box(0,head-.073,-reach/2,.119,.146,reach,oak)
    }
    bay.box(0,head-.053,.053,width+.24,.133,.227,trim)
    const size=width+.31,deep=depth+1.47
    wings.push({x:side?w/2+z+.167-deep/2:u,z:side?-d/2:z+.167-deep/2,
      width:size,depth:deep,y:head,rise:size*.37,hip:size/2,yaw:side?pi/2:0})
  }
  for(const k of sides)light('studio-'+k,x+2.91*k,-.35,5.42,1.59,.48)
  light('porch-light',x,3.84,5.42,1.62,1.02)
  light('west-light',0,3.86,4.99,1.6,-.55,true)
  // The little open bell frame straddles the ridge.
  const turret=face(f,x,-d/2)
  turret.box(0,7.17,0,1.01,.71,1.01,oak)
  for(const k of sides)for(const j of sides)turret.box(k*.43,8,j*.43,.105,1.11,.105,trim)
  turret.box(0,8.45,0,1.14,.18,1.14,oak)
  turret.cyl(0,8.05,0,.121,.244,.412,'#6f5834',12)
  turret.cyl(0,7.84,0,.245,.29,.073,'#786843',12)
  turret.cyl(0,8.05,0,.028,.028,.79,iron,6)
  turret.ball(0,7.727,0,.054,.079,.054,iron)
  wings.push({x,z:-d/2,y:8.51,width:1.38,depth:1.38,rise:.993,hip:.69})
  roofPlanes(f,{wings,colour:tile,flashing:'#7b4431',thickness:.115})
  stack(f,w/2-3.14,6.57,-d/2+.27,2,material('brick','#91482e'))
  f.gable(-w/2+.08,3.17,-d/2,.16,2.76,d,lime)
  // Keep 12 feet clear behind the longitudinal partition.
  const partition=-d+.16+3.658+.064
  f.box(-1.1,1.76,partition,w-2.52,3.35,.128,lime)
  f.obstacle(-1.1,partition,w-2.52,.13)
  for(let i=0;i<3;i++){
    const u=x+(i-1)*3.98
    f.box(u,3.145,-d/2,.181,.203,d-.29,oak)
    for(const k of sides)f.beam(u,3.21,-d/2+k*4.47,u,6.86,-d/2,.154,oak)
    f.box(u,4.99,-d/2,.155,3.72,.16,oak)
    f.box(u,floor+.426,partition+.37,3.51,.083,.465,'#835c39')
    for(const k of sides)f.box(u+k*1.33,floor+.217,partition+.37,.08,.436,.41,oak)
    f.obstacle(u,partition+.37,3.51,.46)
  }
  const at=(u,v)=>f.point(u,v)
  parcel([at(-w/2,0),at(w/2,0),at(w/2,2.7),at(-w/2,2.7)],gravel)
  path([at(x,0),at(x,4.2)],2.45)
  boundary([at(-w/2,2.43),at(x-1.562,2.43)],.48,true)
  boundary([at(x+1.562,2.43),at(w/2+2.64,2.43),at(w/2+2.64,-d),at(w/2,-d)],.48,true)
}

// Ferry Road. Headington History dates consecration to 1911, parish
// history gives 1913. Both precede the St Nicholas Center's date of
// 1937 for the tower and 1939 for enlargement. Use the parish photograph
// “1937 Exterior” only for the nave, porch and glazing. No bell tower.
export function mission(id){
  const from=[1686.28,-582.31],to=[1692.06,-577.98],f=run(...from,...to)
  const w=f.w,d=17.02,h=4.38,rise=2.76,wall=material('brick','#c8aa80')
  const b=building(f,{id,period:1913,from,to,width:w,depth:d,eaves:h,
    source:'OS SP526070, Mission Room. St Nicholas Orthodox parish 1937 exterior, St Nicholas Center 6829.',
    inferred:'Extents before enlargement, return windows, roof timber and seating.',wall,roof:{kind:'gable',rise,cover:tile}})
  const floor=groundLevel(f,0,0)+.09
  f.footprint(0,-d/2,w,d)
  f.box(0,floor-.62,-d/2,w-.31,1.24,d-.31,'#80614a')
  const gable=(p,id)=>b.elevation(id,gableFace(p,{width:w,base:-1,eaves:h,rise,wall}),{base:-1,top:h+rise})
  const front=gable(f,'front'),rear=gable(face(f,0,-d,pi),'rear')
  rear.obstacle(0,-.08,w,.16)
  rear.opening({id:'east',kind:'segmental',x:0,y:3.14,width:2.07,height:2.84,
    rise:1.035,lights:3,rows:7,bars:2})
  front.opening({id:'lunette',kind:'segmental',x:0,y:4.36,width:2.98,height:1.77,
    rise:1.49,lights:3,rows:5,bars:0,trim})
  // Slender intermediate bars die into the round head.
  for(let i=-5;i<=5;i++){
    if(Math.abs(i)===2)continue
    const u=i*.245,top=3.755+Math.sqrt(1.44**2-u*u)
    f.box(u,(3.51+top)/2,-.083,.031,top-3.51,.043,trim)
  }
  f.box(0,4.13,-.083,2.76,.033,.043,trim)
  for(const k of sides){
    front.opening({id:'lancet-'+k,kind:'segmental',x:k*2.48,y:2.41,width:.77,height:2.13,
      rise:.385,lights:2,rows:6,bars:2,trim})
    const p=b.elevation(k<0?'west':'east',face(f,k*w/2,-d/2,k*pi/2),{width:d-.32,base:-1,skin:true})
    p.obstacle(0,-.08,d-.32,.16)
    for(let j=-2;j<=2;j++){
      p.opening({id:'side-'+j,kind:'segmental',x:j*3.31,y:2.47,width:1.116,height:2.07,
        rise:.558,lights:2,rows:5,bars:2,trim})
      if(j<2){
        p.box(j*3.31+1.655,1.71,.054,.37,4.31,.206,wall)
        p.box(j*3.31+1.655,3.877,.083,.41,.088,.244,trim)
      }
    }
    p.course({y:.49,z:.015,height:.135,depth:.102,material:trim})
    p.box(0,h-.076,.173,d+.31,.114,.118,iron)
    for(const end of [front,rear])end.beam(k*(w/2+.186),h-.06,.196,0,h+rise+.12,.196,.168,trim)
    const leaf=.943
    front.door({id:'nave-'+k,x:k*leaf/2,width:leaf,height:2.51,sill:floor,kind:'boarded',
      walkThrough:k<0?'left':'right',paint:oak,trim:oak})
    f.obstacle(k*(w/2+leaf)/2,-.08,w/2-leaf,.16)
    f.box(k*1.248,1.334,.703,.23,3.35,1.46,wall)
    f.box(k*1.246,1.332,1.403,.288,3.328,.184,oak)
    f.obstacle(k*1.25,.71,.27,1.46)
    f.beam(k*1.18,2.2,1.419,k*.702,2.82,1.419,.115,oak)
    f.box(k*(w/2-.896),floor+.44,-d/2,.32,.88,d-1.68,'#604631')
  }
  for(let j=0;j<3;j++)f.box(0,2.823+j*.126,.74,2.93+.194*j,.144,1.581+j*.12,oak)
  f.box(0,3.238,.786,3.415,.126,1.882,'#5c564d',0,0,.142)
  f.box(0,floor-.19,.78,2.32,.38,1.89,'#b9a68a')
  roofPlanes(f,{wings:[{z:-d/2,width:d+.49,depth:w+.44,y:h-.09,rise:rise+.21,yaw:pi/2}],
    colour:tile,flashing:'#823b2a',thickness:.114})
  f.box(0,7.66,.12,.092,1.21,.098,iron)
  f.box(0,7.92,.12,.687,.091,.101,iron)
  for(let j=1;j<=4;j++){
    const z=-j*d/5
    f.box(0,4.23,z,w-.24,.21,.186,oak)
    for(const k of sides)f.beam(k*(w/2-.16),4.26,z,0,6.891,z,.166,oak)
    f.box(0,5.53,z,.144,2.69,.146,oak)
  }
  for(let j=0;j<9;j++)for(const k of sides){
    const z=-2.95-1.14*j
    f.box(k*1.66,floor+.433,z,1.91,.08,.401,'#7c5337')
    f.box(k*1.66,floor+.72,z+.177,1.91,.55,.063,oak)
    for(const u of [.83,2.49])f.box(k*u,floor+.236,z,.084,.473,.39,oak)
    f.obstacle(k*1.66,z,1.91,.43)
  }
  f.box(0,floor+.47,-d+1.55,2.24,.939,.84,oak)
  f.obstacle(0,-d+1.55,2.24,.84)
  path([f.point(0,1.28),f.point(0,5.67)],2.31)
  for(const k of sides)boundary([f.point(k*1.48,2.51),f.point(k*3.51,2.51),f.point(k*3.51,.2)],.392,true)
}
