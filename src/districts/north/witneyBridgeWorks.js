import {crossGable} from '../../architecture/gable.js'
import {site} from '../../core/site.js'
import {industrialFlue,industrialRange} from '../../architecture/industrial.js'
import {material} from '../../architecture/materials.js'
import {run,face,pi,sides,gradedSill,pitch,stack,slate,brick,iron,oak} from '../../architecture/range.js'
import {projection,streetRange} from '../../architecture/stoneRange.js'
import {yardStair} from '../../architecture/yardStair.js'
import {path,parcel,gravel,clay} from '../../landscape/cover.js'

const stone=material('rubble','#bcaa8b'),ash=material('ashlar','#d1bb99')
const red=material('brick','#955f4b'),tile='#82776a',boarding='#645142'

function load(f,id,x,width,height){
  const sill=gradedSill(f,x,width,.117)
  f.door({id,x,width,height,sill,paired:width>1.71,kind:'boarded',paint:boarding})
  f.box(x,sill+height+.141,.024,width+.51,.271,.19,oak)
  f.box(x,sill-.31,.092,width+.116,.593,.367,ash)
}
function light(f,x,y,width,height,lights=3,rows=3,kind='fixed'){
  f.opening({id:'light-'+x+'-'+y,x,y,width,height,lights,rows,kind,trim:kind==='fixed'?iron:'#ddd4c2'})
  f.box(x,y+height/2+.116,.042,width+.41,.218,.184,ash)
}

// Smith's steam mill, distinct from Witney Mills. OS SP3510SE rotated
// to the 280-foot sheds behind the 1899 front. The southern return
// stands inside the bend. Leave the riverbank and the two narrow
// ways between sheds clear. No headrace or wheel here.
export function steamWorks(gate,depth){
  const bearing=Math.atan2(153.77,127.886)
  const axes=site(0,0,-15230,-3680,bearing)
  const at=axes.point
  const plot=(name,x,z,X,Z,d)=>({
    id:'witney/bridge-works-'+name,from:at(x,z),to:at(X,Z),depth:d,period:1905,
    source:'OS 25in SP3510SE, NHLE 1211895, Witney Wool Trail (2019) p20',
    inferred:'Backs estimated from the OS. Functions, eaves, glazing, stack site and upper stair position conjectural.',
    wall:stone,levels:1,graded:true
  })
  parcel([at(-4,-94),at(119,-94),at(119,-31),at(34,-31),at(28,-21),at(2,-21)],gravel)
  path([gate.survey(0,1.93),gate.survey(0,-depth-1),at(10,-52),at(20,-52),
    at(20.5,-64),at(34,-72),at(64,-75)],2.8)
  // River lights. The return interrupts this wall for the width of
  // four bays. Its blank end is against the long range. Keep the
  // store doors facing the lane where a cart can still pass.
  const river=streetRange({...plot('river',34,-32.84,116,-31.7,12.44),
    eaves:4.7,roof:{rise:2.72,cover:tile},gableEnds:sides})
  const s=river.front
  for(let i=0;i<20;i++){
    const x=s.w*((i+.5)/20-.5)
    if(i<12||i>15)light(s,x,2.42,2.33,2.66,4,5)
    if(i===2||i===13||i===18)load(river.rear,'lane-'+i,-x,2.47,2.95)
    else light(river.rear,-x,2.36,1.75,2.47,3,4)
  }
  for(const k of sides){
    const e=river.ends[k]
    light(e,0,5.51,1.04,1.28,2,3)
    for(const x of [-3.84,0,3.84])light(e,x,2.37,2.04,2.58,4,5)
  }
  industrialRange({...plot('return',83.21,-32.15,83.02,-18.73,16.4),
    ends:[1],bays:3,rearDoors:[],doors:[],floor:3.31,rise:2.48,roof:tile})
  const room=industrialRange({...plot('loom',30,-48.21,119,-47.27,13.25),
    floor:4.51,bays:21,rearBays:20,windowWidth:2.57,doors:[0,7,16],rearDoors:[2,11,18],rise:2.68})
  // Ridge lantern, narrow glazing beneath the capping. The OS does
  // not resolve the form of the roof lights over the weaving floor.
  const m=room.front
  for(const x of [-30,-10,10,30]){
    m.box(x,7.81,-6.625,17.6,1.27,1.38,'#45504e')
    pitch(m,x,8.44,-6.625,17.68,1.57,.37,slate,boarding)
    for(const k of sides){
      for(const y of [7.67,8.37])m.box(x,y,-6.625+k*.724,17.73,.11,.121,boarding)
      for(let i=0;i<=11;i++)m.box(x+(i-5.5)*1.6,8.02,-6.625+k*.726,.09,.74,.112,boarding)
    }
  }
  industrialRange({...plot('east',77,-63.71,118.5,-62.97,10.23),
    floor:3.86,bays:9,rearBays:7,windowWidth:1.93,doors:[],rearDoors:[2,6],rise:2.31,segmental:1})
  // The northern gallery backs onto the way through No.12–14.
  const gallery=streetRange({...plot('gallery',30,-94.1,81.9,-94.1,5.14),
    eaves:3.46,roof:{rise:1.38,cover:slate}})
  for(const x of [-23.39,-19.81,-16.23,-12.65,-5.49,-1.91,1.67,5.25,8.83,15.99,19.57,23.15])
    light(gallery.front,x,1.84,1.77,1.68)
  for(const x of [-9.07,12.41])load(gallery.front,'load-'+x,x,2.33,2.53)
  industrialRange({...plot('north',83.1,-94.51,117,-94.32,8.39),
    ends:[1],floor:3.6,bays:8,doors:[1,7],rearBays:4,rearDoors:[],rise:2.23,wall:red})
  // Loading court beside the entrance. Recess the upper stair into
  // the yard. The street party wall here runs into No.10.
  const store=streetRange({...plot('store',-4,-61,19,-61,9.54),
    eaves:6.89,roof:{rise:2.77,cover:tile},gableEnds:[1]})
  const f=store.front
  for(const x of [-9.3,-5.68,-2.06,1.56,8.8]){
    light(f,x,5.14,1.67,1.98,3,4)
    if(x<-4)light(f,x,1.69,1.77,1.85)
    light(store.rear,-x,5.14,1.53,1.98,3,4)
  }
  load(f,'load',8.8,2.67,2.93)
  f.door({id:'stair-door',x:5.19,sill:3.52,width:1.58,height:2.37,kind:'boarded',paint:oak})
  yardStair(f,{id:'stair',x:5.19,sill:3.52,paint:iron})
  light(store.ends[1],0,4.83,1.67,2.04)
  const engine=streetRange({...plot('engine',4.7,-23.45,29.12,-23.45,9.21),
    eaves:5.39,roof:{rise:2.6,cover:slate},gableEnds:[1]})
  for(const x of [-9.68,-4.84,0,4.84,9.68])
    engine.front.opening({id:'engine-'+x,x,y:2.77,width:2.36,height:3.15,kind:'segmental',lights:4,rows:5,trim:iron})
  light(engine.ends[1],0,3.18,2.53,2.74,4,5)
  const boiler=streetRange({...plot('boilers',29.12,-42.44,4.7,-42.44,9.78),
    eaves:5.91,roof:{rise:2.87,cover:slate},wall:red,gableEnds:[-1]})
  for(const x of [-9.31,-4.67,0,9.31]){
    boiler.front.opening({id:'high-'+x,x,y:3.89,width:2.41,height:2.53,kind:'segmental',lights:4,rows:5,trim:iron})
  }
  load(boiler.front,'coal',4.67,3.27,3.52)
  light(boiler.ends[-1],0,3.86,2.59,2.36,4,5)
  const out=streetRange({...plot('north-return',21,-80.5,29.8,-80.5,13.23),
    gableEnds:[-1],eaves:4.26,roof:{rise:2.36,cover:slate},wall:red})
  load(out.front,'works',-1.73,2.51,2.74)
  light(out.front,2.26,2.32,1.52,1.78)
  for(const x of [-4.28,0,4.28])light(out.ends[-1],x,2.14,1.94,2.32,4,4)
  // Beyond the gallery the OS shows two deeper blocks. Their axes
  // differ slightly and a spur opens between them. Keep the way from
  // No.12–14 on the south side of these footprints. Paired low ridges
  // and tall end glazing infer daylight over broad, single floors.
  parcel([at(21,-122),at(119,-124),at(119,-100),at(21,-100)],gravel)
  path([at(48.17,-101.71),at(68.94,-101.96),at(68.52,-119.48),at(69.11,-128)],3.01)
  for(const [name,x,z,X,Z,d,front] of [
    ['west-finish',39.16,-105.36,65.21,-105.98,17.48,true],
    ['east-finish',72.73,-106.03,114.13,-106.88,17.19,false]
  ]){
    const length=Math.hypot(X-x,Z-z)
    const dx=d*(Z-z)/(2*length),dz=-d*(X-x)/(2*length)
    const h=front?4.79:4.27,r=front?2.12:1.84
    for(const i of [0,1]){
      const room=streetRange({...plot(name+'-'+i,x+i*dx,z+i*dz,X+i*dx,Z+i*dz,d/2),
        gableEnds:sides,eaves:h,wall:front?stone:red,roof:{rise:r,cover:slate}})
      for(const k of sides){
        const e=room.ends[k]
        if(k===(front?1:-1)&&i===0)load(e,'door',.16,2.59,3.07)
        else for(const u of [-1.97,1.97])light(e,u,h*.53,2.16,2.19,3,4)
        light(e,0,h+.58,1.16,.91,2,2)
      }
      const outer=i?room.rear:room.front
      const n=front?7:10
      for(let j=0;j<n;j++){
        const u=(j+.5-n/2)*length/n
        if(j===(i?2:front?4:7))load(outer,'goods',u,2.31,2.91)
        else if(front)light(outer,u,2.43,2.31,2.53,4,4)
        else outer.opening({id:'machine-'+j,x:u,y:2.24,width:2.16,height:2.26,
          kind:'segmental',lights:3,rows:4,trim:iron})
      }
      outer.box(0,h-.076,.16,length,.132,.14,iron)
      for(const k of sides)outer.cyl(k*(length/2-.24),h/2,.156,.064,.064,h,iron,7)
    }
  }
  // The long north boundary shed stops short of the turn into the
  // works. No openings on the party wall against County Court land.
  const stores=streetRange({...plot('outer-store',5.33,-104.77,34.16,-104.77,7.32),
    eaves:4.38,roof:{rise:2.36,cover:tile},gableEnds:[1]})
  for(const x of [-11.94,-5.72,-2.51,.63,7.86,12.47])light(stores.front,x,2.09,1.71,1.96,3,4)
  load(stores.front,'take-in',-9.01,2.74,3.04)
  load(stores.front,'entry',4.98,1.31,2.34)
  light(stores.ends[1],0,2.26,1.94,2.29)
  // Inner return set off the approach to the northern gallery.
  const inner=streetRange({...plot('inner-store',-1.28,-85.86,17.97,-85.86,7.44),
    eaves:3.94,roof:{rise:2.12,cover:tile},gableEnds:[1]})
  for(const x of [-7.59,-3.8,4.62,7.63])light(inner.front,x,1.92,1.45,1.71)
  load(inner.front,'load',.41,2.94,2.79)
  light(inner.ends[1],.15,2.02,1.62,1.74)
  const chimney=site(0,0,...at(25.5,-59.1),bearing)
  chimney.box(0,2.4,0,4,6.7,4,stone)
  chimney.cyl(0,17,0,1.09,1.94,25.6,stone,12)
  for(const y of [5.56,28.62,29.8])chimney.cyl(0,y,0,y<6?2.4:1.34,y<6?2.45:1.39,.41,ash,12)
  industrialFlue(chimney,30.065,.93,12,'#302c2a')
  chimney.block(0,0,4,4)
}

// OS SP3509N, SP3560209685. The Smy. mark belongs beside the
// setback at the north end of this island. NHLE 1289142 describes
// a C17 three-unit house and an extra bay at the left. Keep the C19
// stucco and upper joinery. Omit the C20 shop fronts and roof tiles.
export function smithyIsland(){
  const s=run(-15404,-3194.2,-15402,-3165.8)
  const wash=material('render','#d6c9ad')
  function section(id,start,end,z,depth,eaves,rise,gableEnds){
    return streetRange({id:'witney/bridge-smithy-'+id,period:1905,
      source:'OS SP3509N (Smy.), NHLE 1289142',
      inferred:'Forge at left. Earlier roofing, ground lights, stacks and extent of outshut conjectural.',
      from:s.point(start-s.w/2,z),to:s.point(end-s.w/2,z),depth,eaves,
      roof:{rise,cover:tile},wall:wash,gableWall:stone,gableEnds})
  }
  const forge=section('forge',0,8.9,-.72,7.1,5.26,2.82,[-1])
  load(forge.front,'horse',1.36,2.99,2.79)
  light(forge.front,-2.28,1.83,1.92,1.58)
  light(forge.front,.89,4.03,1.75,1.36,3,3,'casement')
  light(forge.rear,-1.57,2.16,2.13,1.34)
  light(forge.ends[-1],1.14,2.13,2.28,1.52,4,3)
  light(forge.ends[-1],0,4.08,1.31,1.21,2,2,'casement')
  const flue=face(forge.front,-2.62,-3.15)
  for(const [height,width,depth,y] of [[3.1,1.12,1.31,8.22],[.13,1.39,1.54,9.42],[.29,1.24,1.43,9.68]])
    flue.box(0,y,0,width,height,depth,red)
  industrialFlue(flue,9.86,.41,8)
  const house=section('house',8.9,s.w,0,6.46,5.37,3.23,[1])
  const f=house.front
  // Three windows, two distinct patterns. The horizontal timber
  // heads at ground level die short of the piers at both doors.
  light(f,-6.36,4.09,1.81,1.42,3,3,'casement')
  light(f,-.41,4.09,1.62,1.29,3,3,'casement')
  light(f,6.15,4.09,1.28,1.47,1,2,'sash')
  light(f,-7.31,1.61,2.13,1.63,3,3,'casement')
  light(f,-.74,1.62,1.19,1.38,2,2,'casement')
  light(f,6.15,1.61,1.58,1.64,3,4,'sash')
  for(const x of [-4.62,3.43]){
    f.door({id:'entry-'+x,x,width:1.02,height:2.12,sill:gradedSill(f,x,1.02,.11),paint:x<0?oak:'#35483b'})
    f.box(x,2.39,.052,1.39,.169,.21,oak)
  }
  const end=house.ends[1]
  end.door({id:'door',x:1.12,width:1.01,height:2.29,sill:gradedSill(end,1.12,1.01,.13),paint:oak})
  light(end,-1.47,1.61,1.4,1.67,3,4,'sash')
  light(end,-.33,4.29,1.31,1.36,2,3,'casement')
  stack(f,-2.67,8.37,-3.23,3,brick)
  const back=house.rear
  const r=projection(back,'return',face(back,.48,1.36),{width:5.21,depth:1.39,base:-1.31,top:5.37,wall:stone})
  r.block(0,-.68,5.21,1.36)
  crossGable(r,'gable',{x:0,width:5.21,eaves:5.37,rise:2.93,wall:stone,cover:tile,depth:4.33})
  stack(r,0,8.13,-1.51,2,stone)
  light(r,0,4.26,1.47,1.29,2,3,'casement')
  r.box(0,4.26,.027,.12,1.37,.135,oak)
  for(const k of sides)r.box(.052*k,4.26,.079,.048,1.37,.051,oak,k*pi/4)
  load(r,'rear',-.97,1.12,2.13)
  light(r,1.11,1.63,1.08,1.19,2,2,'casement')
  const shed=projection(back,'outshut',face(back,-5.95,1.35),{width:7.6,base:-1.22,top:2.67,depth:1.4,wall:stone})
  shed.block(0,-.67,7.6,1.35)
  shed.box(0,2.97,-.681,7.81,.13,1.72,slate,0,0,.49)
  load(shed,'outshut',.93,1.29,2.11)
  light(shed,-1.53,1.54,1.31,1.12,2,3,'casement')
  light(back,-5.88,4.31,1.18,1.14,2,3,'casement')
  load(back,'workshop',4.61,1.07,2.21)
  light(back,7.64,1.71,1.44,1.54,2,3,'casement')
  light(back,6.26,4.16,1.22,1.41,2,3,'casement')
}

// Gas House Lane. Keep the guide frames, tank sizes and lift heights
// of the two bells. The main lane continues in witneyGardens.
export function gasWorks(){
  parcel([[-15387,-3255],[-15277,-3251],[-15276,-3219],[-15364,-3223]],clay)
  // The long loft is skew. Pull towards the northern return until
  // clear of the far gable, then join the surveyed lane beyond it.
  path([[-15394.6,-3276.3],[-15385,-3273.63],[-15376,-3271.24],[-15359,-3267.17],[-15351,-3263.36]],3.2,gravel)
  path([[-15324,-3259],[-15320,-3245]],2.71,gravel)
  for(const [x,z,r,h] of [[-15330,-3240,6.93,6.8],[-15290,-3230,5.37,4.61]]){
    const f=site(0,0,x,z)
    f.block(0,0,r*1.86,r*1.86)
    f.cyl(0,-.33,0,r+.39,r+.45,2.09,brick,28)
    f.cyl(0,h/2,0,r,r,h,'#464946',32)
    f.cyl(0,h+.33,0,r*.54,r,.66,'#595952',32)
    for(const y of [.74,h*.53,h-.24])f.cyl(0,y,0,r+.12,r+.12,.16,iron,32)
    for(let i=0;i<12;i++){
      const q=i*pi/6,p=face(f,Math.sin(q)*(r+.23),Math.cos(q)*(r+.23),q)
      p.box(0,5,0,.19,10,.19,iron)
      for(const y of [5.3,9.65])p.beam(0,y,0,(r+.23)*.5,y,-(r+.23)*.134,.11,iron)
      p.beam(0,.83,0,(r+.23)*.5,5.3,-(r+.23)*.134,.082,iron)
    }
  }
  const plot={wall:red,period:1905,source:'OS SP3509N, Gas House Lane',
    inferred:'Shed functions, materials, retort ventilation and frame details conjectural.'}
  const retort=streetRange({...plot,id:'witney/bridge-gas-retort',from:[-15340,-3249.2],to:[-15339,-3258.24],
    depth:11.96,eaves:5.13,roof:{rise:2.51,cover:slate},gableEnds:sides})
  load(retort.front,'doors',-.85,3.26,3.53)
  light(retort.front,2.66,2.47,1.61,2.39)
  for(const k of sides){
    const g=retort.ends[k]
    for(const x of [-3.79,0,3.79])light(g,x,3.32,2.03,2.26,4,4)
    g.opening({id:'vent',kind:'fixed',x:0,y:5.91,width:1.96,height:1.11,lights:3,rows:2,trim:iron})
    for(let i=0;i<5;i++)g.box(0,5.5+.21*i,.061,2,.117,.25,boarding,0,0,.47)
  }
  const bench=streetRange({...plot,id:'witney/bridge-gas-stores',from:[-15391,-3236],to:[-15363,-3239],
    depth:4.78,eaves:3.1,roof:{rise:1.62,cover:slate},gableEnds:[1]})
  for(const x of [-11.68,-2.35,7.27])load(bench.front,'doors-'+x,x,2.94,2.56)
  for(const x of [-7.03,2.35,11.74])light(bench.front,x,1.7,1.57,1.34)
  light(bench.ends[1],0,1.64,1.73,1.41)
  const house=streetRange({...plot,id:'witney/bridge-gas-house',from:[-15363,-3244],to:[-15356,-3246],
    depth:5,eaves:3.57,roof:{rise:2.26,cover:slate},gableEnds:[1]})
  load(house.front,'door',-1.9,1.2,2.28)
  light(house.front,1.66,1.66,1.79,1.81,3,4,'sash')
  light(house.ends[1],0,2.33,1.29,1.49)
  stack(house.front,-2.41,5.39,-2.48,2,brick)
}
