import {site} from '../../core/site.js'
import {building} from '../../architecture/building.js'
import {gableFace} from '../../architecture/gable.js'
import {face,pi,sides,pitch} from '../../architecture/range.js'
import {material,masonry} from '../../architecture/materials.js'
import {windrushLevel} from '../../survey/windrush.js'
import {broadleaf} from '../../landscape/trees.js'
import {path,parcel,gravel} from '../../landscape/cover.js'
import {cartShed,cottage,store,villageRange,stack,light} from './duckRanges.js'
import {windlass,pump} from './ducklington.js'
import {dryWall as boundary} from './duckWalls.js'

const stone='#beae94',honey='#b8a07c',trim='#dbcca9',slab='#787164'
const slate='#54595e',oak='#56402c',iron='#373633',wall=material('rubble',stone)
const source='OS 1899 XXXI.16 / XXXII.13, Ashbrook 354628358_1_1 A13 p.3. Historic England 767235. POX0191369, Simms, undated.'
const inferred='Bay spacing, elevations, hoist, wheel type, chimney position and farm uses.'
// OS 1899, Oxfordshire XXXI.16 and XXXII.13, Ashbrook map pack
// (Envirocheck 354628358_1_1), A13 p.3. Use the L before the further
// roadside extension shown in 1921. Historic England 767235 records
// corn milling. Modern EA DSM shows replacement roofs here. Heights,
// hoist, internal wheel, fenestration and store uses are inferred.
function millRace(f,water){
  // Cross-shaft spanning the stone cheeks of the race. Keep a
  // working gap between the timber floats and the lintel above.
  const wheel=face(f,2.34,-9.12),axis=water+1.325
  wheel.cyl(0,axis,0,.191,.217,5.66,iron,12,0,pi/2)
  for(const k of sides){
    masonry(wheel,0,axis-.961,k*2.306,.94,1.69,.496,honey)
    wheel.box(0,axis-.064,k*2.308,1.17,.24,.557,oak)
    wheel.cyl(0,axis,k*2.024,.269,.269,.207,iron,12,0,pi/2)
    wheel.cyl(0,axis,k*1.069,.397,.412,.198,iron,16,0,pi/2)
    for(let j=0;j<8;j++){
      const t=pi*j/4
      wheel.beam(0,axis,k*1.06,1.986*Math.cos(t),axis+1.986*Math.sin(t),k*1.06,.173,oak)
      wheel.ball(.322*Math.cos(t),axis+.322*Math.sin(t),k*1.171,.047,.047,.051,honey)
    }
  }
  for(let i=0;i<24;i++){
    const t=pi*i/12,X=Math.cos(t),Y=Math.sin(t)
    wheel.box(X*2.093,axis+Y*2.093,0,.44,.133,2.419,i%2?oak:'#755235',0,t+.17)
    for(const k of sides){
      wheel.box(X*1.957,axis+Y*1.957,k*1.04,.219,.535,.18,oak,0,t)
      wheel.box(X*2.035,axis+Y*2.035,k*1.14,.064,.541,.039,iron,0,t)
      wheel.cyl(X*1.937,axis+Y*1.937,k*1.164,.041,.041,.057,iron,7,0,pi/2)
    }
  }
  // The headrace is to the west, the discharge faces the bridge.
  const rack=face(f,-5.59,-9.12,-pi/2)
  for(let i=-11;i<=11;i++)rack.box(i*.202,water+.247,.03,.052,1.76,.059,iron,0,0,-.32)
  for(const k of sides){
    rack.box(k*2.394,water+.271,0,.182,2.694,.208,oak)
    rack.box(0,water+.247+k*.701,-k*.234,4.819,.126,.095,iron)
    const p=face(f,4.76*k,-9.12,k*pi/2)
    p.box(0,3.186,.057,5.61,.236,.314,oak)
    for(const j of sides){
      masonry(p,j*2.562,-.578,.788,.529,1.927,1.758,honey)
      p.box(j*2.562,.418,.799,.619,.143,1.926,trim)
      p.box(j*2.562,3.032,.139,.423,.229,.416,honey)
      p.obstacle(j*2.562,.799,.607,1.902)
    }
  }
}

// Use the dry bank as datum. The core stops short of each cut face.
// Above the transverse race the wall bears on the two stone cheeks.
function cornMill(){
  const turn=.294,f=site(8,0,-14863.5+8*Math.cos(turn),-786.2+8*Math.sin(turn),turn)
  const width=9.48,depth=23.72,eaves=8.62,rise=3.35,base=-1.97
  const model=building(face(f,0,depth/2),{id:'ducklington/corn-mill',period:1913,
    width,depth,eaves,base,wall,source,inferred,roof:{rise,cover:slab}})
  f.block(0,0,width,depth)
  f.box(0,(eaves+base)/2,2.71,width-.32,eaves-base,17.98,wall)
  f.box(0,(eaves+3.23)/2,-8.99,width-.32,eaves-3.23,5.42,wall)
  for(const k of sides)masonry(f,0,.59,-9.12+k*2.66,width-.32,5.28,.39,honey)
  pitch(face(f,0,0,pi/2),0,eaves,0,depth,width,rise,slab,stone,[])
  for(const k of sides){
    const plane=face(f,0,k*depth/2,k===1?0:pi)
    gableFace(plane,{width,base,eaves,rise,wall})
    const end=model.elevation(k>0?'south':'north',plane,{top:eaves+rise})
    for(const x of [-3.07,0,3.07])for(const y of [1.51,4.36,7.12]){
      if(k<0&&y<3)continue
      light(end,'light-'+x+'-'+y,x,y,1.17,1.39)
    }
    end.opening({id:'loft',kind:'fixed',x:0,y:9.83,width:1.32,height:1.49,lights:1,rows:1})
    for(let i=-4;i<=4;i++)end.box(0,9.83+i*.149,.094,1.23,.12,.125,'#6e533d',0,0,.51)
    for(const j of sides){
      end.beam(j*4.85,eaves,.13,0,eaves+rise+.08,.13,.15,trim)
      for(const y of [2.93,5.76,8.23]){
        end.box(j*1.54,y,.036,.098,.635,.104,iron,0,.114)
        end.cyl(j*1.54,y,.116,.124,.119,.134,iron,8,0,pi/2)
      }
    }
    const side=model.elevation(k>0?'east':'west',face(f,k*width/2,0,k*pi/2),
      {width:depth-.32,skin:true})
    side.cut(k*9.12,(base+3.23)/2,4.86,3.23-base)
    side.box(0,eaves-.11,.118,23.81,.173,.236,iron)
    for(const j of sides){
      const x=j*11.19,h=j===k?5.34:8.47
      if(k<0&&j<0)continue
      side.cyl(x,eaves-.12-h/2,.171,.067,.067,h,iron,8)
      for(const y of [3.88,6.96])side.box(x,y,.137,.247,.096,.272,iron)
    }
    for(const x of [-9.18,-4.93,4.23,9.31])for(const y of [1.61,4.36,7.12]){
      if(y<3&&x*k>6||y<6&&k<0&&x< -4)continue
      light(side,'mill-'+x+'-'+y,x,y,.99,1.38)
    }
    for(const sill of [.14,3,5.84]){
      side.door({id:'loading-'+sill,width:1.72,height:2.24,sill,kind:'boarded',paired:true,paint:oak})
      for(const h of [.36,1.87])side.box(0,sill+h,.038,1.68,.106,.051,iron)
      for(const j of sides)side.beam(j*.766,sill+.39,.048,j*.063,sill+1.84,.048,.087,'#896c48')
      side.box(0,sill+2.39,.091,2.26,.21,.26,oak)
      side.box(0,sill-.07,.129,2.13,.138,.36,stone)
    }
  }
  millRace(f,windrushLevel(-796)-f.height)
  loadingStage(f)
  const wing=villageRange('mill-house',[...f.point(-13.84,11.86),...f.point(-4.74,11.86)],
    7.12,5.01,2.84,slab,{gableEnds:[-1],source,inferred})
  wing.front.door({id:'entry',x:1.83,width:1.28,height:2.14,paint:oak})
  wing.box(1.83,2.598,.42,1.84,.141,1.019,slab,0,0,.275)
  for(const k of sides)wing.beam(1.83+.714*k,1.931,.106,1.83+.714*k,2.51,.785,.099,oak)
  for(const x of [-1.612,1.612])light(wing.gables[-1],'gable-'+x,x,1.54,1.26,1.39)
  light(wing.gables[-1],'attic',-.57,3.91,1.04,1.23)
  light(wing.front,'parlour',-1.91,1.52,1.48,1.43)
  for(const x of [-1.91,1.83]){
    light(wing.front,'bedroom-'+x,x,3.82)
    light(wing.back,'yard-'+x,x,3.82)
  }
  stack(wing,-3.82,7.85,-3.56)
  // Slender chimney behind the low range in Simms's view. The
  // thumbnail establishes its silhouette but not the cap or fuel.
  const brick=material('brick','#925a44')
  wing.box(3.33,6.27,-5.88,1.28,15.42,1.28,brick)
  for(const y of [13.48,13.92])wing.box(3.33,y,-5.88,1.47,.22,1.47,brick)
}

function loadingStage(f){
  const hood=face(f,4.74,0,pi/2)
  hood.box(0,9.44,.785,2.39,2.74,1.74,oak)
  pitch(face(hood,0,.77,pi/2),0,10.81,0,1.84,2.41,1.09,slate,oak)
  for(const k of sides)hood.beam(k*1.06,6.92,.03,k*1.06,8.26,1.61,.144,oak)
  hood.box(0,9.49,1.69,1.72,2.23,.073,iron)
  hood.box(0,10.43,2.05,.19,.19,1.21,oak)
  hood.cyl(0,10.306,2.47,.191,.191,.112,iron,14,0,pi/2)
  hood.cyl(0,10.306,2.545,.059,.059,.076,honey,9,0,pi/2)
  for(const k of sides)hood.cyl(k*.165,7.44,2.47,.027,.027,5.77,'#947249',6)
  hood.cyl(0,4.57,2.47,.171,.171,.17,iron,12,0,pi/2)
  hood.ball(0,3.783,2.47,.306,.526,.319,'#c5ac81')
  hood.cyl(0,4.32,2.47,.118,.071,.194,'#947249',9)
  // Sacks on a timber platform beneath the loading bay.
  const staging=face(f,6.04,2.3,pi/2)
  for(const x of [-1.21,1.21])staging.box(x,.041,0,.18,.48,1.26,oak)
  for(let i=-3;i<=3;i++)staging.box(0,.321,i*.192,3.18,.095,.182,'#876e50')
  for(let j=0;j<5;j++){
    const x=.622*(j-2),z=.22*Math.cos(j)
    staging.ball(x,.845,z,.351,.53,.326,'#bba57a')
    staging.cyl(x,1.36,z,.127,.086,.16,'#ae916a',9)
  }
  staging.obstacle(0,0,3.24,1.35)
}

// 58. Keep the uninterrupted terrace ridge and divide the front
// gardens across it, stopping short of the track to the water.
function millRow(){
  const row=cottage('mill-row',[-14936,-797.3,-14913.37,-779.15],8.02,4.76,2.89,
    'wdwdwdwdwdwd','wwwwww',slab,'lcr',{source,inferred:'Six tenancies, plots and stack positions.',gableEnds:[-1,1]})
  for(const k of sides){
    stack(row,k*row.w/6,7.65,-4.01)
    light(row.gables[k],'garret',0,5.65,.83,.89)
    light(row.gables[k],'end',1.94,3.48,1.12,1.03)
  }
  const bay=row.w/6
  for(let j=-3;j<=3;j++){
    const x=bay*j
    boundary([row.point(x,.4),row.point(x,5.68)],.78)
    if(j<3)path([row.point(x+bay*.75,.18),row.point(x+bay*.75,8.35)],1.08)
  }
  // The short leg at the western end of 58 faces into the common yard.
  const end=-row.w/2+2.94
  store('mill-row-return',[...row.point(end,-8.02),...row.point(end,-15.13)],2.94,2.69,1.54,slab)
  store('mill-row-store',[-14913,-807,-14907,-800],3.74)
  const wash=store('mill-row-washhouse',[-14908,-798,-14913,-793],3.86,2.35,1.32,slab)
  light(wash.back,'wash',.46,1.48,.78,.73)
  windlass(-14894,-766,.38)
}

// Open court on plot 50. The OS fixes the opposing ranges but does
// not settle which side of the cart bays was open.
export function mill(g){
  millRow()
  cornMill()
  const north=villageRange('mill-north',[-14860.6,-833.8,-14845.7,-843.2],6.64,4.07,2.92,slab,
    {source,inferred,gableEnds:[-1]})
  north.front.door({id:'threshing',width:3.06,height:3.47,kind:'boarded',paired:true,paint:oak})
  north.front.box(0,3.72,.03,3.66,.24,.29,oak)
  for(const k of sides){
    north.front.door({id:'stall-'+k,x:k*6.32,width:1.39,height:2.24,kind:'boarded',paint:oak})
    light(north.front,'yard-'+k,k*3.69,1.84,.99,.76)
    for(const x of [2.13,5.98])north.back.opening({id:'vent-'+k*x,kind:'fixed',
      x:k*x,y:2.91,width:.29,height:.91,lights:1,rows:2})
  }
  light(north.gables[-1],'hay',0,4.61,.97,1.32)
  cartShed('mill-cart-shed',[-14863.3,-810.9,-14841.3,-824.7],6.36,3.25,source)
  store('mill-west',[-14863.98,-818.21,-14869.01,-826.22],3.24,2.68,1.48,slab)
  const loft=villageRange('mill-loft',[-14849.7,-807.7,-14856.1,-815.5],6.79,4.92,2.83,slab,
    {source,inferred,gableEnds:[-1]})
  loft.front.door({id:'barn',width:2.47,height:2.78,kind:'boarded',paired:true,paint:oak})
  loft.front.door({id:'hay',width:1.47,height:1.32,sill:3.24,kind:'boarded',paired:true,paint:oak})
  for(const k of sides)light(loft.front,'stall-'+k,k*3.39,1.82,.83,.75)
  light(loft.gables[-1],'loft',0,5.28,.92,1.12)
  // Use the loft's rear plane as the dairy party line. The lower
  // roof leaves the left half of the wall open towards the channel.
  light(loft.back,'channel',2.72,1.93,1.04,.91)
  light(loft.back,'upper',2.72,3.79,.91,1.06)
  const dairy=villageRange('mill-dairy',[...loft.point(1.24,-14.79),...loft.point(1.24,-6.79)],
    3.80,2.67,1.46,slab,{source,inferred})
  dairy.front.door({id:'yard',x:1.78,width:1.07,height:2.11,kind:'boarded',paint:oak})
  light(dairy.front,'work',-1.22,1.42,1.35,1.08)
  for(const x of [-2.43,2.43])light(dairy.back,'air-'+x,x,1.74,.82,.63)
  store('mill-east',[-14846.7,-845,-14824.2,-815.2],3.67,2.87,1.85)
  store('mill-gate',[-14832.8,-810,-14824.65,-814.85],4.06)
  pump(-14843,-816,.8)
  parcel([[-14855,-805],[-14848,-816],[-14837,-827],[-14830,-811],[-14843,-804]],gravel)
  path([[-14805,-829],[-14823,-813],[-14832,-807.6],[-14837,-810]],2.38)
  for(const p of [[-14905,-807,7],[-14922,-821,7],[-14901,-812,9],[-14888,-780,7],[-14820,-842,8]])broadleaf(g,...p)
}
