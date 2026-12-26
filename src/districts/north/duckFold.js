import {Color} from 'three'
import {retain} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {run,face,pi,pitch,sides,gradedSill} from '../../architecture/range.js'
import {sweep,loft} from '../../architecture/geometry/surfaces.js'
import {material,masonry} from '../../architecture/materials.js'
import {path,parcel,gravel,lawn} from '../../landscape/cover.js'
import {villageRange,light} from './duckRanges.js'
import {dryWall} from './duckWalls.js'
import {villageHedge} from './duckHedges.js'

const oak='#695038',iron='#393734',slab='#797261',stone=material('rubble','#bcaa8c')
const thatch='#978565',brick=material('brick','#94543b')
const source='OS SP3507 plot 247, WODC Ducklington pp.4,7–8 and NHLE 1048997'

// NHLE distinguishes the ovolo front from the diamond-set yard mullions.
// Section sizes, pegs and the lead pitch on the surviving light are inferred.
export function woodLight(f,id,x,y,w,h,lights,section='square'){
  const t=.087,step=(w-t)/lights
  f.opening({id,x,y,width:w,height:h,kind:'fixed',lights,rows:4},({depth:z})=>{
    f.box(x,y,z,w,h,.032,{inset:'#384544'})
    for(const k of sides){
      f.box(x+k*(w-t)/2,y,-.025,t,h,.133,oak)
      f.box(x,y+k*(h-t)/2,-.025,w,t,.133,oak)
      for(const j of sides)f.cyl(x+k*(w-t)/2,y+j*(h-t)/2,.046,.014,.014,.028,'#b09266',7,0,pi/2)
    }
    for(let j=1;j<lights;j++){
      const u=x+step*(j-lights/2)
      if(section==='ovolo'){
        const profile=[[-.069,-.082],[.069,-.082],[.069,-.019],[.057,-.019],
          [.055,.008],[.047,.024],[.033,.035],[.022,.037],[.022,.049],
          [-.022,.049],[-.022,.037],[-.033,.035],[-.047,.024],[-.055,.008],[-.057,-.019],[-.069,-.019]]
        sweep(f,new Color(oak),[[u,y-h/2+t,0],[u,y+h/2-t,0]],profile,{up:[0,0,1],closed:true,range:185})
      }else f.box(u,y,-.026,.118,h-2*t,.118,oak,section==='diamond'?pi/4:0)
    }
    const bars=retain(f,id)
    const rows=section==='lead'?6:4,columns=section==='lead'?4:2
    for(let j=1;j<rows;j++)bars.box(x,y+(h-2*t)*(j/rows-.5),z+.025,w-2*t,.014,.016,iron)
    for(let i=0;i<lights;i++)for(let j=1;j<columns;j++){
      bars.box(x+step*(i+j/columns-lights/2),y,z+.025,.014,h-2*t,.016,iron)
    }
  })
  f.box(x,y+h/2+.099,.012,w+.44,.202,.19,oak)
  f.box(x,y-h/2-.045,.024,w+.16,.097,.226,'#cbb898',0,0,.084)
}

// SP 35898 07734 and the WODC plan place Windrush Cottage on the long
// bar above the Smithy lettering. Keep the taller C18 bay, before the
// C20 bathroom, hipped dormer and re-facing of the ridge stack.
function windrush(){
  const line=run(-15109.52,-1222.43,-15098.64,-1236.53)
  const left=-line.w/2,join=left+4.89,right=line.w/2,d=4.62
  const details={source,inferred:'1913 thatch, left door and lower casement, stack caps and rear service use'}
  const f=villageRange('windrush-cottage',[...line.point(join,0),...line.point(right,0)],
    d,2.87,3.24,thatch,{...details,gableEnds:[1]})
  const door=-.14
  f.front.door({id:'lobby',x:door,width:.94,height:1.92,sill:gradedSill(f,door,.94),paint:oak,kind:'boarded'})
  f.box(door,2.13,.026,1.47,.219,.21,oak)
  for(const x of [-3.29,3.08])woodLight(f.front,'ovolo-'+x,x,1.43,1.83,1.13,3,'ovolo')
  woodLight(f.back,'leaded',3.32,1.42,1.72,1.14,3,'lead')
  woodLight(f.back,'pegged',-3.48,1.36,1.69,1.12,3,'diamond')
  woodLight(f.gables[1],'loft',-.72,3.6,.73,.82,1)
  for(const x of [door,f.w/2-.51]){
    const y=x===door?7.39:6.41
    f.box(x,(4+y)/2,-d/2,1.08,y-4,.81,stone)
    if(x!==door)f.box(x,6.97,-d/2,.846,1.28,.669,brick)
    f.box(x,y+.04+(x===door?0:1.17),-d/2,x===door?1.21:.99,.154,.93,x===door?stone:brick)
  }
  const b=villageRange('windrush-extension',[...line.point(left,0),...line.point(join,0)],
    d,4.48,2.11,thatch,{...details,gableEnds:[-1]})
  for(const y of [1.36,3.47])light(b.front,'casement-'+y,-.65,y,1.56,1.07,false,3)
  b.front.door({id:'entry',x:1.16,width:.89,height:1.91,sill:gradedSill(b,1.16,.89),paint:'#37473b',kind:'boarded'})
  light(b.back,'chamber',.71,3.42,1.12,.96)
  b.back.door({id:'yard',x:-1.16,width:.86,height:1.89,sill:gradedSill(b.back,-1.16,.86),paint:oak,kind:'boarded'})
  b.box(-1.97,6.31,-d/2,.722,2.79,.663,brick)
  for(const y of [7.34,7.68])b.box(-1.97,y,-d/2,.84,.133,.79,brick)
  path([[-15106,-1211],b.point(1.16,3.38),b.point(1.16,.19)],1.08)
  path([f.point(door,.14),f.point(door,2.65),[-15100,-1223]],1.13)
  parcel([line.point(left,.05),line.point(right,.05),line.point(right,1.69),line.point(left,3.24)],lawn)
  villageHedge([line.point(right,0),[-15099.22,-1241.69],[-15102.71,-1245.12]],1.01,.64)
}

// SP3507: smaller buildings under the Smithy lettering around a yard.
// Keep its dirt floor continuous with the lane through the double doors.
function smithy(){
  const f=run(-15118.06,-1211.58,-15111.43,-1220.85)
  const w=f.w,d=3.67,h=3.39,r=2.08
  const model=building(f,{id:'ducklington/smithy',period:1913,width:w,depth:d,eaves:h,
    source:'OS SP3507 Smithy south of NHLE 1048997',wall:stone,base:-1.1,roof:{rise:r,cover:slab},
    inferred:'Forge bay within the yard, doors, roof, hearth, anvil, trough and ironwork'})
  const front=model.elevation('front',f,{skin:true})
  const back=model.elevation('rear',face(f,0,-d,pi),{skin:true})
  f.footprint(0,-d/2,w,d)
  pitch(f,0,h,-d/2,w,d,r,slab,stone)
  for(const k of sides){
    f.box(k*(w/2-.15),(h-1.1)/2,-d/2,.30,h+1.1,d-.32,stone)
    f.obstacle(k*(w/2-.15),-d/2,.3,d)
    f.box(0,h-.1,k>0?-.19:.19-d,w,.211,.191,oak)
    f.box(0,h+r*.48,-d/2+k*d/4,w,.17,.17,oak)
  }
  for(const x of [-4.81,-1.41,1.96,4.94]){
    f.box(x,h-.11,-d/2,.15,.19,d-.24,oak)
    for(const k of sides)f.beam(x,h,-d/2+k*d/2,x,h+r,-d/2,.152,oak)
  }
  for(const x of [-4.51,1.08,4.64]){
    light(front,'smithy-'+x,x,1.65,1.33,1.19)
    if(x<2)light(back,'rear-'+x,-x,1.92,1.29,.91)
  }
  front.door({id:'office',x:2.93,width:.91,height:2.07,sill:gradedSill(f,2.93,.91),paint:oak,kind:'boarded'})
  const x=-1.78,a=1.57,top=2.84
  front.aperture({x,width:2*a,top,part:'cart-doors'})
  front.part('cart-doors',{kind:'entrance',x,y:top/2,width:2*a,height:top,depth:-.16})
  f.box(x,top+.125,-.063,2*a+.57,.25,.35,oak)
  f.obstacle(0,-d+.08,w,.16)
  for(const k of sides){
    const u=x+k*a,end=k*w/2
    f.obstacle((u+end)/2,-.09,Math.abs(end-u),.18)
    f.box(u+k*.091,1.21,-.064,.18,3.24,.27,oak)
    const leaf=face(f,u,.073,k*1.47)
    for(let i=0;i<8;i++)leaf.box(-k*(i+.5)*a/8,1.46,0,a/8-.009,2.72,.077,oak)
    for(const y of [.41,2.44]){
      leaf.box(-k*a/2,y,-.069,a,.152,.079,'#83664b')
      leaf.box(-k*.65,y,.053,1.31,.087,.038,iron)
      leaf.cyl(0,y,0,.043,.043,.207,iron,8)
    }
    leaf.beam(0,.43,-.074,-k*a,2.41,-.074,.118,oak)
    leaf.obstacle(-k*a/2,0,a,.15)
  }
  const fire=face(f,3.17,-2.78)
  fire.box(0,.21,0,2.72,1.07,1.34,brick)
  fire.box(0,.781,0,2.79,.117,1.46,iron)
  fire.box(0,1.32,-.56,2.42,1.02,.27,brick)
  for(const k of sides)fire.box(k*1.04,1.36,-.12,.274,1.19,1.04,brick)
  fire.box(0,1.37,-.399,1.82,1.12,.086,'#281f1a')
  const hood=(w,y,d)=>[[-w,y,-.61],[w,y,-.61],[w,y,d],[-w,y,d]]
  loft(fire,new Color(iron),[hood(1.32,1.89,.81),hood(1.32,2.04,.81),hood(.51,3.12,.26)],{smooth:false})
  fire.box(0,4.99,-.16,.95,4.02,.81,brick)
  for(const y of [6.63,6.98])fire.box(0,y,-.16,1.11,.13,.98,brick)
  fire.obstacle(0,0,2.76,1.39)
  const anvil=face(f,.06,-1.68,.36)
  anvil.cyl(0,.18,0,.337,.391,.72,'#67492d',10)
  for(const y of [.14,.47])anvil.cyl(0,y,0,.362,.367,.049,iron,10)
  anvil.box(0,.6,0,.51,.14,.391,iron)
  anvil.box(0,.72,0,.28,.17,.21,iron)
  anvil.box(0,.847,0,.674,.128,.29,iron)
  anvil.cyl(-.52,.84,0,.013,.139,.414,iron,10,pi/2)
  anvil.obstacle(-.06,0,.91,.73)
  for(const x of [4.12,4.32,4.52]){
    const rim=Array.from({length:24},(_,i)=>[x,.66+.63*Math.sin(i*pi/12),.84+.63*Math.cos(i*pi/12)])
    sweep(f,new Color(iron),rim,[[-.017,-.042],[.017,-.042],[.017,.042],[-.017,.042]],{up:[1,0,0],closed:true,loop:true})
  }
  f.obstacle(4.32,.84,.55,1.34)
  masonry(f,-4.58,.26,.61,1.86,.74,.93,'#ad9875')
  f.box(-4.58,.632,.61,1.61,.031,.72,'#536262')
  f.obstacle(-4.58,.61,1.87,.931)
  path([f.point(x,-1),f.point(x,2.81),[-15109,-1210],[-15108,-1206]],2.02)
  parcel([f.point(-w/2,0),f.point(w/2,0),[-15104,-1214],[-15112,-1206]],gravel)
}

export function foldHead(){
  windrush()
  smithy()
  // Two shallow ranges beside the well. Keep the path west of both.
  const shed=villageRange('smithy-coal',[-15103.22,-1211.6,-15097.39,-1208.36],1.94,2.22,.96,slab)
  shed.front.door({id:'coal',x:-1.68,width:1.51,height:1.78,kind:'boarded',paired:true,paint:oak})
  light(shed.front,'shutter',1.55,1.46,.72,.64)
  const store=villageRange('smithy-store',[-15097.39,-1208.36,-15093.04,-1205.97],1.95,2.44,1.21,slab)
  store.front.door({id:'store',x:.71,width:1.39,height:1.92,kind:'boarded',paint:oak})
  light(store.back,'vent',1.06,1.49,.64,.47)
  dryWall([[-15093.04,-1205.97],[-15090,-1204.33],[-15081,-1199.84]],.94)
}

// Narrow unglazed vents. Cut to the inner leaf and bed a single
// stone across the head. The dark throat has no window or glass.
export function barnVent(f,id,x,y,width,height){
  const base=y-height/2,top=y+height/2
  const depth=f.aperture({x,width,base,top,part:id})
  f.part(id,{kind:'vent',x,y,width,height,depth})
  const throat=retain(f,id)
  throat.box(x,y,depth-.013,width,height,.039,'#231f1a')
  f.box(x,top+.077,.012,width+.34,.154,.184,stone)
  f.box(x,base-.051,.022,width+.21,.113,.205,'#b2a081',0,0,.17)
}

// SP3507. Put the threshing floor beside the small projection in
// the west range with opposing doors for winnowing. No known elevation.
export function foldBarns(){
  const details={source:'OS SP3507 west of Smithy, WODC Ducklington pp.3–5',
    inferred:'Barn and byre uses, doors and ventilation, workshop junction and yard gate'}
  function door(f,id,x,width,h){
    const sill=gradedSill(f,x,width,.041),paired=width>2
    f.door({id,x,width,height:h-sill,sill,kind:'boarded',paired,paint:oak})
    f.box(x,h+.123,.026,width+.58,.239,.231,oak)
    if(paired)for(const k of sides){
      const u=x+k*(width/2-.085)
      f.box(u,h/2,.034,.143,h,.106,'#594430')
      f.beam(u,.42,.083,x+k*.086,h-.399,.083,.117,'#846143')
      for(const y of [.38,h-.34]){
        f.box(u-k*.281,y,.111,.689,.09,.064,iron)
        f.cyl(u,y,.154,.041,.041,.19,iron,7)
      }
    }
  }
  function slit(f,x,y,h=.928){
    barnVent(f,'slit-'+x+'-'+y,x,y,.189,h)
  }
  const west=villageRange('fold-west',[-15153.69,-1236.74,-15136.74,-1257.25],
    6.15,4.11,3.36,slab,{...details,gableEnds:[-1,1]})
  door(west.front,'yard-2',2.146,3.92,3.782)
  door(west.back,'winnowing',-2.146,2.982,3.39)
  for(const x of [-11.54,-8.26,-5.38,5.95,8.31,11.62]){
    slit(west.front,x,2.89)
    slit(west.back,-x,2.89)
  }
  west.gables[-1].door({id:'loft',x:0,width:1.486,sill:3.06,height:2.02,kind:'boarded',paint:oak})
  west.gables[-1].box(0,5.188,.026,2.03,.206,.232,oak)
  for(const k of sides){
    slit(west.gables[1],k*1.35,2.16)
    slit(west.gables[1],k*.688,4.91)
    slit(west.gables[-1],k*1.906,2.89)
  }
  const cross=villageRange('fold-return',[...west.point(-.586,5.24),...west.point(-.586,0)],
    3.46,2.68,1.31,'#824d37',{...details,gableEnds:[-1]})
  door(cross.front,'yard-0',.09,2.09,2.254)
  light(cross.gables[-1],'work',0,1.49,1.28,1.043)
  slit(cross.back,.91,1.81,.59)
  const east=villageRange('fold-east',[-15116.47,-1248.36,-15134.45,-1225.76],
    6.66,4.59,3.24,slab,{...details,gableEnds:[-1,1]})
  for(const [i,x,w,h] of [[0,-11.53,2.37,2.54],[1,-5.62,1.27,2.19],
    [2,1.19,1.27,2.19],[3,6.48,2.86,2.94],[4,12.19,1.298,2.23]]){
    door(east.front,'yard-'+i,x,w,h)
    slit(east.back,-x,2.046,.79)
  }
  for(const x of [-8.47,-2.24,3.73,9.468])light(east.front,'stall-'+x,x,1.914,1.17,.739)
  for(const x of [-8.47,1.19,9.468])slit(east.front,x,3.77,.612)
  for(const k of sides){
    const g=east.gables[k]
    g.door({id:'hay',x:0,width:1.67,sill:3.246,height:1.98,paint:oak,paired:true,kind:'boarded'})
    g.box(0,5.343,.033,2.27,.218,.214,oak)
    g.box(0,3.19,.134,1.93,.14,.426,stone)
    for(const j of sides)slit(g,j*1.71,2.26)
  }
  path([west.point(2.146,.13),west.point(2.146,5.63),[-15137,-1237]],3.02)
}
