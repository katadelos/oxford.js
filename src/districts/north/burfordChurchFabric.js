import {Color} from 'three'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {facingDepth as skin} from '../../core/facade.js'
import {face,pi,sides,lead,groundLevel} from '../../architecture/range.js'
import {mouldings} from '../../architecture/nearby.js'
import {section,archPath} from '../../architecture/profiles.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'

export const ash=material('weatheredAshlar','#baa98b'),wall=material('rubble','#b6a587')
export const dress='#d2c1a2',edge='#9d8d74',grey='#a99c85',glaze='#354048'
export const pale=new Color(dress),bed=new Color(edge)

// One crossing datum. The nave, shortened N transept, chapels and
// vestry bear on the same plinth but have independent roof sections.
export function range(p,name,x1,x2,z1,z2,h,{stone=wall,base=-1.42,outline}={}){
  const width=x2-x1,depth=z2-z1
  const f=face(p,(x1+x2)/2,z2)
  const model=building(f,{id:'burford/church/'+name,width,depth,eaves:h,base,wall:stone,outline:outline?.map(([x,z])=>p.survey(x,z)),
    period:'1913',source:'SP2512, History of Burford ground plan, Gretton pl VI, NHLE 1053287'})
  if(outline)p.footprintPolygon(outline)
  f.block(0,-depth/2,width,depth,!outline)
  f.box(0,(h+base)/2,-depth/2,width-2*skin,h-base,depth-2*skin,stone)
  const south=model.elevation('south',f,{skin:true})
  const north=model.elevation('north',face(f,0,-depth,pi),{skin:true})
  const east=model.elevation('east',face(f,width/2,-depth/2,pi/2),{skin:true,width:depth})
  const west=model.elevation('west',face(f,-width/2,-depth/2,-pi/2),{skin:true,width:depth})
  return {south,north,east,west,h,model,width,depth,stone}
}

// Low lead rolls behind the plain wall head, heavier tabling at a gable.
export function roof(r,rise,across=false,colour=lead,cutFront=false){
  const {south,h,width,depth}=r
  const g=face(south,0,-depth/2,across?pi/2:0)
  const w=across?depth:width,d=across?width:depth
  for(const k of sides){
    g.box(0,h+rise/2,k*d/4,w,.122,Math.hypot(rise,d/2)+.016,colour,0,0,k*Math.atan2(2*rise,d))
    if(!cutFront||k>0)g.gable(k*(w/2-.127),h,0,.254,rise,d,r.stone)
  }
  g.box(0,h+rise,0,w,.123,.146,colour)
}

export function sill(f,y=.92,mitres=[0,0]){
  f.moulding({y,mitres,profile:[[-.03,-.143],[.099,-.143],[.132,-.064],[.194,-.036],
    [.194,.037],[.091,.099],[-.03,.099]],colour:dress})
}

export function parapet(f,y,h=.97){
  f.box(0,y+h/2,-.147,f.w,h,.294,ash)
  f.box(0,y,-.085,f.w,.127,.458,edge)
  f.box(0,y+h,-.134,f.w,.158,.428,dress)
}

export function tabling(f,y,rise,w=f.w){
  const draw=mouldings(f,900)
  section([[-w/2,y],[0,y+rise],[w/2,y]],
    [[-.056,-.31],[.135,-.31],[.159,-.023],[.078,.092],[-.048,.092],[-.056,-.31]],
    (...q)=>draw(pale,...q))
}

export function buttresses(order,f,axes,h,d=.92){
  order.buttresses(f,{axes,base:-1.16,stages:[
    {top:1.21,width:.82,depth:d},{top:h*.61,width:.688,depth:d*.91,weather:.315},
    {top:h-.41,width:.58,depth:d*.6,weather:.326},{top:h,width:.505,depth:.244}
  ]})
}

export function light(order,f,id,x,sill,width,height,rise,design,extra={}){
  order.window(f,{id,x,sill,width,height,rise,design,glass:glaze,depth:.143,pitch:.246,...extra})
  order.label(f,{x,spring:sill+height-rise,width:width+.17,rise:rise+.085})
  f.box(x,sill-.076,.03,width+.27,.134,.296,dress,0,0,.165)
}

// The stone infills on the old Gild chapel and tower remain behind the
// arch, even in raking sunlight. No glass or oak over sealed entrances.
export function recess(f,id,x,sill,w,h,rise,{pointed=true,colour=grey,z=-.125}={}){
  const spring=sill+h-rise,r=w/2,head=archPath(x,spring,r,rise,pointed)
  const mouth=[[x-r,sill],...head,[x+r,sill]]
  f.aperture({x,base:sill,top:sill+h,width:w,part:id})
  f.part(id,{kind:'reveal',x,y:sill+h/2,width:w,height:h,projection:.08})
  const draw=mouldings(f,825),trace=stoneTrace(draw)
  for(const k of sides){
    trace.plane(bed,0,[...head.filter(([u])=>k*(u-x)>=0),[x+k*r,sill+h]])
  }
  section(mouth,[[0,z],[0,.019],[.058,.082],[.118,.082],[.152,-.009]],(...q)=>draw(pale,...q))
  draw(bed,[x-r,sill,0],[x+r,sill,0],[x+r,sill,z],[x-r,sill,z])
  trace.plane(new Color(colour),z,mouth)
  return head
}

export function step(f,x,w){
  const y=Math.max(...[-.5,0,.5].map(t=>groundLevel(f,x+t*w,.16)))+.078
  f.box(x,y-.324,.16,w,.356,.424,grey)
  f.box(x,y-.073,.17,w+.103,.146,.528,dress)
  return y
}
