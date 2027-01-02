// Joiner's work in the local frame of an inn. The grain travels with
// the piece even when the run is cranked or the section returns under it.
import {boardColour,reliefColour} from './materials.js'
import {mouldings,patch} from './nearby.js'
import {samples,sweepSections,cap,sweep,arcSteps,revolve} from './geometry/surfaces.js'
import {cubicPath} from './geometry/curves.js'

const range=95,pi=Math.PI
const wood=(paint,grain)=>boardColour({role:'polishedWood',tint:paint.tint},grain)
const arc=(u,v,r,start,end)=>samples(arcSteps(r,end-start,.00012),t=>{
  const q=start+t*(end-start)
  return [u+r*Math.cos(q),v+r*Math.sin(q)]
})

// The open runs of the counter meet at mitres. The two top arrises
// receive a small easing down to the joint glue line. The brass wire
// below the thumb mould runs uninterrupted across the board ends.
export function counterTop(p,{path,depth,level,colour,string}){
  const section=[[-depth,-.06],[-.024,-.06],[-.019,-.063],[-.013,-.063],[-.006,-.059],
    [.001,-.055],[.004,-.051],[.004,-.049],[.003,-.047],[.003,-.038],
    [.005,-.036],[.005,-.034],[.004,-.032],[.004,-.024],
    ...arc(-.011,-.018,.018,0,pi/2),...arc(-depth+.008,-.008,.008,pi/2,pi)]
  const {rows,tangents}=sweepSections(path,section.map(([d,y])=>[d,level+y]))
  const surface=patch(p,range),draw=mouldings(p,range)
  for(let i=0;i<rows.length-1;i++){
    const {x:u,z:v}=tangents[i],[x,,z]=path[i]
    const finish=wood(colour,([a,h,b])=>[(a-x)*u+(b-z)*v,3*i+(b-z)*u-(a-x)*v+h-level])
    const start=rows[i],end=rows[i+1]
    const cut=(points,k,shave)=>points.map(([x,y,z])=>[
      x+u*k*.0014,y===level&&shave?y-.0008:y,z+v*k*.0014])
    const cuts=[cut(start,0,i>0)]
    if(i>0)cuts.push(cut(start,1,false))
    if(i<rows.length-2)cuts.push(cut(end,-1,false))
    cuts.push(cut(end,0,i<rows.length-2))
    for(const [a,b] of [[0,1],[1,3],[3,7],[7,8],[8,9],[9,11],[11,12],[12,13],[13,section.length-1]])
      surface(finish,cuts.map(row=>row.slice(a,b+1)))
    surface(finish,cuts.map(row=>[row.at(-1),row[0]]))
    if(!i)cap(draw,finish,start.slice().reverse())
    if(i===rows.length-2)cap(draw,finish,end)
  }
  sweep(p,reliefColour(string.tint,'polishedBrass'),path,
    [[.003,level-.046],[.005,level-.046],[.0055,level-.045],
      [.0055,level-.04],[.005,level-.039],[.003,level-.039]],
    {closed:true,caps:true,range})
}

// Dressed seat boards and table leaves. Roll the side down from the
// face. Four quarter-circles in plan follow the same rounding right
// round the end grain. Dish is measured down to the sitter's hollow.
export function boardTop(p,{width,depth,level,thickness,corner,round,colour,dish=0}){
  const a=width/2-corner,b=depth/2-corner,n=arcSteps(corner,pi/2,.00019)
  const finish=wood(colour,([x,y,z])=>[x,z+y-level])
  function edge(r,h){
    const row=[]
    for(let i=0;i<4;i++){
      const u=i===0||i===3?a:-a,v=i<2?b:-b
      for(let j=0;j<=n;j++){
        const t=(i+j/n)*pi/2
        row.push([u+r*Math.cos(t),h,-v-r*Math.sin(t)])
      }
      if(dish)for(let j=1;j<14;j++){
        const t=1-j/7
        row.push(i%2?[u+Math.sign(u)*r,h,-v*t]:[u*t,h,-v-Math.sign(v)*r])
      }
    }
    return row
  }
  const rows=[edge(corner-.003,level-thickness),edge(corner,level-thickness+.003),
    ...arc(corner-round,level-round,round,0,pi/2).map(([r,h])=>edge(r,h))]
  const top=rows.at(-1)
  if(dish)for(let i=1;i<=11;i++){
    const t=1-i/12
    rows.push(top.map(([x,y,z])=>[x*t,y-dish*(1-t*t)**2,z*t]))
  }
  patch(p,range)(finish,rows,{wrap:true})
  const draw=mouldings(p,range)
  cap(draw,finish,rows[0].slice().reverse())
  cap(draw,finish,rows.at(-1))
}

// Flush bolts up through the broad lugs, with the ribs growing out
// of the stem. The top overhangs the bracket on all four sides.
export function ironPedestal(p,{height,foot,iron,dark,stud}){
  const casting=reliefColour(iron),shadow=reliefColour(dark)
  const q=(height-.037)/.646
  const section=[[0,.048],[.006,.052],[.011,.059],[.016,.062],[.044,.062],[.049,.068],
    [.059,.071],[.072,.062],[.078,.062],[.082,.055],[.092,.048],[.105,.04],[.148,.039],
    [.157,.043],[.161,.052],[.166,.054],[.175,.054],[.18,.05],[.186,.04],[.191,.037],
    [.439,.031],[.46,.038],[.469,.049],[.475,.052],[.482,.052],[.492,.044],[.497,.044],
    [.556,.053],[.605,.076],[.633,.114],[.637,.116],[.646,.116]]
  revolve(p,shadow,section.map(([h,r])=>[.037+q*h,r]),{range,caps:true,creases:[4,8,13,16,23,26,29,30],tolerance:.0004})
  for(let i=0;i<4;i++){
    const c=Math.cos((i+.5)*pi/2),s=Math.sin((i+.5)*pi/2)
    const point=([u,v])=>[u*c,v,u*s]
    const shoe=cubicPath([.041,.125],[
      [[.105,.134],[foot-.093,.057],[foot-.037,.055]],
      [[foot-.013,.054],[foot-.015,.032],[foot,.032]]],.0006).map(point)
    sweep(p,casting,shoe,[[-.02,-.013],[.02,-.013],[.022,.003],[.019,.012],[.009,.017],
      [0,.018],[-.009,.017],[-.019,.012],[-.022,.003]],
      {closed:true,caps:true,up:[s,0,-c],range})
    const rib=cubicPath([.029,.27],[[[.059,.151],[.12,.104],[foot-.029,.055]]],.0006).map(point)
    const arm=cubicPath([.031,height-.184],[[[.067,height-.046],[.119,height-.037],[foot-.015,height-.019]]],.0006).map(point)
    for(const run of [rib,arm])sweep(p,casting,run,[[-.013,-.01],[.013,-.01],[.016,-.007],
      [.016,.007],[.013,.01],[-.013,.01],[-.016,.007],[-.016,-.007]],{closed:true,caps:true,range,up:[s,0,-c]})
    revolve(p,shadow,[[0,.032],[.004,.034],[.011,.034],[.015,.031],[.022,.027],[.032,.024]],
      {x:foot*c,z:foot*s,range,caps:true,tolerance:.00025})
    p.ball(foot*c,.05,foot*s,.013,.009,.013,stud)
    const x=(foot-.014)*c,z=(foot-.014)*s
    p.cyl(x,height-.008,z,.032,.031,.016,dark,24)
    for(const k of [-1,1])p.cyl(x+s*.021*k,height-.02,z-c*.021*k,.005,.005,.008,stud,6)
  }
}
