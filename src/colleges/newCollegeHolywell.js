import {pendant} from './newCollegeIron.js'
import {flags,lamp} from '../districts/central/pavement.js'
import {world} from '../survey/southRoads.js'
import {bed,lawn,surround,gravel} from '../landscape/cover.js'
import {tree} from '../landscape/trees.js'
import {wykeham as at} from '../survey/eastSurvey.js'
import {range,crest,tip} from './collegeGothic.js'
import {face,wall,ash,trim,shadow,slate,iron,oak,pi,sides} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {building} from '../architecture/building.js'
import {streetRange,stoneLight,projection} from '../architecture/stoneRange.js'
import {crossGable} from '../architecture/gable.js'
import {gothicOrder} from '../architecture/gothic/orders.js'
import {portals} from '../architecture/portal.js'
import {drapedStatue} from '../architecture/ornament/figureRelief.js'
import {facingDepth} from '../core/facade.js'

// Early 1914. The completed Robinson gate, the 1894 link and the recessed
// tutor's house all appear on Champneys' 1899 Holywell Street Front.
// OS 25-inch for the tower projection, forecourt and through axis. Heights
// follow the earlier EA DSM survey, with stair landings read from the plate.
const span=range.bind(null,at),milton=material('ashlar','#c9b68e'),clipsham=material('ashlar','#d6c49e')
const stone='#b49b76',depth=12.46,court=-101.87
const champneys='Building News, 16 June 1899, Robinson Memorial Tower and New Buildings, Holywell Street Front, plan and elevation'
const scottSource='Oxford History, Holywell 70–74 and 75–86, Scott phases II and I. New College, Our Buildings & Gardens, New Buildings court oblique'
function spec(id,d,h,wall,source,inferred){
  return {id:'new-college/'+id,period:'1914',depth:d,eaves:h,wall,source,inferred}
}
// Run moulded stones through each corner to the bisector. The tower
// cheeks stop one facing thickness short but the string meets the arris.
function belt(f,y,mitre,extension=0){
  f.moulding({y,colour:trim,from:-f.w/2-extension,to:f.w/2+extension,mitres:[mitre,mitre],
    profile:[[-.02,-.152],[.096,-.152],[.096,-.09],[.184,-.056],[.184,.025],[.053,.096],[-.02,.096]]})
}
function string(f,y){
  f.course({y,z:.066,height:.134,depth:.25,material:trim})
  f.course({y:y-.103,z:.044,height:.072,depth:.178,material:shadow})
}
function light(f,id,x,y,w,h,n=2,bars=1){
  stoneLight(f,id,x,y,w,h,n,bars,{trim:milton})
  const top=y+h/2+.1
  f.box(x,top,.062,w+.34,.107,.231,trim)
  for(const k of sides)f.box(x+k*(w/2+.126),top-.173,.062,.092,.387,.226,trim)
}
function stack(s,x,y,d=depth){
  s.box(x,y-1.14,-d/2,1.91,3.84,.83,stone)
  for(const dy of [.31,.76])s.box(x,y+dy,-d/2,2.09,.148,1.01,trim)
  for(const u of [-.68,-.226,.226,.68])s.cyl(x+u,y+1.08,-d/2,.132,.17,.52,'#8c5f47',8)
}
function bay(f,id,x,w,frontWidth,p,lights,tiers,base,top,courses=[],bars=1){
  f.bay({id,x,width:w,frontWidth,projection:p,lights,joinery:'square',aperture:frontWidth-.32,
    returnAperture:Math.hypot(p,(w-frontWidth)/2)-.34,tiers,base,top,courses,bars,
    surround:clipsham,trim:milton,brackets:base>0})
  if(base<0)f.obstacle(x,p/2,frontWidth,p)
}

// The portal owns both moulded arches, the soffit and folded leaves. Carry
// just the two jambs to ground. Neither the tower nor its roof closes the way.
function tower(s,id,d,h,wall,source,gate=false){
  const w=s.w,base=gate?4.61:-1.42
  const b=building(s,{...spec(id,d,h,wall,source,'Depth of bays, stair slits, side lights and cresting'),width:w})
  if(gate){
    const r=1.96
    portals({stone:wall.tint,trim})(face(s,0,-d,pi),{width:2*r,height:base,depth:d,spring:2.59,gates:true})
    b.part('passage',{kind:'passage',x:0,y:base/2,width:2*r,height:base,depth:d})
    for(const k of sides){
      const u=k*(w/2+r)/2,l=w/2-r
      s.box(u,(base-1.42)/2,-d/2,l,base+1.42,d,wall)
      s.block(u,-d/2,l,d)
      s.obstacle(k*(r-.09),1.6-d,.18,2.13)
    }
    for(const z of [-2,-6.61,-11.23])pendant(s,0,base,z)
  }else s.block(0,-d/2,w,d)
  s.box(0,(h+base)/2,-d/2,w-2*facingDepth,h-base,d-2*facingDepth,wall)
  s.box(0,h,-d/2,w,.14,d,slate)
  const faces=[]
  for(const k of sides){
    const court=k===-1
    const f=b.elevation(court?'court':'street',court?s:face(s,0,-d,pi),{base,skin:true})
    const end=b.elevation(court?'east':'west',face(s,-k*w/2,-d/2,-k*pi/2),
      {base,skin:true,width:d-2*facingDepth})
    crest(f,w,h-.12,gate?5:8)
    crest(end,d,h-.12,gate?7:13)
    faces.push([f,end])
  }
  return faces
}

// The plate has one projecting tier over the street and three flat
// four-light windows above. The paired court tiers follow the college view.
// West corner shafts: the small slits alternate between facets on the climb.
function robinson(){
  const s=span(97,-101.43,9.26)
  for(const [f,end] of tower(s,'robinson',13.23,22.91,clipsham,champneys,true)){
    const inner=f.yaw===s.yaw,k=inner?1:-1,x=-4.07*k
    for(const y of [16.23,19.27,22.21])string(end,y)
    for(const u of [-2.95,0,2.95])for(const y of [18.04,20.52])light(end,'chamber-'+u+'-'+y,u,y,1.12,1.57)
    const t=face(f,x,.21),apothem=1.42
    t.cyl(0,11.78,0,(apothem-facingDepth)/Math.cos(pi/8),(apothem-facingDepth)/Math.cos(pi/8),25.96,milton,8,0,0,pi/8)
    f.obstacle(x,.42,2.74,2.32)
    for(const y of [.56,5.17,10.41,15.12,19.88,24.42])t.cyl(0,y,0,1.66,1.7,.211,trim,8,0,0,pi/8)
    for(let j=-3;j<=4;j++){
      const p=face(face(t,0,0,j*pi/4),0,apothem)
      const a=f.elevation('stair-'+j,p,{width:2*apothem*Math.tan(pi/8),base:-1.2,top:24.76,skin:true,wall:milton})
      a.box(0,25.18,0,.71,1.02,.34,clipsham)
      a.box(0,25.69,0,.78,.129,.431,trim)
      if(Math.abs(j)<2)for(const y of [3.25,7.82,12.73,17.33,22.13])
        if((y===7.82||y===17.33)===(j!==0))light(a,'slit-'+y,0,y,.28,1.25,1,0)
    }
    for(const [y,Y,w,z] of [[-1,5.1,1.39,.98],[5.1,11.54,1.24,.75],[11.54,16.87,1.09,.596],[16.87,20.72,.82,.48]]){
      f.box(k*3.93,(y+Y)/2,z/2,w,Y-y,z,milton)
      f.box(k*3.93,Y,z/2,w+.122,.184,z+.12,trim)
    }
    tip(f,k*3.93,20.72,.19,1.87,.418)
    for(const y of [5.13,14.21,21.57,22.24])string(f,y)
    const tiers=[{y:7.46,height:2.94}]
    if(inner)tiers.push({y:11.59,height:2.74})
    else light(f,'second',0,11.59,2.63,2.41,4)
    bay(f,'oriel',0,3.77,2.99,.94,4,tiers,5.36,inner?13.52:9.41,[9.41],2)
    for(const y of [15.94,19.72])light(f,'upper-'+y,0,y,2.63,y>17?1.64:2.23,4)
    for(const y of [11.59,15.94,19.72])light(f,'landing-'+y,-k*2.22,y,.44,1.61,1,0)
  }
}

function wing(f,id,h,d,r,wall,source,inferred,gableEnds){
  return streetRange({...spec(id,d,h,wall,source,inferred),roof:{rise:r,cover:slate},gableEnds},f)
}
function gable(f,id,x,w,y,h,wall,d=4.85){
  return crossGable(f,id,{x,width:w,eaves:y,rise:h,depth:d,wall,cover:slate})
}
function pipe(f,x,h){
  f.cyl(x,h/2,.207,.055,.068,h,iron,8)
  for(const y of [1,h*.47,h-.22])f.cyl(x,y,.207,.092,.092,.118,iron,8)
  f.cyl(x,h,.207,.211,.102,.29,iron,8)
}
function niche(f,y,h){
  f.box(0,y+h/2,.096,.76,h,.22,stone)
  f.box(0,y-.086,.259,.94,.177,.631,trim)
  f.cyl(0,y-.32,.24,.447,.179,.306,ash,8)
  drapedStatue(f,{x:0,y,z:.357,height:h,colour:trim,twist:.107,bow:.096})
  f.gable(0,y+h,.24,.65,.48,.91,clipsham,pi/2)
  f.box(0,y+h,.26,1,.158,.686,trim)
}

// On the court side the three storeys of cusped lights follow the
// polygon round to the entrance. The spire sits inside the battlement.
function stair(f,x,order){
  const p=1.98,w=2*p*Math.tan(pi/8),t=face(f,x,.38)
  t.cyl(0,7.68,0,(p-facingDepth)/Math.cos(pi/8),(p-facingDepth)/Math.cos(pi/8),17.9,milton,8,0,0,pi/8)
  t.obstacle(0,.66,3.56,2.69)
  for(let j=-3;j<=4;j++){
    const a=f.elevation('octagon-'+j,face(face(t,0,0,j*pi/4),0,p),
      {width:w,base:-1.27,top:16.63,wall:milton,skin:true})
    crest(a,w,16.37,2)
    for(const y of [4.13,8.42,12.69])belt(a,y,Math.tan(pi/8))
    if(Math.abs(j)>1)continue
    if(!j)a.door({id:'stair-door',width:1.32,height:2.88,paint:oak,kind:'boarded'})
    for(const y of [6.27,10.55,14.63])order.window(a,{id:'stair-'+y,x:0,sill:y-1.38,width:1.05,height:2.72,
      rise:.58,design:{rise:.4,cusps:3}})
  }
  order.label(face(t,0,p),{x:0,spring:2.44,width:1.41,rise:.74,drop:2.33})
  t.cyl(0,19.33,0,.069,2.07,5.65,slate,8,0,0,pi/8)
  tip(t,0,22.1,0,1.11,.121)
}

// Two independent schedules. Street landings cut across the room levels.
// Court doors keep the usual paired windows above. The 1872–75 front is
// recorded as four stairs. Internal divisions and uppermost slits inferred.
function scott(left,right,west){
  const f=span((left+right)/2,court,right-left),h=16.37,n=west?7:11,w=f.w/n
  const {front,rear,ends}=wing(f,west?'scott-west':'scott-east',h,depth,5.22,milton,scottSource,
    'Stair pitches, end lights, chimneys, roof valleys and number of paired lights behind trees',west?[-1]:undefined)
  const order=gothicOrder(f,{stone:milton.tint,trim})
  const stairs=west?[1,5]:[0,3,6,9]
  for(const side of [front,rear]){
    const inner=side===front,k=inner?1:-1
    for(const y of [.48,.84,4.13,8.42,12.69])string(side,y)
    for(let i=0;i<n;i++){
      const x=(i+.5-n/2)*w*k,id='bay-'+(i+1),landing=stairs.includes(i)
      if(inner&&!west&&i===6){
        stair(side,x,order)
        stack(f,x,21.36)
        continue
      }
      // Immediately west of the tower the upper windows turn onto
      // both short cants. A separate narrow door sits in the recess.
      if(inner&&west&&i===n-1){
        bay(side,'tower-return',x,3.82,2.49,1.19,3,[2.12,6.27,10.55,14.66].map(y=>({y,height:2.44})),
          -1.42,16.21,[4.13,8.42,12.69])
        gable(side,'return-gable',x,3.87,h,2.58,milton)
        continue
      }
      const projected=landing&&!inner,p=.76
      const b=projected?projection(side,id,face(side,x,p),{width:w*.86,base:-1.42,top:h,depth:p,wall:milton}):side
      const u=projected?0:x
      if(projected){
        side.obstacle(x,p/2,w*.86,p)
        for(const k of sides)b.box(k*(w*.43-.159),7.5,.057,.317,17.57,.342,ash)
        light(b,'basement',0,.83,1.55,1.3,2,0)
        for(const sill of [2.31,6.59,10.87]){
          order.window(b,{id:'flight-'+sill,x:0,sill,width:1.84,height:3.3,rise:.97,
            design:{lights:[{rise:.39,cusps:3},{rise:.39,cusps:3}],mullion:.128}})
          order.label(b,{x:0,spring:sill+2.33,width:2.06,rise:1.08,drop:.39})
        }
      }else{
        if(landing)b.door({id:id+'-door',x,width:1.46,height:2.77,paint:oak,kind:'boarded'})
        for(const y of [2.12,6.27,10.55,14.66]){
          if(y===2.12&&landing)continue
          order.window(b,{id:id+'-'+y,x,sill:y-1.24,width:1.87,height:2.48,rise:.19,
            design:{lights:[{rise:.38,cusps:3},{rise:.38,cusps:3}],mullion:.138}})
          order.label(b,{x,spring:y+1.33,width:2.09,drop:.39})
        }
      }
      const cap=gable(b,id+'-cap',u,w*.84,h,projected?3.14:2.54,milton)
      stoneLight(cap,'vent',0,h+.91,.184,.657,1,0)
      if(!inner&&i<n-1)pipe(side,x-w/2,h)
      if(inner&&landing)stack(f,x,21.36)
    }
  }
  if(west)for(const x of [-3.51,0,3.51])for(const y of [2.12,6.27,10.55,14.66])
    light(ends[-1],'end-'+x+'-'+y,x,y,1.84,2.36)
  order.finish()
}

// College court photograph: four lights between the cants, three tiers,
// two pairs of lights above and a single figure between the top pair.
// The smaller two-tier street projection appears in Oxford History 70–74.
function scottTower(){
  const s=span(46.52,-96.54,9.19)
  for(const [f,end] of tower(s,'scott-tower',17.82,20.39,milton,scottSource)){
    const court=f.yaw===s.yaw
    for(const y of [4.18,8.36,12.74,16.69,19.86]){
      belt(end,y,1,facingDepth)
      belt(f,y,1)
    }
    for(const x of (court?[-7.28,-5.51]:[5.51,7.28]))for(const y of [2.27,6.27,10.54,14.65,18.54])
      light(end,'side-'+x+'-'+y,x,y,.83,2.07,1)
    const tiers=[{y:6.27,height:2.91},{y:10.54,height:2.91}]
    if(court)tiers.unshift({y:2.27,height:2.91})
    bay(f,'canted',0,5.28,3.58,1.04,4,tiers,court?-1.42:4.41,12.56,court?[4.18,8.36,12.56]:[8.36,12.56])
    for(const k of sides){
      for(const y of (court?[14.65,18.54]:[2.27,14.65,18.54]))light(f,'pair-'+k+'-'+y,k*1.66,y,1.87,2.55)
      if(!court){
        f.box(k*4.211,9.87,.217,.78,21.34,.811,ash)
        for(const y of [.63,4.18,8.36,12.74,16.69,19.86])f.box(k*4.211,y,.237,.92,.211,.956,trim)
      }
    }
    if(court)niche(f,17.29,2.14)
  }
}

// Pandy, from the gate eastwards: single, turret, two oriels, turret,
// two plain, turret, single oriel. Three tall facets per canted stair,
// a low pair to each side. The apron string turns round each canted face.
function pandy(){
  const f=span(119.47,court,35.68),h=9.68
  const {front,rear}=wing(f,'pandy',h,depth,3.74,clipsham,champneys,
    'Court doors and dormers behind the trees. The court lacks the street turrets in the college oblique.')
  for(const b of [front,rear]){
    for(const y of [.52,.84,7.436])string(b,y)
    const street=b===rear
    for(const [i,u] of [-16.35,-11.88,-7.34,-4.54,0,4.54,7.34,11.88,16.35].entries()){
      const id='station-'+(i+1),x=street?-u:u
      if(i%3===1){
        const cap=gable(b,id+'-gable',x,4.13,h,3.17,clipsham,5.48)
        tip(b,x,12.77,.1,.792,.09)
        if(street){
          bay(b,id,x,3.27,1.25,1.09,1,[{y:3.46,height:2.32},{y:6.6,height:2.29}],-1.42,9.21,[.84,5.18,8.21],0)
          for(const k of sides){
            const a=x+k*1.941
            for(const y of [2.02,5.28])stoneLight(b,id+'-side-'+k+'-'+y,a,y,.36,.73,1,0)
          }
        }else{
          b.door({id:id+'-door',x,width:1.49,height:2.92,paint:oak,kind:'boarded'})
          light(b,id+'-room',x,5.26,2.26,2.39,3)
          light(b,id+'-attic',x,8.64,1.61,1.47,2,0)
        }
        stoneLight(cap,'vent',0,11.22,.388,.463,1,0)
        if(!street)stack(f,x,13.19)
        continue
      }
      if(Math.abs(u)<9)gable(b,id+'-gable',x,2.57,h,1.64,clipsham,3.77)
      light(b,id+'-ground',x,1.824,1.15,1.16,2,0)
      if(street&&[2,3,8].includes(i)){
        bay(b,id+'-oriel',x,1.88,1.74,.676,2,[{y:5.25,height:2.19}],3.23,6.69,[6.69])
        b.gable(x,6.775,.329,.89,.391,2.042,milton,pi/2)
      }else light(b,id+'-room',x,5.26,1.26,2.13,2,0)
      light(b,id+'-attic',x,8.65,1.21,1.32,2,0)
    }
  }
  for(const x of [-5.94,5.94])pipe(rear,x,7.63)
}

// Champneys' recessed tutor house. On the left the lower lights are
// almost twice as broad. The right wing is one storey out of step.
function tutor(g){
  const f=span(145.50,-105.56,10.61,pi),d=14.11
  const {front,rear,ends}=wing(f,'tutor',11.54,d,4.11,milton,champneys,
    'Rear openings, court and end elevations follow the two outer gables',[-1,1])
  for(const b of [front,rear]){
    const direction=b===front?1:-1
    for(const k of sides){
      const x=k*3.14*direction
      gable(b,'gable-'+k,x,4.27,11.54,3.16,milton,5.91)
      for(const y of (k<0?[3.01,6.61,10.31]:[.47,3.74,7.03,10.31]))
        light(b,'room-'+k+'-'+y,x,y,k<0&&y<9?3.01:1.97,y<1?1.01:y<9&&k<0?2.32:1.31,k<0?4:3,y<9&&k<0?1:0)
    }
    const t=projection(b,'porch',face(b,0,.73),{width:2.87,base:-1.42,top:10.32,depth:.73,wall:clipsham})
    b.obstacle(0,.36,2.87,.73)
    gable(t,'porch-gable',0,2.87,10.32,2.14,clipsham,3.77)
    t.door({id:'door',width:1.51,height:2.61,sill:1.06,paint:oak,kind:'boarded'})
    light(t,'upper',0,6.99,1.95,1.74,3)
    light(t,'attic',0,9.59,.71,.91,1,0)
    for(let j=0;j<6;j++)t.box(0,.17*j+.071,1.41-j*.25,1.96,.181,.322,trim)
  }
  for(const k of sides){
    stack(f,k*4.17,15.46,d)
    const end=ends[k]
    for(const y of [2.54,6.48,10.33])light(end,'room-'+y,3.19,y,1.96,2.37)
    bay(end,'study',0,2.51,2.04,.73,3,[{y:6.39,height:2.98}],4.25,8.19,[8.19])
  }
  const link=span(138.7525,-113.71,2.885,pi)
  const joint=wing(link,'tutor-link',9.78,11.84,3.48,clipsham,champneys,'Roof and inner wall openings')
  for(const b of [joint.front,joint.rear])for(const y of [1.97,5.24,8.54])light(b,'link-'+y,0,y,1.158,1.64)
  bed(f,.13,4.37,10.44,7.91,lawn)
  wall(...at(140.09,-114.07),...at(150.91,-114.07),.51,ash)
  for(const x of [140.2,144.88,150.72]){
    f.box(145.5-x,.38,8.51,.39,1.75,.419,ash)
    f.box(145.5-x,1.279,8.51,.531,.116,.526,trim)
  }
  for(const y of [.78,1.054])f.box(-.05,y,8.51,10.56,.042,.042,iron)
}

// Paths and rectangular lawns north of the Slype on the 25-inch OS.
// Keep the route from Robinson Tower to the opening in the city wall.
function courts(g){
  const plan=span(0,0,1)
  bed(plan,75.91,-86.28,129.67,32.33,surround)
  bed(plan,97,-91,5.54,47,gravel)
  for(const [x,z,w,d] of [[29.79,-83.41,36.87,19.86],[72.58,-84.67,38.18,22.36],
    [116.32,-84.68,25.64,22.32],[139.32,-82.44,12.54,17.86]]){
    bed(plan,x,z,w+.38,d+.38,{colour:'#a89373',height:0})
    bed(plan,x,z,w,d,lawn)
  }
  bed(plan,29.98,-97.19,37.09,1.67,gravel)
  bed(plan,16.81,-96.97,11.04,8.78,lawn)
  for(const [x,z,h] of [[13,-78,9.7],[23,-75,7.2],[55,-76,8.5],[90,-80,8.2],
    [124,-78,6.7],[136,-85,8.3],[12.48,-116.15,10.8]])tree(g,...world(...at(x,z)),h)
  for(const x of [21,36,61,81,109,120,132]){
    const b=span(x,-97.62,2)
    for(let j=-2;j<=2;j++)b.ball(j*.53,.499,.13*Math.cos(j),.55,.56+.081*j,.634,'#56633c')
  }
  flags(g,at(11.02,-115.38),at(151.17,-115.38),2.23)
  for(const x of [23,55,82,119,148])lamp(at(x,-116.24))
  for(const x of [50.95,93.72,101.32,131.6])lamp(at(x,-95.31))
}

export function holywellBuildings(g){
  courts(g)
  scott(11.42,41.925,true)
  scottTower()
  scott(51.115,92.37,false)
  robinson()
  pandy()
  tutor(g)
}
