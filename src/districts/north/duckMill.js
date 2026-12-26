import {Color} from 'three'
import {loft} from '../../architecture/geometry/surfaces.js'
import {barnVent} from './duckFold.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {retain} from '../../core/placement.js'
import {site} from '../../core/site.js'
import {building} from '../../architecture/building.js'
import {gableFace} from '../../architecture/gable.js'
import {face,pi,sides,pitch,run,gradedSill} from '../../architecture/range.js'
import {material,masonry} from '../../architecture/materials.js'
import {windrushLevel} from '../../survey/windrush.js'
import {broadleaf} from '../../landscape/trees.js'
import {path,parcel,gravel} from '../../landscape/cover.js'
import {cartShed,cottage,store,villageRange,stack,light} from './duckRanges.js'
import {windlass,pump} from './ducklington.js'
import {dryWall as boundary} from './duckWalls.js'

const stone='#beae94',honey='#b8a07c',trim='#dbcca9',slab='#787164'
const ivory='#dbd3be',slate='#54595e',oak='#56402c',iron='#373633',wall=material('rubble',stone)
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

// Simms A2913: a line of small roof lights on the long slope and a
// much higher, dark, boarded head near the shaft. The number visible
// is uncertain at the chimney. Keep the eaves below the cheeks clear.
function millRoof(f,width,depth,eaves,rise){
  const roof=face(f,0,0,pi/2),half=width/2+.11,pitch=rise/half
  const holes=[]
  for(const x of [-8.49,-4.63,4.66,8.79]){
    const w=1.26,z=2.29,r=.53
    const at=v=>eaves+(half-v)*pitch
    holes.push({plan:[[x-w/2,z-r],[x+w/2,z-r],[x+w/2,z+r],[x-w/2,z+r]],upstand:.068})
    roof.box(x,at(z),z,w+.01,.066,r*2*Math.hypot(1,pitch),material('glass','#46565b'),0,0,Math.atan(pitch))
    for(const j of [-2,-1,0,1,2]){
      const u=x+j*w/4
      roof.beam(u,at(z-r)+.054,z-r,u,at(z+r)+.054,z+r,j%2?.032:.061,iron)
    }
    for(const k of sides)roof.box(x,at(z+k*r)+.04,z+k*r,w+.18,.109,.099,iron,0,0,Math.atan(pitch))
  }
  roofPlanes(roof,{wings:[{width:depth+.27,depth:half*2,y:eaves,rise}],openings:holes,thickness:.142,colour:slab})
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
  millRoof(f,width,depth,eaves,rise)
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
    side.aperture({x:k*9.12,width:4.86,top:3.23,part:'race'})
    side.part('race',{kind:'passage',x:k*9.12,y:(base+3.23)/2,width:4.86,height:3.23-base})
    // Floor ties return to the cut cheeks at the wheel end.
    for(const x of [-10.78,-6.79,-2.29,2.29,6.79,10.78]){
      if(k<0&&x>4)continue
      for(const y of [3.66,6.04]){
        side.box(x,y,.024,.091,.48,.073,iron,0,.213)
        side.cyl(x,y,.065,.088,.088,.118,iron,8,0,pi/2)
      }
    }
    side.box(0,eaves-.11,.118,23.81,.173,.236,iron)
    for(const j of sides){
      const x=j*11.19,h=j===k?5.34:8.47
      if(k<0&&j>0)continue
      side.cyl(x,eaves-.12-h/2,.171,.067,.067,h,iron,8)
      for(const y of [3.88,6.96])side.box(x,y,.137,.247,.096,.272,iron)
    }
    for(const x of [-9.18,-4.93,4.23,9.31])for(const y of [1.61,4.36,7.12]){
      if(y<3&&x*k>6||y<6&&k<0&&x< -4)continue
      // The rear elevation reads north to south. Leave the gable of
      // the house blind where it abuts the mill and light the lower
      // floors on the other side of the loading tier instead.
      let u=x
      if(k<0&&x>0)u=x<6?3.21:y>6?10.83:-4.54
      light(side,'mill-'+x+'-'+y,u,y,.99,1.38)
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
  wing.front.door({id:'entry',x:1.83,width:1.28,height:2.14,sill:gradedSill(wing,1.83,1.28),paint:oak})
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
  wing.back.door({id:'kitchen',x:-1.37,width:.94,height:1.99,sill:gradedSill(wing.back,-1.37,.94),kind:'boarded',paint:oak})
  light(wing.back,'scullery',1.96,1.52,1.21,1.14)
  // Slender chimney behind the low range in Simms's view. Its cap
  // and the fuel used are uncertain.
  const brick=material('brick','#925a44')
  wing.box(3.33,4.16,-5.88,1.46,10.97,1.46,brick)
  wing.box(3.33,11.72,-5.88,1.23,4.49,1.23,brick)
  wing.box(3.33,9.69,-5.88,1.405,.136,1.405,brick)
  for(const y of [13.48,13.92])wing.box(3.33,y,-5.88,1.47,.22,1.47,brick)
}

// Cinch the sack at the knot under the moving block. The foot of
// a loaded sack rounds out until it bears on the boards.
function sack(f,x,y,z,suspended=false){
  const jute=new Color(suspended?'#c5ac81':'#bba57a')
  const profile=[[0,suspended?.13:.264],[.11,.298],[.56,.281],[.73,.257],[.94,.078],[1.047,.14]]
  const rings=profile.map(([h,r])=>Array.from({length:10},(_,i)=>{
    const t=i*pi/5,a=i%2&&h>.73?r*.72:r
    return [x+a*Math.cos(t),y+h,z-a*.83*Math.sin(t)]
  }))
  loft(f,jute,rings,{caps:true,range:185})
  retain(f,'sack-tie').cyl(x,y+.933,z,.09,.095,.054,'#705233',9)
}

function loadingStage(f){
  const hood=face(f,4.74,0,pi/2)
  // Recess behind the pulley. The cheeks return down the bearing
  // timbers to the two knees, leaving daylight under the weather hood.
  hood.box(0,9.44,.078,2.39,2.74,.28,'#302822')
  for(const k of sides){
    hood.box(k*1.116,9.44,.84,.14,2.74,1.72,oak)
    hood.box(k*1.055,8.13,.829,.208,.211,1.817,oak)
    hood.box(k*.981,9.48,1.69,.191,2.65,.211,'#79563a')
    for(let j=0;j<7;j++)hood.box(k*1.197,9.42,.126+.236*j,.036,2.59,.028,'#493623')
  }
  hood.box(0,10.69,1.678,2.39,.226,.211,oak)
  pitch(face(hood,0,.77,pi/2),0,10.81,0,1.84,2.41,1.09,slate,oak)
  for(const k of sides)hood.beam(k*1.06,6.92,.03,k*1.06,8.26,1.61,.144,oak)
  hood.box(0,10.361,.79,2.04,.152,.166,oak)
  hood.box(0,10.43,2.05,.19,.19,1.21,oak)
  const tackle=retain(hood,'hoist-ropes')
  tackle.cyl(0,10.306,2.47,.191,.191,.112,iron,14,0,pi/2)
  tackle.cyl(0,10.306,2.545,.059,.059,.076,honey,9,0,pi/2)
  for(const k of sides)tackle.cyl(k*.165,7.44,2.47,.03,.03,5.77,'#67452c',6)
  tackle.cyl(0,4.57,2.47,.171,.171,.17,iron,12,0,pi/2)
  for(const k of sides)tackle.beam(0,4.57,2.47+k*.101,0,4.229,2.47+k*.081,.056,iron)
  sack(hood,0,3.29,2.47,true)
  // Sacks on a timber platform beneath the loading bay.
  const staging=face(f,6.04,2.3,pi/2)
  for(const x of [-1.21,1.21])staging.box(x,.041,0,.18,.48,1.26,oak)
  for(let i=-3;i<=3;i++)staging.box(0,.321,i*.192,3.18,.095,.182,'#876e50')
  for(let j=0;j<5;j++){
    const x=.622*(j-2),z=.22*Math.cos(j)
    sack(staging,x,.369,z)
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
  // Broad north yard for the return and washhouse. Set the three
  // short divisions from the party lines. Leave the route to the well.
  for(const j of [-1,0,1]){
    const x=bay*j
    boundary([row.point(x,-8.09),row.point(x,-11.86)],.89)
  }
  path([row.point(-9,-12.92),row.point(6.18,-12.92),row.point(15.92,-10.65),[-14901,-783],[-14896,-767]],1.34)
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
  eastCourt()
  pump(-14843,-816,.8)
  parcel([[-14855,-805],[-14848,-816],[-14837,-827],[-14830,-811],[-14843,-804]],gravel)
  path([[-14805,-829],[-14823,-813],[-14832,-807.6],[-14837,-810]],2.38)
  for(const p of [[-14905,-807,7],[-14922,-821,7],[-14901,-812,9],[-14888,-780,7],[-14820,-842,8]])broadleaf(g,...p)
}

// Three notches against the water in OS 1899 A13, plot 49. Simms
// A2913 shows a short, higher end followed by a longer eaves line,
// small casements, dark pales and a white gate behind a low wall.
// Assign those fronts here from the chimney bearing. Tenancies and the
// setting-out of the hidden end remain uncertain. The site was rebuilt.
export function tailCourt(){
  const street=run(-14825.2,-779.7,-14805.6,-775.9)
  const l=-street.w/2,r=street.w/2,m=l+6.12
  const details={source,inferred:'A2913 oblique from Standlake Road, return and yard openings, gate positions'}
  const end=villageRange('tail-end',[...street.point(l,-.39),...street.point(m,-.39)],5.93,5.19,2.19,slate,
    {...details,gableEnds:[-1]})
  end.front.door({id:'entry',x:-1.55,width:.91,height:2.02,paint:oak,kind:'boarded',sill:gradedSill(end,-1.55,.91)})
  light(end.front,'kitchen',1.22,1.37,1.24,1.21)
  for(const x of [-1.54,1.32])light(end.front,'upper-'+x,x,3.99,.857,1.317,true,2)
  light(end.back,'stairs',1.55,2.88,.78,1.31,false,1)
  light(end.gables[-1],'wash',-1.42,1.48,.93,.87)
  end.back.door({id:'yard',x:-1.19,width:.91,height:1.9,paint:oak,kind:'boarded',sill:gradedSill(end.back,-1.19,.91)})
  stack(end,2.48,7.38,-2.97)
  const row=villageRange('tail-cottages',[...street.point(m,0),...street.point(r,0)],6.22,4.85,2.81,slab,
    {...details,gableEnds:[1]})
  for(const [i,x] of [-5.48,-2.17,1.36,4.92].entries()){
    light(row.front,'upper-'+(i+1),x,3.78,.85,1.26,true)
    if(i!==3)light(row.back,'upper-'+(i+1),-x,3.62,1.07,.982)
    if(i%2===0){
      row.front.door({id:'entry-'+i,x,width:.921,height:1.97,paint:oak,sill:gradedSill(row,x,.921),kind:'boarded'})
      row.back.door({id:'yard-'+i,x:-x,width:.88,height:1.91,paint:oak,sill:gradedSill(row.back,-x,.88),kind:'boarded'})
      path([row.point(x,.16),row.point(x,3.9),[-14814.4,-767]],1.01)
    }else{
      light(row.front,'room-'+i,x,1.45,1.48,1.13,false,3)
      light(row.back,'kitchen-'+i,-x,1.46,1.21,.996)
    }
  }
  stack(row,.093,7.66,-3.11)
  light(row.gables[1],'side',1.18,3.62,.893,1.09)
  // Carry the back of the third plot north to the oblique service wing.
  const leg=villageRange('tail-return',[-14806.2,-786.9,-14802.2,-791.2],5.41,4.56,2.76,slab,
    {...details,gableEnds:[-1]})
  leg.front.door({id:'ground-2',x:1.42,width:.873,height:1.93,paint:oak,sill:gradedSill(leg,1.42,.873),kind:'boarded'})
  light(leg.front,'ground-1',-1.03,1.43,1.24,.96)
  light(leg.front,'upper-1',-.66,3.43,1.49,1.04,false,3)
  light(leg.back,'over-water',.47,3.39,.961,.921)
  light(leg.gables[-1],'landing',-.68,2.99,.76,1.22,false,1)
  stack(leg,2.36,7.32,-2.71,true)
  const shop=villageRange('tail-byre',[-14800.3,-791.7,-14792.5,-785.8],5.42,3.17,2.09,slate,
    {...details,gableEnds:[1]})
  shop.front.door({id:'yard-0',x:-2.63,width:1.36,height:2.13,sill:gradedSill(shop,-2.63,1.36),paint:oak,kind:'boarded'})
  shop.front.door({id:'yard-1',x:1.28,width:2.73,height:2.41,sill:gradedSill(shop,1.28,2.73),paint:oak,kind:'boarded',paired:true})
  light(shop.gables[1],'hay',0,3.71,.87,.681)
  for(const x of [-2.91,1.92])light(shop.back,'vent-'+x,x,2.21,.52,.467,false,1)
  store('tail-shed',[-14799,-781.8,-14792.9,-777.2],3.17)
  path([end.point(-1.55,.12),end.point(-1.55,4.23),[-14814.4,-767]],1.09)
  for(const [a,b] of [[l,-9.2],[-7.8,-3.18],[-1.81,2.41],[5.05,r]]){
    const n=Math.round((b-a)/.147)
    for(let i=0;i<=n;i++)street.box(a+i*(b-a)/n,.436,3.71,.096,1.22,.074,oak)
    for(const y of [.36,.83])street.box((a+b)/2,y,3.65,b-a,.09,.067,oak)
    street.obstacle((a+b)/2,3.71,b-a,.119)
  }
  // Leave a yard opening and a pedestrian wicket opposite the common well.
  boundary([[-14842,-776],[-14837,-761.38],[-14833.68,-761.15]],.92)
  boundary([[-14830.02,-761.04],[-14815,-760.49]],.94)
  boundary([[-14813.42,-760.45],[-14807.67,-760.4],[-14804,-775]],.91)
  boundary([[-14799,-764],[-14787,-764],[-14783,-776],[-14789,-780]],.91)
  const gate=run(-14833.68,-761.15,-14830.02,-761.04)
  for(const k of sides)gate.box(k*gate.w/2,.57,0,.203,1.84,.211,ivory)
  const leaf=face(gate,-gate.w/2,0,1.34)
  for(const y of [.27,.54,.81,1.08,1.35])leaf.box(1.78,y,0,3.56,.106,.065,ivory)
  for(const x of [.13,3.48])leaf.box(x,.787,0,.129,1.32,.116,ivory)
  leaf.beam(.15,.25,.069,3.48,1.36,.069,.076,ivory)
  leaf.obstacle(1.78,0,3.56,.116)
  path([[-14831.8,-756],[-14831.84,-761],[-14832.27,-770],[-14828,-777]],2.22)
}

// OS 1899 and SP3507, parcel 50. Change of depth opposite the pump.
// Read the broken inner edge as an open range. The eaves pitch, use
// as a feeding shed, number of posts and stable fittings are conjectural.
function eastCourt(){
  const line=run(-14846.7,-845,-14824.2,-815.2),end=line.w/2,step=3.27
  const f=run(...line.point(-end,0),...line.point(step,0))
  const w=f.w,d=3.32,h=2.71,roof='#844c38'
  const model=building(f,{id:'ducklington/mill-east',width:w,depth:d,eaves:h,base:-1.06,
    period:1913,wall,roof:{rise:1.51,cover:roof},source,
    inferred:'Open-fronted stock shed, trusses, high air slits and feed trough'})
  f.footprint(0,-d/2,w,d)
  const rear=model.elevation('rear',face(f,0,-d,pi),{skin:true})
  for(const x of [-6.24,-3.39,3.39,6.24])barnVent(rear,'air-'+x,x,1.99,.21,.647)
  f.obstacle(0,-d+.106,w,.215)
  pitch(f,0,h,-d/2,w,d,1.51,roof,wall,[-1])
  f.box(-w/2+.163,(h-1.06)/2,-d/2+.08,.324,h+1.06,d-.16,wall)
  f.obstacle(-w/2+.163,-d/2,.324,d)
  f.box(0,h-.12,-.201,w,.236,.21,oak)
  f.box(0,h-.12,-d+.105,w,.237,.21,oak)
  f.box(0,h+1.286,-d/2,w,.191,.183,oak)
  // End ties bear on the stone returns. Brace the two clear bays
  // beside the north door without obstructing movement between them.
  for(let i=1;i<5;i++){
    const x=w*(i/5-.5)
    f.box(x,.038,-.204,.391,.687,.413,trim)
    f.box(x,h/2,-.204,.207,h,.207,oak)
    f.obstacle(x,-.204,.391,.413)
    f.box(x,h-.112,-d/2,.177,.216,d-.15,oak)
    for(const k of sides){
      f.beam(x,h-.971,-.203,x+k*.974,h-.113,-.203,.126,oak)
      f.beam(x,h-.074,-d/2+k*(d/2-.106),x,h+1.374,-d/2,.141,oak)
    }
  }
  const rack=retain(face(f,5.95,-d+.53),'hayrack')
  rack.box(0,.192,0,7.51,.714,.649,honey)
  rack.box(0,.55,0,7.28,.026,.48,'#715e43')
  rack.obstacle(0,0,7.49,.66)
  for(let j=-14;j<=14;j++)rack.beam(j*.25,.923,0,j*.25,1.926,.376,.047,oak)
  rack.box(0,1.903,.376,7.28,.142,.118,oak)
  rack.box(0,.952,0,7.28,.144,.117,oak)
  for(const k of sides){
    rack.box(k*3.59,1.14,-.099,.136,1.789,.124,oak)
    rack.box(k*3.59,1.91,.01,.122,.126,.869,oak)
  }
  const details={source,inferred:'Stable use, roof step, doors and high vents',gableEnds:[-1,1]}
  const stable=villageRange('mill-east-byre',[...line.point(step,0),...line.point(end,0)],
    3.81,3.17,1.86,roof,details)
  for(const [i,x] of [[4,-6.1],[5,1.43]]){
    stable.front.door({id:'yard-'+i,x,width:1.326,height:2.197,sill:gradedSill(stable,x,1.326),
      kind:'boarded',paint:oak})
    stable.box(x,2.437,.013,1.75,.226,.193,oak)
    light(stable.front,'stall-'+i,x+2.1,1.864,1.29,.74)
  }
  for(const x of [-4.91,-2.63,.59,4.39,6.76])barnVent(stable.back,'air-'+x,x,2.121,.243,.679)
  barnVent(stable.gables[1],'end',-.32,3.47,.262,.792)
  // The gate range projects into the enclosure. The outer elevation
  // follows the orchard track. Recess the lock-up on the pump side.
  const gate=villageRange('mill-gate',[...line.point(end,9.89),...line.point(end,0)],
    4.06,2.58,1.43,roof,{...details,gableEnds:[-1]})
  gate.front.door({id:'yard-0',x:-2.59,width:2.44,height:2.159,sill:gradedSill(gate,-2.59,2.44),
    kind:'boarded',paired:true,paint:oak})
  light(gate.front,'track',2.091,1.64,.961,.762)
  gate.back.door({id:'lock-up',x:-.763,width:1.08,height:1.99,kind:'boarded',
    paint:oak,sill:gradedSill(gate.back,-.763,1.08)})
  path([[-14837,-810],line.point(11.86,11.8),line.point(11.4,7.52),
    line.point(12.35,4),line.point(10.1,2.81),line.point(10.1,.51)],1.56)
  path([line.point(11.4,7.52),line.point(2,5),line.point(-2.9,4),
    line.point(-12.14,3.55),[-14851.55,-835.96]],1.64)
  barnVent(gate.back,'vent-0',2.631,1.79,.221,.63)
  light(gate.gables[-1],'high',.126,2.659,.839,.774)
}
