import {retain} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {masonryAssembly} from '../../architecture/geometry/assembly.js'
import {prism} from '../../architecture/geometry/solids.js'
import {roofPlanes,roofField} from '../../architecture/roofs/roofPlanes.js'
import {gableFace} from '../../architecture/gable.js'
import {run,face,stack,sides,brick,slate,iron,gradedSill} from '../../architecture/range.js'
import {facade} from '../../core/facade.js'

// OS 25-inch city plate (east edge of the market). Each party has a
// single end in the yard, even across the abrupt turn between 2 and 3.
// The outbuildings and the open Mitre entry belong to marketEast.
// Plate hatch runs together at the rear. Depth of the street range
// within each house and the exposed yard windows are reconstructed.
const stations=[
  [[458,260],[449.98,260.77]],
  [[457.98,254.23],[449.23,255.04]],
  [[456.71,246.7],[447.69,248.11]],
  [[455.53,241.82],[446.77,243.43]],
  [[454.96,237.36],[445.85,238.79]],
  [[453.36,230],[444.77,231.88]]
]
const white='#ede1c7',lime=material('paint',white)
function gable(f,rise,eaves,wall){
  const plane=face(f,0,0)
  gableFace(plane,{width:f.w,base:eaves,eaves,rise,wall})
  for(const k of sides){
    plane.beam(k*f.w/2,eaves+.049,.049,0,eaves+rise+.086,.049,.132,white)
    plane.beam(k*f.w/2,eaves-.096,.053,0,eaves+rise-.054,.053,.068,'#baab91')
  }
  return f.elevation('gable-0',plane,{width:f.w,base:eaves,top:eaves+rise})
}

// Both rakes reach their own midpoint. Join them with a single ridge,
// accommodating the difference in the lengths of the two party walls.
function roof(f,rear,plan,no,eaves,rise,wall){
  const transverse=no>2&&no<6
  const p=plan.map(([x,z])=>[x,eaves+.047,z])
  const [a,b,c,d]=transverse?p:[p[1],p[2],p[3],p[0]]
  const apex=([x,,z],[u,,v])=>[(x+u)/2,eaves+rise+.047,(z+v)/2]
  const u=apex(a,b),v=apex(c,d)
  roofPlanes(f,{faces:[...roofField([a,u,v,d]),...roofField([u,b,c,v])],
    colour:no===3?'#80503c':slate,thickness:.097})
  f.beam(...u,...v,.113,no===3?'#995a43':'#696765')
  if(transverse){
    const attic=gable(f,rise,eaves,wall)
    const yard=gable(rear,rise,eaves,wall)
    attic.opening({id:'light',kind:no===4?'fan':'sash',x:0,y:eaves+(no===3?1.12:.825),
      width:no===3?1.85:no===4?.77:1.22,height:no===3?1.26:.946,
      lights:no===3?3:2,rows:2,trim:lime})
    yard.opening({id:'loft',kind:'sash',x:0,y:eaves+.79,width:.87,height:.973,lights:2,rows:2})
    const t=.617,x=(1-t)*a[0]+t*d[0]+.619,z=t*d[2]
    stack(f,x,eaves+1.113,z,2,brick)
  }else{
    for(const [p,q] of [[a,b],[c,d]]){
      const x=q[0]-p[0],z=q[2]-p[2],length=Math.hypot(x,z)
      f.gable((p[0]+q[0])/2,eaves,(p[2]+q[2])/2,.181,rise,length,wall,Math.atan2(x,z))
    }
    stack(f,v[0]+.611,eaves+rise-.23,v[2],2,brick)
  }
}

function rearFace(f,no,eaves){
  const w=f.w,count=no===3||no===6?3:2
  for(let j=0;j<count;j++){
    const x=w*((j+.5)/count-.5)
    // Low sheds return against 2, 4 and 6. Leave the buried openings out.
    if(no===3||no===5){
      if(!j)f.door({id:'entry',x,width:.923,height:2.041,kind:'boarded',
        sill:gradedSill(f,x,.923),paint:'#554033'})
      else f.opening({id:'kitchen-'+j,kind:'casement',x,y:1.673,width:1.037,height:1.321,lights:2,rows:3})
    }
    for(const [i,y] of [4.685,eaves-1.513].entries()){
      if((no===2&&!i)||(no===4&&!i&&j===0))continue
      f.opening({id:'light-'+j+'-'+(i+1),kind:'sash',x,y,width:1.014,height:1.436,lights:2,rows:4})
    }
  }
  f.box(0,eaves-.122,.082,w,.148,.204,iron)
  f.cyl(.5*w-.161,(eaves-.2)/2,.102,.049,.049,eaves,iron,8)
  const pipe=retain(f,'yard-downpipe')
  for(const y of [1.417,4.218,7.133])pipe.box(.5*w-.161,y,.071,.151,.076,.197,iron)
}

// POX0070116, south towards All Saints (1900–10), shows the change
// of line and projecting cases. Keep the public flags clear at the
// neck. The depth from the upper wall to the door is an estimate.
export function turlPlot(no,eaves,rise,tint,recess,source){
  const [a,d]=stations[no-2],[b,c]=stations[no-1]
  const outline=[a,b,c,d],s=run(...a,...b),w=s.w
  const [x,z]=s.survey(0,0),co=Math.cos(s.yaw),si=Math.sin(s.yaw)
  const local=([u,v])=>[(u-x)*co-(v-z)*si,(u-x)*si+(v-z)*co]
  const plan=outline.map(local),[,,C,D]=plan
  const wall=material('render',tint),depth=-(C[1]+D[1])/2
  const id=['turl-street/2','turl-street/3','turl-street/4','turl-street/5','turl-street/6'][no-2]
  const model=building(s,{id,width:w,depth,eaves,wall,outline,period:1907,
    roof:{kind:no>2&&no<6?'cross-gabled':'pitched',rise,cover:no===3?'#80503c':slate},
    source:'OS city plate. POX0070116. '+source,
    inferred:'Party ends, shop recesses, yard openings and finishes. Unidentified tenants unsigned.'})
  const dx=D[0]-C[0],dz=D[1]-C[1],width=Math.hypot(dx,dz)
  const back=face(s,(C[0]+D[0])/2,(C[1]+D[1])/2,Math.atan2(-dz,dx))
  const behind=([x,z])=>[x+.16*dz/width,z-.16*dx/width]
  const core=[[-w/2,-recess-.16],[w/2,-recess-.16],behind(C),behind(D)]
  masonryAssembly(s).add(id,s,prism(core,-1,eaves),wall).finish()
  s.footprintPolygon(plan)
  back.obstacle(0,-.13,width,.26)
  for(const [p,q] of [[plan[1],C],[D,plan[0]]]){
    const dx=q[0]-p[0],dz=q[1]-p[1]
    s.obstacle((p[0]+q[0])/2,(p[1]+q[1])/2,Math.hypot(dx,dz),.174,Math.atan2(-dz,dx))
  }
  s.cut=facade(s,w,eaves,-1,wall,recess+.16)
  const f=model.elevation('front',s,{base:-1})
  const rear=model.elevation(no===2||no===6?'rear':'yard',back,{width,base:-1,skin:true})
  f.aperture({width:w-.118,base:-1,top:3.729,part:'case'})
  f.cases=model.elevation('front-case',face(s,0,-recess),{width:w-.118,base:-1,top:3.729,skin:true})
  roof(f,rear,plan,no,eaves,rise,wall)
  rearFace(rear,no,eaves)
  f.box(0,eaves-.065,.074,w,.154,.359,white)
  const pipe=w/2-.126
  f.cyl(pipe,(eaves+3.703)/2,.111,.049,.049,eaves-3.703,iron,8)
  const straps=retain(f,'street-downpipe')
  for(const y of [3.766,6.57,eaves-.248])straps.box(pipe,y,.081,.146,.067,.201,iron)
  f.box(pipe,eaves-.219,.125,.211,.205,.227,iron)
  return f
}
