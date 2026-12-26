import {historicDoor} from '../../architecture/craft/historicDoor.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {gableFace} from '../../architecture/gable.js'
import {facingDepth} from '../../core/facade.js'
import {arch,face,pi,pitch,run,sides,trim,lead} from '../../architecture/range.js'

const rubble=material('rubble','#b8a789'),bath=material('ashlar',trim),tile='#87493b'
function light(f,id,x,y,width,height,lights,rise,bars=1){
  f.opening({id,kind:'segmental',x,y,width,height,lights,rise,bars,rows:Math.ceil(height/.34),trim:bath})
}

// The stair is on the Jeune Street corner only. Narrow round heads follow
// the facets right round the lantern. The cap flares below the finial.
function lantern(model,p){
  const t=face(p,6.69,-1.38),r=1.99,a=r*Math.cos(pi/8),width=2*r*Math.sin(pi/8)
  t.cyl(0,6.62,0,r-.18,r-.18,15.24,rubble,8,0,0,pi/8)
  t.block(0,0,2*a,2*a,false)
  for(let i=0;i<8;i++){
    const side=face(face(t,0,0,i*pi/4),0,a)
    const f=model.elevation('tower-'+i,side,{width,base:-1,top:14.24,skin:true})
    light(f,'stair-head',0,10.98,.91,4.64,1,.45)
    if(i===0||i===1)light(f,'landing',0,5.68,1.27,2.83,2,.51)
    if(i===2)light(f,'stair',0,3.21,.65,2.32,1,.32,0)
    if(i<4||i===7){
      f.box(0,8.19,.09,width,.19,.32,bath)
      f.box(0,14.86,.02,width,.56,.24,bath)
      f.box(0,15.14,.02,width,.095,.33,bath)
      f.ball(width/2,15.2,.01,.13,.18,.13,trim)
    }
  }
  for(const [y,R,h] of [[.52,2.08,.24],[8.46,2.04,.19],[14.26,2.12,.26],[14.49,2.25,.2]])
    t.cyl(0,y,0,R,R,h,trim,8,0,0,pi/8)
  for(const [y,Y,R,r] of [[14.52,15.24,1.92,1.16],[15.24,16.24,1.16,.53],[16.24,18.22,.53,.065]])
    t.cyl(0,(y+Y)/2,0,r,R,Y-y,lead,8,0,0,pi/8)
  t.ball(0,18.27,0,.16,.18,.16,trim)
}

// POX0111417 (1905), looking towards The Plain. Use the built hall,
// not the spire and turret arrangement in Salter's drawing POX0591011.
// The earlier 25-inch plan predates Jeune St. Earth 1588,651 fixes the
// skew and EA gives the roof envelope. Return spacing and west face inferred.
export function wesleyHall(){
  const from=[1576.25,665.52],to=[1591.55,663.62],p=run(...from,...to)
  const width=p.w,depth=21,eaves=9.53,rise=5.37,base=-1.42
  const model=building(p,{id:'cowley-road/wesley-hall',from,to,width,depth,eaves,wall:rubble,
    roof:{rise,cover:tile},period:'1905',source:'Picture Oxon POX0111417, OCL 3054',
    inferred:'West and rear elevations, lantern section and stone colours'})
  p.box(0,(base+eaves)/2,-(depth+facingDepth)/2,width-2*facingDepth,eaves-base,depth-facingDepth,rubble)
  p.block(0,-depth/2,width,depth)
  pitch(face(p,0,-depth/2,pi/2),0,eaves,0,depth,width,rise,tile,rubble,[1])
  gableFace(p,{width,base,eaves,rise,wall:rubble})
  const f=model.elevation('front',p,{base,top:eaves+rise})
  light(f,'gallery',0,7.71,8.26,5.33,6,1.43)
  light(f,'apex',0,12.22,1.08,1.52,1,.52,0)
  historicDoor(f,{id:'porch',width:3.06,height:4.07,head:'round',paired:true,paint:'#382723',trim})
  arch(f,0,2.66,1.81,1.81,.31,.16,trim)
  for(const k of sides){
    f.beam(k*width/2,eaves,.09,0,eaves+rise,.09,.23,trim)
    f.beam(k*2.12,3.52,.55,0,5.11,.55,.24,trim)
    f.box(k*1.73,1.3,.16,.37,2.7,.55,bath)
    light(f,'lobby-'+k,3.89*k,2.22,2.06,2.06,2,.71,0)
    f.box(k*2.77,2.01,.7,.77,5.1,1.53,rubble)
    f.box(k*2.77,4.51,.74,.91,.21,1.65,bath)
    f.beam(k*2.77,4.57,1.22,k*2.77,7.91,.29,.57,trim)
    f.box(k*2.77,8.68,.15,.42,1.88,.49,bath)
    const side=model.elevation(k<0?'west':'jeune',face(p,k*width/2,-depth/2,k*pi/2),
      {width:depth,base,skin:true})
    for(let i=0;i<5;i++){
      const x=k*(5.28-i*3.46)
      light(side,'upper-'+i,x,6.78,2.24,4.53,2,1.02)
      light(side,'lower-'+i,x,2.16,1.97,2.22,2,.83,0)
      const u=x-1.73*k
      side.box(u,2.12,.45,.46,5.6,1.02,rubble)
      side.beam(u,4.83,.73,u,7.09,.13,.43,trim)
      side.box(u,8.22,.09,.42,2.56,.45,bath)
      side.ball(u,9.56,.12,.22,.25,.22,trim)
      if(i<2){
        pitch(face(side,x,-1.24,pi/2),0,eaves,0,2.94,3.2,1.84,tile,rubble)
        for(const j of sides)side.beam(x+j*1.6,eaves,.26,x,eaves+1.84,.26,.16,trim)
      }
    }
  }
  f.box(0,14.94,0,.13,.91,.14,trim)
  f.box(0,15.14,0,.51,.13,.14,trim)
  lantern(model,p)
}
