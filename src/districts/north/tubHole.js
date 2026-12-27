import {parcel,path,oval} from '../../landscape/cover.js'
import {current} from '../../landscape/v2/season.js'
import {fieldTrees} from '../../landscape/v2/fieldTrees.js'
import {habits} from '../../landscape/v2/stand.js'
import {random} from '../../landscape/v2/wood.js'
import {recordMargins} from '../../landscape/v2/groundRegion.js'
import {outskirtsPaths} from '../../survey/curbridge.js'
import {compartments,grip126,stileTrees,tubBanks} from '../../survey/tubHole.js'
import {millStand} from './millBanks.js'
import {osier} from './millOsier.js'

const [walk,width]=outskirtsPaths[0]
function onRide(a,b){
  for(let i=1;i<walk.length;i++){
    const [x,z]=walk[i-1],[u,v]=walk[i],dx=u-x,dz=v-z
    const t=Math.max(0,Math.min(1,((a-x)*dx+(b-z)*dz)/(dx*dx+dz*dz)))
    if((a-x-t*dx)**2+(b-z-t*dz)**2<10)return true
  }
  return false
}

function interior(points,a,b){
  let inside=false
  for(let j=0,i=points.length-1;j<points.length;i=j++){
    const [x,z]=points[i],[u,v]=points[j]
    if((z>b)!==(v>b)&&a<x+(u-x)*(b-z)/(v-z))inside=!inside
  }
  return inside
}

// Let the fir groups share light across their uneven margin. A younger
// hazel layer occupies openings between the dominant stems. Keep
// stool and standard positions out of the stile group and both rides.
function canopy(g){
  const records=[],occupied=stileTrees.map(([,a,b,height])=>({a,b,r:height*.42}))
  for(const [id,plot] of compartments.entries()){
    const rand=random(124081+id*557),hardwood=id===0||id===3
    const x=plot.map(p=>p[0]),z=plot.map(p=>p[1])
    const west=Math.min(...x),north=Math.min(...z),w=Math.max(...x)-west,d=Math.max(...z)-north
    parcel(plot,{colour:hardwood?'#717847':'#656e40',height:.11*current.growth})
    for(let i=0;i<w*d/27;i++){
      const a=west+w*rand(),b=north+d*rand()
      if(!interior(plot,a,b))continue
      // Leave the centre of the ride through 125 clear. Its northern
      // side is a verge, not a hard edge of conifers.
      if(id>=2&&onRide(a,b))continue
      const fir=!hardwood&&(id===1?a> -17639||b> -4572:b< -4770)&&rand()<.76
      const low=i>w*d/54&&rand()<.54
      const species=low?'hazel':fir?'pine':rand()<.48?'ash':'oak'
      const height=low?3.2+rand()*2.2:fir?12+rand()*6:9+rand()*6
      const r=low?2.5:height*.33
      if(occupied.some(p=>(p.a-a)**2+(p.b-b)**2<(p.r+r)**2))continue
      occupied.push({a,b,r})
      const {width,diameter}=habits[species]
      records.push({a,b,height,width:2*height*width,species,seed:1+Math.floor(rand()*4294967294)})
      if(!low)g.block(a,b,diameter*height,diameter*height,false)
    }
  }
  fieldTrees(g,records,[],{worldSpace:false})
}

export function tubPlanting(g){
  canopy(g)
  millStand(g,stileTrees.concat(tubBanks))
  path(walk,width+.81,{colour:'#838549',height:.11*current.growth,priority:7})
  path(walk,width*.66,{colour:'#a59872',height:0,priority:12})
  // SP3311. The triangular pasture between the two dotted lines
  // narrows down to nothing at the corner of the wood.
  parcel([[-17985,-4812],[-17980,-4819],[-17900,-4810],[-17860,-4797],[-17810,-4785],
    [-17733,-4756],[-17735,-4737],[-17752,-4720],[-17845,-4778]],{colour:'#8c9752',height:.19*current.growth})
  path(grip126,3.8,{colour:'#768244',height:.31*current.growth,priority:3})
  path(grip126,.91,{colour:'#565a35',height:.055,priority:5})
  recordMargins([{points:grip126,kind:'ditch'}])
  for(const [a,b,s] of [[-18027,-4814,8],[-17857,-4800,13],[-17644,-4703,6],[-17586,-4699,7],[-17473,-4710,6]])
    oval(a,b,s,1.64,-.21,{colour:'#74803f',height:.41*current.growth,priority:4})
  osier(g,-18031,-4814,-1.1,2.4,129)
  osier(g,-18029,-4815,-1.3,1.5,130)
  osier(g,-17455,-4717,1.2,1.35,125)
  osier(g,-17452,-4719,1.24,1.96,126)
}
