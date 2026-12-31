import {Color} from 'three'
import {retain} from '../../core/placement.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {mouldings} from '../../architecture/nearby.js'
import {section} from '../../architecture/profiles.js'
import {face,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {eagleThreshold} from './eagleLevels.js'

const stone=material('ashlar','#cfc5af'),paint=material('paint','#dbd2b9')
const fastener=material('brass','#a37d42')

// Minn, July 1911 (Insall 2.22), 3.32–33. Two separate narrow,
// two-pane-wide casements. The heavy member between them runs back
// through the wall. No applied 1980s architraves.
export function casement(f,id,x,sill,height,rows=6,width=1.14){
  const y=sill+height/2
  f.opening({id,kind:'casement',x,y,width,height,lights:2,columns:2,rows,trim:paint},()=>{
    const p=retain(f,id),half=width/2,w=half-.059
    const cut=mouldings(f),lime=new Color(stone.tint)
    section([[x,sill],[x,sill+height]],[
      [-.059,-.31],[-.059,-.033],[-.039,-.013],[.039,-.013],[.059,-.033],[.059,-.31],[-.059,-.31]
    ],(...v)=>cut(lime,...v))
    p.box(x,sill-.045,-.023,width+.068,.088,.19,stone)
    p.box(x,sill-.012,-.215,width,.035,.208,paint)
    p.box(x,sill-.031,.018,width+.079,.036,.145,stone,0,0,.11)
    for(const k of sides){
      const u=x+k*(half-w/2)
      clearPane(f,u,y,w-.046,height-.052)
      for(const side of sides){
        p.box(u+side*(w/2-.02),y,-.136,.04,height,.069,paint)
        p.box(u,sill+(side===1?height-.024:.024),-.136,w-.08,.048,.069,paint)
      }
      const interval=(height-.083)/rows
      p.box(u,y,-.13,.022,height-.096,.039,paint)
      for(let j=1;j<rows;j++)
        p.box(u,sill+.0415+j*interval,-.13,w-.08,.019,.036,paint)
      const edge=u-k*(w/2-.022)
      p.box(edge,y,-.182,.028,.103,.03,fastener)
      p.beam(edge,y+.016,-.198,edge+k*.071,y+.045,-.215,.014,fastener)
      if(sill<1)for(const side of sides){
        const t=u+side*(w/2-.022)
        p.cyl(t,sill+.521,-.18,.013,.013,.035,fastener,8,0,Math.PI/2)
        p.box(t,sill+.521,-.201,.013,.063,.013,fastener,0,side*.32)
      }
    }
  })
}

// Insall 3.30. The low segmental head of the original six-panel door
// is particularly clear against the whitework in POX0108738.
export function entryDoor(front,x){
  const {width,height:top}=eagleThreshold
  const depth=front.aperture({x,width,top,base:0,part:'entry'})
  front.part('entry',{kind:'entrance',x,y:top/2,z:-.27,width,height:top,
    leaf:'panelled',leafHeight:2.11,sill:0,walkThrough:'left',depth})
  const f=retain(face(front,x,0),'st-giles/49/entrance')
  const wood='#3c3229',bronze='#b98d49'
  for(const k of sides)f.box(k*.516,1.064,-.221,.058,2.13,.206,wood)
  const path=Array.from({length:13},(_,i)=>[(i-6)*.09,2.153-.047*((i-6)/6)**2])
  const quad=mouldings(f),edge=new Color(wood)
  section(path,[[0,-.318],[0,-.12],[.02,-.109],[.022,-.07],[.13,-.07],[.13,-.318],[0,-.318]],
    (...v)=>quad(edge,...v))
  // The knuckle sits on the inner arris of the stop, behind the reveal.
  // The open stiles rest just clear of the rail in G1.
  const leaf=face(f,-.508,-.803,Math.PI/2)
  leaf.box(0,1.061,0,.954,2.098,.041,wood)
  leaf.obstacle(0,0,.954,.065)
  for(const k of [-1,0,1])leaf.box(k*.427,1.061,.004,.099,2.098,.065,'#4d3c2f')
  for(const [y,h] of [[.101,.18],[.93,.158],[1.74,.091],[2.056,.11]])
    leaf.box(0,y,.002,.759,h,.064,'#4d3c2f')
  for(const k of sides)for(const [y,h] of [[.52,.658],[1.35,.68],[1.892,.208]]){
    const u=k*.2135
    leaf.box(u,y,.023,.305,h-.029,.012,'#604937')
    leaf.box(u,y,.031,.261,h-.066,.013,'#49392b')
  }
  for(const y of [.24,1.91])leaf.cyl(-.474,y,.021,.018,.018,.162,'#2d2925',8)
  leaf.box(.397,.947,.045,.067,.168,.018,bronze)
  leaf.ball(.397,.96,.085,.036,.036,.042,bronze)
  leaf.box(0,.929,.042,.218,.063,.016,bronze)
  leaf.box(0,.929,.052,.173,.019,.006,wood)
}

// Pls 3.6–7 and the description on p.30. A cross window lights the
// stairs. Its glass has been replaced. Pane divisions above and below
// the transom are inferred from the front joinery.
export function rearLight(f,id,x,sill,h,w,cross=false){
  const y=sill+h/2,rows=cross?7:4
  f.opening({id,kind:'casement',x,y,width:w,height:h,rows,lights:2},()=>{
    const p=retain(f,id)
    clearPane(f,x,y,w-.071,h-.062)
    for(const k of sides){
      p.box(x+k*(w/2-.031),y,-.129,.062,h,.142,paint)
      p.box(x,y+k*(h/2-.03),-.116,w,.061,.166,paint)
      p.box(x+k*(w/2+.017),y,-.003,.052,h+.093,.055,paint)
      if(cross)p.box(x+k*w*.25,y,-.13,.021,h-.1,.041,paint)
    }
    p.box(x,y,-.127,cross?.076:.043,h-.102,.112,paint)
    for(let j=1;j<rows;j++){
      const heavy=cross&&j===4
      p.box(x,sill+.04+(h-.08)*j/rows,-.139,w-.087,heavy?.093:.023,heavy?.159:.039,paint)
    }
    p.box(x,sill-.039,-.077,w+.136,.078,.285,stone)
    p.box(x,sill+h+.024,.002,w+.106,.057,.067,paint)
  })
}
