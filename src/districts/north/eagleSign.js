import * as T from 'three'
import {emblem} from './eaglePaint.js'
import {retain} from '../../core/placement.js'
import {sides} from '../../architecture/range.js'

export function paintedBoard(front,x){
  const f=retain(front,'st-giles/49/board')
  const w=1.52,h=2.67,y=2.54+h/2
  front.part('board',{kind:'sign',x,y,z:.104,width:w,height:h,depth:.13})
  function painted(x,y,z,w,h,notices){
    const panel=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial())
    panel.position.set(x,y,z)
    panel.userData.sign=true
    emblem(panel,notices)
    f.add(panel)
  }
  painted(x,y,.108,w-.07,h-.068,false)
  f.box(x,y,.052,w,h,.105,'#392b20')
  for(const k of sides){
    f.box(x+k*(w/2-.021),y,.112,.042,h,.038,'#614b32')
    f.box(x,y+k*(h/2-.023),.114,w-.084,.046,.042,'#614b32')
    for(const j of sides)f.ball(x+k*(w/2-.021),y+j*(h/2-.095),.13,.012,.012,.008,'#a68c54')
  }
  f.box(x,y+h/2+.015,.077,w+.064,.042,.157,'#544538',0,0,.1)
  const u=front.w/2-.414
  f.box(u,1.194,.043,.676,2.352,.086,'#968369')
  painted(u,1.338,.09,.603,1.995,true)
}
