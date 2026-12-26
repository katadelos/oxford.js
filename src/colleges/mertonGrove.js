import {Color} from 'three'
import {face,gradedSill,pi,sides} from '../architecture/range.js'
import {streetRange} from '../architecture/stoneRange.js'
import {material} from '../architecture/materials.js'
import {facetedBay} from '../architecture/masonry/facetedBay.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'

// Butterfield before refacing. Taunt, POX0091925 (1885) and POX0251041
// (1890s): three paired lights around the canted end, the corbel table
// turning the angle below its cap, four storeys and three combs of flues.
// The two lower returns stop a storey short of the long block.
const source='OS 25-inch college plate, POX0091925, POX0251041, Oxoniensia 81 Harrison fig. Grove Building'
const inferred='Heights scaled from meadow views. Stair doors, court spacing, north end and flue depths estimated.'
const ash='#cbb796',edge='#e1d1b3',band='#826757',slate='#666569'
const wall=material('ashlar',ash),trim=material('ashlar',edge)
function lights(f,x,i,n=2){
  // Keep level heads as the ground rises against the northern end.
  const head=2.92+i*3.42
  const sill=i?head-1.94:Math.max(.98,gradedSill(f,x,n*.768,.29))
  const y=(sill+head)/2
  for(let j=0;j<n;j++){
    const u=x+(j-(n-1)/2)*.768
    f.opening({id:'room-'+x+'-'+i+'-'+j,x:u,y,width:.678,height:head-sill,
      kind:'pointed',rise:.46,lights:1,rows:6,bars:0,trim})
  }
  f.box(x,sill-.042,.044,n*.768+.22,.117,.274,edge)
}
function strings(f,count){
  for(let i=1;i<=count;i++){
    const y=.32+i*3.42
    f.box(0,y,0,f.w+.05,.135,.135,band)
    f.box(0,y+.099,0,f.w+.12,.081,.242,edge)
  }
}
function comb(f,x,count){
  const w=.43*count+.16
  f.box(x,16.7,0,w,6.7,.84,wall)
  for(const y of [18.41,19.77,20.06])f.box(x,y,0,w+.19,.143,1.01,edge)
  for(let i=0;i<count;i++){
    const u=x+.43*(i-(count-1)/2)
    for(const k of sides)f.box(u,19.1,k*.423,.26,1.24,.058,band)
    f.cyl(u,20.29,0,.117,.17,.41,'#9a6d52',8)
    f.cyl(u,20.48,0,.15,.15,.086,band,8)
  }
}
export function mertonGrove(ground){
  const w=Math.hypot(6.92,26.91),d=10.11,h=14.06,rise=4.62
  const s=face(ground.level(683,482),683.05,481.735,Math.atan2(-26.91,6.92))
  const wings=[]
  function range(id,x,z,yaw,width,depth,eaves,rise){
    const axis=face(s,x,z,yaw),f=face(axis,0,depth/2)
    f.w=width
    return streetRange({id:'merton/'+id,period:1903,source,inferred,wall,depth,eaves,
      roof:{rise,cover:material('slate',slate)},gableEnds:sides,gableBase:-2.62},f,()=>{
        wings.push({x,z,yaw,width:width+.2,depth:depth+.24,y:eaves,rise})
      })
  }
  const {front,rear,ends,model}=range('grove',0,0,0,w,d,h,rise)
  for(const f of [front,rear,ends[-1]])strings(f,4)
  for(let i=0;i<4;i++){
    for(const x of [-11.76,-8.24,-4.67,-1.84,1.84,4.67,8.24,11.76]){
      if(!i&&Math.abs(x)===4.67){
        const sill=gradedSill(rear,x,1.56,.12)
        rear.door({id:'stair-'+x,x,width:1.52,sill,height:2.74,kind:'boarded',paint:'#503725'})
        rear.box(x,sill-.129,.152,1.82,.224,.467,edge)
      }else lights(rear,x,i)
    }
    for(const x of [-3.75,0,3.75])lights(front,x,i)
    for(const x of [-2.39,2.39])lights(ends[-1],x,i)
  }
  const south=ends[1]
  strings(south,4)
  const bay=facetedBay(model,south,{id:'meadow',front:2,base:-2.62,top:10.72,
    plan:[[-2.95,-.16],[-2.95,.08],[-1.24,1.73],[1.24,1.73],[2.95,.08],[2.95,-.16]],wall})
  for(let i=0;i<3;i++){
    bay.band(.32+i*3.42,new Color(band),[[-.02,-.07],[.12,-.07],[.12,.065],[0,.108]])
    for(const f of bay.leaves.slice(1,4))lights(f,0,i)
  }
  for(const f of bay.leaves.slice(1,4))for(let i=-2;i<=2;i++){
    f.box(i*.453,10.43,.084,.16,.382,.234,edge)
    f.box(i*.453,10.61,.14,.258,.118,.32,band)
  }
  bay.band(10.71,new Color(edge),[[-.03,-.08],[.24,-.08],[.24,.07],[.08,.14]])
  const cap=bay.rail(10.82).slice(1,5)
  for(const [x,y,z] of cap)south.beam(x,y,z,0,13.82,0,.085,band)
  roofPlanes(south,{faces:cap.slice(1).map((p,i)=>[cap[i],p,[0,13.82,0]]),colour:slate})
  for(const [x,n] of [[-11,6],[0,12],[11.94,7]])comb(s,x,n)
  for(const [id,x,length,depth] of [['north',-9.78,9.46,7.8],['south',10.82,9.38,5.65]]){
    const wing=range('grove-'+id,x,length/2,-pi/2,length,depth,10.65,3.68)
    const end=wing.ends[1]
    for(const f of [wing.front,wing.rear,end])strings(f,3)
    for(let i=0;i<3;i++){
      lights(wing.front,2.1,i)
      lights(wing.rear,-2.1,i)
      lights(end,0,i)
    }
    lights(end,0,3)
    for(const k of sides)end.beam(k*depth/2,10.65,.086,0,14.33,.086,.168,edge)
  }
  roofPlanes(s,{wings,colour:slate,thickness:.13})
}
