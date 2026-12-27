import {material} from '../../architecture/materials.js'
import {building} from '../../architecture/building.js'
import {facingDepth} from '../../core/facade.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {run,face,groundLevel,gradedSill,stack,iron,slate,sides,pi} from '../../architecture/range.js'
import {path} from '../../landscape/cover.js'
import {approach,light,rain,local,dress,lime} from './newHeadingtonPlots.js'

const ashlar=material('ashlar','#c5b696'),roof=material('slate',slate)
const source='OS 25-inch SP5206. Jenkins, Headington Hill, Hill Top House and The Firs (1898–99 plans).'

// Preserve the surveyed centres of the hill ranges. Datum follows
// the street elevation rather than the ground halfway under the roof.
function house(name,a,b,angle,w,d,h,r,wall,listing=''){
  const u=Math.cos(angle),v=Math.sin(angle)
  const end=k=>[a+v*d/2+k*u*w/2,b+u*d/2-k*v*w/2]
  const from=end(-1),to=end(1),f=run(...from,...to)
  const model=building(f,{width:w,id:'headington-hill/'+name,from,to,period:1911,source:source+listing,
    inferred:'Rear openings, colours, garden access and the heights of secondary wings.',
    depth:d,eaves:h,storeys:2,wall,roof:{kind:'hipped',rise:r,cover:roof}})
  const base=-1.32
  f.box(0,(h+base)/2,-d/2,w-2*facingDepth,h-base,d-2*facingDepth,wall)
  f.block(0,-d/2,w,d)
  const front=model.elevation('front',f,{base,skin:true})
  const rear=model.elevation('rear',face(f,0,-d,pi),{base,skin:true})
  const ends={}
  for(const k of sides)ends[k]=model.elevation('side-'+k,face(f,k*w/2,-d/2,k*pi/2),
    {base,skin:true,width:d-2*facingDepth})
  f.box(0,h-.09,-d/2,w+.22,.184,d+.22,dress)
  roofPlanes(f,{wings:[{width:w+.26,depth:d+.26,z:-d/2,y:h,rise:r,hip:Math.min(d,w)*.387}],
      colour:slate,thickness:.103})
  return {front,rear,ends}
}

function service(rear,n,h){
  for(let i=0;i<n;i++){
    const x=rear.w*((i+.5)/n-.5)
    light(rear,'upper-'+i,x,h-1.54,1.06,1.43,3,4,null)
    if(i===0)rear.door({id:'yard',x,width:.974,height:2.06,sill:gradedSill(rear,x,1,.134),kind:'boarded'})
    else light(rear,'lower-'+i,x,1.56,1.11,1.46,3,4,null)
  }
  rear.box(0,h-.103,.157,rear.w+.22,.115,.153,iron)
  rain(rear,rear.w/2-.177,h)
}

function quoins(f,h){
  for(const k of sides)for(let i=0;i<Math.floor((h-.2)/.39);i++){
    const w=i%2?.424:.672
    f.box(k*(f.w-w)/2,.21+i*.39,.018,w,.373,.124,dress)
  }
}

// Historic England 1047310 and 1319993. Rusticated ground storey and
// projecting porch, one central stone stack, ball finials at the gate.
// The late subdivisions along London Road do not belong in the garden.
function hillTop(){
  const {front:f,rear,ends}=house('hill-top',2414,-40,-1.17,13,11,7.74,1.72,ashlar,
    ' Historic England 1047310, gatepiers 1319993.')
  service(rear,4,7.74)
  for(const k of sides){
    const end=ends[k]
    for(const y of [1.94,5.7])light(end,'end-'+y,1.84*k,y,1.33,1.97,3,4)
    end.box(0,3.87,0,11,.198,.3,dress)
    end.box(0,7.98,-.085,11,.56,.25,ashlar)
    end.box(0,8.29,-.093,11.24,.134,.397,dress)
  }
  for(const plane of [f,rear]){
    plane.box(0,7.98,-.085,13,.56,.25,ashlar)
    plane.box(0,8.29,-.093,13.24,.134,.397,dress)
  }
  for(const x of [-4.16,0,4.16])for(const y of [1.89,5.76]){
    if(!x&&y<3)continue
    light(f,'sash-'+x+'-'+y,x,y,1.56,2.14,3,4)
    f.box(x,y+1.21,.084,.275,.302,.17,dress)
  }
  const sill=gradedSill(f,0,2,.348)
  f.door({id:'hall',width:1.42,height:2.16,sill,paired:true,fanlight:'round',fanHeight:.61,paint:'#35433e'})
  for(let i=0;i<10;i++)f.course({y:.187+i*.374,height:.352,z:.024,depth:.071,material:ashlar})
  quoins(f,7.74)
  f.box(0,3.87,0,13.17,.198,.315,dress)
  const porch=face(f,0,1.93)
  for(const k of sides){
    for(let i=0;i<9;i++)porch.box(k*1.403,.16+i*.351,-.96,.958,.337,1.93,ashlar)
    porch.obstacle(k*1.403,-.96,.966,1.94)
    porch.box(k*1.403,3.138,-.96,1.062,.158,1.99,dress)
  }
  porch.box(0,3.301,-.92,3.79,.243,2.08,ashlar)
  porch.box(0,3.51,-.92,4.04,.182,2.18,dress)
  porch.box(0,3.634,-.92,4.09,.072,2.23,slate)
  porch.box(0,sill-.158,-.91,2.17,.277,2.26,dress)
  const bottom=groundLevel(porch,0,.7)
  for(let j=0;j<2;j++)porch.box(0,bottom+(sill-bottom)*(2-j)/3-.151,.365+.292*j,2.31+j*.21,.238,.31,dress)
  stack(f,0,9.14,-5.5,4,ashlar)
  path([[2401.01,-35.48],[2404.5,-37.5],porch.survey(0,.825)],1.93)
  for(const [a,b] of [[2402,-41],[2407,-34]]){
    const pier=run(a-.2,b+.14,a+.2,b-.14)
    pier.box(0,.85,0,.68,2.44,.68,ashlar)
    pier.obstacle(0,0,.68,.68)
    for(const [y,w,h] of [[.17,.83,.31],[1.87,.742,.106],[2.076,.874,.169],[2.215,.711,.113],[2.327,.412,.13]])
      pier.box(0,y,0,w,h,w,dress)
    pier.ball(0,2.659,0,.308,.308,.308,ashlar)
  }
}

// Retain the garden strip even where the lane slews away from the
// front wall. Each return of the enclosure terminates at its own pier.
function villa(name,a,b,angle,w,d,h,r,wall,setback,n,project){
  const {front:f,rear,ends}=house(name,a,b,angle,w,d,h,r,wall)
  service(rear,n,h)
  const bays=n+1,door=0
  for(let i=0;i<bays;i++){
    const x=w*((i+.5)/bays-.5)
    light(f,'upper-'+i,x,h-1.51,1.24,1.69,3,4)
    if(i===Math.floor(n/2))continue
    if(project&&(i===0||i===n)){
      f.bay({id:'garden-'+i,x,width:2.74,frontWidth:1.72,projection:.947,
        base:-.61,top:2.963,y:1.68,height:1.898,lights:1,columns:3,rows:4,plinth:wall.tint,surround:dress,
        roof:{colour:slate,out:.083,ridge:[[-.446,3.45,0],[.446,3.45,0]]}})
      f.obstacle(x,.45,2.72,.91)
    }else light(f,'ground-'+i,x,1.72,1.29,1.8,3,4)
  }
  const sill=gradedSill(f,door,1.2,.224)
  f.door({id:'front',x:door,width:1.131,height:2.19,sill,fanlight:'square',fanHeight:.38,paint:'#39463e'})
  f.box(door,sill-.174,.17,1.48,.246,.467,dress)
  for(const k of sides){
    f.box(door+k*.7,sill+1.33,.081,.193,2.7,.223,dress)
    f.box(door+k*.7,sill+2.641,.14,.27,.136,.337,dress)
    for(const y of [1.58,h-1.45])light(ends[k],'return-'+y,k*d*.187,y,1.03,1.37,2,4,null)
    stack(f,k*(w*.5-1.31),h+r*.53,-d/2,3,local)
    rain(f,k*(w*.5-.31),h)
  }
  f.box(door,sill+2.8,.144,1.96,.163,.442,dress)
  f.box(0,h-.107,.186,f.w+.18,.108,.153,iron)
  f.box(0,h*.504,.018,w,.148,.138,dress)
  approach(f,0,w,door,setback,wall,true)
}

export function hillHouses(){
  hillTop()
  villa('river-view',2427,-17,-.938,12.41,7.2,6.24,2.12,lime,2.73,2,false)
  villa('dee',2469,-30,.38,8.5,8,6.7,2.18,local,4.26,2,false)
  villa('the-cottage',2447,5,-.91,11.83,7,5.8,2.2,ashlar,3.03,2,false)
  villa('firs',2491,33,1.23,19,11,7.3,2.72,lime,5.13,4,true)
  // The long front of the Firs looks across its grounds. The return
  // next to the service yard is subordinate to that front.
  villa('hill-north',2435,-111,.16,15,12,7.25,2.6,ashlar,6.2,2,false)
  villa('gipsy-west',2603,-168,.45,13,12,6.92,2.6,lime,6.3,2,true)
  villa('gipsy-yard',2628,-192,.45,16,8,6.92,2.6,lime,4.72,4,false)
  villa('gipsy-brick',2644,-171,.45,22,8,6.92,2.6,local,5.25,6,false)
  villa('gipsy-east',2666,-187,.45,20,10,6.92,2.6,lime,5.38,4,true)
  villa('gipsy-end',2688,-204,.45,12,9,6.92,2.6,lime,5.18,2,true)
}
