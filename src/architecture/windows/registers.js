// One host aperture, subdivided into groups of lights by continuous
// stone piers. Row heads are absolute transom axes in the host frame.
// A group may use its own registers and relative light widths. A row's
// cells override the treatment of individual lights from left to right.
import {Color} from 'three'
import {face,sides} from '../range.js'
import {mouldings} from '../nearby.js'
import {stoneTrace,insetContour} from '../stoneTrace.js'
import {glassFaces,openingContour} from '../masonry/deepOpening.js'
import {sweep,revolve} from '../geometry/surfaces.js'
import {sill} from '../classical/portico.js'
import {rosette} from '../ornament/relief.js'
import {glazedLight} from './lights.js'

const rect=(x,b,t,w)=>[[x-w/2,b],[x-w/2,t],[x+w/2,t],[x+w/2,b]]
const surround=[[-.217,-.081],[-.217,.008],[-.178,.041],[-.159,.083],[-.118,.083],[-.104,.065],
  [-.092,.036],[-.072,.036],[-.072,.069],[-.039,.069],[-.022,.022],[-.022,0]]
const pier=[[-.121,0],[-.121,.048],[-.104,.052],[-.091,.074],[-.091,.101],[-.058,.101],
  [-.05,.084],[-.034,.107],[0,.116],[.034,.107],[.05,.084],[.058,.101], [.091,.101],
  [.091,.074],[.104,.052],[.121,.048],[.121,0]]
const transom=[[0,-.056],[.018,-.056],[.021,-.039],[.036,-.027],[.036,.004],
  [.052,.013],[.052,.032],[.011,.055],[0,.055]]
const rebate=[[.018,.061,'pale'],[.024,.03,'bed'],[.047,.03,'pale'],
  [.062,.014,'pale'],[.07,-.022,'bed']]
const aperture=.089
const palette={pale:'#e6cea4',bed:'#b69972',deep:'#846b4f',panel:'#ceb78f'}

// Emit construction dimensions separately from the stone. The editor and
// production share junction positions, even across unequal tier heights.
export function windowLayout({width,groups,base,rows,bar=.073,extra=.192,rail=.122}){
  const plan=groups.map(g=>typeof g==='number'?{weights:Array(g).fill(1)}:g)
  const weights=plan.flatMap(g=>g.weights)
  const top=(rows??plan[0]?.rows)?.at(-1)?.head
  if(!(weights.length&&weights.every(w=>w>0)&&base<top&&bar>0&&extra>=0&&rail>0))
    throw Error('Expected positive light widths and increasing register levels')
  const unit=(width-bar*(weights.length+1)-extra*(plan.length-1))/weights.reduce((a,b)=>a+b)
  const lights=[],mullions=[]
  let left=-width/2+bar
  for(const [j,group] of plan.entries()){
    const tiers=group.rows??rows
    if(!group.weights.length||tiers.at(-1)?.head!==top)throw Error('Groups must reach the common head')
    for(const [i,weight] of group.weights.entries()){
      const index=lights.length,w=unit*weight,x=left+w/2
      if(!(w>.19))throw Error('Light too narrow for rebate')
      let bottom=base
      const cells=tiers.map((row,level)=>{
        const {cells,...values}=row
        const treatment=cells?.[group.rows?i:index]
        const cell={...group.defaults,...values,...treatment}
        const b=bottom+(level?rail/2:.068),t=row.head-rail/2,rise=cell.rise??0
        if(!(t-b>rise+.17&&rise>=0))throw Error('Register does not clear sill or springing')
        // A cusped head shares one contour across the reveal, rebate and glass.
        const path=cell.contour?cell.contour({x,width:w,sill:b,head:t,rise}):
          rise?openingContour({x,width:w,sill:b,head:t,rise,pointed:cell.pointed,steps:6}):rect(x,b,t,w)
        bottom=row.head
        return {...cell,index,level,x,width:w,b,t,path,head:row.head}
      })
      const major=i===group.weights.length-1&&j<plan.length-1
      const gap=major?bar+extra:bar
      lights.push({x,width:w,cells})
      if(index<weights.length-1)mullions.push({x:left+w+gap/2,width:gap,major})
      left+=w+gap
    }
  }
  return {base,top,width,lights,mullions,rail}
}

function frame(g,layout,c,profiles){
  const {base,top,width,lights,mullions,rail}=layout
  const outer=profiles.surround??surround
  if(outer&&lights.length>1)
    sweep(g,c.pale,[[-width/2,base,.073],[-width/2,top,.073],[width/2,top,.073],[width/2,base,.073]],
      outer,{up:[0,0,1],caps:true})
  for(const [i,{x,width:w,major}] of mullions.entries()){
    const fine=[[-.031,0],[-.031,.021],[-.019,.036],[-.012,.046],[.012,.046],[.019,.036],[.031,.021],[.031,0]]
    const section=major?(profiles.pier??pier):(profiles.mullion??fine)
    const size=w/(major?.265:.073)
    const outline=section.map(([u,v])=>[u*size,v])
    // Draw the chamfer down to square stops at the sill and head.
    const run=[[x,base,.085],[x,base+.098,.085],[x,top-.098,.085],[x,top,.085]]
    sweep(g,c.pale,run,outline,{up:[0,0,1],caps:true,scale:t=>t===0||t===1?.63:1})
    for(const row of lights[i].cells)if(row.shaft){
      const r=Math.min(.069,w*.311),b=row.b,t=row.t
      revolve(g,c.pale,[[b,1.27],[b+.043,1.27],[b+.083,1],[t-.103,1],
        [t-.081,1.16],[t-.026,1.35],[t,1.35]].map(([h,a])=>[h,r*a]),
        {x,z:.118+r,steps:12,creases:[1,2,3,4,5],caps:true,range:185})
    }
  }
  // A transom stops against the side of the mullion, not at its axis.
  const section=(profiles.transom??transom).map(([d,h])=>[d,h*rail/.122])
  for(const [i,light] of lights.entries())for(const {head:y} of light.cells.slice(0,-1)){
    const a=mullions[i-1],b=mullions[i]
    const left=a?a.x+a.width*.418:-width/2
    const right=b?b.x-b.width*.418:width/2
    sweep(g,c.pale,[[left,y,.085],[right,y,.085]],section,{caps:true})
  }
  sill(g,{width:width+(lights.length===1?.082:.449),y:base,style:'victorian',...profiles.sill})
}

function spandrels(g,stone,holes,cell,c,glass,range){
  const {x,t,width,rise,spandrel}=cell
  if(!spandrel||!rise)return
  // The hypotenuse lies outside the elliptical head. Small corner cuts
  // continue through the plate for the pierced version only.
  const r=width/2,bead=Math.min(r,rise)*.047
  for(const k of sides){
    const corner=[[.96,.96],[.96,.555],[.555,.96]].map(([a,b])=>[x+k*r*a,t-rise*(1-b)])
    const inner=insetContour(corner,bead)
    const pierced=spandrel==='pierced',z=pierced?-.119:.042
    holes.push(corner)
    stone.bevel(c.bed,corner,aperture,inner,.069)
    stone.bevel(c.deep,inner,.069,inner,z)
    if(pierced)stoneTrace(glassFaces(g,range)).plane(glass,z,inner)
    else{
      stone.plane(c.deep,z,inner)
      if(spandrel==='carved')rosette(g,{x:x+k*r*.836,y:t-rise*.164,z,size:bead*3.23,petals:4,range:85})
    }
  }
}

export function registerWindow(f,spec){
  const {id='register',x=0,profiles={},glass='#9aaba6',range=900}=spec
  const c=Object.fromEntries(Object.entries({...palette,...spec.colours}).map(([name,v])=>[name,new Color(v)]))
  const layout=windowLayout(spec)
  const {lights,base,top,width}=layout
  f.opening({id,x,y:(base+top)/2,width,height:top-base,lights:lights.length,
    bars:Math.max(...lights.map(p=>p.cells.length))-1,kind:'tracery',rise:lights[0].cells.at(-1).rise??0},()=>{
    const g=face(f,x,0),stone=stoneTrace(mouldings(g,range))
    const outline=rect(0,base,top,width),holes=[]
    for(const light of lights)for(const cell of light.cells){
      const {path,blind}=cell,carved=blind==='carved'
      holes.push(path)
      let edge=path,z=aperture
      for(const [inset,depth,shade] of cell.rebate??profiles.rebate??rebate){
        const next=insetContour(path,inset)
        stone.bevel(c[shade],edge,z,next,depth)
        edge=next
        z=depth
      }
      const seat=cell.z??(carved?-.099:blind?-.05:-.119)
      if(!(seat<z))throw Error('Light must sit behind its rebate')
      stone.bevel(c.deep,edge,z,edge,seat)
      if(blind){
        stone.plane(carved?c.deep:c.panel,seat,edge)
        if(carved){
          const centre=(cell.b+cell.t)/2,w=edge.at(-1)[0]-edge[0][0]
          if(spec.carve)spec.carve(g,cell.x,centre,seat,w,cell.t-cell.b-.14,cell.index===0?-1:1)
          else rosette(g,{x:cell.x,y:centre,z:seat,size:.83*Math.min(w,cell.t-cell.b-.14),range:100})
        }
      }else glazedLight(g,edge,seat,{glass,secondary:spec.secondary,depth:spec.depth,...cell},range)
      spandrels(g,stone,holes,cell,c,new Color(cell.glass??glass),range)
    }
    stone.plane(c.pale,aperture,outline,holes)
    stone.bevel(c.bed,outline,aperture,outline,-.14)
    frame(g,layout,c,profiles)
  })
  return layout
}
