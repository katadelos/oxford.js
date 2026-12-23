import {Color} from 'three'
import {mouldings} from '../../architecture/nearby.js'
import {profile,course} from '../../architecture/geometry/moulding.js'
import {section,archPath} from '../../architecture/profiles.js'
import {face,slate} from '../../architecture/range.js'
import {projection} from '../../architecture/stoneRange.js'

const ivory='#ece4d4'
export function lip(f,y,w,c,x=0){
  const shape=profile(-.019,0,.003).projection(.101).ovolo(.039,.041)
    .fillet(.024).cavetto(.058,.049).projection(.046).drip(.027,.011).fillet(.042)
  course(f,new Color(c),[[x-w/2,y,0],[x+w/2,y,0]],shape.points)
}

export function surround(f,x,base,w,head,c,rise=0){
  const r=w/2,quad=mouldings(f),paint=new Color(c)
  const crown=rise?archPath(x,head,r,rise,false,11):[[x-r,head],[x+r,head]]
  section([[x-r,base],...crown,[x+r,base]],
    [[0,-.02],[0,.047],[.024,.065],[.04,.051],[.077,.051],[.098,.084],[.124,.084],[.124,-.02]],
    (...points)=>quad(paint,...points))
}

// Slate cheeks terminate inside the main roof. Leave the sash sill
// above the slope at the back of the box lining.
export function roofLight(model,f,x,eaves,w=1.54,lights=2){
  const g=face(f,x,-.42),base=eaves+.34
  const a=projection(model,'attic-'+x,g,{width:w,base:eaves+.08,top:base+1.39,depth:2.7,wall:slate})
  a.opening({kind:'sash',id:'sash',x:0,y:base+.69,width:w-.29,height:1.14,lights,rows:2,trim:ivory})
  surround(a,0,base+.12,w-.29,base+1.26,ivory)
  g.box(0,base+1.436,-1.27,w+.148,.114,2.83,slate)
}
