import {Color} from 'three'
import {run,face,oak,trim,sides,pi,slate,stack} from '../../architecture/range.js'
import {building} from '../../architecture/building.js'
import {gableFace} from '../../architecture/gable.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {wallOpening,openingContour} from '../../architecture/masonry/deepOpening.js'
import {section,archPath} from '../../architecture/profiles.js'
import {mouldings} from '../../architecture/nearby.js'
import {path,parcel,lawn,gravel} from '../../landscape/cover.js'
import {stoneRoof,ashlar,honey,rubble} from './burfordStone.js'
import {house,light,step,hovel,shed,fabric} from './fulbrookPlots.js'
import {dryWall} from './duckWalls.js'

const dress=new Color(ashlar),stone=new Color(rubble)

// POX0170660–62 (1910–30), POX0189378 and NHLE 1053494. The
// carriage arch sits under the last of four gables. Its light is
// higher than the adjacent three. The porch is C20, included on
// the evidence of the Packer series, its exact year uncertain.
export function fulbrookManor(){
  const f=run(-25981.46,-6402.26,-25955.86,-6397.6)
  const w=f.w,d=7.22,h=5.33,r=3.236,wall=fabric(rubble),a=8.86,span=3.72
  const model=building(f,{id:'fulbrook/manor',width:w,depth:d,eaves:h,wall,period:1913,roof:{rise:r,cover:stoneRoof},
    source:'OS SP2512 136, NHLE 1053494, POX0170660–62',inferred:'Porch date, arch span, gable stations and rear slope'})
  const west=a-span/2,east=a+span/2
  f.footprint(0,-d/2,w,d)
  for(const [l,u] of [[-w/2,west],[east,w/2]]){
    f.box((l+u)/2,h/2-.824,-d/2,u-l,h+1.648,d-.32,wall)
    f.obstacle((l+u)/2,-d/2,u-l,d)
  }
  const spring=2.87,top=3.53
  f.box(a,(h+top)/2,-d/2,span,h-top,d-.32,wall)
  for(const k of sides){
    const s=k===1?f:face(f,0,-d,pi),x=k*a
    const g=model.elevation(k===1?'front':'rear',s,{base:-1.649,skin:true})
    g.aperture({x,width:span,base:-1.649,top})
    const u=face(g,x,0),cut=openingContour({width:span-.25,sill:-1.649,head:top-.125,rise:top-spring-.125})
    wallOpening(u,{width:span,base:-1.649,top,depth:d/2,layers:[{depth:0,cut},{depth:d/2,cut}],
      front:dress,back:stone,lining:stone})
    if(k===1){
      const draw=mouldings(u,420)
      section(archPath(0,spring,span/2-.125,top-spring-.125,false),
        [[0,.013],[0,.088],[.082,.124],[.34,.096],[.34,-.012]],(...p)=>draw(dress,...p))
      for(const j of sides)u.box(j*(span/2+.091),spring,.084,.479,.222,.267,trim)
      u.box(0,top+.061,.101,.353,.447,.165,ashlar)
      step(g,'porch',-.72,1.19,oak,2.154)
      for(const [i,t] of [-9.97,-4.77,3.53].entries()){
        light(g,'hall-'+i,t,1.48,2.25,1.602,'m',4)
        light(g,'first-'+i,t,4.19,1.826,1.21,'m',3)
      }
      light(g,'landing',-.72,4.24,1.266,1.11,'m')
      light(g,'carriage',x,4.647,1.672,.893,'m',3)
    }else{
      for(const t of [-3.74,2.15,6.64,10.55]){
        light(g,'rear-'+t,t,1.45,1.44,1.28)
        light(g,'high-'+t,t,4.1,1.367,1.19,'m')
      }
      step(g,'back',-.39)
    }
  }
  // Slice the four transverse pitches against one spine. The little
  // entrance canopy has its own bearing and a clear barrel beneath.
  const wings=[{width:w+.17,depth:d+.26,z:-d/2,y:h-.095,rise:r+.095}]
  for(const [i,x] of [-9.97,-4.77,3.53,a].entries()){
    const width=i===3?5.05:4.84,plane=face(f,x,.076)
    gableFace(plane,{width,base:h-.063,eaves:h,rise:r,wall})
    const g=model.elevation('gable-'+i,plane,{width,base:h-.063,top:h+r})
    light(g,'attic',0,6.44,1.269,1.015,'m')
    for(const k of sides)g.beam(k*width/2,h,.018,0,h+r+.085,.018,.146,trim)
    g.cyl(0,h+r+.19,0,.074,.117,.32,ashlar,8)
    g.ball(0,h+r+.399,0,.114,.14,.114,ashlar)
    wings.push({width:3.87,depth:width+.1,y:h-.034,rise:r+.068,x,z:-1.759,yaw:pi/2})
  }
  for(const k of sides)f.gable(k*(w/2-.091),h,-d/2,.192,r,d,wall)
  roofPlanes(f,{wings,colour:stoneRoof,thickness:.094})
  for(const x of [-11.91,-1.91,6.21])stack(f,x,8.912,-d/2,3,rubble)
  const p=face(f,-.72,1.527)
  const cut=openingContour({width:1.5,sill:-.91,head:2.606,rise:.699,pointed:true})
  wallOpening(p,{base:-.91,width:2.29,depth:.298,top:2.66,layers:[{depth:0,cut},{depth:.298,cut}]})
  for(const k of sides){
    p.box(k*.978,.897,-.91,.331,2.899,1.221,wall)
    p.obstacle(k*.978,-.77,.33,1.54)
  }
  p.gable(0,2.29,-.153,.31,1.123,2.29,wall,pi/2)
  roofPlanes(p,{colour:stoneRoof,thickness:.17,wings:[{width:1.71,depth:2.539,y:2.265,z:-.709,rise:1.239,yaw:pi/2}]})
  path([f.survey(a,-d-6),f.survey(a,1.6),[-25973,-6388],[-25978,-6380.6]],3.15)
  path([f.survey(-.72,0),[-25978,-6390],[-25978,-6380.6]],1.45)
}

export function fulbrookFarms(){
  // The hatch runs back to the fold west of the throat. Retain the
  // link to Bartholomews (NHLE 1200094) without its later full dormer.
  house('fulbrook/manor-west',[-25989.91,-6403.72,-25981.46,-6402.26],7.1,5.15,3.15,
    'cdc','cc',{tint:honey,endsCut:[-1],chimneys:[-3.476]})
  house('fulbrook/bartholomews',[-25949.55,-6422.4,-25955.86,-6397.6],5.44,4.96,2.47,
    'cdcccc','cccccc',{tint:rubble,chimneys:[-11.92,11.81],lights:[[1,.39,1.371,2.19,1.41,'s']]})
  shed('fulbrook/manor-west-barn',[-25977.08,-6426,-25980.2,-6410.72],8.92,4.41,3.37,{terrace:true})
  hovel('fulbrook/manor-pen',[-25994.67,-6412.41,-25989.69,-6411.68],4.4)
  shed('fulbrook/manor-cart',[-25988,-6386.15,-25996.53,-6389.5],7.77,3.09,2.371)
  shed('fulbrook/manor-long',[-25967.41,-6466.2,-25937.91,-6461.89],8.01,3.97,3.32)
  shed('fulbrook/manor-store',[-25996.5,-6449.21,-25975.98,-6447.08],4.05)
  hovel('fulbrook/manor-fold',[-25958.46,-6436.13,-25934.5,-6432.47],6.73,2.84,2.377)
  shed('fulbrook/manor-east',[-25938.97,-6422.71,-25936.94,-6432.51],6.06,3.44,1.813)
  shed('fulbrook/manor-dairy',[-25938.24,-6391.21,-25934.73,-6408.26],4.55,2.72,1.836)
  shed('fulbrook/manor-outer',[-25920.36,-6406.26,-25908.44,-6404.73],4.87)
  shed('fulbrook/manor-garden',[-25892.67,-6384.72,-25881.18,-6382.61],8.79)
  house('fulbrook/westhall-pair',[-26013.73,-6324.85,-25989.48,-6319.21],5.07,4.75,2.57,'cdcccdcc','cccccc')
  house('fulbrook/westhall-hill',[-25859.66,-6361.65,-25884.83,-6364.59],5.33,4.48,2.632,'ccdcdcc','cccccc')
  shed('fulbrook/westhall-wing',[-25864,-6323,-25861.84,-6356],4.98,3.784,2.054,{terrace:true})
  hovel('fulbrook/westhall-fold',[-25906.86,-6341.04,-25875.37,-6336.16],6.51)
  shed('fulbrook/westhall-barn',[-25961.09,-6518.36,-25971.92,-6492.8],6.69,3.381,2.41,{terrace:true})
  // Open-sided end of the north barn on the hedge of 143. Leave
  // the narrow way around its east end to the upper field.
  hovel('fulbrook/manor-rick',[-25990.31,-6453.41,-25987.91,-6467.73],5.13,3.22,1.88)
  shed('fulbrook/manor-tack',[-25993.19,-6389.85,-25989.79,-6401.93],5.24)
  shed('fulbrook/manor-rear',[-25966.48,-6417.07,-25968.59,-6408.31],3.89,3.37)
  shed('fulbrook/manor-bothy',[-25939.72,-6378.1,-25941.21,-6371.08],3.36)
  path([[-25872,-6371.41],[-25872,-6350],[-25887,-6348],[-25910,-6351]],2.83)
  path([[-25974,-6436],[-25972,-6454],[-25968,-6478],[-25964,-6495]],2.92)
  dryWall([[-25997,-6417],[-25998,-6432],[-25996.4,-6449.21]],1.136)
  dryWall([[-25966,-6441],[-25962,-6450],[-25933,-6446],[-25935,-6432]],1.175)
  parcel([[-25999,-6399],[-25992,-6452],[-25926,-6443],[-25933,-6390]],gravel)
  parcel([[-25986,-6400],[-25961,-6396],[-25965,-6386],[-25984,-6387]],lawn)
  path([[-25929,-6381],[-25926,-6404],[-25931,-6420],[-25949,-6424],[-25965,-6432]],3.58)
  dryWall([[-25986,-6402],[-25987,-6389],[-25980.41,-6387.76]],.923)
  dryWall([[-25975.4,-6387.4],[-25963,-6388.31],[-25929,-6386.31],[-25928,-6398]],.919)
  dryWall([[-25923,-6399],[-25923,-6385.55],[-25874,-6377.8],[-25871,-6404.75],[-25907,-6409.21]],1.08)
  dryWall([[-25908,-6353.77],[-25884,-6351],[-25879,-6358]],.87)

  // NT HBSMR MNA148210, 2007 survey SNA62836. The older one-room
  // cottage is west of the limestone barns. Exclude the modern brick
  // addition on the north. Yard openings and roof pitch are inferred.
  const evidence='OS SP2612 plot 194, NT MNA148210'
  house('fulbrook/beech-cottage',[-24511.91,-6427.86,-24504.6,-6425.76],5.98,4.01,2.39,
    'cdc','cc',{evidence,cover:slate,chimneys:[-2.79],lights:[[-1,0,1.36]]})
  shed('fulbrook/beech-barn',[-24504.6,-6425.76,-24483.7,-6419.65],7.79,4.37,2.81,
    {cover:slate,bays:3,width:2.47,evidence})
  hovel('fulbrook/beech-carts',[-24490.23,-6405.01,-24485.97,-6419.97],4.36,2.54,1.26,slate,evidence)
  hovel('fulbrook/beech-stock',[-24502,-6412.51,-24500.13,-6424.15],3.25,2.37,1.26,slate,evidence)
  dryWall([[-24511.73,-6428],[-24515.81,-6410.54],[-24507.16,-6408.28]],.96)
  dryWall([[-24502.69,-6407.55],[-24497,-6406.13]],1.14)
  path([[-24506,-6403],[-24505,-6410],[-24497,-6410],[-24496,-6417],[-24496,-6422]],3.2)
  parcel([[-24510,-6424],[-24487,-6418],[-24491,-6405],[-24512,-6411]],gravel)
}
