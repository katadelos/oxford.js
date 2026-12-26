import {Color} from 'three'
import {run,face,pi,sides,gradedSill,pitch} from '../../architecture/range.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {streetRange,stoneLight,projection} from '../../architecture/stoneRange.js'
import {hoodMould} from '../../architecture/hood.js'
import {gothicOrder} from '../../architecture/gothic/orders.js'
import {historicDoor} from '../../architecture/craft/historicDoor.js'
import {dormer} from '../../architecture/roofs/assembly.js'
import {roofPlanes,roofFootprint} from '../../architecture/roofs/roofPlanes.js'
import {openingContour,wallOpening} from '../../architecture/masonry/deepOpening.js'
import {path} from '../../landscape/cover.js'

// 1913. OS SP3609, EA SP36NE ridge 12.5 m. POX0573141 and NHLE
// 1367920 give the five-window Blake elevation. POX0573148 shows the
// north gable, stair turret, pentice and broad lateral flue. From the
// vegetable plot (POX0573142) the eaves step once; each pitch has a
// single small attic light. No museum alterations or modern fittings.
const stone='#bfac90',wall=material('rubble',stone),trim='#d2bf9c'
const ash=material('ashlar',trim),stucco=material('render','#dacaad')
const slate='#796f5e',oak='#664932',iron='#423a33'
const source='OS SP3609, NHLE 1367920, POX0573141, POX0573142, POX0573148'
const inferred='Exact pitch breaks, extent of blocking and location and framing of the through passage.'
function model(id,depth,eaves,rise,finish=wall){
  return {id,period:1913,source,inferred,depth,eaves,wall:finish,roof:{rise,cover:slate},gableWall:wall,gableEnds:sides}
}
function lights(p,id,x,y,n,h,step=.651){
  const w=step*n-.082
  stoneLight(p,id,x,y,w,h,n,0,{trim:ash})
  for(let j=1;j<n;j++)p.box(x+(j-n/2)*step,y,-.013,.096,h+.042,.201,ash)
  for(const k of sides)p.box(x+k*(w/2+.059),y,.016,.129,h+.169,.123,ash)
  p.box(x,y-h/2-.061,.047,w+.321,.14,.22,ash)
  hoodMould(p,{x,radius:w/2+.204,spring:y+h/2+.136,drop:.227,thickness:.099,colour:trim})
}
function woodLight(f,id,x,y,n,h){
  const w=n*.433
  f.opening({id,x,y,width:w,height:h,kind:'casement',lights:n,rows:3,
    trim:material('wood',oak),sill:ash})
  f.box(x,y+h/2+.087,.018,w+.416,.162,.19,oak)
}
function flues(f,x,z,y,w,n,h){
  const d=.737
  f.box(x,y-.379,z,w+.183,1.28,d+.148,wall)
  for(let i=0;i<n;i++){
    const dx=x+((i+.5)/n-.5)*w
    f.box(dx,y+h/2,z,w/n-.071,h,d,ash)
    f.box(dx,y+h+.169,z,.306,.054,.343,iron)
  }
  for(const [v,t,a] of [[.231,.184,.12],[h-.131,.113,.055],[h,.171,.133],[h+.093,.077,.169]])
    f.box(x,y+v,z,w+2*a,t,d+2*a,ash)
}

function blake(f,id){
  const d=10.29,h=7.82,w=f.w
  const stacks=[...sides.map(k=>({x:k*(w/2-.298),z:-d/2,width:.863,depth:1.326})),
    {x:-.319,z:-.136,width:2.122,depth:1.362}]
  const {front,rear,ends,model:m}=streetRange(model(id,d,h,4.73,stucco),f,p=>{
    roofPlanes(p,{colour:slate,thickness:.149,wings:[
      {z:-d/2,width:w+.109,depth:d+.314,y:h,rise:4.73},
      {x:.195,z:-d+.918,y:h,rise:2.617,width:5.27,depth:3.429,yaw:pi/2}],
      openings:stacks.map(q=>({plan:roofFootprint(q)}))})
  })
  for(const [x,n] of [[-6.32,3],[-3.153,2],[2.574,2],[4.612,2],[6.651,2]]){
    lights(front,'garden-'+x,x,2.054,n,2.187)
    if(x<6)lights(front,'upper-'+x,x,5.655,n,2.038)
    else front.box(x,5.655,.036,1.462,2.164,.073,material('render','#ccba9c'))
  }
  for(const k of sides){
    const end=ends[k]
    for(let j=0;j<18;j++)front.box(k*(w/2-.318),.221+j*.429,.024,j%2?.619:.807,.409,.099,ash)
    for(let j=0;j<18;j++)end.box(k*(-d/2+.318),.221+j*.429,.024,j%2?.807:.619,.409,.097,ash)
    lights(end,'attic',-.593*k,9.177,k>0?3:2,1.719,.596)
    lights(end,'upper',-2.021*k,5.151,k>0?2:1,1.47)
    lights(end,'lower',-2.131*k,1.753,2,1.463)
    flues(face(f,k*(w/2-.298),-d/2,pi/2),0,0,11.987,1.316,2,2.691)
    for(const j of sides)end.beam(j*d/2,7.921,.086,0,12.591,.086,.159,ash)
    for(let i=0;i<26;i++)f.box((i-12.5)*.631,h-.331,k<0?.159:-d-.159,.113,.244,.284,oak)
  }
  front.box(-.319,4.119,.378,2.149,10.594,1.022,wall)
  front.box(-.319,9.831,.046,1.997,1.279,1.094,wall)
  front.gable(-.319,9.411,.68,.462,1.009,2.149,wall,pi/2)
  front.obstacle(-.319,.412,2.16,.934)
  flues(front,-.319,-.136,10.67,1.997,3,3.831)
  for(const y of [1.639,5.62]){
    lights(rear,'end-'+y,-6.046,y,2,1.514)
  }
  // The turret meets the main ridge field under a pair of lead valleys.
  const tower=projection(m,'stair-turret',face(rear,-.195,1.572),{width:3.11,base:-1,top:h,depth:1.572,wall})
  tower.obstacle(0,-.748,3.11,1.592)
  tower.gable(0,h,-.096,.192,2.594,3.11,wall,pi/2)
  for(const y of [2.711,5.912])lights(tower,'landing-'+y,0,y,1,1.724)
  const x=-2.997,porch=face(rear,x,2.206)
  for(const k of sides){
    porch.box(k*1.094,1.084,-1.297,.368,3.341,1.819,wall)
    porch.obstacle(k*1.094,-1.297,.368,1.819)
    porch.beam(k*1.34,2.782,.085,0,4.127,.085,.182,ash)
  }
  const cut=w=>openingContour({width:w,sill:-1,head:2.597,rise:.776,pointed:true})
  wallOpening(porch,{width:2.556,top:2.754,base:-1,depth:.394,
    layers:[{depth:0,cut:cut(1.826)},{depth:.117,cut:cut(1.676)},{depth:.394,cut:cut(1.676)}]})
  hoodMould(porch,{spring:1.82,radius:.984,rise:.889,pointed:true,colour:trim})
  pitch(face(porch,0,-1.103,pi/2),0,2.754,0,2.206,2.556,1.33,slate,wall)
  historicDoor(rear,{id:'main',x,sill:gradedSill(rear,x,1.171),width:1.171,
    height:2.288,rise:.413,hardware:'scroll',paint:oak,trim})
  lights(rear,'over-porch',x,5.772,2,1.417)
}

// Each wing's dormer cuts its own slate plane; their ridges differ by
// about 1.8 m in POX0573142. The older south lights retain blind stone
// in one trefoil above the later opening.
function oldRange(f,id){
  const h=6.24,d=6.53,rise=3.54,w=8.66
  const hall=face(f,-f.w/2,-10.29-w/2,-pi/2)
  hall.w=w
  const order=gothicOrder(hall,{stone,trim})
  const {front,rear}=streetRange(model(id,d,h,rise),hall,s=>{
    const pitch=rise/(d/2+.118)
    roofPlanes(s,{colour:'#817663',thickness:.115,wings:[{width:w,depth:d+.236,z:-d/2,y:h,rise}],
      openings:[dormer(s,{x:-.587,y:h+pitch*.769,z:-.651,pitch,opening:1.274,lift:1.43,
        rise:.72,headRise:0,colour:new Color(stone)}),
        {plan:roofFootprint({x:-1.861,z:-6.73,width:2.408,depth:1.49})}]})
  })
  lights(front,'hall',2.288,1.892,4,1.509,.529)
  lights(front,'hall-west',-1.558,1.682,3,1.478,.533)
  front.box(-2.095,1.682,-.035,.46,1.461,.104,wall)
  for(const k of sides){
    const x=k*1.955
    order.window(front,{id:k<0?'trefoil':'quatrefoil',x,sill:3.387,width:1.714,height:2.437,rise:.966,
      pitch:.179,design:{tiers:[
        {head:1.342,lights:[{rise:.46,cusps:3},{rise:.46,cusps:3}]},
        {roundel:{y:1.859,radius:.307,foils:k<0?3:4},blind:k<0}]}})
  }
  order.finish()
  lights(rear,'cross',-2.606,4.609,2,1.619)
  lights(rear,'kitchen',-2.498,1.767,2,1.571)
  rear.box(1.861,4.092,.502,2.399,10.183,1.486,wall)
  rear.obstacle(1.861,.544,2.399,1.382)
  flues(rear,1.861,.198,8.918,2.426,4,3.411)
  const s=face(hall,-w,0),eaves=4.884,r=3.012
  const m=building(s,{id:'cogges/service',width:w,depth:d,eaves,wall,source,inferred,period:1913})
  s.footprint(0,-d/2,w,d)
  const passage=2.189,half=.817
  for(const [a,b] of [[-w/2,passage-half],[passage+half,w/2]]){
    s.box((a+b)/2,(eaves-1)/2,-d/2,b-a,eaves+1,d-.32,wall)
    s.obstacle((a+b)/2,-d/2,b-a,d)
  }
  s.box(passage,3.608,-d/2,2*half,2.552,d-.32,wall)
  for(const k of sides){
    const p=m.elevation(k===1?'garden':'court',k===1?s:face(s,0,-d,pi),{base:-1,skin:true})
    const x=k*passage
    p.aperture({x,width:2*half,base:-1,top:2.332})
    p.part('passage',{kind:'passage',x,y:1.166,width:2*half,height:2.332})
    if(k>0){
      for(const j of sides)p.box(x+j*.813,1.074,.033,.135,2.573,.266,oak)
      p.box(x,2.423,.051,1.987,.197,.296,oak)
      woodLight(p,'garden',-1.786,1.558,4,1.223)
      woodLight(p,'upper',-1.812,3.82,3,1.101)
      woodLight(p,'stair',.727,3.793,1,.863)
      for(const j of sides){
        p.box(x+j*.916,1.058,1.024,.122,2.759,.121,oak)
        for(let i=0;i<5;i++)p.beam(x+j*.916,.183+i*.348,.123,x+j*.916,.726+i*.348,1.044,.041,oak)
      }
      p.box(x,2.664,.583,2.105,.137,1.446,slate,0,0,.367)
    }else{
      woodLight(p,'court',1.873,1.619,2,1.192)
      woodLight(p,'court-upper',1.527,3.814,1,.996)
      const cut=w=>openingContour({width:w,sill:-1,head:2.285,rise:.524,pointed:true})
      wallOpening(face(p,x,0),{width:1.65,top:2.358,depth:.166,base:-1,
        layers:[{depth:0,cut:cut(1.507)},{depth:.073,cut:cut(1.397)},{depth:.166,cut:cut(1.397)}]})
      hoodMould(p,{x,spring:1.761,radius:.861,rise:.654,pointed:true,drop:1.766,colour:trim})
    }
  }
  for(const k of sides){
    const a=face(s,passage+k*half,-d/2,-k*pi/2)
    for(let i=0;i<17;i++)a.box((i-8)*.377,1.089,.04,.371,2.55,.093,oak)
    for(let j=-3;j<=3;j++)a.box(j*.902,1.089,.103,.129,2.55,.101,'#483221')
  }
  for(const z of [-.187,-1.857,-3.489,-5.119,-6.352])s.box(passage,2.309,z,1.635,.176,.169,oak)
  path([s.survey(passage,-7.33),s.survey(passage,1.52)],1.634,{colour:'#98795c',height:0,priority:22})
  s.gable(-w/2+.145,eaves,-d/2,.29,r,d,wall)
  const pitch=r/(d/2+.114)
  roofPlanes(s,{colour:'#867765',thickness:.143,wings:[{z:-d/2,width:w+.045,depth:d+.228,y:eaves,rise:r}],
    openings:[dormer(s,{x:-1.443,y:eaves+pitch*.839,z:-.725,pitch,opening:1.299,lift:1.277,
      rise:.64,headRise:0,colour:new Color(stone)})]})
  flues(face(s,-3.946,-d/2,pi/2),0,0,7.277,1.339,2,3.311)
  const lean=face(s,-6.329,0)
  lean.w=3.998
  const end=streetRange(model('cogges/service-end',4.603,3.157,2.076),lean)
  historicDoor(end.front,{id:'shed',sill:gradedSill(lean,0,1.134),width:1.134,height:2.147,head:'square',trim:oak})
}

// MOX21933 records the curved yard wall requested by Mawle after
// 1877. NHLE 1289586 gives the pentice, timber lights and painted
// c.1800 lintel. Position of the outshut and paint tones inferred.
function dairy(id){
  const s=run(-14826.095,-3130.92,-14816.656,-3133.423)
  const site=model(id,5.553,3.768,3.021)
  site.source='OS SP3609, MOX21933, NHLE 1289586'
  const dairy=streetRange(site,s)
  const f=dairy.ends[1]
  historicDoor(f,{id:'plank',x:-1.23,width:1.061,height:2.053,sill:gradedSill(f,-1.23,1.061),
    head:'square',paint:oak,trim:oak,boards:6})
  woodLight(f,'four-light',.923,1.462,4,1.213)
  f.sign('DAIRY',-1.23,2.299,.202,1.084,.197,oak,'#e0d3ac')
  f.box(0,2.733,.519,5.666,.144,1.284,slate,0,0,.205)
  for(const k of sides)f.beam(k*2.301,2.046,.043,k*2.301,2.612,.947,.107,oak)
  f.door({id:'loft',x:0,width:1.069,height:1.444,sill:3.537,kind:'boarded',paint:oak,trim:oak})
  woodLight(dairy.front,'side-1',-2.956,1.739,3,1.286)
  woodLight(dairy.front,'side-2',2.217,1.627,2,1.329)
  woodLight(dairy.rear,'back',-.374,1.55,3,1.39)
  const out=face(s,-5.434,-.28)
  out.w=1.153
  const shut=streetRange(model('cogges/outshut',4.754,2.531,.906,material('brick','#925d46')),out)
  shut.front.door({id:'store',width:.774,height:1.827,sill:.148,kind:'boarded',paint:oak,trim:oak})
  const points=[s.survey(3.563,0),[-14817.475,-3132.46],[-14816.74,-3131.876],[-14815.51,-3131.65],[-14812.646,-3132.28]]
  for(let i=1;i<points.length;i++){
    const a=run(...points[i-1],...points[i])
    a.box(0,.648,0,a.w+.081,2.557,.399,wall)
    a.box(0,1.936,0,a.w+.094,.161,.476,ash)
    a.obstacle(0,0,a.w,.399)
  }
}

export function coggesManor(){
  const f=run(-14792.28,-3128.59,-14797.07,-3144.67)
  blake(f,'cogges/manor')
  oldRange(f,'cogges/hall')
  dairy('cogges/dairy')
}
