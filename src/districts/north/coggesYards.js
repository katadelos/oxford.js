import {run,face,pi,sides,groundLevel,gradedSill,pitch} from '../../architecture/range.js'
import {building} from '../../architecture/building.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {historicDoor} from '../../architecture/craft/historicDoor.js'
import {broadleaf} from '../../landscape/trees.js'
import {fieldFlora} from './coggesFlora.js'
import {path,parcel,gravel,lawn,clay} from '../../landscape/cover.js'

// Cogges Manor Farm, 1913. OS SP3609. NHLE 1212301 (8/81) gives
// the L, seven and five collar-trussed bays, gabled and hipped
// midstreys, flag threshing floor and low walls. EA SP36NE: ridges
// 9.3 m and 7.3 m. Omit modern bracing and museum refittings.
// NHLE 1212317, MOX21081 and 1367921 cover the shelter and byre.
const lime='#bbac91',wall=material('rubble',lime),cap='#cfc2a6'
const ash=material('ashlar',cap),oak='#614633',wood='#7b6045',slate='#797164',iron='#3d3934'
const source='OS SP3609, EA SP36NE, NHLE 1212301, 1212317, 1367921'
const inferred='Vent spacing, outbuilding fittings, pitch details, pen divisions and planting.'
const flags={colour:'#a99b7d',height:0,priority:23}
const dirt={colour:'#a48c64',height:0,priority:17}

function extent(f,d){
  return [f.survey(-f.w/2,0),f.survey(f.w/2,0),f.survey(f.w/2,-d),f.survey(-f.w/2,-d)]
}

function coped(points,h=1.569){
  for(let i=1;i<points.length;i++){
    const f=run(...points[i-1],...points[i]),n=Math.ceil(f.w/2.254)
    for(let j=0;j<n;j++){
      const w=f.w/n,x=-f.w/2+w*(j+.5),y=groundLevel(f,x,0)+h
      f.box(x,y-h/2-.338,0,w+.006,h+.676,.41,wall)
      f.box(x,y-.083,0,w+.008,.115,.455,lime)
      for(const k of sides)f.box(x,y+.049,k*.121,w+.017,.133,.281,ash,0,0,k*.299)
    }
    f.obstacle(0,0,f.w,.43)
  }
}

function post(f,x,h){
  f.box(x,h/2,-.188,.216,h,.204,oak)
  f.box(x,-.093,-.188,.422,1.027,.419,ash)
  f.box(x,.439,-.188,.355,.091,.356,cap)
  for(const k of sides)f.beam(x,h-1.029,-.188,x+k*.945,h-.194,-.188,.136,wood)
  f.obstacle(x,-.188,.437,.437)
}
function truss(f,x,d,h,r){
  f.box(x,h-.133,-d/2,.222,.257,d-.157,oak)
  f.box(x,h+r*.571,-d/2,.172,.191,d*.409,oak)
  for(const k of sides){
    const z=-d/2+k*(d/2-.231)
    f.beam(x,h-.126,z,x,h+r-.269,-d/2,.193,oak)
    f.beam(x,h-.136,z,x,h+r*.369,-d/2+k*d*.193,.149,wood)
  }
}

function leaves(f,w,h){
  for(const k of sides){
    const s=face(f,k*(w/2-.121),-.167,k*pi/2)
    s.box(k*w/4,h/2,0,w/2,h,.104,oak)
    const n=Math.ceil(w/.569)
    for(let i=0;i<n;i++)s.box(k*(i+.5)*w/(2*n),h/2,-k*.057,w/(2*n)-.012,h,.032,wood)
    for(const y of [.284,h*.473,h-.284]){
      s.box(k*w/4,y,k*.061,w/2-.036,.157,.086,oak)
      s.box(k*w*.194,y,-k*.091,w*.389,.078,.042,iron)
    }
    s.beam(k*.083,.31,k*.081,k*(w/2-.079),h*.473,k*.081,.121,oak)
    s.beam(k*.083,h*.473,k*.081,k*(w/2-.079),h-.251,k*.081,.121,oak)
    s.obstacle(k*w/4,0,w/2,.172)
  }
}

// Midstrey and main roof share both lead valleys. True opposing cuts
// open the threshing floor across the full depth of each barn.
function barn(f,id,d,n,h,r){
  const m=building(f,{id,width:f.w,depth:d,eaves:h,period:1913,source,inferred,wall})
  const seven=n===7,over=seven?3.713:2.941,mouth=seven?4.29:3.729
  const head=h-.313,w=mouth+1.068,rise=seven?3.023:2.578
  f.footprint(0,-d/2,f.w,d)
  parcel(extent(f,d),{colour:'#928365',height:0,priority:16})
  const rib={y:h,z:(over-d/2)/2,width:d/2+over+.232,depth:w+.32,rise,yaw:pi/2,hip:seven?0:[2.136,0]}
  roofPlanes(f,{colour:slate,thickness:.139,lining:'#62503e',wings:[
    {width:f.w+.149,depth:d+.33,z:-d/2,y:h,rise:r},rib]})
  for(const k of sides){
    const end=face(f,k*f.w/2,-d/2,k*pi/2)
    const g=m.elevation(k<0?'left':'right',end,{base:-1,skin:true,width:d})
    end.box(0,(h-1)/2,-.321,d,h+1,.322,wall)
    end.gable(0,h,-.251,.498,r,d,wall,pi/2)
    end.obstacle(0,-.241,d,.482)
    for(const j of sides){
      end.beam(j*(d/2+.089),h+.084,.056,0,h+r+.124,.056,.163,ash)
      g.opening({id:'vent-'+j,kind:'fixed',x:j*d*.184,y:h*.528,width:.186,height:1.106,
        lights:1,rows:1,trim:material('wood',oak),glass:material('paint','#221e19')})
      end.box(j*d*.184,h+.624,.024,.136,1.021,.057,iron)
    }
    const side=m.elevation(k>0?'front':'rear',k>0?f:face(f,0,-d,pi),{base:-1,skin:true})
    const gap=k>0?mouth:mouth-.382
    side.aperture({x:0,width:gap,base:-1,top:head})
    side.part('cartway',{kind:'passage',x:0,y:head/2,width:gap,height:head})
    for(const j of sides){
      const x=j*(f.w+gap)/4,b=(f.w-gap)/2
      side.box(x,(h-1)/2,-.337,b,h+1,.354,wall)
      side.obstacle(x,-.254,b,.508)
      for(let i=0;i<Math.floor(h/.409);i++)
        side.box(j*(f.w/2-.283),i*.409+.196,.009,i%2?.616:.446,.389,.078,ash)
    }
    side.box(0,h-.158,-.339,gap,.319,.357,wall)
    side.box(0,head+.072,-.111,gap+.431,.217,.529,oak)
    if(k<0)leaves(side,gap,head-.041)
    for(let i=0;i<n;i++){
      const x=f.w*((i+.5)/n-.5)
      if(Math.abs(x)<gap/2)continue
      for(const y of [1.64,h-.927])side.opening({id:'loop-'+i+'-'+y,x,y,width:.139,height:.809,
        kind:'fixed',rows:1,lights:1,trim:material('wood',oak),glass:material('paint','#27251e')})
    }
  }
  const s=face(f,0,over)
  s.footprint(0,-over/2,w,over)
  for(const k of sides){
    s.box(k*(w+mouth)/4,(h-1)/2,-over/2,(w-mouth)/2,h+1,over,wall)
    s.obstacle(k*(w+mouth)/4,-over/2,(w-mouth)/2,over)
    s.box(k*(mouth/2-.054),head/2,-.12,.194,head,.276,oak)
  }
  s.box(0,h-.158,-.164,w,.316,.335,oak)
  if(seven)s.gable(0,h,-.179,.353,rise,w,wall,pi/2)
  leaves(s,mouth,head-.071)
  const g=m.elevation('midstrey',s,{width:w})
  g.part('doors',{kind:'passage',x:0,y:head/2,width:mouth,height:head})
  for(let j=1;j<n;j++)truss(f,(j/n-.5)*f.w,d,h,r)
  for(const k of sides)for(const t of [.343,.667]){
    const y=h+r*t-.174,z=-d/2+k*d*(1-t)/2
    f.box(0,y,z,f.w-.426,.186,.164,oak)
  }
  // A cross-truss spans between the projecting cheeks. The hip
  // leaves a short ridge and puts this tie further back.
  truss(face(s,w/2,seven?-1.515:-2.427,pi/2),0,w,h-.137,rise-.168)
  path([f.survey(0,-d),f.survey(0,over+1.067)],mouth-.23,flags)
  for(const k of sides){
    const x=k*(f.w*.29)
    f.box(x,.252,-d*.471,f.w*.295,.593,d*.425,'#a48247')
    f.obstacle(x,-d*.471,f.w*.295,d*.425)
    for(let i=-2;i<=2;i++)f.cyl(x+i*f.w*.053,.676,-d*.436,.343,.436,d*.363,'#c5a963',7,0,pi/2)
  }
}

function shed(f,id,d,n,h=2.686,r=1.8,hip=false){
  const m=building(f,{id,width:f.w,depth:d,eaves:h,wall,period:1913,source,inferred})
  f.footprint(0,-d/2,f.w,d)
  f.box(0,h/2-.368,-d+.207,f.w,h+.736,.414,wall)
  f.obstacle(0,-d+.207,f.w,.414)
  for(const k of sides){
    f.box(k*(f.w/2-.193),h/2-.368,-d/2,.386,h+.736,d,wall)
    f.obstacle(k*(f.w/2-.193),-d/2,.386,d)
  }
  f.box(0,h-.117,-.189,f.w,.237,.248,oak)
  const front=m.elevation('yard',f)
  for(let i=1;i<n;i++){
    const x=f.w*(i/n-.5)
    post(f,x,h)
    truss(f,x,d,h,r)
  }
  for(let i=0;i<n;i++)front.part('bay-'+i,{kind:'passage',x:f.w*((i+.5)/n-.5),
    width:f.w/n-.546,y:(h-.338)/2,height:h-.338})
  if(!hip)pitch(f,0,h,-d/2,f.w,d,r,slate,wall)
  else roofPlanes(f,{colour:slate,thickness:.148,wings:[{z:-d/2,width:f.w+.428,depth:d+.414,y:h,rise:r,hip:d*.406}]})
  parcel(extent(f,d),dirt)
}

function store(f,id,d,h,r){
  return streetRange({id,depth:d,eaves:h,roof:{cover:slate,rise:r},wall,gableEnds:sides,
    period:1913,source,inferred},f)
}
function plank(f,id,x,w,h){
  historicDoor(f,{id,x,width:w,height:h,sill:gradedSill(f,x,w),paired:w>1.87,
    head:'square',paint:wood,trim:oak,boards:w>2?5:6,projection:.068})
}
function hatch(f,x,y,width,height){
  f.opening({id:'hatch-'+x+'-'+y,x,y,width,height,kind:'fixed',lights:2,rows:2,trim:material('wood',oak)})
  f.box(x,y+height/2+.079,.023,width+.344,.148,.237,oak)
}

function granary(){
  shed(run(-14796.34,-3185.55,-14787.11,-3191.92),'cogges/cart-shed',3.92,3)
  shed(run(-14808.74,-3179.45,-14798.24,-3186.46),'cogges/yard-shelter',3.78,3)
  const f=run(-14812.12,-3162.71,-14791.86,-3168.65)
  const {front,rear,ends}=store(f,'cogges/granary',7.36,4.82,2.97)
  for(const x of [-7.48,-2.14,3.07,7.41]){
    if(x<0)hatch(front,x,1.669,1.138,1.226)
    else plank(front,'stable-'+x,x,1.452,2.39)
    hatch(front,x,3.783,1.034,1.163)
    hatch(rear,-x,3.687,.771,.92)
  }
  front.door({id:'loft',x:.342,sill:2.577,width:1.697,height:1.977,kind:'boarded',paint:oak,trim:wood,paired:true})
  for(const k of sides){
    front.beam(.342+.831*k,1.951,.07,.342+.831*k,2.51,.785,.154,oak)
    plank(ends[k],'store',0,1.381,2.209)
    hatch(ends[k],0,4.147,1.035,1.271)
  }
  for(let i=0;i<5;i++)front.box(.342,2.495,.101+i*.19,2.177,.144,.183,wood)
  front.beam(.342,4.627,.121,.342,4.627,1.413,.191,oak)
  front.cyl(.342,4.403,1.274,.167,.167,.113,iron,14,pi/2)
  front.cyl(.342,3.91,1.416,.021,.021,.863,wood,6)
  const west=store(run(-14819.82,-3168.42,-14810.72,-3174.64),'cogges/implement-store',3.51,2.83,1.78)
  for(const k of sides)plank(west.front,'boards-'+k,k*2.58,2.13,2.23)
  coped([[-14785.21,-3185.79],[-14777.43,-3174.23],[-14766.91,-3177.32]])
  coped([[-14763.49,-3178.26],[-14756.32,-3180.2]],1.39)
}

function stockyards(){
  shed(run(-14749.38,-3173.74,-14741.12,-3160.47),'cogges/lumber',4.41,4)
  shed(run(-14755.39,-3149.26,-14738.12,-3154.21),'cogges/shelter',5.96,6,3.12,2.29,true)
  const loose=store(run(-14763.41,-3146.84,-14755.48,-3149.19),'cogges/stable',5.93,3.26,2.16)
  for(const k of sides){
    plank(loose.front,'loose-'+k,k*1.85,1.49,2.41)
    hatch(loose.rear,k*1.85,1.933,.867,.934)
  }
  const s=run(-14777.97,-3150.47,-14765.53,-3154.25)
  const pens=store(s,'cogges/pens',3.05,1.61,1.13)
  for(let i=0;i<4;i++){
    pens.front.door({id:'pen-'+i,x:(i-1.5)*3.199,width:.931,height:1.171,kind:'boarded',
      sill:.101,paint:wood,trim:oak})
    coped([s.survey((i-2)*3.226,0),s.survey((i-2)*3.226,2.469)],.812)
  }
  // NHLE 1367921. The thatch wraps the hips and hangs well beyond
  // the short seven-bay ox byre. Shutters are closed on strap hinges.
  const byre=run(-14747.79,-3116.94,-14752.16,-3130.01),d=6.62
  const {front,rear}=streetRange({id:'cogges/byre',period:1913,source,inferred,wall,
    depth:d,eaves:2.64,roof:{rise:2.58,cover:'#9d784a'},gableEnds:[]},byre,p=>{
      roofPlanes(p,{colour:'#a48750',thickness:.392,lining:'#92703f',
        wings:[{z:-d/2,y:2.861,width:p.w+.782,depth:d+.944,hip:2.627,rise:2.696}]})
      p.box(0,5.524,-d/2,p.w-4.179,.232,.648,'#bb995c')
    })
  plank(front,'plank',0,1.27,2.06)
  for(const k of sides){
    const x=4.561*k
    front.door({id:'shutter-'+k,x,sill:1.109,width:1.259,height:1.011,kind:'boarded',paint:wood,trim:oak})
    for(const y of [1.277,1.966])front.box(x,y,.074,1.384,.062,.069,iron)
    hatch(rear,x*.697,1.825,.667,.497)
  }
  const fodder=store(run(-14758.39,-3128.18,-14752.55,-3130.25),'cogges/fodder',3.84,2.63,1.59)
  plank(fodder.front,'door',0,1.43,2.14)
  coped([[-14759.86,-3132.48],[-14763.36,-3143.03]],1.67)
  coped([[-14751.37,-3130.36],[-14720.74,-3139.49]],1.62)
  shed(run(-14720.8,-3130.92,-14715.23,-3122.09),'cogges/east-shed',4.23,3)
  shed(run(-14718.77,-3100.37,-14711.68,-3089.41),'cogges/field-shed',5.03,3)
  const field=store(run(-14731.37,-3095.97,-14721.46,-3101.14),'cogges/field-barn',6.07,3.04,2.63)
  plank(field.front,'cartway',-1.58,2.56,2.57)
  hatch(field.front,3.58,1.52,1.23,1.29)
}

function garden(g){
  // OS compartments and the long wall in POX0573142. The gate has a
  // stone return. Bed division and June planting are local choices,
  // not an inventory of what the household grew. Outer walls in farm.
  parcel([[-14842,-3090],[-14753,-3116],[-14762,-3133],[-14816,-3120],[-14851,-3113]],lawn)
  coped([[-14808.46,-3123.94],[-14807.85,-3121.77]],2.08)
  coped([[-14807.22,-3119.49],[-14802.62,-3101.85]],2.04)
  coped([[-14848.61,-3111.547],[-14843.537,-3113.11]],2.16)
  coped([[-14841.9,-3113.63],[-14822.78,-3119.524]],2.16)
  for(const [a,b] of [[-14843.537,-3113.11],[-14841.9,-3113.63]]){
    const post=run(a-.237,b+.069,a+.237,b-.069)
    post.box(0,.822,0,.472,2.861,.491,ash)
    post.box(0,2.292,0,.567,.141,.556,cap)
    post.obstacle(0,0,.472,.491)
  }
  const beds=run(-14840.98,-3092.62,-14805.49,-3103.14)
  const point=beds.point
  const border={colour:'#835f42',height:.028,priority:4}
  const greens=[['#7e8745',.304],['#979350',.427],['#637644',.267],['#728334',.543]]
  for(const [a,b,n] of [[-17.32,-11.56,6],[-10.96,-6.61,4],[-6,-1.04,5],[.98,8.77,8],[9.49,16.71,7]]){
    for(const k of sides){
      const v=k>0?-7.513:-15.424,u=k>0?-.728:-9.709
      parcel([point(a,v),point(b,v),point(b,u),point(a,u)],border)
      for(let j=0;j<n;j++){
        if(k<0&&n===4||k>0&&n===8&&j>4)continue
        const x=a+(j+.5)*(b-a)/n
        const [colour,height]=greens[(n+(k>0?1:3))%4]
        path([point(x,v+.406),point(x,u-.401)],.698,{colour,height,priority:6})
      }
      if(k>0&&n===4){
        for(let i=0;i<9;i++){
          const z=v+.357+i*.742
          for(const j of sides){
            const x=a+2.154+j*.682
            beds.beam(x,groundLevel(beds,x,z),z,a+2.154-j*.038,groundLevel(beds,x,z)+1.832,z,.044,wood)
          }
        }
        beds.beam(a+2.154,1.662,v+.26,a+2.154,1.738,u-.208,.064,oak)
      }
    }
  }
  path([point(-17,-8.58),point(17,-8.58)],1.39,gravel)
  path([point(0,0),point(0,-17.43)],1.14,gravel)
  path([[-14844,-3117],[-14842.65,-3113.39],point(-17.77,-8.58)],1.033)
  path([[-14811.99,-3120.86],[-14807.62,-3120.51],[-14801,-3119.46],[-14794,-3122.22],[-14788.52,-3123.53],[-14788.05,-3121.86],[-14787.36,-3119.3]],1.05)
  for(const p of [[-14825,-3160,10.34],[-14816,-3144,6.42],[-14789,-3137,6.38],
    [-14782,-3113,5.38],[-14770,-3117,5.14],[-14761,-3120,4.79],
    [-14835,-3119,4.66],[-14838,-3106,4.21],[-14745,-3104,5.52]])broadleaf(g,...p,true)
}

export function coggesYards(ground){
  barn(run(-14785.41,-3185.78,-14761.6,-3201.65),'cogges/threshing-barn',9.58,7,4.82,4.44)
  barn(run(-14767.06,-3197.77,-14755.53,-3179.76),'cogges/return-barn',6.69,5,3.92,3.41)
  granary()
  stockyards()
  garden(ground)
  parcel([[-14785.41,-3185.78],[-14766.92,-3198.033],[-14755.53,-3179.76],
    [-14777.415,-3174.01]],{colour:'#a2916f',height:.008,priority:16})
  parcel([[-14815,-3161],[-14787,-3175],[-14761,-3191],[-14740,-3160],
    [-14781,-3151],[-14804,-3147]],clay)
  parcel([[-14723,-3138],[-14707,-3110],[-14734,-3102],[-14747,-3127]],clay)
  // Loose hay on the clay is inferred. Centre each pitch on the
  // feeding animal's lowered muzzle, leaving the trough accessible.
  const feed=fieldFlora()
  feed.fodder(-14739.85,-3117.62,.36,.53)
  feed.fodder(-14736.16,-3120.10,.46,.25)
  feed.fodder(-14730.51,-3117.76,.45,.36)
  feed.fodder(-14727.27,-3125.47,.36,.44)
  feed.finish()
  path([[-14824,-3170],[-14815,-3154],[-14812,-3146],[-14807.55,-3135.92]],2.73)
  path([[-14815,-3154],[-14788,-3161],[-14761,-3172],[-14748,-3180]],3.38,dirt)
  path([[-14762,-3172],[-14751,-3167],[-14730,-3153]],3.08,dirt)
  path([[-14765.15,-3177.81],[-14769.39,-3185.935],[-14771.336,-3190.461]],2.96,dirt)
  path([[-14769.39,-3185.935],[-14763.828,-3187.041]],2.63,dirt)
  path([[-14812,-3146],[-14810.78,-3133.245],[-14814.68,-3129.92]],1.51,gravel)
  // The granary spur at 8/81 is c.2 m long. The OS does not resolve
  // its junction with the long return. Leave a cart width on the
  // existing cross-yard track, between the house and threshing yards.
  coped([[-14812.12,-3162.71],[-14813.7,-3162.19],[-14812.13,-3158.229]])
  coped([[-14810.273,-3153.427],[-14807.43,-3145.88],[-14799.3,-3148.23]])
  for(const [x,z] of [[-14812.13,-3158.229],[-14810.273,-3153.427]]){
    const pier=run(x-.111,z-.263,x+.111,z+.263)
    pier.box(0,.61,0,.579,2.429,.572,wall)
    pier.box(0,1.811,0,.67,.109,.661,cap)
    pier.obstacle(0,0,.585,.578)
  }
  coped([[-14794.94,-3149.68],[-14784.4,-3152.74],[-14775.32,-3125.71],[-14786.93,-3122.16]])
  coped([[-14789.17,-3121.56],[-14807.21,-3116.17]])
}
