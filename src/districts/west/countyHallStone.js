// Plowman's Norman orders, New Road. H.W. Taunt, POX0091396 (1885)
// and OCC's c.1910 postcard agree on the cross loops, corbel tables,
// half-round sashes and the bulbous turrets over the two porch returns.
// Surviving mouldings checked against the 2024 New Road oblique. Bar
// widths, tooling, the joinery colour and individual stones are inferred.
import {retain} from '../../core/placement.js'
import {Color,Vector3} from 'three'
import {wallInfill} from '../../architecture/gable.js'
import {solidLoft} from '../../architecture/geometry/solids.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {mouldings,repeatRelief} from '../../architecture/nearby.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {samples,sweep,revolve} from '../../architecture/geometry/surfaces.js'
import {archPath} from '../../architecture/profiles.js'
import {glassFaces} from '../../architecture/masonry/deepOpening.js'
import {inscription} from '../../architecture/ornament/sculpture.js'

export const wall=material('rubble','#bea989'),dress=material('ashlar','#d5c3a3')
export const coping=material('weatheredAshlar','#b19f83'),iron='#373532'
export const baseStone=material('ashlar','#a59173')
const bath=new Color(dress.tint),warm=new Color('#c6ae8a'),shadow=new Color('#74634e')
const joinery=new Color('#c4b99e'),pane=new Color('#354145'),voidTint=new Color('#342e27')
const round=(r,y,n=14)=>archPath(0,y,r,r,false,n)
const arch=(f,y,r,points,c=bath)=>sweep(f,c,round(r,y).map(([x,h])=>[x,h,0]),points,
  {up:[0,0,1],closed:true,caps:true})

// Keep the ashlar courses on non-rectangular stonework.
export function masonry(f,faces,stone=wall){
  const {vertices,pose}=wallInfill(f,stone),v=new Vector3()
  for(const {row} of faces)for(let j=2;j<row.length;j++)
    for(const p of [row[0],row[j-1],row[j]])v.copy(p).applyMatrix4(pose).toArray(vertices,vertices.length)
}

export function drum(f,base,top,r,R){
  masonry(f,solidLoft([[base,r],[top,R]].map(([y,w])=>
    samples(24,t=>[w*Math.sin(t*2*pi),y,w*Math.cos(t*2*pi)],true))))
}

// Four round drillings joined by two narrow channels. Cut the complete
// silhouette in a dress stone and stop at the blind back of the recess.
export function loop(f,x,y,z,scale=1){
  const a=face(f,x,z),trace=stoneTrace(mouldings(a,640))
  const l=.6*scale,w=.29*scale,b=.038*scale
  const path=[]
  for(const [dx,dy,r] of [[0,1,l],[1,0,w],[0,-1,l],[-1,0,w]]){
    path.push([b*(dx-dy),y+b*(dx+dy)])
    for(const [u,v] of samples(10,t=>{
      const theta=(t-.5)*1.67*pi
      return [Math.sin(theta)*b*2.3,Math.cos(theta)*b*2.3]
    }))path.push([dx*(r+v)+dy*u,y+dy*(r+v)-dx*u])
  }
  const panel=[[-.43,-.8],[.43,-.8],[.43,.8],[-.43,.8]].map(([u,v])=>[u*scale,y+v*scale])
  trace.plane(bath,.077,panel,[path])
  trace.bevel(warm,panel,.077,panel,-.095)
  trace.bevel(shadow,path,.077,path,.016)
  trace.plane(voidTint,.016,path)
}

function shoulders(f,r,spring){
  const draw=mouldings(f,640),trace=stoneTrace(draw)
  const crown=round(r,spring),mid=(crown.length-1)/2
  trace.plane(warm,0,[...crown.slice(0,mid+1),[-r,spring+r]])
  trace.plane(warm,0,[...crown.slice(mid),[r,spring+r]])
  for(let i=1;i<crown.length;i++){
    const a=crown[i-1],b=crown[i]
    draw(shadow,[...a,0],[...b,0],[...b,-.16],[...a,-.16])
  }
  return crown
}

// The inner bar continues over the upper sash, turning through a small
// semicircle. Only the two inclined spokes reach the outer arch.
function sash(f,r,sill,spring,narrow){
  f=retain(f,'sash-bars')
  const trace=stoneTrace(glassFaces(f,640))
  trace.plane(pane,-.135,[[-r,sill],...round(r,spring),[r,sill]])
  const t=narrow?.034:.046,mid=r*(narrow?.51:.38)
  for(const [u,b] of [[r-t/2,t],[mid,.028]]){
    for(const k of sides)f.box(k*u,(sill+spring)/2,-.087,b,spring-sill,.074,joinery)
  }
  for(const k of sides){
    const a=k*.58,c=.815
    f.beam(a*mid,spring+c*mid,-.087,a*r,spring+c*r,-.087,.029,joinery)
    f.box(k*(mid+r)/2,spring,-.08,r-mid,t,.072,joinery)
  }
  const rows=narrow?3:4
  for(let i=0;i<rows;i++){
    const y=sill+(spring-sill)*i/rows
    f.box(0,y+t/2,-.082,2*r,i*2===rows?.068:t,.078,joinery)
  }
}

export function lights(f,stations,width,sill,spring,narrow=true){
  const r=width/2,height=spring+r-sill,w=narrow?.195:.342,k=w/.342
  function head(g){
    shoulders(g,r,spring)
    const t=narrow?.034:.046
    for(const [u,d] of [[r-t/2,t/2],[r*(narrow?.51:.38),.014]]){
      sweep(g,joinery,round(u,spring,10).map(([x,y])=>[x,y,-.087]),
        [[-d,-.037],[d,-.037],[d,.037],[-d,.037]],{closed:true,up:[0,0,1]})
    }
    arch(g,spring,r,[[0,-.01],[0,.044],[-.072,.058],[-.102,.042],[-.113,.105],
      [-.162,.137],[-.217,.108],[-.226,.065],[-.274,.136],[-.303,.157],
      [-.342,.14],[-.342,-.01]].map(([u,v])=>[u*k,v*k]))
    if(!narrow)for(const d of sides){
      revolve(g,bath,[[spring-.39,.087],[spring-.34,.122],[spring-.31,.105],
        [spring-.17,.147],[spring-.148,.156],[spring-.084,.156]],
        {steps:10,x:d*(r+.165),z:.128,creases:[1,2,4]})
    }
  }
  const placements=[]
  for(const [id,x] of stations)f.opening({id,kind:'fan',x,width,y:sill+height/2,height,lights:3,rows:narrow?3:4},()=>{
    const g=face(f,x,0)
    if(stations.length===1)head(g)
    else placements.push({x})
    sash(g,r,sill,spring,narrow)
    for(const d of sides){
      g.box(d*(r+w/2),(sill+spring)/2,.019,w,spring-sill,.086,dress)
      g.box(d*(r+w*.58),spring-.032,.08,w*1.4,.107,.25,dress)
      if(narrow)continue
      const u=d*(r+.165)
      g.cyl(u,(sill+spring-.18)/2,.128,.087,.096,spring-sill-.18,dress,10)
      const boss=retain(g,'shaft-capitals')
      for(const j of [-1,0,1])boss.ball(u+j*.076,spring-.226,.234-.014*Math.abs(j),.047,.08,.052,warm)
    }
    g.box(0,sill-.096,.031,width+2*w+.12,.19,.39,coping)
  })
  if(placements.length)repeatRelief(f,placements,head)
}

export function door(f,sill){
  const r=1.17,spring=3.34,head=spring+r
  f.aperture({width:2*r,base:sill,top:head})
  f.part('assize-door',{kind:'entrance',x:0,y:(sill+head)/2,width:2*r,height:head-sill,spring,rise:r,sill,paired:true})
  const trace=stoneTrace(mouldings(f,640)),oak=new Color('#8f7962')
  trace.plane(oak,-.123,[[-r,sill],...shoulders(f,r,spring),[r,sill]])
  arch(f,spring,r,[[0,-.15],[0,.01],[-.07,.063],[-.144,.013],[-.16,.119],
    [-.229,.119],[-.265,.063],[-.289,.148],[-.361,.182],[-.418,.138],
    [-.418,.082],[-.509,.214],[-.567,.206],[-.567,-.03]])
  const studs=[]
  for(const k of sides){
    const a=retain(face(f,k*r,0),'portal')
    a.box(.286*k,(spring+sill)/2,.023,.572,spring-sill,.219,dress)
    a.box(.286*k,spring-.04,.095,.736,.146,.4,dress)
    for(const u of [.09,.348]){
      const x=u*k
      a.cyl(x,(spring+sill-.22)/2,.112,.083,.102,spring-sill-.22,dress,10)
      for(const y of [sill+.115,spring-.206])a.cyl(x,y,.112,.141,.123,.16,coping,10)
    }
    const strap=retain(f,'hinges')
    for(let i=0;i<8;i++){
      const x=k*r*i/8,t=spring+Math.sqrt(r*r-x*x)
      if(i||k===1)f.box(x,(sill+t)/2,-.102,i?.012:.029,t-sill,.028,'#513f32')
      const u=x+k*r/16
      for(let y=sill+.4;y<spring+Math.sqrt(r*r-u*u)-.096;y+=.52)studs.push({x:u,y,z:-.123})
    }
    for(const y of [sill+.34,sill+2.81]){
      strap.box(k*.64,y,-.038,1.065,.061,.065,iron)
      for(const d of sides)strap.box(k*.219,y+.047*d,-.03,.188,.059,.064,iron,0,k*d*.51)
      strap.box(k*1.14,y,-.039,.092,.239,.086,iron)
    }
    const handle=retain(face(f,k*.19,-.018),'ring')
    handle.box(0,sill+1.23,-.058,.137,.184,.075,iron,0,.785)
    sweep(handle,new Color(iron),samples(10,t=>[.087*Math.sin(t*2*pi),sill+1.14+.096*Math.cos(t*2*pi),0],true),
      [[-.016,-.016],[.016,-.016],[.016,.016],[-.016,.016]],{loop:true,closed:true,up:[0,0,1]})
  }
  repeatRelief(f,studs,g=>{
    const draw=mouldings(g,90),c=new Color(iron)
    const points=samples(6,t=>[.03*Math.cos(t*2*pi),.03*Math.sin(t*2*pi),0])
    for(let i=1;i<points.length;i++)draw(c,points[i-1],points[i],[0,0,.046])
  })
}

// Read around the hood from the left springer, Oxford Inscriptions,
// Old County Hall. Each character stands normal to its own radius.
export function datedHood(f){
  const r=1.476,y=8.795
  arch(f,y,r,[[0,-.02],[0,.091],[-.045,.147],[-.35,.147],[-.365,.127],[-.365,-.02]])
  for(const k of sides){
    f.box(k*1.657,y-.089,.046,.493,.201,.356,dress)
    f.box(k*1.657,y-.242,.046,.354,.116,.258,coping)
    retain(f,'hood-slots').box(k*1.01,10.45,.01,.056,.385,.039,'#675746')
  }
  const text='COUNTY HALL. A.D. MDCCCXLI.'
  inscription(f,{text,height:.181,advance:.998,colour:'#8c765e',range:90,glyphs:{'.':[[[3,.1],[3,1.2]]]},
    transform:([u,v,z])=>[(r+.069+v)*Math.sin(u/1.661),y+(r+.069+v)*Math.cos(u/1.661),z+.148]})
}

export function battlement(f,w,y,count,depth=.41,h=.47){
  f.box(0,y-.053,-depth/2,w,.139,depth+.079,coping)
  const step=w/(count-.46)
  for(let i=0;i<count;i++){
    const x=(i-(count-1)/2)*step
    f.box(x,y+h/2,-depth/2,step*.54,h,depth,wall)
    f.box(x,y+h-.052,-depth/2,step*.54+.071,.122,depth+.083,coping)
  }
}

export function corbels(f,w,y,count){
  f=retain(f,'corbels')
  for(let i=0;i<count;i++){
    const x=(i-(count-1)/2)*w/count
    for(let j=0;j<3;j++)f.box(x,y-.063-.12*j,-.019-.043*j,.167,.137,.347-.071*j,dress)
  }
}

// A narrow ring of round holes below the parapet, each one straddling
// two stepped corbels. The undercut, seen from the street, is the
// difference between this crown and the solid end posts of the screen.
export function turret(f,x){
  const a=face(f,x,.028),n=16,angle=2*pi/n,rad=1.018,w=2*rad*Math.tan(angle/2)
  drum(a,6.62,11.67,.702,.69)
  f.cyl(x,7.321,.028,.734,.772,.131,coping,24)
  f.box(x,6.461,.134,.962,1.137,.677,dress)
  loop(a,0,9.36,.693,.79)
  const stations=samples(n,t=>({yaw:t*2*pi,x:rad*Math.sin(t*2*pi),z:rad*Math.cos(t*2*pi)}),true)
  repeatRelief(a,stations,g=>{
    const opening=round(.128,11.447,4)
    const shape=[[-w/2,11.38],[-w/2,11.66],[w/2,11.66],[w/2,11.38],
      [.128,11.38],...opening.reverse(),[-.128,11.38]]
    const trace=stoneTrace(mouldings(g,640)),back=shape.map(([u,h])=>[u*.63,h])
    trace.plane(bath,0,shape)
    trace.bevel(warm,shape,0,back,-.38)
  })
  for(const {yaw} of stations){
    const b=retain(face(a,0,0,yaw+angle/2),'corbel')
    for(let j=0;j<3;j++)b.box(0,11.306-.156*j,.835-.062*j,.151,.16,.402-.107*j,dress)
  }
  drum(a,11.65,12.21,1.04,1.04)
  for(const y of [12.139,12.219])a.cyl(0,y,0,1.073,1.093,.095,coping,32)
  for(let i=0;i<12;i++){
    const b=face(a,0,0,i*pi/6)
    b.box(0,12.423,.876,.301,.362,.316,dress)
    b.box(0,12.617,.876,.357,.095,.381,coping)
  }
}
