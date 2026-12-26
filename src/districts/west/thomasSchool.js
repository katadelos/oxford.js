import {Color} from 'three'
import {retain} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {face,run,sides,stack,pi,iron,cream,brick} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {archPath,section} from '../../architecture/profiles.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {mouldings} from '../../architecture/nearby.js'
import {inscription} from '../../architecture/ornament/sculpture.js'
import {revolve} from '../../architecture/geometry/surfaces.js'

const red=material('brick','#ae5539'),stone='#ceba99',coping='#866048',tile='#724333'
const source='P. A. Robson, 1904. Oxford Heritage Walks IV p.5 (497 NS), POX0081074. Osney Lane Street View July 2023.'
const schoolSpec={source,period:1910,wall:red,inferred:'The old arches of the classroom ranges are blocked today. Glazing, back windows, depth of entrance range and rail dimensions inferred.'}

// A shallow scalloped gable spreads over the two low entrances. The
// central light climbs above their oval windows into the radial head.
function entrance(f){
  const w=f.w,h=6.36,d=4.35,base=-1.18
  const b=building(f,{...schoolSpec,id:'st-thomas/school',width:w,depth:d,eaves:h,base,
    roof:{type:'gabled',rise:1.76,cover:tile}})
  f.box(0,(h+base)/2,-(d+.16)/2,w,h-base,d-.16,red)
  f.block(0,-d/2,w,d)
  const front=b.elevation('front',f,{skin:true})
  const g=retain(front,'school-iron'),draw=mouldings(front,640),trace=stoneTrace(draw)
  const buff=new Color(stone),edge=new Color(coping),body=new Color(red.tint)
  const half=[[0,8.31],[.17,8.24],[.31,8.07],[2.5,6.92],[2.81,7.03],[3.01,6.76],
    [3.17,6.63],[3.48,6.52],[3.83,6.48],[4.15,6.54],[4.66,6.73],[4.92,6.75],
    [5.21,6.65],[5.44,6.47],[w/2,h]]
  const rim=[...half.slice(1).reverse().map(([x,y])=>[-x,y]),...half]
  trace.plane(body,0,rim)
  trace.plane(body,-.34,rim)
  trace.bevel(body,rim,0,rim,-.34)
  section(rim,[[0,-.39],[.112,-.39],[.126,.053],[0,.071]],(...p)=>draw(edge,...p))
  roofPlanes(f,{wings:[{width:d-.22,depth:5.58,y:h-.012,rise:1.56,yaw:pi/2,z:-d/2-.115}],colour:tile,thickness:.104})
  for(const k of sides){
    const x=k*4.33
    f.box(x,6.39,-d/2,2.86,.096,d-.164,'#6d5750',0,0,.025)
    f.box(k*2.76,6.56,-d/2,.206,.517,d-.22,red)
    front.door({id:k===1?'boys':'girls',x,width:1.63,height:2.64,kind:'boarded',paint:'#273538',trim:stone})
    const hood=archPath(x,2.87,.78,.41,false)
    trace.plane(buff,.091,hood)
    section([[x-.97,2.86],...hood,[x+.97,2.86]],[[0,0],[0,.16],[.081,.168],[.127,.011]],(...p)=>draw(buff,...p))
    inscription(front,{text:k===1?'BOYS':'GIRLS',x,y:2.95,z:.096,height:.181,colour:'#835841'})
    front.box(x,2.809,.066,2,.13,.235,stone)
    // The pierced ovals share a vertical key with the scrolled coping.
    const eye=(sx,sy)=>Array.from({length:33},(_,i)=>[x+sx*Math.sin(i*pi/16),5.06+sy*Math.cos(i*pi/16)])
    front.aperture({x,width:1.22,base:4.61,top:5.51})
    const opening=eye(.606,.445).slice(0,-1)
    trace.plane(body,.002,[[x-.62,4.6],[x-.62,5.52],[x+.62,5.52],[x+.62,4.6]],[opening])
    trace.bevel(buff,opening,.003,opening,-.136)
    trace.plane(new Color('#3a4040'),-.135,opening)
    section(eye(.626,.466),[[0,-.016],[0,.117],[.061,.146],[.113,.087],[.177,.071],[.195,0]],(...p)=>draw(buff,...p))
    for(let i=-1;i<=1;i++){
      g.box(x+i*.293,5.06,-.065,.04,i?.744:.89,.043,cream)
      g.box(x,5.06+i*.21,-.061,i?1.067:1.213,.04,.044,cream)
    }
    front.box(x,5.88,.091,.184,.699,.207,stone)
    front.box(x,6.15,.075,2.31,.163,.216,coping)
    front.box(k*2.69,6.55,.011,.436,1.57,.482,red)
    front.box(k*2.69,7.37,.01,.63,.154,.651,coping)
    revolve(front,edge,[[7.4,.11],[7.53,.195],[7.64,.211],[7.8,.127],[8.11,.012]],{x:k*2.69,steps:10})
  }
  for(const i of [-1,0,1]){
    const x=i*1.61,w=i?1.04:1.41
    // The deep transom bears on the brick jambs between two lights.
    front.opening({id:'landing-'+i,kind:'fixed',x,y:3.27,width:w,height:1.54,lights:i?2:3,rows:2})
    front.opening({id:'stair-light-'+i,kind:i?'fixed':'fan',x,y:i?4.95:5.23,width:w,height:i?1.54:2.1,lights:i?2:3,rows:2})
    front.box(x,2.41,.108,w+.24,.155,.313,stone)
    front.box(x,4.11,.038,w+.087,.091,.15,cream)
    if(!i){
      section(archPath(0,5.61,.825,.884,false),[[0,0],[0,.13],[.108,.183],[.21,.106],[.22,0]],(...p)=>draw(buff,...p))
    }else{
      section(archPath(x,5.77,.66,.24,false),[[0,0],[0,.09],[.11,.121],[.137,0]],(...p)=>draw(buff,...p))
    }
  }
  front.box(0,7.57,.061,.118,1.094,.139,stone)
  front.box(0,7.81,.061,.591,.117,.139,stone)
  front.box(0,1.71,.069,1.91,.79,.193,stone)
  inscription(front,{text:'1904',x:0,y:1.59,z:.174,height:.21,colour:'#755b49'})
  front.course({y:.39,height:.87,depth:.161,material:material('brick','#7a382a')})
}

function rail(a,z,A,Z){
  const f=run(a,z,A,Z),n=Math.round(f.w/2.18),p=f.w/n
  const bars=retain(f,'playground')
  f.block(0,0,f.w,.23,false)
  f.box(0,.08,0,f.w,.4,.24,stone)
  for(const y of [.39,1.57])bars.box(0,y,0,f.w,.057,.072,iron)
  for(let j=0;j<=n;j++){
    const x=j*p-f.w/2
    bars.cyl(x,.87,0,.052,.069,1.84,iron,7)
    bars.ball(x,1.85,0,.084,.13,.084,iron)
    if(j===n)continue
    for(let i=1;i<12;i++)bars.box(x+i*p/12,.995,0,.028,1.474,.028,iron)
    for(const k of sides)for(let i=1;i<=5;i++){
      const point=t=>[x+p/2+k*.72*Math.sin(t*pi/2),1.28-.53*Math.cos(t*pi/2),.022]
      bars.beam(...point((i-1)/5),...point(i/5),.04,iron)
    }
  }
}

export function school(){
  const f=run(-231,433,-257,438.47),depth=17.28
  const porch=face(f,0,3.21)
  porch.w=11.14
  entrance(porch)
  const span=11.6
  const core=face(f,0,-1.14)
  core.w=span
  const {rear}=streetRange({...schoolSpec,id:'st-thomas/school-hall',eaves:5.92,
    depth:depth-1.14,roof:{rise:3.26,cover:tile}},core)
  for(let i=-1;i<=1;i++)rear.opening({id:'high-'+i,x:i*3.45,y:3.28,width:2.46,height:3.81,kind:'segmental',rise:.45,lights:4,rows:6})
  for(const k of sides){
    const wing=face(f,k*(f.w+span)/4,0)
    wing.w=(f.w-span)/2
    const {front,rear,ends}=streetRange({...schoolSpec,id:'st-thomas/classrooms-'+(k<0?'east':'west'),
      eaves:5.38,depth,wall:material('render','#c3af98'),roof:{rise:2.71,cover:tile},
      gableEnds:[k]},wing)
    for(const g of [front,rear]){
      for(const i of sides)g.opening({id:'class-'+i,x:i*wing.w/4,y:2.86,width:wing.w/2-.49,
        height:3.58,kind:'segmental',rise:.53,lights:4,rows:5})
      g.box(0,.211,.025,g.w,1.38,.13,red)
    }
    for(let i=-2;i<=2;i++)ends[k].opening({id:'side-'+i,x:i*3.32,y:2.91,width:2.31,height:3.29,kind:'fixed',lights:4,rows:5})
    stack(wing,k*2.39,7.82,-8.62,2,brick)
  }
  const south=face(f,0,-25.54,pi)
  south.w=23.48
  const back=streetRange({...schoolSpec,id:'st-thomas/infants',depth:7.28,eaves:4.56,
    roof:{rise:2.38,cover:tile}},south)
  for(let j=-3;j<=3;j++){
    if(j===2)back.front.door({id:'yard',x:6.4,width:1.53,height:2.5,paired:true})
    else back.front.opening({id:'yard-'+j,x:j*3.2,y:2.57,width:2.38,height:2.98,kind:'segmental',lights:4,rows:4})
  }
  rail(-262,433.05,-255.2,431.63)
  rail(-252.3,431,-236.65,427.77)
  rail(-233.45,427.1,-226.7,425.7)
  rail(-226.7,425.7,-219.86,459.9)
}
