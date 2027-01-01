// The yard's four unequal walls stand on their measured lines. Cut both
// brick leaves from the same schedule, even on the skew party walls.
import {run,face,pi,sides} from '../../architecture/range.js'
import {building} from '../../architecture/building.js'
import {lineWall,wallPiers} from '../../architecture/masonry/lining.js'
import {weatheredSill} from '../../architecture/masonry/terraceMasonry.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {archPath} from '../../architecture/profiles.js'
import {mouldings} from '../../architecture/nearby.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {line,offset,intersect} from '../../architecture/geometry/settingOut.js'
import {masonryAssembly} from '../../architecture/geometry/assembly.js'
import {prism} from '../../architecture/geometry/solids.js'
import {retain} from '../../core/placement.js'

const lime=material('render','#ded4bb'),stone=material('ashlar','#b4a17f')
const brass=material('brass','#b58b43'),iron=material('iron','#333733')

export function slab(f,plan,y,d,finish,well){
  const floor=masonryAssembly(f).add('floor',f,prism(plan,y-d,y),finish)
  if(well)floor.cut('stairwell',f,prism(well,y-d-.01,y+.01),finish)
  floor.finish()
}

export function openRange(outline,{floor=.12,absoluteFloor,eaves,wall,...spec}){
  const s=run(...outline[0],...outline[1])
  if(absoluteFloor!=null)floor=absoluteFloor-s.datum
  const [a,b]=s.survey(0,0),c=Math.cos(s.yaw),t=Math.sin(s.yaw)
  const local=([x,z])=>[(x-a)*c-(z-b)*t,(x-a)*t+(z-b)*c]
  const plan=outline.map(local),base=-1,depth=-Math.min(...plan.map(p=>p[1]))
  const model=building(s,{...spec,width:s.w,eaves,base,depth,wall,outline,workroom:true})
  s.footprintPolygon(plan)
  const inner=plan.map((p,i)=>offset(line(p,plan[(i+1)%4]),-.17))
  const bed=inner.map((l,i)=>intersect(inner.at(i-1),l))
  slab(s,bed,floor,.28,material('tile','#97624a'))
  const [front,right,rear,left]=plan.map(([x,z],i)=>{
    const [u,v]=plan[(i+1)%4],width=Math.hypot(x-u,z-v)
    const g=i?face(s,(x+u)/2,(z+v)/2,Math.atan2(z-v,u-x)):s
    const f=model.elevation(['front','right','rear','left'][i],g,{width,skin:true})
    f.floor=floor
    lineWall(f,{base,top:eaves,depth:.16,material:lime})
    f.beforeBatch(()=>wallPiers(f,.32))
    return f
  })
  return {s,front,right,rear,left,plan,bed,local,model,floor}
}

// HT13706. Retain the thin, dark iron bars on the yard side. The inside
// of a segmental light follows the same ellipse as the gauged headers.
export function glazedLight(f,o){
  f.opening(o,({x,y,width:w,height:h,lights,rows,trim,rise,sill})=>{
    const g=retain(face(f,x,0),'lion-lights')
    const foot=y-h/2,head=y+h/2,spring=head-rise
    clearPane(f,x,y,w,h)
    if(sill)weatheredSill(g,0,foot,w,stone,{back:.352})
    if(rise){
      const arch=archPath(0,spring,w/2,rise,false,7),draw=mouldings(f)
      const returnColour=reliefColour('#8d4936','brick')
      for(let j=1;j<arch.length;j++){
        const [u,a]=arch[j-1],[v,b]=arch[j]
        const p=(x1,y1,z)=>[x+x1,y1,z]
        for(const z of [0,-.32]){
          const row=[p(u,a,z),p(v,b,z),p(v,head,z),p(u,head,z)]
          if(a===head)row.pop()
          if(b===head)row.splice(2,1)
          draw(z?reliefColour(lime):returnColour,...(z?row.reverse():row))
        }
        draw(returnColour,p(u,a,0),p(u,a,-.32),p(v,b,-.32),p(v,b,0))
        g.beam(u,a-.019,-.131,v,b-.019,-.131,.048,trim)
      }
    }else g.box(0,head-.029,-.123,w,.058,.088,trim)
    for(let j=0;j<=lights;j++){
      const u=(j/lights-.5)*(w-.046),h=spring-foot+rise*Math.sqrt(1-(2*u/w)**2)
      g.box(u,foot+h/2,-.13,j&&j<lights?.027:.059,h,.072,trim)
      g.box(u,foot+h/2,-.173,.016,h,.017,trim)
    }
    const catchLine=foot+(spring-foot)*(rows-1)/rows
    // The upper ventilator pivots in a pair of tapped iron ears. A
    // stay bears against the reveal when unlatched for cooling.
    for(const k of sides){
      const x=k*(w/2-.077)
      g.box(x,catchLine-.013,-.198,.082,.169,.026,trim)
      for(const y of [catchLine-.062,catchLine+.036])
        g.cyl(x,y,-.214,.009,.009,.01,brass,8,0,pi/2)
      g.box(k*(w/2-.047),(spring+foot)/2,-.068,.018,spring-foot,.029,trim)
      if(sill){
        g.box(x,foot-.019,-.362,.148,.048,.094,stone)
        g.box(k*(w/2-.019),foot+(spring-foot)/2,-.263,.052,spring-foot,.124,stone)
        g.cyl(x,catchLine+.079,-.214,.023,.023,.034,brass,12,pi/2)
        g.beam(x,catchLine+.094,-.213,x,catchLine-.149,-.315,.019,iron)
        g.box(x,catchLine-.147,-.317,.119,.036,.031,trim)
        g.cyl(x,catchLine-.147,-.338,.012,.012,.022,brass,8,0,pi/2)
      }
    }
    for(let j=0;j<rows;j++){
      const y=foot+(spring-foot)*j/rows
      g.box(0,y+.017,-.132,w,j&&j<rows-1?.026:.056,.073,trim)
      g.box(0,y+.008,-.172,w-.036,.013,.017,trim)
      g.box(0,y+.006,-.089,w-.036,.012,.016,trim)
      if(j===rows-1)for(const k of sides){
        g.cyl(k*(w/2-.097),y+.046,-.099,.021,.021,.132,trim,12,pi/2)
        g.cyl(k*(w/2-.097),y+.046,-.099,.013,.013,.159,brass,10,pi/2)
      }
    }
    if(!sill)return
    const u=w*(.5-.5/lights)
    g.box(0,foot-.035,-.368,w+.166,.067,.068,stone)
    g.box(0,foot-.079,-.352,w+.087,.023,.048,stone)
    g.box(u,catchLine,-.195,.081,.071,.033,iron)
    g.box(u-.127,catchLine+.024,-.209,.041,.089,.038,iron)
    g.cyl(u-.127,catchLine+.046,-.25,.022,.022,.048,brass,10,0,pi/2)
    g.cyl(u,catchLine,-.218,.017,.021,.045,brass,10,0,pi/2)
    g.beam(u,catchLine,-.237,u-.127,catchLine+.046,-.25,.018,brass)
    for(const k of sides)g.cyl(k*(w/2-.079),catchLine+.08,-.197,.016,.016,.106,iron,9,pi/2)
  })
}
