import {Color} from 'three'
import {run,face,pi,sides,gradedSill,stack,iron,slate,cream,stone,wall} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {projection,cantedPlan} from '../../architecture/masonry/facetedBay.js'
import {mouldings} from '../../architecture/nearby.js'
import {retain} from '../../core/placement.js'

const red=material('brick','#994d37'),dress=material('ashlar','#d6c49f')
const eaves=6.24,depth=7.66

// POX0105867 from the weir. Hipped slates continue into the main pitch.
// The brick apron between the storeys follows the splay, but the jambs
// and both narrow sills turn the corner in stone.
function windowBay(f,model,id,x){
  const g=face(f,x,0),plan=cantedPlan({width:3.26,frontWidth:1.97,projection:1.06})
  const bay=projection(g,plan)
  g.footprintPolygon(plan)
  g.obstacle(0,.53,2.62,1.06)
  for(const [base,top,finish,name] of [[-.62,.87,red,'base'],[.87,3.11,dress,'parlour'],
    [3.11,4.01,red,'apron'],[4.01,6.09,dress,'chamber']]){
    const part=id+'-'+name
    const {leaves}=bay.storey(model,{id:part,base,top,wall:finish})
    if(finish===red)continue
    for(const [i,leaf] of leaves.entries()){
      const upper=name==='chamber'
      for(const u of i===1?[-.414,.414]:[0]){
        leaf.opening({id:u<0?'left':u>0?'right':'return',kind:'sash',
          x:u,y:upper?4.99:1.89,width:i===1?.69:.716,height:upper?1.6:1.76,
          lights:1,rows:2,sill:false})
      }
    }
  }
  for(const y of [.87,3.11,4.01])bay.weather({y,out:.069,rise:.04,thickness:.087,colour:dress})
  bay.roof({y:6.21,bed:6.09,out:.19,ridge:[[0,7.54,-1.64]],colour:slate,
    lining:iron,hip:{width:.072,material:slate}})
  for(const p of bay.facets){
    const n=Math.round(p.width/.38)
    for(let i=0;i<n;i++)p.plane.box(((i+.5)/n-.5)*p.width,6.023,.064,.087,.146,.216,iron)
  }
}

// The door stands at the back of a brick recess. Turn the outer stone
// arch into the soffit, leaving the fanlight on the inner door plane.
function entrance(f,id,x){
  const sill=gradedSill(f,x,1.27,.165),spring=sill+2.03,r=.605
  f.door({id,x,width:2*r,sill,height:2.03,fanHeight:r,fanlight:'round',z:-.72,paint:'#30463c',trim:cream})
  const arc=mouldings(f,800),faceColour=new Color(dress.tint),inner=new Color('#805341')
  const point=(i,z)=>[x-r*Math.cos(i*pi/16),spring+r*Math.sin(i*pi/16),z]
  for(let i=0;i<16;i++){
    const a=point(i,.054),b=point(i+1,.054)
    arc(faceColour,a,b,[b[0],spring+.777,.054],[a[0],spring+.777,.054])
    arc(inner,a,b,point(i+1,-.604),point(i,-.604))
  }
  for(const k of sides){
    f.box(x+k*(r+.103),spring+.382,-.05,.206,.79,.21,dress)
    f.box(x+k*(r+.079),spring-.018,-.048,.326,.172,.28,dress)
    f.box(x+k*.503,4.98,.023,.162,.135,.092,dress)
  }
  f.opening({id:id+'-landing',kind:'sash',x,y:4.99,width:.691,height:1.049,lights:2,rows:3})
  f.box(x,5.575,.057,.943,.149,.192,dress)
  f.box(x,5.687,.062,1.046,.075,.223,dress)
  f.box(x,sill-.186,-.17,1.286,.371,1.14,stone)
  f.box(x,sill-.204,1.305,1.255,.187,1.85,'#957a60')
}

// The two paths meet at a double gate. Keep the centre post off both
// door axes. The rolled rail returns on the wall beside each passage.
function rail(f,width){
  const count=Math.round(width/.147)
  f.box(0,.122,0,width,.809,.224,red)
  f.box(0,.537,0,width,.083,.256,'#86412e')
  f.obstacle(0,0,width,.224)
  for(const y of [.646,1.184])f.box(0,y,0,width,.048,.055,iron)
  const draw=mouldings(f,90),tone=new Color(iron),bars=retain(f,'garden-rail')
  for(let i=0;i<=count;i++){
    const x=width*(i/count-.5)
    bars.box(x,.894,0,.029,.644,.035,iron)
    if(i%3===0&&i<count){
      const r=width/count/2
      const p=(j,t)=>[x+r-t*Math.cos(pi*j/8),1.197+t*Math.sin(pi*j/8),0]
      for(let j=0;j<8;j++)draw(tone,p(j,r),p(j+1,r),p(j+1,r+.021),p(j,r+.021))
    }
  }
}

function rearWing(f,i,x,w){
  const k=i===1?1:-1,length=i===2?5.87:5.01
  const g=face(f,x+k*(w/2-3.15),-depth-length/2,-k*pi/2)
  g.w=length
  const {front,ends}=streetRange({
    id:'osney/north/wing-'+(i+2),period:1914,storeys:2,depth:3.15,eaves:5.1,wall:red,
    source:'OS 25-inch Osney inset. POX0105867, Apr 1967, left return.',
    inferred:'Wing widths and rear openings.',gableEnds:[-k],roof:{type:'pitched',cover:slate,rise:1.14}
  },g)
  front.door({id:'yard',x:k*(length/2-1.21),width:.898,height:1.99,sill:.14,kind:'boarded'})
  for(const y of [1.53,4.11]){
    front.opening({id:y<3?'wash':'stair',kind:'sash',x:-k*1.15,y,width:.91,height:1.249,lights:2,rows:2})
    ends[-k].opening({id:y<3?'kitchen':'bedroom',kind:'sash',x:0,y,width:1.13,height:1.32,lights:2,rows:2})
  }
  front.box(0,5.02,.132,length,.14,.16,iron)
  front.cyl(-k*(length/2-.19),2.519,.145,.046,.046,5.05,iron,7)
  g.box(0,.007,.97,length+.15,.096,1.952,'#938675')
}

// Nos 2–4, erected 1898 on the former Manor House garden. The fourth
// house seen in 2026 closes the west gap and is outside the period.
export function osneyNorthTerraces(){
  const f=run(-735.58,302.58,-751.64,304)
  const {model,front,rear}=streetRange({
    id:'osney/north/2-4',period:1914,storeys:2,wall:red,depth,eaves,frontDepth:.875,
    source:'OS 25-inch Osney inset. OCC Osney Town appraisal p.12. POX0105866–67, Apr 1967. Street View May 2026 at -737.78,295.13 and -748.46,295.81.',
    inferred:'Door recess depth, unpainted stone tones, rail profiles, back additions and joinery.',
    roof:{type:'pitched',cover:slate,rise:3.13}
  },f)
  const w=f.w/3
  front.box(-w/2,2.572,-.036,.19,.787,.185,dress)
  front.box(0,eaves-.062,.142,f.w,.124,.164,iron)
  rear.box(0,eaves-.062,.142,f.w,.124,.164,iron)
  for(let i=0;i<3;i++){
    const x=(i-1)*w,k=i===1?-1:1,u=x+k*1.799,v=x-k*.859,id='no-'+(i+2)
    windowBay(f,model,id,v)
    entrance(front,id,u)
    const stop=u-k*.717,edge=x-k*w/2
    rail(face(f,(stop+edge)/2,2.19),Math.abs(edge-stop))
    rail(face(f,stop,1.095,pi/2),2.19)
    for(const post of i===1?[stop]:[stop,x+w/2]){
      f.box(post,.576,2.19,.106,1.387,.106,iron)
      f.ball(post,1.288,2.19,.13,.153,.13,iron)
      f.obstacle(post,2.19,.106,.106)
    }
    if(i!==1){
      const drain=x-k*(w/2-.118)
      front.cyl(drain,3.097,.111,.05,.05,6.2,iron,7)
      rear.cyl(-drain,3.097,.111,.05,.05,6.2,iron,7)
    }
    for(const y of [1.69,4.78])rear.opening({id:id+(y<3?'-kitchen':'-back'),kind:'sash',
      x:-u+k*.29,y,width:1.09,height:1.465,lights:2,rows:2})
    rearWing(f,i,x,w)
    const partition=x-w/2
    wall(...f.point(partition,-depth),...f.point(partition,-25.84),1.17,red)
    stack(face(f,partition+(i===0?.412:0),-depth/2,pi/2),0,9.03,0,4,red)
  }
  wall(...f.point(f.w/2,-depth),...f.point(f.w/2,-25.84),1.17,red)
  wall(...f.point(-f.w/2,-25.84),...f.point(f.w/2,-25.84),1.21,red)
}
