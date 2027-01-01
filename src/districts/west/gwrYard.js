import {site} from '../../core/site.js'
import {loft} from '../../architecture/geometry/surfaces.js'
import {yardEdge} from '../../survey/becketStreet.js'
import {shedYaw,spacing,shedRoads as roads,becketSiding,yardLevel} from '../../rail/sidings.js'
import {placed,retain} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {gableFace} from '../../architecture/gable.js'
import {face,brickHead,stack,sides,pi,pitch} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {rangeRoof} from '../../architecture/hipped.js'
import {material} from '../../architecture/materials.js'
import {gateway,paling,standard} from './gwrApproach.js'

const red=material('brick','#95583e'),blue=material('brick','#574e4b'),buff=material('brick','#a28360')
const iron='#323a39',wood='#69493a',paint='#405448',slate='#565659',sand='#bcaa8f'
const source='OS 25-inch Jericho / Osney, SP 505 062'
function range(f,id,w,depth,eaves,rise,wall,evidence,inferred,hip=false){
  f.w=w
  return streetRange({id:'gwr-station/'+id,period:1907,depth,eaves,wall,
    gableEnds:sides,source:source+'. '+evidence,inferred,base:-2.7,
    roof:rangeRoof(rise,slate,hip)},f)
}
function sash(f,id,x,y,w=1.09,h=1.54,n=2){
  f.opening({id,kind:'sash',x,y,width:w,height:h,lights:n,rows:4})
  brickHead(f,x,y+h/2,w)
}
function door(f,id,x,sill=.133){
  f.door({id,x,width:1.135,height:2.13,sill,fanHeight:.391,fanlight:'square',paint})
  f.box(x,sill-.085,.182,1.28,.17,.48,sand)
}

// The small cross-gabled head of the long yard range has just one
// upper sash on its south face and another high in the west gable.
// POX0600353, confirmed from farther east in POX0106611–12. Use
// the building common to the map and both later views, omit the
// 1949 boards and electric lighting.
function headOffice(s,p){
  const [a,b]=p.survey(49.18,203.73)
  const f=placed(s.level(a,b),a,b,Math.atan(.196),0)
  const house=range(f,'yard-house',8.3,6.64,6.42,2.03,red,
    'POX0600353 (1949), POX0106611 and 612 (1970).',
    'Yard door, ground floor behind fence, rear windows, brick colour and chimney depth.')
  sash(house.front,'chamber',-2.13,4.88,1.19,1.74,3)
  sash(house.front,'office',-2.13,1.77,1.19,1.75,3)
  door(house.front,'entrance',1.695)
  sash(house.ends[-1],'west',.49,4.89,1.05,1.69,3)
  for(const y of [1.85,4.89])sash(house.ends[1],'yard-'+y,-.85,y)
  house.front.course({y:.24,height:.63,depth:.085,material:blue})
  for(const k of sides){
    const g=house.ends[k]
    g.box(0,6.43,.052,6.81,.14,.181,red)
    for(const j of sides)g.beam(0,8.49,.095,j*3.47,6.34,.095,.114,wood)
  }
  stack(f,.48,7.09,-1.26,3,red)
  stack(f,-3.43,8.18,-3.32,2,red)
  return f
}


// Four main divisions visible beneath the continuous roof on the
// road side. The narrower doors and high vents belong to the yard.
function carriageRange(office){
  const f=face(office,1.08,-26.54,pi/2)
  const shed=range(f,'carriage-store',39.8,5.17,4.27,1.54,buff,
    'POX0600353, brickwork between the end gable and the last standard.',
    'Bay lengths, use, yard doors and vents deduced from roof and position beside the pens.')
  for(let i=0;i<4;i++){
    const x=9.95*(i-1.5)
    for(const j of sides){
      const u=x+j*2.37
      if(i===3&&j>0)sash(shed.front,'keeper',u,1.96,1.38,1.68)
      else{
        shed.front.door({id:'stable-'+i+'-'+j,x:u,width:2.46,height:2.89,
          sill:.076,paint,kind:'boarded',paired:true})
        shed.front.box(u,3.065,.063,2.94,.18,.273,sand)
      }
      shed.rear.opening({kind:'fixed',id:'vent-'+i+'-'+j,x:-u,y:3.28,width:1.68,height:.66,lights:5,rows:2})
    }
    for(const j of [0,1]){
      const u=x+4.975*j
      shed.front.box(u,2.12,.058,.349,4.23,.236,red)
      shed.front.box(u,3.85,.091,.423,.24,.257,sand)
    }
    shed.rear.cyl(-x,1.91,.135,.059,.063,4.43,iron,7)
  }
  const north=shed.ends[1]
  north.opening({kind:'fixed',id:'loft',x:0,y:4.33,width:1.37,height:1.16,lights:4,rows:3})
  north.door({id:'north',x:0,width:2.79,height:3.28,sill:.05,kind:'boarded',paired:true,paint:wood})
  for(const g of [shed.front,shed.rear])g.box(0,4.186,.149,39.81,.131,.141,iron)
}

// Detached square just across from the loading bays, not against
// the long store. OA From Studium to Station pp 67 and 96 identify
// a water tower but do not give a measured tank section.
function tankHouse(s){
  const f=placed(s.level(-473.66,198.17),-471.68,201.43,.548,0)
  const b=range(f,'water-tower',7.81,7.46,7.06,0,red,
    'Oxford Archaeology, From Studium to Station, water tower and weigh office.',
    'Identification of this square, height, cast-iron panels and feed pipe.',true)
  door(b.front,'inspection',0)
  for(const g of [b.front,b.left,b.right,b.rear]){
    for(const k of sides){
      g.box(k*(g.w/2-.321),3.32,.071,.52,7.38,.244,red)
      g.box(k*(g.w/2-.321),6.59,.092,.621,.274,.302,sand)
    }
    g.opening({kind:'fixed',id:'high',x:0,y:4.61,width:1.95,height:2.28,lights:4,rows:5})
    brickHead(g,0,5.75,1.95)
    g.moulding({y:.446,mitres:[1,1],colour:blue,
      profile:[[0,-.86],[.072,-.86],[.072,.39],[.021,.455],[0,.455]]})
    const w=g.w+.53
    g.box(0,8.623,.195,w,2.986,.139,iron)
    for(let i=-2;i<=2;i++){
      const x=i*w/5
      g.box(x,8.623,.272,w/5-.073,2.889,.048,paint)
      for(const k of sides)g.beam(x-w/10+.052,8.623+1.384*k,.311,x+w/10-.052,8.623-1.384*k,.311,.066,iron)
    }
    for(const y of [7.18,10.108])g.box(0,y,.209,w+.14,.143,.271,iron)
  }
  f.box(0,9.793,-3.73,8.18,.139,7.92,'#364042')
  const feed=retain(f,'yard-tank')
  feed.cyl(2.32,3.49,.266,.121,.121,7.32,iron,9)
  for(const y of [.44,2.51,4.94,6.82])feed.cyl(2.32,y,.266,.169,.17,.115,iron,9)
  const hut=placed(s.level(-465.26,206.36),-464.24,207.88,.517,0)
  const check=range(hut,'loading-clerk',4.16,3.57,2.89,1.04,buff,
    'Small rectangle east of the square tower.','Use, colour, doorway and window sizes.')
  door(check.front,'entry',-1.01)
  sash(check.front,'light',.78,1.56,1.32,1.22)
  sash(check.ends[1],'yard',0,1.66,1.75,1.25,3)
}

function cuttingOffices(s){
  const f=placed(s.level(-513.03,231.31),-512.15,238.45,.116,0)
  // A masonry ledge carries the two south windows over the cut.
  f.box(0,-2.19,.981,8.14,4.364,2.34,red)
  f.box(0,-.083,.986,8.36,.16,2.51,sand)
  const office=range(f,'bridge-office',7.87,7.6,3.87,2.12,red,
    'Square east of line at Botley Road.','Access from lawn, colours, windows and stacks.')
  door(office.rear,'garden',-.58)
  for(const k of sides){
    sash(office.front,'light-'+k,k*1.77,2.06,1.39,1.69,3)
    sash(office.ends[1],'side-'+k,k*1.76,1.92)
    sash(office.rear,'rear-'+k,k*2.49,1.97)
  }
  stack(f,2.56,5.79,-3.77,2,red)
  const west=placed(s.level(-553.26,219.3),-555.86,219.82,Math.atan(.196)-pi/2,0)
  const down=range(west,'down-store',22.34,4.42,4.21,1.71,buff,
    'Long range behind the Down triangle.','Uses, entrance grouping, rooflights and chimney.')
  for(const [i,x] of [-9.25,-5.14,-1.24,2.97,6.33,9.44].entries()){
    if(i===2||i===3)down.front.door({id:'doors-'+i,x,width:2.9,height:3.04,paired:true,kind:'boarded',paint})
    else sash(down.front,'light-'+i,x,2.12,1.31,1.79)
    down.rear.opening({kind:'fixed',id:'rail-'+i,x:-x,y:2.76,width:1.65,height:1.23,lights:4,rows:3})
  }
  sash(down.ends[1],'end',0,2.13,1.81,1.66,3)
  stack(west,-8.71,5.63,-2.21,2,red)
}

// The short dead-end road stands high above the flags. Carry the
// sleepers on a separate brick-faced bank, hard against the palings
// at its head, then turning away with the track at the dock gates.
// Materials and retaining section inferred from the two gradients.
function sidingBank(){
  const frame=site(0,0,-450,300)
  const edge=b=>becketSiding(b)[0]+1.96
  const stations=[287,...Array.from({length:42},(_,i)=>289+i*2),372]
  function point(b){
    const a=edge(b)
    return [a+450,yardLevel(a,b)-frame.datum,b-300]
  }
  const rows=stations.map(point)
  loft(frame,red,rows.map(([x,h,z])=>[
    [-6,h-2.47,z],[x+.073,h-2.47,z],[x,h-.076,z],[x,h+.012,z],[-6,h+.012,z]
  ]),{smooth:false,caps:true,range:640})
  const coping=retain(frame,'bank-coping')
  for(let i=1;i<rows.length;i++){
    const [x,h,z]=rows[i-1],[u,H,v]=rows[i]
    const w=Math.hypot(u-x,v-z),yaw=Math.atan2(z-v,u-x)
    coping.box((x+u)/2-.148,(h+H)/2+.054,(z+v)/2,w-.004,.089,.351,blue,yaw,Math.atan2(H-h,w))
    if(i%2===0){
      coping.box(x-.072,h-1.029,z,.284,2.068,.448,red,yaw)
      coping.box(x-.048,h-.059,z,.323,.106,.511,blue,yaw)
    }
  }
}

// The indented north corner leaves a standing place before the W.M.
// OS 25-inch: the narrow siding beside Becket Street runs behind the
// iron fence. Two breaks farther south reach the open dock and pens.
// Archaeology Oxford City June to October 2023 p.2: rail and finials.
function becket(s){
  sidingBank()
  const fence=b=>[yardEdge(b),b]
  const corner=fence(270.56),post=[-454.42,274.83]
  const f=placed(s.level(-460.32,278.14),-460.02,275.99,pi+.117,0)
  // Return the boundary against the two jamb walls. The clerk can
  // see the approach over the scale window sill between the runs.
  paling(s,[[-510.8,269.36],[-478,267.61],[-467,266.64],[-463.27,268.11],f.survey(2.375,0)],1.58,true)
  paling(s,[f.survey(-2.375,0),post],1.58,true)
  gateway(s,corner,post,'weighbridge')
  // The east leaf folds along the inside of the fence. Leave the
  // wicket beyond its full swing, before the start of the siding.
  paling(s,[corner,fence(275.49)],1.59,true)
  paling(s,[277.43,283.3,302].map(fence),1.59,true)
  const wicket=placed(s.level(...fence(276.46)),...fence(276.46),1.591,0)
  for(const k of sides){
    wicket.box(k*.973,.917,0,.156,1.97,.174,iron)
    wicket.cyl(k*.973,1.947,0,.031,.148,.206,iron,4)
  }
  wicket.box(0,.003,-.131,1.814,.159,.642,sand)
  paling(s,[302,326,346].map(fence),1.51)
  // Hang the leaves into the yard, west of the public footway.
  gateway(s,fence(353.4),fence(346),'dock')
  paling(s,[353.4,366,380,402,414].map(fence),1.47)
  gateway(s,fence(422),fence(414))
  paling(s,[422,444,454].map(fence),1.42)
  for(const b of [277.78,341.38,412.24])standard(s,yardEdge(b)-.86,b)
  standard(s,-456.16,275.52)
  const cabin=range(f,'becket-weigh',4.75,3.5,3.19,1.12,red,
    'W.M., Becket St north entrance.','Timber scale deck and broad window facing the plate.',true)
  door(cabin.front,'clerk',1.444)
  sash(cabin.front,'scale',-.788,1.852,2.45,1.604,4)
  sash(cabin.left,'inwards',0,1.75,1.87,1.48,3)
  stack(f,-1.7,3.92,-1.74,1,red)
  const weigh=placed(s,-450.92,281.95,pi/2-.033,0)
  weigh.box(0,.004,0,7.86,.104,2.84,iron)
  for(let i=-9;i<=9;i++)weigh.box(i*.398,.052,0,.383,.056,2.49,wood)
  for(const k of sides)weigh.box(0,.048,k*1.28,7.73,.088,.07,'#92897a')
  const store=placed(s.level(-474.92,269.03),-474.99,271.08,.056,0)
  const building=range(store,'becket-store',4.17,3.81,3.23,1.43,buff,
    'Detached hut on north boundary.','Plank doors and casement assumed.')
  building.front.door({id:'pair',width:2.41,height:2.71,kind:'boarded',paired:true,paint:wood})
  sash(building.ends[1],'light',0,1.84,1.26,1.15)
  const a=yardEdge(441)-5.45
  const pen=placed(s.level(a,441),a,441,pi/2+.185,0)
  const cabin2=range(pen,'cattle-office',7.94,5.21,3.74,1.76,red,
    'Cattle pens immediately north of Osney Lane.','Clerk’s room, two lights overlooking the pens.')
  door(cabin2.front,'entry',-1.64)
  sash(cabin2.front,'light',1.29,1.75,1.76,1.56,3)
  for(const k of sides)sash(cabin2.rear,'view-'+k,k*2.27,1.78)
  stack(pen,2.86,5.36,-2.61,2,red)
}

export function yardBuildings(s,p){
  carriageRange(headOffice(s,p))
  tankHouse(s)
  cuttingOffices(s)
  becket(s)
  engineShed(s)
}

// Five roads converge on the broken north gable, then terminate at
// three different depths on the OS line above the Sheepwash. Carry
// the tangent of the last 48 m through the door jambs. The downstream
// end of each inspection road stops short of the rear wall.
function engineShed(s){
  const site=placed(s.level(-627,-156),-627,-156,shedYaw,0)
  shedShops(site)
  const h=5.6
  for(const [index,{id,lanes,width:d,end,n}] of roads.entries()){
    const w=end-2.4,bay=w/n,axis=(2-(lanes[0]+lanes.at(-1))/2)*spacing
    const f=face(site,axis-d/2,end-w/2,-pi/2)
    const rise=d*.254
    const model=building(f,{id:'gwr-station/engine-'+id,width:w,depth:d,eaves:h,wall:red,
      period:1907,source:source+'. Engine Shed, north of Sheepwash.',
      inferred:'Division 2 / 1 / 2, trusses, ridge ventilators and fenestration.',
      roof:{kind:'pitched',rise,cover:slate}})
    f.footprint(0,-d/2,w,d)
    for(const k of sides){
      const g=face(f,k*w/2,-d/2,k*pi/2)
      gableFace(g,{width:d,base:-2.2,eaves:h,rise,wall:red})
      const end=model.elevation(k<0?'north':'south',g,{width:d,base:-2.2,top:h+rise})
      for(const i of lanes){
        const x=k*((2-i)*spacing-axis)
        if(k>0){
          end.opening({id:'light-'+i,kind:'fixed',x,y:3.31,width:2.29,height:2.67,lights:4,rows:5})
          brickHead(end,x,4.645,2.29)
        }else{
          end.aperture({x,width:3.31,base:-2.2,top:4.81})
          end.part('road-'+i,{kind:'passage',x,y:2.405,width:3.31,height:4.81})
          end.box(x,4.982,.019,3.87,.344,.41,iron)
          for(const j of sides){
            end.box(x+1.79*j,2.21,-.12,.26,5.47,.47,blue)
            end.box(x+1.79*j,4.62,-.071,.34,.31,.56,sand)
          }
        }
      }
      if(k>0)end.obstacle(0,-.12,d,.24)
      else for(let j=0;j<=lanes.length;j++)end.obstacle((j-lanes.length/2)*spacing,-.097,.56,.42)
      for(const j of sides)end.beam(0,h+rise+.12,.059,j*d/2,h+.05,.059,.161,sand)
      end.box(0,h,.082,d,.155,.201,wood)
    }
    pitch(f,0,h,-d/2,w,d,rise,slate,red,[])
    for(const k of sides){
      const side=face(f,0,k<0?0:-d,k<0?0:pi)
      const other=roads[index+k]
      if(other?.end>=end)continue
      const l=other?end-other.end:w
      const wall=model.elevation(k<0?'west':'east',face(side,-k*(w-l)/2,0),
        {skin:true,width:l,base:-2.2})
      const bays=Math.round(l/bay)
      wall.obstacle(0,-.14,l,.28)
      for(let i=0;i<bays;i++){
        const x=l*((i+.5)/bays-.5)
        wall.opening({id:'light-'+i,kind:'fixed',x,y:3.18,width:2.51,height:2.82,lights:5,rows:5})
        brickHead(wall,x,4.59,2.51)
      }
      wall.box(0,h-.06,.071,l,.139,.275,iron)
    }
    // Leave the shared valley open over the posts. Each tie has a
    // queen rod either side of the louvred smoke outlet.
    for(let j=1;j<n;j++){
      const x=bay*(j-n/2)
      f.box(x,h-.149,-d/2,.174,.26,d,iron)
      for(const k of sides){
        const z=(k-1)*d/2
        if(k<0||id==='east'){
          f.box(x,2.11,z,.419,6.71,.46,red)
          f.box(x,5.297,z,.49,.26,.54,sand)
          f.obstacle(x,z,.419,.46)
        }
        f.beam(x,h-.109,z,x,h+rise-.16,-d/2,.119,wood)
        f.box(x,h+rise*.25-.146,-d/2+k*d*.25,.066,rise*.5,.062,iron)
      }
    }
    for(const k of sides){
      f.box(0,h+rise+.072,-d/2+k*.627,w-2.06,1.033,.136,wood)
      for(const y of [.061,.304,.547])f.box(0,h+rise+y,-d/2+k*.72,w-2.04,.119,.132,iron)
      f.box(k*(w/2-1.052),h+rise+.112,-d/2,.13,.96,1.29,wood)
    }
    f.box(0,h+rise+.693,-d/2,w-1.68,.177,1.82,slate)
  }
}

// West of the engine doors the OS shows a long setback, a wider
// north shop and a short return. No trade or company lettering known.
function shedShops(site){
  const north=face(site,-11.73,-39.1,pi/2)
  const shop=range(north,'engine-shop',18.2,8.27,5.37,2.18,red,
    'West edge of the engine roads on the Jericho inset.',
    'High-level shop lights, boarded leaves and use.')
  shop.front.door({id:'load',x:-4.36,width:3.16,height:3.69,
    kind:'boarded',paint:wood,paired:true})
  shop.front.box(-4.36,3.97,.07,3.84,.282,.34,blue)
  for(const [i,x] of [-7.47,-.61,3.01,6.87].entries())
    shop.front.opening({id:'light-'+i,x,y:3.14,width:1.94,height:2.71,lights:3,rows:5,kind:'fixed'})
  for(let i=-2;i<=2;i++)shop.rear.opening({id:'high-'+i,x:i*3.52,y:3.88,
    width:2.41,height:1.63,lights:4,rows:3,kind:'fixed'})
  for(const j of sides)sash(shop.ends[1],'north-'+j,j*1.78,3.43,1.99,2.48,3)
  const g=face(site,-13.04,-16.97,pi/2)
  const stores=range(g,'engine-stores',26.06,6.78,3.68,1.38,buff,
    'Middle division of the western range.','Door stations, shallow south return and chimney.')
  for(const [i,x] of [-11.17,-7.71,-4.13,-.96,3.21,7.52,11.29].entries()){
    if(i===1||i===4)
      stores.front.door({id:'entry-'+i,x,width:i===1?2.39:3.04,height:2.79,paint,kind:'boarded',paired:true})
    else sash(stores.front,'light-'+i,x,1.98,i===5?1.78:1.27,1.65)
    if(i%2)stores.rear.opening({id:'vent-'+i,x:-x,y:2.76,width:1.47,height:.61,lights:4,rows:2,kind:'fixed'})
  }
  stack(g,9.86,4.91,-3.39,2,red)
  const cross=face(site,-15.15,1.64)
  const office=range(cross,'shed-office',9.34,5.58,3.14,1.24,red,
    'Short return before the engine doors.','Use, office lights and side entrance.',true)
  door(office.front,'entry',2.91)
  sash(office.front,'end',-.36,1.84,1.84,1.48,3)
  sash(office.front,'yard',-2.89,1.84,1.32,1.48)
  sash(office.right,'roads',0,1.84,1.69,1.48,3)
}
