import {streetRange,projection} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {run,face,sides,stack,slate,iron,stone,groundLevel,gradedSill,brickHead} from '../../architecture/range.js'
import {path,parcel,gravel} from '../../landscape/cover.js'

// The 25-inch Iffley inset marks a footpath between the two little
// groups south of the chapel. The plots widen on the field side of
// the dog-leg. Leave both the path and the unenclosed orchard open.
// Kelly's 1891, Iffley (Oxford History, Church Way) distinguishes
// Rose Hill from the village. No trade is assigned to these footprints.
const brick=material('brick','#934f3a'),stock=material('brick','#ad9062')
const rubble=material('rubble','#b6a688'),slates=material('slate',slate)
const source='OS 25-inch Iffley, SP535038, Methodist chapel and parcels 35b, 36, 37. Street View March 2026 at 2568,2674.'
const inferred='Divisions and joinery, return lights, outshot heights and plot entrances. Later detached houses omitted.'

// Step the garden walls with the hill. The cap, foundations and gate
// pier take the same local level as the piece of wall they terminate.
function wall(a,b,h=.81){
  const f=run(...a,...b),n=Math.ceil(f.w/3.83),w=f.w/n
  for(let i=0;i<n;i++){
    const x=w*(i+.5-n/2),y=groundLevel(f,x,0)+h
    f.box(x,y-h/2-.46,0,w,h+.92,.287,rubble)
    f.box(x,y+.051,0,w,.112,.346,stock)
  }
  f.obstacle(0,0,f.w,.296)
}
function sash(f,id,x,y,width,height){
  f.opening({id,x,y,width,height,kind:'sash',lights:2,rows:4})
  brickHead(f,x,y+height/2,width)
}

function cottages(id,from,to,divisions,depth,h,walling,frontage,back){
  const f=run(...from,...to),w=f.w/divisions,rise=depth*.342
  const {model,front,rear,ends}=streetRange({id:'rose-hill/'+id,period:1911,source,inferred,
    from,to,depth,eaves:h,wall:walling,roof:{cover:slates,rise},gableEnds:sides},f)
  for(const p of [front,rear])p.box(0,h-.105,.131,f.w,.131,.149,iron)
  for(const k of sides){
    const p=ends[k]
    sash(p,'stair',k*.69,3.129,.72,1.199)
    if(divisions===1)sash(p,'attic',0,h+.53,.737,.899)
  }
  for(let i=0;i<divisions;i++){
    const x=(i+.5-divisions/2)*w,k=i%2?1:-1,name='cottage-'+i
    const door=x-k*(w/2-1.016),room=x+k*w*.164
    const sill=gradedSill(front,door,1.06,.163),height=sill+1.309
    front.door({id:name,x:door,width:.942,sill,height:1.924,paint:'#403e34',
      fanHeight:.294,fanlight:'square'})
    front.box(door,sill+2.323,.078,1.28,.155,.268,stone)
    front.box(door,sill-.139,.166,1.172,.232,.479,stone)
    sash(front,name+'-parlour',room,height,1.19,1.392)
    sash(front,name+'-room',room,h-1.213,1.122,1.335)
    if(w>5.86&&w<10)sash(front,name+'-stair',door,h-1.164,.924,1.214)
    if(w>10){
      const far=x+w*.252
      for(const y of [height,h-1.21])sash(front,'south-'+y,far,y,1.156,1.33)
    }
    if(i%2===0)stack(f,i+1<divisions?x+w/2:x-w*.241,h+rise-.393,-depth/2,divisions>1?3:2,brick)
    const gate=front.survey(door,frontage)
    path([front.survey(door,.26),gate,front.survey(door,frontage+.64)],1.11)
    for(const side of sides){
      const u=door+.764*side
      wall(front.survey(u,frontage),front.survey(x+side*w/2,frontage))
      const y=groundLevel(front,u,frontage)
      front.box(u,y+.284,frontage,.282,1.47,.282,brick)
      front.box(u,y+1.047,frontage,.354,.102,.354,stone)
      front.obstacle(u,frontage,.287,.287)
    }
    // The lower wing has a separate roof falling towards the yard.
    const width=Math.min(2.56,w*.435),u=-x-k*(w-width)/2,l=3.85
    const out=face(rear,u,l),eave=groundLevel(out,0,0)+2.528
    const kitchen=projection(model,name+'-kitchen',out,{width,depth:l,base:eave-3.79,top:eave,wall:brick})
    sash(kitchen,'kitchen',0,eave-1.173,1.092,1.084)
    out.block(0,-l/2,width,l)
    out.box(0,eave+.31,-l/2,width+.139,.161,Math.hypot(l,.71)+.196,slate,0,0,Math.atan2(.71,l))
    for(const side of sides)out.beam(side*width/2,eave-.026,0,side*width/2,eave+.68,-l,.145,brick)
    out.box(0,eave-.15,.098,width+.129,.127,.146,iron)
    const v=-x+k*width/2
    rear.door({id:name+'-yard',x:v,sill:gradedSill(rear,v,1),height:1.9,width:.874,kind:'boarded'})
    sash(rear,name+'-back',-x,h-1.193,1.054,1.292)
    path([rear.survey(v,.16),rear.survey(v,l+1.23)],1.02)
    wall(rear.survey(-x+w/2,.01),rear.survey(-x+w/2,back),1.06)
  }
  parcel([[-f.w/2,3.91],[f.w/2,3.91],[f.w/2,5.716],[-f.w/2,5.716]].map(p=>rear.survey(...p)),gravel)
  wall(rear.survey(-f.w/2,0),rear.survey(-f.w/2,back),1.06)
  wall(rear.survey(-f.w/2,back),rear.survey(f.w/2,back),1.17)
}

function hillside(){
  // The pair below the chapel has its own deep garden and the next
  // range is split on a party wall to follow the steeper rise.
  cottages('chapel-pair',[2528.8,2641.83],[2523.34,2630.4],2,7.44,5.63,brick,12.61,9.64)
  cottages('path-north',[2546.36,2671.42],[2541.77,2660.33],2,8.95,5.61,stock,7.05,12.63)
  cottages('path-end',[2541.77,2660.33],[2539.38,2654.56],1,8.94,5.46,stock,7.05,12.63)
  cottages('path-south',[2559.04,2704.3],[2554.94,2690.18],2,9.4,5.79,brick,7.27,13.43)
  cottages('outer',[2546,2751],[2542,2735],1,10.32,6.18,rubble,25.91,8.38)
  wall([2557,2713],[2560,2724],1.08)
  wall([2575,2747],[2581,2771],.97)
}
export function iffleyRoseHill(){
  hillside()
}
