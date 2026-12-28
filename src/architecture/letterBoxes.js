// Oxford History, Victorian pillar boxes. Follow the 1889–1901
// cylindrical pattern, including its smaller Covered Market version.
// George Street gives the door outline, cypher and projecting hood.
// Sizes, paint and collection cards inferred. No collection times.
import {placed} from '../core/placement.js'
import {material,reliefColour} from './materials.js'
import {loft,revolve,samples} from './geometry/surfaces.js'
import {inscription} from './ornament/sculpture.js'
import {carving} from './ornament/relief.js'
import {tradePrint} from './tradePrint.js'

const sides=[-1,1],range=95
const enamel=tint=>({...material('paint',tint),ornament:tint})
const recess=enamel('#361e1b'),black=enamel('#262828'),edge=enamel('#8b2921')
const plate=enamel('#f2e5cd'),lock={...material('brass','#88633a'),ornament:'#88633a'}
const red=reliefColour('#b53726','paint'),raised=reliefColour('#ca4e33','paint')

function collection(f,w,h,paint){
  f.box(0,0,0,w+.026,h+.026,.028,paint)
  f.box(0,0,.015,w+.01,h+.01,.005,recess)
  f.box(0,0,.018,w,h,.007,plate)
  tradePrint(f,'collection',0,0,.0225,w-.004,h-.004)
  for(const i of sides)for(const j of sides)f.cyl(i*(w/2+.007),j*(h/2+.005),.016,.003,.003,.006,black,6,0,Math.PI/2)
}

function catchPlate(f){
  f.cyl(0,0,.005,.023,.023,.012,recess,16,0,Math.PI/2)
  f.cyl(0,0,.012,.018,.018,.01,lock,16,0,Math.PI/2)
  f.cyl(0,.003,.018,.004,.004,.004,black,8,0,Math.PI/2)
  f.box(0,-.004,.018,.004,.012,.004,black)
}

function royalCipher(f,r){
  const surface=([u,y,h])=>[(r+h)*Math.sin(u/r),y,(r+h)*Math.cos(u/r)]
  const g=carving(f,{size:.01,y:.644,colour:raised,transform:surface,range})
  for(const line of [
    [[-6,5],[-7,4],[-9,5],[-9,7],[-7,8],[-5,7],[-2,-5],[1,6],[3,7]],
    [[-5,-5],[-4,-4],[-2,-4],[1,-5],[4,-5],[5,-4]],
    [[1,-5],[1,6],[0,8],[-2,8],[-3,7],[-2,6],[2,7],[6,7],[8,6],[8,4],[7,2],[4,1],[0,1]],
    [[2,1],[4,0],[6,-4],[8,-5],[9,-4],[9,-2]],
    [[-3,10],[3,10]], [[-3,11],[-4,13],[-3,14],[0,13],[3,14],[4,13],[3,11],[-3,11]],
    [[0,11],[0,16]],[[-1,15],[1,15]]
  ])g.tube(line.map(([x,y])=>[x,y,.23]),.346,{caps:true})
  inscription(f,{text:'POST OFFICE',height:.029,advance:.9,colour:raised,range,
    transform:surface,y:.514,z:.001})
}

export function pillarBox(f,r){
  // The door occupies just over a quarter of the casting. Cut right
  // through both skins at the mouth and turn the lip under the hood.
  const door=.84,mouth=.558
  function band(c,y,Y,radius,start=0,angle=2*Math.PI){
    revolve(f,c,[[y,radius],[Y,radius]],{steps:Math.ceil(angle*9),start,angle,range:185})
  }
  const plinth=reliefColour('#252529','iron')
  revolve(f,plinth,[[-.151,r+.016],[.044,r+.016],[.061,r+.025],[.085,r+.025],[.12,r+.007],
    [.319,r+.007],[.34,r+.015],[.367,r+.015],[.387,r],[.411,r-.004]],{range:185,steps:40,caps:true})
  band(red,.398,1.298,r,door,2*Math.PI-2*door)
  band(reliefColour('#2d1916','iron'),.39,1.295,r-.012)
  band(red,.41,1.135,r+.006,-door+.012,2*door-.024)
  band(red,1.196,1.29,r+.006,-door+.012,2*door-.024)
  for(const k of sides){
    band(red,1.135,1.196,r+.006,k<0?-door+.012:mouth,door-.012-mouth)
    const h=placed(f,0,0,k*mouth,0)
    h.box(0,1.165,r-.002,.008,.062,.028,edge)
  }
  const cap=[[1.237,r-.001],[1.259,r+.028],[1.28,r+.049],[1.302,r+.049],
    [1.323,r+.043],[1.34,r+.036],[1.381,r-.011],[1.419,r*.46],[1.428,.029]]
  revolve(f,red,cap,{range:185,steps:40,creases:[2,3],caps:true})
  const arc=(y,a)=>samples(16,t=>{
    const u=.642*(2*t-1)
    return [a*Math.sin(u),y,a*Math.cos(u)]
  })
  loft(f,red,[arc(1.225,r),arc(1.225,r+.044),arc(1.191,r+.058),
    arc(1.19,r-.007)],{range,closed:false})
  loft(f,raised,[arc(1.129,r),arc(1.133,r+.02),arc(1.136,r-.013)],{range,closed:false})
  collection(placed(f,0,r+.018,0,.949),.151,.194,edge)
  const key=placed(f,0,0,-.634,.901)
  key.cyl(0,0,r+.009,.029,.031,.021,edge,14,0,Math.PI/2)
  catchPlate(placed(key,0,r+.019,0,0))
  const hinge=placed(f,0,0,door,0)
  for(const y of [.562,.942,1.191]){
    hinge.cyl(0,y,r,.018,.018,.108,edge,10)
    hinge.cyl(0,y,r,.019,.019,.028,enamel('#bd3e2a'),10)
  }
  royalCipher(f,r+.006)
}

// Wall and post-mounted cases use the host depth, hand and paint.
// No evidence for a particular royal cypher on these country boxes.
export function wallBox(parent,x,y,z,w,h,d,tint){
  const f=placed(parent,x,z+d/2,0,y),paint=enamel(tint)
  const opening=h*.257,slot=w*.716,height=h*.076
  const back=Math.min(z-d/2,-.009)-z-d/2
  const b=.049
  f.box(0,0,(back-b)/2,w,h,-back-b,paint)
  f.box(0,opening,-b+.001,slot,height,.005,black)
  const top=opening+height/2,bottom=opening-height/2
  f.box(0,(top+h/2)/2,-b/2,w,h/2-top,b,paint)
  f.box(0,(bottom-h/2)/2,-b/2,w,h/2+bottom,b,paint)
  for(const k of sides){
    f.box(k*(w+slot)/4,opening,-b/2,(w-slot)/2,height,b,paint)
    f.box(k*(w/2-.016),0,.007,.023,h,.014,edge)
    f.box(0,k*(h/2-.017),.007,w,.026,.014,edge)
  }
  f.box(0,top+.013,.021,slot+.047,.031,.084,paint,0,0,.18)
  f.box(0,bottom,.006,slot+.012,.013,.029,edge)
  f.box(0,-.163*h,.005,w*.851,h*.548,.012,recess)
  f.box(0,-.163*h,.013,w*.815,h*.529,.015,paint)
  for(const k of sides)f.cyl(w*.407,(-.16+k*.143)*h,.019,.011,.011,.081,paint,8)
  collection(placed(f,0,.031,0,-.093*h),w*.48,.308*h,edge)
  catchPlate(placed(f,0,.021,0,-.348*h))
}
