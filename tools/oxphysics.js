// Extract the same integer records as the native bake, before rendering or
// detail selection. The coordinator differences the two builder revisions.
import {boxes,leafBoxes,mm,survey,axis} from './survey-units.js'
import {decks} from './sim-decks.js'
import {doorLayout} from '/src/activity/doors.js'
import {exposedFittings} from '/src/activity/walkingSpace.js'
import {streetFittings} from '/src/survey/streetFittings.js'
import {grid,world} from '/src/survey/southRoads.js'
import {pavementSurface} from '/src/survey/pavementSurface.js'
import {crossesWater,walkingLevel} from '/src/survey/levels.js'
import {surveyed} from '/src/survey/coverage.js'
import {southWater} from '/src/survey/southGround.js'
import {inValleyWater} from '/src/water/valley.js'
import {groundFinishes} from './ground-finishes.js'
import {outlines,traceBuildings} from '/src/survey/plan.js'

export function measure(units,req){
  const solids=[],doors=[],flags=pavementSurface()
  for(const u of units){
    for(const [rows,absolute] of [[u.blocks,false],[u.worldBlocks,true]]){
      for(const [x,z,w,d,c=1,s=0] of rows)boxes(solids,[x,z,c,s,w,d],absolute,230)
    }
    for(const [x,z,yaw,length,width,side,,raised,rise=.09,back=rise] of u.marks)
      flags.hand(x,z,Math.cos(yaw),Math.sin(yaw),length/2+.01,width/2,side,rise,back)
    for(const d of doorLayout(u.root)){
      if(!d.color.walkThrough)continue
      const [x,z]=survey(d.x,d.z),[dx,dz]=axis(d.s,d.c)
      doors.push({x,z,y:mm(d.y-d.h/2),dx,dz,width:mm(d.w),height:mm(d.h),
        node:-1,kind:d.color.kind==='clear'?'glazed':d.color.kind,
        through:true,right:d.color.walkThrough==='right'})
    }
  }
  solids.push(...leafBoxes(doors))
  const streetClear=(x,z)=>{
    const [a,b]=grid(x,z)
    return units.every(u=>u.free(x,z,a,b))
  }
  const paths=[...req.paths,...req.floorPaths.map(p=>p.points)]
  const projections=exposedFittings(streetFittings(units.map(u=>u.root)),streetClear,
    paths.map(points=>points.map(p=>world(...p))))
  const fittings=[]
  boxes(fittings,projections.subarray(6),true,240)
  const levels=[]
  if(flags.surfaces.length){
    const [w,n,e,s]=req.bounds
    const pitch=w<209&&e>190&&n< -11&&s> -27 ? .125 : .25
    if((e-w)*(s-n)>16000)throw Error('Choose a smaller paving window (up to 16,000 square metres)')
    const level=walkingLevel(flags.pavement),bare=walkingLevel(()=>0)
    for(let a=Math.floor(w/pitch)*pitch;a<=e+pitch;a+=pitch)
      for(let b=Math.floor(n/pitch)*pitch;b<=s+pitch;b+=pitch){
        const [x,z]=world(a,b)
        // A hand-laid flag cannot fill a void in the physical survey.
        if(!flags.pavement(x,z)||!surveyed(a,b,x,z)||southWater(a,b)||
          inValleyWater(a,b)&&!crossesWater(a,b))continue
        levels.push([mm(a),mm(b),Math.round(level(x,z)*20),Math.round(bare(x,z)*20)])
      }
  }
  // Use the selected builders' current walls, including private edits.
  const finishes=groundFinishes(req.bounds,visit=>{
    const first=outlines.length
    try{
      for(const unit of units)traceBuildings(unit.root,[])
      for(let i=first;i<outlines.length;i++)visit(outlines[i])
    }finally{
      outlines.length=first
    }
  })
  return {solids,fittings,doors,levels,finishes,
    decks:decks({streetClear,owners:new Set(units.map(u=>u.key))})}
}
