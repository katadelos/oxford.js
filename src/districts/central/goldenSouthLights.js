// Minn POX0105591, Taunt POX0103683 and Pantin pl IVa show the
// projecting cases before the studs were exposed. Gill OXGOX19 pls 1–3:
// arched central light, square transomed flank and single return light.
// Hinge positions and bead sections inferred from the opening leaves.
import {face,sides,pi} from '../../architecture/range.js'
import {placed,retain} from '../../core/placement.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {loft,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {profile,runMoulding} from '../../architecture/geometry/moulding.js'

export const plaster=material('render','#e3d9c4'),paint=material('paint','#424537')
const olive=material('paint','#605c43'),iron=material('iron','#383734')
const brass=material('brass','#ba9054'),oak=material('wood','#65432e')
const lead=material('lead','#797779')
const hood=profile(-.025).projection(.074).fillet(.015).astragal(.008).fillet(.024)
  .cymaReversa(.043,.048).fillet(.012).projection(.021).drip(.015,.009).projection(.009)
  .fillet(.035).weather(.061,.012).points
const cill=profile(-.048).projection(.091).drip(.014,.008).projection(.013)
  .fillet(.037).weather(.068,.016).points

function sheet(f,w,h,z){
  clearPane(face(f,0,z+.13),0,0,w,h)
  clearPane(face(f,0,z-.134,pi),0,0,w,h)
}

// Pinned sash bars. The bevel stops at the meeting rail, with a
// separate putty fillet proud of the plate and deeper staff bead inside.
function grid(f,w,h,n,m,colour){
  sheet(f,w,h,0)
  for(let i=0;i<=n;i++){
    const x=w*(i/n-.5)
    f.box(x,0,-.009,.021,h,.038,colour)
    f.box(x,0,-.032,.012,h,.011,colour)
    sweep(f,reliefColour(olive),[[x,-h/2,0],[x,h/2,0]],
      [[-.014,.008],[.014,.008],[.008,.017],[-.008,.017]],{closed:true,up:[0,0,1],range:185})
    for(let j=0;j<=m&&i<n;j++){
      const y=h*(j/m-.5),v=x+w/(2*n),l=w/n
      f.box(v,y,-.009,l-.019,.021,.038,colour)
      f.box(v,y,-.032,l-.012,.012,.011,colour)
      sweep(f,reliefColour(olive),[[v-l/2+.008,y,0],[v+l/2-.008,y,0]],
        [[-.014,.008],[.014,.008],[.008,.017],[-.008,.017]],{closed:true,up:[0,0,1],range:185})
    }
  }
}
export function southSash(f,w,h,count,panes=3,rows=2){
  const p=retain(f,'golden-south-sash'),pitch=(w-.106)/count
  for(let j=0;j<=count;j++){
    const x=pitch*(j-count/2)
    p.box(x,0,-.106,.106,h,.191,paint)
    p.box(x,0,-.008,.115,h,.024,olive)
    for(const k of sides){
      p.box(x+k*.047,0,.005,.011,h,.011,paint)
      p.box(x+k*.052,0,-.094,.024,h,.012,olive)
      p.box(x+k*.049,0,-.178,.042,h,.027,paint)
    }
  }
  for(const k of sides)p.box(0,k*(h/2-.044),-.111,w,.088,.197,paint)
  p.box(0,-h/2+.009,-.11,w+.082,.037,.241,olive)
  runMoulding(p,{path:[[-w/2-.041,-h/2-.024,0],[w/2+.041,-h/2-.024,0]],section:cill,colour:paint})
  for(let i=0;i<count;i++){
    const x=pitch*(i+.5-count/2),span=pitch-.107,rise=h/2-.058
    for(const k of sides){
      const a=placed(p,x,k>0?-.048:-.118,0,k*(h/4-.045))
      for(const j of sides){
        a.box(j*(span/2-.024),0,0,.048,rise,.055,paint)
        a.box(0,j*(rise/2-.03),0,span-.09,.06,.058,paint)
      }
      grid(a,span-.104,rise-.133,panes,rows,paint)
    }
    for(const k of sides){
      p.cyl(x+k*.143,-h/2+.141,-.164,.009,.009,.107,brass,12,pi/2)
      for(const j of sides)p.cyl(x+k*.143+j*.041,-h/2+.141,-.153,.013,.013,.029,brass,12,0,pi/2)
    }
    p.box(x,0,-.149,.096,.026,.042,brass)
    p.cyl(x,.016,-.151,.014,.014,.033,brass,12)
    p.box(x,.024,-.113,.054,.017,.083,brass)
    p.cyl(x,.023,-.077,.023,.023,.016,brass,14)
    p.box(x-.029,.036,-.151,.074,.014,.018,brass)
    p.ball(x-.069,.036,-.151,.012,.013,.013,brass)
    for(const k of sides)p.cyl(x+k*.034,0,-.171,.004,.004,.004,iron,10,0,pi/2)
  }
}

// The opening casement is pivoted on the outer knuckle. The stay
// runs back from the bottom rail to a pin in the fixed cill.
function ironLight(f,x,y,w,h,open=0,bar=true){
  const k=Math.sign(open)||1
  const p=placed(f,x-k*w/2,open?.024:-.024,-open,y)
  const a=face(p,k*w/2,0)
  sheet(a,w-.03,h-.03,0)
  for(const j of sides){
    a.box(j*(w/2-.015),0,0,.03,h,.037,iron)
    a.box(j*(w/2-.032),0,.013,.009,h-.058,.011,olive)
    a.box(0,j*(h/2-.015),0,w-.059,.03,.037,iron)
    a.box(0,j*(h/2-.031),.013,w-.065,.008,.011,olive)
    if(h>.64){
      const v=j*(h/2-.126)
      p.cyl(0,v,0,.012,.012,.091,iron,12)
      for(const u of [-.043,0,.043])p.cyl(0,v+u,0,.014,.014,.006,iron,12)
      // The far leaf goes back onto the fixed mullion when the
      // casement opens from the projecting pin.
      f.box(x-k*(w/2+.011),y+v,-.01,.022,.075,.082,iron)
      for(const u of sides)f.cyl(x-k*(w/2+.014),y+v+u*.025,.034,.005,.005,.007,brass,8,0,pi/2)
      p.box(k*.042,v,.016,.078,.028,.011,iron)
      p.ball(k*.061,v,.024,.005,.005,.004,brass)
    }
  }
  if(bar)a.box(0,0,-.002,w-.052,.012,.015,iron)
  if(h<.65)return
  a.box(k*(w/2-.021),-.108,-.028,.026,.088,.023,brass)
  a.cyl(k*(w/2-.045),-.108,-.047,.011,.011,.078,brass,12,pi/2)
  a.ball(k*(w/2-.083),-.108,-.047,.015,.014,.013,brass)
  if(open){
    const [end,z]=p.point(k*w*.73,0)
    f.beam(x-k*.04,y-h/2-.012,-.055,end,y-h/2+.016,z,.014,iron)
    f.cyl(x-k*.04,y-h/2-.011,-.055,.012,.012,.052,brass,10)
    f.box(x-k*.04,y-h/2-.006,-.055,.071,.014,.033,iron)
    p.cyl(k*w*.73,-h/2+.014,0,.011,.011,.044,brass,10)
    p.box(k*w*.73,-h/2+.014,-.019,.055,.031,.014,iron)
  }
}

function archLight(p,r,spring,head){
  const arc=samples(48,t=>[r*Math.cos(pi*t),spring+r*Math.sin(pi*t),.027])
  const cuts=arc.map(([x,y])=>[[x,y,-.084],[x,y,.015],[x,head,.015],[x,head,-.084]])
  loft(p,reliefColour(paint),cuts,{smooth:false,caps:true})
  sweep(p,reliefColour(olive),arc,[[-.029,-.021],[.028,-.021],[.028,.003],[.019,.01],
    [.016,.019],[-.005,.019],[-.012,.005],[-.028,.005]],{up:[0,0,1],closed:true,caps:true})
  const top=spring+r
  p.box(0,(head+top)/2+.004,.031,.111,head-top+.076,.054,olive)
  p.box(0,top-.031,.04,.075,.055,.052,paint)
  // The curved head is glazed right through to the return of the bead.
  sheet(placed(p,0,0,0,spring+r/2),r*2,r,-.019)
}

export function oriel(f,w,h,d,stair,open,apron){
  const p=retain(f,'golden-cross-oriel',380)
  const foot=-h/2,head=h/2,trans=head-(stair?.411:.582)
  const cant=stair?.169:0,width=w-cant*2,run=Math.hypot(d,cant)
  const c=stair?0:.419,outer=width/2-.046
  const front=face(p,0,d)
  for(const x of stair?[-outer,0,outer]:[-outer,-c,c,outer]){
    front.box(x,0,-.04,.092,h,.154,paint)
    front.box(x,0,.043,.056,h,.024,olive)
    for(const k of sides)front.box(x+.035*k,0,.04,.012,h,.016,paint)
    for(const y of [foot+.061,trans,head-.068])
      front.cyl(x,y,.058,.008,.008,.009,oak,10,0,pi/2)
  }
  for(const k of sides){
    const a=face(p,k*(outer+cant/2),d/2,k*Math.atan2(d,cant))
    for(const [y,g] of [[foot+.041,.082],[trans,.071],[head-.05,.1]]){
      a.box(0,y,0,run,g,.097,paint)
      a.box(0,y-.014,.057,run,.026,.029,olive)
    }
    a.box(k*(run/2-.028),0,0,.065,h,.105,paint)
    const span=run-.18
    for(const [y,v] of [[foot+.082,trans-.036],[trans+.036,head-.1]]){
      ironLight(face(a,0,.042),-k*.024,(y+v)/2,span,v-y)
      const x=(outer+c)*k/2
      ironLight(front,x,(y+v)/2,outer-c-.092,v-y,k===1&&y<trans?open:0)
      if(stair){
        front.box(x,(y+v)/2,-.028,.013,v-y,.021,iron)
        if(y<trans)for(const j of sides)front.box(x,(y+v)/2+j*(v-y)/4,-.028,outer-.089,.013,.021,iron)
      }
    }
  }
  for(const [y,g] of [[foot+.041,.082],[trans,.071],[head-.05,.1]]){
    front.box(0,y,-.032,width,g,.139,paint)
    front.box(0,y-.011,.045,width,.024,.024,olive)
  }
  if(!stair){
    const top=trans-.036,bottom=foot+.082
    front.box(0,(top+bottom)/2,-.031,.046,top-bottom,.084,paint)
    for(const k of sides)ironLight(front,k*(c-.023)/2,(top+bottom)/2,c-.069,top-bottom,0,false)
    archLight(front,c-.046,trans+.036,head-.097)
  }
  function board(y,depth,runout,extra,col,fall=0){
    const line=(z,v)=>[[-v,y-z*fall,z],[v,y-z*fall,z],[v,y-depth-z*fall,z],[-v,y-depth-z*fall,z]]
    loft(p,reliefColour(col),[line(-.203,w/2+extra),line(0,w/2+extra),line(d+runout,width/2+extra)],
      {caps:true,smooth:false})
  }
  board(foot+.037,.055,.023,.015,paint)
  board(head+.009,.056,.018,.011,paint)
  const cornice=(y,section)=>runMoulding(p,{path:[[-w/2,y,0],[-width/2,y,d],[width/2,y,d],[w/2,y,0]],section,colour:paint})
  cornice(foot-.036,cill)
  cornice(head-.074,hood)
  board(head+.137,.023,.143,.146,lead,.076)
  p.box(0,head+.174,.016,w+.28,.096,.033,lead)
  if(stair){
    for(const k of sides){
      p.box(k*(outer+cant/2),foot-.07,d/2,.089,.139,run,paint,-k*Math.atan2(cant,d))
      p.beam(k*(outer+cant),foot-.38,.023,k*outer,foot-.124,d-.067,.076,olive)
    }
    p.box(0,foot-.091,d-.039,width,.162,.095,paint)
  }else{
    p.box(0,foot-apron/2,d/2,w,apron,d,plaster)
    p.box(0,foot-.038,d/2,w+.067,.043,d+.086,paint)
  }
}
